// Meditrax service worker — full offline support, push notifications, and a
// safe update path.
//
// Offline: the app shell (HTML, the JS/CSS bundles, self-hosted fonts, icons)
// is precached at install, so a cold launch with no network still boots. All
// user data already lives in IndexedDB, so with the shell cached the whole
// app — logging doses, the effects tracker, taper plans, the knowledge base,
// the vacation planner — works with the network off. Only genuinely remote
// features (the AI assistant) need connectivity, and they surface their own
// errors.
//
// Updates: this worker deliberately does NOT call skipWaiting() on install.
// A new version installs, precaches in the background, then waits; the page
// notices it waiting and offers a reload (see src/lib/swUpdate.js). Taking
// over mid-session would swap the assets under a running page, and silently
// discarding whatever the user was typing into a dose log is exactly the kind
// of "no issues" this is meant to avoid. If the prompt is ignored, the waiting
// worker activates on its own the next time the app is fully closed and
// reopened, which is standard PWA behavior.
const VERSION = "v5";
const PRECACHE = `meditrax-precache-${VERSION}`;
const RUNTIME = `meditrax-runtime-${VERSION}`;
const KEEP = [PRECACHE, RUNTIME];

// Shell entries that aren't in CRA's asset manifest.
const CORE = [
  "/",
  "/index.html",
  "/manifest.json",
  "/favicon-64-v2.png",
  "/icon-192-v2.png",
  "/icon-512-v2.png",
  "/icon-maskable-512-v2.png",
  "/apple-touch-icon-v2.png",
  "/badge-96-v2.png",
  "/spa-redirect.js",
  "/privacy.html",
  "/terms.html",
  "/disclaimer.html",
  "/legal.css",
  "/welcome.html",
  "/welcome.css",
  "/welcome.js",
  "/og-welcome.png",
  "/fonts/fraunces-latin-opsz-normal.woff2",
  "/fonts/fraunces-latin-ext-opsz-normal.woff2",
  "/fonts/manrope-latin-wght-normal.woff2",
  "/fonts/manrope-latin-ext-wght-normal.woff2",
];

// Static documents that must never fall through to the SPA shell.
// GitHub Pages pretty-URLs /welcome.html as /welcome.
const STATIC_DOCUMENTS = {
  "/welcome": "/welcome.html",
  "/welcome/": "/welcome.html",
  "/welcome.html": "/welcome.html",
  "/privacy": "/privacy.html",
  "/privacy.html": "/privacy.html",
  "/terms": "/terms.html",
  "/terms.html": "/terms.html",
  "/disclaimer": "/disclaimer.html",
  "/disclaimer.html": "/disclaimer.html",
};

function staticDocumentFor(pathname) {
  return STATIC_DOCUMENTS[pathname] || null;
}

// Requests that must always hit the network: caching these would make the
// app unable to notice its own updates.
function isNeverCached(pathname) {
  return pathname === "/sw.js" || pathname === "/asset-manifest.json";
}

async function precacheAll() {
  const cache = await caches.open(PRECACHE);
  const urls = new Set(CORE);
  // CRA writes every built file (content-hashed bundles + the self-hosted
  // font files) into asset-manifest.json, so the precache list stays correct
  // across builds with no build step of our own.
  try {
    const res = await fetch("/asset-manifest.json", { cache: "no-store" });
    if (res.ok) {
      const manifest = await res.json();
      for (const file of Object.values(manifest.files || {})) {
        // Source maps are dead weight in a phone's cache quota.
        if (typeof file === "string" && !file.endsWith(".map")) urls.add(file);
      }
    }
  } catch {
    // No manifest (dev server, or a fetch failure) — CORE alone still gives
    // a bootable shell, so this is not fatal.
  }
  // Individually rather than cache.addAll: one missing file would otherwise
  // reject the whole install and leave the user with no offline support at
  // all. A partial precache is strictly better than none.
  await Promise.all(
    [...urls].map(async (url) => {
      try {
        const res = await fetch(url, { cache: "no-store" });
        if (res && res.ok) await cache.put(url, res.clone());
      } catch { /* skip this entry */ }
    })
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(precacheAll());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => !KEEP.includes(k)).map((k) => caches.delete(k)));
    // Serve existing tabs immediately once this version is actually active
    // (it only becomes active after the user accepts the update, or after a
    // full app restart).
    await self.clients.claim();
  })());
});

// The page asks for this explicitly when the user accepts an update.
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

// Navigations: network-first so a fresh deploy's HTML (and its new hashed
// asset URLs) is picked up as soon as it exists; the precached shell answers
// when offline. Deep links on GitHub Pages resolve through 404.html, which is
// a copy of index.html — that response is returned as-is but deliberately not
// written over the cached shell, since it carries a 404 status.
async function handleNavigation(request) {
  let path = "/";
  try { path = new URL(request.url).pathname; } catch { /* keep default */ }
  const staticDoc = staticDocumentFor(path);

  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok) {
      const cache = await caches.open(PRECACHE);
      // Only the SPA shell should replace the cached index. Static legal
      // pages and the /welcome landing page are separate documents; writing
      // them over /index.html would break the offline app.
      if (path === "/" || path === "/index.html") cache.put("/index.html", fresh.clone());
      else if (staticDoc) cache.put(staticDoc, fresh.clone());
      else cache.put(request, fresh.clone());
    }
    return fresh;
  } catch {
    const cache = await caches.open(PRECACHE);
    if (staticDoc) {
      const page = (await cache.match(staticDoc)) || (await cache.match(request));
      if (page) return page;
      return new Response("<h1>Offline</h1><p>Reopen once you have a connection.</p>", {
        status: 503, headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }
    const shell = (await cache.match("/index.html")) || (await cache.match("/"));
    if (shell) return shell;
    return new Response("<h1>Offline</h1><p>Reopen once you have a connection.</p>", {
      status: 503, headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }
}

// Content-hashed build output is immutable: a changed file gets a changed
// URL, so the cache can never go stale here.
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const res = await fetch(request);
  if (res && res.ok && res.type === "basic") {
    const cache = await caches.open(RUNTIME);
    cache.put(request, res.clone());
  }
  return res;
}

// Everything else same-origin (icons, the web manifest): serve what we have
// instantly, refresh in the background for next time.
async function staleWhileRevalidate(request, event) {
  const cache = await caches.open(RUNTIME);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((res) => {
      if (res && res.ok && res.type === "basic") cache.put(request, res.clone());
      return res;
    })
    .catch(() => null);
  if (cached) {
    // Keep the background refresh alive past the response.
    if (event) event.waitUntil(network);
    return cached;
  }
  const res = await network;
  return res || (await caches.match(request)) || Response.error();
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  let url;
  try { url = new URL(request.url); } catch { return; }

  // Cross-origin (the OpenRouter API, anything else) is never intercepted —
  // the assistant must always talk to the live network, and caching another
  // origin's responses is not this worker's business.
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  if (isNeverCached(url.pathname)) return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(request));
    return;
  }
  if (url.pathname.startsWith("/static/")) {
    event.respondWith(cacheFirst(request));
    return;
  }
  event.respondWith(staleWhileRevalidate(request, event));
});

self.addEventListener("push", (event) => {
  let data = { title: "Meditrax", body: "Time for your medication" };
  try { if (event.data) data = { ...data, ...event.data.json() }; } catch { /* keep defaults */ }
  const options = {
    body: data.body,
    icon: data.icon || "/icon-192-v2.png",
    badge: data.badge || "/badge-96-v2.png",
    tag: data.tag || "meditrax",
    vibrate: [80, 40, 80],
    data: { url: data.url || "/" },
    actions: data.actions || [],
  };
  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ("focus" in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(target);
    })
  );
});
