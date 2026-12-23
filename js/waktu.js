// Hitungan jendela makan dan minum. Aturannya sama dengan firmware alat (inti.h).
import { D, alat, hewan } from './simpanan.js';
export const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
export const dua = (n) => String(n).padStart(2, '0');
export const jam = (m) => dua(Math.floor(m / 60)) + '.' + dua(m % 60);
export const jamIsian = (m) => dua(Math.floor(m / 60)) + ':' + dua(m % 60);
export const menitDari = (s) => { const [a, b] = s.split(':').map(Number); return a * 60 + b; };
export const durasi = (j) => ((j.selesai - j.mulai + 1440) % 1440) || 1440;
// Alat memakai zona waktu tempat alat dipasang, bukan zona waktu HP yang sedang bepergian.
export const geser = (j) => (j.alat && alat(j.alat) ? alat(j.alat).off : -new Date().getTimezoneOffset());
export const kini = () => Math.floor(Date.now() / 1000);

export function jendela(j, saat = kini()) {
  const off = geser(j), lokal = saat + off * 60;
  let hari = Math.floor(lokal / 86400);
  const menit = Math.floor((lokal % 86400) / 60), lewat = (menit - j.mulai + 1440) % 1440;
  if (menit < j.mulai) hari--;
  const h = (hari + 4) % 7, buka = hari * 86400 + j.mulai * 60 - off * 60;
  return { terbuka: lewat < durasi(j) && !!((j.hari >> h) & 1), buka, tutup: buka + durasi(j) * 60 };
}
// Pembukaan jendela berikutnya setelah "saat", sampai 8 hari ke depan.
export function berikutnya(j, saat = kini(), banyak = 1) {
  const off = geser(j), hasil = [];
  let hari = Math.floor((saat + off * 60) / 86400);
  for (let i = 0; i < 9 && hasil.length < banyak; i++, hari++) {
    const buka = hari * 86400 + j.mulai * 60 - off * 60;
    if (buka > saat && (j.hari >> ((hari + 4) % 7)) & 1) hasil.push({ buka, tutup: buka + durasi(j) * 60 });
  }
  return banyak === 1 ? hasil[0] : hasil;
}
export const pemberian = (j, w) => D.riwayat.filter((r) => r.j === j.id && r.ts >= w.buka - 1800 && r.ts < w.tutup);
export const otomatis = (j) => j.cara === 'k' && !!(j.alat && alat(j.alat) && j.kanal);
export const pakaiAlat = (j) => !!(j.alat && alat(j.alat) && j.kanal);

export const kata = (j) => (j.jenis === 'a' ? 'minum' : 'makan');
export const porsi = (j) => { const h = hewan(j.hewan); return h ? (j.jenis === 'a' ? h.air : h.makan) * h.jumlah : 0; };
export function takar(n, jenis) {
  const a = jenis === 'a', besar = n >= 1000;
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: n < 10 ? 1 : besar ? 2 : 0 }).format(besar ? n / 1000 : n) + (a ? (besar ? ' liter' : ' ml') : besar ? ' kg' : ' g');
}
// Lama relay menyala: dari kalibrasi kalau ada, kalau belum pakai angka yang diisi.
export function lama(j) {
  const k = j.alat && alat(j.alat)?.kanal[j.kanal - 1];
  if (k?.laju > 0) { const d = porsi(j) / k.laju; return { detik: Math.min(600, Math.max(0.2, d)), hitung: true, laju: k.laju, terpotong: d > 600 }; }
  return { detik: j.detik || 3, hitung: false };
}
export function selang(d) {
  d = Math.max(0, Math.round(d / 60));
  if (d < 1) return 'kurang dari 1 menit';
  if (d < 60) return d + ' menit';
  const j = Math.floor(d / 60), m = d % 60;
  if (j < 24) return j + ' jam' + (m ? ' ' + m + ' menit' : '');
  const h = Math.floor(j / 24);
  return h + ' hari' + (j % 24 ? ' ' + (j % 24) + ' jam' : '');
}
export const pukul = (ts) => { const d = new Date(ts * 1000); return dua(d.getHours()) + '.' + dua(d.getMinutes()); };
export const tanggal = (d, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Intl.DateTimeFormat('id-ID', o).format(typeof d === 'string' ? new Date(d + 'T00:00') : d);
export const hariIni = () => { const d = new Date(); return `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`; };
export const selisihHari = (tgl) => Math.round((new Date(tgl + 'T00:00') - new Date(hariIni() + 'T00:00')) / 864e5);
export function tambahBulan(tgl, n) {
  const [y, m, d] = tgl.split('-').map(Number), akhir = new Date(y, m - 1 + n + 1, 0).getDate(), x = new Date(y, m - 1 + n, Math.min(d, akhir));
  return `${x.getFullYear()}-${dua(x.getMonth() + 1)}-${dua(x.getDate())}`;
}
export const hariKe = (b) => (b === 127 ? 'Setiap hari' : b === 62 ? 'Senin sampai Jumat' : b === 65 ? 'Sabtu dan Minggu' : [1, 2, 3, 4, 5, 6, 0].filter((i) => (b >> i) & 1).map((i) => HARI[i]).join(', '));
