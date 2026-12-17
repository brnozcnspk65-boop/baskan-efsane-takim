/* ==========================================================================
   BAŞKAN: EFSANE TAKIM — Yayıncı Kalitesinde Mobil Arayüz Kontrolcüsü (v6)
   - Sinematik WebGL 3D Stadyum Giriş Ekranı & Görsel Kulüp Seçim Kartları
   - 2 Aşamalı Gerçekçi Transfer Pazarlığı (1. Kulüp Bonservis → 2. Oyuncu Maaş & Kulüp Rolü)
   - Gerçek 36 Takımlı UEFA Lig Usulü + Play-Off + Son 16 & Renk Kodlu Lig Tabloları
   - "Efsane Spor Gazetesi" & Dünya Transfer Borsası (Kim Kimi Kaça Aldı?)
   - 3 Turlu Bütçeli & Propagandalı Başkanlık Seçimi Kongresi
   ========================================================================== */

(function () {
  const E = window.GameEngine;
  const S3D = window.Scene3D;
  const Art = window.CartoonArt;
  const SFX = window.SoundFX;

  let state = E.loadGame();
  let activeTab = "home"; // home | squad | transfers | stadium | invest | league
  let subTab = {
    home: "inbox",        // inbox | social | paper
    squad: "pitch",       // pitch | list | academy | staff
    transfers: "rec",     // rec | search | scout | free | offers
    invest: "sponsors",   // sponsors | ffp | stocks | ventures
    league: "table"       // table | cups | fixtures | museum
  };
  let selectedDivIdx = 0;
  let swapModePlayerId = null;

  let searchFilter = {
    query: "",
    pos: "ALL",
    ageBand: "ALL",
    status: "ALL",
    maxPriceM: "ALL"
  };

  const PRESET_CHAIRMAN_NAMES = [
    "Şevder Yiğit",
    "Mehmet Birhat Karakuş",
    "Ömer Baran Çiftçi",
    "Yusuf Umar"
  ];

  let setupForm = {
    step: "welcome",
    mode: "takeover",
    countryId: "TR",
    chairmanName: "Şevder Yiğit",
    electionMode: true,
    clubName: "Anadolu Efsane FK",
    short: "EFS",
    primary: "#d4a017",
    secondary: "#0f5132",
    pattern: 2,
    stadiumName: "Efsane Arena",
    tierIndex: 0,
    clubIndex: 0
  };

  let liveSession = null;
  let liveTimer = null;
  let liveSpeed = 1;
  let livePaused = false;
  let liveCamMode = "broadcast";
  let liveSubOutId = null;
  let goalBannerTimeout = null;
  let actionPillTimeout = null;
  let stadiumController = null;
  let stadiumCamMemory = { yaw: 0.24, pitch: 0.22, zoom: 1.0, nightMode: true, viewMode: "exterior" };
  let activeModal = null;
  let toastTimeout = null;

  // Art Arda Hızlı Gün Atlama Engeli (0.7 sn aralıkla art arda 10 basış -> 10 sn bekleme)
  let rapidDayClickCount = 0;
  let lastDayClickAt = 0;
  let dayCooldownUntil = 0;
  let dayCooldownInterval = null;
  const RAPID_CLICK_WINDOW_MS = 700;
  const RAPID_CLICK_LIMIT = 10;
  const DAY_COOLDOWN_MS = 10000;

  const rootEl = document.getElementById("app");

  /* Keskin Broadcast SVG İkon Kütüphanesi (Emoji kalabalığı yerine AAA futbol oyun arayüzü) */
  const UI_SVG = {
    paper: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/></svg>`,
    gear: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>`,
    play: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
    nextDay: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/><line x1="19" y1="6" x2="19" y2="18"/></svg>`,
    lock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    alert: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    club: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/></svg>`,
    shield: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/></svg>`,
    clock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`
  };

  function getCooldownRemainingSec() {
    const ms = dayCooldownUntil - Date.now();
    return ms > 0 ? Math.ceil(ms / 1000) : 0;
  }

  function resetDaySpamGuard() {
    rapidDayClickCount = 0;
    lastDayClickAt = 0;
  }

  function startCooldownCountdown() {
    if (dayCooldownInterval) clearInterval(dayCooldownInterval);
    dayCooldownInterval = setInterval(() => {
      const rem = getCooldownRemainingSec();
      const lbl = document.getElementById("cooldown-sec-lbl");
      const btn = document.getElementById("btn-single-next-day");
      const fill = document.getElementById("cooldown-bar-fill");
      if (rem <= 0) {
        clearInterval(dayCooldownInterval);
        dayCooldownInterval = null;
        dayCooldownUntil = 0;
        rapidDayClickCount = 0;
        lastDayClickAt = 0;
        if (!liveSession) renderApp();
        return;
      }
      if (lbl) lbl.textContent = `${rem} sn`;
      if (btn) btn.innerHTML = `${UI_SVG.clock}<span>Bekleme Süresi: ${rem} sn</span>`;
      if (fill) fill.style.width = `${Math.round((rem / 10) * 100)}%`;
    }, 250);
  }

  function getFcTierClass(ovr) {
    if (ovr >= 87) return "tier-elite";
    if (ovr >= 82) return "tier-walkout";
    if (ovr >= 75) return "tier-gold";
    if (ovr >= 65) return "tier-silver";
    return "tier-bronze";
  }

  function showToast(msg) {
    if (!msg) return;
    let el = document.getElementById("global-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "global-toast";
      el.className = "toast-banner";
      document.body.appendChild(el);
    }
    el.innerHTML = `<span>${msg}</span>`;
    el.style.display = "flex";
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      if (el) el.style.display = "none";
    }, 3600);
  }

  function stopAllLoops() {
    if (liveTimer) {
      clearTimeout(liveTimer);
      clearInterval(liveTimer);
      liveTimer = null;
    }
    clearTimeout(goalBannerTimeout);
    clearTimeout(actionPillTimeout);
    SFX?.stopAmbience();
    S3D.stopLiveMatch();
  }

  function syncClubTheme() {
    document.body.classList.add("game-body");
    if (!state) return;
    const club = state.clubs[state.userClubId];
    if (club && rootEl) {
      rootEl.style.setProperty("--club-primary", club.primary);
      rootEl.style.setProperty("--club-secondary", club.secondary);
    }
    document.body.classList.toggle("eco-mode", !!state.ecoMode);
  }

  function meterColor(v) {
    if (v >= 65) return "var(--emerald)";
    if (v >= 42) return "var(--gold)";
    return "var(--crimson)";
  }

  function shortLastName(fullName) {
    const parts = String(fullName || "").trim().split(" ");
    return parts[parts.length - 1] || fullName;
  }

  function renderSparklineSVG(history, isUp) {
    if (!history || history.length < 2) return "";
    const min = Math.min(...history);
    const max = Math.max(...history);
    const span = Math.max(0.5, max - min);
    const w = 84, h = 26;
    const pts = history.map((val, idx) => {
      const x = (idx / (history.length - 1)) * w;
      const y = h - 3 - ((val - min) / span) * (h - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none"><polyline points="${pts}" stroke="${isUp ? "#00d084" : "#ef4444"}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function renderInterestChip(interest) {
    if (interest.code === "yes") return `<span class="badge-chip chip-green">İlgili</span>`;
    if (interest.code === "hard") return `<span class="badge-chip chip-amber">Zorlu Pazarlık</span>`;
    return `<span class="badge-chip chip-red">İlgilenmiyor</span>`;
  }

  function renderStatusChip(p) {
    let chips = "";
    if (p.isScoutedGem) chips += `<span class="badge-chip chip-gold">Scout Raporu</span>`;
    if (p.transferStatus === "free") chips += `<span class="badge-chip chip-green">Serbest</span>`;
    else if (p.transferStatus === "loan") chips += `<span class="badge-chip chip-blue">Kiralık</span>`;
    else if (p.transferStatus === "listed") chips += `<span class="badge-chip chip-amber">Transfer Listesinde</span>`;
    return chips;
  }

  function renderFitnessTag(p) {
    if ((p.injuryWeeks || 0) > 0) return `<span class="badge-chip chip-red">Sakat (${p.injuryWeeks} Hft)</span>`;
    if ((p.suspendedMatches || 0) > 0) return `<span class="badge-chip chip-red">Cezalı</span>`;
    if ((p.yellowCards || 0) % 4 === 3) return `<span class="badge-chip chip-amber">Kart Sınırı</span>`;
    return "";
  }

  function getEuroSpotBadgeForSetup(country, tierIdx, clubIdx) {
    if (tierIdx !== 0 || !country?.euroSpots) return "";
    const rank = clubIdx + 1;
    const isConmebol = country?.continentalType === "conmebol";
    if ((country.euroSpots.ucl || []).includes(rank)) {
      return `<span class="badge-chip chip-blue" style="font-size:10px; padding:1px 6px;">${isConmebol ? "Libertadores" : "Şampiyonlar Ligi"}</span>`;
    }
    if ((country.euroSpots.uel || []).includes(rank)) {
      return `<span class="badge-chip chip-amber" style="font-size:10px; padding:1px 6px;">${isConmebol ? "Sudamericana" : "Avrupa Ligi"}</span>`;
    }
    if (!isConmebol && (country.euroSpots.uecl || []).includes(rank)) {
      return `<span class="badge-chip chip-green" style="font-size:10px; padding:1px 6px;">Konferans Ligi</span>`;
    }
    return "";
  }

  function renderChairmanInputBlock() {
    const currentVal = String(setupForm.chairmanName || "").trim();
    return `
      <div>
        <label style="font-size:11.5px; font-weight:700; color:var(--text-secondary); display:block; margin-bottom:4px; text-transform:uppercase; letter-spacing:0.04em;">Başkan Adı Soyadı</label>
        <input id="inp-chairman" class="input-field" maxlength="28" placeholder="Başkan adını yazın veya aşağıdan seçin" value="${setupForm.chairmanName}" />
        <div class="chairman-preset-label">
          <span>Önerilen Başkan İsimleri</span>
          <span style="color:var(--text-muted); font-weight:600; text-transform:none; letter-spacing:0;">Tek dokunuşla seç</span>
        </div>
        <div class="chairman-preset-grid">
          ${PRESET_CHAIRMAN_NAMES.map((name) => `
            <button type="button" class="preset-name-chip ${currentVal === name ? "active" : ""}" data-preset-chairman="${name}">
              <span class="preset-name-dot"></span>
              <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${name}</span>
            </button>
          `).join("")}
        </div>
      </div>
    `;
  }

  /* ========================================================================
     SİNEMATİK GİRİŞ & KULÜP SEÇİM EKRANI (CANLI STADYUM ATMOSFERİ)
     ======================================================================== */
  function getBuildInfo() {
    const raw = window.BASKAN_BUILD_INFO;
    if (raw && raw.version) return raw;
    return {
      version: "16.0.3",
      majorTag: "v16",
      updatedDate: "2026-12-11",
      updatedDateTr: "11.12.2026",
      latestTaskId: "REQ-PIPELINE",
      latestAgent: "Antigravity",
      latestSummary: "Oyuncu İsteği & Otonom Geliştirme Köprüsü",
      totalEvolutions: 0,
      history: []
    };
  }

  const FEEDBACK_REPO_ISSUES_URL = "https://github.com/brnozcnspk65-boop/baskan-efsane-takim/issues/new";
  // Google Apps Script Web Uygulaması URL'si tanımlandığında oyuncular GitHub üyeliği olmadan tek tıkla doğrudan gönderebilir
  const FEEDBACK_BRIDGE_URL = "";

  function getActiveFeedbackBridgeUrl() {
    const dyn = typeof window !== "undefined" ? String(window.BASKAN_FEEDBACK_BRIDGE_URL || "").trim() : "";
    return dyn || FEEDBACK_BRIDGE_URL;
  }

  function buildPlayerFeedbackIssueUrl({ kind, title, body, contextState }) {
    const bInfo = getBuildInfo();
    const kindPrefix = kind === "bug" ? "[Hata]" : kind === "balance" ? "[Denge]" : "[Özellik]";
    const cleanTitle = `${kindPrefix} ${String(title || "").trim() || "Oyuncu İsteği"}`;
    const clubName = contextState?.clubs?.[contextState?.userClubId]?.name || "Yeni Kariyer / Ana Ekran";
    const chairman = contextState?.chairmanName || "Belirtilmedi";
    const seasonInfo = contextState ? `Sezon ${contextState.season || 1} • Gün ${contextState.dayOfSeason || 1}` : "Başlangıç Ekranı";

    const fullBody = [
      "### Oyuncu İsteği / Geri Bildirimi",
      String(body || "").trim() || "(Detay eklenmedi)",
      "",
      "---",
      `- **Sürüm:** \`v${bInfo.version}\` (${bInfo.updatedDateTr || bInfo.updatedDate})`,
      `- **Tür:** ${kindPrefix}`,
      `- **Başkan:** ${chairman}`,
      `- **Kulüp / Durum:** ${clubName} (${seasonInfo})`
    ].join("\n");

    const params = new URLSearchParams({
      labels: "player-request",
      title: cleanTitle,
      body: fullBody
    });
    return {
      title: cleanTitle,
      body: fullBody,
      url: `${FEEDBACK_REPO_ISSUES_URL}?${params.toString()}`,
      plainText: `${cleanTitle}\n\n${fullBody}`
    };
  }

  function openPlayerFeedbackDialog(contextState) {
    document.getElementById("player-feedback-overlay")?.remove();
    const bInfo = getBuildInfo();
    const bridgeUrl = getActiveFeedbackBridgeUrl();
    const hasDirectBridge = Boolean(bridgeUrl);
    const overlay = document.createElement("div");
    overlay.id = "player-feedback-overlay";
    overlay.className = "modal-backdrop";
    overlay.style.zIndex = "9999";
    overlay.innerHTML = `
      <div class="modal-sheet" id="feedback-modal-form" onclick="event.stopPropagation()">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
          <h3 style="margin:0; font-size:16.5px;">💡 Özellik İste / Hata Bildir</h3>
          <span class="badge-chip chip-gold" style="font-size:10.5px;">v${bInfo.version}</span>
        </div>
        <p style="margin:0 0 10px; font-size:11.5px; color:var(--text-secondary); line-height:1.4;">
          ${hasDirectBridge
            ? "Üyelik veya giriş gerekmez! İstediğiniz yeni özelliği, denge önerisini veya gördüğünüz hatayı yazıp tek tıkla doğrudan gönderin."
            : "İstediğiniz yeni özelliği, denge önerisini veya gördüğünüz hatayı yazın. İsteğiniz geliştirme kuyruğuna kaydedilir ve sonraki güncellemelerde oyuna eklenir."}
        </p>
        <div class="list-stack" style="gap:8px;">
          <label style="font-size:11.5px; font-weight:700; color:#e2e8f0;">
            İstek Türü
            <select id="fb-kind" class="form-input" style="margin-top:4px; width:100%;">
              <option value="feature">✨ Yeni Özellik İsteği</option>
              <option value="bug">🐛 Hata Bildirimi</option>
              <option value="balance">⚖️ Denge / Ekonomi Önerisi</option>
            </select>
          </label>
          <label style="font-size:11.5px; font-weight:700; color:#e2e8f0;">
            Kısa Başlık
            <input id="fb-title" type="text" class="form-input" maxlength="100" placeholder="Örn: Banka kredilerinde kısmi borç ödeme" style="margin-top:4px; width:100%;" />
          </label>
          <label style="font-size:11.5px; font-weight:700; color:#e2e8f0;">
            Detaylı Açıklama
            <textarea id="fb-body" rows="4" class="form-input" maxlength="1500" placeholder="Ne olmasını istediğinizi kısaca anlatın..." style="margin-top:4px; width:100%; resize:vertical; font-family:inherit;"></textarea>
          </label>
          <div id="fb-status-msg" style="display:none; font-size:11.5px; padding:8px 10px; border-radius:8px; line-height:1.4;"></div>
          <button id="btn-fb-submit-gh" type="button" class="btn btn-gold btn-block">
            ${hasDirectBridge ? "🚀 İsteği Gönder (Üyelik Gerekmez)" : "🚀 İsteği Kuyruğa Gönder (GitHub)"}
          </button>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
            <button id="btn-fb-copy" type="button" class="btn btn-secondary btn-sm">📋 Metni Kopyala</button>
            <button id="btn-fb-close" type="button" class="btn btn-secondary btn-sm">Kapat</button>
          </div>
        </div>
      </div>
    `;
    const closeFn = () => overlay.remove();
    overlay.addEventListener("click", closeFn);
    document.body.appendChild(overlay);
    overlay.querySelector("#btn-fb-close").onclick = closeFn;

    const getPayload = () => buildPlayerFeedbackIssueUrl({
      kind: overlay.querySelector("#fb-kind").value,
      title: overlay.querySelector("#fb-title").value,
      body: overlay.querySelector("#fb-body").value,
      contextState
    });

    const setStatus = (text, isErr = false) => {
      const box = overlay.querySelector("#fb-status-msg");
      if (!box) return;
      box.style.display = "block";
      box.style.background = isErr ? "rgba(239,68,68,0.16)" : "rgba(16,185,129,0.18)";
      box.style.border = isErr ? "1px solid rgba(239,68,68,0.45)" : "1px solid rgba(52,211,153,0.45)";
      box.style.color = isErr ? "#fecaca" : "#a7f3d0";
      box.textContent = text;
    };

    const submitBtn = overlay.querySelector("#btn-fb-submit-gh");
    submitBtn.onclick = async () => {
      const titleVal = overlay.querySelector("#fb-title").value.trim();
      if (!titleVal) {
        showToast("Lütfen önce kısa bir başlık yazın.");
        overlay.querySelector("#fb-title").focus();
        return;
      }
      const payload = getPayload();
      overlay.dataset.lastIssueUrl = payload.url;

      const activeBridge = getActiveFeedbackBridgeUrl();
      if (!activeBridge) {
        window.open(payload.url, "_blank", "noopener,noreferrer");
        showToast("İstek sayfası açıldı! Gönder butonuna basıp kuyruğa ekleyin.");
        return;
      }

      const lastSent = Number(localStorage.getItem("baskan_last_fb_ts") || "0");
      const waitSec = Math.ceil((20000 - (Date.now() - lastSent)) / 1000);
      if (waitSec > 0) {
        setStatus(`Lütfen yeni bir istek göndermeden önce ${waitSec} saniye bekleyin.`, true);
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "⏳ Gönderiliyor...";
      try {
        const resp = await fetch(activeBridge, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ title: payload.title, body: payload.body })
        });
        const data = await resp.json().catch(() => ({ ok: resp.ok }));
        if (data && data.ok) {
          localStorage.setItem("baskan_last_fb_ts", String(Date.now()));
          overlay.dataset.lastBridgeStatus = "sent";
          const numTag = data.issueNumber ? ` (#${data.issueNumber})` : "";
          setStatus(`✅ İsteğiniz başarıyla geliştirme kuyruğuna eklendi${numTag}! Teşekkürler Sayın Başkan.`);
          showToast(`✅ İsteğiniz alındı${numTag}!`);
          overlay.querySelector("#fb-title").value = "";
          overlay.querySelector("#fb-body").value = "";
          submitBtn.textContent = "✅ Gönderildi!";
          setTimeout(() => { if (document.body.contains(overlay)) closeFn(); }, 1600);
        } else {
          setStatus(data?.error || "Gönderim sırasında bir sorun oluştu. Metni kopyalayabilir veya tekrar deneyebilirsiniz.", true);
          submitBtn.disabled = false;
          submitBtn.textContent = "🚀 Tekrar Gönder (Üyelik Gerekmez)";
        }
      } catch (_err) {
        setStatus("Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin veya metni kopyalayın.", true);
        submitBtn.disabled = false;
        submitBtn.textContent = "🚀 Tekrar Gönder (Üyelik Gerekmez)";
      }
    };

    overlay.querySelector("#btn-fb-copy").onclick = () => {
      const { plainText } = getPayload();
      navigator.clipboard?.writeText(plainText);
      showToast("İstek metni panoya kopyalandı.");
    };
  }

  function renderNewCareerScreen() {
    stopAllLoops();
    const bInfo = getBuildInfo();
    const country = window.GAME_DATA.countries.find((c) => c.id === setupForm.countryId) || window.GAME_DATA.countries[0];
    const savedGame = E.loadGame();

    if (setupForm.step === "welcome") {
      const savedClub = savedGame ? savedGame.clubs?.[savedGame.userClubId] : null;
      const savedDiv = savedGame ? E.getUserDivision(savedGame) : null;
      const heroPrimary = savedClub?.primary || "#f4c430";
      const heroSecondary = savedClub?.secondary || "#14532d";

      rootEl.style.setProperty("--club-primary", heroPrimary);
      rootEl.style.setProperty("--club-secondary", heroSecondary);

      rootEl.innerHTML = `
        <div class="welcome-hero-stage">
          <canvas id="welcome-3d-hero"></canvas>
          <div class="welcome-hero-vignette">
            <span class="welcome-brand-kicker"><span class="live-pulse-dot" style="color:var(--emerald);"></span>2026/27 SEZONU • v${bInfo.version} • 10 BÜYÜK FUTBOL ÜLKESİ</span>
            <h1 class="welcome-brand-title">Başkan: Efsane Takım</h1>
            <p class="welcome-brand-sub">
              Transfermarkt ekonomisi, gerçekçi 3D stadyumlar ve 10 dev ligde kulüp başkanlığı deneyimi.
            </p>
            <div class="welcome-feature-pills">
              <span class="welcome-feature-pill">Transfermarkt Verileri</span>
              <span class="welcome-feature-pill">10 Dünya Ligi</span>
              <span class="welcome-feature-pill">3D Yayın & Stadyum Sesi</span>
            </div>
            <div id="welcome-version-strip" class="tabular" style="margin-top:9px; display:inline-flex; flex-wrap:wrap; align-items:center; gap:6px; padding:4px 10px; border-radius:999px; background:rgba(5,25,15,0.78); border:1px solid rgba(250,204,21,0.38); font-size:11px; color:#e2e8f0;">
              <strong style="color:var(--gold);">Sürüm v${bInfo.version}</strong>
              <span style="opacity:0.55;">•</span>
              <span>Güncelleme: <strong>${bInfo.updatedDateTr || bInfo.updatedDate}</strong></span>
              <span style="opacity:0.55;">•</span>
              <span style="color:#34d399; font-weight:700;">${bInfo.latestTaskId}</span>
            </div>
          </div>
        </div>

        <main class="screen-body" style="padding-top:14px; padding-bottom:28px; gap:11px;">
          ${savedGame && savedClub ? `
            <div id="btn-continue-career" class="save-resume-card tabular">
              <div style="display:flex; align-items:center; gap:11px; min-width:0;">
                ${window.renderClubCrestSVG(savedClub, 48)}
                <div style="min-width:0;">
                  <div class="display-font" style="font-size:11px; font-weight:800; color:var(--emerald); text-transform:uppercase; letter-spacing:0.08em;">Aktif Kariyere Devam Et</div>
                  <div class="display-font" style="font-size:20px; font-weight:800; text-transform:uppercase; line-height:1.06; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${savedClub.name}</div>
                  <div style="font-size:11.5px; color:var(--text-secondary);">
                    ${savedDiv?.name || ""} • ${E.getCalendarDate(savedGame).fullDate} (${E.getCalendarDate(savedGame).dayBadge}) • <strong>${E.formatEuro(savedGame.cash)}</strong>
                  </div>
                </div>
              </div>
              <span class="btn btn-primary btn-sm" style="flex-shrink:0;">${UI_SVG.play} Devam</span>
            </div>
          ` : ""}

          <button id="btn-start-takeover" class="mode-action-card">
            <div class="mode-icon-box">${UI_SVG.club}</div>
            <div style="flex:1; min-width:0;">
              <div class="display-font" style="font-size:18.5px; font-weight:800; text-transform:uppercase; letter-spacing:0.03em;">Mevcut Bir Kulübün Başkanlığını Devral</div>
              <div style="font-size:12px; color:var(--text-secondary); margin-top:2px;">
                Türkiye, İngiltere, İspanya, Almanya, İtalya, Fransa, Portekiz, Hollanda, Brezilya ve Arjantin liglerinden kulüp seçin.
              </div>
            </div>
            <span style="color:var(--emerald); font-weight:900; font-size:16px;">→</span>
          </button>

          <button id="btn-start-create" class="mode-action-card">
            <div class="mode-icon-box" style="color:var(--gold); border-color:rgba(244,196,48,0.42); background:linear-gradient(145deg, rgba(244,196,48,0.18), rgba(6,28,17,0.75));">${UI_SVG.shield}</div>
            <div style="flex:1; min-width:0;">
              <div class="display-font" style="font-size:18.5px; font-weight:800; text-transform:uppercase; letter-spacing:0.03em;">Sıfırdan Kendi Kulübünü Kur</div>
              <div style="font-size:12px; color:var(--text-secondary); margin-top:2px;">
                Armanızı, renklerinizi ve stadyumunuzu tasarlayın; alt ligden başlayarak kıta kupalarına yükselin.
              </div>
            </div>
            <span style="color:var(--gold); font-weight:900; font-size:16px;">→</span>
          </button>

          <div class="advisor-compact-bar">
            ${Art.renderAdvisorAvatar(40)}
            <div style="font-size:11.5px; color:var(--text-secondary); line-height:1.38;">
              <strong class="display-font" style="color:var(--gold); font-size:13px; letter-spacing:0.04em; text-transform:uppercase;">Genel Sekreter Yağız Arda Mazlum:</strong>
              Göreve başladığınız gün kulüp bilançosu, Transfermarkt kadro raporu ve 1 Temmuz yaz kampı masanızda hazır olacak.
            </div>
          </div>

          <button id="btn-welcome-feedback" type="button" class="btn btn-secondary btn-block" style="font-size:12.5px;">💡 Özellik İste / Hata Bildir (Otonom Geliştirme)</button>
        </main>
      `;

      const heroCanvas = document.getElementById("welcome-3d-hero");
      if (heroCanvas) {
        S3D.mountStadiumShowcase(heroCanvas, {
          readOnly: true,
          nightMode: true,
          viewMode: "interior",
          clubName: savedClub?.name || "Galatasaray",
          clubShort: savedClub?.short || "GS",
          stadiumName: savedClub?.stadiumName || "RAMS Park",
          capacity: savedClub?.capacity || 52500,
          primaryColor: savedClub?.primary || "#a90432",
          secondaryColor: savedClub?.secondary || "#fdb912",
          initialYaw: 0.36,
          initialPitch: 0.145,
          initialZoom: 1.06,
          upgrades: savedGame?.stadiumUpgrades || { stands: 4, roof: 4, vip: 4, turf: 4, plaza: 3, academyPitch: 3 }
        });
      }

      document.getElementById("btn-continue-career")?.addEventListener("click", () => {
        state = E.loadGame();
        syncClubTheme();
        selectedDivIdx = Math.max(0, state.divisions.findIndex((d) => d.clubIds.includes(state.userClubId)));
        window.scrollTo(0, 0);
        renderApp();
      });
      document.getElementById("btn-start-takeover").onclick = () => {
        setupForm.mode = "takeover";
        setupForm.step = "mode";
        renderNewCareerScreen();
      };
      document.getElementById("btn-start-create").onclick = () => {
        setupForm.mode = "create";
        setupForm.step = "mode";
        renderNewCareerScreen();
      };
      document.getElementById("btn-welcome-feedback")?.addEventListener("click", () => {
        openPlayerFeedbackDialog(savedGame);
      });
      return;
    }

    const countryButtons = window.GAME_DATA.countries.map((c) => `
      <button type="button" class="country-pill-btn ${c.id === setupForm.countryId ? "active" : ""}" data-country="${c.id}">
        <span class="country-pill-flag">${c.flag}</span>
        <span style="min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
          ${c.name}
          <span class="country-pill-sub">${c.tiers?.[0]?.name || ""}</span>
        </span>
      </button>
    `).join("");

    let modeBodyHTML = "";
    if (setupForm.mode === "create") {
      const bottomTier = country.tiers[country.tiers.length - 1];
      const customStartCash = Math.max(300000, Math.round((bottomTier.baseCash || 400000) * 0.85));
      const previewClub = { id: "CREATE_PREV", short: setupForm.short || "EFS", primary: setupForm.primary, secondary: setupForm.secondary, pattern: setupForm.pattern };
      rootEl.style.setProperty("--club-primary", setupForm.primary);

      modeBodyHTML = `
        <div class="surface-card perspective-stage" style="display:flex; align-items:center; gap:14px; border-top:2.5px solid var(--club-primary);">
          <div class="card-3d animate-3d-reveal" style="flex-shrink:0;">${window.renderClubCrestSVG(previewClub, 72)}</div>
          <div style="min-width:0;">
            <div class="display-font" style="font-weight:800; font-size:21px; text-transform:uppercase; line-height:1.05;">${setupForm.clubName || "Yeni Kulüp"}</div>
            <div style="font-size:12px; color:var(--text-secondary); margin-top:3px;">
              ${country.flag} ${bottomTier.name} • ${setupForm.stadiumName || "Efsane Arena"} (5.500)
            </div>
            <div style="margin-top:6px;">
              <span class="badge-chip chip-gold">Başlangıç Kasası: ${E.formatEuro(customStartCash)}</span>
            </div>
          </div>
        </div>

        <div class="surface-card" style="display:flex; flex-direction:column; gap:10px;">
          ${renderChairmanInputBlock()}
          <div style="display:grid; grid-template-columns: 1fr 94px; gap:8px;">
            <div>
              <label style="font-size:11.5px; font-weight:700; color:var(--text-secondary); display:block; margin-bottom:4px; text-transform:uppercase; letter-spacing:0.04em;">Kulüp Adı</label>
              <input id="inp-clubname" class="input-field" maxlength="24" value="${setupForm.clubName}" />
            </div>
            <div>
              <label style="font-size:11.5px; font-weight:700; color:var(--text-secondary); display:block; margin-bottom:4px; text-transform:uppercase; letter-spacing:0.04em;">Kısaltma</label>
              <input id="inp-short" class="input-field" maxlength="4" style="text-transform:uppercase;" value="${setupForm.short}" />
            </div>
          </div>
          <div>
            <label style="font-size:11.5px; font-weight:700; color:var(--text-secondary); display:block; margin-bottom:4px; text-transform:uppercase; letter-spacing:0.04em;">Stadyum Adı</label>
            <input id="inp-stadium" class="input-field" maxlength="26" value="${setupForm.stadiumName}" />
          </div>
          <div style="display:grid; grid-template-columns: 1fr 1fr 1fr; gap:8px; align-items:end;">
            <div>
              <label style="font-size:11.5px; font-weight:700; color:var(--text-secondary); display:block; margin-bottom:4px; text-transform:uppercase; letter-spacing:0.04em;">Ana Renk</label>
              <input id="inp-col1" type="color" class="input-field" style="padding:3px;" value="${setupForm.primary}" />
            </div>
            <div>
              <label style="font-size:11.5px; font-weight:700; color:var(--text-secondary); display:block; margin-bottom:4px; text-transform:uppercase; letter-spacing:0.04em;">İkinci Renk</label>
              <input id="inp-col2" type="color" class="input-field" style="padding:3px;" value="${setupForm.secondary}" />
            </div>
            <div>
              <label style="font-size:11.5px; font-weight:700; color:var(--text-secondary); display:block; margin-bottom:4px; text-transform:uppercase; letter-spacing:0.04em;">Desen</label>
              <select id="inp-pattern" class="select-field">
                <option value="0" ${setupForm.pattern === 0 ? "selected" : ""}>Üst Şerit</option>
                <option value="1" ${setupForm.pattern === 1 ? "selected" : ""}>Çubuklu</option>
                <option value="2" ${setupForm.pattern === 2 ? "selected" : ""}>Kuşaklı</option>
                <option value="3" ${setupForm.pattern === 3 ? "selected" : ""}>Yarı Yarıya</option>
              </select>
            </div>
          </div>
        </div>
      `;
    } else {
      const safeTierIdx = Math.min(setupForm.tierIndex, country.tiers.length - 1);
      const chosenTier = country.tiers[safeTierIdx];
      const safeClubIdx = Math.min(setupForm.clubIndex, chosenTier.clubs.length - 1);
      const rawClub = chosenTier.clubs[safeClubIdx];
      const rosterPreset = window.GAME_DATA.realRosters?.[rawClub[0]];
      const clubCash = rawClub[6] || chosenTier.baseCash;
      const clubOvr = rawClub[7] || chosenTier.baseOvr;
      const clubCap = rawClub[5] || chosenTier.baseCap;
      const previewTakeover = { id: "TAKE_PREV", short: rawClub[1], primary: rawClub[2], secondary: rawClub[3], pattern: safeClubIdx % 4 };
      const euroBadge = getEuroSpotBadgeForSetup(country, safeTierIdx, safeClubIdx);

      rootEl.style.setProperty("--club-primary", rawClub[2]);

      modeBodyHTML = `
        <div class="surface-card perspective-stage tabular" style="display:flex; align-items:center; gap:13px; border-top:2.5px solid var(--club-primary);">
          <div class="card-3d animate-3d-reveal" style="flex-shrink:0;">${window.renderClubCrestSVG(previewTakeover, 70)}</div>
          <div style="flex:1; min-width:0;">
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <span class="display-font" style="font-weight:800; font-size:21px; text-transform:uppercase; line-height:1.05;">${rawClub[0]}</span>
              ${euroBadge}
            </div>
            <div style="font-size:12px; color:var(--text-secondary); margin-top:3px;">
              ${rawClub[4]} (${clubCap.toLocaleString("tr-TR")}) • Bütçe: <strong style="color:var(--emerald);">${E.formatEuro(clubCash)}</strong>
            </div>
            <div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:6px;">
              <span class="badge-chip chip-gold">Takım Gücü ${clubOvr}</span>
              ${rosterPreset ? `<span class="badge-chip chip-green">Güncel Kadro${rosterPreset.manager ? ` • TD: ${rosterPreset.manager[0]}` : ""}</span>` : ""}
            </div>
          </div>
        </div>

        <div class="surface-card" style="display:flex; flex-direction:column; gap:10px;">
          ${renderChairmanInputBlock()}
          <div>
            <div style="font-size:11.5px; font-weight:700; color:var(--text-secondary); margin-bottom:5px; text-transform:uppercase; letter-spacing:0.04em;">Lig Kademesi</div>
            <div class="sub-tabs">
              ${country.tiers.map((t, idx) => `
                <button type="button" class="sub-tab ${idx === safeTierIdx ? "active" : ""}" data-setup-tier="${idx}">
                  ${t.level}. Lig • ${t.name}
                </button>
              `).join("")}
            </div>
          </div>
          <div>
            <div style="font-size:11.5px; font-weight:700; color:var(--text-secondary); margin-bottom:5px; text-transform:uppercase; letter-spacing:0.04em;">Kulüp Seçin (${chosenTier.clubs.length} Kulüp)</div>
            <div class="club-pick-list tabular">
              ${chosenTier.clubs.map((c, idx) => {
                const cObj = { id: `pick_${idx}`, short: c[1], primary: c[2], secondary: c[3], pattern: idx % 4 };
                const cOvr = c[7] || chosenTier.baseOvr;
                const cCash = c[6] || chosenTier.baseCash;
                const cCap = c[5] || chosenTier.baseCap;
                const euChip = getEuroSpotBadgeForSetup(country, safeTierIdx, idx);
                return `
                  <div class="club-pick-card ${idx === safeClubIdx ? "selected" : ""}" data-setup-club="${idx}">
                    <div style="display:flex; align-items:center; gap:9px; min-width:0;">
                      ${window.renderClubCrestSVG(cObj, 36)}
                      <div style="min-width:0;">
                        <div style="font-weight:800; font-size:13.5px; display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
                          <span>${c[0]}</span>
                          ${euChip}
                        </div>
                        <div style="font-size:11px; color:var(--text-secondary);">
                          ${c[4]} (${(cCap / 1000).toFixed(1)}B) • Bütçe ${E.formatEuro(cCash)}
                        </div>
                      </div>
                    </div>
                    <span class="ovr-badge ${cOvr >= 80 ? "ovr-high" : ""}">${cOvr}</span>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      `;
    }

    rootEl.innerHTML = `
      <main class="screen-body" style="padding-top:14px; padding-bottom:28px;">
        <div style="display:flex; align-items:center; justify-content:space-between;">
          <button id="btn-back-welcome" class="btn btn-secondary btn-sm">← Ana Ekran</button>
          <span class="display-font" style="font-weight:800; font-size:17px; text-transform:uppercase; letter-spacing:0.05em;">${setupForm.mode === "create" ? "Kulüp Tasarla" : "Kulüp Devral"}</span>
          <span style="width:74px;"></span>
        </div>

        <div>
          <div style="font-size:11.5px; font-weight:700; color:var(--text-secondary); margin-bottom:6px; text-transform:uppercase; letter-spacing:0.04em;">Ülke & Futbol Federasyonu (10 Dev Ülke)</div>
          <div class="country-grid-10">${countryButtons}</div>
        </div>

        ${modeBodyHTML}

        <div class="surface-card" style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:11px 13px;">
          <div>
            <div class="display-font" style="font-weight:800; font-size:15px; text-transform:uppercase; letter-spacing:0.04em;">Kampanyalı Başkanlık Seçimleri</div>
            <div style="font-size:11px; color:var(--text-secondary);">${setupForm.electionMode ? "Her sezon sonunda bütçeli ve propagandalı seçim kongresi yapılır" : "Seçimsiz Onursal Başkan modu"}</div>
          </div>
          <button id="btn-setup-election" class="btn ${setupForm.electionMode ? "btn-gold" : "btn-secondary"} btn-sm">${setupForm.electionMode ? "Açık" : "Kapalı"}</button>
        </div>

        <button id="btn-launch-career" class="btn btn-gold btn-block single-day-cta">${UI_SVG.play}<span>Başkanlık Mazbatasını Al ve Sezona Başla</span></button>
      </main>
    `;

    document.getElementById("btn-back-welcome").onclick = () => { setupForm.step = "welcome"; renderNewCareerScreen(); };
    document.getElementById("btn-setup-election").onclick = () => { setupForm.electionMode = !setupForm.electionMode; renderNewCareerScreen(); };
    rootEl.querySelectorAll("[data-country]").forEach((btn) => {
      btn.onclick = () => { setupForm.countryId = btn.dataset.country; setupForm.tierIndex = 0; setupForm.clubIndex = 0; renderNewCareerScreen(); };
    });
    rootEl.querySelectorAll("[data-setup-tier]").forEach((btn) => {
      btn.onclick = () => { setupForm.tierIndex = Number(btn.dataset.setupTier); setupForm.clubIndex = 0; renderNewCareerScreen(); };
    });
    rootEl.querySelectorAll("[data-setup-club]").forEach((card) => {
      card.onclick = () => { setupForm.clubIndex = Number(card.dataset.setupClub); renderNewCareerScreen(); };
    });

    const syncPresetHighlights = (val) => {
      const trimmed = String(val || "").trim();
      rootEl.querySelectorAll("[data-preset-chairman]").forEach((chip) => {
        chip.classList.toggle("active", chip.dataset.presetChairman === trimmed);
      });
    };

    rootEl.querySelectorAll("[data-preset-chairman]").forEach((chip) => {
      chip.onclick = () => {
        const chosen = chip.dataset.presetChairman;
        setupForm.chairmanName = chosen;
        const inp = document.getElementById("inp-chairman");
        if (inp) inp.value = chosen;
        syncPresetHighlights(chosen);
      };
    });

    const bindInput = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.oninput = () => {
        setupForm[key] = el.value;
        if (key === "chairmanName") syncPresetHighlights(el.value);
        if (key === "short" || key === "primary" || key === "secondary" || key === "pattern") {
          setupForm.pattern = Number(setupForm.pattern || 0);
          renderNewCareerScreen();
        }
      };
    };
    bindInput("inp-chairman", "chairmanName");
    bindInput("inp-clubname", "clubName");
    bindInput("inp-short", "short");
    bindInput("inp-stadium", "stadiumName");
    bindInput("inp-col1", "primary");
    bindInput("inp-col2", "secondary");
    bindInput("inp-pattern", "pattern");

    document.getElementById("btn-launch-career").onclick = () => {
      if (!String(setupForm.chairmanName || "").trim()) {
        setupForm.chairmanName = PRESET_CHAIRMAN_NAMES[0];
      }
      state = E.buildNewGameState(setupForm);
      syncClubTheme();
      activeTab = "home";
      selectedDivIdx = Math.max(0, state.divisions.findIndex((d) => d.clubIds.includes(state.userClubId)));
      activeModal = { type: "onboarding", stepIdx: 0 };
      window.scrollTo(0, 0);
      renderApp();
    };
  }

  /* ========================================================================
     FC27 YAYIN KALİTESİNDE 3D CANLI MAÇ & MAÇ SONU RAPORU
     ======================================================================== */
  function renderFcMatchReportHTML(rep) {
    if (!rep) return "";
    const st = rep.stats || {};
    const statRows = [
      { lbl: "Topa Sahip Olma", h: `%${st.homePoss ?? 50}`, a: `%${st.awayPoss ?? 50}`, hp: st.homePoss ?? 50 },
      { lbl: "Gol Beklentisi (xG)", h: (st.hXg ?? 0).toFixed(2), a: (st.aXg ?? 0).toFixed(2), hp: Math.round(((st.hXg || 0.01) / ((st.hXg || 0.01) + (st.aXg || 0.01))) * 100) },
      { lbl: "Toplam Şut", h: st.hShots ?? 0, a: st.aShots ?? 0, hp: Math.round(((st.hShots || 0.1) / ((st.hShots || 0.1) + (st.aShots || 0.1))) * 100) },
      { lbl: "İsabetli Şut", h: st.hOnTarget ?? 0, a: st.aOnTarget ?? 0, hp: Math.round(((st.hOnTarget || 0.1) / ((st.hOnTarget || 0.1) + (st.aOnTarget || 0.1))) * 100) },
      { lbl: "Pas İsabeti", h: `%${st.hPassAcc ?? 80}`, a: `%${st.aPassAcc ?? 78}`, hp: Math.round(((st.hPassAcc || 50) / ((st.hPassAcc || 50) + (st.aPassAcc || 50))) * 100) },
      { lbl: "Korner", h: st.hCorners ?? 0, a: st.aCorners ?? 0, hp: Math.round(((st.hCorners || 0.1) / ((st.hCorners || 0.1) + (st.aCorners || 0.1))) * 100) },
      { lbl: "Sarı Kart", h: st.hYellow ?? 0, a: st.aYellow ?? 0, hp: Math.round(((st.hYellow || 0.1) / ((st.hYellow || 0.1) + (st.aYellow || 0.1))) * 100) }
    ];

    const outcomeTag = rep.won
      ? `<span class="badge-chip chip-green">GALİBİYET</span>`
      : rep.drew
        ? `<span class="badge-chip chip-amber">BERABERLİK</span>`
        : `<span class="badge-chip chip-red">MAĞLUBİYET</span>`;

    return `
      <div class="fc-ft-hero tabular">
        <div class="fc-ft-kicker">
          <span>${rep.badge || "MÜSABAKA RAPORU"}${rep.weather ? ` • ${rep.weather.icon} ${rep.weather.short}` : ""}</span>
          <span>${rep.dateText || ""}</span>
        </div>
        <div class="fc-ft-scoreboard">
          <div class="team-col">
            ${window.renderClubCrestSVG(rep.homeClub, 46)}
            <div class="team-col-name">${rep.homeClub.name}</div>
          </div>
          <div style="display:flex; flex-direction:column; align-items:center; gap:5px;">
            <div class="fc-ft-score">${rep.hg} - ${rep.ag}</div>
            ${rep.penText ? `<span class="badge-chip chip-gold">${rep.penText}</span>` : outcomeTag}
          </div>
          <div class="team-col">
            ${window.renderClubCrestSVG(rep.awayClub, 46)}
            <div class="team-col-name">${rep.awayClub.name}</div>
          </div>
        </div>

        ${(rep.homeScorers?.length || rep.awayScorers?.length) ? `
          <div class="fc-scorers-grid">
            <div>${(rep.homeScorers || []).map((g) => `<div><strong>${g.min}'</strong> ${g.name}</div>`).join("") || `<span style="color:var(--text-muted);">—</span>`}</div>
            <div style="text-align:right;">${(rep.awayScorers || []).map((g) => `<div>${g.name} <strong>${g.min}'</strong></div>`).join("") || `<span style="color:var(--text-muted);">—</span>`}</div>
          </div>
        ` : ""}

        ${rep.motm ? `
          <div class="mvp-broadcast-card">
            ${Art.renderPlayerAvatar({ name: rep.motm.name, pos: rep.motm.pos, age: rep.motm.age || 25, ovr: rep.motm.ovr || 80 }, rep.motm.team === rep.homeClub.short ? rep.homeClub : rep.awayClub, 48)}
            <div style="flex:1; min-width:0;">
              <div class="display-font" style="font-size:10.5px; font-weight:800; color:var(--gold); letter-spacing:0.08em; text-transform:uppercase;">⭐ MAÇIN ADAMI (MVP)</div>
              <div class="display-font" style="font-size:17px; font-weight:800; text-transform:uppercase; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${rep.motm.name}</div>
              <div style="font-size:11px; color:var(--text-secondary);">${rep.motm.team} • ${rep.motm.pos} • ${rep.motm.ovr || 80} OVR${rep.motm.goals > 0 ? ` • ⚽ ${rep.motm.goals} Gol` : ""}</div>
            </div>
            <div class="fc-motm-rating">${rep.motm.rating}</div>
          </div>
        ` : ""}

        <div style="display:flex; flex-direction:column; gap:7px; padding-top:4px;">
          <div class="card-title" style="margin-bottom:2px;">MAÇ İSTATİSTİKLERİ (MATCH FACTS)</div>
          ${statRows.map((r) => `
            <div>
              <div class="stat-pair-bar">
                <strong>${r.h}</strong>
                <div style="text-align:center; color:var(--text-secondary); font-size:11px; text-transform:uppercase; letter-spacing:0.04em;">${r.lbl}</div>
                <strong style="text-align:right;">${r.a}</strong>
              </div>
              <div class="dual-track" style="margin-top:3px;">
                <div style="width:${r.hp}%; background:${rep.homeClub.primary || "var(--emerald)"};"></div>
                <div style="width:${100 - r.hp}%; background:${rep.awayClub.primary === rep.homeClub.primary ? "#38bdf8" : (rep.awayClub.primary || "var(--sky)")};"></div>
              </div>
            </div>
          `).join("")}
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; padding-top:8px; border-top:1px solid var(--border-hairline); font-size:12px;">
          <span style="color:var(--text-secondary);">
            ${rep.attendance > 0 ? `Seyirci: ${rep.attendance.toLocaleString("tr-TR")} • Gişe: ${E.formatEuro(rep.gateIncome)}` : "Deplasman / Tarafsız Saha"}
          </span>
          <strong style="color:${rep.netDelta >= 0 ? "var(--emerald)" : "var(--crimson)"};">
            ${rep.netDelta >= 0 ? "+" : ""}${E.formatEuro(rep.netDelta)}
          </strong>
        </div>
        ${rep.weatherAttendanceNote ? `<div class="weather-attendance-note" style="font-size:11.5px; color:var(--text-secondary); padding-top:3px;">${rep.weatherAttendanceNote}</div>` : ""}
        ${rep.cupNote ? `<div style="font-size:12px; font-weight:700; color:var(--gold);">${rep.cupNote}</div>` : ""}

        ${(rep.otherResults || []).length > 0 ? `
          <div style="padding-top:8px; border-top:1px solid var(--border-hairline);">
            <div class="card-title" style="margin-bottom:7px;">GÜNÜN DİĞER SONUÇLARI</div>
            <div class="fc-other-grid">
              ${rep.otherResults.map((m) => `
                <div class="fc-other-item">
                  <span>${m.home}</span>
                  <span class="fc-other-score">${m.hg} - ${m.ag}</span>
                  <span>${m.away}</span>
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  function drawLiveRadar(snap, homeCol, awayCol) {
    const c = document.getElementById("live-radar-canvas");
    if (!c || !snap) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);

    // Saha çizgileri
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 1;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.beginPath();
    ctx.moveTo(w / 2, 4); ctx.lineTo(w / 2, h - 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeRect(4, h / 2 - 14, 15, 28);
    ctx.strokeRect(w - 19, h / 2 - 14, 15, 28);

    const toX = (wx) => 4 + ((wx + 52) / 104) * (w - 8);
    const toY = (wz) => 4 + ((wz + 34) / 68) * (h - 8);

    // Şut & orta top izi
    if (snap.ballTrail && snap.ballTrail.length > 1) {
      ctx.strokeStyle = "rgba(244, 196, 48, 0.72)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      snap.ballTrail.forEach((pt, idx) => {
        const px = toX(pt.x), py = toY(pt.z);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    snap.actors.forEach((a, idx) => {
      const isCarrier = idx === snap.carrierIdx;
      ctx.fillStyle = a.gk ? "#facc15" : (a.team === 0 ? homeCol : awayCol);
      ctx.beginPath();
      ctx.arc(toX(a.x), toY(a.z), isCarrier ? 3.5 : (a.gk ? 2.4 : 2.7), 0, Math.PI * 2);
      ctx.fill();
      if (isCarrier) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

    // Top
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(toX(snap.ballX), toY(snap.ballZ), 3.1, 0, Math.PI * 2);
    ctx.fill();
  }

  function updateFloatingPlayerTag(snap) {
    const tag = document.getElementById("fc-player-tag");
    if (!tag) return;
    if (!snap || !snap.carrierScreen || !snap.carrierScreen.visible || !snap.carrierName) {
      tag.classList.remove("show");
      tag.style.display = "none";
      return;
    }
    const clampedX = Math.max(16, Math.min(84, snap.carrierScreen.x * 100));
    const clampedY = Math.max(16, Math.min(76, snap.carrierScreen.y * 100 - 2));
    tag.textContent = snap.carrierName;
    tag.classList.add("show");
    tag.classList.toggle("away", snap.carrierTeam === 1);
    tag.style.left = `${clampedX.toFixed(1)}%`;
    tag.style.top = `${clampedY.toFixed(1)}%`;
    tag.style.display = "inline-block";
  }

  function startMatchScreen() {
    const session = E.createLiveMatchSession(state);
    if (!session) return;
    resetDaySpamGuard();
    liveSession = session;
    liveSpeed = 1;
    livePaused = false;
    liveSubOutId = null;
    renderLiveMatchView();
  }

  function skipMatchToResultFromHome() {
    resetDaySpamGuard();
    const res = E.simulateMatchToResult(state);
    if (!res.ok) {
      showToast(res.msg || "Maç simüle edilemedi.");
      return;
    }
    const { session, summary } = res;
    SFX?.playWhistle?.("fulltime");
    if (summary?.wonMajorTrophy || summary?.trophyWon || summary?.cupWon) {
      SFX?.playTrophyFanfare?.();
    }
    const penNote = session.penText ? ` (${session.penText})` : "";
    showToast(`⚡ MS: ${session.homeClub.short} ${session.hg} - ${session.ag} ${session.awayClub.short}${penNote}`);
    if (summary?.jobCrisis) {
      activeModal = { type: "jobOffers", data: summary.jobCrisis };
    } else if (summary?.seasonSummary) {
      activeModal = { type: "seasonEnd", data: summary.seasonSummary };
    } else if (summary?.matchReport) {
      activeModal = { type: "matchReport", data: summary.matchReport };
    }
    renderApp();
  }

  function skipLiveMatchToResult() {
    if (!liveSession || liveSession.finished) return;
    resetDaySpamGuard();
    if (liveTimer) {
      clearTimeout(liveTimer);
      clearInterval(liveTimer);
      liveTimer = null;
    }
    livePaused = false;
    liveSubOutId = null;
    const decSlot = document.getElementById("live-decision-slot");
    const subSlot = document.getElementById("live-sub-slot");
    if (decSlot) decSlot.innerHTML = "";
    if (subSlot) subSlot.innerHTML = "";
    SFX?.stopAmbience?.();
    S3D.stopLiveMatch();
    const res = E.simulateMatchToResult(state, liveSession);
    if (!res.ok) return;
    SFX?.playWhistle?.("fulltime");
    if (res.summary?.trophyWon || res.summary?.cupWon) SFX?.playTrophyFanfare?.();
    updateLiveMatchHUD();
    renderFulltimeControls(res.summary);
  }

  function showGoalBroadcastOverlay(scorerText) {
    const ov = document.getElementById("fc-goal-overlay");
    const sc = document.getElementById("fc-goal-scorer");
    if (!ov || !sc) return;
    sc.textContent = scorerText || "GOL";
    ov.classList.add("show");
    clearTimeout(goalBannerTimeout);
    goalBannerTimeout = setTimeout(() => {
      const cur = document.getElementById("fc-goal-overlay");
      if (cur) cur.classList.remove("show");
    }, 2200);
  }

  function showMatchActionPill(label, kind) {
    const pill = document.getElementById("fc-action-pill");
    if (!pill || !label) return;
    pill.textContent = label;
    pill.className = `fc-action-pill show kind-${kind || "info"}`;
    clearTimeout(actionPillTimeout);
    actionPillTimeout = setTimeout(() => {
      const cur = document.getElementById("fc-action-pill");
      if (cur) cur.classList.remove("show");
    }, kind === "goal" ? 2100 : 1250);
  }

  function getMatchTickDelayMs(eventKind) {
    const spd = liveSpeed;
    if (eventKind === "goal") return spd === 4 ? 500 : spd === 2 ? 1100 : 2300;
    if (eventKind === "save" || eventKind === "post" || eventKind === "corner" || eventKind === "freekick") {
      return spd === 4 ? 260 : spd === 2 ? 550 : 1150;
    }
    if (eventKind === "card" || eventKind === "injury") {
      return spd === 4 ? 220 : spd === 2 ? 480 : 1050;
    }
    return spd === 4 ? 85 : spd === 2 ? 185 : 360;
  }

  function scheduleNextMatchTick(delayMs) {
    if (liveTimer) {
      clearTimeout(liveTimer);
      clearInterval(liveTimer);
      liveTimer = null;
    }
    if (!liveSession || liveSession.finished || livePaused || liveSession.pendingDecision) return;
    liveTimer = setTimeout(stepMatchTick, delayMs);
  }

  function renderLiveDecisionCard(dec) {
    const slot = document.getElementById("live-decision-slot");
    if (!slot || !dec) return;
    SFX?.playWhistle("foul");
    slot.innerHTML = `
      <section class="live-decision-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <span class="badge-chip chip-gold">⚡ KRİTİK MAÇ ANI • ${liveSession.minute}'</span>
          <span style="font-size:11px; color:var(--text-muted); font-weight:700;">KARAR BEKLENİYOR</span>
        </div>
        <div class="live-decision-title">${dec.title}</div>
        <p style="margin:0; font-size:12px; color:var(--text-secondary); line-height:1.42;">${dec.body}</p>
        <div style="display:flex; flex-direction:column; gap:6px;">
          ${dec.options.map((opt, idx) => `
            <button type="button" class="live-decision-btn" data-live-dec="${idx}">
              <strong style="font-size:12.5px; color:#fff;">${opt.label}</strong>
              <span style="font-size:11px; color:var(--text-secondary);">${opt.hint}</span>
            </button>
          `).join("")}
        </div>
      </section>
    `;

    slot.querySelectorAll("[data-live-dec]").forEach((btn) => {
      btn.onclick = () => {
        if (!liveSession) return;
        SFX?.playClick();
        const res = E.resolveLiveMatchDecision(state, liveSession, Number(btn.dataset.liveDec));
        slot.innerHTML = "";
        if (res?.event3D) {
          S3D.triggerMatchEvent(res.event3D);
          if (res.event3D.label) showMatchActionPill(res.event3D.label, res.event3D.type);
          if (res.goal) {
            SFX?.playGoalRoar();
            const lastSc = liveSession.scorers[liveSession.scorers.length - 1];
            if (lastSc) showGoalBroadcastOverlay(`${lastSc.team} • ${lastSc.name} (${lastSc.min}')`);
            S3D.updateMatchScoreboard({
              homeShort: liveSession.homeClub.short,
              awayShort: liveSession.awayClub.short,
              hg: liveSession.hg,
              ag: liveSession.ag,
              minute: liveSession.minute,
              eventText: "GOOOOL!",
              isGoal: true
            });
          } else if (res.event3D.type === "save") {
            SFX?.playSaveCrowd();
          } else if (res.event3D.type === "card") {
            SFX?.playWhistle("foul");
          }
        }
        updateLiveMatchHUD();
        livePaused = false;
        S3D.setLivePaused(false);
        const pBtn = document.getElementById("btn-live-pause");
        if (pBtn) pBtn.textContent = "Duraklat";
        scheduleNextMatchTick(getMatchTickDelayMs(res?.goal ? "goal" : "save"));
      };
    });
  }

  function closeLiveSubDrawer(resumePlay = true) {
    liveSubOutId = null;
    const slot = document.getElementById("live-sub-slot");
    if (slot) slot.innerHTML = "";
    if (resumePlay && liveSession && !liveSession.finished && !liveSession.pendingDecision) {
      livePaused = false;
      S3D.setLivePaused(false);
      const pBtn = document.getElementById("btn-live-pause");
      if (pBtn) pBtn.textContent = "Duraklat";
      scheduleNextMatchTick(getMatchTickDelayMs());
    }
  }

  function renderLiveSubDrawer() {
    const slot = document.getElementById("live-sub-slot");
    if (!slot || !liveSession || liveSession.finished) return;
    const activeIds = liveSession.activeLineupIds || state.lineupIds;
    const activeSet = new Set(activeIds);
    const outSet = new Set(liveSession.subbedOutIds || []);
    const onPitch = activeIds.map((id) => state.squad.find((p) => p.id === id)).filter(Boolean);
    const bench = state.squad
      .filter((p) => !activeSet.has(p.id) && !outSet.has(p.id) && (p.injuryWeeks || 0) <= 0 && (p.suspendedMatches || 0) <= 0)
      .sort((a, b) => b.ovr - a.ovr);

    const outPlayer = liveSubOutId ? state.squad.find((p) => p.id === liveSubOutId) : null;

    slot.innerHTML = `
      <section class="live-sub-drawer">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <strong class="display-font" style="color:var(--emerald); font-size:14px; letter-spacing:0.05em;">
            🔄 OYUNCU DEĞİŞİKLİĞİ (${liveSession.subsUsed}/${liveSession.maxSubs})
          </strong>
          <button type="button" id="btn-close-live-sub" class="canvas-mini-btn">Kapat & Devam</button>
        </div>
        ${!outPlayer ? `
          <div style="font-size:11.5px; color:var(--text-secondary);">1. Adım: Sahadan çıkacak oyuncuyu seçin:</div>
          <div class="live-sub-grid">
            ${onPitch.map((p) => `
              <button type="button" class="live-sub-chip" data-sub-out="${p.id}">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:4px;">
                  <span><span class="pos-tag pos-${p.pos}" style="font-size:9px; padding:1px 4px;">${p.pos}</span> <strong>${shortLastName(p.name)}</strong></span>
                  <span style="color:var(--gold); font-weight:800;">${p.ovr}</span>
                </div>
                <span style="font-size:10px; color:var(--text-muted);">Kondisyon %${p.stamina ?? 88}</span>
              </button>
            `).join("")}
          </div>
        ` : `
          <div style="font-size:11.5px; color:var(--gold);">
            2. Adım: <strong>${outPlayer.name} (${outPlayer.pos})</strong> yerine girecek yedek oyuncuyu seçin:
          </div>
          <div class="live-sub-grid">
            ${bench.length === 0
              ? `<div style="grid-column:1/-1; font-size:12px; color:var(--text-muted);">Uygun yedek oyuncu kalmadı.</div>`
              : bench.map((p) => `
                <button type="button" class="live-sub-chip ${p.pos === outPlayer.pos ? "selected" : ""}" data-sub-in="${p.id}">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:4px;">
                    <span><span class="pos-tag pos-${p.pos}" style="font-size:9px; padding:1px 4px;">${p.pos}</span> <strong>${shortLastName(p.name)}</strong></span>
                    <span style="color:var(--emerald); font-weight:800;">${p.ovr}</span>
                  </div>
                  <span style="font-size:10px; color:var(--text-secondary);">${p.pos === outPlayer.pos ? "✓ Birebir Mevki" : "Alternatif"} • %${p.stamina ?? 96}</span>
                </button>
              `).join("")
            }
          </div>
          <button type="button" id="btn-back-sub-step" class="btn btn-secondary btn-sm">← Çıkacak Oyuncuyu Değiştir</button>
        `}
      </section>
    `;

    document.getElementById("btn-close-live-sub")?.addEventListener("click", () => closeLiveSubDrawer(true));
    document.getElementById("btn-back-sub-step")?.addEventListener("click", () => { liveSubOutId = null; renderLiveSubDrawer(); });
    slot.querySelectorAll("[data-sub-out]").forEach((btn) => {
      btn.onclick = () => {
        SFX?.playClick();
        liveSubOutId = btn.dataset.subOut;
        renderLiveSubDrawer();
      };
    });
    slot.querySelectorAll("[data-sub-in]").forEach((btn) => {
      btn.onclick = () => {
        const res = E.makeLiveSubstitution(state, liveSession, liveSubOutId, btn.dataset.subIn);
        if (res.ok) {
          SFX?.playWhistle("foul");
          const labelName = res.inShort || shortLastName(res.inName || "");
          if (typeof S3D.updateActorName === "function") {
            S3D.updateActorName(res.teamIdx, res.slotIdx, labelName);
          }
          showMatchActionPill(`🔄 ${labelName} OYUNDA`, "info");
          showToast(res.msg || `${res.inName} oyuna girdi!`);
          const subBtn = document.getElementById("btn-open-live-sub");
          if (subBtn) subBtn.textContent = `🔄 Değişiklik (${liveSession.subsUsed}/${liveSession.maxSubs})`;
          updateLiveMatchHUD();
          closeLiveSubDrawer(true);
        } else {
          showToast(res.msg);
        }
      };
    });
  }

  function stepMatchTick() {
    if (!liveSession || liveSession.finished || livePaused || liveSession.pendingDecision) return;
    const prevGoals = (liveSession.scorers || []).length;
    const stepRes = E.stepLiveMatchMinute(state, liveSession);
    const ev3d = stepRes.event3D;

    if (ev3d) {
      S3D.triggerMatchEvent(ev3d);
      if (ev3d.label) showMatchActionPill(ev3d.label, ev3d.type);
    } else if (stepRes.impulse) {
      S3D.pushLiveImpulse(stepRes.impulse.x, stepRes.impulse.z, stepRes.impulse.goal);
    }

    if (stepRes.goal && liveSession.scorers.length > prevGoals) {
      const lastSc = liveSession.scorers[liveSession.scorers.length - 1];
      const userShort = state.clubs[state.userClubId]?.short;
      const isUserGoal = lastSc?.team === userShort;
      SFX?.playGoalRoar(isUserGoal);
      SFX?.setCrowdExcitement(isUserGoal ? 1.0 : 0.45);
      showGoalBroadcastOverlay(`${lastSc.team} • ${lastSc.name} (${lastSc.min}')`);
    } else if (ev3d?.type === "save") {
      SFX?.playSaveCrowd();
      SFX?.setCrowdExcitement(0.75);
    } else if (ev3d?.type === "post") {
      SFX?.playPostHit();
      SFX?.setCrowdExcitement(0.85);
    } else if (ev3d?.type === "card") {
      SFX?.playCardBoo(Boolean(ev3d.isRed));
      SFX?.setCrowdExcitement(0.65);
    } else if (ev3d?.type === "freekick" || ev3d?.type === "corner") {
      SFX?.playWhistle("foul");
      SFX?.setCrowdExcitement(0.68);
    } else if (ev3d?.type === "attack") {
      if (Math.random() < 0.42) SFX?.playKick(0.72);
      SFX?.setCrowdExcitement(0.55);
    } else if (liveSession.minute % 4 === 0) {
      SFX?.setCrowdExcitement(liveSession.minute >= 78 ? 0.58 : 0.22);
    }

    // 3D Stadyum Jumbotron'unu olaylarda veya her 5 dakikada bir güncelle
    if (stepRes.goal || stepRes.halftime || stepRes.fulltime || ev3d?.type === "kickoff" || (liveSession.minute % 5 === 0)) {
      S3D.updateMatchScoreboard({
        homeShort: liveSession.homeClub.short,
        awayShort: liveSession.awayClub.short,
        hg: liveSession.hg,
        ag: liveSession.ag,
        minute: liveSession.minute,
        eventText: stepRes.goal ? "GOOOOL!" : (ev3d?.label || liveSession.venueName),
        isGoal: Boolean(stepRes.goal)
      });
    }

    updateLiveMatchHUD();

    if (stepRes.decision) {
      if (liveTimer) { clearTimeout(liveTimer); liveTimer = null; }
      livePaused = true;
      S3D.setLivePaused(true);
      SFX?.playTension();
      renderLiveDecisionCard(stepRes.decision);
      return;
    }

    if (stepRes.halftime) {
      if (liveTimer) { clearTimeout(liveTimer); liveTimer = null; }
      SFX?.playWhistle("halftime");
      S3D.setLivePaused(true);
      renderHalftimeBox();
      return;
    }
    if (stepRes.fulltime) {
      if (liveTimer) { clearTimeout(liveTimer); liveTimer = null; }
      SFX?.playWhistle("fulltime");
      SFX?.stopAmbience();
      S3D.stopLiveMatch();
      const summary = E.finalizeWeekAfterMatch(state, liveSession);
      if (summary?.trophyWon || summary?.cupWon) SFX?.playTrophyFanfare();
      renderFulltimeControls(summary);
      return;
    }

    scheduleNextMatchTick(getMatchTickDelayMs(ev3d?.type));
  }

  function setLiveTimerSpeed(spd) {
    if (liveSession?.pendingDecision) return;
    liveSpeed = spd;
    livePaused = false;
    const subSlot = document.getElementById("live-sub-slot");
    if (subSlot) subSlot.innerHTML = "";
    liveSubOutId = null;
    S3D.setLivePaused(false);
    const pBtn = document.getElementById("btn-live-pause");
    if (pBtn) pBtn.textContent = "Duraklat";
    document.querySelectorAll("[data-spd]").forEach((b) => b.classList.toggle("active", Number(b.dataset.spd) === spd));
    scheduleNextMatchTick(getMatchTickDelayMs());
  }

  function toggleLiveMatchPause() {
    if (!liveSession || liveSession.finished || liveSession.pendingDecision) return;
    livePaused = !livePaused;
    S3D.setLivePaused(livePaused);
    if (livePaused) SFX?.stopAmbience();
    else SFX?.startAmbience(E.isDerbyMatch(liveSession.homeClub, liveSession.awayClub));
    const pBtn = document.getElementById("btn-live-pause");
    if (pBtn) pBtn.textContent = livePaused ? "Devam Et" : "Duraklat";
    if (livePaused) {
      if (liveTimer) { clearTimeout(liveTimer); liveTimer = null; }
    } else {
      scheduleNextMatchTick(getMatchTickDelayMs());
    }
  }

  function hexColorDist(a, b) {
    const parse = (h) => {
      const m = String(h || "").trim().match(/^#?([0-9a-f]{6})$/i);
      if (!m) return [128, 128, 128];
      const n = parseInt(m[1], 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    const [r1, g1, b1] = parse(a);
    const [r2, g2, b2] = parse(b);
    return Math.hypot(r1 - r2, g1 - g2, b1 - b2);
  }

  function resolveAwayKitColors(homeClub, awayClub) {
    const hp = homeClub?.primary || "#a90432";
    const ap = awayClub?.primary || "#0ea5e9";
    const as = awayClub?.secondary || "#f8fafc";
    if (hexColorDist(hp, ap) >= 125) {
      return { primary: ap, secondary: as };
    }
    if (hexColorDist(hp, as) >= 125) {
      return { primary: as, secondary: ap };
    }
    const fallback = hexColorDist(hp, "#f8fafc") >= 140 ? "#f8fafc" : "#38bdf8";
    return { primary: fallback, secondary: ap };
  }

  function renderLiveMatchView() {
    stopAllLoops();
    const s = liveSession;
    const awayKit = resolveAwayKitColors(s.homeClub, s.awayClub);
    const awayCol = awayKit.primary;
    s._awayKitPrimary = awayKit.primary;
    s._awayKitSecondary = awayKit.secondary;
    const stadiumName = s.venueName || s.homeClub.stadiumName || "Stadyum";
    const hCap = s.homeClub.capacity || 30000;
    const homeUpg = s.isHome && !s.isFinal
      ? state.stadiumUpgrades
      : {
          stands: hCap >= 48000 ? 4 : hCap >= 28000 ? 3 : 2,
          roof: hCap >= 26000 ? 3 : 2,
          vip: hCap >= 36000 ? 3 : 2,
          turf: hCap >= 35000 ? 4 : 3
        };

    const curSoundMode = state.soundMode || (state.soundEnabled === false ? "mute" : "all");
    SFX?.setMode(curSoundMode);
    const isDerbyGame = E.isDerbyMatch(s.homeClub, s.awayClub);
    const soundIcon = curSoundMode === "all" ? "🔊" : curSoundMode === "sfx" ? "🔔" : "🔇";

    const weather = s.weather || { icon: "🌙", label: "Açık Gece", short: "Açık", code: 0 };
    rootEl.innerHTML = `
      <header class="top-bar top-bar-slim">
        <div class="top-bar-main">
          <span class="display-font" style="font-size:13px; font-weight:800; letter-spacing:0.06em; text-transform:uppercase; color:var(--gold); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${s.matchBadge || stadiumName}</span>
          <div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">
            <span class="badge-chip chip-blue" title="${weather.desc || weather.label}" style="font-size:10px; padding:2px 6px;">${weather.icon} ${weather.short}</span>
            <span id="live-min-pill" class="badge-chip chip-green tabular">0'</span>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:8px; margin-top:6px;">
          <div style="display:flex; align-items:center; gap:6px; min-width:0;">
            ${window.renderClubCrestSVG(s.homeClub, 26)}
            <strong class="display-font" style="font-size:15.5px; text-transform:uppercase; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${s.homeClub.name}</strong>
          </div>
          <div id="live-score-box" class="display-font tabular" style="font-size:23px; font-weight:900; padding:1px 12px; background:rgba(4,20,12,0.88); border-radius:8px; border:1px solid var(--border-strong); text-align:center;">0 - 0</div>
          <div style="display:flex; align-items:center; justify-content:flex-end; gap:6px; min-width:0;">
            <strong class="display-font" style="font-size:15.5px; text-transform:uppercase; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${s.awayClub.name}</strong>
            ${window.renderClubCrestSVG(s.awayClub, 26)}
          </div>
        </div>
      </header>

      <main class="screen-body" style="padding-bottom:24px;">
        <div class="fc-match-stage">
          <canvas id="live-pitch-canvas"></canvas>

          <div class="fc-scorebug tabular">
            <div id="sb-clock" class="fc-sb-clock">0'</div>
            <div class="fc-sb-team"><span class="fc-sb-swatch" style="background:${s.homeClub.primary};"></span>${s.homeClub.short}</div>
            <div id="sb-score" class="fc-sb-score">0 - 0</div>
            <div class="fc-sb-team">${s.awayClub.short}<span class="fc-sb-swatch" style="background:${awayCol};"></span></div>
          </div>

          <div class="fc-cam-pills">
            <button class="canvas-mini-btn ${liveCamMode === "broadcast" ? "active" : ""}" data-cam="broadcast">TV</button>
            <button class="canvas-mini-btn ${liveCamMode === "tactical" ? "active" : ""}" data-cam="tactical">Taktik</button>
            <button class="canvas-mini-btn ${liveCamMode === "dynamic" ? "active" : ""}" data-cam="dynamic">Yakın</button>
            <button id="btn-live-sound" class="canvas-mini-btn ${curSoundMode !== "mute" ? "active" : ""}" title="Ses Modu (Tümü / Efekt / Sessiz)">${soundIcon}</button>
          </div>

          <div id="fc-action-pill" class="fc-action-pill"></div>
          <div id="fc-player-tag" class="fc-player-tag"></div>

          <div id="fc-goal-overlay" class="fc-goal-overlay">
            <span class="fc-goal-title">GOOOOL</span>
            <span id="fc-goal-scorer" class="fc-goal-scorer"></span>
          </div>

          <div id="fc-replay-pill" class="fc-replay-pill">
            <span class="fc-replay-dot"></span>
            <span id="fc-replay-label">TEKRAR • SLOW-MO</span>
            <button id="btn-skip-replay" type="button" style="background:rgba(255,255,255,0.2); border:none; color:#fff; border-radius:999px; padding:1px 7px; font-size:10px; font-weight:800; cursor:pointer;">ATLA</button>
          </div>

          <div id="fc-ceremony-banner" class="fc-ceremony-banner">
            <span class="display-font" style="font-size:11px; letter-spacing:0.12em; color:#fef08a; font-weight:800;">🏆 KUPA SEREMONİSİ</span>
            <strong id="fc-ceremony-title" class="display-font" style="font-size:19px; font-weight:900; text-transform:uppercase;">ŞAMPİYON!</strong>
          </div>

          <div class="fc-radar-box">
            <canvas id="live-radar-canvas" width="138" height="78"></canvas>
          </div>
        </div>

        <div id="live-decision-slot"></div>
        <div id="live-sub-slot"></div>

        <div id="live-action-slot" style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">
          <div class="sub-tabs">
            <button class="sub-tab active" data-spd="1">1x</button>
            <button class="sub-tab" data-spd="2">2x</button>
            <button class="sub-tab" data-spd="4">4x</button>
            <button id="btn-live-pause" class="sub-tab" type="button">Duraklat</button>
          </div>
          <div style="display:flex; align-items:center; gap:5px;">
            <button id="btn-open-live-sub" class="btn btn-secondary btn-sm" type="button" style="min-height:32px; padding:4px 8px; font-size:11px;">🔄 Değişiklik (${s.subsUsed}/${s.maxSubs})</button>
            <button id="btn-live-skip-result" class="btn btn-gold btn-sm" type="button" style="min-height:32px; padding:4px 9px; font-size:11px;" title="Maçı doğrudan sonuca atla">⏭️ Sonuca Atla</button>
          </div>
        </div>

        <div id="live-tactics-wrap" class="live-tactics-bar">
          ${(E.LIVE_TACTICS || []).map((t) => `
            <button type="button" class="live-tactic-btn ${s.userTactic === t.id ? "active" : ""}" data-live-tactic="${t.id}">
              <span>${t.label}</span>
              <span class="lt-sub">${t.id === "press" ? "Yüksek Pres" : t.id === "counter" ? "Hızlı Çıkış" : t.id === "park" ? "Katı Blok" : "Standart"}</span>
            </button>
          `).join("")}
        </div>

        <section class="surface-card" id="live-stats-panel"></section>
        <section class="surface-card">
          <div class="card-header"><h2 class="card-title">CANLI MAÇ ANLATIMI</h2></div>
          <div id="live-feed-list" class="list-stack" style="max-height:190px; overflow-y:auto;"></div>
        </section>
      </main>
    `;

    S3D.startLiveMatch(document.getElementById("live-pitch-canvas"), {
      homeName: s.homeClub.name,
      homeShort: s.homeClub.short,
      awayName: s.awayClub.name,
      awayShort: s.awayClub.short,
      stadiumName,
      capacity: hCap,
      homeNames: s.homeNames || [],
      awayNames: s.awayNames || [],
      homeColor: s.homeClub.primary,
      homeSecondary: s.homeClub.secondary,
      awayColor: awayCol,
      awaySecondary: awayKit.secondary || "#f8fafc",
      userTeamIdx: s.isHome ? 0 : 1,
      userTactic: s.userTactic || "balanced",
      upgrades: homeUpg,
      stadiumLevel: homeUpg.stands,
      turfLevel: homeUpg.turf,
      weatherCode: weather.code || 0,
      isBigMatch: Boolean(s.isBigMatch || isDerbyGame),
      ecoMode: state.ecoMode,
      cameraMode: liveCamMode,
      onFrame: (snap) => {
        const isCer = Boolean(snap?.ceremonyActive);
        const radBox = document.querySelector(".fc-radar-box");
        if (radBox) radBox.style.display = isCer ? "none" : "";
        if (!isCer) {
          drawLiveRadar(snap, s.homeClub.primary, awayCol);
          updateFloatingPlayerTag(snap);
        } else {
          const ptag = document.getElementById("fc-player-tag");
          if (ptag) ptag.style.display = "none";
        }
        const repEl = document.getElementById("fc-replay-pill");
        if (repEl) {
          repEl.classList.toggle("show", Boolean(snap?.replayActive));
          const lbl = document.getElementById("fc-replay-label");
          if (lbl && snap?.replayActive) {
            lbl.textContent = snap.replayScorerName ? `TEKRAR • ${snap.replayScorerName}` : "TEKRAR • SLOW-MO";
          }
        }
      }
    });
    document.getElementById("btn-skip-replay")?.addEventListener("click", () => { S3D.skipReplay?.(); });

    rootEl.querySelectorAll("[data-spd]").forEach((btn) => { btn.onclick = () => setLiveTimerSpeed(Number(btn.dataset.spd)); });
    document.getElementById("btn-live-pause")?.addEventListener("click", toggleLiveMatchPause);
    document.getElementById("btn-live-skip-result")?.addEventListener("click", skipLiveMatchToResult);
    document.getElementById("btn-open-live-sub")?.addEventListener("click", () => {
      if (!liveSession || liveSession.finished || liveSession.pendingDecision) return;
      if (liveSession.subsUsed >= liveSession.maxSubs) {
        showToast("5 değişiklik hakkınızın tamamını kullandınız.");
        return;
      }
      livePaused = true;
      S3D.setLivePaused(true);
      if (liveTimer) { clearTimeout(liveTimer); liveTimer = null; }
      const pBtn = document.getElementById("btn-live-pause");
      if (pBtn) pBtn.textContent = "Devam Et";
      liveSubOutId = null;
      renderLiveSubDrawer();
    });
    document.getElementById("btn-live-sound")?.addEventListener("click", (e) => {
      const order = ["all", "sfx", "mute"];
      const cur = state.soundMode || (state.soundEnabled === false ? "mute" : "all");
      const nextMode = order[(order.indexOf(cur) + 1) % order.length];
      state.soundMode = nextMode;
      state.soundEnabled = nextMode !== "mute";
      SFX?.setMode(nextMode);
      if (nextMode === "all" && !livePaused) SFX?.startAmbience(isDerbyGame);
      E.saveGame(state);
      e.currentTarget.textContent = nextMode === "all" ? "🔊" : nextMode === "sfx" ? "🔔" : "🔇";
      e.currentTarget.classList.toggle("active", nextMode !== "mute");
    });
    rootEl.querySelectorAll("[data-live-tactic]").forEach((btn) => {
      btn.onclick = () => {
        if (!liveSession || liveSession.finished) return;
        const tid = btn.dataset.liveTactic;
        const res = E.applyLiveTactic(liveSession, tid);
        if (res.ok) {
          SFX?.playClick();
          if (typeof S3D.setLiveTactic === "function") {
            S3D.setLiveTactic(tid, liveSession.isHome ? 0 : 1);
          }
          rootEl.querySelectorAll("[data-live-tactic]").forEach((b) => b.classList.toggle("active", b.dataset.liveTactic === tid));
          showMatchActionPill(`📋 ${res.tactic.label.toUpperCase()}`, "info");
          updateLiveMatchHUD();
        }
      };
    });
    rootEl.querySelectorAll("[data-cam]").forEach((btn) => {
      btn.onclick = () => {
        liveCamMode = btn.dataset.cam;
        S3D.setCameraMode(liveCamMode);
        rootEl.querySelectorAll("[data-cam]").forEach((b) => b.classList.toggle("active", b.dataset.cam === liveCamMode));
      };
    });

    SFX?.playWhistle("kickoff");
    SFX?.startAmbience(isDerbyGame);
    updateLiveMatchHUD();
    setLiveTimerSpeed(1);
  }

  function updateLiveMatchHUD() {
    const s = liveSession;
    if (!s) return;
    const minText = s.finished ? (s.penText ? "PEN" : "MS") : `${s.minute}'`;
    const minEl = document.getElementById("live-min-pill");
    const sbClock = document.getElementById("sb-clock");
    const sbScore = document.getElementById("sb-score");
    const scoreEl = document.getElementById("live-score-box");
    const statsEl = document.getElementById("live-stats-panel");
    const feedEl = document.getElementById("live-feed-list");

    if (minEl) minEl.textContent = minText;
    if (sbClock) sbClock.textContent = minText;
    if (sbScore) sbScore.textContent = `${s.hg} - ${s.ag}`;
    if (scoreEl) {
      scoreEl.innerHTML = s.penText
        ? `${s.hg} - ${s.ag}<div style="font-size:10px; color:var(--gold); font-weight:700;">${s.penText}</div>`
        : `${s.hg} - ${s.ag}`;
    }

    if (statsEl) {
      const awayPoss = 100 - s.homePoss;
      const totShots = Math.max(1, s.hShots + s.aShots);
      const hShotPct = Math.round((s.hShots / totShots) * 100);
      const hColor = s.homeClub.primary || "var(--emerald)";
      const aColor = s._awayKitPrimary || (s.awayClub.primary === s.homeClub.primary ? "#38bdf8" : (s.awayClub.primary || "var(--sky)"));
      statsEl.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:6px;" class="tabular">
          <div class="stat-pair-bar"><strong>%${s.homePoss}</strong><div style="text-align:center; color:var(--text-secondary); font-size:11px; text-transform:uppercase;">Topa Sahip Olma</div><strong style="text-align:right;">%${awayPoss}</strong></div>
          <div class="dual-track"><div style="width:${s.homePoss}%; background:${hColor};"></div><div style="width:${awayPoss}%; background:${aColor};"></div></div>
          <div class="stat-pair-bar"><strong>${s.hShots} (${s.hOnTarget})</strong><div style="text-align:center; color:var(--text-secondary); font-size:11px; text-transform:uppercase;">Şut (İsabet)</div><strong style="text-align:right;">${s.aShots} (${s.aOnTarget})</strong></div>
          <div class="dual-track"><div style="width:${hShotPct}%; background:${hColor};"></div><div style="width:${100 - hShotPct}%; background:${aColor};"></div></div>
          <div class="stat-pair-bar"><strong>${s.hXg.toFixed(2)}</strong><div style="text-align:center; color:var(--text-secondary); font-size:11px; text-transform:uppercase;">Gol Beklentisi (xG)</div><strong style="text-align:right;">${s.aXg.toFixed(2)}</strong></div>
        </div>
      `;
    }

    if (feedEl) {
      feedEl.innerHTML = s.feed.slice(0, 14).map((f) => `
        <div style="padding:7px 9px; border-radius:6px; font-size:12px; background:${f.type === "goal" ? "var(--emerald-soft)" : "var(--bg-elevated)"}; border:1px solid ${f.type === "goal" ? "var(--emerald)" : "var(--border-hairline)"};" class="${f.type === "goal" ? "goal-banner" : ""}">
          <strong class="display-font tabular" style="color:var(--gold); font-size:13.5px; margin-right:6px;">${f.min}'</strong>${f.text}
        </div>
      `).join("");
    }
  }

  function renderHalftimeBox() {
    const slot = document.getElementById("live-action-slot");
    if (!slot) return;
    const htBonus = E.getMatchBonusAmount(state);
    slot.outerHTML = `
      <section id="live-action-slot" class="surface-card" style="border-top:2px solid var(--gold);">
        <div class="card-header"><h2 class="card-title" style="color:var(--gold);">DEVRE ARASI — SOYUNMA ODASI TALİMATI</h2></div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:7px;">
          <button class="btn btn-secondary btn-sm" data-ht="fire">Takımı Motive Et</button>
          <button class="btn btn-secondary btn-sm" data-ht="calm">Taktik Sakinlik</button>
          <button class="btn btn-gold btn-sm" data-ht="bonus">+${E.formatEuro(htBonus)} Prim</button>
          <button class="btn btn-primary btn-sm" data-ht="coach">Teknik Direktöre Bırak</button>
        </div>
      </section>
    `;
    document.querySelectorAll("[data-ht]").forEach((btn) => {
      btn.onclick = () => {
        showToast(E.applyHalftimeSpeech(state, liveSession, btn.dataset.ht));
        SFX?.playWhistle("kickoff");
        document.getElementById("live-action-slot").outerHTML = `
          <div id="live-action-slot" style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">
            <div class="sub-tabs">
              <button class="sub-tab ${liveSpeed === 1 ? "active" : ""}" data-spd="1">1x</button>
              <button class="sub-tab ${liveSpeed === 2 ? "active" : ""}" data-spd="2">2x</button>
              <button class="sub-tab ${liveSpeed === 4 ? "active" : ""}" data-spd="4">4x</button>
              <button id="btn-live-pause" class="sub-tab" type="button">Duraklat</button>
            </div>
            <div style="display:flex; align-items:center; gap:5px;">
              <button id="btn-open-live-sub" class="btn btn-secondary btn-sm" type="button" style="min-height:32px; padding:4px 8px; font-size:11px;">🔄 Değişiklik (${liveSession.subsUsed}/${liveSession.maxSubs})</button>
              <button id="btn-live-skip-result" class="btn btn-gold btn-sm" type="button" style="min-height:32px; padding:4px 9px; font-size:11px;" title="Maçı doğrudan sonuca atla">⏭️ Sonuca Atla</button>
            </div>
          </div>
        `;
        document.querySelectorAll("[data-spd]").forEach((b) => { b.onclick = () => setLiveTimerSpeed(Number(b.dataset.spd)); });
        document.getElementById("btn-live-pause")?.addEventListener("click", toggleLiveMatchPause);
        document.getElementById("btn-live-skip-result")?.addEventListener("click", skipLiveMatchToResult);
        document.getElementById("btn-open-live-sub")?.addEventListener("click", () => {
          if (!liveSession || liveSession.finished || liveSession.pendingDecision) return;
          if (liveSession.subsUsed >= liveSession.maxSubs) { showToast("5 değişiklik hakkınızın tamamını kullandınız."); return; }
          livePaused = true;
          S3D.setLivePaused(true);
          if (liveTimer) { clearTimeout(liveTimer); liveTimer = null; }
          liveSubOutId = null;
          renderLiveSubDrawer();
        });
        updateLiveMatchHUD();
        setLiveTimerSpeed(liveSpeed);
      };
    });
  }

  function renderFulltimeControls(summary) {
    const slot = document.getElementById("live-action-slot");
    const statsEl = document.getElementById("live-stats-panel");
    const tacWrap = document.getElementById("live-tactics-wrap");
    const decSlot = document.getElementById("live-decision-slot");
    const subSlot = document.getElementById("live-sub-slot");
    if (statsEl) statsEl.style.display = "none";
    if (tacWrap) tacWrap.style.display = "none";
    if (decSlot) decSlot.innerHTML = "";
    if (subSlot) subSlot.innerHTML = "";
    if (summary.wonMajorTrophy) {
      const title = summary.trophyTitle || "ŞAMPİYONLUK KUPASI";
      S3D.triggerTrophyCeremony?.(title);
      SFX?.playTrophyFanfare?.();
      const cb = document.getElementById("fc-ceremony-banner");
      const ct = document.getElementById("fc-ceremony-title");
      if (ct) ct.textContent = title;
      if (cb) cb.classList.add("show");
    }
    if (!slot) return;
    slot.outerHTML = `
      <div id="live-action-slot" style="display:flex; flex-direction:column; gap:10px;">
        ${renderFcMatchReportHTML(summary.matchReport)}
        <button id="btn-exit-match" class="btn btn-primary btn-block single-day-cta">KULÜP MERKEZİNE DÖN →</button>
      </div>
    `;
    document.getElementById("btn-exit-match").onclick = () => {
      const sSum = summary.seasonSummary;
      const jCrisis = summary.jobCrisis;
      liveSession = null;
      if (jCrisis) activeModal = { type: "jobOffers", data: jCrisis };
      else if (sSum) activeModal = { type: "seasonEnd", data: sSum };
      renderApp();
    };
  }

  /* ========================================================================
     ANA EKRAN ÇERÇEVESİ (v13 SADELEŞTİRİLMİŞ SLİM BROADCAST HEADER)
     ======================================================================== */
  function renderApp() {
    if (!state) { renderNewCareerScreen(); return; }
    stopAllLoops();
    E.ensureV12Fields(state);
    SFX?.setMode(state.soundMode || (state.soundEnabled === false ? "mute" : "all"));
    syncClubTheme();
    E.ensureValidLineup(state);
    if (!activeModal && state.pendingJobCrisis) {
      activeModal = { type: "jobOffers", data: state.pendingJobCrisis };
    } else if (!activeModal && state.pendingElection) {
      activeModal = { type: "election" };
    }

    const userClub = state.clubs[state.userClubId];
    const userDiv = E.getUserDivision(state);
    const unreadCount = (state.inbox || []).filter((m) => m.unread).length + (state.pendingEvent ? 1 : 0);
    const offersCount = (state.incomingOffers || []).length;
    const ffp = E.getFfpStatus(state);
    const hasUnreadPaper = Boolean(state.newspaper?.unread);
    const hdrCal = E.getCalendarDate(state);
    const hdrWin = E.getTransferWindowStatus(state);
    const hdrPhase = (state.dayOfSeason || 1) < E.LEAGUE_START_DAY ? "Yaz Kampı" : `${state.week}. Hafta`;
    const avgTrust = Math.round((state.trust.fans + state.trust.squad + state.trust.media) / 3);

    let bodyHTML = "";
    if (activeTab === "home") bodyHTML = buildHomeTab(userClub, userDiv);
    else if (activeTab === "squad") bodyHTML = buildSquadTab(userClub);
    else if (activeTab === "transfers") bodyHTML = buildTransfersTab(userClub, ffp);
    else if (activeTab === "stadium") bodyHTML = buildStadiumTab(userClub);
    else if (activeTab === "invest") bodyHTML = buildInvestTab(userClub, userDiv, ffp);
    else if (activeTab === "league") bodyHTML = buildLeagueTab(userClub, userDiv);

    const bInfo = getBuildInfo();
    rootEl.innerHTML = `
      <header class="top-bar top-bar-slim">
        <div class="top-bar-main">
          <div class="club-identity">
            <div class="crest-badge" style="width:34px; height:34px;">${window.renderClubCrestSVG(userClub, 34)}</div>
            <div class="club-title-wrap">
              <h1 class="club-title" style="font-size:18px;">${userClub.name}</h1>
              <div class="club-subtitle">${userDiv.name} • Bşk. ${state.chairmanName} • <span id="hdr-version-tag" style="color:var(--gold); font-weight:800;" title="Son Güncelleme: ${bInfo.updatedDateTr || bInfo.updatedDate} (${bInfo.latestTaskId})">v${bInfo.version}</span></div>
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">
            <div class="cash-pill tabular" style="margin-right:2px;">
              <span class="cash-amount ${state.cash < 0 ? "negative" : ""}" style="font-size:17.5px;">${E.formatEuro(state.cash)}</span>
              <span class="week-label">FFP %${ffp.ratio}</span>
            </div>
            <button id="btn-open-newspaper" class="icon-action-btn" style="width:32px; height:32px; font-size:15px;" title="Sosyal Medya & Transfer Borsası" aria-label="Sosyal Medya & Transfer Borsası">
              📱${hasUnreadPaper ? `<span class="unread-dot"></span>` : ""}
            </button>
            <button id="btn-header-feedback" class="icon-action-btn" style="width:32px; height:32px; font-size:15px;" title="Özellik İste / Hata Bildir" aria-label="Özellik İste / Hata Bildir">💡</button>
            <button id="btn-open-settings" class="icon-action-btn" style="width:32px; height:32px;" title="Sistem Ayarları">${UI_SVG.gear}</button>
          </div>
        </div>

        <div class="top-status-line tabular">
          <div class="top-status-left">
            <span class="top-status-date">${hdrCal.shortDate}</span>
            <span class="top-status-sep">•</span>
            <span>${hdrCal.dayBadge}</span>
            <span class="top-status-sep">•</span>
            <span>${hdrPhase}</span>
          </div>
          <div class="top-status-right">
            <span class="hdr-win-chip ${hdrWin.isDeadline ? "deadline" : hdrWin.isOpen ? "open" : "closed"}">
              ${hdrWin.isDeadline ? "SON GÜN" : hdrWin.isOpen ? "TRANSFER AÇIK" : "KAPALI"}
            </span>
            <span class="hdr-trust-chip" title="Taraftar %${state.trust.fans} • Soyunma %${state.trust.squad} • Medya %${state.trust.media}">
              <span class="hdr-trust-dot" style="background:${meterColor(avgTrust)};"></span>Güven %${avgTrust}
            </span>
          </div>
        </div>
      </header>

      <main class="screen-body">${bodyHTML}</main>

      <nav class="bottom-nav" aria-label="Ana Menü">
        <button class="nav-btn ${activeTab === "home" ? "active" : ""}" data-nav="home">
          ${unreadCount > 0 ? `<span class="nav-badge">${unreadCount}</span>` : ""}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5L12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-10.5z"/></svg>
          <span>Kulüp</span>
        </button>
        <button class="nav-btn ${activeTab === "squad" ? "active" : ""}" data-nav="squad">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 3l5 3-2 4-3-1v12H8V9L5 10 3 6l5-3 4 2 4-2z"/></svg>
          <span>Kadro</span>
        </button>
        <button class="nav-btn ${activeTab === "transfers" ? "active" : ""}" data-nav="transfers">
          ${offersCount > 0 ? `<span class="nav-badge">${offersCount}</span>` : ""}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 10l5-5 5 5"/><path d="M17 14l-5 5-5-5"/></svg>
          <span>Transfer</span>
        </button>
        <button class="nav-btn ${activeTab === "stadium" ? "active" : ""}" data-nav="stadium">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="7" rx="9" ry="4"/><path d="M3 7v8c0 2.2 4 4 9 4s9-1.8 9-4V7"/></svg>
          <span>Stadyum</span>
        </button>
        <button class="nav-btn ${activeTab === "invest" ? "active" : ""}" data-nav="invest">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/></svg>
          <span>Maliye</span>
        </button>
        <button class="nav-btn ${activeTab === "league" ? "active" : ""}" data-nav="league">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v6a5 5 0 0 1-10 0V4z"/></svg>
          <span>Lig & Kupa</span>
        </button>
      </nav>

      ${activeModal ? renderModalHTML(userClub) : ""}
    `;

    bindGlobalEvents();
    bindTabEvents();
  }

  /* ========================================================================
     SEKME 1: SADELEŞTİRİLMİŞ KULÜP MERKEZİ (4 BLOKLU YÖNETİM PANELİ)
     ======================================================================== */
  function buildDayControlsCard() {
    const cal = E.getCalendarDate(state);
    const next = E.getNextScheduledMatchInfo(state);
    const blocker = E.getDayAdvanceBlocker(state);
    const cooldownRem = getCooldownRemainingSec();
    const isCamp = (state.dayOfSeason || 1) < E.LEAGUE_START_DAY;

    let nextHTML = `<div class="day-next">Sezon fikstürü tamamlandı — yeni sezon hazırlığı yaklaşıyor.</div>`;
    if (next && next.fixture) {
      const h = E.getClubById(state, next.fixture.home);
      const a = E.getClubById(state, next.fixture.away);
      nextHTML = `
        <div class="day-next">
          <span class="day-next-kicker">SIRADAKİ MAÇ • ${next.daysAway === 1 ? "YARIN" : `${next.daysAway} GÜN SONRA`} • ${next.dateText}</span>
          <strong>${h?.name || "-"} — ${a?.name || "-"}</strong>
          <span class="day-next-badge">${next.badge}</span>
        </div>`;
    }

    let actionHTML = "";
    if (blocker.blocked) {
      actionHTML = `
        <div class="blocker-alert-box">
          <div class="blocker-alert-title">${UI_SVG.alert} ${blocker.title}</div>
          <div class="blocker-alert-desc">${blocker.detail}</div>
          ${blocker.code === "offer" ? `<button class="btn btn-gold btn-sm" data-jump-blocker="1">${blocker.actionLabel} →</button>` : ""}
        </div>
        <button id="btn-single-next-day" class="btn btn-secondary single-day-cta" disabled>
          ${UI_SVG.lock}<span>Gündem Çözülmeden İlerlenemez</span>
        </button>
      `;
    } else if (cooldownRem > 0) {
      actionHTML = `
        <div class="cooldown-alert-box">
          <div class="display-font" style="font-size:13px; font-weight:800; color:var(--amber); letter-spacing:0.05em; text-transform:uppercase;">
            YÖNETİM KURULU UYARISI — HIZLI GÜN GEÇİŞİ KISITLANDI (<span id="cooldown-sec-lbl">${cooldownRem} sn</span>)
          </div>
          <div style="font-size:11.5px; color:#e2e8f0;">
            0.7 sn aralıkla art arda 10 kez hızlı gün geçişi algılandı. Yeni güne geçmeden önce kadroyu veya transfer piyasasını inceleyin.
          </div>
          <div class="cooldown-bar-track"><div id="cooldown-bar-fill" class="cooldown-bar-fill" style="width:${Math.round((cooldownRem / 10) * 100)}%;"></div></div>
        </div>
        <button id="btn-single-next-day" class="btn btn-secondary single-day-cta" disabled>
          ${UI_SVG.clock}<span>Bekleme Süresi: ${cooldownRem} sn</span>
        </button>
      `;
    } else {
      actionHTML = `
        <button id="btn-single-next-day" class="btn btn-primary single-day-cta" data-day-advance="1">
          ${UI_SVG.nextDay}<span>Sonraki Güne Geç</span>
        </button>
      `;
    }

    return `
      <section class="day-controls-card ${isCamp ? "camp" : ""}">
        <div class="day-head">
          <div>
            <div class="day-kicker">${isCamp ? "YAZ HAZIRLIK KAMPI" : "KULÜP TAKVİMİ"} • ${cal.seasonLabel}</div>
            <div class="day-title">${cal.fullDate}</div>
            <div class="day-sub">${cal.weekday} • ${cal.dayBadge} / 335</div>
          </div>
          <div class="day-big">${cal.dayOfMonth}<small>${cal.monthShort}</small></div>
        </div>
        ${nextHTML}
        ${actionHTML}
      </section>
    `;
  }

  function buildHomeTab(userClub, userDiv) {
    const activeMatch = E.getActiveMatchInfo(state);
    const sorted = E.sortStandings(userDiv.standings, state.clubs);
    const myRank = sorted.findIndex((r) => r.clubId === state.userClubId) + 1;
    const myRow = sorted[myRank - 1] || { pts: 0, played: 0, w: 0, d: 0, l: 0 };
    const approval = E.getElectionApproval(state);
    const divIdx = Math.max(0, state.divisions.findIndex((d) => d.clubIds.includes(state.userClubId)));
    const myZone = E.getLeagueZoneForRank(state, divIdx, myRank, userDiv.clubIds.length);
    const squadTmVal = E.getSquadMarketValue(state.squad);
    const matchBonusStep = E.getMatchBonusAmount(state);

    let matchHeroHTML = "";
    if (activeMatch && activeMatch.fixture) {
      const m = activeMatch.fixture;
      const home = E.getClubById(state, m.home);
      const away = E.getClubById(state, m.away);
      const isHome = m.home === state.userClubId;
      const isSpecial = activeMatch.kind === "euro" || activeMatch.kind === "cup";
      const isDerby = E.isDerbyMatch(home, away);
      const pressDone = state.pressConferenceDoneDay === state.dayOfSeason;
      const venueLabel = activeMatch.isFinal
        ? "Tarafsız Final Arena"
        : isHome
          ? userClub.stadiumName
          : `${home?.stadiumName || "Deplasman"} (Deplasman)`;

      const mgrBrief = E.getBigMatchManagerBriefing(state, activeMatch);
      matchHeroHTML = `
        <section class="match-hero ${activeMatch.kind === "euro" ? "euro-night" : ""}">
          <div style="display:flex; justify-content:space-between; align-items:center; font-size:11.5px; gap:6px; flex-wrap:wrap;">
            <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
              <span class="badge-chip ${activeMatch.kind === "euro" ? "chip-blue" : isSpecial ? "chip-amber" : "chip-green"}">${activeMatch.badge}</span>
              ${isDerby ? `<span class="derby-glow-chip">🔥 DERBİ GÜNÜ</span>` : ""}
            </div>
            <span style="color:var(--text-secondary); font-size:11px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${venueLabel}</span>
          </div>
          <div class="matchup-grid">
            <div class="team-col">
              ${window.renderClubCrestSVG(home, 48)}
              <div class="team-col-name">${home?.name || "-"}</div>
              <div class="team-col-meta">Güç ${home?.ovr || 70}</div>
            </div>
            <div class="vs-box">
              <span class="vs-label">VS</span>
              <span style="font-size:10px; color:var(--text-muted); margin-top:2px; font-weight:700;">${isSpecial ? (activeMatch.isKnockout ? "ELEME" : "36 TAKIM") : `SIRA #${myRank}`}</span>
            </div>
            <div class="team-col">
              ${window.renderClubCrestSVG(away, 48)}
              <div class="team-col-name">${away?.name || "-"}</div>
              <div class="team-col-meta">Güç ${away?.ovr || 70}</div>
            </div>
          </div>
          ${mgrBrief ? `
            <div id="mgr-rivalry-briefing" style="margin-bottom:8px; padding:8px 10px; border-radius:9px; background:rgba(15,23,42,0.55); border:1px solid rgba(250,204,21,0.28);">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px; font-size:10.5px;">
                <span style="font-weight:800; color:var(--gold);">${mgrBrief.schoolIcon} ${mgrBrief.managerName} (${mgrBrief.schoolName})</span>
                <span style="color:var(--text-muted);">vs ${mgrBrief.rivalName}</span>
              </div>
              <div style="font-size:11.5px; color:#f1f5f9; font-style:italic; line-height:1.38; margin-bottom:7px;">"${mgrBrief.quote}"</div>
              ${mgrBrief.done ? `
                <div style="font-size:11px; font-weight:700; color:var(--emerald);">
                  ${mgrBrief.choice === "support" ? "✓ Hocaya Tam Destek verildi (Soyunma odası ateşlendi)" : "✓ Sakin duruş benimsendi (Medya dengesi korundu)"}
                </div>
              ` : `
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
                  <button type="button" class="btn btn-gold btn-sm" data-mgr-brief="support" style="min-height:30px; font-size:11px;">🔥 Hocaya Tam Destek</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-mgr-brief="calm" style="min-height:30px; font-size:11px;">🧊 Sakin Kal</button>
                </div>
              `}
            </div>
          ` : ""}
          <div style="display:flex; gap:6px; margin-bottom:8px;">
            <button id="btn-toggle-bonus" class="btn btn-secondary btn-sm" style="flex:1; min-height:34px; font-size:11.5px;">
              ${state.nextMatchBonus > 0 ? `✓ Prim: ${E.formatEuro(state.nextMatchBonus)}` : `+${E.formatEuro(matchBonusStep)} Prim`}
            </button>
            ${pressDone
              ? `<span style="flex:1; display:flex; align-items:center; justify-content:center; border-radius:8px; background:var(--emerald-soft); border:1px solid rgba(34,229,139,0.35); font-size:11px; color:var(--emerald); font-weight:700;">✓ Basın Toplantısı</span>`
              : `<button id="btn-open-press" type="button" class="btn btn-secondary btn-sm" style="flex:1; min-height:34px; font-size:11.5px;">🎙️ Basın Toplantısı</button>`
            }
          </div>
          <div style="display:grid; grid-template-columns:1fr auto; gap:7px;">
            <button id="btn-play-3d" class="btn ${isSpecial || isDerby ? "btn-gold" : "btn-primary"} single-day-cta">
              ${UI_SVG.play}<span>${isDerby ? "🔥 3D Derbi Yayınına Çık" : isSpecial ? "3D Kupa Yayınına Geç" : "3D Canlı Maça Çık"}</span>
            </button>
            <button id="btn-skip-match-result" type="button" class="btn btn-secondary single-day-cta" style="padding:0 12px; font-size:12px; white-space:nowrap;" title="Maçı hızlı simüle et ve doğrudan sonuca geç">
              ⚡ Sonucu Atla
            </button>
          </div>
        </section>
      `;
    } else {
      matchHeroHTML = buildDayControlsCard();
    }

    let eventHTML = "";
    if (state.pendingEvent) {
      const ev = state.pendingEvent;
      eventHTML = `
        <section class="surface-card" style="border-top:3px solid var(--crimson); background:linear-gradient(165deg, rgba(56,18,22,0.88) 0%, rgba(16,24,18,0.94) 100%); border-color:rgba(240,82,82,0.42);">
          <div class="card-header">
            <h2 class="card-title" style="color:#fecaca;">${UI_SVG.alert} YÖNETİM KURULU KARARI</h2>
            <span class="badge-chip chip-red">ZORUNLU</span>
          </div>
          <div class="display-font" style="font-weight:800; font-size:18.5px; text-transform:uppercase; margin-bottom:5px;">${ev.title}</div>
          <p style="margin:0 0 10px; font-size:12.5px; color:var(--text-secondary); line-height:1.45;">${ev.body}</p>
          <div class="list-stack">
            ${ev.choices.map((c, idx) => `
              <button class="btn btn-secondary btn-block" style="flex-direction:column; align-items:flex-start; text-align:left; gap:2px; font-family:var(--font-sans); text-transform:none; letter-spacing:0; padding:9px 11px;" data-ev-choice="${idx}">
                <span style="font-size:12.5px; font-weight:700; color:#f8fafc;">${c.label}</span>
                <span style="font-size:11px; font-weight:500; color:var(--text-muted);">${c.hint}</span>
              </button>
            `).join("")}
          </div>
        </section>
      `;
    }

    const zoneTopColor = myZone?.colorClass === "zone-ucl"
      ? "var(--zone-ucl)"
      : myZone?.colorClass === "zone-uel"
        ? "var(--zone-uel)"
        : myZone?.colorClass === "zone-rel"
          ? "var(--zone-rel)"
          : "var(--emerald)";
    const cupShort = state.euroCup ? state.euroCup.short : (state.nationalCup?.short || "KUP");
    const pulseStripHTML = `
      <section class="club-pulse-grid tabular">
        <div class="pulse-tile" style="border-top-color:${zoneTopColor};">
          <span class="pulse-kicker">Lig Sırası</span>
          <span class="pulse-val">#${myRank} <small style="font-size:12.5px; color:var(--gold); font-weight:700;">${myRow.pts}P</small></span>
          <span class="pulse-sub">${myRow.played > 0 ? `${myRow.w}G ${myRow.d}B ${myRow.l}M` : `${cupShort} Aktif`}</span>
        </div>
        <div class="pulse-tile gold-accent">
          <span class="pulse-kicker">Kadro Değeri</span>
          <span class="pulse-val" style="font-size:18.5px;">${E.formatEuro(squadTmVal)}</span>
          <span class="pulse-sub">Güç ${userClub.ovr} • ${state.squad.length} Oyuncu</span>
        </div>
        <div class="pulse-tile sky-accent">
          <span class="pulse-kicker">Kongre Güveni</span>
          <span class="pulse-val" style="color:${approval >= 50 ? "var(--emerald)" : "var(--crimson)"};">%${approval}</span>
          <span class="pulse-sub">T:%${state.trust.fans} S:%${state.trust.squad} M:%${state.trust.media}</span>
        </div>
      </section>
    `;

    const lastRep = state.lastMatchReport;
    const lastMatchHTML = lastRep ? `
      <div id="btn-open-last-report" class="player-row tabular" style="padding:8px 11px; border-left:3px solid ${lastRep.won ? "var(--emerald)" : lastRep.drew ? "var(--amber)" : "var(--crimson)"};">
        <div style="min-width:0;">
          <div style="font-size:10.5px; font-weight:700; color:var(--text-muted); text-transform:uppercase;">Son Maç • ${lastRep.dateText}</div>
          <div class="display-font" style="font-size:16px; font-weight:800; text-transform:uppercase;">
            ${lastRep.homeClub.short} <span style="color:var(--gold); padding:0 3px;">${lastRep.hg} - ${lastRep.ag}</span> ${lastRep.awayClub.short}
            <span style="font-size:11.5px; color:var(--text-secondary); font-weight:600; margin-left:5px;">MOTM: ${lastRep.motm?.name || "-"}</span>
          </div>
        </div>
        <span class="btn btn-secondary btn-sm" style="min-height:28px; padding:3px 9px;">Rapor →</span>
      </div>
    ` : "";

    const curAgenda = subTab.home === "paper" ? "social" : (subTab.home || "inbox");
    const paper = state.newspaper;
    const latestDeal = (state.transferHistoryFeed || [])[0];
    let agendaBodyHTML = "";

    const socSummary = E.getSocialHubSummary(state);
    if (curAgenda === "social") {
      const posts = (state.socialFeed || []).slice(0, 4);
      agendaBodyHTML = `
        <div class="social-hub-strip">
          <div style="min-width:0;">
            <div style="font-size:12px; font-weight:800; color:#f8fafc; display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
              <span>${socSummary.handle}</span>
              <span class="social-verified-badge" title="Resmi Kulüp Hesabı">✓</span>
              <span class="badge-chip ${socSummary.sentiment.tone === "bad" ? "chip-red" : socSummary.sentiment.tone === "good" ? "chip-green" : "chip-gold"}" style="font-size:9px; padding:1px 6px;">${socSummary.sentiment.icon} ${socSummary.sentiment.label}</span>
            </div>
            <div style="font-size:10.5px; color:var(--text-secondary); margin-top:2px;">
              <strong>${socSummary.followersFormatted}</strong> takipçi • ${socSummary.trends.slice(0, 3).join(" ")}
            </div>
          </div>
          <button id="btn-open-social-hub" type="button" class="btn btn-gold btn-sm" style="flex-shrink:0; font-size:11px; padding:5px 9px;">📱 Sosyal Merkez</button>
        </div>
        ${paper?.leadHeadline ? `
          <div id="btn-home-newspaper" style="margin-top:6px; padding:8px 10px; border-radius:9px; background:rgba(15,23,42,0.58); border:1px solid rgba(56,189,248,0.28); cursor:pointer;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:2px;">
              <span style="font-size:9.5px; font-weight:800; color:var(--sky); letter-spacing:0.05em;">🔥 SON DAKİKA GÜNDEM${paper.unread ? " • YENİ" : ""}</span>
              <span style="font-size:10px; color:var(--gold); font-weight:700;">Borsa &amp; Detay →</span>
            </div>
            <div style="font-size:12px; font-weight:800; color:#f8fafc; line-height:1.3;">${paper.leadHeadline}</div>
            ${latestDeal ? `
              <div style="font-size:10.5px; color:var(--text-secondary); margin-top:3px;">
                💸 Son Transfer: <strong style="color:#fff;">${latestDeal.playerName}</strong> (${latestDeal.fromClub} → ${latestDeal.toClub} • ${latestDeal.kind === "free" ? "Bedelsiz" : E.formatEuro(latestDeal.fee)})
              </div>
            ` : ""}
          </div>
        ` : ""}
        ${posts.length
          ? `<div class="list-stack" style="gap:6px; margin-top:6px;">
              ${posts.map((post) => `
                <div class="social-card ${post.tone || "neutral"}">
                  <div class="social-meta">
                    <span><strong style="color:#fff;">${post.author}</strong>${post.verified ? ` <span class="social-verified-badge">✓</span>` : ""} <span class="social-handle">${post.handle}</span></span>
                    <span class="badge-chip ${post.tone === "bad" ? "chip-red" : post.tone === "good" ? "chip-green" : "chip-gold"}" style="font-size:9px; padding:1px 6px;">${post.tag}</span>
                  </div>
                  <div class="social-text">${String(post.text || "").replace(/(#[A-Za-z0-9ÇçĞğİıÖöŞşÜü]+)/g, `<span style="color:var(--sky); font-weight:700;">$1</span>`)}</div>
                  <div class="social-foot">
                    <span>${post.dateText || ""}</span>
                    <span style="display:flex; align-items:center; gap:10px;">
                      <span>💬 ${(post.replies || 0).toLocaleString("tr-TR")}</span>
                      <span>🔁 ${(post.retweets || 0).toLocaleString("tr-TR")}</span>
                      <button type="button" class="social-like-btn ${post.liked ? "liked" : ""}" data-social-like="${post.id}">${post.liked ? "❤️" : "🤍"} ${(post.likes || 0).toLocaleString("tr-TR")}</button>
                    </span>
                  </div>
                </div>
              `).join("")}
            </div>`
          : `<div style="font-size:12px; color:var(--text-muted); padding:6px 2px;">Henüz taraftar paylaşımı yok.</div>`}
      `;
    } else {
      const items = (state.inbox || []).slice(0, 4);
      agendaBodyHTML = items.length
        ? `<div class="list-stack" style="gap:6px;">
            ${items.map((item) => `
              <div class="agenda-item">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:2px;">
                  <strong style="font-size:12px; color:#f6fbf8;">${item.title}</strong>
                  <span style="font-size:10px; color:var(--text-muted); font-weight:700; flex-shrink:0;">H${item.week}</span>
                </div>
                <p style="margin:0; font-size:11.5px; color:var(--text-secondary); line-height:1.4;">${item.body}</p>
              </div>
            `).join("")}
          </div>`
        : `<div style="font-size:12px; color:var(--text-muted); padding:6px 2px;">Gelen kutunuz temiz.</div>`;
    }

    const unreadInbox = (state.inbox || []).filter((m) => m.unread).length;
    const bp = state.chairmanSkillPoints || 0;
    const chLv = state.chairmanLevel || 1;
    const trophyCnt = (state.trophyMuseum?.length || state.trophies?.length || 0);
    return `
      ${matchHeroHTML}
      ${pulseStripHTML}
      ${eventHTML}
      ${lastMatchHTML}
      <div class="legacy-quick-bar">
        <button id="btn-open-skills" type="button" class="legacy-quick-btn">
          <span>👑 Başkan Svy ${chLv}</span>
          <span class="badge-chip ${bp > 0 ? "chip-gold" : "chip-green"}" style="font-size:10px; padding:1px 6px;">${bp > 0 ? `${bp} BP` : `${(state.unlockedSkills || []).length}/12`}</span>
        </button>
        <button id="btn-open-museum" type="button" class="legacy-quick-btn">
          <span>🏆 Müze & Ödüller</span>
          <span class="badge-chip chip-gold" style="font-size:10px; padding:1px 6px;">${trophyCnt} Kupa</span>
        </button>
      </div>
      <div class="advisor-compact-bar">
        ${Art.renderAdvisorAvatar(38)}
        <div style="font-size:11.5px; flex:1; min-width:0; line-height:1.36;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
            <strong class="display-font" style="color:var(--gold); font-size:12.5px; letter-spacing:0.04em; text-transform:uppercase;">Yağız Arda Mazlum</strong>
            <button id="btn-replay-guide" class="canvas-mini-btn" style="font-size:10px; padding:2px 6px;">Rehber</button>
          </div>
          <div style="color:var(--text-secondary); margin-top:1px;">${E.getAdvisorSmartTip(state)}</div>
        </div>
      </div>
      <section class="agenda-card">
        <div class="agenda-tabs">
          <button type="button" class="agenda-tab ${curAgenda === "inbox" ? "active" : ""}" data-home-agenda="inbox">Gelen${unreadInbox ? ` (${unreadInbox})` : ""}</button>
          <button type="button" class="agenda-tab ${curAgenda === "social" ? "active" : ""}" data-home-agenda="social">📱 Sosyal &amp; Gündem (${socSummary.followersFormatted})${paper?.unread ? " ●" : ""}</button>
        </div>
        ${agendaBodyHTML}
      </section>
    `;
  }

  /* ========================================================================
     EVO-007: KULÜP EFSANELERİ & FORMA NUMARASI EMEKLİLİĞİ KARTI (HALL OF FAME)
     ======================================================================== */
  function renderClubLegendsCard(st) {
    E.ensureV12Fields(st);
    const legends = st.clubLegends || [];
    const candidates = st.clubLegendCandidates || [];
    const retired = st.retiredJerseys || [];
    const bonusPct = (E.getClubLegendsMerchBonus(st) * 100).toFixed(1);
    return `
      <section id="club-legends-card" class="surface-card tabular" style="margin-top:8px; border-color:${candidates.length ? "rgba(250,204,21,0.55)" : "var(--border-hairline)"};">
        <div class="card-header">
          <h2 class="card-title">🏛️ Kulüp Efsaneleri (Hall of Fame)</h2>
          <span class="badge-chip ${legends.length ? "chip-gold" : "chip-blue"}">+%${bonusPct} Forma Geliri</span>
        </div>
        ${retired.length ? `
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:5px; margin-bottom:8px;">
            <span style="font-size:10.5px; color:var(--text-secondary); font-weight:700;">Emekli Formalar:</span>
            ${retired.map((num) => `<span class="badge-chip chip-gold" style="font-size:10.5px; padding:1px 7px;">#${num}</span>`).join("")}
          </div>
        ` : ""}
        ${candidates.length ? `
          <div class="list-stack" style="gap:7px; margin-bottom:${legends.length ? "9px" : "0"};">
            ${candidates.map((c) => `
              <div style="padding:9px 10px; border-radius:9px; background:rgba(250,204,21,0.10); border:1px solid rgba(250,204,21,0.38);">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
                  <div style="font-weight:800; font-size:12.5px; color:#fef08a;">
                    ⭐ ${c.name} <span style="color:var(--gold);">#${c.jerseyNumber}</span>
                  </div>
                  <span class="badge-chip chip-gold" style="font-size:10px;">${c.departureLabel || "Veda"}</span>
                </div>
                <div style="font-size:11px; color:#e2e8f0; margin-bottom:7px;">
                  ${c.seasonsAtClub} Sezon • ${c.goals} Gol • ${c.apps} Maç — <strong>${c.reason}</strong>
                </div>
                <div style="display:grid; grid-template-columns:1fr auto auto; gap:5px;">
                  <button type="button" class="btn btn-gold btn-sm" data-induct-legend="${c.id}" data-retire-jersey="1" style="font-size:10.5px;">🏛️ Efsane Yap & #${c.jerseyNumber} Emekli Et</button>
                  <button type="button" class="btn btn-primary btn-sm" data-induct-legend="${c.id}" data-retire-jersey="0" style="font-size:10.5px;">Onur Listesi</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-dismiss-legend="${c.id}" style="font-size:10.5px;">Geç</button>
                </div>
              </div>
            `).join("")}
          </div>
        ` : ""}
        ${legends.length ? `
          <div class="list-stack" style="gap:5px;">
            ${legends.map((lg) => `
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:7px 9px; border-radius:8px; background:var(--bg-elevated); border:1px solid rgba(250,204,21,0.22);">
                <div style="min-width:0;">
                  <div style="font-weight:800; font-size:12.5px; color:#fff;">
                    <span class="pos-tag pos-${lg.pos}" style="margin-right:4px;">${lg.pos}</span>${lg.name}
                  </div>
                  <div style="font-size:10.5px; color:var(--text-secondary); margin-top:2px;">
                    ${lg.seasonsAtClub} Sezon • ${lg.goals} Gol • ${lg.inductedYear} Onur Listesi
                  </div>
                </div>
                <span class="badge-chip chip-gold" style="font-size:10.5px; white-space:nowrap;">
                  ${lg.jerseyRetired && lg.jerseyNumber ? `#${lg.jerseyNumber} EMEKLİ` : "⭐ EFSANE"}
                </span>
              </div>
            `).join("")}
          </div>
        ` : (candidates.length ? "" : `
          <p style="margin:0; font-size:11.5px; color:var(--text-secondary); line-height:1.4;">
            Kulüpte 3+ sezon geçiren, 50+ gol atan veya büyük kupa kazandıran oyuncular emekli olurken ya da ayrılırken Onur Listesi adayı olur. Her efsane kalıcı <strong>+%1.5</strong> (üst sınır <strong>+%9</strong>) forma ve marka geliri sağlar.
          </p>
        `)}
      </section>
    `;
  }

  /* ========================================================================
     SEKME 2: İLK 11 SAHASI, KADRO, U19 AKADEMİ VE 5'Lİ UZMAN EKİP
     ======================================================================== */
  function buildSquadTab(userClub) {
    const youthCount = (state.youthAcademy || []).length;
    const tabs = `
      <div class="sub-tabs">
        <button class="sub-tab ${subTab.squad === "pitch" ? "active" : ""}" data-sub-squad="pitch">İlk 11 Diziliş</button>
        <button class="sub-tab ${subTab.squad === "list" ? "active" : ""}" data-sub-squad="list">Kadro (${state.squad.length})</button>
        <button class="sub-tab ${subTab.squad === "academy" ? "active" : ""}" data-sub-squad="academy">U19 Akademi (${youthCount})</button>
        <button class="sub-tab ${subTab.squad === "staff" ? "active" : ""}" data-sub-squad="staff">Teknik Heyet</button>
      </div>
    `;

    if (subTab.squad === "academy") {
      const yh = state.staff?.youthHead;
      const acadLv = state.stadiumUpgrades?.academyPitch || 1;
      const list = state.youthAcademy || [];
      return `
        ${tabs}
        <section class="surface-card" style="display:flex; align-items:center; gap:11px;">
          ${Art.renderPlayerAvatar(yh, userClub, 52)}
          <div style="flex:1; font-size:12px;">
            <div style="font-weight:800; font-size:14px;">🌱 ${yh?.name || "Altyapı Direktörü"} (Uzmanlık ${yh?.ovr || 60})</div>
            <div style="color:var(--text-secondary);">Akademi Tesisi: Sv.${acadLv}/5 • Genç yeteneklerin yüz hatları kalıcıdır ve her hafta gelişir.</div>
          </div>
        </section>

        ${(() => {
          const cup = state.lastU19CupReport;
          return `
            <section id="u19-youth-cup-card" class="surface-card tabular" style="border-color:${cup?.reachedFinal ? "rgba(250,204,21,0.4)" : "var(--border-hairline)"};">
              <div class="card-header">
                <h2 class="card-title">🏆 U19 Akademi Gençlik Kupası</h2>
                <span class="badge-chip ${cup?.wonTitle ? "chip-gold" : cup?.reachedFinal ? "chip-green" : "chip-blue"}">
                  ${cup ? `${cup.yearLabel} • ${cup.stageReached}` : "Kış Arası (Gün 185)"}
                </span>
              </div>
              ${cup ? `
                <div style="font-size:11.5px; color:#e2e8f0; margin-bottom:6px; line-height:1.4;">${cup.summary}</div>
                <div style="display:flex; flex-wrap:wrap; gap:5px; margin-bottom:${cup.starUpgrade ? "6px" : "0"};">
                  ${(cup.matches || []).map((m) => `
                    <span class="badge-chip ${m.won ? "chip-green" : "chip-red"}" style="font-size:10px;">
                      ${m.round}: ${m.userGoals}-${m.oppGoals} ${m.opp}
                    </span>
                  `).join("")}
                </div>
                ${cup.starUpgrade ? `
                  <div style="padding:6px 8px; border-radius:7px; background:var(--emerald-soft); font-size:11.5px; color:hsl(152,74%,68%); font-weight:700;">
                    ⭐ Parlayan Yıldız: ${cup.starUpgrade.name} (${cup.starUpgrade.pos}, ${cup.starUpgrade.age} yaş) • ${cup.starUpgrade.prevOvr} → ${cup.starUpgrade.newOvr} OVR (POT ${cup.starUpgrade.pot})
                  </div>
                ` : ""}
              ` : `
                <div style="font-size:11.5px; color:var(--text-secondary);">Her sezon ortasında (Kış arası) Akademi Tesisi (Sv.${acadLv}/5)${state.partnerClub ? ` ve Pilot Kulüp (${state.partnerClub.name})` : ""} gücüne göre U19 Gençlik Kupası otomatik simüle edilir. Finale çıkan kulübün en parlak genci (+2 OVR, POT tavanında) kazanır.</div>
              `}
            </section>
          `;
        })()}

        ${list.length === 0
          ? `<section class="surface-card"><p style="margin:0; font-size:12px; color:var(--text-secondary);">Şu an akademide bekleyen genç aday yok. Sezon sonunda yeni mezunlar katılacak.</p></section>`
          : `<div class="list-stack">
              ${list.map((y) => `
                <section class="surface-card tabular" style="padding:11px;">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:9px;">
                    <div style="display:flex; align-items:center; gap:9px;">
                      ${Art.renderPlayerAvatar(y, userClub, 46)}
                      <div>
                        <div style="font-weight:700; font-size:13px;"><span class="pos-tag pos-${y.pos}" style="margin-right:4px;">${y.pos}</span>${y.name} (${y.age} yaş)</div>
                        <div style="font-size:11px; color:var(--text-secondary); margin-top:2px;">
                          Mevcut Güç: <strong>${y.ovr}</strong> • Tavan Potansiyel: <strong style="color:var(--gold);">${y.pot}</strong>
                        </div>
                      </div>
                    </div>
                    <span class="ovr-badge">${y.ovr}</span>
                  </div>
                  <div style="margin:8px 0;">
                    <div style="display:flex; justify-content:space-between; font-size:11px; color:var(--text-muted); margin-bottom:3px;">
                      <span>Haftalık Gelişim İlerlemesi</span><span>%${Math.min(99, y.progress || 0)}</span>
                    </div>
                    <div class="meter-track"><div class="meter-fill" style="width:${Math.min(100, y.progress || 0)}%; background:var(--emerald);"></div></div>
                  </div>
                  <div style="display:grid; grid-template-columns:1fr auto; gap:7px;">
                    <button class="btn btn-primary btn-sm" data-promote-youth="${y.id}">⬆️ A Takıma Çıkar (10B €)</button>
                    <button class="btn btn-secondary btn-sm" data-dismiss-youth="${y.id}">Gönder</button>
                  </div>
                </section>
              `).join("")}
            </div>`
        }
      `;
    }

    if (subTab.squad === "staff") {
      const m = state.manager;
      const mSchool = (window.GAME_DATA.managerSchools || []).find((s) => s.id === m.schoolId) || { icon: "🎯", name: m.schoolName || m.philosophyName, desc: "" };
      const demand = state.managerDemand;
      const healthRep = E.getHealthCenterReport(state);
      const ego = state.egoConflict;
      return `
        ${tabs}
        <section class="surface-card">
          <div class="card-header">
            <h2 class="card-title">👔 Teknik Direktör & Ekol</h2>
            <span class="badge-chip chip-gold">Güç ${m.ovr}</span>
          </div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
            <div style="display:flex; align-items:center; gap:10px;">
              ${Art.renderPlayerAvatar(m, userClub, 56)}
              <div>
                <strong style="font-size:14.5px;">${m.name} (${m.age})</strong>
                <div style="font-size:11.5px; color:var(--gold); font-weight:700;">${mSchool.icon} ${mSchool.name}</div>
                <div style="font-size:11px; color:var(--text-secondary);">${m.philosophyName} • ${E.formatEuro(m.wage)}/hft</div>
              </div>
            </div>
            <button id="btn-open-mgr-modal" class="btn btn-secondary btn-sm">Değiştir</button>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-top:9px; font-size:11.5px;" class="tabular">
            <div style="padding:7px 9px; border-radius:8px; background:var(--bg-elevated); border:1px solid var(--border-hairline);">
              <span style="color:var(--text-muted); font-size:10px; display:block;">Başkan–Hoca Uyumu</span>
              <strong style="color:${(state.managerTrust || 76) >= 65 ? "var(--emerald)" : "var(--amber)"};">%${state.managerTrust || 76}</strong>
            </div>
            <div style="padding:7px 9px; border-radius:8px; background:var(--bg-elevated); border:1px solid var(--border-hairline);">
              <span style="color:var(--text-muted); font-size:10px; display:block;">Soyunma Odası Huzuru</span>
              <strong style="color:${(state.lockerRoomHarmony || 80) >= 65 ? "var(--emerald)" : "var(--crimson)"};">%${state.lockerRoomHarmony || 80}</strong>
            </div>
          </div>
          ${demand ? `
            <div style="margin-top:8px; padding:7px 9px; border-radius:8px; background:${demand.fulfilled ? "var(--emerald-soft)" : "rgba(244,196,48,0.10)"}; border:1px solid ${demand.fulfilled ? "rgba(34,229,139,0.35)" : "rgba(244,196,48,0.28)"}; font-size:11.5px;">
              <strong>${demand.fulfilled ? "✅ Hoca Talebi Karşılandı:" : "📋 Hoca Transfer Talebi:"}</strong> ${demand.note}
            </div>
          ` : ""}
        </section>

        ${ego ? `
          <section class="ego-crisis-card">
            <div style="font-size:12px; font-weight:800; color:var(--gold); margin-bottom:4px;">⚡ SOYUNMA ODASI YILDIZ EGOSU KRİZİ</div>
            <div style="font-size:12px; color:#e2e8f0; margin-bottom:8px;">${ego.reason}</div>
            <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px;">
              <button class="btn btn-gold btn-sm" data-ego-act="bump" style="font-size:10.5px;">💰 Zam (${E.formatEuro(ego.demandedWage)})</button>
              <button class="btn btn-primary btn-sm" data-ego-act="captain_talk" style="font-size:10.5px;">©️ Kaptanı Gönder</button>
              <button class="btn btn-secondary btn-sm" data-ego-act="fine" style="font-size:10.5px;">⚖️ Disiplin</button>
            </div>
          </section>
        ` : ""}

        ${(() => {
          const camp = state.summerCamp && state.summerCamp.season === state.season ? state.summerCamp : null;
          const inWindow = (state.dayOfSeason || 1) >= 1 && (state.dayOfSeason || 1) <= 18;
          return `
            <section id="summer-camp-card" class="surface-card tabular">
              <div class="card-header">
                <h2 class="card-title">⛺ Sezon Öncesi Yaz Kampı</h2>
                <span class="badge-chip ${camp ? "chip-green" : inWindow ? "chip-gold" : "chip-amber"}">
                  ${camp ? "Tamamlandı" : inWindow ? `Açık (Gün ${state.dayOfSeason}/18)` : "Dönem Kapandı"}
                </span>
              </div>
              ${camp ? `
                <div style="font-size:12px; color:hsl(152,74%,66%); font-weight:700; margin-bottom:3px;">${camp.icon} ${camp.name}</div>
                <div style="font-size:11.5px; color:var(--text-secondary);">${camp.summary}</div>
              ` : inWindow ? `
                <div style="font-size:11.5px; color:var(--text-secondary); margin-bottom:8px;">Sezon başına 1 kez kamp yoğunluğu belirleyebilirsiniz (Gün 1–18):</div>
                <div style="display:flex; flex-direction:column; gap:6px;">
                  ${(E.SUMMER_CAMP_OPTIONS || []).map((opt) => `
                    <button type="button" class="btn btn-secondary btn-sm" data-summer-camp="${opt.id}" style="text-align:left; display:flex; flex-direction:column; align-items:flex-start; gap:2px; padding:8px 10px; height:auto;">
                      <span style="font-weight:800; font-size:12px; color:#fff;">${opt.icon} ${opt.name} <span style="font-size:10.5px; color:var(--gold); font-weight:700;">• ${opt.badge}</span></span>
                      <span style="font-size:10.5px; color:var(--text-secondary); white-space:normal; line-height:1.3;">${opt.desc}</span>
                    </button>
                  `).join("")}
                </div>
              ` : `
                <div style="font-size:11.5px; color:var(--text-muted);">Sezon öncesi yaz kampı seçimi Gün 1–18 arasında yapılır. Yeni sezon başında yeniden açılır.</div>
              `}
            </section>
          `;
        })()}

        <section class="surface-card tabular">
          <div class="card-header">
            <h2 class="card-title">🩺 Sağlık & Performans Merkezi</h2>
            <span class="badge-chip ${healthRep.fatigueRisk <= 22 ? "chip-green" : "chip-amber"}">Sakatlık Riski %${healthRep.fatigueRisk}</span>
          </div>
          <div style="display:flex; justify-content:space-between; font-size:12px; color:var(--text-secondary); margin-bottom:8px;">
            <span>Ort. Kondisyon: <strong style="color:#fff;">%${healthRep.avgStamina}</strong> • Sakat: <strong style="color:${healthRep.injuredCount ? "var(--crimson)" : "var(--emerald)"};">${healthRep.injuredCount}</strong></span>
            <span>Tesis Sv.${healthRep.medLv}/5</span>
          </div>
          <button id="btn-run-regen-camp" class="btn btn-primary btn-sm btn-block" ${healthRep.cooldownDays > 0 || state.cash < healthRep.regenCost ? "disabled" : ""}>
            ${healthRep.cooldownDays > 0 ? `⏳ Rejenerasyon Kampı (${healthRep.cooldownDays} gün)` : `❄️ Özel Rejenerasyon & Kriyoterapi Kampı (-${E.formatEuro(healthRep.regenCost)} • +18 Kondisyon)`}
          </button>
        </section>

        <div class="list-stack">
          ${(window.GAME_DATA.staffRoles || []).map((role) => {
            const cur = state.staff?.[role.key];
            return `
              <section class="surface-card" style="padding:11px;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:9px;">
                  <div style="display:flex; align-items:center; gap:10px; min-width:0;">
                    ${Art.renderPlayerAvatar(cur, userClub, 48)}
                    <div style="min-width:0;">
                      <div style="font-size:11px; color:var(--gold); font-weight:700;">${role.icon} ${role.title}</div>
                      <div style="font-weight:800; font-size:14px;">${cur?.name || "-"} (${cur?.age || 45})</div>
                      <div style="font-size:11px; color:var(--text-secondary);">${role.desc}</div>
                      <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">Maaş: ${E.formatEuro(cur?.wage || 0)}/hft</div>
                    </div>
                  </div>
                  <div style="display:flex; flex-direction:column; align-items:flex-end; gap:5px;">
                    <span class="ovr-badge ${(cur?.ovr || 60) >= 76 ? "ovr-high" : ""}">${cur?.ovr || 60}</span>
                    <button class="btn btn-secondary btn-sm" data-open-staff="${role.key}">Adaylar</button>
                  </div>
                </div>
              </section>
            `;
          }).join("")}
        </div>
      `;
    }

    if (subTab.squad === "list") {
      E.ensureV12Fields(state);
      const starterSet = new Set(state.lineupIds);
      const sortedSquad = [...state.squad].sort((a, b) => b.ovr - a.ovr);
      const totalTmVal = E.getSquadMarketValue(state.squad);
      const avgAge = (state.squad.reduce((s, p) => s + (p.age || 24), 0) / Math.max(1, state.squad.length)).toFixed(1);
      const loanedOut = state.loanedOutPlayers || [];
      const ego = state.egoConflict;
      const legendsCardHTML = renderClubLegendsCard(state);
      return `
        ${tabs}
        <div class="tm-value-strip tabular">
          <div>
            <div class="display-font" style="font-size:11px; font-weight:800; color:var(--gold); letter-spacing:0.06em; text-transform:uppercase;">Transfermarkt Kadro Değeri</div>
            <div style="font-size:11px; color:var(--text-secondary);">${state.squad.length} Oyuncu • Yaş Ort. ${avgAge} • Soyunma %${state.lockerRoomHarmony || 80}</div>
          </div>
          <div class="display-font" style="font-size:22px; font-weight:900; color:#ffffff;">${E.formatEuro(totalTmVal)}</div>
        </div>
        ${(state.clubLegendCandidates || []).length > 0 ? legendsCardHTML : ""}
        ${ego ? `
          <section class="ego-crisis-card">
            <div style="font-size:11.5px; font-weight:800; color:var(--gold); margin-bottom:4px;">⚡ YILDIZ EGOSU KRİZİ: ${ego.playerName}</div>
            <div style="font-size:11.5px; color:#e2e8f0; margin-bottom:7px;">${ego.reason}</div>
            <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:5px;">
              <button class="btn btn-gold btn-sm" data-ego-act="bump" style="font-size:10px;">💰 Zam</button>
              <button class="btn btn-primary btn-sm" data-ego-act="captain_talk" style="font-size:10px;">©️ Kaptan</button>
              <button class="btn btn-secondary btn-sm" data-ego-act="fine" style="font-size:10px;">⚖️ Disiplin</button>
            </div>
          </section>
        ` : ""}
        <div class="list-stack">
          ${sortedSquad.map((p) => {
            const roleMeta = E.SQUAD_ROLE_META?.[p.squadRole];
            return `
              <div class="player-row tabular" data-player-modal="${p.id}">
                <div style="display:flex; align-items:center; gap:9px; min-width:0;">
                  ${Art.renderPlayerAvatar(p, userClub, 44)}
                  <div style="min-width:0;">
                    <div style="font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                      <span class="pos-tag pos-${p.pos}" style="margin-right:4px;">${p.pos}</span>${p.jerseyNumber ? `<span style="font-size:10.5px; color:var(--gold); font-weight:800; margin-right:4px;">#${p.jerseyNumber}</span>` : ""}${p.name}
                      ${starterSet.has(p.id) ? `<span class="badge-chip chip-green" style="padding:1px 5px; font-size:10px;">11</span>` : ""}
                      ${p.isLoanedIn ? `<span class="badge-chip chip-blue" style="padding:1px 5px; font-size:9.5px;">${p.mandatoryBuy ? "ZORUNLU KİR." : "KİRALIK"}</span>` : ""}
                      ${renderFitnessTag(p)}
                    </div>
                    <div style="font-size:11px; color:var(--text-secondary); margin-top:2px;">
                      <strong style="color:var(--gold);">${E.formatEuro(p.value)}</strong> • ${E.formatEuro(p.wage)}/hft • Yaş ${p.age}${roleMeta ? ` • ${roleMeta.short}` : ""}
                    </div>
                  </div>
                </div>
                <span class="ovr-badge ${p.ovr >= 80 ? "ovr-high" : ""}">${p.ovr}</span>
              </div>
            `;
          }).join("")}
        </div>
        ${loanedOut.length ? `
          <section class="surface-card tabular" style="margin-top:8px;">
            <div class="card-header"><h2 class="card-title">✈️ Kiraya Gönderilenler (${loanedOut.length})</h2><span class="badge-chip chip-green">Sezon Sonu Döner</span></div>
            <div class="list-stack" style="gap:5px;">
              ${loanedOut.map((lp) => `
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; padding:6px 8px; border-radius:8px; background:var(--bg-elevated);">
                  <div><strong>${lp.name}</strong> (${lp.pos}, ${lp.ovr} OVR) <div style="font-size:10.5px; color:var(--text-secondary);">${lp.loanDestClub}</div></div>
                  <span class="badge-chip chip-gold">+${lp.loanGrowthBoost || 2} OVR Gelişim</span>
                </div>
              `).join("")}
            </div>
          </section>
        ` : ""}
        ${(state.clubLegendCandidates || []).length === 0 ? legendsCardHTML : ""}
      `;
    }

    const starters = state.lineupIds.map((id) => state.squad.find((p) => p.id === id)).filter(Boolean);
    const starterSet = new Set(state.lineupIds);
    const subs = state.squad.filter((p) => !starterSet.has(p.id)).sort((a, b) => b.ovr - a.ovr);
    const chem = E.computeTeamChemistry(state);
    const tac = E.ensureTacticsDefaults(state);
    const rowY = [13, 38, 63, 87];
    const chemColor = (t) => (t === "strong" ? "#22e58b" : t === "good" ? "#f4c430" : "#f43f5e");
    const fvRow = starters.filter((p) => p.pos === "FV");
    const osRow = starters.filter((p) => p.pos === "OS");
    const dfRow = starters.filter((p) => p.pos === "DF");
    const klRow = starters.filter((p) => p.pos === "KL");
    const allRows = [fvRow, osRow, dfRow, klRow];

    const chemLinesSVG = [];
    // Satırlar arası dikey/çapraz kimya hatları
    (chem.links || []).forEach((lk) => {
      const x1 = ((lk.idxA + 0.5) / Math.max(1, lk.lenA)) * 100;
      const y1 = rowY[lk.rowA] ?? 50;
      const x2 = ((lk.idxB + 0.5) / Math.max(1, lk.lenB)) * 100;
      const y2 = rowY[lk.rowB] ?? 50;
      chemLinesSVG.push(`<line x1="${x1.toFixed(1)}" y1="${y1}" x2="${x2.toFixed(1)}" y2="${y2}" stroke="${chemColor(lk.tier)}" stroke-width="1.5" stroke-opacity="0.72" stroke-linecap="round" />`);
    });
    // Aynı hat içi yatay kimya bağlantıları
    allRows.forEach((rowArr, rIdx) => {
      for (let i = 0; i < rowArr.length - 1; i++) {
        const x1 = ((i + 0.5) / rowArr.length) * 100;
        const x2 = ((i + 1.5) / rowArr.length) * 100;
        const avgM = ((rowArr[i].morale || 72) + (rowArr[i + 1].morale || 72)) * 0.5;
        const tier = avgM >= 74 ? "strong" : avgM >= 58 ? "good" : "weak";
        chemLinesSVG.push(`<line x1="${x1.toFixed(1)}" y1="${rowY[rIdx]}" x2="${x2.toFixed(1)}" y2="${rowY[rIdx]}" stroke="${chemColor(tier)}" stroke-width="1.2" stroke-opacity="0.58" stroke-dasharray="2.5 2" />`);
      }
    });

    const renderPitchRow = (arr) => `
      <div class="pitch-line-row">
        ${arr.map((p) => {
          const stam = p.stamina ?? 95;
          const stamCol = stam >= 75 ? "#22c55e" : stam >= 58 ? "#eab308" : "#ef4444";
          const badges = [];
          if (p.id === tac.captainId) badges.push(`<span class="role-pill-badge cap">©</span>`);
          if (p.id === tac.penaltyTakerId) badges.push(`<span class="role-pill-badge pen">PEN</span>`);
          if (p.id === tac.freekickTakerId) badges.push(`<span class="role-pill-badge fk">FK</span>`);
          return `
            <div class="pitch-token ${swapModePlayerId === p.id ? "swap-selected" : ""}" data-pitch-player="${p.id}" style="position:relative;">
              ${badges.length ? `<div class="role-pill-row">${badges.join("")}</div>` : ""}
              ${Art.renderPlayerAvatar(p, userClub, 48)}
              <span class="pitch-ovr-pill">${p.ovr}</span>
              <span class="pitch-token-label">${shortLastName(p.name)}</span>
              <div style="width:46px; height:3px; background:rgba(0,0,0,0.55); border-radius:99px; margin-top:2px; overflow:hidden;">
                <div style="width:${stam}%; height:100%; background:${stamCol};"></div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    const outfieldStarters = starters.filter((p) => p.pos !== "KL");
    const roleOptions = (pool, selectedId) => pool.map((p) => `
      <option value="${p.id}" ${p.id === selectedId ? "selected" : ""}>${p.name} (${p.pos} • ${p.ovr})</option>
    `).join("");

    return `
      ${tabs}
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
        <select id="sel-formation" class="select-field" style="min-height:34px; padding:5px 10px; font-size:12px; width:auto;">
          ${Object.entries(window.GAME_DATA.formations).map(([k, v]) => `
            <option value="${k}" ${state.formation === k ? "selected" : ""}>Diziliş: ${v.label}</option>
          `).join("")}
        </select>
        <div style="display:flex; align-items:center; gap:6px;">
          <span id="squad-chem-badge" class="badge-chip ${chem.score >= 78 ? "chip-green" : chem.score >= 60 ? "chip-gold" : "chip-red"} tabular" title="Maç Gücü Etkisi: ${chem.bonus >= 0 ? "+" : ""}${chem.bonus}">
            🔗 Kimya %${chem.score} (${chem.bonus >= 0 ? "+" : ""}${chem.bonus})
          </span>
          <button id="btn-autopick-xi" class="btn btn-secondary btn-sm">✨ En Dinç 11</button>
        </div>
      </div>

      ${swapModePlayerId ? `
        <div style="padding:7px 10px; border-radius:9px; background:var(--gold-soft); border:1px solid var(--gold); font-size:12px; display:flex; justify-content:space-between; align-items:center;">
          <span>🔄 Yer değiştirecek oyuncuya dokunun</span>
          <button id="btn-cancel-swap" class="canvas-mini-btn">İptal</button>
        </div>
      ` : ""}

      <div class="formation-pitch">
        <div class="pitch-center-line"></div>
        <div class="pitch-center-circle"></div>
        <svg class="chem-svg-overlay" viewBox="0 0 100 100" preserveAspectRatio="none">${chemLinesSVG.join("")}</svg>
        ${renderPitchRow(fvRow)}
        ${renderPitchRow(osRow)}
        ${renderPitchRow(dfRow)}
        ${renderPitchRow(klRow)}
      </div>

      <section class="surface-card" style="padding:11px;">
        <div class="card-header" style="margin-bottom:8px;">
          <h2 class="card-title">📋 KAPTAN & DURAN TOP GÖREVLİLERİ</h2>
          <span style="font-size:10.5px; color:var(--text-muted);">Maç içi kararlara doğrudan yansır</span>
        </div>
        <div class="tactics-roles-grid">
          <div class="tactics-role-box">
            <label for="sel-role-captain">© Takım Kaptanı</label>
            <select id="sel-role-captain" class="tactics-role-select" data-tactic-role="captainId">${roleOptions(starters, tac.captainId)}</select>
          </div>
          <div class="tactics-role-box">
            <label for="sel-role-penalty">🎯 Penaltıcı (PEN)</label>
            <select id="sel-role-penalty" class="tactics-role-select" data-tactic-role="penaltyTakerId">${roleOptions(outfieldStarters.length ? outfieldStarters : starters, tac.penaltyTakerId)}</select>
          </div>
          <div class="tactics-role-box">
            <label for="sel-role-freekick">🌀 Frikikçi (FK)</label>
            <select id="sel-role-freekick" class="tactics-role-select" data-tactic-role="freekickTakerId">${roleOptions(outfieldStarters.length ? outfieldStarters : starters, tac.freekickTakerId)}</select>
          </div>
          <div class="tactics-role-box">
            <label for="sel-role-corner">🚩 Kornerci (CR)</label>
            <select id="sel-role-corner" class="tactics-role-select" data-tactic-role="cornerTakerId">${roleOptions(outfieldStarters.length ? outfieldStarters : starters, tac.cornerTakerId)}</select>
          </div>
        </div>
      </section>

      <section class="surface-card">
        <div class="card-header"><h2 class="card-title">Yedek Kulübesi & Revir (${subs.length})</h2></div>
        <div class="list-stack">
          ${subs.map((p) => `
            <div class="player-row tabular ${swapModePlayerId === p.id ? "swap-selected" : ""}" data-pitch-player="${p.id}">
              <div style="display:flex; align-items:center; gap:9px; min-width:0;">
                ${Art.renderPlayerAvatar(p, userClub, 40)}
                <div style="min-width:0;">
                  <div style="font-weight:700; font-size:13px; display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
                    <span class="pos-tag pos-${p.pos}">${p.pos}</span><span>${p.name}</span>
                    ${renderFitnessTag(p)}
                    ${p.transferListed ? `<span class="badge-chip chip-amber" style="font-size:10px;">Satılık</span>` : ""}
                  </div>
                  <div style="font-size:11px; color:var(--text-secondary);">🔋 %${p.stamina ?? 95} • Moral %${p.morale} • ${E.formatEuro(p.wage)}/hft</div>
                </div>
              </div>
              <span class="ovr-badge">${p.ovr}</span>
            </div>
          `).join("")}
        </div>
      </section>
    `;
  }

  /* ========================================================================
     SEKME 3: FC27 TRANSFER OPERASYONLARI MERKEZİ & OYUNCU KARTLARI
     ======================================================================== */
  function renderMarketPlayerCard(p) {
    const interest = E.getPlayerTransferInterest(state, p);
    const attrs = E.getPlayerFcAttributes(p);
    const tierCls = getFcTierClass(p.ovr);
    const watched = (state.shortlistIds || []).includes(p.id);
    const priceMain = p.transferStatus === "free"
      ? "BEDELSİZ"
      : p.transferStatus === "loan"
        ? `KİRA ${E.formatEuro(p.askingPrice)}`
        : E.formatEuro(p.askingPrice);
    const subMeta = p.transferStatus === "free"
      ? `Serbest Oyuncu • Yaş ${p.age} • İmza ${E.formatEuro(p.signingBonus)}`
      : `${p.sellerClub || "Kulüp"} • Yaş ${p.age} • ${p.contractYears || 2} Yıl Sözl.`;

    return `
      <div class="fc-player-card tabular" data-negotiate-id="${p.id}">
        <div class="fc-shield ${tierCls}">
          <span class="fc-shield-ovr">${p.ovr}</span>
          <span class="fc-shield-pos">${p.pos}</span>
          <span class="fc-shield-pot">POT ${p.pot}</span>
        </div>
        <div style="display:flex; align-items:center; flex-shrink:0;">
          ${Art.renderPlayerAvatar(p, { primary: "#1e3a8a", secondary: "#f8fafc" }, 46)}
        </div>
        <div class="fc-card-main">
          <div class="fc-card-top">
            <div style="min-width:0; flex:1;">
              <div class="fc-card-name">${p.name}</div>
              <div class="fc-card-club">${subMeta}</div>
            </div>
            <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
              <div style="text-align:right;">
                <div class="fc-card-price">${priceMain}</div>
                <div style="font-size:10px; color:var(--text-muted);">${E.formatEuro(p.wage)}/hft</div>
              </div>
              <button class="star-toggle ${watched ? "on" : ""}" data-shortlist-toggle="${p.id}" title="İzleme Listesi">${watched ? "★" : "☆"}</button>
            </div>
          </div>

          <div style="display:flex; gap:4px; flex-wrap:wrap;">
            ${renderInterestChip(interest)}
            ${renderStatusChip(p)}
          </div>

          <div class="fc-attr-strip">
            ${attrs.map((a) => `
              <div class="fc-attr-cell">
                <span class="fc-attr-val ${a.v >= 80 ? "hi" : ""}">${a.v}</span>
                <span class="fc-attr-lbl">${a.k}</span>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function buildTransfersTab(userClub, ffp) {
    const listedPlayers = state.squad.filter((p) => p.transferListed);
    const offersCount = (state.incomingOffers || []).length;

    const ffpBanner = ffp.code === "embargo" ? `
      <div class="blocker-alert-box">
        <div class="blocker-alert-title">${ffp.label}</div>
        <div class="blocker-alert-desc">${ffp.desc}</div>
      </div>
    ` : "";

    const trWin = E.getTransferWindowStatus(state);
    const shortlistIds = state.shortlistIds || [];
    const freeTotal = (state.transferPool || []).filter((p) => p.transferStatus === "free").length;
    const todayDeals = (state.transferHistoryFeed || []).filter((d) => d.dayOfSeason === state.dayOfSeason && d.season === state.season).length;
    const latestWorldDeal = (state.transferHistoryFeed || [])[0];
    const winHeadline = trWin.isDeadline
      ? "TRANSFER TESCİL DÖNEMİNİN SON GÜNÜ"
      : trWin.isOpen
        ? (trWin.windowType === "summer" ? "YAZ TRANSFER PENCERESİ AÇIK" : "KIŞ ARA TRANSFER PENCERESİ AÇIK")
        : "TRANSFER PENCERESİ KAPALI";

    const tabs = `
      ${latestWorldDeal ? `
        <div class="fc-ticker tabular">
          <span class="fc-ticker-tag">PİYASA</span>
          <div class="fc-ticker-body">
            <strong>${latestWorldDeal.playerName}</strong> (${latestWorldDeal.pos}, ${latestWorldDeal.ovr}) • ${latestWorldDeal.fromClub} → <strong>${latestWorldDeal.toClub}</strong> • <span style="color:var(--gold); font-weight:700;">${latestWorldDeal.kind === "free" ? "Bedelsiz" : E.formatEuro(latestWorldDeal.fee)}</span>
          </div>
        </div>
      ` : ""}

      <section class="tr-window-band ${trWin.isDeadline ? "deadline" : trWin.isOpen ? "open" : "closed"}">
        <div class="tr-window-text">
          <strong>${winHeadline}</strong>
          <span>${trWin.detail}</span>
          <span class="tr-window-meta">${E.getCalendarDate(state).fullDate} • ${freeTotal} Serbest Oyuncu${trWin.isOpen ? ` • Bugün ${todayDeals} Resmi İmza` : ""}</span>
        </div>
        <div style="display:flex; flex-direction:column; align-items:flex-end; gap:5px; flex-shrink:0;">
          <span class="win-pill ${trWin.isDeadline ? "deadline" : trWin.isOpen ? "open" : "closed"}">${trWin.isDeadline ? "SON GÜN" : trWin.isOpen ? `${trWin.daysLeft} GÜN` : "KİLİTLİ"}</span>
          ${trWin.isOpen ? `<button id="btn-open-deadline-desk" type="button" class="btn btn-gold btn-sm" style="min-height:26px; padding:2px 8px; font-size:10px;">⏰ Son Gün Masası</button>` : ""}
        </div>
      </section>

      <div class="sub-tabs">
        <button class="sub-tab ${subTab.transfers === "rec" ? "active" : ""}" data-sub-tr="rec">Öne Çıkanlar</button>
        <button class="sub-tab ${subTab.transfers === "search" ? "active" : ""}" data-sub-tr="search">Oyuncu Arama</button>
        <button class="sub-tab ${subTab.transfers === "free" ? "active" : ""}" data-sub-tr="free">Serbest (${freeTotal})</button>
        <button class="sub-tab ${subTab.transfers === "shortlist" ? "active" : ""}" data-sub-tr="shortlist">İzleme (${shortlistIds.length})</button>
        <button class="sub-tab ${subTab.transfers === "scout" ? "active" : ""}" data-sub-tr="scout">Scout Ağı</button>
        <button class="sub-tab ${subTab.transfers === "offers" ? "active" : ""}" data-sub-tr="offers">Teklifler ${offersCount > 0 ? `(${offersCount})` : ""}</button>
      </div>
    `;

    if (subTab.transfers === "shortlist") {
      const sl = shortlistIds.map((id) => (state.transferPool || []).find((p) => p.id === id)).filter(Boolean);
      return `
        ${tabs}
        <section class="surface-card" style="padding:10px 12px; font-size:12px; color:var(--text-secondary);">
          Transfer hedef listenize eklediğiniz oyuncular burada takip edilir. Transfer penceresi açıldığı gün doğrudan görüşme başlatabilirsiniz.
        </section>
        ${sl.length === 0
          ? `<section class="surface-card" style="font-size:12px; color:var(--text-secondary);">İzleme listenizde henüz oyuncu bulunmuyor. Herhangi bir oyuncu kartındaki yıldız simgesiyle listeye ekleyebilirsiniz.</section>`
          : `<div class="list-stack">${sl.map(renderMarketPlayerCard).join("")}</div>`}
      `;
    }

    if (subTab.transfers === "scout") {
      const scout = state.staff?.chiefScout;
      const gems = (state.transferPool || []).filter((p) => p.isScoutedGem);
      return `
        ${tabs}
        ${ffpBanner}
        <section class="surface-card" style="display:flex; align-items:center; gap:11px;">
          ${Art.renderPlayerAvatar(scout, userClub, 50)}
          <div style="flex:1; font-size:12px;">
            <div class="display-font" style="font-weight:800; font-size:16px; text-transform:uppercase;">${scout?.name || "Baş Gözlemci"} • Uzmanlık ${scout?.ovr || 60}</div>
            ${state.scoutMission
              ? `<div style="color:var(--gold); margin-top:2px;">Aktif Tarama: ${state.scoutMission.regionName} (${state.scoutMission.weeksLeft} hafta kaldı)</div>`
              : `<div style="color:var(--text-secondary); margin-top:2px;">Gözlem ekibi yeni bölgesel yetenek raporu için talimat bekliyor.</div>`
            }
          </div>
        </section>

        <section class="surface-card">
          <div class="card-header"><h2 class="card-title">BÖLGESEL SCOUT OPERASYONLARI</h2></div>
          <div class="list-stack">
            ${(window.GAME_DATA.scoutRegions || []).map((reg) => {
              const locked = (scout?.ovr || 60) < reg.minScoutOvr;
              return `
                <div class="player-row" style="cursor:default; opacity:${locked ? 0.55 : 1};">
                  <div style="min-width:0;">
                    <div style="font-weight:700; font-size:13px;">${reg.name}</div>
                    <div style="font-size:11px; color:var(--text-secondary);">${reg.desc}</div>
                  </div>
                  <button class="btn btn-gold btn-sm tabular" data-start-scout="${reg.id}" ${state.scoutMission || locked ? "disabled" : ""}>
                    ${locked ? `Scout ${reg.minScoutOvr}+` : E.formatEuro(reg.cost)}
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        </section>

        ${gems.length > 0 ? `
          <div class="card-header" style="margin:2px 2px -4px;"><h2 class="card-title">SCOUT RAPORU ÖZEL KEŞİFLERİ (${gems.length})</h2></div>
          <div class="list-stack">${gems.map(renderMarketPlayerCard).join("")}</div>
        ` : ""}
      `;
    }

    if (subTab.transfers === "rec") {
      const recs = E.getRealisticRecommendations(state);
      return `
        ${tabs}
        ${ffpBanner}
        <section class="surface-card" style="padding:9px 12px; font-size:12px; color:var(--text-secondary); display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <span><strong style="color:#f1f5f9;">İki Aşamalı Transfer Protokolü:</strong> Önce kulüple bonservis anlaşması yapılır, ardından oyuncu ve menajeriyle maaş ile kadro rolü konuşulur.</span>
          <button id="btn-tr-open-paper" class="btn btn-secondary btn-sm" style="flex-shrink:0;">📱 Borsa</button>
        </section>
        <div class="list-stack">${recs.map(renderMarketPlayerCard).join("")}</div>
      `;
    }

    if (subTab.transfers === "free") {
      const freeList = (state.transferPool || []).filter((p) => p.transferStatus === "free").sort((a, b) => b.ovr - a.ovr);
      return `
        ${tabs}
        <section class="surface-card" style="padding:9px 12px; font-size:12px; color:var(--text-secondary);">
          Bonservisi elinde olan serbest futbolcularla kulüp bonservis aşaması olmadan doğrudan <strong style="color:#f1f5f9;">Sözleşme & Rol Masasına</strong> oturabilirsiniz. Liste her gün ve her sezon yenilenir.
        </section>
        <div class="list-stack">${freeList.map(renderMarketPlayerCard).join("")}</div>
      `;
    }

    if (subTab.transfers === "offers") {
      const offers = state.incomingOffers || [];
      const instList = state.transferInstallments || [];
      const sellOnList = state.sellOnClausesOwned || [];
      return `
        ${tabs}
        <section class="surface-card">
          <div class="card-header"><h2 class="card-title">GELEN RESMİ KULÜP TEKLİFLERİ (${offers.length})</h2></div>
          ${offers.length === 0
            ? `<p style="margin:0; font-size:12px; color:var(--text-secondary);">Bekleyen resmi teklif bulunmuyor. Oyuncu satışı için Kadro sekmesinden ilgili futbolcuyu <strong>Transfer Listesine</strong> ekleyin.</p>`
            : `<div class="list-stack">
                ${offers.map((of) => `
                  <div class="surface-card" style="padding:11px; background:rgba(12,44,26,0.88); border-left:3.5px solid var(--gold);">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                      <strong class="display-font" style="font-size:17px; text-transform:uppercase;">${of.playerName}</strong>
                      <div style="display:flex; gap:5px; align-items:center;">
                        ${of.isReleaseClause ? `<span class="badge-chip chip-red">Serbest Kalma</span>` : ""}
                        ${of.sellOnForUs > 0 ? `<span class="badge-chip chip-green">+%${of.sellOnForUs} Pay</span>` : ""}
                        <span class="badge-chip chip-gold tabular">${E.formatEuro(of.amount)}</span>
                      </div>
                    </div>
                    <div style="font-size:12px; color:var(--text-secondary); margin:4px 0 9px;">Talip Kulüp: <strong style="color:#f1f5f9;">${of.buyerClub}</strong> • Son Yanıt: ${of.expiresDay != null ? `${Math.max(0, of.expiresDay - (state.dayOfSeason || 1))} gün` : `Hft ${of.expiresWeek}`}</div>
                    ${!of.bargained ? `
                      <button class="btn btn-gold btn-sm btn-block" style="margin-bottom:6px;" data-offer-counter="${of.id}">Karşı Teklif Gönder (+%20 Bedel & +%15 Sonraki Satış Payı)</button>
                    ` : ""}
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:7px;">
                      <button class="btn btn-primary btn-sm" data-offer-ans="${of.id}" data-acc="1">Satışı Onayla</button>
                      <button class="btn btn-secondary btn-sm" data-offer-ans="${of.id}" data-acc="0">Teklifi Reddet</button>
                    </div>
                  </div>
                `).join("")}
              </div>`
          }
        </section>

        <section class="surface-card">
          <div class="card-header"><h2 class="card-title">TRANSFER LİSTEMİZ (${listedPlayers.length})</h2></div>
          ${listedPlayers.length === 0
            ? `<p style="margin:0; font-size:12px; color:var(--text-secondary);">Transfer listesinde oyuncunuz bulunmuyor.</p>`
            : `<div class="list-stack">
                ${listedPlayers.map((p) => `
                  <div class="player-row tabular" data-player-modal="${p.id}">
                    <div>
                      <div style="font-weight:700;">${p.name} (${p.pos}, ${p.ovr})</div>
                      <div style="font-size:11px; color:var(--text-secondary);">${p.listedWeeks || 0} haftadır satış listesinde</div>
                    </div>
                    <span class="btn btn-secondary btn-sm">Yönet</span>
                  </div>
                `).join("")}
              </div>`
          }
        </section>

        ${instList.length > 0 || sellOnList.length > 0 ? `
          <section class="surface-card tabular">
            <div class="card-header"><h2 class="card-title">BONSERVİS TAKSİTLERİ & SATIŞ PAYLARI</h2></div>
            <div class="list-stack" style="font-size:12px;">
              ${instList.map((it) => `
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <span>${it.playerName} (${it.clubName} • ${it.weeksLeft} hft kaldı)</span>
                  <strong style="color:var(--crimson);">-${E.formatEuro(it.weeklyPay)}/hft</strong>
                </div>
              `).join("")}
              ${sellOnList.map((sc) => `
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <span>${sc.playerName} (${sc.clubName})</span>
                  <span class="badge-chip chip-green">%${sc.pct} Sonraki Satış Payı</span>
                </div>
              `).join("")}
            </div>
          </section>
        ` : ""}
      `;
    }

    const foldSearchText = (str) => String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ı/g, "i").replace(/İ/g, "i")
      .replace(/ø/g, "o").replace(/Ø/g, "o")
      .replace(/ł/g, "l").replace(/Ł/g, "l")
      .replace(/đ/g, "d").replace(/Đ/g, "d")
      .replace(/ß/g, "ss")
      .replace(/['’.-]/g, " ")
      .toLowerCase()
      .trim()
      .replace(/\s+/g, " ");

    const computeTransferSearch = () => {
      const q = foldSearchText(searchFilter.query);
      const qTokens = q ? q.split(" ") : [];
      const filtered = (state.transferPool || []).filter((p) => {
        if (qTokens.length) {
          const hay = `${foldSearchText(p.name)} ${foldSearchText(p.sellerClub)}`;
          if (!qTokens.every((tok) => hay.includes(tok))) return false;
        }
        if (searchFilter.pos !== "ALL" && p.pos !== searchFilter.pos) return false;
        if (searchFilter.ageBand === "U21" && p.age > 21) return false;
        if (searchFilter.ageBand === "PRIME" && (p.age < 22 || p.age > 28)) return false;
        if (searchFilter.ageBand === "VET" && p.age < 29) return false;
        if (searchFilter.status === "listed" && p.transferStatus !== "listed") return false;
        if (searchFilter.status === "loan" && p.transferStatus !== "loan") return false;
        if (searchFilter.status === "interested" && E.getPlayerTransferInterest(state, p).code === "no") return false;
        if (searchFilter.maxPriceM !== "ALL" && p.askingPrice > Number(searchFilter.maxPriceM) * 1000000) return false;
        return true;
      }).sort((a, b) => b.ovr - a.ovr);
      const maxShow = q ? 60 : 25;
      return {
        metaText: `Transfermarkt Havuzu: ${(state.transferPool || []).length} oyuncu • Sonuç: ${filtered.length} (En yüksek ${Math.min(filtered.length, maxShow)} listeleniyor)`,
        cardsHTML: filtered.slice(0, maxShow).map(renderMarketPlayerCard).join("")
      };
    };
    window.__baskanUpdateTransferSearch = () => {
      const metaEl = document.getElementById("tr-search-meta");
      const listEl = document.getElementById("tr-search-results");
      if (!metaEl || !listEl) return false;
      const out = computeTransferSearch();
      metaEl.textContent = out.metaText;
      listEl.innerHTML = out.cardsHTML;
      return true;
    };
    const searchOut = computeTransferSearch();

    return `
      ${tabs}
      ${ffpBanner}
      <section class="surface-card" style="display:flex; flex-direction:column; gap:8px;">
        <input id="inp-tr-query" class="input-field" placeholder="Futbolcu veya kulüp adı ara (ör. Mbappe, Messi, Osimhen, Arda Guler, Odegaard)..." value="${searchFilter.query}" />
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:7px;">
          <select id="flt-pos" class="select-field" style="min-height:36px; padding:5px 8px; font-size:12px;">
            <option value="ALL" ${searchFilter.pos === "ALL" ? "selected" : ""}>Mevki: Tümü</option>
            <option value="KL" ${searchFilter.pos === "KL" ? "selected" : ""}>Kaleci (KL)</option>
            <option value="DF" ${searchFilter.pos === "DF" ? "selected" : ""}>Defans (DF)</option>
            <option value="OS" ${searchFilter.pos === "OS" ? "selected" : ""}>Orta Saha (OS)</option>
            <option value="FV" ${searchFilter.pos === "FV" ? "selected" : ""}>Forvet (FV)</option>
          </select>
          <select id="flt-age" class="select-field" style="min-height:36px; padding:5px 8px; font-size:12px;">
            <option value="ALL" ${searchFilter.ageBand === "ALL" ? "selected" : ""}>Yaş: Tümü</option>
            <option value="U21" ${searchFilter.ageBand === "U21" ? "selected" : ""}>Genç (≤21)</option>
            <option value="PRIME" ${searchFilter.ageBand === "PRIME" ? "selected" : ""}>Zirve (22–28)</option>
            <option value="VET" ${searchFilter.ageBand === "VET" ? "selected" : ""}>Tecrübeli (29+)</option>
          </select>
          <select id="flt-status" class="select-field" style="min-height:36px; padding:5px 8px; font-size:12px;">
            <option value="ALL" ${searchFilter.status === "ALL" ? "selected" : ""}>Durum: Tümü</option>
            <option value="interested" ${searchFilter.status === "interested" ? "selected" : ""}>Transfer İlgisi Olanlar</option>
            <option value="listed" ${searchFilter.status === "listed" ? "selected" : ""}>Satış Listesinde</option>
            <option value="loan" ${searchFilter.status === "loan" ? "selected" : ""}>Kiralık Uygun</option>
          </select>
          <select id="flt-price" class="select-field" style="min-height:36px; padding:5px 8px; font-size:12px;">
            <option value="ALL" ${searchFilter.maxPriceM === "ALL" ? "selected" : ""}>Bütçe Limiti: Tümü</option>
            <option value="2" ${searchFilter.maxPriceM === "2" ? "selected" : ""}>Maks 2M €</option>
            <option value="10" ${searchFilter.maxPriceM === "10" ? "selected" : ""}>Maks 10M €</option>
            <option value="35" ${searchFilter.maxPriceM === "35" ? "selected" : ""}>Maks 35M €</option>
            <option value="80" ${searchFilter.maxPriceM === "80" ? "selected" : ""}>Maks 80M €</option>
          </select>
        </div>
      </section>
      <div id="tr-search-meta" style="font-size:11px; color:var(--text-muted); padding:0 2px; font-weight:600;">${searchOut.metaText}</div>
      <div id="tr-search-results" class="list-stack">${searchOut.cardsHTML}</div>
    `;
  }

  /* ========================================================================
     SEKME 4: YENİ NESİL 3D STADYUM KOMPLEKSİ & MİMARİ YATIRIMLAR
     ======================================================================== */
  function buildStadiumTab(userClub) {
    const upg = state.stadiumUpgrades || {};
    const curView = stadiumCamMemory.viewMode || "exterior";
    return `
      <div class="canvas-stage" style="height:325px;">
        <canvas id="stadium-3d-canvas" style="width:100%; height:100%;"></canvas>
        <div class="canvas-overlay-bar">
          <div class="canvas-ctrl-group">
            <button id="btn-st-night" class="canvas-mini-btn">${stadiumCamMemory.nightMode ? "Gündüz" : "Gece"}</button>
            <button class="canvas-mini-btn ${curView === "exterior" ? "active" : ""}" data-st-view="exterior">Dış Cephe</button>
            <button class="canvas-mini-btn ${curView === "interior" ? "active" : ""}" data-st-view="interior">Tribün İçi</button>
            <button class="canvas-mini-btn ${curView === "aerial" ? "active" : ""}" data-st-view="aerial">Kuş Bakışı</button>
          </div>
          <span class="badge-chip chip-green tabular" style="background:rgba(5,22,13,0.92);">${userClub.capacity.toLocaleString("tr-TR")} Kapasite</span>
        </div>
        <div class="canvas-hint">${userClub.stadiumName} • 360° İnteraktif</div>
      </div>

      <section class="surface-card">
        <div class="card-header"><h2 class="card-title">${userClub.stadiumName} — MİMARİ GELİŞİM PROJELERİ</h2></div>
        <div class="list-stack">
          ${window.GAME_DATA.stadiumUpgrades.map((item) => {
            const lv = upg[item.key] || 1;
            const maxed = lv >= item.maxLevel;
            const cost = item.costs[lv] || 25000000;
            return `
              <div class="player-row" style="cursor:default;">
                <div style="min-width:0;">
                  <div style="font-weight:700; font-size:13px;">${item.name} <span class="badge-chip chip-gold">Sv.${lv}/${item.maxLevel}</span></div>
                  <div style="font-size:11px; color:var(--text-secondary); margin-top:2px;">${item.desc}</div>
                </div>
                <button class="btn ${maxed ? "btn-secondary" : "btn-gold"} btn-sm tabular" data-st-upg="${item.key}" ${maxed ? "disabled" : ""}>
                  ${maxed ? "Tamamlandı" : E.formatEuro(cost)}
                </button>
              </div>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }

  /* ========================================================================
     SEKME 5: SPONSORLUKLAR, KOMBİNE, FFP, BANKA KREDİSİ VE CANLI BORSA
     ======================================================================== */
  function buildInvestTab(userClub, userDiv, ffp) {
    const tabs = `
      <div class="sub-tabs">
        <button class="sub-tab ${subTab.invest === "sponsors" ? "active" : ""}" data-sub-inv="sponsors">Sponsorluk & Kombine</button>
        <button class="sub-tab ${subTab.invest === "ffp" ? "active" : ""}" data-sub-inv="ffp">FFP & Finansman</button>
        <button class="sub-tab ${subTab.invest === "stocks" ? "active" : ""}" data-sub-inv="stocks">Borsa</button>
        <button class="sub-tab ${subTab.invest === "ventures" ? "active" : ""}" data-sub-inv="ventures">Tesisler & Pilot</button>
      </div>
    `;

    const prestige = E.getClubPrestige(state);

    if (subTab.invest === "sponsors") {
      const ticketPrice = E.getTicketPriceEuro(state, userDiv.level);
      const tierLabels = ["Ucuz (Dolu Tribün)", "Dengeli", "Pahalı", "VIP Ağırlıklı"];
      const spStatus = E.getSponsorContractStatus(state);
      const spBadgeCls = (st) => st.expired ? "chip-red" : st.daysLeft <= 28 ? "chip-gold" : "chip-green";

      return `
        ${tabs}
        <section class="surface-card tabular">
          <div class="card-header">
            <h2 class="card-title">🎟️ Bilet Politikası & Kombine</h2>
            <span class="badge-chip chip-gold">Ort. ${ticketPrice} €</span>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-bottom:10px;">
            ${tierLabels.map((lbl, idx) => `
              <button class="btn ${state.ticketTier === idx ? "btn-gold" : "btn-secondary"} btn-sm" data-ticket-tier="${idx}">${lbl}</button>
            `).join("")}
          </div>
          <div style="padding-top:8px; border-top:1px solid var(--border-hairline); display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <div style="font-size:12px;">
              <strong>Sezonluk Kombine Kampanyası</strong>
              <div style="font-size:11px; color:var(--text-secondary);">
                ${state.seasonTicketsSold ? `✅ ${state.seasonTicketsSold.toLocaleString("tr-TR")} kombine satıldı` : "İlk 8 haftada toplu sıcak nakit girişi sağlar"}
              </div>
            </div>
            <button id="btn-launch-season-tix" class="btn btn-primary btn-sm" ${state.seasonTicketsSold || state.dayOfSeason > 100 ? "disabled" : ""}>
              ${state.seasonTicketsSold ? "Tamamlandı" : state.dayOfSeason > 100 ? "Süre Doldu" : "Kampanya Aç"}
            </button>
          </div>
        </section>

        <section class="surface-card tabular">
          <div class="card-header" style="gap:6px; flex-wrap:wrap;">
            <h2 class="card-title">👕 1. Forma Göğüs Sponsoru</h2>
            <span id="badge-sponsor-shirt" class="badge-chip ${spBadgeCls(spStatus.shirt)}">⏳ ${spStatus.shirt.label}</span>
          </div>
          <div style="font-size:11px; color:var(--text-secondary); margin:-4px 0 8px;">
            Tüm sponsorluk anlaşmaları <strong style="color:#f1f5f9;">6 aylık (168 gün)</strong> dönemler halinde yapılır; son 1 ayda veya süre dolduğunda yenilenebilir.
          </div>
          <div class="list-stack">
            ${window.GAME_DATA.sponsors.map((sp) => {
              const unlocked = userDiv.level <= sp.minTier && prestige >= (sp.minPrestige || 0);
              const active = state.sponsorId === sp.id;
              const canRenew = active && spStatus.shirt.canRenewSame;
              const btnDisabled = !unlocked || (active && !canRenew);
              const btnLabel = !unlocked
                ? `Prestij ${sp.minPrestige}`
                : active
                  ? (canRenew ? "🔄 6 Aylık Yenile" : "Aktif")
                  : "İmzala";
              return `
                <div class="player-row" style="cursor:default; opacity:${unlocked ? 1 : 0.5};">
                  <div>
                    <div style="font-weight:700; font-size:13px;">${sp.name} ${active ? (spStatus.shirt.expired ? "⚠️" : "✅") : ""}</div>
                    <div style="font-size:11px; color:var(--text-secondary);">
                      ${E.formatEuro(sp.weeklyBase)}/hft + Galibiyet ${E.formatEuro(sp.winBonus)} + Şamp. ${E.formatEuro(sp.titleBonus || 0)}
                    </div>
                    ${sp.targetBonus ? `<div style="font-size:10.5px; color:var(--gold); font-weight:700; margin-top:2px;">🎯 Hedef Bonusu: ${sp.targetLabel} (+${E.formatEuro(sp.targetBonus)})</div>` : ""}
                  </div>
                  <button class="btn ${active ? "btn-gold" : "btn-primary"} btn-sm" data-pick-sponsor="${sp.id}" ${btnDisabled ? "disabled" : ""}>
                    ${btnLabel}
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        </section>

        <section class="surface-card tabular">
          <div class="card-header" style="gap:6px; flex-wrap:wrap;">
            <h2 class="card-title">🏟️ 2. Stadyum İsim Sponsorluğu</h2>
            <span id="badge-sponsor-naming" class="badge-chip ${spBadgeCls(spStatus.naming)}">⏳ ${spStatus.naming.label}</span>
          </div>
          <div class="list-stack">
            ${(window.GAME_DATA.stadiumNamingSponsors || []).map((sp) => {
              const unlocked = prestige >= sp.minPrestige;
              const active = state.stadiumSponsorId === sp.id;
              const canRenew = active && sp.id !== "none" && spStatus.naming.canRenewSame;
              const btnDisabled = !unlocked || (active && !canRenew);
              const btnLabel = !unlocked
                ? `Prestij ${sp.minPrestige}`
                : active
                  ? (canRenew ? "🔄 6 Aylık Yenile" : "Aktif")
                  : "Seç";
              return `
                <div class="player-row" style="cursor:default; opacity:${unlocked ? 1 : 0.5};">
                  <div>
                    <div style="font-weight:700; font-size:13px;">${sp.name} ${active ? (sp.id !== "none" && spStatus.naming.expired ? "⚠️" : "✅") : ""}</div>
                    <div style="font-size:11px; color:var(--text-secondary);">
                      ${sp.id === "none" ? "Taraftar memnundur (+2 Güven)" : `Peşin İmza: +${E.formatEuro(sp.signingBonus)} • +${E.formatEuro(sp.weeklyPay)}/hft (6 Ay)`}
                    </div>
                  </div>
                  <button class="btn ${active ? "btn-gold" : "btn-secondary"} btn-sm" data-pick-naming="${sp.id}" ${btnDisabled ? "disabled" : ""}>
                    ${btnLabel}
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        </section>

        <section class="surface-card tabular">
          <div class="card-header" style="gap:6px; flex-wrap:wrap;">
            <h2 class="card-title">👟 3. Resmi Forma Tedarikçisi</h2>
            <span id="badge-sponsor-apparel" class="badge-chip ${spBadgeCls(spStatus.apparel)}">⏳ ${spStatus.apparel.label}</span>
          </div>
          <div class="list-stack">
            ${(window.GAME_DATA.apparelSponsors || []).map((sp) => {
              const unlocked = prestige >= sp.minPrestige;
              const active = state.apparelSponsorId === sp.id;
              const canRenew = active && spStatus.apparel.canRenewSame;
              const btnDisabled = !unlocked || (active && !canRenew);
              const btnLabel = !unlocked
                ? `Prestij ${sp.minPrestige}`
                : active
                  ? (canRenew ? "🔄 6 Aylık Yenile" : "Aktif")
                  : "Anlaş";
              return `
                <div class="player-row" style="cursor:default; opacity:${unlocked ? 1 : 0.5};">
                  <div>
                    <div style="font-weight:700; font-size:13px;">${sp.name} ${active ? (spStatus.apparel.expired ? "⚠️" : "✅") : ""}</div>
                    <div style="font-size:11px; color:var(--text-secondary);">+${E.formatEuro(sp.weeklyBase)}/hft • ${sp.desc} (6 Ay)</div>
                  </div>
                  <button class="btn ${active ? "btn-gold" : "btn-secondary"} btn-sm" data-pick-apparel="${sp.id}" ${btnDisabled ? "disabled" : ""}>
                    ${btnLabel}
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        </section>
      `;
    }

    if (subTab.invest === "ffp") {
      const costs = E.estimateWeeklyWages(state);
      const ffpColor = ffp.code === "ok" ? "var(--emerald)" : ffp.code === "warn" ? "var(--gold)" : "var(--crimson)";
      return `
        ${tabs}
        <section class="surface-card tabular">
          <div class="card-header">
            <h2 class="card-title">⚖️ Finansal Fair Play (FFP)</h2>
            <span style="font-size:12px; font-weight:800; color:${ffpColor};">${ffp.label}</span>
          </div>
          <div style="font-size:12px; color:var(--text-secondary); margin-bottom:8px;">${ffp.desc}</div>
          <div class="meter-track" style="height:7px; margin-bottom:8px;">
            <div class="meter-fill" style="width:${Math.min(100, ffp.ratio)}%; background:${ffpColor};"></div>
          </div>
          <div style="display:flex; flex-direction:column; gap:5px; font-size:12px; padding-top:6px; border-top:1px solid var(--border-hairline);">
            <div style="display:flex; justify-content:space-between;"><span>Tahmini Haftalık Sabit Gelir:</span><strong style="color:var(--emerald);">+${E.formatEuro(ffp.estIncome)}</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Futbolcu Maaş Bordrosu:</span><strong>-${E.formatEuro(costs.playerWages)}</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Teknik & Uzman Ekip:</span><strong>-${E.formatEuro(costs.staffWages)}</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Stadyum & Tesis Bakımı:</span><strong>-${E.formatEuro(costs.upkeep)}</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Transfer Taksit Ödemeleri:</span><strong>-${E.formatEuro(costs.installmentsPay || 0)}</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Banka Kredi Taksiti:</span><strong>-${E.formatEuro(costs.debtPay)}</strong></div>
          </div>
        </section>

        ${(() => {
          const loanPkgs = E.getClubLoanPackages(state);
          const rating = loanPkgs[0]?.creditRating || "A";
          const tierLabel = loanPkgs[0]?.tierLabel || "Standart Limit";
          const maxCap = loanPkgs[0]?.maxDebtCap || 20000000;
          const maxPayable = Math.max(0, Math.min(Math.floor(state.cash || 0), Math.round(state.debt || 0)));
          const defaultPay = maxPayable > 0 ? Math.max(1000, Math.round(maxPayable * 0.5)) : 0;
          const canPayAll = state.debt > 0 && state.cash >= state.debt;
          return `
            <section id="bank-loans-card" class="surface-card tabular">
              <div class="card-header">
                <div>
                  <h2 class="card-title">🏦 Kulüp Bazlı Banka & Kredi</h2>
                  <div style="font-size:10.5px; color:var(--text-secondary); margin-top:2px;">
                    Kredi Notu: <strong style="color:var(--gold);">${rating}</strong> • ${tierLabel} • Azami Risk: <strong>${E.formatEuro(maxCap)}</strong>
                  </div>
                </div>
                <span class="badge-chip chip-red">Borç: ${E.formatEuro(state.debt)}</span>
              </div>
              <div class="list-stack" style="margin-bottom:10px;">
                ${loanPkgs.map((pkg) => `
                  <div class="player-row" style="cursor:default; opacity:${pkg.unlocked ? 1 : 0.5}; align-items:center;">
                    <div style="min-width:0;">
                      <div style="font-weight:700; font-size:13px;">${pkg.name}</div>
                      <div style="font-size:11px; color:var(--text-secondary);">
                        <strong>${pkg.weeks} taksit</strong> • Haftalık <strong style="color:var(--crimson);">-${E.formatEuro(pkg.weeklyInstallment)}</strong> • %${Math.round(pkg.effectiveRate * 100)} faiz (Toplam ${E.formatEuro(pkg.totalRepay)})
                      </div>
                    </div>
                    <button class="btn btn-secondary btn-sm" data-loan-pkg="${pkg.id}" ${!pkg.unlocked ? "disabled" : ""} style="flex-shrink:0;">
                      ${pkg.unlocked ? `+${E.formatEuro(pkg.principal)}` : `Prestij ${pkg.minPrestige}`}
                    </button>
                  </div>
                `).join("")}
              </div>

              <div id="debt-repay-panel" style="padding:10px; border-radius:10px; background:rgba(8,22,16,0.65); border:1px solid var(--border-hairline); display:flex; flex-direction:column; gap:8px;">
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:11.5px;">
                  <strong>💳 Esnek Borç Ödeme</strong>
                  <span style="color:var(--text-secondary);">Haftalık Taksit: <strong style="color:var(--crimson);">-${E.formatEuro(state.weeklyDebtPayment || 0)}</strong></span>
                </div>
                ${state.debt > 0 ? `
                  <div style="display:flex; gap:6px; align-items:center;">
                    <input id="rng-debt-pay" type="range" min="${maxPayable > 0 ? 1000 : 0}" max="${maxPayable}" step="${maxPayable >= 1000000 ? 50000 : 10000}" value="${defaultPay}" style="flex:1; accent-color:var(--gold);" ${maxPayable <= 0 ? "disabled" : ""} />
                    <input id="inp-debt-pay" type="number" min="1" max="${maxPayable}" value="${defaultPay}" class="input-field" style="width:122px; min-height:34px; padding:4px 8px; font-size:12px; text-align:right;" ${maxPayable <= 0 ? "disabled" : ""} />
                  </div>
                  <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:6px;">
                    <button type="button" class="btn btn-secondary btn-sm" data-debt-pct="0.25" ${maxPayable <= 0 ? "disabled" : ""}>%25 Öde</button>
                    <button type="button" class="btn btn-secondary btn-sm" data-debt-pct="0.50" ${maxPayable <= 0 ? "disabled" : ""}>%50 Öde</button>
                    <button type="button" class="btn btn-secondary btn-sm" data-debt-pct="0.75" ${maxPayable <= 0 ? "disabled" : ""}>%75 Öde</button>
                  </div>
                  <div style="display:grid; grid-template-columns:1fr 1fr; gap:7px;">
                    <button id="btn-pay-debt-custom" type="button" class="btn btn-primary btn-sm" ${maxPayable <= 0 ? "disabled" : ""}>
                      💳 Seçili Tutarı Öde
                    </button>
                    <button id="btn-pay-debt-all" type="button" class="btn btn-gold btn-sm" ${!canPayAll ? "disabled" : ""}>
                      ✅ Tüm Borçları Kapat (${E.formatEuro(state.debt)})
                    </button>
                  </div>
                ` : `
                  <div style="font-size:11.5px; color:var(--emerald); font-weight:700;">✅ Kulübün aktif banka borcu bulunmuyor!</div>
                `}
              </div>
            </section>
          `;
        })()}
      `;
    }

    if (subTab.invest === "stocks") {
      const pf = E.getPortfolioTotals(state);
      const stepBuy1 = Math.max(10000, Math.round((state.cash * 0.2) / 5000) * 5000);
      const stepBuy2 = Math.max(25000, Math.round((state.cash * 0.5) / 5000) * 5000);
      return `
        ${tabs}
        <section class="surface-card tabular" style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
          <div>
            <div style="font-size:11px; color:var(--text-secondary);">Portföy Değeri</div>
            <div style="font-size:18px; font-weight:800;">${E.formatEuro(pf.totalValue)}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:11px; color:var(--text-secondary);">Net Kâr / Zarar</div>
            <div style="font-size:16px; font-weight:800; color:${pf.profit >= 0 ? "var(--emerald)" : "var(--crimson)"};">${pf.profit >= 0 ? "+" : ""}${E.formatEuro(pf.profit)}</div>
          </div>
        </section>

        <div class="list-stack">
          ${window.GAME_DATA.stocks.map((meta) => {
            const slot = state.stocks[meta.id];
            const pct = ((slot.price - slot.prevPrice) / Math.max(1, slot.prevPrice)) * 100;
            const isUp = pct >= 0;
            const holdingVal = Math.round(slot.shares * slot.price);
            return `
              <section class="surface-card tabular" style="padding:11px;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                  <div style="min-width:0;">
                    <div style="font-weight:800; font-size:13px;">${meta.name}</div>
                    <div style="font-size:11px; color:var(--text-secondary);">Risk: ${meta.risk} • Yatırımım: <strong>${E.formatEuro(holdingVal)}</strong></div>
                  </div>
                  <div style="display:flex; align-items:center; gap:8px;">
                    ${renderSparklineSVG(slot.history, isUp)}
                    <div style="text-align:right;">
                      <div style="font-weight:800;">${slot.price.toFixed(1)} €</div>
                      <div style="font-size:11px; font-weight:700; color:${isUp ? "var(--emerald)" : "var(--crimson)"};">${isUp ? "▲" : "▼"} %${Math.abs(pct).toFixed(1)}</div>
                    </div>
                  </div>
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px; margin-top:9px;">
                  <button class="btn btn-primary btn-sm" data-buy-stock="${meta.id}" data-amt="${stepBuy1}" ${state.cash < 10000 ? "disabled" : ""}>+${E.formatEuro(stepBuy1)}</button>
                  <button class="btn btn-gold btn-sm" data-buy-stock="${meta.id}" data-amt="${stepBuy2}" ${state.cash < 25000 ? "disabled" : ""}>+${E.formatEuro(stepBuy2)}</button>
                  <button class="btn btn-secondary btn-sm" data-sell-stock="${meta.id}" ${holdingVal <= 0 ? "disabled" : ""}>Bozdur</button>
                </div>
              </section>
            `;
          }).join("")}
        </div>
      `;
    }

    const weeklyPassive = E.getVenturesWeeklyIncome(state);
    return `
      ${tabs}
      <section class="surface-card tabular" style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          <div style="font-size:11px; color:var(--text-secondary);">Haftalık Ticari Tesis Geliri</div>
          <div style="font-size:18px; font-weight:800; color:var(--emerald);">+${E.formatEuro(weeklyPassive)} / hafta</div>
        </div>
        <span class="badge-chip chip-gold">${(state.ownedVentures || []).length}/${window.GAME_DATA.ventures.length} Tesis</span>
      </section>
      <div class="list-stack">
        ${window.GAME_DATA.ventures.map((v) => {
          const owned = (state.ownedVentures || []).includes(v.id);
          return `
            <div class="player-row tabular" style="cursor:default;">
              <div style="min-width:0;">
                <div style="font-weight:700; font-size:13px;">${v.icon} ${v.name} ${owned ? "✅" : ""}</div>
                <div style="font-size:11px; color:var(--text-secondary); margin-top:2px;">${v.desc} • <strong style="color:var(--emerald);">+${E.formatEuro(v.weeklyIncome)}/hft</strong></div>
              </div>
              <button class="btn ${owned ? "btn-secondary" : "btn-gold"} btn-sm" data-buy-venture="${v.id}" ${owned ? "disabled" : ""}>
                ${owned ? "Aktif" : E.formatEuro(v.cost)}
              </button>
            </div>
          `;
        }).join("")}
      </div>

      <section class="surface-card tabular" style="margin-top:8px;">
        <div class="card-header">
          <h2 class="card-title">🌐 Pilot / Kardeş Kulüp Ağı</h2>
          <span class="badge-chip ${state.partnerClub ? "chip-green" : "chip-gold"}">${state.partnerClub ? `${state.partnerClub.flag} Aktif` : "Yok"}</span>
        </div>
        ${state.partnerClub ? `
          <div style="padding:9px; border-radius:9px; background:var(--emerald-soft); border:1px solid rgba(34,229,139,0.35); margin-bottom:8px; font-size:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <strong>${state.partnerClub.flag} ${state.partnerClub.name}</strong>
              <button id="btn-release-partner" class="btn btn-secondary btn-sm" style="min-height:26px; padding:2px 8px; font-size:10px;">Ayrıl</button>
            </div>
            <div style="color:var(--text-secondary); font-size:11px; margin-top:3px;">
              Kadro > Oyuncu Kartı üzerinden gençleri buraya kiralayıp <strong style="color:var(--gold);">+${state.partnerClub.youthBoost} OVR/sezon</strong> geliştirebilirsiniz. Haftalık katkı: ${E.formatEuro(state.partnerClub.weeklyUpkeep)}/hft.
            </div>
          </div>
        ` : `<p style="margin:0 0 8px; font-size:11.5px; color:var(--text-secondary);">Bir pilot kulüp edinerek genç yıldızlarınızı düzenli oynatıp +3..+5 OVR geliştirebilir ve her sezon özel Wonderkid raporu alabilirsiniz.</p>`}
        <div class="list-stack" style="gap:6px;">
          ${(window.GAME_DATA.partnerClubs || []).map((pc) => {
            const isCur = state.partnerClub?.id === pc.id;
            const unlocked = prestige >= pc.minPrestige;
            return `
              <div class="player-row" style="cursor:default; opacity:${unlocked ? 1 : 0.52};">
                <div style="min-width:0;">
                  <div style="font-weight:700; font-size:12.5px;">${pc.flag} ${pc.name} ${isCur ? "✅" : ""}</div>
                  <div style="font-size:10.5px; color:var(--text-secondary); margin-top:2px;">${pc.desc}</div>
                  <div style="font-size:10.5px; color:var(--text-muted); margin-top:1px;">Haftalık gider: ${E.formatEuro(pc.weeklyUpkeep)}/hft</div>
                </div>
                <button class="btn ${isCur ? "btn-secondary" : "btn-gold"} btn-sm" data-buy-partner="${pc.id}" ${isCur || !unlocked || state.cash < pc.cost ? "disabled" : ""}>
                  ${isCur ? "Aktif" : unlocked ? E.formatEuro(pc.cost) : `Prestij ${pc.minPrestige}`}
                </button>
              </div>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }

  /* ========================================================================
     SEKME 6: RENK KODLU LİG TABLOSU & GERÇEK 36 TAKIMLI UEFA KUPALARI
     ======================================================================== */
  function buildLeagueTab(userClub, userDiv) {
    const tabs = `
      <div class="sub-tabs">
        <button class="sub-tab ${subTab.league === "table" ? "active" : ""}" data-sub-lg="table">Puan Tablosu</button>
        <button class="sub-tab ${subTab.league === "cups" ? "active" : ""}" data-sub-lg="cups">UEFA (36) & Kupa</button>
        <button class="sub-tab ${subTab.league === "fixtures" ? "active" : ""}" data-sub-lg="fixtures">Fikstür</button>
        <button class="sub-tab ${subTab.league === "museum" ? "active" : ""}" data-sub-lg="museum">Müze (${state.trophies.length})</button>
      </div>
    `;

    if (subTab.league === "cups") {
      const ec = state.euroCup;
      const nc = state.nationalCup;
      const country = E.getCountry(state);

      let euroHTML = `
        <section class="surface-card">
          <div class="card-header"><h2 class="card-title">🌍 36 Takımlı UEFA Kupaları</h2></div>
          <p style="margin:0; font-size:12px; color:var(--text-secondary);">
            Bu sezon Avrupa kupalarında yer almıyoruz. <strong>${country.tiers[0].name}</strong> tablosunda mavi, sarı veya yeşil Avrupa potasına girerek ya da <strong>${nc?.name || "Ulusal Kupa"} Şampiyonu</strong> olarak gelecek sezon 36 takımlı UEFA Lig Aşamasına katılabilirsiniz!
          </p>
        </section>
      `;

      if (ec) {
        const sortedEuro = E.sortAnyStandings(ec.standings, state);
        const koList = ec.koRounds.filter((r) => r.matches && r.matches.length > 0);
        euroHTML = `
          <section class="surface-card tabular">
            <div class="card-header">
              <h2 class="card-title">${ec.icon} ${ec.name}</h2>
              <span class="badge-chip chip-blue">${ec.userStatus}</span>
            </div>
            <div style="font-size:11px; color:var(--text-secondary); margin-bottom:7px;">
              Gerçek <strong>36 Takımlı UEFA Lig Usulü (${ec.groupFixtures.length} Maç)</strong> • Maç Haftaları: ${ec.groupWeeks.map((w) => "H" + w).join(", ")}
            </div>

            ${koList.length > 0 ? `
              <div style="margin-bottom:10px; padding:9px; border-radius:10px; background:var(--bg-elevated); border:1px solid var(--border-strong);">
                <div style="font-size:11.5px; font-weight:800; color:var(--gold); margin-bottom:6px;">⚡ UEFA ELEME AŞAMASI EŞLEŞMELERİ</div>
                ${koList.slice().reverse().map((ko) => {
                  const myTie = ko.matches.find((m) => m.home === state.userClubId || m.away === state.userClubId);
                  const shown = ko.matches.length <= 4 ? ko.matches : (myTie ? [myTie, ...ko.matches.filter((m) => m !== myTie).slice(0, 3)] : ko.matches.slice(0, 4));
                  return `
                    <div style="margin-bottom:7px; padding-bottom:6px; border-bottom:1px solid var(--border-hairline);">
                      <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:700; color:var(--text-secondary); margin-bottom:3px;">
                        <span>${ko.name} (Hafta ${ko.week})</span>
                        <span style="color:var(--emerald);">Ödül: +${E.formatEuro(ko.bonus)}</span>
                      </div>
                      ${shown.map((m) => {
                        const h = E.getClubById(state, m.home), a = E.getClubById(state, m.away);
                        const isMine = m.home === state.userClubId || m.away === state.userClubId;
                        return `
                          <div style="display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:6px; font-size:11px; padding:3px 0; ${isMine ? "color:var(--gold); font-weight:800;" : ""}">
                            <span style="text-align:right; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${h?.name || "-"}</span>
                            <span class="badge-chip ${m.played ? "chip-gold" : ""}" style="justify-content:center; min-width:52px;">${m.played ? `${m.hg}-${m.ag}${m.penText ? "*" : ""}` : "vs"}</span>
                            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${a?.name || "-"}</span>
                          </div>
                        `;
                      }).join("")}
                      ${ko.matches.length > shown.length ? `<div style="font-size:10px; color:var(--text-muted); text-align:center;">+${ko.matches.length - shown.length} diğer Avrupa eşleşmesi</div>` : ""}
                    </div>
                  `;
                }).join("")}
              </div>
            ` : ""}

            <div class="table-wrap" style="max-height:390px; overflow-y:auto;">
              <table class="standings-table tabular">
                <thead><tr><th>#</th><th>Kulüp (36 Takım)</th><th>O</th><th>G</th><th>B</th><th>M</th><th>Av</th><th>P</th></tr></thead>
                <tbody>
                  ${sortedEuro.map((r, i) => {
                    const rank = i + 1;
                    const c = E.getClubById(state, r.clubId);
                    const zClass = rank <= 8 ? "zone-ucl" : rank <= 24 ? "zone-uel" : "zone-rel";
                    return `
                      <tr class="${zClass} ${r.clubId === state.userClubId ? "my-club-row" : ""}">
                        <td><span class="rank-pill">${rank}</span></td>
                        <td style="font-weight:600; display:flex; align-items:center; gap:6px;">
                          ${c ? window.renderClubCrestSVG(c, 18) : ""}
                          <span>${c?.name || "-"}</span>
                        </td>
                        <td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td>
                        <td>${r.gf - r.ga}</td>
                        <td><strong>${r.pts}</strong></td>
                      </tr>
                    `;
                  }).join("")}
                </tbody>
              </table>
            </div>

            <div class="table-legend">
              <span class="legend-item"><span class="legend-swatch zone-ucl"></span>1–8. Doğrudan Son 16</span>
              <span class="legend-item"><span class="legend-swatch zone-uel"></span>9–24. Eleme Play-Off</span>
              <span class="legend-item"><span class="legend-swatch zone-rel"></span>25–36. Avrupa'ya Veda</span>
            </div>
          </section>
        `;
      }

      let cupHTML = "";
      if (nc) {
        const winnerClub = nc.winnerId ? E.getClubById(state, nc.winnerId) : null;
        cupHTML = `
          <section class="surface-card tabular">
            <div class="card-header">
              <h2 class="card-title">🏆 ${nc.name}</h2>
              <span class="badge-chip ${nc.winnerId === state.userClubId ? "chip-green" : "chip-gold"}">
                ${winnerClub ? `Şampiyon: ${winnerClub.short}` : nc.rounds[nc.currentRound]?.name || "Aktif"}
              </span>
            </div>
            <div class="list-stack">
              ${nc.rounds.filter((r) => r.matches && r.matches.length > 0).reverse().map((r) => {
                const myTie = r.matches.find((m) => m.home === state.userClubId || m.away === state.userClubId);
                const shownMatches = r.matches.length <= 4 ? r.matches : (myTie ? [myTie, ...r.matches.filter((m) => m !== myTie).slice(0, 3)] : r.matches.slice(0, 4));
                return `
                  <div style="padding:8px; border-radius:9px; background:var(--bg-elevated);">
                    <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:700; margin-bottom:5px;">
                      <span>${r.name} (Hafta ${r.week})</span>
                      <span style="color:var(--emerald);">Tur Primi: +${E.formatEuro(r.winBonus)}</span>
                    </div>
                    ${shownMatches.map((m) => {
                      const h = E.getClubById(state, m.home), a = E.getClubById(state, m.away);
                      const isMine = m.home === state.userClubId || m.away === state.userClubId;
                      return `
                        <div style="display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:6px; font-size:11px; padding:3px 0; ${isMine ? "color:var(--gold); font-weight:700;" : ""}">
                          <span style="text-align:right;">${h?.name || "-"}</span>
                          <span class="badge-chip ${m.played ? "chip-gold" : ""}" style="justify-content:center; min-width:54px;">${m.played ? `${m.hg}-${m.ag}${m.penText ? "*" : ""}` : "vs"}</span>
                          <span>${a?.name || "-"}</span>
                        </div>
                      `;
                    }).join("")}
                    ${r.matches.length > shownMatches.length ? `<div style="font-size:10px; color:var(--text-muted); text-align:center; margin-top:3px;">+${r.matches.length - shownMatches.length} diğer karşılaşma</div>` : ""}
                  </div>
                `;
              }).join("")}
            </div>
          </section>
        `;
      }

      return `${tabs}${euroHTML}${cupHTML}`;
    }

    if (subTab.league === "fixtures") {
      const myMatches = userDiv.fixtures.map((round, idx) => ({ week: idx + 1, ...round.find((x) => x.home === state.userClubId || x.away === state.userClubId) }));
      return `
        ${tabs}
        <section class="surface-card tabular">
          <div class="card-header"><h2 class="card-title">${userDiv.name} Fikstürü (${myMatches.length} Hafta)</h2></div>
          <div class="list-stack">
            ${myMatches.map((m) => {
              const h = state.clubs[m.home], a = state.clubs[m.away];
              return `
                <div style="display:grid; grid-template-columns:38px 1fr auto 1fr; align-items:center; gap:6px; font-size:12px; padding:5px 2px; border-bottom:1px solid var(--border-hairline);">
                  <span style="color:var(--text-muted);">H${m.week}</span>
                  <span style="text-align:right; font-weight:${m.home === state.userClubId ? "800" : "400"};">${h.name}</span>
                  <span class="badge-chip ${m.played ? "chip-gold" : ""}" style="justify-content:center; min-width:48px;">${m.played ? `${m.hg}-${m.ag}` : "vs"}</span>
                  <span style="font-weight:${m.away === state.userClubId ? "800" : "400"};">${a.name}</span>
                </div>
              `;
            }).join("")}
          </div>
        </section>
      `;
    }

    if (subTab.league === "museum") {
      E.ensureV12Fields(state);
      const rec = state.clubHistory?.records || {};
      const legends = Object.values(state.clubHistory?.legends || {})
        .sort((a, b) => (b.goals || 0) - (a.goals || 0) || (b.assists || 0) - (a.assists || 0) || (b.apps || 0) - (a.apps || 0))
        .slice(0, 5);
      const awards = (state.clubHistory?.seasonAwards || []).slice(0, 5);
      const careerClubs = state.careerClubsHistory || [];
      const cupSvg = `<svg width="36" height="36" viewBox="0 0 48 48" fill="none"><path d="M14 8h20v10c0 6.5-4.5 11.5-10 12.5C18.5 29.5 14 24.5 14 18V8Z" fill="#f4c430" stroke="#fef08a" stroke-width="2"/><path d="M14 12H8c0 6 2.5 9 6 10M34 12h6c0 6-2.5 9-6 10" stroke="#eab308" stroke-width="2.4" stroke-linecap="round"/><rect x="21" y="30" width="6" height="6" fill="#ca8a04"/><rect x="15" y="36" width="18" height="5" rx="2" fill="#f4c430"/></svg>`;

      return `
        ${tabs}
        <section class="surface-card">
          <div class="card-header">
            <h2 class="card-title">🏛️ ${userClub.name} Kupa Müzesi</h2>
            <span class="badge-chip chip-gold">${state.trophies.length} Kupa</span>
          </div>
          ${state.trophies.length === 0
            ? `<p style="color:var(--text-secondary); font-size:12.5px; margin:0;">Henüz kupa vitrininiz boş. Lig, Ulusal Kupa ve 36 takımlı UEFA şampiyonluklarınız burada parlak kupalarla sergilenecek!</p>`
            : `<div class="trophy-shelf-grid">
                ${state.trophies.map((t) => `
                  <div class="trophy-card">
                    ${cupSvg}
                    <div style="font-weight:800; font-size:12px; color:#fff; line-height:1.25;">${t.title}</div>
                    <span class="badge-chip chip-gold" style="font-size:10px;">${t.year}/${String(t.year + 1).slice(-2)}</span>
                  </div>
                `).join("")}
              </div>`
          }
        </section>

        <section class="surface-card tabular">
          <div class="card-header">
            <h2 class="card-title">📜 KULÜP REKOR DEFTERİ</h2>
            <span style="font-size:11px; color:var(--text-muted);">${rec.totalMatches || 0} Resmi Maç</span>
          </div>
          <div class="record-grid">
            <div class="record-tile">
              <span class="record-tile-label">Genel Performans</span>
              <span class="record-tile-val">${rec.totalWins || 0}G • ${rec.totalDraws || 0}B • ${rec.totalLosses || 0}M</span>
              <span style="font-size:10.5px; color:var(--text-secondary);">Gol: ${rec.totalGoalsFor || 0} / ${rec.totalGoalsAgainst || 0}</span>
            </div>
            <div class="record-tile" style="border-left-color:var(--gold);">
              <span class="record-tile-label">En Uzun Galibiyet Serisi</span>
              <span class="record-tile-val">${rec.longestWinStreak || 0} Maç</span>
              <span style="font-size:10.5px; color:var(--text-secondary);">Aktif Seri: ${rec.currentWinStreak || 0}</span>
            </div>
            <div class="record-tile">
              <span class="record-tile-label">En Farklı Galibiyet</span>
              <span class="record-tile-val">${rec.biggestWin ? rec.biggestWin.score : "—"}</span>
              <span style="font-size:10.5px; color:var(--text-secondary);">${rec.biggestWin ? `${rec.biggestWin.opponent} (${rec.biggestWin.year})` : "Henüz kaydedilmedi"}</span>
            </div>
            <div class="record-tile" style="border-left-color:#38bdf8;">
              <span class="record-tile-label">Rekor Transfer Alımı</span>
              <span class="record-tile-val">${rec.mostExpensiveBuy ? E.formatEuro(rec.mostExpensiveBuy.fee) : "—"}</span>
              <span style="font-size:10.5px; color:var(--text-secondary);">${rec.mostExpensiveBuy ? `${rec.mostExpensiveBuy.name} (${rec.mostExpensiveBuy.year})` : "Henüz kaydedilmedi"}</span>
            </div>
            <div class="record-tile" style="border-left-color:#f4c430; grid-column:1 / -1;">
              <span class="record-tile-label">Rekor Oyuncu Satışı</span>
              <span class="record-tile-val">${rec.mostExpensiveSale ? `${rec.mostExpensiveSale.name} — ${E.formatEuro(rec.mostExpensiveSale.fee)}` : "Henüz kaydedilmedi"}</span>
            </div>
          </div>
        </section>

        ${renderClubLegendsCard(state)}

        <section class="surface-card tabular">
          <div class="card-header">
            <h2 class="card-title">⭐ KULÜP EFSANELERİ (EN GOLCÜ 5)</h2>
          </div>
          ${legends.length === 0
            ? `<p style="margin:0; font-size:12px; color:var(--text-secondary);">Resmi maçlar oynandıkça gol ve asist krallarınız Kulüp Efsaneleri listesine işlenecek.</p>`
            : `<div class="list-stack">
                ${legends.map((lg, i) => `
                  <div class="player-row" style="cursor:default;">
                    <div style="display:flex; align-items:center; gap:8px;">
                      <span class="rank-pill" style="background:${i === 0 ? "var(--gold)" : "rgba(255,255,255,0.12)"}; color:${i === 0 ? "#160f02" : "#fff"};">#${i + 1}</span>
                      <div>
                        <div style="font-weight:800; font-size:13px;"><span class="pos-tag pos-${lg.pos}" style="margin-right:4px;">${lg.pos}</span>${lg.name}</div>
                        <div style="font-size:11px; color:var(--text-secondary);">${lg.apps} Maç • ${lg.assists} Asist</div>
                      </div>
                    </div>
                    <span class="badge-chip chip-gold">⚽ ${lg.goals} Gol</span>
                  </div>
                `).join("")}
              </div>`
          }
        </section>

        ${awards.length ? `
          <section class="surface-card">
            <div class="card-header"><h2 class="card-title">🏅 SEZON ÖDÜLLERİ ARŞİVİ</h2></div>
            <div class="list-stack">
              ${awards.map((aw) => `
                <div style="padding:8px 10px; border-radius:8px; background:rgba(5,22,13,0.75); border:1px solid var(--border-hairline); font-size:11.5px; display:flex; flex-direction:column; gap:3px;">
                  <div style="font-weight:800; color:var(--gold);">${aw.seasonLabel} • ${aw.division}</div>
                  <div>👟 Altın Ayakkabı: <strong>${aw.goldenBoot.name}</strong> (${aw.goldenBoot.club} • ${aw.goldenBoot.stat})</div>
                  <div>🧤 Yılın Kalecisi: <strong>${aw.bestGk.name}</strong> (${aw.bestGk.club})</div>
                  <div>🌟 Yılın Genç Yıldızı: <strong>${aw.bestYoung.name}</strong> (${aw.bestYoung.club})</div>
                  <div>🏛️ Yılın Başkanı: <strong style="color:${aw.bestChairman.isUser ? "var(--emerald)" : "#fff"};">${aw.bestChairman.name}</strong> (${aw.bestChairman.club})</div>
                </div>
              `).join("")}
            </div>
          </section>
        ` : ""}

        <section class="surface-card">
          <div class="card-header"><h2 class="card-title">🌍 BAŞKANLIK KARİYER YOLCULUĞU</h2></div>
          <div class="list-stack">
            ${careerClubs.map((cc) => `
              <div class="player-row" style="cursor:default;">
                <div>
                  <div style="font-weight:800; font-size:13px;">${cc.clubName}</div>
                  <div style="font-size:11px; color:var(--text-secondary);">${cc.startYear} – ${cc.endYear || "Devam Ediyor"} (${cc.countryId})</div>
                </div>
                <span class="badge-chip chip-gold">🏆 ${cc.trophies || 0}</span>
              </div>
            `).join("")}
          </div>
        </section>
      `;
    }

    // RENK KODLU YEREL LİG PUAN TABLOSU
    const safeDivIdx = Math.max(0, Math.min(selectedDivIdx, state.divisions.length - 1));
    const shownDiv = state.divisions[safeDivIdx];
    const sorted = E.sortStandings(shownDiv.standings, state.clubs);
    const legendItems = E.getLeagueLegendItems(state, safeDivIdx);

    return `
      ${tabs}
      <div class="sub-tabs">
        ${state.divisions.map((d, idx) => `<button class="sub-tab ${idx === safeDivIdx ? "active" : ""}" data-div-idx="${idx}">${d.name}</button>`).join("")}
      </div>
      <section class="surface-card" style="padding:10px;">
        <div class="table-wrap">
          <table class="standings-table tabular">
            <thead><tr><th>#</th><th>Kulüp (${sorted.length})</th><th>O</th><th>G</th><th>B</th><th>M</th><th>Av</th><th>P</th></tr></thead>
            <tbody>
              ${sorted.map((r, i) => {
                const rank = i + 1;
                const c = state.clubs[r.clubId];
                const zone = E.getLeagueZoneForRank(state, safeDivIdx, rank, sorted.length);
                return `
                  <tr class="${zone.colorClass} ${r.clubId === state.userClubId ? "my-club-row" : ""}">
                    <td><span class="rank-pill">${rank}</span></td>
                    <td style="font-weight:600; display:flex; align-items:center; gap:6px;">
                      ${window.renderClubCrestSVG(c, 19)}
                      <span>${c.name}</span>
                    </td>
                    <td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td>
                    <td>${r.gf - r.ga}</td>
                    <td><strong>${r.pts}</strong></td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
        <div class="table-legend">
          ${legendItems.map((it) => `
            <span class="legend-item"><span class="legend-swatch ${it.colorClass}"></span>${it.text}</span>
          `).join("")}
        </div>
      </section>
    `;
  }

  /* ========================================================================
     MODALLAR: GAZETE, 2 AŞAMALI PAZARLIK, BÜTÇELİ KONGRE, OYUNCU & PERSONEL
     ======================================================================== */
  function renderSocialHubInnerHTML() {
    E.ensureV12Fields(state);
    const userClub = state.clubs[state.userClubId] || { primary: "#1e3a8a" };
    const sum = E.getSocialHubSummary(state);
    const paper = state.newspaper || { issueNo: 1, week: state.week, year: state.year, leadHeadline: "FUTBOL GÜNDEMİ", leadSub: "", briefs: [] };
    const deals = (state.transferHistoryFeed || []).slice(0, 18);
    const curCat = activeModal?.filter || "all";
    const allPosts = state.socialFeed || [];
    const shownPosts = curCat === "all"
      ? allPosts
      : allPosts.filter((p) => (p.category || "fan") === curCat);
    const campaigns = E.PRESIDENT_SOCIAL_CAMPAIGNS || [];
    const deltaStr = sum.followersDelta >= 0
      ? `+${sum.followersDelta.toLocaleString("tr-TR")}`
      : `${sum.followersDelta.toLocaleString("tr-TR")}`;
    const catCount = (cat) => cat === "all"
      ? allPosts.length
      : allPosts.filter((p) => (p.category || "fan") === cat).length;

    const breakingCardHTML = (curCat === "all" || curCat === "media") ? `
      <div id="social-hub-breaking" class="surface-card" style="padding:10px 11px; margin-bottom:10px; background:rgba(15,23,42,0.72); border-left:3.5px solid var(--sky);">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
          <span style="font-size:10px; font-weight:900; color:var(--sky); letter-spacing:0.06em;">🔥 SON DAKİKA GÜNDEM • ${E.getCalendarDate(state).fullDate.toLocaleUpperCase("tr")}</span>
          <span class="badge-chip chip-gold" style="font-size:9px; padding:1px 6px;">CANLI BÜLTEN</span>
        </div>
        <div style="font-weight:800; font-size:13.5px; color:#fff; line-height:1.3;">${paper.leadHeadline}</div>
        ${paper.leadSub ? `<div style="font-size:11.5px; color:var(--text-secondary); margin-top:3px; line-height:1.38;">${paper.leadSub}</div>` : ""}
        ${(paper.briefs || []).length ? `
          <div style="display:flex; flex-direction:column; gap:5px; margin-top:8px; padding-top:7px; border-top:1px solid var(--border-hairline);">
            ${(paper.briefs || []).slice(0, 3).map((b) => `
              <div style="font-size:11px; line-height:1.35; color:var(--text-secondary);">
                <span style="color:var(--gold); font-weight:800;">[${b.tag}]</span>
                <strong style="color:#f1f5f9;">${b.title}:</strong> ${b.text}
              </div>
            `).join("")}
          </div>
        ` : ""}
      </div>
    ` : "";

    const marketFeedHTML = `
      <div id="social-hub-market" class="list-stack tabular" style="gap:7px;">
        <div style="display:flex; justify-content:space-between; align-items:center; padding:2px 2px 4px;">
          <strong style="font-size:11.5px; color:var(--gold);">💸 TRANSFER BORSASI (KİM KİMİ KAÇA ALDI?)</strong>
          <span style="font-size:10px; color:var(--text-secondary);">RESMİ İMZALAR</span>
        </div>
        ${deals.length === 0
          ? `<div style="font-size:12px; color:var(--text-muted); text-align:center; padding:16px;">Henüz resmileşen transfer bulunmuyor.</div>`
          : deals.map((d) => {
              const feeTxt = d.kind === "free"
                ? "Bedelsiz"
                : d.kind === "loan"
                  ? `Kiralık (${E.formatEuro(d.fee)})`
                  : E.formatEuro(d.fee);
              return `
                <div class="social-card ${d.isUserDeal ? "good" : "neutral"}" style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:8px 10px;">
                  <div style="display:flex; align-items:center; gap:8px; min-width:0;">
                    ${Art.renderPlayerAvatar({ name: d.playerName, age: d.age, pos: d.pos }, { primary: d.isUserDeal ? userClub.primary : "#1e3a8a", secondary: "#ffffff" }, 34)}
                    <div style="min-width:0;">
                      <div style="font-weight:800; font-size:12.5px; color:#fff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                        ${d.playerName} <span style="font-weight:600; color:var(--text-secondary);">(${d.pos}, ${d.ovr})</span>
                      </div>
                      <div style="font-size:11px; color:var(--text-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                        ${d.fromClub} ➔ <strong style="color:#f1f5f9;">${d.toClub}</strong>
                      </div>
                    </div>
                  </div>
                  <span class="badge-chip ${d.kind === "free" ? "chip-green" : "chip-gold"}" style="flex-shrink:0;">${feeTxt}</span>
                </div>
              `;
            }).join("")}
      </div>
    `;

    return `
      <div class="modal-header">
        <div style="display:flex; align-items:center; gap:7px;">
          <h2 class="card-title" style="margin:0;">📱 Sosyal Medya & Gündem</h2>
          <span class="social-verified-badge" title="Doğrulanmış Resmi Kulüp Hesabı">✓</span>
        </div>
        <button id="btn-modal-close" class="icon-btn" type="button">✕</button>
      </div>

      <div class="social-profile-hero tabular">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div style="min-width:0;">
            <div style="font-size:15px; font-weight:800; color:#fff; display:flex; align-items:center; gap:5px;">
              <span>${sum.clubName}</span>
              <span class="social-verified-badge">✓</span>
            </div>
            <div style="font-size:11.5px; color:var(--text-secondary);">${sum.handle} • Başkan: ${state.chairmanName}</div>
          </div>
          <span class="badge-chip ${sum.sentiment.tone === "bad" ? "chip-red" : sum.sentiment.tone === "good" ? "chip-green" : "chip-gold"}">
            ${sum.sentiment.icon} ${sum.sentiment.label} (${sum.sentimentScore}/100)
          </span>
        </div>
        <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin-top:10px;">
          <div class="social-stat-box">
            <div style="font-size:10px; color:var(--text-secondary);">Takipçi</div>
            <div id="social-hub-followers" style="font-size:15px; font-weight:800; color:#fff;">${sum.followersFormatted}</div>
            <div style="font-size:9.5px; color:${sum.followersDelta >= 0 ? "var(--emerald)" : "var(--crimson)"}; font-weight:700;">${deltaStr}</div>
          </div>
          <div class="social-stat-box">
            <div style="font-size:10px; color:var(--text-secondary);">Taraftar Güveni</div>
            <div style="font-size:15px; font-weight:800; color:var(--gold);">%${Math.round(state.trust?.fans || 0)}</div>
            <div style="font-size:9.5px; color:var(--text-muted);">Tribün Nabzı</div>
          </div>
          <div class="social-stat-box">
            <div style="font-size:10px; color:var(--text-secondary);">Medya İlişkisi</div>
            <div style="font-size:15px; font-weight:800; color:var(--sky);">%${Math.round(state.trust?.media || 0)}</div>
            <div style="font-size:9.5px; color:var(--text-muted);">${sum.postsCount} Gönderi</div>
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:9px;">
          ${sum.trends.map((tr) => `<span class="social-trend-pill">${tr}</span>`).join("")}
        </div>
      </div>

      <div class="surface-card" style="padding:10px; margin-bottom:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:7px;">
          <strong style="font-size:12px; color:var(--gold);">📢 Başkan Resmi Paylaşım Stüdyosu</strong>
          <span style="font-size:10.5px; color:${sum.canPublish ? "var(--emerald)" : "var(--text-muted)"}; font-weight:700;">
            ${sum.canPublish ? "Paylaşıma Hazır" : `${sum.cooldownLeft} gün bekleme`}
          </span>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
          ${campaigns.map((c) => `
            <button type="button" class="social-compose-btn" data-social-post="${c.id}" ${!sum.canPublish ? "disabled" : ""}>
              <div style="font-weight:800; font-size:11.5px; color:#fff;">${c.icon} ${c.title}</div>
              <div style="font-size:10px; color:var(--text-secondary); margin-top:2px; line-height:1.3;">${c.desc}</div>
            </button>
          `).join("")}
        </div>
      </div>

      ${breakingCardHTML}

      <div class="sub-tabs" style="margin-bottom:8px;">
        <button type="button" class="sub-tab ${curCat === "all" ? "active" : ""}" data-social-filter="all">Tümü (${catCount("all")})</button>
        <button type="button" class="sub-tab ${curCat === "market" ? "active" : ""}" data-social-filter="market">💸 Borsa (${deals.length})</button>
        <button type="button" class="sub-tab ${curCat === "official" ? "active" : ""}" data-social-filter="official">Resmi (${catCount("official")})</button>
        <button type="button" class="sub-tab ${curCat === "fan" ? "active" : ""}" data-social-filter="fan">Taraftar (${catCount("fan")})</button>
        <button type="button" class="sub-tab ${curCat === "transfer" ? "active" : ""}" data-social-filter="transfer">Transfer (${catCount("transfer")})</button>
        <button type="button" class="sub-tab ${curCat === "media" ? "active" : ""}" data-social-filter="media">Medya (${catCount("media")})</button>
      </div>

      ${curCat === "market" ? marketFeedHTML : `
        <div id="social-hub-feed" class="list-stack" style="gap:7px;">
          ${shownPosts.length
            ? shownPosts.slice(0, 25).map((post) => `
              <div class="social-card ${post.tone || "neutral"}">
                <div class="social-meta">
                  <span><strong style="color:#fff;">${post.author}</strong>${post.verified ? ` <span class="social-verified-badge">✓</span>` : ""} <span class="social-handle">${post.handle}</span></span>
                  <span class="badge-chip ${post.tone === "bad" ? "chip-red" : post.tone === "good" ? "chip-green" : "chip-gold"}" style="font-size:9px; padding:1px 6px;">${post.tag}</span>
                </div>
                <div class="social-text">${String(post.text || "").replace(/(#[A-Za-z0-9ÇçĞğİıÖöŞşÜü]+)/g, `<span style="color:var(--sky); font-weight:700;">$1</span>`)}</div>
                <div class="social-foot">
                  <span>${post.dateText || ""}</span>
                  <span style="display:flex; align-items:center; gap:10px;">
                    <span>💬 ${(post.replies || 0).toLocaleString("tr-TR")}</span>
                    <span>🔁 ${(post.retweets || 0).toLocaleString("tr-TR")}</span>
                    <button type="button" class="social-like-btn ${post.liked ? "liked" : ""}" data-social-like="${post.id}">${post.liked ? "❤️" : "🤍"} ${(post.likes || 0).toLocaleString("tr-TR")}</button>
                  </span>
                </div>
              </div>
            `).join("")
            : `<div style="font-size:12px; color:var(--text-muted); text-align:center; padding:16px;">Bu kategoride henüz paylaşım yok.</div>`}
        </div>
      `}
    `;
  }

  function bindSocialHubModalEvents(modalEl) {
    if (!modalEl) return;
    modalEl.querySelector("#btn-modal-close")?.addEventListener("click", () => {
      activeModal = null;
      renderApp();
    });
    modalEl.querySelectorAll("[data-social-filter]").forEach((btn) => {
      btn.onclick = () => {
        if (activeModal?.type === "socialHub") {
          activeModal.filter = btn.dataset.socialFilter || "all";
          refreshSocialHubModalInPlace(false);
        }
      };
    });
    modalEl.querySelectorAll("[data-social-like]").forEach((btn) => {
      btn.onclick = () => {
        resetDaySpamGuard();
        SFX?.playClick?.();
        const res = E.likeSocialPost(state, btn.dataset.socialLike);
        if (res.msg) showToast(res.msg);
        refreshSocialHubModalInPlace(true);
      };
    });
    modalEl.querySelectorAll("[data-social-post]").forEach((btn) => {
      btn.onclick = () => {
        resetDaySpamGuard();
        const res = E.publishPresidentSocialPost(state, btn.dataset.socialPost);
        if (res.ok) SFX?.playSkillUnlock?.();
        else SFX?.playClick?.();
        showToast(res.msg);
        if (res.ok && activeModal?.type === "socialHub") {
          activeModal.filter = "all";
        }
        refreshSocialHubModalInPlace(false);
      };
    });
  }

  function refreshSocialHubModalInPlace(preserveScroll = true) {
    const modalEl = document.getElementById("social-hub-modal");
    if (!modalEl || activeModal?.type !== "socialHub") {
      renderApp();
      return;
    }
    const prevScroll = preserveScroll ? modalEl.scrollTop : 0;
    modalEl.innerHTML = renderSocialHubInnerHTML();
    bindSocialHubModalEvents(modalEl);
    if (preserveScroll) modalEl.scrollTop = prevScroll;
  }

  function renderModalHTML(userClub) {
    if (!activeModal) return "";

    /* BİRLEŞİK SOSYAL MEDYA, GÜNDEM & TRANSFER BORSASI MODALI (Issue #10) */
    if (activeModal.type === "socialHub" || activeModal.type === "newspaper") {
      return `
        <div class="modal-backdrop" id="modal-close-bg">
          <div id="social-hub-modal" class="modal-sheet" onclick="event.stopPropagation()" style="max-height:88vh; overflow-y:auto;">
            ${renderSocialHubInnerHTML()}
          </div>
        </div>
      `;
    }

    if (activeModal.type === "onboarding") {
      const steps = window.GAME_DATA.onboardingSteps;
      const idx = Math.max(0, Math.min(activeModal.stepIdx || 0, steps.length - 1));
      const cur = steps[idx];
      return `
        <div class="modal-backdrop">
          <div class="modal-sheet perspective-stage" onclick="event.stopPropagation()">
            <div style="display:flex; align-items:center; gap:12px; margin-bottom:12px;">
              ${Art.renderAdvisorAvatar(64)}
              <div>
                <span class="badge-chip chip-gold">${cur.badge}</span>
                <h3 class="display-font" style="margin:5px 0 0; font-size:20px; text-transform:uppercase; line-height:1.08;">${cur.title}</h3>
                <div style="font-size:11px; color:var(--emerald); font-weight:700; margin-top:2px;">Genel Sekreter Yağız Arda Mazlum</div>
              </div>
            </div>
            <div class="speech-bubble" style="margin-bottom:14px;">${cur.body}</div>
            <div style="display:flex; justify-content:space-between; gap:8px;">
              <button id="btn-ob-skip" class="btn btn-secondary btn-sm">Rehberi Kapat</button>
              <div style="display:flex; gap:8px;">
                ${idx > 0 ? `<button id="btn-ob-prev" class="btn btn-secondary btn-sm">← Geri</button>` : ""}
                <button id="btn-ob-next" class="btn btn-gold btn-sm">${idx === steps.length - 1 ? "Göreve Başla →" : "Sonraki →"}</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    if (activeModal.type === "hireManager") {
      const sev = state.manager.wage * 10;
      return `
        <div class="modal-backdrop" id="modal-close-bg">
          <div class="modal-sheet" onclick="event.stopPropagation()">
            <h3 style="margin:0 0 4px; font-size:17px;">👔 Teknik Direktör Adayları</h3>
            <p style="font-size:12px; color:var(--text-secondary); margin:0 0 12px;">Mevcut hocanın fesih tazminatı: <strong>${E.formatEuro(sev)}</strong></p>
            <div class="list-stack" style="margin-bottom:12px;">
              ${state.managerCandidates.map((cand) => `
                <div class="player-row" style="cursor:default;">
                  <div style="display:flex; align-items:center; gap:9px;">
                    ${Art.renderPlayerAvatar(cand, userClub, 44)}
                    <div>
                      <div style="font-weight:700;">${cand.name} (${cand.age})</div>
                      <div style="font-size:11px; color:var(--text-secondary);">${cand.philosophyName} • ${E.formatEuro(cand.wage)}/hft</div>
                    </div>
                  </div>
                  <div style="display:flex; align-items:center; gap:7px;">
                    <span class="ovr-badge">${cand.ovr}</span>
                    <button class="btn btn-primary btn-sm" data-hire-mgr="${cand.id}">Anlaş</button>
                  </div>
                </div>
              `).join("")}
            </div>
            <button id="btn-modal-close" class="btn btn-secondary btn-block">Kapat</button>
          </div>
        </div>
      `;
    }

    if (activeModal.type === "hireStaff") {
      const role = (window.GAME_DATA.staffRoles || []).find((r) => r.key === activeModal.roleKey);
      const cur = state.staff?.[activeModal.roleKey];
      const cands = state.staffCandidates?.[activeModal.roleKey] || [];
      const sev = (cur?.wage || 0) * 6;
      return `
        <div class="modal-backdrop" id="modal-close-bg">
          <div class="modal-sheet" onclick="event.stopPropagation()">
            <h3 style="margin:0 0 4px; font-size:17px;">${role?.icon} ${role?.title} Adayları</h3>
            <p style="font-size:12px; color:var(--text-secondary); margin:0 0 12px;">Mevcut görevli tazminatı (6 Maaş): <strong>${E.formatEuro(sev)}</strong></p>
            <div class="list-stack" style="margin-bottom:12px;">
              ${cands.map((cand) => `
                <div class="player-row" style="cursor:default;">
                  <div style="display:flex; align-items:center; gap:9px;">
                    ${Art.renderPlayerAvatar(cand, userClub, 44)}
                    <div>
                      <div style="font-weight:700;">${cand.name} (${cand.age})</div>
                      <div style="font-size:11px; color:var(--text-secondary);">Maaş: ${E.formatEuro(cand.wage)}/hft</div>
                    </div>
                  </div>
                  <div style="display:flex; align-items:center; gap:7px;">
                    <span class="ovr-badge ${cand.ovr > (cur?.ovr || 60) ? "ovr-high" : ""}">${cand.ovr}</span>
                    <button class="btn btn-gold btn-sm" data-hire-spec="${cand.id}" data-role="${role?.key}">İmzala</button>
                  </div>
                </div>
              `).join("")}
            </div>
            <button id="btn-modal-close" class="btn btn-secondary btn-block">Kapat</button>
          </div>
        </div>
      `;
    }

    if (activeModal.type === "player") {
      const p = state.squad.find((x) => x.id === activeModal.playerId);
      if (!p) return "";
      const isStarter = state.lineupIds.includes(p.id);
      const quote = E.getPlayerMoodQuote(p, isStarter);
      const renewRelMult = activeModal.renewRelMult ?? 0;
      const renewCost = Math.round(p.wage * 6);
      const sevCost = Math.round(p.wage * Math.max(1, p.contractYears) * 12);
      const roleMeta = E.SQUAD_ROLE_META?.[p.squadRole];

      const clauseBadges = [];
      if (roleMeta) clauseBadges.push(`<span class="badge-chip chip-gold">${roleMeta.label}</span>`);
      if (p.isLoanedIn) clauseBadges.push(`<span class="badge-chip chip-amber">Kiralık (1 Yıl)</span>`);
      else clauseBadges.push(`<span class="badge-chip">${p.contractYears} Yıl Kontrat</span>`);
      if (p.releaseClause > 0) clauseBadges.push(`<span class="badge-chip chip-red">Serbest: ${E.formatEuro(p.releaseClause)}</span>`);
      if (p.sellOnPct > 0) clauseBadges.push(`<span class="badge-chip">-%${p.sellOnPct} Eski Kulüp Payı</span>`);
      if (p.perfBonus > 0 && !p.perfBonusPaid) clauseBadges.push(`<span class="badge-chip chip-gold">12 Gol/Kupa: ${E.formatEuro(p.perfBonus)}</span>`);

      return `
        <div class="modal-backdrop" id="modal-close-bg">
          <div class="modal-sheet perspective-stage" onclick="event.stopPropagation()">
            <div class="card-3d animate-3d-reveal" style="display:flex; align-items:center; gap:12px; margin-bottom:8px;">
              ${Art.renderPlayerAvatar(p, userClub, 66)}
              <div style="flex:1; min-width:0;">
                <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
                  <span class="pos-tag pos-${p.pos}">${p.pos}</span>
                  <span class="badge-chip ${isStarter ? "chip-green" : "chip-amber"}">${isStarter ? "İlk 11" : "Yedek"}</span>
                  ${renderFitnessTag(p)}
                  ${p.transferListed ? `<span class="badge-chip chip-red">Satılık (${p.listedWeeks || 0}h)</span>` : ""}
                </div>
                <h3 style="margin:4px 0 2px; font-size:17px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${p.name}</h3>
                <div style="font-size:12px; color:var(--text-secondary);">
                  🔋 %${p.stamina ?? 95} • Güç <strong>${p.ovr}</strong> • Değer <strong>${E.formatEuro(p.value)}</strong> • ⚽ ${p.goals || 0}G/${p.assists || 0}A
                </div>
              </div>
            </div>

            <div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:8px;">${clauseBadges.join("")}</div>
            <div class="speech-bubble" style="margin-bottom:10px; font-style:italic; font-size:12px;">💬 ${quote}</div>

            ${p.isLoanedIn && p.buyOptionFee > 0 ? `
              <button id="btn-exercise-buyopt" class="btn btn-gold btn-sm btn-block" style="margin-bottom:10px;">
                💎 Satın Alma Opsiyonunu Kullan (${E.formatEuro(p.buyOptionFee)})
              </button>
            ` : ""}

            <div style="font-size:11px; font-weight:700; color:var(--text-secondary); text-transform:uppercase; margin-bottom:5px;">🎙️ Oyuncuyla Birebir Görüş</div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:10px;">
              <button class="btn btn-secondary btn-sm" data-talk="praise">👏 Performansını Öv</button>
              <button class="btn btn-secondary btn-sm" data-talk="push">⚡ İdmanda Sıkıştır</button>
              <button class="btn btn-secondary btn-sm" data-talk="promise_xi">👕 İlk 11 Sözü Ver</button>
              <button class="btn btn-gold btn-sm" data-talk="bonus_gift">💶 Özel Prim Ver</button>
            </div>

            ${!p.isLoanedIn ? `
              <div style="font-size:11px; font-weight:700; color:var(--text-secondary); text-transform:uppercase; margin-bottom:5px;">✈️ Gelişim İçin Kiraya Gönder</div>
              <div style="display:grid; grid-template-columns:${state.partnerClub ? "1fr 1fr" : "1fr"}; gap:6px; margin-bottom:9px;">
                <button id="btn-loan-out-player" class="btn btn-secondary btn-sm">✈️ Başka Kulübe Kirala</button>
                ${state.partnerClub ? `<button id="btn-loan-out-pilot" class="btn btn-gold btn-sm">${state.partnerClub.flag} Pilot Kulübe (+${state.partnerClub.youthBoost} OVR)</button>` : ""}
              </div>

              <div style="font-size:11px; font-weight:700; color:var(--text-secondary); text-transform:uppercase; margin-bottom:5px;">📋 Transfer Listesi Yönetimi</div>
              <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px; margin-bottom:9px;">
                <button class="btn ${p.transferListed && p.askingType === "discount" ? "btn-gold" : "btn-secondary"} btn-sm" data-tlist="discount">İndirimli (%80)</button>
                <button class="btn ${p.transferListed && p.askingType === "market" ? "btn-gold" : "btn-secondary"} btn-sm" data-tlist="market">Piyasa Değeri</button>
                <button class="btn ${p.transferListed && p.askingType === "high" ? "btn-gold" : "btn-secondary"} btn-sm" data-tlist="high">Yüksek (%125)</button>
              </div>
              ${p.transferListed ? `<button id="btn-unlist-player" class="btn btn-secondary btn-sm btn-block" style="margin-bottom:9px;">❌ Transfer Listesinden Çıkar</button>` : ""}

              <div style="padding:8px; border-radius:9px; background:var(--bg-elevated); margin-bottom:9px;">
                <div style="font-size:11px; color:var(--text-secondary); margin-bottom:5px;">✍️ Sözleşme Uzatma Maddesi Seç:</div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:6px;">
                  <button class="btn ${renewRelMult === 0 ? "btn-gold" : "btn-secondary"} btn-sm" data-renew-rel="0">Serbest Kalma Yok</button>
                  <button class="btn ${renewRelMult === 1.6 ? "btn-gold" : "btn-secondary"} btn-sm" data-renew-rel="1.6">1.6x Serbest (Düşük Zam)</button>
                </div>
                <button id="btn-renew-player" class="btn btn-primary btn-sm btn-block">✍️ +2 Yıl Uzat (İmza: ${E.formatEuro(renewCost)})</button>
              </div>
            ` : ""}

            <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px;">
              <button id="btn-start-swap" class="btn btn-primary btn-sm" ${(p.injuryWeeks || 0) > 0 || (p.suspendedMatches || 0) > 0 ? "disabled" : ""}>🔄 İlk 11</button>
              <button id="btn-release-player" class="btn btn-danger btn-sm">Feshet (-${E.formatEuro(sevCost)})</button>
              <button id="btn-modal-close" class="btn btn-secondary btn-sm">Kapat</button>
            </div>
          </div>
        </div>
      `;
    }

    /* ======================================================================
       2 AŞAMALI GERÇEKÇİ TRANSFER PAZARLIĞI MODALI
       Aşama 1: Kulüple Bonservis / Kira Anlaşması
       Aşama 2: Oyuncu & Menajerle Maaş, İmza Parası ve Kulüp İçin Önemi!
       ====================================================================== */
    if (activeModal.type === "negotiate") {
      const neg = activeModal;
      const p = neg.player;
      const interest = E.getPlayerTransferInterest(state, p);
      const ffp = E.getFfpStatus(state);
      const isFree = p.transferStatus === "free";
      const isLoan = p.transferStatus === "loan";
      const negWin = E.getTransferWindowStatus(state);

      if (!negWin.isOpen) {
        const watched = (state.shortlistIds || []).includes(p.id);
        return `
          <div class="modal-backdrop" id="modal-close-bg">
            <div class="modal-sheet" onclick="event.stopPropagation()">
              <span class="badge-chip chip-red">🔒 Transfer Dönemi Kapalı</span>
              <h3 style="margin:8px 0 6px; font-size:17px;">${p.name} (${p.pos}, ${p.ovr})</h3>
              <p style="font-size:13px; color:var(--text-secondary); margin:0 0 10px;">
                Bugün <strong>${E.getCalendarDate(state).fullDate}</strong>. Federasyon tescil dönemleri dışında hiçbir bonservisli, kiralık veya serbest transfer yapılamaz.
              </p>
              <div class="surface-card tabular" style="padding:10px; font-size:12px; margin-bottom:10px;">
                <div>☀️ <strong>Yaz Transfer Dönemi:</strong> 1 Temmuz – 1 Eylül</div>
                <div style="margin-top:3px;">❄️ <strong>Kış (Ara) Transfer Dönemi:</strong> 4 Ocak – 4 Şubat</div>
                <div style="margin-top:6px; color:var(--gold);">⏳ ${negWin.detail}</div>
              </div>
              <button class="btn btn-gold btn-block" data-shortlist-toggle="${p.id}" style="margin-bottom:7px;">${watched ? "✖ İzleme Listesinden Çıkar" : "⭐ İzleme Listesine Ekle"}</button>
              <button id="btn-modal-close" class="btn btn-secondary btn-block">Kapat</button>
            </div>
          </div>
        `;
      }

      if (ffp.code === "embargo" && !isFree && !isLoan) {
        return `
          <div class="modal-backdrop" id="modal-close-bg">
            <div class="modal-sheet" onclick="event.stopPropagation()">
              <span class="badge-chip chip-red">🔴 FFP Harcama Limiti Engeli</span>
              <h3 style="margin:8px 0 6px; font-size:17px;">Bonservisli Transfer Kısıtlaması</h3>
              <p style="font-size:13px; color:var(--text-secondary); margin:0 0 14px;">
                Kulübünüzün Maaş/Gelir oranı (%${ffp.ratio}) FFP sınırını aştığı ve kasanız ekside olduğu için Federasyon bonservisli transfere izin vermiyor. Yalnızca <strong>Serbest</strong> veya <strong>Kiralık</strong> oyuncularla görüşebilirsiniz!
              </p>
              <button id="btn-modal-close" class="btn btn-primary btn-block">Anlaşıldı</button>
            </div>
          </div>
        `;
      }

      if (interest.code === "no") {
        return `
          <div class="modal-backdrop" id="modal-close-bg">
            <div class="modal-sheet perspective-stage" onclick="event.stopPropagation()">
              <div style="display:flex; align-items:center; gap:12px; margin-bottom:12px;">
                ${Art.renderPlayerAvatar(p, { primary: "#dc2626", secondary: "#ffffff" }, 64)}
                <div>
                  <span class="badge-chip chip-red">❌ Görüşme Reddedildi</span>
                  <h3 style="margin:5px 0 2px; font-size:17px;">${p.name} (${p.pos}, ${p.ovr} Güç)</h3>
                  <div style="font-size:12px; color:var(--text-secondary);">${p.sellerClub} • Yaş ${p.age}</div>
                </div>
              </div>
              <div class="speech-bubble" style="margin-bottom:14px;">💬 ${interest.reason}</div>
              <button id="btn-modal-close" class="btn btn-primary btn-block">Anlaşıldı, Geri Dön</button>
            </div>
          </div>
        `;
      }

      const stepperHTML = `
        <div class="neg-stepper">
          <div class="neg-step-pill ${neg.stage === 1 ? "active" : "done"}">
            <span>${neg.stage === 1 ? "1️⃣" : "✅"}</span>
            <span>1. Kulüp Anlaşması</span>
          </div>
          <div class="neg-step-pill ${neg.stage === 2 ? "active" : ""}">
            <span>${neg.stage === 2 ? "2️⃣" : "🔒"}</span>
            <span>2. Maaş & Kulüp Rolü</span>
          </div>
        </div>
      `;

      // AŞAMA 1: SATICI KULÜP İLE BONSERVİS / KİRA / TAKAS PROTOKOLÜ
      if (neg.stage === 1) {
        const dealMode = neg.dealMode || (isLoan ? "loan_opt" : "buy");
        const modeIsLoan = dealMode === "loan_opt" || dealMode === "loan_mand" || isLoan;
        const baseAsk = modeIsLoan
          ? (isLoan ? (p.askingPrice || Math.round(p.value * 0.09)) : Math.max(50000, Math.round((p.value * (dealMode === "loan_mand" ? 0.07 : 0.11)) / 10000) * 10000))
          : (p.askingPrice || p.value);
        const minFeeSlider = (!modeIsLoan && (neg.installmentWeeks > 0 || neg.swapPlayerId)) ? 0 : Math.round(baseAsk * 0.45);
        const maxFeeSlider = Math.max(20000, Math.round(baseAsk * 1.45), neg.hijackRival ? Math.round(neg.hijackRival.bidEuro * 1.15) : 0);
        const feeLabel = dealMode === "loan_mand" ? "Kiralama Peşinatı (Zorunlu Opsiyon)" : modeIsLoan ? "1 Yıllık Kiralama Bedeli" : "Peşin Bonservis Teklifi";
        const swapEligible = (state.squad || []).filter((sp) => !sp.isLoanedIn).sort((a, b) => b.value - a.value);
        const chosenSwap = swapEligible.find((sp) => sp.id === neg.swapPlayerId);
        const swapCredit = chosenSwap ? Math.round((chosenSwap.value || 0) * 0.92) : 0;

        return `
          <div class="modal-backdrop" id="modal-close-bg">
            <div class="modal-sheet perspective-stage" onclick="event.stopPropagation()">
              ${stepperHTML}

              <div class="card-3d animate-3d-reveal" style="display:flex; align-items:center; gap:11px; margin-bottom:9px;">
                ${Art.renderPlayerAvatar(p, { primary: "#1e3a8a", secondary: "#ffffff" }, 56)}
                <div style="flex:1; min-width:0;">
                  <div style="font-size:11px; color:var(--gold); font-weight:800;">🏛️ MUHATAP KULÜP: ${(p.sellerClub || "KULÜP").toUpperCase()}</div>
                  <h3 style="margin:2px 0 1px; font-size:16px;">${p.name} (${p.pos}, ${p.age} yaş • ${p.ovr} Güç)</h3>
                  <div style="font-size:11.5px; color:var(--text-secondary);">Beklenti: <strong>${E.formatEuro(baseAsk)}</strong> • Piyasa: <strong>${E.formatEuro(p.value)}</strong></div>
                </div>
              </div>

              ${neg.hijackRival ? `
                <div class="hijack-alert-box tabular">
                  <div class="display-font" style="font-size:13px; font-weight:900; color:#fca5a5; letter-spacing:0.05em;">🚨 TRANSFER ÇALIMI ALARMI!</div>
                  <div style="font-size:11.5px; color:#f8fafc; margin:3px 0 7px;">
                    <strong>${neg.hijackRival.clubName}</strong> Başkanı <strong>${neg.hijackRival.chairmanName}</strong> masaya <strong style="color:var(--gold);">${E.formatEuro(neg.hijackRival.bidEuro)}</strong> teklifle girdi!
                  </div>
                  <button id="btn-match-hijack" type="button" class="btn btn-gold btn-sm btn-block" style="font-size:11px;">
                    ⚔️ Çalımı Boşa Çıkar — Teklifi ${E.formatEuro(Math.max(0, neg.hijackRival.bidEuro - swapCredit))} Yap
                  </button>
                </div>
              ` : ""}

              ${!isLoan ? `
                <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:5px; margin-bottom:9px;">
                  <button type="button" class="btn ${dealMode === "buy" ? "btn-gold" : "btn-secondary"} btn-sm" data-deal-mode="buy" style="font-size:10.5px;">Bonservis</button>
                  <button type="button" class="btn ${dealMode === "loan_opt" ? "btn-gold" : "btn-secondary"} btn-sm" data-deal-mode="loan_opt" style="font-size:10.5px;">Kiralık+Opsiyon</button>
                  <button type="button" class="btn ${dealMode === "loan_mand" ? "btn-gold" : "btn-secondary"} btn-sm" data-deal-mode="loan_mand" style="font-size:10.5px;">Zorunlu Kiralık</button>
                </div>
              ` : ""}

              <div style="margin-bottom:9px;">
                <div style="display:flex; justify-content:space-between; font-size:11px; margin-bottom:3px;">
                  <span>${p.sellerClub} Yönetimi Sabrı (SD Güç ${state.staff?.sportDirector?.ovr || 60})</span>
                  <strong>%${neg.clubPatience}</strong>
                </div>
                <div class="meter-track"><div class="meter-fill" style="width:${neg.clubPatience}%; background:${meterColor(neg.clubPatience)};"></div></div>
              </div>

              <div class="surface-card tabular" style="display:flex; flex-direction:column; gap:10px; margin-bottom:10px; padding:11px;">
                <div>
                  <label style="font-size:11.5px; color:var(--text-secondary); display:flex; justify-content:space-between;">
                    <span>${feeLabel}</span>
                    <strong id="lbl-offer-fee" style="color:var(--gold);">${E.formatEuro(neg.offerFee)}</strong>
                  </label>
                  <input id="rng-fee" type="range" min="${minFeeSlider}" max="${maxFeeSlider}" step="5000" value="${Math.min(maxFeeSlider, Math.max(minFeeSlider, neg.offerFee))}" style="width:100%; accent-color:var(--gold);" />
                </div>

                ${!modeIsLoan ? `
                  <div>
                    <div style="font-size:11px; color:var(--text-secondary); margin-bottom:3px;">🔄 Oyuncu + Para Takası ${swapCredit > 0 ? `<strong style="color:var(--emerald);">(-${E.formatEuro(swapCredit)} Nakit Tasarrufu!)</strong>` : ""}</div>
                    <select id="sel-swap-player" class="select-field" style="min-height:32px; padding:3px 7px; font-size:11px;">
                      <option value="">Takas Oyuncusu Yok (Sadece Nakit)</option>
                      ${swapEligible.map((sp) => `<option value="${sp.id}" ${neg.swapPlayerId === sp.id ? "selected" : ""}>${sp.name} (${sp.pos} • ${sp.ovr} OVR • ~${E.formatEuro(Math.round(sp.value * 0.92))} değer)</option>`).join("")}
                    </select>
                  </div>

                  <div>
                    <div style="font-size:11px; color:var(--text-secondary); margin-bottom:4px;">📅 Taksitlendirme Planı</div>
                    <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:5px;">
                      <button class="btn ${neg.installmentWeeks === 0 ? "btn-gold" : "btn-secondary"} btn-sm" data-inst-wks="0">Tamamı Peşin</button>
                      <button class="btn ${neg.installmentWeeks === 20 ? "btn-gold" : "btn-secondary"} btn-sm" data-inst-wks="20">20 Hafta Vade</button>
                      <button class="btn ${neg.installmentWeeks === 40 ? "btn-gold" : "btn-secondary"} btn-sm" data-inst-wks="40">40 Hafta Vade</button>
                    </div>
                  </div>

                  ${neg.installmentWeeks > 0 ? `
                    <div>
                      <label style="font-size:11px; color:var(--text-secondary); display:flex; justify-content:space-between;">
                        <span>Toplam Taksit (${neg.installmentWeeks} hft)</span>
                        <strong id="lbl-inst-tot">${E.formatEuro(neg.installmentTotal)} (${E.formatEuro(Math.round(neg.installmentTotal / neg.installmentWeeks))}/hft)</strong>
                      </label>
                      <input id="rng-inst" type="range" min="10000" max="${Math.max(50000, Math.round(baseAsk * 0.9))}" step="5000" value="${neg.installmentTotal}" style="width:100%; accent-color:var(--gold);" />
                    </div>
                  ` : ""}

                  <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                    <div>
                      <label style="font-size:11px; color:var(--text-secondary); display:flex; justify-content:space-between;">
                        <span>Sonraki Satış Payı</span><strong id="lbl-sellon">%${neg.sellOn}</strong>
                      </label>
                      <input id="rng-sellon" type="range" min="0" max="30" step="5" value="${neg.sellOn}" style="width:100%; accent-color:var(--gold);" />
                    </div>
                    <div>
                      <div style="font-size:11px; color:var(--text-secondary); margin-bottom:3px;">🎯 12 Gol / Kupa Bonusu</div>
                      <select id="sel-perf-bonus" class="select-field" style="min-height:32px; padding:3px 6px; font-size:11px;">
                        <option value="0" ${neg.perfBonus === 0 ? "selected" : ""}>Bonus Yok</option>
                        <option value="250000" ${neg.perfBonus === 250000 ? "selected" : ""}>+250B € Bonus</option>
                        <option value="1000000" ${neg.perfBonus === 1000000 ? "selected" : ""}>+1M € Bonus</option>
                        <option value="3000000" ${neg.perfBonus === 3000000 ? "selected" : ""}>+3M € Bonus</option>
                      </select>
                    </div>
                  </div>
                ` : `
                  <div style="display:flex; justify-content:space-between; align-items:center; padding-top:4px; border-top:1px solid var(--border-hairline);">
                    <div style="font-size:11px;">
                      <strong>💎 ${dealMode === "loan_mand" ? "Zorunlu Satın Alma Opsiyonu" : "Sezon Sonu Satın Alma Opsiyonu"}</strong>
                      <div style="color:var(--text-secondary);">Sabit Bedel: ${E.formatEuro(Math.round((p.value * (dealMode === "loan_mand" ? 0.96 : 1.05)) / 10000) * 10000)}</div>
                    </div>
                    ${dealMode === "loan_mand"
                      ? `<span class="badge-chip chip-gold">Zorunlu ✅</span>`
                      : `<button id="btn-toggle-buyopt" class="btn ${neg.loanBuyOption || dealMode === "loan_opt" ? "btn-gold" : "btn-secondary"} btn-sm">${neg.loanBuyOption || dealMode === "loan_opt" ? "Eklendi ✅" : "Opsiyon Ekle"}</button>`
                    }
                  </div>
                `}
              </div>

              ${neg.feedback ? `<div style="font-size:12px; padding:8px 10px; border-radius:8px; background:var(--amber-soft); color:var(--amber); margin-bottom:8px;">${neg.feedback}</div>` : ""}

              ${neg.counterClub && neg.clubPatience > 0 ? `
                <button id="btn-match-club-counter" class="btn btn-secondary btn-sm btn-block" style="margin-bottom:8px; border-color:var(--gold); color:var(--gold);">
                  🤝 Kulübün İstediği Peşinatı Eşitle (${E.formatEuro(neg.counterClub.offerFee)})
                </button>
              ` : ""}

              <div style="display:grid; grid-template-columns:1fr auto; gap:8px;">
                <button id="btn-submit-club-stage1" class="btn btn-gold" ${neg.clubPatience <= 0 ? "disabled" : ""}>
                  🏛️ ${p.sellerClub || "Kulübe"} Resmi Teklif Sun →
                </button>
                <button id="btn-modal-close" class="btn btn-secondary">Vazgeç</button>
              </div>
            </div>
          </div>
        `;
      }

      // AŞAMA 2: OYUNCU VE MENAJERİ İLE MAAŞ, İMZA PARASI VE KULÜP İÇİN ÖNEMİ GÖRÜŞMESİ!
      const roleReaction = E.getRoleNegotiationReaction(state, p, neg.squadRole);
      const agreedTerms = neg.agreedClubTerms || { upfront: 0, instTotal: 0, instWeeks: 0, swapCredit: 0, dealMode: neg.dealMode };
      const stage2IsLoan = Boolean(
        agreedTerms.isLoan ||
        agreedTerms.dealMode === "loan_opt" ||
        agreedTerms.dealMode === "loan_mand" ||
        neg.dealMode === "loan_opt" ||
        neg.dealMode === "loan_mand" ||
        (!neg.dealMode && isLoan)
      );
      const commInfo = E.calcAgentCommission(state, p, {
        isFree,
        isLoan: stage2IsLoan,
        dealMode: agreedTerms.dealMode || neg.dealMode,
        upfront: agreedTerms.upfront || 0,
        instTotal: agreedTerms.instTotal || 0,
        swapCredit: agreedTerms.swapCredit || 0,
        offerWage: neg.offerWage,
        contractYears: neg.contractYears,
        signingBonusOffer: stage2IsLoan ? 0 : neg.signingBonusOffer
      });
      const totalUpfrontCash = (agreedTerms.upfront || 0) + (stage2IsLoan ? 0 : (neg.signingBonusOffer || 0)) + commInfo.fee;
      const clubAgreementBanner = isFree
        ? `🆓 Serbest Oyuncu — Bonservis Bedeli 0 €`
        : `✅ ${p.sellerClub} ile Anlaşıldı: Peşin ${E.formatEuro(agreedTerms.upfront)}${agreedTerms.swapPlayerName ? ` + 🔄 ${agreedTerms.swapPlayerName}` : ""}${agreedTerms.instTotal > 0 ? ` + ${E.formatEuro(agreedTerms.instTotal)} (${agreedTerms.instWeeks}h taksit)` : ""}`;

      return `
        <div class="modal-backdrop" id="modal-close-bg">
          <div class="modal-sheet perspective-stage" onclick="event.stopPropagation()">
            ${stepperHTML}

            <div style="font-size:11px; font-weight:700; padding:6px 10px; border-radius:8px; background:var(--emerald-soft); color:hsl(152,74%,66%); margin-bottom:9px;">
              ${clubAgreementBanner}
            </div>

            <div class="card-3d animate-3d-reveal" style="display:flex; align-items:center; gap:11px; margin-bottom:8px;">
              ${Art.renderPlayerAvatar(p, userClub, 60)}
              <div style="flex:1; min-width:0;">
                <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
                  ${renderInterestChip(interest)}
                  <span id="agent-profile-badge" class="badge-chip chip-gold">${commInfo.profile.icon} ${commInfo.profile.name}</span>
                </div>
                <h3 style="margin:3px 0 1px; font-size:16.5px;">${p.name} (${p.pos}, ${p.ovr} Güç)</h3>
                <div style="font-size:11px; color:var(--text-secondary);">Oyuncunun Sabrı: <strong>%${neg.playerPatience}</strong> • Kişilik: ${p.personality}</div>
              </div>
            </div>

            <div id="agent-commission-box" class="surface-card tabular" style="padding:8px 10px; margin-bottom:9px; border-color:rgba(250,204,21,0.28); background:rgba(250,204,21,0.06);">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:3px;">
                <span style="font-size:11.5px; font-weight:800; color:var(--gold);">${commInfo.profile.icon} Menajer Profili: ${commInfo.profile.name}</span>
                <span style="font-size:11.5px; font-weight:800;">
                  Komisyon:
                  ${commInfo.hasSkillDiscount ? `<span style="text-decoration:line-through; color:var(--text-muted); margin-right:4px;">%${commInfo.baseRatePct}</span>` : ""}
                  <strong id="lbl-agent-rate" style="color:var(--gold);">%${commInfo.effectiveRatePct}</strong>
                  (<strong id="lbl-agent-comm">${E.formatEuro(commInfo.fee)}</strong>)
                </span>
              </div>
              <div style="font-size:11px; color:var(--text-secondary); margin-bottom:4px;">${commInfo.profile.desc}</div>
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; padding-top:4px; border-top:1px solid var(--border-hairline); font-size:11px;">
                ${commInfo.hasSkillDiscount
                  ? `<span class="badge-chip chip-green" style="font-size:10px;">🤝 -%25 Pazarlık Ustası İndirimi</span>`
                  : `<span style="color:var(--text-muted);">İpucu: Pazarlık Ustası becerisi komisyonu %25 düşürür.</span>`}
                <span>Toplam Peşin Çıkış: <strong id="lbl-stage2-total-cash" style="color:${state.cash >= totalUpfrontCash ? "var(--emerald)" : "var(--crimson)"};">${E.formatEuro(totalUpfrontCash)}</strong></span>
              </div>
            </div>

            <div style="margin-bottom:9px;">
              <div style="font-size:11px; font-weight:800; color:var(--gold); text-transform:uppercase; margin-bottom:5px;">
                ⭐ 1. Oyuncunun Kulüp İçin Önemi (Kadro Rolü Sözü)
              </div>
              <div class="role-grid">
                ${Object.values(E.SQUAD_ROLE_META).map((rm) => `
                  <button type="button" class="role-card ${neg.squadRole === rm.id ? "selected" : ""}" data-pick-role="${rm.id}">
                    <span class="role-card-title">${rm.label}</span>
                    <span class="role-card-desc">${rm.desc}</span>
                  </button>
                `).join("")}
              </div>
              <div class="speech-bubble" style="margin-top:7px; font-size:11.5px; font-style:italic; border-color:${roleReaction.ok ? "var(--border-strong)" : "var(--crimson)"};">
                🗣️ <strong>${p.name}:</strong> ${roleReaction.moodText}
              </div>
            </div>

            <div class="surface-card tabular" style="display:flex; flex-direction:column; gap:9px; margin-bottom:9px; padding:10px;">
              <div>
                <label style="font-size:11.5px; color:var(--text-secondary); display:flex; justify-content:space-between;">
                  <span>Haftalık Maaş Teklifi</span>
                  <strong id="lbl-offer-wage" style="color:var(--emerald);">${E.formatEuro(neg.offerWage)}/hft</strong>
                </label>
                <input id="rng-wage" type="range" min="${Math.round(p.wage * 0.72)}" max="${Math.round(p.wage * interest.wageMult * 1.45)}" step="100" value="${neg.offerWage}" style="width:100%; accent-color:var(--emerald);" />
              </div>

              ${!stage2IsLoan ? `
                <div>
                  <label style="font-size:11.5px; color:var(--text-secondary); display:flex; justify-content:space-between;">
                    <span>Peşin İmza Parası (Oyuncu)</span>
                    <strong id="lbl-sign-bonus" style="color:var(--gold);">${E.formatEuro(neg.signingBonusOffer)}</strong>
                  </label>
                  <input id="rng-sign-bonus" type="range" min="0" max="${Math.max(25000, Math.round((p.signingBonus || 15000) * 2.2))}" step="2500" value="${neg.signingBonusOffer}" style="width:100%; accent-color:var(--gold);" />
                </div>

                <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                  <div>
                    <div style="font-size:10.5px; color:var(--text-secondary); margin-bottom:2px;">Sözleşme Süresi</div>
                    <select id="sel-c-years" class="select-field" style="min-height:32px; padding:3px 6px; font-size:11.5px;">
                      ${[1, 2, 3, 4, 5].map((yr) => `<option value="${yr}" ${neg.contractYears === yr ? "selected" : ""}>${yr} Yıllık İmza</option>`).join("")}
                    </select>
                  </div>
                  <div>
                    <div style="font-size:10.5px; color:var(--text-secondary); margin-bottom:2px;">Serbest Kalma Maddesi</div>
                    <select id="sel-c-rel" class="select-field" style="min-height:32px; padding:3px 6px; font-size:11.5px;">
                      <option value="0" ${neg.releaseClauseMult === 0 ? "selected" : ""}>Yok (Tam Kontrol)</option>
                      <option value="1.5" ${neg.releaseClauseMult === 1.5 ? "selected" : ""}>1.5x Değer (-%8 Maaş)</option>
                      <option value="2.2" ${neg.releaseClauseMult === 2.2 ? "selected" : ""}>2.2x Değer (-%4 Maaş)</option>
                    </select>
                  </div>
                </div>
              ` : ""}
            </div>

            ${neg.feedback ? `<div style="font-size:12px; padding:8px 10px; border-radius:8px; background:var(--amber-soft); color:var(--amber); margin-bottom:8px;">${neg.feedback}</div>` : ""}

            ${neg.counterPlayer && neg.playerPatience > 0 ? `
              <button id="btn-match-player-counter" class="btn btn-secondary btn-sm btn-block" style="margin-bottom:8px; border-color:var(--emerald); color:hsl(152,74%,64%);">
                🤝 Menajerin Şartlarını Eşitle (${E.formatEuro(neg.counterPlayer.offerWage)}/hft)
              </button>
            ` : ""}

            <div style="display:grid; grid-template-columns:1fr auto; gap:8px;">
              <button id="btn-submit-player-stage2" class="btn btn-primary" ${neg.playerPatience <= 0 ? "disabled" : ""}>
                ✍️ Sözleşmeyi İmzala ve Basına Tanıt!
              </button>
              <button id="btn-modal-close" class="btn btn-secondary">Masadan Kalk</button>
            </div>
          </div>
        </div>
      `;
    }

    if (activeModal.type === "seasonEnd") {
      const d = activeModal.data;
      const aw = d.seasonAwards;
      const wg = d.worldGala;
      return `
        <div class="modal-backdrop">
          <div class="modal-sheet perspective-stage" style="text-align:center;">
            <div class="card-3d animate-3d-reveal">
              <div style="font-size:38px;">🏆</div>
              <h3 style="font-size:20px; margin:6px 0;">Sezon Tamamlandı!</h3>
              <p style="color:var(--text-secondary); font-size:13px;">${d.statusText}</p>
            </div>
            <div class="surface-card tabular" style="text-align:left; margin:12px 0; display:flex; flex-direction:column; gap:6px; font-size:12.5px;">
              <div>💶 Toplam Sezon Ödülü: <strong style="color:var(--emerald);">+${E.formatEuro(d.prizeMoney)}</strong></div>
              ${d.sponsorGoalResult?.met ? `<div>🎯 Sponsor Hedef Bonusu (${d.sponsorGoalResult.label}): <strong style="color:var(--gold);">+${E.formatEuro(d.sponsorGoalResult.amount)}</strong></div>` : ""}
              ${d.returnedLoans?.length ? `<div>✈️ Kiradan Gelişerek Dönenler: <strong style="color:var(--sky);">${d.returnedLoans.join(", ")}</strong></div>` : ""}
              <div>🌱 Akademiye Katılan Genç: <strong>${d.youthPlayer.name} (${d.youthPlayer.pos}, ${d.youthPlayer.ovr}→${d.youthPlayer.pot})</strong></div>
              <div>🏟️ Yeni Sezon Ligi: <strong>${d.newDivisionName}</strong></div>
              ${d.euroCupName ? `<div>🌍 Kıta Bileti: <strong style="color:var(--gold);">${d.euroCupName} (36 Takım)</strong></div>` : ""}
              ${d.hasElection ? `<div style="color:var(--amber); font-weight:800;">🗳️ Sırada: 3 Turlu Seçimli Olağan Genel Kurul!</div>` : ""}
            </div>
            ${wg ? `
              <div class="surface-card" style="text-align:left; margin:0 0 10px; display:flex; flex-direction:column; gap:4px; font-size:12px; border-color:rgba(244,196,48,0.42);">
                <div style="font-weight:800; color:var(--gold); margin-bottom:2px;">✨ ${wg.seasonLabel} DÜNYA ÖDÜL GECESİ (10 LİG)</div>
                <div>🏆 <strong>Altın Top (Ballon d'Or):</strong> <strong style="color:${wg.ballonDor.isUser ? "var(--emerald)" : "var(--gold)"};">${wg.ballonDor.name}</strong> (${wg.ballonDor.club} • ${wg.ballonDor.goals}G/${wg.ballonDor.assists}A)</div>
                <div>👟 <strong>Dünya Altın Ayakkabı:</strong> <strong>${wg.worldGoldenBoot.name}</strong> (${wg.worldGoldenBoot.club} • ${wg.worldGoldenBoot.goals} Gol)</div>
                <div>🌟 <strong>Golden Boy (En İyi Genç):</strong> <strong>${wg.goldenBoy.name}</strong> (${wg.goldenBoy.club})</div>
                <div>👑 <strong>Dünya Yılın Başkanı:</strong> <strong style="color:${wg.worldChairman.isUser ? "var(--emerald)" : "#fff"};">${wg.worldChairman.name}</strong> (${wg.worldChairman.club})</div>
              </div>
            ` : ""}
            ${aw ? `
              <div class="surface-card" style="text-align:left; margin:0 0 12px; display:flex; flex-direction:column; gap:4px; font-size:12px;">
                <div style="font-weight:800; color:var(--gold); margin-bottom:2px;">🏅 ${aw.seasonLabel} LİG ÖDÜLLERİ</div>
                <div>👟 Lig Gol Kralı: <strong>${aw.goldenBoot.name}</strong> (${aw.goldenBoot.club} • ${aw.goldenBoot.stat})</div>
                <div>🧤 Yılın Kalecisi: <strong>${aw.bestGk.name}</strong> (${aw.bestGk.club})</div>
                <div>🏛️ Ligin Başkanı: <strong style="color:${aw.bestChairman.isUser ? "var(--emerald)" : "#fff"};">${aw.bestChairman.name}</strong> (${aw.bestChairman.club})</div>
              </div>
            ` : ""}
            ${d.careerOffers && d.careerOffers.length ? `
              <button id="btn-open-season-offers" class="btn btn-gold btn-block" style="margin-bottom:8px;">🌍 Gelen Başkanlık Tekliflerini İncele (${d.careerOffers.length} Kulüp)</button>
            ` : ""}
            <button id="btn-modal-close" class="btn btn-primary btn-block">${d.hasElection ? "Genel Kurul Seçim Kampanyasına Geç →" : "Yeni Sezona Başla →"}</button>
          </div>
        </div>
      `;
    }

    /* ======================================================================
       3 TURLU BÜTÇELİ VE PROPAGANDALI BAŞKANLIK SEÇİMİ KONGRESİ
       ====================================================================== */
    if (activeModal.type === "election") {
      const el = state.pendingElection;
      if (!el) return "";
      const actions = window.GAME_DATA.electionCampaignActions || [];

      return `
        <div class="modal-backdrop">
          <div class="modal-sheet perspective-stage" onclick="event.stopPropagation()">
            <div style="text-align:center; margin-bottom:10px;">
              <span class="badge-chip chip-gold">
                ${el.isEmergency ? "🚨 Olağanüstü Seçimli Kongre" : `🗳️ ${el.term}. Dönem Seçimli Genel Kurul`}
              </span>
              <h3 style="margin:6px 0 2px; font-size:18px;">${userClub.name} Başkanlık Yarışı</h3>
              <div style="font-size:11.5px; color:var(--text-secondary);">
                ${el.ballotCast ? "Sandıklar açıldı ve resmi oy sayımı tamamlandı!" : `Kampanya Turu: ${el.round} / ${el.maxRounds} • Kulüp Kasası: ${E.formatEuro(state.cash)}`}
              </div>
            </div>

            <div class="surface-card" style="display:flex; align-items:center; gap:11px; margin-bottom:10px; padding:10px;">
              ${Art.renderPlayerAvatar({ name: el.rival.name, age: 52, isStaff: true }, { primary: "#991b1b", secondary: "#ffffff" }, 52)}
              <div style="font-size:12px; min-width:0;">
                <div style="font-size:10.5px; color:var(--crimson); font-weight:800; text-transform:uppercase;">Muhalefet Başkan Adayı</div>
                <div style="font-weight:800; font-size:14px;">${el.rival.name}</div>
                <div style="color:var(--text-secondary); font-size:11.5px;">${el.rival.title} • <em>${el.rival.slogan}</em></div>
              </div>
            </div>

            <div class="surface-card tabular" style="margin-bottom:10px; padding:10px;">
              <div style="display:flex; justify-content:space-between; font-size:11.5px; font-weight:700; margin-bottom:5px;">
                <span style="color:var(--emerald);">Siz: %${el.myVote}</span>
                ${!el.ballotCast ? `<span style="color:var(--text-secondary);">Kararsız: %${el.undecided}</span>` : `<span style="color:var(--gold);">Harcanan: ${E.formatEuro(el.spentTotal || 0)}</span>`}
                <span style="color:var(--crimson);">${el.rival.name}: %${el.rivalVote}</span>
              </div>
              <div class="poll-bar-track">
                <div style="width:${el.myVote}%; background:var(--emerald); transition:width 0.3s ease;"></div>
                <div style="width:${el.undecided}%; background:hsl(215,16%,34%); transition:width 0.3s ease;"></div>
                <div style="width:${el.rivalVote}%; background:var(--crimson); transition:width 0.3s ease;"></div>
              </div>
            </div>

            <div class="list-stack" style="margin-bottom:10px; max-height:110px; overflow-y:auto;">
              ${(el.log || []).slice(0, 3).map((item) => `
                <div style="font-size:11.5px; padding:7px 9px; border-radius:8px; background:${item.tone === "good" ? "var(--emerald-soft)" : item.tone === "bad" ? "var(--crimson-soft)" : "var(--bg-elevated)"}; border:1px solid var(--border-hairline);">
                  ${item.text}
                </div>
              `).join("")}
            </div>

            ${!el.ballotCast ? `
              <div style="font-size:11px; font-weight:800; color:var(--gold); text-transform:uppercase; margin-bottom:6px;">
                📢 ${el.round}. Tur Kampanya & Propaganda Bütçesi Seçin
              </div>
              <div class="list-stack">
                ${actions.map((act) => {
                  const cantAfford = state.cash < act.cost;
                  const isRisky = act.id === "aggressive_pr";
                  return `
                    <button class="campaign-card tabular" data-camp-round="${act.id}" ${cantAfford ? "disabled" : ""}>
                      <div style="display:flex; justify-content:space-between; align-items:center; width:100%; gap:6px;">
                        <strong style="font-size:12.5px;">${act.title}</strong>
                        <span class="badge-chip ${isRisky ? "chip-red" : "chip-gold"}">-${E.formatEuro(act.cost)}</span>
                      </div>
                      <span style="font-size:11px; color:var(--text-secondary);">${act.desc}</span>
                      <span style="font-size:10.5px; color:${isRisky ? "var(--amber)" : "var(--emerald)"}; font-weight:700;">
                        Başarı İhtimali: %${Math.round(act.successProb * 100)} • Etki: +%${act.winGain[0]}..+${act.winGain[1]} (Ters Teperse ${act.failLoss[0]}%)
                      </span>
                    </button>
                  `;
                }).join("")}

                <button class="campaign-card" data-camp-round="speech_free">
                  <div style="display:flex; justify-content:space-between; align-items:center; width:100%;">
                    <strong style="font-size:12.5px;">🎙️ Bütçesiz Kürsü Konuşması Yap</strong>
                    <span class="badge-chip chip-green">0 € (Ücretsiz)</span>
                  </div>
                  <span style="font-size:11px; color:var(--text-secondary);">Para harcamadan delegelere hitap edersiniz (+%3..+%6 oy veya sönük kalırsa -%3).</span>
                </button>
              </div>
            ` : el.won ? `
              <button id="btn-elec-finish-win" class="btn btn-gold btn-block">
                🎉 Mazbatayı Al ve Yeni Başkanlık Dönemine Başla! (%${el.finalMyPct})
              </button>
            ` : `
              <div class="surface-card" style="border-color:var(--crimson); margin-bottom:9px; font-size:12px;">
                <strong style="color:var(--crimson); display:block; margin-bottom:3px;">⚠️ Seçimi Kaybettiniz (%${el.finalMyPct} - %${el.finalRivalPct})</strong>
                Yürüttüğünüz kampanya çoğunluğa yetmedi. Yeni bir kulübün başkanlığına geçebilir veya Divan Kurulu'nun ağır teminatlı koalisyon şartını kabul edebilirsiniz:
              </div>
              <div class="list-stack">
                <button class="btn btn-primary btn-block" data-elec-lost="new_club">🏛️ İstifa Et ve Yeni Bir Kulübün Başına Geç</button>
                <button class="btn btn-secondary btn-block" data-elec-lost="coalition">⚖️ Divan Kurulu 250B € Teminatlı Koalisyonla Kal</button>
              </div>
            `}
          </div>
        </div>
      `;
    }

    if (activeModal.type === "press" && activeModal.data) {
      const conf = activeModal.data;
      const q = !conf.done ? conf.questions[conf.stepIdx] : null;
      return `
        <div class="modal-backdrop" id="modal-close-bg">
          <div class="modal-sheet" onclick="event.stopPropagation()">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
              <span class="badge-chip ${conf.isDerby ? "chip-amber" : "chip-gold"}">${conf.isDerby ? "🔥 DERBİ BASIN ODASI" : "🎙️ MAÇ ÖNCESİ BASIN TOPLANTISI"}</span>
              <span class="badge-chip chip-green">${conf.done ? "Tamamlandı" : `Soru ${conf.stepIdx + 1}/${conf.questions.length}`}</span>
            </div>
            <h3 style="margin:0 0 8px; font-size:16.5px;">${conf.oppName} Maçı Öncesi Medya Buluşması</h3>
            ${!conf.done && q ? `
              <div class="press-q-card">
                <div style="font-size:11px; color:var(--gold); font-weight:800;">📰 ${q.reporter}</div>
                <div style="font-size:13.5px; color:#fff; font-weight:700; line-height:1.45;">"${q.q}"</div>
                <div style="display:flex; flex-direction:column; gap:7px; margin-top:4px;">
                  ${q.options.map((opt, idx) => `
                    <button type="button" class="press-opt-btn" data-press-opt="${idx}">
                      <strong style="font-size:12.5px; color:#fff;">${opt.label}</strong>
                      <span style="font-size:11px; color:var(--text-secondary);">${opt.hint}</span>
                    </button>
                  `).join("")}
                </div>
              </div>
            ` : `
              <div class="press-q-card">
                <div style="font-size:13px; color:var(--emerald); font-weight:800;">✓ Basın Toplantısı Tamamlandı!</div>
                <div style="font-size:12px; color:var(--text-secondary);">
                  Maç Motivasyon Etkisi: <strong style="color:var(--gold);">+${conf.totalBuff} Güç</strong> • Demeçleriniz Efsane Spor ve Sosyal Medya akışına yansıdı.
                </div>
                <div class="list-stack" style="gap:5px; margin-top:4px;">
                  ${(conf.summaryLog || []).map((s) => `
                    <div style="font-size:11.5px; padding:6px 8px; border-radius:7px; background:rgba(4,18,11,0.75); border:1px solid var(--border-hairline);">
                      <span style="color:var(--text-muted);">${s.reporter}:</span> <em>${s.quote}</em>
                    </div>
                  `).join("")}
                </div>
                <button id="btn-modal-close" class="btn btn-primary btn-block" style="margin-top:6px;">Stadyuma & Maça Geç →</button>
              </div>
            `}
          </div>
        </div>
      `;
    }

    if (activeModal.type === "jobOffers" && activeModal.data) {
      const jd = activeModal.data;
      const isSacked = jd.reason === "sacked";
      const headerTitle = isSacked
        ? "🚨 YÖNETİM KURULU GÖREVDEN ALDI!"
        : jd.reason === "resigned"
          ? "🏛️ İSTİFA & YENİ BAŞKANLIK TEKLİFLERİ"
          : "🌍 AVRUPA & ULUSAL BAŞKANLIK TEKLİFLERİ";
      const headerSub = isSacked
        ? `${jd.clubName} Kongre desteğiniz %${jd.approval} seviyesine gerilediği için görevden ayrıldınız. Kariyerinize aşağıdaki kulüplerden biriyle devam edin; tüm kupalarınız ve rekorlarınız taşınır!`
        : `Başkan ${state.chairmanName} (${state.trophies.length} Kupa), farklı ülke ve liglerden gelen resmi başkanlık tekliflerini değerlendirebilirsiniz. Tüm kupalarınız ve kariyer geçmişiniz korunur!`;

      return `
        <div class="modal-backdrop" ${isSacked ? "" : `id="modal-close-bg"`}>
          <div class="modal-sheet" onclick="event.stopPropagation()">
            <span class="badge-chip ${isSacked ? "chip-red" : "chip-gold"}">${isSacked ? "OLAĞANÜSTÜ KARAR" : "BAŞKANLIK KARİYERİ"}</span>
            <h3 style="margin:6px 0 4px; font-size:17.5px;">${headerTitle}</h3>
            <p style="margin:0 0 10px; font-size:12px; color:var(--text-secondary); line-height:1.45;">${headerSub}</p>
            <div class="list-stack" style="gap:8px; margin-bottom:10px;">
              ${(jd.offers || []).map((of, idx) => `
                <div class="job-offer-card tabular">
                  <div class="job-offer-head">
                    <div style="display:flex; align-items:center; gap:9px; min-width:0;">
                      ${window.renderClubCrestSVG({ primary: of.primary, secondary: of.secondary, short: of.short, pattern: idx % 3 }, 38)}
                      <div style="min-width:0;">
                        <div style="font-weight:800; font-size:14px; color:#fff;">${of.flag} ${of.clubName}</div>
                        <div style="font-size:11px; color:var(--text-secondary);">${of.countryName} • ${of.tierName} • ${of.stadiumName}</div>
                      </div>
                    </div>
                    <span class="ovr-badge ${of.ovr >= 78 ? "ovr-high" : ""}">${of.ovr}</span>
                  </div>
                  <div style="display:flex; justify-content:space-between; font-size:11.5px; color:var(--text-secondary);">
                    <span>Bütçe: <strong style="color:var(--emerald);">${E.formatEuro(of.cash)}</strong></span>
                    <span>Kapasite: <strong>${(of.capacity || 20000).toLocaleString("tr-TR")}</strong></span>
                  </div>
                  <div style="font-size:11px; color:var(--text-muted);">${of.pitch}</div>
                  <button type="button" class="btn btn-primary btn-sm btn-block" data-accept-job="${idx}">✍️ ${of.clubName} Başkanlığını Kabul Et</button>
                </div>
              `).join("")}
            </div>
            ${!isSacked ? `<button id="btn-cancel-job-offers" class="btn btn-secondary btn-block">Mevcut Kulübümde Kal</button>` : ""}
          </div>
        </div>
      `;
    }

    if (activeModal.type === "settings") {
      const approval = E.getElectionApproval(state);
      const bInfo = getBuildInfo();
      const evo = state.autoEvo || { inflationIndex: 1.0, aiAdaptLevel: 0, totalProceduralEvents: 0, seasonLogs: [] };
      const adaptPlan = typeof E.getAdaptiveOpponentPlan === "function" ? E.getAdaptiveOpponentPlan(state, null) : { code: "neutral", note: "" };
      const lastAudit = (evo.seasonLogs || [])[0] || null;
      const adaptStatusLabel = adaptPlan.code === "surprised"
        ? "⚡ Rakipler diziliş değişikliğinize hazırlıksız!"
        : adaptPlan.code !== "neutral"
          ? `🎯 Rakipler son taktiğinizi çözdü (${adaptPlan.code.replace("anti_", "Anti-").toUpperCase()})`
          : "✅ Dengeli — rakipler standart maç analizinde";
      return `
        <div class="modal-backdrop" id="modal-close-bg">
          <div class="modal-sheet" onclick="event.stopPropagation()">
            <h3 style="margin:0 0 12px; font-size:17px;">⚙️ Performans, Ses, Kongre ve Öz-Evrim</h3>
            <div class="list-stack">
              <div class="player-row" style="cursor:default;">
                <div>
                  <div style="font-weight:700;">🔊 Stadyum & Maç Ses Motoru (v13)</div>
                  <div style="font-size:12px; color:var(--text-secondary);">Formant tribün uğultusu, bilyeli düdük, gol fanfarı, direk & yuhalama</div>
                </div>
                <button id="btn-toggle-sound" class="btn ${(state.soundMode || "all") !== "mute" ? "btn-gold" : "btn-secondary"} btn-sm">${(state.soundMode || "all") === "all" ? "Tümü 🔊" : state.soundMode === "sfx" ? "Efekt 🔔" : "Sessiz 🔇"}</button>
              </div>
              <div class="player-row" style="cursor:default;">
                <div>
                  <div style="font-weight:700;">🌿 Pil Dostu Eko Mod</div>
                  <div style="font-size:12px; color:var(--text-secondary);">Düşük kare hızı ile sıfır ısınma</div>
                </div>
                <button id="btn-toggle-eco" class="btn ${state.ecoMode ? "btn-gold" : "btn-secondary"} btn-sm">${state.ecoMode ? "Açık" : "Kapalı (60 FPS)"}</button>
              </div>
              <div class="player-row" style="cursor:default;">
                <div>
                  <div style="font-weight:700;">🗳️ Başkanlık Seçimi Kongresi</div>
                  <div style="font-size:12px; color:var(--text-secondary);">Mevcut Genel Kurul Desteği: <strong>%${approval}</strong></div>
                </div>
                <button id="btn-toggle-election" class="btn ${state.electionMode !== false ? "btn-gold" : "btn-secondary"} btn-sm">${state.electionMode !== false ? "3 Yılda Bir" : "Seçimsiz"}</button>
              </div>
              <div id="v15-autoevo-panel" style="background:rgba(16,185,129,0.08); border:1px solid rgba(52,211,153,0.28); border-radius:12px; padding:10px 12px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                  <div style="font-weight:800; font-size:12.5px; color:#a7f3d0;">🧠 Öz-Evrim & Denge Motoru (v15)</div>
                  <span style="font-size:10.5px; font-weight:700; color:#34d399; background:rgba(16,185,129,0.16); padding:2px 7px; border-radius:999px;">CANLI</span>
                </div>
                <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:6px; margin-bottom:6px;">
                  <div style="background:rgba(0,0,0,0.24); border-radius:8px; padding:6px; text-align:center;">
                    <div style="font-size:9.5px; color:#94a3b8;">PİYASA ENDEKSİ</div>
                    <div style="font-size:13px; font-weight:800; color:#facc15;">x${Number(evo.inflationIndex || 1).toFixed(2)}</div>
                  </div>
                  <div style="background:rgba(0,0,0,0.24); border-radius:8px; padding:6px; text-align:center;">
                    <div style="font-size:9.5px; color:#94a3b8;">RAKİP AI UYUMU</div>
                    <div style="font-size:13px; font-weight:800; color:#38bdf8;">Sv.${Number(evo.aiAdaptLevel || 0).toFixed(1)}/5</div>
                  </div>
                  <div style="background:rgba(0,0,0,0.24); border-radius:8px; padding:6px; text-align:center;">
                    <div style="font-size:9.5px; color:#94a3b8;">DİNAMİK HİKÂYE</div>
                    <div style="font-size:13px; font-weight:800; color:#34d399;">${evo.totalProceduralEvents || 0} Olay</div>
                  </div>
                </div>
                <div style="font-size:11px; color:#cbd5e1; line-height:1.35;">${adaptStatusLabel}</div>
                ${lastAudit ? `<div style="font-size:10.5px; color:#94a3b8; margin-top:4px; border-top:1px solid rgba(255,255,255,0.08); padding-top:4px;">Son Sezon Denetimi (${lastAudit.yearLabel}): ${lastAudit.note}</div>` : `<div style="font-size:10.5px; color:#94a3b8; margin-top:4px;">Sezon sonunda otomatik ekonomi & rekabet denetimi uygulanır.</div>`}
              </div>
              <div id="live-evolution-log-panel" style="background:rgba(250,204,21,0.07); border:1px solid rgba(250,204,21,0.28); border-radius:12px; padding:10px 12px;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px;">
                  <div style="font-weight:800; font-size:12.5px; color:#fde047;">🤖 Canlı Sürüm & Otonom Evrim Günlüğü</div>
                  <span style="font-size:10.5px; font-weight:800; color:#160f02; background:var(--gold); padding:2px 8px; border-radius:999px;">v${bInfo.version}</span>
                </div>
                <div style="font-size:11px; color:#e2e8f0; margin-bottom:6px;">
                  Son Güncelleme: <strong>${bInfo.updatedDateTr || bInfo.updatedDate}</strong> • Son Görev: <strong style="color:#34d399;">${bInfo.latestTaskId}</strong>${bInfo.totalEvolutions ? ` • Toplam ${bInfo.totalEvolutions} Evrim` : ""}
                </div>
                ${(bInfo.history || []).length ? `
                  <div style="display:flex; flex-direction:column; gap:4px; max-height:135px; overflow-y:auto;">
                    ${(bInfo.history || []).slice(0, 6).map((h) => `
                      <div style="font-size:10.5px; color:#cbd5e1; background:rgba(0,0,0,0.22); border-radius:7px; padding:5px 7px; line-height:1.32;">
                        <strong style="color:var(--gold);">${h.taskId}</strong> <span style="color:#94a3b8;">(${h.dateTr || h.date})</span> — ${h.summary}
                      </div>
                    `).join("")}
                  </div>
                ` : `<div style="font-size:10.5px; color:#94a3b8;">Her otonom güncellemede sürüm numarası ve geliştirme kaydı buraya otomatik eklenir.</div>`}
              </div>
              <button id="btn-open-feedback" class="btn btn-primary btn-block">💡 Özellik İste / Hata Bildir (Otonom Kuyruk)</button>
              <button id="btn-open-career-offers" class="btn btn-gold btn-block">🏛️ İstifa Et & Başka Kulüp Teklifleri Gör</button>
              <button id="btn-open-guide-settings" class="btn btn-secondary btn-block">💡 Danışman Rehberini Göster</button>
              <button id="btn-export-save" class="btn btn-secondary btn-block">💾 Kayıt Kodunu Kopyala</button>
              <button id="btn-new-career-menu" class="btn btn-danger btn-block">🔄 Ana Giriş Ekranı / Yeni Kariyer</button>
              <button id="btn-modal-close" class="btn btn-primary btn-block">Tamam</button>
            </div>
          </div>
        </div>
      `;
    }

    if (activeModal.type === "matchReport" && activeModal.data) {
      return `
        <div class="modal-backdrop" id="modal-close-bg">
          <div class="modal-sheet" onclick="event.stopPropagation()">
            ${renderFcMatchReportHTML(activeModal.data)}
            <button id="btn-modal-close" class="btn btn-primary btn-block" style="margin-top:11px;">Raporu Kapat</button>
          </div>
        </div>
      `;
    }

    if (activeModal.type === "skills") {
      const skills = window.GAME_DATA.chairmanSkills || [];
      const unlocked = state.unlockedSkills || [];
      const lv = state.chairmanLevel || 1;
      const xp = state.chairmanXp || 0;
      const xpNeed = lv * 100;
      const bp = state.chairmanSkillPoints || 0;
      const branches = [
        { id: "transfer", title: "🤝 Transfer Sihirbazı" },
        { id: "finance", title: "💰 Finans Dehası" },
        { id: "academy", title: "🌱 Altyapı Mimarı" },
        { id: "media", title: "🎙️ Medya & Kongre Ustası" }
      ];
      return `
        <div class="modal-backdrop" id="modal-close-bg">
          <div class="modal-sheet" onclick="event.stopPropagation()">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
              <div>
                <h3 style="margin:0; font-size:17px;">👑 Başkan Beceri Ağacı</h3>
                <div style="font-size:11.5px; color:var(--text-secondary);">${state.chairmanName} • Seviye ${lv} (${xp}/${xpNeed} XP)</div>
              </div>
              <span class="badge-chip chip-gold" style="font-size:12px;">${bp} BP</span>
            </div>
            <div class="meter-track" style="margin-bottom:10px; height:6px;">
              <div class="meter-fill" style="width:${Math.min(100, Math.round((xp / Math.max(1, xpNeed)) * 100))}%; background:var(--gold);"></div>
            </div>
            <div class="list-stack" style="gap:9px; margin-bottom:11px;">
              ${branches.map((br) => {
                const items = skills.filter((s) => s.branch === br.id);
                return `
                  <div>
                    <div style="font-size:11.5px; font-weight:800; color:var(--gold); margin-bottom:5px;">${br.title}</div>
                    <div class="skill-tree-grid">
                      ${items.map((sk) => {
                        const isDone = unlocked.includes(sk.id);
                        const reqMet = !sk.req || unlocked.includes(sk.req);
                        const canBuy = !isDone && reqMet && bp >= sk.cost;
                        return `
                          <button type="button" class="skill-node-card ${isDone ? "unlocked" : ""}" data-unlock-skill="${sk.id}" ${isDone || !canBuy ? "disabled" : ""} style="opacity:${isDone || reqMet ? 1 : 0.45}; cursor:${canBuy ? "pointer" : "default"};">
                            <div style="display:flex; justify-content:space-between; align-items:center;">
                              <span style="font-size:15px;">${sk.icon}</span>
                              <span class="badge-chip ${isDone ? "chip-green" : "chip-gold"}" style="font-size:9px; padding:1px 5px;">${isDone ? "AÇIK ✓" : `${sk.cost} BP`}</span>
                            </div>
                            <strong style="font-size:11px; color:#fff; line-height:1.2;">${sk.name}</strong>
                            <span style="font-size:9.5px; color:var(--text-secondary); line-height:1.25;">${sk.desc}</span>
                          </button>
                        `;
                      }).join("")}
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
            <button id="btn-modal-close" class="btn btn-primary btn-block">Kapat</button>
          </div>
        </div>
      `;
    }

    if (activeModal.type === "museum") {
      const museum = state.trophyMuseum || [];
      const legacyTrophies = state.trophies || [];
      const displayTrophies = museum.length ? museum : legacyTrophies.map((t) => ({ type: "league", title: t.title, seasonLabel: `${t.year}/${String((t.year || 2026) + 1).slice(-2)}`, clubName: userClub.name, scoreText: "Şampiyon" }));
      const galas = state.worldAwardsHistory || [];
      const latestGala = galas[0] || null;
      const trophySvg = (type) => {
        const col = (type === "ucl" || type === "libertadores") ? "#facc15" : (type === "cup") ? "#38bdf8" : "#f59e0b";
        return `<svg width="36" height="36" viewBox="0 0 64 64" fill="none"><path d="M20 12h24v14c0 9-5 15-12 16-7-1-12-7-12-16V12Z" fill="${col}" stroke="#fef08a" stroke-width="2.5"/><path d="M20 16h-7c0 10 4 14 9 15M44 16h7c0 10-4 14-9 15" stroke="${col}" stroke-width="3" stroke-linecap="round"/><rect x="28" y="41" width="8" height="9" fill="${col}"/><rect x="19" y="50" width="26" height="6" rx="2" fill="#1e293b" stroke="${col}" stroke-width="2"/></svg>`;
      };
      return `
        <div class="modal-backdrop" id="modal-close-bg">
          <div class="modal-sheet" onclick="event.stopPropagation()">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:9px;">
              <div>
                <h3 style="margin:0; font-size:17px;">🏆 Kupa Müzesi & Ballon d'Or</h3>
                <div style="font-size:11.5px; color:var(--text-secondary);">${userClub.name} • Başkan ${state.chairmanName}</div>
              </div>
              <span class="badge-chip chip-gold">${displayTrophies.length} Kupa</span>
            </div>

            <div style="font-size:11.5px; font-weight:800; color:var(--gold); margin-bottom:6px; text-transform:uppercase;">🏛️ 3D Kupa Vitrini</div>
            ${displayTrophies.length ? `
              <div class="trophy-shelf-grid" style="margin-bottom:12px;">
                ${displayTrophies.slice(0, 8).map((tr) => `
                  <div class="trophy-case-card">
                    ${trophySvg(tr.type)}
                    <strong style="font-size:11.5px; color:#fff; line-height:1.25;">${tr.title}</strong>
                    <span style="font-size:10px; color:var(--gold); font-weight:700;">${tr.seasonLabel || ""}</span>
                    ${tr.scoreText ? `<span style="font-size:10px; color:var(--text-secondary);">${tr.scoreText}</span>` : ""}
                  </div>
                `).join("")}
              </div>
            ` : `
              <div class="surface-card" style="text-align:center; padding:12px; margin-bottom:12px; font-size:12px; color:var(--text-secondary);">
                Henüz vitrininizde kupa yok. Lig, Ulusal Kupa, UEFA veya CONMEBOL şampiyonluğu kazandığınızda burada sergilenecek ve 3D Kupa Seremonisi açılacak!
              </div>
            `}

            <div style="font-size:11.5px; font-weight:800; color:var(--gold); margin-bottom:6px; text-transform:uppercase;">✨ 10 Dünya Ligi — Ballon d'Or Ödül Gecesi</div>
            ${latestGala ? `
              <div class="surface-card tabular" style="margin-bottom:11px; display:flex; flex-direction:column; gap:5px; font-size:12px; border-color:rgba(244,196,48,0.38);">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong style="color:var(--gold);">🏆 ALTIN TOP (${latestGala.seasonLabel})</strong>
                  <span class="badge-chip chip-gold">${latestGala.ballonDor.ovr} OVR</span>
                </div>
                <div style="font-size:14px; font-weight:800; color:${latestGala.ballonDor.isUser ? "var(--emerald)" : "#fff"};">${latestGala.ballonDor.name} <span style="font-size:11.5px; color:var(--text-secondary); font-weight:600;">(${latestGala.ballonDor.club})</span></div>
                <div style="font-size:11px; color:var(--text-secondary);">Podyum: ${(latestGala.ballonPodium || []).map((x, idx) => `${idx + 1}. ${x.name}`).join(" • ")}</div>
                <div style="padding-top:5px; border-top:1px solid var(--border-hairline); display:flex; flex-direction:column; gap:3px; font-size:11.5px;">
                  <div>👟 <strong>Altın Ayakkabı:</strong> ${latestGala.worldGoldenBoot.name} (${latestGala.worldGoldenBoot.goals} Gol • ${latestGala.worldGoldenBoot.club})</div>
                  <div>🌟 <strong>Golden Boy:</strong> ${latestGala.goldenBoy.name} (${latestGala.goldenBoy.club})</div>
                  <div>👑 <strong>Dünya Yılın Başkanı:</strong> ${latestGala.worldChairman.name} (${latestGala.worldChairman.club})</div>
                </div>
              </div>
            ` : `
              <div class="surface-card" style="padding:10px; margin-bottom:11px; font-size:12px; color:var(--text-secondary);">
                İlk sezon tamamlandığında 10 dünya ligindeki tüm süperstarlar (Mbappé, Yamal, Haaland, Vinícius ve kendi yıldızlarınız) Ballon d'Or gecesinde yarışacak!
              </div>
            `}
            <button id="btn-modal-close" class="btn btn-primary btn-block">Kapat</button>
          </div>
        </div>
      `;
    }

    if (activeModal.type === "deadlineDay") {
      const desk = state.deadlineDayDesk;
      if (!desk) return "";
      const hDisp = desk.closed ? "23:59" : `${String(desk.hour).padStart(2, "0")}:00`;
      const remHrs = Math.max(0, 24 - desk.hour);
      const pct = Math.min(100, Math.round(((desk.hour - 12) / 12) * 100));
      return `
        <div class="modal-backdrop" id="modal-close-bg">
          <div class="modal-sheet" onclick="event.stopPropagation()">
            <div class="deadline-clock-box tabular">
              <div>
                <span class="badge-chip chip-red" style="font-size:9.5px;">CANLI YAYIN • SON GÜN</span>
                <div style="font-size:13px; font-weight:800; color:#fff; margin-top:4px;">Transfer Tescil Masası</div>
                <div style="font-size:11px; color:#cbd5e1;">${desk.closed ? "Tescil sistemi kapandı!" : `Kapanışa ${remHrs} saat kaldı • Kasa: ${E.formatEuro(state.cash)}`}</div>
              </div>
              <div class="deadline-clock-digits">${hDisp}</div>
            </div>
            <div class="meter-track" style="margin-bottom:10px; height:5px;">
              <div class="meter-fill" style="width:${pct}%; background:${pct >= 75 ? "var(--crimson)" : "var(--gold)"};"></div>
            </div>

            <div style="font-size:11px; font-weight:800; color:var(--gold); margin-bottom:6px; text-transform:uppercase;">⚡ SON DAKİKA PANİK İNDİRİMLERİ</div>
            <div class="list-stack" style="gap:6px; margin-bottom:10px;">
              ${(desk.deals || []).map((d) => {
                const p = d.player;
                return `
                  <div class="player-row tabular" style="cursor:default; opacity:${d.gone || d.claimed ? 0.55 : 1};">
                    <div style="min-width:0;">
                      <div style="font-weight:800; font-size:12.5px;">
                        <span class="pos-tag pos-${p.pos}" style="margin-right:4px;">${p.pos}</span>${p.name} (${p.ovr})
                        <span class="badge-chip chip-red" style="font-size:9.5px; padding:1px 5px;">-%${d.discountPct}</span>
                      </div>
                      <div style="font-size:10.5px; color:var(--text-secondary); margin-top:2px;">
                        ${p.sellerClub} • Piyasa ${E.formatEuro(p.value)} → <strong style="color:var(--gold);">${E.formatEuro(d.flashPrice)}</strong>
                      </div>
                    </div>
                    ${d.claimed
                      ? `<span class="badge-chip chip-green">İMZALANDI ✓</span>`
                      : d.gone
                        ? `<span class="badge-chip chip-red">KAÇIRILDI</span>`
                        : `<button type="button" class="btn btn-gold btn-sm" data-dd-buy="${d.id}" ${desk.closed || state.cash < d.flashPrice ? "disabled" : ""}>Bitir</button>`
                    }
                  </div>
                `;
              }).join("")}
            </div>

            <div class="surface-card" style="padding:8px 10px; margin-bottom:10px; max-height:110px; overflow-y:auto;">
              <div style="font-size:10.5px; font-weight:800; color:#fca5a5; margin-bottom:4px;">📡 CANLI SON DAKİKA AKIŞI</div>
              ${(desk.ticker || []).map((line) => `<div style="font-size:11px; color:#e2e8f0; padding:2px 0; border-bottom:1px solid rgba(255,255,255,0.06);">${line}</div>`).join("")}
            </div>

            <div style="display:grid; grid-template-columns:1fr auto; gap:8px;">
              <button id="btn-dd-advance" type="button" class="btn btn-primary" ${desk.closed ? "disabled" : ""}>
                ${desk.closed ? "🔒 Tescil Kapandı" : "⏩ +2 Saat İlerlet (Yeni Fırsatlar)"}
              </button>
              <button id="btn-modal-close" class="btn btn-secondary">Masadan Çık</button>
            </div>
          </div>
        </div>
      `;
    }

    return "";
  }

  /* ========================================================================
     ETKİLEŞİM BAĞLANTILARI
     ======================================================================== */
  function openSocialHubModal(filter = "all") {
    resetDaySpamGuard();
    SFX?.playClick?.();
    E.markNewspaperRead(state);
    activeModal = { type: "socialHub", filter: filter || "all" };
    renderApp();
  }

  function openNewspaperModal() {
    openSocialHubModal("all");
  }

  function bindGlobalEvents() {
    rootEl.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.onclick = () => {
        if (stadiumController) stadiumCamMemory = stadiumController.getState();
        activeTab = btn.dataset.nav;
        swapModePlayerId = null;
        window.scrollTo(0, 0);
        renderApp();
      };
    });

    document.getElementById("btn-open-newspaper")?.addEventListener("click", openNewspaperModal);

    // Tek Günlük İlerletme + Engelleyici Kontrolü + 0.7 sn Aralıkla Art Arda 10 Basışta 10 sn Bekleme Koruması
    rootEl.querySelectorAll("[data-day-advance]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const clickAt = Date.now();

        // 1) 10 saniyelik hızlı basma koruması aktif mi?
        const rem = getCooldownRemainingSec();
        if (rem > 0) {
          showToast(`Yönetim Kurulu Uyarısı: Art arda hızlı gün geçişi kısıtlandı (${rem} sn).`);
          renderApp();
          return;
        }

        // 2) Çözülmemiş zorunlu olay / teklif / maç günü / kongre var mı?
        const blocker = E.getDayAdvanceBlocker(state);
        if (blocker.blocked) {
          showToast(`${blocker.title} — ${blocker.detail}`);
          renderApp();
          return;
        }

        // 3) Tek gün ilerlet (hızlı gün atlama tamamen kaldırıldı)
        const res = E.stepOneDay(state);
        if (!res.ok) {
          showToast(res.msg || "Mevcut gündem çözülmeden yeni güne geçilemez.");
          renderApp();
          return;
        }

        // 4) Tuşa ≤ 0.7 sn aralıkla art arda 10 kez basılınca 10 saniyelik bekleme kilidi açılır
        if (lastDayClickAt > 0 && (clickAt - lastDayClickAt) <= RAPID_CLICK_WINDOW_MS) {
          rapidDayClickCount += 1;
        } else {
          rapidDayClickCount = 1;
        }
        lastDayClickAt = clickAt;

        const cal = E.getCalendarDate(state);
        let msg = `${cal.fullDate} (${cal.dayBadge})`;
        if (res.hasMatchToday) {
          resetDaySpamGuard();
          msg += " — Maç günü geldi.";
        } else if (res.hasEvent) {
          resetDaySpamGuard();
          msg += " — Yönetim Kurulu kararı bekleniyor.";
        } else if (res.gotOffer) {
          resetDaySpamGuard();
          msg += " — Futbolcunuza resmi transfer teklifi ulaştı.";
        } else {
          if (res.isDeadlineDay) msg += " — Transfer tescil döneminin son günü.";
          else if (res.windowChanged) msg += res.winStatus?.isOpen ? " — Transfer tescil dönemi açıldı." : " — Transfer tescil dönemi kapandı.";

          if (rapidDayClickCount >= RAPID_CLICK_LIMIT && !res.seasonSummary) {
            dayCooldownUntil = Date.now() + DAY_COOLDOWN_MS;
            resetDaySpamGuard();
            startCooldownCountdown();
            msg = `${cal.fullDate} — 0.7 sn aralıkla 10 kez hızlı basıldı. Kulüp işlerini değerlendirmeniz için 10 sn bekleme başlatıldı.`;
          }
        }

        showToast(msg);
        if (res.seasonSummary) {
          resetDaySpamGuard();
          activeModal = { type: "seasonEnd", data: res.seasonSummary };
        }
        renderApp();
      };
    });

    // Engelleyici kısayol butonu (ör. bekleyen teklife doğrudan git)
    rootEl.querySelectorAll("[data-jump-blocker]").forEach((btn) => {
      btn.onclick = () => {
        const blocker = E.getDayAdvanceBlocker(state);
        if (blocker.targetTab) activeTab = blocker.targetTab;
        if (blocker.targetSubTab && blocker.targetTab === "transfers") subTab.transfers = blocker.targetSubTab;
        renderApp();
      };
    });

    // İzleme Listesi (Shortlist) Yıldızı
    rootEl.querySelectorAll("[data-shortlist-toggle]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        resetDaySpamGuard();
        const res = E.toggleShortlistPlayer(state, btn.dataset.shortlistToggle);
        showToast(res.msg);
        renderApp();
      };
    });
    document.getElementById("btn-replay-guide")?.addEventListener("click", () => { activeModal = { type: "onboarding", stepIdx: 0 }; renderApp(); });
    document.getElementById("btn-open-settings")?.addEventListener("click", () => { activeModal = { type: "settings" }; renderApp(); });
    document.getElementById("btn-header-feedback")?.addEventListener("click", () => { openPlayerFeedbackDialog(state); });
    document.getElementById("btn-open-feedback")?.addEventListener("click", () => { openPlayerFeedbackDialog(state); });
    document.getElementById("btn-open-guide-settings")?.addEventListener("click", () => { activeModal = { type: "onboarding", stepIdx: 0 }; renderApp(); });
    document.getElementById("btn-open-social-hub")?.addEventListener("click", () => {
      openSocialHubModal("all");
    });
    const socModalEl = document.getElementById("social-hub-modal");
    if (socModalEl) {
      bindSocialHubModalEvents(socModalEl);
    }
    rootEl.querySelectorAll("[data-social-like]").forEach((btn) => {
      if (btn.closest("#social-hub-modal")) return;
      btn.onclick = () => {
        resetDaySpamGuard();
        SFX?.playClick?.();
        const res = E.likeSocialPost(state, btn.dataset.socialLike);
        if (res.ok) {
          btn.classList.toggle("liked", Boolean(res.liked));
          btn.textContent = `${res.liked ? "❤️" : "🤍"} ${(res.likes || 0).toLocaleString("tr-TR")}`;
        }
        if (res.msg) showToast(res.msg);
      };
    });

    document.getElementById("modal-close-bg")?.addEventListener("click", () => {
      if ((state.pendingElection && activeModal?.type === "election") || (activeModal?.type === "jobOffers" && activeModal?.data?.reason === "sacked")) {
        return;
      }
      if (activeModal?.type === "jobOffers") {
        state.pendingJobCrisis = null;
        E.saveGame(state);
      }
      activeModal = null;
      renderApp();
    });
    document.getElementById("btn-modal-close")?.addEventListener("click", () => { activeModal = null; renderApp(); });

    document.getElementById("btn-ob-skip")?.addEventListener("click", () => { state.tutorialDone = true; E.saveGame(state); activeModal = null; renderApp(); });
    document.getElementById("btn-ob-prev")?.addEventListener("click", () => { activeModal.stepIdx = Math.max(0, (activeModal.stepIdx || 0) - 1); renderApp(); });
    document.getElementById("btn-ob-next")?.addEventListener("click", () => {
      const total = window.GAME_DATA.onboardingSteps.length;
      if ((activeModal.stepIdx || 0) >= total - 1) {
        state.tutorialDone = true; E.saveGame(state); activeModal = null;
        showToast("Göreve hazırsınız, Sayın Başkan.");
      } else activeModal.stepIdx = (activeModal.stepIdx || 0) + 1;
      renderApp();
    });

    document.getElementById("btn-toggle-sound")?.addEventListener("click", () => {
      const order = ["all", "sfx", "mute"];
      const cur = state.soundMode || (state.soundEnabled === false ? "mute" : "all");
      const next = order[(order.indexOf(cur) + 1) % order.length];
      state.soundMode = next;
      state.soundEnabled = next !== "mute";
      SFX?.setMode(next);
      if (next !== "mute") SFX?.playClick();
      E.saveGame(state);
      renderApp();
    });
    document.getElementById("btn-open-career-offers")?.addEventListener("click", () => {
      resetDaySpamGuard();
      SFX?.playClick();
      activeModal = {
        type: "jobOffers",
        data: {
          reason: "resigned",
          approval: E.getElectionApproval(state),
          clubName: state.clubs[state.userClubId]?.name || "Kulüp",
          offers: E.generateChairmanJobOffers(state, "voluntary")
        }
      };
      renderApp();
    });
    document.getElementById("btn-open-season-offers")?.addEventListener("click", () => {
      const offers = activeModal?.data?.careerOffers || E.generateChairmanJobOffers(state, "voluntary");
      SFX?.playClick();
      activeModal = {
        type: "jobOffers",
        data: {
          reason: "voluntary",
          approval: E.getElectionApproval(state),
          clubName: state.clubs[state.userClubId]?.name || "Kulüp",
          offers
        }
      };
      renderApp();
    });
    document.getElementById("btn-cancel-job-offers")?.addEventListener("click", () => {
      state.pendingJobCrisis = null;
      E.saveGame(state);
      activeModal = null;
      renderApp();
    });
    document.querySelectorAll("[data-accept-job]").forEach((btn) => {
      btn.onclick = () => {
        const offer = activeModal?.data?.offers?.[Number(btn.dataset.acceptJob)];
        if (!offer) return;
        resetDaySpamGuard();
        const res = E.acceptChairmanJobOffer(state, offer);
        if (res.ok && res.newState) {
          state = res.newState;
          activeModal = null;
          activeTab = "home";
          selectedDivIdx = Math.max(0, state.divisions.findIndex((d) => d.clubIds.includes(state.userClubId)));
          SFX?.playTransferStamp();
          showToast(res.msg);
          renderApp();
        }
      };
    });
    document.querySelectorAll("[data-press-opt]").forEach((btn) => {
      btn.onclick = () => {
        if (activeModal?.type !== "press" || !activeModal.data) return;
        SFX?.playClick();
        E.answerPressQuestion(state, activeModal.data, Number(btn.dataset.pressOpt));
        renderApp();
      };
    });

    document.getElementById("btn-toggle-eco")?.addEventListener("click", () => { state.ecoMode = !state.ecoMode; E.saveGame(state); renderApp(); });
    document.getElementById("btn-toggle-election")?.addEventListener("click", () => { state.electionMode = state.electionMode === false; E.saveGame(state); renderApp(); });
    document.getElementById("btn-export-save")?.addEventListener("click", () => { navigator.clipboard?.writeText(JSON.stringify(state)); showToast("Kayıt verisi panoya kopyalandı."); });
    document.getElementById("btn-new-career-menu")?.addEventListener("click", () => { activeModal = null; setupForm.step = "welcome"; renderNewCareerScreen(); });

    // 3 Turlu Bütçeli Başkanlık Seçimi Etkileşimleri
    document.querySelectorAll("[data-camp-round]").forEach((btn) => {
      btn.onclick = () => {
        resetDaySpamGuard();
        const res = E.runElectionCampaignRound(state, btn.dataset.campRound);
        if (!res.ok) showToast(res.msg);
        renderApp();
      };
    });

    document.getElementById("btn-elec-finish-win")?.addEventListener("click", () => {
      resetDaySpamGuard();
      const res = E.concludeElectionResult(state, "continue");
      activeModal = null;
      showToast(res.msg);
      renderApp();
    });

    document.querySelectorAll("[data-elec-lost]").forEach((btn) => {
      btn.onclick = () => {
        resetDaySpamGuard();
        const res = E.concludeElectionResult(state, btn.dataset.elecLost);
        activeModal = null;
        selectedDivIdx = Math.max(0, state.divisions.findIndex((d) => d.clubIds.includes(state.userClubId)));
        showToast(res.msg);
        renderApp();
      };
    });

    // Personel Atama Modal Butonları
    document.querySelectorAll("[data-hire-mgr]").forEach((btn) => {
      btn.onclick = () => {
        resetDaySpamGuard();
        const cand = state.managerCandidates.find((c) => c.id === btn.dataset.hireMgr);
        if (!cand) return;
        const sev = state.manager.wage * 10;
        if (state.cash < sev) { showToast(`Sözleşme fesih bedeli için ${E.formatEuro(sev)} gerekiyor.`); return; }
        state.cash -= sev;
        state.manager = cand;
        state.managerCandidates = state.managerCandidates.filter((c) => c.id !== cand.id);
        E.saveGame(state);
        activeModal = null;
        showToast(`Teknik Direktör ${cand.name} göreve başladı.`);
        renderApp();
      };
    });

    document.querySelectorAll("[data-hire-spec]").forEach((btn) => {
      btn.onclick = () => {
        resetDaySpamGuard();
        const res = E.hireSpecialist(state, btn.dataset.role, btn.dataset.hireSpec);
        showToast(res.msg);
        if (res.ok) activeModal = null;
        renderApp();
      };
    });

    // Oyuncu İletişim & Sözleşme Eylemleri
    document.querySelectorAll("[data-talk]").forEach((btn) => {
      btn.onclick = () => { resetDaySpamGuard(); showToast(E.talkToPlayer(state, activeModal.playerId, btn.dataset.talk).msg); renderApp(); };
    });

    document.querySelectorAll("[data-tlist]").forEach((btn) => {
      btn.onclick = () => { resetDaySpamGuard(); showToast(E.togglePlayerTransferList(state, activeModal.playerId, btn.dataset.tlist).msg); renderApp(); };
    });

    document.getElementById("btn-unlist-player")?.addEventListener("click", () => {
      resetDaySpamGuard();
      const p = state.squad.find((x) => x.id === activeModal.playerId);
      if (p) { showToast(E.togglePlayerTransferList(state, p.id, p.askingType).msg); renderApp(); }
    });

    document.getElementById("btn-exercise-buyopt")?.addEventListener("click", () => {
      resetDaySpamGuard();
      const res = E.exerciseLoanBuyOption(state, activeModal.playerId);
      showToast(res.msg);
      renderApp();
    });

    document.querySelectorAll("[data-renew-rel]").forEach((btn) => {
      btn.onclick = () => {
        activeModal.renewRelMult = Number(btn.dataset.renewRel);
        renderApp();
      };
    });

    document.getElementById("btn-start-swap")?.addEventListener("click", () => {
      resetDaySpamGuard();
      swapModePlayerId = activeModal.playerId;
      activeModal = null; activeTab = "squad"; subTab.squad = "pitch";
      renderApp();
    });

    document.getElementById("btn-renew-player")?.addEventListener("click", () => {
      resetDaySpamGuard();
      const res = E.renewPlayerContract(state, activeModal.playerId, {
        addYears: 2,
        releaseMult: activeModal.renewRelMult || 0
      });
      showToast(res.msg);
      renderApp();
    });

    document.getElementById("btn-loan-out-player")?.addEventListener("click", () => {
      resetDaySpamGuard();
      const res = E.loanOutPlayer(state, activeModal.playerId, false);
      showToast(res.msg);
      if (res.ok) activeModal = null;
      renderApp();
    });

    document.getElementById("btn-loan-out-pilot")?.addEventListener("click", () => {
      resetDaySpamGuard();
      const res = E.loanOutPlayer(state, activeModal.playerId, true);
      showToast(res.msg);
      if (res.ok) activeModal = null;
      renderApp();
    });

    document.getElementById("btn-release-player")?.addEventListener("click", () => {
      resetDaySpamGuard();
      const res = E.releasePlayerWithSeverance(state, activeModal.playerId);
      showToast(res.msg);
      if (res.ok) activeModal = null;
      renderApp();
    });

    // v14 Başkan Beceri Ağacı Kilit Açma
    document.querySelectorAll("[data-unlock-skill]").forEach((btn) => {
      btn.onclick = () => {
        resetDaySpamGuard();
        const res = E.unlockChairmanSkill(state, btn.dataset.unlockSkill);
        if (res.ok) SFX?.playSkillUnlock?.();
        showToast(res.msg);
        renderApp();
      };
    });

    // v14 Son Gün Canlı Saat Masası Kontrolleri
    document.getElementById("btn-dd-advance")?.addEventListener("click", () => {
      resetDaySpamGuard();
      SFX?.playDeadlineTick?.();
      E.advanceDeadlineHour(state);
      renderApp();
    });
    document.querySelectorAll("[data-dd-buy]").forEach((btn) => {
      btn.onclick = () => {
        resetDaySpamGuard();
        const res = E.acceptDeadlineDeal(state, btn.dataset.ddBuy);
        if (res.ok) SFX?.playTransferStamp?.();
        showToast(res.msg);
        renderApp();
      };
    });

    // 2 Aşamalı Transfer Pazarlığı Kontrolleri
    if (activeModal && activeModal.type === "negotiate") {
      const rngFee = document.getElementById("rng-fee");
      const rngInst = document.getElementById("rng-inst");
      const rngSellOn = document.getElementById("rng-sellon");
      const rngWage = document.getElementById("rng-wage");
      const rngSignBonus = document.getElementById("rng-sign-bonus");

      document.querySelectorAll("[data-deal-mode]").forEach((btn) => {
        btn.onclick = () => {
          const mode = btn.dataset.dealMode;
          const p = activeModal.player;
          activeModal.dealMode = mode;
          activeModal.counterClub = null;
          activeModal.feedback = "";
          if (mode === "loan_opt" || mode === "loan_mand") {
            activeModal.swapPlayerId = "";
            activeModal.installmentWeeks = 0;
            activeModal.installmentTotal = 0;
            activeModal.loanBuyOption = true;
            activeModal.offerFee = Math.max(50000, Math.round((p.value * (mode === "loan_mand" ? 0.08 : 0.12)) / 10000) * 10000);
          } else {
            activeModal.offerFee = Math.round(((p.askingPrice || p.value) * 0.92) / 5000) * 5000;
          }
          renderApp();
        };
      });

      document.getElementById("sel-swap-player")?.addEventListener("change", (e) => {
        activeModal.swapPlayerId = e.target.value || "";
        const sp = (state.squad || []).find((x) => x.id === activeModal.swapPlayerId);
        const baseAsk = activeModal.player.askingPrice || activeModal.player.value;
        if (sp) {
          const credit = Math.round((sp.value || 0) * 0.92);
          activeModal.offerFee = Math.max(0, Math.round(((baseAsk - credit) * 0.95) / 5000) * 5000);
        } else {
          activeModal.offerFee = Math.round((baseAsk * 0.92) / 5000) * 5000;
        }
        activeModal.counterClub = null;
        renderApp();
      });

      document.getElementById("btn-match-hijack")?.addEventListener("click", () => {
        if (!activeModal.hijackRival) return;
        const sp = (state.squad || []).find((x) => x.id === activeModal.swapPlayerId);
        const credit = sp ? Math.round((sp.value || 0) * 0.92) : 0;
        activeModal.offerFee = Math.max(0, Math.ceil((activeModal.hijackRival.bidEuro - credit) / 5000) * 5000);
        activeModal.feedback = "⚔️ Rakip başkanın teklifini eşitlediniz! Resmi teklifi sunarak çalımı boşa çıkarın.";
        renderApp();
      });

      rngFee?.addEventListener("input", () => {
        activeModal.offerFee = Number(rngFee.value);
        document.getElementById("lbl-offer-fee").textContent = E.formatEuro(activeModal.offerFee);
      });
      rngInst?.addEventListener("input", () => {
        activeModal.installmentTotal = Number(rngInst.value);
        const perWk = Math.round(activeModal.installmentTotal / Math.max(1, activeModal.installmentWeeks));
        document.getElementById("lbl-inst-tot").textContent = `${E.formatEuro(activeModal.installmentTotal)} (${E.formatEuro(perWk)}/hft)`;
      });
      rngSellOn?.addEventListener("input", () => {
        activeModal.sellOn = Number(rngSellOn.value);
        document.getElementById("lbl-sellon").textContent = `%${activeModal.sellOn}`;
      });
      const refreshStage2CommissionLabels = () => {
        const p = activeModal?.player;
        if (!p) return;
        const isFree = p.transferStatus === "free";
        const agreedTerms = activeModal.agreedClubTerms || { upfront: 0, instTotal: 0, swapCredit: 0, dealMode: activeModal.dealMode };
        const isLoan = Boolean(
          agreedTerms.isLoan ||
          agreedTerms.dealMode === "loan_opt" ||
          agreedTerms.dealMode === "loan_mand" ||
          activeModal.dealMode === "loan_opt" ||
          activeModal.dealMode === "loan_mand" ||
          (!activeModal.dealMode && p.transferStatus === "loan")
        );
        const comm = E.calcAgentCommission(state, p, {
          isFree,
          isLoan,
          dealMode: agreedTerms.dealMode || activeModal.dealMode,
          upfront: agreedTerms.upfront || 0,
          instTotal: agreedTerms.instTotal || 0,
          swapCredit: agreedTerms.swapCredit || 0,
          offerWage: activeModal.offerWage,
          contractYears: activeModal.contractYears,
          signingBonusOffer: isLoan ? 0 : activeModal.signingBonusOffer
        });
        const totalCash = (agreedTerms.upfront || 0) + (isLoan ? 0 : (activeModal.signingBonusOffer || 0)) + comm.fee;
        const commEl = document.getElementById("lbl-agent-comm");
        const totEl = document.getElementById("lbl-stage2-total-cash");
        if (commEl) commEl.textContent = E.formatEuro(comm.fee);
        if (totEl) {
          totEl.textContent = E.formatEuro(totalCash);
          totEl.style.color = state.cash >= totalCash ? "var(--emerald)" : "var(--crimson)";
        }
      };

      rngWage?.addEventListener("input", () => {
        activeModal.offerWage = Number(rngWage.value);
        document.getElementById("lbl-offer-wage").textContent = `${E.formatEuro(activeModal.offerWage)}/hft`;
        refreshStage2CommissionLabels();
      });
      rngSignBonus?.addEventListener("input", () => {
        activeModal.signingBonusOffer = Number(rngSignBonus.value);
        document.getElementById("lbl-sign-bonus").textContent = E.formatEuro(activeModal.signingBonusOffer);
        refreshStage2CommissionLabels();
      });

      document.querySelectorAll("[data-inst-wks]").forEach((btn) => {
        btn.onclick = () => {
          const wks = Number(btn.dataset.instWks);
          const baseAsk = activeModal.player.askingPrice || 100000;
          activeModal.installmentWeeks = wks;
          if (wks > 0) {
            activeModal.offerFee = Math.round((baseAsk * 0.45) / 5000) * 5000;
            activeModal.installmentTotal = Math.round((baseAsk * 0.55) / 5000) * 5000;
          } else {
            activeModal.offerFee = Math.round((baseAsk * 0.92) / 5000) * 5000;
            activeModal.installmentTotal = 0;
          }
          activeModal.counterClub = null;
          activeModal.feedback = "";
          renderApp();
        };
      });

      document.getElementById("sel-perf-bonus")?.addEventListener("change", (e) => {
        activeModal.perfBonus = Number(e.target.value);
      });
      document.getElementById("btn-toggle-buyopt")?.addEventListener("click", () => {
        activeModal.loanBuyOption = !activeModal.loanBuyOption;
        renderApp();
      });

      document.getElementById("btn-match-club-counter")?.addEventListener("click", () => {
        if (!activeModal.counterClub) return;
        activeModal.offerFee = activeModal.counterClub.offerFee;
        activeModal.counterClub = null;
        activeModal.feedback = "Karşı kulübün talep ettiği peşinat masaya işlendi. Teklifi iletebilirsiniz.";
        renderApp();
      });

      document.getElementById("btn-submit-club-stage1")?.addEventListener("click", () => {
        resetDaySpamGuard();
        const res = E.submitClubOfferStage1(state, activeModal);
        if (res.clubAccepted) {
          SFX?.playClick();
          activeModal.feedback = "";
          activeModal.counterClub = null;
          showToast(res.msg);
          renderApp();
        } else {
          if (res.hijacked) SFX?.playTension?.();
          activeModal.clubPatience = res.clubPatience ?? activeModal.clubPatience;
          activeModal.feedback = res.feedback || "";
          activeModal.counterClub = res.counterClub || null;
          renderApp();
        }
      });

      // Aşama 2 Kontrolleri (Kadro Rolü, Süre, Serbest Kalma, İmza)
      document.querySelectorAll("[data-pick-role]").forEach((card) => {
        card.onclick = () => {
          activeModal.squadRole = card.dataset.pickRole;
          activeModal.feedback = "";
          renderApp();
        };
      });

      document.getElementById("sel-c-years")?.addEventListener("change", (e) => {
        activeModal.contractYears = Number(e.target.value);
        refreshStage2CommissionLabels();
      });
      document.getElementById("sel-c-rel")?.addEventListener("change", (e) => {
        activeModal.releaseClauseMult = Number(e.target.value);
      });

      document.getElementById("btn-match-player-counter")?.addEventListener("click", () => {
        if (!activeModal.counterPlayer) return;
        activeModal.offerWage = activeModal.counterPlayer.offerWage;
        if (activeModal.counterPlayer.signingBonusOffer != null) {
          activeModal.signingBonusOffer = activeModal.counterPlayer.signingBonusOffer;
        }
        if (activeModal.counterPlayer.suggestedRole) {
          activeModal.squadRole = activeModal.counterPlayer.suggestedRole;
        }
        activeModal.counterPlayer = null;
        activeModal.feedback = "Oyuncu ve menajerinin talepleri sözleşmeye işlendi. İmzayı tamamlayabilirsiniz.";
        renderApp();
      });

      document.getElementById("btn-submit-player-stage2")?.addEventListener("click", () => {
        resetDaySpamGuard();
        const res = E.submitPlayerContractStage2(state, activeModal);
        if (res.accepted) {
          if (res.airportWelcome) SFX?.playTrophyFanfare?.();
          else SFX?.playTransferStamp();
          activeModal = null;
          showToast(res.airportWelcome
            ? `✈️ HAVALİMANI DOLDU! ${res.airportWelcome.playerName} imza attı (+${E.formatEuro(res.airportWelcome.shirtBoom)} ilk gün forma satışı)!`
            : res.msg);
          renderApp();
        } else {
          activeModal.playerPatience = res.playerPatience ?? activeModal.playerPatience;
          activeModal.feedback = res.feedback || "";
          activeModal.counterPlayer = res.counterPlayer || null;
          renderApp();
        }
      });
    }
  }

  function bindNegotiationRowClicks() {
    rootEl.querySelectorAll("[data-negotiate-id]").forEach((row) => {
      row.onclick = () => {
        resetDaySpamGuard();
        const p = (state.transferPool || []).find((x) => x.id === row.dataset.negotiateId);
        if (!p) return;
        const interest = E.getPlayerTransferInterest(state, p);
        const isFree = p.transferStatus === "free";
        const clubOvr = state.clubs[state.userClubId]?.ovr || 68;
        const defaultRole = p.ovr >= clubOvr + 2 ? "icon" : p.age <= 20 && p.ovr < clubOvr - 2 ? "prospect" : "starter";

        activeModal = {
          type: "negotiate",
          player: p,
          stage: isFree ? 2 : 1,
          clubAgreed: isFree,
          agreedClubTerms: null,
          clubPatience: 100,
          playerPatience: 100,
          offerFee: isFree ? 0 : Math.round(((p.askingPrice || p.value) * 0.90) / 5000) * 5000,
          installmentWeeks: 0,
          installmentTotal: 0,
          sellOn: 5,
          perfBonus: 0,
          loanBuyOption: false,
          contractYears: 3,
          squadRole: defaultRole,
          releaseClauseMult: 0,
          offerWage: Math.round((p.wage * interest.wageMult * 0.96) / 50) * 50,
          signingBonusOffer: p.transferStatus === "loan" ? 0 : (p.signingBonus || 10000),
          counterClub: null,
          counterPlayer: null,
          feedback: ""
        };
        renderApp();
      };
    });
  }

  function bindTabEvents() {
    if (activeTab === "home") {
      document.getElementById("btn-play-3d")?.addEventListener("click", () => startMatchScreen());
      document.getElementById("btn-skip-match-result")?.addEventListener("click", () => skipMatchToResultFromHome());
      document.getElementById("btn-open-skills")?.addEventListener("click", () => {
        resetDaySpamGuard();
        SFX?.playClick();
        activeModal = { type: "skills" };
        renderApp();
      });
      document.getElementById("btn-open-museum")?.addEventListener("click", () => {
        resetDaySpamGuard();
        SFX?.playClick();
        activeModal = { type: "museum" };
        renderApp();
      });
      document.getElementById("btn-open-press")?.addEventListener("click", () => {
        const activeMatch = E.getActiveMatchInfo(state);
        if (!activeMatch) return;
        resetDaySpamGuard();
        SFX?.playClick();
        const conf = E.createPressConference(state, activeMatch);
        activeModal = { type: "press", data: conf };
        renderApp();
      });
      rootEl.querySelectorAll("[data-mgr-brief]").forEach((btn) => {
        btn.onclick = () => {
          resetDaySpamGuard();
          const res = E.respondManagerBriefing(state, btn.dataset.mgrBrief);
          if (res.ok) SFX?.playClick();
          if (res.msg) showToast(res.msg);
          renderApp();
        };
      });
      rootEl.querySelectorAll("[data-home-agenda]").forEach((btn) => {
        btn.onclick = () => {
          subTab.home = btn.dataset.homeAgenda || "inbox";
          SFX?.playClick();
          renderApp();
        };
      });
      document.getElementById("btn-social-more")?.addEventListener("click", openNewspaperModal);
      document.getElementById("btn-open-last-report")?.addEventListener("click", () => {
        if (state.lastMatchReport) {
          activeModal = { type: "matchReport", data: state.lastMatchReport };
          renderApp();
        }
      });
      document.getElementById("btn-home-newspaper")?.addEventListener("click", openNewspaperModal);
      document.getElementById("btn-toggle-bonus")?.addEventListener("click", () => {
        resetDaySpamGuard();
        const amt = E.getMatchBonusAmount(state);
        state.nextMatchBonus = state.nextMatchBonus > 0 ? 0 : amt;
        SFX?.playClick();
        E.saveGame(state);
        renderApp();
      });

      rootEl.querySelectorAll("[data-ev-choice]").forEach((btn) => {
        btn.onclick = () => {
          resetDaySpamGuard();
          const prevCash = state.cash;
          const res = E.applyEventChoice(state, Number(btn.dataset.evChoice));
          if (state.cash > prevCash) SFX?.playCash(); else SFX?.playClick();
          if (res.msg) showToast(res.msg);
          renderApp();
        };
      });
    }

    if (activeTab === "squad") {
      rootEl.querySelectorAll("[data-sub-squad]").forEach((b) => {
        b.onclick = () => { subTab.squad = b.dataset.subSquad; swapModePlayerId = null; renderApp(); };
      });
      rootEl.querySelectorAll("[data-ego-act]").forEach((btn) => {
        btn.onclick = () => {
          resetDaySpamGuard();
          SFX?.playClick();
          const res = E.resolveEgoConflict(state, btn.dataset.egoAct);
          showToast(res.msg);
          renderApp();
        };
      });
      document.getElementById("btn-run-regen-camp")?.addEventListener("click", () => {
        resetDaySpamGuard();
        const res = E.runRegenerationCamp(state);
        if (res.ok) SFX?.playSkillUnlock?.();
        showToast(res.msg);
        renderApp();
      });
      rootEl.querySelectorAll("[data-summer-camp]").forEach((btn) => {
        btn.onclick = () => {
          resetDaySpamGuard();
          const res = E.selectSummerCamp(state, btn.dataset.summerCamp);
          if (res.ok) SFX?.playSkillUnlock?.();
          showToast(res.msg);
          renderApp();
        };
      });
      document.getElementById("sel-formation")?.addEventListener("change", (e) => {
        resetDaySpamGuard();
        state.formation = e.target.value;
        E.autoPickLineup(state);
        state.clubs[state.userClubId].ovr = E.getSquadStrength(state.squad, state.lineupIds);
        E.saveGame(state);
        renderApp();
      });
      document.getElementById("btn-autopick-xi")?.addEventListener("click", () => {
        resetDaySpamGuard();
        E.autoPickLineup(state);
        state.clubs[state.userClubId].ovr = E.getSquadStrength(state.squad, state.lineupIds);
        E.saveGame(state);
        showToast("En yüksek form ve kondisyona sahip İlk 11 belirlendi.");
        renderApp();
      });
      document.getElementById("btn-cancel-swap")?.addEventListener("click", () => { swapModePlayerId = null; renderApp(); });

      rootEl.querySelectorAll("[data-tactic-role]").forEach((sel) => {
        sel.onchange = () => {
          resetDaySpamGuard();
          SFX?.playClick();
          const res = E.setTacticRole(state, sel.dataset.tacticRole, sel.value);
          if (res.msg) showToast(res.msg);
          renderApp();
        };
      });

      rootEl.querySelectorAll("[data-pitch-player]").forEach((el) => {
        el.onclick = () => {
          resetDaySpamGuard();
          const clickedId = el.dataset.pitchPlayer;
          if (swapModePlayerId) {
            const res = E.swapLineupPlayers(state, swapModePlayerId, clickedId);
            swapModePlayerId = null;
            if (res.msg) showToast(res.msg);
            renderApp();
          } else {
            activeModal = { type: "player", playerId: clickedId };
            renderApp();
          }
        };
      });

      rootEl.querySelectorAll("[data-player-modal]").forEach((row) => {
        row.onclick = () => { resetDaySpamGuard(); activeModal = { type: "player", playerId: row.dataset.playerModal }; renderApp(); };
      });

      rootEl.querySelectorAll("[data-promote-youth]").forEach((btn) => {
        btn.onclick = () => { resetDaySpamGuard(); showToast(E.promoteYouthToSenior(state, btn.dataset.promoteYouth).msg); renderApp(); };
      });
      rootEl.querySelectorAll("[data-dismiss-youth]").forEach((btn) => {
        btn.onclick = () => { resetDaySpamGuard(); showToast(E.dismissYouthCandidate(state, btn.dataset.dismissYouth).msg); renderApp(); };
      });

      document.getElementById("btn-open-mgr-modal")?.addEventListener("click", () => { activeModal = { type: "hireManager" }; renderApp(); });
      rootEl.querySelectorAll("[data-open-staff]").forEach((btn) => {
        btn.onclick = () => { activeModal = { type: "hireStaff", roleKey: btn.dataset.openStaff }; renderApp(); };
      });
    }

    if (activeTab === "transfers") {
      rootEl.querySelectorAll("[data-sub-tr]").forEach((b) => { b.onclick = () => { subTab.transfers = b.dataset.subTr; renderApp(); }; });
      document.getElementById("btn-tr-open-paper")?.addEventListener("click", () => openSocialHubModal("market"));
      document.getElementById("btn-open-deadline-desk")?.addEventListener("click", () => {
        resetDaySpamGuard();
        if (!state.deadlineDayDesk || state.deadlineDayDesk.dayNum !== state.dayOfSeason) {
          const res = E.initDeadlineDayDesk(state);
          if (!res.ok) { showToast(res.msg); return; }
        }
        SFX?.playDeadlineTick?.();
        activeModal = { type: "deadlineDay" };
        renderApp();
      });
      bindNegotiationRowClicks();

      rootEl.querySelectorAll("[data-start-scout]").forEach((btn) => {
        btn.onclick = () => { resetDaySpamGuard(); showToast(E.startScoutMission(state, btn.dataset.startScout).msg); renderApp(); };
      });

      rootEl.querySelectorAll("[data-player-modal]").forEach((row) => {
        row.onclick = () => { activeModal = { type: "player", playerId: row.dataset.playerModal }; renderApp(); };
      });

      rootEl.querySelectorAll("[data-offer-counter]").forEach((btn) => {
        btn.onclick = () => { resetDaySpamGuard(); showToast(E.counterIncomingOffer(state, btn.dataset.offerCounter).msg); renderApp(); };
      });

      rootEl.querySelectorAll("[data-offer-ans]").forEach((btn) => {
        btn.onclick = () => { resetDaySpamGuard(); showToast(E.respondIncomingOffer(state, btn.dataset.offerAns, btn.dataset.acc === "1").msg); renderApp(); };
      });

      const qInput = document.getElementById("inp-tr-query");
      if (qInput) {
        qInput.oninput = (e) => {
          searchFilter.query = e.target.value;
          if (typeof window.__baskanUpdateTransferSearch === "function" && window.__baskanUpdateTransferSearch()) {
            bindNegotiationRowClicks();
            const resBox = document.getElementById("tr-search-results");
            resBox?.querySelectorAll("[data-shortlist-toggle]").forEach((btn) => {
              btn.onclick = (ev) => {
                ev.stopPropagation();
                resetDaySpamGuard();
                const res = E.toggleShortlistPlayer(state, btn.dataset.shortlistToggle);
                showToast(res.msg);
                renderApp();
              };
            });
            return;
          }
          const pos = qInput.selectionStart;
          renderApp();
          const newInp = document.getElementById("inp-tr-query");
          if (newInp) { newInp.focus(); newInp.setSelectionRange(pos, pos); }
        };
      }
      document.getElementById("flt-pos")?.addEventListener("change", (e) => { searchFilter.pos = e.target.value; renderApp(); });
      document.getElementById("flt-age")?.addEventListener("change", (e) => { searchFilter.ageBand = e.target.value; renderApp(); });
      document.getElementById("flt-status")?.addEventListener("change", (e) => { searchFilter.status = e.target.value; renderApp(); });
      document.getElementById("flt-price")?.addEventListener("change", (e) => { searchFilter.maxPriceM = e.target.value; renderApp(); });
    }

    if (activeTab === "stadium") {
      const stCanvas = document.getElementById("stadium-3d-canvas");
      const club = state.clubs[state.userClubId];
      stadiumController = S3D.mountStadiumShowcase(stCanvas, {
        clubName: club.name,
        clubShort: club.short,
        stadiumName: club.stadiumName,
        capacity: club.capacity,
        countryId: state.countryId,
        upgrades: state.stadiumUpgrades,
        primaryColor: club.primary,
        secondaryColor: club.secondary,
        ecoMode: state.ecoMode,
        initialYaw: stadiumCamMemory.yaw,
        initialPitch: stadiumCamMemory.pitch,
        initialZoom: stadiumCamMemory.zoom,
        nightMode: stadiumCamMemory.nightMode,
        viewMode: stadiumCamMemory.viewMode || "exterior"
      });

      document.getElementById("btn-st-night")?.addEventListener("click", (e) => {
        const isNight = stadiumController.toggleNight();
        stadiumCamMemory.nightMode = isNight;
        e.target.textContent = isNight ? "Gündüz" : "Gece";
      });
      rootEl.querySelectorAll("[data-st-view]").forEach((btn) => {
        btn.onclick = () => {
          const mode = btn.dataset.stView || "exterior";
          stadiumController.setViewPreset(mode);
          stadiumCamMemory = stadiumController.getState();
          rootEl.querySelectorAll("[data-st-view]").forEach((b) => b.classList.toggle("active", b.dataset.stView === mode));
        };
      });

      rootEl.querySelectorAll("[data-st-upg]").forEach((btn) => {
        btn.onclick = () => {
          resetDaySpamGuard();
          const key = btn.dataset.stUpg;
          const meta = window.GAME_DATA.stadiumUpgrades.find((u) => u.key === key);
          if (!meta) return;
          const curLv = state.stadiumUpgrades[key] || 1;
          const cost = meta.costs[curLv] || 25000000;
          if (state.cash < cost) { showToast(`Kasada yeterli kaynak yok (${E.formatEuro(cost)} gerekli).`); return; }
          if (stadiumController) stadiumCamMemory = stadiumController.getState();
          state.cash -= cost;
          state.stadiumUpgrades[key] = curLv + 1;
          if (meta.capAdd > 0) state.clubs[state.userClubId].capacity += meta.capAdd;
          state.trust.fans = Math.min(100, state.trust.fans + 4);
          E.saveGame(state);
          showToast(`${meta.name} Seviye ${curLv + 1} yatırımı tamamlandı.`);
          renderApp();
        };
      });
    }

    if (activeTab === "invest") {
      rootEl.querySelectorAll("[data-sub-inv]").forEach((b) => { b.onclick = () => { subTab.invest = b.dataset.subInv; renderApp(); }; });

      rootEl.querySelectorAll("[data-ticket-tier]").forEach((btn) => {
        btn.onclick = () => { state.ticketTier = Number(btn.dataset.ticketTier); E.saveGame(state); renderApp(); };
      });
      document.getElementById("btn-launch-season-tix")?.addEventListener("click", () => {
        showToast(E.launchSeasonTicketCampaign(state).msg);
        renderApp();
      });
      rootEl.querySelectorAll("[data-pick-sponsor]").forEach((btn) => {
        btn.onclick = () => { resetDaySpamGuard(); showToast(E.signMainSponsor(state, btn.dataset.pickSponsor).msg); renderApp(); };
      });
      rootEl.querySelectorAll("[data-pick-naming]").forEach((btn) => {
        btn.onclick = () => { showToast(E.signStadiumNamingSponsor(state, btn.dataset.pickNaming).msg); renderApp(); };
      });
      rootEl.querySelectorAll("[data-pick-apparel]").forEach((btn) => {
        btn.onclick = () => { showToast(E.signApparelSponsor(state, btn.dataset.pickApparel).msg); renderApp(); };
      });

      rootEl.querySelectorAll("[data-loan-pkg]").forEach((btn) => {
        btn.onclick = () => {
          resetDaySpamGuard();
          const res = E.takeLoanPackage(state, btn.dataset.loanPkg);
          showToast(res.msg);
          renderApp();
        };
      });
      const debtRng = document.getElementById("rng-debt-pay");
      const debtInp = document.getElementById("inp-debt-pay");
      if (debtRng && debtInp) {
        debtRng.oninput = () => { debtInp.value = debtRng.value; };
        debtInp.oninput = () => {
          const maxV = Number(debtRng.max || 0);
          const v = Math.max(0, Math.min(maxV, Math.round(Number(debtInp.value) || 0)));
          debtRng.value = String(v);
        };
      }
      rootEl.querySelectorAll("[data-debt-pct]").forEach((btn) => {
        btn.onclick = () => {
          const pct = Number(btn.dataset.debtPct || 0.5);
          const maxPayable = Math.max(0, Math.min(Math.floor(state.cash || 0), Math.round(state.debt || 0)));
          const amt = Math.max(1000, Math.min(maxPayable, Math.round(maxPayable * pct)));
          if (debtRng) debtRng.value = String(amt);
          if (debtInp) debtInp.value = String(amt);
        };
      });
      document.getElementById("btn-pay-debt-custom")?.addEventListener("click", () => {
        resetDaySpamGuard();
        const amt = Number(debtInp?.value || debtRng?.value || 0);
        const res = E.payDebtAmount(state, amt);
        if (res.ok) SFX?.playClick?.();
        showToast(res.msg);
        renderApp();
      });
      document.getElementById("btn-pay-debt-all")?.addEventListener("click", () => {
        resetDaySpamGuard();
        const res = E.payOffAllDebt(state);
        if (res.ok) SFX?.playSkillUnlock?.();
        showToast(res.msg);
        renderApp();
      });

      rootEl.querySelectorAll("[data-buy-stock]").forEach((btn) => {
        btn.onclick = () => { showToast(E.buyStock(state, btn.dataset.buyStock, Number(btn.dataset.amt)).msg); renderApp(); };
      });
      rootEl.querySelectorAll("[data-sell-stock]").forEach((btn) => {
        btn.onclick = () => { showToast(E.sellStock(state, btn.dataset.sellStock, 1.0).msg); renderApp(); };
      });
      rootEl.querySelectorAll("[data-buy-venture]").forEach((btn) => {
        btn.onclick = () => {
          const v = window.GAME_DATA.ventures.find((x) => x.id === btn.dataset.buyVenture);
          if (!v) return;
          if (state.cash < v.cost) { showToast(`Kasada ${E.formatEuro(v.cost)} olmalı!`); return; }
          state.cash -= v.cost;
          state.ownedVentures = state.ownedVentures || [];
          state.ownedVentures.push(v.id);
          state.trust.fans = Math.min(100, state.trust.fans + v.fanBonus);
          E.saveGame(state);
          showToast(`${v.icon} ${v.name} hizmete girdi!`);
          renderApp();
        };
      });
      rootEl.querySelectorAll("[data-buy-partner]").forEach((btn) => {
        btn.onclick = () => {
          resetDaySpamGuard();
          const res = E.acquirePartnerClub(state, btn.dataset.buyPartner);
          if (res.ok) SFX?.playSkillUnlock?.();
          showToast(res.msg);
          renderApp();
        };
      });
      document.getElementById("btn-release-partner")?.addEventListener("click", () => {
        resetDaySpamGuard();
        showToast(E.releasePartnerClub(state).msg);
        renderApp();
      });
    }

    if (activeTab === "league") {
      rootEl.querySelectorAll("[data-sub-lg]").forEach((b) => { b.onclick = () => { subTab.league = b.dataset.subLg; renderApp(); }; });
      rootEl.querySelectorAll("[data-div-idx]").forEach((b) => { b.onclick = () => { selectedDivIdx = Number(b.dataset.divIdx); renderApp(); }; });
    }

    rootEl.querySelectorAll("[data-induct-legend]").forEach((btn) => {
      btn.onclick = () => {
        resetDaySpamGuard();
        const res = E.inductClubLegend(state, btn.dataset.inductLegend, btn.dataset.retireJersey !== "0");
        if (res.ok) SFX?.playTrophyFanfare?.();
        else SFX?.playClick?.();
        if (res.msg) showToast(res.msg);
        renderApp();
      };
    });
    rootEl.querySelectorAll("[data-dismiss-legend]").forEach((btn) => {
      btn.onclick = () => {
        resetDaySpamGuard();
        SFX?.playClick?.();
        const res = E.dismissLegendCandidate(state, btn.dataset.dismissLegend);
        if (res.msg) showToast(res.msg);
        renderApp();
      };
    });
  }

  function finishBootSplash() {
    const splash = document.getElementById("boot-splash-screen");
    if (!splash) return;
    const bar = document.getElementById("boot-splash-bar");
    const status = document.getElementById("boot-splash-status");
    const isAuto = typeof navigator !== "undefined" && Boolean(navigator.webdriver);
    if (bar) bar.style.width = "72%";
    if (status) status.textContent = "Kulüp ofisi ve canlı transfer piyasası hazırlandı!";
    setTimeout(() => {
      if (bar) bar.style.width = "100%";
      if (status) status.textContent = "Hazır • İyi oyunlar Sayın Başkan!";
      splash.setAttribute("data-boot-ready", "1");
      setTimeout(() => {
        splash.classList.add("boot-splash-hide");
        setTimeout(() => { splash.style.display = "none"; }, 240);
      }, isAuto ? 40 : 280);
    }, isAuto ? 30 : 240);
  }

  if (state) {
    selectedDivIdx = Math.max(0, state.divisions.findIndex((d) => d.clubIds.includes(state.userClubId)));
    syncClubTheme();
    renderApp();
  } else {
    renderNewCareerScreen();
  }
  finishBootSplash();
})();
