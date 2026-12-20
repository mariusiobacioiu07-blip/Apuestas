// Adaptador de solo lectura. No incluir credenciales en las URL, las respuestas ni los registros.
const memory=new Map(),pending=new Map(),minute=[];
let day="",used=0,wait=0;
const leagues=new Set("l_0ErfuF l_3kyHLd l_4WFCIZ l_4DWyTT l_0ahLw8 l_1W6idJ l_0ALvwF l_0jy5yE l_1Isor4 l_3hvsne l_3FJFUl l_0275VP l_4H43wr l_4QexZg l_2L6d1F l_0S1uaf l_3xwVF2 l_1LMdEO l_49Zmno l_0uqFK8 l_1XsMdH l_3zsMpo l_4d6Bwl l_214sqK l_0kSJLz l_2Mh0jT l_3Ci5Cg l_1eJSA7".split(" "));
// Solo competiciones nacionales de primera división y MLS. IDs resueltos por país y nombre.
const pacifico={JPN:["Japan|JP|JPN","J. League|J1 League|J. League Division 1|J1"],AUS:["Australia|AU|AUS","A-League|A-League Men|A-League Men Australia"]};
const america={
 MEX:["Mexico|MX|MEX","Liga MX"],ARG:["Argentina|AR|ARG","Liga Profesional"],
 USA:["United States|USA|US|United States of America","MLS|Major League Soccer"],
 PER:["Peru|PE|PER","Liga 1"],BRA:["Brazil|Brasil|BR|BRA","Serie A"],
 COL:["Colombia|CO|COL","Primera A"],CHL:["Chile|CL|CHL","Liga de Primera"],
 ECU:["Ecuador|EC|ECU","Serie A"],PRY:["Paraguay|PY|PRY","Division Profesional"],
 BOL:["Bolivia|BO|BOL","Primera Division"],VEN:["Venezuela|VE|VEN","Primera Division"]
};
const normal28=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
function catalog28(data){
 const rows=Array.isArray(data)?data:data.leagues;
 if(!Array.isArray(rows))throw Error();
 const out={};
 for(const [code,[countries,names]] of Object.entries({...america,...pacifico})){
  const matches=rows.filter(x=>countries.split("|").map(normal28).includes(normal28(x.country?.name||x.country_name||x.country?.code||x.country||x.country_code))&&
   names.split("|").map(normal28).includes(normal28(x.name))&&/^l_[a-zA-Z0-9_-]+$/.test(x.id));
  if(matches.length===1)out[code]=matches[0].id;
 }
 if(!Object.keys(out).length)throw Error();
 return out;
}
async function catalogFor(key){
 const id=require("node:crypto").createHash("sha256").update(key).digest("hex")+":leagues";
 const last=memory.get(id);
 if(last&&Date.now()-last.at<86400000)return last;
 if(!pending.has(id))pending.set(id,load("leagues","catalog",key).then(x=>{
  if(memory.size>=300)memory.delete(memory.keys().next().value);
  memory.set(id,x);return x
 }).finally(()=>pending.delete(id)));
 return pending.get(id);
}
function ruta(op,id){
 if(op==="catalog"&&["america","ligas30"].includes(id))return ["leagues",86400];
 if(op==="pacifico"&&Object.hasOwn(pacifico,id))return ["pacifico/"+id,1800];
 if(op==="america"&&Object.hasOwn(america,id))return ["america/"+id,1800];
 if(op==="day"&&/^\d{4}-\d\d-\d\d$/.test(id)&&Date.parse(id)>=Date.now()-34*86400000&&Date.parse(id)<Date.now()+10*86400000)return ['date/'+id+'?status=all',120];
 if(op==="league"&&leagues.has(id))return ['leagues/'+id+'/matches?status=all',1800];
 if(!/^m_[a-zA-Z0-9]{3,24}$/.test(id))return;
 const limits={live:20,stats:900,events:900,lineups:600,advanced:3600};
 if(op==="momentum")return ['matches/'+id+'/momentum',300];
 if(op==="momentumlive")return ['matches/'+id+'/momentum',45];
 if(Object.hasOwn(limits,op))return ['matches/'+id+'/'+op,limits[op]];
}
const team=t=>({id:t?.id,name:t?.name});
const row=x=>({id:x.id,l:String((x.league||x.competition||x.tournament)?.id??x.league_id??x.competition_id??"")||undefined,season:x.league?.season??x.season,h:team(x.home_team),a:team(x.away_team),utc:x.time_utc,status:x.status,hg:x.score_home,ag:x.score_away});
const coordenada=v=>typeof v==="number"&&Number.isFinite(v)?v:null;
const line=t=>{if(!t)return null;const st=(t.starters||[]).filter(x=>x&&x.name);return {formation:t.formation,confirmed:t.confirmed===true,names:st.map(x=>x.name),xy:st.map(x=>[coordenada(x.pitch_x),coordenada(x.pitch_y)])}};
const events=l=>(l||[]).map(x=>{const t=x.event_type||x.type,sub=/sub/i.test(String(t||""));
 return {type:t,min:x.minute,add:x.minute_added??x.added,period:x.period,team:x.team_id,
  name:sub?(x.player?.name||x.player_out?.name):(x.player?.name||x.player_in?.name),out:x.player_out?.name,inn:x.sub_in_player?.name||x.player_in?.name,
  detail:x.detail,own:x.is_own_goal,pen:x.is_penalty,ast:(()=>{const a=x.assist,n=typeof a==='string'?a:a?.name;return n?String(n).replace(/^assist by\s+/i,'').slice(0,60):undefined})()}});
function stats(items){
 const out=Object.create(null);
 for(const {key,home,away} of items||[]){
  if(!key)continue;
  const n=x=>x==null||x===""||!Number.isFinite(parseFloat(x))?null:parseFloat(x);
  out[key]=[n(home),n(away)];
 }
 return out;
}
function compact(op,d){
 if(op==="catalog")return catalog28(d);
 if(op==="day"||op==="league")return d.matches.map(row);
 if(op==="stats")return Object.fromEntries(d.periods.map(p=>[p.period,stats(p.groups.flatMap(g=>g.items))]));
 if(op==="events")return events(d.events);
 if(op==="lineups")return [line(d.home),line(d.away)];
 if(op==="advanced")return d.teams.map(x=>({id:x.team.id,ppda:x.defending?.ppda,tilt:x.territory?.field_tilt,xt:x.possession_value?.xt_total,vaep:x.possession_value?.vaep_total}));
 if(op==="momentum"||op==="momentumlive")return (d.points||[]).filter(x=>Number.isFinite(x.minute)&&Number.isFinite(x.value)).map(x=>[x.minute,x.value]);
 if(op==="live")return {...row(d),id:d.match_id,live:d.live,clock:d.clock,stamp:d.fetched_at,stale:d.stale,age:d.age_seconds,
 stats:{All:stats(d.stats),FirstHalf:stats(d.stats_halves?.first),SecondHalf:stats(d.stats_halves?.second)},
 events:events(d.events),lineups:[line(d.lineups?.home),line(d.lineups?.away)]};
}
async function load(path,op,key){
 if(op==="america"||op==="pacifico"){
  const id=(await catalogFor(key)).data[path.split("/")[1]];
  if(!id)throw 404;
  return load("leagues/"+id+"/matches?status=all","league",key);
 }
 const now=Date.now(),date=new Date(now).toISOString().slice(0,10);
 if(day!==date){day=date;used=0}
 while(minute.length&&now-minute[0]>=60000)minute.shift();
 if(used>=12000||now<wait||minute.length>=50)throw 429;
 used++;minute.push(now);
 const r=await fetch('https://api.pitchapi.dev/v1/'+path,{headers:{'X-API-KEY':key,Accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(14000)});
 if(r.status===429)wait=now+Math.max(60,Number(r.headers.get("retry-after"))||60)*1000;
 if(!r.ok)throw r.status;
 try{
  const result=await r.json(),data=result?.data??result;
  if((op==="day"||op==="league")&&Array.isArray(data))return {data:data.map(row),at:Date.now()};
  if(!data)throw Error();
  return {data:compact(op,data),at:Date.now()};
 }catch{throw "FORMAT"}
}
module.exports=async(req,res)=>{
 res.setHeader("Cache-Control","private, no-store");
 const local=req.method==="POST";
 if(!local&&req.method!=="GET")return res.status(405).end();
 const supplied=req.headers?.["x-pitch-key"]||req.headers?.authorization?.replace(/^Bearer /,"");
 const key=local?(typeof supplied==="string"&&/^pk_live_[A-Za-z0-9_-]{10,180}$/.test(supplied)?supplied:null):process.env.PITCHAPI_API_KEY?.trim();
 if(!key)return res.status(503).json({error:local?"MISSING_HEADER":"NO_KEY"});
 const {op,id}=req.query;
 const info=typeof op==="string"&&typeof id==="string"&&ruta(op,id);
 if(!info)return res.status(400).json({error:"INVALID"});
 const [path,ttl]=info;
 const scope=require("node:crypto").createHash("sha256").update(key).digest("hex")+":"+path;
 try{
  let result=memory.get(scope);
  if(!result||Date.now()-result.at>=ttl*1000){
   if(!pending.has(scope))pending.set(scope,load(path,op,key).finally(()=>pending.delete(scope)));
   result=await pending.get(scope);
   if(memory.size>=300)memory.delete(memory.keys().next().value);
   memory.set(scope,result);
  }
  if(!local)res.setHeader("Cache-Control","public, max-age=0, must-revalidate");
  if(!local)res.setHeader("Vercel-CDN-Cache-Control","public, s-maxage="+Math.max(1,ttl-Math.ceil((Date.now()-result.at)/1000)));
  return res.status(200).json(result);
 }catch(e){
  const status=e?.name==="TimeoutError"?504:[401,403,404,429,503,504].includes(e)?e:502;
  if(status===429)res.setHeader("Retry-After","60");
  return res.status(status).json({error:e==="FORMAT"?"FORMAT":status===401?"KEY":status===429?"LIMIT":"PITCH"});
 }
};
