# Başkan: Efsane Takım (v16)

Mobil ve masaüstü tarayıcılarda **tek HTML dosyası olarak veya modüler kaynak kodlarıyla** doğrudan çalışan, sıfır bağımlılıklı ve **kendi kendini geliştirebilen (v16 Dinamik Yönetim + v15 Öz-Evrim & Otonom AI Geliştirme Altyapısı)** futbol kulübü başkanlığı simülasyonu.

## Hızlı Başlangıç

```bash
# 1. Tam doğrulama & tek dosya derleme (syntax + build + denge + Playwright QA)
npm test

# Sadece tek dosya standalone HTML üretimi (dist/baskan_efsane_takim.html)
npm run build
```

Üretilen `dist/baskan_efsane_takim.html` dosyasını herhangi bir modern tarayıcıda doğrudan açarak oynayabilirsiniz.

## v16 Yenilikleri (EVO-001 – EVO-006)
- **EVO-001 — Hava Durumuna Göre Stadyum Seyirci & Bilet Geliri Eğrisi:** Yağmur ve kar yağışı üstü kapalı olmayan stadyumlarda (`çatı Sv. < 3`) tribün doluluğunu %6–%12 düşürür; modern çatılı stadyumlar (`çatı Sv. >= 3`) hava kaybından muaftır. Maç raporunda hava durumu seyirci etkisi tek satır özetlenir.
- **EVO-002 — Oyuncu Menajer Kişilikleri & Komisyon Pazarlığı:** Aşama 2 oyuncu/menajer masasında her oyuncuya deterministik 4 menajer profili (`Sert Pazarlıkçı`, `Vizyon Odaklı`, `Aile Dostu`, `Süper Menajer`) ve `%3–%8` şeffaf imza komisyonu eklendi. Başkan Beceri Ağacı `transfer_1` ("Pazarlık Ustası") komisyonu **%25** düşürür.
- **EVO-003 — Sezon Öncesi Yaz Kampı Yoğunluk Seçimi:** Gün 1–18 arasında sezon başına 1 kez `Kadro → Teknik Heyet` üzerinden `Fiziksel Yükleme`, `Taktik Uyum` veya `Asya/ABD Ticari Turu` seçilerek sezon açılış stratejisi belirlenir.
- **EVO-004 — Akademi Gençlik Kupası (U19) Mini Turnuvası:** Her sezon ortasında (Kış arası, Gün 185+) altyapı tesisi ve Pilot Kulüp gücüne göre U19 Gençlik Kupası otomatik simüle edilir; finale çıkan kulübün en parlak genci (`age <= 20`) `pot` sınırını aşmadan **`+2 OVR`** kazanır.
- **EVO-005 — Teknik Direktör Basın Toplantısı & Rakip Hoca Rekabeti:** Derbi ve Avrupa/CONMEBOL eleme maçları öncesinde teknik direktörün ekolüne özgü 1 cümlelik rakip analizi brifingi üretilir; başkan "Hocaya Tam Destek" veya "Sakin Kal" seçimiyle moral ve medya dengesini kurar.
- **EVO-006 — 3D Penaltı & Duran Top Kamera Odaklanması:** WebGL 3D canlı maç motorunda `penalty` ve `freekick` olaylarında kamera yumuşak smoothstep interpolasyonuyla ceza sahasına yakınlaşır, vuruş sonrası ana yayın açısına geri döner.

## v15 Yenilikleri — Çift Katmanlı Öz-Gelişim Sistemi

### 1. Oyun İçi Öz-Evrimleşen Dünya (`www/js/engine.js` & `app.js`)
- **Prosedürel Bağlamsal Hikâye Üretici (`generateProceduralEvent`):** Takımınızın galibiyet/mağlubiyet serisine, kasa/borç durumuna, genç yıldız adaylarınıza, gol kralınıza ve ezeli rakip başkanlara göre sıfırdan benzersiz yönetim kurulu olayları üretir.
- **Öğrenen Rakip AI Taktik Adaptasyonu (`getAdaptiveOpponentPlan`, `recordMatchAdaptation`):** Aynı taktiği art arda kullandığınızda rakipler bunu analiz edip karşı taktik kurar (`Anti-Press`, `Anti-Counter`, `Anti-Park`, `Orta Saha Baskısı`); diziliş değiştirerek rakibin analizini bozduğunuzda `+1.1` taktik sürpriz bonusu kazanırsınız.
- **Sezon Sonu Oto-Denge & Rekabet Denetimi (`runAutoBalanceAudit`):** Her sezon sonunda piyasa enflasyon endeksini güvenli bantta (`x0.88 – x1.25`) dengeler ve üst ligde dominasyon oluştuğunda zirve rakiplerini güçlendirerek uzun kariyerleri canlı tutar.
- **Ayarlar İçi Canlı Telemetri Kartı:** Ana ekranı yormadan Ayarlar penceresinden Piyasa Endeksi, Rakip AI Uyumu, üretilen dinamik hikâye sayısı ve son sezon denetim özetini takip edebilirsiniz.

### 2. Otonom Kod Geliştirme Altyapısı (`ROADMAP.md` + `scripts/auto-evolve.mjs` + CI)
- **`ROADMAP.md`:** Öncelikli ve test edilebilir otonom görev kuyruğu (`EVO-001` … `EVO-006` v16'da tamamlandı).
- **`npm test` Birleşik QA Kapısı:** Sözdizimi kontrolü + HTML derleme + headless ekonomi/öz-evrim/v16 testi (`scripts/test-balance.mjs`) + uçtan uca Playwright tarayıcı testi (`tests/verify_all.py`).
- **Yerel Otonom Döngü (`scripts/auto-evolve.mjs`):**
  ```bash
  # Sıradaki ROADMAP.md görevini değişiklik yapmadan önizle
  npm run evolve:dry

  # Seçtiğiniz AI CLI ile tek komutla otonom geliştir + test et + kaydet (hata olursa rollback)
  npm run evolve -- --agent=claude
  npm run evolve -- --agent=codex --task=EVO-001
  npm run evolve -- --agent=gemini --max-retries=2
  ```
- **GitHub Actions (`.github/workflows/auto-evolve.yml`):** Her push/PR'da tam QA Kapısı çalışır; repoda `ANTHROPIC_API_KEY`, `OPENAI_API_KEY` veya `GEMINI_API_KEY` tanımlandığında gece otomatik görev seçip PR açabilir.

## Temel Oyun Özellikleri (v13–v14 Mirası)
- **Transfermarkt 2026/27 Ekonomisi & 10 Büyük Futbol Ülkesi:** Türkiye, İngiltere, İspanya, Almanya, İtalya, Fransa, Portekiz, Hollanda, Brezilya ve Arjantin (Tier 1–2 ligler, UEFA & CONMEBOL kupaları).
- **Gelişmiş Transfer Masası:** 2 aşamalı pazarlık, Opsiyonlu/Zorunlu Kiralama, Oyuncu + Para Takası, Rakip Başkan Transfer Çalımları ve **Son Gün (Deadline Day) Canlı Saat Masası (`12:00 → 23:59`)**.
- **WebGL 3D Stadyum & Canlı Maç:** Gerçek gece projektör aydınlatması, 6 mimari stadyum stili, dinamik hava durumu (Yağmur/Kar/Güneşli/Gece), derbi tifo & meşale, otomatik slow-motion gol tekrarı ve **3D Kupa Kaldırma Seremonisi**.
- **Kulüp Ekosistemi & Miras:** 5 Teknik Direktör Ekolü, Soyunma Odası Yıldız Egosu, Sağlık Merkezi Rejenerasyon Kampı, Pilot/Kardeş Kulüp Ağı, 4 Dallı Başkan Beceri Ağacı, Görsel Kupa Müzesi ve 10-Lig Ballon d'Or Gecesi.
- **Web Audio Stadyum Akustik Motoru:** Formant tribün uğultusu, bilyeli düdük, gol fanfarı, direk/kart sesleri ve 3 kademeli ses modu (`Tümü / Efekt / Sessiz`).

## Proje Yapısı
```text
baskan-efsane-takim/
├── AGENTS.md                        # Yapay zeka ajanları için teknik devir kuralları
├── ROADMAP.md                       # Otonom geliştirme görev kuyruğu
├── EVOLUTION_LOG.md                 # Doğrulanmış otonom gelişim kayıt defteri
├── README.md
├── package.json
├── .github/workflows/auto-evolve.yml # CI QA Kapısı & gece otonom PR akışı
├── scripts/
│   ├── build-single-html.mjs        # Tek HTML derleyicisi
│   ├── test-balance.mjs             # Headless Node.js ekonomi & öz-evrim testi
│   ├── run-playwright-qa.mjs        # Platform bağımsız Playwright QA başlatıcı
│   └── auto-evolve.mjs              # Otonom geliştirme & self-heal döngüsü
├── tests/
│   └── verify_all.py                # 12/12 Playwright uçtan uca QA Kapısı
├── dist/
│   └── baskan_efsane_takim.html
└── www/
    ├── css/styles.css
    └── js/
        ├── avatars.js
        ├── data.js
        ├── audio.js
        ├── scene3d.js
        ├── engine.js
        └── app.js
```
