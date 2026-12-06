// オフライン対応：ゲームのファイルを端末に保存し、機内モードでも起動できるようにする。
// ファイルを更新したら CACHE の番号を必ず上げること（上げないと古い版が使われ続ける）。
const CACHE = 'oden-fortress-v7';
const FILES = [
  './',
  './index.html',
  './game.js',
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// まず端末の保存分を返し（速い・オフラインでも動く）、ネットがあれば裏で最新版に更新する
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(e.request, { ignoreSearch: true });
      const network = fetch(e.request)
        .then((res) => { if (res && res.ok) cache.put(e.request, res.clone()); return res; })
        .catch(() => null);
      return cached || (await network) || new Response('オフラインです', { status: 503 });
    })
  );
});
