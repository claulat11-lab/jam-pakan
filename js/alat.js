// Hubungan HP dan alat relay lewat MQTT. Semua pesan dikunci AES-256-GCM dengan kode pasang,
// jadi perantara umum tidak bisa membaca atau memalsukan perintah.
import { D, simpan, acak, alat as cariAlat, hewan } from './simpanan.js';
import { durasi, lama } from './waktu.js';

export const PERANTARA = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const enc = new TextEncoder(), dec = new TextDecoder();
const kunci = new Map(), sambungan = new Map(), menunggu = new Map();
export const keadaan = new Map(); // id alat -> { st, terima, geser }
const papan = new Map(); // id alat -> penanda papan ESP32 yang terakhir menjawab
const jejak = new Map(); // pesan uji -> penanda papan yang membalasnya
const pendengar = new Set();
export const saatKabar = (f) => pendengar.add(f);
const kabari = (jenis, id) => pendengar.forEach((f) => f(jenis, id));

export const rapikan = (k) => k.toLowerCase().replace(/[^a-z0-9]/g, '');
export const kodeBaru = () => acak(32);
export const kodeTampil = (k) => k.match(/.{1,4}/g).join('-');

async function kunciAlat(a) {
  if (!kunci.has(a.kode)) {
    const h = await crypto.subtle.digest('SHA-256', enc.encode('jampakan:' + a.kode));
    kunci.set(a.kode, await crypto.subtle.importKey('raw', h, 'AES-GCM', false, ['encrypt', 'decrypt']));
  }
  return kunci.get(a.kode);
}
export async function bungkus(a, cabang, isi) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(cabang + ':' + a.id) }, await kunciAlat(a), enc.encode(JSON.stringify(isi))));
  const o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12);
  return o;
}
export async function buka(a, cabang, b) {
  const t = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12), additionalData: enc.encode(cabang + ':' + a.id) }, await kunciAlat(a), b.slice(12));
  return JSON.parse(dec.decode(t));
}

const serverAlat = (a) => (a.server?.url ? [a.server.url] : (window.JAMPAKAN_PERANTARA || PERANTARA));

function sambung(url, a) {
  let s = sambungan.get(url);
  if (s) return s;
  s = { url, klien: null, siap: false, coba: 0, langganan: new Set() };
  sambungan.set(url, s);
  const mulai = () => {
    if (sambungan.get(url) !== s) return;
    const u = new URL(url);
    const k = new Paho.Client(u.hostname, Number(u.port || (u.protocol === 'wss:' ? 443 : 80)), u.pathname === '/' ? '/mqtt' : u.pathname, 'jampakan-hp-' + acak(12));
    s.klien = k;
    k.onConnectionLost = () => { s.siap = false; kabari('sambungan'); ulang(); };
    k.onMessageArrived = (m) => masuk(m.destinationName, new Uint8Array(m.payloadBytes));
    k.connect({
      useSSL: u.protocol === 'wss:', timeout: 10, keepAliveInterval: 30, cleanSession: true,
      ...(a.server?.nama ? { userName: a.server.nama, password: a.server.sandi || '' } : {}),
      onSuccess: () => { s.siap = true; s.coba = 0; s.langganan.clear(); langgani(); kabari('sambungan'); sapa(); },
      onFailure: () => { s.siap = false; kabari('sambungan'); ulang(); },
    });
  };
  const ulang = () => { clearTimeout(s.t); s.t = setTimeout(mulai, Math.min(30000, 1500 * 2 ** s.coba++)); };
  s.mulai = mulai;
  mulai();
  return s;
}
function langgani() {
  for (const a of D.alat) for (const url of serverAlat(a)) {
    const s = sambungan.get(url);
    if (!s?.siap || s.langganan.has(a.id)) continue;
    s.klien.subscribe(`jampakan/1/${a.id}/st`, { qos: 1 }); s.klien.subscribe(`jampakan/1/${a.id}/out`, { qos: 1 });
    s.langganan.add(a.id);
  }
}
// Panggil setiap daftar alat berubah atau aplikasi dibuka lagi.
export function hubungkan() {
  const perlu = new Set();
  for (const a of D.alat) for (const url of serverAlat(a)) { perlu.add(url); sambung(url, a); }
  for (const [url, s] of sambungan) if (!perlu.has(url)) { sambungan.delete(url); clearTimeout(s.t); try { s.klien.disconnect(); } catch { /* sudah putus */ } }
  langgani();
}
export const adaSambungan = (a) => serverAlat(a).some((u) => sambungan.get(u)?.siap);
export const terhubung = (a) => { const k = keadaan.get(a.id); return !!k && Date.now() - k.terima < 75000; };

async function masuk(topik, data) {
  const [, , id, cabang] = topik.split('/'), a = cariAlat(id);
  if (!a) return;
  let m;
  try { m = await buka(a, cabang, data); } catch { return; } // bukan dari alat ini
  if (m.t === 'st') {
    const lm = keadaan.get(id);
    if (lm && m.ts && lm.st.ts > m.ts) return;
    // Keadaan yang tersimpan di server bisa sudah lama. Hitung umurnya dari jam alat.
    const umur = m.ts ? Math.max(0, Date.now() + (a.geser || 0) - m.ts * 1000) : 0;
    if (m.hw && umur < 60000) catatPapan(id, m.hw);
    keadaan.set(id, { st: m, terima: Date.now() - (umur > 20000 ? umur : 0) });
    catatKejadian(a, m); kabari('keadaan', id); sinkron(a);
  } else {
    if (m.hw) catatPapan(id, m.hw);
    jejak.get(m.n)?.push(m.hw || '');
    if (!menunggu.has(m.n)) return;
    if (m.t === 'cfg') { menunggu.get(m.n).cfg?.(m.cfg); }
    else menunggu.get(m.n).ack(m);
  }
}
function catatPapan(id, hw) { if (!papan.has(id)) papan.set(id, new Map()); papan.get(id).set(hw, Date.now()); }
// Berapa papan ESP32 yang memakai kode yang sama dalam 2 menit terakhir.
export const jumlahPapan = (a) => [...(papan.get(a.id)?.values() || [])].filter((t) => Date.now() - t < 120000).length;
function catatKejadian(a, st) {
  let baru = 0;
  for (const [, j, kanal, ts, ms, s] of st.ev || []) {
    if (!j || !ts) continue;
    const k = `${j}-${ts}-${s}`, jd = D.jadwal.find((x) => x.id === j);
    if (!jd || D.riwayat.some((r) => r.k === k)) continue;
    D.riwayat.push({ k, j, h: jd.hewan, t: jd.jenis, ts, s, ms, kanal }); baru++;
  }
  if (baru) { D.riwayat.sort((x, y) => x.ts - y.ts); simpan(); }
}

export class GagalAlat extends Error {}
const PESAN = {
  jadwal: 'Jadwal ini belum tersimpan di alat. Tunggu sebentar lalu coba lagi.', kanal: 'Jadwal ini belum dipasangkan ke relay.', 'sudah menyala': 'Relay ini memang sedang menyala.',
  'antre penuh': 'Alat masih mengerjakan perintah sebelumnya.', jam: 'Alat belum mendapat jam dari internet. Coba lagi satu menit lagi.', waktu: 'Jam di HP dan di alat berbeda jauh. Cek jam HP.',
  setelan: 'Alat menolak setelan ini.', simpan: 'Alat gagal menyimpan setelan.',
};
export async function perintah(a, isi, { cfg = false, batas = 8000, ulang = true } = {}) {
  const siap = serverAlat(a).map((u) => sambungan.get(u)).filter((s) => s?.siap);
  if (!siap.length) throw new GagalAlat('HP belum tersambung ke internet, jadi perintah belum terkirim.');
  const n = acak(12);
  const data = await bungkus(a, 'cmd', { ...isi, n, ts: Math.floor((Date.now() + (a.geser || 0)) / 1000) });
  const jawab = new Promise((ok, gagal) => {
    const t = setTimeout(() => { menunggu.delete(n); gagal(new GagalAlat('Alat tidak menjawab. Cek listrik dan WiFi alat.')); }, batas);
    const beres = (f, x) => { clearTimeout(t); menunggu.delete(n); f(x); };
    menunggu.set(n, { ack: (m) => { if (m.ok && cfg) return; beres(ok, m); }, cfg: (c) => beres(ok, c) });
  });
  for (const s of siap) { const p = new Paho.Message(data); p.destinationName = `jampakan/1/${a.id}/cmd`; p.qos = 1; try { s.klien.send(p); } catch { /* server lain masih ada */ } }
  const m = await jawab;
  if (cfg && m?.t !== 'ack') return m;
  if (m.ok) return m;
  if (m.e === 'waktu' && ulang && m.ts) { a.geser = m.ts * 1000 - Date.now(); simpan(false); return perintah(a, isi, { cfg, batas, ulang: false }); }
  throw new GagalAlat(PESAN[m.e] || 'Alat menolak perintah (' + m.e + ').');
}
// Menguji langsung ke alat bahwa hanya kode ini yang bisa memerintahnya. Yang dikirim hanya sapaan, jadi relay tidak menyala.
export async function verifikasi(a, lapor) {
  const tunggu = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
  const lempar = async (pemilik) => {
    const n = acak(12), data = await bungkus(pemilik, 'cmd', { t: 'ping', n, ts: Math.floor((Date.now() + (a.geser || 0)) / 1000) }), siap = serverAlat(a).map((u) => sambungan.get(u)).filter((s) => s?.siap);
    jejak.set(n, []);
    for (const s of siap) { const p = new Paho.Message(data); p.destinationName = `jampakan/1/${a.id}/cmd`; p.qos = 1; try { s.klien.send(p); } catch { /* server lain masih ada */ } }
    await tunggu(3000);
    const b = jejak.get(n); jejak.delete(n);
    return b;
  };
  await perintah(a, { t: 'ping' }); // sekaligus menyamakan jam dengan alat
  const sah = await lempar(a); if (!sah.length) throw new GagalAlat('Alat tidak menjawab. Cek listrik dan WiFi alat, lalu ulangi.');
  lapor('jawab', true);
  const banyak = Math.max(new Set(sah).size, jumlahPapan(a)); lapor('sendiri', banyak === 1, banyak);
  const asing = await lempar({ id: a.id, kode: kodeBaru() }); // alamat sama, kunci milik orang lain
  const hidup = (await lempar(a)).length > 0; // diam harus berarti ditolak, bukan alatnya mati
  if (!hidup) throw new GagalAlat('Alat terputus di tengah pengujian. Ulangi sebentar lagi.');
  lapor('tolak', !asing.length);
  return banyak === 1 && !asing.length;
}
export function sapa() { for (const a of D.alat) if (adaSambungan(a)) perintah(a, { t: 'ping' }).catch(() => kabari('keadaan', a.id)); }

// ---------- menyamakan jadwal di HP dan di alat ----------
export function setelanAlat(a) {
  const jd = D.jadwal.filter((j) => j.alat === a.id && j.kanal);
  const it = jd.map((j) => {
    const h = hewan(j.hewan);
    return { i: j.id, g: j.hewan, n: (h?.nama || 'Hewan').slice(0, 40), s: h?.jenis || 'lainnya', k: j.jenis, c: j.kanal, st: j.mulai, en: j.selesai, d: j.hari, mo: j.cara, ms: Math.round(lama(j).detik * 1000),
      ev: j.tiap < 0 ? durasi(j) : j.tiap, tp: j.tiap, mx: j.maks || 1, jd: j.jeda ?? 5, src: j.pemicu || 0, rm: j.ingat ? 1 : 0, de: j.detik || 3 };
  });
  const g = D.hewan.filter((h) => jd.some((j) => j.hewan === h.id)).map((h) => ({ id: h.id, jenis: h.jenis, nama: h.nama, jumlah: h.jumlah, makan: h.makan, air: h.air }));
  return { off: a.off, be: D.setel.sebelum || 0, nt: D.setel.ntfy ? { u: D.setel.server, t: D.setel.topik } : {}, web: location.origin + location.pathname.replace(/[^/]*$/, ''), it, g, kn: a.kanal, nm: a.nama };
}
export const belumTerkirim = (a) => JSON.stringify(setelanAlat(a)) !== a.terkirim;
export const bentrok = new Set(); // alat yang jadwalnya diubah dari HP lain selagi HP ini juga punya perubahan
const sibuk = new Map(); // id alat -> janji yang sedang berjalan
let tunda;
export function sinkronNanti() { clearTimeout(tunda); tunda = setTimeout(() => D.alat.forEach(sinkron), 1200); }

export function sinkron(a, paksa) {
  if (!sibuk.has(a.id)) sibuk.set(a.id, samakan(a, paksa).finally(() => { sibuk.delete(a.id); kabari('keadaan', a.id); }));
  return sibuk.get(a.id);
}
async function samakan(a, paksa) {
  const k = keadaan.get(a.id);
  if (!k || !terhubung(a) || !k.st.ts) return;
  const berubah = belumTerkirim(a), revAlat = k.st.rev || 0;
  if (!paksa) {
    if (revAlat > (a.rev || 0)) {
      if (!a.terkirim && !D.jadwal.some((j) => j.alat === a.id)) paksa = 'ambil';
      else if (a.terkirim && !berubah) paksa = 'ambil';
      else { if (!bentrok.has(a.id)) { bentrok.add(a.id); kabari('keadaan', a.id); } return; }
    } else if (berubah || revAlat < (a.rev || 0)) paksa = 'kirim';
    else return;
  }
  try {
    if (paksa === 'ambil') {
      const c = await perintah(a, { t: 'getcfg' }, { cfg: true });
      if (c) { terimaSetelan(a, c); catatKejadian(a, k.st); }
    } else {
      const s = setelanAlat(a), rev = Math.max(Date.now(), revAlat + 1);
      await perintah(a, { t: 'cfg', cfg: { rev, ...s } }, { batas: 12000 });
      a.rev = rev; a.terkirim = JSON.stringify(s); k.st.rev = rev;
      simpan(false);
    }
    bentrok.delete(a.id); a.galat = '';
  } catch (e) { a.galat = e.message; }
}
function terimaSetelan(a, c) {
  for (const g of c.g || []) { const h = hewan(g.id); if (h) Object.assign(h, g); else D.hewan.push({ ...g }); }
  const lainnya = D.jadwal.filter((j) => j.alat !== a.id);
  D.jadwal = lainnya.concat((c.it || []).map((x) => ({ id: x.i, hewan: x.g, jenis: x.k, mulai: x.st, selesai: x.en, hari: x.d, cara: x.mo, tiap: x.tp ?? x.ev, alat: a.id, kanal: x.c, detik: x.de, pemicu: x.src, maks: x.mx, jeda: x.jd, ingat: !!x.rm })));
  if (c.kn) a.kanal = c.kn;
  if (c.nm) a.nama = c.nm;
  if (c.off != null) a.off = c.off;
  if (c.nt?.t) Object.assign(D.setel, { ntfy: true, topik: c.nt.t, server: c.nt.u || D.setel.server });
  D.setel.sebelum = c.be || 0;
  a.rev = c.rev; a.terkirim = JSON.stringify(setelanAlat(a));
  simpan();
}
export function alatBaru(kode, nama) {
  const k = rapikan(kode);
  return { id: k.slice(0, 12), kode: k, nama, off: -new Date().getTimezoneOffset(), rev: 0, terkirim: null, kanal: [1, 2, 3, 4].map(() => ({ nama: '', laju: 0 })) };
}
