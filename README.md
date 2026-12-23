# Jam Pakan

Aplikasi web untuk mengatur makan, minum, dan vaksin hewan peliharaan atau ternak. Pengingatnya muncul di HP lengkap dengan gambar hewannya, dan pakannya bisa dikeluarkan lewat relay dari perintah HP atau otomatis sesuai jadwal.

Aplikasi: `https://claulat11-lab.github.io/jam-pakan/`
Cara merakit alat: `https://claulat11-lab.github.io/jam-pakan/pasang.html`
Video interaktif: `https://claulat11-lab.github.io/jam-pakan/video.html`

## Yang bisa dilakukan

- **Hewan.** Pilih jenis (15 pilihan) dan jumlahnya. Boleh lebih dari satu jenis, masing-masing dengan gambar, porsi, dan jadwal sendiri.
- **Jendela makan dan minum.** Tiap jadwal punya jam dibuka, jam ditutup, dan hari. Boleh melewati tengah malam.
- **Cara memberi.** *Tunggu perintah*: HP mengingatkan, relay jalan setelah tombol ditekan (bisa ditambah tombol atau sensor gerak di alat). *Otomatis terus*: relay jalan sendiri selama jendela dibuka, sekali, berulang, atau menyala terus.
- **Vaksin.** Jadwal berikutnya, riwayat, dan pengulangan. Contoh vaksin per jenis hanya patokan, jadwal pastinya dari dokter hewan atau dinas.
- **Dokter hewan terdekat.** 1.148 tempat di Indonesia. Datanya ikut di dalam aplikasi, jadi lokasi pengguna tidak dikirim ke layanan lain. Gambar petanya tetap diambil dari OpenStreetMap.
- **Pengingat.** Di dalam aplikasi, lewat [ntfy](https://ntfy.sh) saat aplikasi tertutup, atau lewat kalender HP.

Tidak ada akun dan tidak ada server sendiri. Data tersimpan di browser masing-masing pengguna.

## Cara kerja alat

```
HP  --(MQTT, terkunci AES-256)-->  perantara umum  -->  ESP32  -->  relay  -->  motor atau kran
```

- Jadwal disimpan di ESP32, jadi tetap jalan walaupun HP mati atau internet putus. Jamnya diambil dari internet saat alat menyala.
- Pengaman: relay mati saat alat baru menyala, sekali jalan paling lama 10 menit, tidak memberi dua kali setelah listrik padam, dan ada tombol berhenti yang juga menjeda jadwal otomatis.
- Bisa memakai server MQTT sendiri. Isi alamatnya di aplikasi dan di halaman setup alat.

## Relay tidak bertabrakan dengan pengguna lain

Semua pengguna memakai perantara umum yang sama (EMQX dan HiveMQ), jadi tiap alat dipisahkan dua lapis:

1. **Alamat sendiri.** Aplikasi membuat kode pasang acak 32 karakter untuk tiap alat. Dua belas karakter pertamanya menjadi alamat alat. Dengan sejuta alat, peluang ada dua alamat yang sama sekitar 1 banding 2,3 juta.
2. **Kunci sendiri.** Perintah dan jadwal dikunci AES-256-GCM dengan kunci dari seluruh kode. Kalau alamatnya kebetulan sama pun, ESP32 menolak perintah yang kuncinya berbeda. Perintah basi atau yang diputar ulang juga ditolak. Perantara hanya melihat data acak.

Pengguna bisa membuktikannya sendiri dari tab **Alat**, tombol **Verifikasi**. Tesnya mengirim sapaan dengan kunci asing ke alamat alat itu dan memastikan alatnya diam, tanpa menyalakan relay. Aplikasi juga memperingatkan kalau satu kode dipakai dua ESP32, atau satu relay dipakai dua hewan.

| Tes | Hasil |
|---|---|
| 60 alat di satu server, 240 perintah, tiap perintah dikirim ke semua alat (`uji/uji_inti.cpp`) | 240 relay yang benar menyala, 0 relay lain |
| Dua kode dengan alamat yang sengaja disamakan | Tidak bisa saling memerintah |
| 2 juta kode dibuat dengan cara yang sama seperti aplikasi (`uji/uji_unik.mjs`) | 0 alamat kembar |

Batasnya: siapa pun yang punya kode pasang bisa memerintah relaynya. Jangan bagikan kode ke orang yang tidak dipercaya, dan pakai satu kode hanya untuk satu ESP32.

## Isi folder

| Folder | Isi |
|---|---|
| `js/` | Aplikasi. `waktu.js` menghitung jendela, `alat.js` berbicara dengan alat, `pengingat.js` mengurus ntfy dan kalender, `pemandangan.js` menggambar kandang |
| `pasang.html` | Panduan pasang relay. Gambar kabelnya dibuat `js/kabel.js` |
| `video.html`, `video/` | Video interaktif. `adegan.js` menggambar ceritanya, `pemutar.js` mengatur suara dan langkah yang bisa dicoba. Kabelnya dibaca dari `js/kabel.js`, sama seperti panduan |
| `firmware/JamPakan/` | Firmware ESP32. `inti.h` berisi jadwal dan pengaman relay |
| `firmware/bin/` | Firmware siap pasang yang dipakai `pasang.html` |
| `uji/` | Tes inti firmware (`uji/jalankan.sh`), tes panduan kabel dan video (`uji/uji_panduan.mjs`), tes kode kembar (`uji/uji_unik.mjs`), dan alat tiruan untuk mencoba tanpa ESP32 |
| `data/dokter.json` | Daftar dokter hewan |

Kalau isi aplikasi diubah, naikkan angka pada `NAMA` di `sw.js`.

## Mengompilasi firmware sendiri

Tidak wajib, karena `pasang.html` sudah menyediakan yang siap pakai. Di Arduino IDE, pasang paket papan **esp32** versi 3.3.13, pilih **ESP32 Dev Module**, **Flash Mode: DIO**, dan **Partition Scheme: Minimal SPIFFS**, lalu buka `firmware/JamPakan/JamPakan.ino`. Tidak perlu library tambahan.

## Menyalakan web (GitHub Pages)

1. Buka **Settings**, lalu **Pages**.
2. Pada **Source** pilih **Deploy from a branch**, branch **main**, folder **/ (root)**, lalu simpan.

## Status uji

Sudah diuji: inti firmware (55 tes, di PC dan di emulator ESP32), kecocokan nomor kaki di panduan dengan firmware, serta alur HP ke relay di peramban, termasuk dua pengguna di satu server, lewat server MQTT lokal dan alat tiruan yang menjalankan inti firmware yang sama.

Belum diuji: ESP32, relay, dan WiFi sungguhan, pemasangan lewat USB, perantara MQTT umum, ntfy.sh, serta HP fisik. Coba dulu tanpa beban, lalu awasi beberapa hari sebelum hewan ditinggal.

## Sumber data dan komponen

- Dokter hewan: [Overture Maps Foundation](https://overturemaps.org), rilis 2026-12-16 (CDLA Permissive 2.0 dan Apache 2.0), sudah disaring dan diringkas. Bisa ada tempat yang sudah tutup atau nomor yang berganti.
- Peta: © kontributor [OpenStreetMap](https://www.openstreetmap.org/copyright).
- Narasi video: suara komputer dari [Supertonic 3](https://huggingface.co/supertone-oss-archive/supertonic-3) buatan Supertone (OpenRAIL-M). Musik dan efek suaranya dibuat sendiri dengan kode.
- [Leaflet](https://leafletjs.com), [Eclipse Paho](https://eclipse.dev/paho/), [ESP Web Tools](https://esphome.github.io/esp-web-tools/), [ArduinoJson](https://arduinojson.org), serta huruf [Barlow](https://github.com/jpt/barlow) dan [Fredoka](https://github.com/hafontia/Fredoka-One) (SIL Open Font License).
