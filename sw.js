"use strict";
// Keeps a copy of the game so an installed game opens with no internet. With internet the newest files always win.
// A new game file must be added to FILES.
const CACHE = "phlov-phnom-1", FILES = ["./", "index.html", "style.css", "manifest.webmanifest",
  "fonts/kantumruypro.woff2", "fonts/moul.woff2", "vendor/three.min.js", "vendor/peerjs.min.js",
  ...["util", "shapes", "people", "road", "car", "world", "garage", "drivers", "vehicles", "finish", "car-truck", "car-jeep", "car-sport", "car-tuktuk", "car-bus", "car-moto", "sound", "market", "game", "menu", "net", "online", "install", "selftest"].map(n => `js/${n}.js`),
  ...["mountain", "desert", "forest", "beach", "snow", "city", "rice"].map(n => `thumbs/${n}.jpg`),
  ...["icon-192", "icon-512", "maskable-512", "apple-touch-icon"].map(n => `icons/${n}.png`)];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(k => k.startsWith("phlov-phnom-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url); if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const fresh = fetch(e.request, { cache: "no-cache" }).then(async r => { if (r.ok) await (await caches.open(CACHE)).put(url.origin + url.pathname, r.clone()); return r; });
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  // a server error, no answer, or 4 seconds of silence falls back to the saved copy (the error itself is shown only if there is none)
  e.respondWith(Promise.race([fresh.then(r => r.ok ? r : Promise.reject(r)), new Promise((_, no) => setTimeout(no, 4000))]).catch(async () => await saved() || fresh));
  e.waitUntil(fresh.catch(() => { }));
});
