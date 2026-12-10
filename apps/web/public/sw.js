/* Àlọ́ service worker: keeps the app's files, and the books you download,
   available offline. Pages always try the network first, so you see the newest
   version when online; downloaded books open from the device when you're not. */
const STATIC = "alo-static-v1";
const BOOKS = "alo-books-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

const offlinePage = () =>
  new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Offline · Àlọ́</title><style>body{margin:0;font:16px/1.5 system-ui,sans-serif;background:#FBF8F3;color:#16151F;display:grid;place-items:center;min-height:100vh;padding:24px}
@media(prefers-color-scheme:dark){body{background:#121124;color:#F3EFE6}}main{max-width:26em}h1{font:600 26px/1.2 Georgia,serif;margin:0 0 8px}a{color:#B9472F;font-weight:600}</style>
<main><h1>You're offline</h1><p>This page isn't downloaded. Books you've downloaded still open: find them in <a href="/library">Library</a>.</p></main></html>`,
    { headers: { "content-type": "text/html; charset=utf-8" } },
  );

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Built files never change at the same address: cache first.
  if (url.pathname.startsWith("/_next/static/") || /\.(woff2?|png|svg|ico)$/.test(url.pathname)) {
    event.respondWith(
      caches.open(STATIC).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      }),
    );
    return;
  }

  // Pages: network first; keep downloaded pages fresh; fall back to the download.
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req);
          const books = await caches.open(BOOKS);
          if (res.ok && (await books.match(url.pathname))) books.put(url.pathname, res.clone());
          return res;
        } catch {
          return (await caches.match(url.pathname, { ignoreSearch: true })) || offlinePage();
        }
      })(),
    );
  }
});
