// IMPORTANT: change this version number every time you update the app files on GitHub.
// The browser only notices a new version of the app when this file changes.
var CACHE = "raf-time-v21";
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
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Saved copy first (works with no signal). Anything not saved is fetched from the network.
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  // Map tiles and terrain come from other servers: let the browser fetch those directly.
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
      return hit || fetch(e.request).catch(function () { return caches.match("index.html"); });
    })
  );
});
