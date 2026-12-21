// Núcleo compartido de cálculo y selección: la ficha de la app y la exportación ejecutan este mismo código.
// Se evalúa dentro del ámbito de cada uno (index.html lo hace dentro de su bloque principal) para usar sus mismas variables.
function NUCLEO37_FUENTE(){
var NUCLEO37="38.0";
function bloqueOU(nombre,m,d,n=2,val,soloCerca=1.6,extra=null,pmf=null){return cabOU+lineas(m,n).map(l=>{
 const p0=cal(pmf?V35.tail(pmf,l):masDe(l,m,d),CAT),g25=nombre==="goles"&&l===2.5,v41=typeof V41!=="undefined"&&V41.on;
 const p=v41?V41.p(`Más de ${coma(l)} ${nombre}`,p0):p0,pU=v41?V41.p(`Menos de ${coma(l)} ${nombre}`,1-p0):1-p0; // V41 TEST (sin V41: idéntico)
 const vO=val&&(r=>superaLinea(val(r),l,extra?extra(r):0));
 const vU=val&&(r=>{const o=vO(r);return o==null?null:!o});
 const o=evalua(vO);
 if(typeof job!=="undefined"&&job?.full&&target34&&target34.t>=job.since)displayLines35.push({nombre,linea:l,p,evalua:vO,candidata:Math.abs(l-m)<=soloCerca});
 if(Math.abs(l-m)<=soloCerca)CAND.push([`Más de ${coma(l)} ${nombre}`,p,CAT,o,g25?"O25":null,vO],[`Menos de ${coma(l)} ${nombre}`,pU,CAT,o==null?null:!o,g25?"U25":null,vU]);
 return filaOU(l,p,o)}).join("")}
function analizaCore(H,A,pasado){PAS=!!pasado;
 const res=$("res");CAND=[];displayLines35=[];
 if(H===A){if(SIL)return;res.innerHTML=`<div class="card">Elige dos equipos distintos.</div>`;return}
 const C=clasificacion(),pos=e=>C.pos[e]?C.pos[e]+"º":"–",eH=esc(H),eA=esc(A);
 const h2h=P.filter(r=>(r.h===H&&r.a===A)||(r.h===A&&r.a===H)).slice(-6);
 const wH=h2h.length/(h2h.length+12);
 const esper=(m,kh,ka)=>esperP(m,H,A,kh,ka);
 const mg=ajustar("hg","ag");
 if(!mg){if(SIL)return;res.innerHTML=`<div class="card">Hacen falta al menos 30 partidos jugados. Carga también la temporada anterior.</div>`;return}
 const baseGoals=esper(mg,"hg","ag"),fixture=target34||pasado||(typeof seleccion!=="undefined"?seleccion:null);
 if(typeof V41!=="undefined")V41.inicio(H,A,fixture,$("liga").value);
 const prediction=forecast35($("liga").value,fixture?.t??Date.now(),fixture?.s??sAct,H,A,baseGoals);
 if(prediction&&!prediction.goals&&motor35<5){if(typeof missingModels35!=="undefined"&&target34)missingModels35.set(version34()+"|"+firma(code34,target34),prediction.trace);if(!SIL)res.innerHTML=card(V35.names[motor35],"","Datos previos insuficientes para el motor seleccionado.");return}
 const pg=prediction?.goals?prediction:null; // familia de goles avanzada; si no, K12 completo
 let [lh,la]=pg?.goals||baseGoals;
 // V38 (AH): nivel goleador adaptativo global, un factor para el local y otro para el visitante (solo fechas anteriores)
 const v38=motor35===7&&typeof V38!=="undefined",AH38=v38?V38.factorAH(fixture?.t??Date.now()):null;
 if(AH38){lh*=AH38[0];la*=AH38[1]}
 const m1=ajustar("hh","ha"),m2=ajustar("h2","a2");
 // reparto de goles entre las dos partes (si hay datos), manteniendo el total
 let s1h=0.45,s1a=0.45;
 if(m1&&m2){const[a1,b1]=esper(m1,"hh","ha"),[a2,b2]=esper(m2,"h2","a2");s1h=a1/(a1+a2);s1a=b1/(b1+b2)}
 if(pg){s1h=Math.min(.95,Math.max(.05,s1h));s1a=Math.min(.95,Math.max(.05,s1a))}
 if(v38)s1h=s1a=V38.repartoLiga(P); // V38 (HlC): reparto de la liga, contraído hacia 0,45
 const L1=[lh*s1h,la*s1a],L2=[lh*(1-s1h),la*(1-s1a)];
 const N=pg?12:9,mat=(x,y)=>{const M=[];let s=0;for(let i=0;i<N;i++){M[i]=[];for(let j=0;j<N;j++){M[i][j]=pois(i,x)*pois(j,y);s+=M[i][j]}}for(const f of M)for(let j=0;j<N;j++)f[j]/=s;return M};
 const MF=mat(lh,la),M1=mat(...L1),M2=mat(...L2);
 // V37: corrección Dixon-Coles sobre la matriz final cuando los goles vienen del respaldo Dixon-Coles
 if(pg?.dcRho){const r=pg.dcRho;MF[0][0]*=1-lh*la*r;MF[0][1]*=1+lh*r;MF[1][0]*=1+la*r;MF[1][1]*=1-r;let z=0;for(const f of MF)for(const v of f)z+=v;for(const f of MF)for(let j=0;j<N;j++)f[j]/=z}
 // V38 (HlC): 1.ª y 2.ª parte coherentes con la matriz del partido completo
 const J38=v38?V38.coherencia(MF,M1,M2,N):null;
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
 if(J38){for(const k in HF)delete HF[k];mas1=igu=mas2=0;for(let a=0;a<N;a++)for(let b=0;b<N;b++)for(let c=0;a+c<N;c++)for(let d=0;b+d<N;d++){const p=J38.J[J38.ix(a,b,c,d)];if(!p)continue;const k=r_(a,b)+"/"+r_(a+c,b+d);HF[k]=(HF[k]||0)+p;if(a+b>c+d)mas1+=p;else if(a+b===c+d)igu+=p;else mas2+=p}}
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
 // R21 (16/12/2026, decisión del usuario): cuota real con p ≥ 70 % y sin tope superior; si no hay, cuota teórica (1/p ≥ 1,12) con p ≥ 70 %
 // (y hasta 90 %); Top 5: puestos 1–3 con cuota real (completados con teórica si faltan) y puestos 4–5 siempre con cuota teórica.
 const famK=c=>c[2]+"|"+c[0].replace(/\d+,\d/,"#"),real21={},teor21={};
 for(const c of CAND){const[t,p,cat]=c;if(c[4]==="12"||t==="Gana cualquiera (12)"||pen(cat)>=1||!(p>=.70))continue;const k=famK(c),sc=p-pen(cat),e=eleg41(c,H,A); // ciego: solo SI / NO_MIN / NO_HAY
  if(e==="SI"){if(!real21[k]||real21[k].sc<sc)real21[k]={c,sc,real:true}}
  if(e!=="NO_MIN"&&p<=.9&&1/p>=min342-1e-9){ // R22: con cuota real < mínimo no se usa la teórica
   if(!teor21[k]||teor21[k].sc<sc)teor21[k]={c,sc,real:false}}}
 const fams=real21,porSc=(a,b)=>b.sc-a.sc,R21=Object.values(real21).sort(porSc),T21=Object.values(teor21).sort(porSc),T21s=T21.filter(x=>eleg41(x.c,H,A)==="NO_HAY"); // T21s: sin cuota real (Rey y puestos 1–3)
 const armaT5=ex=>{const v=new Set(),o=[],add=(x,n)=>{const k=famK(x.c);if(o.length>=n||v.has(k)||(ex&&x.c[0]===ex))return;v.add(k);o.push(x)};for(const x of R21)add(x,3);for(const x of T21s)add(x,3);for(const x of T21)add(x,5);return o};
 let t5=!SIL&&replay?replay.t5.map((c,i)=>{const r=restaurar(c);return {c:r,real:i<3&&eleg41(r,H,A)==="SI"}}):armaT5(null);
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
  if(contra(evc,p)||p<.66||(!opt34&&p>.82)||(motor35!==7&&!fiable(cat)))continue; // V38: la Rey ya no exige fiabilidad
  if(!rey||sc>rey.s2)rey={c,s2:sc,mo:price34(c,H,A)};
 }
 if(!rey)for(const {c,sc} of T21s){const [t,p,cat,o,id,evc]=c;if(contra(evc,p)||p<.66||(motor35!==7&&!fiable(cat)))continue;rey={c,s2:sc,mo:null,teor:true};break} // R21: respaldo con cuota teórica
 if(rey&&!(!SIL&&replay))t5=armaT5(rey.c[0]); // R31: el Top 5 son las mejores selecciones DESPUÉS de la rey; ninguna es igual que ella
 if(SIL){if(target34){RR=target34;for(const c of CAND)c[3]=evalua(c[5])}if(hook34)hook34({lh,la,t5,rey,FI,H,A,pen,fams,contra,fiable,prediction,pg,N,s1h,s1a,MF,M1,M2,HF,mas1,igu,mas2,top,cand:CAND,v41:typeof V41!=="undefined"?V41.diagnostico():null});REYSIL=rey?{nom:rey.c[0],p:rey.c[1],o:rey.c[3]}:null;return}
 if(replay)rey=replay.rey?{c:restaurar(replay.rey),mo:replay.mo,val:replay.val}:null;
 fija22(H,A,t5,rey,top,FI,lh,la,prediction?.trace);
 const hist=BT&&BT.rey&&BT.rey.n>=10?`<p class="rh">En simulación histórica la apuesta rey acertó <b>${BT.rey.ok} de ${BT.rey.n}</b> (${pct(BT.rey.ok/BT.rey.n)}; decía de media ${pct(BT.rey.sp/BT.rey.n)}).</p>`:"";
 const reyHTML=rey?optimHtml34(rey,H,A,hist,eqHist)
  :`<div class="rey no"><div class="rk">La apuesta rey</div><div class="rt">Hoy no hay</div><p class="rp">${statsOnly34?"Ninguna selección cumple los criterios estadísticos.":"Ninguna apuesta combina fiabilidad y una cuota que merezca la pena. Mejor no forzar."}</p>${hist}</div>`;
 const top5=t5.length?card("Top 5 apuestas del modelo",pasado?(replay?"Selección original del móvil.":"Selección reconstruida con los datos anteriores.")+ (RR?" "+cuentaTop(t5.map(x=>x.c[3])):""):"De más a menos fiable según los datos y lo que ha acertado esta temporada. Las cuotas previas disponibles se rellenan automáticamente. La casilla permite simular otro precio sin alterar la selección.",
  reyHTML+`<div class="rotulo">Top 5 <small>Toca una selección para ver más</small></div><ol class="t5">${t5.map((x5)=>{const {c:[t,p,cat,o,id,evf]}=x5;const[lo,hi]=rango(p),min=hi,mo=price34([t,p,cat,o,id],H,A);
   return`<li><details><summary><div class="t5h"><b>${esc(t)}</b>${mk(o)}</div><span class="precio">Justa ${lo.toFixed(2)}　Mínima ${alza(hi)} ${contra(evf,p)?"⚠":""}${etiqueta33(t,id,H,A)}${x5.real===false||!mo?"<br><small>Cuota teórica"+(mo?" · selección por modelo":" · real no disponible")+"</small>":""}</span><strong>${pct(p)}</strong></summary>${et(cat)}
   <div class="t5d">Probabilidad ${pct(p)} · cuota justa <b>${lo.toFixed(2)}</b> · mínima <b>${alza(hi)}</b></div>${contra(evf,p)?`<div class="t5d"><span class="ko"><b>⚠ Los datos de los equipos no lo respaldan</b></span> (se cumplió bastante menos de lo que dice el modelo).</div>`:""}${eqHist(evf)}${mqTxt(id,p)}
   ${evHtml34(mo,p)}
   ${pasado?"":`<div class="t5c"><label>Simular cuota <input class="cq" data-p="${p}" inputmode="decimal" placeholder="ej. ${(min+.1).toFixed(2)}"></label><span class="vd"></span></div>`}</details></li>`}).join("")}</ol>
  <p class="sub" style="margin:8px 0 0">Corte de 1,12 por selección: cuota real previa o, si no hay, la teórica (justa). El VE es informativo.</p>`):reyHTML;
 const resumen=(statsOnly34?`<p class="mute">Reconstrucción · Mínimo real 1,12</p>`:"")+top5+(av?`<div class="ojo"><ul>${av}</ul></div>`:"")+`<div class="ver"><h3>Lo que dicen los datos</h3><p style="margin:0 0 8px;font-size:16px"><b>${esc(frase)}</b> Marcador más probable: ${sc[0][1]} (${pct(sc[0][0])}).</p>
  ${evs.length?`<p style="margin:0 0 8px;font-size:18px"><b>Resumen general · ${ac} de ${evs.length} aciertos</b></p>`:""}${top.length?`<ul>${top.map(([t,p,c,o])=>`<li>${esc(t)}: <b>${pct(p)}</b> <span style="opacity:.75">(cuota justa ${cuota(p)})</span> ${et(c)}${mk(o)}</li>`).join("")}</ul>`:"<p>Ningún mercado pasa del 62 %: partido difícil de predecir.</p>"}
  <p>Los mercados más probables de todas las pestañas (entre 62 % y 93 %; límite estadístico del resumen). ${""?"":BT&&BT.nP?`Todas las probabilidades salen del mismo cálculo, así que son coherentes entre sí (el 1X2 suma 100 %).`:""}</p></div>`
  +(Object.keys(FI).length&&!pasado?card("Fiabilidad en esta liga","Mide al modelo, no a los equipos: lo que acertó esta temporada en cada tipo de mercado, en todos los partidos de la liga, cuando daba entre 62 % y 93 %.",`<ul class="lst">${Object.entries(FI).sort((a,b)=>b[1].dif-a[1].dif).map(([c,v])=>`<li><span>${et(c)}</span><span>${esc(c)}</span><span class="dim" style="text-align:right">decía ${pct(v.sp/v.n)} · acertó ${pct(v.ok/v.n)}<br>${v.n} casos</span></li>`).join("")}</ul>`):"")
  +card("Cómo se calcula","",comoSeCalcula37());

 const T={resumen:["Resumen",resumen],equipos:["Equipos",null],alineaciones:["Alineaciones",""],tendencias:["Tendencias",null],goles:["Goles",g],corners:["Córners",co],tarjetas:["Tarjetas",ta],tiros:[fa?"Tiros y faltas":"Tiros",ti+fa],tabla:["Clasificación",tabla]};
 if(!co)delete T.corners;
 if(!ta)delete T.tarjetas;
 if(!T[TAB])TAB="resumen";
 ULT={T,eq,H,A,cuotaRev:typeof revisionMotor41==="function"?revisionMotor41(seleccion)?.at:null};
 const dP=pasado?new Date(pasado.t):null;
 const avisoTarjetas=ta&&posibleDoble&&RR&&(RR.hr>0||RR.ar>0)?" El CSV no distingue las rojas directas de las dobles amarillas. Las líneas de tarjetas sin resultado seguro quedan fuera del balance.":"";
 const aviso=pasado&&pasado.ok?`<div class="mute" style="margin:8px 0">${dstr(dP)} · ${mk(true)} acierto · ${mk(false)} fallo · Sin marca si faltan datos.${avisoTarjetas}</div>`:"";
 titulo25(H+" vs "+A,$("liga").value);
 res.innerHTML=` <div class="tabs" role="tablist">${Object.entries(T).map(([k,[n]])=>`<button role="tab" data-t="${k}" aria-selected="${k===TAB}">${n}</button>`).join("")}</div><div id="vivo22"></div><div class="vs"><div><b>${eH}</b><small>${pos(H)} · local</small></div><div class="xg">${lh.toFixed(1)} – ${la.toFixed(1)}</div><div><b>${eA}</b><small>${pos(A)} · visitante</small></div></div>
 <p class="mute" style="text-align:center;margin:6px 0 0">${V35.names[motor35]}${prediction?.trace.componentes.G.modelo==="GMXshotElo"&&!prediction.trace.componentes.G.xg?" · base de goles sin xG":""}${motor35>=5&&prediction?" · "+comp36(prediction.trace):""}${motor35===7&&typeof aviso38==="function"?aviso38():""} · Goles previstos antes del inicio</p>${motor35>=5&&prediction?respaldos37(prediction.trace):""}
<div id="panel"></div>`+aviso;
 pinta();centrar25();window.scrollTo(0,0)}

// Respaldos de la ficha: familia, componente y motivo
function respaldos37(tr){
 const n={G:"Goles",K:"Tarjetas",C:"Córners",T:"Tiros",S:"A puerta",F:"Faltas"};
 const l=Object.entries(n).map(([k,t])=>{const c=tr.componentes[k];if(!c?.respaldo)return null;
  return`<li><b>${t}</b>: ${c.componente==="Dixon-Coles"?"Dixon-Coles":c.modelo?"K12":"sin modelo"} · ${esc(c.motivoRespaldo||c.motivo||"")}</li>`}).filter(Boolean);
 return l.length?`<details class="mute" style="margin:4px 0 0"><summary>Motivos de los respaldos</summary><ul class="lst">${l.join("")}</ul></details>`:"";
}
// Descripción real del motor seleccionado
function comoSeCalcula37(){
 const p=s=>`<p class="sub" style="margin:0 0 8px">${s}</p>`;
 if(motor35>=5)return p("<b>Goles.</b> Integral: fuerzas de ataque y defensa de cada equipo (partidos de esta temporada y la anterior; uno de hace 5 meses pesa la mitad), corregidas con remates, tiros a puerta y Elo mediante una regresión archivada. Probabilidades con Poisson.")
  +(motor35>=6?p("<b>Si la liga no tiene remates:</b> Dixon-Coles con los partidos de los 730 días anteriores al lunes de la semana (peso exp(−0,004·días), regularización 20, corrección de marcadores bajos ρ = −0,04). Si tampoco hay datos suficientes (60 partidos), K12."):p("<b>Si la liga no tiene remates:</b> K12."))
  +p("<b>Tarjetas, córners, tiros, tiros a puerta y faltas.</b> IntegralFD: fuerzas por equipo y regresión cruzada con otras estadísticas, con distribuciones propias de cada familia (binomial negativa, Conway-Maxwell-Poisson, Poisson compuesta, aclarado binomial) y correlación entre equipos. Si faltan datos, K12 para esa familia.")
  +p("<b>K12:</b> fuerzas multiplicativas corregidas por rival y campo, peso con vida media de 150 días, mezcla con el cara a cara y Poisson o binomial negativa.")
  +(motor35===7?p("<b>Ajustes V38 (validados con partidos de 2025 y 2026, solo con datos anteriores a cada partido):</b>")
   +p("<b>Nivel goleador adaptativo (AH).</b> Los goles esperados de local y visitante se multiplican por un factor común a todas las ligas: (goles reales recientes + 300) / (goles previstos por el motor base + 300). Cada partido anterior pesa exp(−días/60) y los goles se cuentan hasta 3. Corrige que el motor base se adaptaba tarde cuando cambia el nivel goleador y que infravaloraba la ventaja de jugar en casa.")
   +p("<b>Goles por partes (HlC).</b> El reparto entre 1.ª y 2.ª parte es el de la liga con los partidos anteriores, contraído hacia el 45 % (peso de 300 goles). Las dos partes y el descanso/final se ajustan para que sumen exactamente el resultado final previsto.")
   +p("<b>Remates, tiros a puerta y faltas (C).</b> Mismo ajuste de nivel que los goles, por familia y por lado (peso de 100 partidos).")
   +p("<b>Faltas dinámicas (DTS-F).</b> Filtro de Kalman por liga que sigue la tendencia de faltas de cada equipo y se combina con el motor base con un coeficiente estimado en los semestres anteriores.")
   +p("<b>Líneas simétricas (S).</b> Las líneas de Más/Menos se generan a la misma distancia por encima y por debajo de la media.")
   +p("<b>Apuesta rey.</b> Igual que antes, pero ya no exige un historial mínimo de fiabilidad del tipo de mercado. Se mantienen los demás filtros (66 %, cuota mínima 1,20, historial de los equipos)."):"")
  +p("Cada familia usa un único componente; no se mezclan motores. El filtro por liga limita los mercados mostrados. Sin IA.");
 if(motor35>=2)return p("Motor "+esc(V35.names[motor35])+": fuerzas por equipo con remates y regresión archivada; recuentos con IntegralFD cuando hay datos. Sin IA.");
 return p("Para cada equipo se estiman los goles y las demás estadísticas disponibles, corrigiendo por la calidad de cada rival y por si jugó en casa o fuera. Los partidos recientes pesan más (uno de hace 5 meses pesa la mitad). Se mezclan con el cara a cara y se pasan a probabilidades con Poisson para los goles y la binomial negativa cuando hay mayor dispersión. Sin IA.");
}

}
function fuenteNucleo37(){const s=String(NUCLEO37_FUENTE);return s.slice(s.indexOf("{")+1,s.lastIndexOf("}"))}
