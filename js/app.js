import { D, muat, simpan, saatBerubah, acak, hewan, jadwal, alat, ekspor, impor, gagalSimpan } from './simpanan.js';
import { JENIS, vaksinUntuk, tanpaVaksin, h } from './hewan.js';
import { kandang, spanduk, potong, warna, sapaan, hujan, BUTIR } from './pemandangan.js';
import * as W from './waktu.js';
import * as A from './alat.js';
import * as P from './pengingat.js';
import { layarDokter, pasangDokter } from './dokter.js';

const $ = (s, e = document) => e.querySelector(s);
const kapital = (s) => s[0].toUpperCase() + s.slice(1);
const foto = (x, k = 'foto') => `<img class="${k}" src="${h(x.foto || 'img/' + x.jenis + '.svg')}" alt="${h(JENIS[x.jenis].nama)}">`;
const ikon = {
  hari: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  hewan: '<path d="M12 12.5c3 0 5.5 3 5.5 5.3 0 1.8-1.2 2.4-2.6 2.4-1.1 0-1.8-.6-2.9-.6s-1.800.6-2.9.6c-1.400 0-2.600-.6-2.600-2.400 0-2.300 2.500-5.300 5.500-5.300z"/><ellipse cx="5.200" cy="11.500" rx="1.700" ry="2.300"/><ellipse cx="18.800" cy="11.500" rx="1.700" ry="2.300"/><ellipse cx="9.200" cy="6.500" rx="1.800" ry="2.600"/><ellipse cx="14.800" cy="6.500" rx="1.800" ry="2.600"/>',
  vaksin: '<path d="M18 2.500l3.500 3.500M19.700 4.300l-3.200 3.200M13.500 5.500l5 5M15 7l-9 9v2.500h2.500l9-9M10.500 11.500l2 2M8 14l2 2M6.500 17.500L2.800 21.200"/>',
  dokter: '<path d="M12 21.500s7-6.300 7-11.800a7 7 0 10-14 0c0 5.500 7 11.800 7 11.800z"/><path d="M12 6.800v5.800M9.100 9.700h5.800"/>',
  alat: '<path d="M9 2.500v5M15 2.500v5M6 7.500h12v3.500a6 6 0 01-12 0zM12 17v4.500"/>',
};
const IK = { m: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18a9 8 0 01-18 0z"/><circle cx="8" cy="8.500" r="2"/><circle cx="12.500" cy="6.500" r="2"/><circle cx="16.500" cy="8.800" r="2"/></svg>', a: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500c4 5 6.500 8.200 6.500 12a6.500 6.500 0 01-13 0c0-3.800 2.500-7 6.500-12z"/></svg>' };
const TAB = [['hari', 'Hari ini'], ['hewan', 'Hewan'], ['vaksin', 'Vaksin'], ['dokter', 'Dokter'], ['alat', 'Alat']];
let tab = 'hari';
const sibuk = new Set();

// ---------- pesan singkat dan pertanyaan ----------
function kabar(teks, { galat = false, aksi, saat } = {}) {
  const d = document.createElement('div');
  if (galat) d.className = 'galat';
  d.append(Object.assign(document.createElement('span'), { textContent: teks }));
  if (aksi) { const b = Object.assign(document.createElement('button'), { textContent: aksi }); b.onclick = () => { d.remove(); saat(); }; d.append(b); }
  $('#kabar').replaceChildren(d); setTimeout(() => d.remove(), galat || aksi ? 9000 : 4500);
}
function tanya(judul, isi, ya, bahaya) {
  const d = $('#tanya');
  d.innerHTML = `<form method="dialog"><h2>${h(judul)}</h2><p>${h(isi)}</p><div class="baris rata"><button class="tbl" value="">Batal</button><button class="tbl ${bahaya ? 'bahaya' : 'utama'}" value="ya">${h(ya)}</button></div></form>`;
  d.returnValue = ''; d.showModal();
  return new Promise((ok) => d.addEventListener('close', () => ok(d.returnValue === 'ya'), { once: true }));
}
function lembar(html, saatKirim) {
  const d = $('#lembar');
  d.innerHTML = html; d.scrollTop = 0;
  if (!d.open) d.showModal();
  const f = $('form', d);
  if (f && saatKirim) f.onsubmit = (e) => { e.preventDefault(); const g = saatKirim(new FormData(f), f); const s = $('.salah', f); if (typeof g === 'string') { s.textContent = g; s.hidden = false; s.scrollIntoView({ block: 'center' }); } };
  return d;
}
const tutup = () => $('#lembar').close();
const atas = (j) => `<div class="atas"><h2>${h(j)}</h2><button type="button" class="tutup" data-a="tutup" aria-label="Tutup">×</button></div>`;
const pesanSalah = '<p class="salah" role="alert" hidden></p>';

// ---------- memberi makan ----------
async function beri(j, lewati) {
  const x = hewan(j.hewan), w = W.jendela(j), sudah = W.pemberian(j, w), k = W.kata(j);
  if (sibuk.has(j.id)) return;
  if (!lewati) {
    if (w.terbuka && sudah.length >= (j.maks || 1) && !W.otomatis(j) && !(await tanya(`${x.nama} sudah diberi ${k}`, `Terakhir pukul ${W.pukul(sudah.at(-1).ts)}. Beri lagi?`, 'Beri lagi'))) return;
    if (!w.terbuka && W.pakaiAlat(j) && !(await tanya(`Di luar jendela ${k}`, `Jendela ${k} ${x.nama} adalah ${W.jam(j.mulai)} sampai ${W.jam(j.selesai)}. Tetap beri sekarang?`, 'Tetap beri'))) return;
  }
  P.sudahDiingatkan(j, w);
  if (!W.pakaiAlat(j)) return catatManual(j);
  const a = alat(j.alat), l = W.lama(j);
  let rayakan = '';
  sibuk.add(j.id); gambar();
  try {
    if (A.terhubung(a) && A.belumTerkirim(a)) await A.sinkron(a); // jadwal yang baru disimpan harus sampai dulu
    await A.perintah(a, { t: 'feed', i: j.id, ms: Math.round(l.detik * 1000) });
    kabar(`Relay ${j.kanal} menyala ${detik(l.detik)} untuk ${x.nama}.`); rayakan = j.jenis;
  } catch (e) {
    kabar(e.message, { galat: true, aksi: 'Catat manual', saat: () => catatManual(j) });
  } finally { sibuk.delete(j.id); gambar(); if (rayakan) rayakanMakan(j); }
}
function catatManual(j) {
  const x = hewan(j.hewan), ts = W.kini(), k = `${j.id}-${ts}-m`;
  if (W.pakaiAlat(j) && A.terhubung(alat(j.alat))) A.perintah(alat(j.alat), { t: 'mark', i: j.id }).catch(() => {});
  D.riwayat.push({ k, j: j.id, h: j.hewan, t: j.jenis, ts, s: 'm' }); simpan(); rayakanMakan(j);
  kabar(`${x.nama} tercatat sudah diberi ${W.kata(j)}.`, W.pakaiAlat(j) ? {} : { aksi: 'Urungkan', saat: () => { D.riwayat = D.riwayat.filter((r) => r.k !== k); simpan(); } });
}
const detik = (n) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: n < 10 ? 1 : 0 }).format(n) + ' detik';

// ---------- tab Hari ini ----------
function pita(x) {
  const js = D.jadwal.filter((j) => j.hewan === x.id), n = (W.kini() / 60 - new Date().getTimezoneOffset()) % 1440, h0 = new Date().getDay();
  const batang = (t) => js.filter((j) => j.jenis === t && ((j.hari >> h0) & 1)).map((j) => {
    const d = W.durasi(j), b = (m, l) => `<b style="left:${(m / 14.4).toFixed(2)}%;width:${(l / 14.4).toFixed(2)}%"></b>`;
    return j.mulai + d > 1440 ? b(j.mulai, 1440 - j.mulai) + b(0, j.mulai + d - 1440) : b(j.mulai, d);
  }).join('');
  const awal = new Date().setHours(0, 0, 0, 0) / 1000;
  const titik = (t) => D.riwayat.filter((r) => r.h === x.id && r.t === t && r.ts >= awal).map((r) => `<u style="left:${((r.ts - awal) / 864).toFixed(2)}%"></u>`).join('');
  const air = js.some((j) => j.jenis === 'a');
  const ket = js.map((j) => `${W.kata(j)} ${W.jam(j.mulai)} sampai ${W.jam(j.selesai)}`).join(', ');
  return `<div class="pita ${air ? '' : 'satu'}" role="img" aria-label="Jendela hari ini: ${h(ket)}"><div class="lajur">${batang('m')}${titik('m')}</div>${air ? `<div class="lajur a">${batang('a')}${titik('a')}</div>` : ''}<div class="jarum" style="left:${(n / 14.4).toFixed(2)}%"></div><div class="skala">${[0, 6, 12, 18, 24].map((i) => `<span style="left:${i / .24}%">${W.dua(i)}</span>`).join('')}</div></div>`;
}
function statusJadwal(j) {
  const w = W.jendela(j), sudah = W.pemberian(j, w), n = W.berikutnya(j);
  if (sudah.length && w.terbuka) return `<small class="ok">Sudah ${sudah.length > 1 ? sudah.length + ' kali, terakhir ' : ''}${W.pukul(sudah.at(-1).ts)}</small>`;
  if (w.terbuka) return W.otomatis(j) ? '<small>Otomatis sedang berjalan</small>' : `<small class="telat">Belum diberi, tutup ${W.selang(w.tutup - W.kini())} lagi</small>`;
  const kemarin = W.kini() - w.tutup;
  if (kemarin >= 0 && kemarin < 6 * 3600 && (j.hari >> new Date(w.buka * 1000).getDay()) & 1) return sudah.length ? `<small class="ok">Sudah ${W.pukul(sudah.at(-1).ts)}</small>` : D.riwayat.length || W.pakaiAlat(j) ? '<small class="telat">Terlewat, belum tercatat</small>' : '<small>Jendela sudah lewat</small>';
  return n ? `<small>${W.otomatis(j) ? 'Otomatis, m' : 'M'}ulai ${W.selang(n.buka - W.kini())} lagi</small>` : '<small>Tidak ada hari yang dipilih</small>';
}
const pitaHewan = (x, tag, ket, tombol = '') => `<div class="pita-hewan" style="--c:${warna(x)}"><div><${tag}>${h(x.nama)}</${tag}><p>${ket}</p>${tombol}</div>${potong(x)}</div>`;
function barisJadwal(j) {
  const k = W.kata(j), s = sibuk.has(j.id);
  return `<div class="jd ${j.jenis}"><i>${IK[j.jenis]}</i><div><b>${kapital(k)} <span class="angka">${W.jam(j.mulai)}–${W.jam(j.selesai)}</span></b>${statusJadwal(j)}</div><button class="tbl sm ${k}" data-a="beri" data-id="${j.id}" ${s ? 'disabled' : ''} aria-label="Beri ${k} ${h(hewan(j.hewan).nama)}">${s ? 'Mengirim…' : 'Beri ' + k}</button></div>`;
}
let pesta = { hewan: null, sampai: 0 };
function rayakanMakan(j) { pesta = { hewan: j.hewan, sampai: Date.now() + 2400 }; if (tab === 'hari') { gambar(); hujan(j.jenis); setTimeout(gambar, 2450); } }
const CONTOH = ['kucing', 'ayam', 'kambing', 'kelinci', 'burung'].map((jenis) => ({ jenis }));
function utama() {
  const saat = W.kini(), L = D.jadwal.filter((j) => hewan(j.hewan));
  const buka = L.map((j) => ({ j, w: W.jendela(j) })).filter(({ j, w }) => w.terbuka && !W.otomatis(j) && !W.pemberian(j, w).length).sort((a, b) => a.w.tutup - b.w.tutup)[0];
  const nanti = L.map((j) => ({ j, w: W.berikutnya(j) })).filter((x) => x.w).sort((a, b) => a.w.buka - b.w.buka)[0];
  // Yang sedang makan tampil di depan, walaupun kartunya sudah menunjukkan jadwal berikutnya.
  const jalan = D.alat.filter((a) => A.terhubung(a)).flatMap((a) => A.keadaan.get(a.id).st.ch).filter((c) => c.on).map((c) => D.jadwal.find((q) => q.id === c.i)).find(Boolean), makan = jalan ? hewan(jalan.hewan) : Date.now() < pesta.sampai ? hewan(pesta.hewan) : null;
  const p = buka || nanti, dasar = { judul: sapaan(), kanan: '<span class="jamkini" id="jamkini"></span>', L: D.hewan };
  if (!p) return kandang({ ...dasar, sorot: makan || D.hewan[0], jenis: 'm', gelembung: makan ? 'Nyam nyam' : '', kartu: '<h2>Belum ada jadwal</h2><p>Tambahkan jadwal makan atau minum di bawah.</p>' });
  const { j, w } = p, x = hewan(j.hewan), k = W.kata(j);
  return kandang({ ...dasar, sorot: makan || x, jenis: j.jenis, gelembung: makan ? 'Nyam nyam' : buka ? (j.jenis === 'a' ? 'Haus!' : 'Lapar!') : '',
    kartu: `<div class="teks"><p class="kapan">${buka ? `Sekarang waktunya ${k}` : `${kapital(k)} berikutnya, ${W.selang(w.buka - saat)} lagi`}</p><h2>${h(x.nama)}</h2><p class="besar">${W.jam(j.mulai)}–${W.jam(j.selesai)}</p><p>${x.jumlah} ekor, ${W.takar(W.porsi(j), j.jenis)}</p></div><div class="aksi">${buka ? `<button class="tbl penuh" data-a="beri" data-id="${j.id}" ${sibuk.has(j.id) ? 'disabled' : ''}>${sibuk.has(j.id) ? 'Mengirim ke alat…' : `Beri ${k} sekarang`}</button>` : `<p class="kecil">${W.otomatis(j) ? 'Alat akan menjalankannya sendiri.' : j.ingat ? 'Kamu akan diingatkan saat jendelanya dibuka.' : 'Pengingat untuk jadwal ini dimatikan.'}</p>`}</div>` });
}
const SUMBER = { o: 'otomatis', h: 'dari HP', b: 'dari tombol', g: 'dari sensor', m: 'dicatat manual' };
function layarHari() {
  if (!D.hewan.length) return kandang({ judul: 'Jam Pakan', L: CONTOH, sorot: CONTOH[0], jenis: 'm', gelembung: 'Halo!', kartu: '<div class="teks"><h2>Siapa yang mau diberi makan?</h2><p>Pilih jenis binatangnya dan isi jumlahnya. Jadwal makan dan minum langsung dibuatkan, lalu bisa kamu ubah.</p></div><div class="aksi"><button class="tbl penuh" data-a="hewan-baru">Tambah hewan</button><a class="tonton" href="video.html">Tonton cara kerjanya (3,5 menit)</a></div>' });
  const awal = new Date().setHours(0, 0, 0, 0) / 1000, r = D.riwayat.filter((x) => x.ts >= awal && hewan(x.h)).slice(-12).reverse();
  return `${utama()}${kabarAlat()}${kabarVaksin()}
  <section class="sek"><h2>Hewanmu</h2><div class="kolom">${D.hewan.map((x) => { const js = D.jadwal.filter((j) => j.hewan === x.id).sort((a, b) => a.mulai - b.mulai); return `<article class="kartu hewan">${pitaHewan(x, 'h3', `${x.jumlah} ekor`)}${js.length ? pita(x) + '<div>' + js.map(barisJadwal).join('') + '</div>' : `<p class="redup">Belum ada jadwal.</p><button class="tbl sm" data-a="jadwal-baru" data-h="${x.id}">Tambah jadwal</button>`}</article>`; }).join('')}</div></section>
  ${r.length ? `<section class="sek"><h2>Riwayat hari ini</h2><ul class="riwayat">${r.map((x) => `<li><span>${h(hewan(x.h).nama)} ${x.t === 'a' ? 'minum' : 'makan'}, <span class="redup">${SUMBER[x.s] || ''}</span></span><time>${W.pukul(x.ts)}</time></li>`).join('')}</ul></section>` : ''}`;
}
function kabarVaksin() {
  return D.vaksin.filter((v) => v.tgl && hewan(v.hewan) && W.selisihHari(v.tgl) <= 7).sort((a, b) => (a.tgl < b.tgl ? -1 : 1)).map((v) => {
    const s = W.selisihHari(v.tgl), x = hewan(v.hewan);
    return `<div class="pita-kabar vaksin">${foto(x, 'foto s')}<span>${h(v.nama)} untuk ${h(x.nama)} <b>${s < 0 ? `terlambat ${-s} hari` : s === 0 ? 'hari ini' : s === 1 ? 'besok' : `${s} hari lagi`}</b></span><button class="tbl sm" data-a="tab" data-t="vaksin" aria-label="Lihat vaksin ${h(x.nama)}">Lihat</button></div>`;
  }).join('');
}
function kabarAlat() {
  let o = gagalSimpan ? '<div class="pita-kabar perhatian"><span>Penyimpanan HP penuh, perubahan terakhir belum tersimpan.</span></div>' : '';
  for (const a of D.alat) {
    const k = A.keadaan.get(a.id);
    if (A.bentrok.has(a.id)) o += `<div class="pita-kabar perhatian"><span>Jadwal di ${h(a.nama)} diubah dari HP lain.</span><span class="baris"><button class="tbl sm" data-a="ambil" data-id="${a.id}">Pakai yang di alat</button><button class="tbl sm" data-a="kirim" data-id="${a.id}">Pakai yang di HP ini</button></span></div>`;
    if (A.jumlahPapan(a) > 1) o += `<div class="pita-kabar perhatian"><span>Ada ${A.jumlahPapan(a)} ESP32 memakai kode ${h(a.nama)} yang sama, jadi relaynya menyala bersamaan.</span><button class="tbl sm" data-a="verif" data-id="${a.id}">Cara memperbaiki</button></div>`;
    if (!k || !A.terhubung(a)) continue;
    const on = k.st.ch.map((c, i) => c.on && i + 1).filter(Boolean);
    if (k.st.pau) o += `<div class="pita-kabar perhatian"><span>${h(a.nama)} dijeda. Jadwal otomatis tidak jalan.</span><button class="tbl sm" data-a="lanjut" data-id="${a.id}">Lanjutkan</button></div>`;
    if (on.length) o += `<div class="pita-kabar jalan"><span class="status"><i class="lampu on"></i><span>Relay ${on.join(', ')} menyala<span class="sisa angka" data-id="${a.id}"></span></span></span><button class="tbl sm" data-a="stop" data-id="${a.id}">Hentikan</button></div>`;
  }
  return o;
}

// ---------- tab Hewan ----------
const layarHewan = () => D.hewan.length ? `${spanduk('hewan', 'Hewan', D.hewan, '<button class="tbl utama" data-a="hewan-baru">Tambah hewan</button>')}<div class="kolom">${D.hewan.map((x) => {
  const js = D.jadwal.filter((j) => j.hewan === x.id).sort((a, b) => a.jenis.localeCompare(b.jenis) * -1 || a.mulai - b.mulai);
  return `<article class="kartu hewan">${pitaHewan(x, 'h2', `${JENIS[x.jenis].nama}, ${x.jumlah} ekor`, `<button class="tbl sm" data-a="hewan-ubah" data-id="${x.id}" aria-label="Ubah ${h(x.nama)}">Ubah</button>`)}<div>${js.map((j) => `<div class="jd ${j.jenis}"><i>${IK[j.jenis]}</i><div><b>${kapital(W.kata(j))} <span class="angka">${W.jam(j.mulai)}–${W.jam(j.selesai)}</span></b><small>${W.hariKe(j.hari)}. ${caraKata(j)}</small></div><button class="tbl sm" data-a="jadwal-ubah" data-id="${j.id}" aria-label="Ubah jadwal ${W.kata(j)} ${W.jam(j.mulai)}">Ubah</button></div>`).join('')}</div><button class="tbl sm" data-a="jadwal-baru" data-h="${x.id}">Tambah jadwal</button></article>`;
}).join('')}</div>` : layarHari();
function caraKata(j) {
  const r = W.pakaiAlat(j) ? `relay ${j.kanal}` : '';
  if (j.cara === 'k') return !r ? 'Otomatis, tapi belum ada relay' : j.tiap === 0 ? `Otomatis, ${r} menyala terus` : j.tiap < 0 ? `Otomatis sekali, ${r}` : `Otomatis tiap ${W.selang(j.tiap * 60)}, ${r}`;
  return r ? `Tunggu ${['perintah HP', 'HP atau tombol', 'HP atau sensor gerak'][j.pemicu || 0]}, ${r}` : 'Diingatkan, beri sendiri';
}
function formHewan(x) {
  const baru = !x; x ||= { jumlah: 1, makan: '', air: '', nama: '' };
  let f = x.foto;
  lembar(`<form novalidate>${atas(baru ? 'Tambah hewan' : 'Ubah ' + x.nama)}
   <fieldset class="isian"><legend>Jenis binatang</legend><div class="jenis">${Object.entries(JENIS).map(([k, v]) => `<label><input type="radio" name="jenis" value="${k}" ${x.jenis === k ? 'checked' : ''}><img src="img/${k}.svg" alt="">${v.nama}</label>`).join('')}</div></fieldset>
   <div class="isian"><label for="jml">Jumlah binatang</label><div class="langkah"><button type="button" data-n="-1" aria-label="Kurangi">−</button><input id="jml" name="jumlah" type="number" inputmode="numeric" min="1" max="100000" value="${x.jumlah}"><button type="button" data-n="1" aria-label="Tambah">+</button></div></div>
   <div class="isian"><label for="nm">Nama atau kandang (boleh kosong)</label><input id="nm" name="nama" maxlength="40" value="${h(baru ? '' : x.nama)}" placeholder="Contoh: Mochi, atau Kandang belakang"></div>
   <div class="isian"><div class="dua"><div class="isian"><label for="pm">Makan per ekor</label><div class="satuan"><input id="pm" name="makan" type="number" inputmode="decimal" step="any" min="0" value="${x.makan}"><span>gram</span></div></div><div class="isian"><label for="pa">Minum per ekor</label><div class="satuan"><input id="pa" name="air" type="number" inputmode="decimal" step="any" min="0" value="${x.air}"><span>ml</span></div></div></div><p class="redup kecil">Untuk sekali beri. Angka awal hanya patokan, sesuaikan dengan label pakan atau saran dokter hewan.</p></div>
   <div class="isian"><b>Foto (boleh kosong)</b><div class="kh"><img class="foto" id="pf" src="${h(f || 'img/' + (x.jenis || 'lainnya') + '.svg')}" alt=""><label class="tbl sm">Pilih foto<input type="file" accept="image/*" id="ff" hidden></label><button type="button" class="tbl sm polos" id="hf" ${f ? '' : 'hidden'}>Hapus foto</button></div></div>
   ${pesanSalah}<button class="tbl utama penuh">${baru ? 'Simpan hewan' : 'Simpan perubahan'}</button>${baru ? '' : `<button type="button" class="tbl bahaya penuh" data-a="hewan-hapus" data-id="${x.id}">Hapus hewan ini</button>`}</form>`, (fd) => {
    const jenis = fd.get('jenis'), jumlah = Math.floor(Number(fd.get('jumlah')));
    if (!jenis) return 'Pilih jenis binatangnya dulu.';
    if (!(jumlah >= 1)) return 'Isi jumlah binatang, paling sedikit 1.';
    const isi = { jenis, jumlah, nama: fd.get('nama').trim() || JENIS[jenis].nama, makan: Math.max(0, Number(fd.get('makan')) || 0), air: Math.max(0, Number(fd.get('air')) || 0), foto: f };
    if (!f) delete isi.foto;
    if (baru) {
      const id = acak(6);
      D.hewan.push({ id, ...isi });
      for (const [m, s] of JENIS[jenis].jamMakan) D.jadwal.push(jadwalBaru(id, 'm', m, s));
      if (isi.air > 0) D.jadwal.push(jadwalBaru(id, 'a', JENIS[jenis].jamMakan[0][0], JENIS[jenis].jamMakan[0][1]));
    } else { delete x.foto; Object.assign(x, isi); }
    simpan(); tutup(); pindah('hari');
    if (baru) { kabar(`${isi.nama} ditambahkan, jadwalnya sudah dibuat.`); mintaNotif(); }
  });
  const d = $('#lembar'), jml = $('#jml', d);
  d.querySelectorAll('[data-n]').forEach((b) => { b.onclick = () => { jml.value = Math.max(1, (Number(jml.value) || 0) + Number(b.dataset.n)); }; });
  let isiSendiri = !baru;
  $('#pm', d).oninput = $('#pa', d).oninput = () => { isiSendiri = true; };
  d.querySelectorAll('[name=jenis]').forEach((r) => { r.onchange = () => { if (!f) $('#pf', d).src = `img/${r.value}.svg`; if (!isiSendiri) { $('#pm', d).value = JENIS[r.value].makan; $('#pa', d).value = JENIS[r.value].air; } }; });
  $('#hf', d).onclick = () => { f = undefined; $('#pf', d).src = `img/${$('[name=jenis]:checked', d)?.value || 'lainnya'}.svg`; $('#hf', d).hidden = true; };
  $('#ff', d).onchange = async (e) => { const b = e.target.files[0]; if (!b) return; try { f = await kecilkan(b); $('#pf', d).src = f; $('#hf', d).hidden = false; } catch { kabar('Foto ini tidak bisa dibaca. Coba foto lain.', { galat: true }); } };
}
async function kecilkan(b) {
  const g = await createImageBitmap(b), s = Math.min(g.width, g.height), c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
  c.getContext('2d').drawImage(g, (g.width - s) / 2, (g.height - s) / 2, s, s, 0, 0, 256, 256);
  return c.toDataURL('image/jpeg', .8);
}
const jadwalBaru = (hw, jenis, mulai, selesai) => ({ id: acak(6), hewan: hw, jenis, mulai, selesai, hari: 127, cara: 't', tiap: -1, alat: null, kanal: 0, detik: 3, pemicu: 0, maks: 1, jeda: 5, ingat: true });

function formJadwal(j, baru) {
  const x = hewan(j.hewan), ada = D.alat.length > 0;
  const kanalKe = (a, i) => { const p = D.jadwal.find((q) => q.id !== j.id && q.alat === a.id && q.kanal === i); return p ? ` (${hewan(p.hewan)?.nama} ${W.kata(p)})` : ''; };
  lembar(`<form novalidate>${atas(baru ? 'Jadwal baru' : 'Ubah jadwal')}<div class="kh">${foto(x)}<div><h3>${h(x.nama)}</h3><p class="redup kecil">${x.jumlah} ekor</p></div></div>
   <fieldset class="pilih jajar"><label><input type="radio" name="jenis" value="m" ${j.jenis === 'm' ? 'checked' : ''}><b>Makan</b></label><label><input type="radio" name="jenis" value="a" ${j.jenis === 'a' ? 'checked' : ''}><b>Minum</b></label></fieldset>
   <div class="isian"><div class="dua"><div class="isian"><label for="jm">Jendela dibuka</label><input id="jm" type="time" name="mulai" value="${W.jamIsian(j.mulai)}" required></div><div class="isian"><label for="js">Jendela ditutup</label><input id="js" type="time" name="selesai" value="${W.jamIsian(j.selesai)}" required></div></div><p class="redup kecil" id="ketJ"></p></div>
   <fieldset class="isian"><legend>Hari</legend><div class="hari">${[1, 2, 3, 4, 5, 6, 0].map((i) => `<label><input type="checkbox" name="hari" value="${i}" ${(j.hari >> i) & 1 ? 'checked' : ''}>${W.HARI[i]}</label>`).join('')}</div></fieldset>
   <fieldset class="isian"><legend>Cara memberi</legend><div class="pilih"><label><input type="radio" name="cara" value="t" ${j.cara === 't' ? 'checked' : ''}><b>Tunggu perintah</b><small>HP mengingatkan. Pakan baru keluar setelah kamu tekan tombolnya.</small></label><label><input type="radio" name="cara" value="k" ${j.cara === 'k' ? 'checked' : ''}><b>Otomatis terus</b><small>Relay jalan sendiri selama jendela dibuka, walaupun HP mati.</small></label></div></fieldset>
   <div class="isian" data-k="k"><label for="tp">Selama jendela dibuka</label><select id="tp" name="tiap">${[[-1, 'Beri sekali saat dibuka'], [15, 'Ulangi tiap 15 menit'], [30, 'Ulangi tiap 30 menit'], [60, 'Ulangi tiap 1 jam'], [120, 'Ulangi tiap 2 jam'], [180, 'Ulangi tiap 3 jam'], [240, 'Ulangi tiap 4 jam'], [360, 'Ulangi tiap 6 jam'], [0, 'Relay menyala terus sampai ditutup']].map(([v, t]) => `<option value="${v}" ${j.tiap === v ? 'selected' : ''}>${t}</option>`).join('')}</select><p class="catatan" data-k="nyala">Cocok untuk pompa sirkulasi atau kipas. Untuk kran air, pastikan ada pelampung supaya tidak meluap.</p></div>
   ${ada ? `<div class="isian"><label for="rl">Relay</label><select id="rl" name="relay"><option value="">Tanpa relay, beri sendiri</option>${D.alat.map((a) => [1, 2, 3, 4].map((i) => `<option value="${a.id}:${i}" ${j.alat === a.id && j.kanal === i ? 'selected' : ''}>${h(a.nama)}, relay ${i}${h(kanalKe(a, i))}</option>`).join('')).join('')}</select></div>
   <div data-k="relay" class="isian"><div class="isian"><label for="dt">Lama relay menyala sekali beri</label><div class="satuan"><input id="dt" name="detik" type="number" inputmode="decimal" step="any" min="0.2" max="600" value="${j.detik}"><span>detik</span></div></div><p class="redup kecil" id="ketL"></p></div>
   <div data-k="trelay" class="isian"><label for="pc">Pemicu tambahan di alat</label><select id="pc" name="pemicu"><option value="0">Tidak ada, hanya dari HP</option><option value="1" ${j.pemicu === 1 ? 'selected' : ''}>Tombol yang ditekan</option><option value="2" ${j.pemicu === 2 ? 'selected' : ''}>Sensor gerak, saat hewan mendekat</option></select><div class="dua" data-k="picu"><div class="isian"><label for="mk">Paling banyak</label><div class="satuan"><input id="mk" name="maks" type="number" inputmode="numeric" min="1" max="50" value="${j.maks}"><span>kali</span></div></div><div class="isian"><label for="jj">Jarak minimal</label><div class="satuan"><input id="jj" name="jeda" type="number" inputmode="numeric" min="0" max="600" value="${j.jeda}"><span>menit</span></div></div></div></div>` : `<p class="catatan" data-k="k">Belum ada alat relay yang terhubung, jadi untuk sementara jadwal ini tetap berupa pengingat. Hubungkan alatnya di tab Alat.</p>`}
   <label class="centang"><input type="checkbox" name="ingat" ${j.ingat ? 'checked' : ''}><span><b>Ingatkan di HP</b></span></label>
   ${pesanSalah}<button class="tbl utama penuh">Simpan jadwal</button>${baru ? '' : `<button type="button" class="tbl bahaya penuh" data-a="jadwal-hapus" data-id="${j.id}">Hapus jadwal</button>`}</form>`, (fd) => {
    const n = baca(fd);
    if (!fd.get('mulai') || !fd.get('selesai')) return 'Isi jam jendela dibuka dan ditutup.';
    if (!n.hari) return 'Pilih paling sedikit satu hari.';
    if (n.mulai === n.selesai) return 'Jam dibuka dan ditutup tidak boleh sama.';
    if (n.alat && !(n.detik >= .2 && n.detik <= 600)) return 'Lama relay menyala harus antara 0,2 dan 600 detik.';
    if (n.alat && W.lama(n).terpotong) return 'Porsinya butuh relay menyala lebih dari 10 menit. Kecilkan porsinya, atau bagi jadi beberapa kali beri.';
    const tabrak = n.alat && D.jadwal.find((q) => q.id !== j.id && q.alat === n.alat && q.kanal === n.kanal && (q.hewan !== n.hewan || q.jenis !== n.jenis) && (q.tiap === 0 && q.cara === 'k' || n.tiap === 0 && n.cara === 'k'));
    if (tabrak) return `Relay ini dipakai ${hewan(tabrak.hewan)?.nama} ${W.kata(tabrak)} dan salah satunya menyala terus. Pilih relay lain.`;
    const sama = n.alat && D.jadwal.find((q) => q.id !== j.id && q.alat === n.alat && q.kanal === n.kanal && hewan(q.hewan) && (q.hewan !== n.hewan || q.jenis !== n.jenis));
    if (sama && f.dataset.yakin !== n.alat + n.kanal) { f.dataset.yakin = n.alat + n.kanal; return `Relay ${n.kanal} juga dipakai untuk ${W.kata(sama)} ${hewan(sama.hewan).nama}. Pilih relay lain, atau tekan Simpan sekali lagi kalau wadahnya memang sama.`; }
    if (baru) D.jadwal.push(n); else Object.assign(j, n);
    const w = W.jendela(n); if (w.terbuka) P.sudahDiingatkan(n, w);
    simpan(); tutup();
    kabar(n.alat ? (A.terhubung(alat(n.alat)) ? 'Jadwal disimpan dan dikirim ke alat.' : 'Jadwal disimpan. Dikirim ke alat begitu terhubung.') : 'Jadwal disimpan.');
  });
  const f = $('#lembar form');
  function baca(fd) {
    const [al, kn] = (fd.get('relay') || '').split(':');
    return { ...j, jenis: fd.get('jenis'), mulai: W.menitDari(fd.get('mulai') || '00:00'), selesai: W.menitDari(fd.get('selesai') || '00:00'), hari: fd.getAll('hari').reduce((a, i) => a | (1 << i), 0), cara: fd.get('cara'), tiap: Number(fd.get('tiap')), alat: al || null, kanal: Number(kn) || 0,
      detik: ada ? Number(fd.get('detik')) || j.detik : j.detik, pemicu: Number(fd.get('pemicu')) || 0, maks: Math.max(1, Number(fd.get('maks')) || 1), jeda: Math.max(0, Number(fd.get('jeda') ?? j.jeda) || 0), ingat: !!fd.get('ingat') };
  }
  const segar = () => {
    const n = baca(new FormData(f)), t = (k, v) => f.querySelectorAll(`[data-k=${k}]`).forEach((e) => { e.hidden = !v; });
    t('k', n.cara === 'k'); t('nyala', n.tiap === 0); t('relay', n.alat && !(n.cara === 'k' && n.tiap === 0)); t('trelay', n.alat && n.cara === 't'); t('picu', n.pemicu > 0);
    const d = W.durasi(n);
    $('#ketJ', f).textContent = n.mulai === n.selesai ? '' : `Terbuka ${W.selang(d * 60)}${n.mulai + d > 1440 ? ', melewati tengah malam' : ''}. Total ${W.takar(W.porsi(n), n.jenis)} sekali beri.`;
    if (n.alat) { const l = W.lama(n); $('#dt', f).disabled = l.hitung; if (l.hitung) $('#dt', f).value = Math.round(l.detik * 10) / 10; $('#ketL', f).textContent = l.hitung ? `Dihitung dari kalibrasi: ${W.takar(W.porsi(n), n.jenis)} dibagi ${W.takar(l.laju, n.jenis)} per detik.` : 'Kalibrasi relay di tab Alat supaya lamanya dihitung dari porsi dan jumlah binatang.'; }
  };
  f.oninput = segar; segar();
}

// ---------- tab Vaksin ----------
function layarVaksin() {
  const v = [...D.vaksin].filter((x) => hewan(x.hewan)).sort((a, b) => (a.tgl || '9') < (b.tgl || '9') ? -1 : 1);
  const kartu = (x) => {
    const s = x.tgl ? W.selisihHari(x.tgl) : null, hw = hewan(x.hewan), akhir = x.riwayat.at(-1);
    const kt = s === null ? 'Selesai' : s < 0 ? `Terlambat ${-s} hari` : s === 0 ? 'Hari ini' : s === 1 ? 'Besok' : `${s} hari lagi`;
    return `<article class="kartu ${s !== null && s < 0 ? 'lewat' : ''}"><div class="vk"><div class="tgl">${x.tgl ? `<b>${Number(x.tgl.slice(8))}</b><span>${W.tanggal(x.tgl, { month: 'short', year: 'numeric' })}</span>` : foto(hw, 'foto s')}</div><div class="kh"><div><h3>${h(x.nama)}</h3><p class="kecil redup">${h(hw.nama)}${x.untuk ? ', ' + h(x.untuk) : ''}</p><p class="kecil"><span class="kapan">${kt}</span>${akhir ? `<span class="redup">, terakhir ${W.tanggal(akhir, { day: 'numeric', month: 'short', year: 'numeric' })}</span>` : ''}</p></div>${x.tgl ? foto(hw, 'foto s') : ''}</div><div class="baris">${x.tgl ? `<button class="tbl sm utama" data-a="vaksin-sudah" data-id="${x.id}">Sudah diberikan</button>` : ''}<button class="tbl sm" data-a="vaksin-ubah" data-id="${x.id}">Ubah</button></div></div></article>`;
  };
  return `${spanduk('vaksin', 'Vaksin', v.length ? [hewan(v[0].hewan)] : D.hewan, D.hewan.length ? '<button class="tbl utama" data-a="vaksin-baru">Tambah vaksin</button>' : '')}
  ${!D.hewan.length ? '<p class="redup">Tambahkan hewan dulu, lalu jadwal vaksinnya bisa dicatat di sini.</p><button class="tbl utama" data-a="hewan-baru">Tambah hewan</button>' : v.length ? `<div class="kolom">${v.map(kartu).join('')}</div><button class="tbl" data-a="kal-vaksin">Masukkan ke kalender HP</button>` : `<div class="kosong"><div class="rombongan">${D.hewan.slice(0, 5).map((x) => foto(x, '')).join('')}</div><h2>Belum ada jadwal vaksin</h2><p class="redup">Lihat buku vaksinnya, lalu catat tanggal berikutnya. Setelah itu bisa dimasukkan ke kalender HP supaya diingatkan seminggu dan sehari sebelumnya.</p></div>`}
  <p class="catatan">Jadwal pastinya ditentukan dokter hewan atau dinas peternakan, karena tergantung umur, merek vaksin, dan daerahmu. <a href="#dokter" data-a="tab" data-t="dokter">Cari dokter hewan terdekat</a></p>`;
}
const BULAN = [[0, 'Tidak berulang'], [1, 'Tiap bulan'], [3, 'Tiap 3 bulan'], [6, 'Tiap 6 bulan'], [12, 'Tiap tahun'], [36, 'Tiap 3 tahun']];
function formVaksin(v) {
  const baru = !v; v ||= { hewan: D.hewan[0].id, nama: '', untuk: '', tgl: '', ulang: 12, riwayat: [] };
  lembar(`<form novalidate>${atas(baru ? 'Tambah vaksin' : 'Ubah vaksin')}
   <div class="isian"><label for="vh">Untuk hewan</label><select id="vh" name="hewan">${D.hewan.map((x) => `<option value="${x.id}" ${x.id === v.hewan ? 'selected' : ''}>${h(x.nama)} (${JENIS[x.jenis].nama}, ${x.jumlah} ekor)</option>`).join('')}</select></div>
   <div class="isian"><b>Yang umum untuk jenis ini</b><div class="keping" id="kp"></div><p class="kecil redup" id="ik"></p></div>
   <div class="isian"><label for="vn">Nama vaksin</label><input id="vn" name="nama" maxlength="60" value="${h(v.nama)}"></div>
   <div class="isian"><label for="vu">Untuk siapa (boleh kosong)</label><input id="vu" name="untuk" maxlength="80" value="${h(v.untuk)}" placeholder="Contoh: Mochi saja"></div>
   <div class="dua"><div class="isian"><label for="vt">Tanggal berikutnya</label><input id="vt" type="date" name="tgl" value="${v.tgl}"></div><div class="isian"><label for="vr">Diulang</label><select id="vr" name="ulang">${BULAN.map(([n, t]) => `<option value="${n}" ${n === v.ulang ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
   ${pesanSalah}<button class="tbl utama penuh">Simpan vaksin</button>${baru ? '' : `<button type="button" class="tbl bahaya penuh" data-a="vaksin-hapus" data-id="${v.id}">Hapus catatan ini</button>`}</form>`, (fd) => {
    const nama = fd.get('nama').trim(), tgl = fd.get('tgl');
    if (!nama) return 'Isi nama vaksinnya, atau pilih dari daftar.';
    if (!tgl && (baru || !v.riwayat.length)) return 'Isi tanggal berikutnya.';
    const n = { hewan: fd.get('hewan'), nama, untuk: fd.get('untuk').trim(), tgl, ulang: Number(fd.get('ulang')) };
    if (baru) D.vaksin.push({ id: acak(6), riwayat: [], ...n }); else Object.assign(v, n);
    simpan(); tutup(); kabar('Jadwal vaksin disimpan.');
  });
  const d = $('#lembar'), segar = () => {
    const x = hewan($('#vh', d).value);
    $('#kp', d).innerHTML = vaksinUntuk(x.jenis).map((t, i) => `<button type="button" data-i="${i}" aria-pressed="${t.nama === $('#vn', d).value}">${h(t.nama)}</button>`).join('');
    $('#ik', d).textContent = vaksinUntuk(x.jenis).find((t) => t.nama === $('#vn', d).value)?.info || (tanpaVaksin(x.jenis) ? `${JENIS[x.jenis].nama} umumnya tidak punya vaksin rutin. Catat cek kesehatannya di sini.` : '');
  };
  $('#vh', d).onchange = segar; $('#vn', d).oninput = segar;
  $('#kp', d).onclick = (e) => { const b = e.target.closest('[data-i]'); if (!b) return; const t = vaksinUntuk(hewan($('#vh', d).value).jenis)[b.dataset.i]; $('#vn', d).value = t.nama; $('#vr', d).value = t.ulang; segar(); };
  segar();
}
function vaksinSudah(v) {
  lembar(`<form novalidate>${atas(v.nama + ' sudah diberikan')}<div class="isian"><label for="vd">Tanggal diberikan</label><input id="vd" type="date" name="tgl" value="${W.hariIni()}" max="${W.hariIni()}" required></div><div class="isian"><label for="vb">Berikutnya</label><select id="vb" name="ulang">${BULAN.map(([n, t]) => `<option value="${n}" ${n === v.ulang ? 'selected' : ''}>${n ? t : 'Tidak perlu lagi'}</option>`).join('')}</select><p class="kecil redup" id="vk"></p></div>${pesanSalah}<button class="tbl utama penuh">Simpan</button></form>`, (fd) => {
    const t = fd.get('tgl'); if (!t || t > W.hariIni()) return 'Isi tanggal hari ini atau sebelumnya.';
    v.riwayat.push(t); v.riwayat.sort(); v.ulang = Number(fd.get('ulang')); v.tgl = v.ulang ? W.tambahBulan(t, v.ulang) : '';
    simpan(); tutup(); kabar(v.tgl ? `Tercatat. Berikutnya ${W.tanggal(v.tgl)}.` : 'Tercatat.');
  });
  const d = $('#lembar'), s = () => { const n = Number($('#vb', d).value), t = $('#vd', d).value; $('#vk', d).textContent = n && t ? 'Jadwal berikutnya ' + W.tanggal(W.tambahBulan(t, n)) + '. Bisa diubah nanti.' : ''; };
  d.querySelector('form').oninput = s; s();
}

// ---------- tab Alat ----------
function layarAlat() {
  const S = D.setel, notif = 'Notification' in window ? Notification.permission : 'tidak ada';
  return `${spanduk('alat', 'Alat dan pengingat')}${kabarAlat()}
  <section class="sek"><header><h2>Alat relay</h2>${D.alat.length ? '<button class="tbl sm" data-a="alat-baru">Tambah alat</button>' : ''}</header>
  ${D.alat.length ? `<div class="kolom">${D.alat.map(kartuAlat).join('')}</div><div class="tautan"><a href="pasang.html">Panduan pasang relay langkah demi langkah</a><a href="video.html">Video cara pasang dan pakainya</a></div>` : `<div class="kartu"><p>Hubungkan papan ESP32 dengan modul relay supaya pakan dan air bisa keluar dari perintah HP atau otomatis sesuai jadwal. Tanpa alat pun, pengingatnya tetap jalan.</p><div class="baris rata"><button class="tbl utama" data-a="alat-baru">Hubungkan alat</button><a class="tbl" href="pasang.html">Panduan pasang relay</a><a class="tbl" href="video.html">Tonton videonya</a></div></div>`}</section>
  <section class="sek"><h2>Pengingat di HP</h2><div class="kartu"><div>
   <div class="setel"><div><b>Saat aplikasi terbuka</b><p class="kecil redup">${notif === 'granted' ? 'Notifikasi sudah diizinkan.' : notif === 'denied' ? 'Notifikasi ditolak. Nyalakan lagi dari pengaturan browser atau HP.' : notif === 'default' ? 'Muncul di layar bersama gambar hewannya. Izinkan notifikasi supaya terlihat walaupun kamu sedang di aplikasi lain.' : 'Muncul di layar aplikasi. Di iPhone, pasang dulu ke Layar Utama kalau ingin notifikasi.'}</p></div>${notif === 'default' ? '<button class="tbl sm" data-a="izin">Izinkan notifikasi</button>' : ''}</div>
   <div class="setel"><div><b>Saat aplikasi tertutup</b><p class="kecil redup">${S.ntfy ? `Dikirim lewat aplikasi ntfy.${S.ntfyGalat ? ' <span class="salah">Terakhir gagal terkirim, akan dicoba lagi.</span>' : ''}` : 'Lewat aplikasi gratis ntfy, lengkap dengan gambar hewannya. Tidak perlu akun.'}</p></div><button class="tbl sm ${S.ntfy ? '' : 'utama'}" data-a="ntfy">${S.ntfy ? 'Atur ntfy' : 'Nyalakan'}</button></div>
   <div class="setel"><div><b>Kalender HP</b><p class="kecil redup">Jadwal makan dan minum jadi acara berulang dengan alarm. Tambahkan ulang kalau jadwalnya berubah.</p></div><button class="tbl sm" data-a="kal-makan" ${D.jadwal.length ? '' : 'disabled'}>Masukkan ke kalender HP</button></div>
   <div class="setel"><div><b><label for="sb">Ingatkan lebih awal</label></b></div><select id="sb" data-s="sebelum">${[0, 5, 10, 15, 30].map((n) => `<option value="${n}" ${n === S.sebelum ? 'selected' : ''}>${n ? n + ' menit' : 'Tepat waktu'}</option>`).join('')}</select></div>
   <label class="setel"><div><b>Bunyi saat waktunya tiba</b></div><input type="checkbox" data-s="bunyi" ${S.bunyi ? 'checked' : ''} style="width:26px;height:26px;accent-color:var(--daun)"></label></div></div></section>
  <section class="sek"><h2>Data</h2><div class="kartu"><p class="kecil">Semua data tersimpan di HP ini saja. Simpan cadangan sebelum ganti HP atau menghapus data browser. File cadangan berisi kode pasang alat, jadi jangan dibagikan.</p><div class="baris rata"><button class="tbl" data-a="cadangkan">Simpan cadangan</button><label class="tbl">Pulihkan cadangan<input type="file" accept=".json,application/json" id="pulih" hidden></label></div></div></section>`;
}
function kartuAlat(a) {
  const k = A.keadaan.get(a.id), on = A.terhubung(a), st = k?.st;
  const status = on ? 'Terhubung' : !A.adaSambungan(a) ? 'HP sedang menyambung…' : k ? `Terputus, terakhir ${W.selang((Date.now() - k.terima) / 1000)} lalu` : 'Belum pernah terhubung';
  return `<article class="kartu"><div class="kh"><i class="lampu ${on ? 'on' : ''}"></i><div><h3>${h(a.nama)}</h3><p class="kecil redup">${status}${on && st.rssi ? `, sinyal ${st.rssi > -67 ? 'kuat' : st.rssi > -78 ? 'sedang' : 'lemah'}` : ''}</p></div><button class="tbl sm" data-a="alat-atur" data-id="${a.id}">Atur</button></div>
  ${on ? langkahAlat(a) : k || !A.adaSambungan(a) ? '' : '<p class="catatan">Belum terhubung? <a href="pasang.html#wifi">Ikuti langkah sambung WiFi</a></p>'}
  ${on && !st.ts ? '<p class="catatan">Alat belum mendapat jam dari internet, jadi jadwal belum jalan.</p>' : ''}${on && A.belumTerkirim(a) && !A.bentrok.has(a.id) ? `<p class="catatan">${a.galat ? h(a.galat) + ' ' : ''}Ada perubahan jadwal yang sedang dikirim ke alat.</p>` : ''}
  <div>${a.kanal.map((c, i) => { const j = D.jadwal.filter((q) => q.alat === a.id && q.kanal === i + 1), nama = [...new Set(j.map((q) => `${hewan(q.hewan)?.nama} ${W.kata(q)}`))].join(', '), nyala = on && st.ch[i]?.on; return `<div class="kanal"><i class="lampu ${nyala ? 'on' : ''}" role="img" aria-label="${nyala ? 'Menyala' : 'Mati'}"></i><div><b>Relay ${i + 1}</b><p class="kecil redup">${h(nama || 'Belum dipakai')}${c.laju ? `, ${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(c.laju)} per detik` : ''}</p></div><span class="baris"><button class="tbl sm" data-a="tes" data-id="${a.id}" data-k="${i + 1}" ${on ? '' : 'disabled'} aria-label="Tes relay ${i + 1}">Tes</button><button class="tbl sm" data-a="kalibrasi" data-id="${a.id}" data-k="${i + 1}" ${on ? '' : 'disabled'} aria-label="Kalibrasi relay ${i + 1}">Kalibrasi</button></span></div>`; }).join('')}</div>
  <div class="milik ${a.verif?.ok ? 'ok' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l8 3v6c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10v-6z"/><path d="M8.300 12l2.600 2.600 4.800-5"/></svg><div><b>${a.verif?.ok ? 'Relay ini hanya milikmu' : 'Belum diverifikasi'}</b><p class="kecil redup">${a.verif?.ok ? `Terverifikasi ${W.tanggal(new Date(a.verif.ts), { day: 'numeric', month: 'short', year: 'numeric' })}, alamat ${a.id.slice(0, 4)}…` : 'Cek bahwa relaynya tidak bisa bertabrakan dengan pengguna lain.'}</p></div><button class="tbl sm" data-a="verif" data-id="${a.id}" ${on ? '' : 'disabled'} aria-label="Verifikasi ${h(a.nama)}">${a.verif?.ok ? 'Ulangi' : 'Verifikasi'}</button></div>
  <div class="baris rata">${on && st.pau ? `<button class="tbl utama" data-a="lanjut" data-id="${a.id}">Lanjutkan otomatis</button>` : `<button class="tbl bahaya" data-a="stop" data-id="${a.id}" ${on ? '' : 'disabled'}>Hentikan semua relay</button>`}</div></article>`;
}
// Urutan setelah alat terhubung: cek relay, kalibrasi, lalu pasang ke jadwal.
const KAKI = [23, 22, 21, 19]; // sama dengan KAKI_RELAY di firmware
const dipakai = (a, kn) => D.jadwal.some((j) => j.alat === a.id && j.kanal === kn);
function langkahAlat(a) {
  const ke = (f) => a.kanal.findIndex(f) + 1, cek = ke((c) => c.cek), ukur = ke((c) => c.laju), pakai = [1, 2, 3, 4].find((n) => dipakai(a, n));
  const L = [['Cek relay', cek, 'cek', 1, 'Pastikan relaynya menyala dan mati dengan benar sebelum motornya disambung.', 'relay', 'Lihat gambar kabelnya'], ['Verifikasi', a.verif?.ok, 'verif', 1, 'Buktikan bahwa relay ini hanya bisa diperintah olehmu, bukan oleh pengguna lain.', 'kunci', 'Cara kerjanya'], ['Kalibrasi', ukur, 'kalibrasi', cek || 1, 'Sambungkan motor, pompa, atau kran, lalu ukur berapa yang keluar dalam 5 detik.', 'motor', 'Lihat gambar kabelnya'], ['Jadwal', pakai, 'pasangkan', ukur || cek || 1, 'Pilih hewan yang dilayani relay ini, dan mau otomatis atau tunggu perintah.', 'jadwal', 'Lihat caranya']];
  const n = L.findIndex((x) => !x[1]);
  if (n < 0 || a.pandu === false) return '';
  return `<div class="pandu"><ol>${L.map((x, i) => `<li class="${x[1] ? 'sudah' : i === n ? 'kini' : ''}">${x[0]}</li>`).join('')}</ol><p class="kecil">${L[n][4]} <a href="pasang.html#${L[n][5]}">${L[n][6]}</a></p><div class="baris"><button class="tbl utama" data-a="${L[n][2]}" data-id="${a.id}" data-k="${L[n][3]}">${L[n][2] === 'pasangkan' ? 'Pasang ke jadwal' : L[n][2] === 'verif' ? 'Verifikasi sekarang' : L[n][0]}</button><button class="tbl polos" data-a="pandu-tutup" data-id="${a.id}">Sembunyikan</button></div></div>`;
}
function cekRelay(a, kn) {
  let inv = !!A.keadaan.get(a.id)?.st.inv;
  lembar(`<div class="badan">${atas(`Cek relay ${kn}`)}<ol class="urut"><li>Cabut dulu adaptor motor, pompa, atau kran. Cukup ESP32 dan modul relay yang menyala.</li><li>Lihat lampu kecil relay ${kn} di modulnya, lalu tekan tombol ini.<br><button class="tbl utama" id="cj" style="margin-top:8px">Nyalakan 2 detik</button></li><li>Apa yang terjadi?<div class="jawab" id="cq">${[['ya', 'Bunyi klik, menyala 2 detik, lalu mati'], ['balik', 'Terbalik: tadinya menyala, lalu mati 2 detik'], ['terus', 'Menyala terus, tidak berubah'], ['diam', 'Tidak terjadi apa-apa']].map(([v, t]) => `<button data-j="${v}" disabled>${t}</button>`).join('')}</div></li></ol><div id="ch" role="status"></div></div>`);
  const d = $('#lembar'), tombol = d.querySelectorAll('#cq button'), hasil = (html) => { $('#ch', d).innerHTML = html; $('#ch', d).scrollIntoView({ block: 'end', behavior: 'smooth' }); };
  const buka = (v) => tombol.forEach((b) => { b.disabled = !v; b.removeAttribute('aria-pressed'); });
  const TIPS = {
    diam: `<li>Lampu relay tetap mati? Cek kabel <b>GND</b> dan <b>VCC</b>, lalu kabel <b>IN${kn}</b> harus ke <b>GPIO ${KAKI[kn - 1]}</b> (tulisan D${KAKI[kn - 1]}).</li><li>Lampunya menyala tapi tidak ada bunyi klik? Relay belum dapat 5 V. Cek kabel <b>VIN ke JD-VCC</b>.</li>`,
    terus: '<li>Modul relaynya 5 V dan tidak bisa membaca sinyal 3,3 V dari ESP32.</li><li>Kalau ada jumper <b>H/L</b>, pindahkan ke <b>H</b>, lalu cek lagi dan pilih "Terbalik" kalau perlu.</li><li>Kalau ada jumper <b>JD-VCC</b>, cabut jumpernya dan sambungkan VCC ke <b>3V3</b>.</li>',
  };
  $('#cj', d).onclick = async (e) => { const b = e.currentTarget; b.disabled = true; const ok = await coba(a, { t: 'run', c: kn, ms: 2000 }, `Relay ${kn} menyala 2 detik.`); if (ok) { $('#ch', d).innerHTML = ''; buka(true); } setTimeout(() => { b.disabled = false; b.textContent = 'Nyalakan lagi'; }, ok ? 2200 : 0); };
  tombol.forEach((b) => { b.onclick = async () => {
    const v = b.dataset.j;
    if (v === 'balik') {
      buka(false);
      if (!(await coba(a, { t: 'inv', v: inv ? 0 : 1 }))) return buka(true);
      inv = !inv; a.kanal.forEach((c) => { delete c.cek; }); simpan();
      return hasil('<p class="catatan"><b>Sudah dibalik.</b> Sekarang tekan <b>Nyalakan lagi</b> untuk memastikan relaynya mati saat tidak dipakai.</p>');
    }
    tombol.forEach((x) => x.setAttribute('aria-pressed', x === b));
    if (v !== 'ya') return hasil(`<div class="catatan"><ul class="tips">${TIPS[v]}<li><a href="pasang.html#masalah" target="_blank">Buka daftar masalah lengkap</a></li></ul></div>`);
    a.kanal[kn - 1].cek = true; simpan();
    hasil(`<div class="isian"><p class="catatan"><b>Relay ${kn} siap.</b> Cabut listrik ESP32 dulu, baru sambungkan motor, pompa, atau krannya.</p><div class="baris rata">${kn < 4 ? `<button class="tbl" data-a="cek" data-id="${a.id}" data-k="${kn + 1}">Cek relay ${kn + 1}</button>` : ''}<a class="tbl utama" href="pasang.html#motor">Cara sambung motor</a></div></div>`);
  }; });
}
const pemakaiRelay = (a, kn) => [...new Set(D.jadwal.filter((j) => j.alat === a.id && j.kanal === kn && hewan(j.hewan)).map((j) => `${W.kata(j)} ${hewan(j.hewan).nama}`))];
async function verifRelay(a) {
  const ganda = [1, 2, 3, 4].map((n) => [n, pemakaiRelay(a, n)]).filter(([, p]) => p.length > 1);
  const L = [['jawab', 'Alat menjawab kode pasangmu'], ['sendiri', 'Hanya satu ESP32 yang memakai kode ini'], ['tolak', 'Perintah dari kunci orang lain ditolak'], ['pakai', 'Relay tidak dipakai ganda di jadwalmu']];
  lembar(`<div class="badan">${atas('Verifikasi relay')}<p>Aplikasi ini dipakai banyak orang lewat server yang sama. Tes ini menguji langsung ke alatmu, tanpa menyalakan relay.</p><ul class="uji" aria-live="polite">${L.map(([k, t]) => `<li data-u="${k}"><i></i><span>${t}<small></small></span></li>`).join('')}</ul><div id="vh"></div>
   <details class="soal"><summary>Kenapa tidak bisa bertabrakan?</summary><ul class="tips"><li>Tiap alat punya kode acak 32 huruf dan angka. Dari situ dibuat alamat dan kunci rahasianya sendiri.</li><li>Kalaupun ada sejuta alat, peluang dua alat punya alamat yang sama hanya sekitar 1 banding 2,3 juta.</li><li>Kalau alamatnya kebetulan sama pun, kuncinya tetap berbeda. Perintah orang lain tidak terbaca oleh ESP32-mu, jadi relaynya tidak bergerak.</li><li>Yang bisa memerintah relaymu hanya orang yang kamu beri kode pasang.</li></ul></details></div>`);
  const d = $('#lembar'), isi = (k, ok, ket = '') => { const e = $(`[data-u=${k}]`, d); if (!e) return; e.className = ok ? 'ok' : 'gagal'; $('small', e).textContent = ket; const n = e.nextElementSibling; if (n && !n.className) n.className = 'jalan'; }, akhir = (html) => { const e = $('#vh', d); if (e) e.innerHTML = html; };
  $('[data-u=jawab]', d).className = 'jalan';
  try {
    const sah = await A.verifikasi(a, (k, ok, n) => isi(k, ok, ok ? '' : k === 'sendiri' ? `${n} ESP32 memakai kode yang sama, jadi relaynya menyala bersamaan. Tahan tombol BOOT 3 detik di salah satunya, lalu isi kode baru dari Tambah alat.` : 'Alat menerima perintah asing. Pasang ulang programnya dari panduan, lalu ulangi tes ini.'));
    isi('pakai', !ganda.length, ganda.map(([n, p]) => `Relay ${n} dipakai untuk ${p.join(' dan ')}. Biarkan kalau wadahnya memang sama. Kalau bukan, ganti relaynya di tab Hewan.`).join(' '));
    if (ganda.length) $('[data-u=pakai]', d)?.classList.replace('gagal', 'info');
    a.verif = { ts: Date.now(), ok: sah }; simpan();
    akhir(sah ? '<p class="catatan"><b>Aman.</b> Relay di alat ini hanya bisa diperintah dengan kode pasangmu.</p>' : `<button class="tbl utama penuh" data-a="verif" data-id="${a.id}">Ulangi verifikasi</button>`);
  } catch (e) { d.querySelectorAll('.uji .jalan').forEach((x) => { x.className = ''; }); akhir(`<p class="salah" role="alert">${h(e.message)}</p><button class="tbl utama penuh" data-a="verif" data-id="${a.id}">Ulangi verifikasi</button>`); }
}
function pasangkan(a, kn) {
  const grup = [...new Map(D.jadwal.filter((j) => hewan(j.hewan)).map((j) => [j.hewan + j.jenis, j])).entries()], c = a.kanal[kn - 1], kini = D.jadwal.find((j) => j.alat === a.id && j.kanal === kn);
  if (!grup.length) return void lembar(`<div class="badan">${atas(`Pasang relay ${kn}`)}<p>Tambahkan hewannya dulu. Jadwal makan dan minumnya dibuat otomatis, lalu relay ini bisa dipasangkan.</p><button class="tbl utama penuh" data-a="hewan-baru">Tambah hewan</button></div>`);
  lembar(`<form novalidate>${atas(`Pasang relay ${kn} ke jadwal`)}<fieldset class="pilih"><legend>Relay ini mengeluarkan</legend>${grup.map(([k, j]) => { const x = hewan(j.hewan), s = D.jadwal.filter((q) => q.hewan === j.hewan && q.jenis === j.jenis), p = s.find((q) => q.alat && !(q.alat === a.id && q.kanal === kn)); return `<label class="bergambar"><input type="radio" name="g" value="${k}" ${kini && kini.hewan + kini.jenis === k ? 'checked' : ''}>${foto(x, 'foto s')}<span><b>${j.jenis === 'a' ? 'Minum' : 'Makan'} ${h(x.nama)}</b><small>${s.map((q) => `${W.jam(q.mulai)}–${W.jam(q.selesai)}`).join(', ')}${p ? `. Sekarang di relay ${p.kanal}` : ''}</small></span></label>`; }).join('')}</fieldset>
   <fieldset class="pilih"><legend>Cara memberi</legend><label><input type="radio" name="cara" value="t" ${kini?.cara === 'k' ? '' : 'checked'}><b>Tunggu perintah</b><small>HP mengingatkan, relay baru menyala setelah kamu tekan tombolnya.</small></label><label><input type="radio" name="cara" value="k" ${kini?.cara === 'k' ? 'checked' : ''}><b>Otomatis</b><small>Relay menyala sendiri saat jendelanya dibuka, walaupun HP mati.</small></label></fieldset>
   ${c.laju ? '<p class="catatan" id="pl" hidden></p>' : `<div class="isian"><label for="pd">Lama relay menyala</label><div class="satuan"><input id="pd" name="detik" type="number" inputmode="decimal" step="any" min="0.2" max="600" value="${kini?.detik || 3}"><span>detik</span></div><p class="kecil redup">Relay ini belum dikalibrasi, jadi isi sendiri lamanya.</p></div>`}
   ${pesanSalah}<button class="tbl utama penuh">Simpan</button></form>`, (fd) => {
    const g = fd.get('g'); if (!g) return 'Pilih dulu hewan dan jenis pemberiannya.';
    const det = c.laju ? null : Number(fd.get('detik')); if (det !== null && !(det >= .2 && det <= 600)) return 'Lama relay menyala harus antara 0,2 dan 600 detik.';
    const kena = D.jadwal.filter((j) => j.hewan + j.jenis === g), cara = fd.get('cara'), baru = kena.map((j) => ({ ...j, alat: a.id, kanal: kn, cara, tiap: cara === 'k' && j.cara !== 'k' ? -1 : j.tiap, detik: det ?? j.detik }));
    if (baru.some((j) => W.lama(j).terpotong)) return 'Porsinya butuh relay menyala lebih dari 10 menit. Kecilkan porsinya di tab Hewan, atau pakai motor yang lebih cepat.';
    const lain = D.jadwal.find((j) => j.alat === a.id && j.kanal === kn && j.hewan + j.jenis !== g);
    if (lain) return `Relay ${kn} masih dipakai untuk ${W.kata(lain)} ${hewan(lain.hewan)?.nama}. Lepas dulu dari tab Hewan, lalu ulangi.`;
    kena.forEach((j, i) => { Object.assign(j, baru[i]); const w = W.jendela(j); if (w.terbuka) P.sudahDiingatkan(j, w); });
    simpan(); tutup(); kabar(`Relay ${kn} sekarang ${cara === 'k' ? 'otomatis' : 'menunggu perintah'} untuk ${W.kata(kena[0])} ${hewan(kena[0].hewan).nama}.`);
  });
  const f = $('#lembar form'), segar = () => { const g = new FormData(f).get('g'), j = D.jadwal.find((q) => q.hewan + q.jenis === g), p = $('#pl', f); if (!p || !j) return; const l = W.lama({ ...j, alat: a.id, kanal: kn }); p.hidden = false; p.textContent = `Relay menyala ${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(l.detik)} detik untuk ${W.takar(W.porsi(j), j.jenis)}, dihitung dari kalibrasi.`; };
  f.oninput = segar; segar();
}
function formAlat() {
  const kode = A.kodeBaru();
  lembar(`<form novalidate>${atas('Hubungkan alat')}<div class="isian"><label for="an">Nama alat</label><input id="an" name="nama" maxlength="30" value="${D.alat.length ? 'Alat ' + (D.alat.length + 1) : 'Kandang'}"></div>
   <fieldset class="pilih"><label><input type="radio" name="cr" value="baru" checked><b>Alat baru</b><small>Belum pernah dipasangkan ke HP mana pun.</small></label><label><input type="radio" name="cr" value="ada"><b>Sudah dipakai di HP lain</b><small>Minta kode pasangnya, lalu jadwalnya ikut masuk ke HP ini.</small></label></fieldset>
   <div data-c="baru" class="isian"><ol class="urut"><li>Pasang program ke ESP32 lewat laptop. <a href="pasang.html" target="_blank">Buka panduan langkah demi langkah</a></li><li>Salin kode pasang ini.<div class="kode" id="kd">${A.kodeTampil(kode)}</div><button type="button" class="tbl sm" data-a="salin" data-teks="${A.kodeTampil(kode)}">Salin kode</button></li><li>Tekan <b>Simpan alat</b> di bawah, lalu sambungkan HP ke WiFi <b>JamPakan-…</b></li><li>Buka <b>192.168.4.1</b> di browser, pilih WiFi rumah, tempel kodenya, dan simpan.</li><li>Kembali ke internet biasa dan buka aplikasi ini. Tunggu sampai <b>Terhubung</b>.</li></ol></div>
   <div data-c="ada" class="isian" hidden><label for="kl">Kode pasang</label><input id="kl" name="kode" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="xxxx-xxxx-…"></div>
   <details class="isian"><summary>Server sendiri (opsional)</summary><div class="isian" style="margin-top:12px"><label for="su">Alamat WebSocket MQTT</label><input id="su" name="url" autocapitalize="none" placeholder="wss://…:8884/mqtt"><div class="dua"><input name="user" placeholder="Nama pengguna" autocapitalize="none" aria-label="Nama pengguna"><input name="pass" type="password" placeholder="Kata sandi" aria-label="Kata sandi"></div><p class="kecil redup">Isi server yang sama di halaman setup alat.</p></div></details>
   ${pesanSalah}<button class="tbl utama penuh">Simpan alat</button></form>`, (fd) => {
    const ada = fd.get('cr') === 'ada', k = ada ? A.rapikan(fd.get('kode').split('pasang=').pop()) : kode, url = fd.get('url').trim();
    if (k.length !== 32) return 'Kode pasang harus 32 huruf dan angka. Coba salin ulang.';
    if (new Set(k).size < 10) return 'Kode ini terlalu mudah ditebak dan bisa sama dengan milik orang lain. Pakai kode yang dibuat aplikasi.';
    if (url && !/^wss?:\/\/[^/]+/.test(url)) return 'Alamat server harus diawali wss://';
    return tambahAlat(k, fd.get('nama').trim() || 'Alat', url && { url, nama: fd.get('user').trim(), sandi: fd.get('pass') });
  });
  $('#lembar form').oninput = (e) => { if (e.target.name === 'cr') $('#lembar').querySelectorAll('[data-c]').forEach((x) => { x.hidden = x.dataset.c !== e.target.value; }); };
}
function tambahAlat(kode, nama, server) {
  const a = A.alatBaru(kode, nama);
  if (alat(a.id)) return 'Alat ini sudah ada di HP ini.';
  if (server) a.server = server;
  D.alat.push(a); simpan(); if ($('#lembar').open) tutup(); A.hubungkan(); pindah('alat');
  kabar('Alat disimpan. Menunggu alatnya terhubung.');
}
function aturAlat(a) {
  const link = P.gambarPng({ jenis: 'x' }).replace(/img\/x\.png$/, '') + '#pasang=' + A.kodeTampil(a.kode), st = A.keadaan.get(a.id)?.st;
  const zona = [[420, 'WIB'], [480, 'WITA'], [540, 'WIT']], kini = zona.some(([o]) => o === a.off) ? zona : [...zona, [a.off, 'Zona HP saat dipasang']];
  lembar(`<form novalidate>${atas('Atur ' + a.nama)}<div class="isian"><label for="an">Nama alat</label><input id="an" name="nama" maxlength="30" value="${h(a.nama)}"></div>
   <div class="isian"><label for="az">Zona waktu tempat alat</label><select id="az" name="off">${kini.map(([o, n]) => `<option value="${o}" ${o === a.off ? 'selected' : ''}>${n}</option>`).join('')}</select><p class="kecil redup">Jadwal tetap mengikuti jam di kandang, walaupun kamu sedang bepergian.</p></div>
   <label class="centang"><input type="checkbox" name="inv" ${!st || st.inv ? 'checked' : ''} ${A.terhubung(a) ? '' : 'disabled'}><span><b>Modul relay aktif LOW</b><br><span class="kecil redup">Kalau relay malah menyala saat seharusnya mati, ubah centang ini.</span></span></label>
   ${pesanSalah}<button class="tbl utama penuh">Simpan</button>
   <div class="isian"><b>Bagikan ke HP lain di rumah</b><p class="kecil redup">Siapa pun yang punya kode ini bisa menyalakan relay. Kirim hanya ke orang yang kamu percaya.</p><div class="kode">${A.kodeTampil(a.kode)}</div><div class="baris rata"><button type="button" class="tbl sm" data-a="salin" data-teks="${A.kodeTampil(a.kode)}">Salin kode</button><button type="button" class="tbl sm" data-a="bagikan" data-teks="${h(link)}">Kirim link</button></div></div>
   <button type="button" class="tbl bahaya penuh" data-a="alat-hapus" data-id="${a.id}">Lepas alat dari HP ini</button></form>`, async (fd) => {
    a.nama = fd.get('nama').trim() || a.nama; a.off = Number(fd.get('off')); simpan(); tutup();
    const inv = !!fd.get('inv');
    if (A.terhubung(a) && !!st?.inv !== inv) await coba(a, { t: 'inv', v: inv ? 1 : 0 }, 'Jenis relay diubah.'); else kabar('Setelan alat disimpan.');
  });
}
function kalibrasi(a, kn) {
  const DET = 5, c = a.kanal[kn - 1];
  lembar(`<form novalidate>${atas(`Kalibrasi relay ${kn}`)}<ol class="urut"><li>Taruh wadah kosong di bawah keluaran pakan atau air.</li><li><button type="button" class="tbl sm utama" id="kj">Nyalakan ${DET} detik</button></li><li><label for="kg">Timbang atau ukur hasilnya.</label><div class="satuan" style="margin-top:7px"><input id="kg" name="g" type="number" inputmode="decimal" step="any" min="0" value="${c.laju ? Math.round(c.laju * DET * 10) / 10 : ''}"><span>g / ml</span></div></li></ol><p class="kecil redup">Setelah ini, lama relay dihitung otomatis dari porsi per ekor dikali jumlah binatang.</p>${pesanSalah}<button class="tbl utama penuh">Simpan kalibrasi</button>${c.laju ? '<button type="button" class="tbl penuh" id="kh">Hapus kalibrasi</button>' : ''}</form>`, (fd) => {
    const g = Number(fd.get('g')); if (!(g > 0)) return 'Isi hasil timbangannya dulu.';
    c.laju = g / DET; simpan(); tutup();
    if (dipakai(a, kn)) kabar('Kalibrasi disimpan.'); else kabar('Kalibrasi disimpan.', { aksi: 'Pasang ke jadwal', saat: () => pasangkan(a, kn) });
  });
  $('#kj').onclick = () => coba(a, { t: 'run', c: kn, ms: DET * 1000 }, `Relay ${kn} menyala ${DET} detik.`);
  if ($('#kh')) $('#kh').onclick = () => { c.laju = 0; simpan(); tutup(); };
}
async function coba(a, isi, pesan) { try { await A.perintah(a, isi); if (pesan) kabar(pesan); return true; } catch (e) { kabar(e.message, { galat: true }); return false; } }
function formNtfy() {
  const S = D.setel;
  S.ntfy = true; simpan();
  lembar(`<div class="badan">${atas('Pengingat lewat ntfy')}<ol class="urut"><li>Pasang aplikasi ntfy: <a href="https://apps.apple.com/us/app/ntfy/id1625396347" target="_blank" rel="noopener">iPhone</a> atau <a href="https://play.google.com/store/apps/details?id=io.heckel.ntfy" target="_blank" rel="noopener">Android</a>.</li><li>Tekan tambah langganan (+), lalu tempel nama topik ini.<div class="kode">${S.topik}</div><button class="tbl sm" data-a="salin" data-teks="${S.topik}">Salin nama topik</button></li><li>Coba kirim satu.<br><button class="tbl sm utama" data-a="ntfy-tes" style="margin-top:6px">Kirim tes</button></li></ol>
   <p class="catatan">${D.jadwal.some(W.pakaiAlat) ? 'Jadwal yang memakai alat dikirim langsung oleh alatnya, terus menerus. ' : ''}Jadwal tanpa alat dititipkan untuk 3 hari ke depan, jadi buka aplikasi ini paling tidak 3 hari sekali.</p><p class="kecil redup">Nama hewan dan jamnya melewati server ntfy.sh. Siapa pun yang tahu nama topik bisa membacanya, jadi jangan dibagikan ke umum.</p><button class="tbl penuh" data-a="ntfy-mati">Matikan ntfy</button></div>`);
}

// ---------- pengingat di layar ----------
let bunyiCtx;
function bunyi() {
  if (!D.setel.bunyi) return;
  try { bunyiCtx ||= new AudioContext(); [0, .22, .44].forEach((t, i) => { const o = bunyiCtx.createOscillator(), g = bunyiCtx.createGain(), s = bunyiCtx.currentTime + t; o.frequency.value = [660, 880, 990][i]; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(.25, s + .02); g.gain.exponentialRampToValueAtTime(.0001, s + .2); o.connect(g).connect(bunyiCtx.destination); o.start(s); o.stop(s + .22); }); } catch { /* tanpa bunyi */ }
}
function layarIngat(L) {
  const d = $('#ingat'), banyak = L.length > 1;
  d.innerHTML = `<div class="badan">${banyak ? '' : `<div class="panggung" style="--c:${warna(hewan(L[0].hewan))}"><span class="gelembung">${L[0].jenis === 'a' ? 'Haus!' : 'Lapar!'}</span>${potong(hewan(L[0].hewan))}<div class="mangkuk ${L[0].jenis}">${L[0].jenis === 'a' ? '' : BUTIR}</div></div>`}<h1>${banyak ? 'Waktunya makan dan minum' : 'Waktunya ' + W.kata(L[0])}</h1>${L.map((j) => { const x = hewan(j.hewan), k = W.kata(j); return `<div class="tempo ${banyak ? 'banyak' : ''}">${banyak ? foto(x, '') : ''}<div><h2>${h(x.nama)}</h2><p>${banyak ? kapital(k) + ', ' : ''}${x.jumlah} ekor, ${W.takar(W.porsi(j), j.jenis)}</p><p class="redup kecil">Sampai pukul ${W.jam(j.selesai)}</p></div><button class="tbl ${k}" data-a="ingat-beri" data-id="${j.id}">${W.pakaiAlat(j) ? 'Beri' + (banyak ? '' : ' ' + k + ' sekarang') : 'Sudah' + (banyak ? '' : ' diberi')}</button></div>`; }).join('')}<div class="baris rata" style="width:100%"><button class="tbl" data-a="tunda" data-id="${L.map((j) => j.id).join()}">Ingatkan 10 menit lagi</button><button class="tbl polos" data-a="ingat-tutup">Tutup</button></div></div>`;
  if (!d.open) d.showModal();
}
function periksaPengingat() {
  if ($('#ingat').open || $('#lembar').open || $('#tanya').open) return;
  const L = P.jatuhTempo();
  if (!L.length) return;
  L.forEach(({ j, w }) => { P.sudahDiingatkan(j, w); if (document.hidden && !D.setel.ntfy) P.notifHp(j); });
  layarIngat(L.map((x) => x.j)); bunyi();
}
async function mintaNotif() {
  if (!('Notification' in window) || Notification.permission !== 'default') return;
  await Notification.requestPermission().catch(() => {}); gambar();
}

// ---------- kerangka ----------
const LAYAR = { hari: layarHari, hewan: layarHewan, vaksin: layarVaksin, dokter: () => layarDokter(), alat: layarAlat };
function gambarNav() {
  const telat = D.vaksin.some((v) => v.tgl && hewan(v.hewan) && W.selisihHari(v.tgl) <= 0);
  $('#nav').innerHTML = TAB.map(([k, n]) => `<button data-a="tab" data-t="${k}" ${k === tab ? 'aria-current="page"' : ''}><i class="pil"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ikon[k]}</svg></i>${n}${k === 'vaksin' && telat ? '<i class="titik" role="img" aria-label="Ada vaksin yang jatuh tempo"></i>' : ''}</button>`).join('');
}
function gambar() {
  gambarNav();
  if (tab === 'dokter') return;
  const f = document.activeElement?.dataset, kunci = f?.a && `[data-a="${f.a}"]${f.id ? `[data-id="${f.id}"]` : ''}${f.k ? `[data-k="${f.k}"]` : ''}`;
  $('#isi').innerHTML = LAYAR[tab](); detak();
  if (kunci) $('#isi ' + kunci)?.focus({ preventScroll: true });
}
function pindah(t) {
  const ganti = t !== tab; tab = t;
  if (t === 'dokter') { gambarNav(); if (ganti || !$('#peta')) { $('#isi').innerHTML = layarDokter(); pasangDokter($('#isi')); } } else gambar();
  if (ganti) { scrollTo(0, 0); $('#isi').focus({ preventScroll: true }); }
  history.replaceState(null, '', t === 'hari' ? location.pathname : '#' + t);
}
let menitLalu = -1;
function detak() {
  const d = new Date(), e = $('#jamkini');
  if (e) e.textContent = `${W.HARI[d.getDay()]} ${d.getDate()}, ${W.dua(d.getHours())}.${W.dua(d.getMinutes())}`;
  document.querySelectorAll('.sisa').forEach((s) => { const k = A.keadaan.get(s.dataset.id), n = Math.max(0, ...k.st.ch.map((c) => c.sisa || 0)) - (Date.now() - k.terima); s.textContent = n > 0 ? `, ${Math.ceil(n / 1000)} detik lagi` : ''; });
  if (d.getMinutes() !== menitLalu) { const pertama = menitLalu < 0; menitLalu = d.getMinutes(); if (!pertama && !$('#isi').contains(document.activeElement?.closest?.('select'))) gambar(); }
}
async function rute() {
  const m = location.hash.slice(1), [k, v] = [m.split('=')[0], decodeURIComponent(m.split('=')[1] || '')];
  if (k === 'beri' && v) { const j = jadwal(v); pindah('hari'); if (j && hewan(j.hewan)) { const w = W.jendela(j); if (!W.pemberian(j, w).length || !w.terbuka) { P.sudahDiingatkan(j, w); layarIngat([j]); } } } else if (k === 'pasang' && v) {
    pindah('alat'); const kode = A.rapikan(v);
    if (kode.length === 32 && await tanya('Hubungkan ke alat ini?', 'HP ini akan bisa melihat jadwal dan menyalakan relay di alat tersebut.', 'Hubungkan')) { const e = tambahAlat(kode, 'Alat'); if (e) kabar(e); }
  } else if (LAYAR[k]) pindah(k); else gambar();
}

const AKSI = {
  tab: (e) => pindah(e.t), tutup, beri: (e) => beri(jadwal(e.id)),
  'hewan-baru': () => formHewan(), 'hewan-ubah': (e) => formHewan(hewan(e.id)),
  'hewan-hapus': async (e) => { const x = hewan(e.id); if (!(await tanya(`Hapus ${x.nama}?`, 'Jadwal, riwayat, dan catatan vaksinnya ikut terhapus.', 'Hapus', true))) return; D.hewan = D.hewan.filter((y) => y !== x); for (const k of ['jadwal', 'vaksin']) D[k] = D[k].filter((y) => y.hewan !== x.id); D.riwayat = D.riwayat.filter((r) => r.h !== x.id); simpan(); tutup(); },
  'jadwal-baru': (e) => formJadwal(jadwalBaru(e.h, 'm', 720, 780), true), 'jadwal-ubah': (e) => formJadwal(jadwal(e.id)),
  'jadwal-hapus': async (e) => { if (await tanya('Hapus jadwal ini?', 'Pengingat dan pemberian otomatisnya berhenti.', 'Hapus', true)) { D.jadwal = D.jadwal.filter((j) => j.id !== e.id); simpan(); tutup(); } },
  'vaksin-baru': () => formVaksin(), 'vaksin-ubah': (e) => formVaksin(D.vaksin.find((v) => v.id === e.id)), 'vaksin-sudah': (e) => vaksinSudah(D.vaksin.find((v) => v.id === e.id)),
  'vaksin-hapus': async (e) => { if (await tanya('Hapus catatan vaksin ini?', 'Riwayat tanggalnya ikut terhapus.', 'Hapus', true)) { D.vaksin = D.vaksin.filter((v) => v.id !== e.id); simpan(); tutup(); } },
  'kal-vaksin': () => { P.unduh(P.kalender({ vaksin: D.vaksin }), 'vaksin-hewan.ics', 'text/calendar'); kabar('Buka file yang terunduh untuk memasukkannya ke kalender.'); },
  'kal-makan': () => { P.unduh(P.kalender({ jadwal: D.jadwal.filter((j) => j.ingat && !W.otomatis(j)) }), 'jam-pakan.ics', 'text/calendar'); kabar('Buka file yang terunduh untuk memasukkannya ke kalender.'); },
  'alat-baru': formAlat, 'alat-atur': (e) => aturAlat(alat(e.id)),
  'alat-hapus': async (e) => { if (!(await tanya('Lepas alat ini?', 'Alatnya tetap menjalankan jadwal terakhir. Untuk menghentikannya, cabut listriknya atau hapus jadwalnya dulu.', 'Lepas', true))) return; D.alat = D.alat.filter((a) => a.id !== e.id); D.jadwal.forEach((j) => { if (j.alat === e.id) Object.assign(j, { alat: null, kanal: 0 }); }); simpan(); tutup(); A.hubungkan(); },
  tes: (e) => coba(alat(e.id), { t: 'run', c: Number(e.k), ms: 2000 }, `Relay ${e.k} menyala 2 detik.`), kalibrasi: (e) => kalibrasi(alat(e.id), Number(e.k)),
  cek: (e) => cekRelay(alat(e.id), Number(e.k)), verif: (e) => verifRelay(alat(e.id)), pasangkan: (e) => pasangkan(alat(e.id), Number(e.k)), 'pandu-tutup': (e) => { alat(e.id).pandu = false; simpan(); },
  stop: (e) => coba(alat(e.id), { t: 'stop' }, 'Semua relay mati. Jadwal otomatis dijeda sampai kamu lanjutkan.'), lanjut: (e) => coba(alat(e.id), { t: 'pause', v: 0 }, 'Jadwal otomatis jalan lagi.'),
  ambil: (e) => A.sinkron(alat(e.id), 'ambil'), kirim: (e) => A.sinkron(alat(e.id), 'kirim'),
  salin: async (e, b) => { try { await navigator.clipboard.writeText(e.teks); const t = b.textContent; b.textContent = 'Tersalin'; setTimeout(() => { b.textContent = t; }, 1800); } catch { kabar('Tidak bisa menyalin otomatis. Tekan lama teksnya untuk menyalin.', { galat: true }); } },
  bagikan: async (e, b) => { if (navigator.share) navigator.share({ title: 'Jam Pakan', text: 'Buka link ini untuk mengatur pakan dari HP-mu:', url: e.teks }).catch(() => {}); else AKSI.salin(e, b); },
  izin: mintaNotif, ntfy: formNtfy, 'ntfy-mati': () => { D.setel.ntfy = false; simpan(); tutup(); P.sinkronNtfy(); },
  'ntfy-tes': async () => { const x = D.hewan[0]; try { await P.kirimNtfy({ judul: 'Tes Jam Pakan', isi: 'Pengingat sudah tersambung.', tag: x ? JENIS[x.jenis].tag : 'paw_prints', ikon: P.gambarPng(x || { jenis: 'lainnya' }), klik: location.origin + location.pathname, prio: 4 }); kabar('Tes terkirim. Cek aplikasi ntfy.'); } catch { kabar('Tes gagal terkirim. Cek internet lalu coba lagi.', { galat: true }); } },
  'ingat-beri': (e, b) => { const j = jadwal(e.id); beri(j, W.jendela(j).terbuka); const t = b.closest('.tempo'); if ($('#ingat').querySelectorAll('.tempo').length > 1) t.remove(); else $('#ingat').close(); },
  tunda: (e) => { e.id.split(',').forEach((i) => { const j = jadwal(i); if (j && $(`#ingat [data-a=ingat-beri][data-id="${i}"]`)) P.tundaPengingat(j, 10); }); $('#ingat').close(); kabar('Diingatkan lagi 10 menit lagi.'); }, 'ingat-tutup': () => $('#ingat').close(),
  cadangkan: () => P.unduh(ekspor(), `jam-pakan-${W.hariIni()}.json`, 'application/json'),
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; if (b.tagName === 'A') e.preventDefault(); AKSI[b.dataset.a]?.(b.dataset, b); });
document.addEventListener('change', async (e) => {
  const s = e.target.dataset?.s;
  if (s) { D.setel[s] = e.target.type === 'checkbox' ? e.target.checked : Number(e.target.value); simpan(); }
  if (e.target.id === 'pulih' && e.target.files[0]) { const t = await e.target.files[0].text(); if (!(await tanya('Pulihkan cadangan?', 'Data yang ada di HP ini akan diganti dengan isi cadangan.', 'Pulihkan'))) return gambar(); try { impor(t); A.hubungkan(); kabar('Cadangan dipulihkan.'); } catch { kabar('File ini bukan cadangan Jam Pakan.', { galat: true }); } }
});
$('#lembar').addEventListener('click', (e) => { if (e.target === e.currentTarget) { const r = e.currentTarget.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom) tutup(); } });

muat();
saatBerubah(() => { gambar(); A.sinkronNanti(); P.ntfyNanti(); });
let gt; A.saatKabar((_, id) => { clearTimeout(gt); gt = setTimeout(gambar, 80); });
addEventListener('hashchange', rute);
addEventListener('storage', (e) => { if (e.key === 'jampakan') { muat(); gambar(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { A.hubungkan(); A.sapa(); gambar(); P.sinkronNtfy(); } });
setInterval(() => { detak(); periksaPengingat(); }, 1000);
setInterval(() => { if (!document.hidden) A.sapa(); }, 25000);
await rute();
A.hubungkan(); P.sinkronNtfy(); periksaPengingat();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
// Tahun di kredit ikut tahun berjalan.
for (const e of document.querySelectorAll('.kredit .thn')) e.textContent = Math.max(2026, new Date().getFullYear());
