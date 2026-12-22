/* Offline support. Every file is fetched fresh when online (3 s limit), and the last copy is used offline.
   Add new files served from public/ to ASSETS so they are saved on install; bump VERSION when ASSETS changes. */
const VERSION = "v2", CACHE = "recipe-book-" + VERSION, WAIT = 3000;
const ASSETS = ["./", "./manifest.webmanifest", "./mom-sambar-note.jpg", "./icons/icon.svg",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png", "./icons/favicon-32.png", "./vendor/supabase.js"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("recipe-book-") && k != CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method != "GET" || url.origin != location.origin) return;
  const nav = req.mode == "navigate", key = nav ? "./" : req;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(req);
    e.waitUntil(net.then(res => res.ok && !res.redirected && cache.put(key, res.clone())).catch(() => {}));
    const old = cache.match(key, { ignoreSearch: nav });
    const timeout = new Promise(r => setTimeout(r, WAIT));
    try {
      const first = await Promise.race([net, timeout.then(() => old)]);
      if (first) return first;
      return await net;
    } catch {
      return (await old) || (nav && (await cache.match("./"))) || Response.error();
    }
  })());
});
