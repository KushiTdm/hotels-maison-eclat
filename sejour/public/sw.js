// Service worker « Mi estancia » : notifications + coque hors ligne
const CACHE = 'me-stay-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/sejour/api/')) return;
  if (!(req.mode === 'navigate' || url.pathname.startsWith('/sejour/assets/') || url.pathname.startsWith('/sejour/icons/'))) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(req);
      if (res.ok && !res.redirected && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    } catch {
      return (await caches.match(req)) || (await caches.match('/sejour/')) || Response.error();
    }
  })());
});
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil((async () => {
    await self.registration.showNotification(d.title || 'Maison Éclat', {
      body: d.body || '', tag: d.tag || undefined, renotify: Boolean(d.tag),
      icon: '/sejour/icons/icon-192.png', badge: '/sejour/icons/icon-192.png', data: { url: d.url || '/sejour/' },
    });
    (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).forEach(w => w.postMessage({ type: 'refresh' }));
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || '/sejour/', self.location.origin).href;
  e.waitUntil((async () => {
    for (const w of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) {
      if (new URL(w.url).pathname.startsWith('/sejour')) { await w.focus(); w.postMessage({ type: 'navigate', url: target }); return; }
    }
    await self.clients.openWindow(target);
  })());
});
