const CACHE = "pronosticos-v4136-previa2";
const SHELL = ["./", "index.html","identidad21.js?v=4133","alineaciones21.js?v=4133","cuotas41.js?v=4133","cuotas41-adapt.js?v=4133","cuotas41-seed.js?v=4133", "audit34.js?v=4136","pako_deflate.min.js","zip36.js?v=363","export36.js?v=4101","v41.js?v=4136","v41/colectivo41.json?v=4136","ajustes35.js","arbitros21.js?v=4134","arbitro21_semilla.json?v=4133","motores35.js?v=4133","motor38.js?v=386","nucleo37.js?v=4133","v39_modulos.js?v=4101","copas15.js?v=1530","v39app.js?v=4133","v39historico.js?v=3940", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("pronosticos-") && x !== CACHE).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return; // datos: siempre de internet
  // app: primero internet (para tener la última versión), si no hay conexión, la copia guardada
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
