// Orang dan hewan. Semua digambar langsung supaya tajam di ukuran apa pun.
import { P, R, O, E, G, W, c, alfa, cermin, garis, sendi, klem, campur, acak, tulis, lebarTulis } from './lukis.js';

export const HEWAN = {
  kucing: { nama: 'Mochi & Oreo', jenis: 'Kucing', jumlah: 2, gram: 30, laju: 10, jam: ['06.00', '17.00'], skala: 1 },
  ayam: { nama: 'Ayam kampung', jenis: 'Ayam', jumlah: 5, gram: 55, laju: 10, jam: ['06.00', '15.00'], skala: .92 },
  kambing: { nama: 'Kambing', jenis: 'Kambing', jumlah: 3, gram: 200, laju: 10, jam: ['07.00', '16.00'], skala: 1.12 },
};
const kedip = (t, n) => { const x = (t + n * 1.37) % 3.7; return x < .13; };
const mata = (x, y, rx, ry, tutup, warna) => { if (tutup) garis([[x - rx, y], [x + rx, y]], W.tinta, 3); else { E(x, y, rx, ry, '#17322D'); O(x + 1.5, y - 2, 1.7, '#fff'); } };

// Kepala memakai kotak 120 x 120, sama dengan gambar di aplikasi.
function kepalaKucing(t, n, o) {
  const telinga = () => { P('M27 58 27 21c0-3 3-4 5-2l24 19z', '#F29A3A'); P('M33 46V30l13 11z', '#F6B7A6'); }, loreng = () => garis('M24 68l10 2M26 79l9-1', '#B85F14', 4.5);
  telinga(); cermin(telinga); P('M60 34c23 0 37 14 37 33S81 99 60 99 23 86 23 67s14-33 37-33z', '#F29A3A');
  garis('M60 34v17M49 36l2 12M71 36l-2 12', '#B85F14', 5); loreng(); cermin(loreng);
  P('M60 74c6-4 19-1 19 9 0 9-9 15-19 15s-19-6-19-15c0-10 13-13 19-9z', W.krem);
  const k = o.senang || kedip(t, n); mata(45, 66, 5, 5.9, k); mata(75, 66, 5, 5.9, k);
  P('M55 76h10c1 0 1 1 0 2l-4 4c-1 1-1 1-2 0l-4-4c-1-1-1-2 0-2z', '#D9566B');
  if (o.buka) E(60, 88, 6, 3 + 4 * o.buka, '#8E2B3A'); else garis('M60 82v3c0 4-8 5-9 1M60 85c0 4 8 5 9 1', '#17322D', 2.4);
}
function kepalaKambing(t, n, o) {
  const sisi = () => { P('M47 32C44 14 32 6 21 10c10 4 13 14 14 27z', '#5B4A3C'); P('M36 48C22 42 8 46 6 54c-1 6 14 10 30 6z', '#B0764A'); P('M32 50c-9-2-17 0-20 4 4 3 12 4 20 2z', '#F0B9A0'); };
  const muka = () => P('M57 26c-15 0-24 9-24 26 0 6 1 12 3 18 10-4 14-14 15-24 1-7 3-14 6-20z', '#B0764A'), k = o.senang || kedip(t, n);
  const m = () => { if (k) garis([[40, 56], [52, 56]], W.tinta, 3); else { E(46, 56, 7, 5.6, '#F5C044'); R(41, 54, 10, 4, 2, '#17322D'); } };
  sisi(); cermin(sisi); P('M52 97h16c0 9-4 16-8 21-4-5-8-12-8-21z', '#fff'); P('M60 26c16 0 27 9 27 26 0 20-10 46-27 46S33 72 33 52c0-17 11-26 27-26z', W.krem); muka(); cermin(muka); m(); cermin(m);
  const g = (o.buka || 0) * 3; G(g ? Math.sin(t * 16) * g : 0, 0, () => { P('M60 76c8 0 13 4 13 9 0 6-6 12-13 12s-13-6-13-12c0-5 5-9 13-9z', '#F3D9C4'); garis('M53 82l3 2M67 82l-3 2M60 86v3c0 3-6 4-7 1M60 89c0 3 6 4 7 1', '#17322D', 2.6); });
}
function kepalaAyam(t, n, o) {
  P('M42 44c-8-6-9-17-2-19 4-1 7 2 8 5-1-10 3-17 9-17 6 0 8 6 7 13 3-6 9-9 13-5 5 5-1 15-6 21z', '#D93A2B');
  O(60, 56, 25, W.krem); const b = (o.buka || 0) * 5;
  P('M80 55l22 8c3 1 3 4 0 5l-22 6z', '#F2A516'); G(0, b, () => P('M80 65l20 1-20 7z', '#C97F0B')); P('M76 72c9-1 13 6 11 14-2 9-12 9-14 1-2-6-1-13 3-15z', '#D93A2B');
  if (o.senang || kedip(t, n)) garis([[63, 57], [75, 57]], W.tinta, 3); else { O(69, 57, 6, '#17322D'); O(71, 54.6, 2, '#fff'); } E(57, 68, 6, 4.5, '#F6CDBB');
}
const KEPALA = { kucing: kepalaKucing, ayam: kepalaAyam, kambing: kepalaKambing };
export const kepala = (jenis, x, y, s, t = 0, o = {}) => G(x, y, () => { c.translate(-60, -60); KEPALA[jenis](t, o.n || 0, o); }, s, o.miring || 0);

const kaki = (x, y, p, a, tebal, warna, ujung, pUjung) => { const k = [x + Math.sin(a) * p, y + Math.cos(a) * p]; garis([[x, y], k], warna, tebal); garis([[k[0] - Math.sin(a) * pUjung, k[1] - Math.cos(a) * pUjung], k], ujung, tebal); };
// pose: diam, jalan, makan. arah 1 menghadap kanan. Titik asal di tanah, tengah badan.
export function hewan(jenis, x, y, s, t, o = {}) {
  const n = o.n || 0, tt = t + n * .73, jalan = o.pose === 'jalan', makan = o.pose === 'makan', f = jalan ? tt * 9 : 0, ay = jalan ? Math.sin(f) * .5 : 0, napas = Math.sin(tt * 2.2) * 1.5, lompat = (o.lompat || 0) * Math.abs(Math.sin(tt * 7)) * 16;
  G(x, y, () => {
    alfa(.22, () => E(0, 0, jenis === 'ayam' ? 52 : 84, 12, '#12302B')); c.translate(0, -lompat);
    const kunyah = makan ? klem(Math.sin(tt * 11) * .5 + .5) : 0, turun = makan ? .5 + .5 * Math.sin(tt * 2.6) * .25 + .25 : 0, op = { n, senang: o.senang, buka: makan ? kunyah : o.buka || 0 };
    if (jenis === 'kucing') {
      const e = Math.sin(tt * 2.6) * 12; garis(`M-58-62C-96-70-104-104-${96 - e / 2}-${132 + e / 3}`, '#E88A2B', 17); garis(`M-${97 - e / 2}-${124 + e / 3}L-${96 - e / 2}-${132 + e / 3}`, '#B85F14', 17);
      kaki(-40, -42, 40, -ay, 19, '#D67A20', W.krem, 5); kaki(38, -42, 40, ay, 19, '#D67A20', W.krem, 5);
      P(`M-70-58c0-26 24-${38 + napas} 66-${38 + napas} 44 0 72 12 72 40 0 26-30 36-70 36-42 0-68-10-68-38z`, '#F29A3A'); P('M-46-34c20 10 66 12 92-2-10 14-30 16-48 16s-36-4-44-14z', W.krem);
      garis('M-34-92l-4 17M-10-96l-3 18M14-95l-2 17', '#B85F14', 6); kaki(-54, -38, 36, ay, 20, '#F29A3A', W.krem, 5); kaki(50, -38, 36, -ay, 20, '#F29A3A', W.krem, 5);
      kepala('kucing', campur(64, 90, turun), campur(-112, -48, turun) + napas, .92, tt, { ...op, miring: makan ? .16 : Math.sin(tt * 1.3) * .05 + (o.miring || 0) });
    } else if (jenis === 'kambing') {
      P(`M-76-108c-10-8-20-${4 + Math.sin(tt * 9) * 4}-24 4 8 4 16 8 22 14z`, '#B0764A');
      kaki(-46, -52, 48, -ay * .8, 15, '#8E5D38', '#4A3A2E', 8); kaki(44, -52, 48, ay * .8, 15, '#8E5D38', '#4A3A2E', 8);
      P(`M-80-92c0-24 22-${32 + napas} 70-${32 + napas} 50 0 76 8 76 38 0 28-30 40-74 40-46 0-72-12-72-46z`, '#B0764A'); P('M-34-124c22-4 56-2 64 6-2 26-14 44-34 46-20-6-34-24-30-52z', W.krem);
      kaki(-60, -50, 46, ay * .8, 16, '#B0764A', '#4A3A2E', 8); kaki(56, -50, 46, -ay * .8, 16, '#B0764A', '#4A3A2E', 8);
      const kx = campur(78, 104, turun), ky = campur(-152, -58, turun); garis([[52, -96], [kx - 4, ky + 14]], '#B0764A', 42); kepala('kambing', kx, ky + napas, .9, tt, { ...op, miring: makan ? .12 : Math.sin(tt * 1.1) * .05 });
    } else {
      const patuk = makan ? klem(Math.sin(tt * 6.5) * 1.6) : 0, a = ay * .9; for (const [kx, q] of [[-6, a], [14, -a]]) { const u = [kx + Math.sin(q) * 34, -40 + Math.cos(q) * 38]; garis([[kx, -42], u], '#E0921A', 6); garis([[u[0] - 9, 0], [u[0] + 15, 0]], '#E0921A', 6); }
      P('M-44-66c-30-8-44-34-38-60 14 6 22 14 26 24 0-14 6-26 16-32 6 16 6 34 14 48z', '#E9A23B'); P(`M-58-74c2-24 26-34 56-34 34 0 54 16 54 40s-24 40-52 40c-32 0-58-14-58-46z`, W.krem);
      P('M-32-82c10-10 34-10 44 2 2 18-10 30-26 30-14 0-22-14-18-32z', '#F0DFC4'); garis('M-20-66c4 8 16 8 20 0M-14-54c4 6 12 6 14 0', '#D9BF98', 4);
      const kx = campur(38, 66, patuk), ky = campur(-126, -34, patuk) + napas; garis([[26, -82], [campur(34, 52, patuk), campur(-112, -44, patuk)]], W.krem, 44); kepala('ayam', kx + 2, ky, .86, tt, { ...op, buka: makan ? 0 : op.buka, miring: patuk * .9 + (jalan ? Math.sin(f) * .08 : 0) });
    }
  }, (o.arah === -1 ? -1 : 1) * s * HEWAN[jenis].skala, 0, s * HEWAN[jenis].skala);
}
export function gelembung(x, y, teks, a, o = {}) {
  if (a <= 0) return; const u = o.ukuran || 30, w = o.lebar || lebarTulis(teks, u) + 44, t = o.tinggi || u + 30;
  G(x, y, () => { const s = o.sisi === -1 ? -1 : 1; P(s > 0 ? 'M-6-20 L-4 6 L26-20z' : 'M6-20 L4 6 L-26-20z', o.isi || '#fff'); R(s > 0 ? -34 : 34 - w, -t - 16, w, t, t / 2.2, o.isi || '#fff'); if (o.gambar) G(s > 0 ? -34 + w / 2 : 34 - w / 2, -t / 2 - 16, o.gambar); else tulis(teks, s > 0 ? -34 + w / 2 : 34 - w / 2, -16 - t / 2 + u * .35, u, o.warna || W.tinta); }, a);
}

// ---------- orang ----------
// Titik asal di tanah di antara kaki. Tinggi sekitar 430. Target tangan dan kaki dalam koordinat badan.
export function orang(x, y, s, t, o = {}) {
  const baju = o.baju || '#E9A92A', gelap = o.bajuGelap || '#C98A12', celana = o.celana || '#2B4A6B', kulit = o.kulit || W.kulit, kl = o.kulitGelap || W.kulit2, jalan = o.jalan || 0, f = t * 8.5;
  const kk = o.kakiKiri || [jalan ? Math.sin(f) * 58 : -20, jalan ? -Math.max(0, Math.cos(f)) * 24 : 0], kn = o.kakiKanan || [jalan ? -Math.sin(f) * 58 : 24, jalan ? -Math.max(0, -Math.cos(f)) * 24 : 0];
  const ay = jalan ? Math.sin(f) * 46 : 0, turun = (o.duduk || 0) + (jalan ? Math.abs(Math.cos(f)) * 6 : 0), nap = Math.sin(t * 2) * 1.6, my = -205 + turun, by = my - 128 + nap, cn = o.condong || 0;
  const tk = o.tanganKiri || [-34 + ay, my - 6], tn = o.tanganKanan || [38 - ay, my - 6];
  const tungkai = (A, B, w, sisi) => { const [k, u] = sendi(A, [B[0], B[1] - 12], 100, 98, sisi); garis([A, k, u], w, 36); P(`M${u[0] - 17} ${u[1] + 14}c-2-18 6-24 18-24 6 0 10 6 22 10 12 4 16 8 14 14z`, o.sepatu || '#F3EEE2'); garis([[u[0] - 15, u[1] + 14], [u[0] + 35, u[1] + 14]], '#8A7F70', 4); };
  const lengan = (A, B, w, sisi, belakang) => { const [k, u] = sendi(A, B, 66, 62, sisi); garis([A, k, u], belakang ? kl : kulit, 23); garis([A, [campur(A[0], k[0], o.lengan ?? .8), campur(A[1], k[1], o.lengan ?? .8)]], w, 32); if (o.lengan > 1) garis([A, k, [campur(k[0], u[0], .75), campur(k[1], u[1], .75)]], w, 31); O(u[0], u[1], 14, belakang ? kl : kulit); if (!belakang && o.pegang) G(u[0], u[1], o.pegang); if (belakang && o.pegangKiri) G(u[0], u[1], o.pegangKiri); return u; };
  G(x, y, () => {
    if (!o.tanpaBayang) alfa(.22, () => E(0, 2, 74, 13, W.tinta));
    c.save(); c.translate(0, my); c.rotate(cn); c.translate(0, -my);
    lengan([-4, by + 26], tk, gelap, o.sikuKiri ?? 1, true); c.restore();
    if (!o.tanpaKaki) { tungkai([-10, my], kk, '#20394F', -1); tungkai([10, my], kn, celana, -1); }
    c.save(); c.translate(0, my); c.rotate(cn); c.translate(0, -my);
    if (o.tas) { R(-72, by + 22, 46, 88, 18, '#B4482F'); R(-72, by + 62, 46, 48, 14, '#9A3A24'); }
    P(`M-34 ${by + 8}c10-12 54-12 66 0 10 26 10 88 4 ${my + 18 - by - 8}h-72c-8-40-8-90 2-${my + 18 - by - 8}z`, o.jas ? '#FFFFFF' : baju);
    if (o.jas) { P(`M-4 ${by + 4}l10 40 12-40z`, baju); garis([[6, by + 44], [6, my + 14]], '#D5DDE0', 3); R(14, by + 70, 20, 24, 4, '#EAF0F1'); }
    if (o.celemek) { P(`M-20 ${by + 34}h44v40h10v70h-64v-70h10z`, o.celemek); garis([[-20, by + 34], [-14, by + 4]], o.celemek, 5); garis([[24, by + 34], [18, by + 4]], o.celemek, 5); }
    if (o.tas) garis([[-30, by + 6], [14, by + 84]], '#7E2D1B', 7);
    // kepala
    c.save(); c.translate(4, by - 6); c.rotate((o.tunduk || 0) + Math.sin(t * 1.4) * .015);
    garis([[0, 10], [2, -18]], kl, 24);
    const hj = o.rambut === 'hijab', hl = o.rambut === 'helm';
    if (hj) P('M-42-50c0-34 22-52 46-52s46 18 44 54c0 26 4 44-4 62-26 14-62 12-84-2-6-20-2-40-2-62z', o.warnaHijab || '#4E9A8E');
    P('M-32-54c0-24 14-38 34-38s34 14 34 38c0 26-14 42-32 42s-36-16-36-42z', kulit);
    if (!hj) { O(-32, -48, 8, kulit); O(-31, -48, 4, kl); }
    const k = kedip(t, 5), tm = o.tatap || 0; if (k || o.senang) { garis([[4, -52], [12, -52]], W.tinta, 3.5); garis([[25, -52], [32, -52]], W.tinta, 3.5); } else { E(9 + tm, -52, 4, 5, W.tinta); E(29 + tm, -52, 3.6, 5, W.tinta); }
    const al = o.cemas ? 5 : 0; garis([[2, -64 - al], [14, -66 + al / 2]], W.rambut, 4); garis([[24, -66 + al / 2], [33, -64 - al]], W.rambut, 4);
    garis('M20-48c4 4 5 8 1 9', kl, 3.5); alfa(.5, () => { E(2, -38, 7, 4.5, '#E77F63'); });
    if (o.cemas) garis('M12-26c4-5 12-5 15-1', '#8E3B2B', 4); else if (o.bicara) E(19, -27, 7, 3 + 4 * Math.abs(Math.sin(t * 9)), '#8E2B3A'); else P('M9-30c6 9 17 9 21 0z', '#fff', '#8E3B2B', 3);
    if (hj) { P('M-36-52c0-30 18-44 38-44 22 0 38 14 38 42-6-20-20-28-38-28s-32 10-38 30z', o.warnaHijab || '#4E9A8E'); } else if (hl) { P('M-46-36c-8-46 18-70 50-70 34 0 50 24 48 54l-38-6c-6 10-12 14-20 14l-6 14-20 6c-8-2-12-6-14-12z', o.warnaHelm || W.bata); P('M-30-90c12-14 44-18 60-6l-6 10c-14-8-34-6-46 6z', '#fff'); garis('M-46-36c6 8 18 10 34 2', '#8E2B17', 7); P('M12-72l42 7c2 6 1 10-1 15l-42-9z', '#CFE6EE'); alfa(.5, () => garis([[24, -58], [42, -54]], '#fff', 4)); }
    else P('M-37-44c-8-30 4-58 40-60 26-2 42 14 36 38-10 2-26-2-36-12-6 12-18 16-26 16-2 8-6 14-14 18z', W.rambut);
    c.restore();
    lengan([2, by + 28], tn, baju, o.siku ?? 1, false); c.restore();
  }, (o.arah === -1 ? -1 : 1) * s, 0, s);
}
// Tangan besar untuk gambar dekat. jenis: jepit (memegang ujung kabel) atau tunjuk (mengetuk layar).
export function tangan(x, y, s, jenis, o = {}) {
  G(x, y, () => {
    const k = o.kulit || W.kulit, g = W.kulit2, b = o.baju || '#E9A92A';
    if (jenis === 'tunjuk') {
      garis([[150, 330], [320, 720], [760, 1730]], b, 190); garis([[128, 262], [150, 330]], k, 124); P('M44 124c-10 34 0 92 28 140 26 34 96 26 122-12 18-38 8-92-14-124-28-28-112-34-136-4z', k);
      garis([[14, 18], [74, 158]], k, 46); garis([[92, 118], [84, 168]], g, 5); garis([[92, 128], [112, 178]], k, 46); garis([[134, 128], [144, 176]], k, 44); garis([[172, 142], [172, 186]], k, 38); garis([[113, 116], [122, 160]], g, 4); garis([[154, 122], [160, 164]], g, 4); garis([[52, 176], [30, 228]], g, 4); garis([[58, 236], [16, 176]], k, 42);
      P('M-2 4c2-10 14-14 22-6l6 12c-6 8-18 12-26 8z', '#F3C3A0');
    } else {
      garis([[170, 210], [420, 560], [1400, 1932]], b, 170); garis([[120, 150], [190, 236]], k, 108); garis([[96, 60], [140, 150]], k, 70); garis([[132, 70], [158, 150]], k, 62); garis([[160, 100], [176, 168]], k, 54);
      garis([[8, -10], [52, 34], [104, 96]], k, 42); garis([[-6, 26], [30, 84], [102, 138]], g, 42); garis([[-8, 24], [28, 80], [100, 134]], k, 36); P('M-6-20c10-10 22-8 28 2l4 12c-10 6-22 4-30-4z', '#F3C3A0'); garis([[92, 38], [116, 84]], g, 4); garis([[128, 52], [146, 100]], g, 4);
    }
  }, (o.arah === -1 ? -1 : 1) * s, o.putar || 0, s);
}
