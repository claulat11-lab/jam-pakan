// Dokter hewan terdekat. Datanya ikut di dalam aplikasi, jadi lokasi pengguna tidak dikirim ke mana pun.
import { D, simpan } from './simpanan.js';
const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const NAMA = { k: 'Klinik atau praktik', p: 'Puskeswan', r: 'Rumah sakit hewan', d: 'Dinas peternakan' };
let data, kota, peta, lapis, banyak = 12;
async function muatData() {
  if (data) return;
  const r = await fetch('data/dokter.json'); if (!r.ok) throw new Error();
  data = (await r.json()).isi.map(([nama, la, lo, alamat, kt, telp, j]) => ({ nama, la, lo, alamat, kota: kt, telp, j }));
  const g = {};
  for (const d of data) if (d.kota) (g[d.kota] ||= []).push(d);
  const tengah = (a) => a.sort((x, y) => x - y)[a.length >> 1];
  kota = Object.fromEntries(Object.entries(g).map(([k, v]) => [k, { la: tengah(v.map((d) => d.la)), lo: tengah(v.map((d) => d.lo)) }]));
}
export function jarak(a, b) {
  const r = Math.PI / 180, x = Math.sin((b.la - a.la) * r / 2) ** 2 + Math.cos(a.la * r) * Math.cos(b.la * r) * Math.sin((b.lo - a.lo) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
}
const km = (n) => (n < 1 ? Math.max(50, Math.round(n * 20) * 50) + ' m' : new Intl.NumberFormat('id-ID', { maximumFractionDigits: n < 10 ? 1 : 0 }).format(n) + ' km');
export const layarDokter = () => `<div class="kepala"><h1>Dokter hewan terdekat</h1></div>
 <section class="sek"><div class="baris rata"><button class="tbl utama" id="lok">Pakai lokasi saya</button><div style="flex:2 1 220px"><input id="kt" list="lk" placeholder="Atau ketik kota atau kabupaten" aria-label="Kota atau kabupaten" autocomplete="off"><datalist id="lk"></datalist></div></div><p id="dkS" class="kecil redup" role="status"></p></section>
 <div id="peta" hidden></div><section class="sek"><div id="dk"></div></section>
 <p class="kecil redup">Daftar berasal dari data terbuka terbitan Desember 2026, jadi belum tentu lengkap dan jam bukanya tidak ada. Telepon dulu sebelum berangkat. Sumber: Overture Maps Foundation, peta © kontributor OpenStreetMap.</p>`;
export function pasangDokter(isi) {
  const $ = (s) => isi.querySelector(s), st = (t, salah) => { const e = $('#dkS'); if (e) { e.textContent = t; e.className = salah ? 'kecil salah' : 'kecil redup'; } };
  peta = null; banyak = 12;
  const tampil = async (p) => { D.setel.lokasi = p; simpan(false); try { await muatData(); } catch { return st('Daftar dokter hewan gagal dimuat. Cek internet lalu coba lagi.', true); } if ($('#dk')) gambar(p); };
  $('#lok').onclick = () => {
    if (!navigator.geolocation) return st('HP ini tidak bisa membaca lokasi. Ketik nama kotanya saja.', true);
    st('Mencari lokasimu…');
    navigator.geolocation.getCurrentPosition((g) => tampil({ la: g.coords.latitude, lo: g.coords.longitude, nama: 'lokasimu' }), (e) => st(e.code === 1 ? 'Izin lokasi ditolak. Ketik nama kotanya saja, atau izinkan lokasi di pengaturan browser.' : 'Lokasi tidak ditemukan. Coba lagi atau ketik nama kotanya.', true), { enableHighAccuracy: true, timeout: 12000, maximumAge: 300000 });
  };
  muatData().then(() => { if ($('#lk')) $('#lk').innerHTML = Object.keys(kota).sort().map((k) => `<option value="${h(k)}">`).join(''); }).catch(() => {});
  const cari = () => {
    const q = $('#kt').value.trim().toLowerCase(); if (!q || !kota) return;
    const k = Object.keys(kota).find((x) => x.toLowerCase() === q) || Object.keys(kota).find((x) => x.toLowerCase().startsWith(q)) || Object.keys(kota).find((x) => x.toLowerCase().includes(q));
    if (k) tampil({ ...kota[k], nama: k }); else st('Kota itu tidak ada di daftar. Coba kota atau kabupaten di sebelahnya.', true);
  };
  $('#kt').onchange = cari;
  $('#kt').onkeydown = (e) => { if (e.key === 'Enter') cari(); };
  if (D.setel.lokasi) tampil(D.setel.lokasi); else st('Lokasimu hanya dipakai di HP ini untuk menghitung jarak.');

  function gambar(p) {
    const L = data.map((d) => ({ ...d, km: jarak(p, d) })).sort((a, b) => a.km - b.km), dekat = L.filter((d) => d.km <= 50), T = (dekat.length ? dekat : L.slice(0, 3)).slice(0, banyak);
    const maps = `https://www.google.com/maps/search/dokter+hewan/@${p.la.toFixed(4)},${p.lo.toFixed(4)},13z`;
    st(dekat.length ? `${dekat.length} tempat dalam 50 km dari ${p.nama}, diurutkan dari yang terdekat.` : `Tidak ada yang tercatat dalam 50 km dari ${p.nama}. Ini tiga yang paling dekat.`);
    $('#dk').innerHTML = T.map((d) => `<article class="klinik"><div class="kh"><div><h3>${h(d.nama)}</h3><p class="kecil redup">${NAMA[d.j]}${d.alamat || d.kota ? '. ' + h([d.alamat, d.kota].filter(Boolean).join(', ')) : ''}</p></div><span class="jarak">${km(d.km)}</span></div><div class="baris">${d.telp ? `<a class="tbl sm utama" href="tel:${h(d.telp)}">Telepon</a>` : ''}<a class="tbl sm" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${d.la},${d.lo}">Rute</a><a class="tbl sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.nama + ' ' + d.kota)}">Cek jam buka</a></div></article>`).join('') + `<div class="baris rata" style="margin-top:14px">${dekat.length > banyak ? '<button class="tbl" id="lagi">Tampilkan lebih banyak</button>' : ''}<a class="tbl" target="_blank" rel="noopener" href="${maps}">Cari di Google Maps</a></div>`;
    if ($('#lagi')) $('#lagi').onclick = () => { banyak += 15; gambar(p); };
    petakan(p, T).catch(() => { if ($('#peta')) $('#peta').hidden = true; });
  }
  async function petakan(p, T) {
    if (!window.L) await new Promise((ok, no) => { document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'lib/leaflet.css' }), Object.assign(document.createElement('script'), { src: 'lib/leaflet.js', onload: ok, onerror: no })); });
    const e = $('#peta'); if (!e) return;
    e.hidden = false;
    if (!peta || peta.getContainer() !== e) { peta = L.map(e, { scrollWheelZoom: false }); L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(peta); lapis = L.layerGroup().addTo(peta); }
    lapis.clearLayers();
    L.marker([p.la, p.lo], { icon: L.divIcon({ className: 'aku', iconSize: [18, 18] }), keyboard: false }).addTo(lapis);
    T.forEach((d) => L.marker([d.la, d.lo], { icon: L.divIcon({ className: '', html: '<div class="pin" style="width:24px;height:24px"></div>', iconSize: [24, 24], iconAnchor: [12, 29] }), title: d.nama, alt: d.nama }).bindPopup(`<b>${h(d.nama)}</b><br>${km(d.km)}`).addTo(lapis));
    peta.fitBounds(L.latLngBounds([[p.la, p.lo], ...T.slice(0, 8).map((d) => [d.la, d.lo])]).pad(.12), { maxZoom: 15 });
  }
}
