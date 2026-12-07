// オフライン対応：ゲームのファイルを端末に保存し、機内モードでも起動できるようにする。
// ネットがつながっているときは常に最新版を取りに行き（3秒で諦める）、つながらないときだけ保存分を使う。
// ファイルを更新したら CACHE の番号を上げること。
const CACHE = 'oden-fortress-v23';
const FILES = [
  './',
  './index.html',
  './chara.js',
  './school.js',
  './city.js',
  './game.js',
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function timeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms)); }

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await Promise.race([fetch(e.request, { cache: 'no-store' }), timeout(3000)]);
      if (res && res.ok) cache.put(e.request, res.clone());
      return res;
    } catch (err) {
      const cached = await cache.match(e.request, { ignoreSearch: true });
      return cached || new Response('オフラインです', { status: 503 });
    }
  })());
});
