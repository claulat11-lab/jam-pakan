// Data sambungan kabel untuk panduan, dan gambarnya.
// Nomor kaki harus sama dengan firmware. uji/uji_panduan.mjs memeriksanya.
export const RELAY = [23, 22, 21, 19];
export const PEMICU = [32, 33, 25, 26];
// Urutan tulisan di papan ESP32 DevKit V1 30 kaki, dari sisi antena ke sisi USB.
export const KIRI = ['EN', 'VP', 'VN', 'D34', 'D35', 'D32', 'D33', 'D25', 'D26', 'D27', 'D14', 'D12', 'D13', 'GND', 'VIN'];
export const KANAN = ['D23', 'D22', 'TX0', 'RX0', 'D21', 'D19', 'D18', 'D5', 'TX2', 'RX2', 'D4', 'D2', 'D15', 'GND', '3V3'];
export const BEBAN = { motor: 'Motor pakan', pompa: 'Pompa air', kran: 'Kran air' };
export const MODUL = {
  jd: { gnd: 'GND', vcc: 'VCC', v5: 'JD-VCC' },
  hl: { gnd: 'DC−', v5: 'DC+' },
  v3: { gnd: 'GND', vcc: 'VCC' },
};
const WARNA = { gnd: 'var(--k-gnd)', v3: '#D9731B', v5: '#CF3A22', in: ['#2A6CC4', '#2E9E62', '#B8860B', '#8A4FC0'] };
const nomor = (k) => k.map((x, i) => ({ ...x, no: i + 1 }));
const masukan = (r, i) => (r.modul === 'hl' && r.kanal.length === 1 ? 'IN' : `IN${i + 1}`);

export function kabelRelay(r) {
  const m = MODUL[r.modul], o = [{ id: 'r-gnd', dari: 'GND', ke: m.gnd, warna: WARNA.gnd, ket: 'Jalur minus bersama.' }];
  if (m.vcc) o.push({ id: 'r-vcc', dari: '3V3', ke: m.vcc, warna: WARNA.v3, ket: r.modul === 'jd' ? 'Untuk sinyal. Jangan ke 5 V, nanti relaynya tidak mau mati.' : 'Modulnya memang 3,3 V.' });
  if (m.v5) o.push({ id: 'r-v5', dari: 'VIN', ke: m.v5, warna: WARNA.v5, ket: 'Listrik 5 V untuk kumparan relay. Di sebagian papan tulisannya 5V.' });
  r.kanal.forEach((k, i) => o.push({ id: `r-in${i + 1}`, dari: `D${RELAY[i]}`, ke: masukan(r, i), warna: WARNA.in[i], ket: `Perintah untuk relay ${i + 1}: ${BEBAN[k.b].toLowerCase()}.` }));
  return nomor(o);
}
export function kabelBeban(r) {
  const o = [];
  r.kanal.forEach((k, i) => {
    const n = i + 1, b = BEBAN[k.b].toLowerCase();
    o.push({ id: `b-com${n}`, dari: i ? `COM relay ${i}` : 'Adaptor +', ke: `COM relay ${n}`, warna: WARNA.v5, ket: i ? 'Jalur plus diteruskan dari relay sebelumnya.' : 'COM ada di tengah.' });
    o.push({ id: `b-no${n}`, dari: `NO relay ${n}`, ke: `Plus ${b}`, warna: WARNA.in[i], ket: 'Pakai NO, bukan NC. Dengan NO, alat mati saat listrik ESP32 padam.' });
    o.push({ id: `b-min${n}`, dari: `Minus ${b}`, ke: 'Adaptor −', warna: WARNA.gnd, ket: 'Langsung ke adaptor, tidak lewat relay.' });
    o.push({ id: `b-dio${n}`, dari: 'Dioda 1N4007', ke: `Kedua kabel ${b}`, warna: 'var(--tinta)', dioda: true, ket: 'Garis putih di kabel plus, ujung satunya di kabel minus. Kalau terbalik, adaptornya korslet.' });
  });
  return nomor(o);
}
export function kabelPemicu(r) {
  const o = [];
  r.kanal.forEach((k, i) => {
    const n = i + 1, d = `D${PEMICU[i]}`;
    if (k.p === 1) {
      o.push({ id: `p-a${n}`, i, bagian: 0, dari: d, ke: `Kaki 1 tombol relay ${n}`, warna: WARNA.in[i], ket: 'Kedua kaki tombol boleh tertukar.' });
      o.push({ id: `p-b${n}`, i, bagian: 1, dari: 'GND', ke: `Kaki 2 tombol relay ${n}`, warna: WARNA.gnd, ket: 'Tidak perlu resistor.' });
    } else if (k.p === 2) {
      o.push({ id: `p-v${n}`, i, bagian: 0, dari: 'VIN', ke: `VCC sensor relay ${n}`, warna: WARNA.v5, ket: 'Kalau VIN sudah terpakai, gabungkan dua kabel lewat papan breadboard.' });
      o.push({ id: `p-a${n}`, i, bagian: 1, dari: d, ke: `OUT sensor relay ${n}`, warna: WARNA.in[i], ket: 'Sinyalnya 3,3 V, aman untuk ESP32.' });
      o.push({ id: `p-b${n}`, i, bagian: 2, dari: 'GND', ke: `GND sensor relay ${n}`, warna: WARNA.gnd, ket: 'Jalur minus.' });
    }
  });
  return nomor(o);
}

// ---------- gambar ----------
const Y = (i) => 40 + i * 19;
function papan(ox, pakai) {
  const kaki = (nama, i, kanan) => {
    const p = pakai.has(nama + (kanan ? '>' : '<')), x = ox + (kanan ? 125 : 9);
    return `<g class="kaki${p ? ' pakai' : ''}"><circle cx="${x}" cy="${Y(i)}" r="${p ? 6 : 3.5}"/><text x="${x + (kanan ? -10 : 10)}" y="${Y(i) + 4}" ${kanan ? 'text-anchor="end"' : ''}>${nama}</text></g>`;
  };
  return `<g class="pcb"><rect x="${ox}" y="14" width="134" height="332" rx="10"/><g class="perak"><path d="M${ox + 48} 20h38v9h-32v-5h26"/><rect x="${ox + 48}" y="36" width="38" height="84" rx="3"/><rect x="${ox + 48}" y="333" width="38" height="20" rx="3"/><rect x="${ox + 27}" y="322" width="13" height="13" rx="2"/><rect x="${ox + 94}" y="322" width="13" height="13" rx="2"/></g><text class="mini" x="${ox + 33}" y="343" text-anchor="middle">EN</text><text class="mini" x="${ox + 101}" y="343" text-anchor="middle">BOOT</text><text class="mini gelap" x="${ox + 67}" y="347" text-anchor="middle">USB</text>
  ${KIRI.map((n, i) => kaki(n, i, false)).join('')}${KANAN.map((n, i) => kaki(n, i, true)).join('')}</g><text class="nama" x="${ox + 67}" y="6" text-anchor="middle">ESP32</text>`;
}
function kabel(k, d, bx, by, o) {
  const s = o.semua ? 'ada' : k.id === o.aktif ? 'kini' : o.sudah.has(k.id) ? 'ada' : 'nanti';
  return { s, html: `<g class="kb ${s}" data-kabel="${k.id}" style="--w:${k.warna}"><path class="tepi" d="${d}"/><path d="${d}"/>${k.tambah || ''}<circle cx="${bx}" cy="${by}" r="10"/><text x="${bx}" y="${by + 4.5}" text-anchor="middle">${k.no}</text></g>` };
}
// Kabel yang sedang dipasang digambar terakhir supaya tidak tertutup.
const tumpuk = (L) => ['nanti', 'ada', 'kini'].map((s) => L.filter((x) => x.s === s).map((x) => x.html).join('')).join('');
const bungkus = (vb, judul, isi) => `<svg class="skema" viewBox="${vb}" role="img" aria-label="${judul}">${isi}</svg>`;

export function gambarRelay(r, o) {
  const K = kabelRelay(r), m = MODUL[r.modul], pin = {}, xs = 237;
  r.kanal.forEach((_, i) => { pin[masukan(r, i)] = 46 + i * 40; });
  let y = 246; for (const n of [m.gnd, m.vcc, m.v5]) if (n) { pin[n] = y; y += 28; }
  const pakai = new Set(K.map((k) => k.dari + (k.dari === 'VIN' ? '<' : '>')));
  const L = K.map((k) => {
    const y2 = pin[k.ke];
    if (k.dari === 'VIN') return kabel(k, `M9 ${Y(14)}C-12 330-6 368 36 368H166C212 368 200 ${y2} ${xs} ${y2}`, 100, 368, o);
    const y1 = Y(KANAN.indexOf(k.dari));
    return kabel(k, `M125 ${y1}C178 ${y1} 184 ${y2} ${xs} ${y2}`, 181, (y1 + y2) / 2, o);
  });
  const jumper = r.modul === 'jd' ? '<path class="putus" d="M300 270h7v36h-7"/><text class="mini" x="313" y="285">jumper</text><text class="mini" x="313" y="298">dicabut</text>' : r.modul === 'hl' ? '<text class="mini" x="248" y="316">jumper kuning</text><text class="mini" x="248" y="329">di posisi H</text>' : '';
  return bungkus('-8 -14 370 398', `Sambungan ESP32 ke modul relay: ${K.map((k) => `${k.dari} ke ${k.ke}`).join(', ')}`,
    `${papan(0, pakai)}<g class="pcb modul"><rect x="228" y="14" width="128" height="332" rx="10"/>${r.kanal.map((k, i) => `<rect class="kubus" x="292" y="${30 + i * 40}" width="54" height="32" rx="4"/><text class="kubus-t" x="319" y="${51 + i * 40}" text-anchor="middle">${i + 1}</text>`).join('')}${Object.entries(pin).map(([n, v]) => `<g class="kaki pakai"><circle cx="${xs}" cy="${v}" r="6"/><text x="${xs + 11}" y="${v + 4.5}">${n}</text></g>`).join('')}${jumper}</g><text class="nama" x="292" y="6" text-anchor="middle">Modul relay</text>${tumpuk(L)}`);
}

const IKON = {
  motor: '<path d="M-20-24h40l-9 19h-22z"/><rect x="-24" y="-5" width="48" height="14" rx="7"/><path d="M-15 9l6-14M-5 9l6-14M5 9l6-14M14 9l6-14"/><path d="M16 13v3M21 15v3M12 17v2"/>',
  pompa: '<circle r="19" cy="-3"/><path d="M0-14c5 6 8 9 8 14a8 8 0 01-16 0c0-5 3-8 8-14z"/>',
  kran: '<path d="M-26-4h34c8 0 13 5 13 13v4h-10v-3c0-3-2-4-5-4h-32z"/><path d="M-8-4v-9M-17-14h18"/><path d="M16 18v4"/>',
};
export function gambarBeban(r, o) {
  const K = kabelBeban(r), id = Object.fromEntries(K.map((k) => [k.id, k])), n = r.kanal.length, L = [], tinggi = 76 + n * 118;
  let isi = `<g class="kotak"><rect x="96" y="0" width="132" height="50" rx="9"/><text class="nama" x="162" y="22" text-anchor="middle">Adaptor 12 V</text><text class="nama" x="124" y="43" text-anchor="middle">+</text><text class="nama" x="200" y="43" text-anchor="middle">−</text></g><g class="pcb modul"><rect x="2" y="76" width="122" height="${n * 118 - 6}" rx="10"/>`;
  r.kanal.forEach((k, i) => {
    const y0 = 92 + i * 118, no = y0 + 28, com = no + 26, nc = com + 26, bm = no + 30;
    isi += `<rect class="kubus" x="10" y="${com - 20}" width="40" height="40" rx="4"/><text class="kubus-t" x="30" y="${com + 5}" text-anchor="middle">${i + 1}</text><rect class="terminal" x="94" y="${no - 13}" width="30" height="78" rx="3"/>${[['NO', no], ['COM', com], ['NC', nc]].map(([t, y]) => `<circle class="sekrup" cx="109" cy="${y}" r="8"/><path class="alur" d="M104 ${y}h10"/><text class="term${t === 'NC' ? ' kosong' : ''}" x="89" y="${y + 4.5}" text-anchor="end">${t}</text>`).join('')}`;
    if (!i) L.push(kabel(id['b-com1'], `M124 50V64H150V${com}H109`, 150, 88, o));
    else L.push(kabel(id[`b-com${i + 1}`], `M109 ${com - 118 + 5}H143V${com}H109`, 143, com - 118 + 40, o));
    L.push(kabel(id[`b-no${i + 1}`], `M109 ${no}H246`, 180, no, o));
    L.push(i ? kabel(id[`b-min${i + 1}`], `M326 ${bm}H347V${bm - 118}`, 347, bm - 86, o) : kabel(id['b-min1'], `M326 ${bm}H347V64H200V50`, 276, 64, o));
    const d = id[`b-dio${i + 1}`]; d.tambah = `<rect class="dioda" x="266" y="${no - 37}" width="36" height="14" rx="3"/><rect class="garis" x="271" y="${no - 37}" width="6" height="14"/>`;
    L.push(kabel(d, `M224 ${no}V${no - 30}H347`, 243, no - 30, o));
  });
  isi += '</g><g class="kotak">' + r.kanal.map((k, i) => { const no = 120 + i * 118; return `<rect x="246" y="${no - 17}" width="80" height="66" rx="9"/><g class="ik" transform="translate(286 ${no + 17})">${IKON[k.b]}</g><text class="nama" x="256" y="${no + 2}" text-anchor="middle">+</text><text class="nama" x="317" y="${no + 40}" text-anchor="middle">−</text><text class="nama" x="286" y="${no + 65}" text-anchor="middle">${BEBAN[k.b]}</text>`; }).join('') + '</g>';
  return bungkus(`-4 -4 368 ${tinggi + 6}`, 'Sambungan adaptor 12 volt, relay, motor, pompa, atau kran, dan dioda', isi + tumpuk(L));
}
export function gambarPemicu(r, o) {
  const K = kabelPemicu(r), T = [...new Set(K.map((k) => k.i))], X = 220, L = [];
  const pakai = new Set(K.map((k) => k.dari + '<')), tinggi = Math.max(346, 14 + T.length * 92);
  let isi = papan(X, pakai) + '<g class="kotak">';
  T.forEach((i, u) => {
    const y = 20 + u * 92, sensor = r.kanal[i].p === 2, P = sensor ? [['VCC', y + 13], ['OUT', y + 36], ['GND', y + 59]] : [['1', y + 22], ['2', y + 50]];
    isi += `<rect x="0" y="${y}" width="104" height="72" rx="9"/><g class="ik" transform="translate(30 ${y + 36})">${sensor ? '<path d="M-18 8a18 18 0 0136 0z"/><path d="M-10 6a10 10 0 0120 0M-22 8h44v6h-44z"/>' : '<circle r="19"/><circle class="isi" r="11"/>'}</g>${P.map(([t, v]) => `<text class="nama" x="90" y="${v + 4.500}" text-anchor="end">${t}</text>`).join('')}<text class="mini kiri" x="2" y="${y + 85}">${sensor ? 'Sensor' : 'Tombol'} relay ${i + 1}</text>`;
    K.filter((k) => k.i === i).forEach((k) => {
      const y1 = P[k.bagian][1], y2 = Y(KIRI.indexOf(k.dari)), x2 = X + 9, t = .24, b = (a, c, d, e) => a * (1 - t) ** 3 + 3 * c * t * (1 - t) ** 2 + 3 * d * t * t * (1 - t) + e * t ** 3;
      L.push(kabel(k, `M98 ${y1}C158 ${y1} 162 ${y2} ${x2} ${y2}`, b(98, 158, 162, x2), b(y1, y1, y2, y2), o));
    });
  });
  return bungkus(`-4 -14 364 ${tinggi + 26}`, `Sambungan tombol atau sensor: ${K.map((k) => `${k.dari} ke ${k.ke}`).join(', ')}`, isi + '</g>' + tumpuk(L));
}

// Gambar kecil untuk mengenali modul relay.
export function gambarModul(m) {
  const kub = (x, y, w = 24) => `<rect class="kubus" x="${x}" y="${y}" width="${w}" height="20" rx="3"/>`, pcb = (w) => `<rect x="${(96 - w) / 2}" y="4" width="${w}" height="64" rx="6"/>`;
  const isi = { jd: `${pcb(92)}${kub(12, 12, 32)}${kub(52, 12, 32)}<rect class="jumper" x="66" y="50" width="18" height="11" rx="2"/><text class="mini" x="61" y="60" text-anchor="end">JD-VCC</text>`, hl: `${pcb(60)}${kub(30, 12, 36)}<rect class="jumper" x="46" y="50" width="16" height="11" rx="2"/><text class="mini" x="42" y="60" text-anchor="end">H/L</text>`, v3: `${pcb(60)}${kub(26, 12, 44)}<text class="mini" x="48" y="27" text-anchor="middle">03VDC</text><text class="mini" x="48" y="58" text-anchor="middle">3,3 V</text>` }[m];
  return `<svg class="skema kecil" viewBox="0 0 96 72" aria-hidden="true"><g class="pcb modul">${isi}</g></svg>`;
}
