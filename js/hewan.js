// Jenis binatang, angka awal, dan daftar vaksin yang umum.
// Porsi = per ekor untuk sekali beri. Ini hanya angka awal dan bisa diubah di aplikasi.
const P = (jam, sampai) => [jam * 60, sampai * 60];
export const JENIS = {
  kucing:   { nama: 'Kucing', emoji: '🐱', tag: 'cat', makan: 30, air: 200, jamMakan: [P(6, 7), P(17, 18)] },
  anjing:   { nama: 'Anjing', emoji: '🐶', tag: 'dog', makan: 120, air: 600, jamMakan: [P(6, 7), P(17, 18)] },
  ayam:     { nama: 'Ayam', emoji: '🐔', tag: 'rooster', makan: 55, air: 250, jamMakan: [P(6, 8), P(15, 17)] },
  bebek:    { nama: 'Bebek', emoji: '🦆', tag: 'duck', makan: 75, air: 500, jamMakan: [P(6, 8), P(15, 17)] },
  burung:   { nama: 'Burung', emoji: '🐦', tag: 'bird', makan: 5, air: 20, jamMakan: [P(6, 7), P(15, 16)] },
  ikan:     { nama: 'Ikan', emoji: '🐠', tag: 'tropical_fish', makan: 1, air: 0, jamMakan: [P(7, 8), P(16, 17)] },
  kelinci:  { nama: 'Kelinci', emoji: '🐰', tag: 'rabbit', makan: 25, air: 250, jamMakan: [P(6, 7), P(18, 19)] },
  hamster:  { nama: 'Hamster', emoji: '🐹', tag: 'hamster', makan: 10, air: 20, jamMakan: [P(18, 19)] },
  kambing:  { nama: 'Kambing', emoji: '🐐', tag: 'goat', makan: 200, air: 3000, jamMakan: [P(7, 8), P(16, 17)] },
  domba:    { nama: 'Domba', emoji: '🐑', tag: 'sheep', makan: 200, air: 3000, jamMakan: [P(7, 8), P(16, 17)] },
  sapi:     { nama: 'Sapi', emoji: '🐮', tag: 'cow', makan: 1500, air: 40000, jamMakan: [P(6, 8), P(16, 18)] },
  kuda:     { nama: 'Kuda', emoji: '🐴', tag: 'horse', makan: 1000, air: 30000, jamMakan: [P(6, 8), P(16, 18)] },
  kurakura: { nama: 'Kura-kura', emoji: '🐢', tag: 'turtle', makan: 5, air: 0, jamMakan: [P(9, 10)] },
  reptil:   { nama: 'Reptil', emoji: '🦎', tag: 'lizard', makan: 5, air: 20, jamMakan: [P(9, 10)] },
  lainnya:  { nama: 'Lainnya', emoji: '🐾', tag: 'paw_prints', makan: 50, air: 200, jamMakan: [P(6, 7), P(17, 18)] },
};

// Warna pita kartu tiap jenis. Semuanya terang supaya tulisan gelap di atasnya terbaca.
export const JENIS_WARNA = { kucing: '#9CD0EE', anjing: '#F8CE5E', ayam: '#A9D383', bebek: '#F6C0AB', burung: '#F8CE5E', ikan: '#94C3F6', kelinci: '#F7B9B4', hamster: '#93CFC0', kambing: '#CFDF95', domba: '#B6D4ED', sapi: '#A3D083', kuda: '#F6D684', kurakura: '#EBD29B', reptil: '#F5A683', lainnya: '#F3D27C' };
export const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const cek = { nama: 'Cek kesehatan', ulang: 6, info: 'Pemeriksaan umum oleh dokter hewan.' };
const rabies = { nama: 'Rabies', ulang: 12, info: 'Ada vaksin yang berlaku 1 tahun dan 3 tahun. Lihat buku vaksin, dan ikuti jadwal dinas kalau tinggal di daerah rabies.' };
const cacing = { nama: 'Obat cacing', ulang: 3, info: 'Bukan vaksin, tapi biasa dicatat bersama. Jaraknya ditentukan dokter hewan.' };
const pmk = { nama: 'PMK (mulut dan kuku)', ulang: 6, info: 'Dosis kedua 3 sampai 4 minggu setelah yang pertama, lalu diulang sekitar tiap 6 bulan.' };
const antraks = { nama: 'Antraks', ulang: 12, info: 'Untuk daerah yang dianjurkan dinas peternakan. Jadwalnya berbeda di daerah wabah.' };
const flu = { nama: 'Flu burung (AI)', ulang: 0, info: 'Tanyakan kebutuhan dan jadwalnya ke dinas peternakan setempat.' };
const anak = 'mulai umur 6 sampai 8 minggu, diulang tiap 2 sampai 4 minggu sampai umur 16 minggu, lalu sekitar umur 6 bulan. Setelah dewasa, jaraknya ditentukan dokter hewan, biasanya 1 sampai 3 tahun.';
export const VAKSIN = {
  kucing: [{ nama: 'Tricat (F3)', ulang: 12, info: 'Panleukopenia, calici, dan herpes. Anak kucing ' + anak }, rabies, cacing],
  anjing: [{ nama: 'Distemper, hepatitis, parvo', ulang: 12, info: 'Anak anjing ' + anak }, rabies, { nama: 'Leptospirosis', ulang: 12, info: 'Tanyakan ke dokter hewan apakah diperlukan di daerahmu.' }, cacing],
  ayam: [{ nama: 'ND (tetelo)', ulang: 3, info: 'Pola yang umum untuk ayam kampung: umur 4 hari, 4 minggu, 3 bulan, lalu tiap 3 bulan.' }, { nama: 'Gumboro (IBD)', ulang: 0, info: 'Diberikan saat masih anak ayam. Tanyakan umur yang tepat ke petugas.' }, flu],
  bebek: [flu, cek],
  kelinci: [cek, { nama: 'RHD', ulang: 0, info: 'Tanyakan ke dokter hewan apakah vaksinnya tersedia di daerahmu.' }],
  kambing: [pmk, antraks, cacing],
  domba: [pmk, antraks, cacing],
  sapi: [pmk, { nama: 'SE (ngorok)', ulang: 12, info: 'Umumnya setahun sekali, saat tidak ada kejadian penyakit.' }, antraks, { nama: 'LSD (lato-lato)', ulang: 0, info: 'Ikuti jadwal dari dinas peternakan setempat.' }],
  kuda: [{ nama: 'Tetanus', ulang: 12, info: 'Pastikan jadwalnya dengan dokter hewan.' }, { nama: 'Influenza kuda', ulang: 12, info: 'Pastikan jadwalnya dengan dokter hewan.' }, cek],
};
export const vaksinUntuk = (j) => VAKSIN[j] || [cek];
export const tanpaVaksin = (j) => ['burung', 'ikan', 'hamster', 'kurakura', 'reptil'].includes(j);
