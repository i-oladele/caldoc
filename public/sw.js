/**
 * Lets the web app open without a connection: a copy of the page, its code and its fonts is kept
 * in the browser. VERSION and FILES are filled in by scripts/finish-web-build.js, so each release
 * saves a new copy. With a connection the page always comes from the network, so a corrected
 * calculator reaches people the next time they open CalDoc.
 */
const VERSION = '__VERSION__';
const FILES = ['__FILES__'];
const CACHE = `caldoc-${VERSION}`;
/** How long to wait for a poor connection before opening the saved copy. */
const PAGE_TIMEOUT_MS = 4000;

async function save(cache, file) {
  const response = await fetch(file, file === '/' ? { cache: 'reload' } : undefined);
  // A missing file is answered with the home page, which must not be saved as code or a font.
  const isPage = (response.headers.get('Content-Type') || '').includes('text/html');
  if (!response.ok || isPage !== (file === '/')) throw new Error(`Could not save ${file}`);
  await cache.put(file, response);
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then(cache => Promise.all(FILES.map(file => save(cache, file))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      // The release before this one is kept too (names come oldest first), for tabs still using it.
      .then(names => names.filter(name => name.startsWith('caldoc-') && name !== CACHE).slice(0, -1))
      .then(old => Promise.all(old.map(name => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

/** Every address opens the same app, so the saved home page stands in for any of them. */
async function openPage(request) {
  const saved = async () => (await caches.open(CACHE)).match('/');
  const controller = new AbortController();
  const timer = setTimeout(async () => {
    if (await saved()) controller.abort();
  }, PAGE_TIMEOUT_MS);
  try {
    return await fetch(request, { signal: controller.signal });
  } catch {
    return (await saved()) || Response.error();
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (request.mode === 'navigate') {
    event.respondWith(openPage(request));
  } else {
    event.respondWith(caches.match(request).then(saved => saved || fetch(request)));
  }
});
