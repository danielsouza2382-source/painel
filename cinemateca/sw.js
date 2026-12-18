// Deixa a cinemateca abrir sem internet. Os dados (API do GitHub) nunca passam por aqui.
const CACHE = 'cinemateca-v3';
const FONTS = 'cinemateca-fontes-v1';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon.png', './story-styles.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cinemateca') && k !== CACHE && k !== FONTS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET') return;
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(c => c.match(req).then(hit => {
      const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => hit || Response.error());
      return hit || net;
    })));
    return;
  }
  if (u.origin !== location.origin || !u.pathname.includes('/cinemateca/')) return;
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
      fallback().then(c => { if (!done) { done = true; resolve(c || new Response('<!doctype html><meta charset="utf-8"><p style="font:16px system-ui;padding:24px">Sem internet e a cinemateca ainda não foi guardada neste aparelho.</p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } })); } });
    });
  }));
});
