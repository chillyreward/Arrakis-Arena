// Arrakis Arena service worker: pages and assets keep working offline once visited.
const VERSION = "arena-v6";
const SHELL = ["/", "/french", "/diary", "/drills", "/path/chess", "/school", "/school/scores", "/path", "/path/spanish", "/path/french", "/path/ml", "/path/robotics", "/path/codelab", "/games/reversi", "/games/sudoku", "/engines/reversi.wasm", "/engines/sudoku.wasm", "/engines/reversi.worker.js", "/roadmap", "/campaign", "/levels", "/body", "/mnemonics", "/install", "/library", "/manifest.webmanifest", "/icons/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === "navigate";
  e.respondWith(
    isPage
      // pages: network first so new deploys show up, cache when offline
      ? fetch(req).then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); return r; }).catch(() => caches.match(req).then((m) => m || caches.match("/")))
      // assets are fingerprinted: cache first
      : caches.match(req).then((m) => m || fetch(req).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return r; }))
  );
});
