// V39/V39.2 · Adaptador de solo lectura para las competiciones UEFA y los datos de jugadores de PitchAPI.
// Archivo NUEVO: no modifica api/pitch.js. Misma forma de autenticación (clave local en cabecera por POST o variable de entorno por GET).
// No incluir credenciales en URL, respuestas ni registros.
const memory=new Map(),pending=new Map(),minute=[];
let day="",used=0,wait=0;
const norm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
// Nombres posibles de cada competición en el catálogo (se elige solo si hay exactamente una coincidencia)
const UEFA={UCL:["uefachampionsleague","championsleague"],UEL:["uefaeuropaleague","europaleague"],UECL:["uefaconferenceleague","conferenceleague","uefaeuropaconferenceleague","europaconferenceleague"]};
// V39.2 · todas las competiciones del catálogo que la app aún no tiene (detección general, sin listas a mano).
// Ya incorporadas: ids fijos de la app + UEFA + América/Pacífico (resueltas por país y nombre en api/pitch.js).
const CONOCIDAS=new Set("l_0ErfuF l_3kyHLd l_4WFCIZ l_4DWyTT l_0ahLw8 l_1W6idJ l_0ALvwF l_0jy5yE l_1Isor4 l_3hvsne l_3FJFUl l_0275VP l_4H43wr l_4QexZg l_2L6d1F l_0S1uaf l_3xwVF2 l_1LMdEO l_49Zmno l_0uqFK8 l_1XsMdH l_3zsMpo l_4d6Bwl l_214sqK l_0kSJLz l_2Mh0jT l_3Ci5Cg l_1eJSA7".split(" "));
const AMERICA=new Set(["per|liga1","mex|ligamx","arg|ligaprofesional","usa|mls","bra|seriea","col|primeraa","chi|ligadeprimera","chl|ligadeprimera","ecu|seriea","par|divisionprofesional","pry|divisionprofesional","bol|primeradivision","ven|primeradivision","jpn|jleague","jpn|j1league","aus|aleague","aus|aleaguemen"]);
const ligasDe=data=>{const rows=Array.isArray(data)?data:data?.leagues;if(!Array.isArray(rows))throw "FORMAT";return rows};
function catalogo(data){
 const rows=ligasDe(data),out={};
 for(const [c,names] of Object.entries(UEFA)){
  const m=rows.filter(x=>names.includes(norm(x.name))&&/^l_[A-Za-z0-9_-]+$/.test(x.id||""));
  if(m.length===1)out[c]=m[0].id;
 }
 return out;
}
const paisDe=x=>String(x.country_code||x.country?.code||x.country||"").toUpperCase().slice(0,8);
function catalogoNuevas(data,uefaIds){
 return ligasDe(data).filter(x=>ID_COMP.test(String(x.id||""))&&!CONOCIDAS.has(x.id)&&!uefaIds.has(x.id)&&!AMERICA.has(norm(paisDe(x))+"|"+norm(x.name)))
  .map(x=>({id:String(x.id),nombre:String(x.name||"").slice(0,60),pais:paisDe(x),tipo:tipoDe(x),temporadas:(x.seasons||[]).map(String).slice(-6)}));
}

// V39.5 · copas: la competición puede venir como league, competition o tournament, y su id no siempre empieza por «l_».
const ID_COMP=/^[A-Za-z0-9][A-Za-z0-9_-]{2,31}$/;
const compDe=m=>m?.league||m?.competition||m?.tournament||null;
const idComp=m=>{const c=compDe(m);const v=c?.id??m?.league_id??m?.competition_id;return v==null?null:String(v)};
const tipoDe=c=>String(c?.type||c?.category||c?.format||c?.kind||"").slice(0,30);
const team=t=>({id:t?.id,name:t?.name});
const row=x=>({id:x.id,l:idComp(x),season:x.league?.season??x.season,h:team(x.home_team),a:team(x.away_team),utc:x.time_utc,status:x.status,hg:x.score_home,ag:x.score_away});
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
 if(op==="nuevas")return cacheado(scope+"nuevas",86400,async()=>{const d=await pide("leagues",key);return catalogoNuevas(d,new Set(Object.values(catalogo(d))))});
 // temporada de una competición nueva: actual (30 min) + la anterior completa si el plan la da (24 h; si no, se omite)
 if(op==="liga"){
  // competiciones fuera del catálogo (detectadas por los partidos del día, p. ej. copas): solo la temporada en curso
  const L=(await carga("nuevas","",key,scope)).data.find(x=>x.id===id)||{id,temporadas:[]};
  const T=L.temporadas.slice().sort(),ant=T.length>1?T[T.length-2]:null;
  const lista=d=>{const x=Array.isArray(d)?d:d?.matches;if(!Array.isArray(x))throw "FORMAT";return x.map(row)};
  return cacheado(scope+"t"+L.id,1800,async()=>{
   const act=lista(await pide("leagues/"+L.id+"/matches?status=all",key));
   let prev=[];if(ant){try{prev=(await cacheado(scope+"p"+L.id+ant,86400,async()=>lista(await pide("leagues/"+L.id+"/matches?season="+encodeURIComponent(ant)+"&status=played",key)))).data}catch{}}
   const vistos=new Set(act.map(x=>x.id));return act.concat(prev.filter(x=>!vistos.has(x.id)))});
 }
 // partidos de un día de competiciones que la app no conoce (incluidas las que no salen en el catálogo, p. ej. copas), con su nombre
 if(op==="dia"){
  return cacheado(scope+"d"+id,new Date(id+"T12:00:00Z")<Date.now()-2*86400e3?43200:1800,async()=>{
   const d=await pide("date/"+id+"?status=all",key),x=Array.isArray(d)?d:d?.matches;if(!Array.isArray(x))throw "FORMAT";
   const ue=new Set(Object.values((await carga("uefa","",key,scope)).data));
   return x.filter(m=>{const id=idComp(m);return id&&ID_COMP.test(id)&&!CONOCIDAS.has(id)&&!ue.has(id)}).map(m=>{const c=compDe(m)||{};return {...row(m),liga:{id:idComp(m),nombre:String(c.name||m.league_name||m.competition_name||"").slice(0,60),pais:paisDe(c),tipo:tipoDe(c)}}});
  });
 }
 if(op==="temporada"){
  const cat=(await carga("uefa","",key,scope)).data,lid=cat[id];if(!lid)throw 404;
  return cacheado(scope+"t"+lid,1800,async()=>{const d=await pide("leagues/"+lid+"/matches?status=all",key);const L=Array.isArray(d)?d:d?.matches;if(!Array.isArray(L))throw "FORMAT";return L.map(row)});
 }
 if(op==="jugadores")return cacheado(scope+"j"+id,900,async()=>recorta(await pide("matches/"+id+"/players",key)));
 if(op==="jugvivo")return cacheado(scope+"jv"+id,25,async()=>recorta(await pide("matches/"+id+"/players",key)));
 if(op==="jugmit")return cacheado(scope+"jm"+id,25,async()=>recorta(await pide("matches/"+id+"/players/halves",key)));
 if(op==="tiros")return cacheado(scope+"ti"+id,25,async()=>recorta(await pide("matches/"+id+"/shots",key)));
 if(op==="mapas")return cacheado(scope+"mp"+id,60,async()=>recorta(await pide("matches/"+id+"/heatmaps",key)));
 if(op==="red")return cacheado(scope+"rd"+id,60,async()=>recorta(await pide("matches/"+id+"/advanced/network",key)));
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
 const valido=op==="uefa"||op==="nuevas"||(op==="temporada"&&Object.hasOwn(UEFA,id))||(op==="liga"&&ID_COMP.test(id))||(op==="dia"&&/^\d{4}-\d\d-\d\d$/.test(id)&&Math.abs(Date.parse(id)-Date.now())<35*86400e3)||(["jugadores","jugvivo","jugmit","tiros","mapas","red","alineacion"].includes(op)&&/^m_[a-zA-Z0-9]{3,24}$/.test(id));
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
