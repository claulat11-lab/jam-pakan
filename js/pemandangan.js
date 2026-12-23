// Pemandangan kandang di layar utama dan spanduk bergambar di tiap tab.
import { h, JENIS_WARNA } from './hewan.js';

export function waktuHari(d = new Date()) { const j = d.getHours() + d.getMinutes() / 60; return j < 5 || j >= 18.5 ? 'malam' : j < 9 ? 'pagi' : j < 16 ? 'siang' : 'senja'; }
export const sapaan = (d = new Date()) => { const j = d.getHours(); return j < 4 || j >= 18 ? 'Selamat malam' : j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : 'Selamat sore'; };
// Gerak halus tetap nyambung walaupun layar digambar ulang.
const fase = (ms) => `--t:-${Date.now() % ms}ms`;

// Gambar hewan tanpa latar. Ikan tetap memakai latar bulatnya supaya terlihat di akuarium.
export const potong = (x, kelas = '', ekstra = '') => x.foto ? `<img class="bulat ${kelas}" src="${h(x.foto)}" alt="" ${ekstra}>` : x.jenis === 'ikan' ? `<img class="bulat akuarium ${kelas}" src="img/ikan.svg" alt="" ${ekstra}>` : `<img class="${kelas}" src="img/lepas/${h(x.jenis)}.svg" alt="" ${ekstra}>`;
export const warna = (x) => JENIS_WARNA[x.jenis] || JENIS_WARNA.lainnya;

const AWAN = (x, y, s) => `<g class="awan" style="${fase(60000)}"><path transform="translate(${x} ${y}) scale(${s})" d="M12 30a12 12 0 010-24 17 17 0 0132-4 14 14 0 0122 10 9 9 0 01-2 18z"/></g>`;
function latar(w) {
  const d = new Date(), j = d.getHours() + d.getMinutes() / 60, p = w === 'malam' ? .78 : Math.min(1, Math.max(0, (j - 5) / 13.5)), x = w === 'malam' ? 318 : 46 + p * 290, y = w === 'malam' ? 112 : 158 - Math.sin(p * Math.PI) * 52, lebar = matchMedia('(min-width:920px)').matches;
  return `<svg class="latar" viewBox="${lebar ? '-200 20 800 300' : '0 0 400 320'}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  ${w === 'malam' ? `<g class="bintang">${[[30, 90], [72, 130], [120, 84], [168, 120], [214, 78], [252, 132], [364, 128], [96, 168], [196, 164], [338, 60]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="${i % 3 ? 1.6 : 2.6}"/>`).join('')}</g><path class="bulan" transform="translate(${x} ${y})" d="M8-22a24 24 0 100 44 19 19 0 010-44z"/>` : `<circle class="sinar" cx="${x}" cy="${y}" r="40"/><circle class="surya" cx="${x}" cy="${y}" r="25"/>`}
  ${w === 'malam' ? '' : AWAN(38, 92, .82) + AWAN(250, 116, .6)}
  <path class="bukit1" d="M-210 236c70-40 130-40 200 0 60-46 118-50 178-18 62-44 136-52 242-4 70-36 130-36 200 0v116h-820z"/>
  <g class="lumbung" transform="translate(300 172)"><path class="dinding" d="M0 24L26 0l26 24v40H0z"/><path class="atap" d="M-6 27L26-4l32 31"/><path class="pintu" d="M16 64V38h20v26M16 38l20 26M36 38L16 64"/></g>
  <g class="pohon"><path class="batang" d="M44 226v-22"/><circle cx="44" cy="190" r="18"/><circle cx="58" cy="202" r="12"/><circle cx="31" cy="203" r="12"/></g>
  <path class="bukit2" d="M-210 252c70-14 130-14 200 10 86-34 190-30 420-6 70 8 130-10 200-4v90h-820z"/>
  <g class="pagar"><path d="M-220 262h840M-220 282h840"/>${Array.from({ length: 18 }, (_, i) => `<path d="M${-221 + i * 47} 248v50"/>`).join('')}</g></svg>`;
}
// Butiran pakan yang menumpuk di mulut karung.
export const BUTIR = (() => {
  const w = ['#8A5324', '#A9692F', '#C98B45', '#74431B'];
  let o = '';
  for (let b = 0; b < 3; b++) for (let i = 0; i < 26; i++) { const x = i * 16 + (b % 2) * 8 + ((i * 7 + b * 5) % 5), y = 20 - b * 7 + ((i * 3 + b) % 4); for (const g of x < 16 ? [0, 416] : x > 400 ? [0, -416] : [0]) o += `<ellipse cx="${x + g}" cy="${y}" rx="7.500" ry="5.200" fill="${w[(i * 5 + b * 3) % 4]}" transform="rotate(${(i * 37 + b * 50) % 60 - 30} ${x + g} ${y})"/>`; }
  return `<svg class="isi-karung" aria-hidden="true"><defs><pattern id="butir" width="416" height="26" patternUnits="userSpaceOnUse">${o}</pattern></defs><rect width="100%" height="26" fill="url(#butir)"/></svg>`;
})();
const OMBAK = '<svg class="isi-karung ombak" viewBox="0 0 400 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14c25-12 45-12 70 0s45 12 70 0 45-12 70 0 45 12 70 0 45-12 70 0 40 10 50 4v12H0z"/></svg>';

export function kandang({ judul, kanan = '', L, sorot, gelembung, jenis, kartu }) {
  const w = waktuHari(), lain = L.filter((x) => x !== sorot), muat = lain.slice(0, 4), sisa = lain.length - muat.length;
  const kiri = muat.filter((_, i) => i % 2 === 0).reverse(), kn = muat.filter((_, i) => i % 2);
  const satu = (x, i) => potong(x, 'teman', `style="${fase(5200)};--g:${i}"`);
  return `<section class="kandang ${w}"><div class="langit">${latar(w)}<header><h1>${judul}</h1>${kanan}</header>
   <div class="barisan n${Math.min(5, L.length)}">${kiri.map(satu).join('')}${sorot ? `<div class="sorot">${gelembung ? `<span class="gelembung">${gelembung}</span>` : ''}${potong(sorot, '', `style="${fase(5200)};--g:9"`)}</div>` : ''}${kn.map(satu).join('')}${sisa > 0 ? `<b class="sisa-hewan">+${sisa}</b>` : ''}</div></div>
   <div class="karung ${jenis}">${jenis === 'a' ? OMBAK : BUTIR}${kartu}</div></section>`;
}

const GAMBAR = {
  hewan: (L) => `<div class="intip">${L.slice(0, 3).map((x) => potong(x)).join('')}</div>`,
  vaksin: (L) => `<div class="intip satu">${potong(L[0] || { jenis: 'anjing' })}</div><svg class="hias" viewBox="0 0 150 120" aria-hidden="true"><g transform="rotate(-38 75 60)"><rect x="42" y="46" width="62" height="28" rx="5" fill="#fff"/><rect x="42" y="46" width="36" height="28" rx="5" fill="#E4573D"/><path d="M52 46v9M62 46v9M72 46v9M82 46v9M92 46v9" stroke="#12302B" stroke-width="2.500" opacity=".55"/><path d="M104 60h34" stroke="#12302B" stroke-width="4" stroke-linecap="round"/><path d="M42 60H22M22 46v28M42 40v40" stroke="#12302B" stroke-width="6" stroke-linecap="round"/></g></svg>`,
  dokter: () => '<svg class="hias lebar" viewBox="0 0 230 130" aria-hidden="true"><path d="M0 130c40-34 150-40 230-14v14z" fill="#5E9A4C"/><rect x="70" y="42" width="112" height="82" rx="4" fill="#FFF9EC"/><path d="M60 46L126 8l66 38z" fill="#D8492F"/><circle cx="126" cy="33" r="0"/><rect x="112" y="84" width="28" height="40" rx="3" fill="#2A6CC4"/><rect x="82" y="60" width="22" height="20" rx="3" fill="#9BD0F0"/><rect x="148" y="60" width="22" height="20" rx="3" fill="#9BD0F0"/><path d="M126 52v22M115 63h22" stroke="#D8492F" stroke-width="8" stroke-linecap="round"/><circle cx="34" cy="80" r="20" fill="#3F7F3C"/><circle cx="50" cy="92" r="14" fill="#4C9148"/><path d="M36 124V92" stroke="#7A4B22" stroke-width="6"/></svg>',
  alat: () => `<svg class="hias lebar" viewBox="0 0 230 130" aria-hidden="true"><path d="M78 88C104 88 96 46 128 46" fill="none" stroke="#D8492F" stroke-width="4"/><path d="M78 98c36 0 30-38 52-38" fill="none" stroke="#2A6CC4" stroke-width="4"/><rect x="8" y="62" width="72" height="54" rx="7" fill="#173B5C"/><rect x="16" y="70" width="26" height="22" rx="3" fill="#3E7FC0"/><rect x="47" y="70" width="26" height="22" rx="3" fill="#3E7FC0"/><circle class="led" cx="29" cy="104" r="4" fill="#35C46F"/><circle cx="60" cy="104" r="4" fill="#8FA3AD"/><path d="M126 14h74l-14 38h-46z" fill="#FFF9EC"/><path d="M132 26h62l-8 26h-46z" fill="#A9692F"/><rect x="140" y="50" width="46" height="18" rx="5" fill="#12302B"/><path d="M154 68h18v10h-18z" fill="#12302B"/><g class="tetes" fill="#8A5324"><ellipse cx="160" cy="86" rx="4" ry="3"/><ellipse cx="167" cy="92" rx="4" ry="3"/><ellipse cx="161" cy="98" rx="4" ry="3"/></g><path d="M130 104h66c0 14-10 22-22 22h-22c-12 0-22-8-22-22z" fill="#D8492F"/><path d="M138 104c6-10 44-10 50 0z" fill="#A9692F"/></svg>`,
};
export const spanduk = (tab, judul, L = [], tombol = '') => `<header class="spanduk ${tab}"><div><h1>${judul}</h1>${tombol}</div>${GAMBAR[tab](L)}</header>`;

// Pakan atau air berjatuhan ke karung saat hewan diberi makan.
export function hujan(jenis) {
  const s = document.querySelector('.langit'); if (!s || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  document.querySelector('.hujan')?.remove();
  const r = s.getBoundingClientRect(), d = document.createElement('div');
  d.className = 'hujan ' + jenis; d.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  d.innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="left:${28 + ((i * 37) % 46)}%;animation-delay:${(i % 13) * 75}ms;--j:${r.height + 10}px;--p:${(i * 61) % 360}deg"></i>`).join('');
  document.body.append(d); document.body.classList.add('nyam');
  setTimeout(() => { d.remove(); document.body.classList.remove('nyam'); }, 2300);
}
