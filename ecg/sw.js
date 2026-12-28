// Deixa o Laboratório do ECG abrir sem internet. Ao mudar arquivos, suba o número do CACHE.
const CACHE = 'ecg-v1';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon.png', './bricolage-600.woff2', './bricolage-700.woff2', './plexmono-400.woff2', './plexmono-500.woff2', './publicsans-400.woff2', './publicsans-500.woff2', './publicsans-600.woff2'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ecg-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET') return;
  if (u.origin !== location.origin || !u.pathname.startsWith(new URL('./', self.location).pathname)) return;
  const key = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(new Promise(resolve => {
    let done = false;
    const cached = () => caches.open(CACHE).then(c => c.match(key, { ignoreSearch: true }));
    const fallback = () => cached().then(r => { if (!done && r) { done = true; resolve(r); } return r; });
    const timer = setTimeout(fallback, 3000);
    fetch(req).then(r => {
      clearTimeout(timer);
      if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(key, cp)); }
      if (!done) { done = true; resolve(r); }
    }).catch(() => {
      clearTimeout(timer);
      fallback().then(c => { if (!done) { done = true; resolve(c || new Response('<!doctype html><meta charset="utf-8"><p style="font:16px system-ui;padding:24px">Sem internet e o app ainda não foi guardado neste aparelho.</p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } })); } });
    });
  }));
});
