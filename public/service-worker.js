// Cache only explicit public app-shell files and same-origin Vite build assets.
// Never intercept API requests, authentication, arbitrary navigation or signed URLs.
const CACHE_NAME = "accessflow-v57-public-shell";
const root = new URL(self.registration.scope);
const shell = ["", "manifest.webmanifest"].map(path => new URL(path, root).href);
function isPublicAsset(request) {
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== root.origin ||
      url.search || request.headers.has("authorization")) return false;
  return shell.includes(url.href) ||
    (url.pathname.startsWith(new URL("assets/", root).pathname) &&
     /\.(?:js|css|woff2|png|svg|webp|ico)$/.test(url.pathname));
}
self.addEventListener("install", event => {
  // Avoid prefetching pages that may contain user-specific responses.
  event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith("accessflow-") && key !== CACHE_NAME)
      .map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if (!isPublicAsset(event.request)) return;
  event.respondWith(fetch(event.request).then(async response => {
    const control = response.headers.get("cache-control") || "";
    if (response.ok && response.type === "basic" && !response.redirected &&
        !/\b(?:private|no-store|no-cache)\b/i.test(control)) {
      try {
        const copy = response.clone();
        await (await caches.open(CACHE_NAME)).put(event.request, copy);
      } catch { /* Cache failure must not prevent online use. */ }
    }
    return response;
  }).catch(async error => {
    const cached = await (await caches.open(CACHE_NAME)).match(event.request);
    if (cached) return cached;
    throw error;
  }));
});
