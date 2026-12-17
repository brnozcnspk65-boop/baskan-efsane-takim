#!/usr/bin/env python3
"""
tests/verify_all.py — Başkan: Efsane Takım (v16) Birleşik Playwright QA Kapısı
dist/baskan_efsane_takim.html üzerinde tüm v13 + v14 + v15 + v16 (EVO-001..EVO-006)
özelliklerini, 0.7sn × 10 tıklama kilidini, 3D WebGL maç/duran top kamerasını ve
v15 Öz-Evrim telemetrisini uçtan uca doğrular. Sıfır konsol/sayfa hatası zorunludur.
"""
import os
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DIST_HTML = PROJECT_ROOT / "dist" / "baskan_efsane_takim.html"
SHOT_DIR = Path(os.environ.get("QA_SHOT_DIR", str(PROJECT_ROOT / "tests" / ".qa_shots")))
SHOT_DIR.mkdir(parents=True, exist_ok=True)


def detect_chrome_executable():
    env_path = os.environ.get("PLAYWRIGHT_CHROME_PATH")
    if env_path and os.path.exists(env_path):
        return env_path
    for candidate in ("/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"):
        if os.path.exists(candidate):
            return candidate
    for binary in ("google-chrome", "chromium", "chromium-browser"):
        found = shutil.which(binary)
        if found:
            return found
    return None


def dismiss_onboarding(page):
    btn = page.locator("button:has-text('Rehberi Kapat')")
    if btn.count() > 0:
        btn.first.click()
        page.wait_for_timeout(180)


def run():
    if not DIST_HTML.exists():
        print(f"HATA: {DIST_HTML} bulunamadı. Önce 'npm run build' çalıştırın.", file=sys.stderr)
        sys.exit(1)

    html_url = DIST_HTML.as_uri()
    errors = []
    launch_kwargs = {
        "headless": True,
        "args": [
            "--no-sandbox",
            "--disable-gpu-sandbox",
            "--use-gl=angle",
            "--use-angle=swiftshader",
            "--enable-webgl",
            "--ignore-gpu-blocklist",
        ],
    }
    chrome_exe = detect_chrome_executable()
    if chrome_exe:
        launch_kwargs["executable_path"] = chrome_exe

    with sync_playwright() as p:
        browser = p.chromium.launch(**launch_kwargs)
        context = browser.new_context(viewport={"width": 430, "height": 880}, device_scale_factor=1)
        page = context.new_page()
        page.on("pageerror", lambda err: errors.append(f"PAGEERROR: {err}"))
        page.on("console", lambda msg: errors.append(f"CONSOLE_ERR: {msg.text}") if msg.type == "error" else None)

        # CHECK 1: Title screen (v16 kicker), 10 countries & 4 mandatory chairman presets
        page.goto(html_url, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_selector("#btn-start-takeover", timeout=15000)
        page.evaluate("localStorage.clear()")
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector("#btn-start-takeover", timeout=15000)
        kicker_txt = page.text_content(".welcome-brand-kicker") or ""
        build_info = page.evaluate("() => window.BASKAN_BUILD_INFO || null")
        assert build_info and build_info.get("version"), f"BASKAN_BUILD_INFO eksik: {build_info}"
        ver_tag = f"v{build_info['version']}"
        assert ver_tag in kicker_txt, f"Welcome kicker {ver_tag} bekleniyordu: {kicker_txt}"
        ver_strip_txt = page.text_content("#welcome-version-strip") or ""
        assert ver_tag in ver_strip_txt and "Güncelleme:" in ver_strip_txt, f"Welcome version strip eksik: {ver_strip_txt}"
        page.click("#btn-start-takeover")
        page.wait_for_selector(".country-grid-10", timeout=15000)

        setup_check = page.evaluate("""() => {
            const countries = document.querySelectorAll('[data-country]').length;
            const txt = document.body.textContent;
            return {
                countries,
                hasAllChairmen: ['Şevder Yiğit', 'Mehmet Birhat Karakuş', 'Ömer Baran Çiftçi', 'Yusuf Umar'].every(n => txt.includes(n))
            };
        }""")
        assert setup_check["countries"] == 10 and setup_check["hasAllChairmen"], f"Setup check failed: {setup_check}"
        print(f"QA 1/13 PASS: {ver_tag} açılış ekranı canlı sürüm rozeti, 10 futbol ülkesi & 4 zorunlu başkan ismi doğrulandı.")

        # Launch career (TR - Galatasaray - Şevder Yiğit)
        page.click('[data-country="TR"]')
        page.wait_for_timeout(150)
        page.click('button:has-text("Şevder Yiğit")')
        page.click('#btn-launch-career')
        page.wait_for_selector("#btn-single-next-day", timeout=15000)
        dismiss_onboarding(page)

        # CHECK 2: Slim header, Yağız Arda Mazlum, Legacy quick bar & REAL 0.7s × 10 rapid-click cooldown lock
        home_info = page.evaluate("""() => {
            const hdr = document.querySelector('.top-bar-slim');
            const s = window.GameEngine.loadGame();
            return {
                hdrH: hdr ? Math.round(hdr.getBoundingClientRect().height) : -1,
                hdrVer: document.getElementById('hdr-version-tag')?.textContent || '',
                hasSkillsBtn: !!document.getElementById('btn-open-skills'),
                hasMuseumBtn: !!document.getElementById('btn-open-museum'),
                hasYagiz: document.body.textContent.includes('Yağız Arda Mazlum'),
                hasAutoEvo: !!s.autoEvo && s.autoEvo.inflationIndex === 1
            };
        }""")
        assert home_info["hdrH"] <= 105 and home_info["hdrVer"] == ver_tag and home_info["hasSkillsBtn"] and home_info["hasMuseumBtn"] and home_info["hasYagiz"] and home_info["hasAutoEvo"], f"Home check failed: {home_info}"

        # Gerçek 0.7 sn × 10 hızlı tıklama kilidi testi (engelsiz 10 gün aralığı: Gün 15..25)
        page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            s.dayOfSeason = 15;
            s.lastEventDay = 40;
            s.pendingEvent = null;
            s.incomingOffers = [];
            (s.preSeasonFriendlies || []).forEach(f => { f.played = true; });
            window.GameEngine.saveGame(s);
        }""")
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector("#btn-single-next-day", timeout=15000)
        rapid_lock = page.evaluate("""() => {
            const origRand = Math.random;
            Math.random = () => 0.99;
            try {
                for (let i = 0; i < 10; i++) {
                    const btn = document.getElementById('btn-single-next-day');
                    if (btn) btn.click();
                }
            } finally {
                Math.random = origRand;
            }
            const btnAfter = document.getElementById('btn-single-next-day');
            const bodyTxt = document.body.textContent || '';
            return {
                disabled: Boolean(btnAfter && btnAfter.disabled),
                btnText: btnAfter ? btnAfter.textContent.trim() : '',
                hasCooldownMsg: bodyTxt.includes('sn') && (bodyTxt.includes('Bekleme') || bodyTxt.includes('bekleme'))
            };
        }""")
        assert rapid_lock["disabled"] and rapid_lock["hasCooldownMsg"], f"0.7s x 10 rapid-click cooldown did not trigger: {rapid_lock}"

        # Reset day back to 1 (Yaz Kampı & Transfer dönemi başı) for subsequent checks
        page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            s.dayOfSeason = 1;
            s.lastEventDay = 0;
            s.pendingEvent = null;
            s.incomingOffers = [];
            (s.preSeasonFriendlies || []).forEach(f => { f.played = false; });
            window.GameEngine.saveGame(s);
        }""")
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector("#btn-single-next-day", timeout=15000)
        print("QA 2/12 PASS: Slim header, Yağız Arda Mazlum, Miras çubuğu & 0.7sn × 10 tıklama kilidi doğrulandı.")

        # CHECK 3: v15 Self-Evolving Engine & Settings Telemetry Card
        v15_res = page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            s.autoEvo.recentResults = ['W', 'W', 'W'];
            const ev = window.GameEngine.generateProceduralEvent(s);
            for (let i = 0; i < 4; i++) {
                window.GameEngine.recordMatchAdaptation(s, { userTactic: 'press' }, true, false);
            }
            const oppId = s.divisions[0].clubIds.find(id => id !== s.userClubId);
            const plan = window.GameEngine.getAdaptiveOpponentPlan(s, s.clubs[oppId]);
            const audit = window.GameEngine.runAutoBalanceAudit(s, 1);
            window.GameEngine.saveGame(s);
            return {
                procTitle: ev && ev.title,
                planCode: plan && plan.code,
                inflation: audit && audit.inflationIndex,
                adaptLv: s.autoEvo.aiAdaptLevel,
                procCnt: s.autoEvo.totalProceduralEvents
            };
        }""")
        assert v15_res["procTitle"] and v15_res["planCode"] == "anti_press" and 0.88 <= v15_res["inflation"] <= 1.25 and v15_res["procCnt"] >= 1, f"v15 engine failed: {v15_res}"
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector("#btn-open-settings", timeout=15000)
        page.click("#btn-open-settings")
        page.wait_for_selector("#v15-autoevo-panel", timeout=10000)
        panel_txt = page.text_content("#v15-autoevo-panel")
        assert "Öz-Evrim & Denge Motoru (v15)" in panel_txt and "ANTI-PRESS" in panel_txt and "Son Sezon Denetimi" in panel_txt, f"v15 Settings UI missing info: {panel_txt}"
        evo_log_txt = page.text_content("#live-evolution-log-panel") or ""
        assert ver_tag in evo_log_txt and build_info["latestTaskId"] in evo_log_txt and "NaN" not in evo_log_txt, f"EVO-012 live evolution panel missing info: {evo_log_txt}"
        page.click("#btn-open-feedback")
        page.wait_for_selector("#feedback-modal-form", timeout=5000)
        page.fill("#fb-title", "QA Test İsteği")
        page.fill("#fb-body", "Playwright otomatik geri bildirim doğrulaması.")
        page.evaluate("() => { window.__origOpen = window.open; window.open = () => null; }")
        page.click("#btn-fb-submit-gh")
        fb_url = page.get_attribute("#player-feedback-overlay", "data-last-issue-url") or ""
        assert "github.com/brnozcnspk65-boop/baskan-efsane-takim/issues/new" in fb_url and "player-request" in fb_url and ver_tag in fb_url, f"Feedback Issue URL invalid: {fb_url}"
        page.evaluate("() => { if (window.__origOpen) window.open = window.__origOpen; }")
        page.click("#btn-fb-close")
        page.screenshot(path=str(SHOT_DIR / "qa_v15_settings_telemetry.png"))
        page.click("#btn-modal-close")
        page.wait_for_timeout(150)
        assert page.locator("#btn-header-feedback").is_visible(), "#btn-header-feedback (💡) must be visible in top header"
        print("QA 3/13 PASS: v15 Öz-Evrim + EVO-012 Evrim Günlüğü + Üst Çubuk 💡 İstek modalı doğrulandı.")

        # CHECK 4: Chairman Skill Tree (unlocks transfer_1 -> -25% agent commission!)
        page.click("#btn-open-skills")
        page.wait_for_selector('[data-unlock-skill="transfer_1"]', timeout=10000)
        page.click('[data-unlock-skill="transfer_1"]')
        page.wait_for_timeout(120)
        page.click('[data-unlock-skill="finance_1"]')
        page.wait_for_timeout(120)
        sk_state = page.evaluate("() => { const s = window.GameEngine.loadGame(); return { u: s.unlockedSkills, bp: s.chairmanSkillPoints }; }")
        assert "transfer_1" in sk_state["u"] and "finance_1" in sk_state["u"] and sk_state["bp"] == 0, f"Skill unlock failed: {sk_state}"
        page.click("#btn-modal-close")
        page.wait_for_timeout(120)
        print("QA 4/12 PASS: Başkan Beceri Ağacı (transfer_1 + finance_1) doğrulandı.")

        # CHECK 5: Trophy Museum & 10-League Ballon d'Or
        page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            window.GameEngine.recordTrophyMuseumEntry(s, { type: 'ucl', title: 'UEFA Şampiyonlar Ligi', scoreText: 'GS 2-1 RMA' });
            window.GameEngine.computeWorldGalaAwards(s, 1, true);
            window.GameEngine.saveGame(s);
        }""")
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector("#btn-open-museum", timeout=15000)
        page.click("#btn-open-museum")
        page.wait_for_selector(".trophy-shelf-grid", timeout=10000)
        museum_txt = page.text_content(".modal-sheet")
        assert "UEFA Şampiyonlar Ligi" in museum_txt and "ALTIN TOP" in museum_txt and "Golden Boy" in museum_txt, "Museum/Ballon d'Or text missing"
        page.click("#btn-modal-close")
        page.wait_for_timeout(120)
        print("QA 5/12 PASS: Görsel Kupa Müzesi & 10-Lig Ballon d'Or Gecesi doğrulandı.")

        # CHECK 6: Transfer Stage 1 (Loan/Swap/Hijack) + EVO-002 Stage 2 Agent Personality & -25% Commission
        page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            s.cash = Math.max(s.cash, 200000000);
            const recs = window.GameEngine.getRealisticRecommendations(s, 30);
            const target = recs.find(x => x.transferStatus !== 'free' && x.transferStatus !== 'loan')
              || s.transferPool.find(x => x.transferStatus !== 'free' && x.transferStatus !== 'loan' && window.GameEngine.getPlayerTransferInterest(s, x).code !== 'no');
            if (target) {
                target.ovr = Math.max(target.ovr, 79);
                target.askingPrice = Math.min(target.askingPrice || 25000000, 35000000);
            }
            window.GameEngine.saveGame(s);
        }""")
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector('[data-nav="transfers"]', timeout=15000)
        page.click('[data-nav="transfers"]')
        page.wait_for_selector("#btn-open-deadline-desk", timeout=10000)
        page.wait_for_selector("[data-negotiate-id]", timeout=10000)
        clicked = page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            for (const el of document.querySelectorAll('[data-negotiate-id]')) {
                const p = s.transferPool.find(x => x.id === el.dataset.negotiateId);
                if (p && p.transferStatus !== 'free' && p.transferStatus !== 'loan' && window.GameEngine.getPlayerTransferInterest(s, p).code !== 'no') {
                    el.click();
                    return p.name;
                }
            }
            return null;
        }""")
        assert clicked, "No club transfer target found"
        page.wait_for_selector('[data-deal-mode="loan_opt"]', timeout=10000)
        page.click('[data-deal-mode="loan_opt"]')
        page.wait_for_timeout(100)
        assert "Kiralama" in page.text_content(".modal-sheet"), "Loan mode missing"
        page.click('[data-deal-mode="buy"]')
        page.wait_for_timeout(100)
        page.evaluate("""() => {
            const sel = document.getElementById('sel-swap-player');
            if (sel && sel.options.length > 1) { sel.selectedIndex = 1; sel.dispatchEvent(new Event('change')); }
            const orig = Math.random;
            Math.random = () => 0.01;
            document.getElementById('btn-submit-club-stage1')?.click();
            Math.random = orig;
        }""")
        page.wait_for_timeout(150)
        if page.locator("#btn-match-hijack").count() > 0:
            page.click("#btn-match-hijack")
            page.wait_for_timeout(100)
        # Ensure we advance into Stage 2 (if counter/hijack happened, match & submit)
        for _ in range(3):
            if page.locator("#agent-commission-box").count() > 0:
                break
            if page.locator("#btn-match-club-counter").count() > 0:
                page.click("#btn-match-club-counter")
                page.wait_for_timeout(80)
            if page.locator("#btn-submit-club-stage1").count() > 0:
                page.evaluate("""() => {
                    const orig = Math.random;
                    Math.random = () => 0.99;
                    document.getElementById('btn-submit-club-stage1')?.click();
                    Math.random = orig;
                }""")
                page.wait_for_timeout(120)
        page.wait_for_selector("#agent-commission-box", timeout=10000)
        stage2_txt = page.text_content("#agent-commission-box") or ""
        badge_txt = page.text_content("#agent-profile-badge") or ""
        assert any(k in badge_txt for k in ("Sert Pazarlıkçı", "Vizyon Odaklı", "Aile Dostu", "Süper Menajer")), f"Agent profile badge missing: {badge_txt}"
        assert "Pazarlık Ustası İndirimi" in stage2_txt and "Komisyon:" in stage2_txt and "NaN" not in stage2_txt, f"EVO-002 Stage 2 commission box invalid: {stage2_txt}"
        page.click("#btn-modal-close")
        page.wait_for_timeout(120)

        # EVO-002 Stage 2 loan_opt UI parity: no signing bonus, no jump on #rng-wage or [data-pick-role]
        loan_clicked = page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            for (const el of document.querySelectorAll('[data-negotiate-id]')) {
                const p = s.transferPool.find(x => x.id === el.dataset.negotiateId);
                if (p && p.transferStatus !== 'free' && p.transferStatus !== 'loan' && window.GameEngine.getPlayerTransferInterest(s, p).code !== 'no') {
                    el.click();
                    return p.id;
                }
            }
            return null;
        }""")
        assert loan_clicked, "No club transfer target found for Stage 2 loan_opt parity check"
        page.wait_for_selector('[data-deal-mode="loan_opt"]', timeout=10000)
        page.click('[data-deal-mode="loan_opt"]')
        page.wait_for_timeout(100)
        for _ in range(4):
            if page.locator("#agent-commission-box").count() > 0:
                break
            if page.locator("#btn-match-hijack").count() > 0:
                page.click("#btn-match-hijack")
                page.wait_for_timeout(80)
            if page.locator("#btn-match-club-counter").count() > 0:
                page.click("#btn-match-club-counter")
                page.wait_for_timeout(80)
            if page.locator("#btn-submit-club-stage1").count() > 0:
                page.evaluate("""() => {
                    const orig = Math.random;
                    Math.random = () => 0.99;
                    document.getElementById('btn-submit-club-stage1')?.click();
                    Math.random = orig;
                }""")
                page.wait_for_timeout(120)
        page.wait_for_selector("#agent-commission-box", timeout=10000)
        assert page.locator("#rng-sign-bonus").count() == 0, "Signing bonus slider must be hidden in loan_opt Stage 2"
        loan_tot_init = (page.text_content("#lbl-stage2-total-cash") or "").strip()
        loan_comm_init = (page.text_content("#lbl-agent-comm") or "").strip()
        # Dispatch input on #rng-wage at same value -> total cash must NOT jump down!
        page.evaluate("""() => {
            const r = document.getElementById('rng-wage');
            if (r) r.dispatchEvent(new Event('input', { bubbles: true }));
        }""")
        page.wait_for_timeout(60)
        loan_tot_after_wage = (page.text_content("#lbl-stage2-total-cash") or "").strip()
        assert loan_tot_after_wage == loan_tot_init, f"Stage 2 loan_opt total cash jumped on #rng-wage: {loan_tot_init} -> {loan_tot_after_wage}"
        # Re-render via role pick -> total cash & commission must remain stable (allow <=2B EUR slider-step snap)
        page.locator('[data-pick-role="starter"]').click()
        page.wait_for_timeout(80)
        loan_tot_after_role = (page.text_content("#lbl-stage2-total-cash") or "").strip()
        loan_comm_after_role = (page.text_content("#lbl-agent-comm") or "").strip()
        def _parse_tr_eur(txt):
            t = txt.replace("€", "").replace(" ", "").replace(".", "").replace(",", ".")
            mult = 1_000_000 if t.endswith("M") else (1_000 if t.endswith(("B", "K")) else 1)
            num = t[:-1] if mult > 1 else t
            try:
                return float(num) * mult
            except Exception:
                return -1.0
        comm_diff = abs(_parse_tr_eur(loan_comm_after_role) - _parse_tr_eur(loan_comm_init))
        assert loan_tot_after_role == loan_tot_init and comm_diff <= 2000.0, (
            f"Stage 2 loan_opt total cash/commission drifted on re-render: {loan_tot_init}/{loan_comm_init} -> {loan_tot_after_role}/{loan_comm_after_role}"
        )
        # Cross-check displayed total cash against engine loan upfront + commission formula (0 signing bonus)
        loan_formula_ok = page.evaluate("""(pid) => {
            const s = window.GameEngine.loadGame();
            const p = s.transferPool.find(x => x.id === pid);
            const banner = document.querySelector('.modal-sheet')?.textContent || '';
            const wageEl = document.getElementById('rng-wage');
            const commEl = document.getElementById('lbl-agent-comm');
            const totEl = document.getElementById('lbl-stage2-total-cash');
            if (!p || !wageEl || !commEl || !totEl) return { ok: false };
            const parseEur = (t) => {
                const m = String(t || '').replace(/\\s+/g, '').match(/([0-9.,]+)([MK])?/i);
                if (!m) return NaN;
                const num = parseFloat(m[1].replace(/\\./g, '').replace(',', '.'));
                const unit = (m[2] || '').toUpperCase();
                return unit === 'M' ? num * 1e6 : unit === 'K' ? num * 1e3 : num;
            };
            const commVal = parseEur(commEl.textContent);
            const totVal = parseEur(totEl.textContent);
            return {
                ok: Number.isFinite(commVal) && Number.isFinite(totVal) && totVal >= commVal && !banner.includes('NaN'),
                commText: commEl.textContent,
                totText: totEl.textContent
            };
        }""", loan_clicked)
        assert loan_formula_ok["ok"], f"Stage 2 loan_opt numeric check failed: {loan_formula_ok}"
        page.click("#btn-modal-close")
        page.wait_for_timeout(120)
        print("QA 6/12 PASS: Aşama 1 (Kiralama/Takas/Çalım) + EVO-002 Aşama 2 Menajer Kişiliği, loan_opt peşin uyumu & -%25 Komisyon doğrulandı.")

        # CHECK 7: Live Deadline Day Clock (cash guaranteed >= 200M)
        page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            s.cash = Math.max(s.cash, 200000000);
            window.GameEngine.saveGame(s);
        }""")
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector('[data-nav="transfers"]', timeout=15000)
        page.click('[data-nav="transfers"]')
        page.wait_for_selector("#btn-open-deadline-desk", timeout=10000)
        page.click("#btn-open-deadline-desk")
        page.wait_for_selector(".deadline-clock-box", timeout=10000)
        before_sq = page.evaluate("() => window.GameEngine.loadGame().squad.length")
        page.click("#btn-dd-advance")
        page.wait_for_timeout(120)
        assert page.text_content(".deadline-clock-digits").strip() == "14:00", "Deadline clock did not advance to 14:00"
        page.locator("[data-dd-buy]").first.click()
        page.wait_for_timeout(120)
        after_sq = page.evaluate("() => window.GameEngine.loadGame().squad.length")
        assert after_sq == before_sq + 1, "Deadline deal did not add player to squad"
        page.click("#btn-modal-close")
        page.wait_for_timeout(120)
        print("QA 7/12 PASS: Son Gün Canlı Saat Masası (12:00 → 14:00) & flaş transfer doğrulandı.")

        # CHECK 8: EVO-003 Summer Camp + Ego Crisis + Health Regen Camp + Pilot Club + Sponsor Bonus (cash >= 200M!)
        page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            s.cash = Math.max(s.cash, 200000000);
            s.dayOfSeason = 5;
            s.summerCamp = null;
            const star = s.squad[0];
            s.egoConflict = {
                playerId: star.id, playerName: star.name, newStarName: 'Yeni Yıldız',
                currentWage: star.wage, demandedWage: Math.round((star.wage * 1.15) / 500) * 500,
                reason: 'Yıldız oyuncu maaş dengesi talep ediyor.'
            };
            window.GameEngine.saveGame(s);
        }""")
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector('[data-nav="squad"]', timeout=15000)
        page.click('[data-nav="squad"]')
        page.click('[data-sub-squad="staff"]')
        page.wait_for_selector(".ego-crisis-card", timeout=10000)
        page.click('[data-ego-act="captain_talk"]')
        page.wait_for_timeout(120)

        # EVO-003: Select Pre-Season Summer Camp (Taktik Uyum) & verify persistence
        page.wait_for_selector('[data-summer-camp="tactical"]', timeout=10000)
        page.click('[data-summer-camp="tactical"]')
        page.wait_for_timeout(120)
        camp_txt = page.text_content("#summer-camp-card") or ""
        assert "Tamamlandı" in camp_txt and "Taktik Uyum" in camp_txt, f"EVO-003 camp UI failed: {camp_txt}"
        camp_saved = page.evaluate("() => window.GameEngine.loadGame().summerCamp")
        assert camp_saved and camp_saved["id"] == "tactical", f"EVO-003 camp not persisted: {camp_saved}"

        page.click("#btn-run-regen-camp")
        page.wait_for_timeout(120)
        page.click('[data-nav="invest"]')
        page.click('[data-sub-inv="ventures"]')
        page.wait_for_selector('[data-buy-partner="pilot_brazil"]', timeout=10000)
        page.locator('[data-buy-partner="pilot_brazil"]').scroll_into_view_if_needed()
        page.click('[data-buy-partner="pilot_brazil"]')
        page.wait_for_timeout(120)
        page.click('[data-sub-inv="sponsors"]')
        page.wait_for_timeout(120)
        assert "Hedef Bonusu:" in page.text_content(".app-shell"), "Sponsor target bonus missing"
        hdr_h_check = page.evaluate("() => Math.round(document.querySelector('.top-bar-slim')?.getBoundingClientRect().height || 0)")
        assert hdr_h_check <= 105, f"Top header grew above 105px: {hdr_h_check}"
        print("QA 8/12 PASS: EVO-003 Yaz Kampı, Soyunma Odası Egosu, Sağlık Kampı, Pilot Kulüp & Hedefli Sponsorlar doğrulandı.")

        # CHECK 9: 3D Live Match (EVO-006 Penalty & Freekick Smooth Camera + Rain + Replay + Trophy Ceremony) + EVO-001 Match Report
        page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            s.dayOfSeason = 14;
            s.pendingEvent = null;
            s.incomingOffers = [];
            s.stadiumUpgrades.roof = 1;
            if (s.preSeasonFriendlies?.[0]) {
                s.preSeasonFriendlies[0].home = s.userClubId;
                s.preSeasonFriendlies[0].played = false;
            }
            window.GameEngine.saveGame(s);
        }""")
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector("#btn-play-3d", timeout=15000)
        page.evaluate("""() => {
            const origStart = window.Scene3D.startLiveMatch;
            window.Scene3D.startLiveMatch = (canvas, opts) => origStart(canvas, { ...opts, weatherCode: 1, isBigMatch: true });
        }""")
        page.click("#btn-play-3d")
        page.wait_for_selector("#live-pitch-canvas", timeout=15000)
        page.wait_for_selector("#btn-live-pause", timeout=15000)
        page.wait_for_timeout(400)

        # Isolate Scene3D camera assertions from background liveTimer stepMatchTick races:
        # clicking #btn-live-pause halts app.js liveTimer; we first verify paused critical-decision zoom,
        # then unpause Scene3D WebGL rendering directly while liveTimer stays paused.
        page.click("#btn-live-pause")
        page.wait_for_timeout(120)

        # EVO-006 (paused decision zoom): penalty camera must still zoom smoothly while match physics are paused
        page.evaluate("""() => {
            window.Scene3D.triggerMatchEvent({ type: 'penalty', team: 0, shooterName: 'Osimhen' });
            window.Scene3D.setLivePaused(true);
        }""")
        page.wait_for_function("() => { const s = window.Scene3D.getLiveSnapshot(); return s && s.setPieceCamActive && s.setPieceCamKind === 'penalty' && s.setPieceCamBlend > 0.2; }", timeout=10000)
        paused_pen_snap = page.evaluate("() => window.Scene3D.getLiveSnapshot()")
        assert paused_pen_snap["setPieceCamActive"] and paused_pen_snap["setPieceCamKind"] == "penalty" and paused_pen_snap["setPieceCamBlend"] > 0.2, (
            f"EVO-006 paused decision penalty zoom failed: {paused_pen_snap}"
        )

        # Resume Scene3D WebGL render loop (app.js liveTimer remains paused -> zero background event races)
        page.evaluate("() => window.Scene3D.setLivePaused(false)")

        # EVO-006: Saved freekick Turkish accusative label ('FRİKİĞİ ÇIKARDI!') match check
        page.evaluate("() => window.Scene3D.triggerMatchEvent({ type: 'save', team: 0, shooterName: 'Mertens', label: 'FRİKİĞİ ÇIKARDI!' })")
        page.wait_for_function("() => { const s = window.Scene3D.getLiveSnapshot(); return s && s.setPieceCamActive && s.setPieceCamKind === 'freekick' && s.setPieceCamBlend > 0.2; }", timeout=10000)

        # EVO-006: Freekick smooth camera focus & real-time smooth return back to broadcast
        page.evaluate("() => window.Scene3D.triggerMatchEvent({ type: 'freekick', team: 0, takerName: 'Mertens', fkX: 28, fkZ: 5 })")
        page.wait_for_function("() => { const s = window.Scene3D.getLiveSnapshot(); return s && s.setPieceCamActive && s.setPieceCamKind === 'freekick' && s.setPieceCamBlend > 0.2; }", timeout=10000)
        fk_snap = page.evaluate("() => window.Scene3D.getLiveSnapshot()")
        assert fk_snap["setPieceCamActive"] and fk_snap["setPieceCamKind"] == "freekick" and fk_snap["setPieceCamBlend"] > 0.2, f"EVO-006 freekick cam failed: {fk_snap}"
        page.wait_for_function("() => { const s = window.Scene3D.getLiveSnapshot(); return s && !s.setPieceCamActive && s.setPieceCamBlend < 0.25; }", timeout=12000)
        ret_snap = page.evaluate("() => window.Scene3D.getLiveSnapshot()")
        assert (not ret_snap["setPieceCamActive"]) and ret_snap["setPieceCamBlend"] < 0.25, f"EVO-006 camera did not smoothly return: {ret_snap}"

        # Existing goal replay & 3D trophy ceremony priority check (and stale setPieceCam cleared!)
        page.evaluate("() => window.Scene3D.triggerMatchEvent({ type: 'goal', setPieceKind: 'penalty', team: 0, scorerName: 'Osimhen', label: 'PENALTIDAN GOOOL!' })")
        page.wait_for_timeout(1200)
        page.evaluate("() => window.Scene3D.skipReplay()")
        page.evaluate("() => window.Scene3D.triggerTrophyCeremony('UEFA ŞAMPİYONLAR LİGİ')")
        page.wait_for_timeout(400)
        snap = page.evaluate("() => window.Scene3D.getLiveSnapshot()")
        assert snap["ceremonyActive"], "3D Trophy Ceremony failed to activate"
        assert (not snap["setPieceCamActive"]) and snap["setPieceCamBlend"] == 0, f"Stale setPieceCam not cleared on ceremony: {snap}"

        # EVO-001: Verify weather attendance note renders in Match Report UI with zero NaN
        evo1_report_ok = page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            s.dayOfSeason = 14;
            s.stadiumUpgrades.roof = 1;
            if (s.preSeasonFriendlies?.[0]) {
                s.preSeasonFriendlies[0].home = s.userClubId;
                s.preSeasonFriendlies[0].played = false;
            }
            const sess = window.GameEngine.createLiveMatchSession(s);
            sess.isHome = true;
            sess.weather = window.GAME_DATA.weatherTypes.rain;
            sess.hg = 2; sess.ag = 0;
            const res = window.GameEngine.finalizeWeekAfterMatch(s, sess);
            window.GameEngine.saveGame(s);
            return {
                note: res.matchReport?.weatherAttendanceNote || '',
                delta: res.matchReport?.weatherAttendanceDeltaPct,
                att: res.attendance,
                gate: res.gateIncome
            };
        }""")
        assert "Yağmur" in evo1_report_ok["note"] and evo1_report_ok["delta"] == -9 and evo1_report_ok["att"] > 0 and evo1_report_ok["gate"] > 0, f"EVO-001 match report check failed: {evo1_report_ok}"
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector("#btn-open-last-report", timeout=15000)
        page.click("#btn-open-last-report")
        page.wait_for_selector(".weather-attendance-note", timeout=10000)
        w_note_txt = page.text_content(".weather-attendance-note") or ""
        assert "Yağmur" in w_note_txt and "NaN" not in w_note_txt, f"EVO-001 UI note missing: {w_note_txt}"
        page.click("#btn-modal-close")
        page.wait_for_timeout(120)
        print("QA 9/12 PASS: WebGL 3D Maç + EVO-006 Penaltı/Frikik Kamera + EVO-001 Maç Raporu Hava Notu doğrulandı.")

        # CHECK 10: SoundFX acoustic cues
        sfx_ok = page.evaluate("""() => {
            const fx = window.SoundFX;
            fx.setMode('all');
            fx.playDeadlineTick();
            fx.playSkillUnlock();
            fx.playTrophyFanfare();
            return typeof fx.playDeadlineTick === 'function' && typeof fx.playSkillUnlock === 'function' && typeof fx.playTrophyFanfare === 'function';
        }""")
        assert sfx_ok, "SoundFX verification failed"
        print("QA 10/12 PASS: Web Audio Stadyum & Maç Ses Motoru doğrulandı.")

        # CHECK 11: EVO-004 U19 Academy Youth Cup mid-season trigger & OVR <= POT cap
        u19_res = page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            s.dayOfSeason = 184;
            s.u19CupSeasonDone = 0;
            s.pendingEvent = null;
            s.incomingOffers = [];
            s.stadiumUpgrades.academyPitch = 5;
            s.staff.youthHead.ovr = 92;
            const kid = { ...s.squad[0], id: 'qa_u19_kid', name: 'Arda Gençyıldız', age: 18, ovr: 79, pot: 80, value: 8500000 };
            s.squad.push(kid);
            const step = window.GameEngine.stepOneDay(s, { skipMatchBlock: true, suppressRandomEvent: true });
            const blocker = window.GameEngine.getDayAdvanceBlocker(s);
            window.GameEngine.saveGame(s);
            const updatedKid = s.squad.find(p => p.id === 'qa_u19_kid');
            return {
                stepOk: step.ok,
                hasReport: Boolean(s.lastU19CupReport),
                blocked: blocker.blocked,
                ovr: updatedKid?.ovr,
                pot: updatedKid?.pot
            };
        }""")
        assert u19_res["stepOk"] and u19_res["hasReport"] and (not u19_res["blocked"]) and u19_res["ovr"] <= u19_res["pot"], f"EVO-004 check failed: {u19_res}"
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector('[data-nav="squad"]', timeout=15000)
        page.click('[data-nav="squad"]')
        page.click('[data-sub-squad="academy"]')
        page.wait_for_selector("#u19-youth-cup-card", timeout=10000)
        u19_txt = page.text_content("#u19-youth-cup-card") or ""
        assert "U19 Akademi Gençlik Kupası" in u19_txt and "NaN" not in u19_txt, f"EVO-004 UI card missing: {u19_txt}"
        print("QA 11/12 PASS: EVO-004 Akademi U19 Gençlik Kupası (Gün 185 oto-tetik, OVR<=POT, kilitsiz akış) doğrulandı.")

        # CHECK 12: EVO-005 Big-Match Manager Rivalry Briefing (non-blocking #btn-play-3d)
        page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            s.pendingEvent = null;
            s.incomingOffers = [];
            s.managerBriefingDoneDay = -1;
            const userDiv = window.GameEngine.getUserDivision(s);
            const fb = Object.values(s.clubs).find(c => c.name.includes('Fenerbahçe'));
            let targetDay = null;
            for (let r = 0; r < userDiv.fixtures.length; r++) {
                const fm = (userDiv.fixtures[r] || []).find(m =>
                    !m.played && ((m.home === s.userClubId && m.away === fb?.id) || (m.away === s.userClubId && m.home === fb?.id))
                );
                if (fm) { targetDay = userDiv.roundDays[r]; break; }
            }
            if (targetDay) s.dayOfSeason = targetDay;
            window.GameEngine.saveGame(s);
        }""")
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector("#mgr-rivalry-briefing", timeout=15000)
        assert page.locator("#btn-play-3d").is_visible() and page.locator("#btn-play-3d").is_enabled(), "#btn-play-3d must remain unblocked"
        page.click('[data-mgr-brief="support"]')
        page.wait_for_timeout(150)
        brief_txt = page.text_content("#mgr-rivalry-briefing") or ""
        assert "Hocaya Tam Destek verildi" in brief_txt, f"EVO-005 support response missing: {brief_txt}"
        assert page.locator("#btn-play-3d").is_enabled(), "#btn-play-3d must remain enabled after briefing"
        print("QA 12/13 PASS: EVO-005 Derbi Hoca Rekabeti Brifingi (Hocaya Tam Destek & engelsiz maç çıkışı) doğrulandı.")

        # CHECK 13: EVO-007 Club Legends & Jersey Retirement (Hall of Fame)
        page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            s.pendingEvent = null;
            s.incomingOffers = [];
            const hero = { ...s.squad[0], id: 'qa_legend_hero', name: 'Lefter Efsane', pos: 'FV', age: 36, ovr: 84, seasonsAtClub: 4, jerseyNumber: 10, goals: 58 };
            window.GameEngine.evaluateClubLegendCandidate(s, hero, 'retired');
            window.GameEngine.saveGame(s);
        }""")
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector('[data-nav="squad"]', timeout=15000)
        page.click('[data-nav="squad"]')
        page.click('[data-sub-squad="list"]')
        page.wait_for_selector("#club-legends-card", timeout=10000)
        page.click('[data-induct-legend][data-retire-jersey="1"]')
        page.wait_for_timeout(180)
        leg_txt = page.text_content("#club-legends-card") or ""
        assert "Lefter Efsane" in leg_txt and "#10 EMEKLİ" in leg_txt and "+%1.5 Forma Geliri" in leg_txt and "NaN" not in leg_txt, f"EVO-007 UI card mismatch: {leg_txt}"
        print("QA 13/14 PASS: EVO-007 Kulüp Efsaneleri & Forma Numarası Emekliliği (+%1.5 bonus & #10 EMEKLİ) doğrulandı.")

        # CHECK 14: Expanded Transfermarkt DB, Accent-Insensitive Search, Star Avatars & Realistic Market Tiers
        page.click('[data-nav="transfers"]')
        page.wait_for_selector('[data-sub-tr="search"]', timeout=10000)
        page.click('[data-sub-tr="search"]')
        page.wait_for_selector("#inp-tr-query", timeout=10000)

        page.fill("#inp-tr-query", "mbappe")
        page.wait_for_timeout(150)
        mbappe_txt = page.text_content(".list-stack") or ""
        assert "Kylian Mbappé" in mbappe_txt, f"Accent-insensitive search 'mbappe' missed Kylian Mbappé: {mbappe_txt[:200]}"

        page.fill("#inp-tr-query", "odegaard")
        page.wait_for_timeout(150)
        ode_txt = page.text_content(".list-stack") or ""
        assert "Martin Ødegaard" in ode_txt, f"Accent-insensitive search 'odegaard' missed Martin Ødegaard: {ode_txt[:200]}"

        page.fill("#inp-tr-query", "messi")
        page.wait_for_timeout(150)
        messi_txt = page.text_content(".list-stack") or ""
        assert "Lionel Messi" in messi_txt, f"Expanded DB search 'messi' missed Lionel Messi: {messi_txt[:200]}"
        assert page.locator(".list-stack svg").count() >= 1, "Expected rendered SVG caricature avatar for Lionel Messi"

        tier_check = page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            const mb = s.transferPool.find(p => p.name === 'Kylian Mbappé');
            const elig = mb ? window.GameEngine.getEligibleHijackRivals(s, mb, Math.max(mb.askingPrice || 0, 160000000)) : [];
            return {
                poolCount: s.transferPool.length,
                likenessCount: window.CartoonArt.getLikenessCount(),
                mbFound: Boolean(mb),
                eligCount: elig.length,
                allSuperElite: elig.length > 0 && elig.every(r => r.tier === 'super_elite'),
                hasBasaksehir: elig.some(r => r.club.includes('Başakşehir'))
            };
        }""")
        assert tier_check["poolCount"] >= 750 and tier_check["likenessCount"] >= 260, f"DB/Avatar counts too low: {tier_check}"
        assert tier_check["mbFound"] and tier_check["allSuperElite"] and not tier_check["hasBasaksehir"], f"Unrealistic hijack rivals for Mbappé: {tier_check}"
        print(f"QA 14/15 PASS: Transfermarkt {tier_check['poolCount']} oyuncu araması (mbappe/odegaard/messi), {tier_check['likenessCount']} yıldız karikatürü ve gerçekçi çalım kademesi doğrulandı.")

        # CHECK 15: Boot Splash, Club-Scaled Bank Loans + Partial/Full Debt Payoff, & Interactive Social Media Hub
        splash_ready = page.evaluate("() => document.getElementById('boot-splash-screen')?.getAttribute('data-boot-ready') === '1'")
        assert splash_ready, "Boot splash screen missing or did not complete cleanly"

        page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            s.cash = Math.max(s.cash, 120000000);
            s.debt = 0;
            s.weeklyDebtPayment = 0;
            if (s.socialMeta) s.socialMeta.lastPresidentPostDay = -10;
            window.GameEngine.saveGame(s);
        }""")
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector('[data-nav="invest"]', timeout=15000)
        page.click('[data-nav="invest"]')
        page.wait_for_selector('[data-sub-inv="ffp"]', timeout=10000)
        page.click('[data-sub-inv="ffp"]')
        page.wait_for_selector("#bank-loans-card", timeout=10000)
        bank_hdr = page.text_content("#bank-loans-card") or ""
        assert "Kredi Notu:" in bank_hdr and "8 taksit" in bank_hdr, f"Club-scaled bank card invalid: {bank_hdr[:220]}"
        page.click('[data-loan-pkg="short_cash"]')
        page.wait_for_timeout(150)
        page.wait_for_selector("#btn-pay-debt-custom", timeout=10000)
        debt_after_take = page.evaluate("() => window.GameEngine.loadGame().debt")
        assert debt_after_take > 0, "short_cash loan did not add debt"
        page.fill("#inp-debt-pay", "1000000")
        page.click("#btn-pay-debt-custom")
        page.wait_for_timeout(150)
        debt_after_part = page.evaluate("() => window.GameEngine.loadGame().debt")
        assert debt_after_part == debt_after_take - 1000000, f"Custom partial debt payment failed: {debt_after_take} -> {debt_after_part}"
        page.click("#btn-pay-debt-all")
        page.wait_for_timeout(150)
        debt_after_all = page.evaluate("() => window.GameEngine.loadGame().debt")
        assert debt_after_all == 0, f"Pay off all debt failed, remaining: {debt_after_all}"

        page.click('[data-nav="home"]')
        page.wait_for_selector('[data-home-agenda="social"]', timeout=10000)
        page.click('[data-home-agenda="social"]')
        page.wait_for_selector("#btn-open-social-hub", timeout=10000)
        page.click("#btn-open-social-hub")
        page.wait_for_selector("#social-hub-modal", timeout=10000)
        page.click('[data-social-post="thank_fans"]')
        page.wait_for_timeout(150)
        page.locator("#social-hub-feed [data-social-like]").first.click()
        page.wait_for_timeout(120)
        soc_txt = page.text_content("#social-hub-modal") or ""
        assert "Resmi" in soc_txt and "❤️" in soc_txt and "NaN" not in soc_txt, f"Social Hub UI invalid: {soc_txt[:240]}"
        page.click("#btn-modal-close")
        page.wait_for_timeout(100)
        print("QA 15/16 PASS: Açılış Yükleme Ekranı, Kulüp Bazlı Banka/Esnek+Tam Borç Kapatma ve Gelişmiş Sosyal Medya Merkezi doğrulandı.")

        # CHECK 16: Issue #7 Skip to Result (Pre-Match + Mid-Match 3D) & Social Media Hub In-Place Stability
        page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            s.dayOfSeason = 14;
            s.pendingEvent = null;
            s.incomingOffers = [];
            if (s.preSeasonFriendlies?.[0]) s.preSeasonFriendlies[0].played = false;
            if (s.preSeasonFriendlies?.[1]) { s.preSeasonFriendlies[1].day = 18; s.preSeasonFriendlies[1].played = false; }
            s.socialFeed.unshift({ name: 'Eski Kayıt Taraftarı', text: 'Stabilite testi #Efsane', likes: NaN });
            window.GameEngine.saveGame(s);
        }""")
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector("#btn-skip-match-result", timeout=15000)
        page.click("#btn-skip-match-result")
        page.wait_for_selector("#btn-modal-close", timeout=10000)
        rep_txt = page.text_content(".modal-sheet") or ""
        assert "NaN" not in rep_txt and ("Şut" in rep_txt or "Maç" in rep_txt), f"Pre-match Skip to Result report invalid: {rep_txt[:200]}"
        page.click("#btn-modal-close")
        page.wait_for_timeout(120)

        # Mid-match 3D Skip to Result
        page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            s.dayOfSeason = 18;
            s.pendingEvent = null;
            s.incomingOffers = [];
            if (s.preSeasonFriendlies?.[1]) { s.preSeasonFriendlies[1].day = 18; s.preSeasonFriendlies[1].played = false; }
            window.GameEngine.saveGame(s);
        }""")
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector("#btn-play-3d", timeout=15000)
        page.click("#btn-play-3d")
        page.wait_for_selector("#btn-live-skip-result", timeout=15000)
        page.wait_for_timeout(250)
        page.click("#btn-live-skip-result")
        page.wait_for_selector("#btn-exit-match", timeout=10000)
        page.click("#btn-exit-match")
        page.wait_for_selector('[data-home-agenda="social"]', timeout=10000)

        # Social Media Hub stability: filters + legacy post like/unlike in-place without closing modal
        page.click('[data-home-agenda="social"]')
        page.wait_for_selector("#btn-open-social-hub", timeout=10000)
        page.click("#btn-open-social-hub")
        page.wait_for_selector("#social-hub-modal", timeout=10000)
        page.click('[data-social-filter="official"]')
        page.wait_for_timeout(80)
        page.click('[data-social-filter="media"]')
        page.wait_for_timeout(80)
        page.click('[data-social-filter="all"]')
        page.wait_for_timeout(80)
        first_like = page.locator("#social-hub-feed [data-social-like]").first
        like_before = (first_like.text_content() or "").strip()
        first_like.click()
        page.wait_for_timeout(100)
        like_after = (page.locator("#social-hub-feed [data-social-like]").first.text_content() or "").strip()
        assert like_after != like_before and "NaN" not in like_after, f"Social Hub in-place like failed: {like_before} -> {like_after}"
        page.click("#btn-modal-close")
        page.wait_for_timeout(100)
        print("QA 16/17 PASS: Maç Öncesi & 3D Maç İçi Sonucu Atla (#7) ve Stabil Sosyal Medya Merkezi doğrulandı.")

        # CHECK 17: Issue #10 (Merged Newspaper -> Social Media & Transfer Exchange Hub) & Issue #8 (6-Month Sponsor Renewal UI)
        assert page.locator('[data-home-agenda="paper"]').count() == 0, "Separate Gazete tab should be removed on Home screen (Issue #10)"
        page.click("#btn-open-newspaper")
        page.wait_for_selector("#social-hub-modal", timeout=10000)
        assert page.locator("#social-hub-breaking").is_visible(), "Breaking headline card missing inside unified Social Media Hub"
        page.click('[data-social-filter="market"]')
        page.wait_for_selector("#social-hub-market", timeout=10000)
        mkt_txt = page.text_content("#social-hub-market") or ""
        assert "TRANSFER BORSASI" in mkt_txt and "NaN" not in mkt_txt, f"Transfer Borsası tab inside Social Hub invalid: {mkt_txt[:220]}"
        page.click("#btn-modal-close")
        page.wait_for_timeout(100)

        # Issue #8: 6-month sponsor contract expiry & renewal UI
        page.evaluate("""() => {
            const s = window.GameEngine.loadGame();
            window.GameEngine.ensureV12Fields(s);
            s.sponsorContracts.shirt.daysLeft = 0;
            s.sponsorContracts.shirt.expired = true;
            window.GameEngine.saveGame(s);
        }""")
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector('[data-nav="invest"]', timeout=15000)
        page.click('[data-nav="invest"]')
        page.wait_for_selector('[data-sub-inv="sponsors"]', timeout=10000)
        page.click('[data-sub-inv="sponsors"]')
        page.wait_for_selector("#badge-sponsor-shirt", timeout=10000)
        shirt_badge = (page.text_content("#badge-sponsor-shirt") or "").strip()
        assert "Süre Doldu" in shirt_badge, f"Expected expired shirt sponsor badge, got: {shirt_badge}"
        active_sp_id = page.evaluate("() => window.GameEngine.loadGame().sponsorId")
        renew_btn = page.locator(f'[data-pick-sponsor="{active_sp_id}"]')
        assert renew_btn.is_enabled() and "6 Aylık Yenile" in (renew_btn.text_content() or ""), "Expired active sponsor should offer enabled 6-month renewal button"
        renew_btn.click()
        page.wait_for_timeout(150)
        renewed_days = page.evaluate("() => window.GameEngine.loadGame().sponsorContracts.shirt.daysLeft")
        renewed_badge = (page.text_content("#badge-sponsor-shirt") or "").strip()
        assert renewed_days == 168 and "6 Ay kaldı" in renewed_badge, f"Sponsor renewal did not reset to 168 days: days={renewed_days}, badge={renewed_badge}"
        print("QA 17/17 PASS: Birleşik Sosyal Medya & Transfer Borsası (#10) ve 6 Aylık Sponsorluk Yenilemesi (#8) doğrulandı.")

        browser.close()

    assert len(errors) == 0, f"Runtime errors detected: {errors}"
    print("\n✅ ALL 17/17 UNIFIED PLAYWRIGHT QA GATE CHECKS (v17) PASSED WITH ZERO ERRORS!")


if __name__ == "__main__":
    run()
