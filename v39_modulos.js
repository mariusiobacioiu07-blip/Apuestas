/* V39 · Módulos matemáticos independientes, preparados para integrar (NO están en la app).
 * JavaScript sin dependencias, compatible con Safari 14 (ES2017). Funcionan en navegador, en un worker y en Node.
 * Cada constante viene de un experimento cronológico del laboratorio (ver INFORME_FINAL_V39.md y resultados/*.json).
 *
 *  V39J  · mercados individuales de jugadores (binomial negativa + rival/propio/local, memoria exponencial por estadística)
 *  V39A  · alineación probable propia (P titular, P suplente que juega, minutos esperados) y jerarquía confirmada > API > estimada
 *  V39B  · bajas: lesiones/dudas (API-Football), sanciones por roja (eventos), niveles confirmada/probable/dudosa/desconocida
 *  V39EU · competiciones europeas v3: TODOS los mercados colectivos (goles, mitades, córners, tarjetas, remates, a puerta, faltas)
 *          con actualización automática tras cada partido nacional o europeo
 *  V39R  · registro de partidos: evita contar dos veces el mismo partido y detecta correcciones del proveedor
 *  V39C  · ajuste colectivo de V38 por la composición del once (remates validado; tiros a puerta y faltas experimentales)
 *  V39N  · identificación de jugadores y equipos entre proveedores (normalización + similitud)
 *  V39P  · lectura de respuestas de PitchAPI y API-Football (campos documentados; pendiente de verificar con el diagnóstico)
 */
(function(root){
"use strict";
const ln=Math.log,ex=Math.exp,clip=(x,a,b)=>Math.min(b,Math.max(a,x));

/* ---------------- V39J · jugadores ---------------- */
// Constantes del experimento v2_modelos.py (memoria dinámica, ajuste 2015-16→2023-24, prueba 2024-25→2026-27)
const J_CONST={
 // vida media (en apariciones del jugador), contracción K (minutos), beta=[constante, rival, propio, local], alfa NB
 sh :{hl:20,K:540 ,b:[-0.043,0.724,0.135,0.205],alfa:0.0678},
 sot:{hl:35,K:900 ,b:[-0.051,0.592,0.164,0.198],alfa:0.0679},
 fo :{hl:20,K:540 ,b:[-0.052,0.014,0.118,-0.015],alfa:0.039},
 fw :{hl:20,K:270 ,b:[-0.047,0.020,-0.019,0.022],alfa:0.0672},
 cd :{hl:60,K:2500,b:[-0.037,0.402,0.173,-0.104],alfa:0.0001},
 g  :{hl:60,K:2500,b:[-0.055,0.696,0.441,0.234],alfa:0.0001},
 a  :{hl:60,K:2500,b:[-0.055,0.756,0.532,0.219],alfa:0.1834},
 ga :{hl:60,K:1500,b:[-0.061,0.719,0.382,0.226],alfa:0.0746}
};
// qué medias de equipo usa cada estadística (ver documentación de integración, apartado «factores de equipo»)
const J_FAC={sh:['rivSh','ownSh','lgSh'],sot:['rivSot','ownSot','lgSot'],fo:['rivFoCom','ownFoCom','lgFo'],fw:['rivFoWon','ownFoWon','lgFo'],
 cd:['rivCdOpp','ownCd','lgCd'],g:['rivSot','ownSot','lgSot'],a:['rivSot','ownSot','lgSot'],ga:['rivSot','ownSot','lgSot']};
// cola de la binomial negativa (o Poisson si alfa≈0): P(Y ≥ k)
function colaNB(k,lam,alfa){
 if(k<=0)return 1;if(!(lam>0))return 0;
 let pmf,acc=0;
 if(alfa<1e-3){pmf=ex(-lam);for(let j=0;j<k;j++){acc+=pmf;pmf*=lam/(j+1)}}
 else{const r=1/alfa,p=r/(r+lam);pmf=ex(r*ln(p));for(let j=0;j<k;j++){acc+=pmf;pmf*=(j+r)/(j+1)*(1-p)}}
 return clip(1-acc,0,1);
}
// tasa por minuto del jugador: memoria exponencial contraída hacia la tasa de su posición
function tasaJugador(est,stat,posRate){
 const c=J_CONST[stat],e=est&&est.ew&&est.ew[stat]||[0,0];
 return (e[0]+c.K*posRate)/(e[1]+c.K);
}
// media esperada (λ) para un TITULAR con minutos esperados M y factores de equipo f
function lambdaTitular(est,stat,posRate,M,f,local){
 const c=J_CONST[stat],[r,o,l]=J_FAC[stat];
 const fr=f&&f[r]>0&&f[l]>0?ln(clip(f[r]/f[l],.3,3)):0,fo=f&&f[o]>0&&f[l]>0?ln(clip(f[o]/f[l],.3,3)):0;
 // V41 TEST: multiplicador congelado de λ (tiros a puerta / asistencias) si viene en est.m41; sin él, idéntico a V39
 return tasaJugador(est,stat,posRate)*M*ex(c.b[0]+c.b[1]*fr+c.b[2]*fo+c.b[3]*(local?0.5:-0.5))*(est&&est.m41&&est.m41[stat]>0?est.m41[stat]:1);
}
// probabilidad de ≥k sucesos. lineup: {pTit, pSup, mTit, mSup} (alineación estimada) o {pTit:1,...} (confirmada titular)
function probJugador(est,stat,k,posRate,f,local,lineup){
 const c=J_CONST[stat],L=lineup||{pTit:1,pSup:0,mTit:est.mt||80,mSup:20};
 const lt=lambdaTitular(est,stat,posRate,clip(L.mTit,15,95),f,local);
 const ls=L.pSup>0?lambdaTitular(est,stat,posRate,clip(L.mSup,1,45),f,local):0;
 const pT=clip(L.pTit,0,1),pS=clip((1-pT)*L.pSup,0,1);
 return pT*colaNB(k,lt,c.alfa)+pS*colaNB(k,ls,c.alfa);
}
// V39.5 · Faltas cometidas con el adversario directo (variante integrable validada fuera de muestra: Opta, ajuste ≤2023-24,
// prueba 2024-25→2026-27, Δ log-loss ≥1 falta −0,0018 [−0,0022; −0,0015], ≥2 faltas −0,0018). Solo con once oficial y
// adversario directo identificado; si no, se usa el modelo anterior (J_CONST.fo). Coeficientes sin redondear más que el ajuste.
const FO_TACT={b:[-0.0241,0.0157,0.0984,-0.0158],bAdv:0.1841,bAdvBanda:0.0594,alfa:0.0368,K:540,mfw:0.012227821036618566,medAdv90:1.2112726174374446};
// tasa previa de faltas recibidas por 90 de un adversario (memoria hl 20, contraída hacia la media con 540 min)
function fwAdv90(est){const e=est&&est.ew&&est.ew.fw||[0,0];return (e[0]+FO_TACT.K*FO_TACT.mfw)/(e[1]+FO_TACT.K)*90}
// tac: {adv:[estados de los adversarios directos], banda:bool}
function probFaltasTactico(est,k,posRate,f,local,M,tac){
 const c=FO_TACT,[r,o,l]=J_FAC.fo;
 const fr=f&&f[r]>0&&f[l]>0?ln(clip(f[r]/f[l],.3,3)):0,fo=f&&f[o]>0&&f[l]>0?ln(clip(f[o]/f[l],.3,3)):0;
 const adv=tac.adv.reduce((s,e)=>s+fwAdv90(e),0)/tac.adv.length,lf=ln(clip(adv/c.medAdv90,.3,3));
 const e=est&&est.ew&&est.ew.fo||[0,0],tasa=(e[0]+c.K*posRate)/(e[1]+c.K);
 const lam=tasa*clip(M,15,95)*ex(c.b[0]+c.b[1]*fr+c.b[2]*fo+c.b[3]*(local?0.5:-0.5)+c.bAdv*lf+c.bAdvBanda*(tac.banda?lf:0));
 return colaNB(k,lam,c.alfa);
}
// R16 · Modelo táctico C2 de faltas cometidas (validado fuera de muestra frente a FO_TACT: 1+ −0,00091, 2+ −0,00107 de log-loss).
// FO_TACT + entradas y duelos propios previos, regates previos del adversario directo (y por banda). Memorias de liga hl 20
// (v39/tactico16.json, generadas desde Opta hasta el corte de la semilla). Sin datos del jugador o de algún adversario → FO_TACT.
const FO_TACT16={"b": [-0.04569, 0.000765, 0.074568, -0.015803], "bAdv": 0.365194, "bAdvBanda": -0.110197, "bTk": 0.037754, "bDu": 0.163526, "bCon": -0.131204, "bConBanda": 0.142928, "alfa": 0.032996, "K": 540, "mfw": 0.012416457642407487, "medAdv90": 1.2353327908515621, "ptk": 0.017247536201976495, "pdu": 0.11040405684871017, "pcon": 0.017107929655961928, "medCon90": 1.6774085319106435, "activo": true};
try{if(typeof localStorage!=="undefined"&&localStorage.getItem("tactico16")==="0")FO_TACT16.activo=false}catch(e){}
const r90=(e,p,K)=>(e[0]+K*p)/(e[1]+K)*90;
function lambdaTactico16(x){ // x: {tasa, M, fr, fo, local, advFw90, advCon90, tk:[s,m], du:[s,m], banda}
 const c=FO_TACT16,lr=v=>ln(clip(v,.3,3));
 const lf=lr(x.advFw90/c.medAdv90),lc=lr(x.advCon90/c.medCon90),ltk=lr((x.tk[0]+c.K*c.ptk)/(x.tk[1]+c.K)/c.ptk),ldu=lr((x.du[0]+c.K*c.pdu)/(x.du[1]+c.K)/c.pdu);
 return x.tasa*clip(x.M,15,95)*ex(c.b[0]+c.b[1]*x.fr+c.b[2]*x.fo+c.b[3]*(x.local?0.5:-0.5)+c.bAdv*lf+c.bAdvBanda*(x.banda?lf:0)+c.bTk*ltk+c.bDu*ldu+c.bCon*lc+c.bConBanda*(x.banda?lc:0));
}
const t16ok=t=>!!(t&&[t.tk,t.du,t.con].every(e=>Array.isArray(e)&&e.length===2&&e.every(Number.isFinite)&&e[1]>=0));
function probFaltasTactico16(est,k,posRate,f,local,M,tac){
 const c=FO_TACT16;
 if(!c.activo||tac.c16!==true||!t16ok(est&&est.t16)||!tac.adv.every(a=>t16ok(a&&a.t16)))return probFaltasTactico(est,k,posRate,f,local,M,tac);
 const [r,o,l]=J_FAC.fo,fr=f&&f[r]>0&&f[l]>0?ln(clip(f[r]/f[l],.3,3)):0,fo=f&&f[o]>0&&f[l]>0?ln(clip(f[o]/f[l],.3,3)):0;
 const e=est&&est.ew&&est.ew.fo||[0,0],tasa=(e[0]+c.K*posRate)/(e[1]+c.K);
 const advFw90=tac.adv.reduce((s,a)=>s+r90(a&&a.ew&&a.ew.fw||[0,0],c.mfw,c.K),0)/tac.adv.length,advCon90=tac.adv.reduce((s,a)=>s+r90(a.t16.con,c.pcon,c.K),0)/tac.adv.length;
 return colaNB(k,lambdaTactico16({tasa,M,fr,fo,local,advFw90,advCon90,tk:est.t16.tk,du:est.t16.du,banda:tac.banda}),c.alfa);
}
// Línea y banda de cada titular a partir de la formación y las coordenadas de PitchAPI (pitch_x profundidad, pitch_y anchura,
// en el sistema del propio equipo). Devuelve null si no se puede asignar con seguridad (entonces no se usa el modelo táctico).
const BANDAS={1:[["C"]],2:[["L","C"],["C","R"]],3:[["L"],["C"],["R"]],4:[["L"],["L","C"],["C","R"],["R"]],5:[["L"],["L","C"],["C"],["C","R"],["R"]]};
function posicionesOnce(formacion,xy){
 const filas=String(formacion||"").split("-").map(Number);
 if(!Array.isArray(xy)||xy.length!==11||!filas.length||filas.some(n=>!Number.isInteger(n)||!(n>=1&&n<=5))||filas.reduce((a,b)=>a+b,0)!==10)return null;
 if(xy.some(p=>!Array.isArray(p)||p.length!==2||!Number.isFinite(p[0])||!Number.isFinite(p[1])))return null;
 // Se admite el dominio normalizado observado en el diagnóstico ([0,1]).
 // Una escala distinta o sin separación de líneas/bandas usa el respaldo.
 if(xy.some(p=>p.length!==2||p.some(v=>v<0||v>1)))return null;
 const eps=1e-6;
 if(new Set(xy.map(p=>p.join(","))).size!==11)return null;
 const idx=xy.map((p,i)=>i).sort((a,b)=>xy[a][0]-xy[b][0]),out=new Array(11).fill(null);
 let limite=xy[idx[0]][0],inicio=1;
 for(const n of filas){
  const grupo=idx.slice(inicio,inicio+n);
  if(xy[grupo[0]][0]-limite<=eps)return null;
  const anchos=grupo.map(i=>xy[i][1]).sort((a,b)=>a-b);
  if(anchos.some((v,i)=>i>0&&v-anchos[i-1]<=eps))return null;
  limite=Math.max(...grupo.map(i=>xy[i][0]));inicio+=n;
 }
 out[idx[0]]={linea:0,lados:null,gk:true};let pos=1;
 for(let f=0;f<filas.length;f++){
  const n=filas[f],grupo=idx.slice(pos,pos+n).sort((a,b)=>xy[a][1]-xy[b][1]);pos+=n;
  const linea=f===0?1:(f===filas.length-1||(filas.length>=4&&f===filas.length-2))?3:2;
  grupo.forEach((i,j)=>{out[i]={linea,lados:BANDAS[n][j],banda:n>=3&&(j===0||j===n-1)}});
 }
 return out;
}
const ESPEJO={L:"R",R:"L",C:"C"};
// adversarios directos de cada titular: rival en la línea opuesta (defensa↔ataque, medio↔medio) y banda simétrica
function adversariosDirectos(pA,pB){
 if(!pA||!pB)return null;
 return pA.map(a=>{if(!a||a.gk)return null;const m=new Set(a.lados.map(x=>ESPEJO[x]));
  const L=[];pB.forEach((b,j)=>{if(b&&!b.gk&&b.linea===4-a.linea&&b.lados.some(x=>m.has(x)))L.push(j)});return L.length?L:null});
}
// Actualización incremental tras un partido JUGADO por el jugador (minutos>0): s ← λ·s + x (misma recursión que el laboratorio).
// v3: (1) estadística ausente (null/undefined/NaN) → esa estadística NO se actualiza (nunca se convierte en 0);
//     (2) el mismo partido no se cuenta dos veces (registro por id); (3) corrección posterior del proveedor → se aplica la diferencia
//     con el decaimiento exacto λ^(nº de actualizaciones posteriores de esa estadística). Si una estadística que faltaba aparece después,
//     se inserta con ese mismo decaimiento (aproximación documentada: no reordena el decaimiento de los partidos intermedios).
const REG_MAX=60;
const num=x=>(x===null||x===undefined||x===""||!Number.isFinite(Number(x)))?null:Number(x);
function actualizaJugador(est,stats,minutos,partidoId){
 const m=num(minutos);if(!(m>0))return {estado:est,accion:"sin minutos"};
 est.ew=est.ew||{};est.n=est.n||{};est.reg=est.reg||{};est.regOrden=est.regOrden||[];
 const id=partidoId==null?null:String(partidoId),prev=id&&est.reg[id];
 const val=s=>s==="ga"?((num(stats.g)===null||num(stats.a)===null)?null:num(stats.g)+num(stats.a)):num(stats[s]);
 if(prev){
  let cambio=false;
  for(const s of Object.keys(J_CONST)){
   const l=Math.pow(0.5,1/J_CONST[s].hl),x=val(s),o=prev.x[s],e=est.ew[s]||[0,0];
   if(x===null)continue;                                     // un dato que ahora falta no borra el que ya había
   if(o===null||o===undefined){                              // dato nuevo de una estadística que faltaba
    const d=Math.pow(l,(est.n[s]||0)-(prev.c[s]!==undefined?prev.c[s]:(est.n[s]||0)));
    est.ew[s]=[e[0]+x*d,e[1]+m*d];prev.x[s]=x;prev.mm[s]=m;cambio=true;continue}
   const dx=x-o,dm=m-prev.mm[s];if(dx===0&&dm===0)continue;
   const d=Math.pow(l,(est.n[s]||0)-prev.c[s]);est.ew[s]=[e[0]+dx*d,e[1]+dm*d];prev.x[s]=x;prev.mm[s]=m;cambio=true;
  }
  if(stats.titular&&prev.tit&&prev.min!==m){const i=(est.ultIds||[]).indexOf(id);if(i>=0){est.ult[i]=m;est.mt=est.ult.reduce((a,b)=>a+b,0)/est.ult.length}prev.min=m}
  return {estado:est,accion:cambio?"corregido":"duplicado"};
 }
 const rec={c:{},x:{},mm:{},tit:!!stats.titular,min:m};
 for(const s of Object.keys(J_CONST)){
  const l=Math.pow(0.5,1/J_CONST[s].hl),e=est.ew[s]||[0,0],x=val(s);
  rec.x[s]=x;
  if(x===null)continue;                                      // v3: sin dato → sin actualizar
  est.n[s]=(est.n[s]||0)+1;rec.c[s]=est.n[s];rec.mm[s]=m;est.ew[s]=[l*e[0]+x,l*e[1]+m];
 }
 if(stats.titular){est.ult=(est.ult||[]).concat([m]).slice(-10);est.ultIds=(est.ultIds||[]).concat([id]).slice(-10);est.mt=est.ult.reduce((a,b)=>a+b,0)/est.ult.length}
 if(id){est.reg[id]=rec;est.regOrden.push(id);while(est.regOrden.length>REG_MAX)delete est.reg[est.regOrden.shift()]}
 return {estado:est,accion:"nuevo"};
}
// factores de equipo a partir de las filas de partidos de la app (Football-Data): últimos 19 partidos previos y liga 365 días previos.
// V39.5: cada estadística comprueba SU disponibilidad por separado (antes se filtraba solo por remates y un NaN en tiros a puerta,
// faltas o tarjetas dejaba ese factor neutro sin avisar). Con datos completos el resultado es idéntico al anterior.
// Si una estadística tiene menos de 5 partidos del equipo (o 50 de liga) con dato, su factor queda ausente y se informa en «faltan».
function factoresEquipo(rows,equipo,antes){
 const fin=Number.isFinite,mio=rows.filter(r=>r.t<antes&&(r.h===equipo||r.a===equipo)).sort((a,b)=>a.t-b.t);
 const lg=rows.filter(r=>r.t<antes&&r.t>=antes-365*864e5);
 const ok=cols=>r=>cols.every(c=>fin(r[c]));
 // media de los últimos 19 partidos del equipo con ese dato (mínimo 5)
 const m=(cols,fn)=>{const L=mio.filter(ok(cols)).slice(-19);return L.length>=5?L.reduce((s,r)=>s+fn(r,r.h===equipo),0)/L.length:NaN};
 const lm=(cols,fh,fa)=>{const L=lg.filter(ok(cols));return L.length>=50?L.reduce((s,r)=>s+fh(r)+fa(r),0)/(2*L.length):NaN};
 const card=(r,h)=>h?r.hy+(fin(r.hr)?r.hr:0):r.ay+(fin(r.ar)?r.ar:0);   // amarillas obligatorias; roja ausente = 0 (como antes)
 const SH=["hs","as"],SOT=["hst","ast"],FO=["hf","af"],CD=["hy","ay"];
 const o={ownSh:m(SH,(r,h)=>h?r.hs:r.as),conSh:m(SH,(r,h)=>h?r.as:r.hs),ownSot:m(SOT,(r,h)=>h?r.hst:r.ast),conSot:m(SOT,(r,h)=>h?r.ast:r.hst),
  ownFoCom:m(FO,(r,h)=>h?r.hf:r.af),ownFoWon:m(FO,(r,h)=>h?r.af:r.hf),ownCd:m(CD,card),oppCd:m(CD,(r,h)=>card(r,!h)),
  lgSh:lm(SH,r=>r.hs,r=>r.as),lgSot:lm(SOT,r=>r.hst,r=>r.ast),lgFo:lm(FO,r=>r.hf,r=>r.af),lgCd:lm(CD,r=>card(r,true),r=>card(r,false))};
 if(Object.values(o).every(v=>!fin(v)))return null;
 o.faltan=Object.keys(o).filter(k=>!fin(o[k]));
 return o;
}
// factores que faltan para una estadística del jugador (lista vacía = completos)
function factoresAusentes(f,stat){const c=J_FAC[stat];if(!c)return [];if(!f)return c.slice();return c.filter(k=>!(f[k]>0))}
// combina los factores propios y los del rival con los nombres que espera lambdaTitular
function factoresPartido(fp,fr){
 if(!fp&&!fr)return null;fp=fp||{};fr=fr||{};
 return {ownSh:fp.ownSh,ownSot:fp.ownSot,ownFoCom:fp.ownFoCom,ownFoWon:fp.ownFoWon,ownCd:fp.ownCd,
  rivSh:fr.conSh,rivSot:fr.conSot,rivFoCom:fr.ownFoCom,rivFoWon:fr.ownFoWon,rivCdOpp:fr.oppCd,
  lgSh:fp.lgSh??fr.lgSh,lgSot:fp.lgSot??fr.lgSot,lgFo:fp.lgFo??fr.lgFo,lgCd:fp.lgCd??fr.lgCd};
}

/* ---------------- V39A · alineación (v3) ---------------- */
// Coeficientes de v3_alineacion_mejoras.py: logística con rasgos no lineales + restricción «11 por equipo» (1 portero, 10 de campo).
// Prueba 2024-25→2026-27: log-loss 0,3598 (v2: 0,3670), once probable 8,45/11, calibración corregida en los extremos.
let A_COEF=null;
function cargaAlineacion(c){A_COEF=c}
const sig=z=>1/(1+ex(-z));
// Rasgos de un jugador a partir de las hojas de los partidos previos del equipo (más reciente al final). Igual que v2_alineacion.py.
// hojas: [{fecha, europa:bool, jugadores:{id:{tit:bool,min:num,roja:bool,gk:bool}}}]; descanso: días desde el último partido (cualquier competición)
function rasgosAlineacion(id,hojas,descanso,prevEuropa,nPlantilla){
 const h10=hojas.slice(-10),h5=hojas.slice(-5),u=hojas[hojas.length-1]||{jugadores:{}},j=x=>x.jugadores[id];
 const st10=h10.filter(h=>j(h)&&j(h).tit).length/Math.max(1,h10.length),st5=h5.filter(h=>j(h)&&j(h).tit).length/Math.max(1,h5.length);
 const mn5=h5.reduce((s,h)=>s+(j(h)?j(h).min||0:0),0)/Math.max(1,h5.length)/90,hoja5=h5.filter(h=>j(h)).length/Math.max(1,h5.length);
 const stU=j(u)&&j(u).tit?1:0,hojaU=j(u)?1:0,rojaU=j(u)&&j(u).roja?1:0,gk=h10.some(h=>j(h)&&j(h).gk)?1:0;
 const desc=Math.min(14,descanso==null?14:descanso);
 return {st10,st5,mn5,hoja5,st_ult:stU,hoja_ult:hojaU,roja_ult:rojaU,gk,rot:stU*(desc<=3?1:0),eu_rot:stU*(prevEuropa?1:0),
  st10_2:st10*st10,mn5_2:mn5*mn5,st5_ult:st5*stU,hoja5_2:hoja5*hoja5,n_pl:(nPlantilla||0)/25};
}
const zLin=(c,r)=>c.intercepto+Object.keys(c).reduce((s,k)=>k==="intercepto"?s:s+c[k]*(r[k]||0),0);
// Restricción por equipo: desplaza el logit para que Σ P(titular) = objetivo (bisección; equivale a brentq del laboratorio)
function ajustaSuma(logits,objetivo){
 if(logits.length<=objetivo)return logits.map(()=>0.99);
 const f=c=>logits.reduce((s,z)=>s+sig(z+c),0)-objetivo;let lo=-20,hi=20;
 for(let i=0;i<200&&hi-lo>1e-13;i++){const mid=(lo+hi)/2;if(f(mid)>0)hi=mid;else lo=mid}
 const c=(lo+hi)/2;return logits.map(z=>sig(z+c));
}
// Disponibilidad por tipo de baja (probabilidad de estar convocado). Solo las marcadas «medida» tienen respaldo en datos.
const DISPONIBILIDAD={
 "sanción oficial":{d:0,origen:"proveedor (sanción comunicada)"},
 "sanción estimada · roja":{d:0.03,origen:"medida: 2,4–3,7 % juega el siguiente partido de liga"},
 "baja confirmada":{d:0,origen:"fuera de la convocatoria oficial"},
 "lesión · Missing Fixture":{d:0,origen:"definición del proveedor (no medido con datos propios)"},
 "dudosa":{d:0.5,origen:"EXPERIMENTAL: sin datos para medirlo"},
 "desconocida":{d:1,origen:"sin información"}};
// Probabilidades del equipo completo. plantilla: [{id, ...}]; bajas: {id:{d:disponibilidad}}; jugadores: {id:{mt_p, ms_p}} (minutos propios)
function probEquipo(plantillaIds,hojas,descanso,prevEuropa,bajas,jugadores){
 if(!A_COEF)throw Error("faltan los coeficientes de alineación");
 const n=plantillaIds.length,R=plantillaIds.map(id=>({id,r:rasgosAlineacion(id,hojas,descanso,prevEuropa,n)}));
 const out={};
 for(const g of [1,0]){
  const G=R.filter(x=>x.r.gk===g),fuera=G.filter(x=>bajas&&bajas[x.id]&&bajas[x.id].d===0),dentro=G.filter(x=>!fuera.includes(x));
  const p=ajustaSuma(dentro.map(x=>zLin(A_COEF.titular,x.r)),g?1:10);
  dentro.forEach((x,i)=>{const d=bajas&&bajas[x.id]?bajas[x.id].d:1;out[x.id]={pTit:p[i]*d,pSup:sig(zLin(A_COEF.suplente,x.r))*d,gk:!!g,disp:d}});
  fuera.forEach(x=>{out[x.id]={pTit:0,pSup:0,gk:!!g,disp:0}});
 }
 const k=A_COEF.kMin,mT=A_COEF.minTit,mS=A_COEF.minSup;
 for(const id of plantillaIds){const o=out[id],j=jugadores&&jugadores[id]||{};
  const mt=clip(j.mt_p!=null?j.mt_p:mT,20,95),ms=clip(j.ms_p!=null?j.ms_p:mS,5,60);
  o.mTit=mt*(10/(10+k))+mT*(k/(10+k));o.mSup=ms*(10/(10+k))+mS*(k/(10+k));o.Emin=o.pTit*o.mTit+(1-o.pTit)*o.pSup*o.mSup}
 return out;
}
// Compatibilidad: probabilidad aislada (sin restricción de equipo)
function probAlineacion(r){if(!A_COEF)throw Error("faltan los coeficientes de alineación");return {pTit:sig(zLin(A_COEF.titular,r)),pSup:sig(zLin(A_COEF.suplente,r)),mTit:A_COEF.minTit,mSup:A_COEF.minSup}}
function onceProbable(probs){
 const L=Object.entries(probs).filter(([,p])=>p.disp>0);
 const gk=L.filter(([,p])=>p.gk).sort((a,b)=>b[1].pTit-a[1].pTit).slice(0,1),cp=L.filter(([,p])=>!p.gk).sort((a,b)=>b[1].pTit-a[1].pTit).slice(0,10);
 return gk.concat(cp).map(([id])=>id);
}
// Jerarquía v3: SOLO la alineación con confirmed===true es confirmada. La «probable» de la API NO se trata como confirmada:
// se muestra como información y, si se activa (peso>0, EXPERIMENTAL sin validar), se mezcla con el modelo propio.
function resuelveAlineacion(confirmada,probableApi,opc){
 const ok=a=>a&&a.confirmada===true&&Array.isArray(a.ids)&&a.ids.length>=11;
 if(ok(confirmada))return {fuente:"confirmada",titulares:new Set(confirmada.ids)};
 const pa=probableApi&&Array.isArray(probableApi.ids)&&probableApi.ids.length>=11?new Set(probableApi.ids):null;
 return {fuente:"estimada (modelo propio)",titulares:null,probableApi:pa,pesoApi:opc&&opc.pesoApi>0?Math.min(1,opc.pesoApi):0};
}
function lineupJugador(id,res,estim){
 if(res.fuente==="confirmada")return res.titulares.has(id)?{pTit:1,pSup:0,mTit:estim.mTit,mSup:estim.mSup}:{pTit:0,pSup:estim.pSup,mTit:estim.mTit,mSup:estim.mSup};
 if(res.probableApi&&res.pesoApi>0){const w=res.pesoApi,t=res.probableApi.has(id)?1:0;return Object.assign({},estim,{pTit:w*t+(1-w)*estim.pTit,experimental:true})}
 return estim;
}

/* ---------------- V39B · bajas y sanciones (v3) ---------------- */
// Niveles de sanción: «oficial» (el proveedor la comunica), «estimada» (deducida de tarjetas, con fiabilidad medida), «desconocida».
function bajasDesdeInjuries(resp,fuente,fecha){
 const out={};
 for(const x of (resp&&resp.response)||[]){
  const p=x.player||{},tipo=String(p.type||""),motivo=String(p.reason||"");
  const sancion=/suspen|red card|yellow card/i.test(motivo),lesion=/injur|knock|strain|illness|surgery|fracture|muscle/i.test(motivo);
  let clase=/missing/i.test(tipo)?(sancion?"sanción oficial":"lesión · Missing Fixture"):/questionable|doubt/i.test(tipo)?"dudosa":"desconocida";
  out[p.id||p.name]={nombre:p.name,equipo:x.team&&x.team.name,clase,d:DISPONIBILIDAD[clase].d,origen:DISPONIBILIDAD[clase].origen,motivo,
   tipo:sancion?"sanción":lesion?"lesión":"otro",nivel:sancion?"oficial":clase==="desconocida"?"desconocida":"proveedor",fuente,actualizado:fecha};
 }
 return out;
}
// Roja en el último partido de la MISMA competición → sanción ESTIMADA (no confirmada): mínimo 1 partido; la duración real depende del comité.
// Medido (v3_sanciones.py): tras doble amarilla falta exactamente 1 partido el 71–89 %; tras roja directa varía (exactamente 1 partido: 19–60 % según la liga).
function sancionesRoja(eventos,competicion,fecha){
 const out={};
 for(const e of eventos||[]){
  const t=String(e.type||e.event_type||"").toLowerCase(),d=String(e.detail||"").toLowerCase(),doble=/second yellow|segunda amarilla/.test(d)||t==="second_yellow";
  if(t==="redcard"||t==="red_card"||doble){
   out[e.name]={nombre:e.name,nivel:"estimada",clase:"sanción estimada · roja",d:DISPONIBILIDAD["sanción estimada · roja"].d,motivo:doble?"doble amarilla":"roja directa",tipo:"sanción",competicion,
    duracion:doble?"1 partido (71–89 % de los casos medidos)":"al menos 1 partido; más según el comité (medido: exactamente 1 partido en el 19–60 %, según la liga)",fuente:"eventos del último partido",actualizado:fecha};
  }
 }
 return out;
}
// Acumulación de amarillas: reglas vigentes (fuentes oficiales/prensa, dic. 2026) y FIABILIDAD MEDIDA con datos 2015-2027
// (fiab = % de jugadores con sanción estimada que realmente no estuvieron convocados; control ≈ 7–8 %).
const REGLAS_AMARILLAS={
 EPL:{desc:"5 antes del partido 19 del equipo → 1; 10 antes del 32 → 2; 15 → 3",fiab:0.884},
 La_Liga:{desc:"cada 5 amarillas → 1 partido",fiab:0.927},
 Bundesliga:{desc:"5.ª, 10.ª, 15.ª… → 1 partido",fiab:0.990},
 Serie_A:{desc:"5.ª, 10.ª, 14.ª, 17.ª y luego cada 2 → 1 partido",fiab:0.968},
 Ligue_1:{desc:"5 amarillas → 1 partido (desde 2025-26; la comisión fija la fecha de efecto)",fiab:null,nota:"NO FIABLE con estos datos (18 % medido)"},
 UEFA:{desc:"2026-27: 4.ª, 6.ª, 8.ª… → 1; se borran tras la previa y tras cuartos",fiab:null,nota:"NO FIABLE: los datos no distinguen fases (60–63 % medido)"}};
function sancionAmarillas(comp,amarillasAntes,amarillasPartido,partidoEquipo){
 const R=REGLAS_AMARILLAS[comp];if(!R||R.fiab===null)return {nivel:"desconocida",nota:R?R.nota:"competición sin regla"};
 const p=amarillasAntes,n=p+amarillasPartido,k=partidoEquipo;let s=0;
 if(comp==="EPL")s=(n>=5&&p<5&&k<=19)?1:(n>=10&&p<10&&k<=32)?2:(n>=15&&p<15)?3:0;
 else if(comp==="La_Liga"||comp==="Bundesliga")s=Math.floor(n/5)>Math.floor(p/5)?1:0;
 else if(comp==="Serie_A"){const S=[5,10,14,17];for(let x=19;x<60;x+=2)S.push(x);s=S.some(x=>p<x&&x<=n)?1:0}
 return s?{nivel:"estimada",partidos:s,d:Math.round((1-R.fiab)*1000)/1000,fiabilidad:R.fiab,regla:R.desc}:{nivel:"sin sanción",amarillas:n};
}
const ACUMULACION="v3: reglas implementadas y medidas para EPL, LaLiga, Bundesliga y Serie A; Ligue 1 y UEFA no fiables (desconocida)";

/* ---------------- V39R · registro de partidos (evita duplicados entre proveedores y detecta correcciones) ---------------- */
function claveCanonica(fecha,local,visitante){return String(fecha).slice(0,10)+"|"+V39N.norm(local)+"|"+V39N.norm(visitante)}
function Registro(){this.m={}}
Registro.prototype.comprueba=function(clave,huella){const x=this.m[clave];if(!x){this.m[clave]=huella;return "nuevo"}if(x===huella)return "duplicado";this.m[clave]=huella;return "corrección"};

/* ---------------- V39EU · Europa (v3): todos los mercados colectivos con actualización automática ---------------- */
// Modelo por estadística (G goles, H1/H2 goles por mitad, C córners, K tarjetas=amarilla+2·roja, T remates, S a puerta, F faltas):
// log λ_local = mu + localía(competición) + at_i + LA[liga_i] − de_j − LD[liga_j]. Se actualiza tras CADA partido nacional o europeo
// (paso de gradiente de Poisson, idéntico a v3_europa_online.py). En partidos europeos se aplica la recalibración europea (c, c_local, κ)
// y la dispersión binomial negativa medida en europeos. Validación 2022-07→2026-12 en 3.364 partidos europeos (res_v3_europa_*.json).
const EST=["G","H1","H2","C","K","T","S","F"];
let EU=null;
function cargaEuropaV3(seed){EU=JSON.parse(JSON.stringify(seed));EU.vistos=EU.vistos||{};return EU}
// Permite consultar la semilla sin tocar el modelo europeo en vivo.
function conSemillaEuropa(seed,consulta){
 const vivo=EU;
 try{cargaEuropaV3(seed);return consulta()}finally{EU=vivo}
}
function eqEU(id,liga){
 if(!EU.eq[id])EU.eq[id]={n:null,l:liga||null,p:{}};const t=EU.eq[id];if(liga)t.l=liga;
 for(const s of EST)if(!t.p[s])t.p[s]=[0,0];return t;
}
function ligEU(s,l){const L=EU.lig[s];if(!L[l||"?"])L[l||"?"]=[0,0];return L[l||"?"]}
function xEU(s,h,a,lh,la,europa,neutral){
 const g=EU.glob[s],H=EU.eq[h]?EU.eq[h].p[s]||[0,0]:[0,0],A=EU.eq[a]?EU.eq[a].p[s]||[0,0]:[0,0],Lh=EU.lig[s][lh||"?"]||[0,0],La=EU.lig[s][la||"?"]||[0,0];
 const home=neutral?0:(europa?g[2]:g[1]);
 return [g[0]+home+H[0]+Lh[0]-A[1]-La[1],g[0]+A[0]+La[0]-H[1]-Lh[1]];
}
// Actualiza con un partido terminado. p={id, local, visitante, ligaLocal, ligaVisitante, europa, neutral, stats:{G:[h,a]|null, ...}}
// Sin datos de una estadística → no se toca (nunca 0). Mismo id → duplicado ignorado; si cambian los datos → corrección de primer orden.
function actualizaEuropa(p){
 const id=String(p.id),prev=EU.vistos[id];
 if(prev){
  let cambio=false;
  for(const s of EST){const v=p.stats[s],o=prev.y[s];if(!v||!o||(v[0]===o[0]&&v[1]===o[1]))continue;
   const P=EU.parametros[s],dh=v[0]-o[0],da=v[1]-o[1],H=eqEU(p.local).p[s],A=eqEU(p.visitante).p[s];
   H[0]+=P.eta*dh;A[1]-=P.eta*dh;A[0]+=P.eta*da;H[1]-=P.eta*da;prev.y[s]=v.slice();cambio=true}
  return cambio?"corrección (primer orden)":"duplicado";
 }
 const rec={y:{}};eqEU(p.local,p.ligaLocal);eqEU(p.visitante,p.ligaVisitante);
 const lh=p.ligaLocal||"?",la=p.ligaVisitante||"?",eu=!!p.europa,ne=!!p.neutral;
 for(const s of EST){
  const v=p.stats&&p.stats[s];if(!v||!Number.isFinite(v[0])||!Number.isFinite(v[1]))continue;
  const P=EU.parametros[s],g=EU.glob[s],H=EU.eq[p.local].p[s],A=EU.eq[p.visitante].p[s],LH=ligEU(s,lh),LA=ligEU(s,la);
  const x=xEU(s,p.local,p.visitante,lh,la,eu,ne),eh=ex(x[0]),ea=ex(x[1]),rh=v[0]-eh,ra=v[1]-ea,eta=P.eta,shr=P.shr,el=P.etaL,em=P.etaM;
  H[0]+=eta*rh-shr*H[0];A[1]-=eta*rh+shr*A[1];A[0]+=eta*ra-shr*A[0];H[1]-=eta*ra+shr*H[1];
  if(eu||lh!==la){LH[0]+=el*rh;LA[1]-=el*rh;LA[0]+=el*ra;LH[1]-=el*ra}else{LH[0]+=el*0.1*(rh+ra)}
  g[0]+=em*0.01*(rh+ra);
  if(!ne){if(eu)g[2]+=em*rh*0.05;else g[1]+=em*rh*0.005}
  rec.y[s]=v.slice();
 }
 EU.vistos[id]=rec;return "nuevo";
}
function lambdasEuropa(local,visitante,opc){
 const o=opc||{},eu=o.europa!==false,ne=!!o.neutral,out={};
 const lh=o.ligaLocal||(EU.eq[local]&&EU.eq[local].l)||"?",la=o.ligaVisitante||(EU.eq[visitante]&&EU.eq[visitante].l)||"?";
 for(const s of EST){
  const x=xEU(s,local,visitante,lh,la,eu,ne);let a=ex(x[0]),b=ex(x[1]);
  if(eu){const r=EU.parametros[s].rc;a=ex(r[0]+r[1]+r[2]*ln(a));b=ex(r[0]+r[2]*ln(b))}
  out[s]={local:a,visitante:b,alfa:eu?EU.parametros[s].alfa:EU.parametros[s].alfaNac};
 }
 out.fuente={local:EU.eq[local]?"equipo":"liga/media",visitante:EU.eq[visitante]?"equipo":"liga/media",corte:EU.corte};
 return out;
}
function pmfNB(l,al,N){const o=new Array(N).fill(0);
 if(al<1e-3){let p=ex(-l);for(let k=0;k<N;k++){o[k]=p;p*=l/(k+1)}}
 else{const r=1/al,q=r/(r+l);let p=ex(r*ln(q));for(let k=0;k<N;k++){o[k]=p;p*=(k+r)/(k+1)*(1-q)}}
 return o}
const NS={G:15,H1:12,H2:12,C:35,K:25,T:75,S:35,F:65};
function sumaDist(a,b){const N=a.length,o=new Array(N).fill(0);for(let j=0;j<N;j++)for(let i=0;i+j<N;i++)o[i+j]+=a[j]*b[i];return o}
const cola=(d,k)=>{let s=0;for(let i=k;i<d.length;i++)s+=d[i];return s};
// Todos los mercados colectivos. Estado de validación en europeos (IC95 frente a la base): ver ESTADO_MERCADOS_EU.
function mercadosEuropa(local,visitante,opc){
 const L=lambdasEuropa(local,visitante,opc),out={lambdas:L};
 const D={};for(const s of EST){const h=pmfNB(L[s].local,L[s].alfa,NS[s]),a=pmfNB(L[s].visitante,L[s].alfa,NS[s]);D[s]={h,a,t:sumaDist(h,a)}}
 const G=D.G;let p1=0,px=0,p2=0;for(let i=0;i<NS.G;i++)for(let j=0;j<NS.G;j++){const v=G.h[i]*G.a[j];if(i>j)p1+=v;else if(i===j)px+=v;else p2+=v}
 const z=p1+px+p2;p1/=z;px/=z;p2/=z;
 Object.assign(out,{"1":p1,"X":px,"2":p2,"1X":p1+px,"X2":px+p2,"12":p1+p2,"Ambos marcan":(1-G.h[0])*(1-G.a[0])});
 for(const l of [1,2,3])out[`+${l}.5 goles`]=cola(G.t,l+1);
 for(const l of [0,1]){out[`Local +${l}.5`]=cola(G.h,l+1);out[`Visitante +${l}.5`]=cola(G.a,l+1);out[`1ª parte +${l}.5`]=cola(D.H1.t,l+1);out[`2ª parte +${l}.5`]=cola(D.H2.t,l+1)}
 for(const l of [8,9,10])out[`Córners +${l}.5`]=cola(D.C.t,l+1);out["Córners local +4.5"]=cola(D.C.h,5);
 for(const l of [3,4,5])out[`Tarjetas +${l}.5`]=cola(D.K.t,l+1);
 for(const l of [22,24,26])out[`Remates +${l}.5`]=cola(D.T.t,l+1);
 for(const l of [7,8,9])out[`A puerta +${l}.5`]=cola(D.S.t,l+1);out["A puerta local +4.5"]=cola(D.S.h,5);
 for(const l of [19,21,23])out[`Faltas +${l}.5`]=cola(D.F.t,l+1);
 out.distribuciones=D;return out;
}
// Clasificación de cada mercado europeo según la prueba fuera de muestra (v3_europa_mercados.py con recalibración, res_v3_europa_clasificacion.json)
// Regla: VALIDADO = mejora fuera de muestra con IC95 que excluye 0 Y calibración dentro de ±5 puntos (bloques con ≥100 casos).
// INFORMATIVO = mejora significativa pero calibración peor de ±5 puntos. DESCARTADO = sin mejora significativa frente a la base.
const ESTADO_MERCADOS_EU={"validado": ["1", "X", "2", "1X", "12", "Ambos marcan", "+3.5 goles", "Local +0.5", "Local +1.5", "Visitante +0.5", "Visitante +1.5", "Córners local +4.5", "Tarjetas +5.5"], "informativo": ["X2", "+2.5 goles", "Tarjetas +3.5", "Tarjetas +4.5", "Remates +22.5", "Remates +24.5", "Remates +26.5", "A puerta +7.5", "A puerta +8.5", "A puerta +9.5", "A puerta local +4.5", "Faltas +19.5", "Faltas +21.5"], "descartado": ["+1.5 goles", "1ª parte +0.5", "1ª parte +1.5", "2ª parte +0.5", "2ª parte +1.5", "Córners +8.5", "Córners +9.5", "Córners +10.5", "Faltas +23.5"]};
// Equipo de la semilla europea a partir del nombre de la app: 1) tabla «alias_app» (nombres de Football-Data emparejados con partidos
// reales); 2) nombre normalizado exacto (único o único en su liga); 3) similitud ≥0,9 en la misma liga, única y con margen ≥0,05.
// Si nada encaja → null y se usa la fuerza de su liga (nunca se adivina: «Paris SG» ≠ «Paris FC»).
function equipoEU(nombre,liga){const n=V39N.norm(nombre),al=(EU.alias_app||{})[n];if(al&&EU.eq[al])return al;
 const ids=(EU.indice||{})[n]||[];if(ids.length===1)return ids[0];const c=ids.filter(i=>EU.eq[i]&&EU.eq[i].l===liga);if(c.length===1)return c[0];
 if(!liga)return null;let m=null,s2=0;for(const [id,t] of Object.entries(EU.eq)){if(t.l!==liga||!t.n)continue;const s=V39N.sim(nombre,t.n);if(!m||s>m.s){s2=m?m.s:0;m={id,s}}else if(s>s2)s2=s}
 return m&&m.s>=0.9&&m.s-s2>=0.05?m.id:null}

/* ---------------- V39C · ajuste colectivo por composición del once ---------------- */
// F = ln( Σ tasas de remate×min esperados del once de hoy / media de los últimos 10 onces del equipo ), recortado a [0.4, 2.5]
// Coeficientes ajustados sobre V38 (2025-26) y evaluados en 2026-27: solo REMATES validado (IC95 excluye 0).
// v3: con alineación ESTIMADA o probable el ajuste NO mejora (empeora remates: IC95 +0,002…+0,015) → solo se aplica con alineación CONFIRMADA.
const C_COEF={remates:{b:0.306,validado:true,soloConfirmada:true},tirosPuerta:{b:0.249,validado:false,soloConfirmada:true},faltas:{b:0.256,validado:false,soloConfirmada:true}};
function factorOnce(sumaHoy,mediaHabitual){if(!(sumaHoy>0&&mediaHabitual>0))return 0;return ln(clip(sumaHoy/mediaHabitual,0.4,2.5))}
function ajustaV38(muV38,mercado,F,experimental,fuenteAlineacion){
 const c=C_COEF[mercado];if(!c||(!c.validado&&!experimental))return muV38;
 if(fuenteAlineacion!==undefined&&fuenteAlineacion!=="confirmada")return muV38;
 return muV38*ex(c.b*F);
}

/* ---------------- V39N · nombres ---------------- */
const V39N={
 norm(s){return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/\b(fc|cf|afc|sc|ac|ssc|as|rc|ca|cd|ud|sd|club|de|calcio|1\.)\b/g," ").replace(/[^a-z0-9]+/g," ").trim()},
 bigr(s){const t=" "+s+" ",o=new Map();for(let i=0;i<t.length-1;i++){const b=t.slice(i,i+2);o.set(b,(o.get(b)||0)+1)}return o},
 sim(a,b){a=V39N.norm(a);b=V39N.norm(b);if(!a||!b)return 0;if(a===b)return 1;const A=V39N.bigr(a),B=V39N.bigr(b);let c=0,n=0;for(const[k,v]of A){n+=v;if(B.has(k))c+=Math.min(v,B.get(k))}for(const v of B.values())n+=v;return 2*c/n},
 // v3 · identificación de jugadores. 1) Dentro del equipo: similitud ≥0,8 o apellido igual (≥3 letras) con margen ≥0,05 sobre el segundo;
 // si dos candidatos empatan (p. ej. hermanos con el mismo apellido) se deja SIN identificar. 2) Traspasos: si no aparece en su equipo,
 // búsqueda global solo con similitud ≥0,92, única y con apellido coincidente; se marca como «traspaso» para revisión.
 partes(s){const n=V39N.norm(s).split(" ").filter(Boolean);return {todo:n.join(" "),ap:n[n.length-1]||"",ini:n.length>1?n[0][0]:"",n}},
 puntua(a,b){const A=V39N.partes(a),B=V39N.partes(b);let s=V39N.sim(a,b);
  if(A.ap&&A.ap===B.ap&&A.ap.length>2)s=Math.max(s,(A.ini&&B.ini&&A.ini!==B.ini&&A.n[0].length>1&&B.n[0].length>1)?0.6:0.85);
  if(A.ap&&A.ap===B.ap&&A.n.every(x=>B.n.includes(x)||B.n.some(y=>y.length===1&&y===x[0])))s=Math.max(s,0.9);   // mismo apellido y resto como inicial
  return s},
 jugador(nombre,candidatos){
  let mejor=null,seg=0;
  for(const c of candidatos){const s=V39N.puntua(nombre,c.nombre);if(!mejor||s>mejor.s){seg=mejor?mejor.s:0;mejor={id:c.id,s}}else if(s>seg)seg=s}
  return mejor&&mejor.s>=0.8&&mejor.s-seg>=0.05?mejor.id:null;
 },
 jugadorGlobal(nombre,indice){
  const ap=V39N.partes(nombre).ap,c=(indice[ap]||[]);let m=null,n2=0;
  for(const x of c){const s=V39N.puntua(nombre,x.nombre);if(s>=0.92){n2++;if(!m||s>m.s)m={id:x.id,s}}}
  return m&&n2===1?{id:m.id,traspaso:true}:null;
 },
 // v3: asignación UNO A UNO de los nombres de un partido a la plantilla: de mayor a menor puntuación; un jugador ya asignado
 // no se reutiliza y, si dos nombres empatan para el mismo jugador, ninguno se asigna (mejor sin dato que con dato equivocado).
 asigna(nombres,candidatos){const P=[];nombres.forEach((n,i)=>candidatos.forEach(c=>{const s=V39N.puntua(n,c.nombre);if(s>=0.8)P.push({i,id:c.id,s})}));
  P.sort((a,b)=>b.s-a.s);const out=new Array(nombres.length).fill(null),usadoN=new Set(),usadoJ=new Set();
  for(let k=0;k<P.length;k++){const p=P[k];if(usadoN.has(p.i)||usadoJ.has(p.id))continue;
   const rival=P.find(q=>q!==p&&!usadoN.has(q.i)&&!usadoJ.has(q.id)&&Math.abs(q.s-p.s)<0.05&&(q.i===p.i||q.id===p.id));
   if(rival){usadoN.add(p.i);if(rival.i===p.i)usadoJ.add(p.id);continue}
   out[p.i]=p.id;usadoN.add(p.i);usadoJ.add(p.id)}
  return out},
 indicePorApellido(lista){const o={};for(const x of lista){const ap=V39N.partes(x.nombre).ap;(o[ap]=o[ap]||[]).push(x)}return o},
 equipo(nombre,candidatos,tabla){const t=tabla&&tabla[V39N.norm(nombre)];if(t)return t;let m=null;for(const c of candidatos){const s=V39N.sim(nombre,c);if(!m||s>m.s)m={c,s}}return m&&m.s>=0.75?m.c:null}
};

/* ---------------- V39P · lectura de respuestas (campos documentados, PENDIENTE de verificar) ---------------- */
const V39P={
 // PitchAPI /matches/{id}/players: grupos con stats[{key,value}] → {jugador:{clave:valor}}
 // PitchAPI /matches/{id}/players. V39.1: lector tolerante (la estructura exacta se confirma con el diagnóstico 3.2).
 // Detecta nodos de jugador (id + nombre, directo o en .player) y recoge sus estadísticas en cualquier forma:
 // {key,value} · {key,stat:{value}} · {etiqueta:{key,stat:{value}}} · campos numéricos directos · objetos anidados (shots.total).
 // Claves normalizadas (minúsculas, sin signos). Valores no numéricos (p. ej. "3/5") se ignoran; nunca se rellena con 0.
 norm(k){return String(k).toLowerCase().replace(/[^a-z0-9]/g,"")},
 pitchPlayers(d){const out={},data=d&&d.data!==undefined?d.data:d,N=V39P.norm;
  const num=v=>{if(v&&typeof v==="object"){if("value" in v)return num(v.value);return null}if(typeof v==="boolean"||v===null||v===undefined||v==="")return null;const x=Number(v);return Number.isFinite(x)?x:null};
  const nombreDe=x=>{const n=x.name??x.player_name??x.full_name??x.fullName??x.short_name??x.shortName;if(typeof n==="string")return n;if(n&&typeof n==="object")return n.fullName||n.full||n.name||[n.firstName,n.lastName].filter(Boolean).join(" ")||null;return null};
  const esJug=x=>{if(Array.isArray(x)||!x||typeof x!=="object")return null;const pl=x.player&&typeof x.player==="object"?x.player:null,base=pl||x;
   const id=base.player_id??base.playerId??base.id??x.player_id??x.playerId,nom=nombreDe(base)||nombreDe(x);
   if(id===undefined||id===null||!nom)return null;
   const tiene=["stats","statistics","groups","stat","performance","minutes_played","minutesPlayed","minutes"].some(k=>x[k]!==undefined);
   return tiene?{id:String(id),nombre:nom,base}:null};
  const junta=(x,st,pref,prof)=>{if(prof>6||x===null||x===undefined)return;
   if(Array.isArray(x)){x.forEach(y=>junta(y,st,pref,prof+1));return}
   if(typeof x!=="object")return;
   if(typeof x.key==="string"){const v=num(x.stat!==undefined?x.stat:x.value);if(v!==null&&!(N(x.key) in st))st[N(x.key)]=v;
    // R16: en las fracciones (p. ej. regates: completados/intentados) se conserva también el total
    const tt=x.stat&&typeof x.stat==="object"?Number(x.stat.total):NaN;if(x.key&&Number.isFinite(tt)&&!(N(x.key)+"total" in st))st[N(x.key)+"total"]=tt}
   for(const [k,v] of Object.entries(x)){if(k==="key"||k==="player"||k==="name")continue;
    if(v&&typeof v==="object"){if(!Array.isArray(v)&&typeof v.key!=="string"&&("value" in v||"stat" in v)){const n=num(v.stat!==undefined?v.stat:v.value);if(n!==null&&!(N(k) in st))st[N(k)]=n}
     junta(v,st,pref?pref+"."+k:k,prof+1)}
    else{const n=num(v);if(n!==null){const c=N(k);if(!(c in st))st[c]=n;const ult=pref?pref.split(".").pop():"";if(ult&&!/^(stats?|statistics|groups|items|data|\d+)$/i.test(ult)){const c2=N(ult+k);if(!(c2 in st))st[c2]=n}}}}};
  const visita=(x,lado,tid,prof)=>{if(prof>8||!x||typeof x!=="object")return;if(Array.isArray(x)){x.forEach(y=>visita(y,lado,tid,prof+1));return}
   const j=esJug(x);
   if(j){const st={};junta(x,st,"",0);for(const k of["value","total","type","id","playerid","teamid","shirtnumber","shirt","number","positionid","countryid","optaid","age","height","rating"])delete st[k];
    const tj=x.team_id??x.teamId??(x.team&&typeof x.team==="object"?x.team.id:undefined)??j.base.team_id??j.base.teamId;
    const tit=x.starter??x.is_starter??x.isStarter??x.lineup??(x.substitute!==undefined?!x.substitute:undefined);
    const o=out[j.id]||(out[j.id]={nombre:j.nombre,lado:lado||null,tid:tj!==undefined&&tj!==null?String(tj):(tid||null),titular:tit===undefined?null:!!tit,st:{}});
    for(const [k,v] of Object.entries(st))if(!(k in o.st))o.st[k]=v;return}
   const tidHere=x.team_id??x.teamId??(Array.isArray(x.players)&&x.id!==undefined?x.id:undefined);
   for(const [k,v] of Object.entries(x))if(v&&typeof v==="object"){const kl=k.toLowerCase();visita(v,/^home/.test(kl)?"home":/^away/.test(kl)?"away":lado,tidHere!==undefined?String(tidHere):tid,prof+1)}};
  visita(data,null,null,0);return out},
 // claves normalizadas de PitchAPI → estadísticas del modelo (la primera presente gana; las ausentes quedan sin dato)
 CLAVES_PITCH:{sh:["totalshots","shotstotal","shots","totalshot"],sot:["shotsontarget","ontarget","shotson","shotsontargets","ontargetscoringatt"],fo:["foulscommitted","fouls","foulcommitted","foulscommited","foulsfouls"],fw:["wasfouled","foulswon","foulsdrawn","fouled","foulsreceived"],g:["goals","goalstotal","goal"],a:["assists","goalsassists","goalassist","assist"],min:["minutesplayed","minutes","mins","gamesminutes","minsplayed"],yc:["yellowcards","yellowcard","cardsyellow","yellow"],rc:["redcards","redcard","cardsred","red"],
  // R16: entradas, duelos y regates intentados (equivalentes a Opta totalTackle, duelWon, duelLost y totalContest; ver lab/r16/equivalencia)
  tk:["matchstatsheaderstackles","tackles","totaltackle"],dw:["duelwon","duelswon"],dl:["duellost","duelslost"],con:["dribblessucceededtotal","totalcontest","dribblesattempted"],
  // V41 TEST (R18): estadísticas avanzadas de jugador de PitchAPI
  box:["touchesoppbox"],xgot:["expectedgoalsontargetvariant"],xg:["expectedgoals"],pft:["passesintofinalthird"],xa:["expectedassists"]},
 pitchAStats(st){const o={};for(const [k,cands] of Object.entries(V39P.CLAVES_PITCH)){const c=cands.find(x=>st[x]!==undefined&&st[x]!==null&&Number.isFinite(Number(st[x])));o[k]=c!==undefined?Number(st[c]):null}return o},
 // API-Football /fixtures/players
 afPlayers(resp){const out={};for(const t of (resp&&resp.response)||[])for(const p of t.players||[]){const s=(p.statistics||[])[0]||{};
  out[p.player.id]={nombre:p.player.name,equipo:t.team&&t.team.name,min:s.games&&s.games.minutes,titular:s.games?!s.games.substitute:null,sh:s.shots&&s.shots.total,sot:s.shots&&s.shots.on,
   fo:s.fouls&&s.fouls.committed,fw:s.fouls&&s.fouls.drawn,amarillas:s.cards&&s.cards.yellow,rojas:s.cards&&s.cards.red,g:s.goals&&s.goals.total,a:s.goals&&s.goals.assists}}return out},
 // alineaciones: el proxy actual de la app ya devuelve [{formation, confirmed, names}] de PitchAPI
 // v3: estadísticas del modelo a partir de cualquiera de los dos proveedores; null si el dato falta (nunca 0)
 aModelo(x){const n=v=>(v===null||v===undefined||!Number.isFinite(Number(v)))?null:Number(v);const yc=n(x.yc!==undefined?x.yc:x.amarillas),rc=n(x.rc!==undefined?x.rc:x.rojas);
  // R16: con ficha completa (entradas presentes) un duelo o regate ausente es 0, como en Opta (equivalencia 98-99 % idéntica)
  const tk=n(x.tk),z=v=>n(v)!==null?n(v):(tk!==null?0:null);
  return {sh:n(x.sh),sot:n(x.sot),fo:n(x.fo),fw:n(x.fw),g:n(x.g),a:n(x.a),cd:(yc===null&&rc===null)?null:((yc||0)+(rc||0)>0?1:0),min:n(x.min),titular:x.titular,tk,dw:z(x.dw),dl:z(x.dl),con:z(x.con),
  // V41: PitchAPI omite las estadísticas avanzadas que valen 0; solo con ficha completa (entradas presentes) se toman como 0, si no, sin dato
  box:z(x.box),xgot:z(x.xgot),xg:z(x.xg),pft:z(x.pft),xa:z(x.xa)}},
 lineupsProxy(arr){return (arr||[]).map(t=>t?{confirmada:t.confirmed===true,nombres:t.names||[]}:null)}
};

const API={VERSION:"V39-lab-v3",J_CONST,colaNB,tasaJugador,lambdaTitular,probJugador,actualizaJugador,factoresEquipo,factoresPartido,factoresAusentes,FO_TACT,probFaltasTactico,FO_TACT16,probFaltasTactico16,lambdaTactico16,posicionesOnce,adversariosDirectos,fwAdv90,
 cargaAlineacion,rasgosAlineacion,ajustaSuma,probEquipo,probAlineacion,onceProbable,resuelveAlineacion,lineupJugador,DISPONIBILIDAD,
 bajasDesdeInjuries,sancionesRoja,REGLAS_AMARILLAS,sancionAmarillas,ACUMULACION,claveCanonica,Registro,
 cargaEuropaV3,conSemillaEuropa,actualizaEuropa,lambdasEuropa,_xEU:xEU,mercadosEuropa,ESTADO_MERCADOS_EU,equipoEU,C_COEF,factorOnce,ajustaV38,V39N,V39P};
if(typeof module!=="undefined"&&module.exports)module.exports=API;else root.V39=API;
})(typeof self!=="undefined"?self:this);
