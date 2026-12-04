// sw.js for isrudev.github.io/eDNABook/: replaces the old eDNALite service worker
// (scope /eDNABook/), removes itself, and sends every open window to /eDNALite/.
// It deletes no caches: Cache Storage is shared with the app at /eDNALite/,
// which removes the old caches itself.

/**
 * Maps a URL under /eDNABook/ to the same path, query and hash under /eDNALite/.
 *
 * @param {string} href - Absolute URL of an open window.
 * @returns {string} The matching /eDNALite/ URL, or /eDNALite/ for a URL outside /eDNABook/.
 * @example
 * movedUrl('https://isrudev.github.io/eDNABook/?a=1#/project/x');
 * // 'https://isrudev.github.io/eDNALite/?a=1#/project/x'
 */
function movedUrl(href) {
  const url = new URL(href);
  const path = url.pathname.replace(/^\/ednabook(?=\/|$)/i, '/eDNALite');
  url.pathname = path === url.pathname ? '/eDNALite/' : path;
  return url.href;
}

/**
 * Install: take over from the old worker at once.
 *
 * @param {ExtendableEvent} event - The install lifecycle event.
 * @returns {void}
 */
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

/**
 * Activate: control the open windows, unregister this worker, then move each
 * window to /eDNALite/.
 *
 * @param {ExtendableEvent} event - The activate lifecycle event.
 * @returns {void}
 * @remarks A window that cannot be navigated is skipped; its next load is no
 * longer served by a worker and gets the redirect page instead.
 */
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    await self.clients.claim();
    await self.registration.unregister();
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    await Promise.all(windows.map((client) => client.navigate(movedUrl(client.url)).catch(() => null)));
  })());
});
