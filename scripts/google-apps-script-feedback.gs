/**
 * Başkan: Efsane Takım — Üyeliksiz Oyuncu İsteği -> GitHub Issues Köprüsü
 * Kurulum: https://script.google.com -> Yeni Proje -> Kodu yapıştır ->
 * Proje Ayarları -> Komut Dosyası Özellikleri -> GITHUB_TOKEN ekle ->
 * Dağıt -> Yeni Dağıtım -> Web Uygulaması -> Erişimi Olanlar: Herkes
 */

const REPO_OWNER = "brnozcnspk65-boop";
const REPO_NAME = "baskan-efsane-takim";

function doGet() {
  return jsonResponse({ ok: true, service: "baskan-efsane-takim-feedback-bridge" });
}

function doPost(e) {
  try {
    // Basit spam / hız koruması (dakikada en fazla 12 istek)
    const cache = CacheService.getScriptCache();
    const rateKey = "fb_rate_min";
    const curCount = Number(cache.get(rateKey) || "0");
    if (curCount >= 12) {
      return jsonResponse({ ok: false, error: "Çok fazla istek gönderildi. Lütfen 1 dakika sonra tekrar deneyin." });
    }

    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const payload = JSON.parse(raw);

    const title = String(payload.title || "").trim().slice(0, 120);
    const body = String(payload.body || "").trim().slice(0, 2500);
    if (!title || title.length < 3) {
      return jsonResponse({ ok: false, error: "Lütfen en az 3 karakterlik bir başlık yazın." });
    }

    const token = PropertiesService.getScriptProperties().getProperty("GITHUB_TOKEN");
    if (!token) {
      return jsonResponse({ ok: false, error: "Sunucuda GITHUB_TOKEN tanımlı değil." });
    }

    const ghUrl = "https://api.github.com/repos/" + REPO_OWNER + "/" + REPO_NAME + "/issues";
    const res = UrlFetchApp.fetch(ghUrl, {
      method: "post",
      contentType: "application/json",
      muteHttpExceptions: true,
      headers: {
        Authorization: "Bearer " + token,
        Accept: "application/vnd.github+json",
        "User-Agent": "BaskanEfsaneTakim-FeedbackBridge"
      },
      payload: JSON.stringify({
        title: title,
        body: body || "(Detay eklenmedi)",
        labels: ["player-request"]
      })
    });

    const code = res.getResponseCode();
    const data = JSON.parse(res.getContentText() || "{}");
    if (code >= 200 && code < 300) {
      cache.put(rateKey, String(curCount + 1), 60);
      return jsonResponse({
        ok: true,
        issueNumber: data.number || null,
        issueUrl: data.html_url || ""
      });
    }

    return jsonResponse({
      ok: false,
      error: "GitHub API hatası (" + code + "): " + (data.message || "Bilinmeyen hata")
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: "Sunucu hatası: " + String(err) });
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
