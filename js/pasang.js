// Panduan pasang relay, satu tahap tiap layar. Pilihan rakitan dan centangnya disimpan di browser ini.
import { JENIS_WARNA } from './hewan.js';
import { BEBAN, RELAY, kabelRelay, kabelBeban, kabelPemicu, gambarRelay, gambarBeban, gambarPemicu, gambarModul } from './kabel.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const KUNCI = 'jampakan-rakit', awal = () => ({ modul: 'jd', kanal: [{ b: 'motor', p: 0 }, { b: 'kran', p: 0 }], c: {} });
let R = awal();
try { const x = JSON.parse(localStorage.getItem(KUNCI)); if (x?.kanal?.length && ['jd', 'hl', 'v3'].includes(x.modul)) R = { ...R, ...x }; } catch { /* mulai dari awal */ }
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(R)); } catch { /* tetap bisa dipakai tanpa simpanan */ } };
const adaPemicu = () => R.kanal.some((k) => k.p), n = () => R.kanal.length;
// Relay yang sudah dipastikan lewat aplikasi di browser yang sama ikut dihitung.
// Tiap tahap punya warna dan maskot sendiri, supaya gampang dikenali.
const MASKOT = { pilih: 'kucing', bahan: 'hamster', program: 'burung', wifi: 'kelinci', relay: 'anjing', tes: 'ayam', verif: 'kurakura', motor: 'kambing', kalibrasi: 'bebek', pemicu: 'sapi', jadwal: 'kuda', pergi: 'domba', masalah: 'reptil' };
const sudahTes = () => { if (R.c['t-tes']) return true; try { return JSON.parse(localStorage.jampakan).alat.some((a) => a.kanal.some((c) => c.cek)); } catch { return false; } };

const cb = (id, judul, ket = '') => `<li><label><input type="checkbox" data-c="${id}" ${R.c[id] ? 'checked' : ''}><span><b>${judul}</b>${ket ? `<small>${ket}</small>` : ''}</span></label></li>`;
const cekbok = (L) => `<ul class="cekbok">${L.filter(Boolean).map((x) => cb(...x)).join('')}</ul>`;
const urut = (L) => `<ol class="urut">${L.filter(Boolean).map((x) => `<li><span>${x}</span></li>`).join('').replace(/<li><span>([\s\S]*?)\|\|([\s\S]*?)<\/span><\/li>/g, '<li><span>$1</span>$2</li>')}</ol>`;
const TINGGI = { kode: 1440, setup: 1520, cek: 1222, verif: 992, kalibrasi: 882, jadwal: 1440, beri: 1688 };
const layar = (f, alt) => `<img class="layar" src="img/panduan/${f}.webp" width="780" height="${TINGGI[f]}" alt="${alt}">`;
const soal = (L) => `<div class="soalan">${L.map(([t, j]) => `<details class="soal"><summary>${t}</summary>${j.startsWith('<') ? j : `<p>${j}</p>`}</details>`).join('')}</div>`;
const lampu = (L) => `<div class="lampu-contoh">${L.map(([k, t]) => `<div><i class="${k}"></i><span>${t}</span></div>`).join('')}</div>`;
const bagan = (jenis) => `<div class="bagan" data-bagan="${jenis}"><div class="papan-gbr"></div><div class="tahap"><div class="kini-kabel" aria-live="polite"></div><details class="kabel-daftar"><summary>Semua kabel</summary><ul class="cekbok"></ul></details></div></div>`;
const BAGAN = { relay: [kabelRelay, gambarRelay], motor: [kabelBeban, gambarBeban], pemicu: [kabelPemicu, gambarPemicu] };

const MASALAH = {
  program: [
    ['Port USB tidak muncul di daftar', 'Ganti kabelnya dulu, karena banyak kabel USB hanya untuk mengisi daya. Kalau tetap kosong, pasang driver sesuai cip USB di papanmu, CP2102 atau CH340.'],
    ['Berhenti di Connecting, atau gagal', 'Tahan tombol <b>BOOT</b> di ESP32, tekan pasang lagi, lalu lepas setelah persentasenya berjalan.'],
    ['Selesai, tapi lampu biru tidak berkedip', 'Tekan tombol <b>EN</b> sekali. Sebagian papan memang tidak punya lampu biru. Cek saja dari HP: kalau WiFi <b>JamPakan-…</b> muncul, programnya sudah jalan.'],
  ],
  wifi: [
    ['WiFi JamPakan-… tidak muncul', 'Tahan tombol <b>BOOT</b> 3 detik sampai lampu biru berkedip cepat, lalu cari lagi dari dekat.'],
    ['192.168.4.1 tidak terbuka', 'Matikan data seluler sebentar. Kalau HP bilang WiFi ini tanpa internet, pilih tetap terhubung. Ketik <b>http://192.168.4.1</b> di kolom alamat, bukan di kolom pencarian.'],
    ['Lampu biru terus berkedip pelan', 'Kata sandinya salah, atau WiFi-nya 5 GHz. ESP32 hanya bisa memakai WiFi 2,4 GHz. Tahan <b>BOOT</b> 3 detik, lalu isi ulang.'],
    ['Lampu biru menyala terus, tapi aplikasi belum terhubung', 'Kode pasangnya berbeda. Di tab <b>Alat</b>, tekan <b>Atur</b> dan salin kodenya. Lalu tahan <b>BOOT</b> 3 detik dan tempel ulang di halaman setup.'],
  ],
  tes: [
    ['Relay tidak bereaksi sama sekali', '<ul><li>Cek kabel GND dan VCC dulu, lalu kabel IN sesuai gambar.</li><li>Ikuti tulisan di papan, bukan posisinya. Papan 38 kaki urutannya berbeda.</li><li>Colok ulang tiap kabel. Kabel jumper sering longgar.</li></ul>'],
    ['Lampu relay menyala, tapi tidak ada bunyi klik', 'Kumparan relay belum dapat 5 V. Cek kabel dari <b>VIN</b> ke <b>JD-VCC</b> atau <b>DC+</b>.'],
    ['Relay menyala terus dan tidak mau mati', '<ul><li>Modul JD-VCC: jumpernya harus dicabut, dan VCC harus ke <b>3V3</b>, bukan 5 V.</li><li>Modul H/L: pindahkan jumper ke <b>H</b>. Kalau belum berhasil, cabut jumpernya dan sambungkan kaki tengahnya (COM) ke <b>3V3</b>.</li><li>Tidak punya jumper sama sekali? Ganti dengan modul yang punya JD-VCC.</li></ul>'],
    ['Relay terbalik, menyala saat seharusnya mati', 'Di aplikasi, tekan <b>Cek relay</b> lalu pilih <b>Terbalik</b>. Aplikasi membaliknya untukmu.'],
    ['ESP32 menyala ulang saat relay berbunyi', 'Adaptor USB-nya kurang kuat. Pakai yang 5 V 2 A, bukan port USB laptop.'],
  ],
  verif: [
    ['Tertulis lebih dari satu ESP32 memakai kode ini', 'Kode yang sama terpasang di dua papan, jadi relaynya menyala bersamaan. Di aplikasi, tekan <b>Tambah alat</b> untuk membuat kode baru. Lalu tahan <b>BOOT</b> 3 detik di salah satu papan dan isi kode baru itu.'],
    ['Pernah membagikan kode ke orang lain', 'Siapa pun yang punya kodenya bisa menyalakan relaymu. Buat kode baru lewat <b>Tambah alat</b>, isi di ESP32, lalu lepas alat yang lama dari aplikasi.'],
    ['Alat tidak menjawab', 'Pastikan lampu biru menyala terus dan tab Alat bertuliskan <b>Terhubung</b>, lalu ulangi.'],
  ],
  motor: [
    ['Relay berbunyi, tapi motornya diam', 'Tempelkan kabel motor langsung ke adaptor sebentar. Kalau motor tetap diam, motor atau adaptornya bermasalah. Kalau berputar, cek lagi kabel di <b>COM</b> dan <b>NO</b>.'],
    ['Motor langsung jalan begitu dicolok', 'Kabelnya masuk ke NC. Cabut adaptor, lalu pindahkan ke <b>NO</b>.'],
    ['Motor berputar terbalik', 'Cabut adaptor, lalu tukar dua kabel di motor. Garis putih dioda harus tetap di kabel yang datang dari NO.'],
    ['Adaptor 12 V mati saat relay menyala', 'Cabut segera dan cek arah dioda, garis putihnya harus di kabel plus. Kalau sudah benar, adaptornya kurang kuat.'],
    ['ESP32 menyala ulang saat motor berhenti', 'Pasang dioda di tiap motor, dan jauhkan kabel motor dari ESP32. Jangan ambil listrik ESP32 dari adaptor 12 V.'],
    ['Kran berbunyi, tapi airnya tidak keluar', 'Banyak kran solenoid butuh tekanan minimal, jadi air dari ember tidak cukup kuat. Pakai pompa, atau kran yang bisa bekerja tanpa tekanan.'],
  ],
  kalibrasi: [['Hasilnya berbeda terus', 'Isi penuh wadah pakannya, lalu jalankan beberapa kali sampai keluarnya rata. Ukur 3 kali dan pakai rata-ratanya. Pakan yang lembap sering menggumpal.']],
  pemicu: [
    ['Tombol atau sensor tidak bereaksi', 'Pemicu hanya bekerja saat jendela makannya terbuka dan cara memberinya <b>Tunggu perintah</b>. Cek juga jenis pemicunya di jadwal.'],
    ['Sensor menyala sendiri', 'Tunggu 1 menit setelah listrik menyala. Jauhkan sensor dari matahari langsung, lampu panas, dan angin kipas.'],
  ],
  jadwal: [['Jadwal otomatis tidak jalan', 'Lihat tab <b>Alat</b>. Kalau dijeda, tekan <b>Lanjutkan otomatis</b>. Kalau alat belum dapat jam, pastikan WiFi-nya punya internet. Jadwal yang baru dipasang di tengah jendela mulai jalan di jendela berikutnya.']],
};

const TAHAP = [
  { id: 'pilih', judul: 'Pilih rakitanmu', kelas: 'tanpa-cetak', isi: () => `<p>Gambar kabel dan daftar bahan di tahap berikutnya mengikuti pilihan ini. Mau lihat dulu? <a href="video.html">Tonton video cara pasangnya</a> dan coba colok kabelnya di layar.</p>
   <fieldset class="pilih"><legend>Modul relay yang dipakai</legend>${[['jd', 'Ada tulisan JD-VCC', 'Biasanya 2 atau 4 relay. Pilih ini kalau kamu belum beli.'], ['hl', 'Ada jumper H/L', 'Biasanya 1 relay, kakinya DC+, DC−, dan IN.'], ['v3', 'Modul 3,3 V', 'Di relaynya tertulis 03VDC.']].map(([v, j, k]) => `<label class="modul"><input type="radio" name="modul" value="${v}" ${R.modul === v ? 'checked' : ''}>${gambarModul(v)}<span><b>${j}</b><small>${k}</small></span></label>`).join('')}</fieldset>
   <p class="kecil redup">Hindari modul 5 V yang tidak punya jumper sama sekali. Relaynya sering tidak mau mati kalau dikendalikan ESP32.</p>
   <div class="sek"><h2>Relay menggerakkan apa?</h2>${R.kanal.map((k, i) => `<div class="rk"><h3>Relay ${i + 1}${n() > 1 && i === n() - 1 ? '<button data-hapus>Hapus</button>' : ''}</h3><div class="isian"><label for="b${i}">Yang digerakkan</label><select id="b${i}" data-b="${i}">${Object.entries(BEBAN).map(([v, t]) => `<option value="${v}" ${k.b === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div><div class="isian"><label for="p${i}">Pemicu di kandang</label><select id="p${i}" data-p="${i}">${['Tidak ada', 'Tombol', 'Sensor gerak'].map((t, v) => `<option value="${v}" ${k.p === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>`).join('')}${n() < 4 ? '<button class="tbl" data-tambah>Tambah relay</button>' : ''}</div>
   <p class="kecil redup">Pemicu di kandang boleh dikosongkan. Dari HP kamu tetap bisa memberi makan kapan saja.</p>` },

  { id: 'bahan', judul: 'Siapkan bahan', isi: () => {
    const b = (x) => R.kanal.filter((k) => k.b === x).length, t = R.kanal.filter((k) => k.p === 1).length, s = R.kanal.filter((k) => k.p === 2).length;
    const kabel = kabelRelay(R).length + kabelPemicu(R).length;
    return `<p>Centang yang sudah ada.</p><div class="duaan"><div class="sek"><h2>Untuk ESP32 dan relay</h2>${cekbok([
      ['h-esp', '1 papan ESP32 DevKit', 'Yang kakinya sudah disolder. Bukan jenis S2, S3, C3, atau C6.'],
      ['h-mod', R.modul === 'hl' ? `${n()} modul relay 1 kanal, ada jumper H/L` : R.modul === 'v3' ? `Modul relay 3,3 V, ${n()} kanal` : `Modul relay 5 V ${n() > 2 ? 4 : 2} kanal, ada JD-VCC`, R.modul === 'v3' && n() > 2 ? 'Lebih dari 2 relay 3,3 V bisa terlalu berat untuk ESP32. Pilih modul JD-VCC.' : ''],
      ['h-usb', 'Adaptor USB 5 V 2 A dan kabel USB', 'Kabelnya harus bisa mengirim data, bukan hanya mengisi daya.'],
      ['h-jmp', `${kabel} kabel jumper female-female`, 'Beli satu ikat supaya ada cadangan.'],
      t && ['h-tbl', `${t} tombol tekan`, 'Yang kembali sendiri setelah dilepas.'], s && ['h-pir', `${s} sensor gerak HC-SR501`],
      s && ['h-bb', '1 papan breadboard kecil', 'Untuk membagi kabel VIN dan GND.'], ['h-box', 'Kotak plastik tertutup', 'Supaya aman dari air, debu pakan, dan gigitan.']])}</div>
     <div class="sek"><h2>Untuk motor, pompa, atau kran</h2>${cekbok([
      b('motor') && ['h-mot', `${b('motor')} motor pakan 12 V DC`, 'Motor dengan gearbox dan ulir pendorong. Motor servo tidak bisa dipakai dengan relay.'],
      b('pompa') && ['h-pom', `${b('pompa')} pompa air 12 V DC`, 'Jangan sampai menyala tanpa air.'],
      b('kran') && ['h-krn', `${b('kran')} kran solenoid 12 V DC`, 'Pilih jenis normally closed, supaya airnya berhenti saat listrik padam. Cek tekanan minimalnya kalau airnya dari ember.'],
      ['h-12v', '1 adaptor 12 V DC', 'Jumlahkan ampere semua alat 12 V, lalu pilih adaptor yang lebih besar dari itu.'],
      ['h-jack', '1 konektor jack DC ke terminal sekrup', 'Supaya kabel adaptor tidak perlu dipotong. Ada tanda + dan −.'],
      ['h-dio', `${n()} dioda 1N4007`, 'Satu untuk tiap motor, pompa, atau kran.'],
      ['h-kbl', 'Kabel serabut 2 x 0,75 mm dan terminal sambung', 'Untuk jalur 12 V. Kabel jumper terlalu tipis.'], ['h-obg', 'Obeng kecil dan tang potong']])}</div></div>
     <p class="awas"><b>Jangan pakai listrik 220 V untuk rakitan ini.</b> Kalau alatmu memang 220 V, minta teknisi listrik yang menyambungnya.</p>`;
  } },

  { id: 'program', judul: 'Pasang program ke ESP32', masalah: 'program', isi: () => `<p>Kerjakan ini di laptop, sebelum ada kabel lain di ESP32.</p>
   ${'serial' in navigator ? '' : '<div class="kini-kabel tanpa-cetak"><p><b>Browser ini tidak bisa memasang program.</b> Buka panduan ini di laptop dengan Chrome atau Edge. Pilihan rakitanmu ikut terbawa.</p><button class="tbl utama" data-kirim>Kirim link ke laptop</button></div>'}
   ${urut(['Buka halaman ini di laptop memakai <b>Chrome</b> atau <b>Edge</b>.', 'Colokkan ESP32 ke laptop dengan kabel USB.', 'Tekan tombol ini, pilih port USB-nya, lalu tekan <b>Connect</b>. Namanya biasanya CP2102, CH340, atau USB Serial.||<esp-web-install-button class="tanpa-cetak" manifest="firmware/bin/manifest.json"><button slot="activate" class="tbl utama">Pasang program</button><span slot="unsupported" class="catatan">Tombolnya muncul di Chrome atau Edge di laptop.</span><span slot="not-allowed" class="catatan">Buka halaman ini lewat alamat https supaya bisa memasang program.</span></esp-web-install-button>', 'Pilih <b>Install Jam Pakan</b>, lalu tunggu sampai selesai. Jangan cabut kabelnya.'])}
   <p class="lolos"><span>Berhasil kalau <b>lampu biru di ESP32 berkedip cepat</b>.</span></p>` },

  { id: 'wifi', judul: 'Sambungkan ke WiFi dan HP', masalah: 'wifi', isi: () => `<p>ESP32 cukup dicolok ke adaptor USB. Relay belum perlu disambung.</p>
   ${urut([`Di HP, buka aplikasi, masuk ke tab <b>Alat</b>, lalu tekan <b>Hubungkan alat</b>. Salin kodenya dan tekan <b>Simpan alat</b>.||${layar('kode', 'Layar Hubungkan alat dengan kode pasang dan tombol Salin kode')}<a class="tbl tanpa-cetak" href="./#alat" target="_blank">Buka tab Alat</a>`,
    'Buka pengaturan WiFi di HP, lalu sambungkan ke <b>JamPakan-…</b> (tanpa kata sandi). Kalau HP bilang tidak ada internet, pilih tetap terhubung.',
    `Buka <b>http://192.168.4.1</b> di browser HP. Pilih WiFi rumah, isi kata sandinya, tempel kodenya, lalu pilih <b>${R.modul === 'hl' ? 'Aktif HIGH' : 'Aktif LOW'}</b>. Tekan <b>Simpan dan sambungkan</b>.||${layar('setup', 'Halaman Setup Jam Pakan berisi WiFi rumah, kata sandi, kode pasang, dan jenis modul relay')}`,
    'Kembalikan HP ke WiFi rumah atau data seluler, lalu buka aplikasi. Tunggu sekitar 1 menit.'])}
   <p class="lolos"><span>Berhasil kalau di tab Alat tertulis <b>Terhubung</b> dan lampu biru menyala terus.</span></p>
   <div class="sek"><h2>Arti lampu biru</h2>${lampu([['cepat', 'Kedip cepat: menunggu diatur dari HP'], ['pelan', 'Kedip pelan: sedang mencari internet'], ['', 'Menyala terus: sudah terhubung']])}</div>
   <p class="kecil redup">Mau ganti WiFi? Tahan tombol BOOT di ESP32 selama 3 detik, lalu ulangi dari langkah 2.</p>` },

  { id: 'relay', judul: 'Sambungkan ESP32 ke relay', masalah: 'tes', isi: () => `<p class="awas"><b>Cabut dulu kabel USB dari ESP32.</b> Pasang kabel hanya saat semua listrik mati.</p>
   ${cekbok([R.modul === 'jd' && ['r-jumper', 'Cabut jumper di JD-VCC', 'Tutup plastik kecil yang menghubungkan kaki VCC dan JD-VCC. Simpan, jangan dibuang.'], R.modul === 'hl' && ['r-jumper', 'Pindahkan jumper ke posisi H', 'Jumper kuning di dekat tulisan H dan L. Lakukan di semua modul.'], ['r-usb', 'Kabel USB sudah dicabut']])}
   <p>Pasang satu per satu sesuai gambar. <b>Ikuti tulisan di papan</b>, karena urutan kaki papanmu bisa berbeda. D${RELAY[0]} kadang ditulis ${RELAY[0]} atau IO${RELAY[0]}.${R.modul === 'hl' && n() > 1 ? ' DC+ dan DC− disambung ke semua modul.' : ''}</p>${bagan('relay')}
   <p class="lolos"><span>Colokkan lagi USB-nya. Dalam 1 menit lampu biru <b>menyala terus</b>, dan belum ada relay yang berbunyi klik berulang.</span></p>` },

  { id: 'tes', judul: 'Tes relay tanpa motor', masalah: 'tes', isi: () => `<p>Tahap ini memastikan relay benar-benar mati saat seharusnya mati. Kalau terbalik dan motornya sudah terpasang, pakan akan keluar terus.</p>
   ${urut(['Buka aplikasi, masuk ke tab <b>Alat</b>, lalu tekan <b>Cek relay</b>.', `Tekan <b>Nyalakan 2 detik</b>, lihat lampu kecil di modul relay, lalu pilih jawaban yang sesuai.||${layar('cek', 'Layar Cek relay dengan tombol Nyalakan 2 detik dan empat pilihan jawaban')}`, 'Kalau jawabannya <b>Terbalik</b>, aplikasi langsung membetulkannya. Ulangi tesnya sekali.', n() > 1 && `Ulangi untuk relay ${R.kanal.map((_, i) => i + 1).slice(1).join(', ')}.`])}
   <a class="tbl utama tanpa-cetak" href="./#alat">Buka tab Alat</a>
   <p class="lolos"><span>Berhasil kalau tiap relay <b>bunyi klik, menyala 2 detik, lalu mati</b>.</span></p>` },

  { id: 'verif', judul: 'Pastikan relay hanya milikmu', masalah: 'verif', isi: () => `<p>Aplikasi ini dipakai banyak orang lewat server yang sama. Tes ini membuktikan bahwa relaymu hanya menurut pada kodemu.</p>
   ${urut(['Di tab <b>Alat</b>, tekan <b>Verifikasi</b>. Relay tidak akan menyala selama tes ini.', `Tunggu sekitar 10 detik sampai semua baris tercentang.||${layar('verif', 'Layar Verifikasi relay dengan empat baris yang sudah tercentang')}`])}
   <p class="lolos"><span>Berhasil kalau tertulis <b>Aman</b>, dan kartu alat bertuliskan <b>Relay ini hanya milikmu</b>.</span></p>
   <div class="sek"><h2>Kenapa tidak bertabrakan?</h2><ul class="poin"><li><b>Alamatnya beda.</b> Tiap alat punya kode acak 32 huruf dan angka. Kalaupun ada sejuta alat, peluang dua alat punya alamat yang sama hanya sekitar 1 banding 2,3 juta.</li><li><b>Kuncinya beda.</b> Perintah dikunci dengan kode itu. Kalau alamatnya kebetulan sama pun, ESP32-mu tidak bisa membaca perintah orang lain, jadi relaynya tidak bergerak.</li><li><b>Perintah lama tidak berlaku.</b> Rekaman perintahmu yang dikirim ulang orang lain ditolak.</li></ul></div>
   <p class="awas"><b>Jaga kode pasangmu seperti kunci rumah.</b> Siapa pun yang punya kodenya bisa menyalakan relaymu. Satu kode juga hanya untuk satu ESP32.</p>` },

  { id: 'motor', judul: `Sambungkan motor, pompa, atau kran`, masalah: 'motor', isi: () => `${sudahTes() ? '' : '<p class="awas tanpa-cetak"><b>Relaynya belum dites.</b> Selesaikan <a href="#tes">tes relay</a> dulu, supaya pakan atau air tidak keluar terus.</p>'}
   <p class="awas"><b>Cabut adaptor 12 V dan kabel USB ESP32.</b> Pasang kabel hanya saat semua listrik mati.</p>
   <p>Listrik 12 V masuk ke COM, keluar dari NO, lalu ke motor. Relay bekerja seperti saklar di kabel plus.</p>${bagan('motor')}
   ${cekbok([['m-dio', 'Garis putih semua dioda ada di kabel plus'], ['m-seku', 'Semua sekrup terminal sudah kencang', 'Tarik pelan tiap kabel, tidak boleh lepas.'], ['m-serabut', 'Tidak ada serabut kabel yang menyentuh kabel sebelahnya']])}
   ${urut(['Colokkan USB ESP32 dulu, tunggu lampu birunya menyala terus.', 'Baru colokkan adaptor 12 V. Motor, pompa, dan kran harus tetap diam.', 'Di tab <b>Alat</b>, tekan <b>Tes</b> di tiap relay.'])}
   <p class="lolos"><span>Berhasil kalau tiap alat <b>jalan 2 detik lalu berhenti sendiri</b>.</span></p>` },

  { id: 'kalibrasi', judul: 'Ukur takarannya', masalah: 'kalibrasi', isi: () => `<p>Dari ukuran ini aplikasi menghitung sendiri berapa lama relay menyala untuk porsi dan jumlah hewanmu.</p>
   ${urut(['Isi wadah pakan atau air sampai penuh, lalu tekan <b>Tes</b> beberapa kali sampai keluarnya rata.', 'Taruh wadah kosong di bawah keluarannya, lalu tekan <b>Kalibrasi</b> di relay itu.', `Tekan <b>Nyalakan 5 detik</b>, timbang hasilnya, lalu isi angkanya. Untuk air, 1 ml sama dengan 1 gram.||${layar('kalibrasi', 'Layar kalibrasi relay: nyalakan 5 detik, lalu isi hasil timbangan')}`, n() > 1 && 'Ulangi untuk relay lainnya.'])}
   <p class="catatan"><b>Contoh:</b> keluar 50 g dalam 5 detik, berarti 10 g per detik. Untuk 3 kucing yang masing-masing makan 30 g, relay menyala 9 detik.</p>` },

  { id: 'pemicu', judul: 'Pasang tombol atau sensor', masalah: 'pemicu', bila: adaPemicu, isi: () => `<p class="awas"><b>Cabut adaptor 12 V dan kabel USB ESP32 dulu.</b></p>
   <p>Dengan pemicu di kandang, pakan keluar saat tombolnya ditekan atau saat hewannya mendekat. Batas berapa kali dan jaraknya diatur di jadwal.</p>${bagan('pemicu')}
   ${R.kanal.some((k) => k.p === 2) ? '<p class="catatan">Pasang jumper sensor di posisi <b>H</b>. Tunggu 1 menit setelah listrik menyala, karena sensornya perlu waktu untuk siap.</p>' : ''}
   ${urut(['Di aplikasi, buka tab <b>Hewan</b> dan tekan jadwal yang memakai relay itu.', 'Pilih <b>Tunggu perintah</b>, lalu isi <b>Pemicu tambahan di alat</b>.', 'Isi paling banyak berapa kali dan jarak minimalnya, supaya hewan tidak makan berlebihan.'])}` },

  { id: 'jadwal', judul: 'Pasangkan relay ke jadwal', masalah: 'jadwal', isi: () => `${urut([`Di tab <b>Alat</b>, tekan <b>Pasang ke jadwal</b>, lalu pilih hewan dan makan atau minum.||${layar('jadwal', 'Layar Pasang relay ke jadwal dengan pilihan hewan dan cara memberi')}`, `Pilih cara memberinya.||<ul class="poin"><li><b>Tunggu perintah:</b> HP mengingatkan, relay baru menyala setelah kamu tekan <b>Beri makan</b>.</li><li><b>Otomatis:</b> relay menyala sendiri saat jendelanya dibuka, walaupun HP mati.</li></ul>`, 'Tekan <b>Simpan</b>. Jadwalnya dikirim ke ESP32 dan disimpan di sana.', `Coba dari tab <b>Hari ini</b>: tekan <b>Beri makan</b> dan lihat relaynya menyala.||${layar('beri', 'Tab Hari ini saat relay sedang menyala, dengan tombol Hentikan')}`])}
   <a class="tbl utama tanpa-cetak" href="./#alat">Buka tab Alat</a>
   <p class="catatan">Mau berulang tiap jam atau menyala terus selama jendela dibuka? Buka tab <b>Hewan</b>, tekan jadwalnya, lalu pilih <b>Otomatis terus</b>.</p>
   <p class="lolos"><span>Selesai. Sekarang HP bisa memerintah relay dari mana saja, selama HP dan ESP32 punya internet.</span></p>` },

  { id: 'pergi', judul: 'Sebelum hewan ditinggal', isi: () => `<p>Centang semuanya sebelum mengandalkan alat ini tanpa diawasi.</p>${cekbok([
    ['g-coba', 'Sudah dicoba otomatis beberapa hari selagi kamu di rumah'], ['g-padam', 'Sudah dicoba cabut listrik 1 menit', 'Setelah dicolok lagi, lampu biru menyala terus dan jadwalnya masih ada.'], ['g-stop', 'Sudah dicoba tombol Hentikan semua relay'],
    ['g-kotak', 'ESP32, relay, dan adaptor ada di kotak tertutup', 'Jauh dari air dan pakan.'], ['g-kabel', 'Kabel tidak bisa digigit hewan'], R.kanal.some((k) => k.b !== 'motor') && ['g-air', 'Air yang meluap tidak mengenai alat', 'Pelampung di bak minum lebih aman daripada hanya mengandalkan waktu.'],
    ['g-orang', 'Ada orang yang bisa mengecek', 'Aplikasi tahu relaynya menyala, tapi tidak tahu kalau pakannya habis atau macet.']])}
   <p class="catatan">Kalau listrik padam lalu menyala tanpa internet, ESP32 belum tahu jam berapa. Jadwalnya menunggu sampai internet kembali.</p>
   <div class="baris tanpa-cetak"><button class="tbl" data-cetak>Cetak atau simpan PDF</button><button class="tbl polos" data-ulang>Kosongkan semua centang</button></div>` },

  { id: 'masalah', judul: 'Masalah yang sering terjadi', isi: () => [['program', 'Pasang program'], ['wifi', 'WiFi dan aplikasi'], ['tes', 'Relay'], ['motor', 'Motor, pompa, dan kran'], ['kalibrasi', 'Takaran'], ['pemicu', 'Tombol dan sensor'], ['jadwal', 'Jadwal']].map(([k, j]) => `<div class="sek"><h2>${j}</h2>${soal(MASALAH[k])}</div>`).join('') },
];
const tampil = () => TAHAP.filter((t) => !t.bila || t.bila());
let kini = 'pilih';

// ---------- bagan kabel ----------
const pilihan = {}; // kabel yang ditekan pengguna
function gambarBagan(jenis, fokus) {
  const w = $(`[data-bagan=${jenis}]`); if (!w) return;
  const [data, gambar] = BAGAN[jenis], K = data(R), sudah = new Set(K.filter((k) => R.c['k-' + k.id]).map((k) => k.id));
  const k = K.find((x) => x.id === pilihan[jenis]) || K.find((x) => !sudah.has(x.id));
  $('.papan-gbr', w).innerHTML = gambar(R, { aktif: k?.id, sudah, semua: mencetak });
  $('.kini-kabel', w).innerHTML = k ? `<p class="redup">Kabel ${k.no} dari ${K.length}</p><div class="dari" style="--w:${k.warna}"><span>${k.dari}</span>${k.dioda ? 'di' : 'ke'}<span>${k.ke}</span></div><p>${k.ket}</p><div class="baris"><button class="tbl utama" data-pasang="${k.id}">${sudah.has(k.id) ? 'Kabel berikutnya' : 'Sudah terpasang'}</button>${sudah.size ? '<button class="tbl polos" data-balik>Kabel sebelumnya</button>' : ''}</div>`
    : `<p><b>Semua ${K.length} kabel sudah terpasang.</b> Cocokkan sekali lagi dengan gambarnya sebelum mencolok listrik.</p><div class="baris"><button class="tbl" data-balik>Kabel sebelumnya</button><button class="tbl polos" data-kosong>Ulangi dari awal</button></div>`;
  $('.kabel-daftar .cekbok', w).innerHTML = K.map((x) => `<li><label><input type="checkbox" data-c="k-${x.id}" ${sudah.has(x.id) ? 'checked' : ''}><i class="no" style="--w:${x.warna}">${x.no}</i><span><b>${x.dari} ${x.dioda ? 'di' : 'ke'} ${x.ke}</b><small>${x.ket}</small></span></label></li>`).join('');
  if (fokus) $('.kini-kabel .tbl', w)?.focus({ preventScroll: true });
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button,[data-kabel]'), w = e.target.closest('[data-bagan]'); if (!b) return;
  if (w) {
    const j = w.dataset.bagan, K = BAGAN[j][0](R), ini = $('[data-pasang]', w)?.dataset.pasang;
    if (b.dataset.kabel) pilihan[j] = b.dataset.kabel;
    else if (b.dataset.pasang) { const i = K.findIndex((k) => k.id === ini), lama = R.c['k-' + ini]; R.c['k-' + ini] = true; pilihan[j] = lama ? K[i + 1]?.id : null; }
    else if ('balik' in b.dataset) { const i = ini ? K.findIndex((k) => k.id === ini) : K.length; pilihan[j] = K[Math.max(0, i - 1)].id; }
    else if ('kosong' in b.dataset) { K.forEach((k) => { delete R.c['k-' + k.id]; }); pilihan[j] = null; }
    else return;
    simpan(); return gambarBagan(j, !b.dataset.kabel);
  }
  const d = b.dataset;
  if ('tambah' in d) { R.kanal.push({ b: 'motor', p: 0 }); ubah(); $(`#b${n() - 1}`)?.focus(); }
  if ('hapus' in d) { R.kanal.pop(); ubah(); }
  if ('cetak' in d) print();
  if ('ulang' in d) { R.c = {}; simpan(); susun(); pergi('pilih'); }
  if ('kirim' in d) {
    const url = location.href.split('#')[0] + `#program~${R.modul}~${R.kanal.map((k) => k.b[0] + k.p).join('')}`;
    if (navigator.share) return navigator.share({ title: 'Panduan pasang relay Jam Pakan', url }).catch(() => {});
    try { await navigator.clipboard.writeText(url); b.textContent = 'Link tersalin'; } catch { b.insertAdjacentHTML('afterend', '<p class="kode"></p>'); b.nextElementSibling.textContent = url; }
  }
});
document.addEventListener('change', (e) => {
  const t = e.target, d = t.dataset;
  if (d.c) { if (t.checked) R.c[d.c] = true; else delete R.c[d.c]; simpan(); const w = t.closest('[data-bagan]'); if (w) { const j = w.dataset.bagan; pilihan[j] = null; gambarBagan(j); $(`[data-c="${d.c}"]`, w)?.focus({ preventScroll: true }); } }
  if (t.name === 'modul') { R.modul = t.value; for (const k of Object.keys(R.c)) if (/^(k-)?r-/.test(k)) delete R.c[k]; ubah(); $(`[name=modul][value=${t.value}]`).focus(); }
  if (d.b) { R.kanal[d.b].b = t.value; ubah(); $(`#b${d.b}`).focus(); }
  if (d.p) { R.kanal[d.p].p = Number(t.value); ubah(); $(`#p${d.p}`).focus(); }
});

// ---------- tahap ----------
function susun() {
  const lebar = matchMedia('(min-width:920px)').matches;
  $('#main').innerHTML = `<div class="hanya-cetak" hidden><h1>Panduan pasang relay Jam Pakan</h1><p>${n()} relay: ${R.kanal.map((k, i) => `relay ${i + 1} untuk ${BEBAN[k.b].toLowerCase()}${k.p ? ` dengan ${['', 'tombol', 'sensor gerak'][k.p]}` : ''}`).join(', ')}.</p></div>` + tampil().map((t, i) => `<section class="tahap ${t.kelas || ''}" id="t-${t.id}" ${t.id === kini ? '' : 'hidden'}><header style="--c:${JENIS_WARNA[MASKOT[t.id]]}"><div>${t.id === 'masalah' ? '' : `<b>Tahap ${i + 1}</b>`}<h1 tabindex="-1">${t.judul}</h1></div><img src="img/lepas/${MASKOT[t.id]}.svg" alt=""></header>${t.isi()}${t.masalah ? `<div class="sek tanpa-cetak"><h2>Kalau belum berhasil</h2>${soal(MASALAH[t.masalah])}</div>` : ''}</section>`).join('');
  $$('.kabel-daftar').forEach((d) => { d.open = lebar; });
  Object.keys(BAGAN).forEach((j) => gambarBagan(j));
}
function ubah() { simpan(); const y = scrollY; susun(); jalur(); scrollTo(0, y); }
function jalur() {
  const T = tampil(), i = T.findIndex((t) => t.id === kini), N = T.length - 1, bantu = kini === 'masalah';
  $('#ke').textContent = bantu ? T[i].judul : `Tahap ${i + 1} dari ${N}`;
  $('#isi').innerHTML = T.map((t, k) => `<li class="${R.c['t-' + t.id] ? 'sudah' : ''}" ${k === i ? 'aria-current="step"' : ''}><a href="#${t.id}"><b>${t.id === 'masalah' ? '?' : k + 1}</b>${t.judul}</a></li>`).join('');
  $('#maju').style.setProperty('--p', `${bantu ? 100 : ((i + 1) / N) * 100}%`);
  $('#mundur').textContent = bantu ? 'Kembali ke panduan' : 'Kembali'; $('#mundur').style.visibility = i ? '' : 'hidden';
  $('#lanjut').hidden = bantu; $('#lanjut').textContent = i === N - 1 ? 'Selesai, buka aplikasi' : 'Lanjut';
  document.title = `${T[i].judul}, panduan pasang relay Jam Pakan`;
}
let sebelum = 'pilih';
function pergi(id) { if (location.hash.slice(1) === id) buka(); else location.hash = id; }
function buka(pertama) {
  const [id, modul, kanal] = decodeURIComponent(location.hash.slice(1)).split('~');
  if (['jd', 'hl', 'v3'].includes(modul) && /^([mpk][0-2]){1,4}$/.test(kanal || '')) { R.modul = modul; R.kanal = kanal.match(/../g).map((x) => ({ b: { m: 'motor', p: 'pompa', k: 'kran' }[x[0]], p: Number(x[1]) })); simpan(); history.replaceState(null, '', '#' + id); }
  if (kini !== 'masalah') sebelum = kini;
  kini = tampil().some((t) => t.id === id) ? id : pertama && !id && R.kini && tampil().some((t) => t.id === R.kini) ? R.kini : id ? 'pilih' : 'pilih';
  if (kini !== 'masalah') R.kini = kini;
  simpan(); susun(); jalur(); $('#daftar').open = false; scrollTo(0, 0);
  if (!pertama) $(`#t-${kini} h1`).focus({ preventScroll: true });
  if (kini === 'program' && !customElements.get('esp-web-install-button')) import('../lib/esp-web-tools/install-button.js').catch(() => $('esp-web-install-button')?.insertAdjacentHTML('afterend', '<p class="catatan">Tombol pasang gagal dimuat. Cek internet, lalu muat ulang halaman ini.</p>'));
}
$('#lanjut').onclick = () => { const T = tampil(), i = T.findIndex((t) => t.id === kini); R.c['t-' + kini] = true; simpan(); if (i >= T.length - 2) location.href = './#alat'; else pergi(T[i + 1].id); };
$('#mundur').onclick = () => { const T = tampil(), i = T.findIndex((t) => t.id === kini); pergi(kini === 'masalah' ? sebelum : T[Math.max(0, i - 1)].id); };
addEventListener('hashchange', () => buka());

// ---------- cetak ----------
let mencetak = false, terbuka = [];
addEventListener('beforeprint', () => { mencetak = true; terbuka = $$('details').filter((d) => !d.open); terbuka.forEach((d) => { d.open = true; }); $('.hanya-cetak').hidden = false; Object.keys(BAGAN).forEach((j) => gambarBagan(j)); });
addEventListener('afterprint', () => { mencetak = false; terbuka.forEach((d) => { d.open = false; }); $('.hanya-cetak').hidden = true; Object.keys(BAGAN).forEach((j) => gambarBagan(j)); });

buka(true);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
// Tahun di kredit ikut tahun berjalan.
for (const e of document.querySelectorAll('.kredit .thn')) e.textContent = Math.max(2026, new Date().getFullYear());
