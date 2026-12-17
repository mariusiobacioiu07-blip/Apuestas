/* V41 TEST · Motor experimental = V39/V38 de producción + 5 mejoras validadas en el laboratorio (sin reajustar nada):
   1) faltas tácticas C2 (FO_TACT16, R16; ya en v39_modulos.js, con FO_TACT de respaldo),
   2) remates colectivos con VAEP y xT, 3) tiros a puerta colectivos con VAEP (R18, congelados en R19),
   4) tiros a puerta individuales con toques en el área, xGOT, xG y pases al último tercio, 5) asistencias con xA (R18/R19).
   Coeficientes copiados con precisión completa de lab/r19/congelado (MANIFIESTO_R19.json). Solo las cinco grandes ligas.
   Sin datos suficientes → el valor del motor anterior (respaldo), registrado con su motivo. Se carga en la app y en el worker. */
var V41=(function(){
"use strict";
const VERSION="V41 TEST R19",NOMBRE="V41 TEST";
const CINCO=new Set(["E0","SP1","I1","D1","F1"]);
// --- coeficientes congelados (lab/r19/congelado/modelos_colectivos_r19.json y modelos_individuales_r19.json)
const COL={tiros:{rasgos:["vaep","xt"],a:1.0577514406237218,b:0.0,g:{vaep:0.17438804303927125,xt:-0.1874334363405032}},
 puerta:{rasgos:["vaep"],a:1.0064065945053724,b:-7.670844065940683e-07,g:{vaep:0.17775050292756286}}};
const IND={sot:{factor:0.003764840757423924,beta:{box:0.23215511729227975,xgot:-0.4682349169007896,xg:0.3824962113098336,pft:0.14399228126538505},
  mu:{box:0.0252992994253033,xgot:0.0015430940049356921,xg:0.0015430385734688649,pft:0.05612617591422058},K:900,hl:35},
 a:{factor:-0.04954884718481121,beta:{xa:0.4981613901286706},mu:{xa:0.001057838251694445},K:2500,hl:60}};
const CAMPO={min:1,box:2,xgot:3,xg:4,pft:5,xa:6};
const LAMC=Math.pow(0.5,1/19);
let on=false;
const MEJ={c2:true,tiros:true,puerta:true,sot:true,a:true}; // ablación de laboratorio (la app no los cambia)
const S={col:null,jug:null,extra:{},pend:{},rev:{},equipoCodigo:null};
const ctx={activo:false,code:null,H:null,A:null,D:null,eh:null,ea:null,motivo:null,mapa:{}};
const logit=p=>{const q=Math.min(1-1e-4,Math.max(1e-4,p));return Math.log(q/(1-q))},sg=z=>1/(1+Math.exp(-z));
function fecha(t){const d=new Date(t);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function diaAnterior(D){const d=new Date(D+"T12:00:00Z");d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)}
/* ---------------- datos ---------------- */
function cargaCol(doc){if(doc&&doc.equipos){S.col=doc;S.equipoCodigo=null}}
function cargaJug(doc){if(doc&&doc.jugadores)S.jug=doc}
// entradas posteriores a la semilla: {"code|equipo":[[fecha,vaep,xt],...]} y pendientes {"code|equipo":"primera fecha sin dato"}
function cargaExtra(extra,pend,rev){S.extra=extra||{};S.pend=pend||{};S.rev=rev||{}}
// paquete para el worker (solo la liga que se calcula)
function paquete(code){
 const eq={},ex={},pe={};
 if(S.col&&CINCO.has(code))for(const [k,v] of Object.entries(S.col.equipos))if(k.startsWith(code+"|")){eq[k]=v;if(S.extra[k])ex[k]=S.extra[k];if(S.pend[k])pe[k]=S.pend[k]}
 return {on,col:S.col?{corte:S.col.corte,equipos:eq}:null,extra:ex,pend:pe,rev:S.rev[code]?{[code]:S.rev[code]}:{}};
}
function desdeMensaje(m){
 if(!m)return;on=!!m.on;
 if(m.col){S.col=S.col&&S.col.corte===m.col.corte?{corte:m.col.corte,equipos:Object.assign({},S.col.equipos,m.col.equipos)}:m.col}
 S.extra=Object.assign({},S.extra,m.extra||{});S.pend=Object.assign({},S.pend,m.pend||{});S.rev=Object.assign({},S.rev,m.rev||{});
 S.equipoCodigo=null; // V41 TEST 3: el índice equipo→competición se rehace con TODAS las ligas recibidas (antes quedaba fijo en la primera)
}
/* ---------------- colectivo (tiros y tiros a puerta) ---------------- */
function historial(k){
 const base=(S.col&&S.col.equipos[k])||[],ex=(S.extra[k]||[]).filter(e=>!S.col||e[0]>S.col.corte);
 return base.concat(ex).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
}
// Estado exactamente como R18/R19 (congelar_col_r19.py): consulta con el día anterior al partido; incluye solo los partidos
// anteriores al último partido previo del equipo; media exponencial (vida media 19) por variable, sin contar los ausentes.
function estadoEquipo(code,nombre,D){
 const k=code+"|"+nombre;
 if(!S.col)return {e:null,motivo:"sin semilla colectiva V41"};
 if(!S.col.equipos[k]&&!S.extra[k])return {e:null,motivo:"equipo sin historial avanzado"};
 if(S.pend[k]&&S.pend[k]<D)return {e:null,motivo:"faltan datos avanzados posteriores a la semilla ("+S.pend[k]+")"};
 const L=historial(k),dq=diaAnterior(D);
 let i=0;while(i<L.length&&L[i][0]<dq)i++;
 const idx=i<L.length&&L[i][0]===dq?i:i-1;
 if(idx<0)return {e:null,motivo:"sin partidos previos con datos"};
 const s={vaep:[0,0],xt:[0,0]};
 for(let j=0;j<idx;j++){
  const fila=L[j];let v=fila[1],x=fila[2];
  // Datos recuperados el 17/12/2026: disponibles desde el día civil siguiente.
  // El índice idx conserva el desfase original y los valores existentes prevalecen.
  if(fila[6]&&D>=fila[6]&&fila[0]<D){
   if(v==null&&Number.isFinite(fila[4]))v=fila[4];
   if(x==null&&Number.isFinite(fila[5]))x=fila[5];
  }
  if(v!==null&&v!==undefined&&Number.isFinite(v))s.vaep=[LAMC*s.vaep[0]+v,LAMC*s.vaep[1]+1];
  if(x!==null&&x!==undefined&&Number.isFinite(x))s.xt=[LAMC*s.xt[0]+x,LAMC*s.xt[1]+1]}
 return {e:{vaep:s.vaep[1]>0?s.vaep[0]/s.vaep[1]:null,xt:s.xt[1]>0?s.xt[0]/s.xt[1]:null,n:idx},motivo:null};
}
function familia(t,H,A){
 let m=t.match(/^(Más|Menos) de (\d+),5 tiros a puerta( .+)?$/),fam="puerta";
 if(!m){m=t.match(/^(Más|Menos) de (\d+),5 tiros( .+)?$/);fam="tiros"}
 if(!m)return null;
 const eq=(m[3]||"").trim(),lado=!eq?"t":eq===H?"h":eq===A?"a":null;
 return lado?{fam,lado,s:m[1]==="Más"?1:-1}:null;
}
function ajusteColectivo(t,p,H,A,eh,ea){
 const f=familia(t,H,A);if(!f||!eh||!ea||!MEJ[f.fam])return p;
 const M=COL[f.fam],L=f.lado==="t"?[eh,ea]:[f.lado==="h"?eh:ea];
 let z=M.a*logit(p)+M.b;
 for(const r of M.rasgos){const v=L.map(e=>e[r]).filter(x=>x!==null&&x!==undefined&&Number.isFinite(x));
  z+=M.g[r]*(v.length?f.s*(v.reduce((a,b)=>a+b,0)/v.length-1.0):0)}
 return sg(z);
}
// llamado al comienzo de analizaCore (app y worker)
function inicio(H,A,fixture,code){
 ctx.activo=on;ctx.code=code;ctx.H=H;ctx.A=A;ctx.mapa={};ctx.eh=ctx.ea=null;ctx.motivo=null;
 if(!on)return;
 ctx.D=fecha(fixture&&fixture.t!=null?fixture.t:Date.now());
 if(!CINCO.has(code)){ctx.motivo="competición no validada para V41 (respaldo V38)";return}
 // después de la semilla hace falta haber revisado los partidos nuevos (PitchAPI /advanced) para no usar un estado incompleto
 if(S.col&&ctx.D>S.col.corte&&diaAnterior(ctx.D)>S.col.corte&&!(S.rev[code]>=diaAnterior(ctx.D))){ctx.motivo="datos avanzados recientes sin revisar (respaldo V38)";return}
 const h=estadoEquipo(code,H,ctx.D),a=estadoEquipo(code,A,ctx.D);
 if(!h.e||!a.e){ctx.motivo=(h.motivo||a.motivo)+" (respaldo V38)";return}
 ctx.eh=h.e;ctx.ea=a.e;
}
// probabilidad de un candidato colectivo (sin cambio si no es de tiros/tiros a puerta o falta el estado)
function p(t,p0){
 if(!ctx.activo)return p0;
 if(!familia(t,ctx.H,ctx.A))return p0;
 const p1=ctx.eh&&ctx.ea?ajusteColectivo(t,p0,ctx.H,ctx.A,ctx.eh,ctx.ea):p0;
 ctx.mapa[t]={p0,p1,aplicado:!!(ctx.eh&&ctx.ea),motivo:ctx.eh&&ctx.ea?null:ctx.motivo};
 return p1;
}
function diagnostico(){
 if(!ctx.activo)return null;
 const L=Object.values(ctx.mapa);
 return {motor:NOMBRE,version:VERSION,fecha:ctx.D,competicion:ctx.code,colectivo:{aplicado:!!(ctx.eh&&ctx.ea),respaldo:!(ctx.eh&&ctx.ea),motivo:ctx.motivo,
  estadoLocal:ctx.eh,estadoVisitante:ctx.ea,mercadosAjustados:L.filter(x=>x.aplicado).length,mercadosRespaldo:L.filter(x=>!x.aplicado).length}};
}
function ajusteDe(t){return ctx.activo?ctx.mapa[t]||null:null}
/* ---------------- individual (tiros a puerta y asistencias) ---------------- */
function codigoEquipo(nombre){
 if(!S.col)return null;
 if(!S.equipoCodigo){S.equipoCodigo={};for(const k of Object.keys(S.col.equipos)){const i=k.indexOf("|");S.equipoCodigo[k.slice(i+1)]=k.slice(0,i)}}
 return S.equipoCodigo[nombre]||null;
}
// post: [[fecha,min,box,xgot,xg,pft,xa],...] de PitchAPI posteriores a la semilla (aplicaPost)
function memoria(id,post,D,hl,vars){
 const seed=(S.jug&&S.jug.jugadores[id])||[],corte=S.jug?S.jug.corte:"0000",L=seed.concat((post||[]).filter(e=>e[0]>corte)).filter(e=>e[0]<D).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
 const l=Math.pow(0.5,1/hl),m={};for(const v of vars)m[v]=[0,0];
 for(const e of L){const mn=e[CAMPO.min];if(!Number.isFinite(mn))continue;
  for(const v of vars){const x=e[CAMPO[v]];if(x===null||x===undefined||!Number.isFinite(x))continue;m[v]=[l*m[v][0]+x,l*m[v][1]+mn]}}
 return {m,n:L.length};
}
// multiplicador de λ (tiros a puerta «sot» o asistencias «a») para un jugador (id Opta), fecha del partido t y equipo (nombre FD)
function multiplicador(stat,id,post,t,equipo){
 if(!on||!IND[stat]||!MEJ[stat])return null;
 const code=codigoEquipo(equipo);
 if(!code||!CINCO.has(code))return {ok:false,motivo:"competición no validada para V41 (respaldo V39)"};
 if(!S.jug)return {ok:false,motivo:"sin semilla individual V41 (respaldo V39)"};
 const M=IND[stat],D=fecha(t),mem=memoria(id,post,D,M.hl,Object.keys(M.beta));
 if(!mem.n)return {ok:false,motivo:"jugador sin historial avanzado (respaldo V39)"};
 let e=M.factor;for(const v of Object.keys(M.beta)){const [s,m]=mem.m[v];e+=M.beta[v]*Math.log(((s+M.K*M.mu[v])/(m+M.K))/M.mu[v])}
 return {ok:true,mult:Math.exp(e),apariciones:mem.n};
}
/* ---------------- Crear apuesta histórica: equipos y posiciones anteriores a cada partido ---------------- */
// historial41.json: partidos de liga (PitchAPI, ids Opta) con estadísticas por jugador; posiciones41.json: titularidades Opta.
// Todo se filtra por fecha ESTRICTAMENTE anterior al partido: nada del propio encuentro ni posterior.
const H={doc:null,porJug:null,porEq:null,pos:null};
const LINEA={"Defender":1,"Wing Back":1,"Defensive Midfielder":2,"Midfielder":2,"Attacking Midfielder":3,"Striker":3};
const LADOS={"Left":["L"],"Left/Centre":["L","C"],"Centre":["C"],"Centre/Right":["C","R"],"Right":["R"]};
function cargaHist(doc){
 if(!doc||!doc.partidos)return;H.doc=doc;H.porJug=new Map();H.porEq=new Map();
 for(const p of doc.partidos){const [f,code,mid,h,a,filas]=p;
  for(const [eq,loc] of [[h,1],[a,0]]){const k=code+"|"+eq;if(!H.porEq.has(k))H.porEq.set(k,[]);H.porEq.get(k).push(p)}
  for(const r of filas){if(!H.porJug.has(r[0]))H.porJug.set(r[0],[]);H.porJug.get(r[0]).push([f,mid,r])}}
}
function cargaPos(doc){if(doc&&doc.jugadores)H.pos=doc}
function moda(L){const c=new Map();let best=null,n=0;for(const x of L){const v=(c.get(x)||0)+1;c.set(x,v);if(v>n){n=v;best=x}}return best}
// línea y banda estimadas: moda de las 10 titularidades Opta anteriores (sin datos → desconocida, no se inventa)
function posicion(id,D){
 const L=H.pos&&H.pos.jugadores[id];if(!L)return null;
 const u=L.filter(e=>e[0]<D).slice(-10);if(!u.length)return null;
 const pos=moda(u.map(e=>e[1])),sd=moda(u.map(e=>e[2])),linea=LINEA[pos],lados=LADOS[sd];
 if(!linea||!lados)return null;
 return {linea,lados,banda:sd==="Left"||sd==="Right",gk:false};
}
function hayHistorial(code,nombre,D){const L=H.porEq&&H.porEq.get(code+"|"+nombre);return !!L&&L.filter(p=>p[0]<D).length>=3}
// documento del equipo con el mismo formato que V39HIST.equipo (hojas, memorias por estadística, minutos esperados, t16)
function docHist(code,nombre,D,V39){
 const L=(H.porEq&&H.porEq.get(code+"|"+nombre)||[]).filter(p=>p[0]<D);
 if(L.length<3)return null;
 const hojas=L.slice(-10).map(([f,c,mid,h,a,filas])=>{const loc=h===nombre?1:0,j={};for(const r of filas)if(r[1]===loc&&r[3]!==null)j[r[0]]=[r[2]?1:0,r[3],0,r[15]];return {f,c,j}});
 const ids=[...new Set(hojas.flatMap(x=>Object.keys(x.j)))],l20=Math.pow(0.5,1/20);
 const jugadores=ids.map(id=>{
  const [n,pos]=(H.doc.jugadores[id]||[null,null]),est={},tit=[],sup=[];let t16=null;
  for(const [f,mid,r] of (H.porJug.get(id)||[])){if(f>=D)break;
   const min=r[3];if(!(min>0))continue;
   const s={sh:r[4],sot:r[5],fo:r[6],fw:r[7],cd:r[8],g:r[9],a:r[10]};
   V39.actualizaJugador(est,{...s,titular:r[2]===1},min,mid);
   (r[2]===1?tit:sup).push(min);
   const tk=r[11],z=v=>v!==null&&v!==undefined?v:(tk!==null&&tk!==undefined?0:null),dw=z(r[12]),dl=z(r[13]),con=z(r[14]); // ficha completa: ausente = 0 (regla R16)
   if([tk,dw,dl,con].every(v=>v!==null&&v!==undefined&&Number.isFinite(v))){t16=t16||{tk:[0,0],du:[0,0],con:[0,0]};
    t16.tk=[l20*t16.tk[0]+tk,l20*t16.tk[1]+min];t16.du=[l20*t16.du[0]+dw+dl,l20*t16.du[1]+min];t16.con=[l20*t16.con[0]+con,l20*t16.con[1]+min]}}
  const m=a=>a.length?a.slice(-10).reduce((x,y)=>x+y,0)/a.slice(-10).length:null;
  const gk=pos==="Goalkeeper";
  return {id,n:n||id,pos:pos||"Sin posición",grupo:gk?"Portero":"Campo",ews:est.ew||{},cobertura:Object.keys(est.ew||{}).filter(k=>est.ew[k][1]>0),tit:tit.slice(-10),sup:sup.slice(-10),mt_p:m(tit),ms_p:m(sup),t16};
 });
 return {id:code+"|"+nombre,n:nombre,corte:D,hojas,jugadores,fuente:"PitchAPI desde 08/2025 (V41)"};
}
// partido del historial (para liquidar Crear apuesta en la exportación; NUNCA para pronosticar)
function partidoHist(code,h,a,D){
 const L=H.porEq&&H.porEq.get(code+"|"+h);if(!L)return null;
 const t0=Date.parse(D+"T12:00:00Z");return L.find(p=>p[3]===h&&p[4]===a&&Math.abs(Date.parse(p[0]+"T12:00:00Z")-t0)<=864e5)||null;
}
// Crear apuesta de un partido histórico con alineaciones estimadas (exportación): cand = [[texto, p, resultado colectivo]]
function crearHistorico(o){
 const {code,h,a,t,cand,rows,V39,A,cfg}=o,D=fecha(t);
 if(!CINCO.has(code))return {motivo:"competición sin historial individual"};
 if(!H.doc)return {motivo:"sin historial individual V41"};
 const docs=[docHist(code,h,D,V39),docHist(code,a,D,V39)];
 if(!docs[0]||!docs[1])return {motivo:"menos de 3 partidos anteriores con jugadores de uno de los equipos"};
 // o.onceReal (solo laboratorio, para medir el efecto de la alineación): titulares reales del partido; la app nunca lo pasa
 const real=o.onceReal?[0,1].map(i=>{const P=partidoHist(code,h,a,D);if(!P)return null;const loc=i===0?1:0;const L=P[5].filter(r=>r[1]===loc&&r[2]===1).sort((x,y)=>y[15]-x[15]).map(r=>r[0]);return L.length===11?L:null}):null;
 const usaReal=!!(real&&real[0]&&real[1]);
 const tac=on&&MEJ.c2?A.tacticoEstimado(docs,t,code,usaReal?real:undefined):[null,null],diag=[],res=new Map();
 const cs=[];for(const [tx,p,r] of cand){if(!(p>=.5))continue;cs.push({t:tx,p,q:null,k:null,tipo:"colectivo",...A.colectivo(tx,h,a)});res.set(tx,r===true?"acierto":r===false?"fallo":"sin dato")}
 for(const [eq,riv,loc,i] of [[h,a,true,0],[a,h,false,1]])cs.push(...A.mercadosJugadores(docs[i],rows,eq,riv,loc,t,usaReal?new Set(real[i]):null,diag,undefined,tac[i]));
 const S=A.seleccionModalidadesCrear(cs,cfg||A.cfgCrear()),P=partidoHist(code,h,a,D),fil=new Map();
 if(P)for(const r of P[5])fil.set(r[0],r);
 const liq=x=>{if(x.tipo!=="individual")return res.get(x.t)||"sin dato";
  const r=fil.get(x.jug);if(!P)return "sin dato";if(!r||r[2]!==1)return "anulada";
  const v={sh:r[4],sot:r[5],fo:r[6],fw:r[7],cd:r[8],g:r[9],a:r[10],ga:r[9]!==null&&r[10]!==null?r[9]+r[10]:null}[x.stat];
  return v===null||v===undefined?"sin dato":v>=x.k?"acierto":"fallo"};
 const out={motor:on?NOMBRE:"V38/V39",alineacion:usaReal?"real (laboratorio)":"estimada",fuente:docs[0].fuente,c2:tac.map(m=>m?m.size:0),diag:diag.map(d=>({equipo:d.equipo,mercados:d.mercados,v41:d.v41||null}))};
 for(const k of ["m1","m2"]){const sel=S[k].sel.map(x=>({t:x.t,p:x.p,tipo:x.tipo,stat:x.stat||null,modelo:x.modelo||null,pOriginalV39:x.pOriginalV39,ajusteV41:x.ajusteV41,resultado:liq(x)}));
  const v=sel.filter(x=>x.resultado!=="anulada"),r=!sel.length?"sin selección":v.some(x=>x.resultado==="fallo")?"fallo":v.some(x=>x.resultado==="sin dato")?"sin dato":"acierto";
  out[k]={sel,producto:S[k].producto,alcanza:S[k].alcanza,anuladas:sel.length-v.length,resultado:r}}
 return out;
}
/* ---------------- actualización automática (solo la app) ---------------- */
// partidos: [{fecha, pid, h, a}] de liga TERMINADOS posteriores a la semilla; adv(pid) → [{id,vaep,xt}] con ids PitchAPI; hid/aid
async function actualiza(code,partidos,adv,guardar,cacheDisponible){
 if(!S.col||!CINCO.has(code))return 0;
 const corte=S.col.corte;let n=0;const pend={};
 for(const x of partidos.filter(x=>x.fecha>corte).sort((a,b)=>a.fecha<b.fecha?-1:1)){
  const kh=code+"|"+x.h,ka=code+"|"+x.a,ya=(S.extra[kh]||[]).some(e=>e[0]===x.fecha)&&(S.extra[ka]||[]).some(e=>e[0]===x.fecha);
  if(ya){
   // Reparar únicamente con respuestas ya guardadas, sin hacer peticiones adicionales.
   const existentes=[[kh,x.hid],[ka,x.aid]].map(([k,id])=>({k,id,fila:(S.extra[k]||[]).find(e=>e[0]===x.fecha)}));
   if(cacheDisponible&&existentes.some(({fila})=>fila&&(fila[1]==null||fila[2]==null))){
    let cached=null;try{cached=await cacheDisponible(x.pid)}catch{}
    let reparado=false;
    if(Array.isArray(cached))for(const {id,fila} of existentes){
     if(!fila||id==null)continue;
     const matches=cached.filter(t=>t&&t.id!=null&&String(t.id)===String(id));
     if(matches.length!==1)continue;
     const team=matches[0];
     for(const [i,key] of [[1,"vaep"],[2,"xt"]]){
      const val=team[key];
      if(fila[i]==null&&val!==null&&val!==undefined&&typeof val!=="boolean"&&val!==""&&!(typeof val==="string"&&!val.trim())&&Number.isFinite(Number(val))){fila[i]=Number(val);reparado=true}
     }
    }
    if(reparado)n++;
   }
   continue;
  }
  let d=null;try{d=await adv(x.pid)}catch(e){d=null}
  if(!Array.isArray(d)||!d.length){for(const k of [kh,ka])if(!pend[k]||x.fecha<pend[k])pend[k]=x.fecha;continue}
  const v=id=>d.find(t=>String(t.id)===String(id))||null,num=z=>z===null||z===undefined||typeof z==="boolean"||z===""||(typeof z==="string"&&!z.trim())||!Number.isFinite(Number(z))?null:Number(z);
  for(const [k,id] of [[kh,x.hid],[ka,x.aid]]){const t=v(id);(S.extra[k]=S.extra[k]||[]).push([x.fecha,t?num(t.vaep):null,t?num(t.xt):null]);S.extra[k].sort()}
  n++;
 }
 for(const k of Object.keys(S.pend))if(k.startsWith(code+"|"))delete S.pend[k];
 Object.assign(S.pend,pend);S.rev[code]=fecha(Date.now());
 if(guardar)guardar(S.extra,S.pend,S.rev);
 return n;
}
const API={VERSION,NOMBRE,CINCO,COL,IND,MEJ,get on(){return on},set on(v){on=!!v},cargaCol,cargaJug,cargaExtra,paquete,desdeMensaje,estadoEquipo,familia,ajusteColectivo,
 inicio,p,diagnostico,ajusteDe,memoria,multiplicador,codigoEquipo,actualiza,fecha,diaAnterior,_S:S,
 cargaHist,cargaPos,posicion,hayHistorial,docHist,partidoHist,crearHistorico,_H:H};
return API;
})();
if(typeof module!=="undefined")module.exports=V41;
