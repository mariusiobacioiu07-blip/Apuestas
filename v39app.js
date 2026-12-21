/* V39 · Integración en la app (sobre V38.6). Usa los módulos del laboratorio (v39_modulos.js) y los datos estáticos de v39/.
 * - Competiciones UEFA (Champions, Europa League, Conference): filas históricas, modelo europeo en línea, mercados con su estado.
 * - Jugadores por equipo, alineaciones (estimada / probable de la API / oficial), bajas y disponibilidad, importancia descriptiva.
 * - Ajuste validado de remates con alineación OFICIAL, solo en el recálculo manual (el original nunca se modifica).
 * - «Crear apuesta»: especificación guardada; generación de combinaciones DESACTIVADA (sin modelo validado de 3+ sucesos).
 * Sin IA generativa. Todo se calcula en el dispositivo.
 */
var V39APP=(function(){
"use strict";
const UEFA={UCL:"Europa · Champions League",UEL:"Europa · Europa League",UECL:"Europa · Conference League"};
const LIGAS8=new Set(["SP1","E0","D1","I1","F1","UCL","UEL","UECL"]);
const CINCO={SP1:"La_Liga",E0:"EPL",D1:"Bundesliga",I1:"Serie_A",F1:"Ligue_1"};
const AFLIGA={SP1:140,E0:39,D1:78,I1:135,F1:61,UCL:2,UEL:3,UECL:848};
const CAMPOS=["t","s","h","a","hg","ag","hh","ha","th","ta","ph","pa","hc","ac","hf","af","hy","ay","hr","ar","tm","hx","ax"];
const esUEFA=c=>Object.prototype.hasOwnProperty.call(UEFA,c);
let ctx=null,EUseed=null,COMUN=null,UEFADATA=null,estadoEU=null,cargando=null;
const EQ=new Map();          // archivos de equipo cargados (id → doc)
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pct=p=>Math.round(p*100)+" %",cuota=p=>p>0.02?(1/p).toFixed(2):"–";
const fmtF=t=>new Date(t).toLocaleString("es-ES",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});
const json=async u=>{const r=await fetch(u,{cache:"force-cache"});if(!r.ok)throw Error(u+" "+r.status);return r.json()};
function init(c){ctx=c}
/* ---------------- carga perezosa ---------------- */
function listo(){
 if(!cargando)cargando=(async()=>{
  [EUseed,COMUN]=await Promise.all([json("v39/europa.json?v=391"),json("v39/comun.json?v=391")]);
  V39.cargaAlineacion(COMUN.coef_alineacion);
  let g=null;try{g=await ctx.disco("datos","get","eu39")}catch{}
  estadoEU=g&&g.corte===EUseed.corte&&g.version===EUseed.version?g:JSON.parse(JSON.stringify(EUseed));
  estadoEU.vistos=estadoEU.vistos||{};
  V39.cargaEuropaV3(estadoEU);
 })().catch(e=>{cargando=null;throw e});
 return cargando;
}
async function datosUEFA(){if(!UEFADATA)UEFADATA=json("v39/uefa.json?v=391").catch(e=>{UEFADATA=null;throw e});return UEFADATA}
// filas históricas de una competición UEFA en el formato de la app (objetos con los CAMPOS)
async function filasUEFA(code){
 const D=await datosUEFA();
 return (D.filas[code]||[]).map(a=>Object.fromEntries(D.campos.map((k,i)=>[k,a[i]===null?NaN:a[i]])));
}
/* ---------------- identificación de equipos ---------------- */
function ligaOpta(code){return CINCO[code]||EUseed?.fd_liga?.[code]||null}
function equipoId(nombre,code){
 if(!estadoEU)return null;
 const id=V39.equipoEU(nombre,ligaOpta(code));if(id)return id;
 // nombres que ya vienen de Opta/PitchAPI en competiciones UEFA
 const ids=(EUseed.indice||{})[V39.V39N.norm(nombre)]||[];if(ids.length===1)return ids[0];
 const D=UEFADATA&&UEFADATA.ids;if(D&&D[nombre])return D[nombre];
 return null;
}
async function equipoDoc(nombre,code){
 await listo();const id=equipoId(nombre,code);if(!id)return null;
 // V39.1: los 641 equipos van en 8 archivos (v39/equipos_0…7.json) para poder subirlos uno a uno desde el iPhone
 const k=[...id].reduce((s,c)=>s+c.charCodeAt(0),0)%8;
 if(!EQ.has("parte"+k))EQ.set("parte"+k,json("v39/equipos_"+k+".json?v=3911").catch(()=>null));
 const P=await EQ.get("parte"+k);if(!P||!P[id])return null;
 // R16: memorias tácticas (entradas, duelos, regates) en archivo aparte; no se modifican las semillas
 if(!EQ.has("t16"))EQ.set("t16",json("v39/tactico16.json?v=1601").catch(()=>null));const T=await EQ.get("t16");
 if(T&&T.jugadores&&!P[id]._t16){for(const j of P[id].jugadores){const x=T.jugadores[j.id];if(x)j.t16=x}P[id]._t16=true}
 return P[id];
}
/* ---------------- actualización automática del modelo europeo ---------------- */
// Recorre los partidos terminados posteriores a la semilla (ligas nacionales con equivalencia y competiciones UEFA) en orden de fecha.
// El mismo partido nunca se cuenta dos veces (clave canónica); un dato ausente no se actualiza.
let actualizando=null;
function statsFila(r){
 const v=(a,b)=>Number.isFinite(r[a])&&Number.isFinite(r[b])?[r[a],r[b]]:null;
 const h1=v("hh","ha"),g=v("hg","ag");
 return {G:g,H1:h1,H2:g&&h1?[g[0]-h1[0],g[1]-h1[1]]:null,C:v("hc","ac"),K:Number.isFinite(r.hy)&&Number.isFinite(r.ay)&&Number.isFinite(r.hr)&&Number.isFinite(r.ar)?[r.hy+2*r.hr,r.ay+2*r.ar]:null,T:v("th","ta"),S:v("ph","pa"),F:v("hf","af")};
}
async function actualizaEU(CACHE){
 if(actualizando)return actualizando;
 actualizando=(async()=>{
  await listo();await datosUEFA();
  const corte=Date.parse(EUseed.corte+"T23:59:59Z"),L=[];
  const pro=new Set(UEFADATA.prorroga);
  for(const [code,rows] of Object.entries(CACHE||{})){
   const lo=ligaOpta(code),eu=esUEFA(code);if(!lo&&!eu)continue;
   for(const r of rows||[])if(r.t>corte&&Number.isFinite(r.hg)&&Number.isFinite(r.ag)&&!pro.has(r.t+"|"+r.h+"|"+r.a))L.push([code,r]);
  }
  L.sort((a,b)=>a[1].t-b[1].t);let n=0;
  for(const [code,r] of L){
   const eu=esUEFA(code),h=equipoId(r.h,code)||"app:"+V39.V39N.norm(r.h),a=equipoId(r.a,code)||"app:"+V39.V39N.norm(r.a);
   const lh=eu?(estadoEU.eq[h]&&estadoEU.eq[h].l):ligaOpta(code),la=eu?(estadoEU.eq[a]&&estadoEU.eq[a].l):ligaOpta(code);
   const acc=V39.actualizaEuropa({id:V39.claveCanonica(new Date(r.t).toISOString(),r.h,r.a),local:h,visitante:a,ligaLocal:lh||"?",ligaVisitante:la||"?",europa:eu,neutral:false,stats:statsFila(r)});
   if(acc!=="duplicado")n++;
  }
  if(n){estadoEU.actualizado=Date.now();try{await ctx.disco("datos","put","eu39",estadoEU)}catch{}}
  return n;
 })().finally(()=>{actualizando=null});
 return actualizando;
}
/* ---------------- mercados europeos ---------------- */
const ESTADO=()=>V39.ESTADO_MERCADOS_EU;
function familia(n){return /Córner/.test(n)?"corners":/Tarjeta/.test(n)?"tarjetas":/Remate|puerta/.test(n)?"tiros":/Falta/.test(n)?"faltas":/parte/.test(n)?"goles":"goles"}
function estadoMercado(n){const E=ESTADO();return E.validado.includes(n)?"validado":E.informativo.includes(n)?"informativo":"descartado"}
const nombreMercado=(n,H,A)=>{const d={"1":"Gana "+H,"X":"Empate","2":"Gana "+A,"1X":H+" o empate (1X)","X2":A+" o empate (X2)","12":"Gana cualquiera (12)","Ambos marcan":"Ambos marcan: sí"}[n];if(d)return d;
 const l=(/\+(\d+)\.5/.exec(n)||[])[1]+",5";
 if(/^Local \+/.test(n))return H+" marca más de "+l;if(/^Visitante \+/.test(n))return A+" marca más de "+l;
 if(/goles$/.test(n))return "Más de "+l+" goles";if(/1ª parte/.test(n))return "Más de "+l+" goles en la 1ª parte";if(/2ª parte/.test(n))return "Más de "+l+" goles en la 2ª parte";
 if(/Córners local/.test(n))return "Más de "+l+" córners "+H;if(/Córners/.test(n))return "Más de "+l+" córners";if(/Tarjetas/.test(n))return "Más de "+l+" tarjetas";
 if(/Remates/.test(n))return "Más de "+l+" remates";if(/A puerta local/.test(n))return "Más de "+l+" tiros a puerta "+H;if(/A puerta/.test(n))return "Más de "+l+" tiros a puerta";if(/Faltas/.test(n))return "Más de "+l+" faltas";return n};
async function previsionUEFA(H,A,code){
 await listo();return mercadosPreviosUEFA(H,A,code);
}
function mercadosPreviosUEFA(H,A,code){
 const h=equipoId(H,code),a=equipoId(A,code),hid=h||"app:"+V39.V39N.norm(H),aid=a||"app:"+V39.V39N.norm(A);
 const m=V39.mercadosEuropa(hid,aid,{europa:true,neutral:false});
 const lista=Object.keys(m).filter(k=>typeof m[k]==="number").map(k=>({k,t:nombreMercado(k,H,A),p:m[k],estado:estadoMercado(k),fam:familia(k)}));
 return {m,lista,conocidos:[!!h,!!a],lh:m.lambdas.G.local,la:m.lambdas.G.visitante,corte:estadoEU.corte,actualizado:estadoEU.actualizado||null};
}
async function previsionUEFASemilla(H,A,code,dia){
 await listo();
 const primer=new Date(Date.parse(EUseed.corte+"T00:00:00Z")+864e5).toISOString().slice(0,10);
 // Para el siguiente día civil, todo el pasado utilizado por el motor ya está en la semilla.
 if(dia!==primer)return null;
 return V39.conSemillaEuropa(EUseed,()=>mercadosPreviosUEFA(H,A,code));
}
async function previsionUEFAArchivo(H,A,code,dia){
 await listo();
 const E=await V39HIST.archivo("europa394");
 if(dia<E.inicio||dia>E.fin)return null;
 return V39.conSemillaEuropa(E.base,()=>{
  for(const [f,id,local,visitante,ligaLocal,ligaVisitante,europa,neutral,stats] of E.partidos){
   if(f>=dia)break;
   V39.actualizaEuropa({id,local,visitante,ligaLocal,ligaVisitante,europa,neutral,stats});
  }
  return mercadosPreviosUEFA(H,A,code);
 });
}
// Selección con las mismas reglas que V38: Top 5 entre 62 % y 93 % con cuota justa ≥ 1,20; Rey ≥ 66 %. SOLO mercados validados.
function seleccionUEFA(lista,precio){
 // R21 (16/12/2026, decisión del usuario): cuota real con p ≥ 70 % y sin tope superior; si no hay, cuota teórica (1/p ≥ 1,12) con p ≥ 70 %.
 // Top 5: puestos 1–3 con cuota real (completados con teórica si faltan); puestos 4–5 siempre con cuota teórica. «Gana cualquiera» excluido.
 const E=typeof precio==="function"?precio:()=>"NO_HAY",ok=x=>x.k!=="12"&&x.estado==="validado",por=(a,b)=>b.p-a.p;
 const fk=x=>/^(1|X|2|1X|X2|12)$/.test(x.k)?x.fam+"|"+x.k:x.fam+String(x.k)[0];
 const real=lista.filter(x=>ok(x)&&x.p>=0.70&&E(x)==="SI").map(x=>({...x,real:true})).sort(por);
 const teor=lista.filter(x=>ok(x)&&x.p>=0.70&&x.p<=0.93&&1/x.p>=1.12-1e-9&&E(x)!=="NO_MIN").map(x=>({...x,real:false})).sort(por);
 const vistas=new Set(),top=[],add=(x,n)=>{if(top.length>=n||vistas.has(fk(x)))return;vistas.add(fk(x));top.push(x)};
 const sinReal=teor.filter(x=>E(x)==="NO_HAY"); // en Rey y puestos 1–3 la teórica solo si no hay cuota real
 const rey=real[0]||sinReal[0]||null;if(rey)vistas.add(fk(rey)); // R31: el Top 5 no repite la rey
 for(const x of real)add(x,3);for(const x of sinReal)add(x,3);for(const x of teor)add(x,5);
 return {rey,top};
}
// Resultado de un mercado europeo con la fila real
function resuelveUEFA(k,r){
 const n=x=>Number.isFinite(x),g=n(r.hg)&&n(r.ag),T=(a,b)=>n(r[a])&&n(r[b])?r[a]+r[b]:null,lin=s=>parseFloat((/\+(\d+)\.5/.exec(s)||[])[1]);
 if(!g)return null;const hg=r.hg,ag=r.ag;
 const m={"1":hg>ag,"X":hg===ag,"2":hg<ag,"1X":hg>=ag,"X2":hg<=ag,"12":hg!==ag,"Ambos marcan":hg>0&&ag>0}[k];if(m!==undefined)return m;
 const l=lin(k);if(!Number.isFinite(l))return null;
 if(/goles$/.test(k))return hg+ag>l;if(/^Local \+/.test(k))return hg>l;if(/^Visitante \+/.test(k))return ag>l;
 if(/1ª parte/.test(k)){const t=T("hh","ha");return t==null?null:t>l}
 if(/2ª parte/.test(k)){const t=T("hh","ha");return t==null?null:hg+ag-t>l}
 if(/Córners local/.test(k))return n(r.hc)?r.hc>l:null;if(/Córners/.test(k)){const t=T("hc","ac");return t==null?null:t>l}
 if(/Tarjetas/.test(k))return n(r.hy)&&n(r.ay)&&n(r.hr)&&n(r.ar)?r.hy+r.ay+2*(r.hr+r.ar)>l:null;
 if(/Remates/.test(k)){const t=T("th","ta");return t==null?null:t>l}
 if(/A puerta local/.test(k))return n(r.ph)?r.ph>l:null;if(/A puerta/.test(k)){const t=T("ph","pa");return t==null?null:t>l}
 if(/Faltas/.test(k)){const t=T("hf","af");return t==null?null:t>l}
 return null;
}
const marca=o=>o==null?"":o?' <span class="ok382"><b>✓</b></span>':' <span class="ko382"><b>✗</b></span>';
// Contenido de las pestañas de una ficha UEFA (V39). version: {at, fuente, motor, lista, rey, top} guardada o calculada ahora.
function pestanasUEFA(v,H,A,real,card,estilo){
 const L=v.lista,E=k=>L.find(x=>x.k===k),res=x=>real?marca(resuelveUEFA(x.k,real)):"";
 const realQ=x=>{const q=v.cuotaCaptura?.prices?.[globalThis.Cuotas41?.marketKey(x.t,x.k,H,A)];return q?" · real "+q.toFixed(2):""};
 const fila=x=>`<li><span>${esc(x.t)}</span><span class="dim" style="text-align:right"><b>${pct(x.p)}</b> · justa ${cuota(x.p)}${realQ(x)}${res(x)}${x.estado==="informativo"?'<br><small>Informativo · no fiable como pronóstico</small>':""}</span></li>`;
 const bloque=(fam,tit)=>{const ls=L.filter(x=>x.fam===fam&&x.estado!=="descartado");if(!ls.length)return"";
  return card(tit,"Probabilidades del modelo europeo V39. «Informativo» = mejora frente a la media, pero su calibración se desvía más de 5 puntos: no se usa en la Rey ni en el Top 5.",`<ul class="lst">${ls.map(fila).join("")}</ul>`)};
 const {rey,top}=v.sel||seleccionUEFA(L);
 const reyH=rey?`<div class="rey"><div class="rk">La apuesta rey</div><div class="rt">${esc(rey.t)}${res(rey)}</div><p class="rp">${pct(rey.p)} · cuota justa ${cuota(rey.p)}${realQ(rey)} · solo mercados validados en Europa</p></div>`
  :`<div class="rey no"><div class="rk">La apuesta rey</div><div class="rt">Hoy no hay</div><p class="rp">Ningún mercado validado llega al 66 % con cuota de al menos 1,12 (real o, si falta, teórica).</p></div>`;
 const topH=`<div class="rotulo">Top 5 <small>Solo mercados validados en Europa</small></div>${top.length?`<ol class="t5">${top.map(x=>`<li><div class="t5h"><b>${esc(x.t)}</b>${res(x)}</div><span class="precio">Justa ${cuota(x.p)}${realQ(x)}</span><strong>${pct(x.p)}</strong></li>`).join("")}</ol>`:'<p class="mute">Ningún mercado validado entre 62 % y 93 %.</p>'}`;
 const desc=ESTADO().descartado.map(esc).join(", ");
 const resumen=card("Pronósticos V39 · Europa",`Calculado ${fmtF(v.at)} · ${esc(v.motor)} · alineación: ${esc(v.fuente)}${v.version==="recalculado"?" · <b>versión recalculada</b>":" · <b>versión original</b>"}`,(typeof estilo==="function"?estilo({rey,top},res):reyH+topH))
  +card("Mercados no ofrecidos","",`<p class="sub" style="margin:0">Sin mejora demostrada en partidos europeos: ${desc}. No se muestran como pronóstico.</p>`);
 return {resumen,goles:bloque("goles","Goles"),corners:bloque("corners","Córners"),tarjetas:bloque("tarjetas","Tarjetas"),tiros:bloque("tiros","Remates y tiros a puerta")+bloque("faltas","Faltas")};
}
/* ---------------- versiones guardadas (original y recalculada) ---------------- */
const claveV=(tipo,motor,key)=>tipo+"|"+motor+"|"+key;
async function leeVersion(tipo,motor,key){try{return await ctx.disco("datos","get",claveV(tipo,motor,key))}catch{return null}}
async function guardaVersion(tipo,motor,key,v){
 return await ctx.guardaVersion(claveV(tipo,motor,key),v)||v;
}
// Usa la clave real de cada versión para leer también su evaluación.
async function listaVersiones(){
 const claves=await ctx.clavesVersion(["eu39o","ca39","rc39","ca393","ca394"]),out=[];
 for(const k of claves){const v=await ctx.disco("datos","get",k);if(v)out.push([k,v])}
 return out;
}
/* ---------------- actualización con PitchAPI (posterior a la semilla) ----------------
 * post: [{fecha, mid, filas:[{nombre, titular, s:{sh,sot,fo,fw,g,a,cd,min}}]}] de los partidos TERMINADOS del equipo posteriores al corte.
 * Se recalcula desde cero cada vez (el mismo partido nunca suma dos veces; una corrección del proveedor sustituye al dato anterior).
 * Los datos ausentes no se convierten en 0. Campos de PitchAPI pendientes de verificar con el diagnóstico. */
const HLJ={sh:20,sot:35,fo:20,fw:20,cd:60,g:60,a:60,ga:60};
function aplicaPost(doc,post){
 if(!doc||!post||!post.length)return doc;
 const D=JSON.parse(JSON.stringify(doc));D.post={partidos:post.length,nuevos:[]};
 const idx=V39.V39N.indicePorApellido(D.jugadores.map(j=>({id:j.id,nombre:j.n}))),porId=Object.fromEntries(D.jugadores.map(j=>[j.id,j]));
 const temp=Object.keys(D.jugadores[0]?.tot||{}).sort().pop()||"2026-2027";
 for(const p of post.slice().sort((a,b)=>a.fecha.localeCompare(b.fecha))){
  const asig=V39.V39N.asigna(p.filas.map(f=>f.nombre),D.jugadores.map(j=>({id:j.id,nombre:j.n})));
  const hoja={f:p.fecha,c:"PitchAPI",j:{}};
  p.filas.forEach((f,i)=>{
   let id=asig[i];
   if(!id){const g=V39.V39N.jugadorGlobal(f.nombre,idx);id=g&&g.id}
   if(!id&&f.soloConocido)return;   // equipo del jugador desconocido: no se añade a esta plantilla
   if(!id){id="n:"+V39.V39N.norm(f.nombre);if(!porId[id]){porId[id]={id,n:f.nombre,pos:"Sin posición",grupo:"Sin minutos",tot:{},ult:[],ew:[0,0],ews:{},mt_p:null,ms_p:null,am:0,imp:{ofe:0,def:0,por:0},st10:0,nuevo:true};D.jugadores.push(porId[id]);D.post.nuevos.push(f.nombre)}}
   const j=porId[id],s=f.s,m=s.min;
   if(m!==null)hoja.j[id]=[f.titular?1:0,m,0,j.grupo==="Portero"?1:0];
   if(!(m>0))return;
   (j.v41p=j.v41p||[]).push([p.fecha,m,s.box??null,s.xgot??null,s.xg??null,s.pft??null,s.xa??null]); // V41 TEST
   const t=j.tot[temp]||(j.tot[temp]=Array(12).fill(0)),v=x=>x===null||x===undefined?0:x;
   t[0]++;if(f.titular)t[1]++;t[2]+=m;t[3]+=v(s.sh);t[4]+=v(s.sot);t[5]+=s.sh!==null&&s.sot!==null?Math.max(0,s.sh-s.sot):0;t[6]+=v(s.fo);t[7]+=v(s.fw);t[10]+=v(s.g);t[11]+=v(s.a);
   j.ult=(j.ult||[]).concat([[p.fecha,"PitchAPI","",0,m,f.titular?1:0,v(s.sh),v(s.sot),s.sh!==null&&s.sot!==null?s.sh-s.sot:0,v(s.fo),v(s.fw),0,0,v(s.g),v(s.a)]]).slice(-10);
   for(const [k,hl] of Object.entries(HLJ)){const x=k==="ga"?(s.g===null||s.a===null?null:s.g+s.a):s[k];if(x===null||x===undefined)continue;   // ausente: sin actualizar
    const l=Math.pow(0.5,1/hl),e=j.ews[k]||[0,0];j.ews[k]=[l*e[0]+x,l*e[1]+m]}
   if(s.sh!==null){const l=Math.pow(0.5,1/20);j.ew=[l*j.ew[0]+s.sh,l*j.ew[1]+m]}
   // R16: memorias tácticas (vida media 20 apariciones) con los partidos de PitchAPI posteriores a la semilla; equivalentes a Opta
   if([s.tk,s.dw,s.dl,s.con].every(v=>v!==null&&v!==undefined&&Number.isFinite(v))){const l=Math.pow(0.5,1/20),t=j.t16||(j.t16={tk:[0,0],du:[0,0],con:[0,0]});
    t.tk=[l*t.tk[0]+s.tk,l*t.tk[1]+m];t.du=[l*t.du[0]+s.dw+s.dl,l*t.du[1]+m];t.con=[l*t.con[0]+s.con,l*t.con[1]+m]}
  });
  if(Object.keys(hoja.j).length)D.hojas=D.hojas.concat([hoja]).slice(-10);
 }
 for(const j of D.jugadores){const h10=D.hojas.slice(-10);j.st10=Math.round(100*h10.filter(h=>h.j[j.id]&&h.j[j.id][0]).length/Math.max(1,h10.length))/100}
 D.corteReal=post.reduce((a,p)=>p.fecha>a?p.fecha:a,D.corte);
 return D;
}
/* ---------------- jugadores ---------------- */
const GRUPO_ORDEN=["Portero","Defensa","Lateral","Medio defensivo","Centrocampista","Mediapunta","Delantero","Sin minutos"];
function importancia(doc){
 // Descriptiva: titular habitual (≥70 % de las últimas 10 hojas), índice de su grupo frente a sus compañeros de grupo,
 // y «determinante» = de los 2 con mayor aportación de remates esperada entre los habituales (definición del efecto validado).
 const J=doc.jugadores,out={};
 const tasa=j=>{const pr=(COMUN.posicion.sh||{})[j.pos]||0.01;return (j.ew[0]+900*pr)/(j.ew[1]+900)*Math.min(95,Math.max(30,j.mt_p||80))};
 const hab=J.filter(j=>j.st10>=0.7).sort((a,b)=>tasa(b)-tasa(a)),det=new Set(hab.slice(0,2).map(j=>j.id));
 for(const j of J){
  const ix=j.grupo==="Portero"?j.imp.por:/Defensa|Lateral|Medio defensivo/.test(j.grupo)?j.imp.def:j.imp.ofe;
  const pares=J.filter(x=>x.grupo===j.grupo).map(x=>x.grupo==="Portero"?x.imp.por:/Defensa|Lateral|Medio defensivo/.test(x.grupo)?x.imp.def:x.imp.ofe).sort((a,b)=>a-b);
  const pc=pares.length>1?pares.filter(v=>v<ix).length/(pares.length-1):0.5;
  const nivel=j.st10>=0.7?(pc>=0.5?"Alta":"Media"):j.st10>=0.3?"Media":"Baja";
  out[j.id]={nivel,det:det.has(j.id),habitual:j.st10>=0.7,indice:ix,tipo:j.grupo==="Portero"?"paradas sobre lo esperado/90":/Defensa|Lateral|Medio defensivo/.test(j.grupo)?"acciones defensivas/90":"aportación ofensiva/90"};
 }
 return out;
}
const T12=["PJ","Tit","Min","Rem","Puerta","Fuera","FC","FR","TA","TR","Gol","Asis"];
function filaTot(a){return a?a.map(x=>x):Array(12).fill(0)}
async function jugadoresHTML(nombre,code,post){
 const doc=aplicaPost(await equipoDoc(nombre,code).catch(()=>null),post);
 if(!doc)return`<section class="card"><h3>Jugadores</h3><p class="sub">Sin datos individuales para ${esc(nombre)} (no está entre los equipos con datos de jugadores).</p></section>`;
 const imp=importancia(doc),J=doc.jugadores.slice().sort((a,b)=>GRUPO_ORDEN.indexOf(a.grupo)-GRUPO_ORDEN.indexOf(b.grupo)||(b.tot["2026-2027"]?.[2]||0)-(a.tot["2026-2027"]?.[2]||0));
 const temp=Object.keys(J[0]?.tot||{}).sort().pop()||"2026-2027";
 const det=j=>{const t=j.tot[temp],p=j.tot["2025-2026"],I=imp[j.id];
  const tabla=(a,tit)=>a?`<table class="t3"><thead><tr><th class="eqn">${tit}</th>${T12.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody><tr><td></td>${filaTot(a).map(x=>`<td>${x}</td>`).join("")}</tr></tbody></table>`:"";
  const ult=j.ult.slice().reverse().map(u=>`<tr><td>${u[0].slice(8,10)}/${u[0].slice(5,7)}</td><td>${esc(u[3]?"vs ":"en ")+esc(u[2]||"")}</td><td>${u[4]}'${u[5]?"":" (S)"}</td><td>${u[6]}/${u[7]}</td><td>${u[9]}/${u[10]}</td><td>${u[11]?"🟨":""}${u[12]?"🟥":""}</td><td>${u[13]||""}${u[14]?"+"+u[14]+"A":""}</td></tr>`).join("");
  return`<div style="overflow-x:auto">${tabla(t,"Temporada "+temp.replace("-20","/"))}${tabla(p,"Temporada 2025/26")}</div>
   <p class="sub" style="margin:6px 0">Importancia: <b>${I.nivel}</b>${I.det?" · <b>determinante</b> en remates":""}${I.habitual?" · titular habitual":""} · ${esc(I.tipo)} ${I.indice.toFixed(2)}. Descriptiva: no cambia el motor.</p>
   <div style="overflow-x:auto"><table class="t3"><thead><tr><th class="eqn">Últimos ${j.ult.length}</th><th>Rival</th><th>Min</th><th>Rem/P</th><th>FC/FR</th><th>Tarj</th><th>G</th></tr></thead><tbody>${ult}</tbody></table></div>`};
 const jugo=j=>(j.tot[temp]?.[2]||0)+(j.tot["2025-2026"]?.[2]||0)>0;
 const fila=j=>{const t=j.tot[temp]||Array(12).fill(0),I=imp[j.id];
  return`<details class="pw381" style="border-top:1px solid var(--line);padding:6px 0"><summary><b>${esc(j.n)}</b> <span class="dim">${esc(j.grupo)} · ${I.nivel}${I.det?" · det.":""}</span><br><small class="dim">${t[0]} PJ · ${t[1]} tit · ${t[2]}' · rem ${t[3]} (${t[4]} a puerta) · FC ${t[6]} · FR ${t[7]} · ${t[8]}🟨 ${t[9]}🟥 · ${t[10]} G · ${t[11]} A</small></summary>${det(j)}</details>`},rows=J.filter(jugo).map(fila).join("")+(J.some(j=>!jugo(j))?`<details class="pw381"><summary>Sin minutos en las dos temporadas (${J.filter(j=>!jugo(j)).length})</summary>${J.filter(j=>!jugo(j)).map(j=>`<p class="sub" style="margin:4px 0">${esc(j.n)}</p>`).join("")}</details>`:"");
 return`<section class="card"><h3>Jugadores · ${esc(doc.n)}</h3><p class="sub">Datos individuales hasta el ${esc(doc.corteReal||doc.corte)} (todas las competiciones)${doc.post?` · incluye ${doc.post.partidos} partido(s) posteriores de PitchAPI (campos pendientes de verificar)`:""}. Toca un jugador para ver el detalle, el histórico y su importancia. Rem = remates, FC/FR = faltas cometidas/recibidas.</p>${rows}</section>`;
}
/* ---------------- alineaciones ---------------- */
function hojasDoc(doc){return doc.hojas.map(h=>({fecha:h.f,jugadores:Object.fromEntries(Object.entries(h.j).map(([id,v])=>[id,{tit:!!v[0],min:v[1],roja:!!v[2],gk:!!v[3]}]))}))}
function estimada(doc,fecha,bajas){
 const hojas=hojasDoc(doc),ids=[...new Set(doc.hojas.flatMap(h=>Object.keys(h.j)))];
 const ult=doc.hojas.length?Date.parse(doc.hojas[doc.hojas.length-1].f):null,desc=ult&&fecha?Math.round((fecha-ult)/864e5):14;
 const jug=Object.fromEntries(doc.jugadores.map(j=>[j.id,j]));
 const P=V39.probEquipo(ids,hojas,desc,doc.hojas.length&&/UCL|UEL|Conference/.test(doc.hojas[doc.hojas.length-1].c),bajas||{},jug);
 return {P,once:V39.onceProbable(P),jug};
}
// Alineación de la API: [{confirmada, nombres[]}, …] del proxy (lineups) y, si existe, detalle de posiciones (api/v39 alineacion)
function apiLineups(arr){return (arr||[]).map(t=>t&&Array.isArray(t.names)&&t.names.length>=11?{confirmada:t.confirmed===true,nombres:t.names,formacion:t.formation||null}:null)}
// V39.5 · Mapa jugador → {adv:[estados de sus adversarios directos], banda} para los dos equipos. null si falta algo
// (coordenadas, formación, identificación de nombres): entonces las faltas usan el modelo anterior.
function tacticoPartido(docs,onces,code){
 // R16: el modelo C2 solo se aplica en las cinco grandes ligas (dominio validado); fuera, FO_TACT
 const c16=!!(code&&CINCO[code]);
 if(!docs?.[0]||!docs?.[1]||!onces?.[0]||!onces?.[1])return [null,null];
 const P=onces.map(o=>o&&Array.isArray(o.names)&&o.names.length===11?V39.posicionesOnce(o.formation,o.xy):null);
 if(!P[0]||!P[1])return [null,null];
 const ids=onces.map((o,i)=>V39.V39N.asigna(o.names,docs[i].jugadores.map(j=>({id:j.id,nombre:j.n}))));
 const est=ids.map((L,i)=>L.map(id=>id?docs[i].jugadores.find(j=>j.id===id):null));
 return [0,1].map(i=>{
  const A=V39.adversariosDirectos(P[i],P[1-i]);if(!A)return null;const m=new Map();
  A.forEach((L,k)=>{const id=ids[i][k];if(!id||!L)return;const adv=L.map(j=>est[1-i][j]).filter(x=>x&&x.ews);
   if(adv.length===L.length)m.set(id,{adv:adv.map(x=>({ew:x.ews,t16:x.t16})),banda:!!P[i][k].banda,c16})});
  return m.size?m:null;
 });
}
// V41 TEST · C2 con la ALINEACIÓN ESTIMADA (validado en el laboratorio frente a V39 y FO_TACT): once probable de cada equipo y
// línea/banda de cada jugador = moda de sus titularidades anteriores (V41.posicion); posición desconocida → sin táctico (V39).
function tacticoEstimado(docs,t,code,onces){ // onces (opcional, laboratorio): ids del once real en lugar del estimado
 if(typeof V41==="undefined"||!docs?.[0]||!docs?.[1])return [null,null];
 const c16=!!(code&&CINCO[code]),D=V41.fecha(t);
 const E=docs.map(d=>estimada(d,t,null)),once=onces||E.map(e=>e.once),jug=docs.map(d=>Object.fromEntries(d.jugadores.map(j=>[j.id,j])));
 const P=once.map((L,i)=>L.map(id=>{const j=jug[i][id];if(!j)return null;if(j.grupo==="Portero"||E[i].P[id]?.gk)return {linea:0,lados:null,gk:true};return V41.posicion(id,D)}));
 return [0,1].map(i=>{
  const A=V39.adversariosDirectos(P[i],P[1-i]);if(!A)return null;const m=new Map();
  A.forEach((L,k)=>{const id=once[i][k];if(!id||!L)return;const adv=L.map(j=>jug[1-i][once[1-i][j]]).filter(x=>x&&x.ews);
   if(adv.length===L.length)m.set(id,{adv:adv.map(x=>({ew:x.ews,t16:x.t16})),banda:!!P[i][k].banda,c16,estimada:true})});
  return m.size?m:null;
 });
}
function asignaNombres(nombres,doc){if(!doc)return nombres.map(()=>null);return V39.V39N.asigna(nombres,doc.jugadores.map(j=>({id:j.id,nombre:j.n})))}
// Presentación: los onces ya calculados se distribuyen por líneas sin cambiar sus integrantes.
function rolCampo394(pos,grupo,gk){
 if(gk||/goalkeeper|portero/i.test(pos+" "+grupo))return 0;
 const r=String(pos||"").toLowerCase(),g=String(grupo||"").toLowerCase();
 if(/defender|wing back/.test(r)||/defensa|lateral/.test(g))return 1;
 if(/defensive midfielder/.test(r)||/medio defensivo/.test(g))return 2;
 if(/attacking midfielder|winger/.test(r)||/mediapunta|extremo/.test(g))return 4;
 if(/midfielder/.test(r)||/centrocampista/.test(g))return 3;
 if(/striker|forward/.test(r)||/delantero/.test(g))return 5;
 return null;
}
function formCampo394(f){
 const t=String(f||"").trim().replace(/[–—]/g,"-").replace(/\s/g,"");
 if(!/^[1-5](?:-[1-5]){2,4}$/.test(t))return null;
 const n=t.split("-").map(Number);return n.reduce((a,b)=>a+b,0)===10?n:null;
}
function graficoOnce394(jugadores,form,tipo){
 if(!jugadores.length)return '<p class="ali-vacio394">Alineación no disponible</p>';
 const P=jugadores.slice(0,11),keeper=P.findIndex(j=>j.rol===0);
 const [gk]=P.splice(keeper<0?0:keeper,1);
 const salen=formCampo394(form);
 const roles=[1,2,3,4,5].map(r=>P.filter(x=>x.rol===r).length);
 const modelo=[roles[0],roles.slice(1,4).reduce((a,b)=>a+b,0),roles[4]];
 const medios=roles.slice(1,4).filter(Boolean);
 let estructura=[modelo[0],...medios,modelo[2]];
 if(estructura.length<3||estructura.some(n=>n<1||n>5))estructura=modelo;
 const base=salen||(formCampo394(estructura.join("-"))||[4,3,3]);
 const orden=P.map((j,i)=>({j,i})).sort((a,b)=>{
  const fila=x=>{if(x.j.rol!==null)return x.j.rol;
   let at=0;const k=base.findIndex(n=>{at+=n;return x.i<at});
   return 1+4*Math.max(k,0)/(base.length-1)
  };
  return fila(a)-fila(b)||a.i-b.i;
 }).map(x=>x.j);
 const N=base.length,filas=base.map((n,i)=>orden.splice(0,n).map((j,k)=>({
  j,x:(k+.5)*100/n,y:N===1?48:68-55*i/(N-1),w:Math.min(58,94/n)
 }))).flat();
 filas.push({j:gk,x:50,y:87,w:52});
 const ficha=({j,x,y,w})=>{
  const partes=j.nombre.split(/\s+/).filter(Boolean);
  const apellido=partes.slice(-1)[0],breve=w<25&&partes.length>1&&jugadores.filter(x=>x.nombre.split(/\s+/).slice(-1)[0]===apellido).length===1;
  const nombre=breve?apellido:partes.length>1&&!/^[A-ZÁÉÍÓÚÜÑ]\.$/.test(partes[0])?`${partes[0][0]}. ${partes.slice(1).join(" ")}`:j.nombre;
  const n=j.numero??"",p=j.prob==null?"":" · titular "+pct(j.prob);
  const completo=(n===""?"":n+" · ")+j.nombre+p;
  return `<button class="ali-j394" type="button" style="--ax:${x}%;--ay:${y}%;--aw:${w}%" data-ficha394="${esc(completo)}" aria-label="${esc(completo)}" title="${esc(completo)}">${n===""?`<small class="inicial29">${esc(j.nombre.trim()[0]||"")}</small>`:`<small>${esc(n)}</small>`}<span>${esc(nombre)}</span></button>`;
 };
 return `<p class="ali-form394"><b>${base.join("-")}</b>${!salen?" · aproximada":""}</p>
  <div class="ali-campo394 ${tipo}" role="group" aria-label="Jugadores sobre el campo">
    <i class="ali-lineas394" aria-hidden="true"></i><i class="ali-area394" aria-hidden="true"></i><i class="ali-area394 propia" aria-hidden="true"></i>
    ${filas.map(ficha).join("")}
  </div>`;
}
async function alineacionesHTML(m,code,lineups,post){
 const docs=(await Promise.all([equipoDoc(m.h,code).catch(()=>null),equipoDoc(m.a,code).catch(()=>null)])).map((d,i)=>aplicaPost(d,post&&post[i]));
 const api=apiLineups(lineups);
 const bloque=(nombre,i)=>{
  const doc=docs[i],ap=api[i],raw=lineups?.[i];
  const liga=doc?new Map(doc.jugadores.map(j=>[j.id,j])):new Map();
  const ids=ap?asignaNombres(ap.nombres,doc):[];
  const remoto=ap?ap.nombres.map((nombre,j)=>{
   const d=liga.get(ids[j]),met=raw?.starters?.find(p=>p.name===nombre),n=met?.number??met?.shirt_number??raw?.numbers?.[j]??d?.numero;
   return {nombre,numero:n,rol:rolCampo394(met?.position||d?.pos,d?.grupo)};
  }):[];
  const E=doc?estimada(doc,m.t,null):null;
  const propio=E?E.once.map(id=>{
   const j=E.jug[id],p=E.P[id];
   return {nombre:j?.n||id,numero:j?.numero,rol:rolCampo394(j?.pos,j?.grupo,p.gk),prob:p.pTit};
  }):[];
  let suplentes="";
  if(E){
   const otros=Object.entries(E.P).filter(([id])=>!E.once.includes(id)&&E.jug[id]).sort((a,b)=>b[1].pTit-a[1].pTit).slice(0,9);
   if(otros.length)suplentes=`<details class="ali-sup394"><summary>Suplentes del modelo</summary><div>${otros.map(([id,p])=>`<span><b>${esc(E.jug[id].n)}</b><small>Titular ${pct(p.pTit)} · entra ${pct(p.pSup)}</small></span>`).join("")}</div></details>`;
  }
  const estado=ap?ap.confirmada?"API confirmada":"API (no confirmada)":"API";
  return `<section class="card ali-equipo394"><h3><i class="club29">${esc(nombre)}</i> <small>${i===0?"Local":"Visitante"}</small></h3>
   <div class="ali-scroll394"><div class="ali-grid394">
    <section><h4 class="ali-estado394 ${ap?(ap.confirmada?"confirmada":"probable"):""}">${estado}</h4>${graficoOnce394(remoto,ap?.formacion,"api")}</section>
    <section><h4 class="ali-estado394 modelo">Nuestro modelo</h4>${graficoOnce394(propio,null,"modelo")}</section>
   </div></div>
   <output class="ali-det394" aria-live="polite" hidden></output>
   ${suplentes}</section>`;
 };
 const conf=api[0]?.confirmada&&api[1]?.confirmada;
 const nota=conf?"Los dos onces son oficiales. El recálculo sigue disponible en Resumen antes del inicio.":"Cuando la API publica un once probable se distingue del confirmado.";
 const disponible=api.some(Boolean);
 return `<div class="onces" data-fuente="${disponible?"api":"modelo"}">
 <div class="selectorOnce">
 <button data-once="api" aria-pressed="${disponible}">${conf?"API confirmada":disponible?"API (no confirmada)":"API sin datos"}</button>
 <button data-once="modelo" aria-pressed="${!disponible}">Nuestro modelo</button></div>
 ${bloque(m.h,0)}${bloque(m.a,1)}<p class="sub ali-nota394">${nota}</p></div>`;
}
/* ---------------- ajuste validado de remates con alineación OFICIAL (solo recálculo) ---------------- */
// F = ln( Σ tasa_remates×minutos del once oficial / media de esa suma en las últimas 10 hojas ), λ_remates × exp(0,306·F).
// Validado con V38 en las cinco grandes ligas (desviación 1,8562 → 1,8366, IC95 [−0,031; −0,009]). Solo remates.
function factorF(doc,nombres){
 if(!doc)return null;const ids=asignaNombres(nombres,doc).filter(Boolean);if(ids.length<9)return null;
 const J=Object.fromEntries(doc.jugadores.map(j=>[j.id,j])),pr=COMUN.posicion.sh||{};
 const r=id=>{const j=J[id];if(!j)return 0;const p=pr[j.pos]||0.01;return (j.ew[0]+900*p)/(j.ew[1]+900)*Math.min(95,Math.max(30,j.mt_p||80))};
 const hoy=ids.reduce((s,id)=>s+r(id),0)*11/ids.length;
 const prev=doc.hojas.map(h=>Object.entries(h.j).filter(([,v])=>v[0]).reduce((s,[id])=>s+r(id),0)).filter(x=>x>0);
 if(prev.length<3)return null;const media=prev.reduce((a,b)=>a+b,0)/prev.length;
 return Math.log(Math.min(2.5,Math.max(0.4,hoy/media)));
}
async function factoresRemates(m,code,lineups,post){
 const api=apiLineups(lineups);if(!(api[0]?.confirmada&&api[1]?.confirmada)||!CINCO[code])return null;
 await listo();const [dh,da]=(await Promise.all([equipoDoc(m.h,code),equipoDoc(m.a,code)])).map((d,i)=>aplicaPost(d,post&&post[i]));
 const fh=factorF(dh,api[0].nombres),fa=factorF(da,api[1].nombres);if(fh==null||fa==null)return null;
 return {F:[fh,fa],mult:[Math.exp(0.306*fh),Math.exp(0.306*fa)]};
}
/* ---------------- bajas y disponibilidad ---------------- */
async function afKey(){try{const v=JSON.parse(localStorage.getItem("afKey32"));if(typeof v==="string")return v}catch{}try{const k=await ctx.disco("datos","get","afKey32");if(typeof k==="string")return k}catch{}return ""}
async function af(path){
 const key=await afKey();if(!key)return {sinClave:true};
 const ck="af39|"+path;let c=null;try{c=await ctx.disco("datos","get",ck)}catch{}
 if(c&&Date.now()-c.at<6*3600e3)return c.d;
 try{self.Cuotas41?.debitAF();const r=await fetch("https://v3.football.api-sports.io/"+path,{headers:{"x-apisports-key":key},credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",cache:"no-store"});
  self.Cuotas41?.observeAF({"x-ratelimit-requests-remaining":r.headers.get("x-ratelimit-requests-remaining")});const j=await r.json();if(!r.ok||j?.errors&&Object.keys(j.errors).length){
   // V39.1: plan gratuito sin la temporada actual (diagnóstico real 14-12-2026) → se recuerda 24 h para no gastar peticiones
   if(/plan|season/i.test(JSON.stringify(j?.errors||"")))try{await ctx.disco("datos","put","af39plan",{at:Date.now()})}catch{}
   return {error:true,plan:/plan|season/i.test(JSON.stringify(j?.errors||"")),c:c?.d}}
  ctx.disco("datos","put",ck,{at:Date.now(),d:j});return j}catch{return {error:true,c:c?.d}}
}
async function lesionesAF(m,code){
 const ND="Lesiones: información no disponible.";
 const lg=AFLIGA[code];if(!lg)return {nota:ND};
 try{const pl=await ctx.disco("datos","get","af39plan");if(pl&&Date.now()-pl.at<24*3600e3)return {nota:ND+" Tu plan gratuito de API-Football no da acceso a la temporada actual (comprobado con tu clave)."}}catch{}
 const d=new Date(m.t),iso=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"),season=d.getMonth()<6?d.getFullYear()-1:d.getFullYear();
 const fx=await af(`fixtures?league=${lg}&season=${season}&date=${iso}`);if(fx.sinClave)return {nota:ND+" Sin clave de API-Football."};if(fx.plan)return {nota:ND+" Tu plan gratuito de API-Football no da acceso a la temporada actual (comprobado con tu clave)."};
 const f=(fx.response||[]).find(x=>V39.V39N.sim(x.teams?.home?.name,m.h)>=0.6&&V39.V39N.sim(x.teams?.away?.name,m.a)>=0.6);
 if(!f)return {nota:ND+" API-Football no devuelve este partido."};
 const inj=await af("injuries?fixture="+f.fixture.id);if(inj.error)return {nota:ND+" No se pudo consultar API-Football."};
 return {bajas:V39.bajasDesdeInjuries(inj,"API-Football",new Date().toISOString().slice(0,10)),af:f};
}
// sanciones estimadas por amarillas (reglas medidas) con las amarillas hasta el corte + las de eventos posteriores disponibles
function sancionesEstimadas(doc,code,eventosPosteriores){
 const comp=CINCO[code];if(!comp||!doc)return [];
 const out=[];
 for(const j of doc.jugadores){
  let antes=j.am,ultimo=0,completo=eventosPosteriores.completo,k=eventosPosteriores.partidos;
  const ev=eventosPosteriores.amarillas[V39.V39N.norm(j.n)]||[];
  for(let i=0;i<ev.length;i++){if(i===ev.length-1){ultimo=ev[i]}else antes+=ev[i]}
  if(!completo){if(j.am%5===4||j.am>=4)out.push({j,nivel:"desconocida",motivo:`${j.am} amarillas al ${doc.corte}; faltan eventos posteriores para saber si cumple ciclo`});continue}
  const s=V39.sancionAmarillas(comp,antes,ultimo,k);
  if(s.nivel==="estimada")out.push({j,nivel:"estimada",motivo:`Acumulación de amarillas (${antes+ultimo}) · ${s.regla} · fiabilidad medida ${pct(s.fiabilidad)}`,d:s.d});
 }
 return out;
}
async function bajasHTML(nombre,code,m,eventosPosteriores,post){
 const doc=aplicaPost(await equipoDoc(nombre,code).catch(()=>null),post),imp=doc?importancia(doc):{};
 const L=[];
 const r=await lesionesAF(m,code).catch(()=>({nota:"Lesiones: información no disponible."}));
 const deEquipo=Object.values(r.bajas||{}).filter(b=>!b.equipo||V39.V39N.sim(b.equipo,nombre)>=0.6);
 for(const b of deEquipo){const id=doc?V39.V39N.asigna([b.nombre],doc.jugadores.map(j=>({id:j.id,nombre:j.n})))[0]:null;
  L.push({n:b.nombre,motivo:(b.tipo==="sanción"?"Sanción":b.tipo==="lesión"?"Lesión":"Ausencia")+(b.motivo?" · "+b.motivo:""),estado:b.nivel==="oficial"?"Oficial (proveedor)":b.clase==="dudosa"?"Dudoso":b.clase==="lesión · Missing Fixture"?"Baja según el proveedor":"Desconocido",imp:id&&imp[id],fecha:b.actualizado,fuente:b.fuente})}
 for(const s of sancionesEstimadas(doc,code,eventosPosteriores||{completo:false,amarillas:{},partidos:0}))
  L.push({n:s.j.n,motivo:s.motivo,estado:s.nivel==="estimada"?"Estimado (no confirmado)":"Desconocido",imp:imp[s.j.id],fecha:doc.corte,fuente:"Cálculo propio con tarjetas"});
 for(const s of (eventosPosteriores?.rojas||[])){
  L.push({n:s.nombre,motivo:"Roja en el último partido ("+s.motivo+") · "+s.duracion,estado:"Estimado (no confirmado)",imp:null,fecha:s.actualizado,fuente:"Eventos del último partido"})}
 const fila=b=>`<li><span><b>${esc(b.n)}</b><br><small class="dim">${esc(b.motivo)}</small></span><span class="dim" style="text-align:right">${esc(b.estado)}${b.imp?"<br>Importancia "+b.imp.nivel+(b.imp.det?" · determinante":""):""}<br><small>${esc(b.fecha||"")} · ${esc(b.fuente)}</small></span></li>`;
 return`<section class="card"><h3>Bajas y disponibilidad · ${esc(nombre)}</h3>${L.length?`<ul class="lst">${L.map(fila).join("")}</ul>`:(r.bajas?'<p class="sub">Sin bajas conocidas.</p>':'<p class="sub">Sin sanciones estimadas. Lesiones: información no disponible.</p>')}<p class="sub" style="margin:6px 0 0">${esc(r.nota||"")} Las sanciones deducidas de las tarjetas son estimaciones, nunca confirmaciones. Las bajas no modifican el motor: no se aplica ninguna penalización. El único ajuste aplicado es el validado de remates con las alineaciones oficiales, y solo en la versión recalculada.</p></section>`;
}
/* ---------------- Crear apuesta ----------------
 * Muestra selecciones respaldadas por los modelos (colectivos validados + individuales de jugadores), con su probabilidad individual,
 * su cuota justa y la cuota real si existe. NO hay modelo conjunto validado para 3–10 sucesos: el producto de cuotas se muestra solo
 * como referencia teórica (supondría independencia) y nunca como probabilidad conjunta. No se fuerzan selecciones para llegar al mínimo. */
/* ---------------- V39.2 · Crear apuesta: mercados, nombres exactos, dependencias y diagnóstico ----------------
 * Mercados individuales: SOLO las líneas validadas en el laboratorio (INFORME_FINAL_V39 §2): ≥1 y ≥2 remates totales, ≥1 tiro a puerta,
 * ≥1 y ≥2 faltas cometidas, ≥1 falta recibida, tarjeta, gol, asistencia y gol o asistencia. Sin modelo validado (no se ofrecen):
 * remates fuera, ≥2 tiros a puerta, ≥2 faltas recibidas, roja.
 * Probabilidad = la del modelo con la alineación estimada (incluye la posibilidad de que el jugador no juegue: entonces el suceso no ocurre). */
const MERC_J=[
 {st:"sh",k:1,txt:"1 o más remates totales",cat:"Remates totales"},
 {st:"sh",k:2,txt:"2 o más remates totales",cat:"Remates totales"},
 {st:"sot",k:1,txt:"1 o más tiros a puerta",cat:"Tiros a puerta"},
 {st:"fo",k:1,txt:"1 o más faltas cometidas",cat:"Faltas cometidas"},
 {st:"fo",k:2,txt:"2 o más faltas cometidas",cat:"Faltas cometidas"},
 {st:"fw",k:1,txt:"1 o más faltas recibidas",cat:"Faltas recibidas"},
 {st:"cd",k:1,txt:"recibe una tarjeta (amarilla o roja)",cat:"Tarjetas"},
 {st:"g",k:1,txt:"marca un gol",cat:"Goles"},
 {st:"a",k:1,txt:"da una asistencia",cat:"Asistencias"},
 {st:"ga",k:1,txt:"marca o asiste",cat:"Marca o asiste"}];
const NO_VALIDADOS_J=["remates fuera","2 o más tiros a puerta","2 o más faltas recibidas","tarjeta roja"];
const filasModelo=rows=>(rows||[]).map(r=>({...r,hs:r.th,as:r.ta,hst:r.ph,ast:r.pa}));
// tasa de posición; si la posición del jugador no consta (≈3 % de los habituales), media de las posiciones de campo
function tasaPos(st,pos,prior){const T=(prior||COMUN.posicion)[st]||{};if(T[pos]>0)return {r:T[pos],ok:true};
 const L=["Defender","Midfielder","Striker","Attacking Midfielder","Defensive Midfielder","Wing Back"].map(x=>T[x]).filter(x=>x>0);return {r:L.reduce((a,b)=>a+b,0)/L.length,ok:false}}
// mercados individuales con alineación estimada (o la oficial si se pasa «oficial»: Set de ids). diag (opcional) recibe los recuentos.
function mercadosJugadores(doc,rows,eq,rival,local,t,oficial,diag,prior,tactico){
 const v41=typeof V41!=="undefined"&&V41.on;
 const D={equipo:eq,plantilla:doc?doc.jugadores.length:0,evaluados:0,porteros:0,sin_alineacion:0,sin_datos:0,posicion_desconocida:0,mercados:0};
 if(diag)diag.push(D);
 if(!doc||!COMUN)return [];
 const R=filasModelo(rows),fe=V39.factoresEquipo(R,eq,t),fr=V39.factoresEquipo(R,rival,t),f=V39.factoresPartido(fe,fr);
 D.factores_equipo=!!f;
 // V39.5: disponibilidad de factores por estadística (no se neutraliza en silencio: se registra y se muestra)
 const FA={};for(const M of MERC_J)if(!(M.st in FA))FA[M.st]=V39.factoresAusentes?V39.factoresAusentes(f,M.st):[];
 D.factores_ausentes=Object.fromEntries(Object.entries(FA).filter(([,v])=>v.length));
 const E=estimada(doc,t,null),out=[];
 for(const j of doc.jugadores){
  const P=E.P[j.id];
  if(!P){D.sin_alineacion++;continue}                        // no está en las últimas hojas del equipo
  if(P.gk||j.grupo==="Portero"){D.porteros++;continue}      // porteros: sin mercados individuales validados
  if(!j.ews){D.sin_datos++;continue}
  // Regla de bet365 (confirmada): si el jugador no es titular, la selección se ANULA. Por eso la probabilidad que cuenta es la
  // condicionada a ser titular (modelo del titular validado, mismas constantes). La titularidad se muestra aparte.
  const pTit=oficial?(oficial.has(j.id)?1:0):P.pTit;
  D.evaluados++;if(pTit<0.5){D.titularidad_baja=(D.titularidad_baja||0)+1;continue}
  const L={pTit:1,pSup:0,mTit:P.mTit,mSup:P.mSup};let posOk=true;
  for(const M of MERC_J){
   if(prior&&!j.cobertura?.includes(M.st))continue;
   const tp=tasaPos(M.st,j.pos,prior);if(!tp.ok)posOk=false;if(!(tp.r>0))continue;
   const tac=M.st==="fo"&&tactico&&tactico.get(j.id);
   // V41 TEST: tiros a puerta y asistencias con el multiplicador congelado (memoria avanzada previa al partido); si no hay datos, V39
   const x41=v41&&(M.st==="sot"||M.st==="a")?V41.multiplicador(M.st,j.id,j.v41p,t,eq):null;
   const est39={ew:j.ews,mt:j.mt_p||80};
   const p=tac?V39.probFaltasTactico16({ew:j.ews,t16:j.t16},M.k,tp.r,f,local,L.mTit,tac):V39.probJugador(x41&&x41.ok?{...est39,m41:{[M.st]:x41.mult}}:est39,M.st,M.k,tp.r,f,local,L);D.mercados++;
   const p0=(x41&&x41.ok)||(tac&&tac.estimada)?V39.probJugador(est39,M.st,M.k,tp.r,f,local,L):null;
   if(x41){D.v41=D.v41||{aplicado:0,respaldo:0,motivos:{}};if(x41.ok)D.v41.aplicado++;else{D.v41.respaldo++;D.v41.motivos[x41.motivo]=(D.v41.motivos[x41.motivo]||0)+1}}
   if(v41&&M.st==="fo"){D.v41=D.v41||{aplicado:0,respaldo:0,motivos:{}};const k="faltas: "+(tac&&tac.c16===true&&V39.FO_TACT16.activo?(tac.estimada?"C2 con alineación estimada":"C2 con once oficial")+" si hay memorias (si no, FO_TACT)":tac?"FO_TACT (competición sin C2)":"V39 (sin adversario directo identificado)");D.v41.motivos[k]=(D.v41.motivos[k]||0)+1}
   if(tac&&M.k===1)D.faltas_tactico=(D.faltas_tactico||0)+1;
   if(!(p>0))continue;
   out.push({t:`${j.n}: ${M.txt}`,sujeto:j.n,mercado:M.txt,equipo:eq,p,pTit,anulable:true,sustituto:true,fam:"jug:"+j.id,jug:j.id,tipo:"individual",stat:M.st,k:M.k,cat:M.cat,lado:local?"h":"a",modelo:tac?(tac.estimada?"faltas tácticas (alineación estimada)":"faltas con adversario directo"):undefined,sinFactores:FA[M.st].length?FA[M.st]:undefined,
    ...(v41?{motor:"V41 TEST",pOriginalV39:p0??p,ajusteV41:x41?(x41.ok?"aplicado":x41.motivo):M.st==="fo"&&tac?(tac.estimada?"C2 alineación estimada":"C2 once oficial"):"sin cambio"}:{})});
  }
  if(!posOk)D.posicion_desconocida++;
 }
 return out;
}
// Nombre exacto de un mercado colectivo (texto del motor → {sujeto, mercado, stat, lado, dir})
const STAT_C={"goles":"goles","córners":"corners","tarjetas":"tarjetas","tiros a puerta":"puerta","tiros":"remates","faltas":"faltas"};
const NOM_C={goles:"Goles",corners:"Córners",tarjetas:"Tarjetas",puerta:"Tiros a puerta",remates:"Remates totales",faltas:"Faltas"};
function colectivo(t,H,A){
 const lado=e=>e===H?"h":e===A?"a":null;let m;
 if(m=t.match(/^(Más|Menos) de ([\d,]+) (goles|córners|tarjetas|tiros a puerta|tiros|faltas)( en la (1ª|2ª) parte)?(?: (.+))?$/)){
  const st=STAT_C[m[3]],eq=m[6]||null,mitad=m[5]?` en la ${m[5]} parte`:"";
  return {sujeto:eq||"Partido",mercado:`${NOM_C[st]}${mitad} ${eq?"de "+eq:"del partido"}: ${m[1].toLowerCase()} de ${m[2]}`,stat:st+(m[5]?"_"+m[5]:""),lado:eq?lado(eq):null,dir:m[1]==="Más"?"+":"-"}}
 if(m=t.match(/^(.+) marca más de ([\d,]+)$/))return {sujeto:m[1],mercado:`Goles de ${m[1]}: más de ${m[2]}`,stat:"goles",lado:lado(m[1]),dir:"+"};
 if(m=t.match(/^Más (tiros a puerta|tiros|córners|tarjetas|faltas): (.+)$/)){const st=STAT_C[m[1]],r=m[2]===H?A:H;return {sujeto:m[2],mercado:`${m[2]} tendrá más ${NOM_C[st].toLowerCase()} que ${r}`,stat:st+"_cmp",lado:lado(m[2]),dir:"+"}}
 if(m=t.match(/^Mismos? (tiros a puerta|tiros|córners|tarjetas|faltas)/)){const st=STAT_C[m[1]];return {sujeto:"Partido",mercado:`Mismo número de ${NOM_C[st].toLowerCase()} en los dos equipos`,stat:st+"_cmp",lado:null,dir:"="}}
 if(t==="Gana cualquiera (12)")return {sujeto:"Partido",mercado:"Doble oportunidad: gana cualquiera de los dos (12)",stat:"resultado",lado:null,res:["1","2"]};
 if(m=t.match(/^(.+) o empate \((1X|X2)\)$/))return {sujeto:m[1],mercado:`Doble oportunidad: ${m[1]} o empate (${m[2]})`,stat:"resultado",lado:lado(m[1]),res:m[2]==="1X"?["1","X"]:["X","2"]};
 if(t==="Empate")return {sujeto:"Partido",mercado:"Resultado final: empate",stat:"resultado",lado:null,res:["X"]};
 if(m=t.match(/^Gana (.+)$/))return {sujeto:m[1],mercado:`Resultado final: gana ${m[1]}`,stat:"resultado",lado:lado(m[1]),res:[lado(m[1])==="h"?"1":"2"]};
 if(m=t.match(/^Ambos marcan: (sí|no)$/i))return {sujeto:"Partido",mercado:`Ambos equipos marcan: ${m[1].toLowerCase()}`,stat:"btts",lado:null,dir:m[1].toLowerCase()==="sí"?"+":"-"};
 return {sujeto:"Partido",mercado:t,stat:"otro:"+t,lado:null};
}
const GOL_C=new Set(["goles","goles_1ª","goles_2ª","btts","resultado"]);
// relación entre dos selecciones: null (sin relación conocida), {tipo:"excluye"|"dependiente", motivo}
function relacion(x,y){
 if(x.tipo==="individual"&&y.tipo==="individual"){
  if(x.jug===y.jug)return {tipo:"excluye",motivo:"mismo jugador: sus mercados dependen de los mismos minutos y no hay probabilidad conjunta validada"};
  if(x.lado===y.lado&&["sh","sot","g","a","ga"].includes(x.stat)&&["sh","sot","g","a","ga"].includes(y.stat))return {tipo:"dependiente",motivo:"remates o goles de compañeros del mismo equipo (correlación medida +0,16 en remates)"};
  return null}
 if(x.tipo==="colectivo"&&y.tipo==="colectivo"){
  if(x.stat===y.stat&&x.lado===y.lado)return {tipo:"excluye",motivo:"otra línea de la misma estadística"};
  if(x.stat==="resultado"&&y.stat==="resultado")return {tipo:"excluye",motivo:"dos mercados de resultado del mismo partido (redundantes o incompatibles)"};
  const bt=[x,y].find(z=>z.stat==="btts"&&z.dir==="+"),eq=[x,y].find(z=>z.stat==="goles"&&z.lado&&z.dir==="+");
  if(bt&&eq&&/más de 0,5$/.test(eq.mercado))return {tipo:"excluye",motivo:"redundante: «ambos marcan» ya implica que ese equipo marca"};
  if(GOL_C.has(x.stat)&&GOL_C.has(y.stat))return {tipo:"dependiente",motivo:"ambos dependen de los goles del partido"};
  if(x.stat.replace("_cmp","")===y.stat.replace("_cmp",""))return {tipo:"dependiente",motivo:"misma estadística (total, por equipo o comparación)"};
  return null}
 const i=x.tipo==="individual"?x:y,c=x.tipo==="individual"?y:x;
 if(["g","a","ga"].includes(i.stat)&&(GOL_C.has(c.stat))&&(c.lado===i.lado||!c.lado))return {tipo:"dependiente",motivo:"el gol o la asistencia del jugador forma parte de los goles del partido"};
 if(["sh","sot"].includes(i.stat)&&/^(remates|puerta)/.test(c.stat)&&(c.lado===i.lado||!c.lado))return {tipo:"dependiente",motivo:"los remates del jugador forman parte de los del equipo"};
 if(["fo","cd"].includes(i.stat)&&/^(faltas|tarjetas)/.test(c.stat)&&(c.lado===i.lado||!c.lado))return {tipo:"dependiente",motivo:"faltas y tarjetas del jugador cuentan en las del equipo (faltas–tarjeta del mismo jugador: +0,28)"};
 if(i.stat==="fw"&&/^(faltas|tarjetas)/.test(c.stat)&&(c.lado!==i.lado||!c.lado))return {tipo:"dependiente",motivo:"las faltas que recibe el jugador son faltas del rival"};
 return null;
}
// Identidad del acontecimiento dentro del partido, independiente de cuota y probabilidad.
function claveCrear(x){
 const norma=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/\s+/g," ");
 const mercado=norma(x.stat||x.mercado||x.t);
 const equipo=x.lado||norma(x.equipo||x.sujeto);
 if(x.tipo==="individual")
  return JSON.stringify(["jugador",x.jug??norma(x.sujeto),equipo,mercado,x.k==null?null:Number(x.k)]);
 const texto=norma(x.t),linea=texto.match(/(?:mas|menos) de (\d+(?:[,.]\d+)?)/)?.[1];
 if(mercado==="resultado"&&x.res?.length)return JSON.stringify(["resultado",[...x.res].sort()]);
 if(mercado==="btts"||mercado.endsWith("_cmp")||linea)
  return JSON.stringify(["colectivo",equipo,mercado,x.dir||null,linea?Number(linea.replace(",",".")):null]);
 return JSON.stringify(["colectivo",equipo,mercado,texto]);
}
// V39.5 · «Familia» del acontecimiento para diferenciar las modalidades: el mismo jugador (cualquier mercado) o la misma
// estadística colectiva del mismo equipo/partido (cualquier línea o dirección; todos los mercados de resultado juntos).
function familiaCrear(x){
 const norma=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 if(x.tipo==="individual")return JSON.stringify(["jugador",x.jug??norma(x.sujeto)]);
 const st=norma(x.stat||x.mercado||x.t);
 if(st==="resultado")return JSON.stringify(["colectivo","resultado"]);
 if(st.startsWith("otro:"))return JSON.stringify(["colectivo",norma(x.t)]);
 return JSON.stringify(["colectivo",st.replace(/_cmp$/,""),x.lado||null]);
}
// V39.5 · Tipo de mercado para la diversidad (remates ≥1 y ≥2 son el mismo tipo; los colectivos, por estadística).
function catCrear(x){
 if(x.tipo==="individual")return "jug:"+x.stat;
 const st=String(x.stat||"otro");return "col:"+(st.startsWith("otro:")?"otro":st.replace(/_cmp$/,"").split("_")[0]);
}
const ordenProb=(a,b)=>b.p-a.p;
// Selector. Las probabilidades NO se modifican y los umbrales/referencia/máximo de 10 son los mismos.
// criterio "equilibrio" (V39.5, por defecto): en cada paso elige primero el TIPO de mercado menos usado en la combinación; a igualdad,
//   el más escaso (menos jugadores o acontecimientos válidos disponibles), y dentro del tipo: datos completos antes que con factores
//   ausentes, menos dependencias con lo ya elegido y, por último, mayor probabilidad. Sin coeficientes: solo reglas de orden.
//   Así, si un jugador tiene remate, 2 remates y tiro a puerta válidos, se decide cuál usar según lo que aporta a la combinación
//   (p. ej. el tiro a puerta, escaso, y los remates quedan para otros jugadores) en vez de quedarse siempre con el más probable.
//   Un jugador sigue teniendo un solo mercado por modalidad (sus mercados están anidados o muy correlacionados: no hay conjunta validada).
// criterio "probabilidad": el orden anterior (solo probabilidad), conservado para comparar.
function seleccionCrear(cands,cfg,excluidas=new Set()){
 const orden=cands.filter(x=>x.p>=cfg.p-1e-12).sort(ordenProb);
 const pool=new Map(),sel=[],desc=[];let prod=1,parada=null,repetidas=0;
 for(const x of orden){const k=claveCrear(x);if(!pool.has(k))pool.set(k,x)}
 const descarta=(x,motivo,con)=>desc.push({t:x.t,p:x.p,motivo,con,candidato:x});
 const resto=[];
 for(const [k,x] of pool){
  if(excluidas.has(k)||excluidas.has(familiaCrear(x))){repetidas++;descarta(x,excluidas.has(k)?"ya incluida en Modalidad 1":"mismo jugador o acontecimiento equivalente en Modalidad 1");continue}
  resto.push(x);
 }
 const anade=x=>{const dep=[];for(const s of sel){const r=relacion(x,s);if(r&&r.tipo!=="excluye")dep.push({con:s.t,motivo:r.motivo})}
  sel.push({...x,dep});prod*=x.q&&x.q>1?x.q:1/x.p;
  if(prod>=cfg.q-1e-9)parada="ya se alcanzó la cuota de referencia";else if(sel.length>=10)parada="máximo de 10 selecciones"};
 const excluye=x=>{for(const s of sel){const r=relacion(x,s);if(r&&r.tipo==="excluye")return {con:s.t,motivo:r.motivo}}return null};
 const criterio=cfg.criterio||"equilibrio";
 if(criterio==="probabilidad"){
  for(const x of resto){if(parada){descarta(x,parada);continue}const ex=excluye(x);if(ex){descarta(x,ex.motivo,ex.con);continue}anade(x)}
 }else{
  let vivos=resto.slice();const usados={};
  // Cobertura (requisito de Mario): si hay candidatos válidos, primero un tiro a puerta (cualquier equipo) y una falta cometida de cada
  // equipo, el más probable de cada grupo que sea compatible. No se fuerza nada: sin candidato ≥ umbral, el grupo queda vacío.
  for(const f of [x=>x.stat==="sot",x=>x.stat==="fo"&&x.lado==="h",x=>x.stat==="fo"&&x.lado==="a"]){
   if(parada)break;const x=vivos.filter(y=>y.tipo==="individual"&&f(y)&&!excluye(y)).sort((a,b)=>(a.sinFactores?1:0)-(b.sinFactores?1:0)||b.p-a.p)[0];
   if(x){anade(x);const c=catCrear(x);usados[c]=(usados[c]||0)+1;vivos=vivos.filter(y=>y!==x)}
  }
  while(vivos.length&&!parada){
   vivos=vivos.filter(x=>{const ex=excluye(x);if(ex){descarta(x,ex.motivo,ex.con);return false}return true});
   if(!vivos.length)break;
   const G=new Map();for(const x of vivos){const c=catCrear(x);if(!G.has(c))G.set(c,[]);G.get(c).push(x)}
   let mejor=null;
   for(const [c,L] of G){const k=[usados[c]||0,new Set(L.map(familiaCrear)).size,-Math.max(...L.map(x=>x.p))];
    if(!mejor||k[0]<mejor.k[0]||(k[0]===mejor.k[0]&&(k[1]<mejor.k[1]||(k[1]===mejor.k[1]&&k[2]<mejor.k[2]))))mejor={c,L,k}}
   const nd=x=>sel.reduce((n,s)=>{const r=relacion(x,s);return n+(r&&r.tipo!=="excluye"?1:0)},0);
   const x=mejor.L.slice().sort((a,b)=>(a.sinFactores?1:0)-(b.sinFactores?1:0)||nd(a)-nd(b)||b.p-a.p)[0];
   anade(x);usados[mejor.c]=(usados[mejor.c]||0)+1;vivos=vivos.filter(y=>y!==x);
  }
  for(const x of vivos)descarta(x,parada||"no evaluado");
 }
 return {sel,producto:prod,alcanza:prod>=cfg.q-1e-9,disponibles:pool.size,descartes:desc,bajo_umbral:cands.length-orden.length,repetidas,criterio};
}
const COBERTURA_CREAR=[
 {id:"fo_h",nombre:"Faltas cometidas · local",stat:"fo",lado:"h"},
 {id:"fo_a",nombre:"Faltas cometidas · visitante",stat:"fo",lado:"a"},
 {id:"sot",nombre:"Tiros a puerta",stat:"sot",lado:null}
];
// V39.5: motivo real por el que un candidato válido no entró (p. ej. otro mercado del mismo jugador con más probabilidad).
function motivoCobertura(d){
 if(!d)return null;
 if(/^mismo jugador o acontecimiento/.test(d.motivo))return "jugador o acontecimiento equivalente ya en Modalidad 1";
 if(/^mismo jugador:/.test(d.motivo))return "ya se usa otro mercado del mismo jugador"+(d.con?` (${d.con.replace(/^.*?: /,"")})`:"");
 return d.motivo;
}
function coberturaCrear(cands,sel,cfg,excluidas,descartes=[]){
 const incluidas=new Set(sel.map(claveCrear)),porClave=new Map();
 for(const d of descartes){const k=claveCrear(d.candidato);if(!porClave.has(k))porClave.set(k,d)}
 return COBERTURA_CREAR.map(m=>{
  const validos=cands.filter(x=>x.tipo==="individual"&&x.stat===m.stat&&(!m.lado||x.lado===m.lado)&&x.p>=cfg.p-1e-12);
  const distintos=new Map();
  for(const x of validos.sort((a,b)=>b.p-a.p)){const k=claveCrear(x);if(!distintos.has(k))distintos.set(k,x)}
  const libres=[...distintos].filter(([k,x])=>!excluidas.has(k)&&!excluidas.has(familiaCrear(x))),dentro=libres.find(([k])=>incluidas.has(k));
  const cand=dentro?.[1]||libres[0]?.[1]||null,k=dentro?.[0]||libres[0]?.[0];
  return {...m,validos:distintos.size,disponibles:libres.length,candidato:cand,seleccionado:!!dentro,motivo:dentro||!cand?null:motivoCobertura(porClave.get(k))};
 });
}
// V39.5 · Candidatos válidos por mercado (solo consulta; no cambia la selección ni fuerza nada). Umbral = el menor de las dos
// modalidades; cada candidato indica en qué modalidad entró o por qué no (motivo real del descarte).
const MERCADOS_CONSULTA=[
 {id:"fo_h",nombre:"Faltas cometidas · local",f:x=>x.stat==="fo"&&x.lado==="h"},
 {id:"fo_a",nombre:"Faltas cometidas · visitante",f:x=>x.stat==="fo"&&x.lado==="a"},
 {id:"sot",nombre:"Tiros a puerta · ambos equipos",f:x=>x.stat==="sot"},
 {id:"sh",nombre:"Remates totales · ambos equipos",f:x=>x.stat==="sh"}];
function candidatosMercadoCrear(cands,S,cfg){
 const umbral=Math.min(cfg.m1.p,cfg.m2.p),sel={m1:new Set(S.m1.sel.map(claveCrear)),m2:new Set(S.m2.sel.map(claveCrear))},mot={m1:new Map(),m2:new Map()};
 for(const k of ["m1","m2"])for(const d of S[k].descartes){const c=claveCrear(d.candidato);if(!mot[k].has(c))mot[k].set(c,d)}
 return MERCADOS_CONSULTA.map(M=>{
  const vistos=new Map();
  for(const x of cands.filter(x=>x.tipo==="individual"&&M.f(x)&&x.p>=umbral-1e-12).sort((a,b)=>b.p-a.p)){const c=claveCrear(x);if(!vistos.has(c))vistos.set(c,x)}
  const lista=[...vistos].map(([c,x])=>{
   const en=sel.m1.has(c)?"M1":sel.m2.has(c)?"M2":null;
   const k=x.p>=cfg.m1.p-1e-12?"m1":"m2",d=mot[k].get(c)||mot.m2.get(c),j1=S.m1.sel.find(y=>y.tipo==="individual"&&y.jug===x.jug);
   if(!en&&j1)return {t:x.t,sujeto:x.sujeto,mercado:x.mercado,equipo:x.equipo,lado:x.lado,p:x.p,pTit:x.pTit??null,en:null,motivo:`el jugador ya está en Modalidad 1 (${j1.mercado||j1.t})`,sinFactores:x.sinFactores||null};
   return {t:x.t,sujeto:x.sujeto,mercado:x.mercado,equipo:x.equipo,lado:x.lado,p:x.p,pTit:x.pTit??null,en,motivo:en?null:(motivoCobertura(d)||"no evaluado"),sinFactores:x.sinFactores||null};
  });
  return {id:M.id,nombre:M.nombre,umbral,validos:lista.length,incluidos:lista.filter(x=>x.en).length,lista};
 });
}
function seleccionModalidadesCrear(cands,cfg){
 // Cobertura de tiros a puerta en M2: si ningún tiro a puerta llega al umbral de M1 pero alguno llega al de M2, ese jugador se reserva
 // para M2 (no entra en M1). No cambia probabilidades ni umbrales. Solo con el criterio «equilibrio».
 let reservaM2=null;
 if((cfg.m2.criterio||"equilibrio")==="equilibrio"&&!cands.some(x=>x.stat==="sot"&&x.p>=cfg.m1.p-1e-12))
  reservaM2=cands.filter(x=>x.stat==="sot"&&x.p>=cfg.m2.p-1e-12).sort((a,b)=>(a.sinFactores?1:0)-(b.sinFactores?1:0)||b.p-a.p)[0]?.jug??null;
 const c1=reservaM2==null?cands:cands.filter(x=>!(x.tipo==="individual"&&x.jug===reservaM2));
 const m1=seleccionCrear(c1,cfg.m1),excluidas=new Set([...m1.sel.map(claveCrear),...m1.sel.map(familiaCrear)]);
 const m2=seleccionCrear(cands,cfg.m2,excluidas);
 m1.cobertura=coberturaCrear(cands,m1.sel,cfg.m1,new Set(),m1.descartes);
 const porMercado=candidatosMercadoCrear(cands,{m1,m2},cfg);
 m2.cobertura=coberturaCrear(cands,m2.sel,cfg.m2,excluidas,m2.descartes);
 return {m1,m2,porMercado};
}
// Diagnóstico completo (para la exportación): qué se evaluó y por qué se descartó cada cosa
function diagCrear(cands,diagEq,mods,cfg){
 const por=(L,f)=>L.reduce((o,x)=>{const k=f(x);o[k]=(o[k]||0)+1;return o},{});
 const ind=cands.filter(x=>x.tipo==="individual"),col=cands.filter(x=>x.tipo!=="individual");
 const out={jugadores_por_equipo:diagEq,mercados_individuales_evaluados:ind.length,mercados_colectivos_evaluados:col.length,
  individuales_por_mercado:por(ind,x=>x.mercado.replace(/^.*?: /,"")),colectivos_por_estadistica:por(col,x=>(x.stat||"").split("_")[0]),
  lineas_individuales_sin_modelo_validado:NO_VALIDADOS_J,modalidades:{}};
 for(const k of ["m1","m2"]){const S=mods[k],c=cfg[k];
  out.modalidades[k]={umbral:c.p,referencia:c.q,superan_umbral:S.disponibles,superan_individuales:cands.filter(x=>x.tipo==="individual"&&x.p>=c.p-1e-12).length,
   superan_colectivos:cands.filter(x=>x.tipo!=="individual"&&x.p>=c.p-1e-12).length,bajo_umbral:S.bajo_umbral,ya_en_modalidad_1:S.repetidas,seleccionadas:S.sel.length,alcanza:S.alcanza,
   descartes_por_motivo:por(S.descartes,x=>x.motivo),descartes:S.descartes.slice(0,80).map(x=>({mercado:x.t,p:+x.p.toFixed(4),motivo:x.motivo,con:x.con||null})),
   dependencias:S.sel.flatMap(x=>(x.dep||[]).map(d=>({a:x.t,b:d.con,motivo:d.motivo})))}}
 return out;
}
function cfgCrear(){const b={m1:{p:.75,q:5.5,criterio:"equilibrio"},m2:{p:.65,q:7.5,criterio:"equilibrio"}};try{const x=JSON.parse(localStorage.getItem("crear39cfg")||"{}");for(const k of ["m1","m2"])if(x[k]){if(x[k].p>=.5&&x[k].p<.99)b[k].p=+x[k].p;if(x[k].q>=1.5&&x[k].q<=50)b[k].q=+x[k].q}}catch{}return b}
function guardaCfgCrear(c){try{localStorage.setItem("crear39cfg",JSON.stringify(c))}catch{}}
const ESPEC_CREAR={ubicacion:"ficha del partido, debajo de Apuesta Rey y Top 5",competiciones:[...LIGAS8],maxSelecciones:10,
 modalidades:[{id:"m1",nombre:"Modalidad 1",confianzaIndividualMinima:0.75,cuotaConjuntaMinima:5.5,rango:"5–6"},{id:"m2",nombre:"Modalidad 2",confianzaIndividualMinima:0.65,cuotaConjuntaMinima:7.5,rango:"7–8"}],
 sinCuotaMaxima:true,sinMinimoIndividual120:true,sinMercadosObligatorios:true,
 limitacion:"Probabilidad conjunta validada solo para pares concretos; para 3–10 selecciones no hay modelo validado."};
const n2=x=>x.toFixed(2).replace(".",",");
// V39.5 · consulta de candidatos válidos por mercado (cerrada por defecto; no altera la selección)
const NOM_FAC={rivSh:"remates concedidos por el rival",ownSh:"remates del equipo",lgSh:"remates de la liga",rivSot:"tiros a puerta concedidos por el rival",ownSot:"tiros a puerta del equipo",lgSot:"tiros a puerta de la liga",
 rivFoCom:"faltas del rival",ownFoCom:"faltas del equipo",rivFoWon:"faltas recibidas por el rival",ownFoWon:"faltas recibidas por el equipo",lgFo:"faltas de la liga",rivCdOpp:"tarjetas del rival",ownCd:"tarjetas del equipo",lgCd:"tarjetas de la liga"};
// Información de presentación para las dos modalidades y los candidatos.
function aspectoFila29(x,individual=false){
 const jugador=individual||x.tipo==="individual"||!!x.jug;
 const clase=jugador?"jugador":x.lado||x.sujeto&&x.sujeto!=="Partido"?"equipo":"partido";
 const tono=x.p>=.8?"alto":x.p>=.7?"medio":"base";
 return `data-clase="${clase}" data-lado="${x.lado==="a"?"a":x.lado==="h"?"h":""}" data-equipo="${esc(x.equipo||"")}" data-tono-p="${tono}"`;
}
function mercadosHTML(M){
 if(!M?.length)return"";
 const li=x=>`<li class="ca-f" ${aspectoFila29(x,true)}><div class="ca-filas"><div class="ca-principal"><b class="ca-s">${esc(x.sujeto)}</b><div class="ca-pr"><strong>${pct(x.p)}</strong>${x.en?`<span class="ca-en">${x.en}</span>`:""}</div></div>
  <div class="ca-secundaria"><span class="ca-m">${esc(x.mercado)}</span><div class="ca-meta">${x.pTit!=null?`<span>Tit. ${pct(x.pTit)}</span>`:""}<span class="ca-club29">${esc(x.equipo||"")}</span></div></div>
  ${x.en?"":`<small class="ca-t">No incluido: ${esc(x.motivo)}</small>`}${x.sinFactores?`<small class="ca-t">Sin dato de ${x.sinFactores.map(k=>NOM_FAC[k]||k).join(", ")}: ese ajuste no se aplica.</small>`:""}</div></li>`;
 return `<details class="card ca-av ca-merc"><summary>Candidatos por mercado · ${M.map(m=>`${m.id==="fo_h"?"Faltas L":m.id==="fo_a"?"Faltas V":m.id==="sot"?"Puerta":"Remates"} ${m.validos}`).join(" · ")}</summary>
  <p class="ca-c">Todos los candidatos individuales que alcanzan el ${pct(M[0].umbral)}, con la modalidad en la que entraron o el motivo por el que no. Solo consulta: no cambia las selecciones.</p>
  ${M.map(m=>`<h4>${esc(m.nombre)} · ${m.validos} válidos, ${m.incluidos} incluidos</h4>${m.lista.length?`<ol class="ca-l">${m.lista.map(li).join("")}</ol>`:`<p class="ca-c">Ningún candidato alcanza el ${pct(m.umbral)}.</p>`}`).join("")}</details>`;
}
function crearApuestaHTML(code,card,v,res,motivo,marcaPronostico){
 if(!LIGAS8.has(code))return"";
 if(!v)return card("Crear apuesta","",`<p class="sub" style="margin:0">${motivo?"Reconstrucción no disponible. "+esc(motivo):"Sin selección guardada antes del inicio del partido."}</p>`);
 const marca=o=>{
  if(o===true||o==="acierto")return `<span class="ca-r" title="Acierto">${marcaPronostico(true)}</span>`;
  if(o===false||o==="fallo")return `<span class="ca-r" title="Fallo">${marcaPronostico(false)}</span>`;
  if(o==="anulada")return '<span class="ca-r ca-nula">Anulada</span>';
  if(o==="sin datos")return '<span class="ca-r ca-sin-datos">Sin datos</span>';
  return '<span class="ca-r ca-pendiente">Pendiente</span>';
 };
 const fila=(x,r,seleccionada=true)=>{
  const suj=x.sujeto||(x.t.includes(": ")?x.t.split(": ")[0]:"Partido");
  const mer=x.mercado||(x.t.includes(": ")?x.t.split(": ").slice(1).join(": "):x.t);
  return `<li class="ca-f" ${aspectoFila29(x)}><div class="ca-filas">
    <div class="ca-principal"><b class="ca-s">${esc(suj)}</b><div class="ca-pr"><strong>${pct(x.p)}</strong>${seleccionada?marca(r):""}</div></div>
    <div class="ca-secundaria"><span class="ca-m">${esc(mer)}</span><div class="ca-meta">${(x.tipo==="individual"||x.jug)&&x.equipo?`<span class="ca-club29 nuevo29">${esc(x.equipo)}</span>`:""}${x.pTit!=null?`<span>Tit. ${pct(x.pTit)}</span>`:""}
     <span>${x.q?`<b>Real ${n2(x.q)}</b>`:`Teórica ${cuota(x.p).replace(".",",")}`}</span></div></div>
    ${!seleccionada&&x.motivo?`<small class="ca-t">${esc(x.motivo)}</small>`:""}
   </div></li>`;
 };
 const bloque=(M,cfg,k)=>{
  const S=v.modalidades[k];if(!S)return"";
  const detalles=S.sel.map((x,i)=>({x,i})).filter(({x})=>x.tipo==="individual"||x.dep?.length);
  const r=res?.[k],cuenta=est=>r.filter(x=>x===est||(est==="acierto"&&x===true)||(est==="fallo"&&x===false)).length;
  const anuladas=r?cuenta("anulada"):0,pendientes=r?r.filter(x=>x==="pendiente"||x==null).length:0;
  const distinto=k==="m2"&&S.diferenciada;
  const cobertura=S.cobertura||[];
  const cubiertos=cobertura.filter(x=>x.disponibles>0).length;
  const aviso=!S.alcanza?(S.sel.length>=10?"Límite de 10 selecciones alcanzado.":distinto?"No hay suficientes alternativas válidas para alcanzar la referencia.":S.sel.length?"No hay suficientes selecciones válidas para alcanzar la referencia.":`Ningún mercado llega al ${pct(cfg.p)}.`):"";
  return `<section class="card ca-mod" data-modalidad="${k}"><div class="ca-h"><h3>${esc(M.nombre)}</h3><span class="ca-b ${S.alcanza?"si":"no"}">${S.alcanza?"Referencia alcanzada":"Por debajo de la referencia"}</span></div>
   <p class="ca-c">Confianza individual ≥ ${pct(cfg.p)} · referencia ≥ ${n2(cfg.q)}</p>
   ${S.sel.length?`<ol class="ca-l">${S.sel.map((x,i)=>fila(x,r?.[i])).join("")}</ol>
    <div class="ca-res"><span>${S.sel.length} ${S.sel.length===1?"selección":"selecciones"}</span><span>${"Producto orientativo (no es cuota combinada real)"} <b>${n2(S.producto)}</b></span></div>`:""}
   ${r?`<div class="ca-res ca-liquidacion"><span>${cuenta("acierto")} aciertos · ${cuenta("fallo")} fallos · ${anuladas} anuladas${cuenta("sin datos")?` · ${cuenta("sin datos")} sin datos`:""}${pendientes?` · ${pendientes} pendientes`:""}</span>
    ${anuladas&&S.sel.length>anuladas?`<span>Producto orientativo sin anuladas <b>${n2(S.sel.filter((x,i)=>r[i]!=="anulada").reduce((q,x)=>q*(x.q&&x.q>1?x.q:1/x.p),1))}</b></span>`:""}</div>`:""}
   ${aviso?`<p class="ca-a">${aviso}</p>`:""}
   ${cobertura.length||detalles.length||S.extra?.length?`<details class="ca-x"><summary>${cobertura.length?`Cobertura individual ${cubiertos}/3 · detalles`:detalles.length&&S.extra?.length?"Detalles y descartes":detalles.length?"Detalles de las selecciones":"Candidatos descartados"}</summary>
    ${cobertura.length?`<ul class="ca-cobertura">${cobertura.map(x=>`<li><b>${esc(x.nombre)}</b> · ${x.candidato?`${esc(x.candidato.sujeto)} · ${esc(x.candidato.mercado)} · ${pct(x.candidato.p)} · ${x.seleccionado?"Incluido":x.motivo?`No incluido: ${esc(x.motivo)}`:"Alternativa válida"}`:x.validos?"Los candidatos válidos (o sus jugadores) ya figuran en Modalidad 1.":`Sin candidato que alcance el ${pct(cfg.p)}.`}</li>`).join("")}</ul>`:""}
    ${detalles.length?`<ul>${detalles.map(({x,i})=>`<li><b>${i+1}. ${esc(x.sujeto||x.t)}</b>${x.tipo==="individual"?` · ${esc(x.equipo||"Jugador")} · Sustituto+`:""}${x.dep?.length?` · Dependencias: ${x.dep.map(d=>esc(d.motivo)).join("; ")}`:""}</li>`).join("")}</ul>`:""}
    ${S.extra?.length?`<h4>Candidatos descartados</h4><ol class="ca-l">${S.extra.map(x=>fila(x,null,false)).join("")}</ol>`:""}</details>`:""}</section>`;
 };
 const nInd=v.diag?v.diag.mercados_individuales_evaluados:null,nCol=v.diag?v.diag.mercados_colectivos_evaluados:null,nJ=v.diag?v.diag.jugadores_por_equipo.reduce((s,d)=>s+d.evaluados,0):null;
 return`<section class="card ca"><div class="ca-h"><h3>Crear apuesta</h3><small class="dim">${v.version==="reconstruido_oficial"?"Reconstruido con alineación oficial":v.version==="reconstruido"?"Reconstruido":v.version==="recalculado"?"recalculada":"original"} · ${fmtF(v.at)}</small></div>
  ${v.version.startsWith("reconstruido")?`<p class="ca-c">${esc(v.motor||"Motor guardado")} · configuración del cálculo · cuotas teóricas</p>`:""}<p class="ca-c">Alineación ${esc(v.fuente)}${nJ!=null?` · ${nJ} jugadores · ${nInd} mercados individuales y ${nCol} colectivos evaluados`:""}</p></section>`
  +bloque(ESPEC_CREAR.modalidades[0],v.cfg.m1,"m1")+bloque(ESPEC_CREAR.modalidades[1],v.cfg.m2,"m2")+mercadosHTML(v.mercados)
  +`<details class="card ca-av"><summary>Avisos estadísticos</summary><ul>
   <li>La probabilidad de cada fila es individual. La conjunta de 3–10 selecciones del mismo partido <b>no está validada</b>.</li>
   <li>El producto de cuotas supone independencia: es una referencia teórica, no la cuota de bet365.</li>
   <li>Las alternativas de las dos modalidades se distinguen por sus selecciones. La diversidad no valida su probabilidad conjunta.</li>
   <li>«Dependiente»: la selección está relacionada con otra de la lista. Lo incompatible o redundante se descarta.</li>
   <li>Jugadores: un solo mercado por jugador y modalidad (sus mercados están anidados o muy correlacionados). El mercado de cada jugador no se elige solo por probabilidad: primero se cubre un tiro a puerta y una falta cometida de cada equipo si alguno supera el umbral, y después se reparte por tipo de mercado (el menos usado y más escaso primero). La Modalidad 2 no repite jugadores ni acontecimientos equivalentes de la 1. Si no es titular, bet365 <b>anula</b> esa selección (no es fallo) y recalcula la cuota; por eso la probabilidad mostrada es la condicionada a ser titular y la titularidad estimada aparece aparte. Solo se proponen jugadores con titularidad ≥ 50 %.</li>
   <li>Sustituto+: si el jugador es sustituido, el que entra hereda la selección. No se suma ninguna probabilidad por ello (no está validado): la probabilidad mostrada es prudente.</li>
   <li>Cuota «real» solo cuando la fuente la tiene; si no, «teórica» = 1 / probabilidad.</li>
   <li>Tarjetas del equipo o del partido: amarilla 1 y roja 2, como en el resto de la app.</li></ul>
   <div class="cfg385"><label>M1 ≥ <input data-c39="m1p" inputmode="decimal" value="${Math.round(v.cfgActual.m1.p*100)}"> %</label><label>ref. ≥ <input data-c39="m1q" inputmode="decimal" value="${v.cfgActual.m1.q}"></label><label>M2 ≥ <input data-c39="m2p" inputmode="decimal" value="${Math.round(v.cfgActual.m2.p*100)}"> %</label><label>ref. ≥ <input data-c39="m2q" inputmode="decimal" value="${v.cfgActual.m2.q}"></label></div><p class="sub">Los ajustes afectan a los partidos sin selección guardada.</p></details>`;
}
return {UEFA,LIGAS8,CINCO,esUEFA,init,listo,tacticoEstimado,filasUEFA,datosUEFA,equipoId,equipoDoc,actualizaEU,previsionUEFA,previsionUEFASemilla,previsionUEFAArchivo,seleccionUEFA,resuelveUEFA,pestanasUEFA,
 leeVersion,guardaVersion,listaVersiones,claveV,jugadoresHTML,alineacionesHTML,apiLineups,factoresRemates,bajasHTML,crearApuestaHTML,ESPEC_CREAR,importancia,cfgCrear,guardaCfgCrear,mercadosJugadores,tacticoPartido,seleccionCrear,seleccionModalidadesCrear,catCrear,diagCrear,colectivo,relacion,aplicaPost,nombreMercado,estadoEU:()=>estadoEU};
})();
