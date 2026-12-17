const CACHE = "pronosticos-v4143-apuestas";
const SHELL = ["./", "compacta.css?v=5","escudos.js?v=1","escudos.webp?v=1", "index.html","identidad21.js?v=4137","alineaciones21.js?v=4133","cuotas41.js?v=4133","cuotas41-adapt.js?v=4133","cuotas41-seed.js?v=4133", "audit34.js?v=4137","pako_deflate.min.js","zip36.js?v=363","export36.js?v=4101","v41.js?v=4136","v41/colectivo41.json?v=4136","ajustes35.js","arbitros21.js?v=4134","arbitro21_semilla.json?v=4133","motores35.js?v=4133","motor38.js?v=386","nucleo37.js?v=4133","v39_modulos.js?v=4101","copas15.js?v=1530","v39app.js?v=4143","v39historico.js?v=3940", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("pronosticos-") && x !== CACHE).map(x => caches.delete(x))))); self.clients.claim(); });
// R29 · fluidez. Reglas (nada de /api/ ni otros orígenes: eso siempre va a internet, como antes):
//  1) La página (index.html) y todo lo que NO lleva ?v= en la dirección: primero internet; si tarda más de 4 s o no hay conexión, la copia guardada.
//  2) Lo que lleva ?v= (cada versión tiene su dirección propia): se sirve al instante de la copia guardada y se actualiza en segundo plano;
//     si no está guardado, se pide a internet y se guarda. Al subir una versión nueva la dirección cambia, así que no queda nada viejo.
//  3) Si la petición exige revalidar (cache: "no-cache" o "reload"), se respeta: primero internet.
//  Solo se guardan respuestas completas y correctas (200).
const guarda = (req, r) => { if (r && r.status === 200 && r.type === "basic") { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)).catch(() => {}); } return r; };
const internetPrimero = (req, ms) => new Promise(res => {
  let hecho = false;
  const copia = () => caches.match(req).then(m => m || fetch(req));
  const t = ms ? setTimeout(() => { if (!hecho) copia().then(r => { if (!hecho) { hecho = true; res(r); } }).catch(() => {}); }, ms) : null;
  fetch(req).then(r => { hecho = true; clearTimeout(t); res(guarda(req, r)); })
    .catch(() => { clearTimeout(t); if (hecho) return; hecho = true; caches.match(req).then(m => res(m || Response.error())); });
});
self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return; // datos: siempre de internet
  const versionado = u.searchParams.has("v");
  const revalida = q.cache === "no-cache" || q.cache === "reload";
  if (!versionado || revalida) { e.respondWith(internetPrimero(q, q.mode === "navigate" ? 4000 : 0)); return; }
  const red = fetch(q).then(r => guarda(q, r)); // la actualización en segundo plano se anuncia de forma síncrona (Safari es estricto)
  e.waitUntil(red.catch(() => {}));
  e.respondWith(caches.match(q).then(m => m || red));
});
