// SportStatsAPI: lista cerrada de copas contrastada con su catálogo; solo lectura.
const IDs=new Set('l2u l49 l6r l3h l3b l5t l1a l57 l7a l3o l81 l5o l82 l5g l9n l70 l10 l3u l68 l2d l2v l69 ldy7 lquq l8j l8k l8p l5w l8l l8r lb2 lkw lqur loze'.split(' '));
const memory=new Map(),pending=new Map();
function n(v){return typeof v==='number'&&Number.isFinite(v)?v:null}
function row(x,id){
 if(x.league_code!==id||!x.code||!x.start_at||!x.home_team?.name||!x.away_team?.name)return null;
 const status={scheduled:'scheduled',finished:'finished',final:'finished',live:'in_progress',in_progress:'in_progress',postponed:'postponed',cancelled:'cancelled',canceled:'cancelled',suspended:'suspended'}[x.status_code]||'unknown';
 return {id:'ss_'+x.code,l:'ss_'+id,h:{id:'ss_'+(x.home_team.code||x.home_team.id||x.home_team.name),name:x.home_team.display_name||x.home_team.name},a:{id:'ss_'+(x.away_team.code||x.away_team.id||x.away_team.name),name:x.away_team.display_name||x.away_team.name},utc:x.start_at,status,hg:n(x.home_team.score),ag:n(x.away_team.score),season:x.season};
}
const iso=d=>new Date(d).toISOString().slice(0,10);
async function load(id,key){const day=new Date().toISOString().slice(0,10),center=Date.parse(day+'T12:00:00Z'),q=new URLSearchParams({league_id:id,date_from:iso(center-3*864e5),date_to:iso(center+3*864e5),limit:'100',offset:'0'});
 const res=await fetch('https://api.sportstatsapi.com/api/v1/soccer/matches?'+q,{headers:{Authorization:'Bearer '+key,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(15000)});if(!res.ok)throw res.status;let data=await res.json();if(data.success!==true||!Array.isArray(data.data))throw 'FORMATO';const rows=data.data.map(x=>row(x,id)).filter(Boolean);const total=Number(data.meta?.total);return {data:rows,at:Date.now(),total:Number.isFinite(total)?total:null,incompleto:data.meta?.has_more===true||(Number.isFinite(total)&&total>data.data.length)} }
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store');
 const local=req.method==='POST';if(!local&&req.method!=='GET')return res.status(405).end();
 const id=String(req.query?.id||'');if(!IDs.has(id))return res.status(400).json({error:'COMPETICION'});
 const supplied=req.headers?.['x-sportstats-key'];
 const key=local?(typeof supplied==='string'&&/^sk_live_[A-Za-z0-9_-]{10,180}$/.test(supplied)?supplied:null):process.env.SPORTSTATS_API_KEY?.trim();
 if(!key)return res.status(local?400:503).json({error:'SIN_CLAVE'});
 const scope=require('node:crypto').createHash('sha256').update(key).digest('hex')+':'+id;
 try{let x=memory.get(scope);if(!x||Date.now()-x.at>12*3600e3){if(!pending.has(scope))pending.set(scope,load(id,key).finally(()=>pending.delete(scope)));x=await pending.get(scope);memory.set(scope,x)}
  if(!local)res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage=43200, stale-while-revalidate=300');
  return res.status(200).json(x)
 }catch(e){if(e===429)res.setHeader('Retry-After','900');return res.status(e===429?429:[401,403].includes(e)?e:502).json({error:e===429?'LIMITE':[401,403].includes(e)?'CLAVE':'PROVEEDOR'})}
};
module.exports._test={row,IDs};
