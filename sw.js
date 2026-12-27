const CACHE_NAME = "ofensiva-v1";
const FILES = ["/Ofensiva/", "/Ofensiva/index.html", "/Ofensiva/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("ofensiva-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  // A consulta de hora online e outros endereços passam direto pela rede
  if (request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith("/Ofensiva/")) return;

  event.respondWith(
    caches.match(request, { cacheName: CACHE_NAME, ignoreSearch: true })
      .then((cached) => cached || fetch(request))
      .catch(() => caches.match("/Ofensiva/index.html", { cacheName: CACHE_NAME }))
  );
});
