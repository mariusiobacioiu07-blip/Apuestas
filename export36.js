// V36.1 · Orquestación de la exportación de auditoría.
// Procesa una liga cada vez en el worker, recibe los registros ya comprimidos,
// guarda cada liga terminada para poder reanudar y vigila que el worker responda.
const Export36=(()=>{
 const LIMIT=(typeof LIMIT36==="number"?LIMIT36:420000); // ms sin ninguna señal del worker con la app visible
 const NUM=["partidos","incompletos","unicos","aciertos","fallos","nulos","pendientes","sp","bs","ll","conCuota","beneficio"];
 const fresh=()=>({sums:new Map(),moves:new Map(),paired:{},diff:[],cobertura:{},processed:0,incomplete:0,errors:0,avisos:[],fallos:[]});
 function addNested(dst,src){
  for(const [k,v] of Object.entries(src)){
   if(v&&typeof v==="object")addNested(dst[k]??={},v);
   else dst[k]=(dst[k]||0)+v;
  }
 }
 function merge(S,a){
  if(a.cumulative)S.sums=new Map(a.sums); // estado acumulado: mismo orden de suma que una sola pasada
  else for(const [k,v] of a.sums){const o=S.sums.get(k);if(!o)S.sums.set(k,v);else for(const f of NUM)o[f]+=v[f]}
  for(const [k,list] of a.moves){const o=S.moves.get(k);if(!o)S.moves.set(k,list);else for(const x of list)o.push(x)}
  for(const [k,v] of Object.entries(a.paired)){const o=S.paired[k];if(!o)S.paired[k]=v;else for(const f of ["comparables","ambosAciertan","ambosFallan","soloA","soloB"])o[f]+=v[f]}
  for(const x of a.diff)S.diff.push(x);
  addNested(S.cobertura,a.cobertura);
  S.processed+=a.processed;S.incomplete+=a.incomplete;S.errors+=a.errors;
  for(const x of a.avisos)S.avisos.push(x);for(const x of a.fallos)S.fallos.push(x);
 }
 const mmss=ms=>{const s=Math.max(0,Math.round(ms/1000));return s<60?s+" s":Math.floor(s/60)+" min "+String(s%60).padStart(2,"0")+" s"};
 let current=null;
 function cancel(){if(current)current.cancel()}
 // o: {jobId, job, pool, queue, names, newWorker, store, onProgress(texto, hechos), hidden()}
 async function run(o){
  const key="x36|"+o.jobId;
  // Solo se conserva una exportación pendiente: se borran los restos de otra configuración o de otro día.
  const prev=await o.store.get("x36|ultimo");
  if(prev&&prev!==key){const pi=await o.store.get(prev);for(const c of pi?.done||[])await o.store.del(prev+"|"+c);await o.store.del(prev)}
  await o.store.put("x36|ultimo",key);
  const idx=(await o.store.get(key))||{done:[],header:null,heads:null};
  const S=fresh();for(const x of o.job.missing)S.avisos.push(x);
  const results=new Map();let resumed=0;
  for(const code of idx.done){
   const r=await o.store.get(key+"|"+code);
   if(r){merge(S,r.agg);results.set(code,r.parts);resumed+=r.n}
  }
  let header=idx.header,heads=idx.heads,w=null,stop=false,pending=null,last=Date.now(),engine=null,live={processed:0,errors:0,incomplete:0,phase:""};
  const t0=Date.now();let done=resumed,sessionDone=0;
  const kill=()=>{try{w?.terminate()}catch(e){}w=null};
  const finishWith=r=>{if(pending){const p=pending;pending=null;p(r)}};
  current={cancel(){stop=true;kill();finishWith({cancelled:true})}};
  const report=()=>{
   const now=Date.now(),hechos=done+live.processed,rate=(sessionDone+live.processed)/Math.max(1,now-t0),resto=o.job.total-hechos;
   const eta=rate>0&&(sessionDone+live.processed)>=3?" · quedan ~"+mmss(resto/rate):"";
   o.onProgress(hechos+" de "+o.job.total+" procesados · "+resto+" pendientes · "+(S.errors+live.errors)+" errores · "+(S.incomplete+live.incomplete)+" incompletos"+(live.phase?" · "+live.phase:"")+
    " · "+mmss(now-t0)+" transcurridos"+eta+(resumed?" · "+resumed+" recuperados":""),hechos);
  };
  const tick=setInterval(()=>{
   if(o.hidden()){last=Date.now();return}
   report();
   if(pending&&Date.now()-last>LIMIT){kill();finishWith({timeout:true,engine})}
  },1000);
  function spawn(){
   return new Promise((resolve,reject)=>{
    w=o.newWorker();last=Date.now();
    w.onmessage=({data:d})=>{
     last=Date.now();
     if(d.ready)return resolve();
     if(d.fatal)return finishWith({fatal:d.fatal});
     if(d.done||d.final)return finishWith({ok:d});
     if(d.engine!=null)engine=d.engine;
     live={processed:d.processed??live.processed,errors:d.errors??live.errors,incomplete:d.incomplete??live.incomplete,phase:d.phase||live.phase};
    };
    w.onerror=e=>{e.preventDefault?.();const m="Worker detenido · "+(e.message||"sin detalle");if(pending)finishWith({fatal:m});else reject(new Error(m))};
    w.postMessage({...o.job,init:true,pool:o.pool});
   });
  }
  async function send(msg){
   if(!w)await spawn();
   engine=null;live={processed:0,errors:0,incomplete:0,phase:""};
   return new Promise(resolve=>{pending=resolve;w.postMessage(msg)});
  }
  try{
   for(const q of o.queue){
    if(stop)break;
    if(results.has(q.code))continue;
    const n=q.rows.filter(r=>r.t>=o.job.since).length;
    let engines=o.job.engines.slice(),retried=false;
    for(;;){
     const r=await send({code:q.code,rows:q.rows,quotes:q.quotes,saved:q.saved,engines,header,sums:[...S.sums]});
     if(r.cancelled)break;
     if(r.ok){
      const d=r.ok;merge(S,d.agg);results.set(q.code,d.parts);
      if(!header&&d.header){header=d.header;heads=d.heads}
      if(!heads)heads=d.heads;
      if(engines.length<o.job.engines.length)S.avisos.push(q.code+" exportada sin "+o.job.engines.filter(e=>!engines.includes(e)).map(e=>o.names[e]).join(", "));
      idx.done.push(q.code);idx.header=header;idx.heads=heads;
      await o.store.put(key+"|"+q.code,{parts:d.parts,agg:d.agg,n});await o.store.put(key,idx);
      break;
     }
     // Fallo explícito: se registra y se continúa sin paralizar la exportación.
     kill();
     const motor=engine!=null?o.names[engine]:null;
     const motivo=r.timeout?"Sin respuesta durante "+mmss(LIMIT)+" (bloqueo o falta de memoria del navegador)":r.fatal;
     S.errors++;S.fallos.push({codigo:q.code,motor:motor||"liga completa",motivo,partidos:n,fase:live.phase||null});
     S.avisos.push(q.code+" · "+(motor||"liga")+" · "+motivo);
     // Si se sabe qué motor estaba calculando, se repite la liga sin ese motor; si no, se reintenta la liga una vez.
     if(motor&&engines.length>1){engines=engines.filter(e=>e!==engine);continue}
     if(!retried){retried=true;S.avisos.push(q.code+" · reintento de la liga");continue}
     break;
    }
    if(stop)break;
    done+=n;sessionDone+=n;live={processed:0,errors:0,incomplete:0,phase:""};report();
   }
   if(stop)return {cancelled:true,done:idx.done.length};
   live.phase="generando el archivo";report();
   const state={sums:[...S.sums],moves:[...S.moves],paired:S.paired,diff:S.diff,cobertura:S.cobertura,processed:S.processed,incomplete:S.incomplete,errors:S.errors,avisos:S.avisos,fallos:S.fallos};
   const r=await send({final:true,state});
   if(r.cancelled)return {cancelled:true,done:idx.done.length};
   if(!r.ok)throw new Error("No se pudo generar el resumen · "+(r.fatal||"sin respuesta"));
   const f=r.ok,order=o.queue.map(q=>q.code),files=[];
   if(o.job.fmt==="JSON"){
    const sep=Z36.seg(",");let p=Z36.seg('{"partidos":['),first=true;
    for(const c of order){const x=results.get(c)?.json;if(!x)continue;if(!first)p=Z36.cat(p,sep);p=Z36.cat(p,x);first=false}
    files.push(["auditoria.json",Z36.cat(p,Z36.seg(f.tail))]);
   }else{
    for(const [name,k] of [["auditoria.csv","aud"],["parametros.csv","par"],["mercados.csv","mer"]]){
     let p=heads?.[k]?Z36.seg(heads[k]):null;
     for(const c of order){const x=results.get(c)?.[k];if(x)p=Z36.cat(p,x)}
     files.push([name,p]);
    }
    for(const [name,text] of f.texts)files.push([name,Z36.seg(text)]);
   }
   const blob=Z36.zip(files);
   for(const c of idx.done)await o.store.del(key+"|"+c);await o.store.del(key);
   return {blob,info:f.info,totals:f.totals,files:files.map(([n,p])=>[n,p?p.len:0])};
  }finally{clearInterval(tick);kill();current=null}
 }
 return {run,cancel,merge,fresh,LIMIT};
})();
