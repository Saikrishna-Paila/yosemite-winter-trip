/* Self-destructing service worker: the offline feature was removed.
   This replaces the old worker, clears its caches, unregisters itself,
   and reloads open pages so everyone gets fresh files from the network. */
self.addEventListener("install", function () { self.skipWaiting(); });

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) { return Promise.all(keys.map(function (k) { return caches.delete(k); })); })
      .then(function () { return self.registration.unregister(); })
      .then(function () { return self.clients.matchAll({ type: "window" }); })
      .then(function (clients) { clients.forEach(function (c) { try { c.navigate(c.url); } catch (e) {} }); })
  );
});
/* No fetch handler: the browser goes straight to the network for everything. */
