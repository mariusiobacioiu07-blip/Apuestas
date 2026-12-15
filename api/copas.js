// SportStatsAPI: lista cerrada de copas contrastada con su catálogo; solo lectura.
const IDs=new Set('l2u l49 l6r l3h l3b l5t l1a l57 l7a l3o l81 l5o l82 l5g l9n l70 l10 l3u l68 l2d l2v l69 ldy7 lquq l8j l8k l8p l5w l8l l8r lb2 lkw lqur loze l2z'.split(' '));
const memory=new Map(),pending=new Map();
function n(v){return typeof v==='number'&&Number.isFinite(v)?v:null}
// R16: marcadores por periodo (documentación SportStatsAPI): full_time_score = 90 minutos; periods[] FT/ET acumulados.
const sc=v=>{const m=/^\s*(\d+)\s*[-:–]\s*(\d+)\s*$/.exec(String(v??''));return m?[Number(m[1]),Number(m[2])]:null};
function periodos(x){let ft=sc(x.full_time_score);if(!ft&&Array.isArray(x.periods)){const p=x.periods.find(p=>p&&p.cumulative===true&&/^(ft|full|90|regular|2)/i.test(String(p.period??p.label??''))&&Number.isInteger(p.home)&&Number.isInteger(p.away));if(p)ft=[p.home,p.away]}
 return {ft,ht:sc(x.half_time_score),et:sc(x.extra_time_score),pen:sc(x.penalty_score)}}
function row(x,id){
 if(x.league_code!==id||!x.code||!x.start_at||!x.home_team?.name||!x.away_team?.name)return null;
 const status={scheduled:'scheduled',finished:'finished',final:'finished',live:'in_progress',in_progress:'in_progress',postponed:'postponed',cancelled:'cancelled',canceled:'cancelled',suspended:'suspended'}[x.status_code]||'unknown';
 const per=periodos(x);
 return {...per,id:'ss_'+x.code,l:'ss_'+id,h:{id:'ss_'+(x.home_team.code||x.home_team.id||x.home_team.name),name:x.home_team.display_name||x.home_team.name},a:{id:'ss_'+(x.away_team.code||x.away_team.id||x.away_team.name),name:x.away_team.display_name||x.away_team.name},utc:x.start_at,status,hg:n(x.home_team.score),ag:n(x.away_team.score),season:x.season};
}
const iso=d=>new Date(d).toISOString().slice(0,10);
function quota(r){const value=r.headers?.get?.('x-quota-remaining');const max=r.headers?.get?.('x-quota-limit');return {restantes:value!==null&&value!==undefined&&/^\d+$/.test(value)?Number(value):null,limite:max!==null&&max!==undefined&&/^\d+$/.test(max)?Number(max):null,reset:r.headers?.get?.('x-quota-reset')||null}}
async function load(id,key){const day=new Date().toISOString().slice(0,10),center=Date.parse(day+'T12:00:00Z'),q=new URLSearchParams({league_id:id,date_from:iso(center-3*864e5),date_to:iso(center+3*864e5),limit:'100',offset:'0'});
 const res=await fetch('https://api.sportstatsapi.com/api/v1/soccer/matches?'+q,{headers:{Authorization:'Bearer '+key,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(15000)});if(!res.ok)throw res.status;let data=await res.json();if(data.success!==true||!Array.isArray(data.data))throw 'FORMATO';const rows=data.data.map(x=>row(x,id)).filter(Boolean);const total=Number(data.meta?.total);return {data:rows,at:Date.now(),total:Number.isFinite(total)?total:null,incompleto:data.meta?.has_more===true||(Number.isFinite(total)&&total>data.data.length),cuota:quota(res)} }
async function futuras(key){
 const res=await fetch('https://api.sportstatsapi.com/api/v1/soccer/leagues?future=true',{headers:{Authorization:'Bearer '+key,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(15000)});if(!res.ok)throw res.status;
 const data=await res.json();if(data.success!==true||!Array.isArray(data.data))throw 'FORMATO';
 return {data:[...new Set(data.data.map(x=>x.code).filter(x=>IDs.has(x)))],at:Date.now(),tipo:'futuras',cuota:quota(res)};
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store');
 const local=req.method==='POST';if(!local&&req.method!=='GET')return res.status(405).end();
 const op=String(req.query?.op||'partidos'),id=String(req.query?.id||'');if(!['partidos','futuras'].includes(op)||(op==='partidos'&&!IDs.has(id)))return res.status(400).json({error:'COMPETICION'});
 const supplied=req.headers?.['x-sportstats-key'];
 const key=local?(typeof supplied==='string'&&/^sk_live_[A-Za-z0-9_-]{10,180}$/.test(supplied)?supplied:null):process.env.SPORTSTATS_API_KEY?.trim();
 if(!key)return res.status(local?400:503).json({error:'SIN_CLAVE'});
 const scope=require('node:crypto').createHash('sha256').update(key).digest('hex')+':'+op+':'+id;
 try{let x=memory.get(scope);const ttl=op==='futuras'?24*3600e3:4*3600e3;if(!x||Date.now()-x.at>ttl){if(!pending.has(scope))pending.set(scope,(op==='futuras'?futuras(key):load(id,key)).finally(()=>pending.delete(scope)));x=await pending.get(scope);memory.set(scope,x)}
  if(!local)res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage='+Math.floor(ttl/1000)+', stale-while-revalidate=300');
  return res.status(200).json(x)
 }catch(e){if(e===429)res.setHeader('Retry-After','900');return res.status(e===429?429:[401,403].includes(e)?e:502).json({error:e===429?'LIMITE':[401,403].includes(e)?'CLAVE':'PROVEEDOR'})}
};
module.exports._test={row,IDs,periodos};
