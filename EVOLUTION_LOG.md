# EVOLUTION_LOG.md — Otonom Gelişim Kayıt Defteri

Bu dosya, `scripts/auto-evolve.mjs` ve manuel sürüm döngüleri tarafından doğrulanan her gelişim adımını tarih, görev kodu ve QA sonucu ile kayıt altına alır.

| Tarih (UTC) | Görev | Ajan / Kaynak | QA Gate (`npm test`) | Özet |
|---|---|---|---|---|
| 2026-12-09 | `V15-CORE` | Antigravity | PASS | Oyun içi Öz-Evrimleşen Dünya (prosedürel olay üretici, öğrenen rakip AI, sezon sonu ekonomi & rekabet oto-denge, Ayarlar v15 telemetri) + Otonom Kod Geliştirme Altyapısı (`ROADMAP.md`, `tests/verify_all.py`, `scripts/test-balance.mjs`, `scripts/auto-evolve.mjs`, GitHub Actions) kuruldu. |
| 2026-12-09 | `EVO-001` | Antigravity | PASS | Hava durumuna göre stadyum seyirci & bilet geliri eğrisi (`getWeatherAttendanceEffect`), `roof < 3` için %6–%12 yağmur/kar düşüşü, `roof >= 3` çatı muafiyeti ve maç raporunda tek satır Türkçe bilgi notu eklendi. |
| 2026-12-09 | `EVO-002` | Antigravity | PASS | 4 deterministik menajer kişiliği (`agentProfiles`), `%3–%8` şeffaf imza komisyonu (`getPlayerAgentProfile`, `calcAgentCommission`), `transfer_1` ile -%25 komisyon indirimi ve Aşama 2 nakit/arayüz entegrasyonu eklendi. |
| 2026-12-09 | `EVO-003` | Antigravity | PASS | Gün 1–18 arası sezon başına 1 kez seçilebilen Sezon Öncesi Yaz Kampı (`Fiziksel Yükleme`, `Taktik Uyum`, `Asya/ABD Ticari Turu`), taktik kimya bağlantısı, sezon sıfırlaması ve Kadro → Teknik Heyet kompakt kartı eklendi. |
| 2026-12-09 | `EVO-004` | Antigravity | PASS | Sezon ortası (Gün 185+) otomatik tetiklenen Akademi Gençlik Kupası (U19) simülasyonu (`simulateU19YouthCup`), altyapı & Pilot Kulüp ölçeklemesi, finalist `age <= 20` oyuncuya `ovr <= pot` tavanlı +2 OVR sıçrama, kilitlemeyen gelen kutusu bildirimi ve U19 Akademi kartı eklendi. |
| 2026-12-09 | `EVO-005` | Antigravity | PASS | Büyük maçlar (derbiler ve Avrupa/CONMEBOL elemeleri) öncesi teknik direktör ekolüne özgü 1 cümlelik rakip analizi brifingi (`getBigMatchManagerBriefing`, `respondManagerBriefing`), "Hocaya Tam Destek" / "Sakin Kal" seçimleri ve kilitlemeyen Ana Sayfa maç kartı entegrasyonu eklendi. |
| 2026-12-09 | `EVO-006` | Antigravity | PASS | 3D canlı maç motorunda (`scene3d.js`) `penalty` ve `freekick` olaylarında smoothstep interpolasyonlu ceza sahası kamera odaklanması ve ana yayın açısına yumuşak dönüş, `getLiveSnapshot()` telemetrisi (`setPieceCamActive`/`Blend`/`Kind`) ve `engine.js` kritik karar olayı bağlantısı eklendi. |
