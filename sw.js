const scope = self.registration.scope;
const prefix = "nrp-review:" + scope + ":";
const CACHE = prefix + "v5";
const FILES = ["./", "./index.html", "./assets/app.js", "./assets/app.css", "./manifest.webmanifest", "./assets/tsn-nrp-2026-01-1.jpg", "./assets/tsn-nrp-2026-01-2.jpg"]
  .map((file) => new URL(file, scope).href);

// GitHub Pages lets browsers reuse files for 10 minutes. Always revalidate with the server
// so a new deploy is not hidden behind an older copy; fall back to the cache when offline.
async function fresh(key) {
  return fetch(key, { cache: "no-cache" });
}

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map(async (key) => {
    const response = await fresh(key);
    if (!response.ok) throw new Error(key);
    await c.put(key, response);
  }))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys
    .filter((key) => key.startsWith(prefix) && key !== CACHE)
    .map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  url.search = "";
  if (e.request.method !== "GET" || !FILES.includes(url.href)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fresh(url.href);
      if (response.ok && !response.redirected) {
        await cache.put(url.href, response.clone()).catch(() => {});
      }
      return response;
    } catch {
      const saved = await cache.match(url.href);
      if (saved) return saved;
      if (e.request.mode === "navigate") {
        return (await cache.match(FILES[1])) || Response.error();
      }
      return Response.error();
    }
  })());
});
