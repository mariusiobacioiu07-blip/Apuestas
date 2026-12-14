/* Diagnóstico V41: solo lectura; datos y progreso locales a este navegador. */
(()=>{'use strict';
const $v=id=>document.getElementById(id), delay=ms=>new Promise(r=>setTimeout(r,ms));
const DB='pitch_diagnostico_v41',VERSION=1, OPS=['','stats','players','players/halves','lineups','events','shots','advanced','advanced/players','advanced/network','momentum','heatmaps'];
let db, running=false, stopping=false, state=null, notice="";
const status=s=>{$v('v41status').textContent=s};
function openDB(){return new Promise((ok,no)=>{const q=indexedDB.open(DB,VERSION);q.onupgradeneeded=()=>{q.result.createObjectStore('meta');q.result.createObjectStore('resultados',{keyPath:'path'})};q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})}
function op(store,mode,fn){return new Promise((ok,no)=>{const t=db.transaction(store,mode);let q;try{q=fn(t.objectStore(store))}catch(e){no(e);return}t.oncomplete=()=>ok(q?.result);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error||Error('Almacenamiento interrumpido'))})}
const save=()=>op('meta','readwrite',s=>s.put(state,'estado'));
const get=p=>op('resultados','readonly',s=>s.get(p));
const put=o=>op('resultados','readwrite',s=>s.put(o));
const all=()=>op('resultados','readonly',s=>s.getAll());
const clean=x=>{let s=JSON.stringify(x);if(typeof KP==='string'&&KP)s=s.split(KP).join('[CLAVE OCULTA]');return JSON.parse(s.replace(/pk_live_[A-Za-z0-9_-]{10,180}/g,'[CLAVE OCULTA]'))};
const arr=x=>Array.isArray(x)?x:Array.isArray(x?.matches)?x.matches:Array.isArray(x?.leagues)?x.leagues:Array.isArray(x?.items)?x.items:[];
const unwrap=x=>x?.data??x;
function seasons(l){const raw=Array.isArray(l.seasons)?l.seasons:[];const a=raw.map(x=>typeof x==='object'?(x.name??x.season??x.year??x.id):x).filter(x=>x!=null).map(String).filter(x=>/^[\w\-/]{1,24}$/.test(x)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));const out=a.slice(-2);const old=a.find(x=>/^2021(?:\D|$)/.test(x));if(old&&!out.includes(old))out.push(old);if(!old)out.push('2021');return [...new Set(out)].slice(0,3)}
function add(path,meta){if(!state.queue.some(t=>t.path===path))state.queue.push({path,meta})}
function matchlist(body){return arr(unwrap(body)).filter(x=>/^m_[a-zA-Z0-9]{3,24}$/.test(String(x.id||'')))}
function process(task,rec){if(rec.status!==200)return;const d=unwrap(rec.body);
 if(task.kind==='catalog'){
  const leagues=arr(d).filter(x=>/^[A-Za-z0-9][A-Za-z0-9_-]{2,31}$/.test(String(x.id||'')));
  state.leagues=leagues.length;
  for(const l of leagues){const meta={liga_id:l.id,liga:l.name||'',pais:l.country_code||l.country?.name||'',temporadas_anunciadas:l.seasons||[]};add('leagues/'+l.id+'/matches?status=played',{...meta,temporada:'actual_sin_filtro'});for(const season of seasons(l))add('leagues/'+l.id+'/matches?season='+encodeURIComponent(season)+'&status=played',{...meta,temporada:season})}
 }
 if(task.meta?.liga_id&&/\/matches\?/.test(task.path)){
  let matches=matchlist(rec.body).sort((a,b)=>String(b.time_utc||b.date||'').localeCompare(String(a.time_utc||a.date||'')));
  const match=matches[0];if(match){for(const suffix of OPS){let path='matches/'+match.id+(suffix?'/'+suffix:'');add(path,{...task.meta,partido_id:match.id,partido_fecha:match.time_utc||null,endpoint:suffix||'match'})}}
 }
}
async function request(path){
 let last;for(let i=0;i<3;i++){
  try{const c=new AbortController(),timer=setTimeout(()=>c.abort(),20000);let r;try{r=await fetch('api/diag?path='+encodeURIComponent(path),{method:'POST',headers:KP?{'X-Pitch-Key':KP}:{},credentials:'omit',cache:'no-store',signal:c.signal})}finally{clearTimeout(timer)}
   let body;try{body=await r.json()}catch{body={error:'RESPUESTA_NO_JSON'}}
   last={status:r.status,body:clean(body),fecha:new Date().toISOString(),intentos:i+1,limites:Object.fromEntries(['retry-after','x-ratelimit-limit','x-ratelimit-remaining','x-ratelimit-reset'].map(h=>[h,r.headers.get(h)]).filter(x=>x[1]!==null))};
   if(r.status===429){if(i<2){status('Límite temporal: esperando antes de reintentar…');let n=Number(r.headers.get('Retry-After'));await delay(Math.max(10000,Math.min(60000,(Number.isFinite(n)&&n>0?n:60)*1000)));continue}last.pausar=true;return last}
   if([500,502,503,504].includes(r.status)){if(i<2){await delay(2000*(i+1));continue}last.pausar=true}return last;
  }catch(e){last={status:0,body:{error:e.name==='AbortError'?'TIMEOUT':'RED'},fecha:new Date().toISOString(),intentos:i+1};if(i<2)await delay(2000*(i+1))}
 }last.pausar=true;return last;
}
function ui(){if(!state){status('V41: listo para iniciar.');return}status((notice?notice+' · ':'')+'V41: '+state.cursor+' / '+state.queue.length+' consultas procesadas · '+(state.leagues||0)+' competiciones · '+(running?'en marcha':state.done?'finalizado':'pausado')+'.');$v('v41zip').disabled=state.cursor===0;$v('v41go').textContent=state.done?'Diagnóstico integral PitchAPI V41 · terminado':'Diagnóstico integral PitchAPI V41'+(state.cursor?' · reanudar':'');}
async function run(){if(running)return;if(!KP){status('No se encontró la clave PitchAPI en este navegador. Ábrelo desde la app o introdúcela en el campo PitchAPI de esta página.');return}running=true;stopping=false;notice='';$v('v41go').disabled=true;$v('v41pause').disabled=false;
 try{
  if(!state){state={version:'v41.1',created:new Date().toISOString(),cursor:0,queue:[{path:'leagues',kind:'catalog'}],leagues:0,done:false};await save()}
  while(state.cursor<state.queue.length&&!stopping){
   const task=state.queue[state.cursor];let rec=await get(task.path);
   if(!rec){rec=await request(task.path);if(rec.pausar){notice='Conexión o límite: vuelve a pulsar Reanudar más tarde';break}if(rec.status===401||(rec.status===403&&task.kind==='catalog')){notice='Acceso denegado: comprueba la clave en Ajustes';break}rec={path:task.path,meta:task.meta||{},...rec};await put(rec)}
   if(rec.status===401||rec.status===403&&task.kind==='catalog'){notice='Acceso denegado: comprueba la clave en Ajustes';break}
   process(task,rec);state.cursor++;await save();ui();
   if(state.cursor%20===0)await delay(2000);else await delay(1200);
  }
  if(state.cursor>=state.queue.length)state.done=true;await save();
 }catch(e){notice='Diagnóstico pausado: '+(e?.name==='QuotaExceededError'?'almacenamiento lleno; guarda el ZIP parcial':String(e?.message||e));}
 finally{running=false;$v('v41go').disabled=false;$v('v41pause').disabled=true;ui()}
}
function collectKeys(x,set){if(Array.isArray(x)){for(const a of x)collectKeys(a,set)}else if(x&&typeof x==='object'){for(const [k,v] of Object.entries(x)){set.add(k.toLowerCase());if(k==='key'&&typeof v==='string')set.add(v.toLowerCase());collectKeys(v,set)}}}
async function exportZip(){try{
 const records=await all(),metrics=await fetch('catalogo_metricas_v41.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('No se encuentra catalogo_metricas_v41.json');return r.json()});
 const cleanState=clean(state), keys=new Set();for(const r of records)if(r.status===200)collectKeys(r.body,keys);
 const inv=metrics.map(m=>({...m,comprobacion_global:keys.has(m.name.toLowerCase())?'clave observada; revisar contexto y valor':'no identificada automaticamente; revisar respuestas; no implica ausencia'}));
 const summary={version:'v41.1',fecha:new Date().toISOString(),aviso:'Muestreo: hasta un partido por liga y temporada consultada; los campos nulos no son ceros. HTTP 404, 403, 429 y errores de red no son equivalentes. Solo la propia cuenta informa del acceso; no se ha probado otro plan. La existencia de una clave no demuestra que tenga valor ni que sea predictiva.',catalogo_metricas:metrics.length,partidas_procesadas:state.cursor,consultas_previstas_actuales:state.queue.length,completo:!!state.done,registros:records.length,metricas:inv};
 const files=[['resumen.json',Z36.seg(JSON.stringify(clean(summary),null,2))],['estado.json',Z36.seg(JSON.stringify(cleanState,null,2))],['respuestas.ndjson',Z36.seg(records.map(r=>JSON.stringify(clean(r))).join('\n'))],['LEEME.txt',Z36.seg('Muestra de respuestas reales. No incluye credenciales. Mantenga el ZIP privado: contiene datos deportivos y detalles del diagnóstico. El inventario de métricas es orientativo y necesita revisión de rutas y valores. No es un conjunto suficiente para validar modelos.\n')]];
 const blob=Z36.zip(files);const name='diagnostico_integral_pitch_v41_'+new Date().toISOString().slice(0,10)+'.zip';let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);status('ZIP preparado: '+name+'. Puedes seguir o reanudar el diagnóstico.');
 }catch(e){status('No se pudo crear el ZIP: '+String(e.message||e))}}
$v('v41go').onclick=()=>{const manual=$v('kp').value.trim();if(manual)KP=manual;run()};$v('v41pause').onclick=()=>{stopping=true;status('Pausando tras la consulta actual…')};$v('v41zip').onclick=exportZip;
(async()=>{try{db=await openDB();state=await op('meta','readonly',s=>s.get('estado'));$v('v41go').disabled=false;ui()}catch(e){status('No se puede utilizar el almacenamiento local: '+String(e.message||e))}})();
})();
