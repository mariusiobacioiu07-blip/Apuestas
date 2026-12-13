// V36.1 · Compresión por segmentos y ZIP. Sin dependencias de servidor.
// Cada segmento es deflate sin bloque final, alineado a byte (Z_SYNC_FLUSH),
// de modo que los segmentos se pueden concatenar en cualquier orden.
const Z36=(()=>{
 const T=new Uint32Array(256);
 for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;T[n]=c>>>0}
 function crc32(b,crc=0){let c=~crc>>>0;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return (~c)>>>0}
 const times=(m,v)=>{let s=0,i=0;while(v){if(v&1)s^=m[i];v>>>=1;i++}return s>>>0};
 const square=(sq,m)=>{for(let n=0;n<32;n++)sq[n]=times(m,m[n])};
 function combine(c1,c2,len2){
  if(len2<=0)return c1;
  const even=new Uint32Array(32),odd=new Uint32Array(32);odd[0]=0xedb88320;let row=1;
  for(let n=1;n<32;n++){odd[n]=row>>>0;row=(row<<1)>>>0}
  square(even,odd);square(odd,even);
  do{square(even,odd);if(len2%2)c1=times(even,c1);len2=Math.floor(len2/2);if(!len2)break;
   square(odd,even);if(len2%2)c1=times(odd,c1);len2=Math.floor(len2/2)}while(len2);
  return (c1^c2)>>>0;
 }
 const enc=new TextEncoder();
 function seg(text){
  const raw=typeof text==="string"?enc.encode(text):text,out=[];
  const d=new pako.Deflate({level:6,raw:true});d.onData=c=>out.push(c);d.push(raw,2);
  let clen=0;for(const c of out)clen+=c.length;
  return {d:out,crc:crc32(raw),len:raw.length,clen};
 }
 const empty=()=>({d:[],crc:0,len:0,clen:0});
 function cat(a,b){if(!a)return b;if(!b)return a;return {d:a.d.concat(b.d),crc:combine(a.crc,b.crc,b.len),len:a.len+b.len,clen:a.clen+b.clen}}
 // Une las partes de un segmento en un único Uint8Array (para transferir o guardar).
 function pack(p){const u=new Uint8Array(p.clen);let o=0;for(const c of p.d){u.set(c,o);o+=c.length}return {d:[u],crc:p.crc,len:p.len,clen:p.clen}}
 // ZIP con deflate (método 8). files: [[nombre, segmento]]
 function zip(files){
  const parts=[],central=[];let offset=0;
  const now=new Date(),time=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1),date=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();
  for(const [name,p0] of files){
   const p=cat(p0||empty(),{d:[new Uint8Array([3,0])],crc:0,len:0,clen:2}),n=enc.encode(name);
   if(p.len>0xfffffffe||p.clen>0xfffffffe||offset>0xfffffffe)throw new Error("El archivo supera 4 GB");
   const h=new DataView(new ArrayBuffer(30));
   [[0,0x04034b50,4],[4,20,2],[6,0x0800,2],[8,8,2],[10,time,2],[12,date,2],[14,p.crc,4],[18,p.clen,4],[22,p.len,4],[26,n.length,2],[28,0,2]].forEach(([o,v,s])=>s===4?h.setUint32(o,v,true):h.setUint16(o,v,true));
   const c=new DataView(new ArrayBuffer(46));
   [[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0x0800,2],[10,8,2],[12,time,2],[14,date,2],[16,p.crc,4],[20,p.clen,4],[24,p.len,4],[28,n.length,2],[30,0,2],[32,0,2],[34,0,2],[36,0,2],[38,0,4],[42,offset,4]].forEach(([o,v,s])=>s===4?c.setUint32(o,v,true):c.setUint16(o,v,true));
   parts.push(h,n,...p.d);central.push(c,n);offset+=30+n.length+p.clen;
  }
  let size=0;for(const x of central)size+=x.byteLength;
  const e=new DataView(new ArrayBuffer(22));
  [[0,0x06054b50,4],[4,0,2],[6,0,2],[8,files.length,2],[10,files.length,2],[12,size,4],[16,offset,4],[20,0,2]].forEach(([o,v,s])=>s===4?e.setUint32(o,v,true):e.setUint16(o,v,true));
  return new Blob([...parts,...central,e],{type:"application/zip"});
 }
 return {crc32,combine,seg,cat,pack,zip,empty};
})();
