/* The Odds API · diagnóstico independiente (V41). SOLO LECTURA: no toca el motor, los pronósticos ni las cuotas de la app.
 * - La clave se escribe en el navegador y vive solo en memoria: no se guarda en localStorage, ni en el ZIP, ni en el registro.
 * - Máximo MAX créditos en total (contador persistente de este diagnóstico). Las llamadas gratuitas (/sports, /events) no cuentan.
 * - Antes de gastar créditos se muestra el plan con el coste máximo de cada paso y hace falta confirmar.
 * - Cada llamada de pago comprueba antes que no se supera el máximo y después lee x-requests-last; si el coste real supera al previsto, se detiene.
 * Costes según la documentación oficial (v4): /sports y /events gratis; /odds = mercados × regiones; /events/{id}/markets = 1;
 * /events/{id}/odds = mercados distintos devueltos × regiones (vacío no se cobra); cada 10 casas = 1 región (si se pasa «bookmakers» manda sobre «regions»). */
(function(){"use strict";
const $=id=>document.getElementById(id);
if(!$("oddsSec"))return;
const BASE="https://api.the-odds-api.com/v4",MAX=10,GAP=1100,LS="oddsdiag_gastado_v1";
const LIGAS=[["soccer_spain_la_liga","La Liga"],["soccer_epl","Premier League"],["soccer_italy_serie_a","Serie A"],["soccer_germany_bundesliga","Bundesliga"],["soccer_france_ligue_one","Ligue 1"],
 ["soccer_uefa_champs_league","Champions League"],["soccer_uefa_europa_league","Europa League"],["soccer_uefa_europa_conference_league","Conference League"],["soccer_efl_champ","Championship"],
 ["soccer_spain_copa_del_rey","Copa del Rey"],["soccer_england_efl_cup","EFL Cup"],["soccer_fa_cup","FA Cup"],["soccer_italy_coppa_italia","Coppa Italia"],["soccer_germany_dfb_pokal","DFB-Pokal"],["soccer_france_coupe_de_france","Coupe de France"]];
const GRANDES=LIGAS.slice(0,5).map(x=>x[0]);
const CAND_M=["alternate_totals_corners","alternate_totals_cards","btts","double_chance","h2h_3_way","team_totals","draw_no_bet","corners_1x2","alternate_team_totals_corners","alternate_spreads_corners","alternate_spreads_cards"];
const ES_RE=/(_es$|\(es\)|\.es\b|espa)/i, OPERA_ES_RE=/(william|888|bet365|betfair|marathon|bwin|codere|sportium|marca|luckia|retabet|betway|pokerstars|leovegas|betsson|unibet|kirolbet|winamax|pinnacle)/i;
const S={key:null,res:[],spent:0,prev:0,stop:false,running:false,plan:null,L1:null,E1:null,rem:null,ultimo:0,lineas:[]};
try{S.prev=+localStorage.getItem(LS)||0}catch(e){}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const redact=u=>String(u).replace(/(apiKey=)[^&]*/i,"$1***");
function log(t){S.lineas.push(new Date().toISOString().slice(11,19)+" "+t);const o=$("oddsLog");o.textContent=S.lineas.slice(-60).join("\n");o.scrollTop=o.scrollHeight}
function estado(t){$("oddsStatus").textContent=t}
function credHtml(){return `Gastados por este diagnóstico: <b>${S.prev+S.spent}</b> de ${MAX} créditos${S.rem!=null?` · restantes en tu cuenta: <b>${esc(S.rem)}</b>`:""}`}
function pinta(){$("oddsCred").innerHTML=credHtml()}
async function call(name,path,params,worst){
 if(S.stop)return {skipped:true,motivo:"detenido"};
 if(worst>0&&S.prev+S.spent+worst>MAX){log("⛔ "+name+": omitido (superaría el máximo de "+MAX+" créditos)");S.res.push({paso:name,ruta:redact(path),omitido:"superaría el máximo de créditos"});return {skipped:true,motivo:"máximo"}}
 const q=new URLSearchParams(params||{});q.set("apiKey",S.key);const url=BASE+path+"?"+q.toString();
 const dt=GAP-(Date.now()-S.ultimo);if(dt>0)await wait(dt);
 let r,txt="",body=null;
 try{r=await fetch(url,{credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer"});S.ultimo=Date.now();txt=await r.text()}
 catch(e){S.ultimo=Date.now();log("✖ "+name+": no se pudo conectar ("+(e&&e.message||e)+"). Si es la primera llamada, no se ha gastado nada.");S.stop=true;S.res.push({paso:name,ruta:redact(path),error:"sin conexión o bloqueado por el navegador"});return {error:true}}
 try{body=JSON.parse(txt)}catch(e){body=txt.slice(0,500)}
 const h=n=>r.headers.get(n),rem=h("x-requests-remaining"),used=h("x-requests-used"),last=h("x-requests-last");
 if(rem!=null&&rem!==""&&!isNaN(+rem))S.rem=+rem;
 let coste=last!=null&&last!==""&&!isNaN(+last)?+last:(r.ok?worst:0);
 if(last==null)log("ℹ "+name+": el navegador no deja leer x-requests-last; se cuenta el coste máximo previsto ("+worst+")");
 S.spent+=coste;try{localStorage.setItem(LS,String(S.prev+S.spent))}catch(e){}
 S.res.push({paso:name,ruta:redact(path)+"?"+redact(q.toString()),estado:r.status,cabeceras:{requests_remaining:rem,requests_used:used,requests_last:last},coste_contabilizado:coste,cuerpo:body});
 log((r.ok?"✔ ":"✖ ")+name+" · HTTP "+r.status+" · coste "+coste+(rem!=null?" · restantes "+rem:""));pinta();
 if(coste>worst){log("⛔ El coste real ("+coste+") supera al previsto ("+worst+"). Detenido.");S.stop=true}
 if(r.status===401||r.status===403||r.status===429){log("⛔ "+(r.status===429?"Límite de frecuencia (429).":"Clave rechazada ("+r.status+").")+" Detenido.");S.stop=true}
 return {ok:r.ok,status:r.status,body,coste};
}
function ligasInfo(sports){const act={};for(const s of Array.isArray(sports)?sports:[])if(String(s.key).startsWith("soccer_"))act[s.key]=!!s.active;return act}
/* ---------- 1) preparar (solo llamadas GRATUITAS) ---------- */
async function preparar(){
 const k=$("oddsKey").value.trim();
 if(!/^[A-Za-z0-9]{16,64}$/.test(k)){estado("La clave no tiene el formato esperado (letras y números, sin espacios).");return}
 S.key=k;S.prev+=S.spent;S.res=[];S.spent=0;S.stop=false;S.plan=null;S.lineas=[];S.L1=null;S.E1=null;S.ultimo=0;
 $("oddsPlanBox").hidden=true;$("oddsGo").disabled=true;$("oddsOk").checked=false;$("oddsZip").disabled=true;
 if(S.prev>=MAX){estado("Este diagnóstico ya ha gastado "+S.prev+" créditos (máximo "+MAX+"). Pulsa «Reiniciar contador» solo si quieres autorizar otro gasto.");pinta();return}
 $("oddsPrep").disabled=true;estado("Comprobando la clave con una llamada gratuita…");
 const r=await call("0_sports","/sports",{all:"true"},0);
 if(!r||!r.ok){estado(r&&r.status===401?"La clave no es válida (401).":"No se pudo comprobar la clave. Revisa el registro.");$("oddsPrep").disabled=false;$("oddsZip").disabled=!S.res.length;return}
 const act=ligasInfo(r.body),ev={};
 for(const [key,nombre] of LIGAS){
  if(!act[key]){continue}
  estado("Buscando partidos de "+nombre+" (gratis)…");
  const e=await call("0_events_"+key,"/sports/"+key+"/events",{dateFormat:"iso"},0);
  if(e&&e.ok&&Array.isArray(e.body))ev[key]=e.body;if(S.stop)break;
 }
 S.events=ev;const ahora=Date.now();
 for(const key of GRANDES){const f=(ev[key]||[]).filter(x=>Date.parse(x.commence_time)>ahora+36e5).sort((a,b)=>Date.parse(a.commence_time)-Date.parse(b.commence_time))[0];if(f){S.L1=key;S.E1=f;break}}
 const falta=MAX-S.prev;
 const pasos=[["A","Cuotas 1X2 y más/menos goles, región EU, toda la liga","/sports/"+(S.L1||"…")+"/odds · regions=eu · markets=h2h,totals",2],
  ["A2","Cuotas 1X2, región UK (casas con presencia en España, p. ej. William Hill)","/sports/"+(S.L1||"…")+"/odds · regions=uk · markets=h2h",1],
  ["M","Lista de mercados disponibles para un partido (córners, tarjetas, jugadores…)","/events/{id}/markets · regions=us,uk,eu",1],
  ["D","Cuotas de mercados extra de ese partido (adaptativo: solo los que existan, máx. 4)","/events/{id}/odds · bookmakers=… · markets=…",4],
  ["E","Comprobar si existe una región «es» (Spain)","/sports/…/odds · regions=es · markets=h2h",1],
  ["F","Cuotas de tiros a puerta de jugador (adaptativo: solo si existe)","/events/{id}/odds · markets=player_shots_on_target",1]];
 const tot=pasos.reduce((a,p)=>a+p[3],0);
 S.plan={pasos,tot};
 let h=`<p><b>Clave válida.</b> ${S.rem!=null?`Créditos restantes en tu cuenta: <b>${esc(S.rem)}</b>.`:"No se puede leer el saldo restante (cabeceras no visibles)."} Llamadas gratuitas hechas: ${S.res.length}.</p>`;
 h+=`<p>Ligas de fútbol activas en la API: <b>${Object.values(act).filter(Boolean).length}</b>. Partidos próximos por liga (gratis): ${LIGAS.filter(l=>ev[l[0]]).map(l=>esc(l[1])+" "+ev[l[0]].length).join(" · ")||"ninguno"}.</p>`;
 if(!S.L1){h+=`<p><b>No hay partidos próximos en las cinco grandes ligas.</b> No se puede probar mercados por partido; el diagnóstico gratuito se puede guardar en el ZIP.</p>`;$("oddsPlanBox").hidden=false;$("oddsPlan").innerHTML=h;$("oddsZip").disabled=false;$("oddsPrep").disabled=false;estado("Sin partidos para probar.");return}
 const ev1=S.E1,nm=LIGAS.find(l=>l[0]===S.L1)[1];
 h+=`<p>Liga de prueba: <b>${esc(nm)}</b> · partido: <b>${esc(ev1.home_team)} – ${esc(ev1.away_team)}</b> (${esc(String(ev1.commence_time).slice(0,16).replace("T"," "))} UTC).</p>`;
 h+=`<table style="width:100%;border-collapse:collapse;font-size:14px"><tr><th align="left">Paso</th><th align="left">Qué consulta</th><th align="right">Máx.</th></tr>`+pasos.map(p=>`<tr style="border-top:1px solid #dbe3ee"><td>${p[0]}</td><td>${esc(p[1])}<br><span class="mute" style="font-size:12px">${esc(p[2])}</span></td><td align="right">${p[3]}</td></tr>`).join("")+`<tr style="border-top:2px solid #13233b"><td></td><td><b>Total máximo (peor caso)</b></td><td align="right"><b>${tot}</b></td></tr></table>`;
 h+=`<p class="mute">Se descuenta del límite de ${MAX} créditos de este diagnóstico (ya gastados: ${S.prev}; disponibles: ${falta}). Los pasos adaptativos pueden costar menos. Si un paso fuera a superar el máximo, se omite.</p>`;
 if(S.rem!=null&&S.rem<Math.min(tot,falta)){h+=`<p><b>Atención:</b> te quedan ${esc(S.rem)} créditos en la cuenta; algunos pasos podrían fallar.</p>`}
 $("oddsPlan").innerHTML=h;$("oddsPlanBox").hidden=false;$("oddsOk").checked=false;$("oddsGo").disabled=true;$("oddsPrep").disabled=false;$("oddsZip").disabled=false;pinta();
 $("oddsOkTxt").textContent=" Confirmo que se consumirán hasta "+Math.min(tot,falta)+" créditos de mi plan gratuito de The Odds API.";
 estado("Plan preparado (aún no se ha gastado ningún crédito). Marca la casilla y confirma.");
}
/* ---------- 2) ejecutar (consume créditos tras confirmar) ---------- */
function marcas(body){const por={};for(const b of body&&body.bookmakers||[])for(const m of b.markets||[]){(por[m.key]=por[m.key]||[]).push(b.key)}return por}
async function ejecutar(){
 if(S.running||!S.plan||!$("oddsOk").checked)return;S.running=true;$("oddsGo").disabled=true;$("oddsPrep").disabled=true;$("oddsOk").disabled=true;
 const L=S.L1,id=S.E1.id,g0=S.spent;log("▶ Ejecución confirmada. Máximo de este diagnóstico: "+MAX+" créditos.");
 const O={oddsFormat:"decimal",dateFormat:"iso"};
 estado("A · 1X2 y goles, región EU…");
 await call("A_odds_eu_h2h_totals","/sports/"+L+"/odds",{regions:"eu",markets:"h2h,totals",...O},2);
 if(!S.stop){estado("A2 · 1X2, región UK…");await call("A2_odds_uk_h2h","/sports/"+L+"/odds",{regions:"uk",markets:"h2h",...O},1)}
 let M=null;
 if(!S.stop){estado("M · mercados del partido…");M=await call("M_mercados_evento","/sports/"+L+"/events/"+id+"/markets",{regions:"us,uk,eu",dateFormat:"iso"},1)}
 const por=M&&M.ok?marcas(M.body):{};
 if(!S.stop&&M&&M.ok){
  const elegidos=CAND_M.filter(k=>por[k]).slice(0,4);
  if(elegidos.length){const libros=[...new Set(elegidos.flatMap(k=>por[k]))].slice(0,10);estado("D · mercados extra ("+elegidos.join(", ")+")…");
   await call("D_evento_mercados_extra","/sports/"+L+"/events/"+id+"/odds",{bookmakers:libros.join(","),markets:elegidos.join(","),...O},elegidos.length)}
  else{log("ℹ D omitido: el partido no ofrece ninguno de los mercados extra buscados (0 créditos)");S.res.push({paso:"D_evento_mercados_extra",omitido:"ningún mercado extra disponible",candidatos:CAND_M})}
 }
 if(!S.stop){estado("E · región «es»…");await call("E_region_es","/sports/"+L+"/odds",{regions:"es",markets:"h2h",...O},1)}
 if(!S.stop&&M&&M.ok){
  const lib=por["player_shots_on_target"];
  if(lib&&lib.length){estado("F · tiros a puerta de jugador…");await call("F_jugador_tiros_puerta","/sports/"+L+"/events/"+id+"/odds",{bookmakers:lib[0],markets:"player_shots_on_target",...O},1)}
  else{log("ℹ F omitido: no hay cuotas de tiros a puerta de jugador para este partido (0 créditos)");S.res.push({paso:"F_jugador_tiros_puerta",omitido:"mercado no disponible para este partido"})}
 }
 log("■ Fin. Créditos gastados en esta ejecución: "+(S.spent-g0)+" · acumulado del diagnóstico: "+(S.prev+S.spent)+" de "+MAX);
 estado("Terminado. Gastados "+(S.spent-g0)+" créditos. Guarda el ZIP.");S.running=false;$("oddsPrep").disabled=false;$("oddsOk").disabled=false;$("oddsZip").disabled=false;pinta();
}
/* ---------- 3) análisis y ZIP ---------- */
function analizaEventos(body){
 const ev=Array.isArray(body)?body:[],libros={},mk={},edades=[],lin={};
 for(const e of ev)for(const b of e.bookmakers||[]){libros[b.key]=b.title||b.key;
  for(const m of b.markets||[]){const o=mk[m.key]=mk[m.key]||{libros:new Set(),eventos:new Set(),cuotas:0};o.libros.add(b.key);o.eventos.add(e.id);o.cuotas+=(m.outcomes||[]).length;
   const t=Date.parse(m.last_update||b.last_update);if(isFinite(t))edades.push((Date.now()-t)/6e4);
   if(m.key==="totals")for(const x of m.outcomes||[])if(x.point!=null)lin[x.point]=(lin[x.point]||0)+1}}
 edades.sort((a,b)=>a-b);const med=edades.length?edades[edades.length>>1]:null;
 return {eventos:ev.length,casas:Object.entries(libros).map(([k,t])=>({key:k,titulo:t})),mercados:Object.fromEntries(Object.entries(mk).map(([k,o])=>[k,{casas:o.libros.size,eventos:o.eventos.size,cuotas:o.cuotas}])),
  frescura_min:edades.length?{mediana:+med.toFixed(1),min:+edades[0].toFixed(1),max:+edades[edades.length-1].toFixed(1)}:null,lineas_totals:lin};
}
function resumen(){
 const R={generado:new Date().toISOString(),version:"V41-odds-diag-1",limite_creditos:MAX,creditos_gastados_esta_ejecucion:S.spent,creditos_gastados_acumulado:S.prev+S.spent,creditos_restantes_cuenta:S.rem,pasos:{}};
 const todas={};
 for(const p of S.res){
  if(p.cuerpo===undefined){R.pasos[p.paso]={omitido:p.omitido||null,error:p.error||null};continue}
  const o={http:p.estado,coste:p.coste_contabilizado};const b=p.cuerpo;
  if(p.paso==="0_sports"){const s=Array.isArray(b)?b.filter(x=>String(x.key).startsWith("soccer_")):[];o.futbol_total=s.length;o.futbol_activas=s.filter(x=>x.active).map(x=>x.key);R.pasos[p.paso]=o;continue}
  if(p.paso.startsWith("0_events_")){o.partidos=Array.isArray(b)?b.length:null;R.pasos[p.paso]=o;continue}
  if(p.paso==="M_mercados_evento"){const por=marcas(b);o.mercados=Object.fromEntries(Object.entries(por).map(([k,v])=>[k,v.length]));o.casas=(b.bookmakers||[]).map(x=>({key:x.key,titulo:x.title,mercados:(x.markets||[]).map(m=>m.key)}));
   for(const x of b.bookmakers||[])todas[x.key]=x.title||x.key;R.pasos[p.paso]=o;continue}
  if(p.paso==="E_region_es"){o.respuesta=typeof b==="object"?b:String(b).slice(0,300);R.pasos[p.paso]=o;continue}
  if(p.paso.startsWith("D_")||p.paso.startsWith("F_")){const ev=Array.isArray(b)?b:[b];const a=analizaEventos(ev);Object.assign(o,a);
   if(p.paso.startsWith("F_")){const mu=[];for(const e of ev)for(const bk of e&&e.bookmakers||[])for(const m of bk.markets||[])for(const x of m.outcomes||[])mu.push({jugador:x.description||x.name,lado:x.name,linea:x.point,cuota:x.price});o.muestra=mu.slice(0,12);o.n_cuotas_jugador=mu.length}
   for(const c of a.casas)todas[c.key]=c.titulo;R.pasos[p.paso]=o;continue}
  const a=analizaEventos(b);Object.assign(o,a);for(const c of a.casas)todas[c.key]=c.titulo;R.pasos[p.paso]=o;
 }
 const casas=Object.entries(todas).map(([k,t])=>({key:k,titulo:t,es_explicita:ES_RE.test(k+" "+t),opera_en_espana_posible:OPERA_ES_RE.test(k+" "+t)}));
 R.casas_vistas=casas;R.casas_espanolas_explicitas=casas.filter(c=>c.es_explicita).map(c=>c.key);R.casas_con_posible_presencia_en_espana=casas.filter(c=>c.opera_en_espana_posible).map(c=>c.key);
 const A=R.pasos.A_odds_eu_h2h_totals;const cA=A&&A.coste||null;
 R.capacidad_mensual=cA?{coste_una_liga_1x2_y_goles:cA,pulsos_5_ligas_por_mes_con_500_creditos:Math.floor(500/(cA*5)),
  nota:"Con 500 créditos/mes, 5 ligas con 1X2 + más/menos goles (región EU) cuestan "+cA*5+" créditos por pulso: "+Math.floor(500/(cA*5))+" pulsos al mes. Cuotas por partido (mercados extra o de jugador) cuestan 1 crédito por mercado y partido."}:null;
 return R;
}
function md(R){
 const L=["# Diagnóstico The Odds API (V41)","","Generado: "+R.generado,"","Créditos gastados en esta ejecución: **"+R.creditos_gastados_esta_ejecucion+"** (acumulado "+R.creditos_gastados_acumulado+" de "+R.limite_creditos+"). Restantes en la cuenta: "+(R.creditos_restantes_cuenta==null?"no legible":R.creditos_restantes_cuenta),""];
 L.push("## Casas","","- Casas vistas: "+R.casas_vistas.length,"- Casas con sufijo/etiqueta española explícita: "+(R.casas_espanolas_explicitas.join(", ")||"ninguna"),"- Casas que operan en España con otra versión (no verificado que la cuota coincida con la .es): "+(R.casas_con_posible_presencia_en_espana.join(", ")||"ninguna"),"");
 L.push("## Pasos","");
 for(const [k,v] of Object.entries(R.pasos)){
  if(k.startsWith("0_events_")){L.push("- "+k.slice(9)+": "+v.partidos+" partidos próximos (gratis)");continue}
  if(v.omitido||v.error){L.push("- **"+k+"**: omitido ("+(v.omitido||v.error)+")");continue}
  let t="- **"+k+"**: HTTP "+v.http+", coste "+v.coste;
  if(v.casas&&v.eventos!=null)t+=", "+v.eventos+" partidos, "+v.casas.length+" casas";
  if(v.frescura_min)t+=", antigüedad de la cuota (min): mediana "+v.frescura_min.mediana+", mín "+v.frescura_min.min+", máx "+v.frescura_min.max;
  if(v.mercados&&v.casas&&v.eventos!=null)t+=", mercados: "+Object.entries(v.mercados).map(([m,x])=>m+" ("+x.casas+" casas)").join(", ");
  if(k==="M_mercados_evento")t+=", mercados del partido: "+Object.entries(v.mercados).map(([m,n])=>m+" ("+n+")").join(", ");
  if(v.n_cuotas_jugador!=null)t+=", cuotas de jugador: "+v.n_cuotas_jugador;
  L.push(t)}
 if(R.capacidad_mensual){L.push("","## Capacidad con el plan gratuito","",R.capacidad_mensual.nota)}
 return L.join("\n")+"\n";
}
function guardaZip(){
 if(typeof Z36==="undefined"){estado("Falta la librería de ZIP de la app.");return}
 const R=resumen(),fecha=new Date().toISOString().slice(0,10);
 const limpia=S.res.map(p=>({...p,ruta:redact(p.ruta||"")}));
 const readme=["Diagnóstico de The Odds API · V41","","Contiene: resumen.json, resumen.md, registro.txt y respuestas.json (respuestas de la API).","La clave de The Odds API NO está incluida (las rutas llevan apiKey=***).","No se ha usado nada de esto en el motor. Las cuotas aquí son una muestra de diagnóstico, no datos de entrenamiento.",""].join("\n");
 const blob=Z36.zip([["README.txt",Z36.seg(readme)],["resumen.json",Z36.seg(JSON.stringify(R,null,2))],["resumen.md",Z36.seg(md(R))],["registro.txt",Z36.seg(S.lineas.join("\n"))],["respuestas.json",Z36.seg(JSON.stringify(limpia))]]);
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="Diagnostico_TheOddsAPI_"+fecha+".zip";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},15000);
 estado("ZIP guardado ("+(blob.size/1024).toFixed(0)+" KB). No contiene tu clave.");
}
$("oddsPrep").onclick=()=>{preparar().catch(e=>{estado("Error: "+(e&&e.message||e));$("oddsPrep").disabled=false})};
$("oddsOk").onchange=()=>{$("oddsGo").disabled=!($("oddsOk").checked&&S.plan&&S.L1&&!S.running)};
$("oddsGo").onclick=()=>{ejecutar().catch(e=>{log("✖ Error: "+(e&&e.message||e));S.running=false;$("oddsPrep").disabled=false;$("oddsOk").disabled=false})};
$("oddsZip").onclick=guardaZip;
$("oddsReset").onclick=()=>{try{localStorage.removeItem(LS)}catch(e){}S.prev=0;S.spent=0;pinta();estado("Contador reiniciado. Ten en cuenta que los créditos reales ya consumidos no se recuperan.")};
pinta();
})();
