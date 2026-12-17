const C = "mushaf-core-16", PAGES = "mushaf-pages", CORE = ["./", "index.html", "cover-tall.webp", "cover-book.webp", "cover-leather.webp", "cover-back-tall.webp", "cover-back-book.webp", "app.js", "i18n.js", "noto-naskh-arabic-arabic-400-normal.woff2", "noto-naskh-arabic-arabic-500-normal.woff2", "art.js", "meta.json", "shared.json", "uthmanic-hafs-v18.woff2", "alegreya-sans-latin-400-normal.woff2", "alegreya-sans-latin-500-normal.woff2", "alegreya-sans-latin-ext-400-normal.woff2", "alegreya-sans-latin-ext-500-normal.woff2", "manifest.json"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(CORE.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C && n !== PAGES).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(n => { if (n.ok) { const k = n.clone(); e.waitUntil(caches.open(e.request.url.includes("/q/") ? PAGES : C).then(c => c.put(e.request, k))); } return n; })));
});
