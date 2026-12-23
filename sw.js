// KHOEM-AI shell cache. Only same-origin GET of the app files below; never API calls, locations or other origins.
const V = "khoem-shell-v1", FILES = ["cai-scan.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"], SHELL = FILES.map(f => new URL(f, self.registration.scope).pathname);
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || !SHELL.includes(u.pathname)) return;
  e.respondWith(fetch(r).then(x => { if (x.ok) { const c = x.clone(); caches.open(V).then(k => k.put(r, c)); } return x; }).catch(() => caches.match(r)));
});
