// IMPORTANT: change this version number every time you update the app files on GitHub.
// The browser only notices a new version of the app when this file changes.
var CACHE = "raf-time-v26";
// Saved map areas and recently seen map squares. These names stay the same so app updates keep them.
var OFFLINE = "raf-offline-v1", SEEN = "raf-seen-v1", SEEN_MAX = 1500, puts = 0;
var FILES = ["./", "index.html", "leaflet.js", "leaflet.css", "borders.json", "aircraft-types.json", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];

self.addEventListener("install", function (e) {
  // Fetch fresh copies (bypass the browser's HTTP cache) and save them for offline use.
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(FILES.map(function (f) {
      return fetch(new Request(f, { cache: "reload" })).then(function (res) {
        if (!res.ok) throw new Error(f + " " + res.status);
        return c.put(f, res);
      });
    }));
  }));
  // No skipWaiting here: the new version waits until the user taps "Update now".
});

self.addEventListener("message", function (e) {
  if (e.data === "SKIP_WAITING") self.skipWaiting();
  if (e.data === "GET_VERSION" && e.source) e.source.postMessage({ version: CACHE.replace("raf-time-", "") });
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE && k !== OFFLINE && k !== SEEN; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Saved copy first (works with no signal). Anything not saved is fetched from the network.
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  // USGS map and terrain squares: saved copy first, and keep the ones that were looked at.
  if (/^https:\/\/(basemap\.nationalmap\.gov\/arcgis\/rest\/services\/USGSTopo|s3\.amazonaws\.com\/elevation-tiles-prod)\//.test(e.request.url)) {
    if (e.request.destination === "image") e.respondWith(tile(e.request));
    return;
  }
  // Other maps come from other servers that aren't open to offline copies: let the browser fetch those directly.
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
      return hit || fetch(e.request).catch(function () { return caches.match("index.html"); });
    })
  );
});

function tile(req) {
  return caches.match(req.url, { ignoreVary: true }).then(function (hit) {
    if (hit) return hit;
    return fetch(req.url, { credentials: "omit" }).then(function (res) {
      if (res.ok) {
        var copy = res.clone();
        caches.open(SEEN).then(function (c) {
          return c.put(req.url, copy).then(function () {
            if (++puts % 100) return;
            return c.keys().then(function (k) { return Promise.all(k.slice(0, Math.max(0, k.length - SEEN_MAX)).map(function (x) { return c.delete(x); })); });
          });
        }).catch(function () {});
      }
      return res;
    }, function () { return fetch(req); });
  });
}
