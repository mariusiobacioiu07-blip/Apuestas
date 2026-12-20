// R51 · Sondeo del impulso en directo. Lo llama un cron externo (cron-job.org) cada minuto.
// Guarda, por partido y minuto, los remates acumulados de cada equipo en Upstash Redis (REST).
// Solo 1.ª y 2.ª de las 5 grandes ligas. Protegido con POLL_KEY. No devuelve datos de PitchAPI ni claves.
const LIGAS=new Set(["l_0ErfuF","l_3kyHLd","l_4WFCIZ","l_4DWyTT","l_0ALvwF","l_0jy5yE","l_1Isor4","l_3hvsne","l_3FJFUl","l_0275VP"]);
const redis=()=>{ // acepta cualquier prefijo que ponga Vercel (p. ej. IMPULSO_KV_REST_API_URL); nunca el token de solo lectura
 const ks=Object.keys(process.env),f=re=>{const k=ks.find(x=>re.test(x)&&process.env[x]);return k?process.env[k]:null};
 const url=f(/(^|_)(UPSTASH_REDIS_REST_URL|KV_REST_API_URL)$/),token=f(/(^|_)(UPSTASH_REDIS_REST_TOKEN|KV_REST_API_TOKEN)$/);
 return url&&token?{url:url.replace(/\/$/,""),token}:null};
async function cmds(r,list){const x=await fetch(r.url+"/pipeline",{method:"POST",headers:{Authorization:"Bearer "+r.token,"Content-Type":"application/json"},body:JSON.stringify(list),signal:AbortSignal.timeout(8000)});if(!x.ok)throw Error("redis "+x.status);return x.json()}
async function pitch(path,key){const x=await fetch("https://api.pitchapi.dev/v1/"+path,{headers:{"X-API-KEY":key,Accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(9000)});if(!x.ok)throw Error("pitch "+x.status);return (await x.json()).data}
const num=v=>{const n=parseFloat(v);return Number.isFinite(n)?n:0};
module.exports=async(req,res)=>{
 res.setHeader("Cache-Control","no-store");
 const clave=String(process.env.POLL_KEY||"").trim(); // trim: al pegar la clave en Vercel suele colarse un espacio o salto de linea
 if(!clave||String(req.query?.k||"").trim()!==clave){res.status(401).json({ok:false});return}
 // Clave propia del sondeo (PITCHAPI_POLL_KEY): solo la lee este archivo, protegido por POLL_KEY. api/pitch.js (GET) no la usa.
 const key=(process.env.PITCHAPI_POLL_KEY||process.env.PITCHAPI_API_KEY||"").trim(),r=redis();
 if(!key||!r){res.status(500).json({ok:false,error:"config",falta:[...(key?[]:["pitchapi"]),...(r?[]:["redis"])]});return}
 try{
  const hoy=new Date(),dias=[hoy.toISOString().slice(0,10)];
  if(hoy.getUTCHours()<3)dias.push(new Date(hoy-864e5).toISOString().slice(0,10)); // partidos que cruzan la medianoche
  const vivos=[];
  for(const d of dias){const j=await pitch("date/"+d+"?status=all",key);for(const m of j?.matches||[]){ // la lista del dia va con retraso (marca "not_started" partidos ya en juego): se mira por hora de inicio y /live decide
   if(!LIGAS.has(m.league?.id)||m.status==="finished"||vivos.includes(m.id))continue;
   const t=Date.parse(m.time_utc),dt=Date.now()-t;
   if(m.status==="started"||(Number.isFinite(t)&&dt>-6e5&&dt<126e5))vivos.push(m.id)}}
  const orden=[];let n=0;
  for(const id of vivos.slice(0,14)){
   try{
    const l=await pitch("matches/"+id+"/live",key),cl=l?.clock||{};
    if(!l?.live||/^(HT|half.?time|break)$/i.test(String(cl.period||"")))continue;
    const mi=Number.isFinite(cl.elapsed_seconds)?Math.floor(cl.elapsed_seconds/60):Number.isFinite(cl.minute)?cl.minute:null;
    const it=(Array.isArray(l.stats)?l.stats:[]).find(x=>x?.key==="total_shots");if(mi==null||!it)continue;const t=[it.home,it.away];
    const k="h23:"+id;orden.push(["HSET",k,String(mi),JSON.stringify([num(t[0]),num(t[1])])],["EXPIRE",k,"259200"]);n++;
   }catch{}
  }
  if(orden.length)await cmds(r,orden);
  res.status(200).json({ok:true,vivos:vivos.length,guardados:n});
 }catch(e){res.status(200).json({ok:false,error:String(e.message||e).slice(0,60)})}
};
