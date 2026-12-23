// Utamakan versi terbaru dari internet, pakai simpanan kalau sedang offline.
const NAMA = 'jam-pakan-4';
const ISI = ['./', 'index.html', 'gaya.css', 'manifest.webmanifest', 'js/app.js', 'js/pemandangan.js', 'js/kabel.js', 'js/pasang.js', 'pasang.html', 'pasang.css', 'js/simpanan.js', 'js/hewan.js', 'js/waktu.js', 'js/alat.js', 'js/pengingat.js', 'js/dokter.js', 'lib/paho-mqtt-min.js', 'lib/leaflet.js', 'lib/leaflet.css', 'data/dokter.json',
  'font/fredoka-latin-500-normal.woff2', 'font/fredoka-latin-600-normal.woff2', 'font/barlow-latin-400-normal.woff2', 'font/barlow-latin-500-normal.woff2', 'font/barlow-latin-600-normal.woff2',
  'img/ikon-192.png', ...['kucing', 'anjing', 'ayam', 'bebek', 'burung', 'ikan', 'kelinci', 'hamster', 'kambing', 'domba', 'sapi', 'kuda', 'kurakura', 'reptil', 'lainnya'].flatMap((j) => [`img/${j}.svg`, `img/lepas/${j}.svg`]),
  ...['kode', 'setup', 'cek', 'verif', 'kalibrasi', 'jadwal', 'beri'].map((j) => `img/panduan/${j}.webp`)];
self.addEventListener('install', (e) => e.waitUntil(caches.open(NAMA).then((c) => c.addAll(ISI)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('jam-pakan-') && n !== NAMA).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/firmware/')) return;
  // Suara video diminta sepotong-sepotong. Potongan tidak bisa disimpan, jadi langsung dari internet.
  if (e.request.headers.has('range') || /\.(mp3|mp4)$/.test(u.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(NAMA), simpanan = await c.match(e.request, { ignoreSearch: true });
    const jaringan = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!simpanan) return jaringan;
    const lambat = new Promise((ok) => setTimeout(ok, 2500, simpanan));
    return Promise.race([jaringan.catch(() => simpanan), lambat]);
  })());
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((L) => { const w = L.find((x) => x.url.startsWith(self.registration.scope)); return w ? w.focus().then(() => w.navigate(url)) : self.clients.openWindow(url); }));
});
