// R51 · Devuelve la historia minuto a minuto de remates de un partido (la que guarda api/poll.js).
const redis=()=>{ // acepta cualquier prefijo que ponga Vercel (p. ej. IMPULSO_KV_REST_API_URL); nunca el token de solo lectura
 const ks=Object.keys(process.env),f=re=>{const k=ks.find(x=>re.test(x)&&process.env[x]);return k?process.env[k]:null};
 const url=f(/(^|_)(UPSTASH_REDIS_REST_URL|KV_REST_API_URL)$/),token=f(/(^|_)(UPSTASH_REDIS_REST_TOKEN|KV_REST_API_TOKEN)$/);
 return url&&token?{url:url.replace(/\/$/,""),token}:null};
module.exports=async(req,res)=>{
 const id=String(req.query?.id||"");
 if(!/^m_[a-zA-Z0-9]{3,24}$/.test(id)){res.status(400).json({data:[]});return}
 const ast=req.query?.ast==="1"; // R59: goles con asistente guardados en directo
 const full=req.query?.full==="1"; // R56: estadisticas completas por minuto (para calibrar)
 const r=redis();if(!r){res.setHeader("Cache-Control","no-store");res.status(200).json({data:[]});return}
 try{
  const x=await fetch(r.url+"/pipeline",{method:"POST",headers:{Authorization:"Bearer "+r.token,"Content-Type":"application/json"},body:JSON.stringify([["HGETALL",(ast?"g23:":full?"s23:":"h23:")+id]]),signal:AbortSignal.timeout(8000)});
  const j=await x.json(),f=j?.[0]?.result||[],out=[];
  for(let i=0;i+1<f.length;i+=2){try{const v=JSON.parse(f[i+1]);if(ast){if(v&&v.a&&v.p)out.push({m:+v.m||0,d:+v.d||0,t:v.t,p:v.p,a:v.a});continue}if(full){if(v&&typeof v==="object")out.push([+f[i],v])}else if(Array.isArray(v))out.push([+f[i],+v[0]||0,+v[1]||0])}catch{}}
  if(!ast)out.sort((a,b)=>a[0]-b[0]);
  res.setHeader("Cache-Control","public, s-maxage=20, stale-while-revalidate=40");
  res.status(200).json({data:out});
 }catch{res.setHeader("Cache-Control","no-store");res.status(200).json({data:[]})}
};
