/*
  Jam Pakan: alat relay untuk pakan dan minum hewan.
  Papan: ESP32 Dev Module (ESP32 biasa, 4 MB). Tidak perlu memasang library tambahan.

  Kaki:
    Relay 1-4            : GPIO 23, 22, 21, 19
    Tombol/sensor 1-4    : GPIO 32, 33, 25, 26  (boleh dikosongkan)
    Tombol BOOT (GPIO 0) : tahan 3 detik untuk membuka halaman setup WiFi lagi
    Lampu (GPIO 2)       : kedip cepat = mode setup, kedip pelan = mencari koneksi, menyala = terhubung
*/
#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>
#include <DNSServer.h>
#include <Preferences.h>
#include <LittleFS.h>
#include <esp_random.h>
#include <esp_crt_bundle.h>
#include <esp_http_client.h>
#include <mqtt_client.h>
#include <driver/gpio.h>
#include <freertos/queue.h>
#include <freertos/semphr.h>
#include "inti.h"

static const uint8_t KAKI_RELAY[pakan::JML_KANAL] = {23, 22, 21, 19};
static const uint8_t KAKI_PEMICU[pakan::JML_KANAL] = {32, 33, 25, 26};
static const uint8_t KAKI_BOOT = 0, KAKI_LAMPU = 2;

// Dua perantara umum. Kalau yang satu tidak bisa dihubungi, alat pindah ke yang lain.
// Isi pesan tetap terkunci (AES-256), jadi perantara hanya melihat data acak.
static const char *PERANTARA[] = {"mqtts://broker.emqx.io:8883", "mqtts://broker.hivemq.com:8883"};

Preferences simpan, catatanNvs;
WebServer web(80);
DNSServer dns;
String ssid, sandi, kode, perantara, pakaiNama, pakaiSandi;
bool aktifLow = true, siap = false, mqttNyala = false;
volatile bool mqttTersambung = false, modeSetup = false, mintaSetup = false;
int nomorPerantara = 0;
uint32_t putusSejak = 0, tCobaWifi = 0, mulaiUlangPada = 0;
esp_mqtt_client_handle_t mqtt = nullptr;
QueueHandle_t antreKabar, antreKirim;
SemaphoreHandle_t kunciMasuk;
std::vector<std::vector<uint8_t>> kotakMasuk;
std::vector<uint8_t> rakitan;
std::string topikCmd, topikDasar;

static void tulisRelay(int kanal, bool nyala) { gpio_set_level((gpio_num_t)KAKI_RELAY[kanal - 1], nyala != aktifLow ? 1 : 0); }

struct KabarKirim { std::string server, badan; };
struct PesanKirim { std::string topik, isi; bool tahan; };

static const char *emoji(const std::string &h) {
  static const char *T[][2] = {{"kucing", "cat"}, {"anjing", "dog"}, {"ayam", "rooster"}, {"bebek", "duck"}, {"burung", "bird"},
    {"ikan", "tropical_fish"}, {"kelinci", "rabbit"}, {"hamster", "hamster"}, {"kambing", "goat"}, {"domba", "sheep"},
    {"sapi", "cow"}, {"kuda", "horse"}, {"kurakura", "turtle"}, {"reptil", "lizard"}};
  for (auto &t : T) if (h == t[0]) return t[1];
  return "paw_prints";
}

struct MesinEsp : pakan::Mesin {
  std::string alamatWeb;
  void relay(int kanal, bool nyala) override { tulisRelay(kanal, nyala); }
  void kirim(const char *cabang, const uint8_t *d, size_t n, bool tahan) override {
    if (!mqttTersambung) return;
    auto *x = new PesanKirim{topikDasar + cabang, std::string((const char *)d, n), tahan};
    if (xQueueSend(antreKirim, &x, 0) != pdTRUE) delete x;
  }
  void kabari(const pakan::Kabar &k, const std::string &server, const std::string &topik) override {
    if (server.rfind("https://", 0) != 0) return;
    JsonDocument d;
    d["topic"] = topik; d["title"] = k.judul; d["message"] = k.isi; d["priority"] = k.prioritas;
    d["tags"].add(emoji(k.hewan));
    size_t p = k.klik.find('#');
    if (p != std::string::npos) { d["click"] = k.klik; d["icon"] = k.klik.substr(0, p) + "img/" + k.hewan + ".png"; }
    auto *x = new KabarKirim{server, ""};
    serializeJson(d, x->badan);
    if (xQueueSend(antreKabar, &x, 0) != pdTRUE) delete x;
  }
  bool bacaSetelan(std::string &j) override {
    File f = LittleFS.open("/setelan.json", "r");
    if (!f || !f.size() || f.size() > 16000) return false;
    j.resize(f.size());
    return f.read((uint8_t *)j.data(), j.size()) == j.size();
  }
  bool simpanSetelan(const std::string &j) override {
    File f = LittleFS.open("/baru.json", "w");
    if (!f) return false;
    bool ok = f.write((const uint8_t *)j.data(), j.size()) == j.size();
    f.close();
    return ok && LittleFS.rename("/baru.json", "/setelan.json");
  }
  bool bacaCatatan(const char *id, pakan::Catatan &c) override {
    return catatanNvs.isKey(id) && catatanNvs.getBytes(id, &c, sizeof c) == sizeof c;
  }
  void simpanCatatan(const char *id, const pakan::Catatan &c) override { catatanNvs.putBytes(id, &c, sizeof c); }
  void hapusCatatan(const char *id) override { if (catatanNvs.isKey(id)) catatanNvs.remove(id); }
  void acak(uint8_t *b, size_t n) override { esp_fill_random(b, n); }
  int64_t epoch() override { time_t t = time(nullptr); return t > pakan::WAKTU_SAH ? (int64_t)t : 0; }
  uint32_t milis() override { return millis(); }
  int sinyal() override { return WiFi.RSSI(); }
  void balikRelay(bool low) override { aktifLow = low; simpan.putBool("low", low); }
  bool relayTerbalik() override { return aktifLow; }
  std::string perangkat() override {  // sidik dari nomor papan, bukan nomornya sendiri
    static std::string p;
    if (p.empty()) {
      uint64_t mac = ESP.getEfuseMac();
      uint8_t h[32];
      char t[9];
      mbedtls_sha256((const unsigned char *)&mac, sizeof mac, h, 0);
      snprintf(t, sizeof t, "%02x%02x%02x%02x", h[0], h[1], h[2], h[3]);
      p = t;
    }
    return p;
  }
} mesin;
pakan::Inti inti(mesin);

// ---------- notifikasi (di tugas terpisah supaya relay tidak pernah menunggu internet) ----------
void tugasKabar(void *) {
  KabarKirim *x;
  for (;;) {
    if (xQueueReceive(antreKabar, &x, portMAX_DELAY) != pdTRUE) continue;
    for (int coba = 0; coba < 3; coba++) {
      esp_http_client_config_t c = {};
      c.url = x->server.c_str();
      c.method = HTTP_METHOD_POST;
      c.timeout_ms = 10000;
      c.crt_bundle_attach = esp_crt_bundle_attach;
      esp_http_client_handle_t h = esp_http_client_init(&c);
      esp_http_client_set_header(h, "Content-Type", "application/json");
      esp_http_client_set_post_field(h, x->badan.data(), x->badan.size());
      esp_err_t e = esp_http_client_perform(h);
      int kodeHttp = esp_http_client_get_status_code(h);
      esp_http_client_cleanup(h);
      if (e == ESP_OK && kodeHttp < 500) break;
      vTaskDelay(pdMS_TO_TICKS(5000 * (coba + 1)));
    }
    delete x;
  }
}

// ---------- MQTT ----------
static void padaMqtt(void *, esp_event_base_t, int32_t id, void *data) {
  auto *e = (esp_mqtt_event_handle_t)data;
  if (id == MQTT_EVENT_CONNECTED) {
    mqttTersambung = true;
    esp_mqtt_client_subscribe(mqtt, topikCmd.c_str(), 1);
    inti.perluKabar();
  } else if (id == MQTT_EVENT_DISCONNECTED) {
    mqttTersambung = false;
  } else if (id == MQTT_EVENT_DATA) {
    if (e->total_data_len > 16000) return;
    if (e->current_data_offset == 0) rakitan.clear();
    rakitan.insert(rakitan.end(), (uint8_t *)e->data, (uint8_t *)e->data + e->data_len);
    if ((int)rakitan.size() >= e->total_data_len) {
      xSemaphoreTake(kunciMasuk, portMAX_DELAY);
      if (kotakMasuk.size() < 8) kotakMasuk.push_back(rakitan);
      xSemaphoreGive(kunciMasuk);
      rakitan.clear();
    }
  }
}
static void nyalakanMqtt() {
  static String uri, klien;
  if (mqtt) { esp_mqtt_client_stop(mqtt); esp_mqtt_client_destroy(mqtt); mqtt = nullptr; mqttTersambung = false; }
  uri = perantara.length() ? perantara : String(PERANTARA[nomorPerantara % 2]);
  klien = "jampakan-" + String((uint32_t)esp_random(), HEX) + String((uint32_t)esp_random(), HEX);
  esp_mqtt_client_config_t c = {};
  c.broker.address.uri = uri.c_str();
  c.broker.verification.crt_bundle_attach = esp_crt_bundle_attach;
  c.credentials.client_id = klien.c_str();
  if (pakaiNama.length()) { c.credentials.username = pakaiNama.c_str(); c.credentials.authentication.password = pakaiSandi.c_str(); }
  c.session.keepalive = 30;
  c.buffer.size = 4096;
  c.outbox.limit = 32768;
  mqtt = esp_mqtt_client_init(&c);
  esp_mqtt_client_register_event(mqtt, MQTT_EVENT_ANY, padaMqtt, nullptr);
  esp_mqtt_client_start(mqtt);
  putusSejak = millis();
  mqttNyala = true;
}

// ---------- halaman setup ----------
static String aman(const String &s) {
  String o;
  for (char c : s) { if (c == '&') o += "&amp;"; else if (c == '<') o += "&lt;"; else if (c == '"') o += "&quot;"; else o += c; }
  return o;
}
static const char GAYA[] PROGMEM = R"(<!doctype html><html lang=id><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Setup Jam Pakan</title><style>
body{font:17px/1.5 system-ui,sans-serif;background:#eef2ec;color:#12302b;margin:0;padding:24px 18px 60px}main{max-width:420px;margin:auto}h1{font-size:28px;margin:0 0 4px}
label{display:block;font-weight:600;margin:18px 0 6px}input,select{width:100%;box-sizing:border-box;font:inherit;padding:12px;border:1.5px solid #9db0a6;border-radius:10px;background:#fff;color:inherit}
button{width:100%;margin-top:26px;font:inherit;font-weight:700;padding:15px;border:0;border-radius:12px;background:#12302b;color:#fff}small{color:#4c655d}details{margin-top:22px}.salah{background:#ffe1d6;padding:12px;border-radius:10px}</style><main>)";

static void halaman(const String &pesan = "") {
  String h = FPSTR(GAYA);
  h += "<h1>Setup Jam Pakan</h1><small>Alat " + WiFi.softAPSSID() + ", versi " + pakan::VERSI + "</small>";
  if (pesan.length()) h += "<p class=salah>" + pesan + "</p>";
  h += "<form method=post action=/simpan><label for=s>WiFi rumah (2,4 GHz)</label><select id=s name=s>";
  int n = WiFi.scanComplete();
  for (int i = 0; i < n; i++) h += "<option" + String(WiFi.SSID(i) == ssid ? " selected" : "") + ">" + aman(WiFi.SSID(i)) + "</option>";
  h += "</select><label for=t>Tidak ada di daftar? Ketik namanya</label><input id=t name=t autocapitalize=none value=\"" + (n > 0 ? String("") : aman(ssid)) + "\">";
  h += "<label for=p>Kata sandi WiFi</label><input id=p name=p type=password placeholder=\"" + String(ssid.length() ? "Kosongkan kalau tidak berubah" : "") + "\">";
  h += "<label for=k>Kode pasang</label><input id=k name=k autocapitalize=none autocomplete=off placeholder=\"" + String(kode.length() ? "Kosongkan kalau tidak berubah" : "Tempel kode dari aplikasi") + "\"><small>Ada di aplikasi, tab Alat.</small>";
  h += "<label for=r>Jenis modul relay</label><select id=r name=r><option value=1" + String(aktifLow ? " selected" : "") + ">Aktif LOW (paling umum)</option><option value=0" + String(aktifLow ? "" : " selected") + ">Aktif HIGH</option></select>";
  h += "<details><summary>Server sendiri (opsional)</summary><label>Alamat MQTT</label><input name=b autocapitalize=none placeholder=\"mqtts://...:8883\" value=\"" + aman(perantara) + "\"><label>Nama pengguna</label><input name=u autocapitalize=none value=\"" + aman(pakaiNama) + "\"><label>Kata sandi</label><input name=w type=password></details>";
  h += "<button>Simpan dan sambungkan</button></form></main>";
  web.send(200, "text/html", h);
}
static void simpanSetup() {
  String s = web.arg("t").length() ? web.arg("t") : web.arg("s"), p = web.arg("p"), k = web.arg("k"), b = web.arg("b");
  s.trim(); k.trim(); b.trim();
  if (!s.length()) return halaman("Pilih atau ketik nama WiFi dulu.");
  std::string rapi = pakan::Inti::rapikanKode(k.c_str());
  if (!k.length() && !kode.length()) return halaman("Kode pasang belum diisi. Salin dari aplikasi, tab Alat.");
  if (k.length() && rapi.size() != 32) return halaman("Kode pasang harus 32 huruf dan angka. Coba salin ulang dari aplikasi.");
  if (k.length() && !pakan::Inti::cukupAcak(rapi)) return halaman("Kode ini terlalu mudah ditebak. Pakai kode yang dibuat aplikasi, supaya tidak sama dengan milik orang lain.");
  if (b.length() && !b.startsWith("mqtts://") && !b.startsWith("mqtt://")) return halaman("Alamat MQTT harus diawali mqtts:// atau mqtt://");
  if (p.length() || s != ssid) simpan.putString("sandi", p);
  simpan.putString("ssid", s);
  if (k.length()) {
    if (kode.length() && kode != rapi.c_str()) { LittleFS.remove("/setelan.json"); catatanNvs.clear(); }  // ganti pemilik
    simpan.putString("kode", rapi.c_str());
  }
  simpan.putBool("low", web.arg("r") != "0");
  simpan.putString("mq", b);
  simpan.putString("mu", web.arg("u"));
  if (web.arg("w").length() || !web.arg("u").length()) simpan.putString("mw", web.arg("w"));
  web.send(200, "text/html", String(FPSTR(GAYA)) + "<h1>Tersimpan</h1><p>Alat menyala ulang dan masuk ke WiFi <b>" + aman(s) + "</b>. Kembalikan HP ke internet biasa, lalu buka aplikasi. Statusnya berubah jadi <b>Terhubung</b> dalam sekitar satu menit.</p><p>Kalau tidak berubah, tahan tombol BOOT 3 detik dan ulangi setup.</p></main>");
  mulaiUlangPada = millis() + 1500;
}
static void bukaSetup() {
  if (modeSetup) return;
  modeSetup = true;
  WiFi.mode(WIFI_AP_STA);
  char nama[20];
  snprintf(nama, sizeof nama, "JamPakan-%04X", (unsigned)(ESP.getEfuseMac() >> 32) & 0xFFFF);
  WiFi.softAP(nama);
  WiFi.scanNetworks(true);
  dns.start(53, "*", WiFi.softAPIP());
  web.on("/", HTTP_GET, [] { halaman(); });
  web.on("/simpan", HTTP_POST, simpanSetup);
  web.onNotFound([] { web.sendHeader("Location", "http://192.168.4.1/"); web.send(302, "text/plain", ""); });
  web.begin();
  Serial.printf("Mode setup: sambungkan HP ke WiFi %s lalu buka http://192.168.4.1\n", nama);
}

// ---------- semua urusan jaringan ada di tugas ini ----------
// Internet yang macet boleh menahan tugas ini, tapi tidak boleh menahan loop() yang mematikan relay.
void tugasJaringan(void *) {
  for (;;) {
    uint32_t kini = millis();
    PesanKirim *x;
    while (xQueueReceive(antreKirim, &x, 0) == pdTRUE) {
      if (mqttTersambung) esp_mqtt_client_enqueue(mqtt, x->topik.c_str(), x->isi.data(), x->isi.size(), x->tahan ? 0 : 1, x->tahan, true);
      delete x;
    }
    if (mintaSetup) { mintaSetup = false; bukaSetup(); }
    bool wifi = WiFi.status() == WL_CONNECTED;
    if (modeSetup) {
      dns.processNextRequest();
      web.handleClient();
    } else if (!wifi && kini - tCobaWifi > 30000) {
      tCobaWifi = kini;
      WiFi.disconnect();
      WiFi.begin(ssid.c_str(), sandi.c_str());
    }
    if (wifi && siap) {
      if (!mqttNyala && (mesin.epoch() || kini > 30000)) nyalakanMqtt();
      if (mqttTersambung) putusSejak = kini;
      else if (mqttNyala && !perantara.length() && kini - putusSejak > 60000) { nomorPerantara++; nyalakanMqtt(); }
    }
    if (mulaiUlangPada && kini > mulaiUlangPada) ESP.restart();
    vTaskDelay(pdMS_TO_TICKS(10));
  }
}

// ---------- tombol dan sensor ----------
static void periksaPemicu() {
  static int jenis[pakan::JML_KANAL] = {-1, -1, -1, -1};
  static bool stabil[pakan::JML_KANAL], mentah[pakan::JML_KANAL];
  static uint32_t sejak[pakan::JML_KANAL];
  for (int i = 0; i < pakan::JML_KANAL; i++) {
    int j = inti.pemicuKanal(i + 1);
    if (j != jenis[i]) {
      jenis[i] = j;
      pinMode(KAKI_PEMICU[i], j == 2 ? INPUT_PULLDOWN : INPUT_PULLUP);
      delay(1);
      stabil[i] = mentah[i] = digitalRead(KAKI_PEMICU[i]);
      sejak[i] = millis();
    }
    if (!j) continue;
    bool b = digitalRead(KAKI_PEMICU[i]);
    if (b != mentah[i]) { mentah[i] = b; sejak[i] = millis(); }
    if (b != stabil[i] && millis() - sejak[i] > (j == 2 ? 250 : 50)) {
      stabil[i] = b;
      if (b == (j == 2)) inti.picu(i + 1, j);  // sensor: naik ke HIGH, tombol: turun ke LOW
    }
  }
}

void setup() {
  simpan.begin("jampakan", false);
  aktifLow = simpan.getBool("low", true);
  for (int i = 0; i < pakan::JML_KANAL; i++) {  // relay mati sebelum apa pun yang lain
    tulisRelay(i + 1, false);
    gpio_reset_pin((gpio_num_t)KAKI_RELAY[i]);
    tulisRelay(i + 1, false);
    gpio_set_direction((gpio_num_t)KAKI_RELAY[i], GPIO_MODE_OUTPUT);
    tulisRelay(i + 1, false);
  }
  Serial.begin(115200);
  pinMode(KAKI_BOOT, INPUT_PULLUP);
  pinMode(KAKI_LAMPU, OUTPUT);
  LittleFS.begin(true);
  catatanNvs.begin("catatan", false);
  ssid = simpan.getString("ssid", ""); sandi = simpan.getString("sandi", ""); kode = simpan.getString("kode", "");
  perantara = simpan.getString("mq", ""); pakaiNama = simpan.getString("mu", ""); pakaiSandi = simpan.getString("mw", "");

  antreKabar = xQueueCreate(8, sizeof(KabarKirim *));
  kunciMasuk = xSemaphoreCreateMutex();
  antreKirim = xQueueCreate(16, sizeof(PesanKirim *));
  xTaskCreate(tugasKabar, "kabar", 8192, nullptr, 1, nullptr);

  siap = kode.length() && inti.pakaiKode(kode.c_str());
  if (siap) {
    topikDasar = "jampakan/1/" + inti.id() + "/";
    topikCmd = topikDasar + "cmd";
  }
  inti.mulai();
  WiFi.persistent(false);
  WiFi.setSleep(false);
  WiFi.setAutoReconnect(true);
  if (siap && ssid.length()) {
    WiFi.mode(WIFI_STA);
    WiFi.begin(ssid.c_str(), sandi.c_str());
    configTime(0, 0, "id.pool.ntp.org", "time.google.com", "time.cloudflare.com");
    Serial.printf("Alat %s, menyambung ke %s\n", inti.id().c_str(), ssid.c_str());
  } else mintaSetup = true;
  tCobaWifi = millis();
  xTaskCreate(tugasJaringan, "jaringan", 12288, nullptr, 1, nullptr);
  enableLoopWDT();  // kalau program macet, alat menyala ulang dan semua relay mati
}

void loop() {
  uint32_t kini = millis();
  std::vector<std::vector<uint8_t>> masuk;
  xSemaphoreTake(kunciMasuk, portMAX_DELAY);
  masuk.swap(kotakMasuk);
  xSemaphoreGive(kunciMasuk);
  for (auto &m : masuk) inti.terima(m.data(), m.size());
  periksaPemicu();
  inti.detak();

  static uint32_t tekanSejak = 0;
  if (digitalRead(KAKI_BOOT) == LOW) { if (!tekanSejak) tekanSejak = kini; if (kini - tekanSejak > 3000) mintaSetup = true; }
  else tekanSejak = 0;
  digitalWrite(KAKI_LAMPU, modeSetup ? (kini / 150) % 2 : mqttTersambung ? 1 : (kini / 800) % 2);
  delay(5);
}
