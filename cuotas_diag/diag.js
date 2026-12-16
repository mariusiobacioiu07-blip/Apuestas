/* V41 diagnóstico aislado. No usa el motor ni recursos de la app. */
(function(){
"use strict";
const $=id=>document.getElementById(id), E=encodeURIComponent;
const P={
 odds:["The Odds API",30,"créditos","https://api.the-odds-api.com/v4/sports"],
 af:["API-Football",13,"consultas","https://v3.football.api-sports.io/status"],
 papi:["OddsPapi",8,"consultas","https://api.oddspapi.io/v4/account"],
 sgo:["SportsGameOdds",35,"objetos (estimados)","https://api.sportsgameodds.com/v2/leagues"],
 sharp:["SharpAPI",8,"consultas","https://api.sharpapi.io/api/v1/leagues"],
 rund:["TheRundown",10,"consultas (puntos aparte)","https://therundown.io/api/v2/sports"],
 soc:["SoccersAPI",10,"consultas","https://api.soccersapi.com/v2.2/leagues/?t=list"],
 fd:["Football-Data",0,"público","https://www.football-data.co.uk/fixtures.csv"],
 poly:["Polymarket",0,"público","https://gamma-api.polymarket.com/sports"],
 kalshi:["Kalshi",0,"público","https://api.elections.kalshi.com/trade-api/v2/series?category=Sports"],
 sx:["SX Bet",0,"público","https://api.sx.bet/markets/active?sportIds=5"]
};
const keyIds=Object.keys(P).slice(0,7), ids=Object.keys(P), KEYSTORE="cuotasdiag.keys.v2", SPEND="cuotasdiag.ledger.v2";
const getStore=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(_){return d}};
const setStore=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(_){return false}};
const scores=()=>Object.fromEntries(ids.map(p=>[p,{reserved:0,actual:0,actualUnknown:0,requests:0,errors:[],limits:{},status:"sin comprobar",catalog:[],last:0,halt:false}]));
let stats=scores(), sample=[], rows=[], raws=[], calls=[], busy=false, stopped=false, controller=null, secretSet=new Set(), control={}, saved=getStore(KEYSTORE,{}), ledger=getStore(SPEND,{}), rawBytes=0, previousScope="";
const text=(el,v)=>{el.textContent=String(v==null?"":v)};
function node(tag,parent,t){const n=document.createElement(tag);if(t!=null)text(n,t);if(parent)parent.appendChild(n);return n}
function opt(parent,label,type,value){const l=node("label",parent),i=node("input",l);i.type=type;if(type==="checkbox")i.checked=!!value;else i.value=value||"";l.appendChild(document.createTextNode(" "+label));return i}
ids.forEach(p=>{
 const div=node("div",$("provs"));div.className="prov";node("strong",div,P[p][0]);const row=node("div",div);row.className="row";
 let c={enabled:opt(row,"Activado","checkbox",false),auth:opt(row,"Autorizo consultas","checkbox",false),budget:opt(row,P[p][2],"number",P[p][1])};
 c.budget.min=0;c.budget.max=10000;c.budget.step=1;if(!keyIds.includes(p))c.budget.disabled=true;
 if(keyIds.includes(p)){c.key=node("input",div);c.key.type="password";c.key.autocomplete="off";c.key.autocapitalize="off";c.key.spellcheck=false;c.key.placeholder=p==="soc"?"usuario:token o clave":"Clave API";c.key.setAttribute("aria-label","Clave "+P[p][0]);c.key.value=typeof saved[p]==="string"?saved[p]:"";c.key.addEventListener("input",()=>{remember();update()})}
 c.enabled.onchange=c.auth.onchange=c.budget.onchange=update;control[p]=c;
});
$("remember").checked=Object.keys(saved).length>0;saved=null;
function remember(){if(!$("remember").checked){try{localStorage.removeItem(KEYSTORE)}catch(_){}return}const out={};keyIds.forEach(p=>{if(control[p].key.value)out[p]=control[p].key.value});if(!setStore(KEYSTORE,out))log("No se pudieron recordar las claves en este navegador.");}
$("remember").onchange=remember;
function variants(k){const a=[];for(const x of [k,...k.split(":")])if(x){a.push(x,E(x),JSON.stringify(x).slice(1,-1));try{a.push(btoa(x))}catch(_){}}return a}
function sanitize(v){let s=String(v==null?"":v);const all=[...secretSet].sort((a,b)=>b.length-a.length);for(const k of all)if(k)s=s.split(k).join("[REDACTADO]");return s.replace(/((?:api[_-]?key|token|authorization|password)\s*[=:]\s*)[^&\s"<>]+/gi,"$1[REDACTADO]")}
function scrub(x){if(typeof x==="string")return sanitize(x);if(Array.isArray(x))return x.map(scrub);if(x&&typeof x==="object"){const o=Object.create(null);for(const [k,v] of Object.entries(x)){if(/^(api[_-]?key|token|authorization|password|access_token|secret|user)$/i.test(k))o[sanitize(k)]="[REDACTADO]";else o[sanitize(k)]=scrub(v)}return o}return x}
function log(s){const l=$("log");l.textContent+=(new Date().toLocaleTimeString()+" "+sanitize(s)+"\n");l.scrollTop=l.scrollHeight}
function clear(){stats=scores();sample=[];rows=[];raws=[];calls=[];rawBytes=0;secretSet.clear();text($("log"),"");text($("checkOut"),"");render()}
$("forget").onclick=()=>{if(busy)return;keyIds.forEach(p=>control[p].key.value="");$("remember").checked=false;remember();clear()};
$("bClear").onclick=()=>{if(!busy){clear();log("Resultados borrados; los contadores mensuales se conservan.")}};
function nowMonth(){return new Date().toISOString().slice(0,7)}
function period(p){return p==="af"||p==="rund"||p==="soc"?new Date().toISOString().slice(0,10):nowMonth()}
function ledgerGet(p){const v=ledger[p+"@"+period(p)];return Number.isFinite(v)?v:0}
function charge(p,n){if(!n)return;const k=p+"@"+period(p);ledger[k]=ledgerGet(p)+n;setStore(SPEND,ledger)}
function allowed(p){const c=control[p];return c.enabled.checked&&c.auth.checked&&(!c.key||(/^[\x21-\x7e]{6,200}$/.test(c.key.value.trim())))}
function budget(p){return Math.max(0,Math.min(10000,Math.floor(+control[p].budget.value||0)))}
function room(p,cost){return !stopped&&allowed(p)&&!stats[p].halt&&stats[p].reserved+cost<=budget(p)}
const pause=ms=>new Promise(r=>setTimeout(r,ms));
function error(p,msg){stats[p].errors.push(sanitize(msg));log(P[p][0]+": "+msg)}
function array(x,...names){if(Array.isArray(x))return x;if(!x||typeof x!=="object")return [];for(const n of names){if(Array.isArray(x[n]))return x[n];if(x[n]&&typeof x[n]==="object"){const a=array(x[n],...names);if(a.length)return a;}}return []}
function list(x){return array(x,"response","data","events","fixtures","results","markets","sports","leagues","tournaments","series","items","bookmakers","affiliates")}
function num(v){return v===null||v===""||v===undefined?NaN:Number(v)}
function stamp(v){if(v===null||v===undefined||v==="")return null;const t=typeof v==="number"?(v<1e12?v*1000:v):Date.parse(v);return Number.isFinite(t)?new Date(t).toISOString():null}
function spent(p,h,estimated,d){let real=null;let unit=P[p][2];
 if(p==="odds"&&h["x-requests-last"]!=null)real=num(h["x-requests-last"]);
 if(p==="sgo"&&estimated>0&&d&&typeof d==="object")real=list(d).length;
 if(p==="af"&&h["x-ratelimit-requests-remaining"]!=null&&estimated>0)real=1; // inferred request; not invoice
 if(Number.isFinite(real)&&real>=0){stats[p].actual+=real;if(real>estimated){stats[p].reserved+=real-estimated;charge(p,real-estimated);stats[p].halt=true;error(p,"Coste superior a la reserva; proveedor detenido.")}}
 else {stats[p].actualUnknown+=estimated}
}
async function request(p,path,cost=0,label="consulta"){
 if(!room(p,cost)){if(!stopped&&allowed(p)&&cost>0)log(P[p][0]+": omitida por presupuesto o detención.");return null}
 const st=stats[p], delay=p==="sharp"?5500:p==="sgo"?6100:p==="rund"?1100:350;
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
  spent(p,h,cost,data);
  if(!ok){error(p,label+" HTTP "+status+(logical?" (error de API)":""));if([401,403,429].includes(status)||logical||status===413)st.halt=true;}
  else if(key)st.status="respuesta aceptada (no prueba de cobertura)";
  if(status===401||status===403)st.status="rechazada";
  if(rawBytes+raw.length<=25000000){raws.push({p,path:sanitize(path),status,ts:new Date().toISOString(),data});rawBytes+=raw.length}else error(p,"Límite de memoria de respuestas; se conserva solo el resumen.");
 }catch(e){st.actualUnknown+=cost;error(p,label+(stopped?" detenido":" sin respuesta; posible consumo"));st.halt=true}
 finally{clearTimeout(timeout);controller=null;calls.push({p,path:sanitize(path),cost,status,ok,ts:new Date().toISOString(),headers:h});update()}
 return ok?data:null;
}
function dateKey(t){return new Date(t).toISOString().slice(0,10)}
function asName(x){if(x&&typeof x==="object")return String(x.name||x.fullName||x.displayName||x.longName||x.names?.long||x.names?.medium||x.names?.short||x.title||x.id||"");return x==null?"":String(x)}
function event(x,league=""){
 if(!x||typeof x!=="object")return null;const f=x.fixture||{}, tm=x.teams||{}, comp=x.league||x.competition||x.tournament||league;
 let home=asName(x.home_team||x.homeTeam||x.homeTeamName||x.participant1Name||x.home||tm.home||tm.homeTeam||x.participants?.find(t=>t.position==="home"||t.home===true)),away=asName(x.away_team||x.awayTeam||x.awayTeamName||x.participant2Name||x.away||tm.away||tm.awayTeam||x.participants?.find(t=>t.position==="away"||t.home===false));
 if((!home||!away)&&Array.isArray(x.teams)){home=asName(x.teams.find(t=>t.is_home||t.home));away=asName(x.teams.find(t=>t.is_away||t.away))}
 if(!home||!away){const title=String(x.title||x.name||"");const a=title.split(/\s+(?:vs\.?|v\.?|–|—)\s+/i);if(a.length===2){home=a[0];away=a[1]}}
 if(!home||!away)return null;
 return {id:String(f.id??x.id??x.fixtureId??x.eventID??x.event_id??""),home,away,ts:stamp(f.date||x.commence_time||x.startTime||x.start_time||x.startDate||x.startsAt||x.startTimestamp||x.date||x.schedule?.date||x.status?.startsAt||x.time),league:asName(comp)||x.sport_title||league};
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
 if(sample.length<Math.min(12,+$("nSample").value)&&allowed("fd")&&!stopped){const d=await request("fd","/fixtures.csv",0,"muestra CSV");if(typeof d==="string")candidates.push(...parseCSV(d).map(fdEvent));choose(candidates);}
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
 const line=ctx.line??"";rows.push({prov:p,tipo:ctx.type||(["poly","kalshi"].includes(p)?"predicción":p==="sx"?"bolsa":"casa"),casa:asName(b)||"no identificada",partido:e?e.home+" – "+e.away:ctx.title||"no identificado",competicion:e?.league||ctx.league||"",muestra:s?.sid||"",saque:e?.ts||null,equipo_local:e?.home||"",equipo_visitante:e?.away||"",mercado_bruto:raw,cat:category(raw,player),periodo:period,linea:line,seleccion:asName(sel),jugador:player,cuota_decimal:q,ts:stamp(ctx.ts),observado:new Date().toISOString(),liquidacion:warning(raw)?"Revisar regla de liquidación":""})}
function oddsExtract(p,d,fallback){for(const x of (Array.isArray(d)?d:[d])){if(!x)continue;const e=event(x,fallback?.league)||fallback;for(const b of x.bookmakers||[]){for(const m of b.markets||[]){for(const o of m.outcomes||[]){emit(p,e,b.title||b.key,m.key,o.name,o.price,{line:o.point,player:o.description,ts:m.last_update||b.last_update})}}}}}
function afExtract(p,d,fallback){for(const x of list(d)){const e=event(x)||fallback;for(const b of x.bookmakers||[]){for(const m of b.bets||[]){for(const o of m.values||[]){const str=String(o.value||"");const line=str.match(/(?:over|under|más|menos)\s*([+-]?\d+(?:\.\d+)?)/i);emit(p,e,b.name,m.name,o.value,o.odd,{line:line?.[1],ts:x.update})}}}}}
function entries(x){return Array.isArray(x)?x.map((v,i)=>[String(i),v]):x&&typeof x==="object"?Object.entries(x):[]}
function papiExtract(p,d,e,markets){const roots=Array.isArray(d)?d:[d];for(const x of roots){if(!x)continue;const ev=event(x)||e;for(const [bk,b] of entries(x.bookmakerOdds||x.data?.bookmakerOdds||{})){for(const [mk,m] of entries(b.markets||b)){for(const [ok,o] of entries(m.outcomes||{})){const group=o.players||{"":o};for(const [pk,pl] of entries(group)){if(pl.active===false||o.active===false||m.active===false)continue;emit(p,ev,b.name||b.bookmakerName||bk,m.name||markets[mk]||mk,o.name||pl.outcome||ok,pl.price??o.price,{player:o.players?(pl.name||pk):"",line:pl.line??o.line??m.line,ts:pl.updatedAt||o.updatedAt||m.updatedAt||b.updatedAt})}}}}}}
function fdExtract(p,d){if(typeof d!=="string")return;for(const x of parseCSV(d)){const e=fdEvent(x);for(const k of Object.keys(x)){const m=k.match(/^(B365|BW|IW|PS|WH|VC|BF|LB|SJ|BS|SY)(H|D|A)$/);if(m)emit(p,e,m[1],"1X2",m[2],x[k]);const t=k.match(/^(B365|P|Max|Avg|BF)([<>]2\.5)$/);if(t&&!["Max","Avg"].includes(t[1]))emit(p,e,t[1],"totals",t[2],x[k],{line:2.5});const a=k.match(/^(B365|P|PS|BF)AH([HA])$/);if(a)emit(p,e,a[1],"Asian handicap",a[2],x[k],{line:x.AHh});}}}
function decodeArray(x){try{return typeof x==="string"?JSON.parse(x):Array.isArray(x)?x:[]}catch(_){return []}}
function publicExtract(p,d){if(p==="poly"){for(const x of list(d)){for(const m of x.markets||[]){if(m.closed||m.active===false)continue;const a=decodeArray(m.outcomes),pr=decodeArray(m.outcomePrices);for(let i=0;i<a.length;i++){const n=num(pr[i]);if(n>0&&n<1)emit(p,event(x),"Polymarket",m.sportsMarketType||m.question,a[i],1/n,{title:x.title,ts:m.updatedAt,line:m.line})}}}}
 else if(p==="kalshi"){for(const m of list(d)){const n=m.yes_ask_dollars!=null?num(m.yes_ask_dollars):num(m.yes_ask)/100;if(n>0&&n<1)emit(p,event(m),"Kalshi",m.title||m.ticker,"yes",1/n,{title:m.event_ticker,ts:m.updated_time})}}
 else if(p==="sx"){for(const o of list(d)){const n=num(o.percentageOdds)/1e20;if(n>0&&n<1)emit(p,event(o),"SX Bet",o.marketType||o.marketHash,o.selection||String(o.isMakerBettingOutcomeOne),1/n,{ts:o.createdAt})}}
}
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
function extract(p,d,e,lookup={}){if(!d)return;const n=rows.length;if(p==="odds")oddsExtract(p,d,e);else if(p==="af")afExtract(p,d,e);else if(p==="papi")papiExtract(p,d,e,lookup);else if(p==="fd")fdExtract(p,d);else if(["poly","kalshi","sx"].includes(p))publicExtract(p,d);else generic(p,d,e);
 if(rows.length===n)log(P[p][0]+": sin cuotas normalizadas en esta respuesta; revisar bruto y formato.");}
const checkRoutes={odds:[["/v4/sports",0]],af:[["/status",0]],papi:[["/v4/account",1]],sgo:[["/v2/account/usage",0]],sharp:[["/api/v1/sportsbooks",1]],rund:[["/api/v2/sports",1],["/api/v2/affiliates",1]],soc:[["/v2.2/leagues/?t=list",1]]};
async function check(){for(const p of keyIds)if(allowed(p)){for(const [path,cost] of checkRoutes[p]){const d=await request(p,path,cost,"estado");if(d){stats[p].catalog.push({path,items:list(d).length});const status=d.response||d.data||d;for(const k of ["requests_left","remaining","requests","rateLimit","usage","subscription","plan"])if(status[k]!=null)stats[p].limits[k]=status[k];if(d.meta?.requests_left!=null)stats[p].limits.requests_left=d.meta.requests_left}}}render()}
async function cors(){for(const p of ids)if(control[p].enabled.checked&&control[p].auth.checked&&!stopped){try{controller=new AbortController();const t=setTimeout(()=>controller&&controller.abort(),9000);let r;try{r=await fetch(P[p][3],{method:"GET",mode:"cors",cache:"no-store",credentials:"omit",signal:controller.signal})}finally{clearTimeout(t);controller=null}stats[p].cors="Legible HTTP "+r.status}catch(e){stats[p].cors=e.name==="TypeError"?"No legible (CORS o red)":"No comprobable"}log(P[p][0]+": "+stats[p].cors)}render()}
function catalog(p,d,path){if(d)stats[p].catalog.push({path,items:list(d).length});return d}
async function q(p,path,cost,e,lookup){const d=await request(p,path,cost,"cuotas");if(d)extract(p,d,e,lookup);return d}
const extraMarkets=["btts","double_chance","totals_h1","h2h_h1","alternate_totals_corners","alternate_totals_cards","player_goal_scorer_anytime","player_shots_on_target","player_shots","player_assists","player_to_receive_card","player_fouls"];
async function planOdds(){const p="odds", chosen=sample.filter(s=>s.source==="odds");for(const s of chosen.slice(0,4))await q(p,"/v4/sports/"+E(s.league)+"/odds?regions=eu&markets=h2h,totals&oddsFormat=decimal",2);
 for(const s of chosen.slice(0,2)){const base="/v4/sports/"+E(s.league)+"/events/"+E(s.id);const d=await request(p,base+"/markets?regions=eu",1,"catálogo partido");if(!d)continue;const found=new Set();for(const b of d.bookmakers||[])for(const m of b.markets||[])found.add(m.key);const mk=extraMarkets.filter(k=>found.has(k)).slice(0,Math.min(10,budget(p)-stats[p].reserved));if(mk.length)await q(p,base+"/odds?regions=eu&markets="+mk.join(",")+"&oddsFormat=decimal",mk.length,s);else log("The Odds API: ningún mercado avanzado solicitado anunciado para "+s.sid);}}
async function planAF(){const p="af";for(const x of ["/odds/bookmakers","/odds/bets"])catalog(p,await request(p,x,1,"catálogo"),x);
 for(const day of [...new Set(sample.map(s=>dateKey(s.ts)))]){const d=await request(p,"/fixtures?date="+day,1,"partidos");for(const x of list(d)){const e=event(x);if(!e||!match(e)||!e.id)continue;const a=await q(p,"/odds?fixture="+E(e.id),1,e);const pages=Math.min(3,Number(a?.paging?.total)||1);for(let i=2;i<=pages&&room(p,1);i++)await q(p,"/odds?fixture="+E(e.id)+"&page="+i,1,e)}}}
async function planPapi(){const p="papi";catalog(p,await request(p,"/v4/tournaments?sportId=10",1,"torneos"),"tournaments");const cats=catalog(p,await request(p,"/v4/markets",1,"mercados"),"markets"),lookup={};for(const x of list(cats))lookup[x.marketId??x.id]=x.name||x.marketName;
 const from=dateKey(Math.min(...sample.map(s=>Date.parse(s.ts)))),to=dateKey(Math.max(...sample.map(s=>Date.parse(s.ts)))+86400000);
 const d=await request(p,"/v4/fixtures?sportId=10&from="+from+"&to="+to,1,"partidos (parámetros pendientes de verificación)");
 const ev=list(d).map(x=>event(x)).filter(e=>e&&e.id&&match(e)).slice(0,3);for(const e of ev)await q(p,"/v4/odds?fixtureId="+E(e.id),1,e,lookup);
 if(ev.length&&room(p,1)){// no asumir cuota cero hasta verificar las condiciones de cuenta
 const e=ev[0];await q(p,"/v4/historical-odds?fixtureId="+E(e.id),1,e,lookup)}}
async function planSGO(){const p="sgo",d=await request(p,"/v2/leagues?sportID=SOCCER",0,"ligas");let ls=list(d);if(!ls.length)return;for(const l of ls.slice(0,8)){const id=l.leagueID||l.id;if(!id)continue;const a=await q(p,"/v2/events?leagueID="+E(id)+"&oddsAvailable=true&limit=3",3);if(a?.nextCursor)log("SGO: paginación disponible, limitada a la primera página por presupuesto.");}}
async function planSharp(){const p="sharp";const d=await request(p,"/api/v1/leagues",1,"ligas");const ls=list(d);let suggested=["epl","la_liga","serie_a","bundesliga","ligue_1","champions_league","mls"];const known=ls.map(x=>typeof x==="string"?x:x.slug||x.key||x.id).filter(Boolean);for(const league of (known.length?known.filter(x=>suggested.includes(String(x).toLowerCase())||/soccer|football/i.test(String(x))):suggested).slice(0,7)){await q(p,"/api/v1/odds?league="+E(league),1)}}
async function planRund(){const p="rund";const d=await request(p,"/api/v2/sports",1,"deportes");const ls=list(d).filter(x=>/soccer|football|liga|premier|champions|bundesliga|serie a/i.test(asName(x))&&!/american|nfl|college/i.test(asName(x)));for(const l of ls.slice(0,3)){const id=l.sport_id??l.sportId??l.id;if(!/^\d+$/.test(String(id)))continue;const date=dateKey(sample[0].ts);const m=await request(p,"/api/v2/sports/"+id+"/markets/"+date,1,"mercados");const keys=list(m).map(x=>x.market_id??x.id).filter(x=>/^\d+$/.test(String(x))).slice(0,12);if(keys.length)await q(p,"/api/v2/sports/"+id+"/events/"+date+"?market_ids="+keys.join(","),1)}}
async function planSoc(){const p="soc";for(const path of ["/v2.2/bookmakers/?t=list","/v2.2/markets/?t=list"])catalog(p,await request(p,path,1,"catálogo"),path);let count=0;for(const day of [...new Set(sample.map(s=>dateKey(s.ts)))]){const d=await request(p,"/v2.2/fixtures/?t=schedule&d="+day,1,"partidos");for(const x of list(d)){const e=event(x);if(e&&match(e)&&e.id&&count<3){count++;await q(p,"/v2.2/fixtures/?t=match_odds&id="+E(e.id),1,e)}}}}
async function planPublic(p){if(p==="fd"){await q(p,"/fixtures.csv",0);return}if(p==="poly"){const d=await request(p,"/sports",0,"catálogo deportes");for(const s of list(d).filter(x=>/soccer|epl|laliga|bundesliga|seriea|ligue1|mls|ucl|football/i.test(JSON.stringify(x))).slice(0,6)){const i=s.series??s.series_id??s.seriesId;if(i&&!Array.isArray(i))await q(p,"/events?series_id="+E(i)+"&closed=false&limit=50",0)}}
 if(p==="kalshi"){const d=await request(p,"/trade-api/v2/series?category=Sports",0,"series");for(const s of list(d).filter(x=>/soccer|premier|la liga|champions|bundesliga|serie a|mls/i.test(asName(x))).slice(0,6)){if(s.ticker)await q(p,"/trade-api/v2/markets?series_ticker="+E(s.ticker)+"&status=open&limit=50",0)}}
 if(p==="sx"){const d=await request(p,"/markets/active?sportIds=5",0,"mercados");const a=list(d).length?list(d):array(d?.data,"markets");const i=a.map(x=>x.marketHash).filter(Boolean).slice(0,10);if(i.length){const orders=await request(p,"/orders?marketHashes="+E(i.join(",")),0,"órdenes");if(orders){const metadata=new Map(a.map(m=>[m.marketHash,m]));const arr=list(orders);publicExtract(p,arr.map(o=>({...metadata.get(o.marketHash),...o})));}}}}
const plans={odds:planOdds,af:planAF,papi:planPapi,sgo:planSGO,sharp:planSharp,rund:planRund,soc:planSoc,fd:()=>planPublic("fd"),poly:()=>planPublic("poly"),kalshi:()=>planPublic("kalshi"),sx:()=>planPublic("sx")};
async function run(){if(!sample.length){log("Prepara primero la muestra.");return}for(const p of ids){if(stopped)break;if(allowed(p)){try{await plans[p]()}catch(e){error(p,"Formato inesperado; revisar bruto. "+(e.name||"Error"))}}}render()}
function table(parent,headers,data){const tab=node("table",parent),head=node("tr",node("thead",tab));headers.forEach(h=>node("th",head,h));const body=node("tbody",tab);for(const r of data){const tr=node("tr",body);r.forEach(v=>node("td",tr,typeof v==="object"?JSON.stringify(v):v))}return tab}
function uniq(a){return [...new Set(a.filter(x=>x!=null&&x!==""))]}
function cleanedRows(){const seen=new Set();return rows.map(r=>({...r,muestra:match({home:r.equipo_local,away:r.equipo_visitante,ts:r.saque})?.sid||""})).filter(r=>{const k=JSON.stringify({...r,observado:""});if(seen.has(k))return false;seen.add(k);return true})}
function summary(){const rr=cleanedRows(), result={};for(const p of ids){const r=rr.filter(x=>x.prov===p),ages=r.map(x=>x.ts?(Date.now()-Date.parse(x.ts))/60000:NaN).filter(x=>Number.isFinite(x)&&x>=0).sort((a,b)=>a-b);result[p]={...stats[p],budget:budget(p),ledgerPeriod:period(p),ledgerReserved:ledgerGet(p),rows:r.length,books:uniq(r.map(x=>x.casa)),competitions:uniq(r.map(x=>x.competicion)),matches:uniq(r.map(x=>x.partido)),markets:uniq(r.map(x=>x.mercado_bruto)),categories:uniq(r.map(x=>x.cat)),lines:uniq(r.map(x=>String(x.linea))),medianAgeMin:ages.length?(ages[Math.floor((ages.length-1)/2)]+ages[Math.ceil((ages.length-1)/2)])/2:null}}
 const matrix={};for(const s of sample){matrix[s.sid]={};for(const r of rr.filter(x=>x.muestra===s.sid)){const a=matrix[s.sid][r.cat]||(matrix[s.sid][r.cat]=[]);if(!a.includes(r.prov))a.push(r.prov)}}return {sample,providers:result,matrix,settlement:rr.filter(x=>x.liquidacion),rows:rr,calls,generated:new Date().toISOString(),notes:["Sin coincidencia inequívoca no se atribuye cobertura a la muestra.","Cuotas fuera de muestra conservadas separadamente; no son cobertura.","Costes reservados estimados; actual observado cuando se puede inferir; no equivalen a facturación."]}}
function update(){const out=$("budgetOut");out.textContent="";table(out,["Proveedor","Autorizado","Máx.","Reservado sesión","Periodo local"],ids.map(p=>[P[p][0],allowed(p)?"Sí":"No",budget(p),stats[p].reserved,ledgerGet(p)]));}
function purgeRund(){const old=Date.now()-86400000;rows=rows.filter(r=>r.prov!=="rund"||Date.parse(r.observado)>old);raws=raws.filter(r=>r.p!=="rund"||Date.parse(r.ts)>old)}
function render(){purgeRund();update();const a=summary();const so=$("sampleOut");so.textContent="";table(so,["ID","Competición","Partido","Saque UTC"],sample.map(s=>[s.sid,s.league,s.home+" – "+s.away,s.ts]));const c=$("checkOut");c.textContent="";table(c,["Proveedor","Clave/estado","CORS","Límites / metadatos"],ids.map(p=>[P[p][0],stats[p].status,stats[p].cors||"",""+JSON.stringify(stats[p].limits)]));
 const out=$("resOut");out.textContent="";table(out,["Proveedor","Cuotas","Casas","Competiciones","Mercados","Líneas","Edad mediana min","Reservas / observado / desconocido","Errores"],ids.map(p=>{const s=a.providers[p];return [P[p][0],s.rows,s.books.join(", "),s.competitions.join(", "),s.markets.join(", "),s.lines.join(", "),s.medianAgeMin==null?"—":Math.round(s.medianAgeMin),s.reserved+" / "+s.actual+" / "+s.actualUnknown,s.errors.join("; ")]}));
 node("h3",out,"Cobertura de la muestra");const cats=uniq(a.rows.filter(r=>r.muestra).map(r=>r.cat));table(out,["Partido",...cats],sample.map(s=>[s.sid+" "+s.home+" – "+s.away,...cats.map(c=>{const a1=a.matrix[s.sid]?.[c]||[];return a1.length?a1.map(p=>P[p][0]).join(", ")+(a1.length===1?" (exclusivo)":" (duplicado)"):"—"})]));
 node("h3",out,"Liquidación pendiente");table(out,["Proveedor","Casa","Mercado","Aviso"],a.settlement.slice(0,200).map(r=>[P[r.prov][0],r.casa,r.mercado_bruto,r.liquidacion]));text($("status"),(busy?"En ejecución · ":"")+calls.length+" consultas por proxy · "+a.rows.length+" cuotas normalizadas");}
function csv(rr){const cols=["prov","tipo","casa","partido","competicion","muestra","mercado_bruto","cat","periodo","linea","seleccion","jugador","cuota_decimal","ts","observado","liquidacion"];function cell(x){let v=String(x??"");if(/^[=+@\-\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}return cols.join(",")+"\r\n"+rr.map(r=>cols.map(c=>cell(r[c])).join(",")).join("\r\n")}
function crc(b){let v=0xffffffff;for(let i=0;i<b.length;i++){v^=b[i];for(let j=0;j<8;j++)v=(v>>>1)^((v&1)?0xedb88320:0)}return (v^0xffffffff)>>>0}
function zip(files){const enc=new TextEncoder(),parts=[],central=[];let offset=0,clen=0;const header=(n,arr)=>{const a=new Uint8Array(n),v=new DataView(a.buffer);for(const [o,x,s] of arr)s===2?v.setUint16(o,x,true):v.setUint32(o,x,true);return a};
 for(const [name,value] of files){const n=enc.encode(name),b=enc.encode(value),c=crc(b);const a=header(30,[[0,0x04034b50,4],[4,20,2],[6,0x800,2],[14,c,4],[18,b.length,4],[22,b.length,4],[26,n.length,2]]),z=header(46,[[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0x800,2],[16,c,4],[20,b.length,4],[24,b.length,4],[28,n.length,2],[42,offset,4]]);parts.push(a,n,b);central.push(z,n);offset+=a.length+n.length+b.length;clen+=z.length+n.length}
 return new Blob([...parts,...central,header(22,[[0,0x06054b50,4],[8,files.length,2],[10,files.length,2],[12,clen,4],[16,offset,4]])],{type:"application/zip"})}
function exportFiles(){purgeRund();keyIds.forEach(p=>{const k=control[p].key.value.trim();if(k)variants(k).forEach(v=>secretSet.add(v))});const a=summary();
 const md=["# Diagnóstico universal de cuotas",a.generated,"","Cobertura real solo tras consultas autorizadas; datos de esta sesión. Los precios de bolsa/predicción no equivalen a cuotas de casas.","Eliminar datos de TheRundown como máximo 24 horas desde su recogida.","",...ids.map(p=>{const s=a.providers[p];return "- "+P[p][0]+": "+s.rows+" filas; "+s.books.length+" casas; "+s.markets.length+" mercados; reserva "+s.reserved+"; observado "+s.actual+"; unidades sin confirmar "+s.actualUnknown+"; errores "+s.errors.length})].join("\n");
 const files=[["resumen.md",md],["resultados.json",JSON.stringify(scrub(a),null,2)],["filas.csv",csv(a.rows)],...raws.map((r,i)=>["bruto/"+String(i+1).padStart(3,"0")+"_"+r.p+".json",JSON.stringify(scrub(r))])];
 return files.map(([n,v])=>{const f=sanitize(v);for(const secret of secretSet)if(secret&&f.includes(secret))throw new Error("Exportación bloqueada: posible clave");return [n,f]})}
$("bZip").onclick=()=>{if(busy)return;try{const blob=zip(exportFiles()),url=URL.createObjectURL(blob),a=node("a",document.body);a.href=url;a.download="Diagnostico_Cuotas_Resultados_"+dateKey(Date.now())+".zip";a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);log("ZIP generado. No contiene claves conocidas.")}catch(_){log("Exportación bloqueada por comprobación de seguridad.")}};
function action(fn){return async()=>{if(busy)return;busy=true;stopped=false;for(const p of ids)stats[p].halt=false;const controls=Array.from(document.querySelectorAll("input,button"));controls.forEach(e=>{if(e.id!=="bStop")e.disabled=true});try{await fn()}catch(e){log("Operación interrumpida: "+e.name)}finally{busy=false;controls.forEach(e=>e.disabled=false);ids.filter(p=>!keyIds.includes(p)).forEach(p=>control[p].budget.disabled=true);$("bStop").disabled=true;render()}}}
$("bCors").onclick=action(cors);$("bCheck").onclick=action(check);$("bSample").onclick=action(makeSample);$("bRun").onclick=action(run);$("bStop").onclick=()=>{stopped=true;if(controller)controller.abort();log("Detención solicitada; una llamada ya enviada puede consumir cuota.")};$("bStop").disabled=true;
render();
})();
