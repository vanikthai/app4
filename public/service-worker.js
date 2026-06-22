// ================================
// 📄 /app4/sw.js
// ================================

const CACHE_NAME = "app4-cache-v1";

// ❗ ต้องเป็น path ของ /app4 เท่านั้น
const urlsToCache = [
  "/app4/",
  "/app4/offline.html",
  "/app4/app4/manifest.json",
  "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"
];

// 🛠 Install
self.addEventListener("install", (event) => {
  console.log("🛠 Installing SW (app4)...");
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      for (const url of urlsToCache) {
        try {
          const res = await fetch(url, { cache: "no-store" });
          if (res.ok) await cache.put(url, res.clone());
        } catch (err) {
          console.warn("Skip:", url);
        }
      }
    })()
  );
  self.skipWaiting();
});

// 🔁 Activate
self.addEventListener("activate", (event) => {
  console.log("✅ SW activated (app4)");
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(
        names.map((n) => {
          // ❗ ลบเฉพาะ cache ของ app4 version เก่า
          if (n.startsWith("app4-") && n !== CACHE_NAME) {
            return caches.delete(n);
          }
        })
      )
    )
  );
  self.clients.claim();
});

// ⚡ Fetch
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // ❗ ให้ SW ทำงานเฉพาะ /app4 เท่านั้น
  if (!url.pathname.startsWith("/app4/")) {
    return;
  }

  event.respondWith(
    (async () => {
      try {
        const networkResponse = await fetch(event.request);

        // cache เฉพาะ GET
        if (event.request.method === "GET") {
          const cache = await caches.open(CACHE_NAME);
          cache.put(event.request, networkResponse.clone());
        }

        return networkResponse;
      } catch (err) {
        const cached = await caches.match(event.request);
        if (cached) return cached;

        // fallback
        if (event.request.mode === "navigate") {
          return await caches.match("/app4/offline.html");
        }

        return new Response("Offline", { status: 503 });
      }
    })()
  );
});