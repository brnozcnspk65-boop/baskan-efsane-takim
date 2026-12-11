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
