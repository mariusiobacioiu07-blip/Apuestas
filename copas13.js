/* Proyección experimental de copas: coeficientes congelados R10; no altera motores de liga. */
(function(root){'use strict';
const MODEL={"solo_laboratorio":true,"coef":[0.35347324456565055,0.1907975869082661,0.33903137387670373,0.18234231091920677,0.18500058854172075],"formula_h":["intercept_h","intercept_a=0","log(gf_h>=.1)","log(ga_a>=.1)","div_a-div_h"],"formula_a":["intercept_h=0","intercept_a","log(gf_a>=.1)","log(ga_h>=.1)","div_h-div_a"],"test_cerrado":"2024/25; ya visto en R9, no validaci\u00f3n independiente","entrenamiento_hasta":"2024-03-17"};
function predict(model,x){
 if(!Array.isArray(x)||x.length!==6||!x.every(v=>Number.isFinite(v)))throw Error('Datos insuficientes');
 const [gfH,gaH,gfA,gaA,divH,divA]=x;if([gfH,gaH,gfA,gaA].some(v=>v<0)||![divH,divA].every(v=>Number.isInteger(v)&&v>=1&&v<=5))throw Error('Fuera del dominio inglés 1-5');
 const b=model.coef;if(!Array.isArray(b)||b.length!==5||!b.every(Number.isFinite))throw Error('Modelo inválido');
 const h=Math.exp(b[0]+b[2]*Math.log(Math.max(.1,gfH))+b[3]*Math.log(Math.max(.1,gaA))+b[4]*(divA-divH));
 const a=Math.exp(b[1]+b[2]*Math.log(Math.max(.1,gfA))+b[3]*Math.log(Math.max(.1,gaH))+b[4]*(divH-divA));
 const pmf=m=>{const p=[Math.exp(-m)];for(let i=1;i<=30;i++)p.push(p[i-1]*m/i);return p};
 const H=pmf(h),A=pmf(a);let total=0,one=0,draw=0,two=0,over=0,btts=0,home=0,away=0,o15=0,o35=0;
 for(let i=0;i<=30;i++)for(let j=0;j<=30;j++){const v=H[i]*A[j];total+=v;if(i>j)one+=v;else if(i===j)draw+=v;else two+=v;if(i+j>2)over+=v;if(i+j>1)o15+=v;if(i+j>3)o35+=v;if(i&&j)btts+=v;if(i)home+=v;if(j)away+=v}
 if(!Number.isFinite(total)||1-total>1e-7||total<=0)throw Error('Cola excesiva o cálculo inválido');
 return {lh:h,la:a,'1X2':[one/total,draw/total,two/total],O25:over/total,O15:o15/total,O35:o35/total,BTTS:btts/total,local_marca:home/total,visitante_marca:away/total};
}

const SOURCES={ESP:[['SP1',1],['SP2',2]],ITA:[['I1',1],['I2',2]],ENG:[['E0',1],['E1',2],['E2',3],['E3',4],['EC',5]]};
function country(meta){if(!meta)return null;const p=String(meta.pais||'').toUpperCase(),id=String(meta.id||''),n=String(meta.nombre||'');if(id==='ss_l6r'||p==='ESP'&&/copa del rey/i.test(n))return 'ESP';if(id==='ss_l49'||p==='ITA'&&/coppa italia/i.test(n))return 'ITA';if(id==='ss_l2u'||p==='ENG'&&/^(?:the |english )?fa cup$/i.test(n.trim()))return 'ENG';return null}
function history(name,country,cache,before,canon){
 const alias={bradfordcity:'bradford',bolognafc1909:'bologna',boltonwanderers:'bolton',blackburnrovers:'blackburn',ipswichtown:'ipswich',lutontown:'luton',oxfordunited:'oxford',peterboroughunited:'peterboro',charltonathletic:'charlton',burtonalbion:'burton',shrewsburytown:'shrewsbury',huddersfieldtown:'huddersfield',cambridgeunited:'cambridge',colchesterunited:'colchester',fleetwoodtown:'fleetwood',exetercity:'exeter',cheltenhamtown:'cheltenham'};const norm=s=>{const n=canon(String(s||'').replace(/\s+(?:S\.?A\.?D\.?|S\.?A\.?)$/i,''));return alias[n]||n};const key=norm(name),sources=SOURCES[country]||[],candidates=[];
 for(const [code,division]of sources){const rows=cache[code];if(!Array.isArray(rows))continue;const names=[...new Set(rows.flatMap(r=>[r.h,r.a]).filter(x=>norm(x)===key))];if(names.length>1)return {ok:false,reason:'Identidad ambigua en '+code,name};if(names.length!==1)continue;const exact=names[0],prior=rows.filter(r=>Number.isFinite(r.t)&&r.t<before&&r.t>=before-365*864e5&&Number.isInteger(r.hg)&&Number.isInteger(r.ag)&&r.hg>=0&&r.ag>=0&&(r.h===exact||r.a===exact)).sort((a,b)=>a.t-b.t);if(prior.length)candidates.push({code,division,name:exact,rows:prior,last:prior[prior.length-1].t})}
 if(!candidates.length)return {ok:false,name,reason:'Sin historial liguero previo identificado'};
 candidates.sort((a,b)=>b.last-a.last);if(candidates.length>1&&candidates[0].last===candidates[1].last)return {ok:false,name,reason:'Identidad/división ambigua'};
 const h=candidates[0];h.rows=h.rows.slice(-20);h.n=h.rows.length;if(h.n<5)return {...h,ok:false,reason:'Sólo '+h.n+' partidos previos; mínimo 5'};
 h.gf=h.rows.reduce((s,r)=>s+(r.h===h.name?r.hg:r.ag),0)/h.n;h.ga=h.rows.reduce((s,r)=>s+(r.h===h.name?r.ag:r.hg),0)/h.n;h.ok=true;return h;
}
function forecast(match,meta,cache,canon){const c=country(meta);if(match.neutral===true)return {ok:false,reason:'Campo neutral: falta validar este escenario'};if(!c)return {ok:false,reason:'Copa no incluida en esta entrega'};if(!Number.isFinite(match.t)||!match.h||!match.a||canon(match.h)===canon(match.a))return {ok:false,reason:'Encuentro inválido'};const h=history(match.h,c,cache,match.t,canon),a=history(match.a,c,cache,match.t,canon);if(!h.ok||!a.ok)return {ok:false,country:c,h,a,reason:'Historial insuficiente o identidad ambigua'};const p=predict(MODEL,[h.gf,h.ga,a.gf,a.ga,h.division,a.division]);return {ok:true,country:c,h,a,p,model:'R10-copas-goles-congelado',experimental:true,scope:'90 minutos',venue_assumption:'campo del local; sede no verificada'};}
const API={country,history,forecast,sources:c=>SOURCES[c]||[],predict:x=>predict(MODEL,x),model:MODEL};if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.COPAS13=API;
})(typeof self!=='undefined'?self:this);
