// Diagnóstico de PitchAPI (solo lectura). Archivo NUEVO: no cambia api/pitch.js ni la app.
// Reenvía tal cual la respuesta de rutas GET permitidas para inventariar campos. No guarda ni registra claves.
const OK=/^(leagues(\/[A-Za-z0-9_-]+(\/matches)?)?|date\/\d{4}-\d\d-\d\d|matches\/m_[A-Za-z0-9]{3,24}(\/(players(\/halves)?|lineups|events|stats|summary|shots|advanced\/players|advanced\/teams))?)$/;
const QS=/^(\?(season|status|date|from|to)=[A-Za-z0-9_\-\/]{1,24}(&(season|status|date|from|to)=[A-Za-z0-9_\-\/]{1,24}){0,3})?$/;
let minute=[];
module.exports=async(req,res)=>{
 res.setHeader("Cache-Control","private, no-store");
 if(req.method!=="POST")return res.status(405).end();
 const key=req.headers?.["x-pitch-key"];
 const k=typeof key==="string"&&/^pk_live_[A-Za-z0-9_-]{10,180}$/.test(key)?key:process.env.PITCHAPI_API_KEY?.trim();
 if(!k)return res.status(400).json({error:"SIN_CLAVE"});
 const path=String(req.query.path||""),i=path.indexOf("?"),p=i<0?path:path.slice(0,i),q=i<0?"":path.slice(i);
 if(!OK.test(p)||!QS.test(q))return res.status(400).json({error:"RUTA_NO_PERMITIDA"});
 const now=Date.now();minute=minute.filter(t=>now-t<60000);if(minute.length>=60)return res.status(429).json({error:"LIMITE_LOCAL"});minute.push(now);
 try{
  const r=await fetch("https://api.pitchapi.dev/v1/"+p+q,{headers:{"X-API-KEY":k,Accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(15000)});
  const body=await r.text();
  res.status(r.status).setHeader("Content-Type","application/json");return res.send(body.slice(0,3e6));
 }catch(e){return res.status(502).json({error:"RED"})}
};
