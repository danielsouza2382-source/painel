// Deixa o painel abrir e funcionar sem internet.
// Páginas e arquivos do site: tenta a versão nova por até 3 s; sem resposta, abre a cópia guardada.
// Fontes: usa a cópia guardada. A API do GitHub (seus dados) nunca passa por aqui.
const CACHE = 'painel-v32';
const FONTS = 'painel-fontes-v1';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon.png', './qrcode.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('painel') && k !== CACHE && k !== FONTS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

function fromNetwork(req, cacheKey) {
  return fetch(req).then(r => {
    if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(cacheKey || req, cp)); }
    return r;
  });
}
function cached(req) {
  return caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));
}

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
  if (u.origin !== location.origin) return;
  if (u.pathname.includes('/cinemateca/') || u.pathname.includes('/livros/') || u.pathname.includes('/trilha/') || u.pathname.includes('/ecg/') || u.pathname.includes('/2027/') || u.pathname.includes('/tattoo/')) return; // cinemateca, biblioteca, trilha, ECG, Meu 2027 e tattoo têm o próprio service worker
  const key = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(new Promise(resolve => {
    let done = false;
    const fallback = () => cached(req).then(r => { if (!done && r) { done = true; resolve(r); } return r; });
    const timer = setTimeout(fallback, 3000);
    fromNetwork(req, key).then(r => {
      clearTimeout(timer);
      if (done) return;
      if (r && r.ok) { done = true; resolve(r); }
      else fallback().then(c => { if (!done) { done = true; resolve(r); } });
    }).catch(() => {
      clearTimeout(timer);
      fallback().then(c => { if (!done) { done = true; resolve(c || new Response('<!doctype html><meta charset="utf-8"><title>Meu painel</title><p style="font:16px system-ui;padding:24px">Sem internet e o painel ainda não foi guardado neste aparelho. Abra uma vez com internet.</p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } })); } });
    });
  }));
});
