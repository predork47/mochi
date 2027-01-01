// Guarda la app en el móvil para que abra sin cobertura. Los datos van aparte.
const CACHE = 'mochi-1';
const BASE = ['./', 'index.html', 'manifest.webmanifest', 'letra.woff2', 'numeros.woff2', 'mochi-feliz.webp', 'mochi-beso.webp', 'mochi-corazon.webp', 'beso.mp3', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mochi-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const clave = r.mode === 'navigate' ? './' : r;
  const red = fetch(r.url, { cache: 'no-cache' }).then(async res => {
    if (res.ok) await (await caches.open(CACHE)).put(clave, res.clone());
    return res;
  });
  // Primero lo último publicado; si la red tarda más de 3 s o falla, lo guardado.
  e.respondWith((async () => {
    const guardado = () => caches.match(clave);
    try {
      const antes = await Promise.race([red, new Promise(ok => setTimeout(ok, 3000))]);
      return antes || (await guardado()) || (await red);
    } catch (err) { return (await guardado()) || Response.error(); }
  })());
  e.waitUntil(red.catch(() => {}));
});
