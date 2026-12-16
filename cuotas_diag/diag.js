/* V41 diagnóstico aislado. No usa el motor ni recursos de la app. */
(function(){
"use strict";
const $=id=>document.getElementById(id), E=encodeURIComponent;
const P={
 odds:["The Odds API",30,"créditos","https://api.the-odds-api.com/v4/sports"],
 af:["API-Football",4,"consultas","https://v3.football.api-sports.io/status"],
 papi:["OddsPapi",5,"consultas","https://api.oddspapi.io/v4/account"],
 sgo:["SportsGameOdds",35,"objetos (estimados)","https://api.sportsgameodds.com/v2/leagues"],
 sharp:["SharpAPI",5,"consultas","https://api.sharpapi.io/api/v1/leagues"],
 rund:["TheRundown",2,"consultas (puntos aparte)","https://therundown.io/api/v2/sports"],
 soc:["SoccersAPI",4,"consultas","https://api.soccersapi.com/v2.2/leagues/?t=list"],
 fd:["Football-Data",0,"público","https://football-data.co.uk/matches/fixtures.csv"],
 poly:["Polymarket",0,"público","https://gamma-api.polymarket.com/sports"],
 kalshi:["Kalshi",0,"público","https://api.elections.kalshi.com/trade-api/v2/series?category=Sports"],
 sx:["SX Bet",0,"público","https://api.sx.bet/markets/active?sportIds=5"]
};
const keyIds=Object.keys(P).slice(0,7), storedKeyIds=[...keyIds,"sx"], ids=Object.keys(P), KEYSTORE="cuotasdiag.keys.v2", SPEND="cuotasdiag.ledger.v2";
const getStore=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(_){return d}};
const setStore=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(_){return false}};
const scores=()=>Object.fromEntries(ids.map(p=>[p,{reserved:0,actual:0,actualUnknown:0,requests:0,errors:[],limits:{},status:"sin comprobar",catalog:[],last:0,halt:false}]));
let stats=scores(), sample=[], rows=[], raws=[], calls=[], busy=false, stopped=false, controller=null, secretSet=new Set(), control={}, saved=getStore(KEYSTORE,{}), ledger=getStore(SPEND,{}), rawBytes=0, previousScope="", priorRows=[], priorCalls=[], priorStats={}, imported=false, observedAt=null, archiveState={}, catalogNames={}, pLookup={}, eventMap={}, finished=false;
const text=(el,v)=>{el.textContent=String(v==null?"":v)};
function node(tag,parent,t){const n=document.createElement(tag);if(t!=null)text(n,t);if(parent)parent.appendChild(n);return n}
function opt(parent,label,type,value){const l=node("label",parent),i=node("input",l);i.type=type;if(type==="checkbox")i.checked=!!value;else i.value=value||"";l.appendChild(document.createTextNode(" "+label));return i}
ids.forEach(p=>{
 const div=node("div",$("provs"));div.className="prov";node("strong",div,P[p][0]);const row=node("div",div);row.className="row";
 let c={enabled:opt(row,"Activado","checkbox",false),auth:opt(row,"Autorizo consultas","checkbox",false),budget:opt(row,P[p][2],"number",P[p][1])};
 c.budget.min=0;c.budget.max=10000;c.budget.step=1;if(!keyIds.includes(p))c.budget.disabled=true;
 if(storedKeyIds.includes(p)){c.key=node("input",div);c.key.type="password";c.key.autocomplete="off";c.key.autocapitalize="off";c.key.spellcheck=false;c.key.placeholder=p==="soc"?"usuario:token o clave":p==="sx"?"Clave opcional para precios V3":"Clave API";c.key.setAttribute("aria-label","Clave "+P[p][0]);c.key.value=typeof saved[p]==="string"?saved[p]:"";c.key.addEventListener("input",()=>{remember();update()})}
 c.enabled.onchange=c.auth.onchange=c.budget.onchange=update;control[p]=c;
});
$("remember").checked=Object.keys(saved).length>0;saved=null;
function remember(){if(!$("remember").checked){try{localStorage.removeItem(KEYSTORE)}catch(_){}return}const out={};storedKeyIds.forEach(p=>{if(control[p].key.value)out[p]=control[p].key.value});if(!setStore(KEYSTORE,out))log("No se pudieron recordar las claves en este navegador.");}
$("remember").onchange=remember;
function variants(k){const a=[];for(const x of [k,...k.split(":")])if(x){a.push(x,E(x),JSON.stringify(x).slice(1,-1));try{a.push(btoa(x))}catch(_){}}return a}
function sanitize(v){let s=String(v==null?"":v);const all=[...secretSet].sort((a,b)=>b.length-a.length);for(const k of all)if(k)s=s.split(k).join("[REDACTADO]");return s.replace(/((?:api[_-]?key|token|authorization|password)\s*[=:]\s*)[^&\s"<>]+/gi,"$1[REDACTADO]")}
function scrub(x){if(typeof x==="string")return sanitize(x);if(Array.isArray(x))return x.map(scrub);if(x&&typeof x==="object"){const o=Object.create(null);for(const [k,v] of Object.entries(x)){if(/^(api[_-]?key|token|authorization|password|access_token|secret|user|email|keyID|customerID)$/i.test(k))o[sanitize(k)]="[REDACTADO]";else o[sanitize(k)]=scrub(v)}return o}return x}
function log(s){const l=$("log");l.textContent+=(new Date().toLocaleTimeString()+" "+sanitize(s)+"\n");l.scrollTop=l.scrollHeight}
function clear(){text($("importOut"),"");stats=scores();sample=[];rows=[];raws=[];calls=[];rawBytes=0;priorRows=[];priorCalls=[];priorStats={};imported=false;catalogNames={};pLookup={};eventMap={};finished=false;secretSet.clear();text($("log"),"");text($("checkOut"),"");render()}
$("forget").onclick=()=>{if(busy)return;storedKeyIds.forEach(p=>control[p].key.value="");$("remember").checked=false;remember();clear()};
$("bClear").onclick=()=>{if(!busy){clear();log("Resultados borrados; los contadores mensuales se conservan.")}};
function nowMonth(){return new Date().toISOString().slice(0,7)}
function period(p){return p==="af"||p==="rund"||p==="soc"?new Date().toISOString().slice(0,10):nowMonth()}
function ledgerGet(p){const v=ledger[p+"@"+period(p)];return Number.isFinite(v)?v:0}
function charge(p,n){if(!n)return;const k=p+"@"+period(p);ledger[k]=ledgerGet(p)+n;setStore(SPEND,ledger)}
function allowed(p){const c=control[p];return c.enabled.checked&&c.auth.checked&&(!c.key||p==="sx"||(/^[\x21-\x7e]{6,200}$/.test(c.key.value.trim())))}
function budget(p){return Math.max(0,Math.min(10000,Math.floor(+control[p].budget.value||0)))}
function room(p,cost){return !stopped&&allowed(p)&&!stats[p].halt&&stats[p].reserved+cost<=budget(p)}
const pause=ms=>new Promise(r=>setTimeout(r,ms));
function error(p,msg){stats[p].errors.push(sanitize(msg));log(P[p][0]+": "+msg)}
function array(x,...names){if(Array.isArray(x))return x;if(!x||typeof x!=="object")return [];for(const n of names){if(Array.isArray(x[n]))return x[n];if(x[n]&&typeof x[n]==="object"){const a=array(x[n],...names);if(a.length)return a;}}return []}
function list(x){return array(x,"response","data","events","fixtures","results","markets","sports","leagues","tournaments","series","items","bookmakers","affiliates")}
function num(v){return v===null||v===""||v===undefined?NaN:Number(v)}
function stamp(v){if(v===null||v===undefined||v==="")return null;const t=typeof v==="number"?(v<1e12?v*1000:v):Date.parse(typeof v==="string"?v.replace(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})/,"$1T$2").replace(/([+-]\d{2})$/,"$1:00"):v);return Number.isFinite(t)?new Date(t).toISOString():null}
function spent(p,h,estimated,d){let real=null;let unit=P[p][2];
 if(p==="odds"&&h["x-requests-last"]!=null)real=num(h["x-requests-last"]);
 if(p==="sgo"&&estimated>0&&d&&typeof d==="object")real=list(d).length;
 if(p==="af"&&h["x-ratelimit-requests-remaining"]!=null&&estimated>0)real=1; // inferred request; not invoice
 if(Number.isFinite(real)&&real>=0){stats[p].actual+=real;if(real>estimated){stats[p].reserved+=real-estimated;charge(p,real-estimated);stats[p].halt=true;error(p,"Coste superior a la reserva; proveedor detenido.")}}
 else {stats[p].actualUnknown+=estimated}
}
async function request(p,path,cost=0,label="consulta"){
 if(!room(p,cost)){if(!stopped&&allowed(p)&&cost>0)log(P[p][0]+": omitida por presupuesto o detención.");return null}
 const st=stats[p], delay=p==="sharp"?5500:p==="sgo"?6100:p==="rund"?1100:p==="papi"?3100:350;
 if(st.last)await pause(Math.max(0,delay-(Date.now()-st.last)));if(!room(p,cost))return null;
 const headers={"x-cdiag":"1"},key=control[p].key&&control[p].key.value.trim();if(key){variants(key).forEach(v=>secretSet.add(v));headers["x-diag-key"]=key}
 st.reserved+=cost;charge(p,cost);st.requests++;st.last=Date.now();controller=new AbortController();
 const timeout=setTimeout(()=>controller&&controller.abort(),30000);
 let status=0,h={},data=null,raw="",ok=false;
 try{
  const res=await fetch("/api/cuotasdiag?p="+E(p)+"&path="+E(path),{method:"POST",headers,cache:"no-store",credentials:"omit",signal:controller.signal});
  status=Number(res.headers.get("x-up-status"))||res.status;
  try{h=scrub(JSON.parse(decodeURIComponent(res.headers.get("x-up-h")||"%7B%7D")))}catch(_){}
  Object.assign(st.limits,h);if(Object.entries(h).some(([k,v])=>/remaining|requests_left/i.test(k)&&String(v).trim()==="0"))st.halt=true;raw=sanitize(await res.text());try{data=scrub(JSON.parse(raw))}catch(_){data=raw}
  const logical=data&&typeof data==="object"&&!Array.isArray(data)&&((data.errors&&Object.keys(data.errors).length>0)||data.success===false||data.error);
  ok=res.ok&&status>=200&&status<300&&!logical;
  const before=st.actual, beforeUnknown=st.actualUnknown;
  spent(p,h,cost,data);
  if(p==="soc"&&Number.isFinite(num(data?.meta?.requests_left))){st.limits.requests_left=data.meta.requests_left}
  if(p==="papi"&&path.startsWith("/v4/account")){const sub=(data?.subscriptions||[]).find(x=>x.is_active);if(sub){st.limits.request_count=sub.request_count;st.limits.request_limit=sub.request_limit}}
  if(p==="af"&&data?.errors?.plan)st.limits.planDateMessage=String(data.errors.plan);
  if(!ok&&data?.errors?.plan)log(P[p][0]+": "+data.errors.plan);
  if(!ok&&data?.message&&typeof data.message==="string")log(P[p][0]+": "+data.message);
  if(!ok){error(p,label+" HTTP "+status+(logical?" (error de API)":""));if([401,403,429].includes(status))st.halt=true;}
  else if(key)st.status="respuesta aceptada (no prueba de cobertura)";
  if(status===401||status===403)st.status="rechazada";
  if(rawBytes+raw.length<=60000000){raws.push({p,path:sanitize(path),status,ts:new Date().toISOString(),data});rawBytes+=raw.length}else error(p,"Límite de memoria de respuestas; se conserva solo el resumen.");
 }catch(e){st.actualUnknown+=cost;error(p,label+(stopped?" detenido":" sin respuesta; posible consumo"));st.halt=true}
 finally{clearTimeout(timeout);controller=null;calls.push({p,path:sanitize(path),cost,status,ok,ts:new Date().toISOString(),headers:h});update()}
 return ok?data:null;
}
function dateKey(t){return new Date(t).toISOString().slice(0,10)}
function asName(x){if(x&&typeof x==="object")return String(x.name||x.team_name||x.fullName||x.displayName||x.longName||x.names?.long||x.names?.medium||x.names?.short||x.title||x.id||"");return x==null?"":String(x)}
function event(x,league=""){
 if(!x||typeof x!=="object")return null;const f=x.fixture||{}, tm=x.teams||{}, comp=x.league_ref?.label||x.league||x.competition||x.tournamentName||x.leagueLabel||x.tournament||league;
 let home=asName(x.home_team||x.homeTeam||x.homeTeamName||x.participant1Name||x.teamOneName||x.home||tm.home||tm.homeTeam||(Array.isArray(x.participants)?x.participants.find(t=>t.position==="home"||t.home===true):null)),away=asName(x.away_team||x.awayTeam||x.awayTeamName||x.participant2Name||x.teamTwoName||x.away||tm.away||tm.awayTeam||(Array.isArray(x.participants)?x.participants.find(t=>t.position==="away"||t.home===false):null));
 if((!home||!away)&&Array.isArray(x.teams)){home=asName(x.teams.find(t=>t.is_home||t.home));away=asName(x.teams.find(t=>t.is_away||t.away))}
 if(!home||!away){const title=String(x.title||x.name||"").replace(/ - (?:More Markets|Player Props|Total Corners|Halftime Result|Second Half|First Half|Exact Score).*$/i,"");const a=title.split(/\s+(?:vs\.?|v\.?|–|—)\s+/i);if(a.length===2){home=a[0];away=a[1]}}
 if(!home||!away)return null;
 return {id:String(f.id??x.id??x.fixtureId??x.eventID??x.event_id??x.sportXeventId??""),home,away,ts:stamp(f.date||x.commence_time||x.startTime||x.start_time||x.startDate||x.startsAt||x.startTimestamp||x.date||x.schedule?.date||x.status?.startsAt||x.event_date||x.event_start_time||x.time?.timestamp||x.gameTime||(typeof x.time==="string"?x.time:null)),league:asName(comp)||x.sport_title||league};
}
function norm(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\b(fc|cf|sc|ac|club|football|futbol|futebol|afc)\b/g,"").replace(/[^a-z0-9]/g,"")}
function same(a,b){const x=norm(a),y=norm(b);return x.length>2&&y.length>2&&x===y}
function match(e){if(!e||!e.ts)return null;const a=sample.filter(s=>same(s.home,e.home)&&same(s.away,e.away)&&Math.abs(Date.parse(s.ts)-Date.parse(e.ts))<=36*3600000);return a.length===1?a[0]:null}
function scope(e){return e?match(e):null}
const soccerKeys=["soccer_spain_la_liga","soccer_epl","soccer_italy_serie_a","soccer_germany_bundesliga","soccer_france_ligue_one","soccer_uefa_champs_league","soccer_portugal_primeira_liga","soccer_netherlands_eredivisie","soccer_efl_champ","soccer_england_fa_cup","soccer_brazil_campeonato","soccer_argentina_primera_division","soccer_usa_mls"];
function parseCSV(input){let out=[],row=[],val="",q=false;for(let i=0;i<input.length;i++){const c=input[i];if(c==='"'){if(q&&input[i+1]==='"'){val+='"';i++}else q=!q}else if(!q&&(c===","||c==="\n")){row.push(val);val="";if(c==="\n"){out.push(row);row=[]}}else if(c!=="\r")val+=c}if(val||row.length){row.push(val);out.push(row)}const cols=(out.shift()||[]).map(s=>s.replace(/^\uFEFF/,""));return out.filter(r=>r.length===cols.length).map(r=>Object.fromEntries(cols.map((n,i)=>[n,r[i]])))}
function fdTime(x){const m=String(x.Date||"").match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);if(!m)return null;let y=+m[3];if(y<100)y+=2000;const t=String(x.Time||"12:00").padStart(5,"0");return stamp(y+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0")+"T"+t+":00Z")}
function fdEvent(x){return {id:"fd-"+x.Div+"-"+x.Date+"-"+x.HomeTeam+"-"+x.AwayTeam,home:x.HomeTeam,away:x.AwayTeam,league:x.Div,ts:fdTime(x),source:"fd"}}
function choose(candidates){const n=Math.max(3,Math.min(12,+$("nSample").value||8)),h=Math.max(24,Math.min(168,+$("hSample").value||96)),start=Date.now(),seen=new Set();sample=[];for(const e of candidates.filter(e=>e&&e.home&&e.away&&e.ts&&Date.parse(e.ts)>=start&&Date.parse(e.ts)<=start+h*3600000).sort((a,b)=>Date.parse(a.ts)-Date.parse(b.ts))){if(seen.has(e.league)||sample.length>=n)continue;seen.add(e.league);sample.push({...e,sid:"M"+(sample.length+1)})}}
async function makeSample(){let candidates=[];if(allowed("odds")){const d=await request("odds","/v4/sports",0,"listado de deportes");const available=list(d).filter(x=>String(x.key).startsWith("soccer_")&&x.active!==false);const order=[...new Set([...soccerKeys,...available.map(x=>x.key)])].filter(k=>available.some(x=>x.key===k));for(const k of order.slice(0,20)){const d=await request("odds","/v4/sports/"+E(k)+"/events",0,"muestra");for(const x of list(d)){const e=event(x,k);if(e)candidates.push({...e,league:k,source:"odds"})}choose(candidates);if(sample.length>=Math.min(12,+$("nSample").value)||stopped)break}}
 if(sample.length<Math.min(12,+$("nSample").value)&&allowed("fd")&&!stopped){const d=await request("fd","/matches/fixtures.csv",0,"muestra CSV");if(typeof d==="string")candidates.push(...parseCSV(d).map(fdEvent));choose(candidates);}
 if(!sample.length)log("Sin muestra dentro del horizonte. Autoriza The Odds API o Football-Data y vuelve a intentar.");else log("Muestra: "+sample.length+" partidos; las coincidencias dudosas no cuentan como cobertura.");render();}
function category(m,player=""){const s=String(m).toLowerCase().replace(/[_-]/g," "),p=player||/player|jugador|scorer|goleador|athlete/.test(s);
 if(/corner|córner|esquina/.test(s))return "córners";
 if(/card|booking|tarjeta/.test(s))return p?"tarjeta de jugador":"tarjetas";
 if(/foul|falta/.test(s))return p?"faltas de jugador":"faltas";
 if(/shot[s]? on target|sot|tiros? a puerta|remates? a puerta/.test(s))return p?"tiros a puerta de jugador":"tiros a puerta";
 if(/shot|remate|tiro/.test(s))return p?"remates de jugador":"remates";
 if(/assist|asistencia/.test(s))return "asistencia";
 if(/scorer|goleador|player goals|gol de jugador/.test(s))return "gol de jugador";
 if(/double chance|doble oportunidad/.test(s))return "doble oportunidad";
 if(/btts|both teams|ambos marcan/.test(s))return "ambos marcan";
 if(/clean sheet|portería a cero/.test(s))return "portería a cero";
 if(/team total|team goals|goles por equipo/.test(s))return "goles por equipo";
 if(/asian|asiático/.test(s))return "hándicap asiático";
 if(/h2h|1x2|moneyline|match winner|match result|full time result|resultado final/.test(s))return "1X2";
 if(/total|over under|over\/under|más menos/.test(s)&&!/point|basket/.test(s))return "goles totales";
 return "otros"}
function decimal(v,format="decimal"){if(v&&typeof v==="object")v=v.decimal??v.american??v.price??v.value;let s=String(v??"").trim();if(/^\d+\/\d+$/.test(s)){let [a,b]=s.split("/").map(Number);return b>0?1+a/b:NaN}
 let n=num(s);if(format==="american"||/^[+-]\d{3,}$/.test(s)){if(Math.abs(n)<100)return NaN;n=n>0?1+n/100:1+100/Math.abs(n)}return n>1&&n<=10000?n:NaN}
const warning=m=>/booking points|card points|points.*card|puntos.*tarjeta|race to|first to|para clasificarse|qualif|advance|to progress|starter|starting xi|titular|including extra time/i.test(m);
function emit(p,e,b,m,sel,v,ctx={}){const q=decimal(v,ctx.format);if(!Number.isFinite(q)||!m||!sel)return;const s=scope(e), raw=asName(m),player=asName(ctx.player),period=asName(ctx.period)||(/\b(h1|1h|1st half|first half|half 1|1ª parte)\b/i.test(raw.replace(/_/g," "))?"1.ª parte":/\b(h2|2h|2nd half|second half|half 2|2ª parte)\b/i.test(raw.replace(/_/g," "))?"2.ª parte":"partido completo (por verificar)");
 const line=ctx.line??"";rows.push({prov:p,tipo:ctx.type||(["poly","kalshi"].includes(p)?"predicción":p==="sx"||/lay|exchange/i.test(raw)||/betfair exchange|matchbook|betfair$/i.test(asName(b))?"bolsa":"casa"),casa:asName(b)||"no identificada",partido:e?e.home+" – "+e.away:ctx.title||"no identificado",competicion:e?.league||ctx.league||"",muestra:s?.sid||"",saque:e?.ts||null,equipo_local:e?.home||"",equipo_visitante:e?.away||"",mercado_bruto:raw,cat:ctx.cat||category(raw,player),periodo:period,linea:line,seleccion:asName(sel),jugador:player,cuota_decimal:q,ts:stamp(ctx.ts),observado:observedAt||new Date().toISOString(),oddID:ctx.oddID||"",statID:ctx.statID||"",statEntityID:ctx.statEntityID||"",estado_fuente:ctx.state||"previa no verificada",historico:!!ctx.historical,precio_tipo:ctx.priceType||"cuota",liquidacion:warning(raw)?"Revisar regla de liquidación":""})}
function oddsExtract(p,d,fallback){for(const x of (Array.isArray(d)?d:[d])){if(!x)continue;const e=event(x,fallback?.league)||fallback;for(const b of x.bookmakers||[]){for(const m of b.markets||[]){for(const o of m.outcomes||[]){emit(p,e,b.title||b.key,m.key,o.name,o.price,{line:o.point,player:o.description,ts:m.last_update||b.last_update,state:"previa",type:/lay/i.test(m.key)||/matchbook|betfair/i.test(b.title||b.key)?"bolsa":"casa"})}}}}}
function afExtract(p,d,fallback){for(const x of list(d)){const e=event(x)||fallback;for(const b of x.bookmakers||[]){for(const m of b.bets||[]){for(const o of m.values||[]){const str=String(o.value||"");const line=str.match(/(?:over|under|más|menos)\s*([+-]?\d+(?:\.\d+)?)/i);emit(p,e,b.name,m.name,o.value,o.odd,{line:line?.[1],ts:x.update,state:"previa"})}}}}}
function entries(x){return Array.isArray(x)?x.map((v,i)=>[String(i),v]):x&&typeof x==="object"?Object.entries(x):[]}
function fdExtract(p,d){if(typeof d!=="string")return;for(const x of parseCSV(d)){const e=fdEvent(x);for(const k of Object.keys(x)){const m=k.match(/^(B365|BW|IW|PS|WH|VC|BF|LB|SJ|BS|SY)(H|D|A)$/);if(m)emit(p,e,m[1],"1X2",m[2],x[k]);const t=k.match(/^(B365|P|Max|Avg|BF)([<>]2\.5)$/);if(t&&!["Max","Avg"].includes(t[1]))emit(p,e,t[1],"totals",t[2],x[k],{line:2.5});const a=k.match(/^(B365|P|PS|BF)AH([HA])$/);if(a)emit(p,e,a[1],"Asian handicap",a[2],x[k],{line:x.AHh});}}}
function decodeArray(x){try{return typeof x==="string"?JSON.parse(x):Array.isArray(x)?x:[]}catch(_){return []}}
// Generic extractor retains uncertainty: requires actual price, market and selection context.
function generic(p,d,fallback){let visited=0;function walk(x,c,depth){if(!x||typeof x!=="object"||depth>24||++visited>100000)return;if(Array.isArray(x)){x.forEach(v=>walk(v,c,depth+1));return}
 const e=event(x,c.e?.league)||c.e,b=asName(x.sportsbook||x.bookmaker||x.bookmakerName||x.bookmakerID||x.affiliate||x.affiliate_id||x.affiliateID)||c.b;
 const m=asName(x.marketName||x.market_type||x.marketType||x.market||x.marketID||x.oddID||x.betTypeID||x.market_id)||c.m;
 const selection=asName(x.selection||x.outcome||x.outcomeName||x.side||x.betSideID||x.selectionName||x.label)||c.sel||((String(x.oddID||m).match(/(?:^|[-_])(over|under|home|away|yes|no|draw)(?:$|[-_])/i)||[])[1]);
 const player=asName(x.player||x.playerName||x.playerID)||c.player,ts=x.updatedAt||x.lastUpdatedAt||x.last_update||x.lastUpdated||x.timestamp||c.ts;
 const line=x.line??x.point??x.total??x.handicap??c.line;
 let v=x.decimalOdds??x.decimal_odds??x.oddsDecimal??x.odd??x.price??x.americanOdds??x.american_odds??(typeof x.odds==="number"||typeof x.odds==="string"?x.odds:undefined);
 if(v!==undefined&&x.active!==false&&x.available!==false&&x.closed!==true){const fmt=x.americanOdds!=null||x.american_odds!=null||(/^[+-]?\d{3,}$/.test(String(v))&&["sgo","sharp","rund"].includes(p))?"american":"decimal";emit(p,e,b,m,selection||x.name||x.designation,v,{format:fmt,player,ts,line,period:x.period||x.periodID||c.period})}
 for(const [k,val] of Object.entries(x)){if(!val||typeof val!=="object")continue;let next={e,b,m,sel:selection,player,ts,line,period:x.period||x.periodID||c.period};
 if(["bookmakers","sportsbooks","byBookmaker","bookmakerOdds","affiliates"].includes(k)){for(const [name,vv] of entries(val))walk(vv,{...next,b:Array.isArray(val)?next.b:name},depth+1);continue}
 if(["markets","odds"].includes(k)&&!Array.isArray(val)){for(const [name,vv] of entries(val))walk(vv,{...next,m:name},depth+1);continue}
 if(["outcomes","selections","participants"].includes(k)&&!Array.isArray(val)){for(const [name,vv] of entries(val))walk(vv,{...next,sel:name},depth+1);continue}
 walk(val,next,depth+1);
 }}
 walk(d,{e:fallback,b:"",m:"",sel:"",player:"",ts:null,line:""},0)}
function extract(p,d,e,lookup={}){if(!d)return;const n=rows.length;if(p==="odds")oddsExtract(p,d,e);else if(p==="af")afExtract(p,d,e);else if(p==="papi")papiExtract2(p,d,e,lookup);else if(p==="sharp")sharpExtract(p,d);else if(p==="sgo")sgoExtract2(p,d);else if(p==="soc")socExtract(p,d,e);else if(p==="rund")rundExtract(p,d,e);else if(p==="fd")fdExtract(p,d);else if(["poly","kalshi","sx"].includes(p))publicExtract(p,d);else generic(p,d,e);
 if(rows.length===n)log(P[p][0]+": sin cuotas normalizadas en esta respuesta; revisar bruto y formato.");}
const checkRoutes={odds:[["/v4/sports",0]],af:[["/status",0]],papi:[["/v4/account",0]],sgo:[["/v2/account/usage",0]],sharp:[["/api/v1/sportsbooks",1]],rund:[["/api/v2/sports",1],["/api/v2/affiliates",1]],soc:[["/v2.2/leagues/?t=list",1]]};
async function check(){for(const p of keyIds)if(allowed(p)){for(const [path,cost] of checkRoutes[p]){const d=await request(p,path,cost,"estado");if(d){stats[p].catalog.push({path,items:list(d).length});const status=d.response||d.data||d;for(const k of ["requests_left","remaining","requests","rateLimit","usage","subscription","plan"])if(status[k]!=null)stats[p].limits[k]=status[k];if(d.meta?.requests_left!=null)stats[p].limits.requests_left=d.meta.requests_left}}}render()}
async function cors(){for(const p of ids)if(control[p].enabled.checked&&control[p].auth.checked&&!stopped){try{controller=new AbortController();const t=setTimeout(()=>controller&&controller.abort(),9000);let r;try{r=await fetch(P[p][3],{method:"GET",mode:"cors",cache:"no-store",credentials:"omit",signal:controller.signal})}finally{clearTimeout(t);controller=null}stats[p].cors="Legible HTTP "+r.status}catch(e){stats[p].cors=e.name==="TypeError"?"No legible (CORS o red)":"No comprobable"}log(P[p][0]+": "+stats[p].cors)}render()}
function catalog(p,d,path){if(d)stats[p].catalog.push({path,items:list(d).length});return d}
async function q(p,path,cost,e,lookup){const d=await request(p,path,cost,"cuotas");if(d)extract(p,d,e,lookup);return d}
const extraMarkets=["btts","double_chance","totals_h1","h2h_h1","alternate_totals_corners","alternate_totals_cards","player_goal_scorer_anytime","player_shots_on_target","player_shots","player_assists","player_to_receive_card","player_fouls"];
async function planOdds(){const p="odds", chosen=sample.filter(s=>s.source==="odds");for(const s of chosen.slice(0,4))await q(p,"/v4/sports/"+E(s.league)+"/odds?regions=eu&markets=h2h,totals&oddsFormat=decimal",2);
 for(const s of chosen.slice(0,2)){const base="/v4/sports/"+E(s.league)+"/events/"+E(s.id);const d=await request(p,base+"/markets?regions=eu",1,"catálogo partido");if(!d)continue;const found=new Set();for(const b of d.bookmakers||[])for(const m of b.markets||[])found.add(m.key);const mk=extraMarkets.filter(k=>found.has(k)).slice(0,Math.min(10,budget(p)-stats[p].reserved));if(mk.length)await q(p,base+"/odds?regions=eu&markets="+mk.join(",")+"&oddsFormat=decimal",mk.length,s);else log("The Odds API: ningún mercado avanzado solicitado anunciado para "+s.sid);}}
const plans={odds:planOdds,af:planAF,papi:planPapi,sgo:planSGO,sharp:planSharp,rund:planRund,soc:planSoc,fd:()=>planPublic("fd"),poly:()=>planPublic("poly"),kalshi:()=>planPublic("kalshi"),sx:()=>planPublic("sx")};
async function run(){if(!sample.length){log("Prepara primero la muestra.");return}for(const p of ids){if(stopped)break;if(allowed(p)){try{await plans[p]()}catch(e){error(p,"Formato inesperado; revisar bruto. "+(e.name||"Error"))}}}render()}
function table(parent,headers,data){const tab=node("table",parent),head=node("tr",node("thead",tab));headers.forEach(h=>node("th",head,h));const body=node("tbody",tab);for(const r of data){const tr=node("tr",body);r.forEach(v=>node("td",tr,typeof v==="object"?JSON.stringify(v):v))}return tab}
function uniq(a){return [...new Set(a.filter(x=>x!=null&&x!==""))]}
function update(){const out=$("budgetOut");out.textContent="";table(out,["Proveedor","Autorizado","Máx.","Reservado sesión","Periodo local"],ids.map(p=>[P[p][0],allowed(p)?"Sí":"No",budget(p),stats[p].reserved,ledgerGet(p)]));}
function purgeRund(){const old=Date.now()-86400000;priorRows=priorRows.filter(r=>r.prov!=="rund"||Date.parse(r.observado)>old);rows=rows.filter(r=>r.prov!=="rund"||Date.parse(r.observado)>old);raws=raws.filter(r=>r.p!=="rund"||Date.parse(r.ts)>old)}
function csv(rr){const cols=["prov","tipo","casa","partido","competicion","muestra","mercado_bruto","cat","periodo","linea","seleccion","jugador","cuota_decimal","ts","observado","liquidacion","oddID","statID","statEntityID","estado_fuente","historico","precio_tipo","vigencia","vigencia_en_captura"];function cell(x){let v=String(x??"");if(/^[=+@\-\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}return cols.join(",")+"\r\n"+rr.map(r=>cols.map(c=>cell(r[c])).join(",")).join("\r\n")}
function crc(b){let v=0xffffffff;for(let i=0;i<b.length;i++){v^=b[i];for(let j=0;j<8;j++)v=(v>>>1)^((v&1)?0xedb88320:0)}return (v^0xffffffff)>>>0}
function zip(files){const enc=new TextEncoder(),parts=[],central=[];let offset=0,clen=0;const header=(n,arr)=>{const a=new Uint8Array(n),v=new DataView(a.buffer);for(const [o,x,s] of arr)s===2?v.setUint16(o,x,true):v.setUint32(o,x,true);return a};
 for(const [name,value] of files){const n=enc.encode(name),b=enc.encode(value),c=crc(b);const a=header(30,[[0,0x04034b50,4],[4,20,2],[6,0x800,2],[14,c,4],[18,b.length,4],[22,b.length,4],[26,n.length,2]]),z=header(46,[[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0x800,2],[16,c,4],[20,b.length,4],[24,b.length,4],[28,n.length,2],[42,offset,4]]);parts.push(a,n,b);central.push(z,n);offset+=a.length+n.length+b.length;clen+=z.length+n.length}
 return new Blob([...parts,...central,header(22,[[0,0x06054b50,4],[8,files.length,2],[10,files.length,2],[12,clen,4],[16,offset,4]])],{type:"application/zip"})}
function exportFiles(){purgeRund();storedKeyIds.forEach(p=>{const k=control[p].key.value.trim();if(k)variants(k).forEach(v=>secretSet.add(v))});const a=summary();
 const md=["# Diagnóstico universal de cuotas",a.generated,"","Cobertura real solo tras consultas autorizadas; datos de esta sesión. Los precios de bolsa/predicción no equivalen a cuotas de casas.","Eliminar datos de TheRundown como máximo 24 horas desde su recogida.","",...ids.map(p=>{const s=a.providers[p];return "- "+P[p][0]+": "+s.rows+" filas; "+s.books.length+" casas; "+s.markets.length+" mercados; reserva "+s.reserved+"; observado "+s.actual+"; unidades sin confirmar "+s.actualUnknown+"; errores "+s.errors.length})].join("\n");
 const files=[["resumen.md",md],["resultados.json",JSON.stringify(scrub(a),null,2)],["filas.csv",csv(a.rows)],["filas_anteriores.json",JSON.stringify(scrub(priorRows))],...raws.map((r,i)=>["bruto/"+String(i+1).padStart(3,"0")+"_"+r.p+".json",JSON.stringify(scrub(r))])];
 return files.map(([n,v])=>{const f=sanitize(v);for(const secret of secretSet)if(secret&&f.includes(secret))throw new Error("Exportación bloqueada: posible clave");return [n,f]})}
$("bZip").onclick=()=>{if(busy)return;try{const blob=zip(exportFiles()),url=URL.createObjectURL(blob),a=node("a",document.body);a.href=url;a.download="Diagnostico_Cuotas_Resultados_"+dateKey(Date.now())+".zip";a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);log("ZIP generado. No contiene claves conocidas.")}catch(_){log("Exportación bloqueada por comprobación de seguridad.")}};
function action(fn){return async()=>{if(busy)return;busy=true;finished=false;stopped=false;for(const p of ids)stats[p].halt=false;const controls=Array.from(document.querySelectorAll("input,button"));controls.forEach(e=>{if(e.id!=="bStop")e.disabled=true});try{await fn()}catch(e){log("Operación interrumpida: "+e.name)}finally{busy=false;finished=true;controls.forEach(e=>e.disabled=false);ids.filter(p=>!keyIds.includes(p)).forEach(p=>control[p].budget.disabled=true);$("bStop").disabled=true;render()}}}
/* V3: relectura y complemento independientes. No utiliza los créditos de la primera prueba. */
const archived=(p,prefix)=>[...raws].reverse().find(x=>x.p===p&&x.status===200&&x.path.startsWith(prefix))?.data;
const rawFor=(p,matchPath)=>raws.filter(r=>r.p===p&&r.status===200&&matchPath(r.path));
const dateAdd=(n)=>dateKey(Date.now()+n*86400000);
function addCatalog(p,data,nameField="name"){if(!catalogNames[p])catalogNames[p]=[];for(const x of list(data)){const name=x?.[nameField]||x?.marketName||x?.name;if(name)catalogNames[p].push(String(name))}catalogNames[p]=uniq(catalogNames[p]);}
function addFixture(e,p){if(!e||!e.id)return;eventMap[p+":"+e.id]=e;if(e.ts&&Date.parse(e.ts)>Date.now()&&!match(e)&&sample.length<50){const s={...e,source:p,sid:"M"+(sample.length+1)};sample.push(s)}}
function knownEvent(p,id,fallback){return eventMap[p+":"+String(id)]||fallback}
function pMarkets(d){for(const x of list(d)){if(x.sportId!=null&&+x.sportId!==10)continue;const id=x.marketId??x.id;if(id==null)continue;pLookup[id]=x}addCatalog("papi",d,"marketName");}
function sharpExtract(p,d){for(const x of list(d)){if(x.sport&&x.sport!=="soccer")continue;const e=event(x);if(!e)continue;const market=x.market_type||x.marketName;const v=x.odds_decimal??x.decimalOdds??x.odds_american;emit(p,e,x.sportsbook,market,x.selection,v,{format:x.odds_decimal!=null||x.decimalOdds!=null?"decimal":"american",line:x.line,player:x.player_name,period:x.market_segment,ts:x.price_updated_at||x.timestamp,state:x.is_live||x.is_active===false||x.is_stale_pregame_price?"no utilizable":"previa",priceType:"cuota"});}}
function sgoExtract2(p,d){for(const x of list(d)){const e=event({...x,league:x.leagueID});if(!e)continue;const status=x.status||{},pre=!status.started&&!status.ended&&!status.completed&&!status.finalized&&!status.cancelled&&!status.live;
 for(const [id,o] of entries(x.odds)){const stat=o.statID||"",ent=o.statEntityID||"",player=(!["home","away","all"].includes(ent)&&ent)?(asName(x.players?.[ent])||ent):"";
 const side=o.sideID||id.split("-").pop(),m=o.marketName||id;
 let cat=category(m,player);if(stat==="shots_onGoal")cat=player?"tiros a puerta de jugador":"tiros a puerta";if(stat==="shots")cat=player?"remates de jugador":"remates";if(stat==="assists"&&player)cat="asistencia";if(stat==="points"&&player)cat="gol de jugador";if(stat==="points"&&!player&&["ou","yn"].includes(o.betTypeID)&&["home","away"].includes(ent))cat="goles por equipo";
 if(!catalogNames.sgo)catalogNames.sgo=[];catalogNames.sgo.push(id);
 for(const [bk,b] of entries(o.byBookmaker)){const prices=[b,...(Array.isArray(b.altLines)?b.altLines:entries(b.altLines).map(x=>x[1]))];for(const q of prices){if(!q||q.odds==null)continue;const price=q.odds,state=pre&&o.bookOddsAvailable===true&&b.available===true&&q.available!==false&&!o.started&&!o.ended&&!o.cancelled?"previa":"no utilizable";emit(p,e,bk,m,side,price,{format:"american",line:q.overUnder??q.spread??q.line??(q===b?(b.overUnder??b.spread):undefined),player,period:o.periodID,ts:q.lastUpdatedAt||b.lastUpdatedAt,state,cat,oddID:id,statID:stat,statEntityID:ent,available:state==="previa",type:/kalshi|polymarket/i.test(bk)?"predicción":/exchange|betfair|matchbook/i.test(bk)?"bolsa":"casa"});}}
 }}catalogNames.sgo=uniq(catalogNames.sgo||[])}
function papiExtract2(p,d,e,lookup=pLookup){const isHist=!!d?.bookmakers&&!d?.bookmakerOdds;for(const x of Array.isArray(d)?d:[d]){if(!x)continue;const ev=event(x)||knownEvent(p,x.fixtureId,e);
 for(const [bk,b] of entries(x.bookmakerOdds||x.bookmakers||{})){for(const [mk,m] of entries(b.markets)){const meta=lookup[mk]||{},raw=m.marketName||m.name||(typeof meta==="string"?meta:meta.marketName)||"ID "+mk;for(const [ok,o] of entries(m.outcomes)){const selection=o.name||o.outcomeName||meta.outcomes?.find(x=>String(x.outcomeId)===String(ok))?.outcomeName||"ID "+ok;for(const [pk,pl] of entries(o.players||{"0":o})){for(const q of Array.isArray(pl)?pl:[pl]){if(!q)continue;emit(p,ev,bk,raw,selection,q.price??o.price,{player:pk!=="0"?q.playerName||pl.name||pk:"",line:q.line??o.line??m.line??meta.handicap,period:meta.period,ts:q.createdAt||q.changedAt||q.updatedAt||o.updatedAt||x.updatedAt,state:!isHist&&x.statusId!==1&&x.statusId!==2&&x.statusId!==3&&b.bookmakerIsActive!==false&&!b.suspended&&q.active===true?"previa":"no utilizable",historical:isHist});}}}}}}}
function socExtract(p,d,e){for(const m of list(d)){for(const b of m.bookmakers||[]){const o=b.odds?.data??b.odds;for(const q of Array.isArray(o)?o:[o]){if(!q)continue;for(const side of ["home","draw","away","over","under","yes","no","odd","even","score"]){if(q[side]==null||side==="score")continue;emit(p,e,b.name,m.name,side,q[side],{line:q.handicap,ts:q.last_update?.date&&q.last_update.timezone==="UTC"?q.last_update.date.replace(" ","T")+(q.last_update.date.length===16?":00":"")+"Z":q.updatedAt,state:"previa"})}}}}}
let rundMarketNames={},rundAffiliates={};
function rundExtract(p,d,e){for(const x of list(d)){let ev=event(x)||e;if(!ev&&Array.isArray(x.teams)){const home=x.teams.find(t=>t.is_home),away=x.teams.find(t=>t.is_away);if(home&&away)ev={id:String(x.event_id),home:asName(home.name||home.team_name),away:asName(away.name||away.team_name),ts:stamp(x.event_date),league:String(x.sport_id||"")};}
 for(const m of x.markets||[]){const name=m.name||rundMarketNames[m.market_id]||({1:"moneyline",2:"handicap",3:"totals"})[m.market_id]||"ID "+m.market_id;for(const part of m.participants||[])for(const l of part.lines||[])for(const [id,q] of entries(l.prices)){if(!q||q.price==null)continue;emit(p,ev,rundAffiliates[id]||id,name,part.name||part.participant_id,q.price,{format:"american",line:l.value??l.line,period:m.period_id,player:/player/i.test(part.type||"")?part.name:"",ts:q.updated_at,state:x.event_status==="live"||q.closed||+m.market_id>=41&&+m.market_id<=43?"no utilizable":"previa"})}}}}
function publicExtract(p,d){const t=Date.parse(observedAt||new Date().toISOString());
 if(p==="poly"){for(const x of list(d)){const e=event(x,x.seriesSlug||"");for(const m of x.markets||[]){const kickoff=stamp(m.gameStartTime)||e?.ts;const valid=x.active!==false&&!x.closed&&!x.archived&&!x.ended&&!x.live&&m.active===true&&!m.closed&&!m.archived&&m.acceptingOrders===true&&Date.parse(kickoff)>t;
 if(!valid)continue;const ev=e?{...e,ts:kickoff}:null, a=decodeArray(m.outcomes),pr=decodeArray(m.outcomePrices);
 for(let i=0;i<a.length;i++){const ask=i===0?num(m.bestAsk):i===1&&a.length===2?1-num(m.bestBid):NaN;const usable=Number.isFinite(ask)&&ask>0&&ask<1&&num(m.liquidity)>0&&m.enableOrderBook!==false;const n=usable?ask:num(pr[i]);if(n>0&&n<1)emit(p,ev,"Polymarket",m.sportsMarketType||m.question,a[i],1/n,{title:x.title,ts:m.updatedAt,line:m.line,state:usable?"previa":"indicativo, sin oferta",priceType:usable?"ask de contrato":"precio indicativo"})}
 }}}
 else if(p==="kalshi"){for(const m of list(d)){if(!["active","open"].includes(m.status)||m.result||Date.parse(m.close_time)<=t)continue;const ev=knownEvent(p,m.event_ticker,null);for(const side of ["yes","no"]){const n=m[side+"_ask_dollars"]!=null?num(m[side+"_ask_dollars"]):num(m[side+"_ask"])/100;if(n>0&&n<1)emit(p,ev,"Kalshi",m.title||m.ticker,side,1/n,{title:m.event_ticker,ts:m.updated_time,state:ev?.ts&&Date.parse(ev.ts)>t?((side==="yes"&&num(m.yes_ask_size_fp)>0)||(side==="no"&&num(m.yes_bid_size_fp)>0)?"previa":"tamaño de oferta no verificado"):"hora de saque no verificada",priceType:"ask de contrato"})}}}
 else if(p==="sx"){for(const o of list(d)){const meta=o.market||eventMap["sx:"+o.marketHash];if(!meta)continue;const e=event(meta);const n=num(o.percentageOdds)/1e20;if(n>0&&n<1&&e?.ts&&Date.parse(e.ts)>t)emit(p,e,"SX Bet",meta.type===3?"handicap":"tipo "+meta.type,o.selection||"lado no confirmado",1/n,{line:meta.line,ts:o.updatedAt||o.createdAt,state:"referencia sin confirmar",priceType:"precio bolsa"})}}
}
function actualAge(r,at=Date.now()){if(r.historico)return "histórico";if(!r.saque||!Number.isFinite(Date.parse(r.saque)))return "saque desconocido";if(Date.parse(r.saque)<=at)return "partido iniciado/finalizado";if(r.estado_fuente!=="previa")return r.estado_fuente||"estado sin verificar";const ts=Date.parse(r.ts);if(!Number.isFinite(ts)||ts>at+5*60000)return "fecha de precio desconocida";let minutes=Math.max(1,Math.min(1440,+$("freshMinutes").value||60));if(at-ts>minutes*60000)return "precio desactualizado";return "actual previa";}
function consumption(p){const all=[...priorCalls,...calls].filter(x=>x.p===p);const h=all.map(x=>x.headers||{});let confirmed=null,unit=P[p][2],evidence="sin contador comparable";if(p==="odds"){confirmed=h.reduce((n,x)=>n+(Number(x["x-requests-last"])||0),0);evidence="x-requests-last";}
 if(p==="af"){const day=all.at(-1)?.ts?.slice(0,10),hs=all.filter(x=>x.ts?.slice(0,10)===day).map(x=>num(x.headers?.["x-ratelimit-requests-remaining"])).filter(Number.isFinite);if(hs.length>=2&&hs[0]>=hs.at(-1)){evidence="diferencia de saldo de cuenta (incluye otras apps)";confirmed=hs[0]-hs.at(-1)}}
 if(p==="sgo"){confirmed=rawFor("sgo",x=>x.startsWith("/v2/events")).reduce((n,r)=>n+list(r.data).length,0);evidence="eventos devueltos; confirmar contador de cuenta";}
 if(p==="papi"){const sub=rawFor(p,x=>x==="/v4/account").map(r=>(r.data.subscriptions||[]).find(x=>x.is_active)).filter(Boolean);if(sub.length>=2&&sub.at(-1).request_count>=sub[0].request_count){confirmed=sub.at(-1).request_count-sub[0].request_count;evidence="diferencia contador cuenta; puede incluir llamadas ajenas";}}
 if(p==="soc"){const v=raws.filter(r=>r.p===p&&r.data?.meta?.requests_left!=null).map(r=>+r.data.meta.requests_left);if(v.length>=2&&v[0]>=v.at(-1)){confirmed=v[0]-v.at(-1);evidence="diferencia de saldo (puede incluir otras llamadas)";}}
 if(["fd","poly","kalshi","sx"].includes(p)){confirmed=0;evidence="consulta pública/gratuita, no acredita ausencia de otros límites"}
 return {confirmed,unit,evidence,quotaHeaders:h.filter(x=>Object.keys(x).some(k=>/point|request|quota|remaining/i.test(k))),newReserved:stats[p].reserved,newObserved:stats[p].actual,newUnknown:stats[p].actualUnknown,priorReserved:priorStats[p]?.reserved||0,requests:all.length}}
function reprocessRaw(r){if(r.status!==200)return;const {p,path,data:d}=r;observedAt=r.ts;try{
 if(p==="papi"&&path.startsWith("/v4/markets"))pMarkets(d);
 if(p==="af"&&path==="/odds/bets")addCatalog(p,d);
 if(p==="soc"&&path.includes("/markets/"))addCatalog(p,d);
 if(p==="soc"&&path.includes("t=schedule"))for(const x of list(d)){const e=event(x);if(e)eventMap[p+":"+e.id]=e}
 if(p==="af"&&path.startsWith("/fixtures?"))for(const x of list(d)){const e=event(x);if(e)eventMap[p+":"+e.id]=e}
 if(p==="papi"&&path.startsWith("/v4/fixtures?"))for(const x of list(d)){const e=event(x);if(e)eventMap[p+":"+e.id]=e}
 if(p==="rund"&&path.includes("/markets/"))for(const x of list(d)){rundMarketNames[x.market_id??x.id]=x.name||x.market_name;addCatalog(p,[x],"market_name")}
 if(p==="rund"&&path==="/api/v2/affiliates")for(const x of list(d))rundAffiliates[x.affiliate_id??x.id]=x.affiliate_name||x.name;
 if(p==="sx"&&path.startsWith("/markets/active"))for(const x of list(d))eventMap["sx:"+x.marketHash]=x;
 if(p==="sx"&&path.startsWith("/orders-v3/odds/best"))sxBest(d);
 if(p==="kalshi"&&path.startsWith("/trade-api/v2/events?")){kalshiMilestones(d);for(const x of d.events||[])if(x.markets?.length)publicExtract(p,{markets:x.markets})}
 if(p==="odds"&&(/\/odds\?/.test(path)))oddsExtract(p,d);
 if(p==="odds"&&path.includes("/markets?")){for(const b of d.bookmakers||[])addCatalog(p,b.markets,"key")}
 if(p==="sgo"&&path.startsWith("/v2/events"))sgoExtract2(p,d);
 if(p==="sharp"&&path.startsWith("/api/v1/odds"))sharpExtract(p,d);
 if(p==="af"&&path.startsWith("/odds?"))afExtract(p,d,knownEvent(p,new URLSearchParams(path.split("?")[1]).get("fixture"),null));
 if(p==="papi"&&/\/v4\/(?:odds|historical-odds)\?/.test(path))papiExtract2(p,d,null,pLookup);
 if(p==="soc"&&path.includes("t=match_odds&"))socExtract(p,d,knownEvent(p,new URLSearchParams(path.split("?")[1]).get("id"),null));
 if(p==="rund"&&path.includes("/events/"))rundExtract(p,d);
 if(p==="fd"&&typeof d==="string")fdExtract(p,d);
 if(p==="poly"&&path.startsWith("/events?")||p==="kalshi"&&path.startsWith("/trade-api/v2/markets?"))publicExtract(p,d);
 }finally{observedAt=null}}
function unzipOwn(buffer){const a=new Uint8Array(buffer),v=new DataView(buffer),dec=new TextDecoder(),files={},limit=100000000;let i=0,total=0;
 if(a.length>limit)throw Error("ZIP demasiado grande");while(i+30<=a.length&&v.getUint32(i,true)===0x04034b50){const flags=v.getUint16(i+6,true),method=v.getUint16(i+8,true),crc0=v.getUint32(i+14,true),n=v.getUint32(i+18,true),len=v.getUint32(i+22,true),nl=v.getUint16(i+26,true),extra=v.getUint16(i+28,true),start=i+30+nl+extra,end=start+n;
 if(flags&9||method!==0||n!==len||end>a.length||total+n>limit||Object.keys(files).length>1000)throw Error("ZIP no compatible o corrupto; usa el exportado por el diagnóstico");const name=dec.decode(a.subarray(i+30,i+30+nl));const b=a.subarray(start,end);if(crc(b)!==crc0)throw Error("CRC inválido");if(name==="resultados.json"||/^bruto\/\d+_[a-z]+\.json$/.test(name)||name==="filas_anteriores.json")files[name]=dec.decode(b);i=end;total+=n}
 if(!files["resultados.json"])throw Error("Falta resultados.json");return files;}
function loadPrevious(files){if(imported||calls.length||rows.length)throw Error("Importa antes de realizar consultas; borra la sesión si ya has empezado");storedKeyIds.forEach(p=>{const k=control[p].key.value.trim();if(k)variants(k).forEach(v=>secretSet.add(v))});
 const a=scrub(JSON.parse(files["resultados.json"]));if(!Array.isArray(a.rows)||!Array.isArray(a.calls)||!Array.isArray(a.sample))throw Error("Formato original inválido");
 const rr=[];for(const [name,data] of Object.entries(files)){if(!name.startsWith("bruto/"))continue;const r=scrub(JSON.parse(data));if(ids.includes(r.p)&&typeof r.path==="string"&&typeof r.ts==="string"){rr.push(r)}}
 priorRows=files["filas_anteriores.json"]?[...scrub(JSON.parse(files["filas_anteriores.json"])),...a.rows]:a.rows;priorRows=[...new Map(priorRows.map(r=>[JSON.stringify(r),r])).values()];priorCalls=[...(a.priorCalls||[]),...a.calls];priorStats=a.providers||{};sample=a.sample.filter(s=>s.home&&s.away&&s.ts);raws=rr;rawBytes=rr.reduce((n,r)=>n+JSON.stringify(r).length,0);imported=true;
 // Reconstruct from actual raw snapshots, not the flawed generic extractor; previous rows retained separately.
 for(const r of rr.filter(r=>r.p==="kalshi"&&r.path.startsWith("/trade-api/v2/events?")))if(r.status===200)kalshiMilestones(r.data);
 for(const r of rr) {try{reprocessRaw(r)}catch(_){error(r.p,"Una respuesta archivada no se pudo volver a normalizar; se conserva en bruto.")}}
 // Keep rows if the previous export omitted corresponding raw (archive memory cap); classify conservatively.
 for(const p of ids){if(rows.some(r=>r.prov===p))continue;if(["odds","sgo","sharp","af","papi","soc","rund","fd"].includes(p))for(const r of a.rows.filter(x=>x.prov===p))rows.push({...r,estado_fuente:"previa no verificada",precio_tipo:"archivo previo"})}
 // Prefer durable prior catalog for subsequent complement.
 for(const p of ids)if(priorStats[p]?.limits)stats[p].limits={...priorStats[p].limits};
 text($("importOut"),"Importado: "+rr.length+" respuestas, "+priorRows.length+" filas originales conservadas; "+cleanedRows().length+" filas recuperadas. Sin consultas.");
 log("Archivo importado localmente; no se ha gastado cuota.");render();}
async function planAF(){const p="af";
 if(!archived(p,"/odds/bets"))addCatalog(p,await request(p,"/odds/bets",1,"catálogo"));
 // Today's date is always chosen dynamically. A reported date window is used to clamp later requests, not a saved calendar date.
 let days=[dateAdd(0),dateAdd(1)], visited=new Set(), probed=0, successDay=null;
 while(days.length&&probed<2&&!stopped){const day=days.shift();if(visited.has(day))continue;visited.add(day);if(!room(p,1))break;probed++;
  const d=await request(p,"/odds?date="+day+"&page=1",1,"cuotas por fecha");if(!d){const msg=String(stats[p].limits.planDateMessage||"");const dates=msg.match(/\d{4}-\d{2}-\d{2}/g);if(dates?.length>=2){const lower=dateAdd(0)>dates[0]?dateAdd(0):dates[0];const next=[lower,dateKey(Date.parse(lower)+86400000)].filter(x=>x>=dates[0]&&x<=dates[1]);days=[...next.filter(x=>!visited.has(x)),...days.filter(x=>x>=dates[0]&&x<=dates[1])]}continue}
  successDay=day;const fixtureIds=uniq(list(d).map(x=>String(x.fixture?.id||""))).filter(x=>/^\d+$/.test(x)).slice(0,20);
  if(fixtureIds.length&&room(p,1)){const f=await request(p,"/fixtures?ids="+E(fixtureIds.join("-")),1,"identificar partidos");for(const x of list(f)){const e=event(x);if(e)addFixture(e,p)}}
  for(const x of list(d)){const e=knownEvent(p,x.fixture?.id,null);if(e&&Date.parse(e.ts)<=Date.now())continue;afExtract(p,{response:[x]},e)}
  if(Number(d.paging?.total)>1)log("API-Football: hay más páginas; muestreo de primera página, no exhaustivo.");
 }
 // Optional targeted coverage: use the actual IDs from the previously downloaded catalog, no invented IDs.
 if(successDay&&budget(p)>4){const cat=list(archived(p,"/odds/bets"));const priorities=[/Cards Over\/Under/i,/Corners Over Under/i,/Fouls\. Total/i,/^Total Shots$/i,/^Total ShotOnGoal$/i,/^Player Shots On Target Total$/i,/^Player Fouls Committed$/i];
 for(const pat of priorities){if(!room(p,1))break;const bet=cat.find(x=>pat.test(String(x.name||"")));if(!bet||rows.some(r=>r.prov===p&&r.mercado_bruto===bet.name&&r.estado_fuente==="previa"))continue;const d=await request(p,"/odds?date="+successDay+"&bet="+E(bet.id)+"&page=1",1,"sondeo de mercado "+bet.name);for(const x of list(d)){const e=knownEvent(p,x.fixture?.id,null);afExtract(p,{response:[x]},e)}}}
}
const papiAccount=async()=>await request("papi","/v4/account",0,"contador real");
function papiBooks(account){const sub=(account?.subscriptions||[]).find(x=>x.is_active), b=sub?.bookmakers||[];const sl=(Array.isArray(b)?b.map(v=>typeof v==="string"?v:v.slug||v.bookmakerSlug||v.name):Object.keys(b)).filter(x=>typeof x==="string"&&x);return ["pinnacle","bet365","1xbet"].filter(x=>sl.includes(x)).concat(sl).filter((x,i,a)=>a.indexOf(x)===i).slice(0,2)}
async function planPapi(){const p="papi",before=await papiAccount();const books=papiBooks(before||archived(p,"/v4/account"));const bk=books.length?books.join(","):"pinnacle";
 if(!Object.keys(pLookup).length&&room(p,1)){const c=await request(p,"/v4/markets?language=en",1,"catálogo fútbol filtrado en proxy");if(c)pMarkets(c)}
 if(room(p,1)){const a=new Date(),end=new Date(Date.now()+48*3600000);
 const d=await request(p,"/v4/fixtures?sportId=10&from="+E(a.toISOString())+"&to="+E(end.toISOString())+"&statusId=0&hasOdds=true&bookmakers="+E(bk),1,"partidos futuros con cuotas");
 const es=list(d).map(x=>event(x)).filter(e=>e&&e.id&&Date.parse(e.ts)>Date.now()).sort((a,b)=>Number(!!match(b))-Number(!!match(a)));
 const unique=[];for(const e of es){if(!unique.some(x=>x.league===e.league))unique.push(e)}for(const e of unique.slice(0,2)){if(!room(p,2))break;addFixture(e,p);const o=await request(p,"/v4/odds?fixtureId="+E(e.id)+"&bookmakers="+E(bk)+"&language=en&verbosity=3",1,"cuotas");if(o)papiExtract2(p,o,e,pLookup)}}
 // Free historical endpoint requires a settled fixture and one or more books; discovery of fixture uses 1 quota.
 const cached=rawFor(p,x=>x.includes("statusId=2")).flatMap(r=>list(r.data)).map(x=>event(x)).find(e=>e?.id);
 let past=cached;if(!past&&room(p,1)){const to=new Date(Date.now()-86400000),from=new Date(Date.now()-48*3600000);const d=await request(p,"/v4/fixtures?sportId=10&from="+E(from.toISOString())+"&to="+E(to.toISOString())+"&statusId=2&hasOdds=true&bookmakers="+E(bk),1,"localizar partido liquidado");past=list(d).map(x=>event(x)).find(e=>e?.id);}
 if(past&&room(p,0)){eventMap[p+":"+past.id]=past;const h=await request(p,"/v4/historical-odds?fixtureId="+E(past.id)+"&bookmakers="+E(books[0]||"pinnacle"),0,"histórico gratuito");if(h)papiExtract2(p,h,past,pLookup)}
 if(room(p,0))await papiAccount();
}
async function planSharp(){const p="sharp",wanted=["england_-_premier_league","spain_-_la_liga","italy_-_serie_a","germany_-_bundesliga","france_-_ligue_1"];
 const cat=archived(p,"/api/v1/leagues")||await request(p,"/api/v1/leagues",1,"ligas");
 const ls=list(cat).filter(x=>x.sport==="soccer"&&wanted.includes(x.id)&&x.event_count!==0);for(const l of ls){if(!room(p,1))break;await q(p,"/api/v1/odds?league="+E(l.id),1)}}
async function planSoc(){const p="soc",cat=archived(p,"/v2.2/leagues/")||await request(p,"/v2.2/leagues/?t=list",1,"ligas autorizadas");const leagues=new Set(list(cat).map(x=>String(x.id)));if(!leagues.size){log("SoccersAPI: no se pudo confirmar ámbito de ligas.");return}
 if(!archived(p,"/v2.2/markets/"))addCatalog(p,await request(p,"/v2.2/markets/?t=list",1,"mercados"));
 const candidates=[];function collect(d){for(const x of list(d)){const e=event(x);if(e&&e.id&&leagues.has(String(x.league?.id))&&Date.parse(e.ts)>Date.now()&&!candidates.some(v=>v.id===e.id))candidates.push({...e,lid:String(x.league.id)})}}
 const savedSchedules=rawFor(p,x=>x.includes("t=schedule"));savedSchedules.forEach(r=>collect(r.data));const covered=()=>new Set(candidates.map(x=>x.lid)).size;
 const queried=new Set(savedSchedules.map(r=>new URLSearchParams(r.path.split("?")[1]).get("d")));
 for(const n of [0,1,2,3]){const day=dateAdd(n);if(covered()>=leagues.size||!room(p,Math.max(1,Math.min(3,covered())+1))||stats[p].reserved>=2)break;if(queried.has(day))continue;collect(await request(p,"/v2.2/fixtures/?t=schedule&d="+day,1,"partidos de ligas autorizadas"));queried.add(day)}
 const selected=[];for(const e of candidates)if(!selected.some(x=>x.lid===e.lid))selected.push(e);for(const e of selected.slice(0,3)){if(!room(p,1))break;addFixture(e,p);await q(p,"/v2.2/fixtures/?t=match_odds&id="+E(e.id)+"&odds_format=decimal",1,e)}
}
async function planRund(){const p="rund",cat=archived(p,"/api/v2/sports")||await request(p,"/api/v2/sports",0,"deportes");const ids0={EPL:11,ESP1:14,ITA1:15,GER1:13,FRA1:12,MLS:10,UEFACHAMP:16};const available=list(cat).filter(x=>Object.hasOwn(ids0,x.sport_name));const wanted=available.filter(x=>["EPL","ITA1","ESP1"].includes(x.sport_name)).slice(0,2);
 for(const l of wanted){if(!room(p,1))break;const ref=sample.find(s=>({"EPL":"soccer_epl","ITA1":"soccer_italy_serie_a","ESP1":"soccer_spain_la_liga"})[l.sport_name]===s.league&&Date.parse(s.ts)>Date.now());const day=ref?dateKey(ref.ts):dateAdd(0);const n=l.sport_id;
 const a=await request(p,"/api/v2/sports/"+n+"/markets/"+day,0,"catálogo de fecha");for(const x of list(a))rundMarketNames[x.market_id??x.id]=x.name||x.market_name;addCatalog(p,a,"market_name");await q(p,"/api/v2/sports/"+n+"/events/"+day+"?market_ids=1,2,3&main_line=true&hide_closed=true",1);}
}
async function planSGO(){const p="sgo",cat=archived(p,"/v2/leagues")||await request(p,"/v2/leagues?sportID=SOCCER",0,"ligas habilitadas");const leagues=list(cat).filter(x=>x.enabled!==false&&x.sportID==="SOCCER").map(x=>x.leagueID);if(!leagues.length)return;
 let cursor="",seen=new Set();const n=Math.min(3,budget(p)-stats[p].reserved);if(n<1)return;for(let i=0;i<3&&room(p,n);i++){const path="/v2/events?leagueID="+E(leagues.join(","))+"&oddsAvailable=true&started=false&finalized=false&live=false&includeAltLines=true&limit="+n+(cursor?"&cursor="+E(cursor):"");const d=await q(p,path,n);if(!d?.nextCursor||seen.has(d.nextCursor))break;seen.add(d.nextCursor);cursor=d.nextCursor;if(!room(p,n))break}}
async function planPublic(p){
 if(p==="fd"){await q(p,"/matches/fixtures.csv",0);return}
 if(p==="poly"){if(imported&&rawFor(p,x=>x.startsWith("/events?")).length){log("Polymarket: respuestas anteriores filtradas sin volver a consultar.");return}const cat=await request(p,"/sports",0,"deportes");for(const x of list(cat).filter(x=>/soccer|epl|laliga|bundesliga|seriea|ligue1|mls|ucl/i.test(JSON.stringify(x))).slice(0,3)){const i=x.series??x.series_id;if(i&&!Array.isArray(i))await q(p,"/events?series_id="+E(i)+"&closed=false&limit=50",0)}return}
 if(p==="kalshi"){if(imported){const tickers=uniq(rawFor(p,x=>x.startsWith("/trade-api/v2/markets?")).flatMap(r=>list(r.data)).map(m=>m.event_ticker)).slice(0,20);
 if(tickers.length){const d=await request(p,"/trade-api/v2/events?tickers="+E(tickers.join(","))+"&with_milestones=true&with_nested_markets=true&limit=20",0,"horarios y mercados actuales asociados");if(d){kalshiMilestones(d);for(const x of d.events||[]){if(x.markets?.length)publicExtract(p,{markets:x.markets});}}}return}const cat=await request(p,"/trade-api/v2/series?category=Sports",0,"series");for(const x of list(cat).filter(x=>/soccer|premier|la liga|champions|bundesliga|serie a|mls/i.test(asName(x))).slice(0,3))if(x.ticker)await q(p,"/trade-api/v2/markets?series_ticker="+E(x.ticker)+"&status=open&limit=50",0);return}
 if(p==="sx"){const key=control.sx.key?.value.trim();if(!key){log("SX Bet: V2 fue retirado. V3 necesita una clave gratuita de lectura; no se consultan precios sin ella.");return}
 const d=archived(p,"/markets/active")||await request(p,"/markets/active?sportIds=5",0,"mercados");const markets=list(d).filter(x=>x.status==="ACTIVE"&&Date.parse(stamp(x.gameTime))>Date.now()).slice(0,5);
 for(const x of markets)eventMap["sx:"+x.marketHash]=x;
 if(markets.length){const hashes=markets.map(x=>x.marketHash).filter(x=>/^0x[0-9a-f]{64}$/i.test(x));if(hashes.length){const data=await request(p,"/orders-v3/odds/best?marketHashes="+E(hashes.join(","))+"&showTakerPerspective=true",0,"mejor oferta V3 lectura");if(data)sxBest(data)}} }

}
async function complement(){if(!imported){log("Importa primero el ZIP inicial; no se ha consultado ninguna API.");return}
 for(const p of ids){if(stopped)break;if(["odds","sgo"].includes(p))continue;if(allowed(p)){try{await plans[p]()}catch(e){error(p,"Formato inesperado; bruto conservado. "+e.name)}}}render();}

function kalshiMilestones(d){for(const x of d?.events||[]){const matches=(d.milestones||[]).filter(m=>/soccer.*(?:game|match)|(?:game|match).*soccer/i.test(m.type||"")&&[...(m.related_event_tickers||[]),...(m.primary_event_tickers||[])].includes(x.event_ticker));const tt=uniq(matches.map(m=>stamp(m.start_date)));if(tt.length!==1)continue;const ev=event({...x,title:x.title,startTime:tt[0]},x.series_ticker);if(ev&&ev.ts)eventMap["kalshi:"+x.event_ticker]=ev;}}
function sxBest(d){for(const x of d?.data?.bestOdds||[]){const m=eventMap["sx:"+x.marketHash],e=event(m);if(!m||m.status!=="ACTIVE"||!e?.ts||Date.parse(e.ts)<=Date.parse(observedAt||new Date().toISOString()))continue;
 for(const [side,label] of [["outcomeOne",m.outcomeOneName],["outcomeTwo",m.outcomeTwoName]]){const q=x[side],n=num(q?.percentageOdds)/1e20;if(n>0&&n<1&&num(q?.size)>0)emit("sx",e,"SX Bet",m.type===3?"handicap":"tipo "+m.type,label,1/n,{line:m.line,priceType:"oferta taker (bolsa)",state:"previa",ts:q.updatedAt||x.updatedAt||observedAt||new Date().toISOString()})}}}
function cleanedRows(){const seen=new Set(),at=Date.now();return rows.map(r=>({...r,muestra:match({home:r.equipo_local,away:r.equipo_visitante,ts:r.saque})?.sid||"",vigencia:actualAge(r,at),vigencia_en_captura:Number.isFinite(Date.parse(r.observado))?actualAge(r,Date.parse(r.observado)):"desconocida"})).filter(r=>{const k=JSON.stringify({...r,observado:"",vigencia:"",vigencia_en_captura:""});if(seen.has(k))return false;seen.add(k);return true})}
function summary(){const rr=cleanedRows(), result={},matrix={},coverage=Object.create(null),current=rr.filter(x=>x.vigencia==="actual previa"),capture=rr.filter(x=>x.vigencia_en_captura==="actual previa");for(const p of ids){const r=rr.filter(x=>x.prov===p),fresh=current.filter(x=>x.prov===p),cap=capture.filter(x=>x.prov===p),ages=r.map(x=>x.ts?(Date.now()-Date.parse(x.ts))/60000:NaN).filter(x=>Number.isFinite(x)&&x>=0).sort((a,b)=>a-b);
 result[p]={...stats[p],budget:budget(p),ledgerPeriod:period(p),ledgerReserved:ledgerGet(p),rows:r.length,actualValid:fresh.length,validAtCapture:cap.length,books:uniq(r.map(x=>x.casa)),competitions:uniq(r.map(x=>x.competicion)),matches:uniq(r.map(x=>x.partido)),markets:uniq(r.map(x=>x.mercado_bruto)),catalogAnnounced:uniq(catalogNames[p]||[]),marketsAccessible:uniq(r.filter(x=>x.estado_fuente==="previa"&&!x.historico).map(x=>x.mercado_bruto)),marketsCurrent:uniq(fresh.map(x=>x.mercado_bruto)),categories:uniq(r.map(x=>x.cat)),lines:uniq(r.map(x=>String(x.linea))),medianAgeMin:ages.length?(ages[Math.floor((ages.length-1)/2)]+ages[Math.ceil((ages.length-1)/2)])/2:null,consumption:consumption(p)}}
 for(const s of sample){matrix[s.sid]={};for(const r of current.filter(x=>x.muestra===s.sid)){const k=r.tipo+" | "+r.cat;const a=matrix[s.sid][k]||(matrix[s.sid][k]=[]);if(!a.includes(r.prov))a.push(r.prov)}}
 // Competition and category coverage is a union of observed valid records, not proof of equivalence or exhaustive plan coverage.
 for(const r of current){const league=r.competicion||"sin identificar",k=r.tipo+" | "+r.cat;if(!Object.hasOwn(coverage,league))coverage[league]=Object.create(null);const v=coverage[league][k]||(coverage[league][k]=[]);if(!v.includes(r.prov))v.push(r.prov)}
 const groups=new Map();for(const r of current){if(!r.muestra)continue;const line=String(r.linea??""),key=[r.muestra,r.tipo,r.cat,r.periodo,line,norm(r.seleccion),norm(r.jugador)].join("|");const a=groups.get(key)||new Set();a.add(r.prov);groups.set(key,a)}
 return {version:3,sample,providers:result,matrix,coverage,coverageMarketCandidates:[...groups].map(([key,v])=>({key,providers:[...v],status:v.size===1?"exclusivo observado":"duplicado candidato; comprobar liquidación"})),settlement:rr.filter(x=>x.liquidacion),rows:rr,calls,priorCalls,generated:new Date().toISOString(),freshMinutes:+$("freshMinutes").value||60,notes:["Cobertura exclusiva en esta muestra, no exhaustiva.","Precios de bolsa/predicción separados; cotización indicativa no es oferta.","Consumos anteriores y nuevos separados; diferencias de contador pueden incluir otras llamadas. Histórico no es previa."]}}
function render(){purgeRund();update();const a=summary();const so=$("sampleOut");so.textContent="";table(so,["ID","Competición","Partido","Saque UTC"],sample.map(s=>[s.sid,s.league,s.home+" – "+s.away,s.ts]));const c=$("checkOut");c.textContent="";table(c,["Proveedor","Estado","CORS","Límites"],ids.map(p=>[P[p][0],stats[p].status,stats[p].cors||"",JSON.stringify(stats[p].limits)]));
 const out=$("resOut");out.textContent="";table(out,["Proveedor","Filas","Actuales","Válidas al captar","Catálogo","Accesibles observados","Casas","Consumo confirmado / unidad","Reserva nueva","Errores"],ids.map(p=>{const s=a.providers[p],v=s.consumption;return [P[p][0],s.rows,s.actualValid,s.validAtCapture,s.catalogAnnounced.length,s.marketsAccessible.length,s.books.length,(v.confirmed??"no confirmado")+" "+v.unit+" ("+v.evidence+")",v.newReserved,s.errors.join("; ")]}));
 node("h3",out,"Cobertura actual por competición y mercado (tipo separado)");table(out,["Competición","Mercado / tipo","Proveedor(es)"],Object.entries(a.coverage).flatMap(([l,m])=>Object.entries(m).map(([k,v])=>[l,k,v.map(p=>P[p][0]).join(", ")+(v.length===1?" (exclusivo observado)":" (duplicado por categoría)")])));
 node("h3",out,"Cobertura de la muestra");const cats=uniq(Object.values(a.matrix).flatMap(x=>Object.keys(x)));table(out,["Partido",...cats],sample.map(s=>[s.sid+" "+s.home+" – "+s.away,...cats.map(c=>a.matrix[s.sid]?.[c]?.map(p=>P[p][0]).join(", ")||"—")]));
 node("h3",out,"Liquidación pendiente");table(out,["Proveedor","Casa","Mercado","Aviso"],a.settlement.slice(0,200).map(r=>[P[r.prov][0],r.casa,r.mercado_bruto,r.liquidacion]));text($("status"),(busy?"En ejecución · ":finished?(stopped?"Detenido · ":"Completado · "):"")+calls.length+" consultas nuevas · "+priorCalls.length+" anteriores · "+a.rows.length+" filas recuperadas/extraídas");}

$("bImport").onclick=action(async()=>{try{const f=$("importFile").files?.[0];if(!f)throw Error("Selecciona el ZIP original");loadPrevious(unzipOwn(await f.arrayBuffer()))}catch(e){log("Importación: "+e.message);text($("importOut"),"No se pudo importar. "+e.message)}});
$("bComplement").onclick=action(complement);$("freshMinutes").onchange=render;
$("bCors").onclick=action(cors);$("bCheck").onclick=action(check);$("bSample").onclick=action(makeSample);$("bRun").onclick=action(run);$("bStop").onclick=()=>{stopped=true;if(controller)controller.abort();log("Detención solicitada; una llamada ya enviada puede consumir cuota.")};$("bStop").disabled=true;
render();
})();
