/* R21 · Identidad central de equipos y encuentros. Sin red, sin cálculo matemático.
 * - same(a,b): comparación de equipos para asociar cuotas de proveedores (siempre junto con el rival y la hora).
 * - verified: equivalencias acreditadas (nombres cortos o con ciudad) que la regla general no puede aceptar sola.
 * - Alias de claves de encuentro: un encuentro duplicado (clave secundaria) apunta a la clave canónica.
 *   No se borra ningún registro; las lecturas de cuotas combinan ambas claves y conservan cada fuente y fecha. */
(function(root){
"use strict";
const strip=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ø/g,"o").replace(/ł/g,"l").replace(/ß/g,"ss").replace(/ı/g,"i").replace(/æ/g,"ae");
const compact=s=>strip(s).replace(/[^a-z0-9]/g,"");
// Prefijos/sufijos societarios sin valor identificativo. No incluye City, United, Town, Sporting, Real, etc.
const STOP=new Set("fc cf sc ac as afc fk sk nk pfk ks kks gks cd ud rc rcd sd ss ssc us club de del da do dos la le les the sv vfb vfl tsg bk if ik cp sad calcio futbol football fotball clube cs".split(" "));
// Marcadores de filial, juvenil o femenino: nunca equivalen a un nombre sin ellos.
const RESERVA=/^(b|c|ii|iii|2|u17|u18|u19|u20|u21|u23|women|woman|w|fem|femenino|feminino|femminile|frauen|dames|ladies|reserves|reserve|res|castilla|juvenil|primavera|youth|academy|jong|am)$/;
// Equivalencias acreditadas: cada variante compacta apunta a una clase. Solo pares comprobados; nunca prefijos genéricos
// («AEK» no equivale a «AEK Larnaca»; «Tokyo» no equivale a «Tokyo Verdy»; «Dundee» no equivale a «Dundee United»).
const CLASES={
 aek:"aek aekathens aekathensfc",atromitos:"atromitos atromitosathinon atromitosathens",
 olympiakos:"olympiakos olympiacos olympiacospiraeus olympiakospiraeus",paok:"paok paokthessaloniki paoksalonika",
 aris:"aris aristhessaloniki arissalonika",ofi:"ofi oficrete ofikritis",volos:"volosnfc nfcvolos volos",
 larisa:"larisa aellarissa aellarisa",levadeiakos:"levadeiakos levadiakos",panetolikos:"panetolikos panetolikosagrinio",
 cskasofia:"cskasofia pfkcskasofia",legia:"legia legiawarszawa legiawarsaw",rakow:"rakow rakowczestochowa",
 termalica:"termalicabb bruktermalicaniecieza termalicabruktbetniecieza niecieczatermalica",
 braga:"spbraga sportingbraga scbraga braga",sportinglisboa:"splisbon sportinglisbon sportingcp sportingclubeportugal",
 egnatia:"egnatia ksegnatia egnatiarrogozhine",thun:"thun fcthun",hoffenheim:"hoffenheim 1899hoffenheim tsghoffenheim tsg1899hoffenheim"
};
const verified={};for(const [c,l] of Object.entries(CLASES))for(const v of l.split(" "))verified[v]=c;
function tokens(s){return strip(s).split(/[^a-z0-9]+/).filter(t=>t&&!STOP.has(t))}
function lev1(a,b){ // distancia de edición ≤ 1
 if(a===b)return true;const la=a.length,lb=b.length;if(Math.abs(la-lb)>1)return false;
 let i=0,j=0,d=0;while(i<la&&j<lb){if(a[i]===b[j]){i++;j++;continue}if(++d>1)return false;if(la>lb)i++;else if(lb>la)j++;else{i++;j++}}
 return d+(la-i)+(lb-j)<=1;
}
const tokEq=(x,y)=>x===y||x.length>=6&&y.length>=6&&lev1(x,y);
function canonCompact(s){const c=compact(s);return verified[c]||c}
// Comparación de equipos para asociar ofertas. Debe usarse siempre con el rival y la hora del encuentro.
function same(a,b,club){
 if(!a||!b)return false;
 if(club&&club(a)===club(b))return true;
 const ca=canonCompact(a),cb=canonCompact(b);if(ca===cb)return true;
 if(club){const ka=club(a),kb=club(b);if(verified[ka]&&verified[ka]===verified[kb]||verified[ka]&&verified[ka]===cb||verified[kb]&&verified[kb]===ca)return true}
 {const va=verified[compact(a)],vb=verified[compact(b)];if(va&&vb&&va!==vb)return false}
 const ta=tokens(a),tb=tokens(b);if(!ta.length||!tb.length)return false;
 const ra=ta.some(t=>RESERVA.test(t)),rb=tb.some(t=>RESERVA.test(t));if(ra!==rb)return false;
 const [S,L]=ta.length<=tb.length?[ta,tb]:[tb,ta];
 if(S.join("")===L.join(""))return true;
 if(!S.every(x=>L.some(y=>tokEq(x,y))))return false;
 if(L.some(y=>/^\d{4}$/.test(y)&&!S.includes(y)))return false; // «CSKA 1948 Sofia» ≠ «CSKA Sofia»
 // El nombre corto debe tener al menos una palabra distintiva (≥3 letras), p. ej. «AEK» frente a «AEK Athens».
 return S.some(x=>x.length>=3&&!/^\d+$/.test(x));
}
// Identidad fuerte (sin rival ni hora): misma clave, misma clase acreditada o mismas palabras en otro orden.
function fuerte(a,b,club){
 if(!a||!b)return false;if(club&&club(a)===club(b))return true;
 const ca=canonCompact(a),cb=canonCompact(b);if(ca===cb)return true;
 if(club){const ka=club(a),kb=club(b);if(verified[ka]&&(verified[ka]===verified[kb]||verified[ka]===cb)||verified[kb]&&verified[kb]===ca)return true}
 const ta=tokens(a).sort().join(" "),tb=tokens(b).sort().join(" ");return !!ta&&ta===tb;
}
// Grado de coincidencia: 2 idéntico tras normalizar, 1 compatible, 0 distinto.
function grado(a,b,club){if(club?club(a)===club(b):compact(a)===compact(b))return 2;return same(a,b,club)?1:0}

// ---- Alias de claves de encuentro (persistentes, sin borrar nada) ----
const LS="identidad21.alias",MAX=3000;
let alias={};try{alias=JSON.parse(root.localStorage?.getItem(LS)||"{}")||{}}catch{alias={}}
const inv=new Map();function reindex(){inv.clear();for(const [d,c] of Object.entries(alias))(inv.get(c)||inv.set(c,[]).get(c)).push(d)}reindex();
function save(){try{const k=Object.keys(alias);if(k.length>MAX)for(const x of k.slice(0,k.length-MAX))delete alias[x];root.localStorage?.setItem(LS,JSON.stringify(alias))}catch{}}
function link(dup,canon){if(!dup||!canon||dup===canon)return false;if(alias[canon]===dup)delete alias[canon];if(alias[dup]===canon)return false;alias[dup]=canon;for(const [d,c] of Object.entries(alias))if(c===dup)alias[d]=canon;reindex();save();return true}
const base=k=>{const s=String(k||"");return s.endsWith("|fd")?[s.slice(0,-3),"|fd"]:[s,""]};
function canon(k){const [b,suf]=base(k);return (alias[b]||b)+suf}
function dups(k){const [b,suf]=base(k);return (inv.get(b)||[]).map(d=>d+suf)}
// Combina capturas de cuotas de la clave canónica y sus alias: por mercado gana la observación más reciente; se conserva su origen.
function mergeQuotes(own,others){
 const L=[own,...others].filter(q=>q&&q.prices);if(L.length<=1)return own||L[0]||null;
 const ref=own||L.slice().sort((a,b)=>b.at-a.at)[0],kick=ref.kick;
 const ok=L.filter(q=>!Number.isFinite(kick)||!Number.isFinite(q.kick)||Math.abs(q.kick-kick)<=15*60000);
 const out={...ref,prices:{},origen:{},references:[],alias21:ok.filter(q=>q!==ref).map(q=>q.key)};
 const when=(q,k)=>{const o=q.origen?.[k];return o?.updated||o?.at||q.at||0};
 const best={};
 for(const q of ok){for(const [k,v] of Object.entries(q.prices)){const w=when(q,k);if(!best[k]||w>best[k].w)best[k]={w,v,o:q.origen?.[k]||{at:q.at,source:q.source,updated:q.updated}}}
  if(Array.isArray(q.references))out.references.push(...q.references)}
 for(const [k,x] of Object.entries(best)){out.prices[k]=x.v;out.origen[k]=x.o}
 out.at=Math.max(...ok.map(q=>q.at||0));out.final=ok.some(q=>q.final);out.references=out.references.slice(-500);
 return out;
}
// Mapa que devuelve la captura combinada de un encuentro y sus alias. set/has/delete no cambian.
class QuoteMap extends Map{get(k){const own=super.get(k),d=dups(k);if(!d.length)return own;return mergeQuotes(own,d.map(x=>super.get(x)).filter(Boolean))}}

root.ID21={strip,compact,tokens,same,fuerte,grado,verified,canonCompact,link,canon,dups,mergeQuotes,QuoteMap,_alias:()=>({...alias})};
})(typeof self!=="undefined"?self:globalThis);
