// R15 · Clasificaciones de divisiones inferiores (sin clave, solo lectura) para el pronóstico de copas.
// Fuente: API REST pública de Wikipedia (es/en/it), tablas HTML de clasificación. Devuelve por equipo PJ, GF y GC, la división
// y la fecha de la última edición de la página (cota superior de la fecha de los datos). La app usa, por equipo, el registro
// con MÁS partidos jugados entre este, el manual y sus ligas. No incluye credenciales; no guarda datos personales.
const memory=new Map();
const DIV={
 ESP:[['es','Primera_Federación_{Y}-{y}',3,'Primera Federación'],['en','{Y}–{y}_Primera_Federación',3,'Primera Federación'],
      ['es','Segunda_Federación_{Y}-{y}',4,'Segunda Federación'],['en','{Y}–{y}_Segunda_Federación',4,'Segunda Federación']],
 ITA:[['it','Serie_C_{Y}-{Y1}',3,'Serie C'],['en','{Y}–{y}_Serie_C',3,'Serie C'],['it','Serie_D_{Y}-{Y1}',4,'Serie D'],['en','{Y}–{y}_Serie_D',4,'Serie D']]
};
const ent=s=>s.replace(/&nbsp;|&#160;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(+n));
const texto=h=>ent(String(h).replace(/<sup[\s\S]*?<\/sup>/gi,'').replace(/<style[\s\S]*?<\/style>/gi,'').replace(/<(?:[^>"']|"[^"]*"|'[^']*')*>/g,' ')).replace(/\s+/g,' ').trim();
const num=s=>{const m=/^[+−-]?\d+/.exec(String(s).replace('−','-').trim());return m?parseInt(m[0],10):NaN};
function tablas(html){
 const out=[];
 for(const t of html.match(/<table[\s\S]*?<\/table>/gi)||[]){
  const filas=(t.match(/<tr[\s\S]*?<\/tr>/gi)||[]).map(r=>(r.match(/<t[hd][^>]*>[\s\S]*?<\/t[hd]>/gi)||[]).map(texto));
  let hi=-1,ix=null;
  for(let i=0;i<Math.min(3,filas.length);i++){const h=filas[i].map(x=>x.replace(/[.\s]/g,'').toLowerCase());
   const team=h.findIndex(x=>/^(equipo|equipos|team|squadra|club)$/.test(x));
   let pj=h.indexOf('pj');if(pj<0)pj=h.indexOf('pld');if(pj<0&&h.includes('v')&&h.includes('n'))pj=h.indexOf('g');
   const gf=h.indexOf('gf'),ga=[h.indexOf('gc'),h.indexOf('ga'),h.indexOf('gs')].find(x=>x>=0);
   if(team>=0&&pj>=0&&gf>=0&&ga>=0){hi=i;ix={team,pj,gf,ga};break}}
  if(!ix)continue;
  const eq=[];
  for(const f of filas.slice(hi+1)){if(f.length<=Math.max(ix.pj,ix.gf,ix.ga))continue;
   const nombre=f[ix.team].replace(/\((?:C|R|P|A|O|Q|E|X|Y|T|D)\)/g,'').replace(/\[[^\]]*\]/g,'').trim(),pj=num(f[ix.pj]),gf=num(f[ix.gf]),ga=num(f[ix.ga]);
   if(nombre&&nombre.length>1&&[pj,gf,ga].every(Number.isInteger)&&pj>=0&&pj<=60&&gf>=0&&ga>=0)eq.push({nombre,pj,gf,ga})}
  if(eq.length>=8)out.push(eq);
 }
 return out;
}
async function pagina(lang,titulo){
 const url=`https://${lang}.wikipedia.org/api/rest_v1/page/html/${encodeURIComponent(titulo)}`;
 const r=await fetch(url,{headers:{'User-Agent':'PronosticosApp/1.0 (clasificaciones para pronóstico de copas; uso privado)','Accept':'text/html'},redirect:'follow',signal:AbortSignal.timeout(12000)});
 if(!r.ok)return null;
 return {html:await r.text(),lastmod:r.headers.get('last-modified'),url:`https://${lang}.wikipedia.org/wiki/${encodeURIComponent(titulo)}`};
}
async function carga(pais,Y){
 const y=String((Y+1)%100).padStart(2,'0'),Y1=String(Y+1),equipos=[],fuentes=[];
 // una a una con pausa: Wikipedia limita ráfagas (429 observado en R16)
 for(const [lang,pat,div,liga] of DIV[pais]){await new Promise(r=>setTimeout(r,400));await (async()=>{
  const titulo=pat.replace('{Y}',Y).replace('{y}',y).replace('{Y1}',Y1);
  try{const p=await pagina(lang,titulo);if(!p)return;const fecha=p.lastmod?new Date(p.lastmod).toISOString():new Date().toISOString();
   const T=tablas(p.html);fuentes.push({url:p.url,editado:fecha,tablas:T.length});
   const vistos=new Map();for(const e of T.flat()){const o=vistos.get(e.nombre);if(!o||e.pj>o.pj)vistos.set(e.nombre,e)}
   for(const e of vistos.values())equipos.push({...e,div,liga,fecha,fuente:'Wikipedia '+lang})}catch{}
 })()}
 return {pais,temporada:`${Y}-${y}`,consultado:new Date().toISOString(),fuentes,equipos};
}
module.exports=async(req,res)=>{
 const pais=String(req.query?.pais||'').toUpperCase();
 if(!Object.hasOwn(DIV,pais))return res.status(400).json({error:'INVALID'});
 const d=new Date(),Y=d.getUTCMonth()>=6?d.getUTCFullYear():d.getUTCFullYear()-1,k=pais+Y;
 try{let x=memory.get(k);if(!x||Date.now()-x.at>6*3600e3){x={at:Date.now(),data:await carga(pais,Y)};memory.set(k,x)}
  res.setHeader('Cache-Control','public, max-age=0, must-revalidate');res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage=21600, stale-while-revalidate=3600');
  return res.status(200).json(x.data)}catch(e){return res.status(502).json({error:'FUENTE'})}
};
module.exports._tablas=tablas;module.exports._DIV=DIV;
