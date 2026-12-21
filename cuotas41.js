/* V41 · gestor local de cuotas previas. Ninguna función matemática ni consulta desde una ficha. */
(function(root){
"use strict";
const A=root.Cuotas41Extract, SEED=root.Cuotas41Seed||{}, MIN=60000, DAY=86400000;
const names={af:"API-Football",odds:"The Odds API",sgo:"SportsGameOdds",papi:"OddsPapi",sharp:"SharpAPI",soc:"SoccersAPI",rund:"TheRundown",hl:"Highlightly (alineaciones)"};
const limits={hl:{day:80,month:2400,unit:"consultas de alineaciones"},af:{day:30,month:900,unit:"consultas"},odds:{day:450,month:450,unit:"créditos"},sgo:{day:2250,month:2250,unit:"entidades reservadas"},papi:{day:225,month:225,unit:"consultas"},sharp:{day:30,month:900,unit:"consultas (límite local)"},soc:{day:2,month:30,unit:"consultas (límite local)"},rund:{day:1,month:4,unit:"consultas (puntos desconocidos)"}};
const cards="Tarjetas", family=["1X2","Doble oportunidad","Ambos marcan","Goles","Goles local","Goles visitante","Córners","Tiros","Tiros a puerta","Faltas","Tarjetas","Jugadores"];
const fmt=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
function madrid(t){let p={};for(const x of fmt.formatToParts(t))p[x.type]=x.value;return {date:p.year+"-"+p.month+"-"+p.day,h:+p.hour,min:+p.minute}}
const utc=t=>new Date(t).toISOString().slice(0,10), month=t=>utc(t).slice(0,7);
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[_-]/g," ").replace(/\s+/g," ").trim();
const plain=s=>norm(s).replace(/[^a-z0-9]/g,"");
const ls={get(k,d){try{const x=JSON.parse(localStorage.getItem(k));return x==null?d:x}catch{return d}},put(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
const valid=n=>Number.isFinite(n)&&n>1&&n<=1000;
const lineStr=n=>String(n).replace(".",",");
const isHalf=n=>Number.isFinite(n)&&n>=.5&&n%1===.5;
const oddsMap={SP1:"soccer_spain_la_liga",SP2:"soccer_spain_segunda_division",E0:"soccer_epl",E1:"soccer_efl_champ",E2:"soccer_england_league1",E3:"soccer_england_league2",EC:"soccer_england_national_league",I1:"soccer_italy_serie_a",I2:"soccer_italy_serie_b",D1:"soccer_germany_bundesliga",D2:"soccer_germany_bundesliga2",F1:"soccer_france_ligue_one",F2:"soccer_france_ligue_two",N1:"soccer_netherlands_eredivisie",P1:"soccer_portugal_primeira_liga",B1:"soccer_belgium_first_div",T1:"soccer_turkey_super_league",SC0:"soccer_spl",UCL:"soccer_uefa_champs_league",UEL:"soccer_uefa_europa_league",UECL:"soccer_uefa_europa_conference_league",USA:"soccer_usa_mls",MLS:"soccer_usa_mls",AUT:"soccer_austria_bundesliga",DNK:"soccer_denmark_superliga",
 G1:"soccer_greece_super_league",POL:"soccer_poland_ekstraklasa",SWZ:"soccer_switzerland_superleague",NOR:"soccer_norway_eliteserien",SWE:"soccer_sweden_allsvenskan",FIN:"soccer_finland_veikkausliiga",IRL:"soccer_league_of_ireland",RUS:"soccer_russia_premier_league",
 MEX:"soccer_mexico_ligamx",ARG:"soccer_argentina_primera_division",BRA:"soccer_brazil_campeonato",CHL:"soccer_chile_campeonato",JPN:"soccer_japan_j_league",AUS:"soccer_australia_aleague"}
// R21: API-Football por competición (una consulta trae todos sus partidos del día con todos los mercados).
const afLeague={UCL:2,UEL:3,UECL:848,SP1:140,SP2:141,E0:39,E1:40,I1:135,I2:136,D1:78,D2:79,F1:61,F2:62,N1:88,P1:94,B1:144,T1:203,G1:197,SC0:179,POL:106,SWZ:207,AUT:218,DNK:119,ROU:283,RUS:235};
let CTX41=null;const oddsKey=c=>oddsMap[c]||CTX41?.oddsKey?.(c)||null;;
const sharpMap={SP1:"spain_-_la_liga",SP2:"spain_-_la_liga_2",E0:"england_-_premier_league",E1:"england_-_championship",I1:"italy_-_serie_a",I2:"italy_-_serie_b",D1:"germany_-_bundesliga",D2:"germany_-_bundesliga_2",F1:"france_-_ligue_1",F2:"france_-_ligue_2",N1:"netherlands_-_eredivisie",P1:"portugal_-_primeira_liga",AUT:"austria_-_bundesliga",DNK:"denmark_-_superliga",AUS:"australia_-_a-league",JPN:"japan_-_j1_league",UCL:"uefa_-_champions_league",UEL:"uefa_-_europa_league",UECL:"uefa_-_europa_conference_league"};
const sgoMap={UCL:"UEFA_CHAMPIONS_LEAGUE",USA:"MLS",MLS:"MLS"};
const rundMap={SP1:14,E0:11,I1:15,F1:12,D1:13,UCL:16,USA:10,MLS:10};
const seedLeague={SP1:"spain_-_la_liga",E0:"england_-_premier_league",I1:"Serie A - Italy",F1:"france_-_ligue_1",D1:"Bundesliga - Germany",N1:"Dutch Eredivisie",E1:"Championship",UCL:"UEFA_CHAMPIONS_LEAGUE",USA:"MLS",MLS:"MLS"};
function earlyFinal(k){const d=madrid(k);let noon=Date.parse(d.date+"T14:00:00Z");const q=madrid(noon);noon-=(q.h*60+q.min-840)*MIN;return k<=noon? k-3*3600000:Math.min(noon,k-MIN)}
function stage(m,s,t){if(!m.ok||m.kick<=t||madrid(m.kick).date<madrid(t).date)return 0;if(s.final)return 0;if(t>=earlyFinal(m.kick))return 2;return s.first?0:1}
function sel(r){const s=norm(r.selection),a=plain(r.e.away),h=plain(r.e.home),n=plain(s);
 if(["home","1","h"].includes(s)||n===h)return "1";if(["away","2","a"].includes(s)||n===a)return "2";if(["draw","x","d","tie"].includes(s))return "X";
 if(h&&n===h+"ordraw"||h&&n==="drawor"+h)return "1X";if(a&&n===a+"ordraw"||a&&n==="drawor"+a)return "X2";if(h&&a&&(n===h+"or"+a||n===a+"or"+h))return "12";
 if(["1x","home draw","home or draw","home/draw","1/x"].includes(s))return "1X";if(["x2","draw away","draw or away","draw/away","x/2"].includes(s))return "X2";if(["12","home away","home or away","home/away","1/2"].includes(s))return "12";
 if(/^over(?: |$)|^más(?: |$)/.test(s))return "Más";if(/^under(?: |$)|^menos(?: |$)/.test(s))return "Menos";if(s==="yes"||s==="sí"||s==="si")return "Sí";if(s==="no")return "No";return null;}
function keyFor(r){
 const raw=norm(r.market),p=norm(r.period),side=sel(r),stat=norm(r.stat),entity=norm(r.entity),id=norm(r.oddID);
 if(!side||/qualif|advance|including extra|penalt|extra time|card|booking|tarjeta|asian|handicap|spread|race to|first to|correct score|odd even|exact|draw no bet|winning margin|to score first|half time \/ full time/.test(raw))return null;
 // Only explicitly equivalent half-lines and regulation markets; unverified cards/individual substitutions are retained as references.
 if(r.player)return null;
 let period=/^(1h|p1|1st half|first half|1\.ª parte)$/.test(p)||/\b(1st half|first half|h1)\b/.test(raw)?1:/^(2h|p2|2nd half|second half|2\.ª parte)$/.test(p)||/\b(2nd half|second half|h2)\b/.test(raw)?2:0;
 if(p&&!period&&!/^(reg|game|fulltime|full time|full match|match|regular|regulation|partido completo \(por verificar\))$/.test(p))return null;
 let group=null,kind=null;const part=period?" "+period+"ª parte":"";
 if(r.p==="sgo" && p==="game" && !/full match/.test(raw))return null;
 if(r.p==="sgo" && /\bml\b/.test(id)&&!/3 way/.test(raw))return null;
 if(/^(h2h(?: h[12])?|match winner|full time result|1x2, full time result|first half result|second half result|1st half moneyline)$/.test(raw)||/3 way moneyline/.test(raw))group="1X2"+part;
 else if(/double chance/.test(raw))group="Doble oportunidad"+part;
 else if(/^(btts(?: h[12])?|both teams to score(?:.*)?|both teams score)$/.test(raw))group="Ambos marcan"+part;
 if(group){if(group.startsWith("1X2")&&!["1","X","2"].includes(side)||group.startsWith("Doble")&&!["1X","12","X2"].includes(side)||group.startsWith("Ambos")&&!["Sí","No"].includes(side))return null;return group+"|"+side;}
 let l=Number(r.line);if(r.line==null||r.line===""){const mt=String(r.selection).match(/(?:over|under)\s+(\d+(?:\.\d+)?)/i);l=mt?+mt[1]:NaN}
 if(!isHalf(l)||!["Más","Menos"].includes(side))return null;
 if(/corner/.test(raw)||/corner/.test(stat))kind="Córners";
 else if(/foul/.test(raw)||stat==="fouls")kind="Faltas";
 else if(/shot.?\s*on\s*(target|goal)|shotontarget|shotongoal/.test(raw)||stat==="shots ongoal")kind="Tiros a puerta";
 else if(/\bshots\b/.test(raw)||stat==="shots")kind="Tiros";
 else if(/^(totals(?: h[12])?|alternate totals(?: h[12])?|team totals|alternate team totals|goals over under|goals over\/under|over\/under, goal line|over under full time|over under first half|over under second half|over under team [12]|home team total goals|away team total goals|total home|total away|1st half total goals|total goals)$/.test(raw)||stat==="points"&&/over\/under/.test(raw))kind="Goles";
 if(!kind)return null;
 if(!/total|over|under|\bou\b|shots|foul/.test(raw))return null;
 let team=entity==="home"||entity==="away"?entity:/\b(home|team 1)\b/.test(raw)?"home":/\b(away|team 2)\b/.test(raw)?"away":null;
 if(entity&&plain(entity)===plain(r.e.home))team="home";if(entity&&plain(entity)===plain(r.e.away))team="away";
 if(/team total/.test(raw)&&!team)return null;
 if(/player|jugador|scorer/.test(raw))return null;
 // For SGO game markets use Regulation when the match could include extra time (application copas/UEFA); handled by caller.
 return kind+(team?(team==="home"?" local":" visitante"):"")+part+" "+lineStr(l)+"|"+side;
}
function marketKey(t,id,h,a){
 if(["1","X","2"].includes(id))return "1X2|"+id;
 if(["1X","12","X2"].includes(id))return "Doble oportunidad|"+id;
 if(id==="Ambos marcan")return "Ambos marcan|Sí";if(t==="Gana "+h)return "1X2|1";if(t==="Gana "+a)return "1X2|2";if(t==="Empate")return "1X2|X";if(t===h+" o empate (1X)")return "Doble oportunidad|1X";if(t===a+" o empate (X2)")return "Doble oportunidad|X2";if(t==="Gana cualquiera (12)")return "Doble oportunidad|12";
 if(typeof id==="string"){let z=/^\+(\d+\.5) goles$/.exec(id);if(z)return "Goles "+lineStr(+z[1])+"|Más";z=/^(Local|Visitante) \+(\d+\.5)$/.exec(id);if(z)return "Goles "+z[1].toLowerCase()+" "+lineStr(+z[2])+"|Más";z=/^Córners (local )?\+(\d+\.5)$/.exec(id);if(z)return "Córners"+(z[1]?" local":"")+" "+lineStr(+z[2])+"|Más";}
 if(t==="Ambos marcan: sí"||t==="Ambos marcan")return "Ambos marcan|Sí";if(t==="Ambos marcan: no")return "Ambos marcan|No";
 for(const [team,side,other] of [[h,"local","visitante"],[a,"visitante","local"]]){if(team&&t.startsWith(team+" marca más de ")){const l=t.slice((team+" marca más de ").length);if(/^\d+,5$/.test(l))return "Goles "+side+" "+l+"|Más";}if(t===team+" deja la portería a cero")return "Goles "+other+" 0,5|Menos";}
 let m=/^(1|2)ª parte: (.+)$/.exec(t);if(m){const k=m[2]==="empate"?"X":m[2]==="gana "+h?"1":m[2]==="gana "+a?"2":null;if(k)return "1X2 "+m[1]+"ª parte|"+k;if(m[2]==="ambos marcan")return "Ambos marcan "+m[1]+"ª parte|Sí";}
 m=/^(Más|Menos) de (\d+,5) (goles|córners|tiros a puerta|tiros|faltas|tarjetas)(.*)$/.exec(t);
 if(!m)return "";const f={"goles":"Goles","córners":"Córners","tiros":"Tiros","tiros a puerta":"Tiros a puerta","faltas":"Faltas","tarjetas":"Tarjetas"}[m[3]];
 const tail=m[4],suffix=tail===" en la 1ª parte"?" 1ª parte":tail===" en la 2ª parte"?" 2ª parte":tail===" "+h?" local":tail===" "+a?" visitante":tail===""?"":null;
 return suffix===null?"":f+suffix+" "+m[2]+"|"+m[1];
}
function representative(L){if(!L.length)return null;const newest=new Map();for(const r of L){const k=plain(r.book),prev=newest.get(k);if(!prev||(r.updated||r.at)>(prev.updated||prev.at))newest.set(k,r)}
 const x=[...newest.values()].sort((a,b)=>a.q-b.q||a.book.localeCompare(b.book));return x[Math.floor((x.length-1)/2)];}
function safeText(x){return String(x||"").slice(0,180)}
function bestQuote(m,all,at,old,final,requireNew=false){const g={},prices={...(old?.prices||{})},origen={...(old?.origen||{})},references=[];
 for(const raw of all){if(!raw||!valid(raw.q))continue;const k=keyFor(raw),updated=Date.parse(raw.ts);
  if(!Number.isFinite(updated)||updated>at+5*MIN||updated>=m.kick)continue;
  const r={q:raw.q,book:safeText(raw.book),p:raw.p,source:safeText(names[raw.p]+" · "+raw.book),updated,at};
  if(!k||raw.p==="sgo"&&/^(UCL|UEL|UECL|USA|MLS)$/.test(m.code)&&norm(raw.period)==="game"){if(references.length<250)references.push({...r,market:safeText(raw.market),selection:safeText(raw.selection),line:raw.line,player:safeText(raw.player),period:safeText(raw.period)});continue}
  (g[k]||(g[k]=[])).push(r);
 }
 for(const [k,L] of Object.entries(g)){const r=representative(L);if(!r)continue;const prior=origen[k];if(prior&&prior.updated>r.updated)continue;prices[k]=r.q;origen[k]=r}
 const fresh=Object.keys(g).some(k=>origen[k]?.at===at&&(old?.origen?.[k]?.updated!==origen[k].updated||old?.prices?.[k]!==prices[k]))||
 references.some(r=>!(old?.references||[]).some(x=>x.p===r.p&&x.book===r.book&&x.market===r.market&&x.player===r.player&&x.selection===r.selection&&x.line===r.line&&x.period===r.period&&x.updated===r.updated&&x.q===r.q));
 if(!fresh&&(requireNew||!Object.keys(g).some(k=>origen[k]?.at===at)))return null;
 return {key:m.key,kick:m.kick,at,fdAt:old?.fdAt,source:"Multiproveedor · previa",prices,origen,references:[...new Map([...(old?.references||[]),...references].map(r=>[[r.p,r.book,r.market,r.player,r.selection,r.line,r.period].join("|"),r])).values()].slice(-500),final:!!final};
}
// Comparar solo mercados equivalentes y precios reales, nunca fechas ni metadatos.
function mismosPrecios(a,b){
 const entradas=o=>Object.entries(o?.prices||{}).filter(([,v])=>valid(v));
 const x=entradas(a),y=entradas(b);
 return x.length===y.length&&x.every(([k,v])=>v===b.prices[k]);
}
// R64: el presupuesto de cuotas reales (The Odds API, OddsPapi, API-Football...) solo se gasta en las 5 grandes ligas, sus segundas divisiones y las copas europeas
const CUOTAS_OK=new Set(["SP1","SP2","E0","E1","I1","I2","D1","D2","F1","F2","UCL","UEL","UECL"]);
class Manager{
 constructor(ctx){this.ctx=ctx;CTX41=ctx;this.busy=false;this.cfg=ls.get("cuotas41.cfg",{});this.keys=ls.get("cuotas41.keys",null);if(!this.keys){const d=ls.get("cuotasdiag.keys.v2",{});this.keys={};for(const p of Object.keys(names))if(p!=="af"&&typeof d[p]==="string")this.keys[p]=d[p];ls.put("cuotas41.keys",this.keys)}this.state=ls.get("cuotas41.state",{ledger:{},coverage:{},matches:{},events:{}});this.state.ledger||={};this.state.coverage||={};this.state.matches||={};this.state.events||={};this.state.af||={};this.state.yield||={};this.state.afProduction||={};this.state.extraMiss||={};this.meta=SEED.papi||{};this.afKey="";this.dirty=false;}
 enabled(p){return !!this.cfg[p]&&!!(p==="af"?this.afKey:this.keys[p])}
 save(){return ls.put("cuotas41.state",this.state)}
 set(p,key,on){if(p!=="af"){if(key===null)delete this.keys[p];else if(key)this.keys[p]=key;if(!ls.put("cuotas41.keys",this.keys))return false;}this.cfg[p]=!!on;if(!ls.put("cuotas41.cfg",this.cfg))return false;return true}
 ledger(p,t){const o=this.state.ledger[p]||(this.state.ledger[p]={});if(o.day!==utc(t)){o.day=utc(t);o.n=0;o.block=0;}if(o.month!==month(t)&&p!=="papi"){o.month=month(t);o.m=0;delete o.left;delete o.actual;}o.m||=0;o.n||=0;return o}
 // AF shared balance: observed on existing requests and checked lazily at most once/day, never assume 100 free.
 observeAF(h,t=Date.now()){let left=Number(h&&h["x-ratelimit-requests-remaining"]);if(h&&h["x-ratelimit-requests-remaining"]!=null&&Number.isFinite(left)){this.state.af={day:utc(t),left,at:t};this.save()}}
 debitAF(t=Date.now(),production=false){if(production){const p=this.state.afProduction;if(p.day!==utc(t)){p.day=utc(t);p.n=0;}p.n=(p.n||0)+1;this.save()}const a=this.state.af;if(a.day===utc(t)&&Number.isFinite(a.left)){a.left=Math.max(0,a.left-1);this.save()}}
 allowed(p,c,t,forecast=1){const l=this.ledger(p,t),max=limits[p];if(p==="rund")return false; // retention terms pending: do not accumulate persistent odds
  if(!this.enabled(p)||l.block>t||l.n+c>max.day||l.m+c>max.month)return false;
  if(["odds","sgo","papi"].includes(p)&&!Number.isFinite(l.left))return false;
  if(p==="af"){const a=this.state.af;if(a.day!==utc(t)||!Number.isFinite(a.left)||a.left-c<Math.max(10,90-(this.state.afProduction.day===utc(t)?this.state.afProduction.n||0:0)))return false}
  if(Number.isFinite(l.left)&&l.left-c<(p==="odds"?50:p==="sgo"?250:p==="papi"?25:p==="soc"?10:0))return false;
  // Pace the monthly budgets against forecast days; allow spare capacity to carry forward.
  if(["odds","sgo","papi"].includes(p)){const day=new Date(t).getUTCDate(),days=new Date(Date.UTC(new Date(t).getUTCFullYear(),new Date(t).getUTCMonth()+1,0)).getUTCDate();
   // R32: ritmo mensual + adelanto de hasta el 10 % del mes para los días con muchos partidos (fines de semana); los suelos de saldo (50/250/25) protegen el final de mes
   const allowance=Math.ceil(max.month*Math.min(1,(day+Math.max(1,Math.min(3,forecast/50)))/days))+Math.ceil(max.month*.10);if(l.m+c>allowance)return false;}
  return true;}
 async call(p,path,c,t,{status=false,forecast=1}={}){
  if(!this.enabled(p)||(!status&&!this.allowed(p,c,t,forecast)))return null;const l=this.ledger(p,t);if(status&&l.block>t)return null;
  if(status&&(l.n+c>limits[p].day||l.m+c>limits[p].month))return null;
  l.n+=c;l.m+=c;l.at=t;l.status="consulta reservada";if(!this.save())return null;
  if(p==="af"&&!status)this.debitAF(t);
  const k=p==="af"?this.afKey:this.keys[p];let ans=null;
  try{ans=await this.ctx.request(p,path,k)}catch{}
  const now=this.ctx.now();if(!ans){l.status="sin respuesta; posible consumo";l.block=now+60*MIN;this.save();return null}
  const {h={},d,code}=ans;const number=k=>h[k]==null?null:Number(h[k]);
  if(p==="af"){this.observeAF(h,now);if(path==="/status"&&this.state.af.day!==utc(now)){const v=d?.response?.requests;if(Number.isFinite(+v?.current)&&Number.isFinite(+v?.limit_day))this.observeAF({"x-ratelimit-requests-remaining":Math.max(0,+v.limit_day-+v.current)},now);}}
  if(p==="odds"){if(path==="/v4/sports"&&Array.isArray(d))this.state.oddsSports=d.filter(x=>x.active!==false&&String(x.key).startsWith("soccer_")).map(x=>x.key);const real=number("x-requests-last");if(Number.isFinite(real)&&real>=0){l.n+=real-c;l.m+=real-c;l.actual=(l.actual||0)+real;}const left=number("x-requests-remaining");if(Number.isFinite(left))l.left=left;}
  if(p==="papi"&&path==="/v4/account"){const sub=(d?.subscriptions||[]).find(x=>x.is_active);if(sub&&Number.isFinite(+sub.request_limit)&&Number.isFinite(+sub.request_count)){if(Number.isFinite(l.accountUsed)&&+sub.request_count<l.accountUsed)l.m=+sub.request_count;l.accountUsed=+sub.request_count;l.left=+sub.request_limit-+sub.request_count;l.unitKnown=true;}}
  else if(p==="sgo"&&path.includes("account/usage")){const v=d?.data?.rateLimits?.["per-month"];if(v&&Number.isFinite(+v["max-entities"])&&Number.isFinite(+v["current-entities"])){l.left=+v["max-entities"]-+v["current-entities"];l.unitKnown=true;}}
  else if(p==="soc"&&d?.meta?.requests_left!=null&&Number.isFinite(+d.meta.requests_left))l.left=+d.meta.requests_left;
  else if(p!=="odds"&&p!=="af"&&Number.isFinite(l.left))l.left=Math.max(0,l.left-c);
  const bad=!(code>=200&&code<300)||d?.error||d?.success===false||Object.keys(d?.errors||{}).length;
  l.status=bad?"respuesta no disponible ("+code+")":"respuesta recibida";
  if(bad){l.block=now+([401,403].includes(code)||d?.errors?.plan?DAY:code===429?60*MIN:30*MIN)}
  this.save();return bad?null:d;
 }
 due(ms,t){return ms.filter(m=>{const s=this.state.matches[m.key]||{},st=stage(m,s,t);return st&&(s["day"+st]!==madrid(t).date||(s["n"+st]||0)<2)&&(!s["try"+st]||t-s["try"+st]>=(m.kick>t+2*DAY?DAY:6*3600000))})}
 async run(fixtures,{manualKey=null}={}){if(!fixtures.length)return {status:"no_fixture",updated:[]};
 if(manualKey){const fx=fixtures.find(m=>m.key===manualKey);if(fx&&!CUOTAS_OK.has(fx.code))return {status:"fuera_liga",updated:[]}}
 // R34: un «ocupado» que lleva más de 8 min está atascado (la consulta no responde): se libera. Una consulta manual espera hasta 2 min su turno.
 const ocupado=()=>{const n=this.ctx.now(),lk=ls.get("cuotas41.lock",null);if(this.busy&&n-(this.busyAt||0)>8*MIN){this.busy=false;ls.put("cuotas41.lock",null)}return this.busy||!!(lk&&lk.until>n&&!(lk.at&&n-lk.at>12*MIN))};
 if(manualKey){const w0=this.ctx.now();while(ocupado()&&this.ctx.now()-w0<120000)await this.ctx.sleep(1000)}
 if(ocupado())return {status:"busy",updated:[]};
 const token=String(Math.random())+":"+this.ctx.now(),lock=ls.get("cuotas41.lock",null);
 if(!ls.put("cuotas41.lock",{token,until:this.ctx.now()+10*MIN,at:this.ctx.now()})||ls.get("cuotas41.lock",{}).token!==token)return {status:"busy",updated:[]};
 this.busy=true;this.busyAt=this.ctx.now();const latest=ls.get("cuotas41.state",null);if(latest){this.state=latest;this.state.yield||={};this.state.afProduction||={};this.state.extraMiss||={};}const t=this.ctx.now(),all=fixtures.filter(m=>CUOTAS_OK.has(m.code)&&m.ok&&m.kick>t&&madrid(m.kick).date>=madrid(t).date&&this.ctx.live(m));for(const m of all){const q=this.ctx.getQuote(m.key),st=this.state.matches[m.key]||(this.state.matches[m.key]={});st.kick=m.kick;if(q&&q.at<m.kick&&Object.keys(q.prices||{}).length){if(q.final)st.final=q.at;else if(!st.first)st.first=q.at;}}const due=manualKey?all.filter(m=>m.key===manualKey):this.due(all,t),want=new Map(),got=new Map(),attempted=new Set(),done=new Set(),updated=[];let calls=0,blocked=false,igual=false;
 try{
  if(!due.length)return {status:manualKey?"no_fixture":"not_due",updated};
  if(manualKey){const st=this.state.matches[manualKey];if(st.manualAt&&t-st.manualAt<MIN)return {status:"cooldown",updated};st.manualAt=t;if(!this.save())return {status:"sync_failed",updated};}
  for(const m of due)want.set(m.key,stage(m,this.state.matches[m.key]||{},t)||3);
  // Metadata balance endpoints not attached to any ficha. Only when enabled and any match is due.
  for(const [p,path] of [["af","/status"],["odds","/v4/sports"],["sgo","/v2/account/usage"],["papi","/v4/account"]]){const l=this.ledger(p,t);const relevant=due.some(m=>p==="af"?[utc(t),utc(t+DAY)].includes(utc(m.kick)):p==="odds"?!!oddsKey(m.code):p==="sgo"?!!sgoMap[m.code]:m.kick<=t+2*DAY);if(relevant&&this.enabled(p)&&l.checkDay!==utc(t)){l.checkDay=utc(t);this.save();await this.call(p,path,p==="odds"?0:p==="sgo"?4:1,t,{status:true});}}
  const same=(a,b)=>this.ctx.same(a,b);
  const find=(e,p)=>{if(!e?.ts)return null;const at=Date.parse(e.ts),L=due.filter(m=>Math.abs(at-m.kick)<=15*MIN&&(this.ctx.pair?this.ctx.pair(m.h,m.a,e.home,e.away,p,m.code):same(m.h,e.home)&&same(m.a,e.away))&&m.kick>this.ctx.now()&&this.ctx.live(m));if(L.length!==1)return null;if(p)this.ctx.learn?.(L[0],e,p);return L[0]};
  const known=(d,p)=>A.list(d).filter(x=>p!=="af"||!x.fixture?.status?.short||x.fixture.status.short==="NS").map(x=>A.event(x)).filter(e=>e&&e.ts);
  const ingest=(p,rows)=>{const seen=new Map();for(const r of rows){const m=find(r.e,p);if(!m)continue;attempted.add(m.key);(got.get(m.key)||got.set(m.key,[]).get(m.key)).push(r);const k=keyFor(r);if(k){(seen.get(m.key)||seen.set(m.key,new Set()).get(m.key)).add(k);const c=this.state.coverage[p+"|"+m.code]||(this.state.coverage[p+"|"+m.code]={});c[k.split("|")[0].replace(/ \d+,5$/,"")]=(c[k.split("|")[0].replace(/ \d+,5$/,"")]||0)+1;}}for(const [key,ks] of seen){const m=due.find(x=>x.key===key),id=p+"|"+m.code,y=this.state.yield[id]||(this.state.yield[id]={n:0,h:{}});for(const k of ks)y.h[k]=(y.h[k]||0)+1;}};
  const groups=(arr,f)=>{const a=new Map();for(const x of arr){const k=f(x);if(k)(a.get(k)||a.set(k,[]).get(k)).push(x)}return a};
  const tasks=[];
  function task(p,c,ms,path,kind,extra={}){if(ms.length)tasks.push({p,c,ms,path,kind,...extra})}
  const Q=encodeURIComponent;
  for(const [code,ms] of groups(due,m=>m.code)){
   if(oddsKey(code)&&(!this.state.oddsSports?.length||this.state.oddsSports.includes(oddsKey(code))))task("odds",2,ms,"/v4/sports/"+oddsKey(code)+"/odds?regions=eu&markets=h2h,totals&oddsFormat=decimal","odds");
   if(sgoMap[code])task("sgo",12,ms,"/v2/events?leagueID="+sgoMap[code]+"&oddsAvailable=true&started=false&finalized=false&includeAltLines=true&limit=3","sgo");
   if(sharpMap[code])task("sharp",1,ms,"/api/v1/odds?league="+Q(sharpMap[code]),"sharp");
   if(rundMap[code])for(const [d,ss] of groups(ms,m=>utc(m.kick)))task("rund",1,ss,"/api/v2/sports/"+rundMap[code]+"/events/"+d,"rund");
  }
  for(const [day,ms] of groups(due.filter(m=>utc(m.kick)===utc(t)||utc(m.kick)===utc(t+DAY)),m=>utc(m.kick))){
   task("af",2,ms,"/odds?date="+day+"&page=1","af",{day,page:1});
   // R21: las páginas por fecha mezclan todo el mundo (máx. 10); las competiciones conocidas se piden directamente.
   for(const [code,L] of groups(ms,m=>afLeague[m.code]?m.code:null)){const d=new Date(day+"T12:00:00Z"),season=d.getUTCMonth()<6?d.getUTCFullYear()-1:d.getUTCFullYear();task("af",2,L,"/odds?league="+afLeague[code]+"&season="+season+"&date="+day+"&page=1","af",{day,page:1,league:true})}
  }
  for(const [day,ms] of groups(due.filter(m=>["AUT","DNK","AUS"].includes(m.code)),m=>utc(m.kick)))task("soc",1,ms,"/v2.2/fixtures/?t=schedule&d="+day,"soc");
  if(due.some(m=>m.kick<=t+2*DAY))task("papi",1,due.filter(m=>m.kick<=t+2*DAY),"/v4/fixtures?sportId=10&from="+Q(new Date(t).toISOString())+"&to="+Q(new Date(Math.min(t+2*DAY,Math.max(...due.map(m=>m.kick))+MIN)).toISOString())+"&statusId=0&hasOdds=true&bookmakers=pinnacle%2Cbet365","papi");
  // Expected marginal family coverage per fraction of remaining budget. Seed and real observations, no provider priority.
  const expected=(p,m)=>{const learned=this.state.coverage[p+"|"+m.code]||{},seed=SEED.coverage?.[p]?.[seedLeague[m.code]]||{};
   const map={"1X2":"1X2","goles totales":"Goles","doble oportunidad":"Doble oportunidad","ambos marcan":"Ambos marcan","goles por equipo":"Goles local","córners":"Córners","remates":"Tiros","tiros a puerta":"Tiros a puerta","faltas":"Faltas","tarjetas":"Tarjetas"};
   const s=new Set([...Object.keys(learned),...Object.keys(seed).map(k=>map[k]).filter(Boolean)]);if(!s.size){if(p==="odds")return ["1X2","Goles"];if(p==="af")return family.filter(k=>k!=="Tarjetas");if(p==="sgo")return ["1X2","Goles","Ambos marcan","Goles local","Goles visitante","Tiros","Tiros a puerta","Jugadores"];if(p==="papi"||p==="soc"||p==="rund")return ["1X2","Goles","Córners"];return ["1X2","Goles","Doble oportunidad","Ambos marcan","Córners"]}return [...s]};
  const keysCovered=m=>new Set((got.get(m.key)||[]).map(keyFor).filter(Boolean));const covered=m=>new Set([...keysCovered(m)].map(k=>k.split("|")[0].replace(/ \d+,5$/,"")));
  const standard=(f)=>f==="1X2"?["1X2|1","1X2|X","1X2|2"]:f==="Doble oportunidad"?["Doble oportunidad|1X","Doble oportunidad|X2","Doble oportunidad|12"]:f==="Ambos marcan"?["Ambos marcan|Sí","Ambos marcan|No"]:["Goles","Goles local","Goles visitante","Córners","Tiros","Tiros a puerta","Faltas"].includes(f)?(f==="Goles"?[.5,1.5,2.5,3.5,4.5]:f.startsWith("Goles")?[.5,1.5,2.5]:f==="Córners"?[7.5,8.5,9.5,10.5,11.5]:f==="Tiros a puerta"?[5.5,7.5,9.5]:[15.5,19.5,23.5]).flatMap(l=>["Más","Menos"].map(s=>f+" "+lineStr(l)+"|"+s)):[];
  const score=x=>{let gain=0;for(const m of x.ms){const c=new Set([...keysCovered(m),...Object.keys(this.ctx.publicQuote?.(m)?.prices||{})]),y=this.state.yield[x.p+"|"+m.code],f=x.kind==="odds"?["1X2"]:x.kind==="oddsExtra"?["Ambos marcan","Doble oportunidad","Córners","Goles","Goles local","Goles visitante"]:expected(x.p,m);
   const target=new Set([...f.flatMap(standard),...(x.kind==="odds"?["Goles 2,5|Más","Goles 2,5|Menos"]:[]),...Object.keys(y?.h||{}).filter(k=>f.some(fam=>k.startsWith(fam)))]);for(const k of target)if(!c.has(k))gain+=(/Córners|Tiros|Faltas/.test(k)?2:1)*(y?((y.h[k]||0)+1)/(y.n+2):.5);
   if(x.kind==="af"&&!c.size)gain+=1;
  }
   const l=this.ledger(x.p,t),v=limits[x.p];return gain/(Math.max(1,x.c)*(1+l.m/Math.max(1,v.month))* (["rund","soc"].includes(x.p)?8:1));};
  while(tasks.length&&calls<45&&this.ctx.visible()&&(manualKey||this.ctx.now()-t<150000)){if(ls.get("cuotas41.lock",{}).token!==token)break;{const o=ls.get("cuotas41.lock",{});ls.put("cuotas41.lock",{token,until:this.ctx.now()+10*MIN,at:o.at||this.ctx.now()})}
   tasks.sort((a,b)=>score(b)-score(a));const x=tasks.shift();const now=this.ctx.now();x.ms=x.ms.filter(m=>m.kick>now&&this.ctx.live(m));
   if(x.kind==="oddsExtra"){const miss=this.state.extraMiss[x.ms[0]?.code];if(miss?.n>=2&&now-miss.at<DAY)continue;}
   if(!x.ms.length||score(x)<=0||!this.enabled(x.p)||done.has(x.p+"|"+x.path))continue;if(!this.allowed(x.p,x.c,now,due.length)){blocked=true;continue;}
   if(x.p==="sgo"){const l=this.ledger(x.p,now);if(l.at&&now-l.at<6100&&!x.path.includes("account")){await this.ctx.sleep(6100-(now-l.at));}}
   if(x.p==="sharp"){const l=this.ledger(x.p,now);if(l.at&&now-l.at<5500)await this.ctx.sleep(5500-(now-l.at));}
   if(!this.ctx.visible()||!x.ms.some(m=>m.kick>this.ctx.now()&&this.ctx.live(m)))continue;
   done.add(x.p+"|"+x.path);x.ms.forEach(m=>attempted.add(m.key));calls++;
   const d=await this.call(x.p,x.path,x.kind==="af"?1:x.c,this.ctx.now(),{forecast:due.length});if(!d||!x.ms.some(m=>m.kick>this.ctx.now()&&this.ctx.live(m)))continue;
   if(!["papi","soc"].includes(x.kind))for(const m of x.ms){const id=x.p+"|"+m.code,y=this.state.yield[id]||(this.state.yield[id]={n:0,h:{}});y.n++;}
   if(x.kind==="af"){
    // API odds holds fixture id and kickoff, not team names; lookup via one allowed date page, never IDs.
    let events=this.state.events["af|"+x.day]||null;if(!events){const f=await this.call("af","/fixtures?date="+x.day,1,this.ctx.now(),{forecast:due.length});calls++;events=f?known(f,"af"):[];if(events.length)this.state.events["af|"+x.day]=events;}
    ingest("af",A.extract("af",d,{events}));if(x.page<Number(d.paging?.total)&&x.page<10)task("af",1,x.ms,x.path.replace(/&page=\d+$/,"")+"&page="+(x.page+1),"af",{day:x.day,page:x.page+1,league:x.league});
   }else if(x.kind==="papi"){for(const e of known(d,"papi")){const m=find(e);if(m)task("papi",1,[m],"/v4/odds?fixtureId="+Q(e.id)+"&bookmakers=pinnacle%2Cbet365&language=en&verbosity=3","papiOdds",{e});}}
   else if(x.kind==="soc"){for(const e of known(d,"soc")){const m=find(e);if(m)task("soc",1,[m],"/v2.2/fixtures/?t=match_odds&id="+Q(e.id)+"&odds_format=decimal","socOdds",{e});}}
   else if(x.kind==="papiOdds")ingest("papi",A.extract("papi",d,{events:[x.e],catalog:this.meta}));
   else if(x.kind==="socOdds")ingest("soc",A.extract("soc",d,{event:x.e}));
   else {const rows=A.extract(x.p,d,{affiliates:SEED.affiliates});
    if(x.kind==="oddsExtra"){const code=x.ms[0].code,old=this.state.extraMiss[code],has=rows.some(r=>keyFor(r)&&find(r.e));this.state.extraMiss[code]={at:now,n:has?0:(old&&now-old.at<DAY?old.n:0)+1};}
    ingest(x.p,rows);
    if(x.kind==="sgo"&&d.nextCursor&&x.ms.some(m=>!got.has(m.key)))task("sgo",12,x.ms,x.path.split("&cursor=")[0]+"&cursor="+Q(d.nextCursor),"sgo");
    if(x.kind==="odds")for(const e of known(d,"odds")){const m=find(e);if(m&&x.ms.some(z=>z.key===m.key)){const c=covered(m),kc=keysCovered(m),maps=[["btts","Ambos marcan"],["double_chance","Doble oportunidad"],["alternate_totals_corners","Córners"]].filter(q=>!c.has(q[1])).map(q=>q[0]);if(!kc.has("Goles 1,5|Más"))maps.unshift("alternate_totals");if(!c.has("Goles local"))maps.push("team_totals");if(maps.length)task("odds",maps.length,[m],"/v4/sports/"+oddsKey(m.code)+"/events/"+Q(e.id)+"/odds?regions=eu&markets="+maps.join(",")+"&oddsFormat=decimal","oddsExtra");}}
   }
  }
  const batch=[];
  for(const m of due){if(m.kick<=this.ctx.now()||!this.ctx.live(m))continue;const stage=want.get(m.key),st=this.state.matches[m.key]||(this.state.matches[m.key]={});
   // Free public prices already fetched by calendar, no new requests. Preserve their original observation time.
   const fd=this.ctx.publicQuote?.(m,stage);const old=this.ctx.getQuote(m.key),at=this.ctx.now(),isFinal=stage===2||!!st.final||!!old?.final;
   let q=bestQuote(m,got.get(m.key)||[],at,old,isFinal,!!manualKey);
   if(!manualKey&&fd&&(!old||stage===2&&(!old.fdAt||fd.at>old.fdAt))){q=q||{key:m.key,kick:m.kick,at,source:"Multiproveedor · previa",prices:{...old?.prices},origen:{...old?.origen},references:old?.references||[],final:isFinal};q.fdAt=fd.at;for(const [k,v] of Object.entries(fd.prices)){if(valid(v)&&(!q.prices[k]||q.origen[k]?.p==="fd"&&fd.at>(q.origen[k].at||0))){q.prices[k]=v;q.origen[k]=fd.origen?.[k]||{at:fd.at,updated:null,source:fd.source,p:"fd",book:"Bet365",q:v}}}}
   if(q&&old&&mismosPrecios(old,q)){
    igual=true;
    if(stage===2)st.final=at;
    continue;
   }
   if(q&&(Object.keys(q.prices).length||q.references?.length)){q.final=isFinal;q.manual=!!manualKey;q.round=stage;batch.push({m,q,stage,at});}
   else if(!manualKey&&attempted.has(m.key)){st["n"+stage]=(st["day"+stage]===madrid(at).date?st["n"+stage]||0:0)+1;st["day"+stage]=madrid(at).date;st["try"+stage]=at}
  }
  let saved=new Set();if(batch.length){if(this.ctx.putQuotes){const heartbeat=setInterval(()=>{const o=ls.get("cuotas41.lock",{});if(o.token===token)ls.put("cuotas41.lock",{token,until:this.ctx.now()+10*MIN,at:o.at||this.ctx.now()})},30000);try{saved=new Set(await Promise.race([this.ctx.putQuotes(batch),new Promise((_,no)=>setTimeout(()=>no(Error("tiempo")),240000))]))}catch{saved=new Set()}finally{clearInterval(heartbeat)}}else for(const x of batch)if(this.ctx.live(x.m)&&await this.ctx.putQuote(x.m,x.q))saved.add(x.m.key);}
  for(const {m,q,stage,at} of batch){const st=this.state.matches[m.key];if(!saved.has(m.key)){if(!manualKey){st["n"+stage]=(st["day"+stage]===madrid(at).date?st["n"+stage]||0:0)+1;st["day"+stage]=madrid(at).date;st["try"+stage]=at}continue;}if(stage===1)st.first=at;else if(stage===2)st.final=at;updated.push(m.key);this.dirty=true;}
  return {status:updated.length?"updated":batch.length?"sync_failed":igual?"unchanged":blocked&&!calls?"budget":calls?"no_quote":"unavailable",updated,calls};
 }finally{for(const [k,s] of Object.entries(this.state.matches))if(s.kick<t-DAY)delete this.state.matches[k];for(const [k,s] of Object.entries(this.state.events)){if(k.startsWith("af|")&&k.slice(3)<utc(t-DAY))delete this.state.events[k]}this.save();if(ls.get("cuotas41.lock",{}).token===token)ls.put("cuotas41.lock",null);this.busy=false;this.ctx.changed?.(this.dirty,updated);this.dirty=false;}
 }
}
root.Cuotas41={Manager,mismosPrecios,names,limits,keyFor,marketKey,bestQuote,stage,earlyFinal,madrid,ls,valid,representative,observeAF:h=>root.cuotas41Manager?.observeAF(h),debitAF:()=>root.cuotas41Manager?.debitAF(Date.now(),true)};
if(typeof module!=="undefined")module.exports=root.Cuotas41;
})(typeof self!=="undefined"?self:globalThis);
