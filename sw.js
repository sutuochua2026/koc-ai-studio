/* KOC AI Studio Pro: chạy được khi mất mạng. Đổi số phiên bản ở CACHE mỗi lần cập nhật. */
const CACHE = "koc-ai-studio-2.0.0";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
function keep(req, res){ const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)); return res; }
self.addEventListener("fetch", e => {
  const r = e.request; if(r.method !== "GET") return;
  const u = new URL(r.url);
  if(u.origin === self.location.origin){
    if(r.mode === "navigate"){
      e.respondWith(fetch(r).then(res => keep("./index.html", res)).catch(() => caches.match("./index.html")));
      return;
    }
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => keep(r, res))));
    return;
  }
  if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => keep(r, res))));
  }
});
