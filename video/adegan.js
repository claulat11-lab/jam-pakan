// Semua adegan. Tiap adegan digambar dari waktu cerita, jadi bisa diputar, dijeda, dan digeser ke mana saja.
import { c, L, T, W, P, R, O, E, G, alfa, garis, tulis, lebarTulis, klem, campur, maju, halus, keluar, masuk, pantul, h, antara, titik, acak, kurva, kamera, klip, pendar, gradasi } from './lukis.js';
import { hewan, kepala, orang, tangan, gelembung, HEWAN } from './tokoh.js';
import { halaman, malam, skuter, dapur, kantor, meja, kota, klinik, langit, gelap, pot } from './tempat.js';
import { esp32, pinEsp, PIN, TERMINAL, modulRelay, adaptor, mesinPakan, kakiMotor, MOTOR, mangkuk, jatuhan, kotakAlat, kabelPasang, label, dioda, hp, diHp, laptop, router, gelombang, awanServer, kunci, perisai, KABEL, PAKAN, butiran } from './rakitan.js';

export const S = { jenis: 'kucing', img: {}, letak: {}, saat: {}, kal: {}, bab: [], qr: null, n: 0, sorot: null };
const ev = (n, d = 0) => S.saat[n] + d, kal = (i) => S.kal[i], J = () => S.jenis, D = () => HEWAN[S.jenis];
const HPX = 1300, HPY = 462, HPS = .95;

// ---------- pembantu ----------
// Hewan mengelilingi mangkuk. Angka: geser x, geser y, arah hadap.
const TEMPAT = { kucing: [[-150, 8, 1], [152, 0, -1]], ayam: [[22, -66, -1], [-218, -34, 1], [226, -28, -1], [-122, 14, 1], [128, 8, -1]], kambing: [[330, -58, -1], [-196, 10, 1], [198, 2, -1]] };
function kawanan(x, y, s, t, o = {}) {
  const j = o.jenis || J(), A = TEMPAT[j], n = Math.min(o.jumlah ?? HEWAN[j].jumlah, A.length);
  A.slice(A.length - Math.ceil(n)).forEach(([dx, dy, a], i) => {
    const telat = i * .16, m = o.datang === undefined ? 1 : halus(klem(o.datang * (1 + (A.length - 1) * .16) - telat)), jauh = (1 - m) * (o.dari ?? 900), jalan = m > 0 && m < 1, X = x + dx * s + jauh;
    const mun = o.muncul ? pantul(maju(t, o.muncul + i * .22, o.muncul + i * .22 + .4)) : 1; if (mun <= 0) return;
    G(X, y + dy * s, () => hewan(j, 0, 0, s * mun, S.n, { n: i, arah: jalan && !o.mundur ? ((o.dari ?? 900) > 0 ? -1 : 1) : a, pose: jalan ? 'jalan' : o.pose, senang: o.senang, lompat: o.lompat }));
    if (o.kata && i === n - 1) gelembung(X + a * 30 * s, y + dy * s - (j === 'kambing' ? 250 : j === 'ayam' ? 190 : 176) * s, o.kata, pantul(o.kataBesar ?? 1), { ukuran: 32, sisi: a });
  });
}
function layar(U, t) { let i = 0; while (i < U.length - 1 && t >= U[i + 1].t + (U[i + 1].ketuk ? .14 : 0)) i++; const a = U[i], z = a.t + (a.ketuk ? .14 : 0), x = i ? maju(t, z, z + (a.lama || .34)) : 1; return { layar: S.img[(x < 1 ? U[i - 1] : a).g], ke: x < 1 ? S.img[a.g] : null, x, cara: a.cara, ketuk: U.filter((q) => q.ketuk).map((q) => [...q.ketuk, maju(t, q.t - .04, q.t + .5)]) }; }
// HP besar dengan jari yang mengetuk. U: daftar layar { t, g, cara, ketuk }.
function hpBesar(U, t, o = {}) {
  const m = o.masuk === undefined ? 1 : keluar(maju(t, o.masuk, o.masuk + .55)), k = o.keluar === undefined ? 0 : masuk(maju(t, o.keluar, o.keluar + .4)); if (m <= 0 || k >= 1) return;
  S.hp = ((o.x ?? HPX) > 800 ? 1 : -1) * m * (1 - k); const x = o.x ?? HPX, y = (o.y ?? HPY) + (1 - m) * 900 + k * 900, s = o.s ?? HPS, g = o.getar ? Math.sin(S.n * 70) * .012 * o.getar : 0;
  hp(x, y, s, { ...layar(U, t), putar: g, mati: o.mati, atas: o.atas });
  for (const q of U) { if (!q.ketuk) continue; const [px, py] = diHp(x, y, s, 0, ...q.ketuk), tunda = S.sorot === q.id && q.id, a = keluar(maju(t, q.t - .75, q.t - .1)), b = masuk(maju(t, q.t + .22, q.t + .7)); if (a <= 0 || b >= 1) continue; const e = Math.max(1 - a, b), tekan = t > q.t - .05 && t < q.t + .12 ? .95 : 1; if (tunda) { sorotan(px, py, 74); continue; } tangan(px + e * 260 + 2, py + e * 560 + 2 + Math.sin(S.n * 4) * 2, .58 * tekan, 'tunjuk'); }
}
export function sorotan(x, y, r = 60, w = '#fff') { const m = c.getTransform(); S.titik = [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; if (S.bantu === false) return; const q = (S.n * .9) % 1; alfa(1 - q, () => O(x, y, r * (.62 + q * .75), null, w, 8)); alfa(.9, () => O(x, y, r * .62, null, W.jagung, 7)); }
const klikTeks = (x, y, t, a, teks = 'KLIK!') => { const q = maju(t, a, a + .75); if (q <= 0 || q >= 1) return; G(x, y, () => { alfa(1 - masuk(q), () => { for (let i = 0; i < 9; i++) { const r = i * .698, d = 74 + q * 40; garis([[Math.cos(r) * d * 1.3, Math.sin(r) * d * .7], [Math.cos(r) * (d + 26) * 1.3, Math.sin(r) * (d + 26) * .7]], W.jagung, 9); } tulis(teks, 0, 18, 56, W.jagung, { tepi: W.tinta, tebal: 14 }); }); }, pantul(maju(t, a, a + .22)), -.08); };
const pil = (x, y, teks, o = {}) => { const u = o.u || 30, l = lebarTulis(teks, u) + (o.ikon ? u * 1.3 : 0) + 44, a = o.a ?? 1; if (a <= 0) return; G(x, y, () => { R(-l / 2, -u * .95, l, u * 1.9, u, o.isi || W.kertas); if (o.ikon) { O(-l / 2 + u * .95, 0, u * .52, o.warnaIkon || W.daun); garis([[-l / 2 + u * .7, 0], [-l / 2 + u * .9, u * .2], [-l / 2 + u * 1.25, -u * .22]], '#fff', 5); } tulis(teks, o.ikon ? u * .5 : 0, u * .35, u, o.warna || W.tinta); }, pantul(a)); };
// Kartu: x,y pojok kiri atas.
const kartu = (x, y, w, t, a, fn, isi = W.kertas) => { if (a <= 0) return; G(x + w / 2, y + t / 2, () => { alfa(.2, () => R(-w / 2 + 8, -t / 2 + 12, w, t, 28, '#000')); R(-w / 2, -t / 2, w, t, 28, isi); c.translate(-w / 2, -t / 2); fn(); }, pantul(a)); };
const jamDinding = (x, y, r, jam) => { O(x + 5, y + 7, r, 'rgba(0,0,0,.2)'); O(x, y, r, W.kertas, W.tinta, r * .11); for (let i = 0; i < 12; i++) G(x, y, () => garis([[0, -r * .8], [0, -r * .7]], W.tinta, i % 3 ? 3 : 6), 1, i * Math.PI / 6); G(x, y, () => garis([[0, 6], [0, -r * .46]], W.tinta, r * .1), 1, (jam % 12) / 12 * Math.PI * 2); G(x, y, () => garis([[0, 8], [0, -r * .68]], W.bata, r * .065), 1, (jam % 1) * Math.PI * 2); O(x, y, r * .08, W.tinta); };
const amplop = (x, y, w, s = 1, r = 0) => G(x, y, () => { pendar(0, 0, 90, w, .55); R(-38, -27, 76, 54, 10, w); garis([[-28, -15], [0, 6], [28, -15]], '#fff', 6); R(-13, 4, 26, 20, 5, '#fff'); c.beginPath(); c.arc(0, 4, 8, Math.PI, 0); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); }, s, r);
const mejaKerja = () => { c.fillStyle = '#C48F5C'; c.fillRect(-900, -900, 3600, 2900); for (let i = 0; i < 9; i++) { alfa(.5, () => garis([[-800, i * 130 - 90], [2500, i * 130 - 90]], '#AD7846', 5)); for (let q = 0; q < 5; q++) alfa(.35, () => garis(`M${q * 370 + acak(i * 5 + q) * 200} ${i * 112 + 60}q80 ${acak(i + q) * 24 - 12} 190 0`, '#AD7846', 4)); } };
const obeng = (x, y, r) => G(x, y, () => { alfa(.2, () => R(-10, -4, 250, 30, 12, '#000')); R(0, -15, 110, 30, 12, W.bata); R(110, -5, 120, 10, 2, '#B9C4C9'); }, 1, r);

// Bagian dalam kandang dari dekat. Mesin pakan di kiri, mangkuk di bawah corongnya.
const MS = { x: 610, y: 292, s: 1 }, MK = { x: 806, y: 672, s: 1.12 }, KA = { x: 170, y: 300, s: 1.45 };
function kandangDekat(t, o = {}) {
  const jam = o.jam ?? 12; c.fillStyle = '#A5693A'; c.fillRect(-300, -300, 2200, 1000); for (let i = 0; i < 9; i++) { alfa(.55, () => garis([[-300, i * 74 + 24], [1900, i * 74 + 24]], '#8A5329', 6)); for (let q = 0; q < 4; q++) O(-60 + q * 470 + (i % 2) * 210, i * 74 + 60, 5, '#8A5329'); }
  R(1090, 70, 330, 250, 10, '#6E4120'); klip(() => { c.beginPath(); c.rect(1108, 88, 294, 214); }, () => G(1108, 88, () => { G(0, 0, () => langit(jam, S.n, 700, -100, 1900), .2); P('M-10 180c80-30 200-30 320 0v60H-10z', '#7DB45C'); })); garis([[1255, 80], [1255, 310]], '#6E4120', 10); R(1076, 312, 358, 18, 6, '#5A3418');
  P('M-300 556h2200v800h-2200z', '#D9AF5C'); for (let i = 0; i < 90; i++) { const x = -60 + acak(i) * 1740, y = 580 + acak(i + 200) * 310; garis([[x, y], [x + 26 + acak(i + 9) * 30, y - 10 + acak(i + 4) * 20]], i % 3 ? '#C4963C' : '#EBCB85', 5); } P('M-300 550h2200v22h-2200z', '#7A4B22');
  const on = o.nyala || 0, [px, py] = kakiMotor('plus', MS.x, MS.y, MS.s), [mx, my] = kakiMotor('minus', MS.x, MS.y, MS.s);
  garis(`M${KA.x + 70} ${KA.y - 10}C${KA.x + 110} ${KA.y - 10} ${px - 60} ${py} ${px} ${py}`, on ? '#4E97EE' : '#2A6CC4', 8); garis(`M${KA.x + 70} ${KA.y + 20}C${KA.x + 110} ${KA.y + 40} ${mx - 60} ${my} ${mx} ${my}`, '#46554F', 8); garis(`M${KA.x} ${KA.y + 60}C${KA.x} 470 60 470 -20 450`, '#22303A', 10);
  if (on) garis(`M${KA.x + 70} ${KA.y - 10}C${KA.x + 110} ${KA.y - 10} ${px - 60} ${py} ${px} ${py}`, '#FFF3C4', 4, { putus: [4, 22], geser: -S.n * 120 });
  R(MS.x - 90, MS.y + 44, 30, 60, 4, '#6E4120'); R(MS.x + 70, MS.y + 44, 30, 60, 4, '#6E4120'); R(MS.x - 120, MS.y + 96, 250, 18, 5, '#6E4120');
  kotakAlat(KA.x, KA.y, KA.s, { lampu: o.lampu ?? 1, nyala: on }); mesinPakan(MS.x, MS.y, MS.s, J(), { isi: o.isi ?? .82, putar: o.putar || 0, getar: on });
  if (o.sensor) { G(MS.x + 270, MS.y + 20, () => { R(-54, -10, 40, 14, 3, '#6E4120'); R(-22, -26, 52, 46, 8, '#F3EEE2'); c.beginPath(); c.arc(4, 20, 20, 0, Math.PI); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#C9D6DB'; c.lineWidth = 3; c.stroke(); O(22, -16, 4, o.sensor > 1 ? '#FF6A4D' : '#C9D6DB'); if (o.sensor > 1) pendar(22, -16, 34, '#FF5A3C', 1); }); }
}
const putaran = (t, a, b) => { const q = klem(t, a, b) - a; return q * 1.6; };
const pakanJatuh = (t, a, b, rapat = 30) => jatuhan(J(), MS.x + MOTOR.keluar[0], MS.y + 56, MK.y - MS.y - 118, t, a, b, { rapat });

// ---------- bab ----------
function pagi(t) {
  const m = ev('motor_jalan'), p = ev('pintu'), g = kal('p2').a - 1.5;
  if (t < g + .5) {
    const z = h(t, 1.4, 2.9), jl = keluar(maju(t, p + .35, p + 2.9)), naik = t > p + 3, sx = 690 + masuk(maju(t, m, m + 2.1)) * 1300;
    kamera(campur(1250, 800, z), campur(640, 450, z), campur(1.75, 1, z), () => {
      halaman(6.05 + t * .02, S.n, { pintu: h(t, p, p + .5) * (1 - h(t, p + 1.3, p + 1.8)) });
      mangkuk(1250, 780, .8, 0, J()); kawanan(1250, 774, .82, t, { kata: t < 2.4 || t > m + .8 ? 'Lapar!' : '', kataBesar: t < 2.4 ? maju(t, .5, .9) : maju(t, m + .8, m + 1.1) });
      if (t > p + .3 && !naik) orang(campur(252, 640, jl), campur(712, 786, jl), campur(.46, .68, jl), S.n, { jalan: jl < .985, tas: 1, rambut: 'helm', cemas: 1, tanpaBayang: jl < .1 });
      if (naik) G(sx, 786, () => { const go = t > m, r = go ? -.03 : 0; G(0, 0, () => { orang(-40, 0 - 14, .68, S.n, { tas: 1, rambut: 'helm', cemas: !go, duduk: 100, kakiKanan: [58, -14], kakiKiri: [52, -14], tanganKanan: [146, -222], tanganKiri: [140, -222], condong: .1, tanpaBayang: 1 }); skuter(0, 0, 1, S.n, { jalan: go }); }, 1, r); }); else skuter(690, 786, 1, S.n);
      malam(6.05 + t * .02);
    });
  }
  if (t >= g + .3) {
    const a = kal('p2').a + .7, b = a + 2.8, isi = maju(t, a + .5, b + .3); kandangDekat(t, { jam: 6.6, nyala: t > a && t < b, putar: putaran(t, a, b), isi: .82 - isi * .08 }); kawanan(MK.x, MK.y + 30, 1.24, t, { datang: maju(t, a - .6, a + 1.3), pose: 'makan', dari: 1000 }); pakanJatuh(t, a + .4, b); mangkuk(MK.x, MK.y + 32, MK.s, isi, J());
    klikTeks(KA.x + 30, KA.y - 130, t, a); const u = ev('judul'), q = h(t, u, u + .5);
    if (q > 0) { alfa(q * .72, () => { c.fillStyle = W.tinta; c.fillRect(-10, -10, L + 20, T + 20); }); judulBesar(t, u, 'Beri makan tepat waktu, dari mana saja'); }
  }
  sapu(t, g + .5);
}
function judulBesar(t, u, sub, y = 400) {
  ['ayam', 'kucing', 'kambing'].forEach((j, i) => { const q = pantul(maju(t, u + .15 + i * .1, u + .6 + i * .1)); kepala(j, 560 + i * 240, y - 118 + (1 - q) * 160, 1.9 * Math.max(.01, q), S.n, { n: i, miring: (i - 1) * .06 }); });
  const q = pantul(maju(t, u + .05, u + .5)); G(800, y + 70, () => { alfa(.3, () => R(-430, -92, 868, 210, 48, '#000')); R(-434, -104, 868, 210, 48, W.jagung); garis([[-394, -78], [394, -78]], W.tinta, 5, { putus: [16, 14] }); tulis('Jam Pakan', 0, 62, 148, W.tinta); }, q);
  if (sub) alfa(maju(t, u + .5, u + .8), () => tulis(sub, 800, y + 246, 42, W.krem, { berat: 500 }));
}
function isi(t) {
  const a = kal('i1').a, j = J(), k = ev('ketuk_jenis'), n = ev('isi_jumlah'), s = ev('ketuk_simpan'), q = ev('ke_jadwal'), b = ev('banyak'), F = S.letak, jm = D().jumlah;
  halaman(9.4, S.n, { rumahX: -170, kandangX: 1700 });
  const lain = ['kucing', 'ayam', 'kambing'].filter((x) => x !== j), pst = t > b ? h(t, b, b + .7) : 0;
  if (pst > 0) lain.forEach((x, i) => kawanan(i ? 930 : 560, i ? 640 : 634, .58, t, { jenis: x, muncul: b + .2 + i * .25, jumlah: 3 }));
  kawanan(campur(740, 760, pst), 752, campur(1, .88, pst), t, { muncul: k + .3, jumlah: t < n + .2 ? 1 : jm, senang: t > s && t < s + 1.6, lompat: t > s + .2 && t < s + 1.6 ? 1 : 0 });
  orang(330, 762, .92, S.n, { tanganKanan: [78, -262], tanganKiri: [70, -250], tunduk: .16, tatap: 1, pegang: () => R(-6, -52, 30, 58, 6, '#0E171C') });
  if (t > n) pil(740, 500, `${Math.min(jm, 1 + Math.floor(maju(t, n, n + .22 * (jm - 1)) * (jm - 1) + .001))} ekor`, { a: maju(t, n, n + .3) * (1 - maju(t, s + .5, s + .8)), u: 40 });
  if (t > q) D().jam.forEach((x, i) => { const e = maju(t, q + .5 + i * .25, q + .9 + i * .25) * (1 - maju(t, b, b + .3)); if (e > 0) G(620 + i * 250, 430, () => { jamDinding(0, -46, 62, Number(x.slice(0, 2))); pil(0, 58, `Makan ${x}`, { u: 30 }); }, pantul(e)); });
  hpBesar([{ t: 0, g: 'kosong' }, { t: a - .15, g: 'form', cara: 'naik', ketuk: F.kosong.tambah }, { t: k, g: `${j}-pilih`, lama: .1, ketuk: F.form[j], id: 'ketuk_jenis' }, { t: n - .5, g: `${j}-jumlah0` }, { t: n, g: `${j}-jumlah`, lama: .5, ketuk: F[`${j}-jumlah0`].tambah }, { t: s - 1.1, g: `${j}-simpan` }, { t: s, g: `${j}-rumah`, ketuk: F[`${j}-simpan`].simpan, id: 'ketuk_simpan' }, { t: q, g: `${j}-jadwal`, ketuk: F[`${j}-rumah`].hewan }, { t: b, g: 'banyak' }], t, { masuk: S.bab[1].a + .1 });
}
function ingat(t) {
  const d = ev('dering'), k = ev('ketuk_sudah'), w = kal('g2').a - .7, u = ev('tuang'), jm = Number(D().jam[1].slice(0, 2)), j = J();
  if (t < w) {
    dapur(S.n, { jam: jm + .1 }); jamDinding(560, 130, 66, jm); const lihat = t > ev('tengok');
    orang(960, 905, 1.24, S.n, lihat ? { celemek: W.bata, arah: -1, tanganKanan: [70, -190], senang: 0, bicara: 0 } : { celemek: W.bata, tanganKanan: [150 + Math.sin(S.n * 5) * 16, -276 + Math.cos(S.n * 5) * 6], tunduk: .1, pegang: () => garis([[0, 0], [60, -30]], '#8C5A30', 10) });
    const gt = t > d && t < d + 1.9 ? 1 : 0, sx = gt * Math.sin(S.n * 80) * 3; G(560 + sx, 520, () => { P('M-46 40l30-52h40l-6 52z', '#22303A'); hp(0, -44, .24, { layar: S.img[`${j}-ingat`], mati: t < d }); }, 1, sx * .006); if (gt) { gelombang(500, 470, S.n, W.jagung, { sudut: Math.PI, r: 60 }); gelombang(620, 470, S.n, W.jagung, { sudut: 0, r: 60 }); }
    hpBesar([{ t: 0, g: `${j}-ingat` }], t, { masuk: ev('layar_ingat') });
  } else {
    halaman(jm + .15, S.n, { rumahX: -260, kandangX: 1560 }); const f = maju(t, u + .2, u + 1.9), tg = t > u - .1 && t < u + 2;
    kawanan(660, 752, 1.02, t, { datang: maju(t, w - .3, u + 1.1), dari: 800, pose: t > u + .7 ? 'makan' : 'diam' });
    orang(370, 734, .98, S.n, { tanganKanan: tg ? [178, -262] : [70, -210], tanganKiri: tg ? [140, -236] : [60, -200], tunduk: .12, condong: tg ? .1 : 0, senang: t > u + 2, pegang: () => G(0, 0, () => { P('M-44-62h70c8 40 10 70 2 104h-76c-8-34-4-70 4-104z', W.daun); R(-34, -22, 52, 34, 6, W.krem); kepala(j, -8, -6, .26); P('M-44-62l8-14h54l8 14z', '#1E5B3D'); }, 1, tg ? 1.9 : .1) });
    jatuhan(j, 612, 540, 152, t, u + .2, u + 1.9, { rapat: 46, lebar: 26 }); mangkuk(660, 756, 1.02, f, j);
    hpBesar([{ t: 0, g: `${j}-ingat` }, { t: k, g: `${j}-sudah`, ketuk: S.letak[`${j}-ingat`].sudah, id: 'ketuk_sudah' }], t); malam(jm + .15, .3); if (t > k + .3) pil(720, 350, 'Tercatat sudah makan', { a: maju(t, k + .3, k + .6), ikon: 1, u: 34 });
  }
  sapu(t, w);
}
// Kabel ESP32 ke relay. Posisi papan ESP32 dan modul relay di meja.
const PA = { ex: 250, ey: 100, mx: 960, my: 100, s: 1 };
const lengkung = (id, Q) => { const k = KABEL[id], a = pinEsp(k.dari), b = PIN[k.ke], s = Q.s, A = [Q.ex + a[0] * s, Q.ey + a[1] * s], B = [Q.mx + b[0] * s, Q.my + b[1] * s], j = B[0] - A[0]; return id === 'r-v5' ? [A[0], A[1], A[0] - 210 * s, A[1] + 190 * s, B[0] - 330 * s, B[1] + 250 * s, B[0], B[1]] : [A[0], A[1], A[0] + j * .45, A[1], B[0] - j * .45, B[1], B[0], B[1]]; };
const RELAY = ['r-gnd', 'r-vcc', 'r-v5', 'r-in1'];
function kabelTerpasang(Q, t, n = 4, o = {}) { RELAY.slice(0, n).forEach((id) => kabelPasang(lengkung(id, Q), KABEL[id].warna, t, -9, -8, -7, { tebal: 11 * Q.s, ...o[id] })); }
function relay(t) {
  mejaKerja(); obeng(90, 806, -.12); const m = ev('muncul') - .4, u = h(t, kal('r2').a - .75, kal('r2').a + .1), cb = halus(maju(t, ev('cabut_usb'), ev('cabut_usb') + .9));
  const mun = (i) => pantul(maju(t, m + i * .62, m + i * .62 + .4)), P4 = [[70, 170, .78], [370, 170, .78], [1010, 440, .72], [1262, 236, .86]];
  const Q = { ex: campur(P4[0][0], PA.ex, u), ey: campur(P4[0][1], PA.ey, u), mx: campur(P4[1][0], PA.mx, u), my: campur(P4[1][1], PA.my, u), s: campur(.78, 1, u) }, id = RELAY.find((x) => t < ev(x, 1.1) && t > ev(x) - 3 && t > kal({ 'r-gnd': 'r3', 'r-vcc': 'r4', 'r-v5': 'r5', 'r-in1': 'r6' }[x]).a - .3), so = id ? [KABEL[id].dari, KABEL[id].ke] : [];
  if (u < 1) alfa(1 - u, () => { G(P4[2][0] + u * 700, P4[2][1], () => { mesinPakan(0, 0, .72 * Math.max(.01, mun(2)), J(), { isi: .7 }); }); if (mun(2) > .5) tulis('Motor pakan', P4[2][0] + u * 700 - 20, P4[2][1] + 96, 34, W.krem); G(P4[3][0] + u * 700, P4[3][1], () => adaptor(0, 0, .86 * Math.max(.01, mun(3)), {})); });
  const usb = t < ev('cabut_usb') + 1.2; if (usb && mun(0) > .8) { const y0 = Q.ey + 648 * Q.s + cb * 170, x0 = Q.ex + 130 * Q.s; garis([[x0, y0 + 40], [x0 - 6, 1000]], '#22303A', 15); R(x0 - 22, y0 - 2, 44, 60, 8, '#33424B'); if (cb < .3) R(x0 - 15, y0 - 16, 30, 16, 2, '#B9C4C9'); else R(x0 - 15, y0 - 24, 30, 24, 2, '#B9C4C9'); }
  G(Q.ex + 130 * Q.s, Q.ey + 320 * Q.s, () => esp32(-130 * Q.s, -320 * Q.s, Q.s, { lampu: 0, sorot: so.map((x) => x + (x === 'VIN' ? '<' : '>')) }), Math.max(.01, mun(0)));
  G(Q.mx + 195 * Q.s, Q.my + 320 * Q.s, () => modulRelay(-195 * Q.s, -320 * Q.s, Q.s, { lepas: maju(t, ev('lepas_jumper'), ev('lepas_jumper') + 1.1), sorot: so }), Math.max(.01, mun(1)));
  if (t > ev('cabut_usb') + .5 && t < kal('r3').a) pil(730, 730, 'Listrik sudah dicabut', { a: maju(t, ev('cabut_usb') + .5, ev('cabut_usb') + .8), ikon: 1, u: 32 });
  const lj = ev('lepas_jumper'); if (t < lj + .1 && t > kal('r2').a + 1.6) sorotan(Q.mx + 20, Q.my + 523, 84);
  RELAY.forEach((x, i) => { const e = ev(x), a = kal(['r3', 'r4', 'r5', 'r6'][i]).a, kiri = x === 'r-v5'; kabelPasang(lengkung(x, Q), KABEL[x].warna, t, a - .1, e - .35, e + .65, { ...(kiri ? { rA: 0, geserA: -46 } : {}), arus: x === 'r-in1' && t > e + 1 }); });
  if (id) { const q = KABEL[id]; label(735, 60, `${q.no}.  ${q.dari} ke ${q.ke}`, q.warna, maju(t, kal({ 'r-gnd': 'r3', 'r-vcc': 'r4', 'r-v5': 'r5', 'r-in1': 'r6' }[id]).a, kal({ 'r-gnd': 'r3', 'r-vcc': 'r4', 'r-v5': 'r5', 'r-in1': 'r6' }[id]).a + .3)); if (S.sorot === id) sorotan(Q.mx + PIN[q.ke][0], Q.my + PIN[q.ke][1], 46); }
}
function tes(t) {
  const w1 = kal('t2').a - .5, w2 = kal('t3').a - .5, j = J(), kd = ev('kode'), bi = ev('biru'), ny = ev('ketuk_nyala');
  if (t < w1) {
    mejaKerja(); const p = maju(t, ev('laptop') + .1, ev('selesai_program')); garis('M860 500C980 640 1040 850 1180 840S1246 790 1246 760', '#22303A', 15); laptop(480, 330, 1, p, t); esp32(1130, 130, .96, { lampu: Math.sin(S.n * 22) > 0 ? .8 : 0 }); R(1233, 744, 44, 56, 8, '#33424B');
    if (p < 1) { const q = (S.n * .8) % 1, [x, y] = kurva([860, 500, 980, 640, 1040, 850, 1180, 840], q); O(x, y, 12, W.jagung); pendar(x, y, 50, W.jagung, .8); }
  } else if (t < w2) {
    c.fillStyle = '#DCEBE3'; c.fillRect(0, 0, L, T); R(-20, 720, 1660, 200, 0, '#B98A5C'); R(-20, 708, 1660, 16, 0, '#8C5A30'); for (let i = 0; i < 3; i++) alfa(.5, () => R(560 + i * 190, 60, 150, 110, 10, '#C8DED2'));
    const nyala = t > bi ? 1 : t > kd + 3 ? (Math.sin(S.n * 4) > 0 ? 1 : 0) : Math.sin(S.n * 24) > 0 ? 1 : 0;
    hpBesar([{ t: 0, g: 'kode' }], t, { x: 270 }); router(820, 672, 1.15, S.n, { sinyal: t > kd + 2.6 }); esp32(1160, 60, .98, { lampu: nyala, warnaNama: W.tinta, nama: false }); tulis('ESP32', 1287, 40, 32, W.tinta);
    const jl = (A, B, a, w) => { const q = maju(t, a, a + 1.1); if (q <= 0 || q >= 1) return; const p = titik(A, B, halus(q)); kunci(p[0], p[1] - Math.sin(q * Math.PI) * 130, 1, w, 0, -.3); }; jl([500, 520], [1230, 480], kd + 1.4, W.jagung); garis([[470, 330], [650, 250]], 'rgba(18,48,43,0)', 1);
    if (t > kd + 1.2 && t < bi) pil(820, 250, 'Kode pasang disalin ke ESP32', { a: maju(t, kd + 1.2, kd + 1.5), u: 30 }); if (t > bi) { pil(820, 330, 'Terhubung', { a: maju(t, bi, bi + .3), ikon: 1, u: 44 }); garis([[930, 540], [1130, 510]], '#2A6CC4', 8, { putus: [2, 24], geser: -S.n * 60 }); }
  } else {
    mejaKerja(); const Q = { ex: 60, ey: 110, mx: 620, my: 110, s: .94 }, on = t > ny + .3 && t < ny + 2.3 ? 1 : 0; esp32(Q.ex, Q.ey, Q.s, { lampu: 1 }); modulRelay(Q.mx, Q.my, Q.s, { nyala: on, klik: on ? maju(t, ny + .3, ny + 1) : t > ny + 2.3 && t < ny + 2.8 ? maju(t, ny + 2.3, ny + 2.8) : 0 }); kabelTerpasang(Q, 9, 4, { 'r-v5': { rA: 0 }, 'r-in1': { arus: on } });
    garis([[Q.ex + 122, Q.ey + 650], [Q.ex + 118, 1000]], '#22303A', 14); R(Q.ex + 101, Q.ey + 608, 42, 54, 8, '#33424B');
    klikTeks(470, 330, t, ny + .3); klikTeks(470, 330, t, ny + 2.3, 'klik'); if (on) pil(790, 742, `Menyala ${(t - ny - .3).toFixed(1).replace('.', ',')} detik`, { u: 34 }); else if (t > ny + 2.3) pil(790, 742, 'Relay siap dipakai', { ikon: 1, u: 34, a: maju(t, ny + 2.4, ny + 2.7) });
    hpBesar([{ t: 0, g: 'cek' }, { t: ny, g: 'cek2', ketuk: S.letak.cek.nyala, id: 'ketuk_nyala' }], t, { x: 1340, masuk: ev('cek') - .5 });
  }
  sapu(t, w1); sapu(t, w2);
}
const rumahKecil = (x, y, s, w, g) => G(x, y, () => { R(-120, -150, 240, 150, 6, '#F6E6C8'); R(-34, -100, 68, 100, 4, '#8C5A30'); O(22, -48, 5, W.jagung); for (const q of [-104, 50]) { R(q, -112, 54, 50, 5, '#7A4B22'); R(q + 5, -107, 44, 40, 3, '#FFD978'); } P('M-156-146L-90-230H90L156-146z', w); R(-160, -152, 320, 14, 5, g); }, s);
function milik(t) {
  const al = ev('alamat'), w = kal('m3').a - .5, X = [290, 800, 1310], WR = [W.air, W.jagung, W.bata], NM = ['Rumah tetangga', 'Rumahmu', 'Rumah orang lain'], KD = ['Alamat A', 'Alamat B', 'Alamat C'], vf = ev('verif');
  if (t < w) {
    langit(19.1, S.n, 760); P('M-20 690c400-40 1200-40 1660 0v300H-20z', '#3F6B4A'); P('M-20 760h1660v30H-20z', '#33573D');
    awanServer(800, 150, 1.12); tulis('Server bersama', 800, 292, 30, W.krem); const D2 = X.map((x) => [x + 128, 640]);
    X.forEach((x, i) => { garis(`M${x} 460C${x} 330 ${campur(x, 800, .6)} 250 ${campur(x, 800, .8)} 210`, i === 1 ? '#F7D27A' : '#8FA8C8', 5, { putus: [3, 18], geser: -S.n * 26 }); rumahKecil(x - 20, 700, 1.05, ['#4E7FA8', '#C9512F', '#6D5A8C'][i], ['#3C6687', '#8E2B17', '#54446E'][i]); kotakAlat(...D2[i], .82, { lampu: 1, nyala: 0 }); pil(x - 20, 748, NM[i], { u: 26, isi: i === 1 ? W.jagung : W.kertas }); });
    X.forEach((x, i) => { const q = (S.n * .45 + i * .31) % 1; if (t > kal('m2').a - .4) return; const p = q < .5 ? titik([x - 40, 470], [800, 190], halus(q * 2)) : titik([800, 190], [x + 128, 590], halus(q * 2 - 1)); amplop(p[0], p[1], WR[i], .62); });
    X.forEach((x, i) => { const a = maju(t, al + i * .35, al + i * .35 + .35); if (a <= 0) return; G(x + (i === 1 ? 0 : 0), 398, () => { R(-150, -44, 300, 88, 24, W.kertas); kunci(-104, 0, .72, WR[i], i); tulis(KD[i], 52, 11, 34, W.tinta); }, pantul(a)); });
    for (const [k, z] of [['kirim_asing', 'tolak'], ['kirim_asing2', 'tolak2']]) { const a = ev(k), b = ev(z); if (t < a || t > b + 1.4) continue; const D3 = [900, 580]; let p; if (t < b) { const q = maju(t, a, b); p = q < .5 ? titik([1280, 470], [800, 180], halus(q * 2)) : titik([800, 180], D3, masuk(q * 2 - 1)); } else { const q = maju(t, b, b + 1.1); p = [D3[0] + q * 330, D3[1] - Math.sin(q * Math.PI * .8) * 190 + q * 120]; } alfa(1 - maju(t, b + .8, b + 1.3), () => amplop(p[0], p[1], W.bata, .95, t > b ? (t - b) * 5 : 0));
      const s = antara(t, b - .25, b + 1.4, .18); if (s > 0) { alfa(s * .9, () => { c.beginPath(); c.arc(928, 640, 116, Math.PI * 1.05, Math.PI * 1.95); c.strokeStyle = '#8FE3B4'; c.lineWidth = 13; c.stroke(); }); pendar(928, 620, 170, '#46D37F', s * .5); pil(1120, 540, 'Ditolak, kuncinya beda', { u: 32, isi: W.bata, warna: '#fff', a: maju(t, b, b + .25) * (1 - maju(t, b + 1.15, b + 1.4)) }); } }
    if (S.sorot === 'kirim_asing2') sorotan(1290, 590, 150);
  } else {
    c.fillStyle = gradasi(0, 0, 0, T, [[0, '#163F5C'], [1, '#12302B']]); c.fillRect(0, 0, L, T); const aman = t > vf + 3.1; O(330, 330, 200, 'rgba(255,255,255,.06)'); kotakAlat(330, 330, 2.5, { lampu: 1 }); if (aman) G(470, 210, () => perisai(0, 0, 1.15), pantul(maju(t, vf + 3.1, vf + 3.5))); pil(330, 560, aman ? 'Relay ini hanya milikmu' : t > vf + .2 ? 'Memeriksa alat…' : 'Alat di kandangmu', { u: 36, ikon: aman });
    kartu(620, 130, 390, 236, maju(t, vf + .9, vf + 1.25), () => { tulis('1 : 2,3 juta', 195, 92, 58, W.tinta); ['peluang dua alat punya', 'alamat yang sama, di', 'antara sejuta alat'].forEach((x, i) => tulis(x, 195, 138 + i * 32, 26, '#48615A', { huruf: 'Barlow', berat: 500 })); });
    kartu(620, 396, 390, 236, maju(t, vf + 1.5, vf + 1.85), () => { tulis('240 dari 240', 195, 92, 58, W.daun); ['perintah uji di 60 alat', 'tiruan sampai ke alat', 'yang benar'].forEach((x, i) => tulis(x, 195, 138 + i * 32, 26, '#48615A', { huruf: 'Barlow', berat: 500 })); });
    hpBesar([{ t: 0, g: 'alat' }, { t: vf, g: 'verif1', cara: 'naik', ketuk: S.letak.alat.verif, id: 'verif' }, { t: vf + 3, g: 'verif2', lama: .2 }], t);
  }
  sapu(t, w);
}
// Kabel relay ke motor. Adaptor dibalik supaya kabelnya tidak saling silang.
const PB = { mx: 60, my: 90, ms: .98, sx: 1120, sy: 330, ss: .95, ax: 640, ay: 566, as: 1 };
const ujung = () => { const q = PB, tm = (n) => [q.mx + TERMINAL[n][0] * q.ms, q.my + TERMINAL[n][1] * q.ms]; return { com: tm('COM'), no: tm('NO'), plus: kakiMotor('plus', q.sx, q.sy, q.ss), minus: kakiMotor('minus', q.sx, q.sy, q.ss), ap: [q.ax + 100, q.ay - 19], am: [q.ax + 200, q.ay - 19] }; };
export const jalurBeban = () => { const u = ujung(); return { 'b-com1': [...u.ap, u.ap[0], u.ap[1] - 190, u.com[0] + 210, u.com[1], ...u.com], 'b-no1': [...u.no, u.no[0] + 210, u.no[1], u.plus[0] - 220, u.plus[1], ...u.plus], 'b-min1': [...u.minus, u.minus[0] - 150, u.minus[1], u.am[0] + 6, u.am[1] - 130, ...u.am] }; };
const BEBAN = ['b-com1', 'b-no1', 'b-min1'], KM = { 'b-com1': 'k1', 'b-no1': 'k2', 'b-min1': 'k3', 'b-dio1': 'k4' };
const NAMA_B = { 'b-com1': 'Adaptor + ke COM', 'b-no1': 'NO ke plus motor', 'b-min1': 'Minus motor ke adaptor −', 'b-dio1': 'Dioda 1N4007 di kedua kabel motor' };
export const sasaranBeban = (id) => { const u = ujung(); return { 'b-com1': u.com, 'b-no1': u.plus, 'b-min1': u.am, 'b-dio1': [u.plus[0] - 56, (u.plus[1] + u.minus[1]) / 2] }[id]; };
function motor(t) {
  mejaKerja(); const q = PB, JB = jalurBeban(), cb = ev('cabut2'), co = ev('colok'), tb = ev('timbang'), hb = ev('henti_timbang'), jl = t > tb && t < hb, u = ujung(), hid = t > co || t < cb + .3;
  const id = [...BEBAN, 'b-dio1'].find((x) => t < ev(x, 1.1) && t > kal(KM[x]).a - .2 && (x !== 'b-com1' || t > cb + .9)), so = id === 'b-com1' ? ['COM'] : id === 'b-no1' ? ['NO'] : [], dz = h(t, ev('b-dio1') - 1.3, ev('b-dio1') - .6) * (1 - h(t, ev('b-dio1') + 1.1, ev('b-dio1') + 1.6));
  const pn = h(t, co + .3, co + 1); kamera(campur(800, 482, pn), campur(campur(450, 356, dz), 470, pn), 1 + dz * 1.6 - pn * .22, () => {
    modulRelay(q.mx, q.my, q.ms, { nyala: jl ? 1 : 0, klik: jl ? maju(t, tb, tb + .7) : 0, sorot: so }); RELAY.forEach((x) => { const k = KABEL[x], b = PIN[k.ke], y = q.my + b[1] * q.ms; garis([[-20, y + 30], [20, y + 4], [q.mx + 20 * q.ms, y]], 'rgba(0,0,0,.25)', 15); garis([[-20, y + 30], [20, y + 4], [q.mx + 20 * q.ms, y]], k.warna, 11); R(q.mx - 14, y - 9, 38, 18, 4, '#141D22'); });
    adaptor(q.ax, q.ay, q.as, { atas: 1, hidup: hid, cabut: hid ? 0 : 1 }); mesinPakan(q.sx, q.sy, q.ss, J(), { isi: .8 - maju(t, tb, hb) * .1, putar: putaran(t, tb, hb), getar: jl, label: 1 }); tulis('Motor pakan', q.sx - 60, q.sy + 104, 30, W.krem);
    BEBAN.forEach((x) => { const e = ev(x), a = kal(KM[x]).a; kabelPasang(JB[x], KABEL[x].warna, t, x === 'b-com1' ? cb + 1. : a - .1, e - .35, e + .65, { polos: 1, rA: x === 'b-com1' ? Math.PI / 2 : x === 'b-min1' ? 0 : Math.PI, geserA: x === 'b-com1' ? .1 : x === 'b-min1' ? -46 : 46, geserB: x === 'b-com1' ? 46 : x === 'b-min1' ? 20 : -46, arahB: x === 'b-com1' ? 1 : -1, rB: x === 'b-com1' ? Math.PI : 0, arus: jl }); });
    const e = ev('b-dio1'), dx = u.plus[0] - 56, dy = (u.plus[1] + u.minus[1]) / 2; if (t > e - 1.5) { const m = halus(maju(t, e - 1.4, e - .1)), n = halus(maju(t, e, e + .65)), x = campur(campur(dx + 90, dx - 26, m), dx, n), y = campur(campur(620, dy + 46, m), dy, n); dioda(x, y, (u.minus[1] - u.plus[1]) / 2); if (t < e + 1.2) tangan(x + 10, y + 6 + masuk(maju(t, e + .65, e + 1.2)) * 500, .25, 'jepit', { putar: .3 }); if (t > e + .65 && t < e + 1.7) { alfa(antara(t, e + .65, e + 1.7, .2), () => { garis([[dx - 62, dy - 11], [dx - 14, dy - 11]], '#fff', 3); tulis('garis putih di plus', dx - 68, dy - 5, 18, '#fff', { rata: 'right', tepi: '#7A4B22', tebal: 6 }); }); } }
    if (S.sorot && KM[S.sorot]) sorotan(...sasaranBeban(S.sorot), S.sorot === 'b-dio1' ? 34 : 48);
    if (t > co + .7) { const ox = q.sx + MOTOR.keluar[0] * q.ss, sy = 690, g = maju(t, tb + .6, hb + .3), m = pantul(maju(t, co + .7, co + 1.1)); G(ox, sy, () => { alfa(.25, () => E(6, 74, 170, 16, '#000')); R(-150, 4, 300, 70, 16, '#EAF0F1'); R(-170, -12, 340, 20, 8, '#8FA0A8'); R(-74, 20, 148, 40, 8, '#1C2B33'); tulis(`${Math.round(g * 50)} g`, 0, 52, 34, '#8FE3B4'); }, Math.max(.01, m)); jatuhan(J(), ox, q.sy + 56, sy - 78 - q.sy - 56, t, tb + .3, hb, { rapat: 26 }); if (m > .5) mangkuk(ox, sy - 12, .95, g * .8, J()); if (jl) pil(800, 100, `Relay menyala ${(t - tb).toFixed(1).replace('.', ',')} detik`, { u: 34 }); }
  });
  if (id && dz < .5) label(800, 60, `${KABEL[id].no}.  ${NAMA_B[id]}`, KABEL[id].warna, maju(t, kal(KM[id]).a, kal(KM[id]).a + .3) * (1 - dz * 2)); if (t > cb + .2 && t < cb + 1.8) pil(800, 740, 'Listrik sudah dicabut', { ikon: 1, u: 32, a: maju(t, cb + .3, cb + .6) });
  hpBesar([{ t: 0, g: 'kal1' }, { t: tb - .15, g: 'kal1', ketuk: S.letak.kal1.nyala }, { t: hb + .5, g: 'kal2' }], t, { x: 238, masuk: co + .5 });
}
function jauh(t) {
  const w1 = kal('j2').a - .75, w2 = kal('j3').a - .3, k = ev('ketuk_beri'), j = J(), jm = Number(D().jam[1].slice(0, 2)) + .1, on = ev('relay_on'), off = ev('relay_off'), pt = ev('putar'), jt = ev('jatuh'), si = ev('sinyal'), sa = ev('sampai');
  if (t < w1) {
    kantor(S.n); jamDinding(1260, 190, 54, jm); G(560, 905, () => { R(-120, -330, 40, 230, 16, '#5B7C8C'); }); orang(560, 960, 1.32, S.n, { duduk: 96, tanpaKaki: 1, tanganKanan: t > ev('hp_kantor') ? [104, -262] : [140, -178], tanganKiri: [120, -172], tunduk: t > ev('hp_kantor') ? .12 : .05, tatap: 1, tanpaBayang: 1, senang: t > k + .3, pegang: t > ev('hp_kantor') ? () => R(-8, -58, 34, 66, 7, '#0E171C') : null });
    meja(330, 716, 760, '#D9B27C'); G(860, 716, () => { P('M-120 0h200l26-150h-200z', '#33424B'); P('M-108-8h180l21-132h-180z', '#BFE3F0'); R(-150, -6, 260, 12, 5, '#B9C4C9'); }); G(430, 716, () => { R(-20, -52, 44, 52, 6, W.krem); garis('M24-40q22 0 0 26', W.krem, 7); });
    if (t > S.bab[7].a + .5 && t < ev('hp_kantor') + .6) gelembung(690, 400, '', pantul(maju(t, S.bab[7].a + .5, S.bab[7].a + .8)), { lebar: 150, tinggi: 120, gambar: () => kepala(j, 0, 0, .8, S.n, { buka: .5 }) });
    hpBesar([{ t: 0, g: `${j}-hari` }, { t: k, g: `${j}-beri`, lama: .2, ketuk: S.letak[`${j}-hari`].beri, id: 'ketuk_beri' }], t, { masuk: ev('hp_kantor') - .3 });
  } else if (t < w2) {
    langit(jm, S.n, 780); G(-40, 760, () => kota(0, 0, .82, .1)); P('M-20 740c500-50 1100-40 1660-10v200H-20z', '#7DB45C'); R(-20, 700, 640, 80, 0, '#8FA3AD'); G(1240, 760, () => rumahKecil(0, 0, 1.4, '#C9512F', '#8E2B17')); kotakAlat(1470, 660, 1.2, { lampu: t > sa ? .5 + .5 * Math.sin(S.n * 20) : 1 }); awanServer(800, 180, 1.3); tulis('Internet', 800, 344, 36, W.tinta);
    const A = [300, 620, 330, 300, 560, 180, 800, 190], B = [800, 190, 1080, 200, 1440, 300, 1470, 600]; for (const Z of [A, B]) garis(`M${Z[0]} ${Z[1]}C${Z.slice(2).join(' ')}`, 'rgba(255,255,255,.85)', 7, { putus: [3, 20], geser: -S.n * 50 }); G(300, 660, () => hp(0, 0, .2, { layar: S.img[`${j}-beri`] }), 1, -.1);
    const q = maju(t, si, sa); if (q < 1) { const p = q < .5 ? kurva(A, halus(q * 2)) : kurva(B, halus(q * 2 - 1)); amplop(p[0], p[1], W.jagung, 1.25); } else { const z = maju(t, sa, sa + .6); O(1470, 660, 60 + z * 90, null, `rgba(245,184,46,${1 - z})`, 10); }
  } else {
    const nyl = t > on && t < off, isi = maju(t, jt, off + .3), b = off + .25; kandangDekat(t, { jam: jm, nyala: nyl, putar: putaran(t, pt, off), isi: .82 - isi * .1 }); kawanan(MK.x, MK.y + 30, 1.24, t, { datang: maju(t, jt - .6, jt + 1.4), dari: 1000, pose: 'makan' }); pakanJatuh(t, jt, off, 40); mangkuk(MK.x, MK.y + 32, MK.s, isi, j);
    const z = maju(t, w2 + .1, w2 + .5) * (1 - h(t, jt + .2, jt + .7)); if (z > 0) G(330, 300, () => { O(8, 12, 250, 'rgba(0,0,0,.3)'); klip(() => { c.beginPath(); c.arc(0, 0, 244, 0, 7); }, () => { c.fillStyle = '#C48F5C'; c.fillRect(-260, -260, 520, 520); modulRelay(-270, -200, 1.15, { nyala: nyl, klik: nyl ? maju(t, on, on + .7) : 0, nama: false }); }); O(0, 0, 244, null, W.jagung, 12); }, pantul(z));
    klikTeks(330, 150, t, on); klikTeks(KA.x + 40, KA.y - 130, t, off, 'klik'); if (t > jt && t < off) pil(196, 170, 'Relay menyala', { u: 34, a: maju(t, jt + .5, jt + .8) });
    const e = kal('j4').a - .1, d = D(), tot = d.jumlah * d.gram, dt = Math.round(tot / d.laju * 10) / 10; kartu(890, 60, 630, dt > 8 ? 286 : 250, maju(t, e, e + .35), () => { kepala(j, 86, 82, .95, S.n); tulis(`${d.jumlah} ekor × ${d.gram} g`, 160, 74, 40, '#48615A', { rata: 'left' }); tulis(`= ${tot} g pakan`, 160, 124, 46, W.tinta, { rata: 'left' }); R(30, 158, 570, 68, 20, W.jagung); tulis(`Relay menyala ${String(dt).replace('.', ',')} detik`, 315, 204, 38, W.tinta); if (dt > 8) tulis('Di video ini dipercepat', 315, 262, 25, '#48615A', { huruf: 'Barlow', berat: 500 }); });
    if (t > off && t < e + 9) { const q = (S.n * .5) % 1; alfa(Math.sin(q * Math.PI), () => P(`M${1010} ${440 - q * 60}c-16-22-46-4-30 18l30 30 30-30c16-22-14-40-30-18z`, W.bata)); }
  }
  sapu(t, w1); sapu(t, w2);
}
function cara(t) {
  const j = J(), dk = ev('dekat'), se = ev('sensor'), k2 = ev('kartu2'), mt = ev('hp_mati'), fj = ev('fajar'), a1 = se + .35, b1 = se + 1.9, a2 = fj + .5, b2 = fj + 2.1, lama = k2 - .4, jm = Number(D().jam[1].slice(0, 2)), pg = Number(D().jam[0].slice(0, 2));
  const jam = t < lama ? jm + .1 : campur(jm + 1, 24 + pg, h(t, k2 + .6, fj + .35)), n1 = t > a1 && t < b1, n2 = t > a2 && t < b2, i1 = maju(t, a1 + .3, b1 + .2), i2 = maju(t, a2 + .3, b2 + .2), tidur = t > lama && t < a2 - .2;
  kandangDekat(t, { jam, sensor: t < lama ? (t > se && t < b1 ? 2 : 1) : 0, nyala: n1 || n2, putar: putaran(t, a1, b1) + putaran(t, a2, b2), isi: .8 });
  if (t < lama) kawanan(MK.x - 30, MK.y + 30, 1.1, t, { datang: maju(t, dk, se + .1), dari: -900, pose: t > a1 + .4 ? 'makan' : 'diam' }); else kawanan(MK.x - 30, MK.y + 30, 1.1, t, { senang: tidur, pose: t > a2 + .4 ? 'makan' : 'diam', kata: tidur && gelap(jam) > .5 ? 'Zzz' : '' });
  if (t > se - .3 && t < b1) for (let i = 0; i < 3; i++) { const q = (S.n * 1.2 + i / 3) % 1; alfa((1 - q) * .8, () => { c.beginPath(); c.arc(884, 334, 30 + q * 130, .5, 2.6); c.strokeStyle = '#FF6A4D'; c.lineWidth = 7; c.stroke(); }); }
  if (S.sorot === 'dekat') { hewan(j, 150, 700, 1.1, S.n, { arah: 1, buka: .3 }); sorotan(190, 600, 130); }
  pakanJatuh(t, a1 + .2, b1); pakanJatuh(t, a2 + .2, b2); mangkuk(MK.x, MK.y + 32, MK.s, t < lama ? i1 : i2, j); klikTeks(KA.x + 30, KA.y - 130, t, a1); klikTeks(KA.x + 30, KA.y - 130, t, a2); malam(jam, .55);
  if (t > lama) jamDinding(960, 140, 78, jam);
  const d1 = maju(t, ev('kartu1'), ev('kartu1') + .3) * (1 - maju(t, lama - .1, lama + .2)), d2 = maju(t, k2, k2 + .3); label(236, 76, 'Tunggu perintah', W.air, d1, { s: 1.15 }); label(236, 76, 'Otomatis', W.daun, d2, { s: 1.15 });
  hpBesar([{ t: 0, g: `${j}-tunggu` }, { t: k2 + .3, g: `${j}-otomatis`, lama: .12, ketuk: S.letak[`${j}-tunggu`].otomatis }], t, { masuk: S.bab[8].a + .3, mati: t > mt }); if (t > mt) pil(HPX, 400, 'HP mati', { a: maju(t, mt + .1, mt + .4), u: 40 });
}
function sehat(t) {
  const w = kal('s2').a - .4, j = J(), su = ev('suntik');
  if (t < w) {
    klinik(S.n); orang(300, 890, 1.12, S.n, { tanganKanan: [110, -240], tunduk: .06 }); const d = t > su - .5 && t < su + .35;
    orang(910, 880, 1.16, S.n, { arah: -1, rambut: 'hijab', jas: 1, baju: '#5AA9B8', bajuGelap: '#DDE6E8', tanganKanan: d ? [170, -262] : [110, -262], tanganKiri: [120, -226], tunduk: .1, bicara: t < su - .8, pegang: () => G(8, -4, () => { R(0, -8, 56, 16, 4, '#CFE6EE', '#8FA3AD', 3); R(-26, -4, 28, 8, 2, W.air); garis([[56, 0], [82, 0]], '#8FA3AD', 4); R(8, -5, 26, 10, 2, '#8FE3B4'); }) });
    R(410, 640, 420, 26, 10, '#EAF0F1'); R(440, 666, 26, 220, 4, '#8FA3AD'); R(774, 666, 26, 220, 4, '#8FA3AD'); hewan(j, 600, 642, j === 'kambing' ? .95 : 1.25, S.n, { senang: t > su + .2, lompat: t > su && t < su + .4 ? .4 : 0 }); if (t > su + .2) { pil(610, 330, 'Vaksin tercatat', { ikon: 1, u: 38, a: maju(t, su + .2, su + .5) }); }
    hpBesar([{ t: 0, g: `${j}-vaksin` }], t, { masuk: ev('layar_vaksin') - .5 });
  } else {
    langit(10, S.n, 560); P('M-20 560c400-60 1100-60 1660 0v400H-20z', '#8CC063'); P('M-20 700c300-20 500-10 1660-6v110c-900 0-1300 10-1660 16z', '#6C7A82'); garis('M-20 762c300-10 700-8 1660-8', '#fff', 7, { putus: [46, 38] });
    G(820, 690, () => { R(-170, -250, 340, 250, 8, W.kertas); P('M-196-244L0-360 196-244z', W.bata); O(0, -286, 38, '#fff'); P('M-9-312h18v17h17v18h-17v17h-18v-17h-17v-18h17z', W.bata); R(-40, -130, 80, 130, 6, W.air); for (const q of [-136, 76]) { R(q, -190, 62, 60, 6, '#BFE3F0'); } R(-120, -232, 240, 34, 8, W.tinta); tulis('Klinik Hewan', 0, -206, 25, W.krem); });
    const pn = maju(t, ev('layar_dokter') + .7, ev('layar_dokter') + 1.1); if (pn > 0) G(820, 300 - Math.abs(Math.sin(S.n * 3)) * 16, () => { P('M0 0C-46-50-58-78-58-104a58 58 0 01116 0c0 26-12 54-58 104z', W.bata, '#fff', 6); O(0, -104, 24, '#fff'); }, pantul(pn));
    const x = campur(-160, 560, keluar(maju(t, w - .1, w + 3.6))), jl = x < 545; G(x, 800, () => { orang(-40, -14, .72, S.n, { rambut: 'helm', duduk: 100, kakiKanan: [58, -14], kakiKiri: [52, -14], tanganKanan: [140, -218], tanganKiri: [134, -218], condong: .08, tanpaBayang: 1 }); skuter(0, 0, 1.06, S.n, { jalan: jl }); G(-96, -128, () => { R(-52, -86, 104, 86, 14, '#F3EEE2', '#8FA3AD', 4); klip(() => { c.beginPath(); c.rect(-38, -72, 76, 58); }, () => { c.fillStyle = '#33424B'; c.fillRect(-38, -72, 76, 58); kepala(j, 0, -36, .56, S.n); }); for (let i = 0; i < 5; i++) garis([[-32 + i * 16, -72], [-32 + i * 16, -14]], '#C9D6DB', 4); }); });
    hpBesar([{ t: 0, g: 'dokter' }], t, { masuk: ev('layar_dokter') - .4 });
  }
  sapu(t, w);
}
function akhir(t) {
  const a = S.bab[10].a, k = ev('kartu_akhir'), jam = 17.75, q = keluar(maju(t, a + .1, a + 2.4)), turun = t > a + 2.6, x = campur(1800, 560, q);
  halaman(jam, S.n, { lampuKandang: .8, lampuRumah: 1 }); mangkuk(1250, 770, .72, .5, J()); kotakAlat(1420, 560, .5, {}); mesinPakan(1200, 520, .42, J(), {}); const lari = maju(t, a + 1.4, a + 3); kawanan(campur(1250, 900, halus(lari)), 762, .92, t, { pose: lari > 0 && lari < 1 ? 'jalan' : 'diam', senang: lari >= 1, lompat: lari >= 1 ? .8 : 0 });
  if (!turun) G(x, 762, () => { orang(40, -14, .68, S.n, { arah: -1, tas: 1, rambut: 'helm', duduk: 100, kakiKanan: [58, -14], kakiKiri: [52, -14], tanganKanan: [146, -222], tanganKiri: [140, -222], condong: .06, tanpaBayang: 1 }); skuter(0, 0, 1, S.n, { arah: -1, jalan: q < .98 }); }); else { skuter(560, 762, 1, S.n, { arah: -1 }); orang(campur(600, 690, h(t, a + 2.6, a + 3.3)), 776, .72, S.n, { tas: 1, jalan: t < a + 3.3, senang: 1, tanganKanan: t > a + 3.3 ? [110, -280 + Math.sin(S.n * 9) * 14] : undefined }); }
  malam(jam, .4); const e = h(t, k - .1, k + .4); if (e > 0) { alfa(e * .8, () => { c.fillStyle = W.tinta; c.fillRect(-10, -10, L + 20, T + 20); });
    judulBesar(t, k, '', 300); const m = maju(t, k + .5, k + .9); kartu(366, 500, 868, 236, m, () => { if (S.qr) { const N = S.qr.length, u = 188 / N; R(24, 24, 188, 188, 0, '#fff'); c.fillStyle = '#000'; S.qr.forEach((b, y) => [...b].forEach((v, i) => { if (v === '1') c.fillRect(24 + i * u, 24 + y * u, u + .3, u + .3); })); } tulis('Buka di HP-mu, gratis', 250, 82, 46, W.tinta, { rata: 'left' }); tulis('claulat11-lab.github.io/jam-pakan', 250, 134, 34, W.air, { rata: 'left', huruf: 'Barlow' }); tulis('Tanpa akun. Untuk hewan apa saja.', 250, 184, 28, '#48615A', { rata: 'left', huruf: 'Barlow', berat: 500 }); }); }
}
const BAB = { pagi, isi, ingat, relay, tes, milik, motor, jauh, cara, sehat, akhir };

// ---------- peralihan ----------
// Sapuan cepat di dalam satu bab, dan sapuan berjudul di antara bab.
function sapu(t, w) { const q = maju(t, w - .3, w + .3); if (q <= 0 || q >= 1) return; const x = campur(-2100, 1900, q); P(`M${(x - 60).toFixed(1)} -20h2000l-240 960h-2000z`, W.jagung); P(`M${(x - 130).toFixed(1)} -20h80l-240 960h-80z`, W.tinta); }
function sapuBab(t) {
  const i = S.bab.findIndex((b, q) => q > 0 && t > b.a - .5 && t < b.a + .95); if (i < 0) return; const b = S.bab[i], a = maju(t, b.a - .5, b.a - .08), z = maju(t, b.a + .5, b.a + .95), x = z > 0 ? campur(0, 2000, masuk(z)) : campur(-2000, 0, keluar(a));
  P(`M${(x - 200).toFixed(1)} -20h2060l-160 960h-2060z`, W.jagung); P(`M${(x - 290).toFixed(1)} -20h90l-160 960h-90z`, W.tinta); P(`M${(x + 1860).toFixed(1)} -20h90l-160 960h-90z`, W.tinta);
  G(x + 800, 430, () => { O(0, -120, 74, W.tinta); tulis(String(i), 0, -92, 82, W.jagung); const u = Math.min(92, 92 * 1300 / Math.max(1300, lebarTulis(b.judul, 92))); tulis(b.judul, 0, 66, u, W.tinta); });
}
function takarir(t) {
  const k = Object.values(S.kal).find((x) => t > x.a - .12 && t < x.z + .55); if (!k) return; const X = 800 + (S.hp > 0 ? -255 : -250) * S.hp, u = 34, M = 960; c.font = `500 ${u}px Fredoka, sans-serif`; const lebar = (x) => c.measureText(x).width, kata = k.teks.split(' ');
  // Baris dibuat sama panjang: lebar tersempit yang masih muat dalam jumlah baris yang dibutuhkan.
  const bagi = (w) => kata.reduce((B, z) => { const b = B[B.length - 1]; if (b && lebar(b + ' ' + z) <= w) B[B.length - 1] = b + ' ' + z; else B.push(z); return B; }, []); const n = bagi(M).length; let w = M; while (n > 1 && w > 300 && bagi(w - 20).length === n) w -= 20;
  const br = bagi(w), l = Math.max(...br.map((b) => c.measureText(b).width)) + 56, tt = br.length * 44 + 22, y = 884 - tt; alfa(Math.min(maju(t, k.a - .12, k.a), 1 - maju(t, k.z + .4, k.z + .55)), () => { R(X - l / 2, y, l, tt, 20, 'rgba(10,28,25,.86)'); br.forEach((b, i) => tulis(b, X, y + 44 + i * 44, u, '#fff', { berat: 500 })); });
}
export function gambarkan(t, o = {}) {
  S.n = o.hidup ?? t; S.sorot = o.sorot || null; let i = S.bab.length - 1; while (i > 0 && t < S.bab[i].a) i--; S.hp = 0; S.titik = null; c.save(); BAB[S.bab[i].id](t); c.restore(); sapuBab(t); if (o.takarir !== false && !S.sorot) takarir(t);
}

// ---------- untuk pemutar ----------
// Kaki yang disentuh orang saat memasang kabel sendiri. Hasilnya nama kaki terdekat, atau kosong kalau terlalu jauh.
export function kakiDekat(id, x, y) {
  let A = null; if (id.startsWith('r-')) A = Object.entries(PIN).map(([n, p]) => [n, PA.mx + p[0], PA.my + p[1]]);
  else { const u = ujung(), q = PB; if (id === 'b-com1') A = ['NO', 'COM', 'NC'].map((n) => [n, q.mx + TERMINAL[n][0] * q.ms, q.my + TERMINAL[n][1] * q.ms]); if (id === 'b-no1') A = [['plus motor', ...u.plus], ['minus motor', ...u.minus]]; if (id === 'b-min1') A = [['plus adaptor', ...u.ap], ['minus adaptor', ...u.am]]; }
  if (!A) return null; const d = A.map(([n, a, b]) => [Math.hypot(x - a, y - b), n]).sort((a, b) => a[0] - b[0])[0]; return { nama: d[0] < 120 ? d[1] : '', benar: d[0] < 120 && d[1] === { 'r-gnd': 'GND', 'r-vcc': 'VCC', 'r-v5': 'JD-VCC', 'r-in1': 'IN1', 'b-com1': 'COM', 'b-no1': 'plus motor', 'b-min1': 'minus adaptor' }[id] };
}
