// Sparar hela spelet på telefonen så att det går att spela utan nät. Byt V vid varje ny version.
const V = 'spel-1a99ef00f9d6';
const FILES = ['./', 'start.js', 'spel.bin', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(V);
  await Promise.all(FILES.map(async f => {
    const r = await fetch(new Request(f, { cache: 'reload', credentials: 'same-origin' }));
    if (!r.ok || r.redirected) throw new Error('Kunde inte spara ' + f); // en inloggningssida får aldrig sparas som spelet
    await c.put(f, r);
  }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== V) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), root = new URL('./', self.location);
  if (e.request.method !== 'GET' || u.origin !== root.origin) return;
  const key = e.request.mode === 'navigate' && u.pathname === root.pathname ? './' : e.request;
  e.respondWith(caches.open(V).then(c => c.match(key, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
