// Memastikan panduan kabel, aplikasi, dan firmware memakai nomor kaki yang sama. Jalankan: node uji/uji_panduan.mjs
import { readFileSync } from 'node:fs';
import { RELAY, PEMICU, KIRI, KANAN, kabelRelay, kabelBeban, kabelPemicu, gambarRelay, gambarBeban, gambarPemicu } from '../js/kabel.js';
const baca = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
let lolos = 0, gagal = 0; const cek = (x, k) => { if (x) lolos++; else { gagal++; console.log('GAGAL', k); } };
const ino = baca('firmware/JamPakan/JamPakan.ino'), larik = (t, n) => t.match(new RegExp(n + '\\S* = [{\\[]([\\d, ]+)'))[1].split(',').map(Number);
cek(String(larik(ino, 'KAKI_RELAY')) === String(RELAY), 'kaki relay sama dengan firmware');
cek(String(larik(ino, 'KAKI_PEMICU')) === String(PEMICU), 'kaki pemicu sama dengan firmware');
cek(String(larik(baca('js/app.js'), 'const KAKI')) === String(RELAY), 'kaki relay sama dengan aplikasi');
cek(KIRI.length === 15 && KANAN.length === 15 && new Set([...KIRI, ...KANAN]).size === 29, 'papan 30 kaki, hanya GND yang dobel');
const o = { semua: true, sudah: new Set() };
for (const modul of ['jd', 'hl', 'v3']) for (let n = 1; n <= 4; n++) for (const p of [0, 1, 2]) {
  const r = { modul, kanal: Array.from({ length: n }, (_, i) => ({ b: ['motor', 'pompa', 'kran'][i % 3], p })) }, ket = `${modul} ${n} kanal pemicu ${p}`;
  const a = kabelRelay(r), b = kabelBeban(r), c = kabelPemicu(r);
  cek(a.every((k) => KANAN.includes(k.dari) || k.dari === 'VIN'), ket + ': semua kaki relay ada di papan');
  cek(c.every((k) => KIRI.includes(k.dari)), ket + ': semua kaki pemicu ada di papan');
  cek(new Set(a.map((k) => k.dari)).size === a.length && new Set(a.map((k) => k.ke)).size === a.length, ket + ': tidak ada kaki dipakai dua kali');
  cek(modul === 'hl' || a.find((k) => k.ke === 'VCC').dari === '3V3', ket + ': VCC sinyal dari 3V3');
  cek(!a.some((k) => k.dari === 'VIN' && !['JD-VCC', 'DC+'].includes(k.ke)), ket + ': 5 V hanya ke kumparan relay');
  cek(b.length === n * 4 && b.filter((k) => /^NO /.test(k.dari)).length === n && !b.some((k) => /^NC/.test(k.dari)), ket + ': beban lewat NO');
  const id = [...a, ...b, ...c].map((k) => k.id); cek(new Set(id).size === id.length, ket + ': id unik');
  const g = [gambarRelay(r, o), gambarBeban(r, o), ...(c.length ? [gambarPemicu(r, o)] : [])].join('');
  cek(id.every((x) => g.includes(`data-kabel="${x}"`)) && !/NaN|undefined/.test(g), ket + ': semua kabel tergambar');
}
// Kode contoh yang terbaca utuh di panduan bisa disalin banyak orang, lalu alatnya bertabrakan.
for (const f of ['js/pasang.js', 'pasang.html', 'README.md', 'js/app.js']) cek(!/\b([a-z0-9]{4}-){7}[a-z0-9]{4}\b/i.test(baca(f)), f + ': tidak memuat kode pasang utuh');
// Semua berkas yang dijanjikan tersimpan untuk mode tanpa internet harus ada.
const { existsSync } = await import('node:fs'), sw = baca('sw.js'), isi = new Function(sw.slice(0, sw.indexOf('];', sw.indexOf('const ISI')) + 2) + '; return ISI;')();
for (const f of isi) cek(f === './' || existsSync(new URL('../' + f, import.meta.url)), 'sw.js: ' + f + ' ada');
for (const f of ['js/app.js', 'js/pasang.js', 'js/pemandangan.js', 'js/kabel.js', 'pasang.css', 'gaya.css', 'img/panduan/verif.webp']) cek(isi.includes(f), 'sw.js memuat ' + f);
// Video: kabelnya sama dengan panduan, berkasnya lengkap, dan tidak ada kode pasang utuh.
const C = (await import('../video/cerita.js')).default, teks = Object.values(C.kalimat).map((k) => k.teks).join(' ');
cek(C.bab.length === 11 && C.bab.every((b, i) => b.z > b.a && (!i || Math.abs(b.a - C.bab[i - 1].z) < .1)) && Math.abs(C.bab.at(-1).z - C.lama) < .1, 'video: bab bersambung sampai akhir');
for (const n of C.layar) cek(existsSync(new URL(`../video/layar/${n}.webp`, import.meta.url)), `video: layar ${n} ada`);
for (const f of ['video.html', 'video/suara.mp3', 'video/sampul.jpg', 'video/pemutar.js', 'video/pemutar.css']) cek(existsSync(new URL('../' + f, import.meta.url)), f + ' ada');
for (const f of ['video.html', 'video/cerita.js', 'video/adegan.js', 'video/rakitan.js', 'video/pemutar.js']) cek(!/\b([a-z0-9]{4}-){7}[a-z0-9]{4}\b/i.test(baca(f)), f + ': tidak memuat kode pasang utuh');
const { KABEL, RAKIT } = await import('../video/rakitan.js');
for (const k of [...kabelRelay(RAKIT), ...kabelBeban(RAKIT)]) cek(KABEL[k.id]?.dari === k.dari && KABEL[k.id]?.ke === k.ke, `video: kabel ${k.dari} ke ${k.ke} sama dengan panduan`);
const henti = [...baca('video/pemutar.js').matchAll(/\['([\w-]+)', '[^']+'(?:, 1)?\]/g)].map((x) => x[1]).filter((x) => !/^\d/.test(x));
cek(henti.length === 15, 'video: 15 langkah yang bisa dicoba'); for (const id of henti) cek(id in C.saat, `video: kejadian ${id} ada di cerita`);
for (const f of ['index.html', 'pasang.html', 'video.html']) cek(/<footer class="kredit">.*CLTH.*href="https:\/\/github\.com\/claulat11-lab"/.test(baca(f)), f + ': ada kredit di bawah');
console.log(`${lolos} lolos, ${gagal} gagal`); process.exit(gagal ? 1 : 0);
