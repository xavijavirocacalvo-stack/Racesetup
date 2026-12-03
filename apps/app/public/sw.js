/* RACESETUP service worker — estrategia conservadora:
 * - Recursos estáticos (/_next/static, fuentes, iconos): cache-first (son inmutables).
 * - Navegación: network-first; sin conexión se muestra la última versión cacheada o /offline.html.
 * - API y datos privados: NUNCA se cachean (evita mostrar datos de otra sesión en un dispositivo compartido).
 */
const VERSION = "rs-v1";
const STATIC = `${VERSION}-static`;
const PAGES = `${VERSION}-pages`;
const PRECACHE = ["/offline.html", "/icons/icon-192.png", "/icons/icon.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(STATIC).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || /\.(woff2?|svg|png)$/.test(url.pathname)) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) caches.open(STATIC).then((c) => c.put(req, res.clone()));
        return res;
      })),
    );
    return;
  }

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          // Solo se guardan páginas públicas (login, offline). Las privadas no se persisten.
          if (res.ok && ["/login", "/registro"].includes(url.pathname)) caches.open(PAGES).then((c) => c.put(req, res.clone()));
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("/offline.html"))),
    );
  }
});

// Al cerrar sesión la app pide borrar cachés de páginas.
self.addEventListener("message", (e) => {
  if (e.data === "logout") caches.delete(PAGES);
});
