/* Koordinatörlük – çevrimdışı önbellek. Uygulamayı güncellediğinizde SURUM değerini artırın. */
const SURUM = 'koord-v14';
const DOSYALAR = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

// Kurulumda dosyalar tarayıcı önbelleği atlanarak sunucudan taze alınır (eski sürüm önbelleğe girmesin).
self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== SURUM).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});

// Önce önbellek (internetsiz anında açılır); internet varsa arka planda sunucuya sorulup tazelenir.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(SURUM).then(async c => {
    const eski = await c.match(r, { ignoreSearch: true });
    const yeni = fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' })
      .then(res => { if (res && res.ok) c.put(r, res.clone()); return res; }).catch(() => null);
    if (eski) { e.waitUntil(yeni); return eski; }
    return (await yeni) || c.match('./index.html');
  }));
});
