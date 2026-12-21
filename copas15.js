/* R15 · Pronóstico de copas (R14 + clasificaciones automáticas de divisiones inferiores).
   R14 · Pronóstico de copas. Modelo Poisson entre divisiones R10 (coeficientes congelados, sin recalibrar).
   Novedades R14: EFL Cup, historial manual fechado para equipos sin liga cargada, lista de mercados con Rey y Top 5
   (mismos umbrales que la sección europea) y resolución a 90 minutos. No altera ningún motor de liga. */
(function(root){'use strict';
const MODEL={"coef":[0.35347324456565055,0.1907975869082661,0.33903137387670373,0.18234231091920677,0.18500058854172075],"entrenamiento_hasta":"2024-03-17","id":"R10-copas-goles-congelado"};
function predict(model,x){
 if(!Array.isArray(x)||x.length!==6||!x.every(v=>Number.isFinite(v)))throw Error('Datos insuficientes');
 const [gfH,gaH,gfA,gaA,divH,divA]=x;if([gfH,gaH,gfA,gaA].some(v=>v<0)||![divH,divA].every(v=>Number.isInteger(v)&&v>=1&&v<=5))throw Error('División fuera del dominio 1-5');
 const b=model.coef;
 const h=Math.exp(b[0]+b[2]*Math.log(Math.max(.1,gfH))+b[3]*Math.log(Math.max(.1,gaA))+b[4]*(divA-divH));
 const a=Math.exp(b[1]+b[2]*Math.log(Math.max(.1,gfA))+b[3]*Math.log(Math.max(.1,gaH))+b[4]*(divH-divA));
 const pmf=m=>{const p=[Math.exp(-m)];for(let i=1;i<=30;i++)p.push(p[i-1]*m/i);return p};
 const H=pmf(h),A=pmf(a);let total=0,one=0,draw=0,two=0,o25=0,btts=0,home=0,away=0,o15=0,o35=0,home2=0,away2=0;
 for(let i=0;i<=30;i++)for(let j=0;j<=30;j++){const v=H[i]*A[j];total+=v;if(i>j)one+=v;else if(i===j)draw+=v;else two+=v;if(i+j>2)o25+=v;if(i+j>1)o15+=v;if(i+j>3)o35+=v;if(i&&j)btts+=v;if(i)home+=v;if(j)away+=v;if(i>1)home2+=v;if(j>1)away2+=v}
 if(!Number.isFinite(total)||1-total>1e-7||total<=0)throw Error('Cálculo inválido');
 const n=v=>v/total;
 return {lh:h,la:a,'1X2':[n(one),n(draw),n(two)],O15:n(o15),O25:n(o25),O35:n(o35),BTTS:n(btts),local_marca:n(home),visitante_marca:n(away),local_2:n(home2),visitante_2:n(away2)};
}
// Fuentes ligueras cargadas por la app (división actual de cada liga).
const SOURCES={ESP:[['SP1',1],['SP2',2]],ITA:[['I1',1],['I2',2]],ENG:[['E0',1],['E1',2],['E2',3],['E3',4],['EC',5]]};
/* Historial MANUAL fechado (temporada 2026/27) para equipos que juegan copa sin liga disponible en la app ni en PitchAPI.
   pj/gf/ga = partidos y goles de liga en la temporada actual hasta «fecha» (clasificaciones públicas, consultadas el 14-15/12/2026).
   Solo se usa si «fecha» es anterior al partido y como máximo 45 días antes. División: 3 = Primera Federación, 4 = Segunda Federación. */
const MANUAL={ESP:[
 {n:['realzaragoza','zaragoza'],div:3,liga:'Primera Federación G2',pj:16,gf:31,ga:13,fecha:'2026-12-14'},
 {n:['fccartagena','cartagena'],div:3,liga:'Primera Federación G2',pj:16,gf:28,ga:16,fecha:'2026-12-14'},
 {n:['antequeracf','antequera'],div:3,liga:'Primera Federación G2',pj:16,gf:24,ga:20,fecha:'2026-12-14'},
 {n:['uesantandreu','santandreu'],div:3,liga:'Primera Federación G2',pj:16,gf:23,ga:23,fecha:'2026-12-14'},
 {n:['ceeuropa','europa','europafc'],div:3,liga:'Primera Federación G2',pj:16,gf:15,ga:27,fecha:'2026-12-14'},
 {n:['cfrayomajadahonda','rayomajadahonda','majadahonda'],div:3,liga:'Primera Federación G2',pj:16,gf:11,ga:20,fecha:'2026-12-14'},
 {n:['cdmirandes','mirandes'],div:3,liga:'Primera Federación G1',pj:16,gf:20,ga:16,fecha:'2026-12-14'},
 {n:['zamoracf','zamora'],div:3,liga:'Primera Federación G1',pj:15,gf:16,ga:17,fecha:'2026-12-14'},
 {n:['reusfcreddis','reusfcr','reus','reusreddis','reddis'],div:4,liga:'Segunda Federación G2',pj:15,gf:17,ga:19,fecha:'2026-12-14'},
 {n:['arosasc','arosa'],div:4,liga:'Segunda Federación G1',pj:13,gf:20,ga:25,fecha:'2026-12-14'},
 {n:['realavilacf','realavila','avila'],div:4,liga:'Segunda Federación G5',pj:15,gf:14,ga:26,fecha:'2026-12-14'}
],ITA:[],ENG:[]};
const plano=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const sinSiglas=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().split(/[^a-z0-9]+/).filter(w=>w&&!['fc','cf','cd','ce','ue','sc','ud','sd','sad','club','de','futbol','fcr'].includes(w)).join('');
const STOP=new Set(['fc','cf','cd','ce','ue','sc','ud','sd','sad','club','de','del','futbol','fcr','ac','as','ss','us','asd','calcio','afc','rc','rcd','sa','the','y','1909','1913','1919','1928']);
const tokens=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/"[^"]*"/g,' b ').split(/[^a-z0-9]+/).filter(w=>w&&w.length>1&&!STOP.has(w));
// Coincidencia de identidad: claves iguales, o los tokens de un nombre contenidos en el otro con un token distintivo (≥4 letras).
const FILIAL=/["“”'«]\s*[BC]\s*["“”'»]|\s[BC]$|\bII\b|\bB\s*$|Castilla|Atl[eè]tic\b|Promesas|Fortuna|Fabril|Vetusta|Mestalla|Ilicitano|Madrile[ñn]o|Bilbao Athletic|Primavera|U-?2[13]|Under/i;
function mismoEquipo(a,b){if(FILIAL.test(a)!==FILIAL.test(b))return false;const A=tokens(a),B=tokens(b);if(!A.length||!B.length)return false;if(A.join('')===B.join(''))return true;
 const [c,l]=A.length<=B.length?[A,new Set(B)]:[B,new Set(A)];return c.every(t=>l.has(t))&&c.some(t=>t.length>=4&&!['real','atletico','sporting','racing','union','deportivo','club','city','united','town'].includes(t))}
// Historial de divisiones inferiores: manual (fechado) y automático (clasificaciones públicas, api/divisiones).
// De todos los registros compatibles se toma el de MÁS partidos jugados (el más reciente de la temporada); deben ser
// anteriores al partido y de como máximo 45 días antes. Si hay identidad ambigua (dos equipos distintos), no se usa ninguno.
function manual(name,country,before,auto){
 const a=plano(name),b=sinSiglas(name),cands=[];
 for(const x of MANUAL[country]||[])if(x.n.includes(a)||x.n.includes(b))cands.push({...x,fuente:'manual',nombre:x.n[0]});
 for(const x of (auto&&auto[country]&&auto[country].equipos)||[])if(mismoEquipo(name,x.nombre))cands.push({...x,fuente:x.fuente||'automático'});
 const ok=cands.filter(x=>{const t=Date.parse(String(x.fecha).slice(0,10)+'T00:00:00Z');x._t=t;return t<before&&before-t<=45*864e5&&x.pj>=5&&Number.isInteger(x.div)&&x.div>=1&&x.div<=5});
 if(!ok.length)return null;
 const grupos={};for(const x of ok)if(x.fuente!=='manual')(grupos[x.fuente+'|'+x.liga]??=new Set()).add(x.nombre);if(Object.values(grupos).some(g=>g.size>1))return {ok:false,name,reason:'Identidad ambigua: varios equipos compatibles en la misma clasificación'};
 ok.sort((x,y)=>y.pj-x.pj||y._t-x._t);const x=ok[0];
 return {ok:true,manual:true,name,code:x.fuente==='manual'?'MANUAL':'AUTO',liga:x.liga,division:x.div,n:x.pj,gf:x.gf/x.pj,ga:x.ga/x.pj,last:x._t,fecha:String(x.fecha).slice(0,10),fuente:x.fuente}
}
function country(meta){if(!meta)return null;const p=String(meta.pais||'').toUpperCase(),id=String(meta.id||''),n=String(meta.nombre||'').trim();
 if(id==='ss_l6r'||p==='ESP'&&/copa del rey/i.test(n))return 'ESP';
 if(id==='ss_l49'||p==='ITA'&&/coppa italia/i.test(n))return 'ITA';
 if(id==='ss_l2u'||p==='ENG'&&/^(?:the |english )?fa cup$/i.test(n))return 'ENG';
 if(id==='ss_l2v'||p==='ENG'&&/^(?:efl|english league|league|carabao)\s*cup$/i.test(n))return 'ENG';
 return null}
function history(name,country,cache,before,canon,auto){
 const alias={bradfordcity:'bradford',bolognafc1909:'bologna',boltonwanderers:'bolton',blackburnrovers:'blackburn',ipswichtown:'ipswich',lutontown:'luton',oxfordunited:'oxford',peterboroughunited:'peterboro',charltonathletic:'charlton',burtonalbion:'burton',shrewsburytown:'shrewsbury',huddersfieldtown:'huddersfield',cambridgeunited:'cambridge',colchesterunited:'colchester',fleetwoodtown:'fleetwood',exetercity:'exeter',cheltenhamtown:'cheltenham'};
 const norm=s=>{const n=canon(String(s||'').replace(/\s+(?:S\.?A\.?D\.?|S\.?A\.?)$/i,''));return alias[n]||n};const key=norm(name),sources=SOURCES[country]||[],candidates=[];
 const man0=manual(name,country,before,auto),man=man0&&man0.ok?man0:null;
 for(const [code,division]of sources){const rows=cache[code];if(!Array.isArray(rows))continue;const names=[...new Set(rows.flatMap(r=>[r.h,r.a]).filter(x=>norm(x)===key))];if(names.length>1)return {ok:false,reason:'Identidad ambigua en '+code,name};if(names.length!==1)continue;const exact=names[0],prior=rows.filter(r=>Number.isFinite(r.t)&&r.t<before&&r.t>=before-365*864e5&&Number.isInteger(r.hg)&&Number.isInteger(r.ag)&&r.hg>=0&&r.ag>=0&&(r.h===exact||r.a===exact)).sort((a,b)=>a.t-b.t);if(prior.length)candidates.push({code,division,name:exact,rows:prior,last:prior[prior.length-1].t})}
 candidates.sort((a,b)=>b.last-a.last);
 // Un historial liguero de hace más de 45 días con un historial manual más reciente indica cambio de categoría (p. ej. descenso): manda el manual.
 if(man&&(!candidates.length||candidates[0].last<man.last-45*864e5))return man;
 if(!candidates.length)return man0||{ok:false,name,reason:'Sin historial liguero previo ni clasificación de división inferior'};
 if(candidates.length>1&&candidates[0].last===candidates[1].last)return {ok:false,name,reason:'Identidad/división ambigua'};
 const h=candidates[0];h.rows=h.rows.slice(-20);h.n=h.rows.length;if(h.n<5)return man||{...h,ok:false,reason:'Sólo '+h.n+' partidos previos; mínimo 5'};
 h.gf=h.rows.reduce((s,r)=>s+(r.h===h.name?r.hg:r.ag),0)/h.n;h.ga=h.rows.reduce((s,r)=>s+(r.h===h.name?r.ag:r.hg),0)/h.n;h.ok=true;return h;
}
// Mercados con las mismas claves y nombres que la sección europea (para Rey, Top 5, Predicciones y Cuotas altas).
const nombre=(k,H,A)=>({"1":"Gana "+H,"X":"Empate","2":"Gana "+A,"1X":H+" o empate (1X)","X2":A+" o empate (X2)","12":"Gana cualquiera (12)","Ambos marcan":"Ambos marcan: sí",
 "+1.5 goles":"Más de 1,5 goles","+2.5 goles":"Más de 2,5 goles","+3.5 goles":"Más de 3,5 goles","Local +0.5":H+" marca más de 0,5","Local +1.5":H+" marca más de 1,5","Visitante +0.5":A+" marca más de 0,5","Visitante +1.5":A+" marca más de 1,5"})[k];
function lista(p,H,A){const r=p['1X2'];
 return [["1",r[0]],["X",r[1]],["2",r[2]],["1X",r[0]+r[1]],["X2",r[1]+r[2]],["12",r[0]+r[2]],["Ambos marcan",p.BTTS],["+1.5 goles",p.O15],["+2.5 goles",p.O25],["+3.5 goles",p.O35],
  ["Local +0.5",p.local_marca],["Local +1.5",p.local_2],["Visitante +0.5",p.visitante_marca],["Visitante +1.5",p.visitante_2]].map(([k,v])=>({k,t:nombre(k,H,A),p:v,fam:'goles',estado:'copa'}))}
// Mismos umbrales que la Rey y el Top 5 europeos: Top 5 entre 62 % y 93 % con justa ≥ 1,20 (un mercado por familia y raíz); Rey ≥ 66 %.
function seleccion(L,precio){
 // R21 (16/12/2026, decisión del usuario): cuota real con p ≥ 70 % y sin tope superior; si no hay, cuota teórica (1/p ≥ 1,12) con p ≥ 70 %.
 // Top 5: puestos 1–3 con cuota real (completados con teórica si faltan); puestos 4–5 siempre con cuota teórica. «Gana cualquiera» excluido.
 const E=typeof precio==="function"?precio:()=>"NO_HAY",ok=x=>x.k!=="12",por=(a,b)=>b.p-a.p;
 const fk=x=>/^(1|X|2|1X|X2|12)$/.test(x.k)?x.fam+"|"+x.k:x.fam+String(x.k)[0];
 const real=L.filter(x=>ok(x)&&x.p>=0.70&&E(x)==="SI").map(x=>({...x,real:true})).sort(por);
 const teor=L.filter(x=>ok(x)&&x.p>=0.70&&x.p<=0.93&&1/x.p>=1.12-1e-9&&E(x)!=="NO_MIN").map(x=>({...x,real:false})).sort(por);
 const vistas=new Set(),top=[],add=(x,n)=>{if(top.length>=n||vistas.has(fk(x)))return;vistas.add(fk(x));top.push(x)};
 const sinReal=teor.filter(x=>E(x)==="NO_HAY"); // en Rey y puestos 1–3 la teórica solo si no hay cuota real
 for(const x of real)add(x,3);for(const x of sinReal)add(x,3);for(const x of teor)add(x,5);
 return {rey:real[0]||sinReal[0]||null,top};
}
function forecast(match,meta,cache,canon,auto){const c=country(meta);if(match.neutral===true)return {ok:false,reason:'Campo neutral: falta validar este escenario'};if(!c)return {ok:false,reason:'Copa no incluida'};if(!Number.isFinite(match.t)||!match.h||!match.a||canon(match.h)===canon(match.a))return {ok:false,reason:'Encuentro inválido'};
 const before=match.t,h=history(match.h,c,cache,before,canon,auto),a=history(match.a,c,cache,before,canon,auto);
 if(!h.ok||!a.ok)return {ok:false,country:c,h,a,reason:'Historial insuficiente o identidad ambigua'};
 const p=predict(MODEL,[h.gf,h.ga,a.gf,a.ga,h.division,a.division]),L=lista(p,match.h,match.a);
 return {ok:true,country:c,h,a,p,lista:L,sel:seleccion(L),model:MODEL.id,experimental:true,scope:'90 minutos',venue_assumption:'campo del local; sede no verificada'};}
const API={country,history,manual,mismoEquipo,tokens,forecast,lista,seleccion,nombre,sources:c=>SOURCES[c]||[],predict:x=>predict(MODEL,x),model:MODEL,MANUAL};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else{root.COPAS15=API;root.COPAS14=API;root.COPAS13=API}
})(typeof self!=='undefined'?self:this);
