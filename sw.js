// オフラインでも開けるようにする。アプリ本体は「ネット優先・だめなら保存分」、その他のファイルは「保存分を使いつつ裏で更新」。
<<<<<<< HEAD
const CACHE = 'trigger-v15';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'vendor/supabase-2.119.2.js', 'app.js?v=13', 'icons/afterglow-180.png', 'icons/afterglow-192.png', 'icons/afterglow-512.png'];
=======
const CACHE = 'trigger-v14';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'vendor/supabase-2.119.2.js', 'app.js?v=12', 'icons/afterglow-180.png', 'icons/afterglow-192.png', 'icons/afterglow-512.png'];
>>>>>>> origin/main
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const sameOrigin = url.origin === self.location.origin;
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!sameOrigin && !fonts) return; // Supabase への通信はキャッシュしない
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('index.html', c)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
