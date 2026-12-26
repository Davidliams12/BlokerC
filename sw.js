const CACHE = "blokerc-v2";
const FILES = [
  "./",
  "./index.html",
  "./blokerC.css",
  "./blokerC.js",
  "./manifest.json",
  "./sw.js",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(async cache => {
      for (const file of FILES) {
        try {
          await cache.add(new Request(file, { cache: "reload" }));
          console.log("[BlokerC] Cached:", file);
        } catch (err) {
          console.log("[BlokerC] Cache failed:", file, err);
        }
      }
    }).then(() => self.skipWaiting())
  );
});

// 2. ACTIVATE - Delete old cache, take control immediately
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE)
            .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// 3. FETCH - Cache first, network update for back
self.addEventListener("fetch", event => {
  const request = event.request;

  // Only handle GET, ignore WhatsApp / external POST etc
  if (request.method !== "GET") return;

  // Page navigation: index.html offline fallback
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put("./index.html", copy));
          return response;
        })
        .catch(async () => {
          return (await caches.match("./index.html")) ||
                 (await caches.match("./"));
        })
    );
    return;
  }

  // Other files: CSS, JS, icons, manifest
  event.respondWith(
    caches.match(request).then(cached => {
      const network = fetch(request)
        .then(response => {
          // Save successful response for next offline use
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE).then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached); // No data: use cache

      // If cache dey, show am sharp sharp, update for back
      // If cache no dey, wait network
      return cached || network;
    })
  );
});

// 4. MESSAGE - Force update from app if needed
self.addEventListener("message", event => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

