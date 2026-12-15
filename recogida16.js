/* R16 · Recogida por ligas de la temporada actual (solo al pulsar botones; la clave nunca se exporta).
   Fase A: /players de todos los partidos jugados desde «Desde A» (equivalencia Opta↔PitchAPI y memorias tácticas).
   Fase B: endpoints avanzados de los partidos jugados desde «Desde B» (xG/xGOT/xA, remates con coordenadas, PPDA/xT/VAEP,
   redes de pases, mapas de calor, mitades, eventos y alineaciones). Reanudable; pausa ante 401/429/5xx o página oculta. */
(function(root){'use strict';
const OPS_A=['players'],OPS_B=['','stats','shots','advanced','advanced/players','advanced/network','heatmaps','events','lineups','players/halves','momentum','halves'];
const LIGAS=[['ENG','Premier League'],['ESP','LaLiga'],['ITA','Serie A'],['GER','Bundesliga'],['FRA','Ligue 1']];
const unwrap=x=>x?.data??x,arr=x=>Array.isArray(x)?x:Array.isArray(x?.matches)?x.matches:Array.isArray(x?.leagues)?x.leagues:[];
const stamp=m=>Date.parse(m.time_utc||m.date||''),jugado=m=>/^(finished|played|final|ended|ft)$/i.test(String(m.status||''));
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function idsLigas(catalog){const out={};for(const [p,n] of LIGAS){const L=catalog.filter(l=>String(l.country_code||'').toUpperCase()===p&&norm(l.name)===norm(n)&&/^[A-Za-z0-9_-]{3,32}$/.test(l.id||''));if(L.length===1)out[p]=L[0].id}return out}
function plan(porLiga,desdeA,desdeB,hasta){const out=[];const fase=(ops,desde,nombre)=>{for(const [liga,ms] of Object.entries(porLiga))for(const m of ms){const t=stamp(m);if(!/^m_[A-Za-z0-9]{3,24}$/.test(m.id||'')||!jugado(m)||!(t>=desde&&t<hasta))continue;
  for(const op of ops)out.push({path:'matches/'+m.id+(op?'/'+op:''),meta:{fase:nombre,liga,match_id:m.id,match_time:m.time_utc||m.date,home:m.home_team?.name||null,away:m.away_team?.name||null,endpoint:op||'match'}})}};
 fase(OPS_A,desdeA,'A');fase(OPS_B,desdeB,'B');const vistos=new Set();return out.filter(x=>!vistos.has(x.path)&&vistos.add(x.path)).sort((a,b)=>a.meta.fase.localeCompare(b.meta.fase)||Date.parse(a.meta.match_time)-Date.parse(b.meta.match_time))}
function clean(v,key){const s=JSON.stringify(v,(k,x)=>/^(authorization|x-api-key|x-pitch-key|api_key|apikey|access_token|secret|password)$/i.test(k)?'[OCULTO]':x);return JSON.parse((key?s.split(key).join('[OCULTO]'):s).replace(/(?:pk_live_|sk_live_)[A-Za-z0-9_-]{10,180}/g,'[OCULTO]'))}
if(typeof module!=='undefined'&&module.exports){module.exports={plan,idsLigas,clean,OPS_A,OPS_B};return}
if(!root.document)return;const $=id=>document.getElementById(id);let db,queue=[],cursor=0,stopped=true,busy=false,used=0,info=null;
const status=s=>{$('r16status').textContent=s},sleep=ms=>new Promise(r=>setTimeout(r,ms));
function database(){return new Promise((ok,no)=>{const q=indexedDB.open('pitch_investigacion_r16',1);q.onupgradeneeded=()=>{q.result.createObjectStore('meta');q.result.createObjectStore('resultados',{keyPath:'path'})};q.onsuccess=()=>{db=q.result;ok()};q.onerror=()=>no(q.error)})}
function io(store,mode,fn){return new Promise((ok,no)=>{const t=db.transaction(store,mode);const r=fn(t.objectStore(store));t.oncomplete=()=>ok(r?.result);t.onerror=()=>no(t.error)})}
const clave=()=>typeof KP==='string'?KP:'';
async function request(path){if(!clave())throw Error('Abre esta página desde tu aplicación con la clave de PitchAPI ya configurada.');
 const day=new Date().toISOString().slice(0,10),last=await io('meta','readonly',s=>s.get('r16uso')),usage=last?.day===day?last:{day,n:0},budget=Number($('r16budget').value);
 if(!Number.isInteger(budget)||budget<10||budget>5000)throw Error('Máximo diario inválido: entre 10 y 5000.');if(usage.n>=budget)throw Error('Máximo diario de este navegador alcanzado. Reanuda mañana.');
 usage.n++;await io('meta','readwrite',s=>s.put(usage,'r16uso'));used=usage.n;
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),20000);let r;try{r=await fetch('api/diag?path='+encodeURIComponent(path),{method:'POST',headers:{'X-Pitch-Key':clave()},cache:'no-store',credentials:'omit',signal:c.signal})}finally{clearTimeout(timer)}
 let body=null;try{body=await r.json()}catch{}
 const out=clean({path,status:r.status,body,fecha:new Date().toISOString(),remaining:r.headers.get('x-ratelimit-remaining'),limit:r.headers.get('x-ratelimit-limit')},clave());
 if([401,429].includes(r.status)||r.status>=500)throw Error('Pausa automática: PitchAPI respondió HTTP '+r.status+'. Reanuda más tarde.');
 if(out.remaining!==null&&Number(out.remaining)<=3)stopped=true;return out}
async function save(){await io('meta','readwrite',s=>s.put({queue,cursor,info,used},'r16plan'))}
async function prepara(){if(busy)return;busy=true;try{
 const dA=Date.parse($('r16desdeA').value+'T00:00:00Z'),dB=Date.parse($('r16desdeB').value+'T00:00:00Z'),hasta=Date.now()-3*36e5;
 if(!Number.isFinite(dA)||!Number.isFinite(dB))throw Error('Fechas inválidas.');
 status('Leyendo el catálogo de ligas…');const cat=arr(unwrap((await request('leagues')).body)),ids=idsLigas(cat);
 if(!Object.keys(ids).length)throw Error('No se identificaron las ligas en el catálogo.');const porLiga={};
 for(const [p,id] of Object.entries(ids)){status('Calendario '+p+'…');porLiga[p]=arr(unwrap((await request('leagues/'+id+'/matches?status=played')).body));await sleep(800)}
 queue=plan(porLiga,dA,dB,hasta);cursor=0;info={ligas:ids,desdeA:$('r16desdeA').value,desdeB:$('r16desdeB').value,preparado:new Date().toISOString(),partidos:Object.fromEntries(Object.entries(porLiga).map(([k,v])=>[k,v.length]))};
 // respuestas ya guardadas por esta recogida: no se repiten
 const ya=new Set(await io('resultados','readonly',s=>s.getAllKeys()));while(cursor<queue.length&&ya.has(queue[cursor].path))cursor++;
 await save();const nA=queue.filter(x=>x.meta.fase==='A').length;status(`Plan: ${queue.length} consultas (fase A ${nA}, fase B ${queue.length-nA}). Pulsa Iniciar / reanudar.`)}catch(e){status(e.message)}finally{busy=false}}
async function run(){if(busy)return;busy=true;stopped=false;try{if(!queue.length)throw Error('Primero pulsa Preparar plan.');
 const pausa=Math.max(300,Number($('r16pausa').value)||1200);
 while(cursor<queue.length&&!stopped){if(document.hidden){stopped=true;break}const task=queue[cursor];let r=await io('resultados','readonly',s=>s.get(task.path));
  if(!r||r.status!==200){r=await request(task.path);r={...r,meta:task.meta};await io('resultados','readwrite',s=>s.put(r));await sleep(pausa)}
  cursor++;if(cursor%10===0)await save();status(`${cursor}/${queue.length} · fase ${task.meta.fase} · ${used} consultas hoy`+(r.remaining!=null?' · restantes según PitchAPI: '+r.remaining:''))}
 await save();status((cursor>=queue.length?'Recogida terminada. ':'Recogida en pausa. ')+cursor+'/'+queue.length+'. Puedes exportar.')}catch(e){await save();status(e.message)}finally{busy=false}}
async function exporta(fase){try{status('Preparando el ZIP…');const recs=[];for(const t of queue){if(fase&&t.meta.fase!==fase)continue;const r=await io('resultados','readonly',s=>s.get(t.path));if(r)recs.push(clean({...r,meta:t.meta},clave()))}
 const resumen={version:'R16-ligas',fase:fase||'todas',info,cursor,total:queue.length,registros:recs.length,exportado:new Date().toISOString(),aviso:'Estadísticas observadas ahora de partidos ya jugados; usar solo como historial previo de partidos posteriores.'};
 const blob=Z36.zip([['muestreo.json',Z36.seg(JSON.stringify(resumen,null,2))],['respuestas.ndjson',Z36.seg(recs.map(r=>JSON.stringify(r)).join('\n'))]]);
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Recogida_V41_R16_'+(fase||'AB')+'_'+new Date().toISOString().slice(0,10)+'.zip';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},60000);status('ZIP preparado ('+recs.length+' respuestas, sin claves).')}catch(e){status(e.message)}}
$('r16plan').onclick=prepara;$('r16run').onclick=run;$('r16pause').onclick=()=>{stopped=true};$('r16zipA').onclick=()=>exporta('A');$('r16zipB').onclick=()=>exporta('B');
database().then(async()=>{const p=await io('meta','readonly',s=>s.get('r16plan'));if(p&&p.queue?.length){({queue,cursor,info,used}=p);status('Avance guardado: '+cursor+'/'+queue.length+'. Puedes reanudar o exportar.')}}).catch(e=>status(e.message));
})(typeof self!=='undefined'?self:this);
