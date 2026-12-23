// Tempat kejadian: halaman rumah, dapur, kantor, klinik, dan langitnya.
import { P, R, O, E, G, W, c, L, T, alfa, garis, gradasi, pendar, tulis, warnai, klem, campur, maju, acak, klip } from './lukis.js';

const LANGIT = [[0, '#0E1C3D', '#2B4374'], [4.6, '#1A2A55', '#5A5B8C'], [5.6, '#F29A6B', '#FFE0A3'], [6.4, '#F6BE8F', '#FFEBBE'], [7, '#8FD0EA', '#FFEBC4'], [10, '#6FC3EE', '#D9F2F2'], [15, '#6FC3EE', '#DDF3E6'], [16.4, '#8FCDE9', '#FFE9BC'], [17.3, '#F0906A', '#FFD48C'], [18.6, '#4A3F78', '#C7738A'], [20, '#0E1C3D', '#2B4374'], [24, '#0E1C3D', '#2B4374']];
export const warnaLangit = (jam) => { const j = ((jam % 24) + 24) % 24; let i = 0; while (i < LANGIT.length - 2 && LANGIT[i + 1][0] <= j) i++; const [a, b] = [LANGIT[i], LANGIT[i + 1]], x = maju(j, a[0], b[0]); return [warnai(a[1], b[1], x), warnai(a[2], b[2], x)]; };
export const gelap = (jam) => { const j = ((jam % 24) + 24) % 24; return j < 5 ? 1 : j < 6.4 ? 1 - maju(j, 5, 6.4) : j < 17.4 ? 0 : j < 19.4 ? maju(j, 17.4, 19.4) : 1; };
const awan = (x, y, s, a = .92) => alfa(a, () => G(x, y, () => { O(0, 0, 30, '#fff'); O(36, -16, 40, '#fff'); O(82, -4, 32, '#fff'); R(-30, -4, 144, 34, 17, '#fff'); }, s));
export function langit(jam, t, bawah = T, x0 = -400, lebar = 2400) {
  const [a, b] = warnaLangit(jam), g = gelap(jam), j = ((jam % 24) + 24) % 24;
  c.fillStyle = gradasi(0, 0, 0, bawah, [[0, a], [1, b]]); c.fillRect(x0, -600, lebar, bawah + 600);
  if (g > 0) alfa(g, () => { for (let i = 0; i < 70; i++) alfa(.45 + .55 * Math.abs(Math.sin(t * 1.3 + i)), () => O(x0 + acak(i) * lebar, acak(i + 90) * bawah * .7 - 60, 1.4 + acak(i + 50) * 2.2, '#fff')); });
  if (j > 5 && j < 18.4) { const p = (j - 5) / 13.4, x = campur(240, 1420, p), y = 470 - Math.sin(p * Math.PI) * 350, w = p < .16 || p > .86 ? '#FFB35A' : '#FFD95E'; pendar(x, y, 260, w, .5); O(x, y, 54, w); }
  else { const p = j > 18 ? (j - 18.4) / 11 : (j + 5.6) / 11, x = campur(300, 1350, p), y = 330 - Math.sin(p * Math.PI) * 210; pendar(x, y, 200, '#FFF1C4', .35); P(`M${x + 12} ${y - 44}a46 46 0 100 88 38 38 0 010-88z`, '#FFF1C4'); }
  const h = t * 9; for (const [x, y, s] of [[120, 130, 1], [620, 90, .75], [1080, 180, 1.15], [1500, 100, .8], [-220, 210, .9]]) awan(((x + h * s + 400) % 2500) - 400, y, s, .9 - g * .72);
}
const kelapa = (x, y, s, t, w = '#3F8A47') => G(x, y, () => { garis('M0 0C10-90 6-170 26-250', '#8A6238', 20); const g = Math.sin(t * 1.1 + x) * .04; G(26, -250, () => { for (const [r, p] of [[-.2, 1], [.35, .95], [.95, .85], [Math.PI + .2, 1], [Math.PI - .35, .95], [Math.PI - .95, .8], [-1.2, .75]]) G(0, 0, () => { P('M0 0C40-30 100-24 128 22 92 2 46 4 0 12z', w); garis('M4 2C44-16 88-10 116 14', '#2F6B38', 3); }, p, r + g); O(-8, 10, 11, '#7A5630'); O(12, 14, 11, '#8A6238'); }); }, s);
const pohon = (x, y, s, w = '#4F9A52') => G(x, y, () => { garis([[0, 0], [0, -80]], '#7A4B22', 20); O(0, -130, 58, w); O(-44, -100, 42, w); O(44, -98, 44, w); alfa(.25, () => { O(-16, -150, 26, '#fff'); }); }, s);
const pisang = (x, y, s, t) => G(x, y, () => { garis([[0, 0], [2, -110]], '#9BB46A', 24); for (const [r, p] of [[-.5, 1], [-1.15, 1.1], [-2, 1.05], [-2.65, .95]]) G(2, -104, () => { P('M0-8C50-40 120-36 156 4 112 26 52 26 0 8z', '#6FB25A'); garis([[4, 0], [146, 2]], '#4F8C42', 4); }, p, r + Math.sin(t + r) * .03); }, s);
export const pot = (x, y, s, w = '#D8492F') => G(x, y, () => { for (const r of [-.7, -.25, .2, .65]) G(0, -46, () => P('M0 0C-16-30-12-64 0-84 12-64 16-30 0 0z', '#3F8A47'), 1, r); P('M-34-50h68l-9 50h-50z', w); R(-38, -58, 76, 14, 5, '#B93A22'); }, s);

// Rumah di kiri, pintu di x=310. pintu 0..1 terbuka.
export function rumah(x, y, s, o = {}) {
  const g = o.gelap || 0, lampu = warnai('#BFE3F0', '#FFD978', o.lampu ?? g);
  G(x, y, () => {
    P('M-10-250h470V0h-470z', '#F6E6C8'); P('M-10-250h470v22h-470z', '#E0CBA4'); R(-10, -34, 470, 34, 0, '#C9A877');
    R(262, -196, 104, 196, 4, '#7A4B22'); const p = o.pintu || 0; klip(() => { c.beginPath(); c.rect(270, -188, 88, 188); }, () => { c.fillStyle = warnai('#5A4632', '#F7D588', o.lampu ?? g); c.fillRect(270, -188, 88, 188); });
    G(270, 0, () => { R(0, -188, 88, 188, 3, '#B4713A'); R(12, -172, 64, 66, 4, '#9A5C2B'); R(12, -92, 64, 72, 4, '#9A5C2B'); O(76, -96, 6, W.jagung); }, 1 - p * .86, 0, 1);
    for (const wx of [40, 150]) { R(wx, -190, 88, 92, 6, '#7A4B22'); R(wx + 8, -182, 72, 76, 3, lampu); garis([[wx + 44, -182], [wx + 44, -106]], '#7A4B22', 7); garis([[wx + 8, -146], [wx + 80, -146]], '#7A4B22', 7); }
    R(394, -190, 40, 60, 5, '#7A4B22'); R(400, -184, 28, 48, 3, lampu);
    P('M-60-246L60-356H400L520-246z', '#C9512F'); for (let i = 0; i < 4; i++) garis([[-36 + i * 27, -268 - i * 25], [496 - i * 27, -268 - i * 25]], '#AA3E20', 5); P('M-66-250h592v18h-592z', '#8E2B17');
    garis([[486, -232], [486, 0]], '#8A6238', 14); garis([[-32, -232], [-32, 0]], '#8A6238', 14); pot(420, 0, .8); pot(20, 0, .75, '#2A6CC4');
  }, s);
}
// Kandang di kanan. Titik asal di tanah, tengah.
export function kandang(x, y, s, o = {}) {
  G(x, y, () => { R(-230, -250, 460, 250, 6, '#8C5A30'); for (let i = 0; i < 7; i++) garis([[-230, -214 + i * 36], [230, -214 + i * 36]], '#74471F', 4); alfa(.4 * (1 - (o.lampu || 0)), () => R(-230, -250, 460, 250, 6, '#2B1A0D')); if (o.lampu) pendar(0, -150, 260, '#FFD978', o.lampu * .7);
    P('M-230-46c60-14 120 8 200-4s160-6 260 4v46h-460z', '#E2B75C'); for (let i = 0; i < 26; i++) garis([[-220 + i * 17, -34 + acak(i) * 24], [-204 + i * 17 + acak(i + 7) * 14, -44 + acak(i + 3) * 24]], '#C4963C', 4);
    for (const p of [-236, 236]) garis([[p, -258], [p, 0]], '#A97440', 22); P('M-290-240L-226-330H226L290-240z', '#5C7F8E'); for (let i = 0; i < 12; i++) garis([[-216 + i * 39, -326], [-262 + i * 47.500, -244]], '#4B6B79', 5); P('M-296-246h592v16h-592z', '#3E5B67'); }, s);
}
export function halaman(jam, t, o = {}) {
  const g = gelap(jam), geser = o.geser || 0;
  langit(jam, t, 620);
  G(geser * .15, 0, () => P('M-500 560c200-110 380-120 620-30 220-130 480-140 720-20 220-90 440-90 760 0 200-60 380-50 600 10v300h-2700z', '#A8CFA0'));
  G(geser * .35, 0, () => { P('M-500 620c260-90 500-80 760-20 300-90 620-80 860-10 300-70 600-50 1100 10v300h-2720z', '#7DB45C'); kelapa(690, 610, .9, t); pohon(560, 612, .8); pohon(860, 606, .72, '#5DA65A'); kelapa(1500, 600, 1.05, t + 2, '#4A9850'); pisang(980, 616, .8, t); });
  P('M-600 640c500-40 1000-36 2800 0v700h-2800z', '#8CC063'); alfa(.35, () => { for (let i = 0; i < 60; i++) { const x = -500 + acak(i) * 2600, y = 660 + acak(i + 31) * 230; garis([[x, y], [x + 4, y - 12]], '#5E9A4C', 4); garis([[x + 8, y], [x + 13, y - 10]], '#5E9A4C', 4); } });
  for (let i = 0; i < 26; i++) R(-540 + i * 100, 556, 16, 100, 5, W.krem); R(-600, 576, 2700, 13, 5, W.krem); R(-600, 614, 2700, 13, 5, W.krem);
  P('M250 700c300-10 700 20 1000 30 260 6 600 0 900 8v40c-600-10-1200-16-1900-30z', '#D9BE8A');
  rumah(o.rumahX ?? -60, 704, 1, { pintu: o.pintu, gelap: g, lampu: o.lampuRumah ?? g }); kandang(o.kandangX ?? 1240, 700, 1.06, { lampu: o.lampuKandang ?? g });
}
// Lapisan malam, dipasang setelah semua tokoh digambar.
export const malam = (jam, a = .5) => { const g = gelap(jam); if (g > 0) alfa(g * a, () => { c.fillStyle = '#0B1B40'; c.fillRect(-900, -900, 3600, 2900); }); const j = ((jam % 24) + 24) % 24, s = Math.max(1 - Math.abs(j - 17.4) / 1.2, 1 - Math.abs(j - 5.9) / .9); if (s > 0) alfa(s * .16, () => { c.fillStyle = '#FF8A3C'; c.fillRect(-900, -900, 3600, 2900); }); };
export function skuter(x, y, s, t, o = {}) {
  G(x, y, () => { alfa(.22, () => E(0, 0, 120, 12, W.tinta)); const p = o.jalan ? t * 14 : 0; if (o.jalan) for (let i = 0; i < 3; i++) alfa(.5 - ((t * 2 + i * .33) % 1) * .5, () => O(-120 - ((t * 2 + i * .33) % 1) * 90, -24 - i * 5, 9 + ((t * 2 + i * .33) % 1) * 16, '#fff'));
    for (const r of [-78, 84]) { O(r, -32, 32, '#22303A'); O(r, -32, 17, '#C7D0D4'); G(r, -32, () => { for (let i = 0; i < 3; i++) garis([[0, 0], [Math.cos(i * 2.1) * 15, Math.sin(i * 2.1) * 15]], '#7C8A91', 4); }, 1, p); }
    P('M-118-66c4-30 34-44 74-42 14 0 18 10 20 24l4 26h44c6-40 14-76 26-104l18 4c-4 34 4 74 28 96l-14 12-20-14c-8 18-14 26-24 26h-92c-14-24-50-26-64-28z', o.warna || '#2A6CC4'); R(-104, -124, 92, 20, 10, '#22303A'); garis([[42, -158], [70, -166]], '#22303A', 9); O(74, -142, 12, '#FFE9A8'); garis([[48, -156], [66, -120]], '#1F5296', 12); }, (o.arah === -1 ? -1 : 1) * s, 0, s);
}
export function dapur(t, o = {}) {
  c.fillStyle = '#F7E3BE'; c.fillRect(0, 0, L, T); for (let y = 0; y < 4; y++) for (let x = 0; x < 18; x++) R(x * 92 - (y % 2) * 46, 230 + y * 62, 86, 56, 6, (x + y) % 5 ? '#FBF1DC' : '#BFE0D6');
  R(90, 60, 330, 250, 12, '#B4713A'); klip(() => { c.beginPath(); c.rect(106, 76, 298, 218); }, () => { G(106, 76, () => { langit(o.jam ?? 16, t, 218, -10, 400); P('M0 170c80-40 160-30 298-6v80H0z', '#8CC063'); }); }); garis([[255, 70], [255, 300]], '#B4713A', 12); R(74, 300, 362, 18, 6, '#8C5A30');
  R(1010, 40, 520, 190, 10, '#4E8F83'); R(1030, 58, 232, 154, 8, '#5FA296'); R(1278, 58, 232, 154, 8, '#5FA296'); O(1246, 170, 8, W.krem); O(1294, 170, 8, W.krem);
  R(-20, 560, 1660, 44, 0, '#8C5A30'); R(-20, 600, 1660, 330, 0, '#5FA296'); for (let i = 0; i < 6; i++) { R(20 + i * 270, 630, 246, 260, 10, '#4E8F83'); R(110 + i * 270, 650, 66, 12, 6, W.krem); }
  R(1080, 520, 280, 42, 10, '#22303A'); alfa(.9, () => { for (let i = 0; i < 7; i++) { const h = 16 + Math.abs(Math.sin(t * 9 + i * 2)) * 14; P(`M${1160 + i * 20} 522c-8-8-6-${h} 0-${h + 6} 6 6 8 ${h - 2} 0 ${h + 6}z`, '#3F8FE8'); } });
  P('M1110 430h220c0 52-40 80-110 80s-110-28-110-80z', '#33424B'); garis([[1330, 440], [1420, 410]], '#22303A', 18); for (let i = 0; i < 4; i++) { const p = (t * .5 + i * .25) % 1; alfa(.5 * (1 - p), () => O(1170 + i * 34 + Math.sin(t * 2 + i) * 12, 420 - p * 150, 18 + p * 26, '#fff')); }
}
export function kantor(t) {
  c.fillStyle = '#E4EEF2'; c.fillRect(0, 0, L, T); klip(() => { c.beginPath(); c.rect(70, 70, 1020, 430); }, () => { langit(12.3, t, 500); kota(70, 500, 1, 0); }); R(60, 60, 1040, 450, 10, null, '#8FA3AD', 18); garis([[410, 66], [410, 504]], '#8FA3AD', 12); garis([[755, 66], [755, 504]], '#8FA3AD', 12);
  R(1180, 90, 330, 230, 10, W.kertas, '#D5DDE0', 5); O(1260, 190, 54, null, '#8FA3AD', 8); garis([[1260, 190], [1260, 152]], W.tinta, 7); garis([[1260, 190], [1266, 160]], W.bata, 5); for (let i = 0; i < 3; i++) R(1350, 146 + i * 36, 120 - i * 22, 14, 7, i ? '#C9D6DB' : W.jagung);
  R(-20, 760, 1660, 200, 0, '#C9D6DB'); alfa(.15, () => E(800, 800, 620, 40, W.tinta));
}
export function meja(x, y, w, warna = '#B4713A') { R(x, y, w, 30, 8, warna); R(x + 30, y + 30, 26, 300, 4, '#8C5A30'); R(x + w - 56, y + 30, 26, 300, 4, '#8C5A30'); }
export function kota(x, y, s, g = 0) { G(x, y, () => { for (let i = 0; i < 13; i++) { const w = 60 + acak(i) * 50, h = 120 + acak(i + 20) * 260, X = i * 82; R(X, -h, w, h, 4, warnai(['#7FA6BA', '#94B7C7', '#6C94AA'][i % 3], '#24395A', g)); for (let q = 0; q < Math.floor(h / 34); q++) for (let r = 0; r < 3; r++) if (acak(i * 7 + q * 3 + r) > .3) R(X + 10 + r * (w - 16) / 3, -h + 14 + q * 32, 11, 16, 2, warnai('#DCEFF5', '#FFD978', g)); } }, s); }
export function klinik(t) {
  c.fillStyle = '#CDE9E4'; c.fillRect(0, 0, L, T); R(-20, 740, 1660, 200, 0, '#E9DDC4'); R(-20, 726, 1660, 18, 0, '#5FA296'); for (let i = 0; i < 9; i++) alfa(.35, () => garis([[i * 200, 744], [i * 260 - 240, 900]], '#CDBE9C', 4));
  R(90, 110, 300, 210, 12, W.kertas, '#5FA296', 8); P('M222 150h36v42h42v36h-42v42h-36v-42h-42v-36h42z', W.bata); R(1180, 150, 330, 20, 6, '#8C5A30'); R(1180, 300, 330, 20, 6, '#8C5A30'); const w = ['#D8492F', '#F5B82E', '#2A6CC4', '#2E7D55', '#fff']; for (let i = 0; i < 7; i++) { R(1200 + i * 43, 96, 30, 54, 6, w[i % 5]); R(1206 + i * 43, 84, 18, 14, 3, '#33424B'); R(1200 + i * 43, 238 + (i % 2) * 14, 32, 62 - (i % 2) * 14, 5, w[(i + 2) % 5]); }
}
