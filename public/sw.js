// Solo muestra un aviso cuando no hay conexión. No guarda páginas, respuestas ni nada del panel.
const CACHE = "encuestas-cdu-1";
const AVISO = "/sin-conexion.html";

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.add(new Request(AVISO, { cache: "reload" }))));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  if (e.request.mode === "navigate" && e.request.method === "GET") e.respondWith(fetch(e.request).catch(() => caches.match(AVISO)));
});
