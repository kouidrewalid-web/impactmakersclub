"use strict";
/* نادي صُنّاع الأثر – service worker: caches the app shell so the installed
   PWA opens fast and works offline. Bump CACHE_VERSION on every release. */
const CACHE_VERSION = "imc-v17";
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./config.js",
  "./app.js",
  "./logo.js",
  "./manifest.webmanifest",
  "./icon.svg",
  "./icon-maskable.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(self.location.origin)) return;
  // everyone-visible-v17: version.json is always network-only, never cached.
  if (new URL(req.url).pathname.endsWith("/version.json")) {
    event.respondWith(fetch(req, { cache: "no-store" }));
    return;
  }
  if (req.mode === "navigate") {
    // Network first for pages, fall back to the cached shell offline.
    event.respondWith(
      fetch(req).catch(() => caches.match("./index.html"))
    );
    return;
  }
  // everyone-visible-v17: network-first for code (app.js/styles/config/index)
  // so installed users receive updates immediately; cache fallback offline.
  if (/\/(app\.js|styles\.css|config\.js|index\.html)$/.test(new URL(req.url).pathname)) {
    event.respondWith(
      fetch(req).then(res => {
        if (res && res.ok) { const copy = res.clone();
          caches.open(CACHE_VERSION).then(cache => cache.put(req, copy)); }
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }
  // Cache first for other static assets, refreshing in the background.
  event.respondWith(
    caches.match(req).then(cached => {
      const network = fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then(cache => cache.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
