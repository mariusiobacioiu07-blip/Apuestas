/* R21 · Gestor multiproveedor de alineaciones oficiales (solo las 5 grandes ligas).
 * Fuentes: PitchAPI (la de siempre), API-Football, Highlightly y SoccersAPI. Trabajan juntas: desde 55 min antes del
 * saque se consultan dentro de su presupuesto diario y la PRIMERA fuente que publica los dos onces confirmados se usa
 * en el partido, indicando cuál fue. Se guarda a qué hora llegó cada fuente para saber cuál es más rápida.
 * No toca probabilidades ni cuotas. Sin consultas en directo: se detiene en el saque. */
(function(root){
"use strict";
const MIN=60000,DAY=86400000,VENTANA=55*MIN;
const TOP5={SP1:{af:140,hl:"La Liga"},E0:{af:39,hl:"Premier League"},I1:{af:135,hl:"Serie A"},D1:{af:78,hl:"Bundesliga"},F1:{af:61,hl:"Ligue 1"}};
const NOMBRES={pitch:"PitchAPI",af:"API-Football",hl:"Highlightly",soc:"SoccersAPI"};
// Presupuesto diario propio de alineaciones (API-Football comparte además su saldo de 100 con la app: se deja reserva).
const LIM={af:30,hl:80,soc:15},CADA={pitch:5*MIN,af:6*MIN,hl:8*MIN,soc:8*MIN},MAXPARTIDO={hl:5,soc:4};
const ls={get(k,d){try{const x=JSON.parse(localStorage.getItem(k));return x==null?d:x}catch{return d}},put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const dia=t=>new Date(t).toISOString().slice(0,10);
const nombre=x=>typeof x==="string"?x:x?.name||x?.player?.name||x?.player_name||x?.playerName||x?.fullName||x?.full_name||x?.common_name||x?.display_name||null;

// ---- lectores de cada proveedor → [{confirmed,names,formation,numbers}] (local, visitante) ----
function onceAF(fx){
 const L=fx?.lineups;if(!Array.isArray(L)||L.length<2)return null;const hid=fx.teams?.home?.id,aid=fx.teams?.away?.id;
 const lado=id=>L.find(x=>x?.team?.id===id);const h=lado(hid)||L[0],a=lado(aid)||L[1];
 const t=x=>{const xi=(x?.startXI||[]).map(p=>p?.player).filter(Boolean);return xi.length===11?{confirmed:true,names:xi.map(p=>p.name),numbers:xi.map(p=>p.number),formation:x.formation||null}:null};
 const r=[t(h),t(a)];return r[0]&&r[1]?r:null;
}
function titulares(o){
 if(!o||typeof o!=="object")return null;
 for(const k of ["initialLineup","startXI","startingLineup","starting","lineup","starters","titulares","startingEleven"]){
  let v=o[k];if(!Array.isArray(v))continue;v=v.flat(3).map(nombre).filter(Boolean);if(v.length===11)return {names:v,formation:o.formation||o.formationName||null};
 }
 const arr=Object.values(o).find(v=>Array.isArray(v)&&v.length>=11&&v.some(p=>p&&typeof p==="object"));
 if(arr){const S=arr.filter(p=>p&&(p.is_starting===true||p.starting===true||p.isStarter===true||/^(lineup|starting|start|titular)$/i.test(String(p.lineup_type||p.type||p.status||""))));
  if(S.length===11)return {names:S.map(nombre).filter(Boolean),formation:o.formation||null}}
 return null;
}
function onceGenerico(d){
 const x=d?.data??d;if(!x||typeof x!=="object")return null;
 const H=x.homeTeam||x.home||x.localteam||x.localTeam||x.lineups?.home||x.teams?.home,A=x.awayTeam||x.away||x.visitorteam||x.visitorTeam||x.lineups?.away||x.teams?.away;
 const h=titulares(Array.isArray(H)?{lineup:H}:H),a=titulares(Array.isArray(A)?{lineup:A}:A);
 return h&&a&&h.names.length===11&&a.names.length===11?[{confirmed:true,...h},{confirmed:true,...a}]:null;
}
const lista=d=>Array.isArray(d)?d:Array.isArray(d?.response)?d.response:Array.isArray(d?.data)?d.data:Array.isArray(d?.data?.matches)?d.data.matches:[];
function evento(x){
 const f=x.fixture||{},t=x.teams||{};
 const h=nombre(t.home)||nombre(x.homeTeam)||x.home_name||x.homeTeamName||nombre(x.home),a=nombre(t.away)||nombre(x.awayTeam)||x.away_name||x.awayTeamName||nombre(x.away);
 const ts=f.date||x.date||x.startTime||x.start_time||x.time?.datetime||(x.time?.date&&x.time?.time?x.time.date+"T"+x.time.time+"Z":null)||x.starting_at;
 const id=f.id??x.id??x.match_id??x.fixture_id;const kick=Date.parse(ts);
 return h&&a&&id!=null&&Number.isFinite(kick)?{id:String(id),h,a,kick,league:x.league?.id??x.league?.name??x.league_id??x.leagueName??null}:null;
}

class Manager{
 constructor(ctx){this.ctx=ctx;this.mem=new Map();this.busy=false;this.st=ls.get("alineaciones21.estado",{});this.timer=null}
 save(){ls.put("alineaciones21.estado",this.st)}
 ledger(p,t){const d=dia(t),L=this.st.ledger||(this.st.ledger={});if(L.day!==d){this.st.ledger={day:d};return this.st.ledger}return L}
 puede(p,t){const L=this.ledger(p,t);if((L[p]||0)>=LIM[p])return false;if(p==="af"){const a=this.ctx.afSaldo?.();if(Number.isFinite(a)&&a<20)return false}return true}
 gasta(p,t){const L=this.ledger(p,t);L[p]=(L[p]||0)+1;this.save()}
 async pide(p,path,t){if(!this.puede(p,t))return null;const key=this.ctx.key(p);if(!key)return null;this.gasta(p,t);
  try{const r=await this.ctx.request(p,path,key);if(p==="af")this.ctx.afObserva?.(r?.h);return r&&r.code>=200&&r.code<300?r.d:null}catch{return null}}
 registro(pid){return this.mem.get(String(pid))||null}
 cargar(lista){for(const r of lista||[])if(r?.pid)this.mem.set(String(r.pid),r)}
 // Alineación a usar: PitchAPI si ya está confirmada; si no, la primera fuente que la confirmó.
 mezcla(pid,pitch){
  const ok=x=>Array.isArray(x)&&x[0]?.confirmed&&x[1]?.confirmed&&x[0].names?.length>=11&&x[1].names?.length>=11;
  const r=this.registro(pid);
  if(ok(pitch)){this.anota(pid,"pitch",pitch);const f=this.registro(pid)?.first;return pitch.map(x=>({...x,source:x.source||NOMBRES.pitch,primera:f?NOMBRES[f.src]:null}))}
  if(r?.first&&ok(r.src?.[r.first.src]?.lu)){const lu=r.src[r.first.src].lu;return lu.map((x,i)=>({...(pitch?.[i]||{}),...x,source:NOMBRES[r.first.src],sourceAt:r.first.at}))}
  return pitch;
 }
 anota(pid,src,lu,m=null){
  pid=String(pid);const t=this.ctx.now(),r=this.mem.get(pid)||{pid,key:m?.key||null,code:m?.code||null,kick:m?.kick||null,src:{}};
  if(r.src[src])return false;if(r.kick&&t>=r.kick)return false; // tras el saque no se cambia nada
  r.src[src]={at:t,lu:lu.map(x=>({confirmed:true,names:x.names,formation:x.formation||null,numbers:x.numbers||null}))};
  if(!r.first)r.first={src,at:t};this.mem.set(pid,r);this.ctx.guarda?.(r);this.ctx.cambio?.(pid,r);return true;
 }
 // Identificadores de cada proveedor para los partidos del día (1 consulta por proveedor y día, en caché).
 async ids(p,d,t){
  const cache=this.st.ids||(this.st.ids={});const k=p+"|"+d;if(cache[k])return cache[k];
  let ev=[];
  if(p==="af"){const x=await this.pide("af","/fixtures?date="+d,t);const ligas=new Set(Object.values(TOP5).map(v=>v.af));ev=lista(x).filter(e=>ligas.has(e?.league?.id)).map(evento).filter(Boolean)}
  else if(p==="hl"){for(let off=0;off<300;off+=100){const x=await this.pide("hl","/football/matches?date="+d+"&limit=100&offset="+off,t);const L=lista(x);ev.push(...L.filter(e=>Object.values(TOP5).some(v=>String(e?.league?.name||"").toLowerCase()===v.hl.toLowerCase())).map(evento).filter(Boolean));if(L.length<100)break}}
  else if(p==="soc"){const x=await this.pide("soc","/v2.2/fixtures/?t=schedule&d="+d,t);ev=lista(x).map(evento).filter(Boolean)}
  for(const k0 of Object.keys(cache))if(!k0.endsWith(d))delete cache[k0];
  cache[k]=ev.map(e=>({id:e.id,h:e.h,a:e.a,kick:e.kick}));this.save();return cache[k];
 }
 casa(ev,m){const L=ev.filter(e=>Math.abs(e.kick-m.kick)<=15*MIN&&this.ctx.pair(m.h,m.a,e.h,e.a,m.code));return L.length===1?L[0]:null}
 async ciclo(){
  if(this.busy||!this.ctx.visible())return;this.busy=true;
  try{
   const t=this.ctx.now(),ms=this.ctx.partidos().filter(m=>TOP5[m.code]&&m.pid&&m.kick>t&&m.kick-t<=VENTANA&&!this.completo(m.pid));
   if(!ms.length)return;
   const toca=(p,m)=>{const r=this.mem.get(String(m.pid));const last=(this.st.ult||{})[p+"|"+m.pid]||0;return t-last>=CADA[p]&&!(r?.src?.[p])};
   const marca=(p,m)=>{(this.st.ult||(this.st.ult={}))[p+"|"+m.pid]=t};
   // PitchAPI: la consulta habitual de la app (su propio límite); si confirma, queda anotada como fuente.
   for(const m of ms)if(toca("pitch",m)){marca("pitch",m);const x=await this.ctx.pitch(m.pid);if(Array.isArray(x)&&x[0]?.confirmed&&x[1]?.confirmed&&x[0].names?.length>=11&&x[1].names?.length>=11)this.anota(m.pid,"pitch",x,m)}
   // API-Football: un lote de hasta 20 partidos por consulta (/fixtures?ids=…) incluye las alineaciones.
   const pend=ms.filter(m=>!this.completo(m.pid));
   if(this.ctx.key("af")&&pend.some(m=>toca("af",m))){const ev=await this.ids("af",dia(t),t),par=pend.map(m=>[m,this.casa(ev,m)]).filter(x=>x[1]);
    for(let i=0;i<par.length;i+=20){const g=par.slice(i,i+20);g.forEach(([m])=>marca("af",m));const x=await this.pide("af","/fixtures?ids="+g.map(z=>z[1].id).join("-"),t);
     for(const fx of lista(x)){const z=g.find(q=>String(q[1].id)===String(fx?.fixture?.id));const lu=z&&onceAF(fx);if(lu)this.anota(z[0].pid,"af",lu,z[0])}}}
   // Highlightly y SoccersAPI: una consulta por partido y como máximo unas pocas por partido.
   for(const p of ["hl","soc"]){if(!this.ctx.key(p))continue;const L=ms.filter(m=>!this.completo(m.pid)&&toca(p,m));if(!L.length)continue;const ev=await this.ids(p,dia(t),t);
    for(const m of L){const e=this.casa(ev,m);if(!e)continue;const n=(this.st.n||(this.st.n={}))[p+"|"+m.pid]||0;if(n>=MAXPARTIDO[p])continue;this.st.n[p+"|"+m.pid]=n+1;marca(p,m);
     const x=await this.pide(p,p==="hl"?"/football/lineups/"+encodeURIComponent(e.id):"/v2.2/fixtures/?t=match_lineups&id="+encodeURIComponent(e.id),t);const lu=x&&onceGenerico(x);if(lu)this.anota(m.pid,p,lu,m)}}
   this.save();
  }finally{this.busy=false}
 }
 completo(pid){const r=this.mem.get(String(pid));return !!r?.first}
 inicia(){if(this.timer)return;const run=()=>this.ciclo().catch(()=>{});this.timer=setInterval(run,60000);setTimeout(run,5000);
  try{document.addEventListener("visibilitychange",()=>{if(!document.hidden)run()})}catch{}}
 resumen(){const c={};for(const r of this.mem.values())if(r.first)c[r.first.src]=(c[r.first.src]||0)+1;return c}
}
root.Alineaciones21={Manager,TOP5,NOMBRES,onceAF,onceGenerico,evento};
})(typeof self!=="undefined"?self:globalThis);
