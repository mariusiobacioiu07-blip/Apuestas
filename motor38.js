// V38 Híbrido adaptativo. Ajustes validados en el laboratorio sobre la base V37 Híbrido DC (motor 6):
//  · HlC: reparto de goles entre las dos partes con la media de la liga (solo partidos anteriores) contraída hacia 0,45
//    con peso 300 goles, y coherencia exacta de 1.ª/2.ª parte y descanso/final con la matriz del partido completo.
//  · AH: nivel goleador adaptativo global (todas las ligas), un factor para el local y otro para el visitante:
//    R = (Σ w·real + 300) / (Σ w·previsto + 300), con w = exp(−días/60), goles recortados a 3 y solo fechas anteriores.
//  · C: lo mismo para remates, tiros a puerta y faltas (media recortada a la rejilla de líneas; contracción 100 partidos).
//  · S: líneas simétricas alrededor de la media (la generación está en lineas(); aquí solo se documenta).
//  · Rey sin exigencia obligatoria de fiabilidad (el resto de filtros sigue igual; está en el núcleo).
//  · DTS-F: fortaleza dinámica de las faltas con filtro de Kalman extendido por liga y combinación con V37 estimada por
//    semestres anteriores (validación anidada del laboratorio).
// Las predicciones «base» de los partidos ya jugados (motor 6 sin ajustes) se guardan en el historial V38.
var V38=(function(){
 // Ligas con las que se validó el ajuste global (las 40 del laboratorio). Las demás reciben los factores, pero no los alimentan.
 const LIGAS=["ARG","AUS","AUT","B1","BOL","BRA","COL","D1","D2","DNK","E0","E1","E2","E3","ECU","F1","F2","FIN","G1","I1","I2","IRL","JPN","MEX","N1","NOR","P1","PER","POL","ROU","RUS","SC0","SC1","SP1","SP2","SWE","SWZ","T1","USA","VEN"];
 const VERSION="38.0",DESDE="2025-07-01",TAU=60,K_AH=300,NK_C=100,ALPHA_HLC=300,SHARE0=0.45;
 // Medias recortadas previstas del laboratorio (constantes de contracción de C, calculadas una vez y fijas).
 const MEDIA_C={T:[13.816215104469507,11.875063705947012],S:[4.448142228137211,3.874006204342537],F:[12.654885537859267,13.085773751909123]};
 // Filtro DTS-F: paseo aleatorio 0,0003/día, inflación entre temporadas 0,02, varianza inicial 0,04, ventaja local inicial −0,02,
 // deriva de la media de la liga 0,00002/día, dispersión 1,5. Combinación: Poisson con cresta 5 (25 pasos de Newton).
 const DTS={q:0.0003,qs:0.02,p0:0.04,h0:0.2*-0.1,qmu:2e-05,phi:1.5,cresta:5,iter:25};
 const dia=iso=>{const [y,m,d]=iso.split("-").map(Number);return Date.UTC(y,m-1,d)/864e5};
 const fecha=t=>{const d=new Date(t);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
 // Semestre del historial: 0 = jul-dic 2025, 1 = ene-jun 2026, 2 = jul-dic 2026, 3 = ene-jun 2027…
 const semestre=iso=>{const y=+iso.slice(0,4),m=+iso.slice(5,7);return (y-2025)*2+(m>=7?1:0)-1};
 let H=[],version=0;const cAH=new Map(),cC=new Map(),cFit=new Map();
 // Registro base compacto: {id,c,f,t,g:[prevL,prevV,realL,realV]|null,T|S|F:[prevL,realL,prevV,realV]|null,fm,fc,fo,fd}
 function cargar(lista){H=(lista||[]).filter(r=>r&&r.f>=DESDE&&LIGAS.includes(r.c)).sort((a,b)=>a.f<b.f?-1:a.f>b.f?1:a.id<b.id?-1:1);version++;cAH.clear();cC.clear();cFit.clear();agrupa()}
 // Sumas por fecha (todas las ligas) de lo previsto y lo real: así cada factor recorre ~700 fechas en lugar de ~17.000 partidos.
 let FECHAS=[],DIAS=[],SG=[],SC={T:[],S:[],F:[]};
 function agrupa(){
  FECHAS=[];DIAS=[];SG=[];SC={T:[],S:[],F:[]};
  for(const r of H){
   if(!FECHAS.length||FECHAS[FECHAS.length-1]!==r.f){FECHAS.push(r.f);DIAS.push(dia(r.f));SG.push([0,0,0,0]);for(const k in SC)SC[k].push([0,0,0,0])}
   const i=FECHAS.length-1;
   if(r.g){const a=SG[i];a[0]+=r.g[0];a[1]+=r.g[2];a[2]+=r.g[1];a[3]+=r.g[3]} // [previsto L, real L, previsto V, real V]
   for(const k in SC){const x=r[k];if(x){const a=SC[k][i];a[0]+=x[0];a[1]+=x[1];a[2]+=x[2];a[3]+=x[3]}}
  }}
 function suma(S,f){const d=dia(f);let s0=0,s1=0,s2=0,s3=0;
  for(let i=0;i<FECHAS.length&&FECHAS[i]<f;i++){const w=Math.exp(-(d-DIAS[i])/TAU),a=S[i];s0+=a[0]*w;s1+=a[1]*w;s2+=a[2]*w;s3+=a[3]*w}
  return [s0,s1,s2,s3]}
 function factorAH(t){
  const f=fecha(t);if(cAH.has(f))return cAH.get(f);
  const [s0,s1,s2,s3]=suma(SG,f),v=[(s1+K_AH)/(s0+K_AH),(s3+K_AH)/(s2+K_AH)];cAH.set(f,v);return v}
 function factorC(t){
  const f=fecha(t);if(cC.has(f))return cC.get(f);
  const out={};
  for(const k of ["T","S","F"]){const [mh,ma]=MEDIA_C[k],[s0,s1,s2,s3]=suma(SC[k],f);out[k]=[(s1+NK_C*mh)/(s0+NK_C*mh),(s3+NK_C*ma)/(s2+NK_C*ma)]}
  cC.set(f,out);return out}
 // HlC: proporción de goles de la 1.ª parte en la liga con los partidos anteriores (P), contraída hacia 0,45.
 const cHlC=new Map();
 function repartoLiga(P){
  const k=P.length+"|"+(P.length?P[P.length-1].t:0)+"|"+(P.length?P[0].t:0);if(cHlC.has(k))return cHlC.get(k);
  let g1=0,g=0;for(const r of P)if(Number.isFinite(r.hh)&&Number.isFinite(r.ha)&&Number.isFinite(r.hg)){g1+=r.hh+r.ha;g+=r.hg+r.ag}
  const v=(g1+SHARE0*ALPHA_HLC)/(g+ALPHA_HLC);if(cHlC.size>500)cHlC.clear();cHlC.set(k,v);return v}
 // Coherencia: la conjunta de las dos partes se reescala por marcador final para que su suma sea exactamente la matriz del partido.
 function coherencia(MF,M1,M2,N){
  const J=new Float64Array(N**4),FT=Array.from({length:N},()=>new Float64Array(N)),ix=(a,b,c,d)=>((a*N+b)*N+c)*N+d;
  for(let a=0;a<N;a++)for(let b=0;b<N;b++)for(let c=0;a+c<N&&c<N;c++)for(let d=0;b+d<N&&d<N;d++){const p=M1[a][b]*M2[c][d];J[ix(a,b,c,d)]=p;FT[a+c][b+d]+=p}
  let z=0;for(let a=0;a<N;a++)for(let b=0;b<N;b++)for(let c=0;a+c<N;c++)for(let d=0;b+d<N;d++){const k=ix(a,b,c,d);const f=FT[a+c][b+d];J[k]=f>0?J[k]*MF[a+c][b+d]/f:0;z+=J[k]}
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){M1[i][j]=0;M2[i][j]=0}
  for(let a=0;a<N;a++)for(let b=0;b<N;b++)for(let c=0;a+c<N;c++)for(let d=0;b+d<N;d++){const p=J[ix(a,b,c,d)]/z;J[ix(a,b,c,d)]=p;M1[a][b]+=p;M2[c][d]+=p}
  return {J,ix}}
 // ---------- DTS-F: filtro de Kalman extendido (actualización de Laplace) de las faltas por liga ----------
 // log E[faltas local] = μ + h + a_local − d_visitante ; log E[faltas visitante] = μ + a_visitante − d_local.
 function estadoNuevo(){return {eq:new Map(),n:2,m:[0,DTS.h0],P:[[0.5,0],[0,0.01]],last:null,lastS:null,init:false}}
 function asegura(E,team){if(E.eq.has(team))return;const i=E.n;E.eq.set(team,i);E.n+=2;
  for(const fila of E.P){fila.push(0,0)}E.P.push(Array(E.n).fill(0),Array(E.n).fill(0));E.P[i][i]=DTS.p0;E.P[i+1][i+1]=DTS.p0;E.m.push(0,0)}
 function paso(E,d,s){ // avance en el tiempo hasta el día d (temporada s) antes de procesar o predecir
  if(E.last!==null&&d>E.last){const dt=d-E.last;for(const i of E.eq.values()){E.P[i][i]+=DTS.q*dt;E.P[i+1][i+1]+=DTS.q*dt}E.P[0][0]+=DTS.qmu*dt;
   if(E.lastS!==null&&s!==E.lastS)for(const i of E.eq.values()){E.P[i][i]+=DTS.qs;E.P[i+1][i+1]+=DTS.qs}}
  E.last=d;E.lastS=s}
 const idx=(E,h,a,local)=>local?[0,1,E.eq.get(h),E.eq.get(a)+1]:[0,-1,E.eq.get(a),E.eq.get(h)+1]; // μ, h (si local), ataque, defensa rival
 function predice(E,h,a){const r=[];for(const local of [true,false]){const [i0,i1,ia,id]=idx(E,h,a,local);r.push(Math.exp(E.m[i0]+(i1>=0?E.m[i1]:0)+E.m[ia]-E.m[id]))}return r}
 function actualiza(E,h,a,yh,ya){
  for(const [local,y] of [[true,yh],[false,ya]]){
   const [i0,i1,ia,id]=idx(E,h,a,local),n=E.n,P=E.P,m=E.m,Px=new Float64Array(n);
   for(let k=0;k<n;k++)Px[k]=P[k][i0]+(i1>=0?P[k][i1]:0)+P[k][ia]-P[k][id];
   const lam=Math.exp(m[i0]+(i1>=0?m[i1]:0)+m[ia]-m[id]),sv=Px[i0]+(i1>=0?Px[i1]:0)+Px[ia]-Px[id];
   const w=lam/DTS.phi,den=1+w*sv,g=(y-lam)/DTS.phi/den,c=w/den;
   for(let k=0;k<n;k++)m[k]+=Px[k]*g;
   for(let k=0;k<n;k++){const pk=Px[k]*c,fila=P[k];for(let j=0;j<n;j++)fila[j]-=pk*Px[j]}
  }}
 function procesa(E,r){
  const d=dia(fecha(r.t));paso(E,d,r.s);asegura(E,r.h);asegura(E,r.a);
  if(Number.isFinite(r.hf)&&Number.isFinite(r.af)){
   if(!E.init){E.m[0]=Math.log(Math.max(0.3,(r.hf+r.af)/2));E.init=true}
   actualiza(E,r.h,r.a,r.hf,r.af)}}
 const cDTS=new Map(),claveF=r=>r.t+"|"+r.h+"|"+r.a+"|"+r.hf+"|"+r.af;
 // Estado del filtro con todas las filas de la liga anteriores a tLimite (inicio estrictamente anterior al partido).
 // Se reutiliza el estado ya calculado si las filas son una prolongación de las procesadas (comprobación por muestreo de claves).
 function estadoDTS(code,rows,tLimite){
  let C=cDTS.get(code);
  const ok=C&&C.i<=rows.length&&(C.i===0||(rows[C.i-1].t<tLimite&&claveF(rows[C.i-1])===C.ult))&&C.ctrl.every(([j,k])=>claveF(rows[j])===k);
  if(!ok){C={E:estadoNuevo(),i:0,ctrl:[],ult:null};cDTS.set(code,C)}
  while(C.i<rows.length&&rows[C.i].t<tLimite){const r=rows[C.i];procesa(C.E,r);if(C.i%64===0)C.ctrl.push([C.i,claveF(r)]);C.ult=claveF(r);C.i++}
  return C.E}
 function copia(E){return {eq:new Map(E.eq),n:E.n,m:E.m.slice(),P:E.P.map(f=>f.slice()),last:E.last,lastS:E.lastS,init:E.init}}
 // λ dinámica de faltas antes del partido (solo filas con inicio anterior).
 function dinamicaF(code,rows,t,s,h,a){
  const E=copia(estadoDTS(code,rows,t));paso(E,dia(fecha(t)),s);asegura(E,h);asegura(E,a);
  if(!E.init&&!rows.some(r=>r.t<t&&Number.isFinite(r.hf)&&Number.isFinite(r.af)))return null;
  return predice(E,h,a)}
 // Combinación con V37 por semestre: Poisson con la media base de V37 como desplazamiento, variable = log(λ dinámica/μ base).
 function ajustaPoisson(A,off,y,conVar){
  const n=y.length;let mu=0,sd=0;
  if(conVar){for(const v of A)mu+=v;mu/=n;for(const v of A)sd+=(v-mu)**2;sd=Math.sqrt(sd/n)+1e-9}
  const b=conVar?[0,0]:[0];
  for(let it=0;it<DTS.iter;it++){
   let g0=0,g1=0,h00=0,h01=0,h11=0;
   for(let i=0;i<n;i++){const z=conVar?(A[i]-mu)/sd:0,e=Math.exp(off[i]+b[0]+(conVar?b[1]*z:0)),r=y[i]-e;g0+=r;h00+=e;if(conVar){g1+=r*z;h01+=e*z;h11+=e*z*z}}
   if(conVar){g1-=DTS.cresta*b[1];h11+=DTS.cresta;const det=h00*h11-h01*h01;b[0]+=(g0*h11-g1*h01)/det;b[1]+=(h00*g1-h01*g0)/det}
   else b[0]+=g0/h00}
  return {b,mu,sd}}
 function ajusteSemestre(w){
  const k=w+"|"+version;if(cFit.has(k))return cFit.get(k);
  const A=[],off=[],y=[];
  for(const r of H){if(semestre(r.f)>=w||!r.fc||!r.fm||!r.fo||!r.fd)continue;
   for(const j of [0,1]){A.push(Math.log(r.fd[j])-Math.log(r.fm[j]));off.push(Math.log(r.fm[j]));y.push(r.fo[j])}}
  const v=y.length?{m1:ajustaPoisson(A,off,y,true),m0:ajustaPoisson(A,off,y,false),n:y.length/2}:null;cFit.set(k,v);return v}
 // Multiplicadores DTS-F [local, visitante] para un partido; null si no hay semestre anterior o datos.
 function factorF(code,rows,t,s,h,a,muBase){
  const w=semestre(fecha(t));if(w<1||!muBase)return null;
  const fit=ajusteSemestre(w);if(!fit)return null;
  const dyn=dinamicaF(code,rows,t,s,h,a);if(!dyn)return null;
  return [0,1].map(j=>{const z=(Math.log(dyn[j])-Math.log(muBase[j])-fit.m1.mu)/fit.m1.sd;return Math.exp(fit.m1.b[0]+fit.m1.b[1]*z)/Math.exp(fit.m0.b[0])})}
 // Firma de los datos observados que usa el historial (resultado, remates, tiros a puerta, faltas).
 const firmaObs=r=>[r.hg,r.ag,r.th,r.ta,r.ph,r.pa,r.hf,r.af].join(",");
 function estado(){return {version:VERSION,registros:H.length,ultimo:H.length?H[H.length-1].f:null,generacion:version}}
 return {VERSION,LIGAS,DESDE,TAU,K_AH,NK_C,ALPHA_HLC,SHARE0,MEDIA_C,DTS,fecha,dia,semestre,cargar,factorAH,factorC,repartoLiga,coherencia,
  dinamicaF,factorF,ajusteSemestre,estadoDTS,estado,firmaObs,historial:()=>H,limpiaDTS:()=>cDTS.clear()};
})();
