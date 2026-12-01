/* Garde l'appli sur le téléphone : elle s'ouvre sans réseau, et se met à jour en silence quand il y en a. */
const C = "ma-journee-v62", FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  if (u.hostname === "api.github.com" || u.pathname.startsWith("/mock/") || u.pathname.endsWith("app-new.json")) return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(x => { const y = x.clone(); caches.open(C).then(c => c.put("index.html", y)); return x; }).catch(() => caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(r).then(h => h || fetch(r).then(x => {
    if (u.origin === location.origin || /(fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net)$/.test(u.hostname)) { const y = x.clone(); caches.open(C).then(c => c.put(r, y)); }
    return x;
  })));
});
/* v92 : toucher la notification du minuteur rouvre l'appli ; ses boutons +30 s et Passer agissent sans l'ouvrir */
self.addEventListener("notificationclick", e => {
  const a = e.action || "";
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    if (a.indexOf("apex-") === 0) { cs.forEach(c => c.postMessage({ apex: a.slice(5) })); return; }
    for (const c of cs) if ("focus" in c) return c.focus();
    return self.clients.openWindow("./");
  }));
});
