# ROADMAP.md — Başkan: Efsane Takım Otonom Geliştirme Kuyruğu

Bu dosya `scripts/auto-evolve.mjs` ve otonom kodlama ajanları (`/goal`, Claude Code, Codex, Gemini CLI) tarafından okunan öncelikli geliştirme kuyruğudur.
Ajan her döngüde ilk işaretlenmemiş (`- [ ]`) görevi alır, geliştirir, `npm test` kalite kapısından geçirir ve başarılı olunca `- [x]` olarak işaretler.

---

## Tamamlanan Temel Sürüm (v15)
- [x] **V15-CORE: Öz-Evrimleşen Dünya & Otonom Geliştirme Altyapısı**
  - Prosedürel bağlamsal yönetim kurulu olay üretici (`generateProceduralEvent`), öğrenen rakip AI taktik adaptasyonu (`getAdaptiveOpponentPlan`, `recordMatchAdaptation`), sezon sonu otomatik ekonomi & rekabet denetimi (`runAutoBalanceAudit`), Ayarlar içi v15 telemetri kartı, `npm test` QA Gate, `scripts/auto-evolve.mjs` ve GitHub Actions iş akışı.

---

## Otonom Geliştirme Görevleri (Sıradaki İyileştirmeler)

- [x] **EVO-001: Hava Durumuna Göre Stadyum Seyirci & Bilet Geliri Eğrisi**
  - **Hedef Dosyalar:** `www/js/engine.js`, `www/js/app.js`
  - **Kapsam:** Maç günü hava durumu (`weatherCode`: Yağmurlu / Karlı / Güneşli / Gece) üstü kapalı olmayan düşük seviye stadyumlarda (`stadiumLevel < 3`) seyirci doluluğunu %6–%12 etkilesin; çatı yükseltmesi yapılmış modern stadyumlar (`stadiumLevel >= 3`) hava kaybından muaf olsun. Maç raporunda hava durumu seyirci etkisi tek satır bilgi olarak görünsün.
  - **Kabul Kriterleri:** `npm test` hatasız geçer, sıfır `NaN` gelir, Türkçe metinler profesyonel ve kısa.

- [x] **EVO-002: Oyuncu Menajer Kişilikleri & Komisyon Pazarlığı**
  - **Hedef Dosyalar:** `www/js/data.js`, `www/js/engine.js`, `www/js/app.js`
  - **Kapsam:** Transfer 2. Aşama (oyuncu/menajer görüşmesi) ekranında her oyuncuya deterministik bir menajer profili (`Sert Pazarlıkçı`, `Vizyon Odaklı`, `Aile Dostu`, `Süper Menajer`) ve şeffaf menajer imza komisyonu (`%3–%8`) ekle. Başkan Beceri Ağacı `transfer_1` komisyonu %25 düşürsün.
  - **Kabul Kriterleri:** 2 aşamalı pazarlık akışı bozulmaz, transfer çalımı ve kiralama modları çalışmaya devam eder, `npm test` geçer.

- [x] **EVO-003: Sezon Öncesi Yaz Kampı Yoğunluk Seçimi**
  - **Hedef Dosyalar:** `www/js/engine.js`, `www/js/app.js`
  - **Kapsam:** Sezon öncesi hazırlık döneminde (Gün 1–18 arası) başkana tek seferlik kamp programı seçimi sun: `Fiziksel Yükleme` (+Kondisyon/Dayanıklılık, hafif sakatlık riski), `Taktik Uyum` (+Soyunma odası ve diziliş uyumu), `Asya/ABD Ticari Turu` (+Marka geliri & taraftar, yorgunluk).
  - **Kabul Kriterleri:** Sezon başına 1 kez seçilebilir, Ana Sayfa kalabalıklaşmaz (Kadro → Teknik Ekip veya kompakt kart), `npm test` geçer.

- [x] **EVO-004: Akademi Gençlik Kupası (U19) Mini Turnuvası**
  - **Hedef Dosyalar:** `www/js/engine.js`, `www/js/app.js`
  - **Kapsam:** Her sezon ortasında (Kış arası civarı) altyapı seviyesine ve Pilot Kulüp ağına göre U19 Gençlik Kupası simüle edilsin; finale çıkan kulübün en parlak genç oyuncusu (`age <= 20`) `+2 OVR` sıçrama ve özel bildirim kazansın.
  - **Kabul Kriterleri:** Genç oyuncu gelişimi `pot` sınırını aşmaz, sezon akışı kilitlenmez, `npm test` geçer.

- [x] **EVO-005: Teknik Direktör Basın Toplantısı & Rakip Hoca Rekabeti**
  - **Hedef Dosyalar:** `www/js/engine.js`, `www/js/app.js`
  - **Kapsam:** Büyük maçlar (derbiler ve Avrupa/CONMEBOL elemeleri) öncesinde teknik direktörün ekolüne göre 1 cümlelik rakip analiz/meydan okuma brifingi üretilsin; başkan "Hocaya Tam Destek" veya "Sakin Kal" seçimiyle maç öncesi moral/medya dengesini ayarlasın.
  - **Kabul Kriterleri:** Gün atlama engelini bozmaz, Türkçe profesyonel dil, `npm test` geçer.

- [x] **EVO-006: 3D Penaltı & Duran Top Kamera Odaklanması**
  - **Hedef Dosyalar:** `www/js/scene3d.js`
  - **Kapsam:** 3D canlı maçta penaltı veya serbest vuruş olayı tetiklendiğinde WebGL kamera yumuşak interpolasyonla ceza sahasına yakınlaşsın, vuruş sonrası ana yayın açısına dönsün.
  - **Kabul Kriterleri:** WebGL shader ve FPS etkilenmez, 0 konsol hatası, `npm test` geçer.

---

## Otonom Geliştirme Görevleri — v17 Dalgası (Sonsuz Evrim Kuyruğu)

> **Sonsuz Evrim Kuralı:** Aşağıdaki görevlerin tamamı `- [x]` olduğunda, `scripts/auto-evolve.mjs` ve Google Antigravity (`baskan-auto-evolve` becerisi) mevcut kod tabanını + `EVOLUTION_LOG.md` geçmişini analiz ederek otomatik olarak yeni bir `EVO-XXX` dalgası (5 yeni görev) planlar ve bu dosyanın sonuna ekler.

- [x] **EVO-007: Kulüp Efsaneleri & Forma Numarası Emekliliği (Hall of Fame)**
  - **Hedef Dosyalar:** `www/js/engine.js`, `www/js/app.js`, `scripts/test-balance.mjs`, `tests/verify_all.py`
  - **Kapsam:** Kulüpte en az 3 sezon geçiren veya 50+ gol / büyük kupa katkısı olan oyuncular emekli olduğunda veya ayrılırken "Kulüp Efsanesi" adayı olsun; başkan tek tıkla efsaneyi Onur Listesi'ne (Hall of Fame) ekleyip forma numarasını emekli edebilsin. Her kulüp efsanesi kalıcı `%1.5` (üst sınır `%9`) marka/forma satış bonusu sağlasın ve Kadro/Kulüp ekranında kompakt bir "Efsaneler" kartında görünsün.
  - **Kabul Kriterleri:** Mevcut kayıtlarla (`localStorage`) geriye dönük uyumlu (`state.clubLegends` yoksa otomatik başlatılır), sıfır `NaN`, profesyonel Türkçe metinler, `npm test` hatasız geçer.

- [x] **EVO-008: Maç İçi Canlı Taktik & Oyuncu Değişikliği Müdahalesi**
  - **Hedef Dosyalar:** `www/js/engine.js`, `www/js/app.js`, `scripts/test-balance.mjs`, `tests/verify_all.py`
  - **Kapsam:** 3D canlı maç ekranında devre arasında veya maç içi duraklatmada başkana/teknik direktöre saha içi tempo ("Kontrollü", "Dengeli", "Tam Baskı") ve yorgun ilk 11 oyuncusunu yedek kulübesinden biriyle değiştirme (maç başı maks. 5 değişiklik) kontrolü ekle. Yapılan hamle kalan dakikaların gol/yorgunluk simülasyonunu gerçekçi şekilde etkilesin.
  - **Kabul Kriterleri:** 3D WebGL akışı, slow-motion gol tekrarı ve maç sonu raporu bozulmaz; konsol hatası 0, `npm test` hatasız geçer.

- [ ] **EVO-009: Bölgesel Scout Görevleri & Wonderkid Keşif Ağı**
  - **Hedef Dosyalar:** `www/js/data.js`, `www/js/engine.js`, `www/js/app.js`, `scripts/test-balance.mjs`, `tests/verify_all.py`
  - **Kapsam:** Transfer sekmesine kompakt "Bölgesel Scout Görevi" paneli ekle. Başkan 5 bölgeden birine (`Güney Amerika`, `Balkanlar`, `İskandinavya`, `Batı Afrika`, `Yerel Alt Ligler`) 30 günlük keşif görevi gönderebilsin (küçük bütçe maliyetiyle). Süre dolduğunda gelen kutusuna 2–3 yüksek potansiyelli genç yetenek (`age <= 20`, `pot >= 80`) raporu düşsün ve transfer penceresi açıkken doğrudan pazarlık başlatılabilsin.
  - **Kabul Kriterleri:** Transfer penceresi kuralları (Yaz/Kış) ve 2 aşamalı pazarlık kesinlikle korunur, gün ilerletme kilidi bozulmaz, `npm test` hatasız geçer.

- [ ] **EVO-010: Taraftar Grubu (Ultras) Koreografi & Tribün Atmosferi Yönetimi**
  - **Hedef Dosyalar:** `www/js/engine.js`, `www/js/app.js`, `www/js/scene3d.js`, `scripts/test-balance.mjs`, `tests/verify_all.py`
  - **Kapsam:** Önemli iç saha maçları (derbi, şampiyonluk yarışı, Avrupa/CONMEBOL geceleri) öncesinde taraftar derneklerinin koreografi/tifo desteğine başkan onay verebilsin (`Tam Destek`, `Klasik Tribün`, `Sıkı Güvenlik`). Onaylanan koreografi 3D stadyumda ekstra tifo/meşale yoğunluğu, iç saha moral bonusu ve bilet coşkusu üretirken düşük bütçe/disiplin dengesi taşısın.
  - **Kabul Kriterleri:** 3D performans ve WebGL shader etkilenmez, kilitlemeyen akış, Türkçe profesyonel dil, `npm test` hatasız geçer.

- [ ] **EVO-011: Sağlık Merkezi Rehabilitasyon & Erken Dönüş Risk Masası**
  - **Hedef Dosyalar:** `www/js/engine.js`, `www/js/app.js`, `scripts/test-balance.mjs`, `tests/verify_all.py`
  - **Kapsam:** Önemli bir ilk 11 oyuncusu (`ovr >= 78`, `injuryDays >= 10`) sakatlandığında Kadro → Sağlık/Sakatlık alanında başkana 2 seçenek sunulsun: `Tam Rehabilitasyon` (standart süre, sıfır nüks riski, tam kondisyon) veya `Hızlandırılmış Tedavi` (süreyi %35 kısaltır ancak ilk 3 maçta %28 nüks sakatlık riski taşır). Sağlık tesisi seviyesi nüks riskini düşürsün.
  - **Kabul Kriterleri:** Gün atlama engelini bozmaz, sakat oyuncu sahaya hatalı şekilde çıkmaz, sıfır `NaN`, `npm test` hatasız geçer.

- [x] **EVO-012: Oyun İçi Canlı Evrim Geçmişi & Sürüm Rozeti (Ayarlar)**
  - **Hedef Dosyalar:** `scripts/build-single-html.mjs`, `www/js/app.js`, `scripts/test-balance.mjs`, `tests/verify_all.py`
  - **Kapsam:** `scripts/build-single-html.mjs` derleme sırasında `package.json` sürümünü ve `EVOLUTION_LOG.md` içindeki son 8 otonom yükseltmeyi hafif bir inline sabit (`window.BASKAN_BUILD_INFO`) olarak pakete gömsün; Ayarlar modalında v15 Öz-Evrim telemetrisinin hemen altında mevcut canlı sürüm numarası ve son otonom geliştirmeler okunaklı biçimde listelensin.
  - **Kabul Kriterleri:** Sıfır harici dosya/fetch bağımlılığı (offline HTML'de %100 çalışır), Türkçe arayüz, `npm test` hatasız geçer.

