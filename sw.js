// Permite abrir el ATS sin señal: primero la red y, si falla, la última copia guardada.
const CACHE = 'ats-v1';
const ARCHIVOS = ['./', 'index.html', 'tecnicos.enc', 'icono-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  // Solo borra versiones viejas del ATS: las otras páginas de MYM comparten el mismo origen.
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ats-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }))));
});
