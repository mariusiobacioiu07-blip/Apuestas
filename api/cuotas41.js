// Gestor V41 · proxy exclusivo para cuotas prepartido; reutiliza el proxy del diagnóstico.
// Proxy de solo lectura hacia una lista cerrada de proveedores. La clave llega del navegador en la cabecera
// x-diag-key, se coloca donde la pide cada proveedor y no se guarda, no se registra y se borra de la respuesta.
// La respuesta va comprimida (gzip) para no chocar con el límite de tamaño de Vercel.
const zlib=require("node:zlib");
const P={
 odds:{base:"https://api.the-odds-api.com",pre:/^\/v4\//,auth:(k,u,h)=>u.searchParams.set("apiKey",k)},
 af:{base:"https://v3.football.api-sports.io",pre:/^\/(status|fixtures|odds|leagues|timezone)/,auth:(k,u,h)=>{h["x-apisports-key"]=k}},
 papi:{base:"https://api.oddspapi.io",pre:/^\/v4\//,auth:(k,u,h)=>u.searchParams.set("apiKey",k)},
 sgo:{base:"https://api.sportsgameodds.com",pre:/^\/v2\//,auth:(k,u,h)=>{h["x-api-key"]=k}},
 sharp:{base:"https://api.sharpapi.io",pre:/^\/api\/v1\//,auth:(k,u,h)=>{h["X-API-Key"]=k}},
 rund:{base:"https://therundown.io",pre:/^\/api\/v2\//,auth:(k,u,h)=>{h["X-TheRundown-Key"]=k}},
 soc:{base:"https://api.soccersapi.com",pre:/^\/v2\.2\//,auth:(k,u,h)=>{const i=k.indexOf(":");if(i>0){u.searchParams.set("user",k.slice(0,i));u.searchParams.set("token",k.slice(i+1))}else u.searchParams.set("api_key",k)}},
 fd:{base:"https://football-data.co.uk",pre:/^\/((?:matches\/)?fixtures\.csv|new_league_fixtures\.csv|mmz4281\/\d{4}\/[A-Z0-9]{2,4}\.csv)$/},
 hl:{base:"https://sports.highlightly.net",pre:/^\/football\/(matches|lineups)/,auth:(k,u,h)=>{h["x-rapidapi-key"]=k}},
 poly:{base:"https://gamma-api.polymarket.com",pre:/^\/(sports|events|markets|tags|series)/},
 kalshi:{base:"https://api.elections.kalshi.com",pre:/^\/trade-api\/v2\/(series|events|markets)/},
 sx:{base:"https://api.sx.bet",pre:/^\/(sports|leagues|markets|orders|fixture|summary)/}
};
const ROUTES={
 odds:/^\/v4\/sports(?:\/[^/]+\/(?:events(?:\/[^/]+\/(?:markets|odds))?|odds))?\/?$/,
 af:/^\/(?:status|fixtures|odds(?:\/(?:bookmakers|bets))?)$/,
 papi:/^\/v4\/(?:account|tournaments|fixtures|odds|markets|historical-odds)$/,
 sgo:/^\/v2\/(?:account\/usage|leagues|events)$/,
 sharp:/^\/api\/v1\/(?:leagues|sportsbooks|odds)$/,
 rund:/^\/api\/v2\/(?:sports(?:\/\d+\/(?:markets|events)\/\d{4}-\d{2}-\d{2})?|affiliates)$/,
 soc:/^\/v2\.2\/(?:leagues|bookmakers|markets|fixtures)\/?$/,
 hl:/^\/football\/(?:matches|lineups\/[A-Za-z0-9_-]+)$/,
 fd:P.fd.pre,poly:/^\/(?:sports|events|markets)$/,kalshi:/^\/trade-api\/v2\/(?:series|markets|events(?:\/[A-Za-z0-9_-]+)?)$/,sx:/^\/(?:markets\/active|orders-v3\/odds\/best|orderbook-v3\/snapshot\/market)$/
};
const SAFE=/^\/[A-Za-z0-9_\-.\/~%]*(\?[A-Za-z0-9_\-.,:%=&+~\[\]]*)?$/;
const HDR=/limit|remaining|used|quota|credit|point|requests|retry|x-request-cost|cost/i;
let minute=[];
// Quitar claves completas y componentes, incluyendo representaciones escapadas.
function quita(txt,k){
 if(!k)return txt;
 const vals=new Set();
 for(const x of [k,...k.split(":")])if(x){
  vals.add(x);vals.add(encodeURIComponent(x));vals.add(JSON.stringify(x).slice(1,-1));
  vals.add(Buffer.from(x).toString("base64"));
 }
 for(const v of [...vals].sort((a,b)=>b.length-a.length))if(v)txt=txt.split(v).join("[REDACTADO]");
 return txt.replace(/((?:api[_-]?key|token|user|authorization)\s*[=:]\s*)[^&\s"<>]+/gi,"$1[REDACTADO]");
}
module.exports=async(req,res)=>{
 res.setHeader("Cache-Control","private, no-store");
 if(req.method!=="POST")return res.status(405).end();
 const site=req.headers["sec-fetch-site"];
 if(req.headers["x-cdiag"]!=="1"||(site&&site!=="same-origin"))return res.status(403).json({error:"SOLO_MISMO_ORIGEN"});
 const prov=String(req.query.p||""),cfg=Object.prototype.hasOwnProperty.call(P,prov)?P[prov]:null;
 const path=String(req.query.path||"");
 const origin=req.headers.origin,host=req.headers.host;
 if(origin&&origin!=="https://"+host&&!(process.env.NODE_ENV!=="production"&&origin==="http://"+host))return res.status(403).json({error:"ORIGEN_NO_PERMITIDO"});
 if(!cfg||!["odds","af","papi","sgo","sharp","rund","soc","hl"].includes(prov))return res.status(400).json({error:"PROVEEDOR_NO_PERMITIDO"});
 if(path.length>1500||!SAFE.test(path)||path.includes("..")||path.includes("//")||!cfg.pre.test(path.split("?")[0]))return res.status(400).json({error:"RUTA_NO_PERMITIDA"});
 if(/historical-odds|odds\/live|(?:[?&](?:live|started|ended|finalized)=true)/i.test(path))return res.status(400).json({error:"SOLO_PREPARTIDO"});
 const raw=req.headers["x-diag-key"],key=typeof raw==="string"&&/^[\x21-\x7e]{6,200}$/.test(raw)?raw:"";
 if((cfg.auth||(prov==="sx"&&!path.startsWith("/markets/active")))&&!key)return res.status(400).json({error:"SIN_CLAVE"});
 const now=Date.now();minute=minute.filter(t=>now-t<60000);if(minute.length>=90)return res.status(429).json({error:"LIMITE_LOCAL_PROXY"});minute.push(now);
 const u=new URL(cfg.base+path);
 if(u.origin!==cfg.base||u.pathname.includes("%")||!ROUTES[prov].test(u.pathname)||[...u.searchParams.keys()].some(n=>/^(api[_-]?key|key|token|user|authorization|access_token|password)$/i.test(n)))return res.status(400).json({error:"RUTA_NO_PERMITIDA"});
 const h={Accept:"application/json, text/csv, */*","User-Agent":"V41-cuotas-prepartido"};
 if(cfg.auth)cfg.auth(key,u,h);if(prov==="sx"&&key)h["x-sx-api-key"]=key;
 const t0=Date.now();
 try{
  const r=await fetch(u,{headers:h,redirect:"error",signal:AbortSignal.timeout(25000)});
  const compact=prov==="papi"&&u.pathname==="/v4/markets"&&r.ok;
  const reader=r.body&&r.body.getReader(), chunks=[];let total=0,txt="";
  if(compact){
   // Stream the array, retaining only football market metadata.
   const dec=new TextDecoder(),kept=[];let buf="",depth=0,quoted=false,escaped=false,opened=false,closed=false,keptBytes=0;
   function feed(str){for(const c of str){
    if(depth===0){if(/\s/.test(c)||c===",")continue;if(c==="["&&!opened){opened=true;continue}if(c==="]"&&opened){closed=true;continue}if(c!=="{"||!opened||closed)throw Error("CATALOGO_INVALIDO");buf=c;depth=1;continue}
    buf+=c;if(buf.length>3000000)throw Error("ELEMENTO_CATALOGO_GRANDE");
    if(quoted){if(escaped)escaped=false;else if(c==="\\")escaped=true;else if(c==='"')quoted=false;continue}
    if(c==='"'){quoted=true;continue}if(c==="{"||c==="[")depth++;else if(c==="}"||c==="]")depth--;
    if(depth===0){const m=JSON.parse(buf);buf="";if(Number(m.sportId)===10){const x={marketId:m.marketId,marketName:m.marketName,playerProp:m.playerProp,sportId:m.sportId,handicap:m.handicap,period:m.period,marketType:m.marketType,outcomes:Array.isArray(m.outcomes)?m.outcomes.map(o=>({outcomeId:o.outcomeId,outcomeName:o.outcomeName})):[]};keptBytes+=JSON.stringify(x).length;if(keptBytes>15000000)throw Error("CATALOGO_FUTBOL_GRANDE");kept.push(x)}}}
   }
   if(reader)for(;;){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>120000000){await reader.cancel();return res.status(413).json({error:"CATALOGO_SUPERA_LIMITE_STREAM"})}feed(dec.decode(value,{stream:true}))}
   feed(dec.decode());if(!opened||!closed||depth!==0)return res.status(502).json({error:"CATALOGO_INCOMPLETO"});txt=JSON.stringify(kept);
  }else{
   if(reader)for(;;){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>12000000){await reader.cancel();return res.status(413).json({error:"RESPUESTA_DEMASIADO_GRANDE"});}chunks.push(Buffer.from(value));}
   txt=Buffer.concat(chunks).toString("utf8");
  }
  const ms=Date.now()-t0;
  // Remove credentials and account identifiers from account responses; preserve entitlement and counters.
  if((prov==="papi"&&u.pathname==="/v4/account")||(prov==="af"&&u.pathname==="/status")||(prov==="sgo"&&u.pathname==="/v2/account/usage")){try{const d=JSON.parse(txt);txt=JSON.stringify(d,(k,v)=>/^(api[_-]?key|email|keyID|customerID|account|token|password)$/i.test(k)?(k==="account"&&prov==="af"?undefined:"[REDACTADO]"):v)}catch(_){}}
  txt=quita(txt,key);
  const hs={};r.headers.forEach((v,n)=>{if(HDR.test(n)&&v.length<200)hs[n]=quita(v,key)});
  const gz=zlib.gzipSync(Buffer.from(txt,"utf8"),{level:6});
  if(gz.length>3800000)return res.status(413).json({error:"RESPUESTA_COMPRIMIDA_DEMASIADO_GRANDE"});
  res.setHeader("Content-Type","application/octet-stream");
  res.setHeader("Content-Encoding","gzip");
  res.setHeader("X-Content-Type-Options","nosniff");
  res.setHeader("x-up-status",String(r.status));res.setHeader("x-up-ms",String(ms));
  res.setHeader("x-up-type",quita((r.headers.get("content-type")||"").slice(0,80),key));
  res.setHeader("x-up-h",encodeURIComponent(JSON.stringify(hs)));
  res.setHeader("x-up-bytes",String(total));
  return res.status(200).send(gz);
 }catch(e){return res.status(502).json({error:"FALLO_RED",detalle:/^CATALOGO_|^ELEMENTO_CATALOGO_/.test(String(e?.message||""))?String(e.message):String(e&&e.name||"error")})}
};
module.exports.config={maxDuration:30};
module.exports._P=P;module.exports._quita=quita;
