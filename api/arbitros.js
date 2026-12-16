// Lab21 · api/arbitros.js (PROPUESTA, no desplegada). Árbitros designados leídos de las webs OFICIALES, sin claves ni APIs de pago.
//  Serie A  → legaseriea.it (nota «Le designazioni arbitrali della Nª», normalmente el miércoles)
//  LaLiga   → rfef.es (nota diaria con PDF «designaciones … Primera División», el día anterior a cada partido)
//  EFL (Championship, League One, League Two) → efl.com (nota «Referee appointments», a mitad de semana)
//  Premier  → premierleague.com (nota «referee appointments» localizada en su mapa del sitio; equipos desde la página pública de cada partido)
//  Escocia: sin fuente oficial con formato fiable localizada (sin ajuste).
// Respuesta: {generado, fuentes:{…estado}, partidos:[{code,fecha:'AAAA-MM-DD',hora,local,visitante,arbitro,fuente}]}. Caché de 30 min en Vercel.
'use strict';
const zlib=require('zlib');
const UA={'User-Agent':'Mozilla/5.0 (pronosticos; lectura de designaciones oficiales)','Accept-Language':'es,en;q=0.8'};
const get=async(u,bin)=>{const r=await fetch(u,{headers:UA,redirect:'follow',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(u+' → '+r.status);return bin?Buffer.from(await r.arrayBuffer()):r.text()};
const limpia=s=>String(s).replace(/&nbsp;| /g,' ').replace(/&amp;/g,'&').replace(/&#0?39;|&rsquo;/g,"'").replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const titulo=s=>s.toLowerCase().replace(/(^|[\s\-'.])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase());
const anyo=(dd,mm)=>{const h=new Date(),y=h.getUTCFullYear();const f=new Date(Date.UTC(y,mm-1,dd));return (f-h)/864e5<-180?y+1:(f-h)/864e5>180?y-1:y};
const iso=(d,m,y)=>`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;

async function serieA(){
 const idx=await get('https://www.legaseriea.it/serie-a/news');
 const links=[...new Set([...idx.matchAll(/https:\/\/www\.legaseriea\.it\/serie-a\/news\/le-designazioni-arbitrali-[a-z0-9-]+/g)].map(m=>m[0]))].slice(0,2);
 const out=[];
 for(const u of links){const s=await get(u);
  // <strong>HOME – AWAY</strong> (Sabato 19/12 h. 15.00)</p> <p>ARBITRO (ASSISTENTI) …
  const re=/<strong>\s*([^<]+?)\s*[–-]\s*([^<]+?)\s*<\/strong>[\s\S]{0,80}?\(\s*[^\s\d(]+\s+(\d{1,2})\/(\d{1,2})[^)]*?h\.\s*(\d{1,2})[.:](\d{2})\s*\)\s*<\/p>\s*<p>\s*([^(<]+?)\s*\(/g;
  for(const m of s.matchAll(re)){const [_,h,a,dd,mm,hh,mi,ref]=m;out.push({code:'I1',fecha:iso(+dd,+mm,anyo(+dd,+mm)),hora:`${hh.padStart(2,'0')}:${mi}`,local:titulo(limpia(h)),visitante:titulo(limpia(a)),arbitro:titulo(limpia(ref)),fuente:u})}}
 return out}

function textoPDF(buf){ // texto de los operadores Tj/TJ de los flujos Flate (PDF de la RFEF: ISO-8859-15, sin fuentes CID)
 const s=buf.toString('latin1'),out=[];let i=0;
 while((i=s.indexOf('stream',i))>=0){let st=i+6;if(s[st]==='\r')st++;if(s[st]==='\n')st++;const en=s.indexOf("endstream",st);if(en<0)break;i=en+9;
  let d;try{d=zlib.inflateSync(buf.subarray(st,en)).toString('latin1')}catch{continue}
  for(const m of d.matchAll(/\((?:\\.|[^\\)])*\)\s*Tj|\[(?:[^\]]*)\]\s*TJ/g)){const t=[...m[0].matchAll(/\(((?:\\.|[^\\)])*)\)/g)].map(x=>x[1].replace(/\\([0-7]{3})/g,(_,o)=>String.fromCharCode(parseInt(o,8))).replace(/\\([()\\])/g,'$1')).join('');if(t.trim())out.push(t.trim())}}
 return out}
async function laliga(){
 const idx=await get('https://rfef.es/es/noticias/arbitros/designaciones');
 const notas=[...new Set([...idx.matchAll(/href="(\/es\/noticias\/designaciones-[^"]+)"/g)].map(m=>'https://rfef.es'+m[1]))].slice(0,10);
 const out=[];
 for(const u of notas){let s;try{s=await get(u)}catch{continue}
  for(const m of s.matchAll(/href="([^"]+\.pdf[^"]*)"[^>]*>([^<]*)/g)){
   const txt=(m[1]+' '+m[2]).toLowerCase();if(!/primera|1a_division|1ª|laliga|campeonato_nacional_de_liga/.test(txt)||/femenin|federaci|futbol_sala|juvenil|segunda/.test(txt))continue;
   let T;try{T=textoPDF(await get(new URL(m[1],'https://rfef.es').href,true))}catch{continue}
   for(let k=0;k<T.length;k++){const f=T[k].match(/^(\d{2})-(\d{2})-(\d{4})$/);if(!f)continue;
    const h=T[k+1],a=T[k+2],hora=(T[k+3]||'').match(/^\d{1,2}:\d{2}$/)?T[k+3]:null,ia=T.slice(k+1,k+8).findIndex(x=>/^Árbitro:/.test(x)),arb=ia<0?null:(T[k+1+ia].replace(/^Árbitro:\s*/,'')||T[k+2+ia]);
    if(h&&a&&arb)out.push({code:'SP1',fecha:`${f[3]}-${f[2]}-${f[1]}`,hora,local:h,visitante:a,arbitro:arb,fuente:u})}}}
 return out}
async function efl(){
 const idx=await get('https://www.efl.com/category/match-officials/');
 const links=[...new Set([...idx.replace(/\\\//g,'/').matchAll(/(?:https:\/\/www\.efl\.com)?\/news\/\d{4}\/[a-z]+\/\d{1,2}\/referee-appointments[a-z0-9-]*\/?/g)].map(m=>new URL(m[0],'https://www.efl.com').href))].slice(0,4);
 const LIG=[[/championship/i,'E1'],[/league one/i,'E2'],[/league two/i,'E3']],out=[];
 for(const u of links){const s=(await get(u)).replace(/\\n/g,'\n').replace(/\\\//g,'/');let liga=null,fecha=null;
  for(const m of s.matchAll(/<h3>([^<]+)<\/h3>|<h4>([^<]+)<\/h4>|<h5>([^<]+)<\/h5>\s*<ul>\s*<li>\s*Referee:\s*([^<]+)<\/li>/g)){
   if(m[1]){const L=LIG.find(([r])=>r.test(m[1]));liga=L?L[1]:null;continue}
   if(m[2]){const d=m[2].match(/(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)\s+(\d{4})/);if(d)fecha=new Date(`${d[1]} ${d[2]} ${d[3]} 12:00 UTC`).toISOString().slice(0,10);continue}
   if(m[3]&&liga&&fecha){const p=limpia(m[3]).match(/^(.+?)\s+v\s+(.+?)(?:\s*\((\d{1,2}:\d{2})\))?$/);if(p)out.push({code:liga,fecha,hora:p[3]||null,local:p[1],visitante:p[2],arbitro:limpia(m[4]),fuente:u})}}}
 return out}
async function premier(){
 const sm=await get('https://www.premierleague.com/en/sitemap/news-1.xml');
 const u=[...sm.matchAll(/<loc>(https:\/\/www\.premierleague\.com\/en\/news\/(\d+)\/[a-z0-9-]*(?:referee-appointments|match-officials-for)[a-z0-9-]*)<\/loc>/g)].sort((a,b)=>+b[2]-+a[2])[0]?.[1];
 if(!u)return [];
 const s=await get(u),out=[];
 for(const m of s.matchAll(/data-match-reference="(\d+)"[\s\S]{0,600}?<strong>Referee<\/strong>:\s*([^.<]+?)(?:\s*\(pictured\))?\s*[.<]/g)){
  let t;try{t=(await get('https://www.premierleague.com/en/match/'+m[1])).match(/<title>\s*(.+?)\s+vs\s+(.+?)\s+Match/)}catch{continue}
  if(t)out.push({code:'E0',fecha:null,hora:null,local:limpia(t[1]),visitante:limpia(t[2]),arbitro:limpia(m[2]),fuente:u,pl:m[1]})}
 return out}
async function recoge(){
 const fuentes={},partidos=[];
 for(const [n,f] of [['Serie A',serieA],['LaLiga',laliga],['EFL',efl],['Premier',premier]]){try{const x=await f();fuentes[n]={ok:true,partidos:x.length};partidos.push(...x)}catch(e){fuentes[n]={ok:false,error:String(e.message||e).slice(0,160)}}}
 const vistos=new Set();return {generado:new Date().toISOString(),fuentes,partidos:partidos.filter(p=>{const k=p.code+p.fecha+p.local+p.visitante;return !vistos.has(k)&&vistos.add(k)})}}
module.exports=async(req,res)=>{res.setHeader('Cache-Control','public, s-maxage=1800, stale-while-revalidate=3600');try{res.status(200).json(await recoge())}catch(e){res.status(502).json({error:'RECOGIDA'})}};
module.exports.recoge=recoge;module.exports.textoPDF=textoPDF;
