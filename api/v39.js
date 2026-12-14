// V39 · Adaptador de solo lectura para las competiciones UEFA y los datos de jugadores de PitchAPI.
// Archivo NUEVO: no modifica api/pitch.js. Misma forma de autenticación (clave local en cabecera por POST o variable de entorno por GET).
// No incluir credenciales en URL, respuestas ni registros.
const memory=new Map(),pending=new Map(),minute=[];
let day="",used=0,wait=0;
const norm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
// Nombres posibles de cada competición en el catálogo (se elige solo si hay exactamente una coincidencia)
const UEFA={UCL:["uefachampionsleague","championsleague"],UEL:["uefaeuropaleague","europaleague"],UECL:["uefaconferenceleague","conferenceleague","uefaeuropaconferenceleague","europaconferenceleague"]};
function catalogo(data){
 const rows=Array.isArray(data)?data:data?.leagues;if(!Array.isArray(rows))throw "FORMAT";
 const out={};
 for(const [c,names] of Object.entries(UEFA)){
  const m=rows.filter(x=>names.includes(norm(x.name))&&/^l_[A-Za-z0-9_-]+$/.test(x.id||""));
  if(m.length===1)out[c]=m[0].id;
 }
 return out;
}
const team=t=>({id:t?.id,name:t?.name});
const row=x=>({id:x.id,l:x.league?.id,season:x.league?.season??x.season,h:team(x.home_team),a:team(x.away_team),utc:x.time_utc,status:x.status,hg:x.score_home,ag:x.score_away});
async function pide(path,key){
 const now=Date.now(),date=new Date(now).toISOString().slice(0,10);
 if(day!==date){day=date;used=0}
 while(minute.length&&now-minute[0]>=60000)minute.shift();
 if(used>=3000||now<wait||minute.length>=30)throw 429;
 used++;minute.push(now);
 const r=await fetch("https://api.pitchapi.dev/v1/"+path,{headers:{"X-API-KEY":key,Accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(14000)});
 if(r.status===429)wait=now+Math.max(60,Number(r.headers.get("retry-after"))||60)*1000;
 if(!r.ok)throw r.status;
 let j;try{j=await r.json()}catch{throw "FORMAT"}
 return j?.data??j;
}
async function cacheado(id,ttl,fn){
 const x=memory.get(id);if(x&&Date.now()-x.at<ttl*1000)return x;
 if(!pending.has(id))pending.set(id,fn().then(data=>{const v={data,at:Date.now()};if(memory.size>=300)memory.delete(memory.keys().next().value);memory.set(id,v);return v}).finally(()=>pending.delete(id)));
 return pending.get(id);
}
const recorta=d=>{const s=JSON.stringify(d);if(s.length>600000)throw "FORMAT";return d};
async function carga(op,id,key,scope){
 if(op==="uefa")return cacheado(scope+"uefa",86400,async()=>catalogo(await pide("leagues",key)));
 if(op==="temporada"){
  const cat=(await carga("uefa","",key,scope)).data,lid=cat[id];if(!lid)throw 404;
  return cacheado(scope+"t"+lid,1800,async()=>{const d=await pide("leagues/"+lid+"/matches?status=all",key);const L=Array.isArray(d)?d:d?.matches;if(!Array.isArray(L))throw "FORMAT";return L.map(row)});
 }
 if(op==="jugadores")return cacheado(scope+"j"+id,900,async()=>recorta(await pide("matches/"+id+"/players",key)));
 if(op==="alineacion")return cacheado(scope+"a"+id,300,async()=>recorta(await pide("matches/"+id+"/lineups",key)));
 throw 400;
}
module.exports=async(req,res)=>{
 res.setHeader("Cache-Control","private, no-store");
 const local=req.method==="POST";
 if(!local&&req.method!=="GET")return res.status(405).end();
 const supplied=req.headers?.["x-pitch-key"]||req.headers?.authorization?.replace(/^Bearer /,"");
 const key=local?(typeof supplied==="string"&&/^pk_live_[A-Za-z0-9_-]{10,180}$/.test(supplied)?supplied:null):process.env.PITCHAPI_API_KEY?.trim();
 if(!key)return res.status(503).json({error:local?"MISSING_HEADER":"NO_KEY"});
 const op=String(req.query?.op||""),id=String(req.query?.id||"");
 const valido=op==="uefa"||(op==="temporada"&&Object.hasOwn(UEFA,id))||(["jugadores","alineacion"].includes(op)&&/^m_[a-zA-Z0-9]{3,24}$/.test(id));
 if(!valido)return res.status(400).json({error:"INVALID"});
 const scope=require("node:crypto").createHash("sha256").update(key).digest("hex")+":";
 try{
  const r=await carga(op,id,key,scope);
  return res.status(200).json(r);
 }catch(e){
  const status=e?.name==="TimeoutError"?504:[400,401,403,404,429,503,504].includes(e)?e:502;
  if(status===429)res.setHeader("Retry-After","60");
  return res.status(status).json({error:e==="FORMAT"?"FORMAT":status===401?"KEY":status===429?"LIMIT":"PITCH"});
 }
};
