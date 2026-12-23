// Inti Jam Pakan: jadwal, perintah, dan pengaman relay.
// Sengaja tidak memakai fungsi khusus ESP32, supaya logika yang sama persis
// bisa diuji di komputer (lihat folder uji/).
#pragma once
#include <stdint.h>
#include <string.h>
#include <string>
#include <vector>
#include "ArduinoJson.h"
#include "mbedtls/gcm.h"
#include "mbedtls/sha256.h"

namespace pakan {

static const char *const VERSI = "1.1.0";
static const int JML_KANAL = 4;
static const int MAKS_JADWAL = 32;
static const uint32_t MAKS_NYALA_MS = 10UL * 60UL * 1000UL;  // pengaman: sekali jalan paling lama 10 menit
static const uint32_t MIN_NYALA_MS = 200;
static const int64_t TOLERANSI_WAKTU = 120;  // detik
static const int64_t WAKTU_SAH = 1700000000;

struct Catatan {        // disimpan permanen per jadwal, supaya tidak memberi makan dua kali setelah listrik padam
  uint32_t terakhir;    // kapan terakhir jalan (epoch)
  uint32_t jendela;     // jendela mana yang sedang dihitung (epoch pembukaan)
  uint32_t diingatkan;  // jendela yang pengingatnya sudah dikirim
  uint32_t terlewat;    // jendela yang peringatan "belum diberi"-nya sudah dikirim
  uint16_t jumlah;      // sudah berapa kali diberi dalam jendela itu
  uint16_t cadangan;
};

struct Kabar {          // notifikasi ke HP
  std::string judul, isi, hewan, klik;
  int prioritas = 3;
};

struct Mesin {          // yang harus disediakan perangkat (ESP32 atau komputer penguji)
  virtual void relay(int kanal, bool nyala) = 0;
  virtual void kirim(const char *cabang, const uint8_t *data, size_t n, bool simpan) = 0;
  virtual void kabari(const Kabar &k, const std::string &server, const std::string &topik) = 0;
  virtual bool bacaSetelan(std::string &json) = 0;
  virtual bool simpanSetelan(const std::string &json) = 0;
  virtual bool bacaCatatan(const char *id, Catatan &c) = 0;
  virtual void simpanCatatan(const char *id, const Catatan &c) = 0;
  virtual void hapusCatatan(const char *id) = 0;
  virtual void acak(uint8_t *buf, size_t n) = 0;
  virtual int64_t epoch() = 0;      // detik UTC, 0 kalau jam belum sinkron
  virtual uint32_t milis() = 0;
  virtual int sinyal() { return 0; }
  virtual void balikRelay(bool) {}  // modul relay aktif LOW atau HIGH
  virtual bool relayTerbalik() { return true; }
  virtual std::string perangkat() { return ""; }  // penanda papan, supaya dua alat berkode sama ketahuan
  virtual ~Mesin() {}
};

struct Jadwal {
  char id[13] = {0};
  std::string grup, nama, hewan;
  char jenis = 'm';        // m = makan, a = minum (air)
  int8_t kanal = 0;        // 1..4, 0 = tidak memakai relay
  uint16_t mulai = 0, selesai = 0;  // menit dalam hari
  uint8_t hari = 127;      // bit 0 = Minggu ... bit 6 = Sabtu
  bool kontinu = false;    // true = jalan sendiri sepanjang jendela, false = menunggu pemicu
  uint32_t ms = 3000;      // lama relay menyala sekali jalan
  uint16_t tiap = 0;       // kontinu: ulangi tiap sekian menit, 0 = menyala terus selama jendela
  uint8_t maks = 1;        // pemicu alat: paling banyak berapa kali per jendela
  uint16_t jeda = 5;       // pemicu alat: jarak minimal (menit)
  uint8_t pemicu = 0;      // 0 = hanya HP, 1 = HP + tombol, 2 = HP + sensor gerak
  bool ingat = true;
  Catatan cat = {};
  uint16_t durasi() const { uint16_t d = (selesai + 1440 - mulai) % 1440; return d ? d : 1440; }
};

struct Antre { std::string id; int8_t kanal; uint32_t ms; char sumber; };
struct Kanal {
  bool nyala = false, tahan = false;
  uint32_t sejak = 0, lama = 0;
  std::string id;
};
struct Kejadian { uint32_t no; std::string id; int8_t kanal; uint32_t ts, ms; char sumber; };

class Inti {
 public:
  explicit Inti(Mesin &m) : m_(m) {}

  // Kode pasang: 12 huruf pertama = alamat alat, seluruhnya dipakai membuat kunci rahasia.
  static std::string rapikanKode(const std::string &k) {
    std::string o;
    for (char c : k) {
      if (c >= 'A' && c <= 'Z') c += 32;
      if ((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9')) o += c;
    }
    return o;
  }
  // Kode karangan seperti 1111... bisa sama dengan milik orang lain. Kode dari aplikasi selalu lolos.
  static bool cukupAcak(const std::string &k) {
    std::string beda;
    for (char c : k) if (beda.find(c) == std::string::npos) beda += c;
    return beda.size() >= 10;
  }
  bool pakaiKode(const std::string &mentah) {
    std::string k = rapikanKode(mentah);
    if (k.size() != 32 || !cukupAcak(k)) return false;
    id_ = k.substr(0, 12);
    std::string b = "jampakan:" + k;
    mbedtls_sha256((const unsigned char *)b.data(), b.size(), kunci_, 0);
    return true;
  }
  const std::string &id() const { return id_; }

  void mulai() {
    for (int i = 0; i < JML_KANAL; i++) m_.relay(i + 1, false);
    std::string j;
    if (m_.bacaSetelan(j)) terapkan(j, false);
    kotor_ = true;
  }

  // ---- pesan masuk dari HP ----
  void terima(const uint8_t *data, size_t n) {
    std::string teks;
    if (!buka("cmd", data, n, teks)) return;  // bukan dari HP yang punya kode
    JsonDocument d;
    if (deserializeJson(d, teks)) return;
    std::string nonce = d["n"] | "";
    std::string t = d["t"] | "";
    int64_t ts = d["ts"] | (int64_t)0, kini = m_.epoch();
    if (nonce.empty() || nonce.size() > 24) return;
    if (kini < WAKTU_SAH) return balas(nonce, false, "jam");
    int64_t beda = ts - kini;
    if (beda > TOLERANSI_WAKTU || beda < -TOLERANSI_WAKTU) return balas(nonce, false, "waktu");
    for (auto &x : bekas_) if (x == nonce) return;  // pesan lama yang diputar ulang
    bekas_[iBekas_++ % 48] = nonce;

    if (t == "ping") { balas(nonce, true); kotor_ = true; return; }
    if (t == "feed") {
      Jadwal *j = cari(d["i"] | "");
      if (!j) return balas(nonce, false, "jadwal");
      if (j->kanal < 1) return balas(nonce, false, "kanal");
      uint32_t ms = d["ms"] | j->ms;
      const char *e = jalankan(j->id, j->kanal, ms, 'h');
      if (!e) tandai(*j, kini);
      return balas(nonce, !e, e ? e : "");
    }
    if (t == "mark") {  // diberi manual dengan tangan
      Jadwal *j = cari(d["i"] | "");
      if (!j) return balas(nonce, false, "jadwal");
      tandai(*j, kini);
      catat(j->id, 0, 0, 'm');
      return balas(nonce, true);
    }
    if (t == "run") {
      int c = d["c"] | 0;
      if (c < 1 || c > JML_KANAL) return balas(nonce, false, "kanal");
      const char *e = jalankan("", c, d["ms"] | (uint32_t)1000, 'h');
      return balas(nonce, !e, e ? e : "");
    }
    if (t == "stop") {  // berhenti darurat: semua mati dan otomatis dijeda sampai dilanjutkan
      jeda_ = true; matikanSemua(); simpanJeda();
      return balas(nonce, true);
    }
    if (t == "pause") {
      jeda_ = (d["v"] | 0) != 0;
      if (jeda_) matikanSemua(); else lewatiYangSedangJalan();
      simpanJeda();
      kotor_ = true;
      return balas(nonce, true);
    }
    if (t == "inv") {
      matikanSemua();
      m_.balikRelay((d["v"] | 1) != 0);
      for (int i = 0; i < JML_KANAL; i++) m_.relay(i + 1, false);
      kotor_ = true;
      return balas(nonce, true);
    }
    if (t == "getcfg") {
      balas(nonce, true);
      std::string s = "{\"t\":\"cfg\",\"n\":\"" + bersih(nonce) + "\",\"cfg\":" + (setelan_.empty() ? "null" : setelan_) + "}";
      return kirimTeks("out", s, false);
    }
    if (t == "cfg") {
      std::string s;
      serializeJson(d["cfg"], s);
      if (!terapkan(s, true)) return balas(nonce, false, "setelan");
      bool ok = m_.simpanSetelan(s);
      kotor_ = true;
      return balas(nonce, ok, ok ? "" : "simpan");
    }
    balas(nonce, false, "tidak dikenal");
  }

  // ---- tombol atau sensor yang terpasang di alat ----
  // jenis: 1 = tombol, 2 = sensor gerak
  void picu(int kanal, int jenis) {
    int64_t kini = m_.epoch();
    if (jeda_ || kini < WAKTU_SAH) return;
    for (auto &j : jadwal_) {
      if (j.kontinu || j.kanal != kanal || j.pemicu != jenis) continue;
      uint32_t w;
      if (!terbuka(j, kini, w)) continue;
      if (j.cat.jendela == w && j.cat.jumlah >= j.maks) continue;
      if (j.cat.terakhir && kini - (int64_t)j.cat.terakhir < (int64_t)j.jeda * 60) continue;
      if (kanal_[kanal - 1].nyala) continue;
      if (!jalankan(j.id, j.kanal, j.ms, jenis == 1 ? 'b' : 'g')) tandai(j, kini);
      return;
    }
  }

  // ---- dipanggil terus menerus ----
  void detak() {
    uint32_t ms = m_.milis();
    for (int i = 0; i < JML_KANAL; i++) {
      Kanal &k = kanal_[i];
      if (k.nyala && !k.tahan && ms - k.sejak >= k.lama) matikan(i);
    }
    for (size_t q = 0; q < antre_.size();) {
      Antre a = antre_[q];
      if (!kanal_[a.kanal - 1].nyala) { antre_.erase(antre_.begin() + q); nyalakan(a); }
      else q++;
    }
    if (ms - tJadwal_ >= 1000 || !tJadwal_) {
      tJadwal_ = ms ? ms : 1;
      periksaJadwal();
    }
    if ((kotor_ && ms - tKirim_ >= 250) || ms - tKirim_ >= 60000) kirimKeadaan();
  }

  void perluKabar() { kotor_ = true; }
  bool nyala(int kanal) const { return kanal_[kanal - 1].nyala; }
  bool dijeda() const { return jeda_; }
  size_t jumlahJadwal() const { return jadwal_.size(); }
  // pemicu apa yang dipasang di kanal ini: 0 tidak ada, 1 tombol, 2 sensor gerak
  int pemicuKanal(int kanal) const {
    int p = 0;
    for (auto &j : jadwal_) if (!j.kontinu && j.kanal == kanal && j.pemicu > p) p = j.pemicu;
    return p;
  }

  // ---- enkripsi AES-256-GCM: iv(12) | isi | tanda(16) ----
  bool bungkus(const char *cabang, const std::string &teks, std::vector<uint8_t> &o) {
    std::string aad = std::string(cabang) + ":" + id_;
    o.assign(12 + teks.size() + 16, 0);
    m_.acak(o.data(), 12);
    mbedtls_gcm_context g;
    mbedtls_gcm_init(&g);
    int r = mbedtls_gcm_setkey(&g, MBEDTLS_CIPHER_ID_AES, kunci_, 256);
    if (!r) r = mbedtls_gcm_crypt_and_tag(&g, MBEDTLS_GCM_ENCRYPT, teks.size(), o.data(), 12,
                                          (const uint8_t *)aad.data(), aad.size(), (const uint8_t *)teks.data(),
                                          o.data() + 12, 16, o.data() + 12 + teks.size());
    mbedtls_gcm_free(&g);
    return r == 0;
  }
  bool buka(const char *cabang, const uint8_t *d, size_t n, std::string &teks) {
    if (n < 29 || n > 16000) return false;
    std::string aad = std::string(cabang) + ":" + id_;
    size_t p = n - 28;
    std::vector<uint8_t> o(p);
    mbedtls_gcm_context g;
    mbedtls_gcm_init(&g);
    int r = mbedtls_gcm_setkey(&g, MBEDTLS_CIPHER_ID_AES, kunci_, 256);
    if (!r) r = mbedtls_gcm_auth_decrypt(&g, p, d, 12, (const uint8_t *)aad.data(), aad.size(), d + 12 + p, 16, d + 12, o.data());
    mbedtls_gcm_free(&g);
    if (r) return false;
    teks.assign((const char *)o.data(), p);
    return true;
  }

 private:
  Mesin &m_;
  std::string id_;
  uint8_t kunci_[32] = {0};
  std::vector<Jadwal> jadwal_;
  std::vector<Antre> antre_;
  std::vector<Kejadian> kejadian_;
  Kanal kanal_[JML_KANAL];
  std::string setelan_, ntfy_ = "https://ntfy.sh", topik_, web_;
  std::string bekas_[48];
  uint32_t iBekas_ = 0, noKejadian_ = 0, tJadwal_ = 0, tKirim_ = 0;
  int64_t rev_ = 0;
  int off_ = 420, sebelum_ = 0;
  bool jeda_ = false, kotor_ = true;

  static std::string bersih(const std::string &s) {
    std::string o;
    for (char c : s) if (isalnum((unsigned char)c) || c == '-' || c == '_') o += c;
    return o;
  }

  Jadwal *cari(const char *id) {
    for (auto &j : jadwal_) if (!strcmp(j.id, id)) return &j;
    return nullptr;
  }

  // Apakah jendela jadwal ini sedang terbuka? w = epoch saat jendela dibuka.
  bool terbuka(const Jadwal &j, int64_t kini, uint32_t &w, int maju = 0) const {
    int64_t lokal = kini + (int64_t)off_ * 60 + (int64_t)maju * 60;
    int64_t hariKe = lokal / 86400;
    int menit = (int)((lokal % 86400) / 60);
    int lewat = (menit - j.mulai + 1440) % 1440;
    if (menit < j.mulai) hariKe--;               // jendela yang melewati tengah malam dibuka kemarin
    int h = (int)((hariKe + 4) % 7);             // 1 Januari 1970 = Kamis (4)
    w = (uint32_t)(hariKe * 86400 + (int64_t)j.mulai * 60 - (int64_t)off_ * 60);
    return lewat < j.durasi() && (j.hari >> h & 1);
  }

  void tandai(Jadwal &j, int64_t kini) {
    uint32_t w;
    if (terbuka(j, kini, w)) {
      if (j.cat.jendela != w) { j.cat.jendela = w; j.cat.jumlah = 0; }
      if (j.cat.jumlah < 65535) j.cat.jumlah++;
    }
    j.cat.terakhir = (uint32_t)kini;
    m_.simpanCatatan(j.id, j.cat);
  }

  const char *jalankan(const std::string &id, int kanal, uint32_t ms, char sumber) {
    if (ms < MIN_NYALA_MS) ms = MIN_NYALA_MS;
    if (ms > MAKS_NYALA_MS) ms = MAKS_NYALA_MS;
    Kanal &k = kanal_[kanal - 1];
    if (k.tahan) return "sudah menyala";
    Antre a{id, (int8_t)kanal, ms, sumber};
    if (k.nyala) {
      if (antre_.size() >= 8) return "antre penuh";
      antre_.push_back(a);
    } else nyalakan(a);
    kotor_ = true;
    return nullptr;
  }

  void nyalakan(const Antre &a, bool tahan = false) {
    Kanal &k = kanal_[a.kanal - 1];
    k.nyala = true; k.tahan = tahan; k.sejak = m_.milis(); k.lama = a.ms; k.id = a.id;
    m_.relay(a.kanal, true);
    catat(a.id, a.kanal, tahan ? 0 : a.ms, a.sumber);
  }
  void matikan(int i) {
    Kanal &k = kanal_[i];
    if (k.nyala) kotor_ = true;
    k.nyala = k.tahan = false; k.id.clear();
    m_.relay(i + 1, false);
  }
  void matikanSemua() { antre_.clear(); for (int i = 0; i < JML_KANAL; i++) matikan(i); }

  void catat(const std::string &id, int kanal, uint32_t ms, char sumber) {
    int64_t kini = m_.epoch();
    kejadian_.push_back(Kejadian{++noKejadian_, id, (int8_t)kanal, (uint32_t)(kini > 0 ? kini : 0), ms, sumber});
    if (kejadian_.size() > 20) kejadian_.erase(kejadian_.begin());
    kotor_ = true;
  }

  // Setelah jeda dilanjutkan, jangan langsung mengejar pemberian yang terlewat.
  void lewatiYangSedangJalan() {
    int64_t kini = m_.epoch();
    if (kini < WAKTU_SAH) return;
    uint32_t w;
    for (auto &j : jadwal_)
      if (j.kontinu && j.tiap && terbuka(j, kini, w)) { j.cat.terakhir = (uint32_t)kini; m_.simpanCatatan(j.id, j.cat); }
  }
  void simpanJeda() { Catatan c = {}; c.jumlah = jeda_ ? 1 : 0; m_.simpanCatatan("_jeda", c); }

  void kabarkan(const Jadwal &j, const std::string &judul, const std::string &isi, int prio) {
    if (topik_.empty()) return;
    Kabar k;
    k.judul = judul; k.isi = isi; k.hewan = j.hewan; k.prioritas = prio;
    if (!web_.empty()) k.klik = web_ + "#beri=" + j.id;
    m_.kabari(k, ntfy_, topik_);
  }

  void periksaJadwal() {
    int64_t kini = m_.epoch();
    if (kini < WAKTU_SAH) return;
    bool perluTahan[JML_KANAL] = {false};
    std::string siapa[JML_KANAL];
    for (auto &j : jadwal_) {
      uint32_t w, w2;
      const bool buka = terbuka(j, kini, w);
      const char *apa = j.jenis == 'a' ? "minum" : "makan";

      // pengingat ke HP saat jendela akan atau sudah dibuka
      if (j.ingat && !j.kontinu && terbuka(j, kini, w2, sebelum_) && j.cat.diingatkan != w2) {
        j.cat.diingatkan = w2;
        m_.simpanCatatan(j.id, j.cat);
        bool sudah = j.cat.jendela == w2 && j.cat.jumlah > 0;
        if (!sudah) kabarkan(j, std::string("Waktunya ") + apa + ": " + j.nama, "Ketuk untuk membuka aplikasi dan memberi " + std::string(apa) + ".", 4);
      }
      // jendela sudah lewat, tapi belum ada yang memberi
      if (j.ingat && !j.kontinu && !buka && j.cat.diingatkan && j.cat.terlewat != j.cat.diingatkan &&
          kini >= (int64_t)j.cat.diingatkan + j.durasi() * 60) {
        uint32_t wl = j.cat.diingatkan;
        bool sudah = j.cat.jendela == wl && j.cat.jumlah > 0;
        j.cat.terlewat = wl;
        m_.simpanCatatan(j.id, j.cat);
        if (!sudah && kini < (int64_t)wl + j.durasi() * 60 + 3600)
          kabarkan(j, j.nama + " belum diberi " + apa, std::string("Jendela ") + apa + " sudah lewat dan belum ada pemberian yang tercatat.", 5);
      }

      if (!j.kontinu || !buka || j.kanal < 1 || jeda_) continue;
      bool pertama = j.cat.jendela != w;
      if (j.tiap == 0) {
        perluTahan[j.kanal - 1] = true;
        siapa[j.kanal - 1] = j.id;
        if (pertama) { tandai(j, kini); if (j.ingat) kabarkan(j, j.nama + ": " + apa + " otomatis menyala", "Relay menyala terus sampai jendela ditutup.", 2); }
        continue;
      }
      uint32_t petak = w + (uint32_t)((kini - w) / ((int64_t)j.tiap * 60)) * j.tiap * 60;
      if (j.cat.terakhir < petak) {
        tandai(j, kini);  // dicatat dulu baru jalan: kalau listrik padam di tengah jalan, tidak dobel
        jalankan(j.id, j.kanal, j.ms, 'o');
        if (pertama && j.ingat) kabarkan(j, j.nama + " sudah diberi " + apa, "Otomatis dari alat.", 2);
      }
    }
    for (int i = 0; i < JML_KANAL; i++) {
      Kanal &k = kanal_[i];
      if (perluTahan[i] && !k.nyala) nyalakan(Antre{siapa[i], (int8_t)(i + 1), 0, 'o'}, true);
      else if (!perluTahan[i] && k.tahan) matikan(i);
    }
  }

  bool terapkan(const std::string &json, bool dariHp) {
    JsonDocument d;
    if (deserializeJson(d, json) || !d["it"].is<JsonArray>()) return false;
    JsonArray it = d["it"].as<JsonArray>();
    if (it.size() > (size_t)MAKS_JADWAL) return false;
    std::vector<Jadwal> baru;
    for (JsonObject o : it) {
      Jadwal j;
      const char *id = o["i"] | "";
      if (!*id || strlen(id) > 12 || id[0] == '_') return false;
      strcpy(j.id, id);
      j.grup = o["g"] | ""; j.nama = o["n"] | "Hewan"; j.hewan = o["s"] | "lainnya";
      j.jenis = (o["k"] | "m")[0] == 'a' ? 'a' : 'm';
      int c = o["c"] | 0, a = o["st"] | 0, b = o["en"] | 0;
      if (c < 0 || c > JML_KANAL || a < 0 || a > 1439 || b < 0 || b > 1439) return false;
      j.kanal = c; j.mulai = a; j.selesai = b;
      j.hari = (o["d"] | 127) & 127;
      j.kontinu = (o["mo"] | "t")[0] == 'k';
      j.ms = o["ms"] | (uint32_t)3000;
      j.tiap = o["ev"] | 0;
      j.maks = o["mx"] | 1;
      j.jeda = o["jd"] | 5;
      j.pemicu = o["src"] | 0;
      j.ingat = (o["rm"] | 1) != 0;
      baru.push_back(j);
    }
    off_ = d["off"] | 420;
    sebelum_ = d["be"] | 0;
    rev_ = d["rev"] | (int64_t)0;
    ntfy_ = d["nt"]["u"] | "https://ntfy.sh";
    topik_ = d["nt"]["t"] | "";
    web_ = d["web"] | "";

    int64_t kini = m_.epoch();
    for (auto &j : baru) {
      Jadwal *lama = cari(j.id);
      if (!m_.bacaCatatan(j.id, j.cat)) memset(&j.cat, 0, sizeof j.cat);
      if (lama) j.cat = lama->cat;
      bool berubah = !lama || lama->mulai != j.mulai || lama->selesai != j.selesai || lama->tiap != j.tiap ||
                     lama->hari != j.hari || lama->kontinu != j.kontinu;
      uint32_t w;
      // Jadwal yang baru disimpan di tengah jendela menunggu giliran berikutnya, tidak langsung menuang pakan.
      if (dariHp && berubah && kini >= WAKTU_SAH) {
        if (terbuka(j, kini, w)) { if (j.kontinu && j.tiap) j.cat.terakhir = (uint32_t)kini; j.cat.diingatkan = w; j.cat.terlewat = w; }
        m_.simpanCatatan(j.id, j.cat);
      }
    }
    if (dariHp) {
      for (auto &l : jadwal_) {
        bool ada = false;
        for (auto &j : baru) if (!strcmp(j.id, l.id)) ada = true;
        if (!ada) m_.hapusCatatan(l.id);
      }
    } else {
      Catatan c;
      jeda_ = m_.bacaCatatan("_jeda", c) && c.jumlah == 1;
    }
    jadwal_ = baru;
    setelan_ = json;
    return true;
  }

  void balas(const std::string &nonce, bool ok, const char *e = "") {
    JsonDocument d;
    d["t"] = "ack"; d["n"] = nonce; d["ok"] = ok ? 1 : 0; d["ts"] = m_.epoch();
    d["hw"] = m_.perangkat();
    if (*e) d["e"] = e;
    std::string s;
    serializeJson(d, s);
    kirimTeks("out", s, false);
  }
  void kirimKeadaan() {
    tKirim_ = m_.milis();
    kotor_ = false;
    JsonDocument d;
    d["t"] = "st"; d["ts"] = m_.epoch(); d["up"] = m_.milis() / 1000; d["rev"] = rev_; d["fw"] = VERSI;
    d["hw"] = m_.perangkat();
    d["pau"] = jeda_ ? 1 : 0; d["inv"] = m_.relayTerbalik() ? 1 : 0; d["rssi"] = m_.sinyal(); d["jml"] = jadwal_.size();
    JsonArray c = d["ch"].to<JsonArray>();
    for (auto &k : kanal_) {
      JsonObject o = c.add<JsonObject>();
      o["on"] = k.nyala ? 1 : 0;
      if (k.nyala) { o["i"] = k.id; if (k.tahan) o["tahan"] = 1; else o["sisa"] = k.lama - (m_.milis() - k.sejak); }
    }
    JsonArray v = d["ev"].to<JsonArray>();
    for (auto &e : kejadian_) {
      JsonArray a = v.add<JsonArray>();
      a.add(e.no); a.add(e.id); a.add(e.kanal); a.add(e.ts); a.add(e.ms); a.add(std::string(1, e.sumber));
    }
    std::string s;
    serializeJson(d, s);
    kirimTeks("st", s, true);
  }
  void kirimTeks(const char *cabang, const std::string &s, bool simpan) {
    std::vector<uint8_t> o;
    if (!id_.empty() && bungkus(cabang, s, o)) m_.kirim(cabang, o.data(), o.size(), simpan);
  }
};

}  // namespace pakan
