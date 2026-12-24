/* Yosemite Winter Run — service worker: offline app shell + map tiles */
var VERSION = "yose-v3";

var CORE = [
  "./", "index.html", "css/styles.css", "js/app.js", "manifest.webmanifest", "icon.svg",
  "images/tunnel-view.jpg", "images/yosemite-falls.jpg", "images/lower-yosemite-fall.jpg",
  "images/mirror-lake.jpg", "images/half-dome.jpg", "images/valley-winter.jpg",
  "images/bridalveil.jpg", "images/chapel.jpg", "images/vernal-fall.jpg", "images/el-capitan.jpg"
];
var CDN = [
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css",
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      return c.addAll(CORE).then(function () {
        return Promise.all(CDN.map(function (u) {
          return fetch(u, { mode: "no-cors" }).then(function (r) { return c.put(u, r); }).catch(function () {});
        }));
      });
    }).then(function () { self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { self.clients.claim(); })
  );
});

function isTile(u) { return u.indexOf("tile.openstreetmap.org") > -1; }
function isCdn(u) { return u.indexOf("cdnjs.cloudflare.com") > -1; }

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = req.url;

  if (isTile(url) || isCdn(url)) {
    e.respondWith(
      caches.open(VERSION).then(function (c) {
        return c.match(req).then(function (hit) {
          if (hit) return hit;
          return fetch(req).then(function (res) { c.put(req, res.clone()); return res; })
            .catch(function () {
              return fetch(req, { mode: "no-cors" }).then(function (res) { c.put(req, res.clone()); return res; });
            });
        });
      })
    );
    return;
  }

  // same-origin: network-first (always get latest when online), cache fallback offline
  e.respondWith(
    fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(VERSION).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        return hit || (req.mode === "navigate" ? caches.match("index.html") : undefined);
      });
    })
  );
});

/* ---- Prefetch map tiles for the Yosemite region on demand ---- */
function lon2tile(lon, z) { return Math.floor((lon + 180) / 360 * Math.pow(2, z)); }
function lat2tile(lat, z) { var r = lat * Math.PI / 180; return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * Math.pow(2, z)); }
function tilesFor(b, z, out) {
  var x0 = lon2tile(b.w, z), x1 = lon2tile(b.e, z), y0 = lat2tile(b.n, z), y1 = lat2tile(b.s, z);
  for (var x = x0; x <= x1; x++) for (var y = y0; y <= y1; y++) out.push("https://tile.openstreetmap.org/" + z + "/" + x + "/" + y + ".png");
}

self.addEventListener("message", function (e) {
  if (!e.data || e.data.type !== "PREFETCH") return;
  var wide = { n: 37.80, s: 37.28, w: -119.76, e: -119.48 };   // Oakhurst corridor -> Valley
  var valley = { n: 37.785, s: 37.685, w: -119.74, e: -119.49 }; // Valley close-up
  var urls = [];
  [10, 11, 12].forEach(function (z) { tilesFor(wide, z, urls); });
  [13, 14].forEach(function (z) { tilesFor(valley, z, urls); });
  urls = urls.filter(function (v, i, a) { return a.indexOf(v) === i; });

  var client = (e.ports && e.ports[0]) ? e.ports[0] : e.source;
  var total = urls.length, done = 0, i = 0, CONC = 4;
  caches.open(VERSION).then(function (c) {
    function next() {
      if (i >= urls.length) return Promise.resolve();
      var u = urls[i++];
      return c.match(u).then(function (hit) {
        if (hit) return;
        return fetch(u, { mode: "no-cors" }).then(function (r) { return c.put(u, r); }).catch(function () {});
      }).then(function () {
        done++;
        if (client) client.postMessage({ type: "PREFETCH_PROGRESS", done: done, total: total });
        return next();
      });
    }
    var runners = [];
    for (var k = 0; k < CONC; k++) runners.push(next());
    return Promise.all(runners);
  }).then(function () {
    if (client) client.postMessage({ type: "PREFETCH_DONE", total: total });
  });
});
