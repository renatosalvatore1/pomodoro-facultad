/* Meditación: funciona sin internet.
   - La app (página, íconos, campana) se guarda al instalar y se actualiza en segundo plano.
   - Los audios de las meditaciones los guarda la app misma (caché "meditacion-audios-v1") cuando se escuchan o se piden. */
const APP = "meditacion-app-v1";
const BASE = ["/meditacion", "/meditacion/manifest.webmanifest", "/meditacion/icon-192.png", "/meditacion/audios/silencio.mp3",
  ...[15, 30, 45, 60, 80, 100].map((n) => `/meditacion/audios/campana-${n}.mp3`),
  ...["ambar", "lavanda", "salvia", "rosa", "azul"].map((n) => `/meditacion/luz-${n}.png`)];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(APP).then((c) => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("meditacion-app") && k !== APP).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  // Audios de meditaciones: los maneja la página (con rangos); no se tocan acá
  if (u.origin === location.origin && u.pathname.startsWith("/meditacion/audios/") && !/campana-|silencio\.mp3/.test(u.pathname)) return;
  // La página: primero internet (para tener la última versión), si no hay, la guardada
  if (r.mode === "navigate" && u.pathname.startsWith("/meditacion")) {
    e.respondWith(fetch(r).then((res) => { const c = res.clone(); caches.open(APP).then((k) => k.put("/meditacion", c)); return res; }).catch(() => caches.match("/meditacion")));
    return;
  }
  // Fuentes y archivos propios: primero lo guardado, y se actualiza en segundo plano
  if ((u.origin === location.origin && u.pathname.startsWith("/meditacion/")) || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(APP).then((c) => c.match(r).then((hit) => {
      const red = fetch(r).then((res) => { if (res.ok || res.type === "opaque") c.put(r, res.clone()); return res; }).catch(() => hit);
      return hit || red;
    })));
  }
});
