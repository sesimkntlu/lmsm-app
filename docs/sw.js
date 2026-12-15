/* LMSM – service worker (aplikasaun bele instala iha telefone no loke ekran maske internet fraku).
 * SEGURANSA: rai de'it ekran públiku husi website ne'e (HTML, JS, CSS, imajen).
 * Dadus LMSM, login no dokumentu (Apps Script / Google Drive) NUNKA rai iha ne'e –
 * pedidu hotu ba servidór la liu husi service worker ne'e. */
'use strict';
const CACHE = 'lmsm-shell-v11';
const PAGES = ['index.html', 'dadus.html', 'rejistu.html', 'istoria.html', 'kuis.html', 'haree.html', 'notisia.html'];
const PRECACHE = PAGES.concat([
  'manifest.webmanifest',
  'dadus.webmanifest', 'js/oc-haree-deit.js',
  'img/icon-192.png', 'img/icon-512.png', 'img/apple-touch-icon.png', 'img/favicon-32.png',
  'img/lmsm.png', 'img/moe.png', 'img/tlncu.png'
]);
const NET_TIMEOUT_MS = 10000;  // internet fraku: hein to'o segundu 10, depois loke kópia ikus
const BASE = new URL('./', self.location).pathname;   // ex. /lmsm-app/

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(PRECACHE.map(p => new Request(p, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('lmsm-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Pájina ida rai dala ida de'it, la ho parámetru (?v=…, ?t10view=…): "/lmsm-app/" = "index.html"
function pageKey(url) {
  let p = url.pathname;
  if (p === BASE || p.endsWith('/')) p += 'index.html';
  return new URL(p, self.location.origin).href;
}

function okToStore(res) { return res && res.ok && res.type === 'basic'; }

// Pájina: internet uluk (atu hetan versaun foun), kópia ikus bainhira internet la iha ka naruk liu
async function page(event) {
  const req = event.request, key = pageKey(new URL(req.url)), cache = await caches.open(CACHE);
  // cache: 'no-cache' → browser sempre husu GitHub se pájina foun ona (la uza kópia HTTP tuan)
  const net = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
    if (okToStore(res)) cache.put(key, res.clone());
    return res;
  });
  const timer = new Promise(resolve => setTimeout(resolve, NET_TIMEOUT_MS));
  try {
    const first = await Promise.race([net.catch(() => null), timer]);
    if (first) return first;
    const cached = await cache.match(key);
    if (cached) { event.waitUntil(net.catch(() => null)); return cached; }
    return await net;
  } catch (e) {
    const cached = await cache.match(key);
    if (cached) return cached;
    return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>LMSM – offline</title><body style="font:16px system-ui;padding:24px;color:#0b5d55">' +
      '<h2>📶 Internét la iha · No internet · Sem internet</h2>' +
      '<p>Liga ba internét, depois koko fali.<br>Connect to the internet, then try again.<br>Ligue-se à internet e tente outra vez.</p></body>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}

// JS, CSS, imajen: hatudu kópia kedas, atualiza iha kotuk ba vez tuirmai
async function asset(event) {
  const req = event.request, cache = await caches.open(CACHE);
  const cached = await cache.match(req);
  const versioned = new URL(req.url).search !== '';
  const net = fetch(req, versioned ? {} : { cache: 'no-cache' }).then(res => { if (okToStore(res)) cache.put(req, res.clone()); return res; });
  if (cached) { event.waitUntil(net.catch(() => null)); return cached; }
  return net;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;                       // POST ba servidór: la toka
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;        // Apps Script, Google, CDN: la toka
  if (!url.pathname.startsWith(BASE)) return;
  if (url.pathname.endsWith('/version.txt') || url.pathname.endsWith('/sw.js')) return;  // sempre husi internet
  if (req.mode === 'navigate') { event.respondWith(page(event)); return; }
  event.respondWith(asset(event));
});
