/* Koordinatörlük – çevrimdışı önbellek. Uygulamayı güncellediğinizde SURUM değerini artırın. */
const SURUM = 'koord-v1';
const DOSYALAR = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== SURUM).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});

// Önce önbellek (internetsiz anında açılır); internet varsa arka planda tazelenir.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(SURUM).then(async c => {
    const eski = await c.match(r, { ignoreSearch: true });
    const yeni = fetch(r).then(res => { if (res && res.ok) c.put(r, res.clone()); return res; }).catch(() => null);
    return eski || (await yeni) || c.match('./index.html');
  }));
});
