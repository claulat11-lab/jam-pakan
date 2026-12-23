// Membuat 2 juta kode pasang dengan cara yang sama seperti aplikasi, lalu mencari alamat yang kembar. Jalankan: node uji/uji_unik.mjs
import { acak } from '../js/simpanan.js';
import { alatBaru } from '../js/alat.js';
const N = 2_000_000, ada = new Set(); let kembar = 0;
for (let i = 0; i < N; i++) { const id = acak(32).slice(0, 12); if (ada.has(id)) kembar++; ada.add(id); }
const a = alatBaru(acak(32), 'x'), peluang = (n) => n * (n - 1) / 2 / 32 ** 12;
if (a.id.length !== 12 || a.id !== a.kode.slice(0, 12)) { console.log('GAGAL panjang alamat berubah'); process.exit(1); }
console.log(`${N.toLocaleString('id-ID')} kode, ${kembar} alamat kembar.`);
for (const n of [1e4, 1e6, 1e7]) console.log(`Kalau ada ${n.toLocaleString('id-ID')} alat, peluang ada dua yang alamatnya sama: 1 banding ${Math.round(1 / peluang(n)).toLocaleString('id-ID')}`);
process.exit(kembar ? 1 : 0);
