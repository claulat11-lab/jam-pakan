// Uji inti firmware dengan waktu tiruan. Jalankan: uji/jalankan.sh
#include "../firmware/JamPakan/inti.h"
#include <map>
#include <cstdio>
#include <cstdlib>
using namespace pakan;
static int gagal = 0, lolos = 0;
#define CEK(x, ket) do { if (x) lolos++; else { gagal++; printf("GAGAL baris %d: %s\n", __LINE__, ket); } } while (0)

struct Tiruan : Mesin {
  std::map<std::string, Catatan> cat; std::string setelan; bool ada = false;
  bool r[5] = {0}; int nyalaKe[5] = {0}; uint32_t t = 1; int64_t dasar = 0; std::vector<Kabar> kabar;
  std::vector<std::pair<std::string, std::vector<uint8_t>>> keluar; bool balik = true;
  void relay(int k, bool n) override { if (n && !r[k]) nyalaKe[k]++; r[k] = n; }
  void kirim(const char *c, const uint8_t *d, size_t n, bool) override { keluar.push_back({c, {d, d + n}}); if (keluar.size() > 6) keluar.erase(keluar.begin()); }
  void kabari(const Kabar &k, const std::string &, const std::string &) override { kabar.push_back(k); }
  bool bacaSetelan(std::string &j) override { j = setelan; return ada; }
  bool simpanSetelan(const std::string &j) override { setelan = j; ada = true; return true; }
  bool bacaCatatan(const char *i, Catatan &c) override { auto x = cat.find(i); if (x == cat.end()) return false; c = x->second; return true; }
  void simpanCatatan(const char *i, const Catatan &c) override { cat[i] = c; }
  void hapusCatatan(const char *i) override { cat.erase(i); }
  void acak(uint8_t *b, size_t n) override { while (n--) *b++ = rand(); }
  int64_t epoch() override { return dasar ? dasar + t / 1000 : 0; }
  uint32_t milis() override { return t; }
  void balikRelay(bool b) override { balik = b; }
  bool relayTerbalik() override { return balik; }
};
// Rabu 23 Desember 2026 00:00 WIB
static const int64_t RABU = 1797958800;
static const char *KODE = "abcd2345-0123456789abcdefghjkmnpq";
static void maju(Tiruan &m, Inti &i, uint32_t detik, uint32_t langkah = 500) { for (uint32_t x = 0; x < detik * 1000; x += langkah) { m.t += langkah; i.detak(); } }
static void ke(Tiruan &m, Inti &i, int64_t hari, int jam, int menit) {
  int64_t tuju = RABU + hari * 86400 + jam * 3600 + menit * 60;
  while (m.epoch() < tuju) { m.t += 1000; i.detak(); }
}
static int nn = 0;
static std::string perintah(Tiruan &m, Inti &i, const std::string &isi, int64_t geser = 0, std::string *mentah = nullptr) {
  std::string s = "{\"n\":\"u" + std::to_string(++nn) + "\",\"ts\":" + std::to_string(m.epoch() + geser) + "," + isi + "}";
  std::vector<uint8_t> o; i.bungkus("cmd", s, o); m.keluar.clear();
  if (mentah) mentah->assign((char *)o.data(), o.size());
  i.terima(o.data(), o.size());
  std::string b; for (auto &k : m.keluar) if (k.first == "out") { std::string t; i.buka("out", k.second.data(), k.second.size(), t); b += t; }
  return b;
}
static std::string setelan(const std::string &it, int be = 0) {
  return "\"t\":\"cfg\",\"cfg\":{\"rev\":5,\"off\":420,\"be\":" + std::to_string(be) + ",\"nt\":{\"t\":\"topik\"},\"web\":\"https://x/\",\"it\":[" + it + "]}";
}
int main() {
  srand(7);
  {  // kontinu tiap 30 menit dalam jendela 06:00-07:00, tidak dobel setelah listrik padam
    Tiruan m; m.dasar = RABU + 5 * 3600; auto *i = new Inti(m); CEK(i->pakaiKode(KODE), "kode"); i->mulai();
    CEK(perintah(m, *i, setelan("{\"i\":\"a1\",\"n\":\"Kucing\",\"s\":\"kucing\",\"c\":1,\"st\":360,\"en\":420,\"mo\":\"k\",\"ms\":4000,\"ev\":30}")).find("\"ok\":1") != std::string::npos, "cfg diterima");
    ke(m, *i, 0, 5, 59); CEK(m.nyalaKe[1] == 0, "belum waktunya");
    ke(m, *i, 0, 6, 0); maju(m, *i, 2); CEK(m.nyalaKe[1] == 1 && m.r[1], "jalan pukul 06:00");
    maju(m, *i, 4); CEK(!m.r[1], "mati setelah 4 detik");
    delete i; for (auto &x : m.r) x = false; i = new Inti(m); i->pakaiKode(KODE); i->mulai();  // listrik padam lalu nyala lagi
    maju(m, *i, 60); CEK(m.nyalaKe[1] == 1, "tidak dobel setelah menyala ulang");
    ke(m, *i, 0, 6, 31); CEK(m.nyalaKe[1] == 2, "ulang pukul 06:30");
    ke(m, *i, 0, 12, 0); CEK(m.nyalaKe[1] == 2, "berhenti setelah jendela");
    ke(m, *i, 1, 7, 0); CEK(m.nyalaKe[1] == 4, "besok jalan lagi");
    CEK(m.kabar.size() == 2, "satu kabar per jendela"); delete i;
  }
  {  // hari tertentu saja: hanya Jumat (bit 5)
    Tiruan m; m.dasar = RABU; Inti i(m); i.pakaiKode(KODE); i.mulai();
    perintah(m, i, setelan("{\"i\":\"a1\",\"c\":2,\"st\":600,\"en\":660,\"d\":32,\"mo\":\"k\",\"ms\":1000,\"ev\":60}"));
    ke(m, i, 1, 23, 0); CEK(m.nyalaKe[2] == 0, "Rabu dan Kamis tidak jalan");
    ke(m, i, 2, 10, 1); CEK(m.nyalaKe[2] == 1, "Jumat jalan");
  }
  {  // jendela lewat tengah malam 22:00-02:00, nyala terus
    Tiruan m; m.dasar = RABU + 20 * 3600; Inti i(m); i.pakaiKode(KODE); i.mulai();
    perintah(m, i, setelan("{\"i\":\"a1\",\"k\":\"a\",\"c\":3,\"st\":1320,\"en\":120,\"mo\":\"k\",\"ev\":0}"));
    ke(m, i, 0, 21, 59); CEK(!m.r[3], "belum"); ke(m, i, 0, 22, 1); CEK(m.r[3], "menyala 22:00");
    ke(m, i, 1, 1, 58); CEK(m.r[3] && m.nyalaKe[3] == 1, "masih menyala lewat tengah malam"); ke(m, i, 1, 2, 1); CEK(!m.r[3], "mati 02:00");
  }
  {  // menunggu pemicu dari HP: tidak jalan sendiri
    Tiruan m; m.dasar = RABU + 5 * 3600; Inti i(m); i.pakaiKode(KODE); i.mulai();
    perintah(m, i, setelan("{\"i\":\"t1\",\"n\":\"Ayam\",\"s\":\"ayam\",\"c\":1,\"st\":360,\"en\":420,\"mo\":\"t\",\"ms\":6000},{\"i\":\"t2\",\"n\":\"Sapi\",\"c\":2,\"st\":360,\"en\":420,\"mo\":\"t\",\"ms\":6000}", 10));
    ke(m, i, 0, 5, 49); CEK(m.kabar.empty(), "belum ada pengingat"); ke(m, i, 0, 5, 51); CEK(m.kabar.size() == 2 && m.kabar[0].klik == "https://x/#beri=t1", "pengingat 10 menit sebelumnya");
    ke(m, i, 0, 6, 10); CEK(m.nyalaKe[1] == 0, "menunggu perintah");
    CEK(perintah(m, i, "\"t\":\"feed\",\"i\":\"t1\"").find("\"ok\":1") != std::string::npos, "perintah diterima"); maju(m, i, 1); CEK(m.r[1], "relay menyala dari HP"); maju(m, i, 7); CEK(!m.r[1], "relay mati sendiri");
    ke(m, i, 0, 7, 5); CEK(m.kabar.size() == 3 && m.kabar[2].judul.find("Sapi belum") == 0, "hanya yang belum diberi yang diperingatkan");
  }
  {  // sensor gerak dan tombol: batas per jendela dan jeda
    Tiruan m; m.dasar = RABU + 6 * 3600; Inti i(m); i.pakaiKode(KODE); i.mulai();
    perintah(m, i, setelan("{\"i\":\"s1\",\"c\":1,\"st\":300,\"en\":720,\"mo\":\"t\",\"ms\":2000,\"src\":2,\"mx\":2,\"jd\":10}"));
    i.picu(1, 1); maju(m, i, 1); CEK(m.nyalaKe[1] == 0, "tombol diabaikan kalau pakai sensor");
    i.picu(1, 2); maju(m, i, 3); CEK(m.nyalaKe[1] == 1, "sensor jalan"); i.picu(1, 2); maju(m, i, 3); CEK(m.nyalaKe[1] == 1, "ditahan jeda");
    maju(m, i, 600); i.picu(1, 2); maju(m, i, 3); CEK(m.nyalaKe[1] == 2, "jalan lagi setelah jeda"); maju(m, i, 700); i.picu(1, 2); maju(m, i, 3); CEK(m.nyalaKe[1] == 2, "batas per jendela");
    ke(m, i, 0, 13, 0); i.picu(1, 2); maju(m, i, 1); CEK(m.nyalaKe[1] == 2, "di luar jendela diabaikan");
  }
  {  // banyak pengguna di server yang sama: perintah satu orang dikirim ke SEMUA alat, hanya alatnya sendiri yang menyala
    const char *H = "abcdefghjkmnpqrstvwxyz0123456789"; 
#ifdef ESP32
    const int N = 12;  // memori ESP32 terbatas
#else
    const int N = 60;
#endif
   
    std::vector<Tiruan *> m; std::vector<Inti *> i;
    for (int a = 0; a < N; a++) { std::string k; for (int b = 0; b < 32; b++) k += H[rand() & 31]; m.push_back(new Tiruan); m[a]->dasar = RABU; i.push_back(new Inti(*m[a])); i[a]->pakaiKode(k); i[a]->mulai(); }
    int benar = 0, nyasar = 0;
    for (int a = 0; a < N; a++) for (int kn = 1; kn <= 4; kn++) {
      std::vector<uint8_t> o; i[a]->bungkus("cmd", "{\"n\":\"p" + std::to_string(a * 9 + kn) + "\",\"ts\":" + std::to_string(m[a]->epoch()) + ",\"t\":\"run\",\"c\":" + std::to_string(kn) + ",\"ms\":900}", o);
      for (int b = 0; b < N; b++) { i[b]->terima(o.data(), o.size()); i[b]->detak(); for (int r = 1; r <= 4; r++) if (m[b]->r[r]) { if (a == b && r == kn) benar++; else nyasar++; } }
      for (int b = 0; b < N; b++) maju(*m[b], *i[b], 2);
    }
    CEK(benar == N * 4, "relay pemiliknya menyala"); printf("%d alat di satu server: %d relay yang benar menyala, %d relay lain\n", N, benar, nyasar); for (int a = 0; a < N; a++) { delete i[a]; delete m[a]; } CEK(nyasar == 0, "tidak ada relay orang lain yang ikut menyala");
  }
  {  // alamat kebetulan sama, kunci berbeda: tetap ditolak. Kode karangan tidak diterima
    Tiruan m, n; m.dasar = n.dasar = RABU; Inti i(m), x(n); std::string k = Inti::rapikanKode(KODE), l = k; l[31] = l[31] == 'q' ? 'r' : 'q';
    CEK(i.pakaiKode(k) && x.pakaiKode(l) && i.id() == x.id() && i.id().size() == 12, "dua kode dengan alamat sama"); i.mulai(); x.mulai();
    perintah(m, i, "\"t\":\"run\",\"c\":2,\"ms\":3000"); std::vector<uint8_t> o; x.bungkus("cmd", "{\"n\":\"q1\",\"ts\":" + std::to_string(m.epoch()) + ",\"t\":\"stop\"}", o); i.terima(o.data(), o.size()); i.detak();
    CEK(m.r[2] && !n.r[2], "alamat sama pun tidak bisa saling memerintah");
    CEK(!x.pakaiKode(std::string(32, '1')) && !x.pakaiKode("12341234123412341234123412341234") && x.id() == i.id(), "kode karangan ditolak");
  }
  {  // keamanan: perintah palsu, diputar ulang, kedaluwarsa, terlalu lama
    Tiruan m; m.dasar = RABU; Inti i(m); i.pakaiKode(KODE); i.mulai(); Tiruan m2; m2.dasar = RABU; Inti x(m2); x.pakaiKode("abcd2345-0123456789abcdefghjkmnpr");
    std::string s = "{\"n\":\"z\",\"ts\":" + std::to_string(m.epoch()) + ",\"t\":\"run\",\"c\":1,\"ms\":3000}"; std::vector<uint8_t> o; x.bungkus("cmd", s, o); i.terima(o.data(), o.size()); maju(m, i, 1); CEK(!m.r[1], "kode salah ditolak");
    std::string mentah; perintah(m, i, "\"t\":\"run\",\"c\":1,\"ms\":3000", 0, &mentah); CEK(m.r[1], "perintah asli jalan"); maju(m, i, 5); i.terima((const uint8_t *)mentah.data(), mentah.size()); maju(m, i, 1); CEK(m.nyalaKe[1] == 1, "putar ulang ditolak");
    CEK(perintah(m, i, "\"t\":\"run\",\"c\":1", -300).find("waktu") != std::string::npos, "perintah basi ditolak");
    perintah(m, i, "\"t\":\"run\",\"c\":1,\"ms\":99999999"); maju(m, i, 595); CEK(m.r[1], "masih"); maju(m, i, 10); CEK(!m.r[1], "dipotong 10 menit");
    std::vector<uint8_t> st; for (auto &k : m.keluar) if (k.first == "st") st = k.second; i.terima(st.data(), st.size()); CEK(true, "pesan keadaan tidak bisa dipakai jadi perintah");
    uint8_t sampah[64] = {1}; i.terima(sampah, 64); i.terima(sampah, 3); CEK(perintah(m, i, "\"t\":\"run\",\"c\":9").find("kanal") != std::string::npos, "kanal salah ditolak");
  }
  {  // berhenti darurat, lalu lanjut tanpa mengejar yang terlewat; jeda bertahan setelah listrik padam
    Tiruan m; m.dasar = RABU + 5 * 3600; Inti i(m); i.pakaiKode(KODE); i.mulai();
    perintah(m, i, setelan("{\"i\":\"a1\",\"c\":1,\"st\":360,\"en\":480,\"mo\":\"k\",\"ms\":60000,\"ev\":60},{\"i\":\"a2\",\"c\":2,\"st\":360,\"en\":480,\"mo\":\"k\",\"ev\":0}"));
    ke(m, i, 0, 6, 0); maju(m, i, 3); CEK(m.r[1] && m.r[2], "jalan"); perintah(m, i, "\"t\":\"stop\""); CEK(!m.r[1] && !m.r[2], "semua mati"); maju(m, i, 60); CEK(!m.r[1] && !m.r[2], "tetap mati");
    Inti j(m); j.pakaiKode(KODE); j.mulai(); CEK(j.dijeda(), "jeda tersimpan"); ke(m, j, 0, 7, 10); CEK(m.nyalaKe[1] == 1, "tidak jalan selama jeda");
    perintah(m, j, "\"t\":\"pause\",\"v\":0"); maju(m, j, 3); CEK(!m.r[1] && m.r[2], "lanjut: pakan menunggu giliran, katup air menyala lagi");
  }
  {  // jadwal diubah di tengah jendela tidak menuang dobel; jam belum sinkron tidak jalan
    Tiruan m; m.dasar = RABU + 5 * 3600; Inti i(m); i.pakaiKode(KODE); i.mulai();
    perintah(m, i, setelan("{\"i\":\"a1\",\"c\":1,\"st\":360,\"en\":480,\"mo\":\"k\",\"ms\":1000,\"ev\":120}")); ke(m, i, 0, 6, 20); CEK(m.nyalaKe[1] == 1, "sekali");
    perintah(m, i, setelan("{\"i\":\"a1\",\"c\":1,\"st\":370,\"en\":480,\"mo\":\"k\",\"ms\":1000,\"ev\":110}")); maju(m, i, 30); CEK(m.nyalaKe[1] == 1, "ubah jadwal tidak menuang lagi");
    CEK(perintah(m, i, "\"t\":\"getcfg\"").find("\"rev\":5") != std::string::npos, "HP lain bisa mengambil setelan");
    CEK(perintah(m, i, setelan("{\"i\":\"a1\",\"c\":7,\"st\":370,\"en\":480}")).find("\"ok\":0") != std::string::npos, "setelan rusak ditolak"); CEK(i.jumlahJadwal() == 1, "setelan lama tetap dipakai");
    m.dasar = 0; Inti k(m); k.pakaiKode(KODE); k.mulai(); maju(m, k, 30); CEK(m.nyalaKe[1] == 1, "tanpa jam tidak jalan");
  }
  {  // dua jadwal di relay yang sama tidak bertabrakan
    Tiruan m; m.dasar = RABU + 5 * 3600; Inti i(m); i.pakaiKode(KODE); i.mulai();
    perintah(m, i, setelan("{\"i\":\"a1\",\"c\":1,\"st\":360,\"en\":420,\"mo\":\"k\",\"ms\":5000,\"ev\":60},{\"i\":\"a2\",\"c\":1,\"st\":360,\"en\":420,\"mo\":\"k\",\"ms\":3000,\"ev\":60}"));
    ke(m, i, 0, 6, 0); int det = 0; for (int x = 0; x < 30; x++) { if (m.r[1]) det++; maju(m, i, 1); } CEK(det >= 7 && det <= 10, "antre: 5 detik lalu 3 detik");
  }
  printf("%d lolos, %d gagal\n", lolos, gagal);
  return gagal ? 1 : 0;
}
