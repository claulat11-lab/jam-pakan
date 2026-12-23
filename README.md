# Jam Pakan

Aplikasi web untuk mengatur makan, minum, dan vaksin hewan peliharaan atau ternak. Pengingatnya muncul di HP lengkap dengan gambar hewannya, dan pakannya bisa dikeluarkan lewat relay dari perintah HP atau otomatis sesuai jadwal.

Aplikasi: `https://claulat11-lab.github.io/jam-pakan/`
Cara merakit alat: `https://claulat11-lab.github.io/jam-pakan/pasang.html`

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
- Perintah dan jadwal dikunci dengan kode pasang yang hanya ada di HP dan alat. Perantara umum (EMQX dan HiveMQ) hanya melihat data acak. Perintah palsu, basi, atau diputar ulang ditolak.
- Pengaman: relay mati saat alat baru menyala, sekali jalan paling lama 10 menit, tidak memberi dua kali setelah listrik padam, dan ada tombol berhenti yang juga menjeda jadwal otomatis.
- Bisa memakai server MQTT sendiri. Isi alamatnya di aplikasi dan di halaman setup alat.

## Isi folder

| Folder | Isi |
|---|---|
| `js/` | Aplikasi. `waktu.js` menghitung jendela, `alat.js` berbicara dengan alat, `pengingat.js` mengurus ntfy dan kalender |
| `firmware/JamPakan/` | Firmware ESP32. `inti.h` berisi jadwal dan pengaman relay |
| `firmware/bin/` | Firmware siap pasang yang dipakai `pasang.html` |
| `uji/` | Tes inti firmware (`uji/jalankan.sh`) dan alat tiruan untuk mencoba tanpa ESP32 |
| `data/dokter.json` | Daftar dokter hewan |

Kalau isi aplikasi diubah, naikkan angka pada `NAMA` di `sw.js`.

## Mengompilasi firmware sendiri

Tidak wajib, karena `pasang.html` sudah menyediakan yang siap pakai. Di Arduino IDE, pasang paket papan **esp32** versi 3.3.13, pilih **ESP32 Dev Module**, **Flash Mode: DIO**, dan **Partition Scheme: Minimal SPIFFS**, lalu buka `firmware/JamPakan/JamPakan.ino`. Tidak perlu library tambahan.

## Menyalakan web (GitHub Pages)

1. Buka **Settings**, lalu **Pages**.
2. Pada **Source** pilih **Deploy from a branch**, branch **main**, folder **/ (root)**, lalu simpan.

## Status uji

Sudah diuji: inti firmware (50 tes, di PC dan di emulator ESP32), serta alur HP ke relay di peramban lewat server MQTT lokal dan alat tiruan yang menjalankan inti firmware yang sama.

Belum diuji: ESP32, relay, dan WiFi sungguhan, pemasangan lewat USB, perantara MQTT umum, ntfy.sh, serta HP fisik. Coba dulu tanpa beban, lalu awasi beberapa hari sebelum hewan ditinggal.

## Sumber data dan komponen

- Dokter hewan: [Overture Maps Foundation](https://overturemaps.org), rilis 2026-12-16 (CDLA Permissive 2.0 dan Apache 2.0), sudah disaring dan diringkas. Bisa ada tempat yang sudah tutup atau nomor yang berganti.
- Peta: © kontributor [OpenStreetMap](https://www.openstreetmap.org/copyright).
- [Leaflet](https://leafletjs.com), [Eclipse Paho](https://eclipse.dev/paho/), [ESP Web Tools](https://esphome.github.io/esp-web-tools/), [ArduinoJson](https://arduinojson.org), dan huruf [Barlow](https://github.com/jpt/barlow).
