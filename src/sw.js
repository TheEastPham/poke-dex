// Offline reading. Pages: network first, saved copy when offline. Pictures: saved copy first.
var PAGES = 'dex-pages', PICS = 'dex-pics';
var IMG = 'https://raw.githubusercontent.com/PokeAPI/sprites/';

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

function keep(name, request, response) {
  if (response.ok) {
    var copy = response.clone();
    caches.open(name).then(function (c) { c.put(request, copy); });
  }
  return response;
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  if (req.url.indexOf(IMG) === 0) {
    e.respondWith(caches.match(req.url).then(function (hit) {
      return hit || fetch(req.url, { mode: 'cors' }).then(function (r) { return keep(PICS, req.url, r); });
    }));
  } else if (req.url.indexOf(self.registration.scope) === 0) {
    e.respondWith(fetch(req).then(function (r) { return keep(PAGES, req.url, r); }, function () {
      return caches.match(req.url).then(function (hit) { return hit || Response.error(); });
    }));
  }
});
