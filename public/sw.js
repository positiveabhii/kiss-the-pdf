/*
 * KissThePDF service worker: installable app + offline use of the local tools.
 *
 * Strategy by request type (anything not listed goes straight to the network
 * and is never touched by this file):
 *
 *   Page navigations (HTML)   network-first, the fresh copy replaces the cached
 *                             one; offline falls back to the cached page for
 *                             that path, then to a built-in offline page.
 *   /_next/static/*           cache-first. These files are content-hashed and
 *                             immutable, so a cached copy can never be stale.
 *   /vendor/*                 stale-while-revalidate (not hashed).
 *   /fonts/*                  stale-while-revalidate, including fonts that tools
 *                             fetch() to embed in a PDF (those have no "font"
 *                             request destination, so the rule below misses them).
 *   other same-origin images, stale-while-revalidate, small bounded cache.
 *   fonts, styles, scripts
 *
 * Never cached or intercepted: non-GET, range requests, other origins
 * (analytics, AI providers), /api/*, and React Server Component payloads
 * (the RSC header / ?_rsc=). When an RSC fetch fails offline the App Router
 * falls back to a full page navigation, which is served from the page cache
 * together with the exact hashed assets that page was built with. That keeps
 * every offline page self-consistent, with no way to mix two deploys.
 *
 * Bump VERSION only when the caching logic changes in a way that makes old
 * entries unusable. Old caches are deleted on activate.
 */

const VERSION = "v1";
const PREFIX = "ktp-";
const PAGES = `${PREFIX}pages-${VERSION}`;
const STATIC = `${PREFIX}static-${VERSION}`;
const VENDOR = `${PREFIX}vendor-${VERSION}`;
const RUNTIME = `${PREFIX}runtime-${VERSION}`;
const FONTS = `${PREFIX}fonts-${VERSION}`;
const CURRENT = [PAGES, STATIC, VENDOR, RUNTIME, FONTS];

/** Oldest entries are dropped first; hashed files of old deploys go before current ones. */
// PAGES must hold every tool and preset page: "Make all tools available offline" saves about 750.
const LIMITS = { [PAGES]: 1000, [STATIC]: 1500, [VENDOR]: 60, [RUNTIME]: 80, [FONTS]: 300 };

const MATCH = { ignoreVary: true };
const MATCH_PATH = { ignoreVary: true, ignoreSearch: true };
const RUNTIME_DESTINATIONS = ["image", "font", "style", "script", "worker", "manifest"];

// ---------------------------------------------------------------- lifecycle

self.addEventListener("install", (event) => {
  // Best effort: a failure here must never block installation. No
  // skipWaiting(): an update waits until the user accepts it in the page.
  event.waitUntil(cacheUrl("/tools").catch(() => undefined));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n.startsWith(PREFIX) && !CURRENT.includes(n)).map((n) => caches.delete(n)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || typeof data !== "object") return;

  if (data.type === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }

  // Cache one URL and report back (used by "Make all tools available offline").
  if (data.type === "PRECACHE" && typeof data.url === "string") {
    const port = event.ports && event.ports[0];
    event.waitUntil(
      cacheUrl(data.url, { refresh: data.refresh === true }).then(
        (result) => port && port.postMessage(result),
        (error) => port && port.postMessage({ ok: false, error: String((error && error.message) || error) })
      )
    );
    return;
  }

  // Cache what a page loaded before this worker controlled it.
  if (data.type === "CACHE_URLS" && Array.isArray(data.urls)) {
    event.waitUntil(
      (async () => {
        for (const url of data.urls.slice(0, 300)) {
          if (typeof url === "string") await cacheUrl(url).catch(() => undefined);
        }
      })()
    );
  }
});

// -------------------------------------------------------------------- fetch

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  if (request.headers.has("range")) return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (kindOf(url) === "skip") return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(request, url));
    return;
  }

  if (isServerComponentRequest(request, url)) return;

  const kind = kindOf(url);
  if (kind === "static") {
    event.respondWith(cacheFirst(request));
  } else if (kind === "vendor") {
    event.respondWith(staleWhileRevalidate(event, request, VENDOR));
  } else if (kind === "fonts") {
    event.respondWith(staleWhileRevalidate(event, request, FONTS));
  } else if (kind !== "next-internal" && RUNTIME_DESTINATIONS.includes(request.destination)) {
    event.respondWith(staleWhileRevalidate(event, request, RUNTIME));
  }
});

/** "skip" | "static" | "vendor" | "fonts" | "next-internal" | "other" */
function kindOf(url) {
  const path = url.pathname;
  if (path.startsWith("/api/") || path === "/sw.js" || path === "/precache-manifest.json") return "skip";
  if (path.startsWith("/_next/static/")) return "static";
  if (path.startsWith("/_next/")) return "next-internal";
  if (path.startsWith("/vendor/")) return "vendor";
  if (path.startsWith("/fonts/")) return "fonts";
  return "other";
}

function isServerComponentRequest(request, url) {
  const h = request.headers;
  return url.searchParams.has("_rsc") || h.has("rsc") || h.has("next-router-prefetch") || h.has("next-router-state-tree") || h.has("next-action");
}

function isHtml(response) {
  return (response.headers.get("content-type") || "").includes("text/html");
}

/** Only complete, same-origin, successful responses are ever stored. */
function isStorable(response) {
  return response.status === 200 && response.type === "basic";
}

function pageKey(url) {
  return url.origin + url.pathname;
}

async function handleNavigation(request, url) {
  try {
    const response = await fetch(request);
    // Redirected responses cannot be replayed for a navigation, so skip them.
    if (isStorable(response) && isHtml(response) && !response.redirected) {
      const copy = response.clone();
      put(PAGES, pageKey(url), copy);
    }
    return response;
  } catch {
    const cache = await caches.open(PAGES);
    const cached = await cache.match(pageKey(url), MATCH);
    if (cached) return cached;
    return offlinePage();
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC);
  const cached = await cache.match(request, MATCH_PATH);
  if (cached) return cached;
  const response = await fetch(request);
  // A hashed asset answered with HTML is an error page: never keep it.
  if (isStorable(response) && !isHtml(response)) put(STATIC, request.url, response.clone());
  return response;
}

async function staleWhileRevalidate(event, request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, MATCH);
  const refreshed = fetch(request).then((response) => {
    if (isStorable(response) && !isHtml(response)) return put(cacheName, request.url, response.clone()).then(() => response);
    return response;
  });
  if (cached) {
    event.waitUntil(refreshed.catch(() => undefined));
    return cached;
  }
  return refreshed;
}

// ------------------------------------------------------------ cache writing

const putCounts = {};

async function put(cacheName, key, response) {
  try {
    const cache = await caches.open(cacheName);
    await cache.put(key, response);
    putCounts[cacheName] = (putCounts[cacheName] || 0) + 1;
    if (putCounts[cacheName] % 25 === 0) await trim(cacheName);
  } catch {
    // Storage full or an uncacheable response: the network copy was still served.
  }
}

async function trim(cacheName) {
  const limit = LIMITS[cacheName];
  if (!limit) return;
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - limit; i++) await cache.delete(keys[i]);
}

/**
 * Fetch and store one same-origin URL in the cache it belongs to.
 * Pages also report the hashed assets they reference so the caller can
 * cache those too. `refresh` re-downloads pages and vendor files that are
 * already cached (hashed assets never need it).
 */
async function cacheUrl(input, options) {
  const refresh = Boolean(options && options.refresh);
  const url = new URL(input, self.location.origin);
  if (url.origin !== self.location.origin) return { ok: false, error: "cross-origin" };
  url.hash = "";
  const kind = kindOf(url);
  if (kind === "skip" || kind === "next-internal") return { ok: false, error: "not cacheable" };

  if (kind === "static") {
    const cache = await caches.open(STATIC);
    if (await cache.match(url.href, MATCH_PATH)) return { ok: true, cached: true };
    const response = await fetch(url.href, { credentials: "same-origin" });
    if (!isStorable(response) || isHtml(response)) return { ok: false, status: response.status };
    await cache.put(url.href, response);
    return { ok: true };
  }

  const looksLikeFile = /\.[a-z0-9]{2,5}$/i.test(url.pathname);
  if (kind === "vendor" || kind === "fonts" || looksLikeFile) {
    const cacheName = kind === "vendor" ? VENDOR : kind === "fonts" ? FONTS : RUNTIME;
    const cache = await caches.open(cacheName);
    if (!refresh && (await cache.match(url.href, MATCH))) return { ok: true, cached: true };
    const response = await fetch(url.href, { credentials: "same-origin", cache: "no-cache" });
    if (!isStorable(response) || isHtml(response)) return { ok: false, status: response.status };
    await cache.put(url.href, response);
    return { ok: true };
  }

  // A page.
  const cache = await caches.open(PAGES);
  const key = pageKey(url);
  if (!refresh) {
    const existing = await cache.match(key, MATCH);
    if (existing) return { ok: true, cached: true, assets: assetsIn(await existing.text()) };
  }
  const response = await fetch(key, { credentials: "same-origin", cache: "no-cache", headers: { accept: "text/html" } });
  if (!isStorable(response) || !isHtml(response) || response.redirected) return { ok: false, status: response.status };
  const html = await response.clone().text();
  await cache.put(key, response);
  return { ok: true, assets: assetsIn(html) };
}

function assetsIn(html) {
  const found = html.match(/\/_next\/static\/[^"'\\\s<>()]+/g) || [];
  return Array.from(new Set(found));
}

// ------------------------------------------------------------- offline page

function offlinePage() {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#fffbf2">
<title>Offline | KissThePDF</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #fffbf2; color: #15112e; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
  main { max-width: 26rem; margin: 1.5rem; padding: 1.75rem; background: #fff; border: 2px solid #15112e; border-radius: 16px; box-shadow: 4px 4px 0 0 #15112e; }
  h1 { margin: 0 0 .5rem; font-size: 1.5rem; line-height: 1.15; }
  p { margin: 0 0 1rem; font-size: .9rem; line-height: 1.55; color: #3b3660; }
  .row { display: flex; flex-wrap: wrap; gap: .6rem; }
  a, button { display: inline-flex; align-items: center; padding: .55rem 1rem; border: 2px solid #15112e; border-radius: 999px; font: inherit; font-size: .85rem; font-weight: 700; color: #15112e; background: #ffd45c; text-decoration: none; cursor: pointer; box-shadow: 2px 2px 0 0 #15112e; }
  button { background: #5b3df5; color: #fff; }
</style>
</head>
<body>
<main>
  <h1>You're offline</h1>
  <p>This page hasn't been saved on this device yet. Pages and tools you have opened before, or saved with "Make all tools available offline", still work without a connection.</p>
  <div class="row">
    <button type="button" onclick="location.reload()">Try again</button>
    <a href="/tools">Open the tool directory</a>
  </div>
</main>
<script>addEventListener("online", function () { location.reload(); });</script>
</body>
</html>`;
  return new Response(html, { status: 503, statusText: "Offline", headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}
