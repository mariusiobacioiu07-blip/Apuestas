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
  [EUseed,COMUN]=await Promise.all([json("v39/europa.json?v=39"),json("v39/comun.json?v=39")]);
  V39.cargaAlineacion(COMUN.coef_alineacion);
  let g=null;try{g=await ctx.disco("datos","get","eu39")}catch{}
  estadoEU=g&&g.corte===EUseed.corte&&g.version===EUseed.version?g:JSON.parse(JSON.stringify(EUseed));
  estadoEU.vistos=estadoEU.vistos||{};
  V39.cargaEuropaV3(estadoEU);
 })().catch(e=>{cargando=null;throw e});
 return cargando;
}
async function datosUEFA(){if(!UEFADATA)UEFADATA=await json("v39/uefa.json?v=39");return UEFADATA}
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
 if(!EQ.has(id))EQ.set(id,json("v39/eq/"+id+".json?v=39").catch(()=>null));
 return EQ.get(id);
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
 await listo();
 const h=equipoId(H,code),a=equipoId(A,code),hid=h||"app:"+V39.V39N.norm(H),aid=a||"app:"+V39.V39N.norm(A);
 const m=V39.mercadosEuropa(hid,aid,{europa:true,neutral:false});
 const lista=Object.keys(m).filter(k=>typeof m[k]==="number").map(k=>({k,t:nombreMercado(k,H,A),p:m[k],estado:estadoMercado(k),fam:familia(k)}));
 return {m,lista,conocidos:[!!h,!!a],lh:m.lambdas.G.local,la:m.lambdas.G.visitante,corte:estadoEU.corte,actualizado:estadoEU.actualizado||null};
}
// Selección con las mismas reglas que V38: Top 5 entre 62 % y 93 % con cuota justa ≥ 1,20; Rey ≥ 66 %. SOLO mercados validados.
function seleccionUEFA(lista){
 const val=lista.filter(x=>x.estado==="validado"&&x.p>=0.62&&x.p<=0.93&&1/x.p>=1.20).sort((a,b)=>b.p-a.p);
 const vistas=new Set(),top=[];for(const x of val){if(vistas.has(x.fam+x.k[0]))continue;vistas.add(x.fam+x.k[0]);top.push(x);if(top.length===5)break}
 const rey=val.find(x=>x.p>=0.66)||null;return {rey,top};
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
function pestanasUEFA(v,H,A,real,card){
 const L=v.lista,E=k=>L.find(x=>x.k===k),res=x=>real?marca(resuelveUEFA(x.k,real)):"";
 const fila=x=>`<li><span>${esc(x.t)}</span><span class="dim" style="text-align:right"><b>${pct(x.p)}</b> · justa ${cuota(x.p)}${res(x)}${x.estado==="informativo"?'<br><small>Informativo · no fiable como pronóstico</small>':""}</span></li>`;
 const bloque=(fam,tit)=>{const ls=L.filter(x=>x.fam===fam&&x.estado!=="descartado");if(!ls.length)return"";
  return card(tit,"Probabilidades del modelo europeo V39. «Informativo» = mejora frente a la media, pero su calibración se desvía más de 5 puntos: no se usa en la Rey ni en el Top 5.",`<ul class="lst">${ls.map(fila).join("")}</ul>`)};
 const {rey,top}=v.sel||seleccionUEFA(L);
 const reyH=rey?`<div class="rey"><div class="rk">La apuesta rey</div><div class="rt">${esc(rey.t)}${res(rey)}</div><p class="rp">${pct(rey.p)} · cuota justa ${cuota(rey.p)} · solo mercados validados en Europa</p></div>`
  :`<div class="rey no"><div class="rk">La apuesta rey</div><div class="rt">Hoy no hay</div><p class="rp">Ningún mercado validado llega al 66 % con cuota justa de al menos 1,20.</p></div>`;
 const topH=`<div class="rotulo">Top 5 <small>Solo mercados validados en Europa</small></div>${top.length?`<ol class="t5">${top.map(x=>`<li><div class="t5h"><b>${esc(x.t)}</b>${res(x)}</div><span class="precio">Justa ${cuota(x.p)}</span><strong>${pct(x.p)}</strong></li>`).join("")}</ol>`:'<p class="mute">Ningún mercado validado entre 62 % y 93 %.</p>'}`;
 const desc=ESTADO().descartado.map(esc).join(", ");
 const resumen=card("Pronósticos V39 · Europa",`Calculado ${fmtF(v.at)} · ${esc(v.motor)} · alineación: ${esc(v.fuente)}${v.version==="recalculado"?" · <b>versión recalculada</b>":" · <b>versión original</b>"}`,reyH+topH)
  +card("Mercados no ofrecidos","",`<p class="sub" style="margin:0">Sin mejora demostrada en partidos europeos: ${desc}. No se muestran como pronóstico.</p>`);
 return {resumen,goles:bloque("goles","Goles"),corners:bloque("corners","Córners"),tarjetas:bloque("tarjetas","Tarjetas"),tiros:bloque("tiros","Remates y tiros a puerta")+bloque("faltas","Faltas")};
}
/* ---------------- versiones guardadas (original y recalculada) ---------------- */
const claveV=(tipo,motor,key)=>tipo+"|"+motor+"|"+key;
async function leeVersion(tipo,motor,key){try{return await ctx.disco("datos","get",claveV(tipo,motor,key))}catch{return null}}
async function guardaVersion(tipo,motor,key,v){
 // add: nunca sobrescribe. Si ya existe, se conserva la primera.
 const k=claveV(tipo,motor,key),ya=await leeVersion(tipo,motor,key);if(ya)return ya;
 await ctx.disco("datos","put",k,v);
 const idx=(await ctx.disco("datos","get","v39idx"))||[];if(!idx.includes(k)){idx.push(k);await ctx.disco("datos","put","v39idx",idx)}
 return v;
}
// todas las versiones guardadas (originales UEFA y recalculadas) para el historial y las exportaciones
async function listaVersiones(){
 const idx=(await ctx.disco("datos","get","v39idx"))||[],out=[];
 for(const k of idx){const v=await ctx.disco("datos","get",k);if(v)out.push(v)}
 return out;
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
async function jugadoresHTML(nombre,code){
 const doc=await equipoDoc(nombre,code).catch(()=>null);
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
 return`<section class="card"><h3>Jugadores · ${esc(doc.n)}</h3><p class="sub">Datos individuales hasta el ${esc(doc.corte)} (todas las competiciones). Toca un jugador para ver el detalle, el histórico y su importancia. Rem = remates, FC/FR = faltas cometidas/recibidas.</p>${rows}</section>`;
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
function asignaNombres(nombres,doc){if(!doc)return nombres.map(()=>null);return V39.V39N.asigna(nombres,doc.jugadores.map(j=>({id:j.id,nombre:j.n})))}
async function alineacionesHTML(m,code,lineups){
 const [dh,da]=await Promise.all([equipoDoc(m.h,code).catch(()=>null),equipoDoc(m.a,code).catch(()=>null)]);
 const api=apiLineups(lineups),fecha=m.t;
 const bloque=(doc,nombre,ap)=>{
  let est="";
  if(doc){const E=estimada(doc,fecha,null),pos=id=>E.jug[id]?.grupo||"";
   const tit=E.once.map(id=>`<li><span>${esc(E.jug[id]?.n||id)}</span><span class="dim">${esc(pos(id))} · ${pct(E.P[id].pTit)}</span></li>`).join("");
   const sup=Object.entries(E.P).filter(([id,p])=>!E.once.includes(id)&&E.jug[id]).sort((a,b)=>b[1].pTit-a[1].pTit).slice(0,9).map(([id,p])=>`<li><span>${esc(E.jug[id].n)}</span><span class="dim">${esc(pos(id))} · titular ${pct(p.pTit)} · entra ${pct(p.pSup)}</span></li>`).join("");
   est=`<div class="rotulo">Estimada por nuestro modelo</div><p class="sub" style="margin:0 0 6px">Con las últimas 10 hojas del equipo hasta el ${esc(doc.corte)}. Probabilidad de ser titular.</p><ul class="lst">${tit}</ul><details class="pw381"><summary>Suplentes disponibles</summary><ul class="lst">${sup}</ul></details>`;
  }else est=`<p class="sub">Sin datos de jugadores para estimar la alineación de ${esc(nombre)}.</p>`;
  let apiH='<p class="sub">La API todavía no ha publicado alineación.</p>';
  if(ap){const ids=asignaNombres(ap.nombres,doc),pos=i=>ids[i]&&doc?(doc.jugadores.find(j=>j.id===ids[i])?.grupo||""):"";
   apiH=`<div class="rotulo">${ap.confirmada?"<b>Alineación oficial confirmada</b>":"Alineación probable de la API (no confirmada)"}${ap.formacion?" · "+esc(ap.formacion):""}</div><ul class="lst">${ap.nombres.map((n,i)=>`<li><span>${esc(n)}</span><span class="dim">${esc(pos(i))}</span></li>`).join("")}</ul>`}
  return`<section class="card"><h3>${esc(nombre)}</h3>${apiH}${est}</section>`};
 const conf=api[0]?.confirmada&&api[1]?.confirmada;
 return`<p class="mute" style="margin:6px 0">${conf?"Alineaciones oficiales confirmadas. Los pronósticos originales no cambian: puedes generar una versión recalculada en Resumen.":"Sin alineaciones oficiales de ambos equipos. Los pronósticos usan la alineación estimada."}</p>`+bloque(dh,m.h,api[0])+bloque(da,m.a,api[1]);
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
async function factoresRemates(m,code,lineups){
 const api=apiLineups(lineups);if(!(api[0]?.confirmada&&api[1]?.confirmada)||!CINCO[code])return null;
 await listo();const [dh,da]=await Promise.all([equipoDoc(m.h,code),equipoDoc(m.a,code)]);
 const fh=factorF(dh,api[0].nombres),fa=factorF(da,api[1].nombres);if(fh==null||fa==null)return null;
 return {F:[fh,fa],mult:[Math.exp(0.306*fh),Math.exp(0.306*fa)]};
}
/* ---------------- bajas y disponibilidad ---------------- */
async function afKey(){try{const k=await ctx.disco("datos","get","afKey32");if(typeof k==="string"&&k)return k}catch{}try{const v=JSON.parse(localStorage.getItem("afKey32"));if(typeof v==="string")return v}catch{}return ""}
async function af(path){
 const key=await afKey();if(!key)return {sinClave:true};
 const ck="af39|"+path;let c=null;try{c=await ctx.disco("datos","get",ck)}catch{}
 if(c&&Date.now()-c.at<6*3600e3)return c.d;
 try{const r=await fetch("https://v3.football.api-sports.io/"+path,{headers:{"x-apisports-key":key},credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",cache:"no-store"});
  const j=await r.json();if(!r.ok||j?.errors&&Object.keys(j.errors).length)return {error:true,c:c?.d};
  ctx.disco("datos","put",ck,{at:Date.now(),d:j});return j}catch{return {error:true,c:c?.d}}
}
async function lesionesAF(m,code){
 const lg=AFLIGA[code];if(!lg)return {nota:"API-Football solo se consulta en las cinco grandes y en competiciones UEFA."};
 const d=new Date(m.t),iso=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"),season=d.getMonth()<6?d.getFullYear()-1:d.getFullYear();
 const fx=await af(`fixtures?league=${lg}&season=${season}&date=${iso}`);if(fx.sinClave)return {nota:"Sin clave de API-Football: no se consultan lesiones."};
 const f=(fx.response||[]).find(x=>V39.V39N.sim(x.teams?.home?.name,m.h)>=0.6&&V39.V39N.sim(x.teams?.away?.name,m.a)>=0.6);
 if(!f)return {nota:"API-Football no devuelve este partido (o falta la cobertura de lesiones)."};
 const inj=await af("injuries?fixture="+f.fixture.id);if(inj.error)return {nota:"No se pudo consultar API-Football."};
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
async function bajasHTML(nombre,code,m,eventosPosteriores){
 const doc=await equipoDoc(nombre,code).catch(()=>null),imp=doc?importancia(doc):{};
 const L=[];
 const r=await lesionesAF(m,code).catch(()=>({nota:"No se pudo consultar API-Football."}));
 const deEquipo=Object.values(r.bajas||{}).filter(b=>!b.equipo||V39.V39N.sim(b.equipo,nombre)>=0.6);
 for(const b of deEquipo){const id=doc?V39.V39N.asigna([b.nombre],doc.jugadores.map(j=>({id:j.id,nombre:j.n})))[0]:null;
  L.push({n:b.nombre,motivo:(b.tipo==="sanción"?"Sanción":b.tipo==="lesión"?"Lesión":"Ausencia")+(b.motivo?" · "+b.motivo:""),estado:b.nivel==="oficial"?"Oficial (proveedor)":b.clase==="dudosa"?"Dudoso":b.clase==="lesión · Missing Fixture"?"Baja según el proveedor":"Desconocido",imp:id&&imp[id],fecha:b.actualizado,fuente:b.fuente})}
 for(const s of sancionesEstimadas(doc,code,eventosPosteriores||{completo:false,amarillas:{},partidos:0}))
  L.push({n:s.j.n,motivo:s.motivo,estado:s.nivel==="estimada"?"Estimado (no confirmado)":"Desconocido",imp:imp[s.j.id],fecha:doc.corte,fuente:"Cálculo propio con tarjetas"});
 for(const s of (eventosPosteriores?.rojas||[])){
  L.push({n:s.nombre,motivo:"Roja en el último partido ("+s.motivo+") · "+s.duracion,estado:"Estimado (no confirmado)",imp:null,fecha:s.actualizado,fuente:"Eventos del último partido"})}
 const fila=b=>`<li><span><b>${esc(b.n)}</b><br><small class="dim">${esc(b.motivo)}</small></span><span class="dim" style="text-align:right">${esc(b.estado)}${b.imp?"<br>Importancia "+b.imp.nivel+(b.imp.det?" · determinante":""):""}<br><small>${esc(b.fecha||"")} · ${esc(b.fuente)}</small></span></li>`;
 return`<section class="card"><h3>Bajas y disponibilidad · ${esc(nombre)}</h3>${L.length?`<ul class="lst">${L.map(fila).join("")}</ul>`:'<p class="sub">Sin bajas conocidas.</p>'}<p class="sub" style="margin:6px 0 0">${esc(r.nota||"")} Las sanciones deducidas de las tarjetas son estimaciones, nunca confirmaciones. Las bajas no modifican el motor: no se aplica ninguna penalización. El único ajuste aplicado es el validado de remates con las alineaciones oficiales, y solo en la versión recalculada.</p></section>`;
}
/* ---------------- Crear apuesta (especificación pendiente) ---------------- */
const ESPEC_CREAR={ubicacion:"ficha del partido, debajo de Apuesta Rey y Top 5",competiciones:[...LIGAS8],maxSelecciones:10,modalidades:[{nombre:"Modalidad 1",cuotaConjuntaMinima:"entre 5 y 6 (pendiente de concretar)"},{nombre:"Modalidad 2",cuotaConjuntaMinima:"entre 7 y 8 (pendiente de concretar)"}],
 sinCuotaMaxima:true,sinMinimoIndividual120:true,sinMercadosObligatorios:true,estado:"DESACTIVADA: solo hay probabilidades conjuntas validadas para pares de sucesos; no existe modelo validado para 3–10 selecciones ni cuotas conjuntas reales de bet365."};
function crearApuestaHTML(code,card){
 if(!LIGAS8.has(code))return"";
 return card("Crear apuesta","Preparada, pero desactivada hasta resolver sus limitaciones.",
  `<p class="sub" style="margin:0 0 6px">Combinará hasta 10 selecciones del mismo partido, con dos modalidades de cuota conjunta mínima (5–6 y 7–8, pendientes de concretar), sin cuota máxima ni mínimo de 1,20 por selección.</p>
   <p class="sub" style="margin:0">No se generan combinaciones: el laboratorio solo ha validado probabilidades conjuntas de <b>dos</b> sucesos y no hay cuotas conjuntas reales. No se multiplican probabilidades ni se fuerzan selecciones para llegar a una cuota.</p>`);
}
return {UEFA,LIGAS8,CINCO,esUEFA,init,listo,filasUEFA,datosUEFA,equipoId,equipoDoc,actualizaEU,previsionUEFA,seleccionUEFA,resuelveUEFA,pestanasUEFA,
 leeVersion,guardaVersion,listaVersiones,claveV,jugadoresHTML,alineacionesHTML,apiLineups,factoresRemates,bajasHTML,crearApuestaHTML,ESPEC_CREAR,importancia,estadoEU:()=>estadoEU};
})();
