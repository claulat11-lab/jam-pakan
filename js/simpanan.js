// Semua data pengguna disimpan di HP ini saja (localStorage).
const KUNCI = 'jampakan';
const awal = () => ({ v: 1, hewan: [], jadwal: [], riwayat: [], vaksin: [], alat: [], setel: { ntfy: false, topik: acak(20), server: 'https://ntfy.sh', sebelum: 0, bunyi: true }, terjadwal: {}, diingatkan: {} });
const HURUF = 'abcdefghjkmnpqrstvwxyz0123456789'; // tanpa i, l, o, u supaya tidak salah baca
export function acak(n) { const b = crypto.getRandomValues(new Uint8Array(n)); return Array.from(b, (x) => HURUF[x & 31]).join(''); }
export let D = awal();
const pendengar = new Set();
export function muat() {
  try { const x = JSON.parse(localStorage.getItem(KUNCI)); if (x && x.v === 1) { const a = awal(); D = { ...a, ...x, setel: { ...a.setel, ...x.setel } }; } } catch { /* data rusak: mulai baru */ }
  return D;
}
export let gagalSimpan = false;
export function simpan(beri = true) {
  const batas = Date.now() / 1000 - 90 * 86400;
  if (D.riwayat.length > 1500) D.riwayat = D.riwayat.slice(-1200);
  if (D.riwayat[0]?.ts < batas) D.riwayat = D.riwayat.filter((r) => r.ts > batas);
  try { localStorage.setItem(KUNCI, JSON.stringify(D)); gagalSimpan = false; } catch { gagalSimpan = true; }
  if (beri) pendengar.forEach((f) => f());
}
export const saatBerubah = (f) => pendengar.add(f);
export function ekspor() { return JSON.stringify({ aplikasi: 'jam-pakan', ...D }, null, 1); }
export function impor(teks) {
  const x = JSON.parse(teks);
  if (x.v !== 1 || !Array.isArray(x.hewan) || !Array.isArray(x.jadwal)) throw new Error('bukan cadangan');
  const { aplikasi, ...isi } = x;
  const a = awal();
  D = { ...a, ...isi, setel: { ...a.setel, ...isi.setel }, terjadwal: {} };
  simpan();
}
export const hewan = (id) => D.hewan.find((h) => h.id === id);
export const jadwal = (id) => D.jadwal.find((j) => j.id === id);
export const alat = (id) => D.alat.find((a) => a.id === id);
