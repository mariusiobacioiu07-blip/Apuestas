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
 const clen36=p=>Object.values(p||{}).reduce((a,x)=>a+(x?.clen||0),0);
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
   if(r){merge(S,r.agg);results.set(code,{stored:true,clen:clen36(r.parts)});resumed+=r.n}
  }
  let header=idx.header,heads=idx.heads,w=null,stop=false,pending=null,last=Date.now(),engine=null,live={processed:0,errors:0,incomplete:0,phase:""};
  const t0=Date.now();let done=resumed,sessionDone=0;
  const kill=()=>{try{w?.terminate()}catch(e){}w=null;desdeSpawn=0};let desdeSpawn=0;
  const RECICLA=(typeof RECICLA36==="number"?RECICLA36:3000); // V38.1: worker nuevo cada ~3000 partidos para que Safari libere memoria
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
     const r=await send({code:q.code,rows:q.rows,quotes:q.quotes,saved:q.saved,engines,header,sums:[...S.sums],v41:q.v41||null});
     if(r.cancelled)break;
     if(r.ok){
      const d=r.ok;merge(S,d.agg);
      if(!header&&d.header){header=d.header;heads=d.heads}
      if(!heads)heads=d.heads;
      if(engines.length<o.job.engines.length)S.avisos.push(q.code+" exportada sin "+o.job.engines.filter(e=>!engines.includes(e)).map(e=>o.names[e]).join(", "));
      idx.done.push(q.code);idx.header=header;idx.heads=heads;
      const saved=await o.store.put(key+"|"+q.code,{parts:d.parts,agg:d.agg,n});await o.store.put(key,idx);
      results.set(q.code,saved?{stored:true,clen:clen36(d.parts)}:{parts:d.parts,clen:clen36(d.parts)});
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
    desdeSpawn+=n;if(desdeSpawn>=RECICLA)kill(); // el estado acumulado viaja en cada mensaje: el worker nuevo continúa igual
   }
   if(stop)return {cancelled:true,done:idx.done.length};
   live.phase="generando el archivo";report();
   const state={sums:[...S.sums],moves:[...S.moves],paired:S.paired,diff:S.diff,cobertura:S.cobertura,processed:S.processed,incomplete:S.incomplete,errors:S.errors,avisos:S.avisos,fallos:S.fallos};
   const r=await send({final:true,state});
   if(r.cancelled)return {cancelled:true,done:idx.done.length};
   if(!r.ok)throw new Error("No se pudo generar el resumen · "+(r.fatal||"sin respuesta"));
   // Salida en varias partes: cada ZIP se monta solo cuando se pide, leyendo sus ligas guardadas.
   const f=r.ok,order=o.queue.map(q=>q.code).filter(c=>results.has(c)),bundles=[];let cur=null;
   for(const c of order){
    const x=results.get(c);
    if(!cur||cur.clen+x.clen>o.partMB*1048576&&cur.codes.length){cur={codes:[],clen:0};bundles.push(cur)}
    cur.codes.push(c);cur.clen+=x.clen;
   }
   const fmt=o.job.fmt,tag=fmt.toLowerCase();
   bundles.forEach((b,i)=>b.name=bundles.length===1?"auditoria_"+tag+"_V38.zip":"auditoria_"+tag+"_V38_parte"+String(i+1).padStart(2,"0")+"de"+String(bundles.length).padStart(2,"0")+".zip");
   // V38.6: cada liga pasa a Blob en cuanto se lee de IndexedDB, para no acumular todos los bloques en memoria al montar ZIP grandes
   const aBlob=sg=>sg&&sg.d?{...sg,d:[new Blob(sg.d)]}:sg;
   const load=async c=>{const x=results.get(c);const p=x.parts||(await o.store.get(key+"|"+c))?.parts||null;if(!p)return null;
    const out={};for(const k of Object.keys(p))out[k]=aBlob(p[k]);await new Promise(r=>setTimeout(r,0));return out};
   const informe=()=>fmt==="JSON"?[["informe.json",Z36.seg('{"informe":'+f.tail.slice('],"informe":'.length))]]:f.texts.map(([n,t])=>[n,Z36.seg(t)]);
   async function build(b,i){
    const files=i===0?informe():[]; // el informe va dentro del primer ZIP
    if(fmt==="JSON"){
     const sep=Z36.seg(",");let p=Z36.seg('{"ligas":'+JSON.stringify(b.codes)+',"partidos":['),first=true;
     for(const c of b.codes){const x=(await load(c))?.json;if(!x)continue;if(!first)p=Z36.cat(p,sep);p=Z36.cat(p,x);first=false}
     files.push(["auditoria.json",Z36.cat(p,Z36.seg("]}"))]);
    }else{
     const parts=[];for(const c of b.codes)parts.push(await load(c));
     for(const [name,k] of [["auditoria.csv","aud"],["parametros.csv","par"],["mercados.csv","mer"]]){
      let p=heads?.[k]?Z36.seg(heads[k]):null;for(const x of parts)if(x?.[k])p=Z36.cat(p,x[k]);files.push([name,p]);
     }
    }
    return Z36.zip(files);
   }
   if(!bundles.length)bundles.push({codes:[],clen:0,name:"auditoria_"+tag+"_V38.zip"});
   const outputs=bundles.map((b,i)=>({name:b.name,ligas:b.codes,mb:b.clen/1048576,build:()=>build(b,i)}));
   return {outputs,info:f.info,totals:f.totals,key};
  }finally{clearInterval(tick);kill();current=null}
 }
 async function clear(o,key){const idx=await o.store.get(key);for(const c of idx?.done||[])await o.store.del(key+"|"+c);await o.store.del(key)}
 return {run,cancel,merge,fresh,LIMIT,clear};
})();
