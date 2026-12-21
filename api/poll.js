// R51 · Sondeo del impulso en directo. Lo llama un cron externo (cron-job.org) cada minuto.
// Guarda, por partido y minuto, los remates acumulados de cada equipo en Upstash Redis (REST).
// Solo 1.ª y 2.ª de las 5 grandes ligas + Champions, Europa League y Conference League (R64). Protegido con POLL_KEY. No devuelve datos de PitchAPI ni claves.
const LIGAS=new Set(["l_0ErfuF","l_3kyHLd","l_4WFCIZ","l_4DWyTT","l_0ALvwF","l_0jy5yE","l_1Isor4","l_3hvsne","l_3FJFUl","l_0275VP","l_0bfbkO","l_38d9HA","l_2WZ2tt"]);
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
  const seguros=[],posibles=[];
  for(const d of dias){const j=await pitch("date/"+d+"?status=all",key);for(const m of j?.matches||[]){ // la lista del dia va con retraso (marca "not_started" partidos ya en juego): se mira por hora de inicio y /live decide
   if(!LIGAS.has(m.league?.id)||m.status==="finished"||seguros.includes(m.id)||posibles.includes(m.id))continue;
   const t=Date.parse(m.time_utc),dt=Date.now()-t;
   if(m.status==="started")seguros.push(m.id);else if(Number.isFinite(t)&&dt>-6e5&&dt<126e5)posibles.push(m.id)}}
  const vivos=[...seguros,...posibles],orden=[];let n=0;
  // R64: con las copas europeas puede haber ~20 partidos a la vez: se piden de 5 en 5 (rapido y sin ráfagas) y como mucho 20 por pasada
  const uno=async id=>{
   const out=[];
   try{
    const l=await pitch("matches/"+id+"/live",key),cl=l?.clock||{};
    if(!l?.live||/^(HT|half.?time|break)$/i.test(String(cl.period||"")))return out;
    const mi=Number.isFinite(cl.elapsed_seconds)?Math.floor(cl.elapsed_seconds/60):Number.isFinite(cl.minute)?cl.minute:null;
    const st=Array.isArray(l.stats)?l.stats:[],g=q=>{const x=st.find(y=>y?.key===q);return x?[num(x.home),num(x.away)]:null};
    const it=g("total_shots");if(mi==null||!it)return out;
    // s23: estadisticas acumuladas por minuto (remates, pases en campo rival, toques en el area, xG...). R64: ya no se escribe h23 (solo remates, redundante) y el EXPIRE solo cada 10 min: 4 comandos/min -> ~1
    const k2="s23:"+id,rica={sh:it,op:g("opposition_half_passes"),tb:g("touches_opp_box"),co:g("corners"),xg:g("expected_goals"),bc:g("big_chance"),po:g("BallPossesion"),sot:g("ShotsOnTarget"),ib:g("shots_inside_box")};
    out.push(["HSET",k2,String(mi),JSON.stringify(rica)]);if(mi%10===0||mi<2)out.push(["EXPIRE",k2,"1209600"]);
    // R59: PitchAPI da el asistente solo en directo (los partidos terminados no lo traen): se guarda aqui 30 dias
    let hayGol=false;for(const e of Array.isArray(l.events)?l.events:[]){const an=e?.assist?.name;if(e?.type==="goal"&&an&&e.player?.name){const a=String(an).replace(/^assist by\s+/i,"").slice(0,60);out.push(["HSET","g23:"+id,[e.minute,e.added||0,e.team_id,e.player.name].join("|").slice(0,120),JSON.stringify({m:+e.minute||0,d:+e.added||0,t:e.team_id,p:String(e.player.name).slice(0,60),a})]);hayGol=true}}
    if(hayGol)out.push(["EXPIRE","g23:"+id,"2592000"]);
   }catch{return []}
   return out;
  };
  const lote=vivos.slice(0,20);
  for(let i=0;i<lote.length;i+=5){const rs=await Promise.all(lote.slice(i,i+5).map(uno));for(const o of rs)if(o.length){orden.push(...o);n++}}
  if(orden.length)await cmds(r,orden);
  res.status(200).json({ok:true,vivos:vivos.length,guardados:n});
 }catch(e){res.status(200).json({ok:false,error:String(e.message||e).slice(0,60)})}
};
