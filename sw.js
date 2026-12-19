// 폰 홈 화면 앱(PWA)용: 한 번 열면 인터넷 없이도 실행되게 앱 파일을 폰에 저장해 둠
// 인터넷이 되면 항상 최신 파일을 받아 저장하고, 3초 안에 응답이 없거나 인터넷이 끊기면 저장해 둔 파일을 씀
// (내 컴퓨터에서 index.html 파일로 열 때는 쓰이지 않음)
const CACHE = 'dol-party-v1';

const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'js/util.js',
  'js/art.js',
  'js/characters.js',
  'js/items.js',
  'js/audio.js',
  'js/dol.js',
  'js/concert.js',
  'js/effects.js',
  'js/main.js',
  'assets/fonts/Jua-Regular.ttf',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/maskable-512.png',
  'assets/icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  // 같은 사이트의 GET 요청만. 노래 파일 같은 부분 요청(range)은 그대로 통과
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin || req.headers.has('range')) return;
  event.respondWith(networkFirst(req));
});

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  const fromNetwork = fetch(req).then((res) => {
    if (res.ok) cache.put(req, res.clone());
    return res;
  });
  fromNetwork.catch(() => {});
  try {
    return await withTimeout(fromNetwork, 3000);
  } catch (e) {
    const saved = await cache.match(req, { ignoreSearch: true });
    return saved || fromNetwork; // 저장된 게 없으면 인터넷 응답을 끝까지 기다림
  }
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}
