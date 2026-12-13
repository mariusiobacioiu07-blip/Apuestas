importScripts("ajustes35.js","motores35.js?v=370","pako_deflate.min.js","zip36.js?v=363");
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
const min342=1.20;
const priceOrFair34=(p,q)=>Number.isFinite(q)&&q>1?q:(p>0&&p<=1?1/p:null);
const valid34=(p,q)=>priceOrFair34(p,q)>=min342;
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
function permit34(c,H,A){return ref33||valid34(c[1],price34(c,H,A))}
function inputs34(key,t){
 let q=offers34.get(key),s=fixed34.get(key),fd=offers34.get(key+"|fd");
 const ok=x=>x&&x.at<t&&x.at<x.kick&&Math.abs(x.kick-t)<=15*60000;
 quote34=ok(q)?q:null;
 if(ok(fd)){
  const combined={...fd,prices:{...fd.prices},origen:{}};
  for(const key of Object.keys(fd.prices))combined.origen[key]={at:fd.at,source:fd.source};
  if(quote34){Object.assign(combined.prices,quote34.prices);combined.at=Math.max(fd.at,quote34.at);
   for(const key of Object.keys(quote34.prices))combined.origen[key]={at:quote34.at,source:quote34.source,updated:quote34.updated}}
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
let REYSIL=null; // apuesta rey elegida por analizaCore en modo silencioso (la usa el backtest)
function btHasta(B,t){ // el historial tal como estaba antes de un partido (para reabrir partidos pasados)
 const picks=B.picks.filter(x=>x.t<t),rl=B.reyList.filter(x=>x.t<t),REY={n:rl.length,ok:rl.filter(x=>x.o).length,sp:rl.reduce((a,x)=>a+x.p,0)};
 return{...B,picks,reyList:rl,rey:REY,nP:B.ms.filter(x=>x.t<t&&x.us).length}}
function backtest(){ // repite cada partido jugado de la temporada con solo los datos anteriores, con la misma lógica que la ficha
 const clave=version34()+"|"+sAct+"|"+$("liga").value+"|"+P.length+"|"+(P.length?P[P.length-1].t:0);
 if(BT&&BT.clave===clave)return BT;
 const ALL=P,picks=[],bins={},REY={n:0,ok:0,sp:0},reyList=[],reyNo=[],ms=[];let nP=0;
 const BTc={clave:"parcial",picks,bins,nP:0,rey:REY,reyList,reyNo,ms},ODDS0=ODDS,q0=quote34,prev34=statsOnly34;statsOnly34=true;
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
 }finally{ODDS=ODDS0;quote34=q0;statsOnly34=prev34}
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
const lineas=(m,n=2)=>{const b=Math.round(m),o=[];for(let k=-n;k<n+1;k++){const l=b+k+0.5;if(l>0)o.push(l)}return o};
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
function bloqueOU(nombre,m,d,n=2,val,soloCerca=1.6,extra=null,pmf=null){return cabOU+lineas(m,n).map(l=>{
 const p=cal(pmf?V35.tail(pmf,l):masDe(l,m,d),CAT),g25=nombre==="goles"&&l===2.5;
 const vO=val&&(r=>superaLinea(val(r),l,extra?extra(r):0));
 const vU=val&&(r=>{const o=vO(r);return o==null?null:!o});
 const o=evalua(vO);
 if(job?.full&&target34&&target34.t>=job.since)displayLines35.push({nombre,linea:l,p,evalua:vO,candidata:Math.abs(l-m)<=soloCerca});
 if(Math.abs(l-m)<=soloCerca)CAND.push([`Más de ${coma(l)} ${nombre}`,p,CAT,o,g25?"O25":null,vO],[`Menos de ${coma(l)} ${nombre}`,1-p,CAT,o==null?null:!o,g25?"U25":null,vU]);
 return filaOU(l,p,o)}).join("")}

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
function mercado33(t,id,h,a){
 if(["1","X","2"].includes(id))return "1X2|"+id;
 if(["1X","12","X2"].includes(id))return "Doble oportunidad|"+id;
 if(t==="Ambos marcan: sí")return "Ambos marcan|Sí";
 if(t==="Ambos marcan: no")return "Ambos marcan|No";
 const total=/^(Más|Menos) de (\d+,5) goles$/.exec(t);
 if(total)return "Goles "+total[2]+"|"+total[1];
 for(const [equipo,lado,otro] of [[h,"local","visitante"],[a,"visitante","local"]]){
  const inicio=equipo+" marca más de ";
  if(t.startsWith(inicio)&&/^\d+,5$/.test(t.slice(inicio.length)))return "Goles "+lado+" "+t.slice(inicio.length)+"|Más";
  if(t===equipo+" deja la portería a cero")return "Goles "+otro+" 0,5|Menos";
 }
 return "";
}
function etiqueta33(t,id,h,a){
 const k=mercado33(t,id,h,a);
 return k?`<span class="oferta33" data-oferta="${esc(k)}" hidden></span>`:""
}
function analizaCore(H,A,pasado){PAS=!!pasado;
 const res=$("res");CAND=[];displayLines35=[];
 if(H===A){if(SIL)return;res.innerHTML=`<div class="card">Elige dos equipos distintos.</div>`;return}
 const C=clasificacion(),pos=e=>C.pos[e]?C.pos[e]+"º":"–",eH=esc(H),eA=esc(A);
 const h2h=P.filter(r=>(r.h===H&&r.a===A)||(r.h===A&&r.a===H)).slice(-6);
 const wH=h2h.length/(h2h.length+12);
 const esper=(m,kh,ka)=>esperP(m,H,A,kh,ka);
 const mg=ajustar("hg","ag");
 if(!mg){if(SIL)return;res.innerHTML=`<div class="card">Hacen falta al menos 30 partidos jugados. Carga también la temporada anterior.</div>`;return}
 const baseGoals=esper(mg,"hg","ag"),fixture=target34||pasado;
 const prediction=forecast35($("liga").value,fixture?.t??Date.now(),fixture?.s??sAct,H,A,baseGoals);
 if(prediction&&!prediction.goals&&motor35<5){if(target34)missingModels35.set(version34()+"|"+firma(code34,target34),prediction.trace);if(!SIL)res.innerHTML=card(V35.names[motor35],"","Datos previos insuficientes para el motor seleccionado.");return}
 const pg=prediction?.goals?prediction:null; // familia de goles avanzada; si no, K12 completo
 const [lh,la]=pg?.goals||baseGoals;
 const m1=ajustar("hh","ha"),m2=ajustar("h2","a2");
 // reparto de goles entre las dos partes (si hay datos), manteniendo el total
 let s1h=0.45,s1a=0.45;
 if(m1&&m2){const[a1,b1]=esper(m1,"hh","ha"),[a2,b2]=esper(m2,"h2","a2");s1h=a1/(a1+a2);s1a=b1/(b1+b2)}
 if(pg){s1h=Math.min(.95,Math.max(.05,s1h));s1a=Math.min(.95,Math.max(.05,s1a))}
 const L1=[lh*s1h,la*s1a],L2=[lh*(1-s1h),la*(1-s1a)];
 const N=pg?12:9,mat=(x,y)=>{const M=[];let s=0;for(let i=0;i<N;i++){M[i]=[];for(let j=0;j<N;j++){M[i][j]=pois(i,x)*pois(j,y);s+=M[i][j]}}for(const f of M)for(let j=0;j<N;j++)f[j]/=s;return M};
 const MF=mat(lh,la),M1=mat(...L1),M2=mat(...L2);
 // V37: corrección Dixon-Coles sobre la matriz final cuando los goles vienen del respaldo Dixon-Coles
 if(pg?.dcRho){const r=pg.dcRho;MF[0][0]*=1-lh*la*r;MF[0][1]*=1+lh*r;MF[1][0]*=1+la*r;MF[1][1]*=1-r;let z=0;for(const f of MF)for(const v of f)z+=v;for(const f of MF)for(let j=0;j<N;j++)f[j]/=z}
 const res3=M=>{let a=0,b=0,c=0,bt=0;for(let i=0;i<N;i++)for(let j=0;j<N;j++){const p=M[i][j];if(i>j)a+=p;else if(i===j)b+=p;else c+=p;if(i&&j)bt+=p}return{a,b,c,bt}};
 const totals35=M=>{const p=Array(2*N-1).fill(0);M.forEach((row,i)=>row.forEach((v,j)=>p[i+j]+=v));return p};
 const totG=pg?totals35(MF):null,totH=pg?totals35(M1):null,totJ=pg?totals35(M2):null;
 const sideG=pg?[V35.poisson(lh,N),V35.poisson(la,N)]:null;
 const F=res3(MF),R1=res3(M1),R2=res3(M2);
 const sc=[];for(let i=0;i<6;i++)for(let j=0;j<6;j++)sc.push([MF[i][j],i+"-"+j]);sc.sort((x,y)=>y[0]-x[0]);
 // descanso/final y parte con más goles
 const HF={};let mas1=0,igu=0,mas2=0;const r_=(x,y)=>x>y?"1":x<y?"2":"X";
 for(let a=0;a<N;a++)for(let b=0;b<N;b++){const p1=M1[a][b];if(!pg&&p1<1e-7)continue;for(let c=0;c<N;c++)for(let d=0;d<N;d++){const p=p1*M2[c][d];if(!pg&&p<1e-9)continue;
  const k=r_(a,b)+"/"+r_(a+c,b+d);HF[k]=(HF[k]||0)+p;if(a+b>c+d)mas1+=p;else if(a+b===c+d)igu+=p;else mas2+=p}}
 const nm={"1":H,"X":"Empate","2":A};

 /* --- GOLES --- */
 let g=card("Resultado final",`Marcadores más probables: ${sc.slice(0,5).map(([p,t])=>`${t} (${pct(p)})`).join(" · ")}`,
  cab+(CAT="Resultado (1X2 y doble oportunidad)",add(`Gana ${H}`,F.a,r=>r.hg>r.ag,"1")+add("Empate",F.b,r=>r.hg===r.ag,"X")+add(`Gana ${A}`,F.c,r=>r.hg<r.ag,"2")+add(`${H} o empate (1X)`,F.a+F.b,r=>r.hg>=r.ag,"1X")+add(`${A} o empate (X2)`,F.b+F.c,r=>r.hg<=r.ag,"X2")+add(`Gana cualquiera (12)`,F.a+F.c,r=>r.hg!==r.ag,"12"))
  +(CAT="Ambos marcan",add("Ambos marcan: sí",F.bt,r=>r.hg>0&&r.ag>0)+add("Ambos marcan: no",1-F.bt,r=>!(r.hg>0&&r.ag>0))));
 g+=card("Goles totales",`Esperados: ${(lh+la).toFixed(2)}`,(CAT="Goles totales",bloqueOU("goles",lh+la,1,2,r=>r.hg+r.ag,undefined,null,totG)));
 g+=card("Goles de cada equipo",`Esperados: ${eH} ${lh.toFixed(2)} · ${eA} ${la.toFixed(2)}`,
  cab+(CAT="Goles de cada equipo",[[H,lh,"hg"],[A,la,"ag"]].map(([e,m,k])=>[0.5,1.5,2.5].map(l=>add(`${e} marca más de ${coma(l)}`,(pg?V35.tail(sideG[k==="hg"?0:1],l):masDe(l,m,1)),r=>r[k]>l)).join("")).join("")
  +add(`${H} deja la portería a cero`,(pg?sideG[1][0]:pois(0,la)),r=>r.ag===0)+add(`${A} deja la portería a cero`,(pg?sideG[0][0]:pois(0,lh)),r=>r.hg===0)));
 const tieneHT=!!(m1&&m2);
 g+=card("1ª parte",tieneHT?`Goles esperados: ${(L1[0]+L1[1]).toFixed(2)}`:"Esta liga no trae goles al descanso: se usa el reparto típico (45 % en la 1ª parte).",
  (CAT="Goles por partes",cab+add(`1ª parte: gana ${H}`,R1.a,r=>sinNaN(r.hh,r.ha)?null:r.hh>r.ha)+add("1ª parte: empate",R1.b,r=>sinNaN(r.hh,r.ha)?null:r.hh===r.ha)+add(`1ª parte: gana ${A}`,R1.c,r=>sinNaN(r.hh,r.ha)?null:r.hh<r.ha)+add("1ª parte: ambos marcan",R1.bt,r=>sinNaN(r.hh,r.ha)?null:r.hh>0&&r.ha>0)+bloqueOU("goles en la 1ª parte",L1[0]+L1[1],1,1,r=>r.hh+r.ha,Math.max(0,L1[0]+L1[1]-0.6),null,totH)));
 g+=card("2ª parte",tieneHT?`Goles esperados: ${(L2[0]+L2[1]).toFixed(2)}`:"",
  (CAT="Goles por partes",cab+add(`2ª parte: gana ${H}`,R2.a,r=>sinNaN(r.h2,r.a2)?null:r.h2>r.a2)+add("2ª parte: empate",R2.b,r=>sinNaN(r.h2,r.a2)?null:r.h2===r.a2)+add(`2ª parte: gana ${A}`,R2.c,r=>sinNaN(r.h2,r.a2)?null:r.h2<r.a2)+add("2ª parte: ambos marcan",R2.bt,r=>sinNaN(r.h2,r.a2)?null:r.h2>0&&r.a2>0)+bloqueOU("goles en la 2ª parte",L2[0]+L2[1],1,1,r=>r.h2+r.a2,Math.max(0,L2[0]+L2[1]-0.6),null,totJ)));
 const g1=r=>r.hh+r.ha,g2=r=>r.h2+r.a2,okH=r=>!sinNaN(r.hh,r.ha);
 g+=card("Parte con más goles","",cab+add("Más goles en la 1ª parte",mas1,r=>okH(r)?g1(r)>g2(r):null)+add("Las dos partes igual",igu,r=>okH(r)?g1(r)===g2(r):null)+add("Más goles en la 2ª parte",mas2,r=>okH(r)?g1(r)<g2(r):null));
 CAT="Descanso / final";
 g+=card("Descanso / final","Quién gana al descanso y quién al final.",cab+Object.entries(HF).sort((a,b)=>b[1]-a[1]).map(([k,p])=>{const[x,y]=k.split("/");return add(`${nm[x]} / ${nm[y]}`,p,r=>okH(r)?r_(r.hh,r.ha)===x&&r_(r.hg,r.ag)===y:null)}).join(""));

 /* --- CÓRNERS, TARJETAS, TIROS, FALTAS --- */
 const sinDatos=q=>card(q,"","<p class='sub' style='margin:0'>Esta liga no trae este dato en la fuente gratuita.</p>");
 const posibleDoble=LIGAS_DOBLE_INCIERTA.has($("liga").value);
 const bloqueStat=(titulo,nombre,kh,ka,extra)=>{const m=ajustar(kh,ka);if(!m)return sinDatos(titulo);
  const family={hc:"C",hk:"K",th:"T",ph:"S",hf:"F"}[kh],dist=prediction?.stats[family];
  if(motor35===2||motor35===3){if(!dist)return sinDatos(titulo)}
  const [x,y]=dist?.mu||esper(m,kh,ka),[w1,e,w2]=dist?.cmp||compara(x,y,m.dEq);
  const dudas=kh==="hk"&&posibleDoble;
  const comparar=signo=>r=>comparaRecuento(r,kh,ka,signo,dudas);
  let h=card(`${titulo}: total del partido`,`Esperados: ${eH} ${x.toFixed(1)} + ${eA} ${y.toFixed(1)} = <b>${(x+y).toFixed(1)}</b>`,(CAT=titulo,bloqueOU(nombre,x+y,m.disp,2,r=>r[kh]+r[ka],undefined,dudas?r=>r.hr+r.ar:null,dist?.total)));
  h+=card(`${titulo} de cada equipo`,"",[[H,x],[A,y]].map(([eq,mm])=>`<p style="margin:10px 0 2px"><b>${esc(eq)}</b> <span class="dim">esperados ${mm.toFixed(1)}</span></p>`+bloqueOU(`${nombre} ${eq}`,mm,m.dEq,1,r=>r[eq===H?kh:ka],undefined,dudas?r=>r[eq===H?"hr":"ar"]:null,dist?.side[eq===H?0:1])).join(""));
  h+=card(`¿Quién tendrá más ${nombre}?`,"",cab+add(`Más ${nombre}: ${H}`,w1,comparar(1))+add(`Mismos ${nombre}`,e,comparar(0))+add(`Más ${nombre}: ${A}`,w2,comparar(-1)));
  return h+(extra||"")};
 // Filtrar ANTES de formar CAND. La ficha y la prueba histórica usan este mismo bloque.
 const mercados=mercadosLiga($("liga").value);
 const co=mercados.corners&&ajustar("hc","ac")
  ?`<div class="warn">La fuente no separa los córners por mitades.</div>`+bloqueStat("Córners","córners","hc","ac"):"";
 const ta=mercados.tarjetas&&ajustar("hk","ak")
  ?bloqueStat("Tarjetas","tarjetas","hk","ak")+`<p class="mute">Cada amarilla computable suma 1 y cada roja suma 2. La segunda amarilla no se suma. El cálculo usa los totales del CSV.${posibleDoble?" En esta liga puede faltar la primera amarilla de una expulsión. Las medias pueden quedar por debajo del recuento real. Si la diferencia cambia el acierto, la app deja esa línea sin evaluar.":""}</p>`:"";
 const ti=bloqueStat("Tiros a puerta","tiros a puerta","ph","pa")+bloqueStat("Tiros totales","tiros","th","ta");
 const fa=mercados.faltas&&ajustar("hf","af")?bloqueStat("Faltas","faltas","hf","af"):"";

 /* --- EQUIPOS --- */
 const filasEq=()=>{const a=statsEquipo(H,VEN==="todo"?"todo":"casa"),b=statsEquipo(A,VEN==="todo"?"todo":"fuera");
  const f=(x,d=2)=>isNaN(x)?"–":x.toFixed(d),p=x=>isNaN(x)?"–":Math.round(x*100)+" %";
  const R=[["Partidos",a.n,b.n],["Puntos por partido",f(a.pts),f(b.pts)],["Goles a favor",f(a.gf),f(b.gf)],["Goles en contra",f(a.gc),f(b.gc)],["Más de 2,5 goles",p(a.o25),p(b.o25)],["Ambos marcan",p(a.btts),p(b.btts)],["Portería a cero",p(a.cs),p(b.cs)],["No marca",p(a.fts),p(b.fts)],["Goles en 1ª parte (partido)",f(a.g1),f(b.g1)],["Córners a favor",f(a.cf,1),f(b.cf,1)],["Córners en contra",f(a.cc,1),f(b.cc,1)],["Partidos con +9,5 córners",p(a.c95),p(b.c95)],["Tarjetas propias",f(a.kf,1),f(b.kf,1)],["Tarjetas del rival",f(a.kc,1),f(b.kc,1)],["Tiros a puerta a favor",f(a.pf,1),f(b.pf,1)],["Tiros a puerta en contra",f(a.pc,1),f(b.pc,1)]];
  return`<table><thead><tr><th>Media por partido</th><th>${eH}</th><th>${eA}</th></tr></thead><tbody>${R.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</tbody></table>`};
 const tarjetasForma=(r,local)=>{
  const v=local?r.hk:r.ak,rojas=local?r.hr:r.ar;
  return posibleDoble&&rojas?`(${v}–${v+rojas})`:String(v);
 };
 const forma=e=>{const R=P.filter(r=>r.h===e||r.a===e).slice(-6).reverse();
  return`<ul class="lst">${R.map(r=>{const c=r.h===e,gf=c?r.hg:r.ag,gc=c?r.ag:r.hg,riv=c?r.a:r.h,x=gf>gc?"G":gf<gc?"P":"E";
  return`<li><span class="r ${x}">${x}</span><span>${c?"Casa":"Fuera"} vs ${esc(riv)} <span class="dim">(${pos(riv)}) ${dstr(r.t)}${!mercados.corners||isNaN(r.hc)?"":` · córners ${c?r.hc:r.ac}-${c?r.ac:r.hc}`}${!mercados.tarjetas||sinNaN(r.hk,r.ak)?"":` · tarjetas ${tarjetasForma(r,c)}-${tarjetasForma(r,!c)}`}</span></span><span class="sc">${gf}-${gc}</span></li>`}).join("")}</ul>`};
 const hA=P.filter(r=>(r.h===H&&r.a===A)||(r.h===A&&r.a===H)),hn=hA.length;
 const hp=f=>hn?Math.round(hA.filter(f).length/hn*100)+" %":"–",gH=r=>r.h===H?r.hg:r.ag,gA=r=>r.h===H?r.ag:r.hg;
 const caja=(v,t,sub)=>`<div class="hb"><b>${v}</b><span>${t}</span>${sub?`<small>${sub}</small>`:""}</div>`;
 const h2hBox=hn?`<div class="hgrid">${caja(hA.filter(r=>gH(r)>gA(r)).length,`victorias ${eH}`)}${caja(hA.filter(r=>r.hg===r.ag).length,"empates")}${caja(hA.filter(r=>gH(r)<gA(r)).length,`victorias ${eA}`)}
  ${caja(hp(r=>r.hg+r.ag>1.5),"más de 1,5")}${caja(hp(r=>r.hg+r.ag>2.5),"más de 2,5")}${caja(hp(r=>r.hg+r.ag>3.5),"más de 3,5")}
  ${caja(hp(r=>r.hg>0&&r.ag>0),"ambos marcan")}${caja(hp(r=>gA(r)===0),`portería a cero ${eH}`)}${caja(hp(r=>gH(r)===0),`portería a cero ${eA}`)}</div>`:"";
 const eq=()=>fichaEquipo(H,"casa",pos(H))+fichaEquipo(A,"fuera",pos(A))
  +card("Cara a cara",hn?`${hn} partidos entre ellos en los datos cargados (esta temporada y la anterior). Pesan un ${pct(wH)} en el cálculo: pocos partidos dicen poco.`:"No se han enfrentado en los datos cargados (esta temporada y la anterior).",
   h2hBox+`<ul class="lst">${h2h.slice().reverse().map(r=>`<li><span class="dim">${dstr(r.t)}</span><span>${esc(r.h)} – ${esc(r.a)}${!mercados.corners||isNaN(r.hc)?"":` <span class="dim">· córners ${r.hc}-${r.ac}</span>`}</span><span class="sc">${r.hg}-${r.ag}</span></li>`).join("")}</ul>`)
  +card("Forma reciente","Entre paréntesis, la posición actual del rival.",`<div class="grid2"><div><p style="margin:8px 0 4px"><b>${eH}</b> <span class="dim">${pos(H)}</span></p>${forma(H)}</div><div><p style="margin:8px 0 4px"><b>${eA}</b> <span class="dim">${pos(A)}</span></p>${forma(A)}</div></div>`);

 /* --- TABLA --- */
 const tabla=card("Clasificación","Temporada actual, con los datos cargados.",`<table><thead><tr><th>Equipo</th><th>PJ</th><th>G-E-P</th><th>Goles</th><th>Pts</th></tr></thead><tbody>${C.L.map((t,i)=>`<tr class="${t.e===H||t.e===A?"me":""}"><td>${i+1}. ${esc(t.e)}</td><td>${t.pj}</td><td>${t.g}-${t.em}-${t.p}</td><td>${t.gf}:${t.gc}</td><td>${t.pt}</td></tr>`).join("")}</tbody></table>`);

 /* --- RESUMEN (reglas fijas) --- */
 const restaurar=([nom,p,cat])=>{const x=CAND.find(r=>r[0]===nom);return x?[nom,p,cat,...x.slice(3)]:[nom,p,cat,null,null,null]};
 const vis=new Set(),top=!SIL&&replay?replay.top.map(restaurar):CAND.filter(([t,p])=>p>=0.62&&p<=0.93&&!vis.has(t)&&vis.add(t)).sort((a,b)=>b[1]-a[1]).slice(0,10);
 const evs=top.filter(x=>x[3]!=null),ac=evs.filter(x=>x[3]).length;
 const fav=F.a>F.c?[H,F.a]:[A,F.c];
 const frase=Math.max(F.a,F.c)<0.42?"Partido igualado: ningún equipo tiene ventaja clara.":`Favorito: ${fav[0]} (${pct(fav[1])}).`;
 const FI=(!SIL&&replay?.fi)||fiab(),et=c=>FI[c]?`<span class="tg ${FI[c].et[1]}">${FI[c].et[0]}</span>`:"";
 const av=avisos(H,A);
 // TOP 5: de más a menos fiable, una por familia de mercado, sin las que pagan casi nada
 const pen=c=>{const f=FI[c];if(!f||f.n<15)return .05;return f.et[0]==="modelo: no fiarse"?1:f.et[0]==="modelo algo optimista"?.03:0};
 const fams={};for(const c of CAND){const[t,p,cat]=c;if(!permit34(c,H,A)||p<.55||p>.9||pen(cat)>=1)continue;const k=cat+"|"+t.replace(/\d+,\d/,"#"),sc=p-pen(cat);if(!fams[k]||fams[k].sc<sc)fams[k]={c,sc}}
 const t5=!SIL&&replay?replay.t5.map(c=>({c:restaurar(c)})):Object.values(fams).sort((a,b)=>b.sc-a.sc).slice(0,5);
 const casaH=P.filter(r=>r.s===sAct&&r.h===H),fueraA=P.filter(r=>r.s===sAct&&r.a===A);
 const cuenta=(R,ev)=>{let n=0,k=0;if(ev)for(const r of R){const v=ev(r);if(v==null)continue;n++;if(v)k++}return[k,n]};
 // rivales de nivel parecido: hasta 3 puestos por encima o por debajo en la clasificación
 const pq=(e,ref)=>C.pos[e]&&C.pos[ref]&&Math.abs(C.pos[e]-C.pos[ref])<=3,rgo=ref=>{const x=C.pos[ref];return x?`puestos ${Math.max(1,x-3)}–${Math.min(C.L.length,x+3)}`:""};
 const casaHs=casaH.filter(r=>pq(r.a,A)),fueraAs=fueraA.filter(r=>pq(r.h,H));
 const eqHist=ev=>{const[k1,n1]=cuenta(casaH,ev),[k2,n2]=cuenta(fueraA,ev);if(!n1&&!n2)return"";
  const[s1,m1]=cuenta(casaHs,ev),[s2,m2]=cuenta(fueraAs,ev);
  return`<div class="t5d eqh">Esta temporada se cumplió en <b>${k1} de ${n1}</b> partidos de ${esc(H)} en casa y en <b>${k2} de ${n2}</b> de ${esc(A)} fuera.
  <br>Solo contra rivales de nivel parecido: <b>${s1} de ${m1}</b> de ${esc(H)} en casa (rivales ${rgo(A)}, como ${esc(A)}) y <b>${s2} de ${m2}</b> de ${esc(A)} fuera (rivales ${rgo(H)}, como ${esc(H)})${m1+m2<6?". <i>Pocos partidos: tómalo con cautela.</i>":"."}</div>`};
 const rango=p=>[1/p,min342];
 // probabilidad del mercado sin margen (cuotas medias de la fuente)
 const MQ=(()=>{if(!ODDS)return null;const q={};if(ODDS["1"]&&ODDS.X&&ODDS["2"]){const s=1/ODDS["1"]+1/ODDS.X+1/ODDS["2"];q["1"]=1/ODDS["1"]/s;q.X=1/ODDS.X/s;q["2"]=1/ODDS["2"]/s;q["1X"]=q["1"]+q.X;q.X2=q.X+q["2"];q["12"]=q["1"]+q["2"]}
  if(ODDS.O25&&ODDS.U25){const s=1/ODDS.O25+1/ODDS.U25;q.O25=1/ODDS.O25/s;q.U25=1/ODDS.U25/s}return Object.keys(q).length?q:null})();
 const mqTxt=(id,p)=>{const q=MQ&&id?MQ[id]:null;if(q==null)return"";const d=Math.round((p-q)*100);return`<div class="t5d">Mercado (sin margen): <b>${pct(q)}</b>${Math.abs(d)>=10?` · <span class="ko"><b>el mercado lo ve muy distinto (${d>0?"+":""}${d} puntos)</b></span>. Suele tener más información (bajas, alineaciones): revisa antes de apostar.`:""}</div>`};
 const contra=(ev,p)=>{const[k1,n1]=cuenta(casaH,ev),[k2,n2]=cuenta(fueraA,ev),n=n1+n2;return n>=8&&(k1+k2)/n<p-.15};
 const fiable=c=>!Object.keys(FI).length||(FI[c]&&FI[c].n>=15&&FI[c].dif>=-3);
 let rey=null;
 for(const {c,sc} of Object.values(fams)){
  const [t,p,cat,o,id,evc]=c;
  if(contra(evc,p)||p<.66||(!opt34&&p>.82)||!fiable(cat))continue;
  if(!rey||sc>rey.s2)rey={c,s2:sc,mo:price34(c,H,A)};
 }
 if(SIL){if(target34){RR=target34;for(const c of CAND)c[3]=evalua(c[5])}if(hook34)hook34({lh,la,t5,rey,FI,H,A,pen,fams,contra,fiable,prediction,pg,N,s1h,s1a,MF,M1,M2,HF,mas1,igu,mas2});REYSIL=rey?{nom:rey.c[0],p:rey.c[1],o:rey.c[3]}:null;return}
 if(replay)rey=replay.rey?{c:restaurar(replay.rey),mo:replay.mo,val:replay.val}:null;
 fija22(H,A,t5,rey,top,FI,lh,la);
 const hist=BT&&BT.rey&&BT.rey.n>=10?`<p class="rh">En simulación histórica la apuesta rey acertó <b>${BT.rey.ok} de ${BT.rey.n}</b> (${pct(BT.rey.ok/BT.rey.n)}; decía de media ${pct(BT.rey.sp/BT.rey.n)}).</p>`:"";
 const reyHTML=rey?optimHtml34(rey,H,A,hist,eqHist)
  :`<div class="rey no"><div class="rk">La apuesta rey</div><div class="rt">Hoy no hay</div><p class="rp">${statsOnly34?"Ninguna selección cumple los criterios estadísticos.":"Ninguna apuesta combina fiabilidad y una cuota que merezca la pena. Mejor no forzar."}</p>${hist}</div>`;
 const top5=t5.length?card("Top 5 apuestas del modelo",pasado?(replay?"Selección original del móvil.":"Selección reconstruida con los datos anteriores.")+ (RR?" "+cuentaTop(t5.map(x=>x.c[3])):""):"De más a menos fiable según los datos y lo que ha acertado esta temporada. Las cuotas previas disponibles se rellenan automáticamente. Puedes editarlas o introducir las que falten.",
  reyHTML+`<div class="rotulo">Top 5 <small>Toca una selección para ver más</small></div><ol class="t5">${t5.map(({c:[t,p,cat,o,id,evf]})=>{const[lo,hi]=rango(p),min=hi,mo=price34([t,p,cat,o,id],H,A);
   return`<li><details><summary><div class="t5h"><b>${esc(t)}</b>${mk(o)}</div><span class="precio">Justa ${lo.toFixed(2)}　Mínima ${alza(hi)} ${contra(evf,p)?"⚠":""}${etiqueta33(t,id,H,A)}</span><strong>${pct(p)}</strong></summary>${et(cat)}
   <div class="t5d">Probabilidad ${pct(p)} · cuota justa <b>${lo.toFixed(2)}</b> · mínima <b>${alza(hi)}</b></div>${contra(evf,p)?`<div class="t5d"><span class="ko"><b>⚠ Los datos de los equipos no lo respaldan</b></span> (se cumplió bastante menos de lo que dice el modelo).</div>`:""}${eqHist(evf)}${mqTxt(id,p)}
   ${evHtml34(mo,p)}
   ${pasado?"":`<div class="t5c"><label>Cuota editable <input class="cq" data-p="${p}" inputmode="decimal" placeholder="ej. ${(min+.1).toFixed(2)}"></label><span class="vd"></span></div>`}</details></li>`}).join("")}</ol>
  <p class="sub" style="margin:8px 0 0">Corte de 1,20 por selección. Se usa la cuota real previa o, si falta, la justa sin redondear. El VE es informativo.</p>`):reyHTML;
 const resumen=(statsOnly34?`<p class="mute">Reconstrucción · Mínimo 1,20 · Cuota real previa o justa</p>`:"")+top5+(av?`<div class="ojo"><ul>${av}</ul></div>`:"")+`<div class="ver"><h3>Lo que dicen los datos</h3><p style="margin:0 0 8px;font-size:16px"><b>${esc(frase)}</b> Marcador más probable: ${sc[0][1]} (${pct(sc[0][0])}).</p>
  ${evs.length?`<p style="margin:0 0 8px;font-size:18px"><b>Resumen general · ${ac} de ${evs.length} aciertos</b></p>`:""}${top.length?`<ul>${top.map(([t,p,c,o])=>`<li>${esc(t)}: <b>${pct(p)}</b> <span style="opacity:.75">(cuota justa ${cuota(p)})</span> ${et(c)}${mk(o)}</li>`).join("")}</ul>`:"<p>Ningún mercado pasa del 62 %: partido difícil de predecir.</p>"}
  <p>Los mercados más probables de todas las pestañas (entre 62 % y 93 %; lo que pasa del 93 % paga tan poco que no se muestra). ${""?"":BT&&BT.nP?`Todas las probabilidades salen del mismo cálculo, así que son coherentes entre sí (el 1X2 suma 100 %).`:""}</p></div>`
  +(Object.keys(FI).length&&!pasado?card("Fiabilidad en esta liga","Mide al modelo, no a los equipos: lo que acertó esta temporada en cada tipo de mercado, en todos los partidos de la liga, cuando daba entre 62 % y 93 %.",`<ul class="lst">${Object.entries(FI).sort((a,b)=>b[1].dif-a[1].dif).map(([c,v])=>`<li><span>${et(c)}</span><span>${esc(c)}</span><span class="dim" style="text-align:right">decía ${pct(v.sp/v.n)} · acertó ${pct(v.ok/v.n)}<br>${v.n} casos</span></li>`).join("")}</ul>`):"")
  +card("Cómo se calcula","",`<p class="sub" style="margin:0">Para cada equipo se estiman los goles y las demás estadísticas disponibles, <b>corrigiendo por la calidad de cada rival</b> y por si jugó en casa o fuera. Los partidos recientes pesan más (uno de hace 5 meses pesa la mitad). Con eso se calculan los valores esperados del partido, se mezclan con el cara a cara y se pasan a probabilidades con la distribución de Poisson para los goles y la binomial negativa cuando hay mayor dispersión. El filtro por liga limita los mercados que se muestran. La oferta puede variar según el partido. El cálculo funciona sin IA.</p>`);

 const T={resumen:["Resumen",resumen],equipos:["Equipos",null],goles:["Goles",g],corners:["Córners",co],tarjetas:["Tarjetas",ta],tiros:[fa?"Tiros y faltas":"Tiros",ti+fa],tabla:["Clasificación",tabla]};
 if(!co)delete T.corners;
 if(!ta)delete T.tarjetas;
 if(!T[TAB])TAB="resumen";
 ULT={T,eq};
 const dP=pasado?new Date(pasado.t):null;
 const avisoTarjetas=ta&&posibleDoble&&RR&&(RR.hr>0||RR.ar>0)?" El CSV no distingue las rojas directas de las dobles amarillas. Las líneas de tarjetas sin resultado seguro quedan fuera del balance.":"";
 const aviso=pasado&&pasado.ok?`<div class="mute" style="margin:8px 0">${dstr(dP)} · ${mk(true)} acierto · ${mk(false)} fallo · Sin marca si faltan datos.${avisoTarjetas}</div>`:"";
 titulo25(H+" vs "+A,$("liga").value);
 res.innerHTML=` <div class="tabs" role="tablist">${Object.entries(T).map(([k,[n]])=>`<button role="tab" data-t="${k}" aria-selected="${k===TAB}">${n}</button>`).join("")}</div><div id="vivo22"></div><div class="vs"><div><b>${eH}</b><small>${pos(H)} · local</small></div><div class="xg">${lh.toFixed(1)} – ${la.toFixed(1)}</div><div><b>${eA}</b><small>${pos(A)} · visitante</small></div></div>
 <p class="mute" style="text-align:center;margin:6px 0 0">${opt34?"Optimizado · K12":"Original · K6"} · Goles previstos antes del inicio</p>
<div id="panel"></div>`+aviso;
 pinta();centrar25();window.scrollTo(0,0)}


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
 pOriginal:p,pCalibrada:null,justaTeorica:1/p,minimaTeorica:aplica?min342:null,cuotaFiltro:aplica?priceOrFair34(p,price):null,origenFiltro:aplica?(price?"real previa":"justa teórica"):null,cumpleMinimo:aplica?valid34(p,price):null,
 cuotaReal:price,fuente:price?origin.source:null,captura:price?iso(origin.at):null,actualizacion:price?origin.updated:null,implicita:price?1/price:null,
 sinMargen:market34(key,q),veConCuotaReal:price?p*price-1:null,resultado:o==null?"pendiente":o?"acierto":"fallo",motivo:why}
}
function componentes36(c,engine){
 const map={GMVshotElo:"IntegralFD",GMXshotElo:"Integral",Gshots:"Shots",K12:"K12",K6:"K6","control K12 del laboratorio":"K12","recuento V34.2":engine===0?"V33":"K12","K12 (respaldo)":"K12"};
 return Object.fromEntries(["G","K","C","T","S","F"].map(k=>{const v=c?.[k];if(!v)return [k,{componente:null,respaldo:false,motivo:"Sin parámetros"}];
  const comp=v.componente&&v.modelo?v.componente:v.modelo?(map[v.modelo]||(engine===2?"IntegralFD":engine===3?"Integral":engine>=5?"IntegralFD":String(v.modelo))):null;
  return [k,{componente:comp,modelo:v.modelo??null,respaldo:!!v.respaldo&&!!v.modelo,motivo:v.motivoRespaldo||v.motivo||null}]}));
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

function record(m,info,prior){
 const key=firma(code34,m),name=Object.fromEntries(LIGAS)[code34],pais=name.split(" · ")[0],motor=prior&&!["original-34.2","optimizado-34.2",...V35.names].includes(prior.motor)?"archivo "+(prior.motor||"legado"):V35.names[motor35];
 const meta=prior?.m||m;
 const data={id:key,proveedorId:m.pid||meta.pid||null,fecha:isoLocal(m.t),horaMadrid:meta.kick?madrid.format(meta.kick).slice(-5):horaES(meta.tm)||null,
 continente:AM28[code34]?"América":code34==="JPN"?"Asia":code34==="AUS"?"Oceanía":"Europa",pais,liga:name,codigo:code34,local:m.h,visitante:m.a,final:m.hg+"-"+m.ag,
 primera:sinNaN(m.hh,m.ha)?null:m.hh+"-"+m.ha,segunda:sinNaN(m.h2,m.a2)?null:m.h2+"-"+m.a2,motor,version:prior?(prior.motor||"legado sin versión"):version34(),tipo:prior?"previo registrado":"reconstrucción",registro:iso(prior?.at),
 anteriores:prior?null:P.length,xgLocal:prior?prior.lh:info?.lh??null,xgVisitante:prior?prior.la:info?.la??null,
 estado:!info&&!prior?"incompleto":"calculado",error:null,rey:null,top:Array(5).fill(null),pronosticos:[]};
 data.parametros=prior?(prior.parametros||null):info?parameters35(info,m):missingModels35.get(version34()+"|"+key)||null;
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
  let why=pos.length?"seleccionado":prior?"candidato archivado":!permit34(c,m.h,m.a)?(price34(c,m.h,m.a)?"cuota real inferior a 1,20":"cuota justa inferior a 1,20"):p<.55||p>.9?"fuera de rango":info.pen(cat)>=1?"fiabilidad insuficiente":Object.values(info.fams).some(x=>x.c===c)?"fuera del corte":"otra línea de su familia";
  const item=details(sel,m,q,opt34,pos,why,!ref33&&(!prior||prior.motor===version34()));
  if(!prior){
   const representative=Object.values(info.fams).some(v=>v.c===c);
   item.motivoTop=pos.some(k=>k!=="Rey")?"seleccionado":representative?"fuera del Top 5":why;
   item.motivoRey=pos.includes("Rey")?"seleccionado":!representative?why:info.contra(c[5],p)?"historial contrario":p<.66||(!opt34&&p>.82)?"fuera del rango de Rey":!info.fiable(cat)?"fiabilidad insuficiente":"menor puntuación";
  }
  data.pronosticos.push(item)
 }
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
  const slot=(V35.names.includes(s.motor)?V35.names.indexOf(s.motor):s.motor?.startsWith("optimizado-")?1:0)+k;
  if(!saved.has(slot))saved.set(slot,[]);
  saved.get(slot).push(s)
 }
 for(const engine of d.engines||job.engines){
  motor35=engine;ref33=false;opt34=engine!==0;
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
 for(const l of out.values()){
  const a=l.filter(x=>x.tipo==="reconstrucción");for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)compare(a[i],a[j]);
  if(a.some(x=>x.estado==="incompleto"))incomplete++;
  for(const x of l){aggregate(x);for(const k in x.out)add(k,x.out[k]);x.out=null}
  processed++;if(processed%10===0)progress()
 }
 progress();
 for(const k in P36)P36[k]=Z36.pack(P36[k]);
 return P36;
}
const fallos36=[];
function finish(){
 for(const [key,a] of sums){let sum=0,peak=0;if(!moves.has(key)){a.maxCaida=null;continue}for(const [,r] of moves.get(key).sort((a,b)=>a[0].localeCompare(b[0]))){sum+=r;peak=Math.max(peak,sum);a.maxCaida=Math.max(a.maxCaida,peak-sum)}}
 const resumen=Array.from(sums.values(),({sp,bs,ll,pico,lastId,...a})=>{
  const n=a.aciertos+a.fallos;return {...a,beneficio:a.conCuota?a.beneficio:null,acierto:n?a.aciertos/n:null,probabilidadMedia:n?sp/n:null,brier:n?bs/n:null,logLoss:n?ll/n:null,roi:a.conCuota?a.beneficio/a.conCuota:null}
 });
 const comparativa=Object.values(paired);
 const info={cobertura:cobertura36,fallosExportacion:fallos36,generado:iso(Date.now()),partidos:processed,incompletos:incomplete,errores:errors,avisos:unavailable,desde:job.since?isoLocal(job.since):null,ligas:job.codes,formatoMercados:"familia/mercado: [probabilidad, resultado 0/1/null]; Oi equivale a más de i+0,5",todosCandidatos:job.full,criterio:"Seis motores con mínimo de 1,20 sobre la cuota real previa o, si falta, la justa exacta. VE informativo. Solo datos de fechas anteriores. ROI por unidad. Los previos van separados. Las diferencias comparan posiciones liquidadas."};
 let out;
 if(job.fmt==="JSON")out={tail:'],"informe":'+JSON.stringify({info,resumen,comparativa,diferencias:diff})+'}'};
 else out={texts:[["resumen.csv",csvText(resumen)],["diferencias.csv",csvText(diff.length?diff:[{estado:"Sin diferencias evaluables"}])],["comparativa.csv",csvText(comparativa.length?comparativa:[{estado:"Sin pares evaluables"}])],["control.csv",csvText([info])],["cobertura.csv",csvText(cov36rows())]]};
 postMessage({final:true,...out,info,totals:resumen.filter(a=>a.dimension==="total"&&a.tipo==="reconstrucción")})
}
V35.setProgress(p=>postMessage({phase:code34+" · "+version34()+" · entrenando "+p.liga+" · "+p.partidosEntrenados+" partidos"}));
const transfer36=p=>Object.values(p).map(x=>x.d[0].buffer);
self.onmessage=({data:d})=>{
 try{
  if(d.init){job=d;unavailable=[];postMessage({ready:true})}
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
