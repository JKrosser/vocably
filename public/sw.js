// Vocably como app instalada: primero siempre la red (así se ven los cambios nuevos al instante);
// si no hay conexión, se usa la última copia guardada para que la app abra igual.
const CACHE = 'vocably-v1'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()))
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  // Solo los archivos de la propia app; las consultas a Claude u otros servicios pasan directo.
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  event.respondWith(fetch(request).then((response) => {
    if (response.ok) { const copy = response.clone(); event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy))) }
    return response
  }).catch(async () => (await caches.match(request)) ?? (request.mode === 'navigate' ? caches.match('./') : undefined) ?? Response.error()))
})
