// Inferencia y ajuste local. Las fechas representan jornadas civiles, sin hora de inicio.
const V35 = (() => {
 const fields={G:['hg','ag'],K:['hk','ak'],C:['hc','ac'],T:['th','ta'],S:['ph','pa'],F:['hf','af'],X:['hx','ax']};
 const names=['V33 original','V34.2 K12','V35 IntegralFD','V35 Integral','V35 Shots','V36 Híbrido','V37 Híbrido DC','V38 Híbrido adaptativo'];
 // V41 TEST: mismo cálculo base que V38 (motor 7) + mejoras congeladas; mientras V41 está activo el motor 7 se registra como «V41 TEST»
 Object.defineProperty(names,7,{get(){return typeof V41!=="undefined"&&V41.on?"V41 TEST":"V38 Híbrido adaptativo"},enumerable:true});
 const cross={K:['F','C','T'],C:['T','S','G'],S:['T','C','G']};
 const clip=(v,l,h)=>Math.max(l,Math.min(h,v));
 const sum=a=>a.reduce((s,v)=>s+v,0);
 const vec=n=>new Float64Array(n);
 const day=t=>{const d=new Date(t);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5};
 const forSides=f=>[f(0),f(1)];
 const dot=(x,b)=>sum(x.map((v,i)=>v*b[i]));
 // Cholesky para las Hessianas simétricas con penalización positiva.
 function solve(A,y){
  const n=y.length,L=A.map(r=>Float64Array.from(r)),x=Float64Array.from(y);
  for(let i=0;i<n;i++){
   for(let j=0;j<=i;j++){let v=L[i][j];for(let k=0;k<j;k++)v-=L[i][k]*L[j][k];
    L[i][j]=i===j?Math.sqrt(v):v/L[j][j]}
   for(let j=0;j<i;j++)x[i]-=L[i][j]*x[j];x[i]/=L[i][i];
  }
  for(let i=n-1;i>=0;i--){for(let j=i+1;j<n;j++)x[i]-=L[j][i]*x[j];x[i]/=L[i][i]}
  return x;
 }
 function state(history,t,s){
  const today=day(t),past=history.filter(m=>day(m.t)<today&&Number.isFinite(m.hg)&&Number.isFinite(m.ag)).sort((a,b)=>a.t-b.t);
  const recent=past.filter(m=>m.s>=s-1&&m.s<=s);
  const teams=Array.from(new Set(recent.flatMap(m=>[m.h,m.a]))),index=new Map(teams.map((e,i)=>[e,i]));
  const size=2+2*teams.length,cache=new Map(),elo=new Map();
  let last,group=[];
  function eloDay(d,next){
   const f=2**(-Math.min(next-d,365)/730);
   for(const [key,v] of elo)elo.set(key,v*f);
  }
  function update(group){
   const delta=group.map(m=>25*((m.hg>m.ag?1:m.hg===m.ag?.5:0)-1/(1+10**(-((elo.get(m.h)||0)-(elo.get(m.a)||0))/400-.15))));
   group.forEach((m,i)=>{elo.set(m.h,(elo.get(m.h)||0)+delta[i]);elo.set(m.a,(elo.get(m.a)||0)-delta[i])});
  }
  for(const m of past){const d=day(m.t);if(d!==last&&group.length){update(group);eloDay(last,d);group=[]}last=d;group.push(m)}
  if(group.length){update(group);eloDay(last,today)}
  function fit(k,mode){
   const id=k+mode;if(cache.has(id))return cache.get(id);
   const observations=[],U=vec(size),V=vec(size),D=vec(size),b=vec(size);
   const [kh,ka]=fields[k];let pairs=0;
   for(const m of recent){
    const pair=[m[kh],m[ka]],whole=pair.every(Number.isFinite);
    if(k==='X'&&!whole)continue;if(whole)pairs++;
    const w=2**(-(today-day(m.t))/150);
    pair.forEach((v,i)=>{if(!Number.isFinite(v))return;
     const ix=[i,2+index.get(i?m.a:m.h),2+teams.length+index.get(i?m.h:m.a)];
     observations.push({ix,w,v});for(const j of ix){U[j]+=w;V[j]+=w*v}});
   }
   if(U[0]<2||U[1]===0||(k==='X'&&pairs<30)){cache.set(id,null);return null}
   const mean=forSides(i=>Math.max(.01,V[i]/U[i]));
   for(const {ix,w} of observations)for(const j of ix)D[j]+=w*mean[ix[0]];
   let numer=0,den=0;for(let j=2;j<size;j++){const v=Math.max(.01,D[j]);numer+=((V[j]/v-1)**2-1/v)*D[j];den+=D[j]}
   const tau=clip(numer/Math.max(.01,den),.005,.35);
   if(mode==='gamma'){
    for(let j=2;j<size;j++)b[j]=Math.log((V[j]+1/tau)/(D[j]+1/tau));
    mean.forEach((v,i)=>b[i]=Math.log(v));
   }else{
    if(k!=='X')mean.forEach((v,i)=>b[i]=Math.log(v));
    const pen=b.map((_,j)=>j<2?.0001:mode==='adapt'?clip(Math.sqrt(20/(U[j]+4))/tau,3,150):mode==='weak'?5:15);
    for(let iter=0;iter<12;iter++){
     const a=Array.from({length:size},()=>vec(size)),g=b.map((v,j)=>V[j]-pen[j]*v);
     for(let j=0;j<size;j++)a[j][j]=pen[j];
     for(const {ix,w} of observations){
      const eta=b[ix[0]]+b[ix[1]]+b[ix[2]],p=w*Math.exp(k==='X'?eta:clip(eta,-9,6));
      for(const j of ix){g[j]-=p;for(const l of ix)a[j][l]+=p}
     }
     const step=solve(a,g);let mx=0;
     step.forEach((v,j)=>{b[j]+=clip(v,-1,1);mx=Math.max(mx,Math.abs(v))});if(mx<1e-6)break;
    }
   }
   const factors=(h,a)=>forSides(i=>{
    const ia=index.get(i?a:h),jd=index.get(i?h:a);
    return {sede:Math.exp(b[i]),ataque:Math.exp(b[2+ia]||0),defensaRival:Math.exp(b[2+teams.length+jd]||0),nEfectivo:U[2+ia]||0};
   });
   const result={mean,tau,pairs,factors,rate:(h,a)=>forSides(i=>Math.exp(b[i]+(b[2+index.get(i?a:h)]||0)+(b[2+teams.length+index.get(i?h:a)]||0)))};
   cache.set(id,result);return result;
  }
  return {fit,elo:(h,a)=>((elo.get(h)||0)-(elo.get(a)||0))/400};
 }
 function design(k,st,h,a,base,code){
  const raw=(j,mode)=>st.fit(j,mode)?.rate(h,a);
  const hist=j=>{const f=st.fit(j,'std');return f&&f.rate(h,a).map((v,i)=>Math.log(v/f.mean[i]))};
  let mu,extra=[],xg=false;
  if(k.startsWith('G')){
   mu=k==='Gshots'?base:raw('G','weak');extra=[hist('T'),hist('S')];
   if(k!=='Gshots'){const e=st.elo(h,a);extra.push([e,-e])}
   if(k==='GMXshotElo'&&['SP1','E0','D1','F1','I1'].includes(code)){
    const x=raw('X','weak');if(x&&mu){mu=mu.map((v,i)=>.25*v+.75*x[i]);xg=true}
   }
  }else{mu=raw(k,k==='C'?'gamma':'adapt');extra=(cross[k]||[]).map(hist)}
  if(!mu||extra.some(v=>!v))return null;
  const logs=mu.map(v=>Math.log(Math.max(.02,v))),avg=sum(logs)/2;
  return {mu,x:forSides(i=>[1,logs[i]-avg,logs[i],...extra.map(v=>v[i])]),xg};
 }
 function predict(d,b){return d.mu.map((m,i)=>m*Math.exp(clip(dot(d.x[i],b),-1,1)))}
 const clean=p=>{const s=sum(p.map(v=>Math.max(0,v)));return p.map(v=>Math.max(0,v)/s)};
 const array=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 function poisson(m,n){let p=Math.exp(-m);return clean(array(n,i=>i?p*=m/i:p))}
 function marginal(k,m,D,n){
  if(k==='K'){
   if(D<=1.05)return poisson(m,n);
   const r=m/(D-1);let p=Math.exp(-r*Math.log(D));
   return clean(array(n,i=>i?p*=(i-1+r)/i*(1-1/D):p));
  }
  if(k==='F'){
   const q=clip(2/(1+D),.02,1),p=poisson(m*q,n),out=[p[0]];
   for(let i=1;i<n;i++){const b=binomial(i-1,q);out.push(q*sum(b.map((v,j)=>v*p[j+1])))}
   return clean(out);
  }
  const nu=1/D;let z=nu*Math.log(m),lf=0;
  const c=array(n,i=>nu*(i?lf+=Math.log(i):0));
  const pmf=()=>{const l=c.map((v,i)=>i*z-v),mx=Math.max(...l);return clean(l.map(v=>Math.exp(v-mx)))};
  for(let i=0;i<6;i++){const p=pmf(),u=sum(p.map((v,i)=>i*v)),v=sum(p.map((v,i)=>i*i*v))-u*u;z+=clip((m-u)/Math.max(.01,v),-1,1)}
  return pmf();
 }
 function binomial(n,p){
  if(p===1)return array(n+1,i=>+(i===n));
  let v=(1-p)**n;return array(n+1,i=>i?v*=(n-i+1)/i*p/(1-p):v);
 }
 function thin(p,rate){const out=Array(p.length).fill(0);
  p.forEach((v,i)=>binomial(i,rate).forEach((w,j)=>out[j]+=v*w));return out}
 const signed=p=>{let s=0;return p.map(v=>{s+=v;return v*(1-2*s+v)})};
 function joint(side,g,rho){
  const th=clip(3*rho,-.98,.98),total=Array(side[0].length+side[1].length-1).fill(0),cmp=[0,0,0];
  side[0].forEach((a,i)=>side[1].forEach((b,j)=>{const v=a*b+th*g[0][i]*g[1][j];total[i+j]+=v;cmp[i>j?0:i===j?1:2]+=v}));
  return {total:clean(total),cmp:clean(cmp)};
 }
 function counts(k,mu,disp,rho,shots){
  const n={K:24,C:36,T:60,F:56}[k];let side,g,rate;
  if(k==='S'){
   if(!shots)return null;
   rate=mu.map((v,i)=>{const raw=Math.fround(1000*clip(Math.fround(v/shots.mu[i]),.1,.8)),f=Math.floor(raw);
    return (raw-f===.5?f+(f%2):Math.round(raw))/1000});
   side=shots.side.map((p,i)=>clean(thin(p,rate[i])));
   g=shots.side.map((p,i)=>thin(signed(p),rate[i]));rho=shots.rho;
   mu=side.map(p=>sum(p.map((v,i)=>v*i)));
  }else{side=mu.map(v=>marginal(k,v,disp,n).map(Math.fround));g=side.map(signed)}
  return {mu,side,disp,rho,rate,...joint(side,g,rho)};
 }
 const tail=(p,l)=>clip(1-sum(p.slice(0,Math.floor(l)+1)),0,1);
 // Regresión de Poisson con offset log(mu) y penalización L2=60 (common.regpred).
 function regress(samples){
  if(!samples.length)return null;
  const b=vec(samples[0].x.length);
  for(let it=0;it<40;it++){
   const H=Array.from(b,()=>vec(b.length)),g=b.map(v=>-60*v);
   for(let j=0;j<b.length;j++)H[j][j]=60;
   for(const {x,y,m} of samples){
    const p=m*Math.exp(clip(dot(x,b),-20,20));
    for(let j=0;j<b.length;j++){g[j]+=x[j]*(y-p);for(let l=0;l<=j;l++)H[j][l]+=p*x[j]*x[l]}
   }
   for(let j=0;j<b.length;j++)for(let l=0;l<j;l++)H[l][j]=H[j][l];
   const step=solve(H,g);let mx=Math.max(...step.map(Math.abs));
   step.forEach((v,j)=>b[j]+=v/Math.max(1,mx));if(mx<1e-8)break;
  }
  return Array.from(b);
 }
 const calibrated=['Gshots','GMVshotElo','GMXshotElo','K','C','S'];
 // Coeficientes archivados: temporadas 2024–2026. Desde 2027 se reutilizan los de 2026 (ajustados solo con temporadas anteriores: sin información futura).
 const fitYear=s=>Math.min(s,2026)-2024;
 const safeSeed=(s,t)=>s>=2024&&day(t)>Date.parse(ajustes35.fin[Math.min(s-1,2026)])/864e5;
 const annualCache=new Map(),dailyCache=new Map();
 const rowIds=new WeakMap();let serial=0;
 function signature(rows){return rows.map(rowId).join(',')}
 function bounded(map,key,value,limit){if(map.size>=limit)map.delete(map.keys().next().value);map.set(key,value);return value}
 function rowId(r){if(!rowIds.has(r))rowIds.set(r,++serial);return rowIds.get(r)}
 // Entradas (diseños) de un partido histórico: dependen solo de su liga, del partido y de su pasado exacto.
 const designCache=new WeakMap();let progress36=null,lastBeat=0,built=0;
 function designs(c,m,rows,n,h1,h2,native){
  let byRow=designCache.get(m);if(!byRow)designCache.set(m,byRow=new Map());
  const key=c+'|'+n+'|'+h1+'|'+h2;let D=byRow.get(key);
  if(D)return D;
  const past=rows.slice(0,n),st=daily(c,past,m.t,m.s);D={};
  for(const k of [...calibrated,'T','F']){
   const base=k==='Gshots'?native(past.filter(v=>v.s>=m.s-1),m):null;
   D[k]=design(k,st,m.h,m.a,base,c);
  }
  byRow.set(key,D);built++;
  if(progress36){const now=Date.now();if(now-lastBeat>1500){lastBeat=now;progress36({fase:'entrenamiento',liga:c,partidosEntrenados:built})}}
  return D;
 }
 function daily(code,rows,t,s){
  const key=[code,day(t),s,signature(rows)].join('|');
  return dailyCache.get(key)||bounded(dailyCache,key,state(rows,t,s),32);
 }
 function annual(code,s,t,pool,native){
  const seeded=safeSeed(s,t),group=code+'_'+s;
  if(seeded&&ajustes35.dispersion[group])return {
   beta:Object.fromEntries(calibrated.map(k=>[k,ajustes35.fits[k][fitYear(s)]])),dr:ajustes35.dispersion[group],source:'laboratorio · temporadas anteriores'};
  const previous=Object.entries(pool).map(([c,rows])=>[c,rows.filter(r=>r.s<s&&day(r.t)<day(t)).sort((a,b)=>a.t-b.t)]);
  const key=code+'|'+s+'|'+seeded+'|'+previous.map(([c,r])=>c+signature(r)).join('|');
  if(annualCache.has(key))return annualCache.get(key);
  const samples={},residual={},beta={},dr={},priorFits=new Map();
  for(const [c,rows] of previous){
   if(seeded&&c!==code)continue;
   // rows está ordenado por fecha: el pasado de cada partido es un prefijo. Su huella (dos hash de los id de fila)
   // identifica exactamente ese prefijo, de modo que las entradas de un partido se calculan una sola vez.
   let j=0,h1=0,h2=0;
   for(const m of rows){
    while(j<rows.length&&rows[j].t<m.t){const id=rowId(rows[j]);h1=(Math.imul(h1,31)+id)|0;h2=(Math.imul(h2,1000003)^id)|0;j++}
    if(!Number.isFinite(m.hg)||!Number.isFinite(m.ag))continue;
    if(j<30)continue;
    const D=designs(c,m,rows,j,h1,h2,native);
    for(const k of [...calibrated,'T','F']){
     const d=D[k];if(!d)continue;
     const y=fields[k[0]].map(v=>m[v]);
     if(!seeded&&calibrated.includes(k))y.forEach((v,i)=>{if(Number.isFinite(v))(samples[k]||=[]).push({x:d.x[i],y:v,m:d.mu[i]})});
     if(c!==code||k.startsWith('G'))continue;
     let prev=null;
     if(calibrated.includes(k)){
      if(safeSeed(m.s,m.t))prev=ajustes35.fits[k][fitYear(m.s)];
      else if(previous.some(([,rr])=>rr.some(v=>v.s<m.s))){
       const pk=c+'|'+m.s+'|'+day(m.t);
       if(!priorFits.has(pk))priorFits.set(pk,annual(c,m.s,m.t,Object.fromEntries(previous),native).beta);
       prev=priorFits.get(pk)[k];
      }
     }
     const mu=(prev?predict(d,prev):d.mu).map(Math.fround);
     const z=y.map((v,i)=>Number.isFinite(v)?(v-mu[i])/Math.sqrt(Math.max(.01,mu[i])):NaN);
     const a=residual[k]||=( {sq:0,n:0,xy:0,pairs:0} );
     for(const v of z)if(Number.isFinite(v)){a.sq+=v*v;a.n++}
     if(z.every(Number.isFinite)){a.xy+=z[0]*z[1];a.pairs++}
    }
   }
  }
  for(const k of calibrated)beta[k]=seeded?ajustes35.fits[k][fitYear(s)]:regress(samples[k]||[]);
  for(const [k,a] of Object.entries(residual)){
   const v=a.sq/a.n;if(a.pairs&&v>0)dr[k]=[clip(v,.65,3),clip(a.xy/a.pairs/v,-.32,.32)];
  }
  return bounded(annualCache,key,{beta,dr,source:seeded?'regresión archivada y dispersión local previa':'ajuste por temporadas previas disponibles',muestras:Object.fromEntries(Object.entries(samples).map(([k,a])=>[k,a.length]))},16);
 }
 // V36: Integral para goles, IntegralFD para recuentos; cada familia cae a K12 por separado.
 const label36={G:'goles',K:'tarjetas',C:'córners',T:'tiros totales',S:'tiros a puerta',F:'faltas'};
 const need36={G:[['G','weak'],['T','std'],['S','std']],K:[['K','adapt'],['F','std'],['C','std'],['T','std']],C:[['C','gamma'],['T','std'],['S','std'],['G','std']],T:[['T','adapt']],S:[['S','adapt'],['T','std'],['C','std'],['G','std']],F:[['F','adapt']]};
 function why36(k,st,rows){
  const out=[];
  for(const [j,mode] of need36[k]){
   if(st.fit(j,mode))continue;
   const any=rows.some(r=>fields[j].every(f=>Number.isFinite(r[f])));
   out.push(label36[j]+(any?': historial previo insuficiente en las dos últimas temporadas':': sin datos en el histórico (nulos, no ceros)'));
  }
  return out.length?out.join(' · '):'entradas no calculables';
 }
 function skipped36(code,s,t){
  const seeded=safeSeed(s,t),lab=seeded&&ajustes35.dispersion[code+'_'+s];
  return {beta:{},dr:{},source:lab?'laboratorio · temporadas anteriores':seeded?'regresión archivada y dispersión local previa':'ajuste por temporadas previas disponibles',
   muestras:lab?undefined:seeded?{}:null,entrenamiento:'omitido: ninguna familia avanzada tiene entradas calculables'};
 }

 // ---------- V37 Híbrido DC: Dixon-Coles como respaldo de goles (configuración validada en el laboratorio) ----------
 const DC37={ventana:730,minimo:60,xi:0.004,ridge:20,rho:-0.04},dcCache37=new Map();
 const civil37=t=>{const d=new Date(t);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
 function fitDC37(train,wk){
  const idx=new Map();for(const r of train)for(const e of [r.h,r.a])if(!idx.has(e))idx.set(e,idx.size);
  const n=idx.size,P=2+2*n,b=new Float64Array(P),rows=[];let sy=0;
  for(const r of train){const w=Math.exp(-DC37.xi*(wk-r.d)),h=idx.get(r.h),a=idx.get(r.a);
   rows.push([1,2+h,2+n+a,r.hg,w],[0,2+a,2+n+h,r.ag,w]);sy+=r.hg+r.ag}
  b[0]=Math.log(Math.max(sy/rows.length,.1));
  for(let it=0;it<25;it++){
   const g=new Float64Array(P),H=Array.from({length:P},()=>new Float64Array(P));
   for(const [ho,ia,id,y,w] of rows){
    const eta=b[0]+b[1]*ho+b[ia]-b[id],mu=Math.exp(Math.min(3,Math.max(-5,eta))),r=w*(y-mu),wm=w*mu;
    const c=[0,1,ia,id],j=[1,ho,1,-1];
    for(let x=0;x<4;x++){g[c[x]]+=j[x]*r;for(let z=0;z<4;z++)H[c[x]][c[z]]+=j[x]*j[z]*wm}
   }
   for(let k=2;k<P;k++){g[k]-=DC37.ridge*b[k];H[k][k]+=DC37.ridge}
   for(let k=0;k<P;k++)H[k][k]+=1e-9;
   const st=solve37(H,g);let mx=0;
   for(let k=0;k<P;k++){b[k]+=Math.max(-1,Math.min(1,st[k]));mx=Math.max(mx,Math.abs(st[k]))}
   if(mx<1e-6)break;
  }
  return {idx,b,n};
 }
 function solve37(A,y){const n=y.length,M=A.map((r,i)=>{const x=new Float64Array(n+1);x.set(r);x[n]=y[i];return x});
  for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];
   const d=M[c][c];for(let r=c+1;r<n;r++){const f=M[r][c]/d;if(f)for(let k=c;k<=n;k++)M[r][k]-=f*M[c][k]}}
  const x=new Float64Array(n);for(let r=n-1;r>=0;r--){let s=M[r][n];for(let k=r+1;k<n;k++)s-=M[r][k]*x[k];x[r]=s/M[r][r]}return x}
 // Semana civil (lunes) del partido; solo partidos jugados en los 730 días anteriores a ese lunes: sin información futura.
 function dixonColes(code,t,h,a,rows){
  const dd=civil37(t),wk=dd-((new Date(t).getDay()+6)%7);
  const train=[];let sig=0;
  for(const r of rows){if(!Number.isFinite(r.hg)||!Number.isFinite(r.ag))continue;const d=civil37(r.t);if(d<wk&&d>=wk-DC37.ventana){train.push({h:r.h,a:r.a,hg:r.hg,ag:r.ag,d});sig=(sig*31+d*7+r.hg*3+r.ag)%2147483647}}
  if(train.length<DC37.minimo)return {motivo:`Dixon-Coles: ${train.length} partidos en los ${DC37.ventana} días previos (mínimo ${DC37.minimo})`};
  const key=code+'|'+wk+'|'+train.length+'|'+sig;let m=dcCache37.get(key);
  if(!m){m=fitDC37(train,wk);if(dcCache37.size>400)dcCache37.clear();dcCache37.set(key,m)}
  const hi=m.idx.get(h),ai=m.idx.get(a);
  if(hi==null||ai==null)return {motivo:'Dixon-Coles: equipo sin partidos en la ventana'};
  const {b,n}=m;
  return {goals:[Math.exp(b[0]+b[1]+b[2+hi]-b[2+n+ai]),Math.exp(b[0]+b[2+ai]-b[2+n+hi])],semana:new Date(wk*864e5).toISOString().slice(0,10),partidos:train.length};
 }
 function hybrid(code,s,t,h,a,rows,base,pool,native,engine=5){
  const st=daily(code,rows,t,s);
  // Comprobación previa: solo se entrena si alguna familia avanzada tiene entradas calculables.
  const d=design('GMXshotElo',st,h,a,base,code),pre={};for(const k of ['K','C','T','S','F'])pre[k]=design(k,st,h,a,null,code);
  const params=d||Object.values(pre).some(Boolean)?annual(code,s,t,pool,native):skipped36(code,s,t);
  const trace={motor:names[engine],temporada:s,corte:new Date(day(t)*864e5).toISOString().slice(0,10),ajuste:params.source,muestras:params.muestras,...(params.entrenamiento?{entrenamiento:params.entrenamiento}:{}),componentes:{},
   regularizacion:{vidaDias:150,penalizacionSede:.0001,debil:5,estandar:15,regresion:60},fuerzas:{}};
  const result={trace,stats:{},hybrid:true};
  const record=(k,mode)=>{const f=st.fit(k,mode);if(f)trace.fuerzas[k+'_'+mode]={porEquipo:f.factors(h,a),media:f.mean,tau:f.tau,partidos:f.pairs}};
  const bg=params.beta.GMXshotElo;
  if(d&&bg){
   result.goals=predict(d,bg);
   trace.componentes.G={modelo:'GMXshotElo',componente:'Integral',respaldo:false,xg:d.xg,base:d.mu,entradas:d.x,beta:bg,mu:result.goals};
   record('G','weak');record('T','std');record('S','std');if(d.xg)record('X','weak');
  }else trace.componentes.G={modelo:null,componente:'K12',respaldo:true,
   motivoRespaldo:!d?why36('G',st,rows):'Sin parámetros de regresión GMXshotElo (no hay temporadas previas con remates en los datos cargados)'};
  if(engine>=6&&!result.goals){const G=trace.componentes.G,dc=dixonColes(code,t,h,a,rows);
   if(dc.goals){result.goals=dc.goals;result.dcRho=DC37.rho;trace.componentes.G={modelo:'Dixon-Coles',componente:'Dixon-Coles',respaldo:true,motivoRespaldo:G.motivoRespaldo,mu:dc.goals,rho:DC37.rho,xi:DC37.xi,ridge:DC37.ridge,ventanaDias:DC37.ventana,minimo:DC37.minimo,semana:dc.semana,partidos:dc.partidos}}
   else G.motivoRespaldo+=' · '+dc.motivo}
  for(const k of ['K','C','T','S','F']){
   const f=pre[k],dr=params.dr[k],b=params.beta[k];
   const motivo=!f?why36(k,st,rows):!dr?'Sin dispersión local previa: la liga no tiene una temporada anterior calculable para '+label36[k]
    :cross[k]&&!b?'Sin parámetros de regresión cruzada para '+label36[k]:k==='S'&&!result.stats.T?'Tiros a puerta avanzados requieren tiros totales avanzados (T en respaldo)':null;
   if(motivo){trace.componentes[k]={modelo:null,componente:'K12',respaldo:true,motivoRespaldo:motivo};continue}
   record(k,k==='C'?'gamma':'adapt');for(const v of cross[k]||[])record(v,'std');
   let mu=(cross[k]?predict(f,b):f.mu).map(Math.fround);
   // V38: nivel adaptativo de remates, tiros a puerta y faltas (C) y fortaleza dinámica de las faltas (DTS-F), sobre la media base
   if(engine===7&&typeof V38!=='undefined'){const cf=V38.factorC(t)[k],df=k==='F'?V38.factorF(code,rows,t,s,h,a,mu):null;
    if(cf){mu=mu.map((v,i)=>Math.fround(v*cf[i]));(trace.v38||(trace.v38={}))['C_'+k]=cf}
    if(df){mu=mu.map((v,i)=>Math.fround(v*df[i]));(trace.v38||(trace.v38={})).DTS_F=df}}
   // V39: ajuste validado de remates con alineación OFICIAL; solo existe durante un recálculo manual en la ficha (nunca en el original ni en el worker)
   if(engine===7&&k==='T'&&typeof self!=='undefined'&&typeof self.V39AJ_HOOK==='function'){const v39=self.V39AJ_HOOK(code,t,h,a);if(v39){mu=mu.map((v,i)=>Math.fround(v*v39[i]));trace.v39={T:v39}}}
   if(typeof self!=="undefined"&&self.ARB21MAP){const f_=self.ARB21MAP[code+"|"+t+"|"+h+"|"+a];if(f_&&f_[k]){(self.ARB21LOG||(self.ARB21LOG={}))[code+"|"+t+"|"+h+"|"+a]={...(self.ARB21LOG[code+"|"+t+"|"+h+"|"+a]||{}),[k]:Array.from(mu)};mu=mu.map(v_=>Math.fround(v_*f_[k]))}} // R23 4131 / R25 4133: árbitro designado (K, F) y media base para su historial
   const v=counts(k,mu,...dr,result.stats.T);
   if(!v||!v.mu.every(Number.isFinite)){trace.componentes[k]={modelo:null,componente:'K12',respaldo:true,motivoRespaldo:'Distribución avanzada no finita'};continue}
   result.stats[k]=v;
   trace.componentes[k]={modelo:{K:'adapt150-cross-NB-FGM',C:'gamma-cross-CMP-FGM',T:'adapt150-CMP-FGM',S:'adapt150-cross-binomial',F:'adapt150-compound-FGM'}[k],componente:'IntegralFD',respaldo:false,
    base:f.mu,entradas:f.x,beta:b,mu:v.mu,disp:v.disp,rho:v.rho,conversion:v.rate,tau:st.fit(k,k==='C'?'gamma':'adapt').tau};
  }
  return result;
 }
 function forecast(engine,code,s,t,h,a,rows,base,pool,native){
  if(engine>=5&&engine<=7)return hybrid(code,s,t,h,a,rows,base,pool,native,engine);
  if(!rows.some(r=>Number.isFinite(r.th)&&Number.isFinite(r.ph)))return {trace:{componentes:{G:{modelo:null,motivo:"Sin remates históricos"}}},stats:{}};
  const params=annual(code,s,t,pool,native),st=daily(code,rows,t,s);
  const goal=['GMVshotElo','GMXshotElo','Gshots'][engine-2];
  const d=design(goal,st,h,a,base,code),trace={temporada:s,corte:new Date(day(t)*864e5).toISOString().slice(0,10),ajuste:params.source,muestras:params.muestras,componentes:{}};
  const result={trace,stats:{}};
  trace.regularizacion={vidaDias:150,penalizacionSede:.0001,debil:5,estandar:15,regresion:60};
  trace.fuerzas={};
  function record(k,mode){
   const f=st.fit(k,mode);if(f)trace.fuerzas[k+"_"+mode]={porEquipo:f.factors(h,a),media:f.mean,tau:f.tau,partidos:f.pairs};
  }
  for(const k of ["T","S"])record(k,"std");
  if(engine!==4)record("G","weak");if(d?.xg)record("X","weak");
  if(d&&params.beta[goal]){
   result.goals=predict(d,params.beta[goal]);trace.componentes.G={modelo:goal,xg:d.xg,base:d.mu,entradas:d.x,beta:params.beta[goal],mu:result.goals};
  }else trace.componentes.G={modelo:null,motivo:'Faltan remates previos o parámetros de regresión'};
  if(engine===4)return result;
  for(const k of ['K','C','T','S','F']){
   const f=design(k,st,h,a,null,code),dr=params.dr[k],b=params.beta[k];
   if(!f||!dr||(cross[k]&&!b)||(k==='S'&&!result.stats.T)){trace.componentes[k]={modelo:null,motivo:'Datos previos insuficientes'};continue}
   record(k,k==="C"?"gamma":"adapt");
   for(const v of cross[k]||[])record(v,"std");
   const mu=(cross[k]?predict(f,b):f.mu).map(Math.fround);
   const v=counts(k,mu,...dr,result.stats.T);result.stats[k]=v;
   trace.componentes[k]={modelo:{K:'adapt150-cross-NB-FGM',C:'gamma-cross-CMP-FGM',T:'adapt150-CMP-FGM',S:'adapt150-cross-binomial',F:'adapt150-compound-FGM'}[k],
    base:f.mu,entradas:f.x,beta:b,mu:v.mu,disp:v.disp,rho:v.rho,conversion:v.rate,tau:st.fit(k,k==='C'?'gamma':'adapt').tau};
  }
  return result;
 }
 function controlCounts(k,mu,disp,dEq){
  const n={K:24,C:36,T:60,S:44,F:56}[k],side=mu.map(v=>marginal('K',v,dEq,n));
  return {mu,side,total:marginal('K',sum(mu),disp,2*n),cmp:joint(side,side.map(signed),0).cmp,disp,dEq,rho:0};
 }
 return {dixonColes,setProgress:f=>{progress36=f},controlCounts,names,fields,forecast,tail,poisson,state,design,counts,regress,predict,annual};
})();
