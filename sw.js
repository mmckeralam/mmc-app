/* MMC Keralam app – keeps the app files on the phone so it opens without network. Version fe8bb1d216 */
var CACHE = 'mmc-shell-3fb0878e3c';
var FILES = ['./', './index.html', './config.js', './gas-shim.js', './portal.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE && k !== 'mmc-portal'; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;                       // portal requests (POST) always go to the network
  if (u.origin === location.origin) {                           // app files: network first, the phone copy when offline
    e.respondWith(fetch(e.request).then(function (r) { var c = r.clone(); caches.open(CACHE).then(function (x) { x.put(e.request, c); }); return r; })
      .catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('./index.html'); }); }));
  } else if (/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.test(u.host)) {   // fonts and libraries: keep a copy
    e.respondWith(caches.match(e.request).then(function (r) { return r || fetch(e.request).then(function (n) { var c = n.clone(); caches.open(CACHE).then(function (x) { x.put(e.request, c); }); return n; }); }));
  }
});
