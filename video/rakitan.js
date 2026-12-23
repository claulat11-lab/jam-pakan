// ESP32, modul relay, motor pakan, dan kabelnya. Urutan kaki dan sambungannya diambil dari panduan (js/kabel.js).
import { P, R, O, E, G, W, c, alfa, garis, gradasi, pendar, tulis, lebarTulis, klem, campur, maju, h, halus, keluar, pantul, acak, kurva, kurvaSampai, klip, titik } from './lukis.js';
import { tangan } from './tokoh.js';
import { KIRI, KANAN, kabelRelay, kabelBeban } from '../js/kabel.js';

export const RAKIT = { modul: 'jd', kanal: [{ b: 'motor', p: 0 }] };
const warna = (w) => (w === 'var(--k-gnd)' ? '#46554F' : w === 'var(--tinta)' ? W.tinta : w);
export const KABEL = Object.fromEntries([...kabelRelay(RAKIT), ...kabelBeban(RAKIT)].map((k) => [k.id, { ...k, warna: warna(k.warna) }]));

// ---------- papan ----------
export const pinEsp = (nama) => { const a = KANAN.indexOf(nama), b = KIRI.indexOf(nama); return b >= 0 && nama === 'VIN' ? [18, 70 + b * 36] : a >= 0 ? [242, 70 + a * 36] : [18, 70 + b * 36]; };
export function esp32(x, y, s, o = {}) {
  G(x, y, () => {
    alfa(.25, () => R(10, 14, 260, 640, 20, '#000')); R(0, 0, 260, 640, 20, W.papan); R(5, 5, 250, 630, 16, null, '#30444F', 3);
    R(76, 10, 108, 34, 3, '#26363F'); garis('M84 18h20v18h14V18h14v18h14V18h14v18', '#D9A441', 4); R(72, 48, 116, 168, 6, '#C5CED2'); R(80, 56, 100, 152, 4, '#D5DCDF'); tulis('ESP32', 130, 128, 26, '#5A676E'); tulis('WiFi', 130, 156, 18, '#8A979D');
    R(98, 250, 64, 64, 5, '#0E171C'); R(104, 350, 52, 34, 4, '#0E171C'); for (let i = 0; i < 5; i++) R(90 + i * 18, 408, 10, 18, 2, i % 2 ? '#B08A4A' : '#8FA3AD');
    const l = o.lampu || 0; R(120, 452, 20, 12, 3, l > .5 ? '#7FC3FF' : '#33505F'); if (l > 0) { pendar(130, 458, 90, '#3BA2FF', l * .95); O(130, 458, 7, '#EAF6FF'); }
    for (const [n, bx] of [['EN', 86], ['BOOT', 144]]) { R(bx, 556, 30, 28, 5, '#C5CED2'); O(bx + 15, 570, 8, '#33424B'); tulis(n, bx + 15, 547, 13, '#A9B8B1'); } R(92, 604, 76, 46, 6, '#B9C4C9'); R(102, 616, 56, 34, 3, '#8FA0A8');
    [...KIRI.map((n, i) => [n, 18, 70 + i * 36, 0]), ...KANAN.map((n, i) => [n, 242, 70 + i * 36, 1])].forEach(([n, px, py, k]) => { const p = (o.sorot || []).includes(n + (k ? '>' : '<')); O(px, py, 9, '#D9A441'); O(px, py, 4.5, '#5B4210'); tulis(n, px + (k ? -16 : 16), py + 7, p ? 23 : 18, p ? '#FFD978' : '#C7D4D9', { rata: k ? 'right' : 'left' }); });
  }, s);
  if (o.nama !== false) tulis('ESP32', x + 130 * s, y - 22 * s, 32 * s, o.warnaNama || W.krem);
}
export const PIN = { IN1: [20, 110], IN2: [20, 172], GND: [20, 424], VCC: [20, 490], 'JD-VCC': [20, 556] };
export const TERMINAL = { NO: [352, 104], COM: [352, 154], NC: [352, 204] };
export function modulRelay(x, y, s, o = {}) {
  G(x, y, () => {
    alfa(.25, () => R(12, 14, 390, 640, 18, '#000')); R(0, 0, 390, 640, 18, W.modul); R(5, 5, 380, 630, 14, null, '#24547F', 3); for (const [a, b] of [[26, 28], [364, 612], [26, 612]]) { O(a, b, 12, '#E9DDC4'); O(a, b, 7, '#7A4B22'); }
    [0, 1].forEach((i) => {
      const yy = 60 + i * 186, on = i ? 0 : o.nyala || 0; R(148, yy, 142, 156, 8, '#2B62A0'); R(148, yy, 136, 148, 8, W.kubus); R(158, yy + 10, 116, 126, 5, null, '#5F9BD6', 3); tulis('RELAY', 216, yy + 58, 25, '#fff'); tulis(String(i + 1), 216, yy + 108, 46, '#fff'); tulis('5 V', 216, yy + 134, 17, '#CFE3F5');
      if (!i && o.klik) { const k = 1 - o.klik; alfa(k, () => { for (let q = 0; q < 3; q++) { garis(`M${132 - q * 12} ${yy + 30 - q * 8}q-14 44 0 ${88 + q * 16}`, '#FFD978', 6); } }); }
      R(118, yy + 18, 18, 26, 4, on ? '#FF6A4D' : '#5A2F2A'); if (on) { pendar(127, yy + 31, 100, '#FF5A3C', on); O(127, yy + 31, 6, '#FFE3DA'); }
      R(314, yy, 72, 168, 6, '#2F8F5B'); ['NO', 'COM', 'NC'].forEach((n, q) => { const ty = yy + 44 + q * 50; O(352, ty, 17, '#D5DDE0'); garis([[343, ty], [361, ty]], '#5A676E', 5); if (!i) tulis(n, 308, ty + 8, (o.sorot || []).includes(n) ? 25 : 20, (o.sorot || []).includes(n) ? '#FFD978' : '#CFE0EC', { rata: 'right', tepi: W.modul, tebal: 7 }); });
    });
    for (const [n, [px, py]] of Object.entries(PIN)) { const p = (o.sorot || []).includes(n); R(px - 15, py - 16, 30, 32, 4, '#0E171C'); R(px - 7, py - 7, 14, 14, 2, '#D9A441'); tulis(n, px + 24, py + 8, p ? 26 : 21, p ? '#FFD978' : '#E3ECF2', { rata: 'left' }); }
    const j = o.lepas ?? 1; if (j < 1) { const q = halus(j); alfa(1 - maju(j, .82, 1), () => G(20 - q * 150, 523 - q * 190 + q * q * 120, () => { R(-15, -49, 30, 98, 6, '#F5B82E'); R(-9, -40, 18, 14, 3, '#C98A12'); R(-9, 26, 18, 14, 3, '#C98A12'); }, 1 + q * .3, -q * .9)); }
  }, s);
  if (o.nama !== false) tulis('Modul relay', x + 195 * s, y - 22 * s, 32 * s, o.warnaNama || W.krem);
}
export function adaptor(x, y, s, o = {}) {
  G(x, y, () => { alfa(.25, () => R(10, 12, 300, 150, 22, '#000')); R(0, 0, 300, 150, 22, '#22303A'); R(8, 8, 284, 134, 16, null, '#3B4C57', 3); tulis('Adaptor 12 V', 150, 62, 34, W.krem); tulis('DC', 150, 92, 20, '#8FA3AD'); O(268, 30, 8, o.hidup ? '#46D37F' : '#3B4C57'); if (o.hidup) pendar(268, 30, 40, '#46D37F', .8);
    const ty = o.atas ? -19 : 169, cb = o.cabut || 0; garis(o.atas ? [[150, 150], [150, 220 + cb * 60], [200, 420]] : [[150, 0], [150, -70], [190, -130]], '#22303A', 13); R(50, ty - 23, 200, 46, 8, '#2F8F5B'); for (const [n, px] of [['+', 100], ['−', 200]]) { O(px, ty, 15, '#D5DDE0'); garis([[px - 8, ty], [px + 8, ty]], '#5A676E', 5); tulis(n, px + (n === '+' ? -30 : 30), ty + 13, 36, '#fff'); } }, s);
}
export const PAKAN = { kucing: ['#8A5324', '#A9692F', '#C98B45', '#74431B'], ayam: ['#F2B632', '#E09A1F', '#F7CF67', '#C97F0B'], kambing: ['#6E8B3D', '#87A34C', '#A9692F', '#57702E'] };
const biji = (x, y, s, w, r) => E(x, y, 8 * s, 5.6 * s, w, r);
export const butiran = (jenis, x, y, w, t, n, sd = 0) => { const k = PAKAN[jenis]; for (let i = 0; i < n; i++) biji(x + acak(i + sd) * w, y + acak(i + sd + 40) * t, 1, k[i % 4], acak(i + sd + 9) * 3); };
// Butiran jatuh dari (x,y) sejauh dalam, dari waktu a sampai b.
export function jatuhan(jenis, x, y, dalam, t, a, b, o = {}) {
  const n = Math.round((b - a) * (o.rapat || 26)), g = 1500 * (o.s || 1), lama = Math.sqrt(2 * dalam / g), k = o.air ? ['#4E97EE', '#7FB6F5'] : PAKAN[jenis];
  for (let i = 0; i < n; i++) { const u = t - (a + (i / n) * (b - a)); if (u < 0 || u > lama + .22) continue; const p = Math.min(u, lama), l = u - lama, dx = (acak(i) - .5) * (o.lebar || 34) * (1 + p / lama); if (l < 0) biji(x + dx, y + .5 * g * p * p, o.s || 1, k[i % k.length], u * 9 + i); else biji(x + dx * (1 + l * 6), y + dalam - Math.sin(l / .22 * Math.PI) * 16, (o.s || 1) * .9, k[i % k.length], i); }
}
export function mangkuk(x, y, s, isi, jenis, o = {}) {
  G(x, y, () => { alfa(.22, () => E(0, 2, 96, 12, W.tinta)); const w = o.air ? '#2A6CC4' : W.bata, d = o.air ? '#1F5296' : '#B93A22'; E(0, -52, 84, 15, d); if (isi > 0) { if (o.air) E(0, -50, 74 * Math.min(1, .7 + isi), 11, '#8FC1F7'); else klip(() => { c.beginPath(); c.rect(-80, -140, 160, 92); }, () => { const k = PAKAN[jenis]; for (let i = 0; i < 46; i++) { const a = acak(i) * 2 - 1, b = acak(i + 60); if (b > isi * 1.15) continue; biji(a * 70, -52 - (1 - a * a) * 30 * isi * acak(i + 17) - 2, 1, k[i % 4], i); } }); } P('M-84-52c10 12 158 12 168 0-2 34-18 50-34 52h-100c-16-2-32-18-34-52z', w); if (o.nama) tulis(o.nama, 0, -14, 22, '#fff'); }, s);
}
// Mesin pakan. Motor di kiri, corong di atas, keluar di kanan. Titik asal di tengah pipa.
export const MOTOR = { plus: [-268, -30], minus: [-268, 30], keluar: [196, 46] };
export function mesinPakan(x, y, s, jenis, o = {}) {
  G(x, y, () => {
    const isi = o.isi ?? .8, p = o.putar || 0; if (o.tiang) { R(-20, 40, 34, o.tiang, 4, '#8C5A30'); alfa(.22, () => E(0, 40 + o.tiang, 90, 12, W.tinta)); }
    klip(() => { c.beginPath(); c.moveTo(-128, -250); c.lineTo(128, -250); c.lineTo(56, -40); c.lineTo(-56, -40); c.closePath(); }, () => { c.fillStyle = '#E8F3F0'; c.fillRect(-140, -260, 280, 230); const y0 = campur(-50, -236, isi); c.fillStyle = PAKAN[jenis][1]; c.fillRect(-140, y0 + 6, 280, 220); const g = o.getar ? Math.sin(p * 9) * 2 : 0; for (let i = 0; i < 90; i++) { const by = y0 + acak(i + 3) * (-30 - y0); biji(-128 + acak(i) * 256, by + g, 1.25, PAKAN[jenis][i % 4], i); } });
    P('M-128-250H128L56-40H-56z', null, '#8FB5AC', 7); R(-140, -266, 280, 22, 8, W.daun); alfa(.45, () => garis([[-98, -226], [-52, -92]], '#fff', 9));
    R(-176, -46, 392, 92, 22, '#D5DDE0'); klip(() => { c.beginPath(); c.rect(-166, -34, 356, 68); }, () => { c.fillStyle = '#EEF3F3'; c.fillRect(-166, -34, 356, 68); butiran(jenis, -150, -20, 330, 46, isi > 0 ? 60 : 0, 5); garis([[-170, 0], [200, 0]], '#6C7F89', 10); for (let i = -1; i < 9; i++) { const q = i * 44 + ((p * 14) % 44); garis([[-166 + q, 32], [-142 + q, -32]], '#7C8D96', 9); } });
    P('M170 30h46v34h-46z', '#A9B8B1'); R(-290, -40, 118, 80, 12, '#F0C04A'); R(-284, -34, 106, 68, 8, '#E0A92A'); for (let i = 0; i < 4; i++) garis([[-268 + i * 22, -26], [-268 + i * 22, 26]], '#C98A12', 5); R(-318, -42, 30, 84, 5, '#B9C4C9');
    for (const [n, [a, b]] of [['+', MOTOR.plus], ['−', MOTOR.minus]]) { O(a - 34, b, 10, '#D9A441'); if (o.label) tulis(n, a - 34, b + (n === '+' ? -20 : 46), 38, o.warnaLabel || W.krem); }
  }, s);
}
export const kakiMotor = (n, x, y, s) => [x + (MOTOR[n][0] - 34) * s, y + MOTOR[n][1] * s];
// Kotak alat di kandang, berisi ESP32 dan relay.
export function kotakAlat(x, y, s, o = {}) {
  G(x, y, () => { R(-62, -46, 124, 92, 12, '#EAF0F1', '#8FA3AD', 5); R(-50, -34, 44, 68, 5, W.papan); R(4, -34, 46, 40, 5, W.modul); R(12, -28, 22, 22, 3, W.kubus); const l = o.lampu ?? 1; O(-28, 14, 5, l > .5 ? '#BFE2FF' : '#33505F'); if (l > 0) pendar(-28, 14, 38, '#3BA2FF', l); O(42, -18, 4.5, o.nyala ? '#FFD0C4' : '#5A2F2A'); if (o.nyala) pendar(42, -18, 40, '#FF5A3C', 1); }, s);
}

// ---------- memasang kabel ----------
const konektor = (x, y, r = 0) => G(x, y, () => { R(-30, -9, 38, 18, 4, '#141D22'); R(-26, -5, 12, 10, 2, '#33424B'); }, 1, r);
export function label(x, y, teks, w, a = 1, o = {}) { if (a <= 0) return; G(x, y, () => { const u = 34, l = lebarTulis(teks, u) + 38; R(-l / 2 + 3, -27 + 4, l, 54, 16, 'rgba(0,0,0,.28)'); R(-l / 2, -27, l, 54, 16, w); tulis(teks, 0, 12, u, '#fff'); }, pantul(a) * (o.s || 1)); }
// k = kurva akhir, m mulai, a ujung pertama terpasang, b ujung kedua terpasang.
export function kabelPasang(k, w, t, m, a, b, o = {}) {
  if (t < m) return; const A = [k[0], k[1]], B = [k[6], k[7]], rA = o.rA ?? Math.PI, rB = o.rB ?? 0, tebal = o.tebal || 11;
  const cincin = (p, x) => { if (x > 0 && x < 1) O(p[0], p[1], 14 + x * 44, null, `rgba(255,217,120,${1 - x})`, 7); };
  const tarik = (ujung) => { const x1 = A[0] + (k[2] - k[0]) * .7, y1 = A[1] + (k[3] - k[1]) * .7; garis(`M${A[0]} ${A[1]}C${x1.toFixed(1)} ${y1.toFixed(1)} ${(ujung[0] - 40).toFixed(1)} ${(ujung[1] + 130 + (o.kendur || 0)).toFixed(1)} ${ujung[0].toFixed(1)} ${ujung[1].toFixed(1)}`, 'rgba(0,0,0,.25)', tebal + 5); garis(`M${A[0]} ${A[1]}C${x1.toFixed(1)} ${y1.toFixed(1)} ${(ujung[0] - 40).toFixed(1)} ${(ujung[1] + 130 + (o.kendur || 0)).toFixed(1)} ${ujung[0].toFixed(1)} ${ujung[1].toFixed(1)}`, w, tebal); };
  const pegang = (p, x = 0, dy = 0) => { const kiri = (o.arahB ?? -1) === -1 && x > 0; tangan(p[0] + (kiri ? -4 : 4), p[1] + 4 + dy, .6, 'jepit', { arah: kiri ? -1 : 1, putar: kiri ? -.42 : .42 }); };
  if (t < a) { const x = halus(maju(t, m, a - .12)), p = titik([A[0] + 420, 1000], [A[0] + (o.geserA ?? 46), A[1]], x), q = t > a - .12 ? maju(t, a - .12, a) : 0, z = [campur(p[0], A[0] + (o.geserA ? o.geserA * .3 : 12), q), p[1]]; garis([[z[0], z[1]], [z[0] + 60, z[1] + 120], [z[0] + 190, z[1] + 420]], w, tebal); konektor(z[0], z[1], rA); pegang(z); return; }
  cincin(A, maju(t, a, a + .45));
  if (t < b) { const x = halus(maju(t, a + .12, b - .14)), q = maju(t, b - .14, b), D = [B[0] + (o.geserB ?? -46), B[1]], p = titik(titik(A, D, x), B, q), naik = Math.sin(x * Math.PI) * -60; const z = [p[0], p[1] + naik]; tarik(z); if (!o.polos) konektor(A[0], A[1], rA); konektor(z[0], z[1], rB); pegang(z, 1); return; }
  const e = maju(t, b, b + .35), v = Math.sin(e * Math.PI * 3) * (1 - e) * 10, K = [...k]; K[3] += v; K[5] += v; const d = `M${K[0]} ${K[1]}C${K[2]} ${K[3].toFixed(1)} ${K[4]} ${K[5].toFixed(1)} ${K[6]} ${K[7]}`;
  garis(d, 'rgba(0,0,0,.25)', tebal + 5); garis(d, w, tebal); alfa(.35, () => garis(d, '#fff', 2.5)); if (!o.polos) { konektor(A[0], A[1], rA); konektor(B[0], B[1], rB); }
  if (o.arus) garis(d, '#FFF3C4', 5, { putus: [4, 30], geser: -t * 130 * (o.arusBalik ? -1 : 1) });
  cincin(B, maju(t, b, b + .5)); if (t < b + .7) pegang(B, 1, maju(t, b, b + .7) ** 2 * 760);
}
// Dioda tegak di antara dua kabel motor. Garis putih di atas, di kabel plus. t: setengah jarak kedua kabel.
export function dioda(x, y, t) { G(x, y, () => { garis([[0, -t], [0, t]], '#E6EBEE', 5); O(0, -t, 5, '#E6EBEE'); O(0, t, 5, '#E6EBEE'); R(-10, -18, 20, 36, 4, '#1B2429'); R(-10, -15, 20, 8, 1, '#F3EEE2'); }); }

// ---------- alat lain ----------
export function hp(x, y, s, o = {}) {
  G(x, y, () => {
    alfa(.28, () => R(-189, -430, 390, 868, 56, '#000')); R(-211, -472, 422, 910, 62, '#0E171C'); R(-207, -468, 414, 902, 58, null, '#33424B', 4);
    klip(() => { c.beginPath(); c.moveTo(-151, -456); c.arcTo(195, -456, 195, 422, 46); c.arcTo(195, 422, -195, 422, 46); c.arcTo(-195, 422, -195, -456, 46); c.arcTo(-195, -456, 195, -456, 46); c.closePath(); }, () => {
      c.fillStyle = o.mati ? '#05090B' : '#E9EFE8'; c.fillRect(-195, -456, 390, 878); if (o.mati) return; const g = (im, dx = 0, a = 1) => { if (im?.naturalWidth) alfa(a, () => { c.drawImage(im, 0, 0, im.naturalWidth, 2, -195 + dx, -456, 390, 35); c.drawImage(im, -195 + dx, -422, 390, 844); }); };
      if (o.ke && o.x > 0) { const q = halus(o.x); if (o.cara === 'naik') { g(o.layar); g(o.ke, 0, Math.min(1, q * 2)); } else if (o.cara === 'geser') { g(o.layar, -390 * q); g(o.ke, 390 * (1 - q)); } else { g(o.layar); g(o.ke, 0, q); } } else g(o.layar);
      if (o.ketuk) for (const [kx, ky, q] of o.ketuk) if (q > 0 && q < 1) { alfa((1 - q) * .55, () => O(kx - 195, ky - 422, 14 + q * 60, W.jagung)); alfa(1 - q, () => O(kx - 195, ky - 422, 20 + q * 50, null, '#fff', 5)); }
      if (o.atas) o.atas();
    }); O(0, -438, 9, '#0E171C');
  }, s, o.putar || 0);
}
export const diHp = (x, y, s, r, kx, ky) => { const a = (kx - 195) * s, b = (ky - 422) * s; return [x + a * Math.cos(r) - b * Math.sin(r), y + a * Math.sin(r) + b * Math.cos(r)]; };
export function laptop(x, y, s, p, t) {
  G(x, y, () => { alfa(.22, () => E(0, 262, 430, 24, W.tinta)); R(-330, -230, 660, 430, 22, '#33424B'); R(-310, -210, 620, 384, 8, '#EAF2F0'); R(-310, -210, 620, 44, 0, W.tinta); for (let i = 0; i < 3; i++) O(-286 + i * 24, -188, 7, ['#D8492F', '#F5B82E', '#46D37F'][i]);
    tulis('Pasang program ke ESP32', 0, -100, 38, W.tinta); R(-220, -50, 440, 44, 22, '#CDDBD3'); if (p > .02) R(-220, -50, 440 * p, 44, 22, W.daun); tulis(p >= 1 ? 'Selesai' : `${Math.round(p * 100)}%`, 0, 60, 52, p >= 1 ? W.daun : W.tinta); if (p >= 1) garis('M-26 104l20 22 40-48', W.daun, 13);
    P('M-400 200h800l40 52c4 8-4 14-12 14H-428c-8 0-16-6-12-14z', '#B9C4C9'); R(-80, 206, 160, 14, 6, '#8FA0A8'); }, s);
}
export function router(x, y, s, t, o = {}) { G(x, y, () => { alfa(.22, () => E(0, 34, 110, 12, W.tinta)); garis([[-62, -10], [-78, -110]], '#22303A', 10); garis([[62, -10], [78, -110]], '#22303A', 10); R(-100, -20, 200, 52, 14, '#F3EEE2'); for (let i = 0; i < 4; i++) O(-60 + i * 30, 8, 6, (Math.sin(t * 8 + i * 2) > 0) ? '#46D37F' : '#9DB0A6'); if (o.sinyal) gelombang(0, -120, t, '#2A6CC4'); }, s); }
export function gelombang(x, y, t, w, o = {}) { for (let i = 0; i < 3; i++) { const q = (t * .9 + i / 3) % 1; alfa(Math.sin(q * Math.PI), () => { c.beginPath(); c.arc(x, y, 24 + q * (o.r || 80), (o.sudut ?? -Math.PI / 2) - .7, (o.sudut ?? -Math.PI / 2) + .7); c.strokeStyle = w; c.lineWidth = 9; c.lineCap = 'round'; c.stroke(); }); } }
export function awanServer(x, y, s) { G(x, y, () => { alfa(.16, () => E(10, 96, 190, 20, W.tinta)); for (const [a, b, r] of [[-110, 20, 62], [-30, -30, 92], [80, -4, 78], [140, 34, 46]]) O(a, b, r, '#fff'); R(-172, 16, 358, 66, 33, '#fff'); for (let i = 0; i < 2; i++) { R(-70, -34 + i * 44, 140, 36, 8, '#5B86B0'); O(-50, -16 + i * 44, 6, '#46D37F'); R(-32, -20 + i * 44, 76, 8, 4, '#CFE3F5'); } }, s); }
export function kunci(x, y, s, w, bentuk = 0, r = 0) { G(x, y, () => { O(0, 0, 26, w); O(-3, -2, 10, '#fff'); R(20, -7, 62, 14, 4, w); if (bentuk % 3 === 0) { R(56, 4, 10, 18, 2, w); R(72, 4, 10, 12, 2, w); } else if (bentuk % 3 === 1) { R(50, 4, 10, 10, 2, w); R(64, 4, 10, 20, 2, w); } else { R(46, 4, 8, 16, 2, w); R(60, 4, 8, 9, 2, w); R(74, 4, 8, 16, 2, w); } }, s, r); }
export function perisai(x, y, s, w = W.daun) { G(x, y, () => { P('M0-70l58 22v44C58 34 34 60 0 72-34 60-58 34-58-4v-44z', w, '#fff', 7); garis('M-24 2l18 20 32-40', '#fff', 14); }, s); }
