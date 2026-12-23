// Pemutar interaktif. Suara menjadi patokan waktu, gambar dihitung dari waktu itu.
import C from './cerita.js';
import * as l from './lukis.js';
import { S, gambarkan, kakiDekat } from './adegan.js';

const $ = (q) => document.querySelector(q), kv = $('#kanvas'), g = kv.getContext('2d'), kotak = $('#pemutar');
l.pakai(g); Object.assign(S, { letak: C.letak, saat: C.saat, kal: C.kalimat, bab: C.bab, qr: C.qr });

// Tempat berhenti: kejadian, ajakan, dan di sisi mana kotak ajakannya supaya tidak menutupi HP.
const HENTI = [
  ['ketuk_simpan', 'Ketuk Simpan hewan di layar HP', 1], ['ketuk_sudah', 'Ketuk Sudah diberi di layar HP', 1],
  ['r-gnd', 'Colokkan kabelnya ke GND di modul relay'], ['r-vcc', 'Colokkan kabelnya ke VCC'], ['r-v5', 'Colokkan kabelnya ke JD-VCC'], ['r-in1', 'Colokkan kabelnya ke IN1'],
  ['ketuk_nyala', 'Ketuk Nyalakan 2 detik', 1], ['kirim_asing2', 'Coba jadi orang lain: ketuk rumahnya'], ['verif', 'Ketuk Verifikasi sekarang', 1],
  ['b-com1', 'Pasang kabel plus adaptor ke COM'], ['b-no1', 'Pasang kabelnya ke plus motor'], ['b-min1', 'Pasang kabelnya ke minus adaptor'], ['b-dio1', 'Ketuk tempat diodanya, di antara dua kabel motor'],
  ['ketuk_beri', 'Ketuk Beri makan sekarang', 1], ['dekat', 'Ketuk hewannya supaya mendekati sensor', 1],
].map(([id, ajak, kiri]) => ({ id, ajak, kiri, t: C.saat[id] - (id.startsWith('ketuk') || id === 'verif' ? .06 : 0) }));
const IK = {
  putar: '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>', jeda: '<path d="M7.500 5v14M16.500 5v14" stroke-width="4"/>',
  praktik: '<path d="M9 11V5.500a1.800 1.800 0 013.600 0V11m0-1a1.700 1.700 0 013.400 0v1.500a1.600 1.600 0 013 .8V15c0 4-2.500 6.500-6.200 6.500-3 0-4.600-1.300-6-3.700L4.600 14a1.700 1.700 0 012.900-1.700L9 14.200"/>',
  cc: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 11h5M7 15h8M15 11h2"/>', suara: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 010 6M18 6.500a8 8 0 010 11"/>', bisu: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>',
  penuh: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', kecil: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
};
const pasangIkon = (b, i) => { b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${IK[i]}</svg>`; };
const menit = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

const st = { t: .7, n: 0, jalan: false, tunggu: null, lewat: new Set(), praktik: true, cc: true, mulai: false, tahan: false, akhir: false };
const suara = new Audio(); suara.preload = 'none'; suara.src = new URL('suara.mp3', import.meta.url).href;
let tanpaSuara = false, lalu = 0, ubah = true, pesanSalah = 0;

// ---------- gambar ----------
const muat = (n) => { if (S.img[n]) return; const i = new Image(); i.decoding = 'async'; i.onload = () => { ubah = true; }; i.src = new URL(`layar/${n}.webp`, import.meta.url).href; S.img[n] = i; };
const muatLayar = () => C.layar.filter((n) => !/^(kucing|ayam|kambing)-/.test(n) || n.startsWith(S.jenis + '-')).forEach(muat);
function ukur() { const r = Math.min(2, devicePixelRatio || 1), w = Math.round(Math.min(1920, Math.max(640, kv.clientWidth * r))); if (kv.width !== w) { kv.width = w; kv.height = Math.round(w * 9 / 16); ubah = true; } }
function lukis() { const s = kv.width / 1600; g.setTransform(s, 0, 0, s, 0, 0); S.bantu = !st.tunggu || st.bantu; gambarkan(st.t, { hidup: st.n, sorot: st.tunggu?.id, takarir: st.cc && st.mulai }); }

// ---------- waktu ----------
function bingkai(kini) {
  requestAnimationFrame(bingkai); const dt = Math.min(.1, (kini - lalu) / 1000 || 0); lalu = kini;
  if (st.jalan && !st.tahan) {
    st.t += dt;
    if (!tanpaSuara && !suara.seeking && !suara.paused) { const beda = suara.currentTime - st.t; if (Math.abs(beda) > 1 && !utuh) ambilUtuh(); else if (Math.abs(beda) > .25) st.t = suara.currentTime; else st.t += beda * .08; }
    if (st.tahan) return;
    const h = st.praktik && HENTI.find((x) => st.t >= x.t && st.t < x.t + 1 && !st.lewat.has(x.id)); if (h) berhenti(h);
    else if (st.t >= C.lama - .05) { st.t = C.lama - .05; jeda(); st.akhir = true; tampil(); }
    maju();
  }
  if (st.tunggu && !st.bantu && kini > st.tungguSampai) st.bantu = true;
  if (st.jalan || st.tunggu || ubah || (st.akhir && !document.hidden)) { st.n += dt; lukis(); ubah = false; }
}
function maju() { const p = st.t / C.lama * 100; geser.value = st.t; geser.style.setProperty('--p', p + '%'); geser.setAttribute('aria-valuetext', `${menit(st.t)} dari ${menit(C.lama)}`); $('#waktu').textContent = `${menit(st.t)} / ${menit(C.lama)}`; const i = C.bab.findLastIndex((b) => st.t >= b.a - .01); if (i !== maju.i) { maju.i = i; document.querySelectorAll('#bab button').forEach((b, q) => (q === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'))); } }
async function putar() {
  if (st.akhir) { st.akhir = false; pindah(0); } if (st.tunggu) return; st.jalan = true; st.mulai = true; st.tahan = false; tampil(); sepi();
  if (!tanpaSuara) { if (Math.abs(suara.currentTime - st.t) > .05) suara.currentTime = st.t; try { await suara.play(); } catch (e) { if (e.name !== 'AbortError') gagalSuara(); } }
}
function jeda() { st.jalan = false; suara.pause(); tampil(); }
function gagalSuara() { if (tanpaSuara) return; tanpaSuara = true; st.tahan = false; clearTimeout(tungguMuat); $('#muat').hidden = false; $('#muat').textContent = 'Suara tidak bisa dimuat. Video tetap jalan dengan teks.'; st.cc = true; tampil(); setTimeout(() => { $('#muat').hidden = true; }, 4000); }
suara.addEventListener('error', gagalSuara);
let tungguMuat; suara.addEventListener('waiting', () => { if (!st.jalan || tanpaSuara) return; st.tahan = true; tungguMuat = setTimeout(() => { $('#muat').textContent = 'Memuat suara…'; $('#muat').hidden = false; }, 350); });
// Sebagian server tidak bisa melompat di tengah file. Kalau begitu, file suaranya diambil utuh dulu.
let utuh = false; async function ambilUtuh() {
  if (utuh || tanpaSuara) return; utuh = true; st.tahan = true;
  try { const b = await (await fetch(suara.src)).blob(), siap = new Promise((ok, no) => { suara.addEventListener('loadedmetadata', ok, { once: true }); suara.addEventListener('error', no, { once: true }); }); suara.src = URL.createObjectURL(b); suara.load(); await siap; suara.currentTime = st.t; if (st.jalan) await suara.play(); st.tahan = false; } catch (e) { st.tahan = false; if (e.name !== 'AbortError') gagalSuara(); }
}
suara.addEventListener('playing', () => { st.tahan = false; clearTimeout(tungguMuat); $('#muat').hidden = true; });
function pindah(t) {
  st.t = Math.max(0, Math.min(C.lama - .1, t)); st.akhir = false; st.tunggu = null; st.lewat = new Set(HENTI.filter((x) => x.t < st.t - .02).map((x) => x.id)); if (!tanpaSuara) suara.currentTime = st.t; ubah = true; maju(); tampil();
}

// ---------- berhenti dan mencoba ----------
const kabel = (id) => id.startsWith('r-') || (id.startsWith('b-') && id !== 'b-dio1');
function berhenti(h) { st.t = h.t; st.tunggu = h; st.jalan = false; suara.pause(); st.bantu = !kabel(h.id); st.tungguSampai = performance.now() + 6000; $('#teksAjakan').textContent = h.ajak; $('#ajakan').classList.remove('salah'); tampil(); }
function lakukan() { const h = st.tunggu; if (!h) return; st.lewat.add(h.id); st.tunggu = null; putar(); }
function sentuh(x, y) {
  const h = st.tunggu, s = 1600 / kv.width;
  if (kabel(h.id)) { const k = kakiDekat(h.id, x, y); if (k.benar) return lakukan(); if (k.nama) salah(`Itu ${k.nama}. ${h.ajak}`); else st.bantu = true; return; }
  if (S.titik && Math.hypot(x - S.titik[0] * s, y - S.titik[1] * s) < 170) return lakukan(); salah(h.ajak);
}
function salah(teks) { st.bantu = true; $('#teksAjakan').textContent = teks; const a = $('#ajakan'); a.classList.remove('salah'); void a.offsetWidth; a.classList.add('salah'); clearTimeout(pesanSalah); pesanSalah = setTimeout(() => { if (st.tunggu) $('#teksAjakan').textContent = st.tunggu.ajak; }, 3500); }
kv.addEventListener('click', (e) => { const x = e.offsetX / kv.clientWidth * 1600, y = e.offsetY / kv.clientHeight * 900; if (st.tunggu) sentuh(x, y); else if (!st.mulai) return; else if (kotak.classList.contains('sepi') && matchMedia('(pointer:coarse)').matches) sepi(); else st.jalan ? jeda() : putar(); });
kv.addEventListener('pointermove', (e) => { sepi(); if (!st.tunggu) { kv.style.cursor = ''; return; } const s = 1600 / kv.width, x = e.offsetX / kv.clientWidth * 1600, y = e.offsetY / kv.clientHeight * 900; kv.style.cursor = (kabel(st.tunggu.id) ? kakiDekat(st.tunggu.id, x, y).nama : S.titik && Math.hypot(x - S.titik[0] * s, y - S.titik[1] * s) < 170) ? 'pointer' : ''; });

// ---------- tombol ----------
const geser = $('#geser'); geser.max = C.lama;
function tampil() {
  const main = $('#main'), jalan = st.jalan || !!st.tunggu; pasangIkon(main, jalan ? 'jeda' : 'putar'); main.setAttribute('aria-label', jalan ? 'Jeda' : 'Putar'); main.disabled = !!st.tunggu; main.style.opacity = st.tunggu ? .4 : '';
  $('#awal').hidden = st.mulai; $('#besar').hidden = !st.mulai || jalan || st.akhir; $('#ajakan').hidden = !st.tunggu; $('#ajakan').classList.toggle('kiri', !!st.tunggu?.kiri); $('#ajakan').classList.toggle('atas', /^[rb]-/.test(st.tunggu?.id || '')); $('#selesai').hidden = !st.akhir;
  for (const [b, v] of [['praktik', st.praktik], ['cc', st.cc]]) { const e = $('#' + b); if (!e.firstChild) pasangIkon(e, b); e.setAttribute('aria-pressed', v); }
  pasangIkon($('#bisu'), suara.muted ? 'bisu' : 'suara'); $('#bisu').setAttribute('aria-pressed', suara.muted); pasangIkon($('#penuh'), kotak.classList.contains('penuh') ? 'kecil' : 'penuh'); $('#penuh').setAttribute('aria-label', kotak.classList.contains('penuh') ? 'Keluar dari layar penuh' : 'Layar penuh'); ubah = true;
}
let jamSepi; function sepi() { kotak.classList.remove('sepi'); clearTimeout(jamSepi); jamSepi = setTimeout(() => { if (st.jalan && !kotak.querySelector('.kendali:hover, .kendali :focus-visible')) kotak.classList.add('sepi'); }, 2600); }
$('#main').onclick = () => (st.jalan ? jeda() : putar()); $('#besar').onclick = putar; $('#bantu').onclick = lakukan;
$('#ulang').onclick = () => { pindah(0); st.t = .7; st.mulai = false; tampil(); $('#awal input:checked').focus(); };
$('#praktik').onclick = () => { st.praktik = !st.praktik; if (!st.praktik && st.tunggu) return lakukan(); tampil(); };
$('#cc').onclick = () => { st.cc = !st.cc; tampil(); }; $('#bisu').onclick = () => { suara.muted = !suara.muted; tampil(); };
geser.oninput = () => { const j = st.jalan; st.mulai = true; pindah(Number(geser.value)); if (j) putar(); };
document.querySelectorAll('[name=hewan]').forEach((r) => { r.onchange = () => { S.jenis = r.value; muatLayar(); ubah = true; }; });
document.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { S.jenis = $('[name=hewan]:checked').value; muatLayar(); st.praktik = b.dataset.m === 'praktik'; if (st.t < 1) { st.t = 0; st.lewat.clear(); } if (matchMedia('(pointer:coarse) and (max-width:620px), (pointer:coarse) and (max-height:500px)').matches && !kotak.classList.contains('penuh')) layarPenuh(true); putar(); }; });
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('summary, #bab, a')) return; const k = e.key.toLowerCase(), tombol = e.target.closest('button, input[type=radio]');
  if ((k === ' ' && !tombol) || k === 'k') { e.preventDefault(); if (st.tunggu) lakukan(); else if (st.mulai) st.jalan ? jeda() : putar(); } else if ((k === 'arrowright' || k === 'arrowleft') && e.target !== geser && !tombol?.matches('input')) { if (!st.mulai) return; e.preventDefault(); const j = st.jalan || st.tunggu; pindah(st.t + (k === 'arrowright' ? 5 : -5)); if (j) putar(); } else if (k === 'f') layarPenuh(); else if (k === 'm') $('#bisu').click(); else if (k === 'c') $('#cc').click(); else if (k === 'escape' && kotak.classList.contains('penuh')) layarPenuh(false);
});
document.addEventListener('visibilitychange', () => { if (document.hidden && st.jalan) jeda(); });

// ---------- layar penuh ----------
const tegak = () => innerHeight > innerWidth;
function miring() { kotak.classList.toggle('miring', kotak.classList.contains('penuh') && tegak() && matchMedia('(pointer:coarse)').matches); ukur(); }
async function layarPenuh(v = !kotak.classList.contains('penuh')) {
  kotak.classList.toggle('penuh', v); document.body.classList.toggle('kunci', v); miring(); tampil(); sepi();
  if (v) { try { await kotak.requestFullscreen?.({ navigationUI: 'hide' }); } catch { /* iPhone: cukup tampilan penuh buatan sendiri */ } try { await screen.orientation?.lock?.('landscape'); } catch { /* HP tidak mengizinkan, jadi videonya yang diputar */ } } else { try { screen.orientation?.unlock?.(); } catch { /* tidak apa-apa */ } if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  miring();
}
$('#penuh').onclick = () => layarPenuh();
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && kotak.classList.contains('penuh')) layarPenuh(false); });
addEventListener('resize', miring); new ResizeObserver(ukur).observe(kv);

// ---------- daftar bab dan naskah ----------
C.bab.forEach((b, i) => { const li = document.createElement('li'), k = document.createElement('button'); k.type = 'button'; k.innerHTML = `<span></span><time>${menit(b.a)}</time>`; k.firstChild.textContent = b.judul; k.onclick = () => { S.jenis = $('[name=hewan]:checked').value; muatLayar(); st.mulai = true; pindah(b.a + (i ? .1 : 0)); putar(); kotak.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }; li.append(k); $('#bab').append(li); if (i) { const m = document.createElement('i'); m.style.left = b.a / C.lama * 100 + '%'; $('#tanda').append(m); } });
$('#naskah').innerHTML = C.bab.map((b) => `<h3>${b.judul}</h3><p>${Object.values(C.kalimat).filter((k) => k.a >= b.a && k.a < b.z).map((k) => k.teks).join(' ')}</p>`).join('');
muatLayar(); ukur(); tampil(); maju(); Promise.all(['500 20px Fredoka', '600 20px Fredoka', '500 20px Barlow', '600 20px Barlow'].map((f) => document.fonts.load(f))).then(() => { ubah = true; }); requestAnimationFrame(bingkai);
if (new URLSearchParams(location.search).has('uji')) window.uji = { st, S, C, HENTI, pindah, putar, jeda, suara };
// Tahun di kredit ikut tahun berjalan.
for (const e of document.querySelectorAll('.kredit .thn')) e.textContent = Math.max(2026, new Date().getFullYear());
