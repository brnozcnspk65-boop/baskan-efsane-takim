# AGENTS.md — Başkan: Efsane Takım (v16)

Bu dosya, projeyi devralan herhangi bir yapay zeka kodlama ajanı (Claude Code, Cursor, Codex, Gemini CLI, Windsurf, Antigravity vb.) için teknik rehber ve değişmez kuralları içerir.

## 1. Mimari & Dosya Haritası
Sıfır harici runtime bağımlılığı vardır (saf Vanilla JS, HTML5 Canvas/WebGL, Web Audio API, inline SVG).

- `www/js/avatars.js`: Deterministik (`name` hash tabanlı) sabit oyuncu, teknik direktör ve genel sekreter SVG karikatür üreticisi (`window.CartoonArt`).
- `www/js/data.js`: 10 büyük futbol ülkesi (`TR, EN, ES, DE, IT, FR, PT, NL, BR, AR`), Tier 1/2 ligler, 24 dev kulüp gerçek kadrosu, 100 oyunculu dünya transfer veritabanı, Transfermarkt uyumlu tesis/sponsor/kredi tabloları, teknik direktör ekolleri, başkan beceri ağacı, 4 deterministik menajer kişiliği (`agentProfiles`), pilot kulüpler, hava durumları, 55 dinamik olay (`window.GAME_DATA`).
- `www/js/audio.js`: Web Audio API akustik ses motoru (`window.SoundFX`) — pink-noise formant tribün, bilyeli düdük, gol fanfarı, direk/kart sesleri, 3 mod (`"all" | "sfx" | "mute"`).
- `www/js/scene3d.js`: Özel WebGL PBR motoru (`window.Scene3D`) — sRGB→Linear kalibre shader, 6 stadyum cephe stili, 3D canlı maç, yağmur/kar/güneşli/gece hava durumu, derbi tifo & meşale, **v16 Penaltı & Duran Top yumuşak kamera odaklanması**, otomatik slow-motion gol tekrarı ve 3D kupa kaldırma seremonisi.
- `www/js/engine.js`: Oyun motoru (`window.GameEngine`) — Transfermarkt 2026/27 değer/maaş eğrileri, FFP, 2 aşamalı transfer pazarlığı (bonservis/kiralama/zorunlu kiralama/oyuncu+para takası/transfer çalımı + **v16 menajer komisyonu**), Son Gün canlı saat masası, 36 takımlı UEFA & CONMEBOL turnuvaları, sezon devri, 10-lig Ballon d'Or ödül gecesi, **v15 Öz-Evrimleşen Dünya** (`generateProceduralEvent`, `getAdaptiveOpponentPlan`, `recordMatchAdaptation`, `runAutoBalanceAudit`), **v16 Dinamik Sistemler** (`getWeatherAttendanceEffect`, `getPlayerAgentProfile`, `calcAgentCommission`, `selectSummerCamp`, `simulateU19YouthCup`, `getBigMatchManagerBriefing`, `respondManagerBriefing`), kayıt (`localStorage`).
- `www/js/app.js`: Mobil öncelikli SPA arayüzü, slim broadcast header, 6 sekme (`home, squad, transfers, stadium, invest, league`), modallar (Ayarlar içi v15 Öz-Evrim telemetri kartı, maç raporu hava etkisi, Aşama 2 menajer komisyonu, Yaz Kampı, U19 Gençlik Kupası ve büyük maç hoca brifingi dahil) ve olay dinleyicileri.
- `www/css/styles.css`: Canlı yeşil çim saha arka planı ve yayın arayüzü stilleri.
- `scripts/build-single-html.mjs`: Tüm `www/` dosyalarını tek bağımsız `dist/baskan_efsane_takim.html` dosyasında birleştirir.
- `scripts/test-balance.mjs`: Çoklu ülke, 15 sezonluk öz-evrim ve v16 EVO-001..EVO-005 headless Node.js denge doğrulaması.
- `tests/verify_all.py`: `dist/baskan_efsane_takim.html` üzerinde uçtan uca Playwright QA Kapısı (v13–v16 tüm özellikler + 0.7sn×10 tıklama kilidi).
- `scripts/auto-evolve.mjs` & `ROADMAP.md` & `EVOLUTION_LOG.md`: Otonom AI geliştirme döngüsü, görev kuyruğu ve değişiklik günlüğü.

## 2. Değiştirilmemesi Gereken Kullanıcı Kuralları
1. **Arayüz Dili:** Tüm oyun içi metinler profesyonel **Türkçe** olmalıdır.
2. **Genel Sekreter & Başkan İsimleri:** Genel Sekreterin adı **Yağız Arda Mazlum**'dur. Yeni kariyer ekranındaki 4 önerilen başkan adı: **Şevder Yiğit**, **Mehmet Birhat Karakuş**, **Ömer Baran Çiftçi**, **Yusuf Umar**.
3. **Gün İlerletme Kilidi:** Hızlı gün atlama yoktur; tek "Sonraki Güne Geç" butonu vardır. Tuşa `0.7 sn` (`700 ms`) aralıkla art arda `10` kez basıldığında `10 sn` bekleme kilidi devreye girer (`RAPID_CLICK_WINDOW_MS = 700`, `RAPID_CLICK_LIMIT = 10`, `DAY_COOLDOWN_MS = 10000`). Ayrıca çözülmemiş yönetim kurulu olayı, maç günü veya gelen teklif varken sonraki güne geçilemez.
4. **Transfer Sezonu & 2 Aşamalı Pazarlık:** Yaz (1 Temmuz–1 Eylül) ve Kış (4 Ocak–4 Şubat) pencereleri dışında transfer yapılmaz. Bonservisli/kiralık transferde önce kulüple anlaşılır (Aşama 1), ardından oyuncu/menajerle maaş ve kulüp içi rol görüşülür (Aşama 2).
5. **Lig Renk Kodları & 36 Takımlı Format:** Lig tablosu Avrupa/CONMEBOL/düşme potalarına göre renk kodludur (Mavi/Sarı/Yeşil/Kırmızı). ŞL/AL/Konferans ve CONMEBOL Libertadores/Sudamericana 36 takımlı lig usulüdür.
6. **Sıfır Harici CDN/Asset Bağımlılığı:** Ekranlar offline çalışan inline SVG, WebGL ve Web Audio sentezine dayanmalıdır (Google Fonts opsiyonel fallback'tir).
7. **Güvenli Öz-Evrim Sınırları:** `state.autoEvo.inflationIndex` daima `0.88..1.25` aralığında, `aiAdaptLevel` ise `0..5` aralığında kalmalıdır.

## 3. Geliştirme, Doğrulama & Otonom Evrim Komutları
```bash
npm run check         # Tüm JS dosyalarında syntax kontrolü
npm run build         # dist/baskan_efsane_takim.html tek dosya derlemesi
npm run test:balance  # Headless Node.js ekonomi & 15 sezonluk öz-evrim denge testi
npm run test:ui       # Playwright 12/12 uçtan uca tarayıcı QA Kapısı
npm test              # Tam QA Kapısı (check + build + balance + Playwright UI)
npm run evolve:dry    # ROADMAP.md'deki sıradaki otonom görevi önizle
npm run evolve -- --agent=auto     # Otonom geliştirme döngüsü (auto | gemini | claude | codex)
npm run evolve -- --plan-only      # Kuyruk boşsa yeni EVO-XXX görevleri planla
```
Her değişiklikten sonra mutlaka `npm test` çalıştırıp **0 hata** doğrulayın.

## 4. Tam Otonom Sonsuz Evrim Protokolü (Google Antigravity & GitHub Actions)
- **Sonsuz Evrim:** `ROADMAP.md` içinde işaretlenmemiş (`- [ ]`) görev kalmadığında ajan otomatik olarak kod tabanını ve `EVOLUTION_LOG.md` geçmişini inceleyip 5 yeni `EVO-XXX` görevi planlayarak `ROADMAP.md` sonuna ekler.
- **Doğrudan Canlıya Çıkış:** Görev `npm test` (Syntax + Build + Balance + Playwright) kapısından **0 hata** ile geçtiğinde `ROADMAP.md` (`[x]`), `EVOLUTION_LOG.md`, `package.json` (patch sürüm artışı) ve `dist/` güncellenerek `main` dalına pushlanır; GitHub Pages canlı sitesi (`https://brnozcnspk65-boop.github.io/baskan-efsane-takim/`) otomatik güncellenir.
- **Güvenli Geri Alma:** QA kapısı geçilemezse değişiklikler `git checkout -- .` ve `git clean -fd -e node_modules` ile eksiksiz geri alınır; bozuk kod asla `main`'e pushlanmaz.

