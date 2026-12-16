/* R25 · versión 4133 (base R23 4131) · Árbitro designado (modelo V3 de Lab20/Lab21) en tarjetas (K) y faltas (F).
 * - Los árbitros llegan de api/arbitros (webs oficiales: Lega Serie A, RFEF y EFL; sin claves ni APIs de pago).
 * - Solo ligas y familias con mejora validada: Serie A tarjetas; LaLiga faltas; Premier faltas; Championship, League One,
 *   League Two y Premiership escocesa tarjetas y faltas. En el resto, o sin árbitro publicado, factor 1 (pronóstico idéntico a la 4130).
 * - El factor multiplica la media del equipo en el motor (motores35.js, justo antes de counts): de ahí salen total, por equipo,
 *   comparativa, individuales de Crear apuesta y, con las reglas de siempre, Rey, Top 5, Predicciones y Cuotas altas.
 * - Cada vez que aparece o cambia un árbitro de un partido pendiente, la app recalcula: la ficha abierta se repinta, las previas del día
 *   se vuelven a capturar (AUTO37) y una previa pendiente guardada con otro árbitro no se reutiliza (se recalcula; la guardada no se borra).
 * El mapa de factores (ARB21MAP) se comparte con los workers en cada mensaje. */
(function(root){
"use strict";
const PAIS={E0:"ENG",E1:"ENG",E2:"ENG",E3:"ENG",EC:"ENG",SC0:"SCO",SC1:"SCO"};
const norm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").trim().replace(/\s+/g," ");
function identidad(code,nombre){const n=norm(nombre).replace(/\.$/,"");if(!n)return null;
 if(PAIS[code]){const p=n.split(" ");const ap=p.slice(1).join(" ");return ap?PAIS[code]+"|"+p[0][0].toUpperCase()+" "+ap:null}
 return code+"|"+n}
// Las fuentes escriben el nombre de forma distinta («Sacchi J.L.», «Di Marco», «César Soto» frente a «César Soto Grado»).
// Regla: las palabras del nombre oficial deben aparecer seguidas dentro del nombre de la semilla (sin tildes ni mayúsculas, sin iniciales).
// Si casan varias variantes del MISMO árbitro (una contiene a la otra), se usa la de partido más reciente (la que el modelo usaría);
// si casan árbitros distintos («José María Sánchez» → Martínez o Santos), es ambiguo: no se aplica ajuste.
const toks=s=>norm(s).toLowerCase().replace(/\b[a-z]\.(?:[a-z]\.?)*/g," ").split(/[\s.]+/).filter(w=>w.length>1);
const dentro=(x,y)=>{for(let i=0;i+x.length<=y.length;i++)if(x.every((w,j)=>y[i+j]===w))return true;return false};
function buscaId(S,fam,code,nombre){const tabla=S.arbitros[fam]||{},id=identidad(code,nombre);if(!id)return null;if(tabla[id])return id;
 if(PAIS[code])return null;
 const t=toks(nombre);if(!t.length)return null;
 const c=Object.keys(tabla).filter(k=>k.startsWith(code+"|")&&dentro(t,toks(k.slice(code.length+1))));
 if(!c.length)return null;
 const T=c.map(k=>toks(k.slice(code.length+1)));
 const compatibles=T.every(x=>T.every(y=>dentro(x,y)||dentro(y,x)||dentro(x.slice(0,t.length+1),y)||dentro(y.slice(0,t.length+1),x)));
 if(!compatibles)return null;
 return c.sort((x,y)=>tabla[y].ultimo.localeCompare(tabla[x].ultimo))[0]}
function u(S,fam,code,nombre,fechaISO){
 if(!S||!(S.favorables[code]||[]).includes(fam))return 0;
 const id=buscaId(S,fam,code,nombre),r=id&&S.arbitros[fam][id],a=S.a[fam];if(!r)return 0;
 return uDe(S,fam,r,fechaISO)}
function uDe(S,fam,r,fechaISO){const a=S.a[fam];
 const d=(Date.parse(fechaISO)-Date.parse(r.ultimo))/864e5,f=d>0?Math.pow(0.5,d/S.vida_media_dias):1;
 return Math.log((r.O*f+a)/(r.E*f+a))}
// Equivalencias que la identidad general no acepta sola (nombre oficial → nombre de Football-Data en la app)
const ALIAS={"club atletico de madrid":"Ath Madrid","atletico de madrid":"Ath Madrid","athletic club":"Ath Bilbao","rc deportivo":"La Coruna","deportivo de la coruna":"La Coruna",
 "queens park rangers":"QPR","sheffield wednesday":"Sheffield Weds","west bromwich albion":"West Brom","wolverhampton wanderers":"Wolves","milton keynes dons":"MK Dons",
 "nottingham forest":"Nott'm Forest","peterborough united":"Peterboro","cambridge united":"Cambridge","oxford united":"Oxford","bristol rovers":"Bristol Rvs"};
const mismo=(oficial,app)=>{const al=ALIAS[norm(oficial).toLowerCase()];if(al&&al===app)return true;try{return !!root.ID21?.same(oficial,app)}catch{return false}};
root.ARB21={identidad,buscaId,u,uDe,mismo,ALIAS};
if(!root.document)return;   // en el worker basta con el mapa que llega en cada mensaje (audit34.js)

// ---------- hilo principal ----------
let BASE=null,SEM_=null,LISTA=[],FIRMAS={},INFO={},ultimo=0,scroll=0,pendRec=null;root.ARB21MAP={};
const LS_H="arb21_hist",LS_P="arb21_pend";
const lee=k=>{try{return JSON.parse(localStorage.getItem(k)||"{}")}catch{return {}}},guarda=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const ymd=t=>{const d=new Date(t);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
addEventListener("scroll",()=>{scroll=Date.now()},{passive:true});addEventListener("touchmove",()=>{scroll=Date.now()},{passive:true});
// Semilla (a 14/12/2026) + historial local: tras cada partido jugado con árbitro conocido se suman sus tarjetas/faltas reales (O) y las
// esperadas por el motor antes del partido (E), con el mismo olvido de 2 temporadas del modelo V3 validado.
async function semilla(){
 if(!BASE)BASE=await fetch("arbitro21_semilla.json?v=4133",{cache:"no-cache"}).then(r=>r.ok?r.json():null).catch(()=>null);
 if(!BASE)return null;
 const H=lee(LS_H),S={...BASE,arbitros:{}};
 for(const f of ["K","F"])S.arbitros[f]={...BASE.arbitros[f],...(H[f]||{})};
 return S}
function empareja(todos){const map={},firmas={},info={},hoy=Date.now();
 for(const x of LISTA){
  const cand=todos.filter(m=>m&&m.code===x.code&&(x.fecha?Math.abs(Date.parse(ymd(m.t))-Date.parse(x.fecha))<=864e5:(m.t>hoy-2*864e5&&m.t<hoy+10*864e5)));
  const m=cand.find(m=>mismo(x.local,m.h)&&mismo(x.visitante,m.a))||(x.fecha?(()=>{const c=cand.filter(m=>mismo(x.local,m.h)||mismo(x.visitante,m.a));return c.length===1?c[0]:null})():null);
  if(!m)continue;
  const k=m.code+"|"+m.t+"|"+m.h+"|"+m.a,f={},ids={};
  for(const fam of ["K","F"]){const id=buscaId(SEM_,fam,m.code,x.arbitro);if(id)ids[fam]=id;const v=u(SEM_,fam,m.code,x.arbitro,ymd(m.t));if(v)f[fam]=Math.exp(v)}
  info[k]={arbitro:x.arbitro,fuente:x.fuente,f,ids};
  if(!(f.K||f.F))continue;
  map[k]=f;firmas[k]=x.arbitro+(f.K?" K"+f.K.toFixed(4):"")+(f.F?" F"+f.F.toFixed(4):"")}
 return {map,firmas,info}}
root.ARB21.firma=m=>m?FIRMAS[m.code+"|"+m.t+"|"+m.h+"|"+m.a]||null:null;
root.ARB21.info=m=>m?INFO[m.code+"|"+m.t+"|"+m.h+"|"+m.a]||null:null;
root.ARB21.lista=()=>LISTA.slice();
// medias base del motor (antes del factor) que llegan del hilo principal y de los workers → partidos pendientes de sumar al historial
function anota(log){if(!log||typeof log!=="object")return;const P=lee(LS_P);let n=0;
 for(const [k,v] of Object.entries(log)){const inf=INFO[k];if(!inf||!inf.ids)continue;const p=P[k]||(P[k]={arbitro:inf.arbitro,ids:inf.ids,mu:{}});for(const f in v)if(inf.ids[f]){p.mu[f]=v[f];n++}}
 if(n)guarda(LS_P,P)}
root.ARB21.anota=anota;
function actualizaHistorial(){
 const app=root.ARB21APP;if(!app||!SEM_)return 0;const P=lee(LS_P),H=lee(LS_H);let n=0;
 for(const [k,p] of Object.entries(P)){const [code,t,h,a]=k.split("|"),T=+t;
  if(T<Date.now()-60*864e5){delete P[k];continue}
  const r=app.fila(code,T,h,a);if(!r||!Number.isFinite(r.hg))continue;
  const Y={K:[r.hy,r.ay,r.hr,r.ar].every(Number.isFinite)?[r.hy+2*r.hr,r.ay+2*r.ar]:null,F:[r.hf,r.af].every(Number.isFinite)?[r.hf,r.af]:null};
  for(const f of ["K","F"]){const id=p.ids?.[f],mu=p.mu?.[f];if(!id||!mu||!Y[f])continue;
   const st={...((H[f]||{})[id]||SEM_.arbitros[f][id]||{O:0,E:0,n:0,ultimo:null})},d=ymd(T);
   if(st.ultimo&&st.ultimo>=d)continue;                       // nunca se suma dos veces el mismo partido
   const fac=st.ultimo?Math.pow(0.5,Math.max(0,(Date.parse(d)-Date.parse(st.ultimo))/864e5)/SEM_.vida_media_dias):1;
   st.O=st.O*fac+Y[f][0]+Y[f][1];st.E=st.E*fac+mu[0]+mu[1];st.n=(st.n||0)*fac+1;st.ultimo=d;(H[f]||(H[f]={}))[id]=st;n++}
  delete P[k]}
 guarda(LS_P,P);if(n){guarda(LS_H,H);for(const f of ["K","F"])Object.assign(SEM_.arbitros[f],H[f]||{})}
 return n}
root.ARB21.actualizaHistorial=actualizaHistorial;
// tarjeta del árbitro en la ficha del partido
function pintaFicha(){
 const app=root.ARB21APP,res=document.getElementById("res");if(!app||!res)return;const m=app.sel();const inf=root.ARB21.info(m);
 let c=document.getElementById("arb21card");
 if(!inf){c?.remove();return}
 const pc=v=>(v>=1?"+":"−")+Math.abs(100*(v-1)).toFixed(0)+" %",linea=[];
 for(const [f,nom] of [["K","tarjetas"],["F","faltas"]]){const id=inf.ids[f],r=id&&SEM_?.arbitros[f][id];
  if(inf.f[f])linea.push(`<b>${nom[0].toUpperCase()+nom.slice(1)}:</b> ${pc(inf.f[f])} frente a lo esperado`+(r?` · ${r.n?r.n.toFixed(0)+" partidos ponderados":""}${r.E?" · reales/esperadas "+(r.O/r.E).toFixed(2):""}`:""));
  else if(r)linea.push(`<b>${nom[0].toUpperCase()+nom.slice(1)}:</b> sin ajuste en esta liga · reales/esperadas ${(r.O/r.E).toFixed(2)}`)}
 const html=`<b>Árbitro: ${String(inf.arbitro).replace(/[<&>]/g,"")}</b>${linea.length?"<br>"+linea.join("<br>"):"<br><span class=\"mute\">Sin historial suficiente: pronóstico sin ajuste.</span>"}<br><span class="mute" style="font-size:12px">Designación oficial · el ajuste solo cambia tarjetas y faltas</span>`;
 if(c&&c.dataset.h===html&&c.parentNode===res&&res.firstElementChild===c)return;
 if(!c){c=document.createElement("section");c.id="arb21card";c.className="card"}c.dataset.h=html;c.innerHTML=html;
 if(res.firstElementChild!==c)res.prepend(c)}
let obs=null,rafF=0;
function vigila(){const res=document.getElementById("res");if(!res||obs)return;obs=new MutationObserver(()=>{if(rafF)return;rafF=requestAnimationFrame(()=>{rafF=0;pintaFicha()})});obs.observe(res,{childList:true})}
async function revisa(forzar){
 if(!forzar&&(document.hidden||Date.now()-ultimo<25*60e3)){actualizaHistorial();return}ultimo=Date.now();
 SEM_=await semilla();if(!SEM_)return;
 let d;try{const r=await fetch("api/arbitros",{cache:"no-cache"});if(!r.ok)return;d=await r.json()}catch{return}
 if(!Array.isArray(d?.partidos))return;LISTA=d.partidos;
 const app=root.ARB21APP;if(!app)return;vigila();
 actualizaHistorial();
 const {map,firmas,info}=empareja(app.todos()||[]);
 const antes=JSON.stringify(FIRMAS);root.ARB21MAP=map;FIRMAS=firmas;INFO=info;anota(root.ARB21LOG);root.ARB21LOG={};pintaFicha();
 if(antes===JSON.stringify(firmas))return;
 recalcula()}
// el recálculo nunca se lanza durante el scroll: se agrupa y se aplaza hasta que el scroll se detiene
function recalcula(){clearTimeout(pendRec);const espera=800-(Date.now()-scroll);if(espera>0){pendRec=setTimeout(recalcula,espera);return}try{root.ARB21APP.recalcula()}catch(e){}}
root.ARB21.revisa=revisa;
// el mapa viaja con todos los trabajos de los workers; sus medias base vuelven en las respuestas
const pm=Worker.prototype.postMessage;
Worker.prototype.postMessage=function(msg,...r){
 if(!this.__arb21){this.__arb21=true;this.addEventListener("message",e=>{if(e.data&&e.data.arb21log)anota(e.data.arb21log)})}
 if(msg&&typeof msg==="object"&&!Array.isArray(msg)&&!(msg instanceof ArrayBuffer))msg={...msg,arb21:root.ARB21MAP};return pm.call(this,msg,...r)};
setInterval(()=>{if(root.ARB21LOG&&Object.keys(root.ARB21LOG).length){anota(root.ARB21LOG);root.ARB21LOG={}}},60e3);
setTimeout(()=>revisa(true),4000);setInterval(()=>revisa(false),5*60e3);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)revisa(false)});
})(typeof self!=="undefined"?self:this);
