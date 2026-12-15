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
 for(let j=0;j<idx;j++){const [_,v,x]=L[j];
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
 const f=familia(t,H,A);if(!f||!eh||!ea)return p;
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
 if(!on||!IND[stat])return null;
 const code=codigoEquipo(equipo);
 if(!code||!CINCO.has(code))return {ok:false,motivo:"competición no validada para V41 (respaldo V39)"};
 if(!S.jug)return {ok:false,motivo:"sin semilla individual V41 (respaldo V39)"};
 const M=IND[stat],D=fecha(t),mem=memoria(id,post,D,M.hl,Object.keys(M.beta));
 if(!mem.n)return {ok:false,motivo:"jugador sin historial avanzado (respaldo V39)"};
 let e=M.factor;for(const v of Object.keys(M.beta)){const [s,m]=mem.m[v];e+=M.beta[v]*Math.log(((s+M.K*M.mu[v])/(m+M.K))/M.mu[v])}
 return {ok:true,mult:Math.exp(e),apariciones:mem.n};
}
/* ---------------- actualización automática (solo la app) ---------------- */
// partidos: [{fecha, pid, h, a}] de liga TERMINADOS posteriores a la semilla; adv(pid) → [{id,vaep,xt}] con ids PitchAPI; hid/aid
async function actualiza(code,partidos,adv,guardar){
 if(!S.col||!CINCO.has(code))return 0;
 const corte=S.col.corte;let n=0;const pend={};
 for(const x of partidos.filter(x=>x.fecha>corte).sort((a,b)=>a.fecha<b.fecha?-1:1)){
  const kh=code+"|"+x.h,ka=code+"|"+x.a,ya=(S.extra[kh]||[]).some(e=>e[0]===x.fecha)&&(S.extra[ka]||[]).some(e=>e[0]===x.fecha);
  if(ya)continue;
  let d=null;try{d=await adv(x.pid)}catch(e){d=null}
  if(!Array.isArray(d)||!d.length){for(const k of [kh,ka])if(!pend[k]||x.fecha<pend[k])pend[k]=x.fecha;continue}
  const v=id=>d.find(t=>String(t.id)===String(id))||null,num=z=>z===null||z===undefined||!Number.isFinite(Number(z))?null:Number(z);
  for(const [k,id] of [[kh,x.hid],[ka,x.aid]]){const t=v(id);(S.extra[k]=S.extra[k]||[]).push([x.fecha,t?num(t.vaep):null,t?num(t.xt):null]);S.extra[k].sort()}
  n++;
 }
 for(const k of Object.keys(S.pend))if(k.startsWith(code+"|"))delete S.pend[k];
 Object.assign(S.pend,pend);S.rev[code]=fecha(Date.now());
 if(guardar)guardar(S.extra,S.pend,S.rev);
 return n;
}
const API={VERSION,NOMBRE,CINCO,COL,IND,get on(){return on},set on(v){on=!!v},cargaCol,cargaJug,cargaExtra,paquete,desdeMensaje,estadoEquipo,familia,ajusteColectivo,
 inicio,p,diagnostico,ajusteDe,memoria,multiplicador,codigoEquipo,actualiza,fecha,diaAnterior,_S:S};
return API;
})();
if(typeof module!=="undefined")module.exports=V41;
