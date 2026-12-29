// Service worker Chubbysstrey: selalu ambil versi terbaru dari internet dulu,
// dan hanya pakai salinan tersimpan kalau sedang offline.
var V = "chubbystrey-v1";
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(["icon-192.png", "icon-512.png", "manifest.webmanifest"]); }).catch(function () {}));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET") return;
  var u = new URL(r.url);
  if (u.origin !== location.origin) return;       // GitHub API, font Google, dll: biarkan langsung
  if (/\.mp3$/i.test(u.pathname)) return;         // musik: biarkan langsung (butuh range request)
  var key = u.origin + u.pathname;                 // abaikan ?v=... supaya penyimpanan tidak menumpuk
  e.respondWith(
    fetch(r).then(function (res) {
      if (res && res.status === 200) { var copy = res.clone(); caches.open(V).then(function (c) { c.put(key, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(key).then(function (m) {
        return m || (r.mode === "navigate" ? caches.match(u.origin + "/") : undefined) || Response.error();
      });
    })
  );
});
