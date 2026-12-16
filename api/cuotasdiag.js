// Diagnóstico universal de cuotas (V41) · ARCHIVO NUEVO. No lo usa la app de producción ni cambia otras rutas.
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
 fd:{base:"https://www.football-data.co.uk",pre:/^\/(fixtures\.csv|new_league_fixtures\.csv|mmz4281\/\d{4}\/[A-Z0-9]{2,4}\.csv)$/},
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
 fd:P.fd.pre,poly:/^\/(?:sports|events|markets)$/,kalshi:/^\/trade-api\/v2\/(?:series|markets)$/,sx:/^\/(?:markets\/active|orders)$/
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
 if(!cfg)return res.status(400).json({error:"PROVEEDOR_NO_PERMITIDO"});
 if(path.length>1500||!SAFE.test(path)||path.includes("..")||path.includes("//")||!cfg.pre.test(path.split("?")[0]))return res.status(400).json({error:"RUTA_NO_PERMITIDA"});
 const raw=req.headers["x-diag-key"],key=typeof raw==="string"&&/^[\x21-\x7e]{6,200}$/.test(raw)?raw:"";
 if(cfg.auth&&!key)return res.status(400).json({error:"SIN_CLAVE"});
 const now=Date.now();minute=minute.filter(t=>now-t<60000);if(minute.length>=90)return res.status(429).json({error:"LIMITE_LOCAL_PROXY"});minute.push(now);
 const u=new URL(cfg.base+path);
 if(u.origin!==cfg.base||u.pathname.includes("%")||!ROUTES[prov].test(u.pathname)||[...u.searchParams.keys()].some(n=>/^(api[_-]?key|key|token|user|authorization|access_token|password)$/i.test(n)))return res.status(400).json({error:"RUTA_NO_PERMITIDA"});
 const h={Accept:"application/json, text/csv, */*","User-Agent":"V41-diagnostico-cuotas"};
 if(cfg.auth)cfg.auth(key,u,h);
 const t0=Date.now();
 try{
  const r=await fetch(u,{headers:h,redirect:"error",signal:AbortSignal.timeout(25000)});
  const reader=r.body&&r.body.getReader(), chunks=[];let total=0;
  if(reader)for(;;){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>12000000){await reader.cancel();return res.status(413).json({error:"RESPUESTA_DEMASIADO_GRANDE"});}chunks.push(Buffer.from(value));}
  const body=Buffer.concat(chunks);
  const ms=Date.now()-t0;
  let txt=body.toString("utf8");txt=quita(txt,key);
  const hs={};r.headers.forEach((v,n)=>{if(HDR.test(n)&&v.length<200)hs[n]=quita(v,key)});
  const gz=zlib.gzipSync(Buffer.from(txt,"utf8"),{level:6});
  if(gz.length>3800000)return res.status(413).json({error:"RESPUESTA_COMPRIMIDA_DEMASIADO_GRANDE"});
  res.setHeader("Content-Type","application/octet-stream");
  res.setHeader("Content-Encoding","gzip");
  res.setHeader("X-Content-Type-Options","nosniff");
  res.setHeader("x-up-status",String(r.status));res.setHeader("x-up-ms",String(ms));
  res.setHeader("x-up-type",quita((r.headers.get("content-type")||"").slice(0,80),key));
  res.setHeader("x-up-h",encodeURIComponent(JSON.stringify(hs)));
  res.setHeader("x-up-bytes",String(body.length));
  return res.status(200).send(gz);
 }catch(e){return res.status(502).json({error:"FALLO_RED",detalle:String(e&&e.name||"error")})}
};
module.exports.config={maxDuration:30};
module.exports._P=P;module.exports._quita=quita;
