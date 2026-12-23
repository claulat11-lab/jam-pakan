// Alat tiruan: menjalankan inti firmware yang asli di komputer, tersambung ke MQTT.
// Relay-nya ditulis ke layar. Pakai: alat_tiruan <host> <port> <kode> <folder-simpanan>
#include "../firmware/JamPakan/inti.h"
#include <mosquitto.h>
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <ctime>
#include <fstream>
#include <map>
#include <sstream>
#include <thread>
using namespace pakan;
struct Pc : Mesin {
  mosquitto *m = nullptr; std::string dasar, folder; bool low = true, r[5] = {0};
  static uint32_t t() { static auto a = std::chrono::steady_clock::now(); return std::chrono::duration_cast<std::chrono::milliseconds>(std::chrono::steady_clock::now() - a).count() + 1; }
  void relay(int k, bool n) override { if (r[k] != n) { printf("%ld RELAY %d %s\n", (long)time(0), k, n ? "NYALA" : "MATI"); fflush(stdout); } r[k] = n; }
  void kirim(const char *c, const uint8_t *d, size_t n, bool s) override { mosquitto_publish(m, nullptr, (dasar + c).c_str(), n, d, s ? 0 : 1, s); }
  void kabari(const Kabar &k, const std::string &s, const std::string &t) override { printf("KABAR %s %s | %s | %s | %s\n", s.c_str(), t.c_str(), k.judul.c_str(), k.isi.c_str(), k.klik.c_str()); fflush(stdout); }
  bool bacaSetelan(std::string &j) override { std::ifstream f(folder + "/setelan.json"); if (!f) return false; std::stringstream s; s << f.rdbuf(); j = s.str(); return true; }
  bool simpanSetelan(const std::string &j) override { std::ofstream(folder + "/setelan.json") << j; printf("SETELAN %zu byte\n", j.size()); fflush(stdout); return true; }
  bool bacaCatatan(const char *i, Catatan &c) override { std::ifstream f(folder + "/c_" + i, std::ios::binary); return f && f.read((char *)&c, sizeof c); }
  void simpanCatatan(const char *i, const Catatan &c) override { std::ofstream(folder + "/c_" + i, std::ios::binary).write((const char *)&c, sizeof c); }
  void hapusCatatan(const char *i) override { remove((folder + "/c_" + i).c_str()); }
  void acak(uint8_t *b, size_t n) override { std::ifstream("/dev/urandom", std::ios::binary).read((char *)b, n); }
  int64_t epoch() override { return time(nullptr); }
  uint32_t milis() override { return t(); }
  int sinyal() override { return -58; }
  void balikRelay(bool b) override { low = b; }
  bool relayTerbalik() override { return low; }
  std::string perangkat() override { return folder.size() > 8 ? folder.substr(folder.size() - 8) : folder; }
} pc;
Inti inti(pc);
int main(int c, char **v) {
  if (c < 5 || !inti.pakaiKode(v[3])) return 1;
  pc.dasar = "jampakan/1/" + inti.id() + "/"; pc.folder = v[4];
  mosquitto_lib_init(); pc.m = mosquitto_new(nullptr, true, nullptr);
  mosquitto_connect_callback_set(pc.m, [](mosquitto *m, void *, int r) { if (!r) { mosquitto_subscribe(m, nullptr, (pc.dasar + "cmd").c_str(), 1); inti.perluKabar(); puts("TERSAMBUNG"); fflush(stdout); } });
  mosquitto_message_callback_set(pc.m, [](mosquitto *, void *, const mosquitto_message *p) { inti.terima((const uint8_t *)p->payload, p->payloadlen); });
  mosquitto_connect_async(pc.m, v[1], atoi(v[2]), 30);
  inti.mulai();
  for (;;) { if (mosquitto_loop(pc.m, 5, 10)) { std::this_thread::sleep_for(std::chrono::milliseconds(200)); mosquitto_reconnect(pc.m); } inti.detak(); }
}
