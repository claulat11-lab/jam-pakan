// Alat gambar kecil di atas canvas. Panggungnya selalu 1600 x 900.
export const L = 1600, T = 900;
export const W = { tinta: '#12302B', jagung: '#F5B82E', air: '#2A6CC4', bata: '#D8492F', krem: '#FFF6E6', kertas: '#FFFDF6', daun: '#2E7D55', kulit: '#E3A77C', kulit2: '#C98A60', rambut: '#2B1D18', besi: '#B9C4C9', papan: '#1C2B33', modul: '#173B5C', kubus: '#3E7FC0' };
export let c = null;
export const pakai = (k) => { c = k; };
const simpanan = new Map();
const jalur = (d) => { let p = simpanan.get(d); if (!p) { if (simpanan.size > 3000) simpanan.clear(); p = new Path2D(d); simpanan.set(d, p); } return p; };
const cat = (p, isi, garis, tebal) => { if (isi) { c.fillStyle = isi; p ? c.fill(p) : c.fill(); } if (garis) { c.strokeStyle = garis; c.lineWidth = tebal; p ? c.stroke(p) : c.stroke(); } };
export const P = (d, isi, garis, tebal = 3) => cat(jalur(d), isi, garis, tebal);
export const kotakJalur = (x, y, w, h, r = 0) => { const q = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + q, y); c.arcTo(x + w, y, x + w, y + h, q); c.arcTo(x + w, y + h, x, y + h, q); c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + w, y, q); c.closePath(); };
export const R = (x, y, w, h, r, isi, garis, tebal = 3) => { kotakJalur(x, y, w, h, r); cat(null, isi, garis, tebal); };
export const O = (x, y, r, isi, garis, tebal = 3) => { if (r <= 0) return; c.beginPath(); c.arc(x, y, r, 0, 7); cat(null, isi, garis, tebal); };
export const E = (x, y, rx, ry, isi, putar = 0, garis, tebal = 3) => { if (rx <= 0 || ry <= 0) return; c.beginPath(); c.ellipse(x, y, rx, ry, putar, 0, 7); cat(null, isi, garis, tebal); };
export const G = (x, y, fn, s = 1, r = 0, sy = s) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (s !== 1 || sy !== 1) c.scale(s, sy); fn(); c.restore(); };
export const cermin = (fn) => { c.save(); c.translate(120, 0); c.scale(-1, 1); fn(); c.restore(); };
export const alfa = (a, fn) => { if (a <= 0.003) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
export const tulis = (t, x, y, u, warna = W.tinta, o = {}) => { c.font = `${o.berat || 600} ${u}px ${o.huruf || 'Fredoka'}, sans-serif`; c.textAlign = o.rata || 'center'; c.textBaseline = o.dasar || 'alphabetic'; if (o.tepi) { c.strokeStyle = o.tepi; c.lineWidth = o.tebal || 8; c.lineJoin = 'round'; c.strokeText(t, x, y); } c.fillStyle = warna; c.fillText(t, x, y); };
export const lebarTulis = (t, u, huruf = 'Fredoka', berat = 600) => { c.font = `${berat} ${u}px ${huruf}, sans-serif`; return c.measureText(t).width; };
export const garis = (d, warna, tebal, o = {}) => { c.save(); c.lineCap = o.ujung || 'round'; c.lineJoin = 'round'; if (o.putus) { c.setLineDash(o.putus); c.lineDashOffset = o.geser || 0; } if (typeof d === 'string') { c.strokeStyle = warna; c.lineWidth = tebal; c.stroke(jalur(d)); } else { c.beginPath(); d.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = warna; c.lineWidth = tebal; c.stroke(); } c.restore(); };
export const gradasi = (x1, y1, x2, y2, L) => { const g = c.createLinearGradient(x1, y1, x2, y2); L.forEach(([a, w]) => g.addColorStop(a, w)); return g; };
export const pendar = (x, y, r, warna, a = .5) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, warna); g.addColorStop(1, warna.length === 7 ? warna + '00' : 'transparent'); c.save(); c.globalAlpha *= a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };

// ---------- waktu ----------
export const klem = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const maju = (t, a, b) => klem((t - a) / (b - a || 1e-6));
export const halus = (x) => (x < .5 ? 4 * x * x * x : 1 - ((-2 * x + 2) ** 3) / 2);
export const keluar = (x) => 1 - (1 - x) ** 3;
export const masuk = (x) => x * x * x;
export const pantul = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2);
export const h = (t, a, b) => halus(maju(t, a, b));
export const campur = (a, b, x) => a + (b - a) * x;
export const antara = (t, a, b, tepi = .4) => Math.min(maju(t, a, a + tepi), 1 - maju(t, b - tepi, b));
export const titik = (A, B, x) => [campur(A[0], B[0], x), campur(A[1], B[1], x)];
export const acak = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const hex = (w) => [1, 3, 5].map((i) => parseInt(w.slice(i, i + 2), 16));
export const warnai = (a, b, x) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(campur(v, B[i], klem(x))).toString(16).padStart(2, '0')).join(''); };
// Titik pada kurva bezier kubik [x1,y1, x2,y2, x3,y3, x4,y4].
export const kurva = (k, t) => { const u = 1 - t, a = u ** 3, b = 3 * u * u * t, d = 3 * u * t * t, e = t ** 3; return [a * k[0] + b * k[2] + d * k[4] + e * k[6], a * k[1] + b * k[3] + d * k[5] + e * k[7]]; };
// Gambar kurva hanya sampai bagian x (0..1).
export const kurvaSampai = (k, x, warna, tebal, dari = 0) => { if (x <= dari) return; const L = []; const n = 40; for (let i = 0; i <= n; i++) L.push(kurva(k, dari + (x - dari) * (i / n))); garis(L, warna, tebal); };
export const kamera = (x, y, z, fn) => { c.save(); c.translate(L / 2, T / 2); c.scale(z, z); c.translate(-x, -y); fn(); c.restore(); };
export const klip = (bentuk, fn) => { c.save(); bentuk(); c.clip(); fn(); c.restore(); };
// Dua ruas dengan sendi: dari A ke B, panjang p dan q. sisi menentukan arah tekukan.
export const sendi = (A, B, p, q, sisi = 1) => { let dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1; const m = p + q - .5; if (d > m) { B = [A[0] + dx / d * m, A[1] + dy / d * m]; dx = B[0] - A[0]; dy = B[1] - A[1]; d = m; } const a = Math.acos(klem((p * p + d * d - q * q) / (2 * p * d), -1, 1)) * sisi, s = Math.atan2(dy, dx) + a; return [[A[0] + Math.cos(s) * p, A[1] + Math.sin(s) * p], B]; };
