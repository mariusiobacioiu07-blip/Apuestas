importScripts("identidad21.js?v=4137","cuotas41.js?v=4149","v41.js?v=4137","v39_modulos.js?v=4102","v39app.js?v=4145","ajustes35.js","motores35.js?v=4134","motor38.js?v=4145","nucleo37.js?v=4135","pako_deflate.min.js","zip36.js?v=363");
eval(fuenteNucleo37()); // analizaCore y bloqueOU: nucleo37.js (el mismo código que la ficha)
const AM28={MEX:"México · Liga MX",ARG:"Argentina · Liga Profesional",USA:"EE. UU. y Canadá · MLS",PER:"Perú · Liga 1",BRA:"Brasil · Série A",COL:"Colombia · Primera A",CHL:"Chile · Liga de Primera",ECU:"Ecuador · Serie A",PRY:"Paraguay · División Profesional",BOL:"Bolivia · Primera División",VEN:"Venezuela · Primera División"};
const AP30={JPN:"Japón · J1 League",AUS:"Australia · A-League Men"};
const catalogo30={...AM28,...AP30};
const soloPitch28=c=>!!catalogo30[c]&&!["MEX","ARG","USA","BRA"].includes(c);
const LIGAS=[
 ["SP1","España · LaLiga"],["SP2","España · Segunda"],["E0","Inglaterra · Premier League"],["E1","Inglaterra · Championship"],["E2","Inglaterra · League One"],["E3","Inglaterra · League Two"],
 ["I1","Italia · Serie A"],["I2","Italia · Serie B"],["D1","Alemania · Bundesliga"],["D2","Alemania · 2. Bundesliga"],
 ["F1","Francia · Ligue 1"],["F2","Francia · Ligue 2"],["N1","Holanda · Eredivisie"],["P1","Portugal · Liga"],
 ["B1","Bélgica · Pro League"],["T1","Turquía · Süper Lig"],["G1","Grecia · Super League"],["SC0","Escocia · Premiership"],["SC1","Escocia · Championship"],
 ["DNK","Dinamarca · Superliga"],["NOR","Noruega · Eliteserien"],["SWE","Suecia · Allsvenskan"],["AUT","Austria · Bundesliga"],["SWZ","Suiza · Super League"],["POL","Polonia · Ekstraklasa"],["ROU","Rumanía · Liga I"],["RUS","Rusia · Premier Liga"],["FIN","Finlandia · Veikkausliiga"],["IRL","Irlanda · Premier Division"],...Object.entries(catalogo30)];
const EXTRA=c=>c.length===3&&!/\d/.test(c); // ligas con archivo único y datos básicos
// Filtro manual por liga de bet365 España. Cada lista admite los códigos de LIGAS.
// La lista de faltas queda vacía hasta disponer de sus ligas. Remates es otro mercado.
const MERCADOS_ES={
 tarjetas:new Set(["SP1","E0","I1","D1","F1","E1","SC0","G1"]),
 corners:new Set([
  "SP1","SP2","E0","E1","E2","E3","I1","D1","D2","F1","F2",
  "N1","P1","B1","T1","G1","SC0","NOR","AUT","SWZ","POL","ROU"
 ]),
 faltas:new Set([])
};
function mercadosLiga(c){
 return {corners:MERCADOS_ES.corners.has(c),tarjetas:MERCADOS_ES.tarjetas.has(c),faltas:MERCADOS_ES.faltas.has(c)};
}
const CAMPOS=["t","s","h","a","hg","ag","hh","ha","th","ta","ph","pa","hc","ac","hf","af","hy","ay","hr","ar","tm","hx","ax"];
let statsOnly34=false,target34=null,failure34=null;
let opt34=false,hook34=null,quote34=null;
let ref33=false,motor35=1,displayLines35=[];
function pool35(){return (job.pool||{})}
const k12rows35=()=>motor35<2||motor35>=5;
function native35(rows,m){
 const saved=P,season=sAct,mm=motor35;try{P=rows;sAct=m.s;if(mm>=5)motor35=2;const fit=ajustar0("hg","ag");return fit&&esperP(fit,m.h,m.a,"hg","ag")}finally{P=saved;sAct=season;motor35=mm}
}
function forecast35(code,t,s,H,A,base){
 if(motor35<2)return null;
 const pred=V35.forecast(motor35,code,s,t,H,A,P,base,{...pool35(),[code]:P},native35);
 if(motor35===4&&pred.goals)for(const k of ["K","C","T","S","F"]){
  const [kh,ka]=V35.fields[k],fit=ajustar(kh,ka);
  if(!fit){pred.trace.componentes[k]={modelo:null,motivo:"Historia insuficiente"};continue}
  const mu=esperP(fit,H,A,kh,ka);pred.stats[k]=V35.controlCounts(k,mu,fit.disp,fit.dEq);
  pred.trace.componentes[k]={modelo:"control K12 del laboratorio",mu,disp:fit.disp,dEq:fit.dEq,rho:0};
 }
 if(motor35>=5){
  const G=pred.trace.componentes.G;
  if(G.respaldo&&G.componente!=="Dixon-Coles")Object.assign(G,{modelo:"K12",mu:base||null,motivo:base?null:"Historial insuficiente también para K12"});
  for(const k of ["K","C","T","S","F"]){
   const c=pred.trace.componentes[k];if(!c?.respaldo)continue;
   const [kh,ka]=V35.fields[k],fit=ajustar(kh,ka);
   if(!fit){Object.assign(c,{modelo:null,motivo:"Historial insuficiente también para K12"});continue}
   Object.assign(c,{modelo:"K12 (respaldo)",mu:esperP(fit,H,A,kh,ka),disp:fit.disp,dEq:fit.dEq,rho:0});
  }
 }
 return pred;
}
const version34=()=>motor35>=2?V35.names[motor35]:ref33?"v33-sin-filtro":opt34?"optimizado-34.2":"original-34.2";
const min342=1.12;let backtestCuotas41=false;
// R21 · MÓDULO CIEGO DE ELEGIBILIDAD: única pieza que lee el precio real. A los selectores solo les devuelve
// "SI" (cuota real ≥ mínimo), "NO_MIN" (cuota real por debajo) o "NO_HAY" (sin cuota real). El precio se muestra después de seleccionar.
function estadoCuota41(v,min=min342){return !(Number.isFinite(v)&&v>0)?"NO_HAY":v>=min-1e-9?"SI":"NO_MIN"}
function eleg41(c,H,A,min=min342){return estadoCuota41(quote34?.prices?.[mercado33(c[0],c[4],H,A)],min)}
const priceOrFair34=(p,q)=>Number.isFinite(q)&&q>1?q:(p>0&&p<=1?1/p:null);
const valid34=(p,q)=>Number.isFinite(q)?q>=min342:(p>0&&1/p>=min342-1e-9); // R21: sin cuota real se usa la teórica (1/p)
const offers34=new Map(),fixed34=new Map();
function market34(key,q=quote34){
 const a=q?.prices||{},[g,v]=key.split("|");
 const raw=k=>a[k]>1?1/a[k]:0;
 const t=["1","X","2"].map(x=>raw("1X2|"+x));
 if(g==="1X2"||g==="Doble oportunidad"){
  if(t.some(x=>!x))return null;
  return ["1","X","2"].reduce((s,k,i)=>s+(v.includes(k)?t[i]:0),0)/t.reduce((s,x)=>s+x)
 }
 const pair=g==="Ambos marcan"?["Sí","No"]:["Más","Menos"];
 const z=pair.map(x=>raw(g+"|"+x));return z.every(Boolean)?raw(key)/(z[0]+z[1]):null
}
function price34(c,H,A){return quote34?.prices[mercado33(c[0],c[4],H,A)]||null}
function permit34(c,H,A){return backtestCuotas41?1/c[1]>=1.20:valid34(c[1],price34(c,H,A))}
function inputs34(key,t){
 let q=offers34.get(key),s=fixed34.get(key),fd=offers34.get(key+"|fd");
 const ok=x=>x&&x.at<t&&x.at<x.kick&&Math.abs(x.kick-t)<=15*60000;
 quote34=ok(q)?q:null;
 if(ok(fd)){
  const combined={...fd,...quote34,prices:{...fd.prices},origen:{}};
  for(const key of Object.keys(fd.prices))combined.origen[key]={at:fd.at,source:fd.source};
  if(quote34){Object.assign(combined.prices,quote34.prices);combined.at=Math.max(fd.at,quote34.at);
   for(const key of Object.keys(quote34.prices))combined.origen[key]=quote34.origen?.[key]||{at:quote34.at,source:quote34.source,updated:quote34.updated}}
  quote34=combined;
 }
 if(statsOnly34){ODDS=null;return}
 ODDS=ok(s)?s.od:null;
 if(opt34&&quote34){
  const a=quote34.prices;
  ODDS={"1":a["1X2|1"],X:a["1X2|X"],"2":a["1X2|2"],O25:a["Goles 2,5|Más"],U25:a["Goles 2,5|Menos"]}
 }
}

const VIDA=150,K=6;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const f2=x=>String(x).padStart(2,"0");
const coma=x=>String(x).replace(".",",");
let P=[],equipos=[],sAct=0,apiOK=null;


const puntosTarjetas=(amarillas,rojas)=>Number.isInteger(amarillas)&&amarillas>=0&&Number.isInteger(rojas)&&rojas>=0?amarillas+2*rojas:NaN;
function deriva(r){
 r.h2=r.hg-r.hh;r.a2=r.ag-r.ha;
 r.hk=puntosTarjetas(r.hy,r.hr);
 r.ak=puntosTarjetas(r.ay,r.ar);
 return r;
}
// football-data.co.uk/notes.txt: en Inglaterra y Escocia se puede omitir la primera
// amarilla de una doble. El CSV no distingue el motivo de la expulsión. Las medias
// usan el dato registrado. Se evalúa un acierto solo si no depende de esa omisión.
const LIGAS_DOBLE_INCIERTA=new Set(["E0","E1","E2","E3","SC0","SC1"]);


let BT=null,PAS=false;
const CONDN={pocos:"un equipo con pocos partidos jugados",nuevo:"un equipo recién ascendido",racha:"un equipo en racha muy distinta a su media"};
function condiciones(H,A){ // con los datos disponibles en ese momento (P)
 const out=[],act=P.filter(r=>r.s===sAct),prev=P.some(r=>r.s===sAct-1);
 for(const e of[H,A]){const R=act.filter(r=>r.h===e||r.a===e);
  if(R.length<6)out.push({k:"pocos",txt:`${e} lleva solo ${R.length} partidos esta temporada`});
  if(prev&&!P.some(r=>r.s===sAct-1&&(r.h===e||r.a===e)))out.push({k:"nuevo",txt:`${e} no jugó en esta liga la temporada pasada`});
  if(R.length>=8){const pts=r=>{const c=r.h===e,a=c?r.hg:r.ag,b=c?r.ag:r.hg;return a>b?3:a===b?1:0};
   const tot=R.reduce((x,r)=>x+pts(r),0)/R.length,u=R.slice(-5).reduce((x,r)=>x+pts(r),0)/5;
   if(Math.abs(u-tot)>=1)out.push({k:"racha",txt:`${e} lleva ${coma(u.toFixed(1))} puntos por partido en los últimos 5, frente a ${coma(tot.toFixed(1))} de media`})}}
 return out}
let seleccion=null; // partido de la ficha (solo para los pronósticos previos automáticos)
let REYSIL=null; // apuesta rey elegida por analizaCore en modo silencioso (la usa el backtest)
function btHasta(B,t){ // el historial tal como estaba antes de un partido (para reabrir partidos pasados)
 const picks=B.picks.filter(x=>x.t<t),rl=B.reyList.filter(x=>x.t<t),REY={n:rl.length,ok:rl.filter(x=>x.o).length,sp:rl.reduce((a,x)=>a+x.p,0)};
 return{...B,picks,reyList:rl,rey:REY,nP:B.ms.filter(x=>x.t<t&&x.us).length}}
function backtest(){ // repite cada partido jugado de la temporada con solo los datos anteriores, con la misma lógica que la ficha
 const clave=version34()+"|"+sAct+"|"+$("liga").value+"|"+P.length+"|"+(P.length?P[P.length-1].t:0);
 if(BT&&BT.clave===clave)return BT;
 const ALL=P,picks=[],bins={},REY={n:0,ok:0,sp:0},reyList=[],reyNo=[],ms=[];let nP=0;
 const BTc={clave:"parcial",picks,bins,nP:0,rey:REY,reyList,reyNo,ms},ODDS0=ODDS,q0=quote34,prev34=statsOnly34;statsOnly34=true;backtestCuotas41=true;
 let pend=[]; // resultados de partidos ya evaluados que aún no cuentan para los de su mismo día
 const vuelca=t=>{pend=pend.filter(f=>{if(f.t<t){f.fn();return false}return true})};
 ODDS=null; // no hay cuotas históricas: se ignoran las del partido que se esté mirando
 try{
 for(const m of ALL.filter(r=>r.s===sAct)){P=ALL.filter(r=>r.t<m.t);if(P.length<30){P=ALL;continue}
  vuelca(m.t);
  const cs=[...new Set(condiciones(m.h,m.a).map(c=>c.k))];
  inputs34(firma($("liga").value,m),instante(m));RR=null;SIL=true;CAND=[];REYSIL=null;BT=BTc; // la fiabilidad se calcula solo con los partidos anteriores
  try{target34=m;analizaCore(m.h,m.a,{t:m.t})}catch(err){if(!failure34)throw err;failure34(m,err);continue}finally{target34=null;SIL=false;P=ALL;RR=null;BT=null}
  const cand=CAND.slice(),rs=REYSIL,key=m.h+"|"+m.a+"|"+m.t;
  pend.push({t:m.t,fn:()=>{
   const vis=new Set();let us=false;
   for(const[t,p,cat,o]of cand){if(o==null||vis.has(t))continue;vis.add(t);
    const k=cat+"|"+Math.min(9,Math.floor(p*10)),b=bins[k]=bins[k]||{n:0,sp:0,ok:0};b.n++;b.sp+=p;if(o)b.ok++;
    if(p>=0.62&&p<=0.93){picks.push({cat,p,o,cs,t:m.t});us=true}}
   if(us)nP++;BTc.nP=nP;
   ms.push({t:m.t,us});
   // la apuesta rey registrada es la que la app habría mostrado antes del partido
   if(rs&&rs.o!=null){REY.n++;REY.sp+=rs.p;if(rs.o)REY.ok++;reyList.push({k:key,nom:rs.nom,p:rs.p,o:rs.o,t:m.t})}
   else if(!rs)reyNo.push(key)}})}
 vuelca(Infinity);
 }finally{ODDS=ODDS0;quote34=q0;statsOnly34=prev34;backtestCuotas41=false}
 BT={clave,picks,bins,nP,rey:REY,reyList,reyNo,ms};return BT}
function cal(p,cat){return p} // desactivada: corregir cada mercado por separado rompía la coherencia entre mercados
function cal_viejo(p,cat){
 if(SIL||PAS||!BT)return p;const b=BT.bins[cat+"|"+Math.min(9,Math.floor(p*10))];if(!b||b.n<15)return p;
 const w=b.n/(b.n+40);return Math.min(.99,Math.max(.01,p+((b.ok-b.sp)/b.n)*w))}
function fiab(){const c={};if(!BT)return c;
 for(const x of BT.picks){const k=c[x.cat]=c[x.cat]||{n:0,sp:0,ok:0};k.n++;k.sp+=x.p;if(x.o)k.ok++}
 for(const k in c){const v=c[k],d=(v.ok-v.sp)/v.n*100;v.dif=d;v.et=v.n<15?["modelo: pocos datos","tgd"]:d>=-3?["modelo fiable en la liga","tgb"]:d>=-8?["modelo algo optimista","tgm"]:["modelo: no fiarse","tgx"]}
 return c}
function avisos(H,A){const cs=condiciones(H,A);if(!cs.length)return"";
 return cs.map(c=>{let a={n:0,sp:0,ok:0},b={n:0,sp:0,ok:0};
  if(BT)for(const x of BT.picks){const g=x.cs.includes(c.k)?a:b;g.n++;g.sp+=x.p;if(x.o)g.ok++}
  let m;if(a.n<30)m="Aún hay pocos casos en esta liga para medir cuánto afecta.";
  else{const da=(a.ok-a.sp)/a.n*100,db=b.n?(b.ok-b.sp)/b.n*100:0;
   m=`En partidos con ${CONDN[c.k]}, esta temporada acertó un ${pct(a.ok/a.n)} cuando decía ${pct(a.sp/a.n)} (${a.n} casos): `+(da<db-4?"<b>falla más de lo normal</b>.":"no falla más de lo normal.")}
  return`<li><b>Ojo:</b> ${esc(c.txt)}. ${m}</li>`}).join("")}

function lgamma(x){const c=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
 if(x<0.5)return Math.log(Math.PI/Math.sin(Math.PI*x))-lgamma(1-x);x-=1;let a=c[0];const t=x+7.5;for(let i=1;i<9;i++)a+=c[i]/(x+i);return 0.5*Math.log(2*Math.PI)+(x+0.5)*Math.log(t)-t+Math.log(a)}
const pois=(k,l)=>l>0?Math.exp(k*Math.log(l)-l-lgamma(k+1)):(k===0?1:0);
function nb(k,m,d){if(d<=1.05)return pois(k,m);const r=m/(d-1),p=r/(r+m);return Math.exp(lgamma(k+r)-lgamma(r)-lgamma(k+1)+r*Math.log(p)+k*Math.log(1-p))}
function masDe(l,m,d){let s=0;for(let k=0;k<=Math.floor(l);k++)s+=nb(k,m,d);return Math.min(1,Math.max(0,1-s))}
function compara(m1,m2,d){let a=0,b=0;for(let i=0;i<60;i++){const pi=nb(i,m1,d);for(let j=0;j<60;j++){const q=pi*nb(j,m2,d);if(i>j)a+=q;else if(i===j)b+=q}}return[a,b,Math.max(0,1-a-b)]}

// fuerza de ataque/defensa por equipo, corregida por la calidad del rival y por campo
const AJ=new Map();
function ajustar(kh,ka){const k=(LK||$("liga").value)+"|"+version34()+"|"+sAct+"|"+kh+"|"+P.length+"|"+(P.length?P[P.length-1].t:0);if(!AJ.has(k))AJ.set(k,ajustar0(kh,ka));return AJ.get(k)}
function ajustar0(kh,ka){const priorK=opt34&&kh==="hg"?12:K;
 const R=P.filter(r=>(k12rows35()||r.s>=sAct-1)&&!isNaN(r[kh])&&!isNaN(r[ka]));if(R.length<30)return null;
 const ref=P[P.length-1].t+864e5,w=R.map(r=>0.5**((ref-r.t)/864e5/VIDA));
 let sw=0,sh=0,sa=0;R.forEach((r,i)=>{sw+=w[i];sh+=w[i]*r[kh];sa+=w[i]*r[ka]});
 const mh=sh/sw,ma=sa/sw,att={},def={};if(mh<=0||ma<=0)return null;
 R.forEach(r=>{att[r.h]=att[r.a]=1;def[r.h]=def[r.a]=1});
 for(let it=0;it<8;it++){
  const A={},D={},W={};for(const e in att){A[e]=0;D[e]=0;W[e]=0}
  R.forEach((r,i)=>{const x=w[i];
   A[r.h]+=x*r[kh]/(mh*def[r.a]);D[r.h]+=x*r[ka]/(ma*att[r.a]);W[r.h]+=x;
   A[r.a]+=x*r[ka]/(ma*def[r.h]);D[r.a]+=x*r[kh]/(mh*att[r.h]);W[r.a]+=x});
  let sa2=0,sd2=0,n=0;
  for(const e in att){att[e]=(A[e]+priorK)/(W[e]+priorK);def[e]=(D[e]+priorK)/(W[e]+priorK);sa2+=att[e];sd2+=def[e];n++}
  for(const e in att){att[e]/=sa2/n;def[e]/=sd2/n}}
 const disp=vals=>{let m=0,v=0;vals.forEach(([x,ww])=>m+=ww*x);m/=sw;vals.forEach(([x,ww])=>v+=ww*(x-m)**2);v/=sw;return m>0?v/m:1};
 const dT=disp(R.map((r,i)=>[r[kh]+r[ka],w[i]]));
 // dispersión por equipo: residuo frente a la media de su campo
 let vr=0,mr=0,sw2=0;R.forEach((r,i)=>{vr+=w[i]*((r[kh]-mh)**2+(r[ka]-ma)**2);mr+=w[i]*(mh+ma);sw2+=2*w[i]});
 const K2=5,aH={},dH={},aA={},dA={},SV={};for(const e in att)SV[e]={ah:0,dh:0,wh:0,aa:0,da:0,wa:0};
 R.forEach((r,i)=>{const x=w[i],h=SV[r.h],a=SV[r.a];
  h.ah+=x*r[kh]/(mh*def[r.a]);h.dh+=x*r[ka]/(ma*att[r.a]);h.wh+=x;
  a.aa+=x*r[ka]/(ma*def[r.h]);a.da+=x*r[kh]/(mh*att[r.h]);a.wa+=x});
 for(const e in att){const v=SV[e];aH[e]=(v.ah+K2*att[e])/(v.wh+K2);dH[e]=(v.dh+K2*def[e])/(v.wh+K2);aA[e]=(v.aa+K2*att[e])/(v.wa+K2);dA[e]=(v.da+K2*def[e])/(v.wa+K2)}
 return{mh,ma,att,def,aH,dH,aA,dA,disp:dT,dEq:Math.max(1,(vr/sw2)/(mr/sw2))}}
const lamb=(m,H,A)=>[m.mh*(m.aH[H]??m.att[H]??1)*(m.dA[A]??m.def[A]??1),m.ma*(m.aA[A]??m.att[A]??1)*(m.dH[H]??m.def[H]??1)];

/* ---------------- piezas de la vista ---------------- */
const alza=x=>(Math.ceil(x*100-1e-9)/100).toFixed(2),pct=p=>Math.round(p*100)+" %",cuota=p=>p>0.02?(1/p).toFixed(2):"–";
function mk(o){
 if(o!==true&&o!==false)return "";
 const label=o?"Acierto":"Fallo",trazo=o?"M4.5 12.5 9.5 17.5 19.5 6.5":"M6 6 18 18 M18 6 6 18";
 return `<svg class="marca30 ${o?"acierto30":"fallo30"}" role="img" aria-label="${label}" width="18" height="18" viewBox="0 0 24 24" focusable="false"><path d="${trazo}" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
}
const fila=(t,p,o)=>`<div class="row"><div class="t"><i style="width:${(p*100).toFixed(1)}%"></i><span>${t}${mk(o)}</span></div><div class="p ${colorP25(p)}">${pct(p)}</div><div class="c">${cuota(p)}</div></div>`;
const cab=`<div class="hd"><span>Mercado</span><span>Prob.</span><span>Cuota justa</span></div>`;
const cabOU=`<div class="hdo"><span>Línea</span><span>Más de · cuota justa</span><span>Menos de · cuota justa</span></div>`;
const celda=(p,o)=>`<div class="t ${colorP25(p)}"><i style="width:${(p*100).toFixed(1)}%"></i><span>${pct(p)}${mk(o)}</span><span>${cuota(p)}</span></div>`;
const filaOU=(l,p,o)=>`<div class="ou"><div class="ln">${coma(l)}</div>${celda(p,o)}${celda(1-p,o==null?null:!o)}</div>`;
// V38 (S): líneas simétricas, una más por debajo, para que Más y Menos lleguen igual de lejos de la media
const lineas=(m,n=2)=>{const b=Math.round(m),o=[];for(let k=motor35===7?-n-1:-n;k<n+1;k++){const l=b+k+0.5;if(l>0)o.push(l)}return o};
const dstr=t=>{const d=new Date(t);return f2(d.getDate())+"/"+f2(d.getMonth()+1)+"/"+String(d.getFullYear()).slice(2)};
const card=(t,sub,body)=>`<section class="card"><h3>${t}</h3>${sub?`<p class="sub">${sub}</p>`:""}${body}</section>`;
let CAND=[],CAT="",RR=null,SIL=false; // mercados, categoría, partido real (si ya se jugó), modo silencioso
const evalua=ev=>{if(!RR||!ev)return null;const o=ev(RR);return o===null||o===undefined?null:!!o};
const add=(t,p,ev,id)=>{const o=evalua(ev);p=cal(p,CAT);CAND.push([t,p,CAT,o,id,ev]);return fila(esc(t),p,o)};
const sinNaN=(...v)=>v.some(x=>x===undefined||isNaN(x));
// Todas las líneas del modelo son de medio punto. null excluye la línea del balance.
function superaLinea(v,l,extra=0){
 if(!Number.isFinite(v))return null;
 return v>l?true:v+extra<l?false:null;
}
// bloqueOU: en nucleo37.js

// Para la comparación de equipos, cada roja podría ocultar una amarilla.
// signo = 1 si se evalúa el local, -1 para el visitante y 0 para el empate.
function comparaRecuento(r,kh,ka,signo,dobleIncierta){
 const dif=r[kh]-r[ka];
 if(!Number.isFinite(dif))return null;
 if(!dobleIncierta)return Math.sign(dif)===signo;
 const min=dif-r.ar,max=dif+r.hr;
 if(signo===1)return min>0?true:max<=0?false:null;
 if(signo===-1)return max<0?true:min>=0?false:null;
 return min>0||max<0?false:min===max?true:null;
}

function clasificacion(){const T={};
 for(const r of P.filter(r=>r.s===sAct)){for(const e of[r.h,r.a])T[e]=T[e]||{e,pj:0,g:0,em:0,p:0,pt:0,gf:0,gc:0};
  const h=T[r.h],a=T[r.a];h.pj++;a.pj++;h.gf+=r.hg;h.gc+=r.ag;a.gf+=r.ag;a.gc+=r.hg;
  if(r.hg>r.ag){h.pt+=3;h.g++;a.p++}else if(r.hg<r.ag){a.pt+=3;a.g++;h.p++}else{h.pt++;a.pt++;h.em++;a.em++}}
 const L=Object.values(T).sort((x,y)=>y.pt-x.pt||(y.gf-y.gc)-(x.gf-x.gc)||y.gf-x.gf);const pos={};L.forEach((t,i)=>pos[t.e]=i+1);return{pos,L}}

/* V25. La muestra histórica es descriptiva. Nunca entra en CAND ni en el cálculo de goles. */
function formatoXG25(x){return Number.isFinite(x)?coma((Math.round((x+1e-10)*100)/100).toFixed(2)):"–"}
function parXG25(r){return Number.isFinite(r?.hx)&&Number.isFinite(r?.ax)&&r.hx>=0&&r.ax>=0}
function mediasXG25(e,rows){
 let n=0,f=0,c=0;
 const m=RANK_TODO?null:seleccion;
 for(const r of rows){
  if(m&&r.t>=m.t)continue;
  // Completar el xG de una previa antigua sin tocar los datos que alimentaron el pronóstico.
  const newer=m?porLiga[m.code]?.tabla.get(firma(m.code,r)):null;
  const x=parXG25(newer)?newer:r;
  if(!parXG25(x))continue;
  n++;f+=r.h===e?x.hx:x.ax;c+=r.h===e?x.ax:x.hx;
 }
 return {xgf:n?f/n:NaN,xgc:n?c/n:NaN,xgn:n};
}
function colorP25(p){return !Number.isFinite(p)?"":p>=.8?"alto25":p>=.6?"medio25":p>=.4?"igual25":p>=.2?"bajo25":"min25"}
function pais25(c){
 const band={JPN:"🇯🇵",AUS:"🇦🇺",SP:"🇪🇸",I:"🇮🇹",D:"🇩🇪",F:"🇫🇷",N:"🇳🇱",P:"🇵🇹",B:"🇧🇪",T:"🇹🇷",G:"🇬🇷",DNK:"🇩🇰",NOR:"🇳🇴",SWE:"🇸🇪",AUT:"🇦🇹",SWZ:"🇨🇭",POL:"🇵🇱",ROU:"🇷🇴",RUS:"🇷🇺",FIN:"🇫🇮",IRL:"🇮🇪",ARG:"🇦🇷",MEX:"🇲🇽",USA:"🇺🇸",BRA:"🇧🇷",PER:"🇵🇪",COL:"🇨🇴",CHL:"🇨🇱",ECU:"🇪🇨",BOL:"🇧🇴",VEN:"🇻🇪",PRY:"🇵🇾"};
 const k=String(c).replace(/\d+$/,"");
 return '<span aria-hidden="true" class="flag25 '+(k==="E"?"eng25":k==="SC"?"sco25":"")+'">'+(band[k]||"")+'</span>';
}
function insignia25(name){
 const parts=String(name).trim().split(/\s+/);
 const code=parts.length===1?name.slice(0,3):parts.slice(0,3).map(s=>s[0]).join("");
 return '<span class="badge25" aria-hidden="true">'+esc(code.toUpperCase())+'</span>';
}
function titulo25(t,c){$("tit25").textContent=t;$("liga23").textContent=NOMBRE[c]||""}
function fechaTitulo25(t){
 const s=new Date(t).toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"});
 $("fecha25").textContent=s[0].toUpperCase()+s.slice(1);
 const el=$("fechasLista25"),box=$("dias");
 if(!el||!box?.dataset)return;
 if(el.dataset.lista!==box.dataset.lista){
  el.replaceChildren(...Array.from(box.children,b=>new Option(b.getAttribute("aria-label"),b.dataset.d)));
  el.dataset.lista=box.dataset.lista;
 }
 el.value=String(t);
 el.onchange=()=>{delete box.dataset.manual;delete box.dataset.inicial;elegir31(Number(el.value))};
}
function centrar25(){
 const b=document.querySelector('.tabs [aria-selected="true"]');
 if(!b?.parentElement)return;
 const box=b.parentElement;
 box.scrollLeft=b.offsetLeft-(box.clientWidth-b.offsetWidth)/2;
}
function refrescaEquipos25(){
 if(TAB!=="equipos"||!ULT||!$("panel")||!seleccion||VISTA!=="partido")return;
 const y=window.scrollY;pinta();window.scrollTo(0,y);
}

function statsEquipo(e,venue){ // venue: "todo" | "casa" | "fuera"
 let R=P.filter(r=>r.s===sAct&&((venue!=="fuera"&&r.h===e)||(venue!=="casa"&&r.a===e)));
 if(RG!=="temp"&&!RANK_TODO)R=R.slice(-(+RG));
 const v=(r,k)=>r.h===e?r["h"+k]:r["a"+k],o=(r,k)=>r.h===e?r["a"+k]:r["h"+k];
 const avg=f=>{const x=R.map(f).filter(z=>!isNaN(z));return x.length?x.reduce((a,b)=>a+b,0)/x.length:NaN};
 const gf=r=>r.h===e?r.hg:r.ag,gc=r=>r.h===e?r.ag:r.hg;
 const fx=(k1,k2)=>[r=>r.h===e?r[k1]:r[k2],r=>r.h===e?r[k2]:r[k1]];
 const[hc,cc]=fx("hc","ac"),[hk,ck]=fx("hk","ak"),[hp,cp]=fx("ph","pa"),[hh,ch]=fx("hh","ha");
 return{...mediasXG25(e,R),n:R.length,pts:avg(r=>gf(r)>gc(r)?3:gf(r)===gc(r)?1:0),gf:avg(gf),gc:avg(gc),o25:avg(r=>r.hg+r.ag>2.5?1:0),
  btts:avg(r=>r.hg>0&&r.ag>0?1:0),cs:avg(r=>gc(r)===0?1:0),fts:avg(r=>gf(r)===0?1:0),g1:avg(r=>hh(r)+ch(r)),
  cf:avg(hc),cc:avg(cc),c95:avg(r=>isNaN(r.hc+r.ac)?NaN:r.hc+r.ac>9.5?1:0),kf:avg(hk),kc:avg(ck),pf:avg(hp),pc:avg(cp),
  w:avg(r=>gf(r)>gc(r)?1:0),o15:avg(r=>r.hg+r.ag>1.5?1:0),o35:avg(r=>r.hg+r.ag>3.5?1:0),tg:avg(r=>r.hg+r.ag),ct:avg(r=>r.hc+r.ac),kt:avg(r=>r.hk+r.ak)}}
const FILAS_EQ=[["% victoria","p","w","g"],["Goles por partido","f","tg","g"],["Marcados","f","gf","g"],["Recibidos","f","gc","g"],["xG a favor","f","xgf","g"],["xG en contra","f","xgc","g"],["Ambos marcan","p","btts","g"],["Porterías a cero","p","cs","g"],["Sin marcar","p","fts","g"],["Más de 1,5","p","o15","g"],["Más de 2,5","p","o25","g"],["Más de 3,5","p","o35","g"],["Goles 1ª parte","f","g1","g"],["Córners a favor","f1","cf","c"],["Córners en contra","f1","cc","c"],["Córners total","f1","ct","c"],["Córners +9,5","p","c95","c"],["Tarjetas propias","f1","kf","k"],["Tarjetas rival","f1","kc","k"],["Tarjetas total","f1","kt","k"],["Tiros puerta favor","f1","pf","t"],["Tiros puerta contra","f1","pc","t"]];
function filasLiga(c){
 const m=mercadosLiga(c);
 return FILAS_EQ.filter(([,,,g])=>g==="c"?m.corners:g==="k"?m.tarjetas:true);
}
const GRUPOS=[["all","Todo"],["g","Goles"],["c","Córners"],["k","Tarjetas"],["t","Tiros"]];let FG="all",RG="temp",RANK_TODO=false;
const fmtEq=(t,x)=>t==="n"?String(x):isNaN(x)?"–":t==="p"?Math.round(x*100)+" %":t==="f1"?coma(x.toFixed(1)):coma(x.toFixed(2));

let TAB="resumen",VEN="todo",ULT=null;
let ODDS=null;
function analizar(){const H=$("loc").value,A=$("vis").value,f=FX.find(m=>m.h===H&&m.a===A&&m.t>=Date.now()-864e5);ODDS=f&&f.od?f.od:null;analiza(H,A,null)}
function esperP(m,H,A,kh,ka){ // goles esperados del modelo + ajuste por cara a cara, sobre los datos P actuales (lo usan la ficha y la lista)
 let[l,v]=lamb(m,H,A);
 const hv=P.filter(r=>(k12rows35()||r.s>=sAct-1)&&((r.h===H&&r.a===A)||(r.h===A&&r.a===H))).slice(-6).filter(r=>!isNaN(r[kh])&&!isNaN(r[ka]));
 if(hv.length){const w=hv.length/(hv.length+12);let x=0,y=0;hv.forEach(r=>{if(r.h===H){x+=r[kh];y+=r[ka]}else{x+=r[ka];y+=r[kh]}});l=(1-w)*l+w*x/hv.length;v=(1-w)*v+w*y/hv.length}
 return[l,v]}
function analiza(H,A,pasado){irDetalle();try{backtest()}catch(e){BT=null}const ALL=P;RR=pasado&&pasado.ok?ALL.find(r=>r.t===pasado.t&&r.h===H&&r.a===A)||null:null;const BT0=BT;if(pasado){P=P.filter(r=>r.t<pasado.t);if(BT0&&BT0.reyList)BT=btHasta(BT0,pasado.t)}try{analizaCore(H,A,pasado)}finally{if(ULT)ULT.P=P;P=ALL;RR=null;BT=BT0}}
// Cada clave identifica el mercado, el equipo, la línea y la selección.
function mercado33(t,id,h,a){return Cuotas41.marketKey(t,id,h,a)}

function etiqueta33(t,id,h,a){
 const k=mercado33(t,id,h,a);
 return k?`<span class="oferta33" data-oferta="${esc(k)}" hidden></span>`:""
}
// analizaCore: en nucleo37.js (compartido con la ficha de la app)


const horaES=tm=>{const m=/^(\d{1,2}):(\d{2})/.exec(tm||"");if(!m)return"";return f2((+m[1]+1)%24)+":"+m[2]}; // hora británica + 1
const isoLocal=t=>{const d=new Date(t);return [d.getFullYear(),f2(d.getMonth()+1),f2(d.getDate())].join("-")};
const madrid=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const diaES=t=>madrid.format(t).slice(0,10);
function instante(m){
 if(m.kick)return m.kick;
 const tm=horaES(m.tm);
 if(!tm)return m.t;
 const s=isoLocal(m.t)+"T"+tm+":00Z",u=Date.parse(s);
 return 2*u-Date.parse(madrid.format(u).replace(" ","T")+":00Z");
}
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ø/g,"o").replace(/ł/g,"l").replace(/ß/g,"ss").replace(/ı/g,"i").replace(/[^a-z0-9]/g,"");
const aliases={atleticomadrid:'athmadrid',atleticodemadrid:'athmadrid',athleticclub:'athbilbao',athleticbilbao:'athbilbao',deportivoalaves:'alaves',racingdesantander:'santander',racingsantander:'santander',rayovallecano:'vallecano',rcdespanyol:'espanol',espanyol:'espanol',realsociedad:'sociedad',realsociedadb:'sociedadb',realbetis:'betis',deportivolacoruna:'lacoruna',deportivolacroruna:'lacoruna',deportivodelacoruna:'lacoruna',celtafortuna:'celtab',celtavigo:'celta',celtaDeVigo:'celta',celtadevigo:'celta',realsporting:'spgijon',sportinggijon:'spgijon',realoviedo:'oviedo',adceutafc:'ceuta',manchesterunited:'manunited',manchestercity:'mancity',newcastleunited:'newcastle',tottenhamhotspur:'tottenham',westhamunited:'westham',wolverhamptonwanderers:'wolves',nottinghamforest:'nottmforest',queensparkrangers:'qpr',westbromwichalbion:'westbrom',sheffieldwednesday:'sheffieldwed',bristolrovers:'bristolrvs',brightonhovealbion:'brighton',prestonNorthEnd:'preston',prestonnorthend:'preston',borussiamonchengladbach:'mgladbach',borussiadortmund:'dortmund',eintrachtfrankfurt:'einfrankfurt',fcstpauli:'stpauli',herthabsc:'hertha',bayerleverkusen:'leverkusen',dynamodresden:'dresden',energiecottbus:'cottbus',eintrachtbraunschweig:'braunschweig',hamburgersv:'hamburg',hannover96:'hannover',bayernmunchen:'bayernmunich',parissaintgermain:'parissg',parissaintgermainfc:'parissg',olympiquedemarseille:'marseille',olympiquelyonnais:'lyon',acmilan:'milan',intermilan:'inter',internazionale:'inter',lrvicenza:'vicenza',sportingcp:'sporting',sportinglisbon:'sporting',psveindhoven:'psv',azalkmaar:'az',clubbruggekv:'clubbrugge',heartofmidlothian:'hearts',dundeeunited:'dundeeunited'};
function club(s){
 let n=norm(s);if(aliases[n])return aliases[n];
 n=norm(String(s).replace(/^(?:\d+\.\s*)?(?:FC|AC|UD|SC|CF|VfB|SV|CD|RC|AS|SS|AFC|FSV|RCD|SSC|RC|TSG|VfL)\s+|\s+(?:FC|CF|AFC|SC|SV|SK|Calcio)$/gi,""));
 return aliases[n]||n;
}
const mismo=(a,b)=>a.t===b.t&&club(a.h)===club(b.h)&&club(a.a)===club(b.a);
const firma=(c,m)=>[c,isoLocal(m.t),club(m.h),club(m.a)].join("|");

let moves=new Map(),LK=null,code34,job,processed=0,errors=0,incomplete=0,batch=[],chunks=[],diff=[],sums=new Map(),unavailable=[],pending34=0;
const document={getElementById:()=>({value:code34})};
const paired={},missingModels35=new Map();
const pos34=["Rey","Top 1","Top 2","Top 3","Top 4","Top 5"];
const iso=t=>Number.isFinite(t)?new Date(t).toISOString():null;
function details(c,m,q,opt,positions,why,aplica=!ref33){
 const [t,p,cat,o,id]=c,key=mercado33(t,id,m.h,m.a),price=q?.prices[key]||null,origin=q?.origen?.[key]||q;
 let equipo=null,side=null,title=t;
 for(const [e,s] of [[m.h,"local"],[m.a,"visitante"]]){
  if(t.includes(e)){title=title.split(e).join(s);if(!equipo){equipo=e;side=s}else{equipo=side=null}}
 }
 const match=t.match(/\b(\d+,5)\b/);
 const line=match?Number(match[1].replace(",",".")):t.includes("portería a cero")?0.5:null;
 return {posiciones:positions,coincideRey:positions.length>1&&positions.includes("Rey"),mercado:cat,seleccion:t,serie:title,linea:line,equipo,lado:side,
 pOriginal:p,porcentajeMostrado:Math.round(p*100),pCalibrada:null,justaTeorica:1/p,minimaTeorica:aplica?min342:null,cuotaFiltro:aplica?(price||null):null,origenFiltro:aplica?(price?"real previa":"sin cuota real"):null,cumpleMinimo:aplica?valid34(p,price):null,
 cuotaReal:price,fuente:price?origin.source:null,captura:price?iso(origin.at):null,actualizacion:price?origin.updated:null,implicita:price?1/price:null,
 sinMargen:market34(key,q),veConCuotaReal:price?p*price-1:null,resultado:o==null?"pendiente":o?"acierto":"fallo",motivo:why}
}
function componentes36(c,engine){
 const map={GMVshotElo:"IntegralFD",GMXshotElo:"Integral",Gshots:"Shots",K12:"K12",K6:"K6","control K12 del laboratorio":"K12","recuento V34.2":engine===0?"V33":"K12","K12 (respaldo)":"K12"};
 return Object.fromEntries(["G","K","C","T","S","F"].map(k=>{const v=c?.[k];if(!v)return [k,{componente:null,respaldo:false,motivo:"Sin parámetros"}];
  const comp=v.componente&&v.modelo?v.componente:v.modelo?(map[v.modelo]||(engine===2?"IntegralFD":engine===3?"Integral":engine>=5?"IntegralFD":String(v.modelo))):null;
  const ajustes=engine!==7||!comp?null:k==="G"?["AH","HlC"]:v.respaldo?[]:k==="T"||k==="S"?["C"]:k==="F"?["C","DTS-F"]:[]; // V38: ajustes sobre el componente base
  return [k,{componente:comp,modelo:v.modelo??null,respaldo:!!v.respaldo&&!!v.modelo,motivo:v.motivoRespaldo||v.motivo||null,...(ajustes?{ajustesV38:ajustes}:{})}]}));
}
function parameters35(info,m){
 const params=info.prediction?.trace||{componentes:{}};
 const components={...params.componentes};
 for(const [k,[kh,ka]] of Object.entries(V35.fields)){
  if(k==="X"||components[k])continue;
  const f=ajustar(kh,ka);components[k]=f?{modelo:k==="G"?(opt34?"K12":"K6"):"recuento V34.2",mu:esperP(f,m.h,m.a,kh,ka),
   media:[f.mh,f.ma],ataque:[f.aH[m.h]??f.att[m.h]??1,f.aA[m.a]??f.att[m.a]??1],
   defensaRival:[f.dA[m.a]??f.def[m.a]??1,f.dH[m.h]??f.def[m.h]??1],disp:f.disp,dEq:f.dEq}: {modelo:null,motivo:"Historial insuficiente"};
 }
 return {...params,componentes:components,truncamiento:info.N,reparto:[info.s1h,info.s1a],vidaDias:150};
}
function markets35(info,m,params){
 const output={};
 const put=(name,p,observed)=>{output[name]=[Math.min(1,Math.max(0,p)),observed==null?null:Number(observed)]};
 function goals(prefix,M,h,a,limit,mean){
  const valid=Number.isFinite(h)&&Number.isFinite(a),n=M.length,cmp=[0,0,0],total=Array(2*n-1).fill(0);let bt=0;
  M.forEach((row,i)=>row.forEach((p,j)=>{cmp[i>j?0:i===j?1:2]+=p;total[i+j]+=p;if(i*j)bt+=p}));
  const pred=[h>a,h===a,h<a];
  ["1","X","2"].forEach((key,i)=>put("G/"+prefix+key,cmp[i],valid?pred[i]:null));
  put("G/"+prefix+"BT",bt,valid?h*a>0:null);
  for(let i=0;i<limit;i++)put("G/"+prefix+"O"+i,!info.pg&&!prefix?masDe(i,mean,1):V35.tail(total,i),valid?h+a>i:null);
  if(prefix)return;
  ["1X","X2","12"].forEach((k,i)=>put("G/"+k,1-cmp[[2,0,1][i]],valid?!pred[[2,0,1][i]]:null));
  [info.lh,info.la].forEach((v,j)=>{const p=V35.poisson(v,n);for(let i=0;i<3;i++)put("G/"+(j?"A":"H")+i,info.pg?V35.tail(p,i):masDe(i,v,1),valid?(j?a:h)>i:null)});
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)put("G/"+i+"-"+j,M[i][j],valid?i===h&&j===a:null);
 }
 goals("",info.MF,m.hg,m.ag,8,info.lh+info.la);
 goals("P1",info.M1,m.hh,m.ha,6);goals("P2",info.M2,m.h2,m.a2,6);
 const ht=Number.isFinite(m.hh+m.ha),sign=(a,b)=>a>b?"1":a===b?"X":"2";
 for(const [key,p] of Object.entries(info.HF))put("G/HF"+key,p,ht?key===sign(m.hh,m.ha)+"/"+sign(m.hg,m.ag):null);
 [info.mas1,info.igu,info.mas2].forEach((p,i)=>put("G/M"+i,p,ht?Math.sign(m.hh+m.ha-m.h2-m.a2)===1-i:null));
 const bounds={K:[[1,7,1],[0,4,1]],C:[[6,13,1],[2,7,1]],T:[[18,32,2],[6,19,2]],S:[[5,12,1],[1,7,1]],F:[[16,32,2],[7,19,2]]};
 for(const [k,b] of Object.entries(bounds)){
  const model=params.componentes[k];if(!model?.modelo)continue;
  const dist=info.prediction?.stats[k],[kh,ka]=V35.fields[k],uncertain=k==="K"&&LIGAS_DOBLE_INCIERTA.has(code34);
  const cmp=dist?.cmp||compara(...model.mu,model.dEq);
  ["MasLocal","Igual","MasVisita"].forEach((key,i)=>put(k+"/"+key,cmp[i],comparaRecuento(m,kh,ka,1-i,uncertain)));
  ["Total","Local","Visita"].forEach((key,i)=>{
   const [start,end,step]=b[+!!i],mean=i?model.mu[i-1]:model.mu[0]+model.mu[1],disp=i?model.dEq:model.disp;
   const pmf=dist&&(i?dist.side[i-1]:dist.total),value=i?m[i===1?kh:ka]:m[kh]+m[ka],red=uncertain?(i?m[i===1?"hr":"ar"]:m.hr+m.ar):0;
   for(let j=start;j<=end;j+=step)put(k+"/"+key+"_"+(j+.5),pmf?V35.tail(pmf,j):masDe(j,mean,disp),superaLinea(value,j+.5,red));
  });
 }
 return output;
}

const nombreLiga36=c=>Object.fromEntries(LIGAS)[c]||(typeof job!=="undefined"&&job?.nombres?.[c])||c; // V41 TEST 3: antes undefined → name.split fallaba
function record(m,info,prior){
 const key=firma(code34,m),name=nombreLiga36(code34),pais=name.split(" · ")[0],motor=prior&&!["original-34.2","optimizado-34.2",...V35.names].includes(prior.motor)?"archivo "+(prior.motor||"legado"):V35.names[motor35];
 const meta=prior?.m||m;
 const data={id:key,proveedorId:m.pid||meta.pid||null,fecha:isoLocal(m.t),horaMadrid:meta.kick?madrid.format(meta.kick).slice(-5):horaES(meta.tm)||null,
 continente:AM28[code34]?"América":code34==="JPN"?"Asia":code34==="AUS"?"Oceanía":"Europa",pais,liga:name,codigo:code34,local:m.h,visitante:m.a,final:m.hg+"-"+m.ag,
 primera:sinNaN(m.hh,m.ha)?null:m.hh+"-"+m.ha,segunda:sinNaN(m.h2,m.a2)?null:m.h2+"-"+m.a2,motor,version:prior?(prior.motor||"legado sin versión"):version34(),tipo:prior?"previo registrado":"reconstrucción",registro:iso(prior?.at),capturaPrevia:prior?(prior.capturaN||1):null,guardadoAutomatico:prior?!!prior.auto:null,
 anteriores:prior?null:P.length,xgLocal:prior?prior.lh:info?.lh??null,xgVisitante:prior?prior.la:info?.la??null,
 estado:!info&&!prior?"incompleto":"calculado",error:null,calculado:iso(Date.now()),nucleo:NUCLEO37,modalidad:job.modo==="registrados"?"pronósticos guardados antes del partido":"lo que muestra la app (reconstrucción)",rey:null,top:Array(5).fill(null),pronosticos:[]};
 data.parametros=prior?(prior.parametros||null):info?parameters35(info,m):missingModels35.get(version34()+"|"+key)||null;
 data.v41=prior?(prior.v41||null):info?.v41||null; // V41 TEST: aplicado/respaldo, motivo y estados previos (null en otros motores)
 data.componentes=data.parametros?componentes36(data.parametros.componentes,motor35):null;
 data.familiasSinDatos=data.parametros?Object.entries(data.parametros.componentes).filter(([,v])=>!v.modelo).map(([k])=>k):null;
 data.mercadosComunes=!prior&&info&&job.full?markets35(info,m,data.parametros):null;
 data.lineasFicha=!prior&&info&&job.full?displayLines35.map(row=>({mercado:row.nombre,linea:row.linea,pMas:row.p,pMenos:1-row.p,observadoMas:row.evalua?.(m)??null,candidata:row.candidata,motivo:row.candidata?null:"línea fuera del margen de generación"})):null;
 data.observados=Object.fromEntries(["hg","ag","hh","ha","h2","a2","hk","ak","hr","ar","hc","ac","th","ta","ph","pa","hf","af"].map(k=>[k,m[k]??null]));
 if(!info&&!prior){data.sinRey=true;data.error=data.parametros?.componentes.G?.motivo||"Sin historial o entradas suficientes para el motor";return data}
 const chosen=prior?[prior.rey,...prior.t5]:[info.rey?.c,...info.t5.map(x=>x.c)];
 data.rey=chosen[0]?.[0]||null;data.top=data.top.map((_,i)=>chosen[i+1]?.[0]||null);
 const lookup=new Map(CAND.map(c=>[c[0],c]));
 const items=prior?(prior.candidatos||chosen.filter(Boolean)):CAND,seen=new Set();
 const q=prior?(prior.captura?.at<=prior.at&&prior.at<instante(meta)?prior.captura:null):quote34;
 for(const c of items){
  const [t,p,cat]=c;if(seen.has(t))continue;seen.add(t);
  const pos=pos34.filter((_,i)=>t===chosen[i]?.[0]);if(!pos.length&&!job.full)continue;
  const orig=lookup.get(t),sel=prior?[t,p,cat,orig?.[3]??null,c[3]||orig?.[4]]:c;
  let why=pos.length?"seleccionado":prior?"candidato archivado":!permit34(c,m.h,m.a)?(price34(c,m.h,m.a)?"cuota real inferior a 1,12":"sin cuota real acreditada"):p<.55||p>.9?"fuera de rango":info.pen(cat)>=1?"fiabilidad insuficiente":Object.values(info.fams).some(x=>x.c===c)?"fuera del corte":"otra línea de su familia";
  const item=details(sel,m,q,opt34,pos,why,!ref33&&(!prior||prior.motor===version34()));
  if(!prior&&self.V41&&V41.on){const a=V41.ajusteDe(t);if(a){item.pOriginalV38=a.p0;item.ajusteV41=a.aplicado?"aplicado":"respaldo V38: "+a.motivo}}
  if(!prior){
   const representative=Object.values(info.fams).some(v=>v.c===c);
   item.motivoTop=pos.some(k=>k!=="Rey")?"seleccionado":representative?"fuera del Top 5":why;
   item.motivoRey=pos.includes("Rey")?"seleccionado":!representative?why:info.contra(c[5],p)?"historial contrario":p<.66||(!opt34&&p>.82)?"fuera del rango de Rey":(motor35!==7&&!info.fiable(cat))?"fiabilidad insuficiente":"menor puntuación";
  }
  data.pronosticos.push(item)
 }
 // V41: Crear apuesta del partido reconstruido (alineación estimada, solo datos anteriores; liquidación con el propio partido)
 if(!prior&&info&&job.crear41&&self.__crear41){try{data.crear=V41.crearHistorico({code:code34,h:m.h,a:m.a,t:m.t,cand:CAND.map(c=>[c[0],c[1],c[3]]),rows:P.filter(r=>r.t<m.t),V39,A:V39APP,cfg:job.crear41.cfg})}catch(e){data.crear={motivo:"error: "+String(e&&e.message||e)}}}
 if(!prior&&info){try{data.selecciones=filas36(m,info,data)}catch(e){data.selecciones=null;data.erroresSelecciones=String(e&&e.message||e)}}
 data.sinRey=!data.rey;
 if(data.pronosticos.some(c=>c.posiciones.length&&c.resultado==="pendiente"))data.estado="incompleto";
 return data
}
function group(x,scope,k,v,c){
 const key=[x.motor,x.tipo,scope,k,v].join("|");
 let a=sums.get(key);
 if(!a){a={motor:x.motor,tipo:x.tipo,grupo:scope,dimension:k,valor:v,partidos:0,incompletos:0,unicos:0,aciertos:0,fallos:0,nulos:0,pendientes:0,sp:0,bs:0,ll:0,conCuota:0,beneficio:0,maxCaida:0,pico:0};sums.set(key,a)}
 if(!c){a.partidos++;if(x.estado==="incompleto")a.incompletos++;return}
 if(k!=="total"&&a.lastId!==x.id){a.lastId=x.id;a.partidos++;if(x.estado==="incompleto")a.incompletos++}
 a.unicos++;
 if(c.resultado==="pendiente"){a.pendientes++;return}
 if(c.resultado==="nulo"){a.nulos++;return}
 const y=+(c.resultado==="acierto"),p=c.pCalibrada??c.pOriginal;
 a.aciertos+=y;a.fallos+=1-y;a.sp+=p;a.bs+=(p-y)**2;a.ll-=Math.log(Math.max(1e-15,y?p:1-p));
 if(c.cuotaReal){a.conCuota++;a.beneficio+=y*c.cuotaReal-1;if(k==="total"){if(!moves.has(key))moves.set(key,[]);moves.get(key).push([x.fecha,y*c.cuotaReal-1])}}
}
const cobertura36={};
function cover36(x){
 if(x.tipo!=="reconstrucción")return;
 const a=cobertura36[x.motor]??={partidos:0,calculados:0,incompletos:0,continentes:{},familias:{}};
 const c=a.continentes[x.continente]??={partidos:0,calculados:0};
 a.partidos++;c.partidos++;if(x.estado==="calculado"){a.calculados++;c.calculados++}else a.incompletos++;
 for(const [k,v] of Object.entries(x.componentes||{})){const f=a.familias[k]??={};const key=v.componente?(v.respaldo?v.componente+" (respaldo)":v.componente):"sin datos";f[key]=(f[key]||0)+1}
}
function cov36rows(){
 const rows=[];
 for(const [motor,a] of Object.entries(cobertura36)){
  rows.push({motor,ambito:"total",familia:"",componente:"",partidos:a.partidos,calculados:a.calculados,cobertura:a.partidos?a.calculados/a.partidos:null});
  for(const [k,c] of Object.entries(a.continentes))rows.push({motor,ambito:k,familia:"",componente:"",partidos:c.partidos,calculados:c.calculados,cobertura:c.partidos?c.calculados/c.partidos:null});
  for(const [f,m] of Object.entries(a.familias))for(const [comp,n] of Object.entries(m))rows.push({motor,ambito:"familia",familia:f,componente:comp,partidos:n,calculados:null,cobertura:a.partidos?n/a.partidos:null});
 }
 return rows.length?rows:[{estado:"Sin reconstrucciones"}];
}
function aggregate(x){
 cover36(x);
 const all=(k,v,c)=>group(x,"selecciones",k,v,c);
 all("total","únicos");
 for(const c of x.pronosticos){
  if(job.full){
   const addGroup=(k,v)=>group(x,"candidatos",k,v,c);
   addGroup("mercado",c.mercado);addGroup("línea",c.mercado+" · "+c.serie);
   addGroup("liga",x.liga);addGroup("continente",x.continente);
   const min=Math.floor(c.pOriginal*10)*10;addGroup("intervalo",min+"–"+(min+10)+" %")
  }
  if(!c.posiciones.length)continue;
  all("total","únicos",c);for(const pos of c.posiciones)all("posición",pos,c);
  all("mercado",c.mercado,c);all("línea",c.mercado+" · "+c.serie,c);all("liga",x.liga,c);all("continente",x.continente,c);
  const n=Math.floor(c.pOriginal*10)*10;all("intervalo",n+"–"+(n+10)+" %",c);
  all("mes",x.fecha.slice(0,7),c);
  for(let i=0;i<=100&&c.pOriginal>=i/100;i++)all("umbral",i+" %",c)
 }
}
function compare(a,b){
 if(!a||!b)return;
 for(const pos of pos34){
  const item=x=>x.pronosticos.find(c=>c.posiciones.includes(pos)),u=item(a),v=item(b);
  if(!u||!v||!["fallo","acierto"].includes(u.resultado)||!["fallo","acierto"].includes(v.resultado))continue;
  const z=paired[a.motor+"|"+b.motor+"|"+pos]??={motorA:a.motor,motorB:b.motor,posicion:pos,comparables:0,ambosAciertan:0,ambosFallan:0,soloA:0,soloB:0};
  z.comparables++;
  if(u.resultado===v.resultado){if(u.resultado==="acierto")z.ambosAciertan++;else z.ambosFallan++;continue}
  if(u.resultado==="acierto")z.soloA++;else z.soloB++;
  diff.push({id:a.id,posicion:pos,motorA:a.motor,motorB:b.motor,seleccionA:u.seleccion,seleccionB:v.seleccion,acierta:u.resultado==="acierto"?a.motor:b.motor})
 }
}
const safe=x=>{let v=x&&typeof x==="object"?JSON.stringify(x):String(x??"");if(typeof x==="string"&&/^\s*[=+@-]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
const csvRow=r=>r.map(safe).join(";")+"\r\n";
const csvTable=rows=>new Blob(["\uFEFF",rows.length?csvRow(Object.keys(rows[0])):"",...rows.map(r=>csvRow(Object.values(r)))],{type:"text/csv;charset=utf-8"});
let header=null;
const csvIdentity=["id","version","tipo","registro"];
const csvText=rows=>"\uFEFF"+(rows.length?csvRow(Object.keys(rows[0])):"")+rows.map(r=>csvRow(Object.values(r))).join("");
const HEAD36={aud:null,par:"\uFEFF"+csvRow([...csvIdentity,"parametros"]),mer:"\uFEFF"+csvRow([...csvIdentity,"mercado","probabilidad","observado","lineaFicha","lado","candidata","motivo"])};
let SEP36=null;
// Cada registro se serializa y comprime en cuanto se crea. En memoria solo queda una versión ligera para resumen y comparativa.
function serialize36(x){
 if(job.fmt==="JSON")return {json:Z36.pack(Z36.seg(JSON.stringify(x)))};
 const lines=[],paramsPart=[],marketsPart=[];
 const {pronosticos,parametros,mercadosComunes,lineasFicha,...meta}=x;
 const identity=[x.id,x.version,x.tipo,x.registro];
 paramsPart.push(csvRow([...identity,parametros]));
 for(const [k,[p,y]] of Object.entries(mercadosComunes||{}))marketsPart.push(csvRow([...identity,k,p,y,"","","",""]));
 for(const l of lineasFicha||[])for(const [lado,p] of [["Más",l.pMas],["Menos",l.pMenos]]){
  const y=l.observadoMas==null?null:Number(lado==="Más"?l.observadoMas:!l.observadoMas);
  marketsPart.push(csvRow([...identity,l.mercado,p,y,l.linea,lado,l.candidata,l.motivo]));
 }
 for(const c of pronosticos.length?pronosticos:[{}]){
  const row={...meta,sinRey:x.rey===null,...c};
  if(!header){header=Object.keys({...row,...details(["",.5,"",null],{h:"zzz",a:"yyy"},null,false,[],""),motivoTop:null,motivoRey:null});HEAD36.aud="\uFEFF"+csvRow(header)}
  lines.push(csvRow(header.map(k=>row[k])))
 }
 return {aud:Z36.pack(Z36.seg(lines.join(""))),par:Z36.pack(Z36.seg(paramsPart.join(""))),mer:Z36.pack(Z36.seg(marketsPart.join("")))};
}
function keep36(x){
 return {id:x.id,motor:x.motor,version:x.version,tipo:x.tipo,estado:x.estado,liga:x.liga,continente:x.continente,fecha:x.fecha,componentes:x.componentes,
  pronosticos:x.pronosticos.map(c=>({posiciones:c.posiciones,resultado:c.resultado,pOriginal:c.pOriginal,pCalibrada:c.pCalibrada,cuotaReal:c.cuotaReal,mercado:c.mercado,serie:c.serie,seleccion:c.seleccion})),
  out:serialize36(x)};
}
function progress(){postMessage({processed,total:job.total,errors,incomplete})}
function runLeague(d){
 sums=new Map(d.sums||[]);moves=new Map();diff=[]; // los totales siguen acumulándose en el mismo orden que una exportación de una sola pasada
for(const k of Object.keys(paired))delete paired[k];for(const k of Object.keys(cobertura36))delete cobertura36[k];
 processed=0;errors=0;incomplete=0;unavailable=[];
 if(d.header){header=d.header;HEAD36.aud="\uFEFF"+csvRow(header)}
 missingModels35.clear();code34=d.code;const rows=d.rows.sort((a,b)=>a.t-b.t),out=new Map(),real=new Map();
 for(const r of rows)if(r.t>=job.since){const key=firma(code34,r);out.set(key,[]);real.set(key,r)}
 offers34.clear();fixed34.clear();for(const q of d.quotes)offers34.set(q.key,q);
 const saved=new Map();
 for(const s of d.saved){
  const k=firma(code34,s.m);
  if(!(s.at<instante(s.m)))continue;
  if(!s.motor||s.motor==="original-v33")fixed34.set(k,{at:s.at,kick:instante(s.m),od:s.od});
  const slot=(s.motor==="V41 TEST"?8:V35.names.includes(s.motor)?V35.names.indexOf(s.motor):s.motor?.startsWith("optimizado-")?1:0)+k;
  if(!saved.has(slot))saved.set(slot,[]);
  saved.get(slot).push(s)
 }
 for(const engine of d.engines||job.engines){
  motor35=engine===8?7:engine;ref33=false;opt34=engine!==0;if(self.V41)V41.on=engine===8; // 8 = V41 TEST (base 7 + mejoras congeladas)
  postMessage({processed,total:job.total,errors,incomplete,engine,phase:code34+" · "+version34()});
  try{
  for(const season of new Set([...real.values()].map(m=>m.s))){
   AJ.clear();BT=null;sAct=season;const end=Math.max(...[...real.values()].filter(x=>x.s===season).map(x=>x.t));P=rows.filter(m=>m.t<=end);
   failure34=(m,e)=>{errors++;unavailable.push(firma(code34,m)+" "+version34()+" "+String(e))};
   let count34=0;
   hook34=info=>{
    if(++count34%20===0)postMessage({processed,total:job.total,errors,incomplete,phase:code34+" · "+version34()+" · "+count34+" cálculos"});
    if(RR.t<job.since)return;
    if(AJ.size>200)AJ.clear();const k=firma(code34,RR),list=out.get(k);if(!list)return;
    list.push(keep36(record(RR,info)));for(const s of saved.get(engine+k)||[])list.push(keep36(record(RR,info,s)))
   };
   try{backtest()}catch(e){errors++;unavailable.push(code34+" "+season+" "+version34()+" "+String(e))}
   for(const [k,m] of real)if(m.s===season){
    const l=out.get(k);
    if(!l.some(x=>x.version===version34()&&x.tipo==="reconstrucción")){
     P=rows.filter(r=>r.t<m.t);CAND=[];l.push(keep36(record(m,null)));for(const s of saved.get(engine+k)||[])l.push(keep36(record(m,null,s)))
    }
   }
   AJ.clear()
  }
  }catch(e){errors++;unavailable.push(code34+" "+version34()+" · cálculo fallido · "+String(e&&e.message||e));fallos36.push({codigo:code34,motor:version34(),motivo:String(e&&e.message||e)})}
 }
 const P36={};SEP36??=Z36.pack(Z36.seg(","));
 const add=(k,p)=>{P36[k]=P36[k]?Z36.cat(P36[k],k==="json"?Z36.cat(SEP36,p):p):p};
 const modo36=job.modo==="registrados"?"registrados":"app";
 for(const [k0,l0] of out){
  // Modalidad: «app» = solo reconstrucciones (lo que muestra la ficha); «registrados» = solo pronósticos guardados antes del partido.
  let l=l0.filter(x=>modo36==="app"?x.tipo==="reconstrucción":x.tipo==="previo registrado");
  if(modo36==="registrados")for(const e of d.engines||job.engines){const v=e===8?"V41 TEST":e>=2?(e===7?"V38 Híbrido adaptativo":V35.names[e]):e===1?"optimizado-34.2":"original-34.2";if(!l.some(x=>x.version===v))unavailable.push("sin pronóstico previo registrado · "+k0+" · "+v)}
  const a=l.filter(x=>x.tipo==="reconstrucción");for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)compare(a[i],a[j]);
  if(a.some(x=>x.estado==="incompleto"))incomplete++;
  for(const x of l){aggregate(x);for(const k in x.out)add(k,x.out[k]);x.out=null}
  processed++;if(processed%10===0)progress()
 }
 progress();
 for(const k in P36)P36[k]=Z36.pack(P36[k]);
 return P36;
}
// V41 TEST 3 · Una fila por selección final de cada funcionalidad, con probabilidad original y modificada, cuota, resultado y origen.
function filas36(m,info,data){
 const out=[],motor=V35.names[motor35],lk=new Map(CAND.map(c=>[c[0],c])),q=quote34;
 const v41=self.V41&&V41.on,dg=info.v41?.colectivo;
 const fila=(producto,pos,c,extra={})=>{if(!c)return;const it=details(c,m,q,opt34,[],"");const a=v41?V41.ajusteDe(c[0]):null;
  out.push({producto,posicion:pos,partido:data.id,competicion:code34,liga:data.liga,motor,fecha:data.fecha,mercado:c[2],seleccion:c[0],linea:it.linea,
   pOriginal:a?a.p0:c[1],pModificada:c[1],cuotaJusta:1/c[1],cuotaReal:it.cuotaReal,origenCuota:it.cuotaReal?it.fuente:"justa teórica",resultado:it.resultado,
   modelo:a?"V41 TEST (colectivo congelado)":motor,mejora:a?(a.aplicado?(/puerta/.test(c[0])?"tiros a puerta colectivos (VAEP)":"remates colectivos (VAEP, xT)"):"respaldo"):"ninguna",
   respaldo:a&&!a.aplicado?a.motivo:(v41&&dg&&dg.respaldo&&/tiros/.test(c[0])?dg.motivo:null),origen:"reconstrucción",alineacion:"no aplica",liquidacion:it.resultado==="pendiente"?"pendiente":"liquidada",...extra})};
 if(info.rey)fila("Apuesta Rey",1,info.rey.c);
 info.t5.forEach((x,i)=>fila("Top 5",i+1,x.c));
 if(self.__sel382){const s={candidatos:CAND.map(c=>[c[0],c[1],c[2],c[4]]),fi:info.FI,od:ODDS?{...ODDS}:null,captura:quote34,rey:info.rey?[info.rey.c[0],info.rey.c[1],info.rey.c[2]]:null,t5:info.t5.map(x=>[x.c[0],x.c[1],x.c[2]])};
  const sel=self.__sel382(s,{...m,code:code34,key:m.key||data.id});
  for(const [k,L] of [["pred","Predicciones"],["alt","Cuotas altas"]])(sel[k]||[]).forEach((x,i)=>{const c=lk.get(x.sel);if(c)fila(L+(x.cat==="mejores"||x.cat==="general"?" · vista general":" · "+x.cat),i+1,c,{cuotaSelector:x.q??null,penalizacion:x.pen??null})});
 }else out.push({producto:"Predicciones y Cuotas altas",error:self.__sel382err||"selector no disponible"});
 if(data.crear&&!data.crear.motivo)for(const md of ["m1","m2"])data.crear[md].sel.forEach((x,i)=>out.push({producto:"Crear apuesta "+md.toUpperCase(),posicion:i+1,partido:data.id,competicion:code34,liga:data.liga,motor,fecha:data.fecha,
  mercado:x.stat||x.tipo,seleccion:x.t,linea:(x.t.match(/(\d+),5/)||[])[0]||null,pOriginal:x.pOriginalV39??(x.tipo==="colectivo"&&v41&&V41.ajusteDe(x.t)?V41.ajusteDe(x.t).p0:x.p),pModificada:x.p,cuotaJusta:1/x.p,cuotaReal:null,origenCuota:"justa teórica",
  resultado:x.resultado,modelo:x.modelo||(x.tipo==="individual"?"V39 individual":motor),mejora:x.ajusteV41&&x.ajusteV41!=="sin cambio"?x.ajusteV41:(x.tipo==="colectivo"&&v41&&V41.ajusteDe(x.t)?.aplicado?(/puerta/.test(x.t)?"tiros a puerta colectivos (VAEP)":"remates colectivos (VAEP, xT)"):"ninguna"),respaldo:x.ajusteV41&&/respaldo/.test(x.ajusteV41)?x.ajusteV41:null,
  origen:"reconstrucción",alineacion:data.crear.alineacion,liquidacion:x.resultado==="sin dato"?"sin datos":x.resultado==="anulada"?"anulada":"liquidada"}));
 return out;
}
const fallos36=[];
function finish(){
 for(const [key,a] of sums){let sum=0,peak=0;if(!moves.has(key)){a.maxCaida=null;continue}for(const [,r] of moves.get(key).sort((a,b)=>a[0].localeCompare(b[0]))){sum+=r;peak=Math.max(peak,sum);a.maxCaida=Math.max(a.maxCaida,peak-sum)}}
 const resumen=Array.from(sums.values(),({sp,bs,ll,pico,lastId,...a})=>{
  const n=a.aciertos+a.fallos;return {...a,beneficio:a.conCuota?a.beneficio:null,acierto:n?a.aciertos/n:null,probabilidadMedia:n?sp/n:null,brier:n?bs/n:null,logLoss:n?ll/n:null,roi:a.conCuota?a.beneficio/a.conCuota:null}
 });
 const comparativa=Object.values(paired);
 const info={cobertura:cobertura36,fallosExportacion:fallos36,historialV38:(job.engines||[]).includes(7)?V38.estado():null,generado:iso(Date.now()),partidos:processed,incompletos:incomplete,errores:errors,avisos:unavailable,desde:job.since?isoLocal(job.since):null,ligas:job.codes,formatoMercados:"familia/mercado: [probabilidad, resultado 0/1/null]; Oi equivale a más de i+0,5",todosCandidatos:job.full,criterio:"Seis motores con mínimo de 1,20 sobre la cuota real previa o, si falta, la justa exacta. VE informativo. Solo datos de fechas anteriores. ROI por unidad. Los previos van separados. Las diferencias comparan posiciones liquidadas."};
 let out;
 if(job.fmt==="JSON")out={tail:'],"informe":'+JSON.stringify({info,resumen,comparativa,diferencias:diff})+'}'};
 else out={texts:[["resumen.csv",csvText(resumen)],["diferencias.csv",csvText(diff.length?diff:[{estado:"Sin diferencias evaluables"}])],["comparativa.csv",csvText(comparativa.length?comparativa:[{estado:"Sin pares evaluables"}])],["control.csv",csvText([info])],["cobertura.csv",csvText(cov36rows())]]};
 postMessage({final:true,...out,info,totals:resumen.filter(a=>a.dimension==="total"&&a.tipo==="reconstrucción")})
}
V35.setProgress(p=>postMessage({phase:code34+" · "+version34()+" · entrenando "+p.liga+" · "+p.partidosEntrenados+" partidos"}));
const transfer36=p=>Object.values(p).map(x=>x.d[0].buffer);

// V37.4 · pronósticos previos automáticos: la misma ficha que vería el usuario antes del inicio, calculada aquí para no bloquear la interfaz.
// Copiar el marcador ya calculado para poder leer el resumen sin ejecutar el motor.
function marcador46(info){
 let mejor=null;
 for(let h=0;h<6;h++)for(let a=0;a<6;a++){
  const p=info.MF?.[h]?.[a];
  if(Number.isFinite(p)&&(!mejor||p>mejor[0]))mejor=[p,h+"-"+a];
 }
 return mejor;
}
function previas37(d){
 const out=[],saved={code34,motor35,opt34,ref33,hook34,P,sAct,seleccion,statsOnly34,quote34,ODDS,RR,SIL,target34,CAND,BT};
 try{
  code34=d.code;motor35=d.motor;opt34=d.motor!==0;ref33=false;
  offers34.clear();fixed34.clear();for(const q of d.quotes)offers34.set(q.key,q);for(const f of d.fixed||[])fixed34.set(f.key,f);
  const rows=d.rows.slice().sort((a,b)=>a.t-b.t);BT=null;
  for(const m of d.fixtures){
   try{
    sAct=m.s;P=rows.filter(r=>r.t<m.t);if(P.length<30){out.push({key:m.key,motivo:"historial insuficiente"});continue}
    hook34=null;target34=null;SIL=false;
    try{backtest()}catch{BT=null}
    seleccion=m;statsOnly34=false;inputs34(m.key,instante(m));if(!quote34)ODDS=m.od||null;
    RR=null;let info=null;hook34=x=>{info=x};SIL=true;CAND=[];
    analizaCore(m.h,m.a,null);
    if(!info){out.push({key:m.key,motivo:"sin cálculo"});continue}
    const rec=x=>[x[0],x[1],x[2]];
    out.push({key:m.key,s:{at:Date.now(),motor:V35.names[d.motor],parametros:info.prediction?.trace??null,captura:quote34,candidatos:info.cand.map(x=>[...rec(x),x[4]]),v41:info.v41||null,od:ODDS?{...ODDS}:null,sa:sAct,
     marcador:marcador46(info),fi:info.FI,rey:info.rey?rec(info.rey.c):null,val:info.rey?.val,mo:info.rey?.mo,t5:info.t5.map(x=>rec(x.c)),top:info.top.map(rec),lh:info.lh,la:info.la,nucleo:NUCLEO37},n:P.length});
   }catch(e){out.push({key:m.key,motivo:"error: "+String(e&&e.message||e)})}
  }
 }finally{({code34,motor35,opt34,ref33,hook34,P,sAct,seleccion,statsOnly34,quote34,ODDS,RR,SIL,target34,CAND,BT}=saved)}
 return out;
}
// V38.1 · pestaña Predicciones: para los partidos de hoy sin previa guardada calcula la misma ficha que vería el usuario
// (reconstrucción con los datos anteriores si ya empezó; si ha terminado, también el acierto de cada candidato) y, para las
// previas guardadas de partidos terminados, solo el acierto de cada candidato. No guarda nada ni cambia ningún cálculo.
function pred381(d){
 const out=[],saved={code34,motor35,opt34,ref33,hook34,P,sAct,seleccion,statsOnly34,quote34,ODDS,RR,SIL,target34,CAND,BT};
 try{
  code34=d.code;motor35=d.motor;opt34=d.motor!==0;ref33=false;
  offers34.clear();fixed34.clear();for(const q of d.quotes||[])offers34.set(q.key,q);for(const f of d.fixed||[])fixed34.set(f.key,f);
  const rows=d.rows.slice().sort((a,b)=>a.t-b.t),rec=x=>[x[0],x[1],x[2]];
  for(const m of d.items){
   try{
    sAct=m.real?.s??m.s;P=rows.filter(r=>r.t<m.t);if(P.length<30){out.push({key:m.key,motivo:"historial insuficiente"});continue}
    hook34=null;target34=null;SIL=false;BT=null;
    if(m.modo==="reconstruir")try{backtest()}catch{BT=null}
    seleccion=m;statsOnly34=true;quote34=null;ODDS=null;
    if(m.modo==="reconstruir")inputs34(m.key,instante(m));
    RR=null;let info=null;hook34=x=>{info=x};SIL=true;CAND=[];target34=m.real||null;
    try{analizaCore(m.h,m.a,m.real?{t:m.t}:{...m,ok:false})}finally{target34=null}
    if(!info){out.push({key:m.key,motivo:"sin cálculo"});continue}
    const ev=m.real?info.cand.map(x=>[x[0],x[3]]):null;
    if(m.modo==="evaluar"){out.push({key:m.key,ev});continue}
    out.push({key:m.key,ev,s:{at:Date.now(),motor:V35.names[d.motor],captura:quote34,candidatos:info.cand.map(x=>[...rec(x),x[4]]),v41:info.v41||null,sa:sAct,
     fi:info.FI,rey:info.rey?rec(info.rey.c):null,t5:info.t5.map(x=>rec(x.c)),lh:info.lh,la:info.la,nucleo:NUCLEO37,reconstruccion:true}});
   }catch(e){out.push({key:m.key,motivo:"error: "+String(e&&e.message||e)})}
  }
 }finally{({code34,motor35,opt34,ref33,hook34,P,sAct,seleccion,statsOnly34,quote34,ODDS,RR,SIL,target34,CAND,BT}=saved)}
 return out;
}
// V38 · historial base: predicción del motor base (V37 Híbrido DC, sin ajustes V38) de cada partido jugado, con solo los datos
// anteriores a su inicio. De aquí salen los ajustes adaptativos AH, C y la combinación DTS-F (los mismos cálculos del laboratorio).
function registroBase38(m,info,rows){
 const params=parameters35(info,m),mc=markets35(info,m,params),comp=componentes36(params.componentes,6)||{};
 const r={id:firma(code34,m),c:code34,f:isoLocal(m.t),t:m.t,g:null,T:null,S:null,F:null,fm:null,fc:0,fo:null,fd:null,v:V38.VERSION};
 if(mc["G/H0"]&&mc["G/H0"][1]!=null){const s=(L,i)=>[0,1,2].reduce((x,j)=>x+mc["G/"+L+j][i],0);r.g=[s("H",0),s("A",0),s("H",1),s("A",1)]}
 for(const k of ["T","S","F"]){
  const lado=L=>{const ks=Object.keys(mc).filter(x=>x.startsWith(k+"/"+L+"_")).sort((a,b)=>parseFloat(a.split("_")[1])-parseFloat(b.split("_")[1]));
   if(!ks.length||ks.some(x=>mc[x][1]==null))return null;
   const ls=ks.map(x=>parseFloat(x.split("_")[1])),paso=ls[1]-ls[0];
   return [0,1].map(i=>ls[0]-0.5+paso*ks.reduce((z,x)=>z+mc[x][i],0))};
  const a=lado("Local"),b=lado("Visita");if(a&&b)r[k]=[a[0],a[1],b[0],b[1]];
 }
 const fF=params.componentes.F;if(fF?.mu)r.fm=[fF.mu[0],fF.mu[1]];
 r.fc=comp.F?.componente==="IntegralFD"?1:0;
 if(Number.isFinite(m.hf)&&Number.isFinite(m.af))r.fo=[m.hf,m.af];
 r.fd=V38.dinamicaF(code34,rows,m.t,m.s,m.h,m.a);
 r.sg=V38.firmaObs(m); // si cambian los datos observados del propio partido, el registro se recalcula
 return r;
}
function base38(d){
 const out=[],saved={code34,motor35,opt34,ref33,hook34,P,sAct,seleccion,statsOnly34,quote34,ODDS,RR,SIL,target34,CAND,BT,job};
 try{
  job={pool:d.pool||{},full:false,since:Infinity,engines:[6]};
  code34=d.code;motor35=6;opt34=true;ref33=false;offers34.clear();fixed34.clear();AJ.clear();
  const rows=d.rows.slice().sort((a,b)=>a.t-b.t),quiero=new Set(d.ids);let n=0;
  for(const m of rows){
   const id=firma(code34,m);if(!quiero.has(id))continue;
   P=rows.filter(r=>r.t<m.t);
   if(P.length<30){out.push({id,c:code34,f:isoLocal(m.t),t:m.t,sin:"historial insuficiente",v:V38.VERSION,sg:V38.firmaObs(m)});continue}
   sAct=m.s;BT=null;statsOnly34=true;ODDS=null;quote34=null;RR=null;CAND=[];
   let info=null;hook34=x=>{info=x};SIL=true;target34=m;
   try{analizaCore(m.h,m.a,{t:m.t})}catch(e){info=null}finally{target34=null;SIL=false;RR=null}
   if(AJ.size>200)AJ.clear();
   out.push(info?registroBase38(m,info,rows):{id,c:code34,f:isoLocal(m.t),t:m.t,sin:"sin cálculo",v:V38.VERSION,sg:V38.firmaObs(m)});
   if(++n%25===0)postMessage({base38progreso:true,code:d.code,hechos:n,total:quiero.size});
  }
 }finally{({code34,motor35,opt34,ref33,hook34,P,sAct,seleccion,statsOnly34,quote34,ODDS,RR,SIL,target34,CAND,BT,job}=saved);AJ.clear()}
 return out;
}
self.onmessage=({data:d})=>{
 try{
  if(d&&d.arb21)self.ARB21MAP=d.arb21; // R23 4131: factores del árbitro designado
  if(!self.__arb21pm){self.__arb21pm=true;const pm_=self.postMessage.bind(self);self.postMessage=(m_,...r_)=>{const L=self.ARB21LOG;if(L&&Object.keys(L).length&&m_&&typeof m_==="object"&&!Array.isArray(m_)){self.ARB21LOG={};m_={...m_,arb21log:L}}return pm_(m_,...r_)}} // R25 4133
  if(self.V41){if(d.v41)V41.desdeMensaje(d.v41);else if(d.previa||d.pred381||d.base38)V41.on=false} // V41 TEST: datos y estado del motor de la app
  // V41: Crear apuesta en la exportación (alineación estimada); se preparan una vez los datos de jugadores
  if(d.init&&!d.__sel382&&typeof fetch==="function"){ // V41 TEST 3: Predicciones y Cuotas altas en la exportación con el código de la app
   fetch("index.html",{cache:"no-cache"}).then(r=>r.text()).then(h=>{
    const sl=(a,b)=>{const i=h.indexOf(a),j=h.indexOf(b,i);if(i<0||j<0)throw Error("ancla "+a);return h.slice(i,j)};
    const code=sl('function fecha(s)','// bet365 ES')+"\n"+sl('const CATS381=','const PRED381=')+"\n"+sl('function cat381(','function hoy381(')+"\n"+sl('function cuota381(','// ---- historial propio')+"\nconst PRED381={motor:7};var DIN392=self.DIN392||{};self.__sel382=(s,m)=>({pred:vivo382({s,m},SEC382.pred),alt:vivo382({s,m},SEC382.alt)});";
    importScripts(URL.createObjectURL(new Blob([code],{type:"text/javascript"})));
   }).catch(e=>{self.__sel382err=String(e&&e.message||e)}).finally(()=>self.onmessage({data:{...d,__sel382:true}}));return}
  if(d.init&&d.crear41&&!d.crear41.listo){V41.cargaHist(d.crear41.hist);V41.cargaPos(d.crear41.pos);V41.cargaJug(d.crear41.jug);delete d.crear41.hist;delete d.crear41.pos;delete d.crear41.jug;
   V39APP.init({disco:async()=>null});V39APP.listo().then(()=>{self.__crear41=true;self.onmessage({data:{...d,crear41:{...d.crear41,listo:true}}})}).catch(e=>postMessage({fatal:"Crear apuesta: "+e}));if(!d.crear41.listo)return}
  if(d.hist38)V38.cargar(d.hist38); // historial V38 que usa la ficha: la exportación y las previas calculan con el mismo
  if(d.base38){postMessage({base38:base38(d),code:d.code,id:d.id});return}
  if(d.pred381){job={pool:d.pool||{},full:false,since:Infinity,engines:[d.motor]};postMessage({pred381:pred381(d),code:d.code,id:d.id});return}
  if(d.previa){job={pool:d.pool||{},full:false,since:Infinity,engines:[d.motor]};postMessage({previa:previas37(d),code:d.code,id:d.id})}
  else if(d.init){job=d;unavailable=[];postMessage({ready:true})}
  else if(d.final){
   const st=d.state;sums=new Map(st.sums);moves=new Map(st.moves);diff=st.diff;
   for(const k of Object.keys(paired))delete paired[k];Object.assign(paired,st.paired);
   for(const k of Object.keys(cobertura36))delete cobertura36[k];Object.assign(cobertura36,st.cobertura);
   processed=st.processed;incomplete=st.incomplete;errors=st.errors;unavailable=st.avisos;fallos36.length=0;fallos36.push(...st.fallos);
   finish();
  }else{
   const parts=runLeague(d);
   postMessage({done:d.code,parts,header,heads:HEAD36,agg:{cumulative:true,sums:[...sums],moves:[...moves],paired:{...paired},diff,cobertura:cobertura36,processed,incomplete,errors,avisos:unavailable,fallos:fallos36.splice(0)}},transfer36(parts));
  }
 }catch(e){postMessage({fatal:String(e&&e.message||e)})}
};
