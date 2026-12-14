/* Estados fechados de Opta y actualización con observaciones previas de PitchAPI. */
var V39HIST=(function(){
"use strict";
const paquetes=new Map();
function archivo(nombre){
 if(!paquetes.has(nombre))paquetes.set(nombre,fetch("v39/"+nombre+".json?v=3940").then(r=>{
  if(!r.ok)throw Error(nombre+" "+r.status);
  return r.json();
 }).catch(e=>{paquetes.delete(nombre);throw e}));
 return paquetes.get(nombre);
}
async function datos(dia){
 const M=await archivo("historico394"),fecha=dia>M.fin?M.fin:dia,k=M.lotes[fecha];
 if(k==null)return null;
 const D=(await archivo("historico394_"+k))[fecha];
 return D?{...D,fecha,stats:M.stats,corte:fecha===M.fin?M.semilla:null}:null;
}
function equipo(D,id){
 const e=D.eq[id];if(!e)return null;
 return {id,corte:D.fecha,hojas:e.h,jugadores:e.j.map(([pid,n,pos,mt_p,ms_p,ew,k,tit,sup])=>({
  id:pid,n,pos,grupo:pos==="Goalkeeper"?"Portero":"Campo",mt_p,ms_p,tit:tit||[],sup:sup||[],
  ews:Object.fromEntries(D.stats.map((stat,i)=>[stat,ew[i]])),cobertura:k
 }))};
}
const media=a=>a.length?a.reduce((s,n)=>s+n,0)/a.length:null;
function reproduce(doc,partidos){
 const d=JSON.parse(JSON.stringify(doc));
 const J=new Map(d.jugadores.map(j=>[j.id,j])),M=new Map(),idsPitch=new Map();
 for(const p of partidos){
  const lista=p.filas,asignados=V39.V39N.asigna(lista.map(f=>f.nombre),d.jugadores.map(j=>({id:j.id,nombre:j.n})));
  const hoja={f:p.fecha,c:p.code,j:{}};
  for(let i=0;i<lista.length;i++){
   const f=lista[i],id=idsPitch.get(f.id)||asignados[i]||"pitch:"+f.id;
   if(!J.has(id)){const j={id,n:f.nombre,pos:"Sin posición",grupo:"Campo",tit:[],sup:[],ews:{},cobertura:[]};d.jugadores.push(j);J.set(id,j)}
   const j=J.get(id),min=f.s.min;idsPitch.set(f.id,id);
   const est=M.get(id)||{ew:j.ews};
   const gk=j.grupo==="Portero"||f.gk;if(gk)j.grupo="Portero";
   hoja.j[id]=[+f.titular,min,+f.roja,+gk];
   if(!(min>0))continue;
   V39.actualizaJugador(est,{...f.s,titular:f.titular},min,p.mid);
   M.set(id,est);j.ews=est.ew;j.cobertura=Object.keys(est.ew).filter(k=>est.ew[k][1]>0);
   const k=f.titular?"tit":"sup";j[k]=[...j[k],min].slice(-10);
   j.mt_p=media(j.tit);j.ms_p=media(j.sup);
  }
  d.hojas=[...d.hojas,hoja].slice(-10);
 }
 return d;
}
return {archivo,datos,equipo,reproduce};
})();
