// Pengingat: di dalam aplikasi, lewat ntfy (saat aplikasi tertutup), dan kalender HP.
import { D, simpan, hewan } from './simpanan.js';
import { JENIS } from './hewan.js';
import { jendela, berikutnya, pemberian, pakaiAlat, otomatis, kata, porsi, takar, kini, durasi, jam, selisihHari, dua } from './waktu.js';

const dasar = () => location.origin + location.pathname.replace(/[^/]*$/, '');
export const gambarPng = (h) => dasar() + 'img/' + h.jenis + '.png';
export const judul = (j) => `Waktunya ${kata(j)}: ${hewan(j.hewan)?.nama}`;
export const isi = (j) => { const h = hewan(j.hewan); return `${h.jumlah} ekor, ${takar(porsi(j), j.jenis)}. Jendela ${jam(j.mulai)} sampai ${jam(j.selesai)}.`; };

// Jadwal yang jendelanya baru dibuka dan belum diberi.
export function jatuhTempo() {
  const saat = kini(), hasil = [];
  for (const j of D.jadwal) {
    if (!j.ingat || !hewan(j.hewan) || otomatis(j)) continue;
    const w = jendela(j, saat + (D.setel.sebelum || 0) * 60);
    if (!w.terbuka || D.diingatkan[j.id] === w.buka) continue;
    const t = D.diingatkan['tunda-' + j.id];
    if (t && saat < t) continue;
    if (pemberian(j, w).length) { D.diingatkan[j.id] = w.buka; continue; }
    hasil.push({ j, w });
  }
  return hasil;
}
export const sudahDiingatkan = (j, w) => { D.diingatkan[j.id] = w.buka; delete D.diingatkan['tunda-' + j.id]; simpan(false); };
export const tundaPengingat = (j, menit) => { delete D.diingatkan[j.id]; D.diingatkan['tunda-' + j.id] = kini() + menit * 60; simpan(false); };

export async function notifHp(j) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const h = hewan(j.hewan), reg = await navigator.serviceWorker?.getRegistration();
  reg?.showNotification(judul(j), { body: isi(j), icon: h.foto || gambarPng(h), badge: dasar() + 'img/lencana.png', tag: j.id, data: { url: '#beri=' + j.id }, requireInteraction: true });
}

// ---------- ntfy ----------
// Alat yang tersambung mengirim pengingatnya sendiri. Untuk jadwal tanpa alat, HP menitipkan
// pengingat 3 hari ke depan di server ntfy (batas dari ntfy), dan diperbarui tiap aplikasi dibuka.
const BATAS = 71 * 3600;
export function daftarNtfy(saat = kini()) {
  const daftar = {};
  if (!D.setel.ntfy) return daftar;
  for (const j of D.jadwal) {
    const h = hewan(j.hewan);
    if (!h || !j.ingat || pakaiAlat(j)) continue;
    for (const w of berikutnya(j, saat, 4)) {
      const at = w.buka - (D.setel.sebelum || 0) * 60;
      if (at < saat + 30 || at > saat + BATAS) continue;
      daftar[`p${j.id}${w.buka}`] = { at, judul: judul(j), isi: isi(j), tag: JENIS[h.jenis].tag, ikon: gambarPng(h), klik: dasar() + '#beri=' + j.id, prio: 4 };
    }
  }
  for (const v of D.vaksin) {
    const h = hewan(v.hewan);
    if (!h || !v.tgl) continue;
    for (const mundur of [1, 0]) {
      const at = Math.floor(new Date(v.tgl + 'T08:00').getTime() / 1000) - mundur * 86400;
      if (at < saat + 30 || at > saat + BATAS) continue;
      daftar[`v${v.id}${at}`] = { at, judul: `${mundur ? 'Besok' : 'Hari ini'} jadwal ${v.nama}: ${h.nama}`, isi: v.untuk || `${h.jumlah} ekor`, tag: JENIS[h.jenis].tag, ikon: gambarPng(h), klik: dasar() + '#vaksin', prio: 4 };
    }
  }
  return daftar;
}
export async function kirimNtfy(x, sid) {
  const r = await fetch(D.setel.server, { method: 'POST', body: JSON.stringify({ topic: D.setel.topik, title: x.judul, message: x.isi, tags: [x.tag], priority: x.prio, icon: x.ikon, click: x.klik, ...(sid ? { sequence_id: sid, delay: String(x.at) } : {}) }) });
  if (!r.ok) throw new Error('ntfy ' + r.status);
}
let jalan = false, tunda;
export function ntfyNanti() { clearTimeout(tunda); tunda = setTimeout(sinkronNtfy, 2500); }
export async function sinkronNtfy() {
  if (jalan || !navigator.onLine) return;
  jalan = true;
  try {
    const mau = daftarNtfy(), saat = kini();
    for (const [sid, lm] of Object.entries(D.terjadwal)) {
      if (lm.at < saat) { delete D.terjadwal[sid]; continue; }
      if (mau[sid]) continue;
      const r = await fetch(`${lm.server}/${lm.topik}/${sid}/delete`);
      if (!r.ok && r.status !== 404) throw new Error('ntfy ' + r.status);
      delete D.terjadwal[sid];
    }
    for (const [sid, x] of Object.entries(mau)) {
      const cap = JSON.stringify([x, D.setel.topik, D.setel.server]);
      if (D.terjadwal[sid]?.cap === cap) continue;
      await kirimNtfy(x, sid);
      D.terjadwal[sid] = { at: x.at, cap, topik: D.setel.topik, server: D.setel.server };
      simpan(false);
    }
    D.setel.ntfyGalat = '';
  } catch (e) { D.setel.ntfyGalat = e.message; clearTimeout(tunda); tunda = setTimeout(sinkronNtfy, 60000); } finally { jalan = false; simpan(false); }
}

// ---------- kalender HP (.ics) ----------
const KODE = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const teks = (s) => String(s).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
const lipat = (b) => { const u = [...b]; let o = '', n = 0; for (const c of u) { const l = new TextEncoder().encode(c).length; if (n + l > 73) { o += '\r\n '; n = 1; } o += c; n += l; } return o; };
const cap = (d) => `${d.getFullYear()}${dua(d.getMonth() + 1)}${dua(d.getDate())}T${dua(d.getHours())}${dua(d.getMinutes())}00`;
const alarm = (p, isi) => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + teks(isi), 'TRIGGER:' + p, 'END:VALARM'];
export function kalender({ jadwal = [], vaksin = [] }) {
  const b = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Jam Pakan//ID', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Jam Pakan'];
  const kiniCap = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  for (const j of jadwal) {
    const h = hewan(j.hewan), w = berikutnya(j);
    if (!h || !w) continue;
    const mulai = new Date(w.buka * 1000), s = `${JENIS[h.jenis].emoji} ${judul(j)}`;
    b.push('BEGIN:VEVENT', `UID:${j.id}@jam-pakan`, 'DTSTAMP:' + kiniCap, 'DTSTART:' + cap(mulai), 'DTEND:' + cap(new Date(w.tutup * 1000)),
      j.hari === 127 ? 'RRULE:FREQ=DAILY' : 'RRULE:FREQ=WEEKLY;BYDAY=' + KODE.filter((_, i) => (j.hari >> i) & 1).join(','),
      'SUMMARY:' + teks(s), 'DESCRIPTION:' + teks(isi(j) + '\n' + dasar() + '#beri=' + j.id), 'URL:' + dasar() + '#beri=' + j.id,
      ...alarm(D.setel.sebelum ? `-PT${D.setel.sebelum}M` : 'PT0M', s), 'END:VEVENT');
  }
  for (const v of vaksin) {
    const h = hewan(v.hewan);
    if (!h || !v.tgl) continue;
    const s = `${JENIS[h.jenis].emoji} ${v.nama}: ${h.nama}`, t = new Date(v.tgl + 'T08:00');
    b.push('BEGIN:VEVENT', `UID:${v.id}-${v.tgl}@jam-pakan`, 'DTSTAMP:' + kiniCap, 'DTSTART:' + cap(t), 'DTEND:' + cap(new Date(+t + 36e5)), 'SUMMARY:' + teks(s), 'DESCRIPTION:' + teks(v.untuk || `${h.jumlah} ekor`), ...alarm('-P7D', s), ...alarm('-P1D', s), ...alarm('PT0M', s), 'END:VEVENT');
  }
  b.push('END:VCALENDAR');
  return b.map(lipat).join('\r\n') + '\r\n';
}
export function unduh(isi, nama, tipe) {
  const u = URL.createObjectURL(new Blob([isi], { type: tipe })), a = document.createElement('a');
  a.href = u; a.download = nama; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 60000);
}
export { durasi, selisihHari };
