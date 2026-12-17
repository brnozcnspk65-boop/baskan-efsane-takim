/* ==========================================================================
   BAŞKAN: EFSANE TAKIM — Tam Kapsamlı Başkanlık & Futbol Dünyası Motoru (v6)
   - 2 Aşamalı Gerçekçi Transfer Sistemi: Önce Kulüp Bonservis Protokolü → Sonra Oyuncu/Menajer Maaş & Rol Masası
   - Gerçek 36 Takımlı UEFA Lig Usulü (Şampiyonlar, Avrupa, Konferans: 1-8 Son 16, 9-24 Play-Off, 25-36 Veda)
   - Ülkelere Göre Renk Kodlu Lig Tablosu Kontenjanları (Mavi UŞL, Sarı UAL, Yeşil UKL, Kırmızı Küme)
   - Haftalık "Efsane Spor Gazetesi" & Dünya Transfer Borsası (Kim Kimi Kaça Aldı?)
   - 3 Turlu Bütçeli & Propagandalı Başkanlık Seçimi Kongresi
   ========================================================================== */

window.GameEngine = (function () {
  const SAVE_KEY = "baskan_efsane_takim_save_v7";
  const LEGACY_KEY_V6 = "baskan_efsane_takim_save_v6";
  const LEGACY_KEY_V5 = "baskan_efsane_takim_save_v5";
  const LEGACY_KEY_V4 = "baskan_efsane_takim_save_v4";
  const LEGACY_KEY_V3 = "baskan_efsane_takim_save_v3";
  const PERSONALITIES = ["Hırslı", "Profesyonel", "Lider", "Duygusal"];

  const SEASON_TOTAL_DAYS = 335; // 1 Temmuz -> 31 Mayıs (Tam 11 Ay Futbol Takvimi)
  const SUMMER_WINDOW_END = 63;  // 1 Temmuz (Gün 1) – 1 Eylül (Gün 63)
  const LEAGUE_START_DAY = 46;   // 15 Ağustos (Gün 46) Resmi Lig Başlangıcı
  const WINTER_WINDOW_START = 188; // 4 Ocak (Gün 188)
  const WINTER_WINDOW_END = 219;   // 4 Şubat (Gün 219)

  const SEASON_MONTHS = [
    { name: "Temmuz", short: "Tem", days: 31, yrOff: 0 },
    { name: "Ağustos", short: "Ağu", days: 31, yrOff: 0 },
    { name: "Eylül", short: "Eyl", days: 30, yrOff: 0 },
    { name: "Ekim", short: "Eki", days: 31, yrOff: 0 },
    { name: "Kasım", short: "Kas", days: 30, yrOff: 0 },
    { name: "Aralık", short: "Ara", days: 31, yrOff: 0 },
    { name: "Ocak", short: "Oca", days: 31, yrOff: 1 },
    { name: "Şubat", short: "Şub", days: 28, yrOff: 1 },
    { name: "Mart", short: "Mar", days: 31, yrOff: 1 },
    { name: "Nisan", short: "Nis", days: 30, yrOff: 1 },
    { name: "Mayıs", short: "May", days: 31, yrOff: 1 }
  ];
  const WEEKDAYS_TR = ["Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar", "Pazartesi", "Salı"];

  function formatDayOfSeason(baseYear, dayNum) {
    let rem = Math.max(1, Math.min(SEASON_TOTAL_DAYS, Math.round(dayNum || 1)));
    let mIdx = 0;
    while (mIdx < SEASON_MONTHS.length - 1 && rem > SEASON_MONTHS[mIdx].days) {
      rem -= SEASON_MONTHS[mIdx].days;
      mIdx++;
    }
    const m = SEASON_MONTHS[mIdx];
    const calYear = (baseYear || 2026) + m.yrOff;
    const weekday = WEEKDAYS_TR[(Math.max(1, Math.round(dayNum || 1)) - 1 + (baseYear - 2026)) % 7];
    return {
      dayOfSeason: Math.max(1, Math.round(dayNum || 1)),
      dayOfMonth: rem,
      monthName: m.name,
      monthShort: m.short,
      calendarYear: calYear,
      seasonLabel: `${baseYear}/${String((baseYear || 2026) + 1).slice(-2)}`,
      weekday,
      fullDate: `${rem} ${m.name} ${calYear}`,
      shortDate: `${rem} ${m.short} ${calYear}`,
      dayBadge: `Gün ${Math.max(1, Math.round(dayNum || 1))}`
    };
  }

  function getCalendarDate(state) {
    return formatDayOfSeason(state?.year || 2026, state?.dayOfSeason || 1);
  }

  function getTransferWindowStatus(state) {
    const d = state?.dayOfSeason || 1;
    if (d >= 1 && d <= SUMMER_WINDOW_END) {
      const left = SUMMER_WINDOW_END - d;
      const isDeadline = d === SUMMER_WINDOW_END;
      return {
        isOpen: true,
        isDeadline,
        windowType: "summer",
        badge: isDeadline ? "🔥 YAZ TRANSFERİNİN SON GÜNÜ!" : "🟢 Yaz Transfer Dönemi Açık",
        detail: isDeadline
          ? "1 Eylül 23:59'da transfer tahtası kapanıyor! Son imzaları atın."
          : `1 Temmuz – 1 Eylül (${left} gün sonra kapanıyor)`,
        daysLeft: left
      };
    }
    if (d >= WINTER_WINDOW_START && d <= WINTER_WINDOW_END) {
      const left = WINTER_WINDOW_END - d;
      const isDeadline = d === WINTER_WINDOW_END;
      return {
        isOpen: true,
        isDeadline,
        windowType: "winter",
        badge: isDeadline ? "🔥 ARA TRANSFERİN SON GÜNÜ!" : "🟢 Kış Transfer Dönemi Açık",
        detail: isDeadline
          ? "4 Şubat 23:59'da ara transfer kapanıyor!"
          : `4 Ocak – 4 Şubat (${left} gün sonra kapanıyor)`,
        daysLeft: left
      };
    }
    const nextOpenText = d < WINTER_WINDOW_START
      ? `Kış Transfer Dönemi 4 Ocak ${(state?.year || 2026) + 1} tarihinde açılacak (${WINTER_WINDOW_START - d} gün kaldı)`
      : `Yeni Sezon Yaz Transfer Dönemi 1 Temmuz ${(state?.year || 2026) + 1} tarihinde açılacak`;
    return {
      isOpen: false,
      isDeadline: false,
      windowType: "closed",
      badge: "🔒 Transfer Dönemi Kapalı",
      detail: nextOpenText,
      daysLeft: d < WINTER_WINDOW_START ? WINTER_WINDOW_START - d : SEASON_TOTAL_DAYS - d + 1
    };
  }

  const SQUAD_ROLE_META = {
    icon: {
      id: "icon",
      label: "👑 Kulüp İkonu & Lider",
      short: "Kulüp İkonu",
      desc: "Takımın bir numaralı yıldızı, penaltıcı ve poster yüzü olma sözü."
    },
    starter: {
      id: "starter",
      label: "👕 Vazgeçilmez İlk 11",
      short: "As İlk 11",
      desc: "Sakatlık ve ceza dışında düzenli ilk 11 garantisi."
    },
    rotation: {
      id: "rotation",
      label: "🔄 Güçlü Rotasyon & Kupa",
      short: "Rotasyon",
      desc: "Lig ve kupa trafiğinde dönüşümlü forma şansı."
    },
    prospect: {
      id: "prospect",
      label: "🌱 Geleceğin Yıldız Projesi",
      short: "Genç Proje",
      desc: "Gelişim odaklı sabırlı süre planlaması (22 yaş ve altı için ideal)."
    }
  };

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function capWord(s) {
    if (!s) return "";
    const t = s.trim();
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  function formatEuro(n) {
    const sign = n < 0 ? "-" : "";
    const abs = Math.abs(Math.round(n || 0));
    if (abs >= 1000000000) {
      return sign + (abs / 1000000000).toFixed(2).replace(".", ",") + " Mlr €";
    }
    if (abs >= 100000000) {
      return sign + (abs / 1000000).toFixed(1).replace(".", ",") + "M €";
    }
    if (abs >= 1000000) {
      return sign + (abs / 1000000).toFixed(2).replace(".", ",") + "M €";
    }
    if (abs >= 10000) {
      return sign + Math.round(abs / 1000).toLocaleString("tr-TR") + "B €";
    }
    return sign + abs.toLocaleString("tr-TR") + " €";
  }

  function interpAnchors(x, anchors) {
    if (x <= anchors[0][0]) return anchors[0][1];
    for (let i = 0; i < anchors.length - 1; i++) {
      const [x0, y0] = anchors[i];
      const [x1, y1] = anchors[i + 1];
      if (x <= x1) {
        const t = (x - x0) / Math.max(0.0001, x1 - x0);
        return y0 + (y1 - y0) * t;
      }
    }
    return anchors[anchors.length - 1][1];
  }

  /* Transfermarkt 2026/27 Gerçek Piyasa Değeri Eğrisi (Lamine Yamal ~190-200M €, Osimhen ~65-72M €, Barış Alper ~23-26M €) */
  const TM_VALUE_ANCHORS = [
    [46, 50000],
    [50, 75000],
    [55, 165000],
    [60, 340000],
    [65, 780000],
    [70, 2100000],
    [74, 5400000],
    [78, 14500000],
    [80, 22500000],
    [82, 34500000],
    [84, 52000000],
    [86, 74000000],
    [88, 102000000],
    [90, 138000000],
    [92, 172000000],
    [95, 200000000]
  ];

  /* Capology / Transfermarkt Haftalık Brüt Maaş Eğrisi */
  const TM_WAGE_ANCHORS = [
    [46, 750],
    [50, 1200],
    [55, 2100],
    [60, 3500],
    [65, 6800],
    [70, 14500],
    [74, 27500],
    [78, 52000],
    [80, 72000],
    [82, 102000],
    [85, 160000],
    [88, 240000],
    [90, 315000],
    [92, 385000],
    [95, 455000]
  ];

  function calcMarketValue(ovr, age, pot) {
    const base = interpAnchors(ovr || 65, TM_VALUE_ANCHORS);
    const ageMult = age <= 19 ? 1.28
      : age <= 22 ? 1.20
      : age <= 25 ? 1.12
      : age <= 27 ? 1.00
      : age <= 29 ? 0.86
      : age <= 31 ? 0.65
      : age <= 33 ? 0.42
      : age <= 35 ? 0.24
      : 0.14;
    const potBonus = 1 + Math.max(0, (pot || ovr) - (ovr || 65)) * 0.025;
    let val = Math.min(200000000, base * ageMult * potBonus);
    if (val >= 20000000) return Math.round(val / 500000) * 500000;
    if (val >= 1000000) return Math.round(val / 100000) * 100000;
    return Math.max(50000, Math.round(val / 10000) * 10000);
  }

  function calcWage(ovr, tierLevel) {
    let raw = interpAnchors(ovr || 65, TM_WAGE_ANCHORS);
    const tierMult = tierLevel === 1 ? 1.0 : tierLevel === 2 ? 0.72 : tierLevel === 3 ? 0.52 : 0.40;
    raw *= tierMult;
    if (raw >= 20000) return Math.round(raw / 1000) * 1000;
    if (raw >= 5000) return Math.round(raw / 500) * 500;
    return Math.max(600, Math.round(raw / 100) * 100);
  }

  function getSquadMarketValue(squad) {
    return (squad || []).reduce((sum, p) => sum + (p?.value || 0), 0);
  }

  function getMatchBonusAmount(state) {
    const div = getUserDivision(state);
    const prestige = getClubPrestige(state);
    if (!div) return 50000;
    if (div.level === 1) return prestige >= 82 ? 350000 : prestige >= 74 ? 180000 : 95000;
    if (div.level === 2) return 45000;
    if (div.level === 3) return 20000;
    return 10000;
  }

  const FAMOUS_NAMES = new Set(
    Object.values(window.GAME_DATA?.realRosters || {})
      .flatMap((r) => (r.players || []).map((p) => p[0].trim()))
      .concat((window.GAME_DATA?.worldDatabase || []).map((p) => p[0].trim()))
  );

  function generatePersonName(country) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const candidate = capWord(pick(country.firstNames)) + " " + capWord(pick(country.lastNames));
      if (!FAMOUS_NAMES.has(candidate)) return candidate;
    }
    return capWord(pick(country.firstNames)) + " " + capWord(pick(country.lastNames));
  }

  function createPlayerObj({ name, pos, age, ovr, pot, tierLevel, sellerClub = null, transferStatus = "club", isScoutedGem = false }) {
    const cleanName = String(name || "Oyuncu").trim();
    const val = calcMarketValue(ovr, age, pot);
    const wage = calcWage(ovr, tierLevel);
    let askingPrice = val;
    if (transferStatus === "free") askingPrice = 0;
    else if (transferStatus === "listed") askingPrice = Math.round((val * (isScoutedGem ? 0.78 : 0.88)) / 5000) * 5000;
    else if (transferStatus === "loan") askingPrice = Math.round((val * 0.08) / 5000) * 5000;
    else askingPrice = Math.round((val * 1.18) / 5000) * 5000;

    return {
      id: "p_" + Math.random().toString(36).slice(2, 10),
      name: cleanName,
      pos,
      age,
      ovr,
      pot,
      morale: randInt(74, 90),
      stamina: randInt(88, 100),
      injuryWeeks: 0,
      yellowCards: 0,
      suspendedMatches: 0,
      personality: pick(PERSONALITIES),
      xp: 0,
      lastTalkWeek: -1,
      wage,
      value: val,
      askingPrice,
      signingBonus: Math.round((wage * (transferStatus === "free" ? 9 : 3.5)) / 1000) * 1000,
      contractYears: transferStatus === "free" ? 0 : randInt(2, 4),
      sellerClub: sellerClub ? String(sellerClub).trim() : null,
      transferStatus,
      isScoutedGem,
      isLoanedIn: false,
      buyOptionFee: 0,
      sellOnPct: 0,
      perfBonus: 0,
      perfBonusPaid: false,
      releaseClause: 0,
      squadRole: "starter",
      transferListed: false,
      askingType: "market",
      listedWeeks: 0,
      goals: 0,
      assists: 0,
      apps: 0,
      seasonsAtClub: 1,
      jerseyNumber: null
    };
  }

  function createPlayer(country, pos, targetOvr, tierLevel, youth = false) {
    const age = youth ? randInt(16, 18) : randInt(19, 33);
    const spread = youth ? randInt(-6, -1) : randInt(-3, 3);
    const ovr = clamp(targetOvr + spread, 46, 88);
    const potGap = age <= 19 ? randInt(8, 16) : age <= 23 ? randInt(3, 8) : randInt(0, 2);
    const pot = clamp(ovr + potGap, ovr, 91);
    return createPlayerObj({
      name: generatePersonName(country),
      pos,
      age,
      ovr,
      pot,
      tierLevel
    });
  }

  function generateSquadForClub(clubName, country, baseOvr, tierLevel) {
    const preset = window.GAME_DATA.realRosters?.[clubName];
    if (preset && preset.players) {
      return preset.players.map(([name, pos, age, ovr, pot]) =>
        createPlayerObj({ name, pos, age, ovr, pot, tierLevel })
      );
    }
    const layout = [
      "KL", "KL",
      "DF", "DF", "DF", "DF", "DF", "DF",
      "OS", "OS", "OS", "OS", "OS", "OS",
      "FV", "FV", "FV", "FV"
    ];
    return layout.map((pos, idx) => {
      const offset = idx >= 15 ? -4 : idx % 3 === 0 ? 1 : -1;
      return createPlayer(country, pos, baseOvr + offset, tierLevel, idx >= 16);
    });
  }

  /* ========================================================================
     5 KİLİT UZMAN PERSONEL & U19 ALTYAPI AKADEMİSİ MOTORU
     ======================================================================== */
  function createManager(country, targetOvr, tierLevel, presetMgr = null) {
    const schools = window.GAME_DATA.managerSchools || [];
    const pickSchoolForPhil = (philId) => {
      if (philId === "gegenpress") return schools.find((s) => s.id === "gegenpress") || schools[0];
      if (philId === "attack") return schools.find((s) => s.id === "possession") || schools[1] || schools[0];
      if (philId === "counter") return schools.find((s) => s.id === "counter") || schools[2] || schools[0];
      return pick(schools) || { id: "possession", name: "Topa Sahip Olma", short: "Pas Oyunu", icon: "🎯" };
    };
    if (presetMgr) {
      const [name, age, ovr, philId] = presetMgr;
      const phil = window.GAME_DATA.philosophies.find((p) => p.id === philId) || window.GAME_DATA.philosophies[0];
      const sch = pickSchoolForPhil(phil.id);
      return {
        id: "m_" + Math.random().toString(36).slice(2, 9),
        name: String(name).trim(),
        age,
        ovr,
        isStaff: true,
        philosophy: phil.id,
        philosophyName: phil.name,
        schoolId: sch.id,
        schoolName: sch.name,
        schoolShort: sch.short,
        schoolIcon: sch.icon,
        wage: Math.round((calcWage(ovr - 2, tierLevel) * 1.12) / 100) * 100
      };
    }
    const phil = pick(window.GAME_DATA.philosophies);
    const sch = pick(schools) || pickSchoolForPhil(phil.id);
    const ovr = clamp(targetOvr + randInt(-2, 3), 50, 88);
    return {
      id: "m_" + Math.random().toString(36).slice(2, 9),
      name: generatePersonName(country),
      age: randInt(38, 62),
      ovr,
      isStaff: true,
      philosophy: phil.id,
      philosophyName: phil.name,
      schoolId: sch.id,
      schoolName: sch.name,
      schoolShort: sch.short,
      schoolIcon: sch.icon,
      wage: Math.round((calcWage(ovr - 2, tierLevel) * 1.12) / 100) * 100
    };
  }

  function createSpecialist(country, roleKey, targetOvr, tierLevel) {
    const ovr = clamp(targetOvr + randInt(-4, 4), 48, 89);
    return {
      id: "stf_" + Math.random().toString(36).slice(2, 9),
      roleKey,
      name: generatePersonName(country),
      age: randInt(34, 61),
      ovr,
      isStaff: true,
      wage: Math.max(300, Math.round((calcWage(ovr - 6, tierLevel) * 0.55) / 50) * 50)
    };
  }

  function buildInitialStaff(country, clubOvr, tierLevel) {
    const staff = {};
    const candidates = {};
    (window.GAME_DATA.staffRoles || []).forEach((r) => {
      staff[r.key] = createSpecialist(country, r.key, clubOvr - 2, tierLevel);
      candidates[r.key] = [0, 1, 2].map((i) =>
        createSpecialist(country, r.key, clubOvr + (i === 2 ? 4 : i === 1 ? 1 : -2), tierLevel)
      );
    });
    return { staff, candidates };
  }

  function hireSpecialist(state, roleKey, candId) {
    const list = state.staffCandidates?.[roleKey] || [];
    const cand = list.find((c) => c.id === candId);
    if (!cand) return { ok: false, msg: "Personel adayı bulunamadı." };

    const cur = state.staff?.[roleKey];
    const severance = cur ? cur.wage * 6 : 0;
    if (state.cash < severance) {
      return { ok: false, msg: `Mevcut personelin tazminatı için ${formatEuro(severance)} gerekli!` };
    }
    state.cash -= severance;
    state.staff[roleKey] = cand;
    state.staffCandidates[roleKey] = list.filter((c) => c.id !== candId);
    const country = getCountry(state);
    const div = getUserDivision(state);
    state.staffCandidates[roleKey].push(createSpecialist(country, roleKey, state.clubs[state.userClubId].ovr + 2, div.level));
    saveGame(state);
    return { ok: true, msg: `✍️ ${cand.name} (${cand.ovr} Uzmanlık) yeni görevine başladı!` };
  }

  function createYouthCandidate(country, clubOvr, tierLevel, youthHeadOvr = 60, academyLv = 1) {
    const pos = pick(["KL", "DF", "OS", "FV"]);
    const age = randInt(15, 18);
    const base = clamp(clubOvr - 19 + Math.round((youthHeadOvr - 60) * 0.12) + academyLv * 1.5 + randInt(-3, 2), 42, 65);
    const wonderRoll = Math.random() < 0.12 ? 5 : 0;
    const potBonus = randInt(9, 16) + Math.round((youthHeadOvr - 60) * 0.1) + academyLv + wonderRoll;
    const pot = clamp(base + potBonus, base + 6, 87);
    return {
      id: "y_" + Math.random().toString(36).slice(2, 9),
      name: generatePersonName(country),
      pos,
      age,
      ovr: Math.round(base),
      pot: Math.round(pot),
      morale: 84,
      progress: randInt(10, 55)
    };
  }

  function buildInitialYouthAcademy(country, clubOvr, tierLevel, youthHeadOvr, academyLv) {
    return [0, 1, 2, 3].map(() => createYouthCandidate(country, clubOvr, tierLevel, youthHeadOvr, academyLv));
  }

  function promoteYouthToSenior(state, youthId) {
    const y = (state.youthAcademy || []).find((x) => x.id === youthId);
    if (!y) return { ok: false, msg: "Genç oyuncu bulunamadı." };
    const div = getUserDivision(state);
    const signFee = div.level === 1 ? 65000 : div.level === 2 ? 25000 : 12000;
    if (state.cash < signFee) return { ok: false, msg: `Profesyonel lisans & imza için ${formatEuro(signFee)} gerekli.` };

    state.cash -= signFee;
    const promoted = createPlayerObj({
      name: y.name,
      pos: y.pos,
      age: Math.max(16, y.age),
      ovr: y.ovr,
      pot: y.pot,
      tierLevel: div.level
    });
    promoted.contractYears = 4;
    promoted.squadRole = "prospect";
    promoted.wage = Math.max(600, Math.round((promoted.wage * 0.65) / 100) * 100);
    state.squad.push(promoted);
    state.youthAcademy = state.youthAcademy.filter((x) => x.id !== youthId);
    state.clubs[state.userClubId].ovr = getSquadStrength(state.squad, state.lineupIds);
    saveGame(state);
    return { ok: true, msg: `🌱 ${promoted.name} (${promoted.ovr}→${promoted.pot}) A Takım profesyonel kadrosuna yükseldi!` };
  }

  function dismissYouthCandidate(state, youthId) {
    state.youthAcademy = (state.youthAcademy || []).filter((x) => x.id !== youthId);
    saveGame(state);
    return { ok: true, msg: "Akademi adayı serbest bırakıldı." };
  }

  /* ========================================================================
     BÖLGESEL GÖZLEMCİ (SCOUT) OPERASYONU MOTORU
     ======================================================================== */
  function startScoutMission(state, regionId) {
    if (state.scoutMission) return { ok: false, msg: "Baş Gözlemciniz zaten aktif bir tarama görevinde!" };
    const region = (window.GAME_DATA.scoutRegions || []).find((r) => r.id === regionId);
    if (!region) return { ok: false, msg: "Bölge bulunamadı." };

    const scoutOvr = state.staff?.chiefScout?.ovr || 55;
    if (scoutOvr < region.minScoutOvr) {
      return { ok: false, msg: `Bu bölge için Baş Gözlemci uzmanlığı en az ${region.minScoutOvr} olmalı (Mevcut: ${scoutOvr})!` };
    }
    if (state.cash < region.cost) {
      return { ok: false, msg: `Operasyon bütçesi için kasada ${formatEuro(region.cost)} olmalı.` };
    }

    state.cash -= region.cost;
    state.scoutMission = {
      regionId: region.id,
      regionName: region.name,
      flag: region.flag,
      weeksLeft: region.weeks
    };
    saveGame(state);
    return { ok: true, msg: `🔭 Baş Gözlemci ${region.flag} ${region.name} görevine gönderildi (${region.weeks} hafta).` };
  }

  function completeScoutMission(state) {
    const m = state.scoutMission;
    if (!m) return;
    const region = (window.GAME_DATA.scoutRegions || []).find((r) => r.id === m.regionId) || window.GAME_DATA.scoutRegions[0];
    const country = getCountry(state);
    const div = getUserDivision(state);
    const clubOvr = state.clubs[state.userClubId].ovr;
    const scoutOvr = state.staff?.chiefScout?.ovr || 60;

    const foundNames = [];
    for (let i = 0; i < 3; i++) {
      const pos = pick(["DF", "OS", "FV", "OS"]);
      const age = randInt(18, 22);
      const ovr = clamp(clubOvr - 6 + region.ovrOffset + randInt(-2, 2) + Math.round((scoutOvr - 68) * 0.1), 48, 76);
      const pot = clamp(ovr + region.potBonus + randInt(-3, 2), ovr + 4, 87);
      const customName = region.sampleFirst
        ? `${pick(region.sampleFirst)} ${pick(region.sampleLast)}`
        : generatePersonName(country);
      const p = createPlayerObj({
        name: customName,
        pos,
        age,
        ovr: Math.round(ovr),
        pot: Math.round(pot),
        tierLevel: div.level,
        sellerClub: `${region.flag} Keşif Kulübü`,
        transferStatus: i === 2 ? "loan" : "listed",
        isScoutedGem: true
      });
      state.transferPool.unshift(p);
      foundNames.push(`${p.name} (${p.pos}, ${p.ovr}→${p.pot})`);
    }

    state.scoutMission = null;
    state.inbox.unshift({
      id: "scout_done_" + Date.now(),
      week: state.week,
      unread: true,
      kind: "news",
      title: `🔭 Gözlemci Raporu Hazır: ${region.name}`,
      body: `Baş Gözlemcimiz görevden döndü ve 3 özel yetenek keşfetti: ${foundNames.join(", ")}. 'Transfer → Scout Ağı' sekmesinden masaya oturabilirsiniz!`
    });
  }

  /* ========================================================================
     KULÜP PRESTİJİ, FFP HARCAMA LİMİTİ, SPONSORLUKLAR VE KREDİ PAKETLERİ
     ======================================================================== */
  function getClubPrestige(state) {
    const country = getCountry(state);
    const divIdx = state.divisions.findIndex((d) => d.clubIds.includes(state.userClubId));
    const leagueBase = (country.leaguePrestige && country.leaguePrestige[divIdx]) || (75 - divIdx * 8);
    const clubOvr = state.clubs[state.userClubId]?.ovr || 65;
    const trophyBonus = Math.min(6, (state.trophies?.length || 0) * 1.5);
    const stBonus = ((state.stadiumUpgrades?.vip || 1) - 1) * 0.5;
    return Math.round(leagueBase * 0.55 + clubOvr * 0.45 + trophyBonus + stBonus);
  }

  function calcWeeklyMerchIncome(state, appSp) {
    const userDiv = getUserDivision(state);
    const userClub = state.clubs[state.userClubId];
    const stUpg = state.stadiumUpgrades || { plaza: 1 };
    const tierFactor = userDiv.level === 1 ? 1.0 : userDiv.level === 2 ? 0.48 : userDiv.level === 3 ? 0.24 : 0.14;
    const prestigeMult = clamp(getClubPrestige(state) / 68, 0.55, 1.95);
    const skillMult = 1 + getChairmanSkillBonus(state, "revBoost");
    const hypeMult = (state.merchBoostWeeks || 0) > 0 ? 1.28 : 1.0;
    const legendsMult = 1 + getClubLegendsMerchBonus(state);
    return Math.round(
      (userClub.capacity * 1.45 + state.trust.fans * 190) *
      tierFactor *
      prestigeMult *
      (1 + ((stUpg.plaza || 1) - 1) * 0.22) *
      (appSp?.merchMult || 1.0) *
      skillMult *
      hypeMult *
      legendsMult
    );
  }

  function estimateWeeklyIncomeBaseline(state) {
    const userDiv = getUserDivision(state);
    const userClub = state.clubs[state.userClubId];
    const kitSp = window.GAME_DATA.sponsors.find((s) => s.id === state.sponsorId) || window.GAME_DATA.sponsors[0];
    const stSp = (window.GAME_DATA.stadiumNamingSponsors || []).find((s) => s.id === state.stadiumSponsorId) || { weeklyPay: 0 };
    const appSp = (window.GAME_DATA.apparelSponsors || []).find((s) => s.id === state.apparelSponsorId) || { weeklyBase: 0, merchMult: 1 };
    const avgGatePerWeek = Math.round(userClub.capacity * 0.68 * getTicketPriceEuro(state, userDiv.level) * 0.72 * 0.5);
    const merch = calcWeeklyMerchIncome(state, appSp);
    const ventures = getVenturesWeeklyIncome(state);
    const revMult = 1 + getChairmanSkillBonus(state, "revBoost");
    return userDiv.baseTv + Math.round((kitSp.weeklyBase + stSp.weeklyPay + appSp.weeklyBase) * revMult) + avgGatePerWeek + merch + ventures;
  }

  function getFfpStatus(state) {
    const costs = estimateWeeklyWages(state);
    const estIncome = Math.max(25000, estimateWeeklyIncomeBaseline(state));
    const wageRatio = Math.round(((costs.playerWages + costs.staffWages) / estIncome) * 100);
    const embargoDebtThreshold = -Math.max(400000, Math.round(estIncome * 2.4));

    if (wageRatio > 95 && state.cash < embargoDebtThreshold) {
      return {
        code: "embargo",
        ratio: wageRatio,
        estIncome,
        label: "🔴 FFP Kısıtlaması Aktif",
        desc: "Maaş/Gelir oranı %95'i aştı ve kasa ekside! Sadece Serbest, Kiralık veya U19 Akademi oyuncusu katabilirsiniz."
      };
    }
    if (wageRatio > 82) {
      return {
        code: "warn",
        ratio: wageRatio,
        estIncome,
        label: "🟡 FFP İzleme Sınırında",
        desc: `Maaş/Gelir oranınız %${wageRatio}. Yeni yüksek maaşlı kontratlarda dikkatli olun.`
      };
    }
    return {
      code: "ok",
      ratio: wageRatio,
      estIncome,
      label: "🟢 FFP Uyumlu",
      desc: `Maaş/Gelir oranınız %${wageRatio} ile sağlıklı seviyede.`
    };
  }

  const SPONSOR_TERM_DAYS = 168; // 6 aylık (24 haftalık) sponsorluk sözleşme dönemi

  function ensureSponsorContracts(state) {
    if (!state) return null;
    if (!state.sponsorContracts || typeof state.sponsorContracts !== "object") {
      state.sponsorContracts = {
        shirt: { daysLeft: SPONSOR_TERM_DAYS, expired: false, renewedCount: 0 },
        naming: { daysLeft: SPONSOR_TERM_DAYS, expired: false, renewedCount: 0 },
        apparel: { daysLeft: SPONSOR_TERM_DAYS, expired: false, renewedCount: 0 }
      };
    }
    ["shirt", "naming", "apparel"].forEach((k) => {
      if (!state.sponsorContracts[k] || typeof state.sponsorContracts[k] !== "object") {
        state.sponsorContracts[k] = { daysLeft: SPONSOR_TERM_DAYS, expired: false, renewedCount: 0 };
      }
      if (!Number.isFinite(state.sponsorContracts[k].daysLeft)) {
        state.sponsorContracts[k].daysLeft = SPONSOR_TERM_DAYS;
      }
      state.sponsorContracts[k].daysLeft = clamp(Math.round(state.sponsorContracts[k].daysLeft), 0, SPONSOR_TERM_DAYS);
      state.sponsorContracts[k].expired = state.sponsorContracts[k].daysLeft <= 0;
    });
    return state.sponsorContracts;
  }

  function formatSponsorDaysRemaining(daysLeft) {
    const d = Math.max(0, Math.round(daysLeft || 0));
    if (d <= 0) return "Süre Doldu (6 Aylık Yenileme)";
    const months = Math.floor(d / 28);
    const remDays = d % 28;
    if (months > 0 && remDays > 0) return `${months} Ay ${remDays} Gün kaldı`;
    if (months > 0) return `${months} Ay kaldı`;
    return `${remDays} Gün kaldı`;
  }

  function getSponsorContractStatus(state) {
    const sc = ensureSponsorContracts(state);
    const wrap = (key, isActive) => {
      const c = sc[key];
      const daysLeft = isActive ? c.daysLeft : SPONSOR_TERM_DAYS;
      const expired = isActive && c.daysLeft <= 0;
      const canRenewSame = !isActive || c.daysLeft <= 28;
      return {
        daysLeft,
        expired,
        canRenewSame,
        renewedCount: c.renewedCount || 0,
        label: isActive ? formatSponsorDaysRemaining(daysLeft) : "6 Aylık Sözleşme"
      };
    };
    return {
      termDays: SPONSOR_TERM_DAYS,
      shirt: wrap("shirt", Boolean(state.sponsorId)),
      naming: wrap("naming", Boolean(state.stadiumSponsorId && state.stadiumSponsorId !== "none")),
      apparel: wrap("apparel", Boolean(state.apparelSponsorId))
    };
  }

  function signMainSponsor(state, sponsorId) {
    const sp = (window.GAME_DATA.sponsors || []).find((s) => s.id === sponsorId);
    if (!sp) return { ok: false, msg: "Göğüs sponsoru bulunamadı." };
    const div = getUserDivision(state);
    const prestige = getClubPrestige(state);
    if ((div?.level || 1) > sp.minTier || prestige < (sp.minPrestige || 0)) {
      return { ok: false, msg: `Bu sponsorluk için kulüp prestiji en az ${sp.minPrestige || 0} olmalı.` };
    }
    const sc = ensureSponsorContracts(state);
    const isSame = state.sponsorId === sp.id;
    if (isSame && sc.shirt.daysLeft > 28) {
      return { ok: false, msg: `Mevcut 6 aylık sözleşmenin bitmesine ${sc.shirt.daysLeft} gün var (Son 1 ayda yenilenebilir).` };
    }
    state.sponsorId = sp.id;
    sc.shirt = {
      daysLeft: SPONSOR_TERM_DAYS,
      expired: false,
      renewedCount: (sc.shirt.renewedCount || 0) + 1
    };
    saveGame(state);
    return {
      ok: true,
      msg: isSame
        ? `🔄 ${sp.name} ile 6 aylık göğüs sponsorluğu yenilendi!`
        : `👕 ${sp.name} ile 6 aylık yeni göğüs sponsorluğu imzalandı!`
    };
  }

  function signStadiumNamingSponsor(state, sponsorId) {
    const sp = (window.GAME_DATA.stadiumNamingSponsors || []).find((s) => s.id === sponsorId);
    if (!sp) return { ok: false, msg: "Sponsor bulunamadı." };
    if (getClubPrestige(state) < sp.minPrestige) {
      return { ok: false, msg: `Bu sponsorluk için kulüp prestiji en az ${sp.minPrestige} olmalı.` };
    }
    const sc = ensureSponsorContracts(state);
    const isSame = state.stadiumSponsorId === sp.id;
    if (isSame && sp.id !== "none" && sc.naming.daysLeft > 28) {
      return { ok: false, msg: `Mevcut 6 aylık stadyum sponsorluğunun bitmesine ${sc.naming.daysLeft} gün var.` };
    }
    const club = state.clubs[state.userClubId];
    if (!club.baseStadiumName) club.baseStadiumName = club.stadiumName;
    const paidAlready = (state.claimedNamingBonuses || []).includes(sp.id);

    state.stadiumSponsorId = sp.id;
    club.stadiumName = sp.prefix ? `${sp.prefix} ${club.baseStadiumName}` : club.baseStadiumName;
    sc.naming = {
      daysLeft: SPONSOR_TERM_DAYS,
      expired: false,
      renewedCount: (sc.naming.renewedCount || 0) + 1
    };

    if (sp.signingBonus > 0 && (!paidAlready || isSame)) {
      const bonusCash = paidAlready ? Math.round(sp.signingBonus * 0.5) : sp.signingBonus;
      state.cash += bonusCash;
      state.claimedNamingBonuses = state.claimedNamingBonuses || [];
      if (!paidAlready) state.claimedNamingBonuses.push(sp.id);
      state.trust.fans = clamp(state.trust.fans + (paidAlready ? 0 : sp.fanEffect), 5, 100);
      saveGame(state);
      return { ok: true, msg: `🏟️ ${club.stadiumName} (6 Aylık): Kasaya +${formatEuro(bonusCash)} imza/yenileme primi girdi!` };
    }
    saveGame(state);
    return { ok: true, msg: `🏟️ 6 aylık stadyum isim sponsorluğu güncellendi: ${club.stadiumName}` };
  }

  function signApparelSponsor(state, apparelId) {
    const sp = (window.GAME_DATA.apparelSponsors || []).find((s) => s.id === apparelId);
    if (!sp) return { ok: false, msg: "Tedarikçi bulunamadı." };
    if (getClubPrestige(state) < sp.minPrestige) {
      return { ok: false, msg: `Bu marka için kulüp prestiji en az ${sp.minPrestige} olmalı.` };
    }
    const sc = ensureSponsorContracts(state);
    const isSame = state.apparelSponsorId === sp.id;
    if (isSame && sc.apparel.daysLeft > 28) {
      return { ok: false, msg: `Mevcut 6 aylık tedarik sözleşmesinin bitmesine ${sc.apparel.daysLeft} gün var.` };
    }
    state.apparelSponsorId = sp.id;
    sc.apparel = {
      daysLeft: SPONSOR_TERM_DAYS,
      expired: false,
      renewedCount: (sc.apparel.renewedCount || 0) + 1
    };
    saveGame(state);
    return {
      ok: true,
      msg: isSame
        ? `🔄 ${sp.name} ile 6 aylık forma tedarik anlaşması yenilendi!`
        : `👟 Yeni resmi forma tedarikçimiz ${sp.name} oldu (6 aylık sözleşme)!`
    };
  }

  function tickSponsorContractsDaily(state) {
    const sc = ensureSponsorContracts(state);
    if (!sc) return [];
    const expiredNow = [];

    const stepSlot = (key, isActive, label) => {
      if (!isActive) return;
      const slot = sc[key];
      if (slot.daysLeft > 0) {
        slot.daysLeft -= 1;
        if (slot.daysLeft === 0) {
          slot.expired = true;
          expiredNow.push({ key, label });
          if (key === "naming" && state.stadiumSponsorId && state.stadiumSponsorId !== "none") {
            // 6 aylık dönem bittiğinde stadyum isim sponsorluğu yeniden imza/yenileme primine açılır
            state.claimedNamingBonuses = (state.claimedNamingBonuses || []).filter((id) => id !== state.stadiumSponsorId);
          }
        }
      }
    };

    stepSlot("shirt", Boolean(state.sponsorId), "Forma Göğüs Sponsorluğu");
    stepSlot("naming", Boolean(state.stadiumSponsorId && state.stadiumSponsorId !== "none"), "Stadyum İsim Sponsorluğu");
    stepSlot("apparel", Boolean(state.apparelSponsorId), "Resmi Forma Tedarikçisi");

    if (expiredNow.length > 0) {
      const names = expiredNow.map((x) => x.label).join(", ");
      const clubName = state.clubs?.[state.userClubId]?.name || "Kulübümüz";
      state.inbox = state.inbox || [];
      state.inbox.unshift({
        id: `sp_exp_${state.season}_${state.dayOfSeason}_${expiredNow.length}`,
        week: state.week,
        unread: true,
        kind: "news",
        title: `📑 6 Aylık Sponsorluk Yenileme Dönemi (${names})`,
        body: `${names} için 6 aylık sözleşme süresi doldu! Yatırım → Sponsorluk sekmesinden yeni bir sponsor seçebilir veya mevcut anlaşmayı 6 ay daha yenileyebilirsiniz.`
      });
      pushSocialPost(state, {
        handle: "@SporEkonomi",
        author: "Spor Ekonomi Masası",
        tag: "EKONOMİ",
        category: "media",
        tone: "info",
        text: `📑 ${clubName} için 6 aylık ${names} sözleşmesi yenileme dönemine girdi. Yeni sponsor görüşmeleri kulislerde konuşuluyor! #Sponsorluk`
      });
    }
    return expiredNow;
  }

  function launchSeasonTicketCampaign(state) {
    if (state.seasonTicketsSold) return { ok: false, msg: "Bu sezon kombine kampanyası zaten tamamlandı." };
    if ((state.dayOfSeason || 1) > 105 && state.week > 8) {
      return { ok: false, msg: "Kombine kampanyası yalnızca Yaz Kampı ve ligin ilk haftalarında (Ekim ortasına dek) yapılabilir." };
    }

    const div = getUserDivision(state);
    const club = state.clubs[state.userClubId];
    const subscribers = Math.round(club.capacity * clamp((state.trust.fans + 10) / 260, 0.16, 0.36));
    const homeGames = Math.round(div.fixtures.length * 0.5);
    const seasonPrice = Math.max(20, Math.round(getTicketPriceEuro(state, div.level) * homeGames * 0.32));
    const lumpSum = Math.round(subscribers * seasonPrice);

    state.seasonTicketsSold = subscribers;
    state.cash += lumpSum;
    state.financeLog.unshift({ week: state.week, title: `Kombine Kampanyası (${subscribers.toLocaleString("tr-TR")} Kombine)`, amount: lumpSum });
    saveGame(state);
    return { ok: true, msg: `🎟️ ${subscribers.toLocaleString("tr-TR")} taraftar kombine aldı! Kasaya peşin +${formatEuro(lumpSum)} girdi.` };
  }

  function getClubLoanPackages(state) {
    const club = state?.clubs?.[state?.userClubId];
    const div = getUserDivision(state) || state?.divisions?.[0];
    const divLevel = div?.level || 1;
    const prestige = getClubPrestige(state);
    const clubOvr = club?.ovr || 70;
    const squadVal = (state?.squad || []).reduce((acc, p) => acc + (p?.value || 0), 0);

    let tierCode = "dev";
    let tierLabel = "Alt Lig / Gelişen Kulüp";
    let creditRating = "B+";
    let baseUnit = 450000;
    let maxDebtCap = 8500000;

    if (clubOvr >= 84 || squadVal >= 450000000) {
      tierCode = "super_elite";
      tierLabel = "Süper Dev Finansman Kademesi";
      creditRating = "AAA";
      baseUnit = 18000000;
      maxDebtCap = 360000000;
    } else if (clubOvr >= 80 || squadVal >= 220000000) {
      tierCode = "euro_elite";
      tierLabel = "Avrupa Eliti Kredi Kademesi";
      creditRating = "AA+";
      baseUnit = 10000000;
      maxDebtCap = 210000000;
    } else if (clubOvr >= 74 || squadVal >= 85000000) {
      tierCode = "continental";
      tierLabel = "Kıta & Şampiyonluk Adayı Kademesi";
      creditRating = "AA";
      baseUnit = 4500000;
      maxDebtCap = 95000000;
    } else if (divLevel === 1) {
      tierCode = "top_flight";
      tierLabel = "Üst Lig Kulübü Kademesi";
      creditRating = "A";
      baseUnit = 1600000;
      maxDebtCap = 34000000;
    }

    const loanDisc = getChairmanSkillBonus(state, "loanDiscount");
    const templates = window.GAME_DATA?.loanPackages || [];
    return templates.map((tpl) => {
      const mult = tpl.scaleMult || 1.0;
      const rawPrincipal = baseUnit * mult;
      const step = rawPrincipal >= 10000000 ? 500000 : rawPrincipal >= 1000000 ? 100000 : 50000;
      const principal = Math.max(250000, Math.round(rawPrincipal / step) * step);
      const effRate = Number((tpl.interestRate * (1 - loanDisc)).toFixed(4));
      const totalRepay = Math.round(principal * (1 + effRate));
      const weeklyInstallment = Math.round(totalRepay / tpl.weeks);
      return {
        ...tpl,
        principal,
        effectiveRate: effRate,
        totalRepay,
        weeklyInstallment,
        unlocked: prestige >= tpl.minPrestige,
        tierCode,
        tierLabel,
        creditRating,
        maxDebtCap
      };
    });
  }

  function takeLoanPackage(state, pkgId) {
    const packages = getClubLoanPackages(state);
    const pkg = packages.find((p) => p.id === pkgId);
    if (!pkg) return { ok: false, msg: "Kredi paketi bulunamadı." };
    if (getClubPrestige(state) < pkg.minPrestige) {
      return { ok: false, msg: `Bu kredi limiti için kulüp prestiji en az ${pkg.minPrestige} olmalı.` };
    }
    if ((state.debt || 0) + pkg.totalRepay > pkg.maxDebtCap) {
      return { ok: false, msg: `Kulübünüzün (${pkg.creditRating}) azami kredi risk limiti ${formatEuro(pkg.maxDebtCap)}! Önce mevcut borçları azaltmalısınız.` };
    }
    const loanDisc = getChairmanSkillBonus(state, "loanDiscount");
    state.cash += pkg.principal;
    state.debt = (state.debt || 0) + pkg.totalRepay;
    state.weeklyDebtPayment = (state.weeklyDebtPayment || 0) + pkg.weeklyInstallment;
    state.financeLog.unshift({ week: state.week, title: `Banka Kredisi (${pkg.weeks} Hft • %${Math.round(pkg.effectiveRate * 100)}): ${pkg.name}`, amount: pkg.principal });
    saveGame(state);
    return {
      ok: true,
      pkg,
      msg: `🏦 +${formatEuro(pkg.principal)} kredi kullanıldı (${pkg.weeks} taksit • haftalık ${formatEuro(pkg.weeklyInstallment)} • %${Math.round(pkg.effectiveRate * 100)} faiz${loanDisc > 0 ? ", Başkan indirimli!" : ""}).`
    };
  }

  function payDebtAmount(state, rawAmount) {
    const curDebt = Math.max(0, Math.round(state.debt || 0));
    if (curDebt <= 0) return { ok: false, paid: 0, msg: "Ödenecek banka borcunuz bulunmuyor." };
    const requested = Math.round(Number(rawAmount) || 0);
    if (requested <= 0) return { ok: false, paid: 0, msg: "Geçerli bir ödeme tutarı giriniz." };
    const pay = Math.min(requested, curDebt);
    if ((state.cash || 0) < pay) {
      return { ok: false, paid: 0, msg: `Bu ödeme için kasada en az ${formatEuro(pay)} nakit olmalı!` };
    }
    const newDebt = Math.max(0, curDebt - pay);
    state.cash -= pay;
    state.debt = newDebt;
    if (newDebt <= 0) {
      state.weeklyDebtPayment = 0;
    } else if (state.weeklyDebtPayment > 0) {
      state.weeklyDebtPayment = Math.min(newDebt, Math.max(1000, Math.round(state.weeklyDebtPayment * (newDebt / curDebt))));
    }
    state.financeLog.unshift({ week: state.week, title: newDebt <= 0 ? "Banka Borcu Tamamen Kapatıldı" : "Erken Kredi Borç Ödemesi", amount: -pay });
    saveGame(state);
    return {
      ok: true,
      paid: pay,
      remainingDebt: newDebt,
      msg: newDebt <= 0
        ? `✅ ${formatEuro(pay)} ödendi ve tüm banka borçları sıfırlandı!`
        : `💳 ${formatEuro(pay)} borç kapatıldı. Kalan borç: ${formatEuro(newDebt)} (Yeni haftalık taksit: ${formatEuro(state.weeklyDebtPayment)}).`
    };
  }

  function payOffAllDebt(state) {
    const curDebt = Math.max(0, Math.round(state.debt || 0));
    if (curDebt <= 0) return { ok: false, paid: 0, msg: "Ödenecek banka borcunuz bulunmuyor." };
    if ((state.cash || 0) < curDebt) {
      return { ok: false, paid: 0, msg: `Tüm borçları kapatmak için kasada ${formatEuro(curDebt)} olmalı (Mevcut: ${formatEuro(state.cash || 0)}).` };
    }
    return payDebtAmount(state, curDebt);
  }

  /* ========================================================================
     GAZETE ("EFSANE SPOR") & CANLI DÜNYA TRANSFER PİYASASI MOTORU (GERÇEKÇİ KADEMELİ PİYASA)
     ======================================================================== */
  const SUPER_ELITE_BUYERS = [
    "Real Madrid", "Manchester City", "Paris Saint-Germain", "Bayern Münih",
    "Liverpool", "Arsenal", "Chelsea", "Manchester United", "FC Barcelona", "Al-Hilal"
  ];
  const EURO_ELITE_BUYERS = [
    "Inter", "Atlético Madrid", "Juventus", "AC Milan", "SSC Napoli",
    "Borussia Dortmund", "Bayer Leverkusen", "Tottenham Hotspur",
    "Newcastle United", "Aston Villa", "RB Leipzig", "Al-Nassr"
  ];
  const CONTINENTAL_BUYERS = [
    "Galatasaray", "Fenerbahçe", "Beşiktaş", "Trabzonspor", "SL Benfica",
    "Sporting CP", "FC Porto", "Ajax", "PSV Eindhoven", "Feyenoord",
    "Atalanta", "AS Roma", "SS Lazio", "Olympique Marsilya", "Olympique Lyon",
    "AS Monaco", "Real Betis", "Villarreal CF", "Sevilla FC",
    "Eintracht Frankfurt", "VfB Stuttgart", "Athletic Bilbao", "Real Sociedad",
    "Flamengo", "River Plate"
  ];
  const DOMESTIC_MID_BUYERS = [
    "Başakşehir FK", "Samsunspor", "Göztepe", "Eyüpspor", "Konyaspor",
    "Antalyaspor", "Sivasspor", "Kasımpaşa", "Gaziantep FK",
    "SC Braga", "FC Kopenhag", "AZ Alkmaar", "Olympiakos", "PAOK",
    "Celtic FC", "Club Brugge", "Bologna FC", "ACF Fiorentina", "RC Lens",
    "Rennes", "Lecce", "Leicester City", "Southampton", "Al-Shabab"
  ];
  const ELITE_BUYERS = SUPER_ELITE_BUYERS;
  const UPPER_MID_BUYERS = CONTINENTAL_BUYERS;
  const MID_BUYERS = DOMESTIC_MID_BUYERS;

  function getRealisticBuyerPool(ovr, feeEuro = 0) {
    const rating = Number(ovr || 70);
    const fee = Math.max(0, Number(feeEuro || 0));
    if (rating >= 86 || fee >= 75000000) return SUPER_ELITE_BUYERS;
    if (rating >= 80 || fee >= 32000000) return [...SUPER_ELITE_BUYERS, ...EURO_ELITE_BUYERS];
    if (rating >= 74 || fee >= 12000000) return [...EURO_ELITE_BUYERS, ...CONTINENTAL_BUYERS];
    return DOMESTIC_MID_BUYERS;
  }

  function getEligibleHijackRivals(state, player, askEuro = 0) {
    const ovr = Number(player?.ovr || 75);
    const fee = Math.max(Number(askEuro || 0), Number(player?.askingPrice || 0), Number(player?.value || 0));
    const userClubName = state?.clubs?.[state?.userClubId]?.name || "";
    const sellerClub = player?.sellerClub || "";
    const allRivals = (window.GAME_DATA?.rivalChairmen || []).filter(
      (r) => r.club !== userClubName && r.club !== sellerClub
    );

    let allowedTiers;
    if (ovr >= 86 || fee >= 75000000) {
      allowedTiers = new Set(["super_elite"]);
    } else if (ovr >= 82 || fee >= 38000000) {
      allowedTiers = new Set(["super_elite", "euro_elite"]);
    } else if (ovr >= 76 || fee >= 12000000) {
      allowedTiers = new Set(["super_elite", "euro_elite", "continental"]);
    } else {
      allowedTiers = new Set(["continental", "domestic_mid"]);
    }

    const strict = allRivals.filter((r) => {
      const tier = r.tier || "domestic_mid";
      const minOvr = r.minOvr != null ? r.minOvr : 65;
      const maxOvr = r.maxOvr != null ? r.maxOvr : 99;
      const maxBid = r.maxBidEuro != null ? r.maxBidEuro : 15000000;
      return allowedTiers.has(tier) && ovr >= minOvr && ovr <= maxOvr && fee <= maxBid;
    });

    if (strict.length > 0) return strict;

    // Süper yıldızın bonservisi tavanı biraz aşıyorsa sadece en yüksek bütçeli süper elit kulüplere (maxBid >= %80 fee) izin ver; asla alt kademeye düşme!
    return allRivals.filter((r) => {
      const tier = r.tier || "domestic_mid";
      const maxOvr = r.maxOvr != null ? r.maxOvr : 99;
      const maxBid = r.maxBidEuro != null ? r.maxBidEuro : 15000000;
      return allowedTiers.has(tier) && ovr <= maxOvr && fee <= maxBid * 1.25;
    });
  }

  function recordTransferDeal(state, deal) {
    state.transferHistoryFeed = state.transferHistoryFeed || [];
    const cal = getCalendarDate(state);
    const entry = {
      id: "trd_" + Math.random().toString(36).slice(2, 9),
      season: state.season,
      year: cal.calendarYear,
      dateText: cal.shortDate,
      dayOfSeason: state.dayOfSeason || 1,
      week: state.week,
      playerName: deal.playerName,
      pos: deal.pos || "OS",
      age: deal.age || 25,
      ovr: deal.ovr || 75,
      fromClub: deal.fromClub || "Serbest",
      toClub: deal.toClub || "Kulüp",
      fee: Math.max(0, Math.round(deal.fee || 0)),
      kind: deal.kind || "transfer",
      isUserDeal: Boolean(deal.isUserDeal)
    };
    state.transferHistoryFeed.unshift(entry);
    state.transferHistoryFeed = state.transferHistoryFeed.slice(0, 45);

    if (state.newspaper) {
      state.newspaper.worldTransfers = state.newspaper.worldTransfers || [];
      state.newspaper.worldTransfers.unshift(entry);
      state.newspaper.worldTransfers = state.newspaper.worldTransfers.slice(0, 12);
      if (entry.isUserDeal) {
        const feeBadge = entry.kind === "free" ? "bedelsiz imzayla" : entry.kind === "loan" ? `kiralık (${formatEuro(entry.fee)})` : `${formatEuro(entry.fee)} bonservisle`;
        state.newspaper.leadHeadline = `BOMBA İMZA (${cal.shortDate.toUpperCase()}): ${entry.playerName.toUpperCase()} ${entry.toClub.toUpperCase()} FORMASI GİYDİ!`;
        state.newspaper.leadSub = `${entry.toClub} Başkanı ${state.chairmanName}, ${entry.fromClub} ile varılan anlaşmanın ardından ${entry.ovr} gücündeki oyuncuyu ${feeBadge} kadrosuna kattı!`;
        state.newspaper.unread = true;
      }
    }

    if (entry.isUserDeal && state.clubs?.[state.userClubId]) {
      ensureV12Fields(state);
      const myName = state.clubs[state.userClubId].name;
      const rec = state.clubHistory.records;
      if (entry.toClub === myName) {
        if (entry.fee > 0 && (!rec.mostExpensiveBuy || entry.fee > rec.mostExpensiveBuy.fee)) {
          rec.mostExpensiveBuy = { name: entry.playerName, fee: entry.fee, fromClub: entry.fromClub, year: cal.calendarYear };
        }
        pushSocialPost(state, {
          handle: "@HavalimaniKarsilama",
          author: `${myName} Taraftar Grubu`,
          tag: "TRANSFER",
          tone: "good",
          text: `${entry.playerName} (${entry.ovr} OVR) şehre indi! Başkan ${state.chairmanName} masaya yumruğunu vurdu, meşaleler yandı! 🔥✈️`
        });
      } else if (entry.fromClub === myName) {
        if (entry.fee > 0 && (!rec.mostExpensiveSale || entry.fee > rec.mostExpensiveSale.fee)) {
          rec.mostExpensiveSale = { name: entry.playerName, fee: entry.fee, toClub: entry.toClub, year: cal.calendarYear };
        }
        pushSocialPost(state, {
          handle: "@TransferFisi",
          author: "Spor Ekonomi Masası",
          tag: "SATIŞ",
          tone: "info",
          text: `${myName}, ${entry.playerName} satışından ${formatEuro(entry.fee)} gelir elde etti. Taraftar yerine yıldız takviye bekliyor!`
        });
      }
    }
    return entry;
  }

  function simulateWeeklyWorldTransfers(state, explicitCount = null) {
    const winStatus = getTransferWindowStatus(state);
    if (!winStatus.isOpen) return [];

    const count = explicitCount != null
      ? explicitCount
      : winStatus.isDeadline
        ? randInt(5, 8)
        : randInt(1, 3);

    const userClubName = state.clubs[state.userClubId]?.name || "";
    const pool = state.transferPool || [];
    const generated = [];

    for (let i = 0; i < count; i++) {
      if (!pool.length) break;
      // Serbest oyuncuları ve satılık/kiralık listesini öncelikli erit ki liste sürekli değişsin!
      const rollBucket = Math.random();
      let subPool = [];
      if (rollBucket < 0.34) {
        subPool = pool.filter((p) => !p.isScoutedGem && p.transferStatus === "free");
        if (subPool.length <= 8) subPool = [];
      } else if (rollBucket < 0.74) {
        subPool = pool.filter((p) => !p.isScoutedGem && (p.transferStatus === "listed" || p.transferStatus === "loan"));
      }
      if (!subPool.length) {
        subPool = pool.filter((p) => !p.isScoutedGem && p.ovr >= 64);
      }
      if (!subPool.length) break;

      const p = pick(subPool);
      if (!p) continue;

      const buyerPool = getRealisticBuyerPool(p.ovr, p.askingPrice || p.value || 0);

      const validBuyers = buyerPool.filter((b) => b !== userClubName && b !== p.sellerClub);
      if (!validBuyers.length) continue;
      const toClub = pick(validBuyers);
      const fromClub = p.transferStatus === "free" ? "Serbest" : (p.sellerClub || "Avrupa Kulübü");

      let kind = "transfer";
      let fee = p.askingPrice || p.value;
      if (p.transferStatus === "free") {
        kind = "free";
        fee = 0;
      } else if (p.transferStatus === "loan" || (p.age <= 21 && Math.random() < 0.28)) {
        kind = "loan";
        fee = Math.max(40000, Math.round((p.value * 0.08) / 10000) * 10000);
      } else {
        const mult = 0.88 + Math.random() * 0.28;
        fee = Math.max(65000, Math.round((p.value * mult) / 25000) * 25000);
      }

      // İmzayı atan oyuncu yeni kulübünün kontratlı oyuncusu olur (Serbest / Satılık listesinden çıkar!)
      p.sellerClub = toClub;
      p.transferStatus = "club";
      p.contractYears = kind === "loan" ? 2 : randInt(2, 4);
      p.askingPrice = Math.round((p.value * 1.18) / 5000) * 5000;

      generated.push(
        recordTransferDeal(state, {
          playerName: p.name,
          pos: p.pos,
          age: p.age,
          ovr: p.ovr,
          fromClub,
          toClub,
          fee,
          kind,
          isUserDeal: false
        })
      );
    }

    // Aynı gün kulüpler kadrolarında düşünmedikleri 1-2 yeni oyuncuyu Satılık / Kiralık listesine koyar!
    const clubContracted = pool.filter((p) => !p.isScoutedGem && p.transferStatus === "club");
    const newListings = randInt(1, 2);
    for (let j = 0; j < newListings && clubContracted.length > 0; j++) {
      const cand = pick(clubContracted);
      if (!cand) continue;
      if (cand.age <= 21 && Math.random() < 0.55) {
        cand.transferStatus = "loan";
        cand.askingPrice = Math.round((cand.value * 0.08) / 5000) * 5000;
      } else {
        cand.transferStatus = "listed";
        cand.askingPrice = Math.round((cand.value * 0.86) / 5000) * 5000;
      }
    }

    // Karşılıklı fesihler: Serbest oyuncu piyasası hiç kurumasın, her gün yeni isimler düşebilsin!
    const freeNow = pool.filter((p) => p.transferStatus === "free").length;
    const terminations = freeNow < 10 ? randInt(1, 2) : (Math.random() < 0.35 ? 1 : 0);
    const termCands = pool.filter((p) => !p.isScoutedGem && p.transferStatus === "club" && p.age >= 24 && p.ovr <= 82);
    for (let t = 0; t < terminations && termCands.length > 0; t++) {
      const idx = randInt(0, termCands.length - 1);
      const fa = termCands.splice(idx, 1)[0];
      const oldClub = fa.sellerClub || "Kulübü";
      fa.transferStatus = "free";
      fa.sellerClub = "Serbest Oyuncu";
      fa.askingPrice = 0;
      fa.contractYears = 0;
      fa.signingBonus = Math.round((fa.wage * 8.5) / 1000) * 1000;
      fa.releasedFrom = oldClub;
    }

    return generated;
  }

  /* HER YENİ SEZON BAŞINDA (1 TEMMUZ) TRANSFER PİYASASINI VE SERBEST OYUNCULARI TAMAMEN EVRİMLEŞTİRİR! */
  function evolveTransferPoolForNewSeason(state) {
    const country = getCountry(state);
    const squadNames = new Set(state.squad.map((p) => p.name));
    const survivors = [];
    const retiredStars = [];

    (state.transferPool || []).forEach((p) => {
      if (squadNames.has(p.name)) return;
      p.age += 1;

      // Yaşlanan oyuncular futbolu bırakır (37+ kesin, 35-36 yüksek ihtimal)
      if (p.age >= 38 || (p.age >= 36 && Math.random() < 0.65) || (p.age === 35 && Math.random() < 0.30)) {
        if (p.ovr >= 75) retiredStars.push(p.name);
        return;
      }

      // Gelişim & Yaşlanma
      if (p.age <= 23 && p.ovr < p.pot) {
        p.ovr = clamp(p.ovr + randInt(1, 2), 46, p.pot);
      } else if (p.age >= 32) {
        p.ovr = clamp(p.ovr - randInt(1, 2), 46, 91);
      }

      const tierGuess = p.ovr >= 73 ? 1 : p.ovr >= 65 ? 2 : p.ovr >= 58 ? 3 : 4;
      p.value = calcMarketValue(p.ovr, p.age, p.pot);
      p.wage = calcWage(p.ovr, tierGuess);
      p.signingBonus = Math.round((p.wage * 6) / 1000) * 1000;

      if (p.isScoutedGem) {
        survivors.push(p);
        return;
      }

      // Önceki sezondan kalan serbest oyuncuların çoğu yaz başında kulüp bulur, çürümez!
      if (p.transferStatus === "free") {
        if (Math.random() < 0.82) {
          const buyers = getRealisticBuyerPool(p.ovr, p.value || 0);
          p.sellerClub = pick(buyers);
          p.transferStatus = "club";
          p.contractYears = randInt(1, 3);
          p.askingPrice = Math.round((p.value * 1.15) / 5000) * 5000;
        }
        survivors.push(p);
        return;
      }

      // Kontrat süresi düşer; kontratı bitenlerin bir kısmı YENİ SEZONUN SERBEST OYUNCULARI olur!
      p.contractYears = (p.contractYears || randInt(1, 3)) - 1;
      if (p.contractYears <= 0) {
        if (Math.random() < 0.36) {
          p.transferStatus = "free";
          p.sellerClub = "Serbest Oyuncu";
          p.askingPrice = 0;
          p.signingBonus = Math.round((p.wage * 8.5) / 1000) * 1000;
          p.contractYears = 0;
          survivors.push(p);
          return;
        }
        // Kulübüyle sözleşme yeniledi
        p.contractYears = randInt(2, 4);
      }

      // Eski satılık/kiralık etiketlerini sıfırla, birazdan yepyeni oyuncular listelenecek!
      p.transferStatus = "club";
      p.askingPrice = Math.round((p.value * 1.18) / 5000) * 5000;
      survivors.push(p);
    });

    // Eğer serbest oyuncu sayısı 18'in altındaysa kontratı son yılına girenlerden yeni serbestler ekle
    let freeCount = survivors.filter((p) => p.transferStatus === "free").length;
    const clubPool = shuffleArray(survivors.filter((p) => !p.isScoutedGem && p.transferStatus === "club"));
    let ptr = 0;
    while (freeCount < 22 && ptr < clubPool.length) {
      const c = clubPool[ptr++];
      if (c.ovr <= 84 && c.age >= 23) {
        c.transferStatus = "free";
        c.sellerClub = "Serbest Oyuncu";
        c.askingPrice = 0;
        c.contractYears = 0;
        c.signingBonus = Math.round((c.wage * 8.5) / 1000) * 1000;
        freeCount++;
      }
    }

    // Yepyeni 42 Satılık (Transfer Listed) ve 28 Kiralık (Loan) oyuncu belirle!
    let listedAdded = 0;
    let loanAdded = 0;
    for (; ptr < clubPool.length && (listedAdded < 42 || loanAdded < 28); ptr++) {
      const c = clubPool[ptr];
      if (c.age <= 22 && loanAdded < 28) {
        c.transferStatus = "loan";
        c.askingPrice = Math.round((c.value * 0.08) / 5000) * 5000;
        loanAdded++;
      } else if (listedAdded < 42) {
        c.transferStatus = "listed";
        c.askingPrice = Math.round((c.value * 0.86) / 5000) * 5000;
        listedAdded++;
      }
    }

    // Emekli olanların yerine dünyadan ve ülkeden 24 taze genç yetenek (17-20 yaş) havuza katılır!
    const allCountries = window.GAME_DATA.countries || [country];
    const positions = ["KL", "DF", "DF", "OS", "OS", "FV", "FV"];
    for (let k = 0; k < 24; k++) {
      const srcCountry = k < 10 ? country : pick(allCountries);
      const pos = positions[k % positions.length];
      const age = randInt(17, 20);
      const tierObj = pick(srcCountry.tiers);
      const ovr = clamp(tierObj.baseOvr - randInt(2, 8), 50, 75);
      const pot = clamp(ovr + randInt(9, 17), ovr + 6, 91);
      const seller = pick(tierObj.clubs)[0];
      const status = k % 4 === 0 ? "loan" : k % 5 === 0 ? "listed" : "club";
      survivors.push(createPlayerObj({
        name: generatePersonName(srcCountry),
        pos,
        age,
        ovr,
        pot,
        tierLevel: tierObj.level,
        sellerClub: seller,
        transferStatus: status
      }));
    }

    state.transferPool = survivors;
    if (retiredStars.length > 0) {
      state.inbox.unshift({
        id: "retire_" + state.season,
        week: 1,
        unread: true,
        kind: "news",
        title: `👋 Yeşil Sahalara Veda (${state.year})`,
        body: `Yeni sezon öncesi ${retiredStars.slice(0, 4).join(", ")} kramponlarını asarak aktif futbolculuk kariyerini noktaladı.`
      });
    }
  }

  function buildWeeklyNewspaper(state, matchContext = null) {
    const userClub = state.clubs[state.userClubId];
    const userDiv = getUserDivision(state);
    const sorted = sortStandings(userDiv.standings, state.clubs);
    const myRank = sorted.findIndex((r) => r.clubId === state.userClubId) + 1;
    const leaderClub = state.clubs[sorted[0]?.clubId] || userClub;

    const curDay = state.dayOfSeason || 1;
    const recentDeals = (state.transferHistoryFeed || []).filter(
      (d) => d.season === state.season && (curDay - (d.dayOfSeason || 1)) <= 10
    ).slice(0, 10);

    const userDealThisWeek = recentDeals.find((d) => d.isUserDeal && (curDay - (d.dayOfSeason || 1)) <= 3);
    const biggestWorldDeal = [...recentDeals].sort((a, b) => b.fee - a.fee)[0];

    let leadHeadline = `${userDiv.name.toUpperCase()} HEYECANI BAŞLIYOR: GÖZLER ${userClub.name.toUpperCase()} CEPHESİNDE!`;
    let leadSub = `Başkan ${state.chairmanName} yönetimindeki ${userClub.name}, yeni haftaya ${myRank}. sırada girerken taraftarlar tribünleri doldurmaya hazırlanıyor.`;

    if (userDealThisWeek) {
      const feeTxt = userDealThisWeek.kind === "free" ? "bedelsiz olarak" : `${formatEuro(userDealThisWeek.fee)} karşılığında`;
      leadHeadline = `YILIN TRANSFER ÇALIMI: ${userDealThisWeek.playerName.toUpperCase()} İMZAYI ATTI!`;
      leadSub = `${userClub.name}, ${userDealThisWeek.fromClub} kulübünden ${userDealThisWeek.playerName} (${userDealThisWeek.ovr}) transferini ${feeTxt} bitirerek spor gündemine damga vurdu!`;
    } else if (matchContext) {
      const { homeName, awayName, hg, ag, won, drew, badge } = matchContext;
      if (won && Math.abs(hg - ag) >= 3) {
        leadHeadline = `GÖVDE GÖSTERİSİ! ${userClub.name.toUpperCase()} SAHADAN SİLDİ (${hg}-${ag})`;
        leadSub = `${badge} mücadelesinde ${homeName} ile ${awayName} karşılaştı. Fırtına gibi esen ${userClub.name}, zirve yarışında rakiplerine gözdağı verdi!`;
      } else if (won) {
        leadHeadline = `ALTIN DEĞERİNDE 3 PUAN: ${userClub.name.toUpperCase()} HATA YAPMADI (${hg}-${ag})!`;
        leadSub = `${badge} heyecanında sahadan zaferle ayrılan ${userClub.name}, ligde ${myRank}. sıradaki yerini sağlamlaştırdı.`;
      } else if (drew) {
        leadHeadline = `NEFES KESEN MÜCADELEDE PUANLAR PAYLAŞILDI: ${hg}-${ag}`;
        leadSub = `${homeName} - ${awayName} randevusunda iki takım da yenişemedi. Teknik heyet önümüzdeki haftaya odaklandı.`;
      } else {
        leadHeadline = `SOĞUK DUŞ! ${userClub.name.toUpperCase()} HAFTAYI PUANSIZ KAPATTI (${hg}-${ag})`;
        leadSub = `Beklenmedik kayıp sonrası spor yazarları Başkan ${state.chairmanName} ve teknik ekibin alacağı kararları tartışıyor.`;
      }
    }

    const briefs = [];
    briefs.push({
      tag: "ZİRVE HATTI",
      title: `${leaderClub.name} Liderlik Koltuğunda`,
      text: `${userDiv.name}'de ${state.week}. hafta itibarıyla ${leaderClub.name} zirvede yer alırken, ${userClub.name} ${myRank}. basamakta takibini sürdürüyor.`
    });

    if (state.euroCup) {
      briefs.push({
        tag: "AVRUPA SAHNESİ",
        title: `${state.euroCup.name} 36 Takımlı Lig Maratonu`,
        text: `${userClub.name} Avrupa'da '${state.euroCup.userStatus}' konumunda. İlk 8 doğrudan Son 16'ya, 9-24. sıradakiler Play-Off turuna yükseliyor!`
      });
    } else {
      briefs.push({
        tag: "AVRUPA KONTENJANI",
        title: "Şampiyonlar Ligi ve Avrupa Bileti Yarışı Kızıştı",
        text: "Lig tablosunda mavi, sarı ve yeşil bölgede yer alan kulüpler gelecek sezon dev UEFA ayakbastı gelirlerinin sahibi olacak."
      });
    }

    if (biggestWorldDeal && biggestWorldDeal.fee > 0) {
      briefs.push({
        tag: "DÜNYA PİYASASI",
        title: `${biggestWorldDeal.toClub}, ${biggestWorldDeal.playerName} İçin Keseyi Açtı!`,
        text: `Haftanın en pahalı imzasında ${biggestWorldDeal.toClub}, ${biggestWorldDeal.fromClub} kulübüne tam ${formatEuro(biggestWorldDeal.fee)} ödedi.`
      });
    }

    const prevIssue = state.newspaper?.issueNo || 0;
    state.newspaper = {
      issueNo: prevIssue + 1,
      season: state.season,
      year: state.year,
      week: state.week,
      unread: true,
      leadHeadline,
      leadSub,
      matchRecap: matchContext || null,
      worldTransfers: (state.transferHistoryFeed || []).slice(0, 10),
      briefs
    };
    return state.newspaper;
  }

  function markNewspaperRead(state) {
    if (state.newspaper) {
      state.newspaper.unread = false;
      saveGame(state);
    }
  }

  /* ========================================================================
     2 AŞAMALI GERÇEKÇİ TRANSFER PAZARLIĞI MOTORU
     Aşama 1: Önce Satıcı Kulüp ile Bonservis / Taksit / Pay Anlaşması
     Aşama 2: Kulüp Onayladıktan Sonra Oyuncu & Menajeri ile Maaş ve Kulüp İçin Önemi!
     ======================================================================== */
  function getPlayerTransferInterest(state, player) {
    const prestige = getClubPrestige(state);
    const userDiv = getUserDivision(state);

    let reqPrestige = player.ovr - 1;
    if (player.ovr >= 85) reqPrestige = player.ovr + 2;
    else if (player.ovr >= 82) reqPrestige = player.ovr + 1;

    if (player.age >= 34) reqPrestige -= 7;
    else if (player.age >= 32) reqPrestige -= 4;
    else if (player.age >= 30) reqPrestige -= 2;

    if (player.transferStatus === "loan" && player.age <= 22) reqPrestige -= 4;
    if (player.transferStatus === "free") reqPrestige -= 2;
    if (player.isScoutedGem) reqPrestige -= 3;

    if (userDiv.level >= 3 && player.ovr >= 68) {
      return { code: "no", label: "Gelmez", wageMult: 2.5, reason: `"Kariyerimin bu noktasında ${userDiv.name} seviyesinde oynamayı düşünmüyorum."` };
    }
    if (userDiv.level === 2 && player.ovr >= 75) {
      return { code: "no", label: "Gelmez", wageMult: 2.5, reason: `"Hedefim üst ligde kalmak, alt lige inmek istemiyorum."` };
    }

    const gap = reqPrestige - prestige;
    if (gap > 3) {
      return { code: "no", label: "Gelmez", wageMult: 2.5, reason: `"Kulübünüzün lig ve Avrupa prestiji (${prestige}) kariyer hedeflerimin altında."` };
    }
    if (gap > 0) {
      return { code: "hard", label: "Zor İkna", wageMult: 1.35 + gap * 0.11, reason: `"Normalde daha üst bir lig hedefliyorum; ancak bana vereceğiniz kulüp içi rol ve güçlü kontratla ikna olabilirim."` };
    }
    return { code: "yes", label: "İlgili", wageMult: 1.0, reason: `"Kulübünüzün projesine sıcak bakıyorum Başkanım. Kulübümle anlaşırsanız rolümü ve şartlarımızı konuşalım."` };
  }

  function getRoleNegotiationReaction(state, player, squadRole) {
    const clubOvr = state.clubs[state.userClubId]?.ovr || 68;
    const role = squadRole || "starter";

    if (role === "icon") {
      if (player.ovr >= clubOvr - 1) {
        return {
          ok: true,
          wageMod: 0.91,
          moodText: `"Beni kulübün bir numaralı ikonu ve lideri olarak görmeniz gurur verici Başkanım! Maaş konusunda esnek olacağım."`
        };
      }
      return {
        ok: true,
        wageMod: 0.94,
        squadPenalty: -2,
        moodText: `"Bana bu kadar büyük bir sorumluluk vermeniz harika! (Not: Mevcut yıldızlar bu ayrıcalığı biraz kıskanabilir.)"`
      };
    }

    if (role === "starter") {
      if (player.ovr >= clubOvr + 3) {
        return {
          ok: true,
          wageMod: 1.05,
          moodText: `"İlk 11 güzel ama kalitemle bu takımın 'Kulüp İkonu' olmayı veya biraz daha güçlü bir maaşı hak ediyorum."`
        };
      }
      return {
        ok: true,
        wageMod: 0.98,
        moodText: `"Düzenli İlk 11 garantisi kariyer planlarımla tam örtüşüyor Başkanım."`
      };
    }

    if (role === "rotation") {
      if (player.ovr >= clubOvr + 1) {
        return {
          ok: false,
          wageMod: 1.35,
          moodText: `"Kusura bakmayın Başkanım, ben ${player.ovr} gücünde bir oyuncuyum; yedek kulübesinde rotasyon beklemek için gelmem!"`
        };
      }
      if (player.ovr >= clubOvr - 2) {
        return {
          ok: true,
          wageMod: 1.18,
          moodText: `"Rotasyon rolü beni pek mutlu etmedi açıkçası; İlk 11 sözü vermiyorsanız maaş beklentim artar."`
        };
      }
      return {
        ok: true,
        wageMod: 1.0,
        moodText: `"Takım içi rekabete hazırım, kupa ve rotasyon maçlarında kendimi kanıtlarım."`
      };
    }

    // prospect
    if (player.age >= 24) {
      return {
        ok: false,
        wageMod: 1.30,
        moodText: `"Başkanım ${player.age} yaşındayım, artık 'geleceğin genç projesi' değilim! Net bir A Takım rolü istiyorum."`
      };
    }
    return {
      ok: true,
      wageMod: 0.93,
      moodText: `"Genç yaşta gelişim odaklı bir proje oyuncusu olarak kadroya katılmak benim için çok doğru adım!"`
    };
  }

  function submitClubOfferStage1(state, neg) {
    const p = neg.player;
    if (!p) return { clubAccepted: false, msg: "Oyuncu bulunamadı." };
    const winStatus = getTransferWindowStatus(state);
    if (!winStatus.isOpen) {
      return {
        clubAccepted: false,
        clubPatience: neg.clubPatience ?? 100,
        feedback: `🔒 Transfer Dönemi Kapalı! ${winStatus.detail}. Şimdilik oyuncuyu İzleme Listesine ekleyebilirsiniz.`
      };
    }
    if (p.transferStatus === "free") {
      neg.stage = 2;
      neg.clubAgreed = true;
      return { clubAccepted: true, msg: "Serbest oyuncu — doğrudan oyuncu ve menajer masasına geçildi!" };
    }

    const dealMode = neg.dealMode || (p.transferStatus === "loan" ? "loan_opt" : "buy");
    const isLoan = dealMode === "loan_opt" || dealMode === "loan_mand" || p.transferStatus === "loan";
    const isMandatoryLoan = dealMode === "loan_mand";
    const wantBuyOption = isLoan && (Boolean(neg.loanBuyOption) || dealMode === "loan_opt" || isMandatoryLoan);

    const swapPlayer = !isLoan && neg.swapPlayerId
      ? (state.squad || []).find((x) => x.id === neg.swapPlayerId && !x.isLoanedIn)
      : null;
    if (swapPlayer && state.squad.length <= 14) {
      return {
        clubAccepted: false,
        clubPatience: neg.clubPatience ?? 100,
        feedback: "Kadronuzda en az 14 oyuncu kalmalı; şu an takasla oyuncu veremezsiniz."
      };
    }
    const swapCredit = swapPlayer ? Math.round((swapPlayer.value || calcMarketValue(swapPlayer.ovr, swapPlayer.age, swapPlayer.pot)) * 0.92) : 0;

    const upfront = Math.max(0, Math.round(neg.offerFee || 0));
    const instWeeks = !isLoan ? Number(neg.installmentWeeks || 0) : 0;
    const instTotal = instWeeks > 0 ? Math.max(0, Math.round(neg.installmentTotal || 0)) : 0;
    const sellOn = !isLoan ? clamp(Number(neg.sellOn || 0), 0, 30) : 0;
    const perfBonus = !isLoan ? Math.max(0, Number(neg.perfBonus || 0)) : 0;

    if (state.cash < upfront) {
      return {
        clubAccepted: false,
        clubPatience: neg.clubPatience ?? 100,
        feedback: `Peşin ödeme için kasada ${formatEuro(upfront)} nakit yok! Peşinatı düşürüp taksit, kiralama veya oyuncu takası ekleyebilirsiniz.`
      };
    }

    const sdOvr = state.staff?.sportDirector?.ovr || 60;
    const sdDiscount = Math.min(0.06, Math.max(0, (sdOvr - 50) * 0.0020));
    const skillDiscount = getChairmanSkillBonus(state, "buyDiscount");
    const isYoungStar = p.age <= 22 && (p.pot || p.ovr) >= 84;
    const isContractedClub = p.transferStatus === "club";

    // Issue #9: Hem bonservisli hem kiralık transferde daha gerçekçi ve zorlayıcı kulüp beklentisi
    const baseFullAsk = p.transferStatus === "loan"
      ? Math.max(p.askingPrice || 0, Math.round((p.value * 0.14) / 10000) * 10000)
      : isLoan
        ? Math.max(75000, Math.round((p.value * (isMandatoryLoan ? 0.14 : 0.19)) / 10000) * 10000)
        : (p.askingPrice || p.value);

    // Satıcı kulüp direnci: listeye konmamış as oyuncular & genç yıldızlar kolay bırakılmaz!
    const clubReluctance = isLoan
      ? (p.transferStatus !== "loan" && p.ovr >= 78 && p.age >= 22 ? 1.22 : isContractedClub ? 1.12 : 1.0)
      : (isYoungStar && isContractedClub ? 1.18 : isContractedClub ? 1.12 : 1.0);

    // Ezeli rakip kulüpten doğrudan oyuncu almaya çalışılırsa kulüp bonservis beklentisi %35 artar
    const topDivClubs = (state.divisions[0]?.clubIds || []).slice(0, 4).map((cid) => state.clubs[cid]?.name);
    const isArchRival = topDivClubs.includes(state.clubs[state.userClubId]?.name) && topDivClubs.includes(p.sellerClub);
    const rivalPremium = isArchRival ? 1.35 : 1.0;

    // Transfer Çalımı (Rival Chairman Hijack Duel) — OVR >= 77 yıldızlarda sadece mali & prestij olarak o oyuncuyu alabilecek gerçekçi kulüpler devreye girer!
    const hijackShield = getChairmanSkillBonus(state, "hijackShield") > 0;
    if (!neg.hijackResolved && !neg.hijackRival && !isLoan && p.ovr >= 77 && Math.random() < (hijackShield ? 0.16 : 0.42)) {
      const eligibleRivals = getEligibleHijackRivals(state, p, baseFullAsk);
      if (eligibleRivals.length > 0) {
        const localRivals = eligibleRivals.filter((r) => r.country === state.countryId);
        const rv = pick(localRivals.length && Math.random() < 0.55 ? localRivals : eligibleRivals);
        const rawRivalBid = Math.round(((baseFullAsk * (hijackShield ? 1.08 : 1.16)) / 50000)) * 50000;
        const maxClubCap = rv.maxBidEuro ? Math.min(Math.round((baseFullAsk * 1.28) / 50000) * 50000, rv.maxBidEuro) : Math.round((baseFullAsk * 1.28) / 50000) * 50000;
        const bidEuro = Math.max(baseFullAsk, Math.min(Math.max(baseFullAsk, maxClubCap), Math.max(rawRivalBid, upfront + 250000)));
        neg.hijackRival = {
          chairmanName: rv.name,
          clubName: rv.club,
          tier: rv.tier || "continental",
          bidEuro
        };
        pushSocialPost(state, {
          handle: "@TransferSonDakika",
          name: "Transfer Son Dakika 🚨",
          tone: "warn",
          text: `FLAŞ ÇALIM! ${rv.club} Başkanı ${rv.name}, ${p.name} için masaya ${formatEuro(neg.hijackRival.bidEuro)} ile girdi! #TransferÇalımı`
        });
        return {
          clubAccepted: false,
          hijacked: true,
          hijackRival: neg.hijackRival,
          clubPatience: neg.clubPatience ?? 100,
          feedback: `🚨 TRANSFER ÇALIMI! ${rv.club} Başkanı ${rv.name}, ${p.name} için ${formatEuro(neg.hijackRival.bidEuro)} teklif sundu! Transferi bitirmek için teklifi eşitleyin/artırın veya takas ekleyin.`
        };
      }
    }

    const instDiscountFactor = instWeeks === 40 ? 0.80 : instWeeks === 20 ? 0.88 : 1.0;
    const effectiveClubOffer = upfront + swapCredit + Math.round(instTotal * instDiscountFactor) + Math.round(perfBonus * 0.50);
    const sellOnCredit = !isLoan ? sellOn * 0.0038 : 0;
    const buyOptPremium = wantBuyOption && !isMandatoryLoan ? Math.round(baseFullAsk * 0.22) : 0;
    let minClubDemand = Math.round(baseFullAsk * clubReluctance * rivalPremium * (1.06 - sdDiscount - skillDiscount - sellOnCredit)) + buyOptPremium;
    if (neg.hijackRival && !neg.hijackResolved) {
      const hijackReq = Math.round(neg.hijackRival.bidEuro * (hijackShield ? 0.96 : 1.02));
      minClubDemand = Math.max(minClubDemand, hijackReq);
    }

    if (effectiveClubOffer >= minClubDemand) {
      neg.clubAgreed = true;
      neg.hijackResolved = true;
      neg.stage = 2;
      const buyOptionFee = wantBuyOption
        ? Math.round((p.value * (isMandatoryLoan ? 1.02 : 1.12)) / 10000) * 10000
        : 0;
      neg.agreedClubTerms = {
        dealMode,
        isLoan,
        isMandatoryLoan,
        upfront,
        instWeeks,
        instTotal,
        sellOn,
        perfBonus,
        wantBuyOption,
        buyOptionFee,
        swapPlayerId: swapPlayer?.id || null,
        swapPlayerName: swapPlayer?.name || null,
        swapCredit
      };
      const hijackNote = neg.hijackRival ? ` (${neg.hijackRival.clubName} çalım girişimini boşa çıkardınız!)` : "";
      const swapNote = swapPlayer ? ` (${swapPlayer.name} takas dahil)` : "";
      const loanNote = isMandatoryLoan ? " [Zorunlu Satın Alma Opsiyonlu Kiralama]" : isLoan ? " [Opsiyonlu Kiralama]" : "";
      return {
        clubAccepted: true,
        msg: `🤝 ${p.sellerClub || "Kulüp"} yönetimiyle anlaşma sağlandı!${loanNote}${swapNote}${hijackNote} Şimdi ${p.name} ile maaş ve rol görüşmesine geçin.`
      };
    }

    const drop = Math.max(22, 42 - Math.round((sdOvr - 50) * 0.40));
    const nextPatience = Math.max(0, (neg.clubPatience ?? 100) - drop);
    const gapNeeded = Math.max(0, minClubDemand - swapCredit - Math.round(instTotal * instDiscountFactor) - Math.round(perfBonus * 0.50));
    const counterUpfront = Math.max(upfront + 5000, Math.ceil(gapNeeded / 5000) * 5000);

    const feedback = nextPatience <= 0
      ? `❌ ${p.sellerClub || "Kulüp"} yönetimi düşük teklifler nedeniyle görüşmeyi sonlandırdı!`
      : `🏛️ ${p.sellerClub || "Kulüp"} Sportif Direktörü: "Teklifiniz beklentimizin altında. Peşin ~${formatEuro(counterUpfront)} (veya takas/taksit/sonraki satış payı) bekliyoruz."`;

    return {
      clubAccepted: false,
      clubPatience: nextPatience,
      feedback,
      counterClub: {
        offerFee: counterUpfront
      }
    };
  }

  /* EVO-002: Deterministik Oyuncu Menajer Kişiliği & Şeffaf Komisyon Hesabı */
  function hashAgentKey(str) {
    const s = String(str || "oyuncu");
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function getPlayerAgentProfile(state, player) {
    const profiles = (window.GAME_DATA && window.GAME_DATA.agentProfiles && window.GAME_DATA.agentProfiles.length)
      ? window.GAME_DATA.agentProfiles
      : [
          { id: "hardball", name: "Sert Pazarlıkçı", icon: "💼", minPct: 6.0, maxPct: 8.0, wageMod: 1.05, patienceDropDelta: 6, desc: "Sıkı maaş pazarlığı ve yüksek imza komisyonu ister." },
          { id: "visionary", name: "Vizyon Odaklı", icon: "🎯", minPct: 4.0, maxPct: 6.0, wageMod: 0.99, patienceDropDelta: -2, desc: "Sportif proje ve kadro rolüne odaklanır." },
          { id: "family", name: "Aile Dostu", icon: "🏡", minPct: 3.0, maxPct: 5.0, wageMod: 0.96, patienceDropDelta: -5, desc: "Makul komisyon ve istikrarlı ortam arar." },
          { id: "super_agent", name: "Süper Menajer", icon: "👑", minPct: 6.0, maxPct: 8.0, wageMod: 1.06, patienceDropDelta: 4, desc: "Küresel yıldız ağı ve prestijli şartlar talep eder." }
        ];
    const seedKey = `${player?.name || ""}|${player?.pos || ""}|${player?.id || ""}`;
    const h1 = hashAgentKey(seedKey);
    const h2 = hashAgentKey(seedKey + "::rate");
    const chosen = profiles[h1 % profiles.length];
    const span = Math.max(0, (chosen.maxPct || 6) - (chosen.minPct || 3));
    const step = (h2 % 21) / 20;
    const baseCommissionPct = clamp(+((chosen.minPct || 3) + span * step).toFixed(1), 3.0, 8.0);
    return {
      ...chosen,
      baseCommissionPct
    };
  }

  function calcAgentCommission(state, player, dealContext = {}) {
    const profile = getPlayerAgentProfile(state, player);
    const baseRatePct = clamp(Number(profile.baseCommissionPct || 5), 3.0, 8.0);
    const discountFrac = getChairmanSkillBonus(state, "agentFeeDiscount");
    const hasSkillDiscount = discountFrac > 0;
    const discountPct = Math.round(discountFrac * 100);
    const effectiveRatePct = +(baseRatePct * (1 - discountFrac)).toFixed(2);

    const isFree = Boolean(dealContext.isFree ?? (player?.transferStatus === "free"));
    const isLoan = Boolean(
      dealContext.isLoan ||
      dealContext.dealMode === "loan_opt" ||
      dealContext.dealMode === "loan_mand" ||
      (!dealContext.dealMode && player?.transferStatus === "loan")
    );
    const upfront = Math.max(0, Number(dealContext.upfront || 0));
    const instTotal = Math.max(0, Number(dealContext.instTotal || 0));
    const swapCredit = Math.max(0, Number(dealContext.swapCredit || 0));
    const offerWage = Math.max(300, Number(dealContext.offerWage || player?.wage || 1000));
    const contractYears = clamp(Number(dealContext.contractYears || 3), 1, 5);
    const signingBonusOffer = Math.max(0, Number(dealContext.signingBonusOffer || 0));
    const playerVal = Math.max(10000, Number(player?.value || 50000));

    let baseAmount = playerVal;
    if (isLoan) {
      baseAmount = Math.max(upfront, offerWage * 52, Math.round(playerVal * 0.12));
    } else if (isFree) {
      baseAmount = Math.max(offerWage * 52 * contractYears * 0.5 + signingBonusOffer, Math.round(playerVal * 0.35));
    } else {
      const totalDeal = upfront + instTotal + swapCredit;
      baseAmount = totalDeal > 0 ? totalDeal : playerVal;
    }

    const rawFee = Math.round((baseAmount * (effectiveRatePct / 100)) / 500) * 500;
    const fee = Number.isFinite(rawFee) && rawFee > 0 ? Math.max(2500, rawFee) : 2500;

    return {
      profile,
      baseRatePct,
      effectiveRatePct,
      discountPct,
      fee,
      hasSkillDiscount
    };
  }

  function submitPlayerContractStage2(state, neg) {
    const p = neg.player;
    if (!p) return { accepted: false, msg: "Oyuncu bulunamadı." };
    const winStatus = getTransferWindowStatus(state);
    if (!winStatus.isOpen) {
      return {
        accepted: false,
        playerPatience: neg.playerPatience ?? 100,
        feedback: `🔒 Transfer Dönemi Kapalı! Resmi sözleşme tescili yalnızca açık transfer dönemlerinde yapılabilir (${winStatus.detail}).`
      };
    }

    const isFree = p.transferStatus === "free";
    const clubTerms = isFree
      ? { dealMode: "buy", isLoan: false, isMandatoryLoan: false, upfront: 0, instWeeks: 0, instTotal: 0, sellOn: 0, perfBonus: Math.max(0, Number(neg.perfBonus || 0)), wantBuyOption: false, buyOptionFee: 0, swapPlayerId: null, swapPlayerName: null, swapCredit: 0 }
      : (neg.agreedClubTerms || {
          dealMode: neg.dealMode || (p.transferStatus === "loan" ? "loan_opt" : "buy"),
          isLoan: p.transferStatus === "loan" || neg.dealMode === "loan_opt" || neg.dealMode === "loan_mand",
          isMandatoryLoan: neg.dealMode === "loan_mand",
          upfront: Math.max(0, Math.round(neg.offerFee || 0)),
          instWeeks: Number(neg.installmentWeeks || 0),
          instTotal: Math.max(0, Math.round(neg.installmentTotal || 0)),
          sellOn: clamp(Number(neg.sellOn || 0), 0, 30),
          perfBonus: Math.max(0, Number(neg.perfBonus || 0)),
          wantBuyOption: Boolean(neg.loanBuyOption) || neg.dealMode === "loan_opt" || neg.dealMode === "loan_mand",
          buyOptionFee: Math.round((p.value * 1.05) / 10000) * 10000,
          swapPlayerId: null,
          swapPlayerName: null,
          swapCredit: 0
        });
    const isLoan = Boolean(clubTerms.isLoan);

    if (!isFree && !neg.clubAgreed) {
      return { accepted: false, playerPatience: neg.playerPatience ?? 100, feedback: "Önce oyuncunun kulübüyle anlaşma sağlamalısınız!" };
    }

    const interest = getPlayerTransferInterest(state, p);
    const squadRole = neg.squadRole || "starter";
    const roleCheck = getRoleNegotiationReaction(state, p, squadRole);

    const signingBonusOffer = isLoan ? 0 : Math.max(0, Math.round(neg.signingBonusOffer ?? p.signingBonus ?? 0));
    const offerWage = Math.max(300, Math.round(neg.offerWage || p.wage));
    const contractYears = isLoan ? 1 : clamp(Number(neg.contractYears || 3), 1, 5);
    const releaseMult = isLoan ? 0 : Number(neg.releaseClauseMult || 0);

    const commInfo = calcAgentCommission(state, p, {
      isFree,
      isLoan,
      dealMode: clubTerms.dealMode,
      upfront: clubTerms.upfront,
      instTotal: clubTerms.instTotal,
      swapCredit: clubTerms.swapCredit || 0,
      offerWage,
      contractYears,
      signingBonusOffer
    });
    const agentProfile = commInfo.profile;
    const agentCommission = commInfo.fee;

    const immediateCashNeeded = clubTerms.upfront + signingBonusOffer + agentCommission;
    if (state.cash < immediateCashNeeded) {
      return {
        accepted: false,
        playerPatience: neg.playerPatience ?? 100,
        feedback: `Kulüp peşinatı (${formatEuro(clubTerms.upfront)}) + İmza parası (${formatEuro(signingBonusOffer)}) + Menajer komisyonu (${formatEuro(agentCommission)}, %${commInfo.effectiveRatePct}) için kasada ${formatEuro(immediateCashNeeded)} nakit olmalı!`
      };
    }

    const sdOvr = state.staff?.sportDirector?.ovr || 60;
    const sdDiscount = Math.max(0, (sdOvr - 45) * 0.0025);

    if (!roleCheck.ok) {
      const roleDrop = clamp(24 + (agentProfile.patienceDropDelta || 0), 16, 36);
      const nextP = Math.max(0, (neg.playerPatience ?? 100) - roleDrop);
      const suggestedRole = p.age >= 24 && squadRole === "prospect" ? "starter" : "starter";
      return {
        accepted: false,
        playerPatience: nextP,
        feedback: nextP <= 0
          ? `❌ ${p.name} ve ${agentProfile.name} menajeri sunulan kulüp rolünü kabul etmeyerek masadan kalktı!`
          : `🎙️ ${p.name}: ${roleCheck.moodText}`,
        counterPlayer: {
          offerWage: Math.max(offerWage, Math.round((p.wage * interest.wageMult) / 50) * 50),
          signingBonusOffer,
          suggestedRole
        }
      };
    }

    const releaseDiscount = releaseMult === 1.5 ? 0.92 : releaseMult === 2.2 ? 0.96 : 1.0;
    const expectedSignBonus = isLoan ? 0 : p.signingBonus;
    const bonusDiffRatio = expectedSignBonus > 0
      ? clamp((signingBonusOffer - expectedSignBonus) / Math.max(15000, p.wage * 40), -0.14, 0.14)
      : (signingBonusOffer > 0 ? 0.05 : 0);

    const yearsMod = contractYears >= 4 && p.age >= 29 ? 0.96 : contractYears === 1 && !isLoan ? 1.08 : 1.0;
    const loanWageFactor = isLoan ? 1.05 : 1.0;
    const visionaryBonus = agentProfile.id === "visionary" && contractYears >= 3 ? 0.98 : 1.0;
    const agentWageMod = (agentProfile.wageMod || 1.0) * visionaryBonus;
    const minAgentWage = Math.max(
      400,
      Math.round((p.wage * loanWageFactor * interest.wageMult * roleCheck.wageMod * agentWageMod * releaseDiscount * yearsMod * (1.06 - sdDiscount - bonusDiffRatio)) / 50) * 50
    );

    const minSignBonusRequired = isLoan
      ? 0
      : isFree
        ? Math.round(expectedSignBonus * 0.85)
        : Math.round(expectedSignBonus * 0.50);

    if (offerWage >= minAgentWage && signingBonusOffer >= minSignBonusRequired) {
      ensureV12Fields(state);
      const prevTopStar = [...(state.squad || [])].sort((a, b) => (b.wage || 0) - (a.wage || 0))[0];

      state.cash -= immediateCashNeeded;

      // Oyuncu + Para Takası uygulandıysa takas edilen oyuncuyu kadrodan çıkar
      if (clubTerms.swapPlayerId) {
        const idx = state.squad.findIndex((x) => x.id === clubTerms.swapPlayerId);
        if (idx !== -1) {
          const swappedOut = state.squad.splice(idx, 1)[0];
          state.lineupIds = (state.lineupIds || []).filter((id) => id !== swappedOut.id);
          evaluateClubLegendCandidate(state, swappedOut, "swap");
          recordTransferDeal(state, {
            playerName: swappedOut.name,
            pos: swappedOut.pos,
            age: swappedOut.age,
            ovr: swappedOut.ovr,
            fromClub: state.clubs[state.userClubId].name,
            toClub: p.sellerClub || "Takas Kulübü",
            fee: clubTerms.swapCredit || swappedOut.value,
            kind: "swap",
            isUserDeal: true
          });
        }
      }

      if (clubTerms.instWeeks > 0 && clubTerms.instTotal > 0) {
        state.transferInstallments = state.transferInstallments || [];
        state.transferInstallments.push({
          id: "inst_" + Math.random().toString(36).slice(2, 9),
          playerName: p.name,
          clubName: p.sellerClub || "Kulüp",
          weeklyPay: Math.max(500, Math.round(clubTerms.instTotal / clubTerms.instWeeks)),
          weeksLeft: clubTerms.instWeeks
        });
      }

      if (roleCheck.squadPenalty) {
        state.trust.squad = clamp(state.trust.squad + roleCheck.squadPenalty, 5, 100);
      }

      const releaseVal = releaseMult > 0 ? Math.round((p.value * releaseMult) / 10000) * 10000 : 0;
      const buyOptionFee = clubTerms.wantBuyOption ? (clubTerms.buyOptionFee || Math.round((p.value * 1.05) / 10000) * 10000) : 0;
      const prevSeller = isFree ? "Serbest" : (p.sellerClub || "Avrupa Kulübü");

      const signed = {
        ...p,
        wage: offerWage,
        contractYears,
        isLoanedIn: isLoan,
        mandatoryBuy: Boolean(clubTerms.isMandatoryLoan),
        buyOptionFee,
        sellOnPct: clubTerms.sellOn,
        perfBonus: clubTerms.perfBonus,
        perfBonusPaid: false,
        releaseClause: releaseVal,
        squadRole,
        isScoutedGem: false,
        transferListed: false,
        stamina: 96,
        morale: squadRole === "icon" ? 95 : squadRole === "starter" ? 90 : 85,
        seasonsAtClub: 1,
        jerseyNumber: null
      };

      state.squad.push(signed);
      assignMissingPlayerLegendFields(state);
      state.transferPool = state.transferPool.filter((x) => x.id !== p.id);
      state.shortlistIds = (state.shortlistIds || []).filter((id) => id !== p.id);
      autoPickLineup(state);
      state.clubs[state.userClubId].ovr = getSquadStrength(state.squad, state.lineupIds);

      const totalAgreedFee = clubTerms.upfront + clubTerms.instTotal + (clubTerms.swapCredit || 0);
      state.financeLog.unshift({
        week: state.week,
        title: `${isLoan ? "Kiralama" : isFree ? "İmza Parası" : clubTerms.swapPlayerName ? `Takas+Peşinat (${clubTerms.swapPlayerName})` : "Transfer Peşinatı + İmza"}: ${p.name} (Menajer %${commInfo.effectiveRatePct}: ${formatEuro(agentCommission)})`,
        amount: -immediateCashNeeded
      });

      recordTransferDeal(state, {
        playerName: p.name,
        pos: p.pos,
        age: p.age,
        ovr: p.ovr,
        fromClub: prevSeller,
        toClub: state.clubs[state.userClubId].name,
        fee: isFree ? signingBonusOffer : totalAgreedFee,
        kind: isFree ? "free" : isLoan ? "loan" : clubTerms.swapPlayerName ? "swap" : "transfer",
        isUserDeal: true
      });

      // Hoca Transfer Talebi karşılandı mı?
      let managerNote = "";
      if (state.managerDemand && !state.managerDemand.fulfilled && state.managerDemand.pos === p.pos && p.ovr >= state.managerDemand.minOvr) {
        state.managerDemand.fulfilled = true;
        state.managerTrust = clamp((state.managerTrust || 72) + 16, 10, 100);
        state.lockerRoomHarmony = clamp((state.lockerRoomHarmony || 78) + 6, 15, 100);
        managerNote = ` Teknik Direktör ${state.manager?.name || ""} istediği ${p.pos} takviyesi için size teşekkür etti (+16 Hoca İlişkisi)!`;
      }

      // Havalimanı Karşılaması & Global Forma Satış Patlaması (OVR >= 83 veya kulüp üstü yıldız)
      let airportWelcome = null;
      const clubOvrNow = state.clubs[state.userClubId].ovr || 72;
      if (p.ovr >= 83 || p.ovr >= clubOvrNow + 4) {
        state.trust.fans = clamp(state.trust.fans + 7, 5, 100);
        state.trust.media = clamp(state.trust.media + 6, 5, 100);
        state.merchBoostWeeks = Math.max(state.merchBoostWeeks || 0, 6);
        const shirtBoom = Math.round(p.value * 0.018);
        state.cash += shirtBoom;
        state.financeLog.unshift({ week: state.week, title: `✈️ Havalimanı Karşılaması & İlk Gün Forma Satışı: ${p.name}`, amount: shirtBoom });
        const clubTag = state.clubs[state.userClubId].short || "KULÜP";
        pushSocialPost(state, {
          handle: `@${clubTag}Tribun`,
          name: `${state.clubs[state.userClubId].name} Taraftarı 🔥`,
          tone: "good",
          text: `✈️ HAVALİMANI YIKILIYOR! Binlerce taraftar ${p.name} için meşalelerle terminalde! İlk gün forma geliri +${formatEuro(shirtBoom)}! #HavalimanıDoldu #${p.name.replace(/\s+/g, "")}`,
          likes: randInt(14200, 58000),
          retweets: randInt(3200, 12500)
        });
        airportWelcome = { playerName: p.name, ovr: p.ovr, shirtBoom };
      } else if (p.ovr >= clubOvrNow) {
        state.trust.fans = clamp(state.trust.fans + 4, 5, 100);
        state.trust.media = clamp(state.trust.media + 3, 5, 100);
      }

      // Soyunma Odası Yıldız Egosu Kontrolü: Yeni transfer mevcut yıldızdan %30+ fazla kazanıyorsa
      if (prevTopStar && prevTopStar.id !== signed.id && offerWage >= (prevTopStar.wage || 1000) * 1.32 && prevTopStar.ovr >= 76 && !state.egoConflict) {
        state.egoConflict = {
          playerId: prevTopStar.id,
          playerName: prevTopStar.name,
          newStarName: p.name,
          currentWage: prevTopStar.wage,
          demandedWage: Math.round((prevTopStar.wage * 1.18) / 500) * 500,
          reason: `${prevTopStar.name}, yeni transfer ${p.name}'in maaşını duyunca soyunma odasında eşitlik ve maaş iyileştirmesi talep etti.`
        };
        state.lockerRoomHarmony = clamp((state.lockerRoomHarmony || 78) - 8, 15, 100);
      }

      grantChairmanXp(state, neg.hijackRival ? 35 : 20, `${p.name} transferi tamamlandı`);
      saveGame(state);

      const roleTitle = SQUAD_ROLE_META[squadRole]?.short || "İlk 11";
      const dealSuffix = clubTerms.isMandatoryLoan
        ? " (Zorunlu Satın Alma Opsiyonlu Kiralık)"
        : isLoan
          ? " (Satın Alma Opsiyonlu Kiralık)"
          : clubTerms.swapPlayerName
            ? ` (${clubTerms.swapPlayerName} takas dahil)`
            : "";
      return {
        accepted: true,
        airportWelcome,
        agentCommission,
        agentProfile,
        msg: `✍️ ${p.name} (${roleTitle})${dealSuffix} ${contractYears} yıllığına imzayı attı! (Menajer komisyonu: ${formatEuro(agentCommission)})${managerNote}`
      };
    }

    const baseDrop = Math.max(15, 30 - Math.round((sdOvr - 50) * 0.35));
    const drop = clamp(baseDrop + (agentProfile.patienceDropDelta || 0), 10, 42);
    const nextPatience = Math.max(0, (neg.playerPatience ?? 100) - drop);
    const counterWage = Math.max(offerWage, minAgentWage);
    const counterBonus = Math.max(signingBonusOffer, minSignBonusRequired);

    const feedback = nextPatience <= 0
      ? `❌ ${agentProfile.icon} ${agentProfile.name} menajer masadan kalktı! ${p.name} ile kişisel şartlarda anlaşma sağlanamadı.`
      : `${agentProfile.icon} ${agentProfile.name}: "Kulübümle anlaştığınız için teşekkürler Başkanım; ancak ${p.name} için en az ${formatEuro(counterWage)}/hft maaş${counterBonus > signingBonusOffer ? ` ve ${formatEuro(counterBonus)} imza parası` : ""} talep ediyoruz (Menajer komisyonu: %${commInfo.effectiveRatePct})."`;

    return {
      accepted: false,
      playerPatience: nextPatience,
      feedback,
      counterPlayer: {
        offerWage: counterWage,
        signingBonusOffer: counterBonus,
        suggestedRole: squadRole
      }
    };
  }

  /* Geriye dönük tek çağrı uyumluluğu */
  function submitTransferNegotiation(state, neg) {
    if (neg.player?.transferStatus !== "free" && !neg.clubAgreed) {
      const r1 = submitClubOfferStage1(state, neg);
      if (!r1.clubAccepted) {
        return {
          accepted: false,
          patience: r1.clubPatience,
          feedback: r1.feedback,
          counter: { offerFee: r1.counterClub?.offerFee || neg.offerFee, offerWage: neg.offerWage }
        };
      }
    }
    const r2 = submitPlayerContractStage2(state, neg);
    if (r2.accepted) return r2;
    return {
      accepted: false,
      patience: r2.playerPatience,
      feedback: r2.feedback,
      counter: { offerFee: neg.offerFee, offerWage: r2.counterPlayer?.offerWage || neg.offerWage }
    };
  }

  function toggleShortlistPlayer(state, playerId) {
    state.shortlistIds = state.shortlistIds || [];
    const p = (state.transferPool || []).find((x) => x.id === playerId);
    if (!p) return { ok: false, msg: "Oyuncu bulunamadı." };
    if (state.shortlistIds.includes(playerId)) {
      state.shortlistIds = state.shortlistIds.filter((id) => id !== playerId);
      saveGame(state);
      return { ok: true, added: false, msg: `${p.name} İzleme Listesinden çıkarıldı.` };
    }
    state.shortlistIds.unshift(playerId);
    saveGame(state);
    return { ok: true, added: true, msg: `⭐ ${p.name} İzleme Listesine eklendi! Transfer dönemi açıldığında kolayca ulaşabilirsiniz.` };
  }

  function buildTransferUniverse(country, squadNamesSet) {
    const pool = [];
    const seen = new Set(squadNamesSet);

    Object.entries(window.GAME_DATA.realRosters || {}).forEach(([clubName, roster]) => {
      (roster.players || []).forEach(([rawName, pos, age, ovr, pot]) => {
        const name = rawName.trim();
        if (seen.has(name)) return;
        seen.add(name);
        let initStatus = "club";
        if (age <= 20 && ovr <= 74 && Math.random() < 0.55) initStatus = "loan";
        else if (ovr <= 80 && Math.random() < 0.14) initStatus = "listed";
        pool.push(createPlayerObj({
          name, pos, age, ovr, pot, tierLevel: 1,
          sellerClub: clubName,
          transferStatus: initStatus
        }));
      });
    });

    (window.GAME_DATA.worldDatabase || []).forEach(([rawName, pos, age, ovr, pot, seller, status]) => {
      const name = rawName.trim();
      if (seen.has(name)) return;
      seen.add(name);
      const tierGuess = ovr >= 73 ? 1 : ovr >= 65 ? 2 : ovr >= 58 ? 3 : 4;
      let dynStatus = status;
      // Başlangıçta bile bazı serbestlerin kulübü olsun, bazı kulüp oyuncuları boşa çıksın ki her kariyer farklı yaşasın!
      if (status === "free" && Math.random() < 0.25) {
        dynStatus = "club";
        seller = pick(getRealisticBuyerPool(ovr, 0));
      } else if (status === "listed" && Math.random() < 0.18) {
        dynStatus = "free";
        seller = "Serbest Oyuncu";
      }
      pool.push(createPlayerObj({ name, pos, age, ovr, pot, tierLevel: tierGuess, sellerClub: seller, transferStatus: dynStatus }));
    });

    const statuses = ["listed", "club", "loan", "free", "listed", "club"];
    const positions = ["KL", "DF", "DF", "OS", "OS", "FV", "FV"];
    country.tiers.forEach((t) => {
      for (let i = 0; i < 16; i++) {
        const pos = positions[i % positions.length];
        const status = statuses[(i + randInt(0, 5)) % statuses.length];
        const age = status === "loan" ? randInt(18, 22) : status === "free" ? randInt(23, 34) : randInt(19, 32);
        const ovr = clamp(t.baseOvr + randInt(-4, 4), 49, 83);
        const pot = clamp(ovr + (age <= 22 ? randInt(5, 13) : randInt(0, 3)), ovr, 89);
        const seller = status === "free" ? "Serbest Oyuncu" : pick(t.clubs)[0];
        pool.push(createPlayerObj({ name: generatePersonName(country), pos, age, ovr, pot, tierLevel: t.level, sellerClub: seller, transferStatus: status }));
      }
    });

    return pool;
  }

  function normalizePlayerKey(name) {
    return String(name || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ı/g, "i").replace(/İ/g, "i")
      .replace(/ø/g, "o").replace(/Ø/g, "o")
      .replace(/ł/g, "l").replace(/Ł/g, "l")
      .replace(/đ/g, "d").replace(/Đ/g, "d")
      .replace(/ß/g, "ss")
      .toLowerCase()
      .trim()
      .replace(/\s+/g, " ");
  }

  /* Mevcut localStorage kayıtlarına yeni eklenen Transfermarkt oyuncularını tekil olarak senkronize eder */
  function syncTransferDatabase(state) {
    if (!state || !Array.isArray(state.transferPool)) return 0;
    const seen = new Set();
    const register = (p) => {
      if (p?.name) seen.add(normalizePlayerKey(p.name));
    };
    (state.squad || []).forEach(register);
    (state.loanedOutPlayers || []).forEach(register);
    (state.transferPool || []).forEach(register);

    const userClubName = state.clubs?.[state.userClubId]?.name || "";
    let added = 0;

    Object.entries(window.GAME_DATA?.realRosters || {}).forEach(([clubName, roster]) => {
      if (clubName === userClubName) return;
      (roster.players || []).forEach(([rawName, pos, age, ovr, pot]) => {
        const name = String(rawName || "").trim();
        const key = normalizePlayerKey(name);
        if (!key || seen.has(key)) return;
        seen.add(key);
        const initStatus = age <= 20 && ovr <= 74 ? "loan" : "club";
        state.transferPool.push(createPlayerObj({
          name, pos, age, ovr, pot, tierLevel: 1,
          sellerClub: clubName,
          transferStatus: initStatus
        }));
        added++;
      });
    });

    (window.GAME_DATA?.worldDatabase || []).forEach(([rawName, pos, age, ovr, pot, seller, status]) => {
      const name = String(rawName || "").trim();
      const key = normalizePlayerKey(name);
      if (!key || seen.has(key)) return;
      seen.add(key);
      const tierGuess = ovr >= 73 ? 1 : ovr >= 65 ? 2 : ovr >= 58 ? 3 : 4;
      state.transferPool.push(createPlayerObj({
        name, pos, age, ovr, pot, tierLevel: tierGuess,
        sellerClub: seller,
        transferStatus: status || "club"
      }));
      added++;
    });

    return added;
  }

  function getRealisticRecommendations(state) {
    const clubOvr = state.clubs[state.userClubId]?.ovr || 65;
    const topRivals = new Set(
      (state.divisions[0]?.clubIds || []).slice(0, 4).map((cid) => state.clubs[cid]?.name)
    );
    const userIsTopRival = topRivals.has(state.clubs[state.userClubId]?.name);

    return (state.transferPool || [])
      .filter((p) => {
        if (p.transferStatus === "free") return false;
        if (userIsTopRival && topRivals.has(p.sellerClub) && p.transferStatus === "club") return false;
        const diff = p.ovr - clubOvr;
        if (diff > 3 || diff < -5) return false;
        const interest = getPlayerTransferInterest(state, p);
        return interest.code === "yes" || (interest.code === "hard" && p.age >= 30);
      })
      .sort((a, b) => {
        const sA = (a.isScoutedGem ? 12 : 0) + (a.transferStatus === "listed" || a.transferStatus === "loan" ? 5 : 0) + a.ovr;
        const sB = (b.isScoutedGem ? 12 : 0) + (b.transferStatus === "listed" || b.transferStatus === "loan" ? 5 : 0) + b.ovr;
        return sB - sA;
      })
      .slice(0, 14);
  }

  function exerciseLoanBuyOption(state, playerId) {
    const p = state.squad.find((x) => x.id === playerId);
    if (!p || !p.isLoanedIn || !p.buyOptionFee) return { ok: false, msg: "Satın alma opsiyonu bulunmuyor." };
    if (state.cash < p.buyOptionFee) {
      return { ok: false, msg: `Opsiyonu kullanmak için kasada ${formatEuro(p.buyOptionFee)} olmalı!` };
    }
    state.cash -= p.buyOptionFee;
    p.isLoanedIn = false;
    p.contractYears = 3;
    const paid = p.buyOptionFee;
    p.buyOptionFee = 0;
    p.morale = clamp(p.morale + 10, 20, 99);
    state.financeLog.unshift({ week: state.week, title: `Kiralık Opsiyon Bonservisi: ${p.name}`, amount: -paid });
    recordTransferDeal(state, {
      playerName: p.name,
      pos: p.pos,
      age: p.age,
      ovr: p.ovr,
      fromClub: p.sellerClub || "Kulüp",
      toClub: state.clubs[state.userClubId].name,
      fee: paid,
      kind: "transfer",
      isUserDeal: true
    });
    saveGame(state);
    return { ok: true, msg: `✍️ ${p.name} satın alma opsiyonu (${formatEuro(paid)}) kullanılarak 3 yıllığına bonservisiyle kadroya katıldı!` };
  }

  function renewPlayerContract(state, playerId, { addYears = 2, releaseMult = 0 } = {}) {
    const p = state.squad.find((x) => x.id === playerId);
    if (!p) return { ok: false, msg: "Oyuncu bulunamadı." };
    if (p.isLoanedIn) return { ok: false, msg: "Kiralık oyuncuyla sözleşme uzatılamaz." };

    const signBonus = Math.round(p.wage * (addYears === 3 ? 8 : addYears === 2 ? 6 : 4));
    if (state.cash < signBonus) return { ok: false, msg: `İmza parası için ${formatEuro(signBonus)} gerekli!` };

    const wageRaise = releaseMult === 1.6 ? 1.05 : releaseMult === 2.2 ? 1.09 : 1.13;
    state.cash -= signBonus;
    p.contractYears = clamp(p.contractYears + addYears, 1, 5);
    p.wage = Math.round((p.wage * wageRaise) / 50) * 50;
    p.releaseClause = releaseMult > 0 ? Math.round((p.value * releaseMult) / 10000) * 10000 : 0;
    p.morale = clamp(p.morale + 8, 20, 99);
    state.financeLog.unshift({ week: state.week, title: `Sözleşme Uzatma İmza Parası: ${p.name}`, amount: -signBonus });
    saveGame(state);
    return {
      ok: true,
      msg: `✍️ ${p.name} ile +${addYears} yıl sözleşme yenilendi${p.releaseClause ? ` (Serbest Kalma: ${formatEuro(p.releaseClause)})` : ""}.`
    };
  }

  function togglePlayerTransferList(state, playerId, askingType = "market") {
    const p = state.squad.find((x) => x.id === playerId);
    if (!p) return { ok: false, msg: "Oyuncu bulunamadı." };
    if (p.isLoanedIn) return { ok: false, msg: "Kiralık oyuncuyu satamazsınız." };

    if (p.transferListed && p.askingType === askingType) {
      p.transferListed = false;
      p.listedWeeks = 0;
      saveGame(state);
      return { ok: true, msg: `${p.name} transfer listesinden çıkarıldı.` };
    }
    p.transferListed = true;
    p.askingType = askingType;
    if (!p.listedWeeks) p.listedWeeks = 0;
    p.morale = clamp(p.morale - 3, 20, 99);
    saveGame(state);
    const label = askingType === "discount" ? "İndirimli (%80)" : askingType === "high" ? "Yüksek (%125)" : "Piyasa Değeri";
    return { ok: true, msg: `📋 ${p.name} (${label}) Transfer Listesine eklendi.` };
  }

  function releasePlayerWithSeverance(state, playerId) {
    const p = state.squad.find((x) => x.id === playerId);
    if (!p) return { ok: false, msg: "Oyuncu bulunamadı." };
    if (state.squad.length <= 15) return { ok: false, msg: "Kadroda en az 15 futbolcu kalmalıdır." };

    const severance = Math.round(p.wage * Math.max(1, p.contractYears) * 12);
    if (state.cash < severance) return { ok: false, msg: `Fesih tazminatı için ${formatEuro(severance)} gerekli!` };

    state.cash -= severance;
    evaluateClubLegendCandidate(state, p, "released");
    state.squad = state.squad.filter((x) => x.id !== playerId);
    state.incomingOffers = (state.incomingOffers || []).filter((o) => o.playerId !== playerId);
    ensureValidLineup(state);
    state.clubs[state.userClubId].ovr = getSquadStrength(state.squad, state.lineupIds);
    saveGame(state);
    return { ok: true, msg: `${p.name} ile sözleşme ${formatEuro(severance)} tazminat ödenerek feshedildi.` };
  }

  function processWeeklyTransferOffers(state, isDailyTick = false) {
    const curDay = state.dayOfSeason || 1;
    const winStatus = getTransferWindowStatus(state);
    state.incomingOffers = (state.incomingOffers || []).filter((o) => {
      if (o.expiresDay != null) return o.expiresDay >= curDay && winStatus.isOpen;
      return o.expiresWeek >= state.week && winStatus.isOpen;
    });
    if (!winStatus.isOpen) return false;

    const userClubName = state.clubs?.[state.userClubId]?.name || "";
    const sdBoost = 1 + ((state.staff?.sportDirector?.ovr || 60) - 55) * 0.01;
    const rateScale = isDailyTick ? (winStatus.isDeadline ? 0.65 : 0.22) : 1.0;
    const windowEndDay = winStatus.windowType === "summer" ? SUMMER_WINDOW_END : WINTER_WINDOW_END;
    let receivedNewOffer = false;

    if ((state.sellOnClausesOwned || []).length > 0 && Math.random() < 0.045 * rateScale) {
      const idx = randInt(0, state.sellOnClausesOwned.length - 1);
      const item = state.sellOnClausesOwned[idx];
      const windfall = Math.max(25000, Math.round((item.estValue * 1.25 * (item.pct / 100)) / 5000) * 5000);
      state.sellOnClausesOwned.splice(idx, 1);
      state.cash += windfall;
      state.financeLog.unshift({ week: state.week, title: `Satıştan Pay Geliri: ${item.playerName} (%${item.pct})`, amount: windfall });
      state.inbox.unshift({
        id: "sellon_" + Date.now(),
        week: state.week,
        unread: true,
        kind: "news",
        title: `💶 Sonraki Satıştan Pay Müjdesi: +${formatEuro(windfall)}!`,
        body: `Eski oyuncumuz ${item.playerName}, ${item.clubName} tarafından başka bir kulübe satıldı! Sözleşmedeki %${item.pct} pay maddemiz gereği kasamıza +${formatEuro(windfall)} aktarıldı.`
      });
    }

    state.squad.forEach((p) => {
      if (p.isLoanedIn) return;
      if (!isDailyTick && p.transferListed) p.listedWeeks = (p.listedWeeks || 0) + 1;
      if (state.incomingOffers.some((o) => o.playerId === p.id)) return;

      const expDay = Math.min(windowEndDay, curDay + 9);
      const expDateLabel = formatDayOfSeason(state.year, expDay).shortDate;

      if (p.releaseClause > 0 && p.releaseClause <= p.value * 1.75 && (p.goals >= 5 || p.ovr >= 75) && Math.random() < 0.035 * rateScale) {
        const rcBuyers = getRealisticBuyerPool(p.ovr, p.releaseClause).filter((b) => b !== userClubName);
        const buyer = pick(rcBuyers) || "Avrupa Kulübü";
        const offer = {
          id: "of_" + Math.random().toString(36).slice(2, 9),
          playerId: p.id,
          playerName: p.name,
          buyerClub: buyer.trim(),
          amount: p.releaseClause,
          sellOnForUs: 0,
          isReleaseClause: true,
          bargained: true,
          week: state.week,
          expiresWeek: state.week + 2,
          expiresDay: expDay,
          expiresDateText: expDateLabel
        };
        state.incomingOffers.unshift(offer);
        receivedNewOffer = true;
        state.inbox.unshift({
          id: "inb_" + offer.id, week: state.week, unread: true, kind: "news",
          title: `⚡ Serbest Kalma Maddesi: ${p.name} (${offer.buyerClub})`,
          body: `${offer.buyerClub}, ${p.name}'in ${formatEuro(p.releaseClause)} tutarındaki serbest kalma bedelini masaya koydu!`
        });
        return;
      }

      let prob = 0;
      if (p.transferListed) {
        prob = (p.age <= 23 ? 0.32 : p.age <= 28 ? 0.23 : p.age <= 31 ? 0.14 : 0.07) * sdBoost * rateScale;
        if (p.askingType === "discount") prob *= 1.75;
        else if (p.askingType === "high") prob *= 0.32;
        if (p.goals >= 4) prob += 0.06 * rateScale;
      } else if ((p.goals >= 5 || p.ovr >= 76) && p.age <= 26) {
        prob = 0.032 * rateScale;
      }

      if (Math.random() < prob) {
        const mult = p.askingType === "discount" ? 0.72 + Math.random() * 0.14 : p.askingType === "high" ? 1.12 + Math.random() * 0.16 : 0.88 + Math.random() * 0.20;
        const amount = Math.max(20000, Math.round((p.value * mult) / 5000) * 5000);
        const realisticBuyers = getRealisticBuyerPool(p.ovr, amount).filter((b) => b !== userClubName);
        const buyer = pick(realisticBuyers) || "Avrupa Kulübü";
        const offer = {
          id: "of_" + Math.random().toString(36).slice(2, 9),
          playerId: p.id, playerName: p.name, buyerClub: buyer,
          amount, sellOnForUs: 0, bargained: false,
          week: state.week, expiresWeek: state.week + 2,
          expiresDay: expDay,
          expiresDateText: expDateLabel
        };
        state.incomingOffers.unshift(offer);
        receivedNewOffer = true;
        state.inbox.unshift({
          id: "inb_" + offer.id, week: state.week, unread: true, kind: "news",
          title: `📩 Resmi Teklif: ${p.name} (${buyer})`,
          body: `${buyer}, ${p.name} için ${formatEuro(amount)} bonservis teklif etti (Son yanıt: ${expDateLabel}).`
        });
      }
    });
    return receivedNewOffer;
  }

  function counterIncomingOffer(state, offerId) {
    const offer = (state.incomingOffers || []).find((o) => o.id === offerId);
    if (!offer) return { ok: false, msg: "Teklif bulunamadı." };
    if (offer.bargained) return { ok: false, msg: "Bu teklif için zaten son pazarlık yapıldı." };

    const sdOvr = state.staff?.sportDirector?.ovr || 60;
    const acceptProb = clamp(0.58 + (sdOvr - 55) * 0.008, 0.45, 0.86);
    const roll = Math.random();

    if (roll < acceptProb) {
      const bump = 1.15 + Math.random() * 0.08;
      offer.amount = Math.round((offer.amount * bump) / 5000) * 5000;
      offer.sellOnForUs = 15;
      offer.bargained = true;
      saveGame(state);
      return {
        ok: true,
        msg: `🔥 Sıkı pazarlık sonuç verdi! ${offer.buyerClub} teklifi ${formatEuro(offer.amount)} + %15 Sonraki Satış Payı seviyesine yükseltti!`
      };
    }
    if (roll < acceptProb + 0.22) {
      offer.bargained = true;
      saveGame(state);
      return {
        ok: true,
        msg: `⚖️ ${offer.buyerClub} artışı reddetti ve ${formatEuro(offer.amount)} olan son teklifinde diretti.`
      };
    }

    state.incomingOffers = state.incomingOffers.filter((o) => o.id !== offerId);
    saveGame(state);
    return {
      ok: false,
      msg: `❌ ${offer.buyerClub} karşı talebimizi yüksek bularak masadan çekildi!`
    };
  }

  function respondIncomingOffer(state, offerId, accept) {
    const offer = (state.incomingOffers || []).find((o) => o.id === offerId);
    if (!offer) return { ok: false, msg: "Teklif süresi dolmuş." };
    if (accept && !getTransferWindowStatus(state).isOpen) {
      state.incomingOffers = state.incomingOffers.filter((o) => o.id !== offerId);
      saveGame(state);
      return { ok: false, msg: "🔒 Transfer dönemi kapandığı için oyuncu satışı resmileştirilemedi!" };
    }
    state.incomingOffers = state.incomingOffers.filter((o) => o.id !== offerId);
    if (!accept) { saveGame(state); return { ok: true, msg: `${offer.buyerClub} teklifi reddedildi.` }; }
    if (state.squad.length <= 15) return { ok: false, msg: "Kadroda en az 15 oyuncu kalmalıdır!" };
    const p = state.squad.find((x) => x.id === offer.playerId);
    if (!p) return { ok: false, msg: "Oyuncu bulunamadı." };

    const formerClubCut = p.sellOnPct ? Math.round(offer.amount * (p.sellOnPct / 100)) : 0;
    const netProceeds = offer.amount - formerClubCut;

    state.cash += netProceeds;
    if (offer.sellOnForUs > 0) {
      state.sellOnClausesOwned = state.sellOnClausesOwned || [];
      state.sellOnClausesOwned.push({
        playerName: p.name,
        clubName: offer.buyerClub,
        pct: offer.sellOnForUs,
        estValue: Math.max(p.value, offer.amount)
      });
    }

    evaluateClubLegendCandidate(state, p, "sold");
    state.squad = state.squad.filter((x) => x.id !== p.id);
    // Satılan oyuncu havuza yeni kulübüyle dönsün
    state.transferPool.unshift(createPlayerObj({
      name: p.name,
      pos: p.pos,
      age: p.age,
      ovr: p.ovr,
      pot: p.pot,
      tierLevel: getUserDivision(state).level,
      sellerClub: offer.buyerClub,
      transferStatus: "club"
    }));

    ensureValidLineup(state);
    state.clubs[state.userClubId].ovr = getSquadStrength(state.squad, state.lineupIds);
    state.financeLog.unshift({
      week: state.week,
      title: `Oyuncu Satışı: ${p.name} (${offer.buyerClub})${formerClubCut > 0 ? ` [-%${p.sellOnPct} Eski Kulüp]` : ""}`,
      amount: netProceeds
    });

    recordTransferDeal(state, {
      playerName: p.name,
      pos: p.pos,
      age: p.age,
      ovr: p.ovr,
      fromClub: state.clubs[state.userClubId].name,
      toClub: offer.buyerClub,
      fee: offer.amount,
      kind: "transfer",
      isUserDeal: true
    });

    saveGame(state);
    return {
      ok: true,
      msg: `🤝 ${p.name}, ${offer.buyerClub} kulübüne satıldı! Net kasa girişi: +${formatEuro(netProceeds)}${offer.sellOnForUs ? ` (+%${offer.sellOnForUs} sonraki satış payı korundu)` : ""}.`
    };
  }

  /* İlk 11 Seçici */
  function isPlayerAvailable(p) {
    return (p.injuryWeeks || 0) <= 0 && (p.suspendedMatches || 0) <= 0;
  }

  function autoPickLineup(state) {
    const formKey = state.formation || "4-3-3";
    const form = window.GAME_DATA.formations[formKey] || window.GAME_DATA.formations["4-3-3"];
    const chosen = [];
    const used = new Set();

    const fitPool = state.squad.filter(isPlayerAvailable);
    const sourcePool = fitPool.length >= 11 ? fitPool : state.squad;

    ["KL", "DF", "OS", "FV"].forEach((pos) => {
      const need = form.counts[pos] || 1;
      sourcePool
        .filter((p) => p.pos === pos && !used.has(p.id))
        .sort((a, b) => {
          const scoreA = a.ovr + (a.stamina ?? 90) * 0.08 + a.morale * 0.03;
          const scoreB = b.ovr + (b.stamina ?? 90) * 0.08 + b.morale * 0.03;
          return scoreB - scoreA;
        })
        .slice(0, need)
        .forEach((p) => { chosen.push(p.id); used.add(p.id); });
    });

    if (chosen.length < 11) {
      sourcePool
        .filter((p) => !used.has(p.id))
        .sort((a, b) => b.ovr - a.ovr)
        .slice(0, 11 - chosen.length)
        .forEach((p) => chosen.push(p.id));
    }
    state.lineupIds = chosen.slice(0, 11);
    return state.lineupIds;
  }

  function ensureValidLineup(state) {
    const validSet = new Set(state.squad.map((p) => p.id));
    state.lineupIds = (state.lineupIds || []).filter((id) => {
      if (!validSet.has(id)) return false;
      const p = state.squad.find((x) => x.id === id);
      return p && isPlayerAvailable(p);
    });
    if (state.lineupIds.length !== 11) autoPickLineup(state);
  }

  function swapLineupPlayers(state, idA, idB) {
    if (idA === idB) return { ok: false, msg: "" };
    const pA = state.squad.find((x) => x.id === idA);
    const pB = state.squad.find((x) => x.id === idB);
    if ((pA && !isPlayerAvailable(pA)) || (pB && !isPlayerAvailable(pB))) {
      return { ok: false, msg: "Sakat veya kart cezalı oyuncu İlk 11'e alınamaz!" };
    }
    ensureValidLineup(state);
    const inA = state.lineupIds.indexOf(idA);
    const inB = state.lineupIds.indexOf(idB);
    if (inA !== -1 && inB !== -1) {
      const tmp = state.lineupIds[inA];
      state.lineupIds[inA] = state.lineupIds[inB];
      state.lineupIds[inB] = tmp;
    } else if (inA !== -1 && inB === -1) state.lineupIds[inA] = idB;
    else if (inA === -1 && inB !== -1) state.lineupIds[inB] = idA;
    state.clubs[state.userClubId].ovr = getSquadStrength(state.squad, state.lineupIds);
    saveGame(state);
    return { ok: true, msg: "İlk 11 değişikliği yapıldı!" };
  }

  function getSquadStrength(squad, lineupIds = null) {
    if (!squad || !squad.length) return 60;
    let starters = [];
    if (lineupIds && lineupIds.length === 11) {
      starters = lineupIds.map((id) => squad.find((p) => p.id === id)).filter(Boolean);
    }
    if (starters.length < 11) starters = [...squad].sort((a, b) => b.ovr - a.ovr).slice(0, 11);
    const avg = starters.reduce((s, p) => {
      const stamPenalty = Math.max(0, 75 - (p.stamina ?? 90)) * 0.08;
      return s + p.ovr - stamPenalty + (p.morale - 70) * 0.03;
    }, 0) / starters.length;
    return Math.round(avg);
  }

  function getPlayerMoodQuote(player, isStarter) {
    if ((player.injuryWeeks || 0) > 0) {
      return `"Başkanım tedavim devam ediyor, yaklaşık ${player.injuryWeeks} hafta içinde sahalara dönmek için sabırsızlanıyorum."`;
    }
    if ((player.suspendedMatches || 0) > 0) {
      return `"Kart cezam nedeniyle bu hafta tribündeyim Başkanım, takımı yalnız bıraktığım için üzgünüm."`;
    }
    if ((player.stamina ?? 90) < 65) {
      return `"Üst üste maçlardan dolayı kaslarımda yorgunluk var Başkanım, 1 hafta dinlenirsem çok daha diri dönerim."`;
    }
    if (player.transferListed) {
      return `"Başkanım beni transfer listesine koyduğunuzu duydum. Menajerim kulüplerle görüşüyor..."`;
    }
    if ((player.squadRole === "icon" || player.squadRole === "star") && !isStarter) {
      return `"Başkanım kulüp ikonu sözüyle geldim ama yedek kulübesindeyim, sahada liderlik yapmak istiyorum!"`;
    }
    if (player.morale >= 82) {
      return isStarter
        ? `"Başkanım bu büyük taraftarın önünde oynamak gurur verici!"`
        : `"Başkanım her an göreve hazırım, idmanlarda tam güç çalışıyorum!"`;
    }
    if (player.morale >= 58) {
      return isStarter
        ? `"Takımda odak yüksek Başkanım, hedefimize emin adımlarla yürüyoruz."`
        : `"Başkanım rotasyonda daha fazla süre bulmak istiyorum."`;
    }
    return `"Son haftalarda moralim bozuk Başkanım, desteğinize ihtiyacım var."`;
  }

  function talkToPlayer(state, playerId, action) {
    const p = state.squad.find((x) => x.id === playerId);
    if (!p) return { ok: false, msg: "Oyuncu bulunamadı." };
    if (p.lastTalkWeek === state.week && action !== "bonus_gift") {
      return { ok: false, msg: `${p.name} ile bu hafta zaten görüştünüz.` };
    }
    p.lastTalkWeek = state.week;

    if (action === "praise") {
      const gain = randInt(6, 10);
      p.morale = clamp(p.morale + gain, 15, 99);
      saveGame(state);
      return { ok: true, msg: `👏 ${p.name} moral buldu (+${gain}).` };
    }
    if (action === "push") {
      if (p.personality === "Duygusal" && p.morale < 65) {
        p.morale = clamp(p.morale - 6, 15, 99);
        saveGame(state);
        return { ok: true, msg: `😕 ${p.name} eleştiriden olumsuz etkilendi (Moral -6).` };
      }
      p.morale = clamp(p.morale + 3, 15, 99);
      p.xp = (p.xp || 0) + 35;
      if (p.xp >= 100 && p.ovr < p.pot) {
        p.xp = 0; p.ovr += 1;
        p.value = calcMarketValue(p.ovr, p.age, p.pot);
        saveGame(state);
        return { ok: true, msg: `🔥 ${p.name} ekstra çalışmayla GÜCÜNÜ +1 ARTIRDI (${p.ovr})!` };
      }
      saveGame(state);
      return { ok: true, msg: `⚡ ${p.name} antrenman temposunu yükseltti.` };
    }
    if (action === "promise_xi") {
      if (!isPlayerAvailable(p)) return { ok: false, msg: "Sakat veya cezalı oyuncuya İlk 11 sözü verilemez." };
      ensureValidLineup(state);
      if (!state.lineupIds.includes(p.id)) {
        const samePosIdx = state.lineupIds.findIndex((id) => state.squad.find((x) => x.id === id)?.pos === p.pos);
        state.lineupIds[samePosIdx !== -1 ? samePosIdx : 10] = p.id;
      }
      p.morale = clamp(p.morale + 9, 15, 99);
      saveGame(state);
      return { ok: true, msg: `👕 ${p.name} İlk 11'e alındı!` };
    }
    if (action === "bonus_gift") {
      const bonusCost = Math.max(5000, Math.round(p.wage * 0.5));
      if (state.cash < bonusCost) return { ok: false, msg: `Özel prim için ${formatEuro(bonusCost)} gerekli.` };
      state.cash -= bonusCost;
      p.morale = clamp(p.morale + 12, 15, 99);
      saveGame(state);
      return { ok: true, msg: `💶 ${p.name} (${formatEuro(bonusCost)}) prim jestinize sevindi!` };
    }
    return { ok: false, msg: "Geçersiz işlem." };
  }

  /* Borsa */
  function initStockMarket() {
    const market = {};
    window.GAME_DATA.stocks.forEach((st) => {
      let p = st.basePrice;
      const history = [p];
      for (let i = 0; i < 9; i++) {
        p = Math.max(8, +(p * (1 + (Math.random() - 0.49) * 2 * st.volatility)).toFixed(2));
        history.push(p);
      }
      market[st.id] = { price: p, prevPrice: history[history.length - 2] || st.basePrice, history, shares: 0, avgCost: 0 };
    });
    return market;
  }

  function stepStockMarket(state) {
    let totalDividend = 0;
    window.GAME_DATA.stocks.forEach((meta) => {
      const slot = state.stocks[meta.id];
      if (!slot) return;
      slot.prevPrice = slot.price;
      slot.price = Math.max(5, +(slot.price * (1 + (Math.random() - 0.492) * 2 * meta.volatility)).toFixed(2));
      slot.history.push(slot.price);
      if (slot.history.length > 16) slot.history.shift();
      if (slot.shares > 0 && meta.dividendRate > 0) {
        totalDividend += Math.round(slot.shares * slot.price * meta.dividendRate);
      }
    });
    return totalDividend;
  }

  function buyStock(state, stockId, euroAmount) {
    const slot = state.stocks?.[stockId];
    if (!slot) return { ok: false, msg: "Hisse bulunamadı." };
    const invest = Math.min(state.cash, Math.round(euroAmount));
    if (invest < 10000) return { ok: false, msg: "En az 10.000 € alım yapılabilir." };
    const boughtShares = (invest * 0.985) / slot.price;
    const prevValue = slot.shares * slot.avgCost;
    slot.shares = +(slot.shares + boughtShares).toFixed(4);
    slot.avgCost = +((prevValue + invest) / slot.shares).toFixed(2);
    state.cash -= invest;
    saveGame(state);
    return { ok: true, msg: `📈 ${formatEuro(invest)} tutarında alım yapıldı.` };
  }

  function sellStock(state, stockId, ratio = 1) {
    const slot = state.stocks?.[stockId];
    if (!slot || slot.shares <= 0.0001) return { ok: false, msg: "Portföyde bu hisseden yok." };
    const sellShares = ratio >= 0.99 ? slot.shares : +(slot.shares * ratio).toFixed(4);
    const proceeds = Math.round(sellShares * slot.price * 0.985);
    const profit = proceeds - Math.round(sellShares * slot.avgCost);
    slot.shares = Math.max(0, +(slot.shares - sellShares).toFixed(4));
    if (slot.shares <= 0.001) { slot.shares = 0; slot.avgCost = 0; }
    state.cash += proceeds;
    saveGame(state);
    return { ok: true, msg: `💶 Satış: +${formatEuro(proceeds)} (${profit >= 0 ? "+" : ""}${formatEuro(profit)})` };
  }

  function getPortfolioTotals(state) {
    let totalValue = 0, totalCost = 0;
    window.GAME_DATA.stocks.forEach((meta) => {
      const s = state.stocks?.[meta.id];
      if (s && s.shares > 0) {
        totalValue += s.shares * s.price;
        totalCost += s.shares * s.avgCost;
      }
    });
    return { totalValue: Math.round(totalValue), totalCost: Math.round(totalCost), profit: Math.round(totalValue - totalCost) };
  }

  function getVenturesWeeklyIncome(state) {
    return (state.ownedVentures || []).reduce((sum, vid) => {
      const v = window.GAME_DATA.ventures.find((x) => x.id === vid);
      return sum + (v ? v.weeklyIncome : 0);
    }, 0);
  }

  function generateFixtures(clubIds) {
    const teams = [...clubIds];
    if (teams.length % 2 !== 0) teams.push("BYE");
    const n = teams.length, half = n / 2, firstHalf = [];
    const rot = [...teams];
    for (let round = 0; round < n - 1; round++) {
      const matches = [];
      for (let i = 0; i < half; i++) {
        const home = round % 2 === 0 ? rot[i] : rot[n - 1 - i];
        const away = round % 2 === 0 ? rot[n - 1 - i] : rot[i];
        if (home !== "BYE" && away !== "BYE") matches.push({ home, away, played: false, hg: 0, ag: 0 });
      }
      firstHalf.push(matches);
      const fixed = rot[0], rest = rot.slice(1);
      rest.unshift(rest.pop());
      rot.splice(0, rot.length, fixed, ...rest);
    }
    const secondHalf = firstHalf.map((rm) => rm.map((m) => ({ home: m.away, away: m.home, played: false, hg: 0, ag: 0 })));
    return [...firstHalf, ...secondHalf];
  }

  function createStandingsRow(clubId) {
    return { clubId, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 };
  }

  function sortStandings(rows, clubsMap) {
    return [...rows].sort((a, b) => {
      if (b.pts !== a.pts) return b.pts - a.pts;
      const gdA = a.gf - a.ga, gdB = b.gf - b.ga;
      if (gdB !== gdA) return gdB - gdA;
      if (b.gf !== a.gf) return b.gf - a.gf;
      return (clubsMap[a.clubId]?.name || "").localeCompare(clubsMap[b.clubId]?.name || "");
    });
  }

  function generateManagerCandidates(country, tierLevel, baseOvr) {
    return [0, 1, 2, 3].map(() => createManager(country, baseOvr + randInt(-2, 3), tierLevel));
  }

  /* ========================================================================
     RENK KODLU LİG KONTENJANLARI & GERÇEK 36 TAKIMLI UEFA LİG USULÜ MOTORU
     ======================================================================== */
  function getLeagueZoneForRank(state, divIdx, rank, totalTeams) {
    const country = getCountry(state);
    const hasLowerDiv = divIdx < state.divisions.length - 1;
    const isConmebol = country?.continentalType === "conmebol";

    if (divIdx === 0) {
      const spots = country.euroSpots || { ucl: [1, 2], uel: [3, 4], uecl: [5], rel: 3 };
      if ((spots.ucl || []).includes(rank)) {
        return { code: "ucl", colorClass: "zone-ucl", label: isConmebol ? "CONMEBOL Libertadores" : "UEFA Şampiyonlar Ligi" };
      }
      if ((spots.uel || []).includes(rank)) {
        return { code: "uel", colorClass: "zone-uel", label: isConmebol ? "CONMEBOL Sudamericana" : "UEFA Avrupa Ligi" };
      }
      if ((spots.uecl || []).includes(rank)) {
        return { code: "uecl", colorClass: "zone-uecl", label: isConmebol ? "CONMEBOL Sudamericana" : "UEFA Konferans Ligi" };
      }
      const relCount = spots.rel || 3;
      if (hasLowerDiv && rank > totalTeams - relCount) {
        return { code: "rel", colorClass: "zone-rel", label: "Alt Lige Düşme Hattı" };
      }
      return { code: "none", colorClass: "", label: "" };
    }

    // Alt Ligler (1. Lig / Championship / LaLiga 2 / 2. Bundesliga / Serie B / Ligue 2 / Série B vb.)
    if (rank <= 2) {
      return { code: "promo", colorClass: "zone-ucl", label: "Doğrudan Üst Lige Yükselme" };
    }
    if (rank >= 3 && rank <= 6) {
      return { code: "playoff", colorClass: "zone-uel", label: "Üst Lig Play-Off Hattı" };
    }
    const lowerRel = totalTeams >= 14 ? 3 : 2;
    if (hasLowerDiv && rank > totalTeams - lowerRel) {
      return { code: "rel", colorClass: "zone-rel", label: "Alt Lige Düşme Hattı" };
    }
    return { code: "none", colorClass: "", label: "" };
  }

  function getLeagueLegendItems(state, divIdx) {
    const country = getCountry(state);
    const hasLowerDiv = divIdx < state.divisions.length - 1;
    const total = state.divisions[divIdx]?.clubIds?.length || 18;
    const isConmebol = country?.continentalType === "conmebol";

    if (divIdx === 0) {
      const sp = country.euroSpots || { ucl: [1, 2], uel: [3, 4], uecl: [5], rel: 3 };
      const fmtRange = (arr) => arr.length > 1 ? `${arr[0]}–${arr[arr.length - 1]}.` : `${arr[0]}.`;
      const items = [];
      if ((sp.ucl || []).length) {
        items.push({ colorClass: "zone-ucl", text: `${fmtRange(sp.ucl)} ${isConmebol ? "Libertadores" : "Şampiyonlar Ligi"}` });
      }
      if ((sp.uel || []).length) {
        items.push({ colorClass: "zone-uel", text: `${fmtRange(sp.uel)} ${isConmebol ? "Sudamericana" : "Avrupa Ligi"}` });
      }
      if (!isConmebol && (sp.uecl || []).length) {
        items.push({ colorClass: "zone-uecl", text: `${fmtRange(sp.uecl)} Konferans Ligi` });
      }
      if (hasLowerDiv) {
        items.push({ colorClass: "zone-rel", text: `Son ${sp.rel || 3} Küme Düşme` });
      }
      return items;
    }

    const items = [
      { colorClass: "zone-ucl", text: "1–2. Doğrudan Üst Lig" },
      { colorClass: "zone-uel", text: "3–6. Yükselme Play-Off" }
    ];
    if (hasLowerDiv) {
      items.push({ colorClass: "zone-rel", text: `Son ${total >= 14 ? 3 : 2} Küme Düşme` });
    }
    return items;
  }

  function buildEuroClubsMap() {
    const map = {};
    Object.entries(window.GAME_DATA.euroCompetitions || {}).forEach(([compKey, comp]) => {
      (comp.clubs || []).forEach((raw, idx) => {
        const id = `eu_${compKey}_${idx}`;
        const cleanName = String(raw[0]).trim();
        map[id] = {
          id,
          name: cleanName,
          short: String(raw[1]).trim(),
          primary: raw[2],
          secondary: raw[3],
          pattern: idx % 4,
          stadiumName: raw[4],
          baseStadiumName: raw[4],
          ovr: raw[5],
          capacity: raw[5] >= 83 ? 62000 : raw[5] >= 78 ? 42000 : 28000,
          isEuroClub: true
        };
      });
    });
    return map;
  }

  function getClubById(state, clubId) {
    return state.clubs?.[clubId] || state.euroClubs?.[clubId] || null;
  }

  function makeUniqueWeeks(rawList, maxWeek) {
    const out = [];
    rawList.forEach((w) => {
      let cand = clamp(Math.round(w), 2, maxWeek);
      while (out.includes(cand) && cand < maxWeek) cand++;
      while (out.includes(cand) && cand > 2) cand--;
      if (!out.includes(cand)) out.push(cand);
    });
    return out.sort((a, b) => a - b);
  }

  function shuffleArray(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function pairKnockoutMatches(clubIds) {
    const shuffled = shuffleArray(clubIds);
    const matches = [];
    for (let i = 0; i < shuffled.length; i += 2) {
      if (shuffled[i + 1]) {
        matches.push({
          home: shuffled[i],
          away: shuffled[i + 1],
          played: false,
          hg: 0,
          ag: 0,
          penText: "",
          winnerId: null
        });
      }
    }
    return matches;
  }

  function pairSeededPlayoffMatches(playoffIds) {
    // Gerçek UEFA 9-24 Play-Off Eşleşmesi (9v24, 10v23, ... 16v17)
    const matches = [];
    const half = Math.floor(playoffIds.length / 2);
    for (let i = 0; i < half; i++) {
      const highSeed = playoffIds[i];
      const lowSeed = playoffIds[playoffIds.length - 1 - i];
      if (highSeed && lowSeed) {
        matches.push({
          home: lowSeed,
          away: highSeed,
          played: false,
          hg: 0,
          ag: 0,
          penText: "",
          winnerId: null
        });
      }
    }
    return matches;
  }

  function pairRoundOf16WithSeeds(top8Ids, playoffWinnerIds) {
    const seeded = shuffleArray(top8Ids);
    const unseeded = shuffleArray(playoffWinnerIds);
    const matches = [];
    const len = Math.min(seeded.length, unseeded.length);
    for (let i = 0; i < len; i++) {
      matches.push({
        home: unseeded[i],
        away: seeded[i],
        played: false,
        hg: 0,
        ag: 0,
        penText: "",
        winnerId: null
      });
    }
    return matches;
  }

  function computeLeagueRoundDays(totalRounds) {
    const n = Math.max(2, totalRounds || 34);
    const firstHalf = Math.floor(n / 2);
    const secondHalf = n - firstHalf;
    const days = [];
    for (let i = 0; i < firstHalf; i++) {
      const d = firstHalf === 1 ? LEAGUE_START_DAY : Math.round(LEAGUE_START_DAY + (i * (179 - LEAGUE_START_DAY)) / (firstHalf - 1));
      days.push(d);
    }
    for (let j = 0; j < secondHalf; j++) {
      const d = secondHalf === 1 ? 197 : Math.round(197 + (j * (323 - 197)) / (secondHalf - 1));
      days.push(d);
    }
    // Benzersizlik garantisi
    const unique = [];
    days.forEach((d) => {
      let c = d;
      while (unique.includes(c) && c < 325) c++;
      unique.push(c);
    });
    return unique.sort((a, b) => a - b);
  }

  function pickFreeCalendarDays(rawTargets, forbiddenSet, minDay, maxDay) {
    const out = [];
    rawTargets.forEach((t) => {
      let cand = clamp(Math.round(t), minDay, maxDay);
      let step = 0;
      while ((forbiddenSet.has(cand) || out.includes(cand)) && step < 40) {
        step++;
        const up = cand + step;
        const down = cand - step;
        if (up <= maxDay && !forbiddenSet.has(up) && !out.includes(up)) { cand = up; break; }
        if (down >= minDay && !forbiddenSet.has(down) && !out.includes(down)) { cand = down; break; }
      }
      out.push(cand);
      forbiddenSet.add(cand);
    });
    return out.sort((a, b) => a - b);
  }

  function initPreSeasonFriendlies(state) {
    if (!state.euroClubs) state.euroClubs = buildEuroClubsMap();
    const userOvr = state.clubs[state.userClubId]?.ovr || 68;
    const allChoices = [
      ...Object.values(state.clubs).filter((c) => c.id !== state.userClubId),
      ...Object.values(state.euroClubs).filter((c) => c.name !== state.clubs[state.userClubId]?.name)
    ].filter((c) => Math.abs((c.ovr || 70) - userOvr) <= 7);

    const pool = shuffleArray(allChoices.length >= 3 ? allChoices : Object.values(state.clubs).filter((c) => c.id !== state.userClubId));
    const campDays = [14, 26, 37]; // 14 Temmuz, 26 Temmuz, 6 Ağustos Yaz Kampı Maçları
    return campDays.map((day, idx) => {
      const opp = pool[idx % pool.length] || pool[0];
      const isHome = idx === 2; // Son hazırlık maçı kendi taraftarımız önünde Sezon Açılış Maçı!
      return {
        index: idx,
        day,
        title: idx === 2 ? "🏟️ Sezon Açılış & Taraftar Buluşması Maçı" : `☀️ Yaz Kampı ${idx + 1}. Hazırlık Maçı`,
        home: isHome ? state.userClubId : opp.id,
        away: isHome ? opp.id : state.userClubId,
        played: false,
        hg: 0,
        ag: 0
      };
    });
  }

  function initNationalCup(state, forbiddenDays = null) {
    const cKey = String(state.countryId || "tr").toLowerCase();
    const meta = window.GAME_DATA.nationalCupMeta?.[cKey] || { name: "Ulusal Kupa", short: "KUP" };
    const userDiv = getUserDivision(state);
    const totalWeeks = Math.max(18, userDiv?.fixtures?.length || 34);
    const usedSet = forbiddenDays || new Set(userDiv?.roundDays || []);

    const allDomestic = state.divisions.flatMap((d) => d.clubIds);
    const bracketSize = allDomestic.length >= 32 ? 32 : 16;
    const others = shuffleArray(allDomestic.filter((id) => id !== state.userClubId)).slice(0, bracketSize - 1);
    const entrants = [state.userClubId, ...others];

    const topTv = state.divisions[0]?.baseTv || 520000;
    const cupScale = clamp(topTv / 520000, 0.85, 3.2);
    const sc = (v) => Math.round((v * cupScale) / 10000) * 10000;

    const stageDefs = bracketSize === 32
      ? [
          { name: "Son 32 Turu", winBonus: sc(120000), targetDay: 88, frac: 0.15 },
          { name: "Son 16 Turu", winBonus: sc(240000), targetDay: 145, frac: 0.33 },
          { name: "Çeyrek Final", winBonus: sc(480000), targetDay: 228, frac: 0.52 },
          { name: "Yarı Final", winBonus: sc(900000), targetDay: 282, frac: 0.72 },
          { name: "Kupa Finali", winBonus: sc(2200000), targetDay: 327, frac: 0.89, isFinal: true }
        ]
      : [
          { name: "Son 16 Turu", winBonus: sc(220000), targetDay: 108, frac: 0.22 },
          { name: "Çeyrek Final", winBonus: sc(480000), targetDay: 214, frac: 0.46 },
          { name: "Yarı Final", winBonus: sc(900000), targetDay: 276, frac: 0.68 },
          { name: "Kupa Finali", winBonus: sc(2200000), targetDay: 327, frac: 0.88, isFinal: true }
        ];

    const cupDays = pickFreeCalendarDays(stageDefs.map((s) => s.targetDay), usedSet, 68, 329);
    const weeks = makeUniqueWeeks(stageDefs.map((s) => totalWeeks * s.frac), totalWeeks - 1);
    const rounds = stageDefs.map((s, idx) => ({
      index: idx,
      name: s.name,
      day: cupDays[idx] || s.targetDay,
      week: weeks[idx] || (idx + 2) * 3,
      winBonus: s.winBonus,
      isFinal: Boolean(s.isFinal),
      completed: false,
      matches: idx === 0 ? pairKnockoutMatches(entrants) : []
    }));

    return {
      name: meta.name,
      short: meta.short,
      currentRound: 0,
      rounds,
      winnerId: null,
      userEliminated: false
    };
  }

  function determineInitialEuroComp(country, startTierIndex, clubIndex) {
    if (startTierIndex !== 0) return null;
    const rank = clubIndex + 1;
    const sp = country?.euroSpots || { ucl: [1, 2], uel: [3, 4], uecl: [5] };
    const isConmebol = country?.continentalType === "conmebol";
    if ((sp.ucl || []).includes(rank)) return isConmebol ? "libertadores" : "champions";
    if ((sp.uel || []).includes(rank)) return isConmebol ? "sudamericana" : "europa";
    if ((sp.uecl || []).includes(rank)) return isConmebol ? "sudamericana" : "conference";
    return null;
  }

  /* GERÇEK 36 TAKIMLI UEFA / CONMEBOL KITA KUPASI MOTORU */
  function initEuroCup(state, compId, forbiddenDays = null) {
    if (!compId || !window.GAME_DATA.euroCompetitions?.[compId]) return null;
    state.euroClubs = buildEuroClubsMap();

    const meta = window.GAME_DATA.euroCompetitions[compId];
    const userClubName = (state.clubs[state.userClubId]?.name || "").trim();
    const isConmebolComp = compId === "libertadores" || compId === "sudamericana";
    const allowedFallbackPrefixes = isConmebolComp
      ? ["eu_libertadores_", "eu_sudamericana_"]
      : ["eu_champions_", "eu_europa_", "eu_conference_"];

    const primaryIds = Object.keys(state.euroClubs).filter(
      (id) => id.startsWith(`eu_${compId}_`) && state.euroClubs[id].name !== userClubName
    );
    const seenNames = new Set([userClubName, ...primaryIds.map((id) => state.euroClubs[id].name)]);
    const fallbackIds = Object.keys(state.euroClubs).filter((id) => {
      if (!allowedFallbackPrefixes.some((pf) => id.startsWith(pf))) return false;
      const nm = state.euroClubs[id].name;
      if (seenNames.has(nm)) return false;
      seenNames.add(nm);
      return true;
    });

    const opponents35 = [...shuffleArray(primaryIds), ...shuffleArray(fallbackIds)].slice(0, 35);
    const groupClubIds = [state.userClubId, ...opponents35]; // Tam 36 Takım!

    const leagueMatchCount = meta.leagueMatches || (compId === "conference" || compId === "sudamericana" ? 6 : 8);
    const fullSwissPool = generateFixtures(groupClubIds);
    const groupRounds = fullSwissPool.slice(0, leagueMatchCount);

    const userDiv = getUserDivision(state);
    const usedSet = forbiddenDays || new Set([
      ...(userDiv?.roundDays || []),
      ...((state.nationalCup?.rounds || []).map((r) => r.day))
    ]);

    const rawGroupTargets = [];
    for (let i = 0; i < leagueMatchCount; i++) {
      rawGroupTargets.push(78 + (i * (208 - 78)) / Math.max(1, leagueMatchCount - 1));
    }
    const groupDays = pickFreeCalendarDays(rawGroupTargets, usedSet, 72, 213);
    const koDays = pickFreeCalendarDays([232, 253, 279, 303, 331], usedSet, 224, 333);

    const totalWeeks = Math.max(20, userDiv?.fixtures?.length || 34);
    const totalNeededDates = leagueMatchCount + 5;
    const rawWeeks = [];
    for (let i = 0; i < totalNeededDates; i++) {
      const frac = (i + 1) / (totalNeededDates + 0.6);
      rawWeeks.push(2 + frac * (totalWeeks - 3));
    }
    const allWeeks = makeUniqueWeeks(rawWeeks, totalWeeks - 1);
    const groupWeeks = allWeeks.slice(0, leagueMatchCount);
    const koWeeks = allWeeks.slice(leagueMatchCount, leagueMatchCount + 5);

    return {
      compId,
      name: meta.name,
      short: meta.short,
      icon: meta.icon,
      formatLabel: `36 Takım Lig Usulü (${leagueMatchCount} Maç)`,
      phase: "group",
      groupClubIds,
      top8Ids: [],
      groupDays,
      groupWeeks,
      groupFixtures: groupRounds,
      standings: groupClubIds.map((cid) => createStandingsRow(cid)),
      koRounds: [
        { index: 0, key: "playoff", name: "Eleme Play-Off Turu (9–24.)", day: koDays[0] || 232, week: koWeeks[0] || totalWeeks - 9, bonus: meta.playoffBonus || 300000, completed: false, matches: [] },
        { index: 1, key: "r16", name: "Son 16 Turu", day: koDays[1] || 253, week: koWeeks[1] || totalWeeks - 7, bonus: meta.r16Bonus || 1200000, completed: false, matches: [] },
        { index: 2, key: "qf", name: "Çeyrek Final", day: koDays[2] || 279, week: koWeeks[2] || totalWeeks - 5, bonus: meta.qfBonus || 1800000, completed: false, matches: [] },
        { index: 3, key: "sf", name: "Yarı Final", day: koDays[3] || 303, week: koWeeks[3] || totalWeeks - 3, bonus: meta.sfBonus || 3000000, completed: false, matches: [] },
        { index: 4, key: "final", name: `${meta.name} Finali`, day: koDays[4] || 331, week: koWeeks[4] || totalWeeks - 1, bonus: meta.titlePrize || 7000000, isFinal: true, completed: false, matches: [] }
      ],
      winnerId: null,
      userStatus: "Lig Aşaması (36 Takım)"
    };
  }

  function sortAnyStandings(rows, state) {
    return [...rows].sort((a, b) => {
      if (b.pts !== a.pts) return b.pts - a.pts;
      const gdA = a.gf - a.ga, gdB = b.gf - b.ga;
      if (gdB !== gdA) return gdB - gdA;
      if (b.gf !== a.gf) return b.gf - a.gf;
      return (getClubById(state, a.clubId)?.name || "").localeCompare(getClubById(state, b.clubId)?.name || "");
    });
  }

  function getActiveMatchInfo(state) {
    const curDay = state.dayOfSeason || 1;

    // 1) Sezon Öncesi Yaz Kampı Hazırlık Maçı (Temmuz / Ağustos Başı)
    const fr = (state.preSeasonFriendlies || []).find((f) => f.day === curDay && !f.played);
    if (fr) {
      return {
        kind: "friendly",
        roundIndex: fr.index,
        isKnockout: false,
        badge: fr.title,
        fixture: fr
      };
    }

    // 2) 36 Takımlı UEFA Kupası Günü
    const ec = state.euroCup;
    if (ec && ec.phase !== "finished") {
      if (ec.phase === "group" && ec.groupDays) {
        const gIdx = ec.groupDays.indexOf(curDay);
        if (gIdx !== -1 && ec.groupFixtures[gIdx]) {
          const m = ec.groupFixtures[gIdx].find((x) => !x.played && (x.home === state.userClubId || x.away === state.userClubId));
          if (m) {
            return {
              kind: "euro",
              subPhase: "group",
              roundIndex: gIdx,
              isKnockout: false,
              badge: `${ec.icon} ${ec.name} • Lig Aşaması ${gIdx + 1}/${ec.groupFixtures.length}. Maç`,
              fixture: m
            };
          }
        }
      } else if (ec.phase === "knockout") {
        const ko = ec.koRounds.find((r) => r.day === curDay && !r.completed);
        if (ko) {
          const m = ko.matches.find((x) => !x.played && (x.home === state.userClubId || x.away === state.userClubId));
          if (m) {
            return {
              kind: "euro",
              subPhase: "knockout",
              roundIndex: ko.index,
              isKnockout: true,
              isFinal: Boolean(ko.isFinal),
              badge: `${ec.icon} ${ec.name} • ${ko.name}`,
              fixture: m
            };
          }
        }
      }
    }

    // 3) Ulusal Kupa Günü
    const nc = state.nationalCup;
    if (nc && !nc.winnerId) {
      const r = nc.rounds.find((rd) => rd.day === curDay && !rd.completed);
      if (r) {
        const m = r.matches.find((x) => !x.played && (x.home === state.userClubId || x.away === state.userClubId));
        if (m) {
          return {
            kind: "cup",
            roundIndex: r.index,
            isKnockout: true,
            isFinal: Boolean(r.isFinal),
            badge: `🏆 ${nc.name} • ${r.name}`,
            fixture: m
          };
        }
      }
    }

    // 4) Resmi Lig Maçı Günü
    const userDiv = getUserDivision(state);
    if (userDiv?.roundDays) {
      const rIdx = userDiv.roundDays.indexOf(curDay);
      if (rIdx !== -1 && userDiv.fixtures[rIdx]) {
        const leagueMatch = userDiv.fixtures[rIdx].find((m) => !m.played && (m.home === state.userClubId || m.away === state.userClubId));
        if (leagueMatch) {
          state.week = rIdx + 1;
          return {
            kind: "league",
            roundIndex: rIdx,
            isKnockout: false,
            badge: `${userDiv.name} • ${rIdx + 1}. Hafta`,
            fixture: leagueMatch
          };
        }
      }
    }
    return null;
  }

  function getNextScheduledMatchInfo(state) {
    const todayMatch = getActiveMatchInfo(state);
    if (todayMatch) {
      return { ...todayMatch, day: state.dayOfSeason, daysAway: 0, dateText: getCalendarDate(state).fullDate };
    }
    const curDay = state.dayOfSeason || 1;
    const upcoming = [];

    (state.preSeasonFriendlies || []).forEach((f) => {
      if (!f.played && f.day > curDay) {
        upcoming.push({ day: f.day, kind: "friendly", badge: f.title, fixture: f });
      }
    });

    const userDiv = getUserDivision(state);
    if (userDiv?.roundDays) {
      userDiv.roundDays.forEach((d, idx) => {
        if (d > curDay) {
          const m = (userDiv.fixtures[idx] || []).find((x) => !x.played && (x.home === state.userClubId || x.away === state.userClubId));
          if (m) upcoming.push({ day: d, kind: "league", badge: `${userDiv.name} • ${idx + 1}. Hafta`, fixture: m });
        }
      });
    }

    const ec = state.euroCup;
    if (ec && ec.phase !== "finished") {
      if (ec.phase === "group" && ec.groupDays) {
        ec.groupDays.forEach((d, idx) => {
          if (d > curDay) {
            const m = (ec.groupFixtures[idx] || []).find((x) => !x.played && (x.home === state.userClubId || x.away === state.userClubId));
            if (m) upcoming.push({ day: d, kind: "euro", badge: `${ec.icon} ${ec.name} • ${idx + 1}. Maç`, fixture: m });
          }
        });
      } else if (ec.phase === "knockout") {
        ec.koRounds.forEach((ko) => {
          if (!ko.completed && ko.day > curDay) {
            const m = (ko.matches || []).find((x) => !x.played && (x.home === state.userClubId || x.away === state.userClubId));
            if (m) upcoming.push({ day: ko.day, kind: "euro", badge: `${ec.icon} ${ec.name} • ${ko.name}`, fixture: m });
          }
        });
      }
    }

    const nc = state.nationalCup;
    if (nc && !nc.winnerId) {
      nc.rounds.forEach((r) => {
        if (!r.completed && r.day > curDay) {
          const m = (r.matches || []).find((x) => !x.played && (x.home === state.userClubId || x.away === state.userClubId));
          if (m) upcoming.push({ day: r.day, kind: "cup", badge: `🏆 ${nc.name} • ${r.name}`, fixture: m });
        }
      });
    }

    upcoming.sort((a, b) => a.day - b.day);
    if (!upcoming.length) return null;
    const next = upcoming[0];
    return {
      ...next,
      daysAway: next.day - curDay,
      dateText: formatDayOfSeason(state.year, next.day).fullDate
    };
  }

  /* ========================================================================
     52 DİNAMİK OLAY MOTORU & 3 TURLU BÜTÇELİ/PROPAGANDALI BAŞKANLIK SEÇİMİ
     ======================================================================== */
  function pickDynamicEvent(state) {
    ensureV12Fields(state);
    // %45 ihtimalle kulübün güncel durumuna göre prosedürel (özgün) hikâye olayı üret
    if (Math.random() < 0.45) {
      const proc = generateProceduralEvent(state);
      if (proc) return proc;
    }

    const all = window.GAME_DATA.events || [];
    if (!all.length) return null;
    const recent = new Set(state.recentEventIds || []);
    let candidates = all.filter((ev) => !recent.has(ev.id));
    if (!candidates.length) candidates = all;

    const raw = pick(candidates);
    state.recentEventIds = [raw.id, ...(state.recentEventIds || [])].slice(0, 18);

    const clubName = state.clubs[state.userClubId]?.name || "Kulübümüz";
    const managerName = state.manager?.name || "Teknik Direktörümüz";
    const sortedByOvr = [...state.squad].sort((a, b) => b.ovr - a.ovr);
    const starPlayer = sortedByOvr[0]?.name || "Yıldız Oyuncumuz";
    const olderLeaders = [...state.squad].sort((a, b) => (b.age + b.ovr * 0.4) - (a.age + a.ovr * 0.4));
    const captain = olderLeaders[0]?.name || starPlayer;

    const fill = (txt) =>
      String(txt || "")
        .replace(/\{clubName\}/g, clubName)
        .replace(/\{manager\}/g, managerName)
        .replace(/\{starPlayer\}/g, starPlayer)
        .replace(/\{captain\}/g, captain);

    return {
      id: raw.id,
      title: fill(raw.title),
      body: fill(raw.body),
      choices: raw.choices.map((c) => ({
        label: fill(c.label),
        hint: fill(c.hint),
        effect: {
          ...c.effect,
          msg: fill(c.effect.msg)
        }
      }))
    };
  }

  function applyEventChoice(state, choiceIdx) {
    if (!state.pendingEvent) return { ok: false, msg: "" };
    const ch = state.pendingEvent.choices?.[choiceIdx];
    if (!ch) return { ok: false, msg: "" };
    const ef = ch.effect;

    let scaledCash = ef.cash || 0;
    if (scaledCash) {
      const div = getUserDivision(state);
      const prestige = getClubPrestige(state);
      const scale = div?.level === 1
        ? clamp(prestige / 44, 1.4, 4.6)
        : div?.level === 2 ? 1.25 : div?.level === 3 ? 0.85 : 0.65;
      scaledCash = Math.round((scaledCash * scale) / 5000) * 5000;
      state.cash += scaledCash;
      state.financeLog.unshift({ week: state.week, title: `Başkan Kararı: ${state.pendingEvent.title.slice(0, 28)}`, amount: scaledCash });
    }
    state.trust.fans = clamp(state.trust.fans + (ef.fans || 0), 5, 100);
    state.trust.squad = clamp(state.trust.squad + (ef.squad || 0), 5, 100);
    state.trust.media = clamp(state.trust.media + (ef.media || 0), 5, 100);

    if (ef.boostStamina) {
      state.squad.forEach((p) => { p.stamina = 100; });
    }
    if (ef.moraleAll) {
      state.squad.forEach((p) => { p.morale = clamp(p.morale + ef.moraleAll, 15, 99); });
    }
    if (ef.injureRandom) {
      const fit = state.squad.filter((p) => p.pos !== "KL" && (p.injuryWeeks || 0) <= 0);
      if (fit.length) pick(fit).injuryWeeks = ef.injureRandom;
      ensureValidLineup(state);
    }
    if (ef.spawnYouth) {
      const c = getCountry(state), div = getUserDivision(state);
      state.youthAcademy = state.youthAcademy || [];
      state.youthAcademy.unshift(
        createYouthCandidate(c, state.clubs[state.userClubId].ovr + 2, div.level, state.staff?.youthHead?.ovr || 65, state.stadiumUpgrades?.academyPitch || 1)
      );
    }

    state.pendingEvent = null;
    state.inbox.forEach((m) => { m.unread = false; });
    saveGame(state);
    const cashNote = scaledCash ? ` (${scaledCash > 0 ? "+" : ""}${formatEuro(scaledCash)})` : "";
    return { ok: true, msg: `${ef.msg}${cashNote}` };
  }

  function getElectionApproval(state) {
    const trustScore = state.trust.fans * 0.44 + state.trust.media * 0.24 + state.trust.squad * 0.16;
    const finBonus = state.cash >= 500000 ? 6 : state.cash >= 0 ? 3 : -7;
    const debtPen = state.debt > 1500000 ? -5 : 0;
    const trophyBoost = Math.min(14, (state.trophies?.length || 0) * 4);
    return clamp(Math.round(trustScore + finBonus + debtPen + trophyBoost), 6, 94);
  }

  function createElectionState(state, term, isEmergency) {
    const rival = pick(window.GAME_DATA.electionRivals || [{ name: "Haluk Soylu", title: "Holding Başkanı", slogan: "\"Güçlü Sermaye!\"", power: 75 }]);
    const baseSup = getElectionApproval(state);
    let myVote = clamp(Math.round(baseSup * 0.72), 22, 54);
    let rivalVote = clamp(Math.round((100 - baseSup) * 0.68 + ((rival.power || 74) - 72) * 0.7), 24, 52);
    if (myVote + rivalVote > 86) {
      const excess = myVote + rivalVote - 86;
      myVote -= Math.floor(excess / 2);
      rivalVote -= Math.ceil(excess / 2);
    }
    const undecided = Math.max(10, 100 - myVote - rivalVote);

    return {
      term,
      isEmergency: Boolean(isEmergency),
      rival,
      baseSupport: baseSup,
      round: 1,
      maxRounds: 3,
      myVote,
      rivalVote,
      undecided,
      spentTotal: 0,
      ballotCast: false,
      won: null,
      finalMyPct: 0,
      finalRivalPct: 0,
      log: [
        {
          tone: "neutral",
          text: `Genel Kurul seçim takvimi başladı! İlk ankette desteğiniz %${myVote}, rakip ${rival.name} %${rivalVote}, kararsız delege %${undecided}.`
        }
      ]
    };
  }

  function runElectionCampaignRound(state, actionId) {
    const el = state.pendingElection;
    if (!el || el.ballotCast) return { ok: false, msg: "Aktif kampanya turu bulunmuyor." };

    const catalog = window.GAME_DATA.electionCampaignActions || [];
    let action = catalog.find((a) => a.id === actionId);
    if (actionId === "speech_free" || !action) {
      action = {
        id: "speech_free",
        title: "🎙️ Bütçesiz Kürsü & Sosyal Medya Konuşması",
        cost: 0,
        successProb: 0.64,
        winGain: [3, 6],
        failLoss: [-4, -2]
      };
    }

    if (action.cost > 0 && state.cash < action.cost) {
      return {
        ok: false,
        msg: `Bu kampanya için kulüp/seçim kasasında ${formatEuro(action.cost)} olmalı! Daha düşük bütçeli paketi seçebilirsiniz.`
      };
    }

    if (action.cost > 0) {
      state.cash -= action.cost;
      el.spentTotal = (el.spentTotal || 0) + action.cost;
      state.financeLog.unshift({
        week: state.week,
        title: `Kongre Seçim Kampanyası (${el.round}. Tur)`,
        amount: -action.cost
      });
    }

    const trustMod = (state.trust.media - 60) * 0.002 + (state.trust.fans - 60) * 0.002;
    const effProb = clamp(action.successProb + trustMod, 0.28, 0.96);
    const succeeded = Math.random() < effProb;

    let myHeadline = "";
    let tone = "good";

    if (succeeded) {
      const gain = randInt(action.winGain[0], action.winGain[1]);
      const fromUndec = Math.min(el.undecided, Math.ceil(gain * 0.68));
      const fromRival = Math.min(Math.max(0, el.rivalVote - 12), gain - fromUndec);
      el.undecided -= fromUndec;
      el.rivalVote -= fromRival;
      el.myVote += fromUndec + fromRival;
      myHeadline = `✅ ${el.round}. Tur (${action.title}): Kampanya büyük ses getirdi! (+%${fromUndec + fromRival} delege oyu kazandınız)`;
    } else {
      tone = "bad";
      const loss = Math.abs(randInt(action.failLoss[0], action.failLoss[1]));
      const actualLoss = Math.min(Math.max(0, el.myVote - 12), Math.max(2, loss));
      el.myVote -= actualLoss;
      el.rivalVote += Math.ceil(actualLoss * 0.75);
      el.undecided += actualLoss - Math.ceil(actualLoss * 0.75);
      myHeadline = action.id === "aggressive_pr"
        ? `💥 Geri Tepti! ${el.rival.name} iddiaları belgelerle çürüttü; kara propaganda ters tepti (-%${actualLoss} oy kaybı)!`
        : `⚠️ ${el.round}. Tur kampanyası beklenen etkiyi yaratmadı; kararsız delegeler muhalefete yöneldi (-%${actualLoss} oy).`;
    }

    // Rakip adayın karşı kampanya hamlesi
    const rivalRoll = Math.random();
    let rivalNote = "";
    if (rivalRoll < 0.68) {
      const rGain = randInt(3, 7);
      const takeUndec = Math.min(el.undecided, Math.ceil(rGain * 0.7));
      const takeMine = Math.min(Math.max(0, el.myVote - 14), rGain - takeUndec);
      el.undecided -= takeUndec;
      el.myVote -= takeMine;
      el.rivalVote += takeUndec + takeMine;
      rivalNote = ` Rakip ${el.rival.name} ise sponsor vaatleriyle +%${takeUndec + takeMine} oy topladı.`;
    } else {
      const rSlip = Math.min(Math.max(0, el.rivalVote - 14), randInt(2, 4));
      el.rivalVote -= rSlip;
      el.undecided += rSlip;
      rivalNote = ` Rakip ${el.rival.name} ise basın toplantısında gaf yaparak -%${rSlip} oy kaybetti!`;
    }

    // Yüzde toplamını 100'e sabitle
    el.undecided = Math.max(0, 100 - el.myVote - el.rivalVote);
    el.log.unshift({ tone, text: myHeadline + rivalNote });

    if (el.round >= el.maxRounds) {
      finalizeElectionBallot(state);
    } else {
      el.round += 1;
    }

    saveGame(state);
    return { ok: true, msg: myHeadline };
  }

  function finalizeElectionBallot(state) {
    const el = state.pendingElection;
    if (!el) return null;

    // Kararsız delegelerin sandık başındaki dağılımı
    const fanShare = clamp(0.42 + (state.trust.fans - 55) * 0.005, 0.25, 0.72);
    const myUndecShare = Math.round(el.undecided * fanShare);
    let finalMy = el.myVote + myUndecShare;
    let finalRival = 100 - finalMy;
    if (finalMy === 50) {
      if (state.trust.fans >= 55) { finalMy = 51; finalRival = 49; }
      else { finalMy = 49; finalRival = 51; }
    }

    el.ballotCast = true;
    el.finalMyPct = finalMy;
    el.finalRivalPct = finalRival;
    el.undecided = 0;
    el.myVote = finalMy;
    el.rivalVote = finalRival;
    el.won = finalMy > finalRival;

    el.log.unshift({
      tone: el.won ? "good" : "bad",
      text: el.won
        ? `🗳️ SANDIKLAR AÇILDI: %${finalMy} oyla (${el.rival.name}: %${finalRival}) YENİDEN BAŞKAN SEÇİLDİNİZ!`
        : `🚨 SANDIK ŞOKU: Rakip ${el.rival.name} %${finalRival} oy alırken siz %${finalMy} oyda kaldınız!`
    });

    saveGame(state);
    return el;
  }

  function concludeElectionResult(state, decision = "continue") {
    const el = state.pendingElection;
    if (!el) return { ok: true, msg: "" };

    if (el.won) {
      const pct = el.finalMyPct;
      const rivalName = el.rival.name;
      state.pendingElection = null;
      state.trust.fans = clamp(state.trust.fans + 7, 5, 100);
      state.trust.media = clamp(state.trust.media + 6, 5, 100);
      state.inbox.unshift({
        id: "elec_win_" + Date.now(),
        week: state.week,
        unread: true,
        kind: "news",
        title: `🗳️ Kongre Zaferi! %${pct} Oyla Güvenoyu Aldınız!`,
        body: `Yürüttüğünüz seçim kampanyası meyvesini verdi ve ${rivalName} (%${100 - pct}) karşısında yeni 3 yıllık mazbatayı aldınız!`
      });
      saveGame(state);
      return { ok: true, msg: `🎉 %${pct} oyla yeniden Başkan seçildiniz!` };
    }

    // Seçim kaybedildiyse iki gerçekçi seçenek:
    if (decision === "new_club") {
      // Aynı ülkede başka bir kulübün başkanlığına geçiş!
      const bottomDivIdx = Math.min(1, state.divisions.length - 1);
      const targetDiv = state.divisions[bottomDivIdx];
      const candidates = targetDiv.clubIds.filter((cid) => cid !== state.userClubId);
      const nextClubId = pick(candidates) || targetDiv.clubIds[0];
      const nextClub = state.clubs[nextClubId];
      const country = getCountry(state);

      state.userClubId = nextClubId;
      state.cash = nextClub.cash || targetDiv.baseCash;
      state.debt = 0;
      state.weeklyDebtPayment = 0;
      state.transferInstallments = [];
      state.squad = generateSquadForClub(nextClub.name, country, nextClub.ovr, targetDiv.level);
      state.manager = createManager(country, nextClub.ovr, targetDiv.level);
      autoPickLineup(state);
      nextClub.ovr = getSquadStrength(state.squad, state.lineupIds);
      state.trust = { fans: 66, squad: 70, media: 62 };
      state.dayOfSeason = 1;
      state.euroCup = null;
      const usedDays = new Set(targetDiv.roundDays || []);
      state.nationalCup = initNationalCup(state, usedDays);
      state.preSeasonFriendlies = initPreSeasonFriendlies(state);
      state.pendingElection = null;
      state.inbox.unshift({
        id: "new_chair_" + Date.now(),
        week: 1,
        unread: true,
        kind: "news",
        title: `🏛️ Yeni Sayfa: ${nextClub.name} Başkanlık Koltuğundasınız!`,
        body: `Kongre kaybının ardından ${nextClub.name} camiasının davetiyle yeni başkanlık görevine başladınız!`
      });
      saveGame(state);
      return { ok: true, msg: `🏛️ ${nextClub.name} yeni kulübünüz oldu!` };
    }

    // Divan Kurulu Olağanüstü Teminat & Koalisyon Protokolü (Ağır Şartlı Devam)
    state.debt += 250000;
    state.weeklyDebtPayment += 8500;
    state.trust = { fans: 44, squad: 48, media: 42 };
    state.pendingElection = null;
    state.inbox.unshift({
      id: "elec_coal_" + Date.now(),
      week: 1,
      unread: true,
      kind: "news",
      title: `⚠️ Divan Kurulu Şartlı Koalisyon Protokolü`,
      body: `Rakip adayın yönetim listesini tamamlayamaması üzerine Divan Kurulu 250B € banka teminatı ve sıkı denetim şartıyla göreve devam etmenizi onayladı.`
    });
    saveGame(state);
    return { ok: true, msg: "⚠️ Divan Kurulu şartlı koalisyon protokolüyle göreve devam edildi." };
  }

  function resolvePresidentialElection(state, campaignType) {
    if (!state.pendingElection) return { ok: false, won: true, votePct: 60, msg: "" };
    while (state.pendingElection && !state.pendingElection.ballotCast) {
      runElectionCampaignRound(state, campaignType || "delegate_gala");
    }
    const won = Boolean(state.pendingElection?.won);
    const votePct = state.pendingElection?.finalMyPct || 52;
    const res = concludeElectionResult(state, "coalition");
    return { ok: true, won, votePct, msg: res.msg };
  }

  /* ========================================================================
     YENİ KARİYER KURULUMU (v7 — Gün 1 / 1 Temmuz Yaz Kampı & Transfer Sezonu)
     ======================================================================== */
  function buildNewGameState(config) {
    const country = window.GAME_DATA.countries.find((c) => c.id === config.countryId) || window.GAME_DATA.countries[0];
    const clubs = {};
    const divisions = [];

    country.tiers.forEach((t) => {
      const clubIds = [];
      t.clubs.forEach((raw, cIdx) => {
        const id = `${country.id}_${t.level}_${cIdx}`;
        const exactCap = raw[5] || Math.round((t.baseCap * 0.9) / 500) * 500;
        const exactCash = raw[6] || t.baseCash;
        const exactOvr = raw[7] || clamp(t.baseOvr + randInt(-2, 2), 48, 86);
        const stName = raw[4] || (raw[0] + " Stadyumu");
        clubs[id] = {
          id,
          name: String(raw[0]).trim(),
          short: String(raw[1]).trim(),
          primary: raw[2],
          secondary: raw[3],
          pattern: cIdx % 4,
          ovr: exactOvr,
          stadiumName: stName,
          baseStadiumName: stName,
          capacity: exactCap,
          cash: exactCash
        };
        clubIds.push(id);
      });

      divisions.push({
        level: t.level,
        name: t.name,
        baseTv: t.baseTv,
        winPrize: t.winPrize,
        baseOvr: t.baseOvr,
        clubIds,
        roundDays: [],
        fixtures: [],
        standings: []
      });
    });

    let userClubId = "";
    let startTierIndex = 0;
    let chosenClubIdx = 0;

    if (config.mode === "create") {
      startTierIndex = divisions.length - 1;
      const bottomDiv = divisions[startTierIndex];
      delete clubs[bottomDiv.clubIds[bottomDiv.clubIds.length - 1]];

      userClubId = "USER_CLUB";
      const stName = (config.stadiumName || "Efsane Arena").trim();
      const customName = (config.clubName || config.customClubName || "Efsane SK").trim();
      const customShort = (config.short || config.customShort || "EFS").trim().toUpperCase().slice(0, 4);
      clubs[userClubId] = {
        id: userClubId,
        name: customName,
        short: customShort,
        primary: config.primary || config.customPrimary || "#d4a017",
        secondary: config.secondary || config.customSecondary || "#0f5132",
        pattern: Number(config.pattern || 0),
        ovr: bottomDiv.baseOvr - 1,
        stadiumName: stName,
        baseStadiumName: stName,
        capacity: 5500,
        cash: Math.max(300000, Math.round((bottomDiv.baseCash || 400000) * 0.85))
      };
      bottomDiv.clubIds[bottomDiv.clubIds.length - 1] = userClubId;
      chosenClubIdx = bottomDiv.clubIds.length - 1;
    } else {
      startTierIndex = clamp(Number(config.tierIndex ?? config.divisionIndex ?? 0), 0, divisions.length - 1);
      const targetDiv = divisions[startTierIndex];
      chosenClubIdx = clamp(Number(config.clubIndex || 0), 0, targetDiv.clubIds.length - 1);
      userClubId = targetDiv.clubIds[chosenClubIdx];
    }

    divisions.forEach((div) => {
      div.fixtures = generateFixtures(div.clubIds);
      div.roundDays = computeLeagueRoundDays(div.fixtures.length);
      div.standings = div.clubIds.map((cid) => createStandingsRow(cid));
    });

    const userClub = clubs[userClubId];
    const userDiv = divisions[startTierIndex];
    const presetClub = window.GAME_DATA.realRosters?.[userClub.name];
    const squad = generateSquadForClub(userClub.name, country, userClub.ovr, userDiv.level);
    const manager = createManager(country, userClub.ovr, userDiv.level, presetClub?.manager || null);
    const { staff, candidates } = buildInitialStaff(country, userClub.ovr, userDiv.level);

    const isBigArena = userClub.capacity >= 38000;
    const isMidArena = userClub.capacity >= 18000;
    const academyLv = userDiv.level === 1 ? 2 : 1;

    const leaguePrestigeBase = (country.leaguePrestige && country.leaguePrestige[startTierIndex]) || (75 - startTierIndex * 8);
    const estPrestige = Math.round(leaguePrestigeBase * 0.55 + userClub.ovr * 0.45);
    const availSponsors = window.GAME_DATA.sponsors.filter((s) => s.minTier >= userDiv.level && estPrestige >= s.minPrestige);
    const activeSponsor = availSponsors[availSponsors.length - 1] || window.GAME_DATA.sponsors[0];
    const availApparel = (window.GAME_DATA.apparelSponsors || []).filter((s) => estPrestige >= s.minPrestige);
    const activeApparel = availApparel[availApparel.length - 1] || window.GAME_DATA.apparelSponsors[0];
    const squadNames = new Set(squad.map((p) => p.name));
    const euroClubs = buildEuroClubsMap();

    const state = {
      version: 7,
      economyVersion: 13,
      soundMode: "all",
      chairmanName: (config.chairmanName || config.presidentName || "Sayın Başkan").trim(),
      electionMode: config.electionMode !== false,
      pendingElection: null,
      countryId: country.id,
      season: 1,
      year: 2026,
      dayOfSeason: 1, // Gün 1 — 1 Temmuz 2026 (Sezon Öncesi Yaz Kampı & Transfer Dönemi Açılışı!)
      week: 1,
      userClubId,
      cash: userClub.cash,
      debt: 0,
      weeklyDebtPayment: 0,
      transferInstallments: [],
      sellOnClausesOwned: [],
      shortlistIds: [],
      transferHistoryFeed: [],
      newspaper: null,
      recentEventIds: [],
      trust: { fans: 68, squad: 72, media: 64 },
      ticketTier: 1,
      seasonTicketsSold: 0,
      formation: "4-3-3",
      lineupIds: [],
      stadiumUpgrades: {
        stands: isBigArena ? 3 : isMidArena ? 2 : 1,
        roof: isBigArena ? 3 : isMidArena ? 2 : 1,
        vip: isBigArena ? 2 : 1,
        turf: isBigArena ? 2 : 1,
        plaza: isBigArena ? 2 : 1,
        academyPitch: academyLv,
        medical: userDiv.level === 1 ? 2 : 1
      },
      staff,
      staffCandidates: candidates,
      youthAcademy: buildInitialYouthAcademy(country, userClub.ovr, userDiv.level, staff.youthHead.ovr, academyLv),
      scoutMission: null,
      stocks: initStockMarket(),
      ownedVentures: [],
      sponsorId: activeSponsor.id,
      stadiumSponsorId: "none",
      claimedNamingBonuses: [],
      apparelSponsorId: activeApparel?.id || "hummel",
      nextMatchBonus: 0,
      ecoMode: false,
      tutorialDone: false,
      clubs,
      euroClubs,
      divisions,
      preSeasonFriendlies: [],
      nationalCup: null,
      euroCup: null,
      squad,
      manager,
      transferPool: buildTransferUniverse(country, squadNames),
      incomingOffers: [],
      managerCandidates: generateManagerCandidates(country, userDiv.level, userClub.ovr),
      financeLog: [
        { week: 0, title: "1 Temmuz 2026 • Sezon Başı Transfer & Kasa Bütçesi", amount: userClub.cash }
      ],
      trophies: [],
      inbox: [],
      pendingEvent: null
    };

    autoPickLineup(state);
    ensureV12Fields(state);
    userClub.ovr = getSquadStrength(state.squad, state.lineupIds);
    const usedDays = new Set(userDiv.roundDays);
    state.nationalCup = initNationalCup(state, usedDays);
    const initialEuro = determineInitialEuroComp(country, startTierIndex, chosenClubIdx);
    state.euroCup = initEuroCup(state, initialEuro, usedDays);
    state.preSeasonFriendlies = initPreSeasonFriendlies(state);

    simulateWeeklyWorldTransfers(state, 4);
    buildWeeklyNewspaper(state, null);
    pushSocialPost(state, {
      handle: "@TribunNabzi",
      author: `${userClub.name} Taraftar Platformu`,
      tag: "YENİ DÖNEM",
      tone: "good",
      text: `Yeni Başkanımız ${state.chairmanName} görevi devraldı! Taraftarın beklentisi büyük, ${userClub.stadiumName} tıklım tıklım dolmaya hazır! 🏟️🔥`
    });

    const isConmebol = country?.continentalType === "conmebol";
    const euroNote = state.euroCup
      ? ` Eylül ayında 36 takımlı ${state.euroCup.icon} ${state.euroCup.name} maceramız başlayacak!`
      : ` Ligi üst sıralarda bitirerek veya ${state.nationalCup.name} zaferiyle ${isConmebol ? "CONMEBOL Libertadores" : "UEFA kupalarına"} katılabilirsiniz!`;

    state.inbox.push({
      id: "welcome_v7",
      week: 1,
      unread: true,
      kind: "news",
      title: `☀️ 1 Temmuz ${state.year}: Yaz Kampı ve Transfer Sezonu Açıldı!`,
      body: `Başkan ${state.chairmanName}, resmi lig maçları 15 Ağustos'ta başlıyor! 1 Eylül'e kadar Yaz Transfer Dönemi açık; 3 hazırlık maçıyla takımı lige hazırlayabilirsiniz.${euroNote}`
    });

    saveGame(state);
    return state;
  }

  function getUserDivision(state) {
    return state.divisions.find((d) => d.clubIds.includes(state.userClubId));
  }

  function getCountry(state) {
    return window.GAME_DATA.countries.find((c) => c.id === state.countryId) || window.GAME_DATA.countries[0];
  }

  function getTicketPriceEuro(state, divLevel) {
    const country = getCountry(state);
    const big5 = ["EN", "ES", "DE", "IT", "FR"].includes(country?.id);
    const baseByTier = divLevel === 1 ? (big5 ? 58 : 42) : divLevel === 2 ? (big5 ? 26 : 19) : divLevel === 3 ? 11 : 7;
    const mult = [0.75, 1.0, 1.32, 1.65][state.ticketTier] || 1.0;
    const vipBonus = 1 + ((state.stadiumUpgrades?.vip || 1) - 1) * 0.08;
    return Math.round(baseByTier * mult * vipBonus);
  }

  function estimateWeeklyWages(state) {
    const playerWages = state.squad.reduce((sum, p) => sum + p.wage, 0);
    const userDiv = getUserDivision(state);
    const specialistWages = Object.values(state.staff || {}).reduce((sum, s) => sum + (s?.wage || 0), 0);
    const staffWages = state.manager.wage + specialistWages;

    const userClub = state.clubs[state.userClubId];
    const stUpg = state.stadiumUpgrades || { stands: 1, roof: 1, vip: 1, turf: 1, plaza: 1, academyPitch: 1, medical: 1 };
    const extraLevels = Math.max(0, (stUpg.stands + stUpg.roof + stUpg.vip + stUpg.turf + stUpg.plaza + stUpg.academyPitch + (stUpg.medical || 1)) - 7);
    const capMaintenance = Math.round(userClub.capacity * (userDiv.level === 1 ? 2.5 : userDiv.level === 2 ? 1.15 : 0.48));
    const upgMaintenance = extraLevels * (userDiv.level === 1 ? 6500 : 2200);
    const solarDiscount = (state.ownedVentures || []).includes("solar_roof") ? 0.72 : 1.0;
    const upkeep = Math.round((capMaintenance + upgMaintenance) * solarDiscount);
    const installmentsPay = (state.transferInstallments || []).reduce((s, it) => s + (it.weeklyPay || 0), 0);

    return {
      playerWages,
      staffWages,
      upkeep,
      debtPay: state.weeklyDebtPayment || 0,
      installmentsPay,
      total: playerWages + staffWages + upkeep + (state.weeklyDebtPayment || 0) + installmentsPay
    };
  }

  /* FC27 Tarzı 6'lı Oyuncu Kart İstatistikleri (Deterministik — İsim + Mevki + OVR + Yaş) */
  function getPlayerFcAttributes(p) {
    if (!p) return [];
    const nameStr = String(p.name || "Oyuncu");
    let h = 2166136261;
    for (let i = 0; i < nameStr.length; i++) {
      h ^= nameStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const jitter = (k) => (((h >>> (k * 4)) & 15) - 7); // -7 .. +8
    const ovr = p.ovr || 70;
    const age = p.age || 24;
    const paceAgeMod = age <= 24 ? 4 : age >= 32 ? -7 : 0;
    const physAgeMod = age <= 20 ? -4 : age >= 25 && age <= 31 ? 3 : 0;

    if (p.pos === "KL") {
      return [
        { k: "UÇŞ", v: clamp(ovr + 2 + Math.round(jitter(0) * 0.5), 40, 97) },
        { k: "ELK", v: clamp(ovr + Math.round(jitter(1) * 0.5), 40, 97) },
        { k: "VUR", v: clamp(ovr - 2 + Math.round(jitter(2) * 0.6), 38, 95) },
        { k: "REF", v: clamp(ovr + 3 + Math.round(jitter(3) * 0.5), 42, 98) },
        { k: "HIZ", v: clamp(Math.round(ovr * 0.62) + Math.round(jitter(4) * 0.6), 30, 75) },
        { k: "POZ", v: clamp(ovr + 1 + Math.round(jitter(5) * 0.5), 40, 97) }
      ];
    }
    const profiles = {
      FV: [3, 4, -5, 2, -26, 0],
      OS: [-1, -2, 4, 3, -8, -1],
      DF: [-3, -20, -4, -7, 5, 4]
    };
    const pr = profiles[p.pos] || profiles.OS;
    return [
      { k: "HIZ", v: clamp(ovr + pr[0] + paceAgeMod + Math.round(jitter(0) * 0.65), 35, 98) },
      { k: "ŞUT", v: clamp(ovr + pr[1] + Math.round(jitter(1) * 0.65), 30, 98) },
      { k: "PAS", v: clamp(ovr + pr[2] + Math.round(jitter(2) * 0.65), 35, 98) },
      { k: "DRİ", v: clamp(ovr + pr[3] + Math.round(jitter(3) * 0.65), 35, 98) },
      { k: "DEF", v: clamp(ovr + pr[4] + Math.round(jitter(4) * 0.65), 25, 98) },
      { k: "FİZ", v: clamp(ovr + pr[5] + physAgeMod + Math.round(jitter(5) * 0.65), 35, 98) }
    ];
  }

  /* Bir Sonraki Güne Geçişi Engelleyen Zorunlu Yönetim / Maç Olayları */
  function getDayAdvanceBlocker(state) {
    if (!state) return { blocked: false };
    if (state.pendingElection) {
      return {
        blocked: true,
        code: "election",
        title: "Başkanlık Seçim Kongresi Bekliyor",
        detail: "Genel kurul oylaması sonuçlanmadan kulüp takvimi ilerletilemez.",
        actionLabel: "Kongre Salonuna Git",
        targetTab: "home"
      };
    }
    const activeMatch = getActiveMatchInfo(state);
    if (activeMatch) {
      return {
        blocked: true,
        code: "matchday",
        title: `Maç Günü: ${activeMatch.badge}`,
        detail: "Bugünkü müsabaka oynanmadan bir sonraki güne geçilemez.",
        actionLabel: "Maç Merkezine Git",
        targetTab: "home"
      };
    }
    if (state.pendingEvent) {
      return {
        blocked: true,
        code: "event",
        title: `Yönetim Kurulu Kararı: ${state.pendingEvent.title}`,
        detail: "Başkanlık onayınızı bekleyen gündem maddesi karara bağlanmadan gün ilerletilemez.",
        actionLabel: "Kararı Ver",
        targetTab: "home"
      };
    }
    const winStatus = getTransferWindowStatus(state);
    if (winStatus.isOpen && (state.incomingOffers || []).length > 0) {
      const of = state.incomingOffers[0];
      return {
        blocked: true,
        code: "offer",
        title: `Resmi Transfer Teklifi: ${of.playerName}`,
        detail: `${of.buyerClub} kulübünün ${formatEuro(of.amount)} tutarındaki teklifine yanıt verilmeden gün atlanamaz.`,
        actionLabel: "Teklifi Yanıtla",
        targetTab: "transfers",
        targetSubTab: "offers"
      };
    }
    return { blocked: false };
  }

  /* FC27 Yayın Kalitesinde Maç Sonu Raporu (Skorerler, Match Facts, MOTM, Günün Diğer Skorları) */
  function buildFcMatchReport(state, session, extra = {}) {
    const hShort = session.homeClub?.short || "EV";
    const aShort = session.awayClub?.short || "DEP";
    const homeScorers = (session.scorers || []).filter((s) => s.team === hShort);
    const awayScorers = (session.scorers || []).filter((s) => s.team === aShort);

    const hPassAcc = clamp(Math.round(74 + (session.homePoss - 45) * 0.45 + (session.homeStrength - 68) * 0.25), 68, 94);
    const aPassAcc = clamp(Math.round(74 + ((100 - session.homePoss) - 45) * 0.45 + (session.awayStrength - 68) * 0.25), 68, 94);

    // Maçın Oyuncusu (MOTM) seçimi
    const winShort = session.hg >= session.ag ? hShort : aShort;
    const goalCounts = {};
    (session.scorers || []).forEach((sc) => {
      const key = `${sc.team}::${sc.name}`;
      goalCounts[key] = (goalCounts[key] || 0) + 1;
    });
    let motmName = "";
    let motmTeam = winShort;
    let motmGoals = 0;
    Object.entries(goalCounts).forEach(([k, cnt]) => {
      const [tm, nm] = k.split("::");
      const score = cnt * 2 + (tm === winShort ? 1 : 0);
      const bestScore = motmGoals * 2 + (motmTeam === winShort ? 1 : 0);
      if (!motmName || score > bestScore) {
        motmTeam = tm;
        motmName = nm;
        motmGoals = cnt;
      }
    });
    const myShort = session.isHome ? hShort : aShort;
    let motmPlayer = null;
    if (!motmName) {
      const starters = (state.lineupIds || []).map((id) => state.squad.find((p) => p.id === id)).filter(Boolean);
      const bestStarter = starters.sort((a, b) => b.ovr - a.ovr)[0];
      motmName = bestStarter?.name || "Takım Kaptanı";
      motmTeam = myShort;
      motmPlayer = bestStarter || null;
    } else if (motmTeam === myShort) {
      motmPlayer = state.squad.find((p) => p.name === motmName) || null;
    }
    const motmRating = clamp(
      +(7.3 + motmGoals * 0.65 + (Math.abs(session.hg - session.ag) >= 2 ? 0.3 : 0.1)).toFixed(1),
      7.1,
      9.8
    );

    // Günün Diğer Skorları (Lig / Ulusal Kupa / UEFA)
    const otherResults = [];
    if (session.matchKind === "league" && extra.userRound) {
      extra.userRound.forEach((m) => {
        if (m.home === state.userClubId || m.away === state.userClubId) return;
        const hc = getClubById(state, m.home);
        const ac = getClubById(state, m.away);
        if (hc && ac) {
          otherResults.push({ home: hc.short, homeName: hc.name, away: ac.short, awayName: ac.name, hg: m.hg, ag: m.ag });
        }
      });
    } else if (session.matchKind === "cup" && state.nationalCup?.rounds?.[session.roundIndex]) {
      (state.nationalCup.rounds[session.roundIndex].matches || []).slice(0, 8).forEach((m) => {
        if (m.home === state.userClubId || m.away === state.userClubId) return;
        const hc = getClubById(state, m.home);
        const ac = getClubById(state, m.away);
        if (hc && ac) otherResults.push({ home: hc.short, homeName: hc.name, away: ac.short, awayName: ac.name, hg: m.hg, ag: m.ag, pen: m.penText || "" });
      });
    } else if (session.matchKind === "euro" && state.euroCup) {
      const list = session.subPhase === "group"
        ? (state.euroCup.groupFixtures?.[session.roundIndex] || [])
        : (state.euroCup.koRounds?.[session.roundIndex]?.matches || []);
      list.slice(0, 8).forEach((m) => {
        if (m.home === state.userClubId || m.away === state.userClubId) return;
        const hc = getClubById(state, m.home);
        const ac = getClubById(state, m.away);
        if (hc && ac) otherResults.push({ home: hc.short, homeName: hc.name, away: ac.short, awayName: ac.name, hg: m.hg, ag: m.ag, pen: m.penText || "" });
      });
    }

    const cal = getCalendarDate(state);
    return {
      dateText: cal.fullDate,
      matchKind: session.matchKind,
      badge: session.matchBadge,
      weather: session.weather || null,
      homeClub: { id: session.homeClub.id, name: session.homeClub.name, short: hShort, primary: session.homeClub.primary, secondary: session.homeClub.secondary, pattern: session.homeClub.pattern || 0 },
      awayClub: { id: session.awayClub.id, name: session.awayClub.name, short: aShort, primary: session.awayClub.primary, secondary: session.awayClub.secondary, pattern: session.awayClub.pattern || 0 },
      isHome: session.isHome,
      hg: session.hg,
      ag: session.ag,
      penText: session.penText || "",
      won: Boolean(extra.won),
      drew: Boolean(extra.drew),
      homeScorers,
      awayScorers,
      stats: {
        homePoss: session.homePoss,
        awayPoss: 100 - session.homePoss,
        hShots: session.hShots,
        aShots: session.aShots,
        hOnTarget: session.hOnTarget,
        aOnTarget: session.aOnTarget,
        hXg: +(session.hXg || 0).toFixed(2),
        aXg: +(session.aXg || 0).toFixed(2),
        hCorners: session.hCorners || 0,
        aCorners: session.aCorners || 0,
        hYellow: session.hYellow || 0,
        aYellow: session.aYellow || 0,
        hPassAcc,
        aPassAcc
      },
      motm: {
        name: motmName,
        team: motmTeam,
        pos: motmPlayer?.pos || "OS",
        ovr: motmPlayer?.ovr || 80,
        age: motmPlayer?.age || 25,
        isUser: motmTeam === myShort,
        goals: motmGoals,
        rating: motmRating
      },
      attendance: extra.attendance || 0,
      gateIncome: extra.gateIncome || 0,
      netDelta: extra.netDelta || 0,
      weatherAttendanceNote: extra.weatherAttendanceNote || "",
      weatherAttendanceDeltaPct: Number.isFinite(extra.weatherAttendanceDeltaPct) ? extra.weatherAttendanceDeltaPct : 0,
      cupNote: extra.cupNote || "",
      otherResults: otherResults.slice(0, 8)
    };
  }

  function getAdvisorSmartTip(state) {
    const cal = getCalendarDate(state);
    const winStatus = getTransferWindowStatus(state);
    const ffp = getFfpStatus(state);
    const blocker = getDayAdvanceBlocker(state);
    if (blocker.blocked && blocker.code === "event") {
      return `Sayın Başkan, masanızda onay bekleyen bir Yönetim Kurulu gündem maddesi bulunuyor. Karar verilmeden yeni güne geçilemez.`;
    }
    if (blocker.blocked && blocker.code === "offer") {
      return `Sayın Başkan, ${blocker.title.replace("Resmi Transfer Teklifi: ", "")} için gelen resmi teklif yanıt bekliyor. Transfer Operasyonları ekranından sonuçlandırabilirsiniz.`;
    }
    if (ffp.code === "embargo") {
      return `Mali Disiplin Uyarısı: Maaş/Gelir oranımız %${ffp.ratio} ile UEFA FFP sınırını aştı. Yüksek maaşlı isimlerden çıkış sağlanana dek yalnızca serbest veya kiralık hamleler tescil edilebilir.`;
    }
    if (winStatus.isDeadline) {
      return `${cal.fullDate} — Transfer tescil döneminin son günü. Gece yarısı itibarıyla sistem kapanacak; eksik mevkilerdeki görüşmeleri bugün sonuçlandırmalıyız.`;
    }
    if ((state.dayOfSeason || 1) < LEAGUE_START_DAY) {
      return `${cal.fullDate} itibarıyla sezon öncesi hazırlık kampı sürüyor. 15 Ağustos'taki lig açılışına kadar kadro yapılanmasını ve kombine satış kampanyasını tamamlayabiliriz.`;
    }
    const activeMatch = getActiveMatchInfo(state);
    if (activeMatch && activeMatch.kind === "euro") {
      return `Avrupa kupası maç günü. 36 takımlı lig aşamasında ilk 8 sıra doğrudan Son 16 biletini, 9–24. sıralar ise Eleme Play-Off hakkını kazandırıyor.`;
    }
    if (!winStatus.isOpen) {
      return `Transfer tescil dönemi şu an kapalı (${winStatus.detail}). Scout ekibinin önerdiği hedefleri İzleme Listesine kaydederek dönem açılışına hazırlanabilirsiniz.`;
    }
    return `${cal.fullDate} (${cal.dayBadge}) itibarıyla kulüp operasyonları düzenli ilerliyor. Günlük transfer hareketlerini ve mali tabloları yakından takip etmeye devam ediyoruz.`;
  }

  function simQuickMatch(homeClub, awayClub) {
    const hOvr = homeClub?.ovr || 65;
    const aOvr = awayClub?.ovr || 65;
    // Gerçekçi üstel güç farkı: 25+ OVR farkta dev kulüp %94+ kazanır, köy takımı sürprizi çok nadirdir
    const rawDiff = (hOvr + 2.0) - aOvr;
    const homeLambda = clamp(1.26 * Math.exp(rawDiff * 0.052), 0.12, 4.6);
    const awayLambda = clamp(1.04 * Math.exp(-rawDiff * 0.052), 0.10, 4.4);
    const sampleGoals = (lam) => {
      let L = Math.exp(-lam), k = 0, p = 1;
      do { k++; p *= Math.random(); } while (p > L && k < 8);
      return k - 1;
    };
    return { hg: sampleGoals(homeLambda), ag: sampleGoals(awayLambda) };
  }

  function simKnockoutMatch(homeClub, awayClub) {
    const res = simQuickMatch(homeClub, awayClub);
    let winnerId = res.hg > res.ag ? homeClub.id : res.ag > res.hg ? awayClub.id : null;
    let penText = "";
    if (!winnerId) {
      const hBias = clamp(0.5 + ((homeClub?.ovr || 65) - (awayClub?.ovr || 65)) * 0.015, 0.32, 0.68);
      const homeWinsPen = Math.random() < hBias;
      winnerId = homeWinsPen ? homeClub.id : awayClub.id;
      const winP = randInt(4, 5);
      const loseP = winP - randInt(1, 2);
      penText = homeWinsPen ? `Pen. ${winP}-${loseP}` : `Pen. ${loseP}-${winP}`;
    }
    return { hg: res.hg, ag: res.ag, winnerId, penText };
  }

  function applyResultToStandings(div, homeId, awayId, hg, ag) {
    const hRow = div.standings.find((r) => r.clubId === homeId);
    const aRow = div.standings.find((r) => r.clubId === awayId);
    if (!hRow || !aRow) return;
    hRow.p++; aRow.p++;
    hRow.gf += hg; hRow.ga += ag;
    aRow.gf += ag; aRow.ga += hg;
    if (hg > ag) { hRow.w++; hRow.pts += 3; aRow.l++; }
    else if (hg < ag) { aRow.w++; aRow.pts += 3; hRow.l++; }
    else { hRow.d++; aRow.d++; hRow.pts += 1; aRow.pts += 1; }
  }

  function compactPlayerLabel(name) {
    const parts = String(name || "").trim().split(/\s+/);
    if (parts.length <= 1) return parts[0] || "Oyuncu";
    return parts[parts.length - 1];
  }

  function buildTeamLineupLabels(state, club, isUser) {
    const country = getCountry(state);
    if (isUser) {
      const starters = state.lineupIds.map((id) => state.squad.find((p) => p.id === id)).filter(Boolean);
      const list = starters.length >= 11 ? starters.slice(0, 11) : state.squad.slice(0, 11);
      const labels = list.map((p) => compactPlayerLabel(p.name));
      while (labels.length < 11) labels.push(compactPlayerLabel(generatePersonName(country)));
      return labels;
    }
    const preset = window.GAME_DATA.realRosters?.[club?.name];
    if (preset?.players?.length) {
      const gk = preset.players.find((p) => p[1] === "KL");
      const df = preset.players.filter((p) => p[1] === "DF").slice(0, 4);
      const os = preset.players.filter((p) => p[1] === "OS").slice(0, 3);
      const fv = preset.players.filter((p) => p[1] === "FV").slice(0, 3);
      const combined = [gk, ...df, ...os, ...fv].filter(Boolean);
      preset.players.forEach((p) => {
        if (combined.length < 11 && !combined.includes(p)) combined.push(p);
      });
      const labels = combined.slice(0, 11).map((p) => compactPlayerLabel(p[0]));
      while (labels.length < 11) labels.push(compactPlayerLabel(generatePersonName(country)));
      return labels;
    }
    const labels = [];
    for (let i = 0; i < 11; i++) labels.push(compactPlayerLabel(generatePersonName(country)));
    return labels;
  }

  /* ========================================================================
     v12 GENİŞLETME MODÜLLERİ:
     1) Taktik Rolleri & Takım Kimyası
     2) Derbi Tespiti, Basın Toplantıları & Sosyal Medya Taraftar Nabzı
     3) Kulüp Rekorları, Tüm Zamanlar Efsaneleri & Sezon Ödülleri
     4) Görevden Alınma (<%15), İstifa & Ülkeler Arası Başkanlık Teklifleri
     5) Maç İçi Canlı Taktik Emirler, 5 Oyuncu Değişikliği & Kritik An Kararları
     ======================================================================== */
  const LIVE_TACTICS = [
    { id: "balanced", label: "Dengeli", short: "Dengeli", desc: "Standart diziliş ve kontrollü tempo", atkDelta: 0, defDelta: 0 },
    { id: "press", label: "Tam Saha Baskı", short: "Baskı", desc: "+Hücum & Yüksek Pres (Kondisyon ve kontra riski artar)", atkDelta: 3.4, defDelta: -1.7 },
    { id: "counter", label: "Kontra Atak", short: "Kontra", desc: "Kompakt savunma + hızlı dikine geçişler", atkDelta: 1.4, defDelta: 1.2 },
    { id: "park", label: "Otobüsü Çek", short: "Savunma", desc: "Skoru koru! Rakip şut kalitesini sert düşürür", atkDelta: -2.8, defDelta: 3.6 }
  ];

  const DERBY_PAIRS = [
    ["galatasaray", "fenerbahçe"], ["galatasaray", "beşiktaş"], ["fenerbahçe", "beşiktaş"],
    ["galatasaray", "trabzonspor"], ["fenerbahçe", "trabzonspor"], ["beşiktaş", "trabzonspor"],
    ["real madrid", "barcelona"], ["real madrid", "atlético"], ["barcelona", "atlético"],
    ["sevilla", "real betis"], ["athletic", "real sociedad"],
    ["bayern", "dortmund"], ["bayern", "leipzig"], ["dortmund", "schalke"],
    ["manchester city", "manchester united"], ["liverpool", "manchester united"],
    ["arsenal", "tottenham"], ["arsenal", "chelsea"], ["liverpool", "everton"],
    ["inter", "milan"], ["inter", "juventus"], ["milan", "juventus"],
    ["roma", "lazio"], ["napoli", "juventus"], ["napoli", "roma"],
    ["paris saint-germain", "marseille"], ["lyonnais", "marseille"], ["lyonnais", "saint-étienne"],
    ["benfica", "porto"], ["benfica", "sporting"], ["porto", "sporting"],
    ["ajax", "feyenoord"], ["ajax", "psv"], ["psv", "feyenoord"],
    ["flamengo", "fluminense"], ["flamengo", "vasco"], ["flamengo", "botafogo"],
    ["palmeiras", "corinthians"], ["palmeiras", "são paulo"], ["grêmio", "internacional"],
    ["river plate", "boca juniors"], ["racing", "independiente"], ["san lorenzo", "huracán"],
    ["rosario central", "newell"]
  ];

  function ensureTacticsDefaults(state) {
    if (!state) return {};
    state.tactics = state.tactics || {};
    const squad = state.squad || [];
    if (!squad.length) return state.tactics;
    const starterObjs = (state.lineupIds || []).map((id) => squad.find((p) => p.id === id)).filter(Boolean);
    const pool = starterObjs.length ? starterObjs : squad;
    const byId = (id) => squad.some((p) => p.id === id);

    if (!byId(state.tactics.captainId)) {
      const cap = [...pool].sort((a, b) => (b.age * 0.4 + b.ovr + (b.personality === "Lider" ? 12 : 0)) - (a.age * 0.4 + a.ovr + (a.personality === "Lider" ? 12 : 0)))[0];
      state.tactics.captainId = cap?.id || squad[0].id;
    }
    if (!byId(state.tactics.penaltyTakerId)) {
      const pen = [...pool].filter((p) => p.pos !== "KL").sort((a, b) => b.ovr - a.ovr)[0] || pool[0];
      state.tactics.penaltyTakerId = pen?.id || squad[0].id;
    }
    if (!byId(state.tactics.freekickTakerId)) {
      const fk = [...pool].filter((p) => p.pos === "OS" || p.pos === "FV").sort((a, b) => b.ovr - a.ovr)[0] || pool[0];
      state.tactics.freekickTakerId = fk?.id || squad[0].id;
    }
    if (!byId(state.tactics.cornerTakerId)) {
      const cr = [...pool].filter((p) => p.pos === "OS" || p.pos === "DF").sort((a, b) => b.ovr - a.ovr)[0] || pool[0];
      state.tactics.cornerTakerId = cr?.id || squad[0].id;
    }
    return state.tactics;
  }

  function ensureV12Fields(state) {
    if (!state) return state;
    if (typeof state.soundEnabled !== "boolean") state.soundEnabled = true;
    if (!["all", "sfx", "mute"].includes(state.soundMode)) {
      state.soundMode = state.soundEnabled ? "all" : "mute";
    }
    state.soundEnabled = state.soundMode !== "mute";

    /* v13 Transfermarkt Ekonomi Otomatik Geçişi (Eski Kayıtlar İçin) */
    if ((state.economyVersion || 0) < 13 && state.divisions?.length) {
      const userDiv = getUserDivision(state) || state.divisions[0];
      const tierLevel = userDiv?.level || 1;
      (state.squad || []).forEach((p) => {
        p.value = calcMarketValue(p.ovr, p.age, p.pot);
        p.wage = calcWage(p.ovr, tierLevel);
        p.askingPrice = Math.round((p.value * 1.15) / 10000) * 10000;
      });
      (state.transferPool || []).forEach((p) => {
        p.value = calcMarketValue(p.ovr, p.age, p.pot);
        p.wage = calcWage(p.ovr, tierLevel);
        if (p.transferStatus === "free") p.askingPrice = 0;
        else if (p.transferStatus === "listed") p.askingPrice = Math.round((p.value * 0.88) / 10000) * 10000;
        else if (p.transferStatus === "loan") p.askingPrice = Math.round((p.value * 0.08) / 10000) * 10000;
        else p.askingPrice = Math.round((p.value * 1.18) / 10000) * 10000;
      });
      if (state.manager) {
        state.manager.wage = Math.round((calcWage(state.manager.ovr - 2, tierLevel) * 1.12) / 100) * 100;
      }
      const country = getCountry(state);
      (state.divisions || []).forEach((d, idx) => {
        const refTier = country?.tiers?.[idx];
        if (refTier) {
          d.baseTv = refTier.baseTv;
          d.winPrize = refTier.winPrize;
        }
      });
      if (typeof state.cash === "number" && state.cash > 0) {
        state.cash = Math.round(state.cash * 2.6);
      }
      state.economyVersion = 13;
    }

    state.tactics = state.tactics || {};
    ensureTacticsDefaults(state);
    if (!state.clubHistory) {
      state.clubHistory = {
        records: {
          biggestWin: null,
          mostExpensiveSale: null,
          mostExpensiveBuy: null,
          longestWinStreak: 0,
          currentWinStreak: 0,
          totalMatches: 0,
          totalWins: 0,
          totalDraws: 0,
          totalLosses: 0,
          totalGoalsFor: 0,
          totalGoalsAgainst: 0
        },
        legends: {},
        seasonAwards: []
      };
    }
    state.clubHistory.records = state.clubHistory.records || {
      biggestWin: null, mostExpensiveSale: null, mostExpensiveBuy: null,
      longestWinStreak: 0, currentWinStreak: 0, totalMatches: 0, totalWins: 0,
      totalDraws: 0, totalLosses: 0, totalGoalsFor: 0, totalGoalsAgainst: 0
    };
    state.clubHistory.legends = state.clubHistory.legends || {};
    state.clubHistory.seasonAwards = state.clubHistory.seasonAwards || [];
    state.socialFeed = state.socialFeed || [];
    if (typeof state.pressConferenceDoneDay !== "number") state.pressConferenceDoneDay = -1;
    if (typeof state.nextMatchPressBuff !== "number") state.nextMatchPressBuff = 0;
    if (typeof state.nextMatchAttendanceBoost !== "number") state.nextMatchAttendanceBoost = 0;
    if (!("pendingJobCrisis" in state)) state.pendingJobCrisis = null;
    state.careerClubsHistory = state.careerClubsHistory || [];
    if (state.careerClubsHistory.length === 0 && state.clubs?.[state.userClubId]) {
      state.careerClubsHistory.push({
        clubName: state.clubs[state.userClubId].name,
        countryId: state.countryId,
        startYear: state.year,
        endYear: null,
        trophies: 0
      });
    }

    /* v14 Başkanlık Mirası, Pilot Kulüp, Beceri Ağacı, Soyunma Odası & Müze Alanları */
    if (typeof state.chairmanXp !== "number") state.chairmanXp = 0;
    if (typeof state.chairmanLevel !== "number") state.chairmanLevel = 1;
    if (typeof state.chairmanSkillPoints !== "number") state.chairmanSkillPoints = 2;
    state.unlockedSkills = state.unlockedSkills || [];
    if (!("partnerClub" in state)) state.partnerClub = null;
    state.loanedOutPlayers = state.loanedOutPlayers || [];
    if (typeof state.managerTrust !== "number") state.managerTrust = 76;
    if (typeof state.lockerRoomHarmony !== "number") state.lockerRoomHarmony = 80;
    if (!("egoConflict" in state)) state.egoConflict = null;
    if (typeof state.regenCampCooldown !== "number") state.regenCampCooldown = 0;
    if (typeof state.merchBoostWeeks !== "number") state.merchBoostWeeks = 0;
    state.trophyMuseum = state.trophyMuseum || [];
    state.worldAwardsHistory = state.worldAwardsHistory || [];
    if (!("deadlineDayDesk" in state)) state.deadlineDayDesk = null;

    if (state.manager && !state.manager.schoolId) {
      const schools = window.GAME_DATA.managerSchools || [];
      const philId = state.manager.philosophy;
      const sch = (philId === "gegenpress" ? schools[0] : philId === "attack" ? schools[1] : philId === "counter" ? schools[2] : schools[0]) || { id: "possession", name: "Topa Sahip Olma", short: "Pas Oyunu", icon: "🎯" };
      state.manager.schoolId = sch.id;
      state.manager.schoolName = sch.name;
      state.manager.schoolShort = sch.short;
      state.manager.schoolIcon = sch.icon;
    }
    if (!state.managerDemand && state.squad?.length) {
      state.managerDemand = generateManagerDemand(state);
    }

    /* v15 Öz-Evrimleşen Dünya, Öğrenen Rakip Taktik AI & Otomatik Denge Telemetrisi */
    if (!state.autoEvo) {
      state.autoEvo = {
        inflationIndex: 1.0,
        aiAdaptLevel: 0,
        recentTactics: [],
        recentFormations: [],
        recentResults: [],
        totalProceduralEvents: 0,
        seasonLogs: []
      };
    }

    /* v16 (EVO-003, EVO-004, EVO-005) Geriye Dönük Uyumlu Alanlar */
    if (!("summerCamp" in state)) state.summerCamp = null;
    if (typeof state.u19CupSeasonDone !== "number") state.u19CupSeasonDone = 0;
    if (!("lastU19CupReport" in state)) state.lastU19CupReport = null;
    if (typeof state.managerBriefingDoneDay !== "number") state.managerBriefingDoneDay = -1;
    if (!("lastManagerBriefingChoice" in state)) state.lastManagerBriefingChoice = null;

    /* v17 (EVO-007) Kulüp Efsaneleri & Forma Numarası Emekliliği (Hall of Fame) */
    if (!Array.isArray(state.clubLegends)) state.clubLegends = [];
    if (!Array.isArray(state.clubLegendCandidates)) state.clubLegendCandidates = [];
    if (!Array.isArray(state.retiredJerseys)) state.retiredJerseys = [];
    assignMissingPlayerLegendFields(state);

    /* Transfermarkt Oyuncu Havuzu Otomatik Senkronizasyonu (Mevcut Kayıtlar İçin) */
    const dbStamp = Object.keys(window.GAME_DATA?.realRosters || {}).length * 1000 + (window.GAME_DATA?.worldDatabase || []).length;
    if (Array.isArray(state.transferPool) && state.transferDbStamp !== dbStamp) {
      syncTransferDatabase(state);
      state.transferDbStamp = dbStamp;
    }

    /* Gelişmiş Sosyal Medya Merkezi (Takipçi, Etkileşim & Başkan Paylaşımı) */
    const myClubSoc = state.clubs?.[state.userClubId];
    const socOvr = myClubSoc?.ovr || 70;
    const defaultFollowers = socOvr >= 86 ? 34500000
      : socOvr >= 82 ? 16800000
        : socOvr >= 78 ? 8400000
          : socOvr >= 74 ? 3200000
            : socOvr >= 68 ? 950000
              : 240000;
    if (!state.socialMeta || typeof state.socialMeta !== "object") {
      state.socialMeta = {
        followers: defaultFollowers,
        followersDelta: 0,
        lastPresidentPostDay: -10,
        lastLikeBonusDay: -10,
        postsPublished: 0
      };
    } else {
      if (!Number.isFinite(state.socialMeta.followers) || state.socialMeta.followers < 10000) {
        state.socialMeta.followers = defaultFollowers;
      }
      if (!Number.isFinite(state.socialMeta.followersDelta)) state.socialMeta.followersDelta = 0;
      if (!Number.isFinite(state.socialMeta.lastPresidentPostDay)) state.socialMeta.lastPresidentPostDay = -10;
      if (!Number.isFinite(state.socialMeta.lastLikeBonusDay)) state.socialMeta.lastLikeBonusDay = -10;
      if (!Number.isFinite(state.socialMeta.postsPublished)) state.socialMeta.postsPublished = 0;
    }

    // Eski kayıtlardan gelen veya eksik alanlı sosyal medya gönderilerini sabitle
    if (!Array.isArray(state.socialFeed)) state.socialFeed = [];
    const seenPostIds = new Set();
    state.socialFeed.forEach((p, idx) => {
      if (!p || typeof p !== "object") return;
      if (!p.id || typeof p.id !== "string" || seenPostIds.has(p.id)) {
        p.id = `soc_norm_${idx}_${Math.abs(String(p.text || idx).length * 31 + idx)}`;
      }
      seenPostIds.add(p.id);
      if (!p.author) p.author = p.name || "Taraftar Gündemi";
      if (!p.handle) p.handle = "@TribunSesi";
      if (!p.tag) p.tag = "GÜNDEM";
      if (!p.category) p.category = inferSocialCategory(p);
      if (!p.tone) p.tone = "info";
      if (typeof p.verified !== "boolean") p.verified = p.category === "official";
      if (typeof p.liked !== "boolean") p.liked = false;
      if (!Number.isFinite(p.likes)) p.likes = 450;
      if (!Number.isFinite(p.retweets)) p.retweets = 90;
      if (!Number.isFinite(p.replies)) p.replies = Math.max(12, Math.round(p.retweets * 0.25));
      if (!p.dateText) p.dateText = "Güncel";
    });
    state.socialFeed = state.socialFeed.filter((p) => p && typeof p === "object" && p.text);

    // Yeni kariyerde veya boş/tek gönderili akışta Sosyal Medya Merkezi'nin kategorilerinde canlı içerik bulunsun
    if (myClubSoc && ((!state.socialMeta.seededInitial && state.socialFeed.length < 3) || state.socialFeed.length < 2)) {
      state.socialMeta.seededInitial = true;
      const clubName = myClubSoc.name || "Kulübümüz";
      const clubSlug = clubName.replace(/[^A-Za-z0-9ÇçĞğİıÖöŞşÜü]/g, "") || "Kulup";
      const scale = clamp((state.socialMeta.followers || 500000) / 1500000, 0.35, 16);
      const cal = state.year ? getCalendarDate(state) : { shortDate: "1 Tem" };
      const starterPosts = [
        {
          id: "soc_init_official",
          dateText: cal.shortDate,
          handle: `@${clubSlug}Resmi`,
          author: `${clubName} Resmi`,
          tag: "RESMİ AÇIKLAMA",
          category: "official",
          tone: "good",
          verified: true,
          liked: false,
          likes: Math.round(3200 * scale),
          retweets: Math.round(840 * scale),
          replies: Math.round(290 * Math.sqrt(scale)),
          text: `Yeni sezon başlıyor! Başkan ${state.chairmanName || "Yönetim"} önderliğinde hedeflerimiz büyük. Haydi #${clubSlug}!`
        },
        {
          id: "soc_init_media",
          dateText: cal.shortDate,
          handle: "@EfsaneAnaliz",
          author: "Taktik & Ekonomi Masası",
          tag: "ANALİZ",
          category: "media",
          tone: "info",
          verified: true,
          liked: false,
          likes: Math.round(1850 * scale),
          retweets: Math.round(410 * scale),
          replies: Math.round(145 * Math.sqrt(scale)),
          text: `${clubName} kadro gücü (${socOvr} OVR) ve yeni sezon bütçesiyle dikkat çekiyor. Transfer hamleleri belirleyici olacak. #${clubSlug} #TransferNöbeti`
        }
      ];
      starterPosts.forEach((sp) => {
        if (!state.socialFeed.some((x) => x.id === sp.id)) state.socialFeed.push(sp);
      });
    }

    ensureSponsorContracts(state);
    return state;
  }

  /* ========================================================================
     EVO-007: KULÜP EFSANELERİ & FORMA NUMARASI EMEKLİLİĞİ (HALL OF FAME)
     ======================================================================== */
  const CLUB_LEGEND_BONUS_PER_PLAYER = 0.015; // Her efsane +%1.5 marka/forma satış bonusu
  const CLUB_LEGEND_BONUS_CAP = 0.09;         // Üst sınır +%9.0 (6 efsane)
  const POS_JERSEY_PREFS = {
    KL: [1, 12, 23, 31, 13, 34, 99],
    DF: [4, 3, 2, 5, 15, 16, 22, 24, 26, 33, 42],
    OS: [10, 8, 6, 14, 18, 20, 21, 25, 28, 30, 35, 88],
    FV: [9, 7, 11, 17, 19, 27, 29, 77, 45, 70]
  };

  function pickAvailableJerseyNumber(state, player, usedSet) {
    const retired = new Set((state?.retiredJerseys || []).map((n) => Number(n)));
    const taken = new Set([...(usedSet || [])].map((n) => Number(n)));
    const prefs = POS_JERSEY_PREFS[player?.pos] || POS_JERSEY_PREFS.OS;
    for (const num of prefs) {
      if (!retired.has(num) && !taken.has(num)) return num;
    }
    for (let n = 1; n <= 99; n++) {
      if (!retired.has(n) && !taken.has(n)) return n;
    }
    return 99;
  }

  function assignMissingPlayerLegendFields(state) {
    if (!state || !Array.isArray(state.squad)) return;
    const retired = new Set((state.retiredJerseys || []).map((n) => Number(n)));
    const used = new Set();
    state.squad.forEach((p) => {
      if (!p) return;
      if (typeof p.seasonsAtClub !== "number" || !Number.isFinite(p.seasonsAtClub) || p.seasonsAtClub < 1) {
        p.seasonsAtClub = 1;
      }
      const curNum = Number(p.jerseyNumber);
      if (Number.isInteger(curNum) && curNum >= 1 && curNum <= 99 && !retired.has(curNum) && !used.has(curNum)) {
        p.jerseyNumber = curNum;
        used.add(curNum);
      } else {
        p.jerseyNumber = null;
      }
    });
    state.squad.forEach((p) => {
      if (!p || p.jerseyNumber != null) return;
      const chosen = pickAvailableJerseyNumber(state, p, used);
      p.jerseyNumber = chosen;
      used.add(chosen);
    });
  }

  function getClubLegendsMerchBonus(state) {
    const count = Array.isArray(state?.clubLegends) ? state.clubLegends.length : 0;
    const bonus = Math.min(CLUB_LEGEND_BONUS_CAP, Math.max(0, count) * CLUB_LEGEND_BONUS_PER_PLAYER);
    return Number.isFinite(bonus) ? Math.round(bonus * 10000) / 10000 : 0;
  }

  function getPlayerCareerSummaryAtClub(state, player) {
    const hist = state?.clubHistory?.legends?.[player?.name] || {};
    const seasonsAtClub = Math.max(1, Math.round(Number(player?.seasonsAtClub) || 1));
    const goals = Math.max(Number(hist.goals) || 0, Number(player?.goals) || 0);
    const assists = Math.max(Number(hist.assists) || 0, Number(player?.assists) || 0);
    const apps = Math.max(Number(hist.apps) || 0, Number(player?.apps) || 0);
    const trophies = Array.isArray(state?.trophies) ? state.trophies.length : 0;
    return { seasonsAtClub, goals, assists, apps, trophies };
  }

  function isEligibleClubLegend(state, player) {
    if (!player || player.isLoanedIn) {
      return { eligible: false, reason: "", summary: getPlayerCareerSummaryAtClub(state, player) };
    }
    const summary = getPlayerCareerSummaryAtClub(state, player);
    const reasons = [];
    if (summary.seasonsAtClub >= 3) reasons.push(`${summary.seasonsAtClub} sezon kulüp sadakati`);
    if (summary.goals >= 50) reasons.push(`${summary.goals} golle tarih yazdı`);
    if ((summary.trophies >= 2 && summary.seasonsAtClub >= 2) || (summary.trophies >= 1 && (player.ovr || 0) >= 82 && summary.seasonsAtClub >= 2)) {
      reasons.push(`${summary.trophies} büyük kupa katkısı`);
    }
    return {
      eligible: reasons.length > 0,
      reason: reasons.join(" • "),
      summary
    };
  }

  function evaluateClubLegendCandidate(state, player, departureType = "left") {
    ensureV12Fields(state);
    if (!player) return { added: false, candidate: null };
    const check = isEligibleClubLegend(state, player);
    if (!check.eligible) return { added: false, candidate: null };

    const normName = String(player.name || "").trim().toLowerCase();
    const alreadyLegend = state.clubLegends.some((lg) => lg.playerId === player.id || String(lg.name || "").trim().toLowerCase() === normName);
    const alreadyCandidate = state.clubLegendCandidates.some((c) => c.playerId === player.id || String(c.name || "").trim().toLowerCase() === normName);
    if (alreadyLegend || alreadyCandidate) return { added: false, candidate: null };

    const jerseyNumber = Number.isInteger(Number(player.jerseyNumber)) && Number(player.jerseyNumber) >= 1 && Number(player.jerseyNumber) <= 99
      ? Number(player.jerseyNumber)
      : pickAvailableJerseyNumber(state, player, new Set());

    const depLabels = {
      retired: "Emeklilik",
      sold: "Transfer Ayrılığı",
      swap: "Takas Ayrılığı",
      released: "Veda"
    };

    const candidate = {
      id: "legcand_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      playerId: player.id,
      name: player.name,
      pos: player.pos || "OS",
      age: player.age || 32,
      ovr: player.ovr || 76,
      jerseyNumber,
      seasonsAtClub: check.summary.seasonsAtClub,
      goals: check.summary.goals,
      assists: check.summary.assists,
      apps: check.summary.apps,
      trophies: check.summary.trophies,
      departureType,
      departureLabel: depLabels[departureType] || "Veda",
      reason: check.reason,
      year: state.year || 2026,
      season: state.season || 1
    };

    state.clubLegendCandidates.unshift(candidate);
    state.clubLegendCandidates = state.clubLegendCandidates.slice(0, 8);
    state.inbox = state.inbox || [];
    state.inbox.unshift({
      id: "inb_leg_" + candidate.id,
      week: state.week || 1,
      unread: true,
      kind: "news",
      title: `🏛️ Kulüp Efsanesi Adayı: ${candidate.name} (#${candidate.jerseyNumber})`,
      body: `${candidate.name} (${candidate.departureLabel} — ${candidate.reason}) Onur Listesi'ne alınmaya ve #${candidate.jerseyNumber} numaralı formasının emekli edilmesine hak kazandı! Kadro → Kadro ekranındaki Efsaneler kartından tek tıkla onaylayabilirsiniz.`
    });
    return { added: true, candidate };
  }

  function inductClubLegend(state, candidateId, retireJersey = true) {
    ensureV12Fields(state);
    const idx = state.clubLegendCandidates.findIndex((c) => c.id === candidateId || c.playerId === candidateId);
    if (idx === -1) return { ok: false, msg: "Kulüp efsanesi adayı bulunamadı." };

    const cand = state.clubLegendCandidates.splice(idx, 1)[0];
    const normName = String(cand.name || "").trim().toLowerCase();
    if (state.clubLegends.some((lg) => lg.playerId === cand.playerId || String(lg.name || "").trim().toLowerCase() === normName)) {
      saveGame(state);
      return { ok: false, msg: `${cand.name} zaten Kulüp Efsaneleri listesinde.` };
    }

    const wantRetire = Boolean(retireJersey) && Number.isInteger(Number(cand.jerseyNumber)) && Number(cand.jerseyNumber) >= 1 && Number(cand.jerseyNumber) <= 99;
    const jerseyNumber = Number(cand.jerseyNumber) || null;
    if (wantRetire && jerseyNumber && !state.retiredJerseys.includes(jerseyNumber)) {
      state.retiredJerseys.push(jerseyNumber);
      state.retiredJerseys.sort((a, b) => a - b);
      // Aynı numarayı giyen mevcut oyuncu varsa yeni numaraya geçir
      assignMissingPlayerLegendFields(state);
    }

    const legend = {
      id: "leg_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      playerId: cand.playerId,
      name: cand.name,
      pos: cand.pos,
      age: cand.age,
      ovr: cand.ovr,
      jerseyNumber,
      jerseyRetired: wantRetire,
      seasonsAtClub: cand.seasonsAtClub,
      goals: cand.goals,
      assists: cand.assists,
      apps: cand.apps,
      trophies: cand.trophies,
      reason: cand.reason,
      inductedYear: state.year || 2026,
      inductedSeason: state.season || 1
    };

    state.clubLegends.unshift(legend);
    state.trust.fans = clamp((state.trust?.fans || 70) + 3, 5, 100);
    const bonusPct = Number((getClubLegendsMerchBonus(state) * 100).toFixed(1));
    const clubName = state.clubs?.[state.userClubId]?.name || "Kulübümüz";

    pushSocialPost(state, {
      handle: "@EfsaneTribun",
      author: `${clubName} Taraftarları`,
      tag: "ONUR LİSTESİ",
      tone: "good",
      text: wantRetire && jerseyNumber
        ? `🏛️ UNUTULMAYACAKSIN ${cand.name.toUpperCase()}! #${jerseyNumber} numaralı forma stadyum tavanına asıldı! Başkan ${state.chairmanName} tarihimize sahip çıktı! 👏💛`
        : `🏛️ ${cand.name} resmen ${clubName} Onur Listesi'ne adını yazdırdı! Tribünlerden ayakta alkış! 👏`
    });

    saveGame(state);
    return {
      ok: true,
      legend,
      bonusPct,
      msg: wantRetire && jerseyNumber
        ? `🏛️ ${cand.name} Kulüp Efsaneleri'ne eklendi ve #${jerseyNumber} numaralı forma emekli edildi! Aktif marka/forma bonusu: +%${bonusPct}`
        : `🏛️ ${cand.name} Kulüp Efsaneleri'ne eklendi! Aktif marka/forma bonusu: +%${bonusPct}`
    };
  }

  function dismissLegendCandidate(state, candidateId) {
    ensureV12Fields(state);
    const idx = state.clubLegendCandidates.findIndex((c) => c.id === candidateId || c.playerId === candidateId);
    if (idx === -1) return { ok: false, msg: "Aday bulunamadı." };
    const [removed] = state.clubLegendCandidates.splice(idx, 1);
    saveGame(state);
    return { ok: true, msg: `${removed.name} için Onur Listesi adaylığı kapatıldı.` };
  }

  /* ========================================================================
     v14 SİSTEMLERİ: BAŞKAN BECERİ AĞACI, PİLOT KULÜP, KİRALAMA, SON GÜN MASASI,
     SOYUNMA ODASI EGOSU, SAĞLIK MERKEZİ, HAVA DURUMU, KUPA MÜZESİ & BALLON D'OR
     ======================================================================== */
  function getChairmanSkillBonus(state, key) {
    const unlocked = state?.unlockedSkills || [];
    if (!unlocked.length) return 0;
    const skills = window.GAME_DATA.chairmanSkills || [];
    if (key === "buyDiscount") {
      if (unlocked.includes("transfer_3")) return 0.14;
      if (unlocked.includes("transfer_2")) return 0.09;
      if (unlocked.includes("transfer_1")) return 0.05;
      return 0;
    }
    if (key === "agentFeeDiscount") {
      return unlocked.includes("transfer_1") ? 0.25 : 0;
    }
    if (key === "revBoost") {
      if (unlocked.includes("finance_3")) return 0.24;
      if (unlocked.includes("finance_2")) return 0.15;
      if (unlocked.includes("finance_1")) return 0.08;
      return 0;
    }
    const found = skills.find((s) => s.key === key && unlocked.includes(s.id));
    return found ? found.val : 0;
  }

  function grantChairmanXp(state, xp, reason = "") {
    if (!state || !xp) return;
    state.chairmanXp = (state.chairmanXp || 0) + xp;
    state.chairmanLevel = state.chairmanLevel || 1;
    state.chairmanSkillPoints = state.chairmanSkillPoints ?? 0;
    let leveled = false;
    while (state.chairmanXp >= state.chairmanLevel * 100) {
      state.chairmanXp -= state.chairmanLevel * 100;
      state.chairmanLevel += 1;
      state.chairmanSkillPoints += 1;
      leveled = true;
    }
    if (leveled && state.inbox) {
      state.inbox.unshift({
        id: "xp_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
        week: state.week || 1,
        unread: true,
        kind: "news",
        title: `👑 Başkanlık Seviyesi Yükseldi: Seviye ${state.chairmanLevel}!`,
        body: `Başarılı yönetim kararlarınızla (+${xp} XP${reason ? `: ${reason}` : ""}) +1 Başkanlık Beceri Puanı kazandınız! Beceri Ağacı'ndan yeni uzmanlık açabilirsiniz.`
      });
    }
  }

  function unlockChairmanSkill(state, skillId) {
    ensureV12Fields(state);
    const sk = (window.GAME_DATA.chairmanSkills || []).find((s) => s.id === skillId);
    if (!sk) return { ok: false, msg: "Beceri bulunamadı." };
    if (state.unlockedSkills.includes(sk.id)) return { ok: false, msg: "Bu beceri zaten açık." };
    if (sk.req && !state.unlockedSkills.includes(sk.req)) {
      return { ok: false, msg: "Önce bu daldaki bir önceki kademeyi açmalısınız." };
    }
    if ((state.chairmanSkillPoints || 0) < sk.cost) {
      return { ok: false, msg: `Yetersiz Başkanlık Puanı! Gerekli: ${sk.cost} BP, Mevcut: ${state.chairmanSkillPoints || 0} BP.` };
    }
    state.chairmanSkillPoints -= sk.cost;
    state.unlockedSkills.push(sk.id);
    if (sk.id === "media_3") {
      state.lockerRoomHarmony = clamp((state.lockerRoomHarmony || 80) + 8, 15, 100);
    }
    saveGame(state);
    return { ok: true, msg: `👑 "${sk.name}" başkanlık becerisi açıldı! (${sk.desc})` };
  }

  function acquirePartnerClub(state, partnerId) {
    ensureV12Fields(state);
    const pc = (window.GAME_DATA.partnerClubs || []).find((p) => p.id === partnerId);
    if (!pc) return { ok: false, msg: "Pilot kulüp bulunamadı." };
    if (state.partnerClub?.id === pc.id) return { ok: false, msg: "Bu kulüp zaten kardeş kulübünüz." };
    const prestige = getClubPrestige(state);
    if (prestige < pc.minPrestige) {
      return { ok: false, msg: `Bu ortaklık için kulüp prestiji en az ${pc.minPrestige} olmalı (Mevcut: ${prestige}).` };
    }
    if (state.cash < pc.cost) {
      return { ok: false, msg: `Pilot kulüp anlaşması için ${formatEuro(pc.cost)} nakit gerekli.` };
    }
    state.cash -= pc.cost;
    state.partnerClub = { ...pc, joinedSeason: state.season };
    state.financeLog.unshift({ week: state.week, title: `🌐 Pilot Kulüp Ortaklığı: ${pc.name}`, amount: -pc.cost });
    state.trust.media = clamp(state.trust.media + 4, 5, 100);
    grantChairmanXp(state, 35, `Pilot kulüp ortaklığı (${pc.name})`);
    saveGame(state);
    return { ok: true, msg: `🤝 ${pc.flag} ${pc.name} resmi Pilot / Kardeş Kulübünüz oldu! Artık genç yıldızları buraya kiralayıp +${pc.youthBoost} OVR/sezon hızıyla geliştirebilirsiniz.` };
  }

  function releasePartnerClub(state) {
    ensureV12Fields(state);
    if (!state.partnerClub) return { ok: false, msg: "Aktif pilot kulübünüz yok." };
    const nm = state.partnerClub.name;
    state.partnerClub = null;
    saveGame(state);
    return { ok: true, msg: `${nm} ile kardeş kulüp ortaklığı sonlandırıldı.` };
  }

  function loanOutPlayer(state, playerId, toPilot = false) {
    ensureV12Fields(state);
    const idx = (state.squad || []).findIndex((p) => p.id === playerId);
    if (idx === -1) return { ok: false, msg: "Oyuncu kadroda bulunamadı." };
    const p = state.squad[idx];
    if (p.isLoanedIn) return { ok: false, msg: "Kiralık gelen oyuncuyu başka kulübe kiralayamazsınız." };
    if (state.squad.length <= 15) return { ok: false, msg: "Kadronuzda en az 15 oyuncu kalmalı!" };
    if (toPilot && !state.partnerClub) return { ok: false, msg: "Önce Kulüp > Pilot Kulüp sekmesinden bir kardeş kulüp edinin." };

    const destName = toPilot
      ? `${state.partnerClub.flag} ${state.partnerClub.name}`
      : pick(["Alt Lig Kulübü", "Süper Lig Ekibi", "Portekiz Ligi Kulübü", "Belçika Pro Ligi", "Hollanda Eredivisie"]);
    const growthBoost = toPilot ? (state.partnerClub.youthBoost || 3) : (p.age <= 22 ? 2 : 1);

    state.squad.splice(idx, 1);
    state.lineupIds = (state.lineupIds || []).filter((id) => id !== p.id);
    const loanedCopy = {
      ...p,
      loanDestClub: destName,
      loanToPilot: Boolean(toPilot),
      loanGrowthBoost: growthBoost,
      loanWageSaved: Math.round((p.wage || 0) * (toPilot ? 0.65 : 0.85))
    };
    state.loanedOutPlayers.push(loanedCopy);
    autoPickLineup(state);
    state.clubs[state.userClubId].ovr = getSquadStrength(state.squad, state.lineupIds);

    recordTransferDeal(state, {
      playerName: p.name,
      pos: p.pos,
      age: p.age,
      ovr: p.ovr,
      fromClub: state.clubs[state.userClubId].name,
      toClub: destName,
      fee: 0,
      kind: "loan",
      isUserDeal: true
    });
    saveGame(state);
    return {
      ok: true,
      msg: `✈️ ${p.name}, sezon sonuna dek ${destName} takımına kiralandı! Düzenli forma giyerek +${growthBoost} OVR'ye kadar gelişecek ve maaş yükünüz hafifleyecek.`
    };
  }

  function generateManagerDemand(state) {
    const sch = (window.GAME_DATA.managerSchools || []).find((s) => s.id === state.manager?.schoolId) || { preferredPos: ["OS", "FV"], short: "Taktik" };
    const posCounts = { KL: 0, DF: 0, OS: 0, FV: 0 };
    const posAvg = { KL: [], DF: [], OS: [], FV: [] };
    (state.squad || []).forEach((p) => {
      if (posCounts[p.pos] != null) {
        posCounts[p.pos] += 1;
        posAvg[p.pos].push(p.ovr);
      }
    });
    let targetPos = sch.preferredPos?.[0] || "OS";
    let weakestAvg = 999;
    ["DF", "OS", "FV"].forEach((pos) => {
      const avg = posAvg[pos].length ? posAvg[pos].reduce((a, b) => a + b, 0) / posAvg[pos].length : 50;
      const weighted = avg - (sch.preferredPos?.includes(pos) ? 2.5 : 0);
      if (weighted < weakestAvg) {
        weakestAvg = weighted;
        targetPos = pos;
      }
    });
    const clubOvr = state.clubs?.[state.userClubId]?.ovr || 72;
    const minOvr = clamp(Math.round(clubOvr - 1), 58, 86);
    const posNames = { KL: "Kaleci", DF: "Stoper / Savunmacı", OS: "Orta Saha Maestrosu", FV: "Golcü Forvet" };
    return {
      pos: targetPos,
      posLabel: posNames[targetPos] || targetPos,
      minOvr,
      fulfilled: false,
      note: `${state.manager?.name || "Teknik Direktör"} (${sch.short}) kadroya en az ${minOvr} OVR seviyesinde bir ${posNames[targetPos]} istiyor.`
    };
  }

  function resolveEgoConflict(state, action) {
    ensureV12Fields(state);
    const eg = state.egoConflict;
    if (!eg) return { ok: false, msg: "Aktif soyunma odası krizi yok." };
    const p = (state.squad || []).find((x) => x.id === eg.playerId);
    if (action === "bump") {
      if (p) {
        p.wage = eg.demandedWage;
        p.morale = clamp((p.morale || 70) + 14, 20, 99);
      }
      state.lockerRoomHarmony = clamp((state.lockerRoomHarmony || 75) + 12, 15, 100);
      state.trust.squad = clamp(state.trust.squad + 5, 5, 100);
      state.egoConflict = null;
      saveGame(state);
      return { ok: true, msg: `💰 ${eg.playerName} için maaş iyileştirmesi (${formatEuro(eg.demandedWage)}/hft) onaylandı! Soyunma odası huzuru yeniden sağlandı.` };
    }
    if (action === "captain_talk") {
      const cap = (state.squad || []).find((x) => x.id === state.tactics?.captainId);
      const capOvr = cap?.ovr || 74;
      const success = capOvr >= 74 || Math.random() < 0.68;
      if (success) {
        if (p) p.morale = clamp((p.morale || 70) + 6, 20, 99);
        state.lockerRoomHarmony = clamp((state.lockerRoomHarmony || 75) + 9, 15, 100);
        state.egoConflict = null;
        saveGame(state);
        return { ok: true, msg: `©️ Kaptan ${cap?.name || ""} araya girdi ve ${eg.playerName}'i ikna etti! Ekstra zam yapmadan kriz çözüldü.` };
      }
      if (p) p.morale = clamp((p.morale || 70) - 8, 20, 99);
      state.lockerRoomHarmony = clamp((state.lockerRoomHarmony || 75) - 4, 15, 100);
      state.egoConflict = null;
      saveGame(state);
      return { ok: true, msg: `⚠️ Kaptan görüşmesi tansiyonu düşürdü ama ${eg.playerName} hâlâ biraz kırgın.` };
    }
    // "fine" -> Disiplin & otorite
    if (p) p.morale = clamp((p.morale || 70) - 10, 20, 99);
    state.trust.media = clamp(state.trust.media + 3, 5, 100);
    state.lockerRoomHarmony = clamp((state.lockerRoomHarmony || 75) + 3, 15, 100);
    state.egoConflict = null;
    saveGame(state);
    return { ok: true, msg: `⚖️ Kulüp disiplini uygulandı: "Kimse ${state.clubs[state.userClubId].name}'dan büyük değildir!"` };
  }

  function getHealthCenterReport(state) {
    ensureV12Fields(state);
    const medLv = state.stadiumUpgrades?.medical || 1;
    const doc = state.staff?.headDoctor || { name: "Başhekim", ovr: 62 };
    const squad = state.squad || [];
    const avgStamina = squad.length ? Math.round(squad.reduce((a, p) => a + (p.stamina ?? 90), 0) / squad.length) : 90;
    const injuredCount = squad.filter((p) => (p.injuryWeeks || 0) > 0).length;
    const fatigueRisk = clamp(Math.round(42 - medLv * 5 - (doc.ovr - 55) * 0.35 + Math.max(0, 82 - avgStamina) * 0.9), 4, 65);
    const regenCost = Math.max(45000, Math.round((getUserDivision(state)?.level === 1 ? 185000 : 55000) * (1 - (medLv - 1) * 0.08)));
    return {
      medLv,
      docName: doc.name,
      docOvr: doc.ovr,
      avgStamina,
      injuredCount,
      fatigueRisk,
      regenCost,
      cooldownDays: Math.max(0, (state.regenCampCooldown || 0) - (state.dayOfSeason || 1))
    };
  }

  function runRegenerationCamp(state) {
    ensureV12Fields(state);
    const rep = getHealthCenterReport(state);
    if (rep.cooldownDays > 0) {
      return { ok: false, msg: `Özel rejenerasyon programı için ${rep.cooldownDays} gün daha beklemelisiniz.` };
    }
    if (state.cash < rep.regenCost) {
      return { ok: false, msg: `Kriyoterapi & rejenerasyon kampı için ${formatEuro(rep.regenCost)} gerekli.` };
    }
    state.cash -= rep.regenCost;
    state.regenCampCooldown = (state.dayOfSeason || 1) + 21;
    let healed = 0;
    (state.squad || []).forEach((p) => {
      p.stamina = clamp((p.stamina ?? 85) + 18, 50, 100);
      if ((p.injuryWeeks || 0) > 0) {
        p.injuryWeeks = Math.max(0, p.injuryWeeks - 1);
        healed += 1;
      }
    });
    state.financeLog.unshift({ week: state.week, title: "🩺 Sağlık Merkezi Özel Rejenerasyon Kampı", amount: -rep.regenCost });
    saveGame(state);
    return {
      ok: true,
      msg: `🩺 Tüm kadronun kondisyonu +18 yenilendi${healed ? ` ve ${healed} sakat oyuncunun dönüşü 1 hafta hızlandı` : ""}!`
    };
  }

  /* EVO-003: Sezon Öncesi Yaz Kampı Yoğunluk Seçimi (Gün 1–18, Sezon Başına 1 Kez) */
  const SUMMER_CAMP_OPTIONS = [
    {
      id: "physical",
      name: "Fiziksel Yükleme",
      icon: "🏋️",
      badge: "+Kondisyon • Hafif Sakatlık Riski",
      desc: "Ağır dayanıklılık yüklemesi: tüm sağlam oyuncular %100 kondisyona çıkar; düşük ihtimalle 1 oyuncuda 1 haftalık hafif zorlanma oluşabilir."
    },
    {
      id: "tactical",
      name: "Taktik Uyum",
      icon: "📋",
      badge: "+Soyunma Odası & Diziliş Uyumu",
      desc: "Yoğun diziliş ve pres provaları: soyunma odası huzuru +9, hoca uyumu +5 ve sezon boyu +5 takım kimyası bonusu."
    },
    {
      id: "commercial",
      name: "Asya/ABD Ticari Turu",
      icon: "✈️",
      badge: "+Marka Geliri & Taraftar • Yorgunluk",
      desc: "Uluslararası hazırlık turu: yüksek marka geliri, +6 taraftar güveni ve 4 hafta forma/ürün patlaması; kadroda geçici yorgunluk oluşur."
    }
  ];

  function selectSummerCamp(state, campId) {
    ensureV12Fields(state);
    const day = state.dayOfSeason == null ? 1 : Number(state.dayOfSeason);
    if (!Number.isFinite(day) || day < 1 || day > 18) {
      return { ok: false, msg: "Yaz kampı programı yalnızca sezon öncesi hazırlık döneminde (Gün 1–18) seçilebilir." };
    }
    if (state.summerCamp && state.summerCamp.season === state.season) {
      return { ok: false, msg: `Bu sezonun yaz kampı (${state.summerCamp.name}) zaten tamamlandı.` };
    }
    const opt = SUMMER_CAMP_OPTIONS.find((c) => c.id === campId);
    if (!opt) {
      return { ok: false, msg: "Geçersiz yaz kampı programı seçildi." };
    }

    let summary = "";
    let injuredPlayerName = null;
    let tourRevenue = 0;

    if (campId === "physical") {
      const squad = state.squad || [];
      squad.forEach((p) => {
        if (!(p.injuryWeeks > 0)) {
          p.stamina = 100;
          p.morale = clamp((p.morale || 75) + 2, 20, 99);
        }
      });
      const healthyList = squad.filter((p) => !(p.injuryWeeks > 0));
      const candidates = healthyList.filter((p) => p.pos !== "KL");
      const medLv = state.stadiumUpgrades?.medical || 1;
      const riskProb = clamp(0.28 - (medLv - 1) * 0.04, 0.10, 0.28);
      if (healthyList.length >= 12 && candidates.length > 0 && Math.random() < riskProb) {
        const picked = candidates[randInt(0, candidates.length - 1)];
        picked.injuryWeeks = 1;
        injuredPlayerName = picked.name;
        ensureValidLineup(state);
      }
      state.trust.squad = clamp(state.trust.squad + 2, 5, 100);
      state.lockerRoomHarmony = clamp((state.lockerRoomHarmony || 80) + 2, 15, 100);
      summary = injuredPlayerName
        ? `Tüm sağlam oyuncular %100 kondisyona ulaştı; ${injuredPlayerName} kampta 1 haftalık hafif kas zorlanması yaşadı.`
        : "Tüm sağlam oyuncular %100 kondisyona ve yüksek fiziksel diriliğe ulaştı (sakatlık yaşanmadı).";
    } else if (campId === "tactical") {
      state.lockerRoomHarmony = clamp((state.lockerRoomHarmony || 80) + 9, 15, 100);
      state.trust.squad = clamp(state.trust.squad + 5, 5, 100);
      state.managerTrust = clamp((state.managerTrust || 76) + 5, 10, 100);
      (state.squad || []).forEach((p) => {
        p.morale = clamp((p.morale || 74) + 4, 20, 99);
      });
      summary = "Soyunma odası huzuru +9, teknik direktör uyumu +5 ve sezon boyu +5 taktik kimya bonusu kazanıldı.";
    } else if (campId === "commercial") {
      const prestige = getClubPrestige(state);
      const userDiv = getUserDivision(state);
      const rawRev = Math.round(((160000 + prestige * 9500) * (userDiv?.level === 1 ? 1.15 : 0.72)) / 10000) * 10000;
      tourRevenue = Number.isFinite(rawRev) && rawRev > 0 ? clamp(rawRev, 150000, 1200000) : 250000;
      state.cash += tourRevenue;
      state.trust.fans = clamp(state.trust.fans + 6, 5, 100);
      state.trust.media = clamp(state.trust.media + 4, 5, 100);
      state.merchBoostWeeks = Math.max(state.merchBoostWeeks || 0, 4);
      (state.squad || []).forEach((p) => {
        p.stamina = clamp((p.stamina ?? 95) - 12, 58, 100);
      });
      state.financeLog.unshift({
        week: state.week || 1,
        title: "✈️ Sezon Öncesi Asya/ABD Ticari Turu Geliri",
        amount: tourRevenue
      });
      state.financeLog = state.financeLog.slice(0, 20);
      summary = `+${formatEuro(tourRevenue)} ticari tur geliri, +6 taraftar güveni ve 4 hafta ürün satışı artışı sağlandı (kadroda -12 kondisyon yorgunluğu).`;
    }

    state.summerCamp = {
      season: state.season,
      id: opt.id,
      name: opt.name,
      icon: opt.icon,
      day,
      injuredPlayerName,
      tourRevenue,
      summary
    };

    state.inbox.unshift({
      id: "camp_" + state.season + "_" + opt.id,
      week: state.week || 1,
      unread: true,
      kind: "news",
      title: `${opt.icon} Yaz Kampı Tamamlandı: ${opt.name}`,
      body: summary
    });
    saveGame(state);

    return {
      ok: true,
      msg: `${opt.icon} ${opt.name} kampı tamamlandı! ${summary}`,
      camp: state.summerCamp
    };
  }

  /* EVO-004: Akademi Gençlik Kupası (U19) Mini Turnuvası (Sezon Ortası, Kilitlenme Yapmaz) */
  function simulateU19YouthCup(state) {
    ensureV12Fields(state);
    const acadLv = clamp(Number(state.stadiumUpgrades?.academyPitch || 1), 1, 5);
    const youthHeadOvr = clamp(Number(state.staff?.youthHead?.ovr || 60), 45, 95);
    const partnerBoost = state.partnerClub ? clamp(Number(state.partnerClub.youthBoost || 3), 1, 6) : 0;
    const skillBonus = getChairmanSkillBonus(state, "youthPot") || 0;

    const seniorYoung = (state.squad || []).filter((p) => (p.age || 25) <= 20);
    const academyYoung = (state.youthAcademy || []).filter((y) => (y.age || 19) <= 20);
    const allYoung = [...seniorYoung, ...academyYoung];
    const avgYoungPot = allYoung.length
      ? allYoung.reduce((s, p) => s + (p.pot || 75), 0) / allYoung.length
      : 72;

    const u19Power = clamp(
      Math.round(52 + acadLv * 5.2 + (youthHeadOvr - 55) * 0.28 + partnerBoost * 2.2 + skillBonus * 1.1 + (avgYoungPot - 72) * 0.35),
      52,
      96
    );

    const rivalPool = [
      "Ajax U19", "Benfica U19", "La Masia U19", "Sporting U19",
      "Dortmund U19", "Lyon U19", "Porto U19", "Altınordu U19",
      "River Plate U19", "Santos U19", "PSV U19", "Atalanta U19"
    ].sort(() => Math.random() - 0.5);

    const rounds = [
      { label: "Grup Aşaması", threshold: 60 },
      { label: "Çeyrek Final", threshold: 67 },
      { label: "Yarı Final", threshold: 73 },
      { label: "Final", threshold: 79 }
    ];

    const matches = [];
    let stageReached = "Grup Aşaması";
    let reachedFinal = false;
    let wonTitle = false;

    for (let i = 0; i < rounds.length; i++) {
      const rd = rounds[i];
      const oppName = rivalPool[i % rivalPool.length];
      if (i === 3) reachedFinal = true;
      const diff = u19Power - rd.threshold + randInt(-6, 6);
      const won = diff >= 0;
      const userGoals = won ? randInt(1, 3) + (diff >= 8 ? 1 : 0) : randInt(0, 2);
      const oppGoals = won ? randInt(0, Math.max(0, userGoals - 1)) : userGoals + randInt(1, 2);
      matches.push({ round: rd.label, opp: oppName, userGoals, oppGoals, won });
      if (won) {
        stageReached = i === 3 ? "Şampiyon" : rounds[Math.min(i + 1, 3)].label;
        if (i === 3) wonTitle = true;
      } else {
        stageReached = i === 3 ? "Finalist" : rd.label;
        break;
      }
    }

    let starUpgrade = null;
    if (reachedFinal) {
      const rankYoung = (list) => [...list].sort((a, b) => {
        const aRoom = (a.pot || 0) > (a.ovr || 0) ? 1 : 0;
        const bRoom = (b.pot || 0) > (b.ovr || 0) ? 1 : 0;
        if (bRoom !== aRoom) return bRoom - aRoom;
        if ((b.pot || 0) !== (a.pot || 0)) return (b.pot || 0) - (a.pot || 0);
        return (b.ovr || 0) - (a.ovr || 0);
      });
      const rankedSenior = rankYoung(seniorYoung);
      const rankedAcad = rankYoung(academyYoung);
      const star = rankedSenior[0] || rankedAcad[0] || null;
      const inSenior = Boolean(rankedSenior[0]);

      if (star) {
        const prevOvr = Number(star.ovr || 60);
        const capPot = clamp(Number(star.pot || prevOvr), 40, 99);
        const nextOvr = Math.min(capPot, prevOvr + 2);
        star.ovr = nextOvr;
        if (inSenior) {
          star.value = calcMarketValue(star.ovr, star.age, star.pot);
          if (state.clubs[state.userClubId]) {
            state.clubs[state.userClubId].ovr = getSquadStrength(state.squad, state.lineupIds);
          }
        }
        starUpgrade = {
          id: star.id,
          name: star.name,
          pos: star.pos,
          age: star.age,
          prevOvr,
          newOvr: star.ovr,
          pot: capPot,
          delta: star.ovr - prevOvr,
          source: inSenior ? "A Takım" : "U19 Akademi"
        };
      }

      grantChairmanXp(state, wonTitle ? 25 : 15, wonTitle ? "U19 Gençlik Kupası Şampiyonluğu" : "U19 Gençlik Kupası Finali");
      state.trust.fans = clamp(state.trust.fans + (wonTitle ? 4 : 2), 5, 100);
      state.trust.media = clamp(state.trust.media + 2, 5, 100);
    }

    const clubName = state.clubs[state.userClubId]?.name || "Kulübümüz";
    const lastMatch = matches[matches.length - 1] || { opp: "Rakip U19", userGoals: 1, oppGoals: 1 };
    const starText = starUpgrade
      ? starUpgrade.delta > 0
        ? ` Turnuvanın yıldızı ${starUpgrade.name} (${starUpgrade.age} yaş) +${starUpgrade.delta} OVR sıçrayarak ${starUpgrade.newOvr} OVR (POT ${starUpgrade.pot}) seviyesine ulaştı!`
        : ` Turnuvanın yıldızı ${starUpgrade.name} (${starUpgrade.newOvr}/${starUpgrade.pot} POT tavanında) göz doldurdu!`
      : "";

    const summary = wonTitle
      ? `🏆 ${clubName} U19 takımı finalde ${lastMatch.opp}'u ${lastMatch.userGoals}-${lastMatch.oppGoals} yenerek Akademi Gençlik Kupası ŞAMPİYONU oldu!${starText}`
      : reachedFinal
        ? `🥈 ${clubName} U19 takımı Akademi Gençlik Kupası'nda FİNALE yükseldi (${lastMatch.opp} ${lastMatch.userGoals}-${lastMatch.oppGoals})!${starText}`
        : `🌱 ${clubName} U19 takımı Akademi Gençlik Kupası'na ${stageReached} turunda veda etti (${lastMatch.opp} ${lastMatch.userGoals}-${lastMatch.oppGoals}). Altyapı ve Pilot Kulüp yatırımları başarı şansını artırır.`;

    const report = {
      season: state.season,
      yearLabel: `${state.year}/${String((state.year || 2026) + 1).slice(-2)}`,
      u19Power,
      acadLv,
      partnerName: state.partnerClub?.name || "",
      stageReached,
      reachedFinal,
      wonTitle,
      matches,
      starUpgrade,
      summary
    };

    state.u19CupSeasonDone = state.season;
    state.lastU19CupReport = report;

    state.inbox.unshift({
      id: "u19cup_" + state.season,
      week: state.week || 1,
      unread: true,
      kind: "news",
      title: wonTitle
        ? `🏆 U19 Gençlik Kupası ŞAMPİYONU: ${clubName}!`
        : reachedFinal
          ? `🥈 U19 Gençlik Kupası Finalisti: ${clubName}!`
          : `🌱 U19 Akademi Gençlik Kupası Sonucu (${stageReached})`,
      body: summary
    });

    if (reachedFinal) {
      pushSocialPost(state, {
        handle: "@AkademiScout",
        author: "Avrupa U19 Gençlik Kupası",
        tag: wonTitle ? "U19 ŞAMPİYON" : "U19 FİNAL",
        tone: "good",
        text: summary,
        likes: randInt(4200, 19500),
        retweets: randInt(900, 4800)
      });
    }

    saveGame(state);
    return { ok: true, report };
  }

  function rollMatchWeather(state, isHome, isFinal) {
    const day = state.dayOfSeason || 50;
    const cid = state.countryId || "TR";
    const isWinter = day >= 165 && day <= 265; // Aralık - Mart
    const isSummer = day <= 60 || day >= 300;
    const wMap = window.GAME_DATA.weatherTypes || {};
    const r = Math.random();
    let key = "clear";
    if (isWinter) {
      const snowChance = ["DE", "EN", "NL", "TR", "IT", "FR"].includes(cid) ? 0.24 : 0.04;
      const rainChance = ["EN", "NL", "DE", "FR", "PT", "BR"].includes(cid) ? 0.42 : 0.28;
      if (r < snowChance) key = "snow";
      else if (r < snowChance + rainChance) key = "rain";
      else key = "clear";
    } else if (isSummer) {
      if (r < 0.36 && !isFinal) key = "sunny";
      else if (r < 0.52) key = "rain";
      else key = "clear";
    } else {
      if (r < 0.32) key = "rain";
      else if (r < 0.50 && !isFinal) key = "sunny";
      else key = "clear";
    }
    return wMap[key] || { id: "clear", code: 0, icon: "🌙", label: "Açık Gece", short: "Açık", shotVariance: 1.0, staminaMult: 1.0, defBonus: 0 };
  }

  /* EVO-001: Hava Durumuna Göre Stadyum Seyirci & Bilet Geliri Eğrisi */
  function getWeatherAttendanceEffect(state, weather, isHome, isFinal) {
    if (!isHome && !isFinal) {
      return { mult: 1.0, pctDelta: 0, roofExempt: false, note: "" };
    }
    const rawRoof = isFinal ? 4 : (state?.stadiumUpgrades?.roof ?? state?.stadiumLevel ?? 1);
    const roofLv = Number.isFinite(Number(rawRoof)) ? Math.max(1, Math.round(Number(rawRoof))) : 1;
    const w = weather || { id: "clear", code: 0 };
    const code = Number.isFinite(Number(w.code))
      ? Number(w.code)
      : (w.id === "rain" ? 1 : w.id === "snow" ? 2 : w.id === "sunny" ? 3 : 0);

    if (code === 1) {
      if (roofLv >= 3) {
        return {
          mult: 1.0,
          pctDelta: 0,
          roofExempt: true,
          note: `🌧️ Yağmur: Kapalı çatı (Sv.${roofLv}) sayesinde seyirci kaybı yaşanmadı.`
        };
      }
      const pctDelta = roofLv <= 1 ? -9 : -6;
      return {
        mult: +(1 + pctDelta / 100).toFixed(4),
        pctDelta,
        roofExempt: false,
        note: `🌧️ Yağmur (Çatı Sv.${roofLv}): Tribün doluluğu %${Math.abs(pctDelta)} azaldı.`
      };
    }
    if (code === 2) {
      if (roofLv >= 3) {
        return {
          mult: 1.0,
          pctDelta: 0,
          roofExempt: true,
          note: `❄️ Kar yağışı: Kapalı çatı (Sv.${roofLv}) sayesinde seyirci kaybı yaşanmadı.`
        };
      }
      const pctDelta = roofLv <= 1 ? -12 : -8;
      return {
        mult: +(1 + pctDelta / 100).toFixed(4),
        pctDelta,
        roofExempt: false,
        note: `❄️ Kar yağışı (Çatı Sv.${roofLv}): Tribün doluluğu %${Math.abs(pctDelta)} azaldı.`
      };
    }
    if (code === 3) {
      return {
        mult: 1.06,
        pctDelta: 6,
        roofExempt: false,
        note: "☀️ Güneşli hava: Güzel maç atmosferiyle seyirci ilgisi +%6 arttı."
      };
    }
    return {
      mult: 1.0,
      pctDelta: 0,
      roofExempt: false,
      note: "🌙 Açık gece: İdeal tribün koşulları (hava etkisi %0)."
    };
  }

  function initDeadlineDayDesk(state) {
    ensureV12Fields(state);
    const winStatus = getTransferWindowStatus(state);
    if (!winStatus.isOpen) return { ok: false, msg: "Son Gün Canlı Masası yalnızca transfer tescil dönemi açıkken açılır!" };
    const clubOvr = state.clubs[state.userClubId]?.ovr || 72;
    const pool = (state.transferPool || [])
      .filter((p) => p.transferStatus !== "free" && p.ovr >= clubOvr - 6 && p.ovr <= clubOvr + 5 && getPlayerTransferInterest(state, p).code !== "no")
      .sort(() => Math.random() - 0.5)
      .slice(0, 4);
    const deals = pool.map((p) => {
      const disc = randInt(16, 28);
      const flashPrice = Math.max(50000, Math.round((p.value * (1 - disc / 100)) / 50000) * 50000);
      return {
        id: "dd_" + p.id,
        playerId: p.id,
        player: p,
        discountPct: disc,
        flashPrice,
        expiresHour: randInt(17, 23),
        claimed: false,
        gone: false
      };
    });
    const winTitle = winStatus.windowType === "winter" ? "KIŞ TRANSFER DÖNEMİ" : "YAZ TRANSFER DÖNEMİ";
    state.deadlineDayDesk = {
      dayNum: state.dayOfSeason,
      hour: 12,
      closed: false,
      deals,
      ticker: [
        `⏰ 12:00 — ${winTitle} SON GÜN CANLI MASASI AÇILDI! Gece 23:59'da tescil sistemi kapanacak.`,
        `🔥 Kulüpler panik indirimiyle son dakika fırsatlarını masaya sürüyor (%16–%28 indirim!).`
      ]
    };
    saveGame(state);
    return { ok: true, desk: state.deadlineDayDesk };
  }

  function advanceDeadlineHour(state) {
    ensureV12Fields(state);
    const desk = state.deadlineDayDesk;
    if (!desk || desk.closed) return { ok: false, msg: "Son gün masası kapandı." };
    desk.hour += 2;
    if (desk.hour >= 24) {
      desk.hour = 24;
      desk.closed = true;
      desk.ticker.unshift("🔒 23:59 — TESCİL SİSTEMİ KAPANDI! Transfer dönemi resmen sona erdi.");
      saveGame(state);
      return { ok: true, closed: true, desk };
    }
    const hStr = `${String(desk.hour).padStart(2, "0")}:00`;
    // Süresi dolan fırsatları rakipler kapar
    (desk.deals || []).forEach((d) => {
      if (!d.claimed && !d.gone && desk.hour >= d.expiresHour) {
        d.gone = true;
        const elig = getEligibleHijackRivals(state, d.player, d.flashPrice || d.player?.value || 0);
        const fallbackClub = pick(getRealisticBuyerPool(d.player?.ovr || 75, d.flashPrice || d.player?.value || 0)) || "Avrupa Devi";
        const buyerClub = elig.length ? pick(elig).club : fallbackClub;
        desk.ticker.unshift(`🚨 ${hStr} — KAÇIRDIK! ${buyerClub}, ${d.player.name} (${d.player.ovr}) transferini son dakikada bitirdi!`);
      }
    });
    // Yeni bir panik fırsatı veya son dakika söylentisi düşer
    if (Math.random() < 0.65) {
      const clubOvr = state.clubs[state.userClubId]?.ovr || 72;
      const existingIds = new Set(desk.deals.map((x) => x.playerId));
      const cand = pick((state.transferPool || []).filter((p) => !existingIds.has(p.id) && p.transferStatus !== "free" && p.ovr >= clubOvr - 4 && p.ovr <= clubOvr + 5 && getPlayerTransferInterest(state, p).code !== "no"));
      if (cand) {
        const disc = randInt(20, 32);
        const flashPrice = Math.max(50000, Math.round((cand.value * (1 - disc / 100)) / 50000) * 50000);
        desk.deals.unshift({
          id: "dd_" + cand.id + "_" + desk.hour,
          playerId: cand.id,
          player: cand,
          discountPct: disc,
          flashPrice,
          expiresHour: Math.min(24, desk.hour + 4),
          claimed: false,
          gone: false
        });
        desk.ticker.unshift(`⚡ ${hStr} — SON DAKİKA FIRSATI! ${cand.sellerClub}, ${cand.name} (${cand.ovr} OVR) için %${disc} panik indirimiyle ${formatEuro(flashPrice)} talep ediyor!`);
      } else {
        desk.ticker.unshift(`📡 ${hStr} — Menajerler telefon başında; gece yarısına ${24 - desk.hour} saat kaldı!`);
      }
    } else {
      desk.ticker.unshift(`📡 ${hStr} — Avrupa ve Güney Amerika'da son dakika faks trafiği zirvede! (${24 - desk.hour} saat kaldı)`);
    }
    desk.ticker = desk.ticker.slice(0, 10);
    saveGame(state);
    return { ok: true, closed: false, desk };
  }

  function acceptDeadlineDeal(state, dealId) {
    ensureV12Fields(state);
    const desk = state.deadlineDayDesk;
    if (!desk || desk.closed) return { ok: false, msg: "Transfer tescil saati doldu!" };
    const d = (desk.deals || []).find((x) => x.id === dealId);
    if (!d || d.claimed || d.gone) return { ok: false, msg: "Bu fırsat artık geçerli değil." };
    if (state.cash < d.flashPrice) {
      return { ok: false, msg: `Flaş transfer için kasada ${formatEuro(d.flashPrice)} nakit gerekli!` };
    }
    const p = d.player;
    state.cash -= d.flashPrice;
    const signed = {
      ...p,
      contractYears: 3,
      isLoanedIn: false,
      squadRole: p.ovr >= (state.clubs[state.userClubId]?.ovr || 72) + 2 ? "icon" : "starter",
      stamina: 96,
      morale: 92,
      transferListed: false
    };
    state.squad.push(signed);
    state.transferPool = (state.transferPool || []).filter((x) => x.id !== p.id);
    d.claimed = true;
    autoPickLineup(state);
    state.clubs[state.userClubId].ovr = getSquadStrength(state.squad, state.lineupIds);
    state.financeLog.unshift({ week: state.week, title: `⏰ Son Gün Flaş Transferi: ${p.name}`, amount: -d.flashPrice });
    recordTransferDeal(state, {
      playerName: p.name, pos: p.pos, age: p.age, ovr: p.ovr,
      fromClub: p.sellerClub || "Kulüp", toClub: state.clubs[state.userClubId].name,
      fee: d.flashPrice, kind: "transfer", isUserDeal: true
    });
    const hStr = `${String(desk.hour).padStart(2, "0")}:${randInt(10, 55)}`;
    desk.ticker.unshift(`✍️ ${hStr} — EVRAKLAR YETİŞTİ! ${p.name}, %${d.discountPct} son dakika indirimiyle (${formatEuro(d.flashPrice)}) ${state.clubs[state.userClubId].name}'da!`);
    pushSocialPost(state, {
      handle: "@SonGunCanli",
      name: "Deadline Day Live ⏰",
      tone: "good",
      text: `🚨 SON DAKİKA BOMBA! ${state.clubs[state.userClubId].name}, ${p.name} (${p.ovr} OVR) transferini ${formatEuro(d.flashPrice)} bedelle bitirdi! #DeadlineDay #SonDakika`,
      likes: randInt(9500, 42000),
      retweets: randInt(2400, 9800)
    });
    grantChairmanXp(state, 30, `Son gün flaş transferi: ${p.name}`);
    saveGame(state);
    return { ok: true, msg: `⏰ EVRAKLAR YETİŞTİ! ${p.name} (${p.ovr} OVR) ${formatEuro(d.flashPrice)} flaş bedelle kadronuza katıldı!` };
  }

  function recordTrophyMuseumEntry(state, entry) {
    ensureV12Fields(state);
    const seasonLabel = `${state.year}/${String(state.year + 1).slice(-2)}`;
    const topScorer = [...(state.squad || [])].sort((a, b) => (b.goals || 0) - (a.goals || 0) || b.ovr - a.ovr)[0];
    state.trophyMuseum.unshift({
      id: "tr_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
      type: entry.type || "league", // league | cup | ucl | uel | uecl | libertadores | sudamericana
      title: entry.title,
      seasonLabel,
      clubName: state.clubs?.[state.userClubId]?.name || "",
      scoreText: entry.scoreText || "",
      topScorer: topScorer ? `${topScorer.name} (${topScorer.goals || 0}G)` : "",
      chairmanName: state.chairmanName
    });
  }

  function evaluateSponsorTargetBonus(state, finishPos, wonCup, wonEuro) {
    const kitSp = window.GAME_DATA.sponsors.find((s) => s.id === state.sponsorId) || window.GAME_DATA.sponsors[0];
    if (!kitSp || !kitSp.targetBonus) return { met: false, amount: 0, label: "" };
    const userDivIdx = state.divisions.findIndex((d) => d.clubIds.includes(state.userClubId));
    const userDiv = state.divisions[userDivIdx];
    const zone = getLeagueZoneForRank(state, userDivIdx, finishPos, userDiv.clubIds.length);
    let met = false;
    if (kitSp.targetGoal === "top6") met = finishPos <= 6;
    else if (kitSp.targetGoal === "top4") met = finishPos <= 4;
    else if (kitSp.targetGoal === "top3") met = finishPos <= 3;
    else if (kitSp.targetGoal === "europe") met = userDivIdx === 0 && (["ucl", "uel", "uecl"].includes(zone.code) || wonCup || wonEuro);
    else if (kitSp.targetGoal === "ucl") met = (userDivIdx === 0 && zone.code === "ucl") || wonEuro;
    else if (kitSp.targetGoal === "title") met = (userDivIdx === 0 && finishPos === 1) || wonEuro;
    return { met, amount: met ? kitSp.targetBonus : 0, label: kitSp.targetLabel, sponsorName: kitSp.name };
  }

  function computeWorldGalaAwards(state, finishPos, wonCup) {
    ensureV12Fields(state);
    const seasonLabel = `${state.year}/${String(state.year + 1).slice(-2)}`;
    const userClub = state.clubs[state.userClubId];
    const userDivIdx = state.divisions.findIndex((d) => d.clubIds.includes(state.userClubId));
    const wonEuro = state.euroCup?.winnerId === state.userClubId;

    // 10 Dünya Liginden Gerçek Süperstar Havuzu + Kullanıcının Kendi Yıldızları
    const globalStars = [
      { name: "Lamine Yamal", club: "FC Barcelona", country: "ES", ovr: 90, age: 19, goals: randInt(18, 29), assists: randInt(14, 24) },
      { name: "Kylian Mbappé", club: "Real Madrid", country: "ES", ovr: 91, age: 27, goals: randInt(28, 42), assists: randInt(8, 15) },
      { name: "Erling Haaland", club: "Manchester City", country: "EN", ovr: 91, age: 26, goals: randInt(31, 46), assists: randInt(4, 9) },
      { name: "Vinícius Júnior", club: "Real Madrid", country: "ES", ovr: 90, age: 26, goals: randInt(21, 32), assists: randInt(12, 20) },
      { name: "Jude Bellingham", club: "Real Madrid", country: "ES", ovr: 90, age: 23, goals: randInt(17, 26), assists: randInt(11, 18) },
      { name: "Harry Kane", club: "Bayern Münih", country: "DE", ovr: 90, age: 33, goals: randInt(29, 43), assists: randInt(7, 13) },
      { name: "Lautaro Martínez", club: "Inter Milan", country: "IT", ovr: 89, age: 29, goals: randInt(24, 35), assists: randInt(6, 12) },
      { name: "Bukayo Saka", club: "Arsenal", country: "EN", ovr: 88, age: 25, goals: randInt(18, 27), assists: randInt(13, 21) },
      { name: "Florian Wirtz", club: "Bayer Leverkusen", country: "DE", ovr: 89, age: 23, goals: randInt(15, 24), assists: randInt(15, 23) },
      { name: "Ousmane Dembélé", club: "Paris Saint-Germain", country: "FR", ovr: 88, age: 29, goals: randInt(19, 30), assists: randInt(12, 20) },
      { name: "Estêvão", club: "SE Palmeiras", country: "BR", ovr: 83, age: 19, goals: randInt(14, 23), assists: randInt(10, 17) },
      { name: "Franco Mastantuono", club: "River Plate", country: "AR", ovr: 82, age: 19, goals: randInt(11, 19), assists: randInt(10, 18) },
      { name: "Viktor Gyökeres", club: "Sporting CP", country: "PT", ovr: 87, age: 28, goals: randInt(28, 41), assists: randInt(7, 12) }
    ].map((s) => ({
      ...s,
      isUser: false,
      score: s.ovr * 2.2 + s.goals * 1.4 + s.assists * 1.1 + randInt(-6, 12)
    }));

    const userCandidates = (state.squad || []).map((p) => ({
      name: p.name,
      club: userClub.name,
      country: state.countryId,
      ovr: p.ovr,
      age: p.age,
      goals: p.goals || 0,
      assists: p.assists || 0,
      isUser: true,
      score: p.ovr * 2.2 + (p.goals || 0) * 1.6 + (p.assists || 0) * 1.2 + (wonEuro ? 26 : 0) + (userDivIdx === 0 && finishPos === 1 ? 10 : 0)
    }));

    const allCands = [...globalStars, ...userCandidates].sort((a, b) => b.score - a.score);
    const ballonDor = allCands[0];
    const ballonPodium = allCands.slice(0, 3);
    const worldGoldenBoot = [...allCands].sort((a, b) => b.goals - a.goals)[0];
    const goldenBoy = [...allCands].filter((x) => x.age <= 21).sort((a, b) => b.score - a.score)[0] || allCands[0];

    const worldChairmanUser = wonEuro || (userDivIdx === 0 && finishPos === 1 && wonCup);
    const rvCh = pick(window.GAME_DATA.rivalChairmen || [{ name: "Florentino Pérez", club: "Real Madrid" }]);
    const worldChairman = worldChairmanUser
      ? { name: state.chairmanName, club: userClub.name, stat: "Dünya Yılın Başkanı 🏆", isUser: true }
      : { name: rvCh.name, club: rvCh.club, stat: "Dünya Yılın Başkanı", isUser: false };

    if (ballonDor?.isUser) {
      state.trust.fans = clamp(state.trust.fans + 10, 5, 100);
      state.trust.media = clamp(state.trust.media + 10, 5, 100);
      grantChairmanXp(state, 50, `Ballon d'Or: ${ballonDor.name}`);
    }
    if (worldChairman.isUser) {
      grantChairmanXp(state, 60, "Dünya Yılın Başkanı Ödülü");
    }

    const gala = {
      season: state.season,
      seasonLabel,
      ballonDor,
      ballonPodium,
      worldGoldenBoot,
      goldenBoy,
      worldChairman
    };
    state.worldAwardsHistory.unshift(gala);
    state.worldAwardsHistory = state.worldAwardsHistory.slice(0, 12);
    return gala;
  }

  /* ========================================================================
     v15 ÖZ-EVRİMLEŞEN DÜNYA: PROSEDÜREL HİKÂYE ÜRETİCİ, ÖĞRENEN RAKİP AI
     VE OTOMATİK EKONOMİ / ZORLUK DENGELEYİCİ
     ======================================================================== */
  function generateProceduralEvent(state) {
    ensureV12Fields(state);
    const clubName = state.clubs?.[state.userClubId]?.name || "Kulübümüz";
    const managerName = state.manager?.name || "Teknik Direktörümüz";
    const sortedByOvr = [...(state.squad || [])].sort((a, b) => b.ovr - a.ovr);
    const star = sortedByOvr[0] || { name: "Yıldız Oyuncu", ovr: 78, goals: 5, value: 8000000 };
    const topScorer = [...(state.squad || [])].sort((a, b) => (b.goals || 0) - (a.goals || 0) || b.ovr - a.ovr)[0] || star;
    const youngGem = [...(state.squad || [])].filter((p) => p.age <= 21).sort((a, b) => (b.pot || b.ovr) - (a.pot || a.ovr))[0];
    const recentRes = state.autoEvo.recentResults || [];
    const last3Wins = recentRes.length >= 3 && recentRes.slice(0, 3).every((r) => r === "W");
    const last2Losses = recentRes.length >= 2 && recentRes.slice(0, 2).every((r) => r === "L");
    const rv = pick((window.GAME_DATA.rivalChairmen || []).filter((r) => r.club !== clubName)) || { name: "Rakip Başkan", club: "Ezeli Rakip" };

    const scenarios = [];

    if (last3Wins) {
      scenarios.push({
        id: "proc_winstreak_" + state.dayOfSeason,
        procedural: true,
        title: `🔥 ${clubName} Serisi Avrupa Basınında Manşet!`,
        body: `Üst üste alınan galibiyetler sonrası spor kanalları ${managerName} ve ${star.name} hakkında belgesel çekmek istiyor. Başkan ${state.chairmanName} olarak nasıl konumlanacaksınız?`,
        choices: [
          {
            label: "Stadyum & Tesis Kapılarını Belgesele Aç (+180B € Telif)",
            hint: "Kasaya sıcak gelir, Medya +7, Taraftar +4 (Soyunma hafif dikkat dağılması -2)",
            effect: { cash: 180000, fans: 4, media: 7, squad: -2, msg: `${clubName} belgeseli uluslararası platformlarda yayınlandı!` }
          },
          {
            label: "Odak Bozulmasın — Sadece Sahaya Konsantre Ol",
            hint: "Soyunma +6, Takım morali +4, Hoca İlişkisi güçlenir",
            effect: { cash: 0, fans: 2, media: 1, squad: 6, moraleAll: 4, msg: `${managerName} disiplininizi övdü; takım zirve odağını korudu!` }
          }
        ]
      });
    }

    if (last2Losses) {
      scenarios.push({
        id: "proc_slump_" + state.dayOfSeason,
        procedural: true,
        title: `⚠️ Üst Üste Kayıplar Sonrası Acil Zirve Talebi`,
        body: `Son haftalardaki puan kayıplarının ardından taraftar dernekleri ve ${rv.club} cephesinden gelen eleştiriler yoğunlaştı. Soyunma odası başkanın tavrını bekliyor.`,
        choices: [
          {
            label: "Tesislerde Tüm Takımla Motivasyon Yemeği Ver (-45B €)",
            hint: "Soyunma +9, Tüm kadro morali +5, Taraftar +3",
            effect: { cash: -45000, fans: 3, media: 2, squad: 9, moraleAll: 5, msg: "Başkanın sahiplenici konuşması takımı yeniden ateşledi!" }
          },
          {
            label: "Sert Basın Açıklamasıyla Hedef Tahtasını Kendine Çek",
            hint: "Soyunma +5 (baskı azalır), Medya -3, Taraftar +4",
            effect: { cash: 0, fans: 4, media: -3, squad: 5, moraleAll: 2, msg: "Tüm eleştirileri üzerinize alarak teknik heyeti ve futbolcuları korudunuz." }
          }
        ]
      });
    }

    if (state.debt > 2000000 || state.cash < 500000) {
      scenarios.push({
        id: "proc_liquidity_" + state.dayOfSeason,
        procedural: true,
        title: `💼 Yerel İş İnsanlarından Acil Loca & VIP Fonu`,
        body: `Kulübün mali tablolarını yakından takip eden bir iş insanı konsorsiyumu, VIP tribün ve kurumsal loca ön satışı karşılığında kasaya sıcak nakit teklif ediyor.`,
        choices: [
          {
            label: "Kurumsal Loca Ön Satışını Onayla (+240B €)",
            hint: "Kasaya anında nefes aldırır, Taraftar -2 (VIP ağırlığı)",
            effect: { cash: 240000, fans: -2, media: 4, squad: 1, msg: "Kurumsal loca gelirleriyle kulüp kasası rahatladı!" }
          },
          {
            label: "Tribün Halkındır — Standart Bilet Kotasını Koru",
            hint: "Taraftar +7, Kongre desteği yükselir",
            effect: { cash: 0, fans: 7, media: 2, squad: 1, msg: "Taraftarlar halk tribünü kararınızı coşkuyla karşıladı!" }
          }
        ]
      });
    }

    if (youngGem) {
      scenarios.push({
        id: "proc_wonderkid_" + state.dayOfSeason,
        procedural: true,
        title: `🌟 ${youngGem.name} İçin Avrupa Scout Akını!`,
        body: `Genç yeteneğiniz ${youngGem.name} (${youngGem.age} yaş, ${youngGem.ovr}→${youngGem.pot} POT) son antrenmanlarda göz doldurdu. Avrupa devlerinin scout şefleri özel antrenman izni istiyor.`,
        choices: [
          {
            label: "Özel Gelişim Koçu Tut ve Kapıları Kapat (-55B €)",
            hint: `${youngGem.name} gelişimi hızlanır, Soyunma +5, Taraftar +5`,
            effect: { cash: -55000, fans: 5, media: 2, squad: 5, moraleAll: 3, msg: `${youngGem.name} kulübün geleceği ilan edildi ve özel programla çalışmaya başladı!` }
          },
          {
            label: "Scoutlara VIP Tribün Aç ve Değerini Vitrine Çıkar (+70B €)",
            hint: "Medya +6, Nakit +70B €, piyasa ilgisi artar",
            effect: { cash: 70000, fans: -1, media: 6, squad: 1, msg: `${youngGem.name} Avrupa basınında 'Yeni Yıldız Adayı' olarak manşetlere taşındı!` }
          }
        ]
      });
    }

    // Her durumda üretebileceğimiz bağlamsal rekabet/ticari senaryolar
    scenarios.push({
      id: "proc_rivalmind_" + state.dayOfSeason,
      procedural: true,
      title: `🎙️ ${rv.club} Başkanı ${rv.name}'dan Gönderme!`,
      body: `${rv.club} Başkanı ${rv.name}, televizyon yayınında "${clubName} bu sezon bizim tempomuza dayanamaz" diyerek psikolojik savaş başlattı.`,
      choices: [
        {
          label: "Sert ve İddialı Karşılık Ver: 'Sahada Konuşacağız!'",
          hint: "Taraftar +7, Medya +6, Soyunma +4",
          effect: { cash: 0, fans: 7, media: 6, squad: 4, moraleAll: 3, msg: "Sözleriniz sosyal medyada rekor kırdı; tribünler kenetlendi!" }
        },
        {
          label: "Soğukkanlı Diplomatik Yanıtla Geç",
          hint: "Medya +4, Kongre itibarınız yükselir",
          effect: { cash: 0, fans: 2, media: 4, squad: 2, msg: "Devlet adamı duruşunuz spor yorumcularından tam not aldı." }
        }
      ]
    });

    scenarios.push({
      id: "proc_merch_" + state.dayOfSeason,
      procedural: true,
      title: `👕 ${topScorer.name} Özel Tasarım Forma Serisi`,
      body: `Pazarlama departmanı, takımın gözde ismi ${topScorer.name} (${topScorer.ovr} OVR) için sınırlı sayıda koleksiyon forması çıkarmak istiyor.`,
      choices: [
        {
          label: "Sınırlı Koleksiyonu Üret ve Lansman Yap (+135B € Net)",
          hint: "Kasa +135B €, Taraftar +5, Medya +4",
          effect: { cash: 135000, fans: 5, media: 4, squad: 2, msg: `${topScorer.name} özel serisi saatler içinde tükendi!` }
        },
        {
          label: "Gelirini Altyapı Akademisine Bağışla",
          hint: "Taraftar +8, Soyunma +4, Medya +7",
          effect: { cash: 0, fans: 8, media: 7, squad: 4, moraleAll: 2, msg: "Altyapıya aktarılan forma geliri ülke genelinde alkış topladı!" }
        }
      ]
    });

    const chosen = pick(scenarios);
    if (!chosen) return null;
    state.autoEvo.totalProceduralEvents = (state.autoEvo.totalProceduralEvents || 0) + 1;
    return chosen;
  }

  function getAdaptiveOpponentPlan(state, oppClub) {
    ensureV12Fields(state);
    const evo = state.autoEvo;
    const recentT = evo.recentTactics || [];
    const recentF = evo.recentFormations || [];
    const recentR = evo.recentResults || [];

    const freq = {};
    recentT.forEach((t) => { freq[t] = (freq[t] || 0) + 1; });
    const topTacEntry = Object.entries(freq).sort((a, b) => b[1] - a[1])[0];
    const winsInLast5 = recentR.slice(0, 5).filter((r) => r === "W").length;

    // Kullanıcı son maçta diziliş değiştirerek sürpriz yaptı mı?
    const changedFormation = recentF.length >= 2 && recentF[0] !== state.formation;
    if (changedFormation) {
      return {
        code: "surprised",
        oppBonus: -0.9,
        userSurpriseBonus: 1.1,
        note: `🧠 Taktik Sürpriz! ${state.formation} dizilişine geçmeniz ${oppClub?.name || "rakibin"} maç öncesi analizini bozdu (+1.1 Taktik Avantaj).`
      };
    }

    if (topTacEntry && topTacEntry[1] >= 3) {
      const spammed = topTacEntry[0];
      const map = {
        press: { code: "anti_press", label: "Hızlı Uzun Pas Tuzağı", desc: "Yüksek presinizi kıracak derin savunma arkası koşular planladı" },
        counter: { code: "anti_counter", label: "Dengeli Blok & Rest-Defence", desc: "Hızlı kontra çıkışlarınızı kesmek için orta sahayı kilitledi" },
        park: { code: "anti_park", label: "Kanat Baskısı & Uzaktan Şut", desc: "Katı savunma bloğunuzu açmak için kanat ortalarına çalışmış" },
        balanced: { code: "midfield_overload", label: "Orta Saha Kalabalıklaştırma", desc: "Standart oyun planınızı çözerek merkezde üstünlük kurmaya hazırlanmış" }
      };
      const plan = map[spammed] || map.balanced;
      const adaptBonus = clamp(0.75 + (winsInLast5 >= 3 ? 0.55 : 0) + (evo.aiAdaptLevel || 0) * 0.15, 0.7, 1.85);
      return {
        code: plan.code,
        oppBonus: adaptBonus,
        userSurpriseBonus: 0,
        note: `🧠 Rakip Analizi (${plan.label}): ${oppClub?.name || "Rakip"} son maçlarınızı inceleyip ${plan.desc}! (Diziliş/taktik değiştirerek bozabilirsiniz)`
      };
    }

    return { code: "neutral", oppBonus: 0, userSurpriseBonus: 0, note: "" };
  }

  function recordMatchAdaptation(state, session, won, drew) {
    ensureV12Fields(state);
    const evo = state.autoEvo;
    evo.recentTactics = [session.userTactic || "balanced", ...(evo.recentTactics || [])].slice(0, 6);
    evo.recentFormations = [state.formation || "4-3-3", ...(evo.recentFormations || [])].slice(0, 6);
    evo.recentResults = [won ? "W" : drew ? "D" : "L", ...(evo.recentResults || [])].slice(0, 8);
    const recentWins = evo.recentResults.slice(0, 5).filter((r) => r === "W").length;
    evo.aiAdaptLevel = clamp(recentWins >= 4 ? (evo.aiAdaptLevel || 0) + 1 : Math.max(0, (evo.aiAdaptLevel || 0) - 0.5), 0, 5);
  }

  function runAutoBalanceAudit(state, finishPos) {
    ensureV12Fields(state);
    const evo = state.autoEvo;
    const userDiv = getUserDivision(state);
    const squadVal = getSquadMarketValue(state.squad);
    const cashRatio = state.cash / Math.max(5000000, squadVal);

    // Enflasyon & Piyasa Öz-Dengeleme (0.88 .. 1.25 güvenli bant)
    let infDelta = 0;
    if (cashRatio > 0.55) infDelta = 0.03;
    else if (cashRatio < 0.05 && state.cash < 0) infDelta = -0.03;
    else infDelta = 0.01;
    evo.inflationIndex = +clamp((evo.inflationIndex || 1.0) + infDelta, 0.88, 1.25).toFixed(2);

    // Kullanıcı ligi domine ediyorsa üst lig rakipleri bir miktar güçlenerek rekabeti canlı tutar
    let rivalBoostNote = "Lig rekabeti dengeli";
    if (finishPos === 1 && userDiv?.level === 1) {
      const rivals = (userDiv.clubIds || []).filter((cid) => cid !== state.userClubId).slice(0, 4);
      rivals.forEach((cid) => {
        if (state.clubs[cid]) state.clubs[cid].ovr = clamp((state.clubs[cid].ovr || 74) + 1, 52, 89);
      });
      rivalBoostNote = "Zirve rakipleri yeni sezonda +1 OVR takviye yaptı";
    }

    const logEntry = {
      season: state.season,
      yearLabel: `${state.year}/${String(state.year + 1).slice(-2)}`,
      finishPos,
      inflationIndex: evo.inflationIndex,
      aiAdaptLevel: Math.round((evo.aiAdaptLevel || 0) * 10) / 10,
      note: `${rivalBoostNote} • Piyasa endeksi x${evo.inflationIndex.toFixed(2)}`
    };
    evo.seasonLogs = [logEntry, ...(evo.seasonLogs || [])].slice(0, 10);
    return logEntry;
  }

  function setTacticRole(state, roleKey, playerId) {
    ensureV12Fields(state);
    const validKeys = ["captainId", "penaltyTakerId", "freekickTakerId", "cornerTakerId"];
    if (!validKeys.includes(roleKey)) return { ok: false, msg: "Geçersiz rol." };
    const p = (state.squad || []).find((x) => x.id === playerId);
    if (!p) return { ok: false, msg: "Oyuncu bulunamadı." };
    state.tactics[roleKey] = p.id;
    if (roleKey === "captainId") {
      p.morale = clamp((p.morale || 72) + 5, 20, 99);
    }
    saveGame(state);
    const labels = { captainId: "Takım Kaptanı", penaltyTakerId: "Penaltıcı", freekickTakerId: "Frikikçi", cornerTakerId: "Kornerci" };
    return { ok: true, msg: `${p.name} yeni ${labels[roleKey]} olarak atandı.` };
  }

  function computeTeamChemistry(state) {
    ensureV12Fields(state);
    const starters = (state.lineupIds || []).map((id) => (state.squad || []).find((p) => p.id === id)).filter(Boolean);
    if (starters.length < 2) return { score: 70, bonus: 0, links: [] };

    const cap = starters.find((p) => p.id === state.tactics?.captainId);
    const capBonus = cap ? (cap.personality === "Lider" ? 9 : cap.age >= 27 ? 6 : 3) : 0;
    const avgMorale = starters.reduce((s, p) => s + (p.morale || 70), 0) / starters.length;
    const avgStamina = starters.reduce((s, p) => s + (p.stamina ?? 90), 0) / starters.length;

    const formCounts = window.GAME_DATA.formations?.[state.formation]?.counts || { KL: 1, DF: 4, OS: 3, FV: 3 };
    const posFit = (
      Math.min(formCounts.KL || 1, starters.filter((p) => p.pos === "KL").length) +
      Math.min(formCounts.DF || 4, starters.filter((p) => p.pos === "DF").length) +
      Math.min(formCounts.OS || 3, starters.filter((p) => p.pos === "OS").length) +
      Math.min(formCounts.FV || 3, starters.filter((p) => p.pos === "FV").length)
    ) / 11;

    const tacticalCampBonus = (state.summerCamp && state.summerCamp.season === state.season && state.summerCamp.id === "tactical") ? 5 : 0;
    const rawScore = avgMorale * 0.44 + avgStamina * 0.22 + posFit * 28 + capBonus + tacticalCampBonus;
    const score = clamp(Math.round(Number.isFinite(rawScore) ? rawScore : 72), 32, 99);
    const bonus = +(((score - 68) / 11)).toFixed(2); // -3.2 .. +2.8 OVR maç etkisi

    const links = [];
    const rows = [
      starters.filter((p) => p.pos === "FV"),
      starters.filter((p) => p.pos === "OS"),
      starters.filter((p) => p.pos === "DF"),
      starters.filter((p) => p.pos === "KL")
    ];
    for (let r = 0; r < rows.length - 1; r++) {
      const aRow = rows[r];
      const bRow = rows[r + 1];
      aRow.forEach((pA, iA) => {
        if (!bRow.length) return;
        const idxB = Math.min(bRow.length - 1, Math.round((iA / Math.max(1, aRow.length - 1)) * (bRow.length - 1)));
        const pB = bRow[idxB];
        const pairVal = Math.round(((pA.morale || 70) + (pB.morale || 70)) * 0.45 + capBonus + (pA.personality === pB.personality ? 8 : 0));
        links.push({
          rowA: r, idxA: iA, lenA: aRow.length,
          rowB: r + 1, idxB, lenB: bRow.length,
          tier: pairVal >= 76 ? "strong" : pairVal >= 58 ? "good" : "weak"
        });
      });
    }
    return { score, bonus, links };
  }

  function isDerbyMatch(clubA, clubB) {
    if (!clubA || !clubB) return false;
    const a = String(clubA.name || "").toLowerCase();
    const b = String(clubB.name || "").toLowerCase();
    for (const [x, y] of DERBY_PAIRS) {
      if ((a.includes(x) && b.includes(y)) || (a.includes(y) && b.includes(x))) return true;
    }
    return false;
  }

  const PRESIDENT_SOCIAL_CAMPAIGNS = [
    {
      id: "thank_fans",
      icon: "🙏",
      title: "Taraftara Teşekkür & Birlik",
      desc: "Tribünlere minnet mesajı paylaş (+3 Taraftar, +2 Moral, takipçi artışı)",
      tag: "RESMİ AÇIKLAMA"
    },
    {
      id: "transfer_tease",
      icon: "🔥",
      title: "Transfer Müjdesi / Sinyal Ver",
      desc: "Taraftarı heyecanlandır (+5 Taraftar, +2 Medya, yüksek viral etkileşim)",
      tag: "TRANSFER"
    },
    {
      id: "back_squad",
      icon: "🛡️",
      title: "Takıma & Hocaya Tam Destek",
      desc: "Soyunma odasına güven aşıla (+4 Kadro, +3 Hoca Güveni, +2 Uyum)",
      tag: "KULÜP"
    },
    {
      id: "media_clapback",
      icon: "⚡",
      title: "Medyaya & Rakiplere Sert Yanıt",
      desc: "Gündemi salla (+4 Taraftar, -3 Medya, dev viral takipçi sıçraması)",
      tag: "GÜNDEM"
    }
  ];

  function inferSocialCategory(post) {
    if (post.category) return post.category;
    const tag = String(post.tag || "").toUpperCase();
    const handle = String(post.handle || "").toLowerCase();
    if (post.isOfficial || tag.includes("RESMİ") || tag.includes("KULÜP")) return "official";
    if (tag.includes("TRANSFER") || tag.includes("SATIŞ") || handle.includes("transfer")) return "transfer";
    if (tag.includes("BASIN") || tag.includes("ANALİZ") || tag.includes("EKONOMİ") || handle.includes("ekonomi") || handle.includes("analiz")) return "media";
    return "fan";
  }

  function pushSocialPost(state, post) {
    ensureV12Fields(state);
    const cal = getCalendarDate(state);
    const followers = state.socialMeta?.followers || 500000;
    const scale = clamp(followers / 1500000, 0.35, 18);
    const category = inferSocialCategory(post);
    const entry = {
      id: "soc_" + Math.random().toString(36).slice(2, 8),
      dateText: cal.shortDate,
      handle: post.handle || "@TribunSesi",
      author: post.author || post.name || "Taraftar Gündemi",
      tag: post.tag || "GÜNDEM",
      category,
      tone: post.tone || "info",
      verified: Boolean(post.verified || category === "official"),
      liked: false,
      likes: post.likes || Math.round(randInt(480, 9200) * scale),
      retweets: post.retweets || Math.round(randInt(90, 2200) * scale),
      replies: post.replies || Math.round(randInt(25, 680) * Math.sqrt(scale)),
      text: post.text
    };
    state.socialFeed.unshift(entry);
    state.socialFeed = state.socialFeed.slice(0, 40);

    // Organik takipçi değişimi
    if (state.socialMeta) {
      const delta = post.tone === "good"
        ? Math.round(randInt(1800, 12000) * Math.sqrt(scale))
        : post.tone === "bad"
          ? -Math.round(randInt(900, 5500) * Math.sqrt(scale))
          : Math.round(randInt(400, 2600) * Math.sqrt(scale));
      state.socialMeta.followers = Math.max(25000, (state.socialMeta.followers || 250000) + delta);
      state.socialMeta.followersDelta = delta;
    }
    return entry;
  }

  function formatCompactCount(num) {
    const n = Math.max(0, Math.round(Number(num) || 0));
    if (n >= 1000000) return `${(n / 1000000).toFixed(2).replace(".", ",")}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(1).replace(".", ",")}B`;
    return String(n);
  }

  function getSocialHubSummary(state) {
    ensureV12Fields(state);
    const myClub = state.clubs?.[state.userClubId];
    const clubName = myClub?.name || "Kulübümüz";
    const clubSlug = clubName.replace(/[^A-Za-z0-9ÇçĞğİıÖöŞşÜü]/g, "");
    const fans = state.trust?.fans ?? 70;
    const media = state.trust?.media ?? 70;
    const sentimentScore = Math.round(fans * 0.65 + media * 0.35);
    const sentiment = sentimentScore >= 78
      ? { label: "Coşkulu", icon: "🔥", tone: "good" }
      : sentimentScore >= 58
        ? { label: "Destekleyici", icon: "💚", tone: "info" }
        : sentimentScore >= 40
          ? { label: "Gergin", icon: "⚡", tone: "warn" }
          : { label: "Tepkili", icon: "🚨", tone: "bad" };

    const winStatus = getTransferWindowStatus(state);
    const trends = [
      `#${clubSlug}`,
      winStatus.isOpen ? "#TransferNöbeti" : "#ŞampiyonlukYolu",
      sentimentScore < 45 ? "#Yönetimİstifa" : "#BüyükBaşkan",
      state.pendingElection ? "#KongreSeçimi" : "#EfsaneTribün"
    ];
    const curDay = state.dayOfSeason || 1;
    const lastDay = state.socialMeta?.lastPresidentPostDay ?? -10;
    const cooldownLeft = Math.max(0, 5 - (curDay - lastDay));

    return {
      clubName,
      handle: `@${clubSlug}Resmi`,
      followers: state.socialMeta?.followers || 250000,
      followersFormatted: formatCompactCount(state.socialMeta?.followers || 250000),
      followersDelta: state.socialMeta?.followersDelta || 0,
      sentimentScore,
      sentiment,
      trends,
      cooldownLeft,
      canPublish: cooldownLeft === 0,
      postsCount: (state.socialFeed || []).length
    };
  }

  function likeSocialPost(state, postId) {
    ensureV12Fields(state);
    const post = (state.socialFeed || []).find((p) => p.id === postId);
    if (!post) return { ok: false, msg: "Gönderi bulunamadı." };
    post.liked = !post.liked;
    post.likes = Math.max(0, (post.likes || 0) + (post.liked ? 1 : -1));
    let bonusMsg = post.liked ? "❤️ Gönderi beğenildi." : "Beğeni geri alındı.";
    const curDay = state.dayOfSeason || 1;
    if (post.liked && (state.socialMeta?.lastLikeBonusDay ?? -10) < curDay) {
      state.socialMeta.lastLikeBonusDay = curDay;
      state.trust.fans = clamp((state.trust.fans || 65) + 1, 0, 100);
      bonusMsg = "❤️ Taraftarla etkileşim kuruldu (+1 Taraftar Güveni)!";
    }
    saveGame(state);
    return { ok: true, liked: post.liked, likes: post.likes, msg: bonusMsg };
  }

  function publishPresidentSocialPost(state, actionId) {
    ensureV12Fields(state);
    const camp = PRESIDENT_SOCIAL_CAMPAIGNS.find((c) => c.id === actionId);
    if (!camp) return { ok: false, msg: "Geçersiz paylaşım türü." };
    const curDay = state.dayOfSeason || 1;
    const lastDay = state.socialMeta?.lastPresidentPostDay ?? -10;
    const cdLeft = Math.max(0, 5 - (curDay - lastDay));
    if (cdLeft > 0) {
      return { ok: false, msg: `Yeni resmi paylaşım için ${cdLeft} gün beklemelisiniz.` };
    }

    const myClub = state.clubs?.[state.userClubId];
    const clubName = myClub?.name || "Kulübümüz";
    const clubSlug = clubName.replace(/[^A-Za-z0-9ÇçĞğİıÖöŞşÜü]/g, "");
    const winStatus = getTransferWindowStatus(state);
    let text = "";
    let tone = "good";
    let followerGain = 14000;

    if (actionId === "thank_fans") {
      state.trust.fans = clamp((state.trust.fans || 65) + 3, 0, 100);
      (state.squad || []).forEach((p) => { p.morale = clamp((p.morale || 70) + 2, 10, 100); });
      text = `Başkan ${state.chairmanName}: "Büyük ${clubName} taraftarı, desteğiniz sahadaki en büyük gücümüz! Birlikte tarihe geçeceğiz!" #${clubSlug} #EfsaneTribün`;
      followerGain = 18000;
    } else if (actionId === "transfer_tease") {
      const bonusFan = winStatus.isOpen ? 5 : 2;
      state.trust.fans = clamp((state.trust.fans || 65) + bonusFan, 0, 100);
      state.trust.media = clamp((state.trust.media || 65) + 2, 0, 100);
      text = winStatus.isOpen
        ? `Başkan ${state.chairmanName}: "Transfer komitemiz gece gündüz çalışıyor. Büyük ${clubName} camiası yakında heyecan verici imzalara hazır olsun! ✈️🔥" #TransferNöbeti #${clubSlug}`
        : `Başkan ${state.chairmanName}: "Gelecek transfer dönemi için şimdiden dünya çapında hedeflerle temas halindeyiz. Vizyonumuz net!" #TransferNöbeti #${clubSlug}`;
      followerGain = 26000;
    } else if (actionId === "back_squad") {
      state.trust.squad = clamp((state.trust.squad || 65) + 4, 0, 100);
      state.managerTrust = clamp((state.managerTrust || 72) + 3, 0, 100);
      state.lockerRoomHarmony = clamp((state.lockerRoomHarmony || 75) + 2, 0, 100);
      text = `Başkan ${state.chairmanName}: "Teknik heyetimize ve her bir futbolcumuza güvenimiz sonsuz. Armamız için son düdüğe kadar savaşacağız! 🛡️" #${clubSlug} #OmuzOmuza`;
      followerGain = 15000;
    } else if (actionId === "media_clapback") {
      state.trust.fans = clamp((state.trust.fans || 65) + 4, 0, 100);
      state.trust.media = clamp((state.trust.media || 65) - 3, 0, 100);
      tone = "warn";
      text = `Başkan ${state.chairmanName}: "${clubName} üzerinden algı yapanlara cevabımızı yeşil sahada vereceğiz. Kimse bu camianın hakkını yiyemez! ⚡" #${clubSlug} #Gündem`;
      followerGain = 34000;
    }

    state.socialMeta.lastPresidentPostDay = curDay;
    state.socialMeta.postsPublished = (state.socialMeta.postsPublished || 0) + 1;
    state.socialMeta.followers = (state.socialMeta.followers || 250000) + followerGain;
    state.socialMeta.followersDelta = followerGain;

    const post = pushSocialPost(state, {
      handle: `@${clubSlug}Resmi`,
      author: `${clubName} Resmi`,
      tag: camp.tag,
      category: "official",
      isOfficial: true,
      verified: true,
      tone,
      text
    });
    saveGame(state);
    return { ok: true, post, msg: `📢 Resmi kulüp paylaşımı yayında (+${formatCompactCount(followerGain)} yeni takipçi)!` };
  }

  function createPressConference(state) {
    ensureV12Fields(state);
    const matchInfo = getActiveMatchInfo(state);
    if (!matchInfo || !matchInfo.fixture) return null;
    const isHome = matchInfo.fixture.home === state.userClubId;
    const myClub = state.clubs[state.userClubId];
    const oppClub = getClubById(state, isHome ? matchInfo.fixture.away : matchInfo.fixture.home);
    const derby = isDerbyMatch(myClub, oppClub);
    const star = [...(state.squad || [])].sort((a, b) => b.ovr - a.ovr)[0];

    return {
      matchBadge: matchInfo.badge,
      oppName: oppClub?.name || "Rakip",
      isDerby: derby,
      stepIdx: 0,
      done: false,
      summaryLog: [],
      totalBuff: 0,
      questions: [
        {
          reporter: "Mehmet Demirkol • Efsane Spor",
          q: derby
            ? `Başkan ${state.chairmanName}, yılın en büyük derbisinde ${oppClub?.name} karşısına çıkıyorsunuz. Rakibe bir mesajınız var mı?`
            : `Başkanım, ${oppClub?.name} maçı öncesinde camiada büyük bir heyecan var. Sahadan nasıl bir oyun bekliyorsunuz?`,
          options: [
            {
              label: "🔥 'Sahaya kazanmak için çıkıyoruz, rakibi ezeceğiz!'",
              hint: "Taraftar +4, Maç Motivasyonu +2.2 (Medya baskısı artar)",
              fans: 4, media: 1, squad: 2, buff: 2.2, att: 0.08,
              quote: `"${oppClub?.name} karşısında tek hedefimiz mutlak zafer; taraftarımız arkamızda!"`
            },
            {
              label: "🤝 'Rakibimize saygı duyuyoruz ama kalitemize güveniyoruz.'",
              hint: "Medya +4, Dengeli Motivasyon +1.2, risksiz profesyonel duruş",
              fans: 1, media: 4, squad: 2, buff: 1.2, att: 0.04,
              quote: `"Rakibe saygı duyuyoruz ancak kendi oyun planımızla sahadan 3 puanla ayrılacağız."`
            },
            {
              label: "🏟️ 'Tribünleri tıklım tıklım doldurun, 12. adam bu maçı alacak!'",
              hint: "Taraftar +5, Bilet Satışı +%12, Motivasyon +1.6",
              fans: 5, media: 2, squad: 1, buff: 1.6, att: 0.12,
              quote: `"Bu maçı taraftarımızla birlikte kazanacağız; ${myClub.stadiumName} cehenneme dönecek!"`
            }
          ]
        },
        {
          reporter: "Ece Vahapoğlu • Yayın Masası",
          q: `Yıldız oyuncunuz ${star?.name || "takım kaptanı"} ve kadronuzun son haftalardaki performansı çok konuşuluyor. Soyunma odasındaki hava nasıl?`,
          options: [
            {
              label: "⭐ 'Yıldızlarımız bu büyük geceler için bu formayı giyiyor!'",
              hint: "Soyunma Odası +4, Motivasyon +1.4",
              fans: 2, media: 2, squad: 4, buff: 1.4, att: 0.03,
              quote: `"${star?.name || "Kaptanımız"} ve arkadaşları bu büyük sahnede fark yaratacak."`
            },
            {
              label: "🛡️ 'Tek bir isim değil, takım disiplini ve mücadele bizi zafere taşır.'",
              hint: "Medya +3, Soyunma Odası +2, Savunma konsantrasyonu artar",
              fans: 1, media: 3, squad: 2, buff: 1.0, att: 0.02,
              quote: `"Başarının sırrı yıldızlar değil, 90 dakika boyunca bitmeyen takım ruhudur."`
            },
            {
              label: "💶 'Galibiyet halinde prim kasasının kilidini açarım!'",
              hint: "Soyunma Odası +5, Motivasyon +1.8 (Kasa -15B €)",
              fans: 2, media: 1, squad: 5, buff: 1.8, att: 0.03, cash: -15000,
              quote: `"Yönetim olarak futbolcularımızın yanındayız; zaferin karşılığı fazlasıyla verilecek."`
            }
          ]
        },
        {
          reporter: "Serkan Korkmaz • Spor Gündemi",
          q: derby
            ? "Derbinin hakem ataması ve VAR kararları haftalardır tartışılıyor. Federasyona bir çağrınız olacak mı?"
            : "Hakem kararları ve fikstür yoğunluğu konusunda yönetiminizin tavrı nedir?",
          options: [
            {
              label: "⚖️ 'Sadece adil yönetim istiyoruz, gözümüz sahada ve VAR odasında olacak.'",
              hint: "Taraftar +3, Medya +3, Hakem/VAR baskısı dengelenir",
              fans: 3, media: 3, squad: 1, buff: 0.8, att: 0.02,
              quote: `"Tek beklentimiz sahada adaletin eksiksiz işlemesidir."`
            },
            {
              label: "⚡ 'Masa başı oyunlara asla izin vermeyiz, hakkımızı söke söke alırız!'",
              hint: "Taraftar +5, Medya -2 (Agresif başkan profili)",
              fans: 5, media: -2, squad: 2, buff: 1.2, att: 0.05,
              quote: `"Kimse ${myClub.name} camiasının hakkını yiyemez; sonuna kadar takipçisiyiz!"`
            },
            {
              label: "🎯 'Biz hakemleri değil sadece kendi futbolumuzu konuşuyoruz.'",
              hint: "Medya +5, Soyunma Odası +2 (Prestij artışı)",
              fans: 1, media: 5, squad: 2, buff: 0.7, att: 0.01,
              quote: `"Hakem tartışmalarına girmiyoruz, konuşacak olan yeşil sahadaki futbolumuzdur."`
            }
          ]
        }
      ]
    };
  }

  function answerPressQuestion(state, conf, optIdx) {
    ensureV12Fields(state);
    if (!conf || conf.done) return conf;
    const q = conf.questions[conf.stepIdx];
    const opt = q?.options?.[optIdx];
    if (!opt) return conf;

    state.trust.fans = clamp(state.trust.fans + (opt.fans || 0), 5, 100);
    state.trust.media = clamp(state.trust.media + (opt.media || 0), 5, 100);
    state.trust.squad = clamp(state.trust.squad + (opt.squad || 0), 5, 100);
    if (opt.cash) state.cash += opt.cash;

    conf.totalBuff = +(conf.totalBuff + (opt.buff || 0)).toFixed(2);
    state.nextMatchPressBuff = clamp((state.nextMatchPressBuff || 0) + (opt.buff || 0), 0, 5.5);
    state.nextMatchAttendanceBoost = clamp((state.nextMatchAttendanceBoost || 0) + (opt.att || 0), 0, 0.25);
    conf.summaryLog.push({ quote: opt.quote, reporter: q.reporter });

    conf.stepIdx += 1;
    if (conf.stepIdx >= conf.questions.length) {
      conf.done = true;
      state.pressConferenceDoneDay = state.dayOfSeason;
      const myClub = state.clubs[state.userClubId];
      const lastQuote = conf.summaryLog[0]?.quote || "";
      pushSocialPost(state, {
        handle: "@SporMuhabiri",
        author: "Canlı Basın Odası",
        tag: conf.isDerby ? "DERBİ ATEŞİ" : "BASIN TOPLANTISI",
        tone: "good",
        text: `${myClub.name} Başkanı ${state.chairmanName} kameralar karşısında konuştu: ${lastQuote}`
      });
      if (state.newspaper) {
        state.newspaper.briefs = state.newspaper.briefs || [];
        state.newspaper.briefs.unshift({
          tag: conf.isDerby ? "🔥 DERBİ ÖNCESİ MEYDAN OKUMA" : "🎙️ BAŞKANDAN MESAJ",
          title: `${state.chairmanName}: ${lastQuote.slice(0, 62)}`,
          text: `${conf.oppName} karşılaşması öncesi basın toplantısı camiada büyük yankı uyandırdı.`
        });
        state.newspaper.briefs = state.newspaper.briefs.slice(0, 4);
      }
      saveGame(state);
    }
    return conf;
  }

  /* EVO-005: Büyük Maç Öncesi Teknik Direktör Basın Brifingi & Rakip Hoca Rekabeti */
  function getBigMatchManagerBriefing(state, activeMatch) {
    ensureV12Fields(state);
    const matchInfo = activeMatch || getActiveMatchInfo(state);
    if (!matchInfo || !matchInfo.fixture) return null;
    const home = getClubById(state, matchInfo.fixture.home);
    const away = getClubById(state, matchInfo.fixture.away);
    if (!home || !away) return null;

    const isDerby = isDerbyMatch(home, away);
    const isEuroKo = matchInfo.kind === "euro" && Boolean(matchInfo.isKnockout || matchInfo.isFinal);
    if (!isDerby && !isEuroKo) return null;

    const isHome = matchInfo.fixture.home === state.userClubId;
    const oppClub = isHome ? away : home;
    const oppName = oppClub?.name || "Rakip";

    const realMgr = window.GAME_DATA?.realRosters?.[oppName]?.manager?.name;
    const fallbackCoaches = [
      "M. Allegri", "S. Inzaghi", "U. Emery", "D. Simeone",
      "L. Enrique", "M. Arteta", "X. Alonso", "A. Slot",
      "V. Kompany", "R. Amorim", "O. Buruk", "J. Mourinho"
    ];
    const rivalName = realMgr || fallbackCoaches[hashAgentKey(oppName) % fallbackCoaches.length];

    const mgr = state.manager || {};
    const schoolId = mgr.schoolId || "possession";
    const schoolObj = (window.GAME_DATA?.managerSchools || []).find((s) => s.id === schoolId) || {
      id: schoolId,
      name: mgr.schoolName || "Topa Sahip Olma",
      icon: "🎯"
    };

    const quoteMap = {
      gegenpress: `${rivalName} yönetimindeki ${oppName} geriden pasla çıkmak isteyecek; ilk düdükten itibaren boğucu ön alan presimizle nefes aldırmayacağız.`,
      possession: `${rivalName} yönetimindeki rakibin katı savunma bloklarını yüksek pas tempomuz ve topa sahip olma üstünlüğümüzle kırıp oyunu domine edeceğiz.`,
      counter: `${oppName} önde risk aldıkça ${rivalName} ekibinin savunma arkasına bırakacağı boşlukları yıldırım geçiş hücumlarımızla cezalandıracağız.`,
      youth: `${rivalName} kadro tecrübesine güveniyor olabilir ama genç ve dinamik oyuncularımızın yüksek enerjisiyle ${oppName} karşısında sahayı domine edeceğiz.`,
      catenaccio: `${rivalName} ekibinin tüm hücum planlarını kusursuz savunma disiplinimizle kilitleyip yakaladığımız net fırsatla fişi çekeceğiz.`
    };
    const quote = quoteMap[schoolId] || quoteMap.possession;
    const curDay = state.dayOfSeason == null ? 1 : Number(state.dayOfSeason);
    const done = state.managerBriefingDoneDay === curDay;

    return {
      quote,
      rivalName,
      rivalClubName: oppName,
      managerName: mgr.name || "Teknik Direktör",
      schoolId,
      schoolName: schoolObj.name,
      schoolIcon: schoolObj.icon || "🎙️",
      isDerby,
      isEuroKo,
      done,
      choice: done ? state.lastManagerBriefingChoice : null
    };
  }

  function respondManagerBriefing(state, choiceId) {
    ensureV12Fields(state);
    if (choiceId !== "support" && choiceId !== "calm") {
      return { ok: false, msg: "Geçersiz başkanlık açıklaması." };
    }
    const curDay = state.dayOfSeason == null ? 1 : Number(state.dayOfSeason);
    if (state.managerBriefingDoneDay === curDay) {
      return { ok: false, msg: "Bu maç günü için teknik direktör basın brifingi zaten yanıtlandı." };
    }

    const pressMult = 1 + getChairmanSkillBonus(state, "pressBoost");
    let mgrTrustDelta = 0;
    let harmonyDelta = 0;
    let fansDelta = 0;
    let mediaDelta = 0;
    let buffDelta = 0;
    let msg = "";

    if (choiceId === "support") {
      mgrTrustDelta = Math.round(6 * pressMult);
      harmonyDelta = Math.round(5 * pressMult);
      fansDelta = Math.round(4 * pressMult);
      mediaDelta = -1;
      buffDelta = +(1.15 * pressMult).toFixed(2);
      msg = `🔥 Hocaya Tam Destek! Hoca Uyumu +${mgrTrustDelta}, Soyunma +${harmonyDelta}, Taraftar +${fansDelta} (Maç motivasyonu +${buffDelta}).`;
    } else {
      mgrTrustDelta = Math.round(2 * pressMult);
      harmonyDelta = Math.round(3 * pressMult);
      fansDelta = Math.round(1 * pressMult);
      mediaDelta = Math.round(5 * pressMult);
      buffDelta = +(0.65 * pressMult).toFixed(2);
      msg = `🧊 Sakin ve olgun duruş benimsendi! Medya +${mediaDelta}, Soyunma +${harmonyDelta}, Hoca Uyumu +${mgrTrustDelta}.`;
    }

    state.managerTrust = clamp((state.managerTrust || 76) + mgrTrustDelta, 10, 100);
    state.lockerRoomHarmony = clamp((state.lockerRoomHarmony || 80) + harmonyDelta, 15, 100);
    state.trust.fans = clamp(state.trust.fans + fansDelta, 5, 100);
    state.trust.media = clamp(state.trust.media + mediaDelta, 5, 100);
    state.nextMatchPressBuff = clamp(+((state.nextMatchPressBuff || 0) + buffDelta).toFixed(2), 0, 5.5);
    state.managerBriefingDoneDay = curDay;
    state.lastManagerBriefingChoice = choiceId;

    const mgrName = state.manager?.name || "Teknik Direktör";
    pushSocialPost(state, {
      handle: "@TribunGundemi",
      author: "Büyük Maç Basın Odası",
      tag: choiceId === "support" ? "HOCAYA DESTEK" : "SAKİN DURUŞ",
      tone: "good",
      text: choiceId === "support"
        ? `Başkan ${state.chairmanName}, dev maç öncesi ${mgrName}'in meydan okumasına tam destek verdi: "Sahada tek yumruğuz!"`
        : `Başkan ${state.chairmanName}, dev maç öncesi tansiyonu düşürdü: "${mgrName}'e güvenimiz tam, konuşacak olan yeşil sahadır."`
    });
    saveGame(state);

    return {
      ok: true,
      msg,
      effects: { mgrTrustDelta, harmonyDelta, fansDelta, mediaDelta, buffDelta }
    };
  }

  function updateClubRecordsAfterMatch(state, session, won, drew) {
    ensureV12Fields(state);
    const rec = state.clubHistory.records;
    const myG = session.isHome ? session.hg : session.ag;
    const oppG = session.isHome ? session.ag : session.hg;
    const oppClub = session.isHome ? session.awayClub : session.homeClub;
    const cal = getCalendarDate(state);

    rec.totalMatches = (rec.totalMatches || 0) + 1;
    rec.totalGoalsFor = (rec.totalGoalsFor || 0) + myG;
    rec.totalGoalsAgainst = (rec.totalGoalsAgainst || 0) + oppG;
    if (won) {
      rec.totalWins = (rec.totalWins || 0) + 1;
      rec.currentWinStreak = (rec.currentWinStreak || 0) + 1;
      if (rec.currentWinStreak > (rec.longestWinStreak || 0)) {
        rec.longestWinStreak = rec.currentWinStreak;
      }
      const diff = myG - oppG;
      if (!rec.biggestWin || diff > rec.biggestWin.diff || (diff === rec.biggestWin.diff && myG > rec.biggestWin.myG)) {
        rec.biggestWin = {
          score: `${myG}-${oppG}`,
          diff,
          myG,
          opponent: oppClub?.name || "Rakip",
          year: cal.calendarYear,
          badge: session.matchBadge || "Lig"
        };
      }
    } else if (drew) {
      rec.totalDraws = (rec.totalDraws || 0) + 1;
      rec.currentWinStreak = 0;
    } else {
      rec.totalLosses = (rec.totalLosses || 0) + 1;
      rec.currentWinStreak = 0;
    }

    // Kulüp Tüm Zamanlar Efsaneleri (Gol & Asist & Maç Sayısı)
    const legends = state.clubHistory.legends;
    const playedIds = new Set(session.activeLineupIds || state.lineupIds || []);
    (state.squad || []).forEach((p) => {
      if (!playedIds.has(p.id) && !(session.subbedOutIds || []).includes(p.id)) return;
      if (!legends[p.name]) {
        legends[p.name] = { name: p.name, pos: p.pos, goals: 0, assists: 0, apps: 0 };
      }
      legends[p.name].apps += 1;
      legends[p.name].pos = p.pos;
    });
    const myShort = state.clubs[state.userClubId]?.short;
    (session.scorers || []).forEach((sc) => {
      if (sc.team !== myShort) return;
      if (!legends[sc.name]) {
        legends[sc.name] = { name: sc.name, pos: "FV", goals: 0, assists: 0, apps: 1 };
      }
      legends[sc.name].goals += 1;
      if (sc.assisterName) {
        if (!legends[sc.assisterName]) {
          legends[sc.assisterName] = { name: sc.assisterName, pos: "OS", goals: 0, assists: 0, apps: 1 };
        }
        legends[sc.assisterName].assists += 1;
      }
    });

    // Maç Sonrası Sosyal Medya Taraftar Akışı
    const myClub = state.clubs[state.userClubId];
    if (session.isDerby && won) {
      pushSocialPost(state, {
        handle: "@DerbiKrali",
        author: `${myClub.name} Taraftarı`,
        tag: "DERBİ ZAFERİ",
        tone: "good",
        text: `TARİH YAZILDI! ${oppClub?.name} karşısında ${myG}-${oppG} zafer! Şehir bu gece uyumaz, Başkan ${state.chairmanName} heykelini dikelim! 🔥🏆`
      });
    } else if (session.isDerby && !won && !drew) {
      pushSocialPost(state, {
        handle: "@TribunOfkesi",
        author: "Maraton Tribünü",
        tag: "DERBİ KRİZİ",
        tone: "bad",
        text: `${oppClub?.name} derbisinde ${myG}-${oppG} mağlubiyet kabul edilemez! Yönetim ve teknik ekip derhal hesap vermeli!`
      });
    } else if (won && (myG - oppG) >= 3) {
      pushSocialPost(state, {
        handle: "@EfsaneAnaliz",
        author: "Taktik Stüdyo",
        tag: "GÖVDE GÖSTERİSİ",
        tone: "good",
        text: `${myClub.name} sahada resital sundu (${myG}-${oppG})! Takım kimyası ve pres oyunu rakiplere gözdağı verdi.`
      });
    } else if (!won && !drew && state.trust.fans < 36) {
      pushSocialPost(state, {
        handle: "@BaskanIstifa",
        author: "Taraftar Koalisyonu",
        tag: "#BAŞKANİSTİFA",
        tone: "bad",
        text: `Taraftar güveni %${state.trust.fans}'e geriledi! #${state.chairmanName.replace(/\s+/g, "")}İstifa etiketi ülke gündeminde 1. sırada!`
      });
    }
  }

  function computeSeasonAwards(state, finishPos, wonCup) {
    ensureV12Fields(state);
    const country = getCountry(state);
    const userDiv = getUserDivision(state);
    const seasonLabel = `${state.year}/${String(state.year + 1).slice(-2)}`;

    const myTopScorer = [...(state.squad || [])].sort((a, b) => (b.goals || 0) - (a.goals || 0) || b.ovr - a.ovr)[0];
    const rivalTopGoals = randInt(16, 25);
    const goldenBootUser = myTopScorer && (myTopScorer.goals || 0) >= rivalTopGoals;
    const goldenBoot = goldenBootUser
      ? { name: myTopScorer.name, club: state.clubs[state.userClubId].name, stat: `${myTopScorer.goals} Gol`, isUser: true }
      : { name: generatePersonName(country), club: state.clubs[pick(userDiv.clubIds.filter((c) => c !== state.userClubId))]?.name || "Rakip", stat: `${rivalTopGoals} Gol`, isUser: false };

    const myGk = (state.squad || []).find((p) => p.pos === "KL");
    const gkUser = Boolean(myGk && finishPos <= 3);
    const bestGk = gkUser
      ? { name: myGk.name, club: state.clubs[state.userClubId].name, stat: `${myGk.ovr} OVR • Altın Eldiven`, isUser: true }
      : { name: generatePersonName(country), club: state.clubs[pick(userDiv.clubIds)]?.name || "Rakip", stat: "Altın Eldiven", isUser: false };

    const myYoung = [...(state.squad || [])].filter((p) => p.age <= 22).sort((a, b) => b.ovr - a.ovr)[0];
    const youngUser = Boolean(myYoung && (myYoung.ovr >= 74 || finishPos <= 4));
    const bestYoung = youngUser
      ? { name: myYoung.name, club: state.clubs[state.userClubId].name, stat: `${myYoung.age} Yaş • ${myYoung.ovr} OVR`, isUser: true }
      : { name: generatePersonName(country), club: state.clubs[pick(userDiv.clubIds)]?.name || "Rakip", stat: "Yılın Genç Yıldızı", isUser: false };

    const bestChairmanUser = finishPos <= 2 || wonCup || state.euroCup?.winnerId === state.userClubId;
    const bestChairman = bestChairmanUser
      ? { name: state.chairmanName, club: state.clubs[state.userClubId].name, stat: "Yılın Başkanı (+%8 Kongre Desteği)", isUser: true }
      : { name: generatePersonName(country), club: state.clubs[userDiv.clubIds[0]]?.name || "Şampiyon Kulüp", stat: "Yılın Başkanı", isUser: false };

    if (bestChairmanUser) {
      state.trust.fans = clamp(state.trust.fans + 5, 5, 100);
      state.trust.media = clamp(state.trust.media + 6, 5, 100);
    }

    const awardBlock = {
      season: state.season,
      seasonLabel,
      division: userDiv.name,
      goldenBoot,
      bestGk,
      bestYoung,
      bestChairman
    };
    state.clubHistory.seasonAwards.unshift(awardBlock);
    state.clubHistory.seasonAwards = state.clubHistory.seasonAwards.slice(0, 12);
    return awardBlock;
  }

  function generateChairmanJobOffers(state, reason = "voluntary") {
    ensureV12Fields(state);
    const prestige = getClubPrestige(state) + (state.trophies?.length || 0) * 5;
    const offers = [];
    const countries = window.GAME_DATA.countries || [];
    const curClubName = state.clubs?.[state.userClubId]?.name || "";

    // 1) Aynı ülkeden 1–2 yeni teklif
    const curCountry = getCountry(state);
    if (curCountry) {
      const targetTier = reason === "sacked" ? Math.min(1, curCountry.tiers.length - 1) : 0;
      const tier = curCountry.tiers[targetTier];
      const pool = (tier?.clubs || []).map((c, idx) => ({ c, idx })).filter((x) => x.c[0] !== curClubName);
      if (pool.length) {
        const picked = pick(pool);
        offers.push({
          id: `offer_${curCountry.id}_${targetTier}_${picked.idx}`,
          countryId: curCountry.id,
          countryName: curCountry.name,
          flag: curCountry.flag,
          tierIndex: targetTier,
          tierName: tier.name,
          clubIndex: picked.idx,
          clubName: picked.c[0],
          short: picked.c[1],
          primary: picked.c[2],
          secondary: picked.c[3],
          stadiumName: picked.c[4],
          capacity: picked.c[5] || tier.baseCap,
          cash: picked.c[6] || tier.baseCash,
          ovr: picked.c[7] || tier.baseOvr,
          pitch: reason === "sacked" ? "Yeniden çıkış projesi için deneyimli başkan aranıyor." : "Ligde zirve mücadelesi için tam yetkili başkanlık teklifi!"
        });
      }
    }

    // 2) Diğer ülkelerden prestije göre 3 prestijli teklif (Premier League, LaLiga, Bundesliga, Süper Lig)
    const otherCountries = shuffleArray(countries.filter((c) => c.id !== state.countryId));
    otherCountries.slice(0, 3).forEach((ct) => {
      const tIdx = (reason === "sacked" || prestige < 72) && ct.tiers.length > 1 ? 1 : 0;
      const tier = ct.tiers[tIdx];
      const clubsList = (tier?.clubs || []).map((c, idx) => ({ c, idx }));
      // Prestij yüksekse dev kulüpler de teklif yapar
      const eligible = prestige >= 82 && reason !== "sacked"
        ? clubsList.slice(0, Math.min(8, clubsList.length))
        : clubsList.slice(Math.min(4, clubsList.length - 1));
      const picked = pick(eligible.length ? eligible : clubsList);
      if (!picked) return;
      offers.push({
        id: `offer_${ct.id}_${tIdx}_${picked.idx}`,
        countryId: ct.id,
        countryName: ct.name,
        flag: ct.flag,
        tierIndex: tIdx,
        tierName: tier.name,
        clubIndex: picked.idx,
        clubName: picked.c[0],
        short: picked.c[1],
        primary: picked.c[2],
        secondary: picked.c[3],
        stadiumName: picked.c[4],
        capacity: picked.c[5] || tier.baseCap,
        cash: picked.c[6] || tier.baseCash,
        ovr: picked.c[7] || tier.baseOvr,
        pitch: `${ct.name} arenasında uluslararası başkanlık vizyonu ve yeni bütçe!`
      });
    });

    return offers;
  }

  function acceptChairmanJobOffer(state, offer) {
    if (!state || !offer) return { ok: false, msg: "Geçersiz teklif." };
    ensureV12Fields(state);

    // Önceki kulüp kariyer geçmişini kapat
    const lastEntry = state.careerClubsHistory[state.careerClubsHistory.length - 1];
    if (lastEntry && !lastEntry.endYear) lastEntry.endYear = state.year;

    const preserved = {
      chairmanName: state.chairmanName,
      electionMode: state.electionMode,
      soundEnabled: state.soundEnabled,
      ecoMode: state.ecoMode,
      season: state.season,
      year: state.year,
      trophies: [...(state.trophies || [])],
      clubHistory: state.clubHistory,
      careerClubsHistory: [...(state.careerClubsHistory || [])]
    };

    const fresh = buildNewGameState({
      mode: "takeover",
      countryId: offer.countryId,
      tierIndex: offer.tierIndex,
      clubIndex: offer.clubIndex,
      chairmanName: preserved.chairmanName,
      electionMode: preserved.electionMode
    });

    fresh.season = preserved.season;
    fresh.year = preserved.year;
    fresh.soundEnabled = preserved.soundEnabled;
    fresh.ecoMode = preserved.ecoMode;
    fresh.tutorialDone = true;
    fresh.trophies = preserved.trophies;
    fresh.clubHistory = preserved.clubHistory;
    fresh.careerClubsHistory = [
      ...preserved.careerClubsHistory,
      { clubName: offer.clubName, countryId: offer.countryId, startYear: fresh.year, endYear: null, trophies: 0 }
    ];
    fresh.pendingJobCrisis = null;
    fresh.summerCamp = null;
    fresh.u19CupSeasonDone = 0;
    fresh.lastU19CupReport = null;
    fresh.managerBriefingDoneDay = -1;
    fresh.lastManagerBriefingChoice = null;
    fresh.inbox.unshift({
      id: "job_move_" + Date.now(),
      week: 1,
      unread: true,
      kind: "news",
      title: `🏛️ Yeni Macera: ${offer.clubName} (${offer.flag} ${offer.countryName}) Başkanı Oldunuz!`,
      body: `Başkan ${fresh.chairmanName}, kariyerinizdeki ${fresh.trophies.length} kupalık tecrübeyle ${offer.clubName} yönetim koltuğuna oturdunuz. Tüm kupa koleksiyonunuz ve kariyer rekorlarınız taşındı!`
    });
    pushSocialPost(fresh, {
      handle: "@AvrupaFutbol",
      author: "Son Dakika Transfer & Yönetim",
      tag: "YENİ BAŞKAN",
      tone: "good",
      text: `FLAŞ! ${fresh.chairmanName}, ${offer.flag} ${offer.clubName} kulübünün yeni başkanı oldu! Camia büyük bir beklenti içinde! 🏛️🌍`
    });
    saveGame(fresh);
    return { ok: true, newState: fresh, msg: `🏛️ ${offer.clubName} başkanlığına resmen geçtiniz!` };
  }

  function checkChairmanJobSecurity(state) {
    ensureV12Fields(state);
    if (state.pendingJobCrisis || state.electionMode === false) return null;
    const approval = getElectionApproval(state);
    const matchesPlayed = state.clubHistory?.records?.totalMatches || 0;
    if (approval < 15 && matchesPlayed >= 6) {
      state.pendingJobCrisis = {
        reason: "sacked",
        approval,
        clubName: state.clubs[state.userClubId]?.name || "Kulüp",
        offers: generateChairmanJobOffers(state, "sacked")
      };
      saveGame(state);
      return state.pendingJobCrisis;
    }
    return null;
  }

  function resignCurrentClub(state) {
    ensureV12Fields(state);
    state.pendingJobCrisis = {
      reason: "resigned",
      approval: getElectionApproval(state),
      clubName: state.clubs[state.userClubId]?.name || "Kulüp",
      offers: generateChairmanJobOffers(state, "voluntary")
    };
    saveGame(state);
    return state.pendingJobCrisis;
  }

  /* Canlı Maç Oturumu */
  function createLiveMatchSession(state) {
    ensureValidLineup(state);
    ensureV12Fields(state);
    const matchInfo = getActiveMatchInfo(state);
    if (!matchInfo || !matchInfo.fixture) return null;

    const myFixture = matchInfo.fixture;
    const isHome = myFixture.home === state.userClubId;
    const homeClub = getClubById(state, myFixture.home);
    const awayClub = getClubById(state, myFixture.away);
    state.clubs[state.userClubId].ovr = getSquadStrength(state.squad, state.lineupIds);

    const phil = window.GAME_DATA.philosophies.find((p) => p.id === state.manager.philosophy) || window.GAME_DATA.philosophies[2];
    const school = (window.GAME_DATA.managerSchools || []).find((s) => s.id === state.manager?.schoolId) || { atkBonus: 0.5, defBonus: 0.5, staminaCost: 1.0 };
    const weather = rollMatchWeather(state, isHome, matchInfo.isFinal);
    const moraleBoost = (state.trust.squad - 62) * 0.035;
    const harmonyBoost = ((state.lockerRoomHarmony ?? 80) - 72) * 0.03;
    const bonusBoost = state.nextMatchBonus > 0 ? 1.1 : 0;
    const turfBoost = (isHome && !matchInfo.isFinal) ? ((state.stadiumUpgrades?.turf || 1) - 1) * 0.35 : 0;
    const chem = computeTeamChemistry(state);
    const chemDelta = clamp((chem.score - 68) * 0.055, -2.0, 2.0);
    const pressBoost = clamp(state.nextMatchPressBuff || 0, -1.5, 1.5);
    state.nextMatchPressBuff = 0;

    const schoolBonus = (school.atkBonus || 0) * 0.45 + (school.defBonus || 0) * 0.40;
    const mgrDelta = clamp(((state.manager?.ovr || 68) - 68) * 0.075, -1.8, 2.2);
    const philDelta = clamp(((phil.atkMod || 1.0) - 1.0) * 18, -1.5, 1.5);
    const oppClub = isHome ? awayClub : homeClub;
    const aiPlan = getAdaptiveOpponentPlan(state, oppClub);

    // Gerçekçi toplam taktik/moral/kimya etkisi: maksimum [-4.8 .. +4.8] OVR salınımı (köy takımı asla Bayern seviyesine şişmez!)
    const userMod = clamp(
      moraleBoost + harmonyBoost + bonusBoost + turfBoost + chemDelta + pressBoost + schoolBonus + mgrDelta + philDelta + (aiPlan.userSurpriseBonus || 0),
      -4.8,
      4.8
    );
    const userBaseOvr = state.clubs[state.userClubId].ovr;
    const oppBaseOvr = oppClub?.ovr || 68;
    const oppEliteMod = 1.4 + clamp((oppBaseOvr - 70) * 0.08, -1.2, 2.4) + (aiPlan.oppBonus || 0);

    const userEff = userBaseOvr + userMod;
    const oppEff = oppBaseOvr + oppEliteMod;

    const homeAdvantage = matchInfo.isFinal ? 0 : 2.0;
    const homeStrength = (isHome ? userEff : oppEff) + homeAdvantage;
    const awayStrength = isHome ? oppEff : userEff;
    const venueName = matchInfo.isFinal ? "UEFA / CONMEBOL Tarafsız Final Arena" : (homeClub?.stadiumName || "Stadyum");
    const homeNames = buildTeamLineupLabels(state, homeClub, isHome);
    const awayNames = buildTeamLineupLabels(state, awayClub, !isHome);
    const derby = isDerbyMatch(homeClub, awayClub);
    const isBigMatch = derby || matchInfo.kind === "euro" || Boolean(matchInfo.isFinal);

    const initFeed = [
      { min: 0, type: "whistle", text: `${derby ? "🔥 DERBİ GECESİ! " : ""}${weather.icon} ${weather.label} — ${matchInfo.badge} ${venueName} zemininde başladı! (Kimya %${chem.score})` }
    ];
    if (aiPlan.note) {
      initFeed.unshift({ min: 0, type: "speech", text: aiPlan.note });
    }

    return {
      matchKind: matchInfo.kind,
      subPhase: matchInfo.subPhase || null,
      roundIndex: matchInfo.roundIndex ?? 0,
      isKnockout: Boolean(matchInfo.isKnockout),
      isFinal: Boolean(matchInfo.isFinal),
      isDerby: derby,
      isBigMatch,
      weather,
      aiPlan,
      matchBadge: derby ? `🔥 DERBİ • ${matchInfo.badge}` : matchInfo.badge,
      venueName,
      isHome,
      homeClub,
      awayClub,
      homeNames,
      awayNames,
      activeLineupIds: [...state.lineupIds],
      subbedOutIds: [],
      subsUsed: 0,
      maxSubs: 5,
      userTactic: "balanced",
      baseHomeStrength: homeStrength,
      baseAwayStrength: awayStrength,
      minute: 0,
      hg: 0,
      ag: 0,
      penText: "",
      winnerId: null,
      hShots: 0, aShots: 0, hOnTarget: 0, aOnTarget: 0,
      hXg: 0, aXg: 0, hCorners: 0, aCorners: 0, hYellow: 0, aYellow: 0,
      homePoss: clamp(Math.round(50 + (homeStrength - awayStrength) * 1.35), 24, 76),
      homeStrength, awayStrength,
      possTeam: 0,
      pendingCornerTeam: null,
      pendingDecision: null,
      decisionTriggered: false,
      halftimeDone: false, halftimeSpeechApplied: false, finished: false,
      injuryOccurred: false,
      feed: initFeed,
      scorers: []
    };
  }

  function applyLiveTactic(session, tacticId) {
    if (!session) return { ok: false };
    const t = LIVE_TACTICS.find((x) => x.id === tacticId) || LIVE_TACTICS[0];
    session.userTactic = t.id;
    const uAtk = t.atkDelta;
    const oAtk = -t.defDelta;
    if (session.isHome) {
      session.homeStrength = Math.max(40, (session.baseHomeStrength || session.homeStrength) + uAtk);
      session.awayStrength = Math.max(40, (session.baseAwayStrength || session.awayStrength) + oAtk);
    } else {
      session.awayStrength = Math.max(40, (session.baseAwayStrength || session.awayStrength) + uAtk);
      session.homeStrength = Math.max(40, (session.baseHomeStrength || session.homeStrength) + oAtk);
    }
    session.homePoss = clamp(Math.round(50 + (session.homeStrength - session.awayStrength) * 1.15), 32, 68);
    session.feed.unshift({ min: session.minute, type: "speech", text: `📋 Kenardan Taktik Emir: ${t.label.toUpperCase()} (${t.desc})` });
    return { ok: true, tactic: t };
  }

  function makeLiveSubstitution(state, session, outId, inId) {
    if (!session || session.finished) return { ok: false, msg: "Maç sona erdi." };
    if ((session.subsUsed || 0) >= (session.maxSubs || 5)) {
      return { ok: false, msg: "5 oyuncu değişikliği hakkınız doldu." };
    }
    const lineIds = session.activeLineupIds || state.lineupIds;
    const outIdx = lineIds.indexOf(outId);
    if (outIdx < 0) return { ok: false, msg: "Çıkarılacak oyuncu sahada değil." };
    if (lineIds.includes(inId) || (session.subbedOutIds || []).includes(inId)) {
      return { ok: false, msg: "Bu oyuncu oyuna giremez." };
    }
    const pOut = state.squad.find((p) => p.id === outId);
    const pIn = state.squad.find((p) => p.id === inId);
    if (!pOut || !pIn || !isPlayerAvailable(pIn)) return { ok: false, msg: "Oyuncu değişikliğe uygun değil." };

    lineIds[outIdx] = inId;
    session.subbedOutIds = session.subbedOutIds || [];
    session.subbedOutIds.push(outId);
    session.subsUsed = (session.subsUsed || 0) + 1;

    // 3D Oyuncu Etiketini & Güç Katkısını Güncelle (Taze kan kondisyon bonusu!)
    const inShort = compactPlayerLabel(pIn.name);
    const userTeamIdx = session.isHome ? 0 : 1;
    const namesArr = session.isHome ? session.homeNames : session.awayNames;
    if (namesArr && outIdx < namesArr.length) namesArr[outIdx] = inShort;

    const freshBoost = 1.15 + Math.max(-1.5, (pIn.ovr - pOut.ovr) * 0.16);
    if (session.isHome) {
      session.baseHomeStrength = (session.baseHomeStrength || session.homeStrength) + freshBoost;
    } else {
      session.baseAwayStrength = (session.baseAwayStrength || session.awayStrength) + freshBoost;
    }
    applyLiveTactic(session, session.userTactic || "balanced");
    session.feed.unshift({
      min: session.minute,
      type: "speech",
      text: `🔄 Oyuncu Değişikliği (${session.subsUsed}/${session.maxSubs}): ${pOut.name} çıktı, taze kan ${pIn.name} (${pIn.ovr} OVR) oyunda!`
    });
    const subMsg = `🔄 ${pOut.name} çıktı, ${pIn.name} (${pIn.ovr} OVR) oyunda! (${session.subsUsed}/${session.maxSubs})`;
    return { ok: true, msg: subMsg, slotIdx: outIdx, roleIdx: outIdx, teamIdx: userTeamIdx, inShort, outName: pOut.name, inName: pIn.name, inPlayer: pIn, subsUsed: session.subsUsed };
  }

  function createCriticalDecision(state, session) {
    ensureTacticsDefaults(state);
    const activeIds = session.activeLineupIds || state.lineupIds;
    const activeStarters = activeIds.map((id) => state.squad.find((p) => p.id === id)).filter(Boolean);
    const penSpec = activeStarters.find((p) => p.id === state.tactics.penaltyTakerId) || activeStarters.find((p) => p.pos === "FV") || activeStarters[0];
    const cap = activeStarters.find((p) => p.id === state.tactics.captainId) || activeStarters[0];
    const fkSpec = activeStarters.find((p) => p.id === state.tactics.freekickTakerId) || activeStarters.find((p) => p.pos === "OS") || penSpec;

    const roll = Math.random();
    if (roll < 0.62) {
      // Penaltı / 80+ Kritik Frikik Kararı
      const isPen = Math.random() < 0.58;
      const candSet = [];
      [isPen ? penSpec : fkSpec, cap, [...activeStarters].filter((p) => p.pos !== "KL").sort((a, b) => b.ovr - a.ovr)[0]].forEach((p) => {
        if (p && !candSet.some((x) => x.id === p.id)) candSet.push(p);
      });
      while (candSet.length < 2 && activeStarters.length > 1) {
        const extra = activeStarters.find((p) => p.pos !== "KL" && !candSet.some((x) => x.id === p.id));
        if (!extra) break;
        candSet.push(extra);
      }
      return {
        kind: isPen ? "penalty" : "freekick",
        title: isPen ? "🎯 PENALTI KAZANDIK! TOPUN BAŞINA KİM GEÇSİN?" : "🌀 TEHLİKELİ NOKTADAN FRİKİK! VURUŞU KİM KULLANSIN?",
        body: isPen
          ? `${session.minute}. dakikada ceza sahasında düşürüldük! Stadyum nefesini tuttu; kenardan kime işaret veriyorsunuz?`
          : `${session.minute}. dakikada yay üzerinden nefis bir frikik kazandık! Vuruşu kime bırakıyorsunuz?`,
        options: candSet.map((p, i) => ({
          id: p.id,
          playerName: p.name,
          label: `${i === 0 ? "⭐ " : ""}${p.name} (${p.pos} • ${p.ovr} OVR)`,
          hint: i === 0 ? "Görevli duran top uzmanı — en yüksek isabet ihtimali" : (p.id === cap?.id ? "Takım Kaptanı — soğukkanlı liderlik" : "Yüksek şut gücü")
        }))
      };
    }

    // VAR / Hakem Tartışması
    return {
      kind: "var",
      title: "📺 KRİTİK VAR İNCELEMESİ — HAKEM EKRANA GİTTİ!",
      body: `${session.minute}. dakikada ceza sahasındaki pozisyon için stadyum ayağa kalktı! Kenardan nasıl bir tepki veriyorsunuz?`,
      options: [
        { id: "protest", label: "🔥 Sert İtiraz Et & Tribünü Ayağa Kaldır", hint: "Taraftar coşar (+2.2 baskı), hakem sarı kart gösterebilir!" },
        { id: "calm", label: "🧊 Sakin Kal & Takımı Oyunda Tut", hint: "Kart riski yok, takım konsantrasyonu +1.5 artar." }
      ]
    };
  }

  function resolveLiveMatchDecision(state, session, optIdx) {
    const dec = session?.pendingDecision;
    if (!dec) return null;
    const opt = dec.options[optIdx] || dec.options[0];
    session.pendingDecision = null;
    const userTeamIdx = session.isHome ? 0 : 1;
    const dir = userTeamIdx === 0 ? 1 : -1;
    const myShort = session.isHome ? session.homeClub.short : session.awayClub.short;

    if (dec.kind === "penalty" || dec.kind === "freekick") {
      const shooter = state.squad.find((p) => p.id === opt.id) || state.squad[0];
      const baseProb = dec.kind === "penalty" ? 0.78 : 0.38;
      const specBonus = optIdx === 0 ? 0.08 : 0;
      const ovrBonus = ((shooter?.ovr || 75) - 72) * 0.006;
      const scored = Math.random() < clamp(baseProb + specBonus + ovrBonus, 0.25, 0.90);

      if (session.isHome) { session.hShots++; session.hOnTarget++; session.hXg = +(session.hXg + (dec.kind === "penalty" ? 0.76 : 0.22)).toFixed(2); }
      else { session.aShots++; session.aOnTarget++; session.aXg = +(session.aXg + (dec.kind === "penalty" ? 0.76 : 0.22)).toFixed(2); }

      if (scored) {
        if (session.isHome) session.hg++; else session.ag++;
        if (shooter) { shooter.goals++; shooter.morale = clamp(shooter.morale + 4, 15, 99); }
        session.scorers.push({ min: session.minute, team: myShort, name: shooter?.name || opt.playerName });
        const label = dec.kind === "penalty" ? "PENALTIDAN GOOOL!" : "FRİKİKTEN HARİKA GOL!";
        session.feed.unshift({ min: session.minute, type: "goal", text: `GOOOOL! [${myShort}] ${shooter?.name || opt.playerName} ${dec.kind === "penalty" ? "penaltıyı ağlara gönderdi" : "frikikten doksana astı"}!` });
        return {
          goal: true,
          event3D: {
            type: "goal",
            setPieceKind: dec.kind,
            team: userTeamIdx,
            scorerName: shooter?.name || opt.playerName,
            shotX: dir * (dec.kind === "penalty" ? 41 : 28),
            shotZ: dec.kind === "penalty" ? 0 : randInt(-6, 6),
            goalZ: randInt(-3, 3),
            min: session.minute,
            label
          }
        };
      }
      const keeperName = session.isHome ? (session.awayNames[0] || "Kaleci") : (session.homeNames[0] || "Kaleci");
      session.feed.unshift({ min: session.minute, type: "chance", text: `[${myShort}] ${shooter?.name || opt.playerName} vurdu, ${keeperName} müthiş uzanıp çıkardı!` });
      return {
        goal: false,
        event3D: {
          type: "save",
          setPieceKind: dec.kind,
          team: userTeamIdx,
          shooterName: shooter?.name || opt.playerName,
          keeperName,
          shotX: dir * (dec.kind === "penalty" ? 41 : 28),
          shotZ: 0,
          label: dec.kind === "penalty" ? "PENALTIYI KURTARDI!" : "FRİKİĞİ ÇIKARDI!"
        }
      };
    }

    // VAR Kararı
    if (opt.id === "protest") {
      state.trust.fans = clamp(state.trust.fans + 2, 5, 100);
      if (session.isHome) session.baseHomeStrength += 1.8; else session.baseAwayStrength += 1.8;
      applyLiveTactic(session, session.userTactic);
      const gotCard = Math.random() < 0.55;
      if (gotCard) {
        if (session.isHome) session.hYellow++; else session.aYellow++;
        session.feed.unshift({ min: session.minute, type: "card", text: `🟨 VAR kararına sert itiraz sonrası kenara SARI KART çıktı, ancak tribünler müthiş ateşlendi!` });
        return { event3D: { type: "card", team: userTeamIdx, foulX: 0, foulZ: -20, label: "İTİRAZDAN SARI KART!" } };
      }
      session.feed.unshift({ min: session.minute, type: "speech", text: `🔥 Başkanın sert itirazı stadyumu ayağa kaldırdı, takımın baskısı arttı!` });
      return { event3D: { type: "attack", team: userTeamIdx, x: dir * 24, z: 0, label: "TRİBÜN BASKISI ARTTI!" } };
    }
    if (session.isHome) session.baseHomeStrength += 1.1; else session.baseAwayStrength += 1.1;
    applyLiveTactic(session, session.userTactic);
    session.feed.unshift({ min: session.minute, type: "speech", text: `🧊 Sakin kalan takım oyuna yeniden odaklandı ve kontrolü ele aldı.` });
    return { event3D: { type: "buildup", team: userTeamIdx, x: dir * 12, z: 0, label: "SOĞUKKANLI KONTROL" } };
  }

  function pickUserScorer(state, session = null) {
    const ids = session?.activeLineupIds || state.lineupIds;
    const starters = ids.map((id) => state.squad.find((p) => p.id === id)).filter(Boolean);
    const attackers = starters.filter((p) => p.pos === "FV" || p.pos === "OS");
    const chosen = pick(attackers.length ? attackers : state.squad);
    const assistPool = starters.filter((p) => p.id !== chosen.id && p.pos !== "KL");
    const assister = assistPool.length && Math.random() < 0.75 ? pick(assistPool) : null;
    return { scorer: chosen, assister };
  }

  function pickOppScorer(club, country) {
    const oppPreset = window.GAME_DATA.realRosters?.[club?.name];
    if (oppPreset?.players) {
      const att = oppPreset.players.filter((p) => p[1] === "FV" || p[1] === "OS");
      if (att.length) return pick(att)[0];
    }
    return generatePersonName(country);
  }

  function pickSessionActor(session, teamIdx, indices = [5, 6, 7, 8, 9, 10]) {
    const pool = teamIdx === 0 ? (session.homeNames || []) : (session.awayNames || []);
    if (!pool.length) return "Oyuncu";
    const idx = pick(indices);
    return pool[idx] || pool[9] || pool[0];
  }

  function stepLiveMatchMinute(state, session) {
    if (session.finished) return { event: null, event3D: null };
    session.minute += 1;
    const m = session.minute;
    const country = getCountry(state);

    if (m === 1) {
      session.possTeam = 0;
      const kicker = pickSessionActor(session, 0, [9]);
      return {
        impulse: { x: 4, z: 0, goal: false },
        event3D: { type: "kickoff", team: 0, actorName: kicker, label: "SANTRA — MAÇ BAŞLADI" }
      };
    }

    if (m === 45 && !session.halftimeDone) {
      session.halftimeDone = true;
      session.pendingCornerTeam = null;
      session.feed.unshift({ min: 45, type: "halftime", text: `İlk yarı sonucu: ${session.homeClub.short} ${session.hg} - ${session.ag} ${session.awayClub.short}` });
      return {
        halftime: true,
        impulse: { x: 0, z: 0, goal: false },
        event3D: { type: "halftime", label: "İLK YARI SONA ERDİ" }
      };
    }

    if (m === 46) {
      session.possTeam = 1;
      const kicker = pickSessionActor(session, 1, [9]);
      return {
        impulse: { x: -4, z: 0, goal: false },
        event3D: { type: "kickoff", team: 1, actorName: kicker, label: "İKİNCİ YARI BAŞLADI" }
      };
    }

    if (m >= 90) {
      session.finished = true;
      if (session.isKnockout && session.hg === session.ag) {
        const hBias = clamp(0.5 + (session.homeStrength - session.awayStrength) * 0.015, 0.34, 0.68);
        const homeWinsPen = Math.random() < hBias;
        session.winnerId = homeWinsPen ? session.homeClub.id : session.awayClub.id;
        const wP = randInt(4, 5), lP = wP - randInt(1, 2);
        session.penText = homeWinsPen ? `Pen. ${wP}-${lP}` : `Pen. ${lP}-${wP}`;
        const winName = homeWinsPen ? session.homeClub.name : session.awayClub.name;
        session.feed.unshift({
          min: 120,
          type: "goal",
          text: `SERİ PENALTILAR SONUCU (${session.penText}): ${winName} turu geçti!`
        });
      } else {
        session.winnerId = session.hg > session.ag ? session.homeClub.id : session.ag > session.hg ? session.awayClub.id : null;
        session.feed.unshift({ min: 90, type: "fulltime", text: `Maç Bitti! ${session.homeClub.name} ${session.hg} - ${session.ag} ${session.awayClub.name}` });
      }
      return {
        fulltime: true,
        impulse: { x: 0, z: 0, goal: false },
        event3D: { type: "fulltime", label: "MAÇ SONA ERDİ" }
      };
    }

    // Gerçekçi Elo-benzeri lojistik baskı eğrisi:
    // 0 fark -> %50 | +10 fark -> %74 | +20 fark -> %89 | +25 fark -> %93
    const strDiff = session.homeStrength - session.awayStrength;
    const absDiff = Math.abs(strDiff);
    const homeBias = clamp(1 / (1 + Math.exp(-strDiff / 9.2)), 0.07, 0.93);
    const userDiff = session.isHome ? strDiff : -strDiff;

    // Maç başına en fazla 1 kez interaktif kritik karar anı (zayıf köy takımına Bayern karşısında bedava penaltı yağmasın!)
    const decProb = userDiff <= -14 ? 0.015 : userDiff <= -7 ? 0.04 : 0.085;
    const guaranteedMin68 = userDiff > -10 && m === 68;
    if (!session.skipInteractive && !session.decisionTriggered && !session.pendingDecision && m >= 24 && m <= 80 && (Math.random() < decProb || guaranteedMin68)) {
      session.decisionTriggered = true;
      session.pendingDecision = createCriticalDecision(state, session);
      const uTeam = session.isHome ? 0 : 1;
      const uDir = uTeam === 0 ? 1 : -1;
      const decKind = session.pendingDecision?.kind;
      const evType = (decKind === "penalty" || decKind === "freekick") ? decKind : "attack";
      return {
        decision: session.pendingDecision,
        impulse: { x: uDir * 34, z: 0, goal: false },
        event3D: { type: evType, team: uTeam, x: uDir * 30, z: 0, label: "KRİTİK AN — KARAR VER!" }
      };
    }

    // Önceki dakikada kazanılan kornerin gerçek organizasyonu
    if (session.pendingCornerTeam !== null) {
      const cornerTeam = session.pendingCornerTeam;
      session.pendingCornerTeam = null;
      const homeAttacking = cornerTeam === 0;
      const atkDiffCorner = homeAttacking ? strDiff : -strDiff;
      const dir = homeAttacking ? 1 : -1;
      const isUserTeam = (homeAttacking && session.isHome) || (!homeAttacking && !session.isHome);
      const teamName = homeAttacking ? session.homeClub.short : session.awayClub.short;
      const desigCorner = isUserTeam ? state.squad.find((p) => p.id === state.tactics?.cornerTakerId) : null;
      const takerName = desigCorner?.name || pickSessionActor(session, cornerTeam, [6, 8, 10]);
      const targetName = pickSessionActor(session, cornerTeam, [2, 3, 9, 10]);
      const side = Math.random() < 0.5 ? 1 : -1;
      const cornerRoll = Math.random();
      const cornerGoalChance = clamp(0.15 + atkDiffCorner * 0.0042, 0.04, 0.28);

      if (cornerRoll < cornerGoalChance) {
        if (homeAttacking) { session.hg++; session.hShots++; session.hOnTarget++; session.hXg = +(session.hXg + 0.24).toFixed(2); }
        else { session.ag++; session.aShots++; session.aOnTarget++; session.aXg = +(session.aXg + 0.24).toFixed(2); }
        let scorerName = pickOppScorer(homeAttacking ? session.homeClub : session.awayClub, country);
        if (isUserTeam) {
          const { scorer } = pickUserScorer(state, session);
          scorer.goals++;
          scorer.morale = clamp(scorer.morale + 3, 15, 99);
          scorerName = scorer.name;
          if (desigCorner && desigCorner.id !== scorer.id) desigCorner.assists++;
        }
        session.scorers.push({ min: m, team: teamName, name: scorerName, assisterName: takerName !== scorerName ? takerName : "" });
        session.feed.unshift({ min: m, type: "goal", text: `GOOOOL! [${teamName}] ${takerName} kornerden ortaladı, ${scorerName} kafayla ağları sarstı!` });
        return {
          goal: true,
          impulse: { x: dir * 50, z: side * 2, goal: true },
          event3D: {
            type: "goal",
            team: cornerTeam,
            scorerName,
            assisterName: takerName,
            shotX: dir * 43,
            shotZ: side * 2,
            goalZ: side * 2.2,
            min: m,
            label: "KORNERDEN GOOOL!"
          }
        };
      } else if (cornerRoll < 0.56) {
        if (homeAttacking) { session.hShots++; session.hOnTarget++; session.hXg = +(session.hXg + 0.12).toFixed(2); }
        else { session.aShots++; session.aOnTarget++; session.aXg = +(session.aXg + 0.12).toFixed(2); }
        session.feed.unshift({ min: m, type: "chance", text: `[${teamName}] ${takerName} köşe vuruşunu kullandı, ${targetName} iyi yükseldi!` });
        return {
          impulse: { x: dir * 42, z: side * 6, goal: false },
          event3D: { type: "corner", team: cornerTeam, takerName, targetName, side, label: "KORNER ORGANİZASYONU" }
        };
      } else {
        session.feed.unshift({ min: m, type: "chance", text: `[${teamName}] korner vuruşunda savunma topu uzaklaştırdı.` });
        return {
          impulse: { x: dir * 32, z: side * 12, goal: false },
          event3D: { type: "corner", team: cornerTeam, takerName, targetName, side, label: "KORNER ORGANİZASYONU" }
        };
      }
    }

    const homeAttacking = Math.random() < homeBias;
    const atkTeam = homeAttacking ? 0 : 1;
    const atkDiff = homeAttacking ? strDiff : -strDiff;
    const dir = homeAttacking ? 1 : -1;
    const roll = Math.random();
    const shotFreq = 0.165 + clamp(absDiff * 0.0022, 0, 0.06);

    if (roll < shotFreq) {
      const shotQuality = 0.065 + Math.random() * 0.24 + atkDiff * 0.0062;
      const xg = clamp(shotQuality, 0.025, 0.56);
      if (homeAttacking) { session.hShots++; session.hXg = +(session.hXg + xg).toFixed(2); }
      else { session.aShots++; session.aXg = +(session.aXg + xg).toFixed(2); }

      const isUserTeam = (homeAttacking && session.isHome) || (!homeAttacking && !session.isHome);
      const teamName = homeAttacking ? session.homeClub.short : session.awayClub.short;
      const atkClub = homeAttacking ? session.homeClub : session.awayClub;
      const shooterName = isUserTeam ? pickUserScorer(state, session).scorer.name : pickOppScorer(atkClub, country);
      const keeperName = homeAttacking ? (session.awayNames[0] || "Kaleci") : (session.homeNames[0] || "Kaleci");

      const finishMult = clamp(0.42 + atkDiff * 0.0085, 0.14, 0.64);
      const goalProb = clamp(xg * finishMult, 0.012, 0.34);
      if (Math.random() < goalProb) {
        if (homeAttacking) { session.hg++; session.hOnTarget++; } else { session.ag++; session.aOnTarget++; }
        let scorerName = shooterName;
        let assistText = "";
        let assisterName = "";
        if (isUserTeam) {
          const { scorer, assister } = pickUserScorer(state, session);
          scorer.goals++;
          scorer.morale = clamp(scorer.morale + 3, 15, 99);
          scorerName = scorer.name;
          if (assister) {
            assister.assists++;
            assisterName = assister.name;
            assistText = ` (Asist: ${assister.name})`;
          }
        }
        session.scorers.push({ min: m, team: teamName, name: scorerName, assisterName });
        session.feed.unshift({ min: m, type: "goal", text: `GOOOOL! [${teamName}] ${scorerName} ağları havalandırdı!${assistText}` });
        session.possTeam = 1 - atkTeam;
        return {
          goal: true,
          impulse: { x: dir * 48, z: randInt(-4, 4), goal: true },
          event3D: {
            type: "goal",
            team: atkTeam,
            scorerName,
            assisterName,
            shotX: dir * randInt(32, 43),
            shotZ: randInt(-10, 10),
            goalZ: randInt(-3, 3),
            min: m,
            label: "GOOOOL!"
          }
        };
      } else if (Math.random() < 0.56) {
        if (homeAttacking) session.hOnTarget++; else session.aOnTarget++;
        const cornerAfter = Math.random() < 0.46;
        if (cornerAfter) {
          if (homeAttacking) session.hCorners++; else session.aCorners++;
          session.pendingCornerTeam = atkTeam;
          session.feed.unshift({ min: m, type: "chance", text: `[${teamName}] ${shooterName} sert şut çıkardı, ${keeperName} kornere çeldi!` });
        } else {
          session.feed.unshift({ min: m, type: "chance", text: `[${teamName}] ${shooterName} ceza sahasından vurdu, ${keeperName} kurtardı!` });
        }
        return {
          impulse: { x: dir * 44, z: randInt(-8, 8), goal: false },
          event3D: {
            type: "save",
            team: atkTeam,
            shooterName,
            keeperName,
            shotX: dir * randInt(34, 43),
            shotZ: randInt(-6, 6),
            cornerAfter,
            label: cornerAfter ? "KURTARIŞ — KORNER!" : "KALECİ KURTARDI!"
          }
        };
      } else if (Math.random() < 0.30) {
        session.feed.unshift({ min: m, type: "chance", text: `[${teamName}] ${shooterName} çok sert vurdu, top DİREKTEN DÖNDÜ!` });
        return {
          impulse: { x: dir * 50, z: randInt(-4, 4), goal: false },
          event3D: {
            type: "post",
            team: atkTeam,
            shooterName,
            shotX: dir * 36,
            shotZ: randInt(-8, 8),
            label: "DİREKTEN DÖNDÜ!"
          }
        };
      }
    } else if (roll < 0.193) {
      const teamName = homeAttacking ? session.homeClub.short : session.awayClub.short;
      const isUserFk = (homeAttacking && session.isHome) || (!homeAttacking && !session.isHome);
      const desigFk = isUserFk ? state.squad.find((p) => p.id === state.tactics?.freekickTakerId) : null;
      const takerName = desigFk?.name || pickSessionActor(session, atkTeam, [5, 6, 8, 9, 10]);
      const fkX = dir * randInt(23, 33);
      const fkZ = randInt(-14, 14);
      session.feed.unshift({ min: m, type: "chance", text: `[${teamName}] tehlikeli noktadan serbest vuruş kazandı — topun başında ${takerName}.` });
      return {
        impulse: { x: dir * 40, z: fkZ * 0.4, goal: false },
        event3D: {
          type: "freekick",
          team: atkTeam,
          takerName,
          fkX,
          fkZ,
          label: "TEHLİKELİ SERBEST VURUŞ"
        }
      };
    } else if (roll < 0.218) {
      const homeCard = Math.random() < 0.5;
      if (homeCard) session.hYellow++; else session.aYellow++;
      const cardTeam = homeCard ? 0 : 1;
      const userGotCard = (homeCard && session.isHome) || (!homeCard && !session.isHome);
      let bookedName = pickSessionActor(session, cardTeam, [1, 2, 3, 4, 5, 6]);
      if (userGotCard) {
        const activeIds = session.activeLineupIds || state.lineupIds;
        const starters = activeIds.map((id) => state.squad.find((p) => p.id === id)).filter((p) => p && p.pos !== "KL");
        if (starters.length) {
          const booked = pick(starters);
          bookedName = booked.name;
          booked.yellowCards = (booked.yellowCards || 0) + 1;
          let suspNote = "";
          if (booked.yellowCards % 4 === 0) {
            booked.suspendedMatches = (booked.suspendedMatches || 0) + 1;
            suspNote = " (Sarı kart sınırına ulaştı — cezalı!)";
          }
          session.feed.unshift({ min: m, type: "card", text: `🟨 ${booked.name} sarı kart gördü.${suspNote}` });
        }
      } else {
        session.feed.unshift({ min: m, type: "card", text: `🟨 [${homeCard ? session.homeClub.short : session.awayClub.short}] ${bookedName} sarı kart gördü.` });
      }
      return {
        impulse: { x: randInt(-24, 24), z: randInt(-16, 16), goal: false },
        event3D: {
          type: "card",
          team: cardTeam,
          playerName: bookedName,
          foulX: randInt(-28, 28),
          foulZ: randInt(-20, 20),
          label: "SARI KART"
        }
      };
    } else if (!session.injuryOccurred && roll > 0.9965) {
      const activeIds = session.activeLineupIds || state.lineupIds;
      const starters = activeIds.map((id) => state.squad.find((p) => p.id === id)).filter((p) => p && p.pos !== "KL");
      if (starters.length) {
        session.injuryOccurred = true;
        const hurt = pick(starters);
        const docOvr = state.staff?.headDoctor?.ovr || 60;
        const medLv = state.stadiumUpgrades?.medical || 1;
        const rawWks = randInt(2, 5);
        const reduced = Math.max(1, Math.round(rawWks * (1 - (docOvr - 50) * 0.006 - (medLv - 1) * 0.07)));
        hurt.injuryWeeks = reduced;
        session.feed.unshift({ min: m, type: "card", text: `Talihsiz an! ${hurt.name} sakatlanarak kenara geldi (${reduced} hafta yok).` });
        return {
          impulse: { x: randInt(-20, 20), z: randInt(-14, 14), goal: false },
          event3D: {
            type: "injury",
            team: session.isHome ? 0 : 1,
            playerName: hurt.name,
            foulX: randInt(-24, 24),
            foulZ: randInt(-18, 18),
            label: "SAĞLIK EKİBİ SAHADA"
          }
        };
      }
    }

    if (Math.random() < 0.28) session.possTeam = Math.random() < homeBias ? 0 : 1;
    const pDir = session.possTeam === 0 ? 1 : -1;
    const bx = pDir * randInt(4, 34);
    const bz = randInt(-22, 22);
    const actorName = pickSessionActor(session, session.possTeam, [4, 5, 6, 7, 8, 9, 10]);
    return {
      impulse: { x: bx, z: bz, goal: false },
      event3D: {
        type: Math.abs(bx) > 22 ? "attack" : "buildup",
        team: session.possTeam,
        actorName,
        x: bx,
        z: bz
      }
    };
  }

  function applyHalftimeSpeech(state, session, mode) {
    if (session.halftimeSpeechApplied) return "";
    session.halftimeSpeechApplied = true;
    const isHome = session.isHome;
    if (mode === "fire") {
      if (isHome) session.homeStrength += 1.5; else session.awayStrength += 1.5;
      session.feed.unshift({ min: 45, type: "chairman", text: "🔥 Başkan devre arasında takımı ateşledi!" });
      return "Takım ateşlendi!";
    }
    if (mode === "calm") {
      if (isHome) session.homeStrength += 1.0; else session.awayStrength += 1.0;
      session.feed.unshift({ min: 45, type: "chairman", text: "🧠 Başkan takıma taktik sakinlik aşıladı." });
      return "Takım sakinleştirildi.";
    }
    if (mode === "bonus") {
      const amt = getMatchBonusAmount(state);
      state.nextMatchBonus += amt;
      if (isHome) session.homeStrength += 2.0; else session.awayStrength += 2.0;
      session.feed.unshift({ min: 45, type: "chairman", text: `💶 Başkan +${formatEuro(amt)} ek galibiyet primi açıkladı!` });
      return `+${formatEuro(amt)} prim sözü verildi!`;
    }
    return "Söz teknik direktöre bırakıldı.";
  }

  /* Issue #7: Maç öncesi veya 3D canlı maç ortasından doğrudan maç sonuna gerçekçi hızlı simülasyon */
  function simulateMatchToResult(state, existingSession = null) {
    const session = existingSession || createLiveMatchSession(state);
    if (!session) return { ok: false, msg: "Bugün oynanacak maç bulunmuyor." };
    session.skipInteractive = true;
    if (session.pendingDecision) {
      resolveLiveMatchDecision(state, session, 0);
    }
    let guard = 0;
    while (!session.finished && guard < 150) {
      guard++;
      const stepRes = stepLiveMatchMinute(state, session);
      if (stepRes?.decision && session.pendingDecision) {
        resolveLiveMatchDecision(state, session, 0);
      }
      if (stepRes?.halftime && !session.halftimeSpeechApplied) {
        session.halftimeSpeechApplied = true;
      }
    }
    const summary = finalizeWeekAfterMatch(state, session);
    return { ok: true, session, summary };
  }

  /* ========================================================================
     ULUSAL KUPA VE 36 TAKIMLI AVRUPA KUPASI TUR İLERLETİCİLERİ
     ======================================================================== */
  function advanceNationalCupRound(state, rIdx, userSession = null) {
    const nc = state.nationalCup;
    if (!nc) return { prizeEarned: 0, note: "" };
    const round = nc.rounds[rIdx];
    if (!round || round.completed) return { prizeEarned: 0, note: "" };

    let prizeEarned = 0;
    let note = "";
    const winners = [];

    round.matches.forEach((m) => {
      if (!m.played) {
        if (userSession && (m.home === state.userClubId || m.away === state.userClubId)) {
          m.hg = userSession.hg;
          m.ag = userSession.ag;
          m.penText = userSession.penText || "";
          m.winnerId = userSession.winnerId || (m.hg >= m.ag ? m.home : m.away);
          m.played = true;
        } else {
          const res = simKnockoutMatch(getClubById(state, m.home), getClubById(state, m.away));
          m.hg = res.hg; m.ag = res.ag; m.penText = res.penText; m.winnerId = res.winnerId;
          m.played = true;
        }
      }
      winners.push(m.winnerId);

      if (m.home === state.userClubId || m.away === state.userClubId) {
        if (m.winnerId === state.userClubId) {
          prizeEarned = round.winBonus;
          if (round.isFinal) {
            nc.winnerId = state.userClubId;
            state.trophies.push({ season: state.season, year: state.year, title: `${nc.name} Şampiyonluğu` });
            state.trust.fans = clamp(state.trust.fans + 14, 5, 100);
            note = `🏆 ŞAMPİYON! ${nc.name} kupasını müzemize götürdük (+${formatEuro(prizeEarned)} & UEFA Avrupa Ligi Bileti)!`;
          } else {
            note = `✅ ${nc.name} ${round.name} geçildi! (+${formatEuro(prizeEarned)} tur primi)`;
          }
        } else {
          nc.userEliminated = true;
          note = `❌ ${nc.name} ${round.name} etabında turnuvaya veda ettik.`;
        }
      }
    });

    round.completed = true;
    if (round.isFinal && !nc.winnerId && winners[0]) {
      nc.winnerId = winners[0];
    } else if (rIdx + 1 < nc.rounds.length) {
      nc.currentRound = rIdx + 1;
      nc.rounds[rIdx + 1].matches = pairKnockoutMatches(winners);
    }

    return { prizeEarned, note };
  }

  function advanceEuroCupStep(state, subPhase, rIdx, userSession = null) {
    const ec = state.euroCup;
    if (!ec || ec.phase === "finished") return { prizeEarned: 0, note: "" };
    const meta = window.GAME_DATA.euroCompetitions[ec.compId];
    let prizeEarned = 0;
    let note = "";

    if (subPhase === "group") {
      const matches = ec.groupFixtures[rIdx];
      if (!matches) return { prizeEarned: 0, note: "" };
      matches.forEach((m) => {
        if (m.played) return;
        if (userSession && (m.home === state.userClubId || m.away === state.userClubId)) {
          m.hg = userSession.hg; m.ag = userSession.ag; m.played = true;
          const myG = userSession.isHome ? m.hg : m.ag;
          const opG = userSession.isHome ? m.ag : m.hg;
          if (myG > opG) { prizeEarned = meta.winBonus; note = `🌍 UEFA Galibiyet Primi: +${formatEuro(prizeEarned)}`; }
          else if (myG === opG) { prizeEarned = meta.drawBonus; note = `🌍 UEFA Beraberlik Primi: +${formatEuro(prizeEarned)}`; }
          else { note = `${ec.name} lig aşaması maçından puansız ayrıldık.`; }
        } else {
          const res = simQuickMatch(getClubById(state, m.home), getClubById(state, m.away));
          m.hg = res.hg; m.ag = res.ag; m.played = true;
        }
        applyResultToStandings(ec, m.home, m.away, m.hg, m.ag);
      });

      // Son Lig Aşaması Maçı Tamamlandıysa (8. veya 6. Maç): 1-8 Doğrudan Son 16, 9-24 Play-Off, 25-36 Veda!
      if (rIdx >= ec.groupFixtures.length - 1) {
        const sorted = sortAnyStandings(ec.standings, state);
        ec.top8Ids = sorted.slice(0, 8).map((r) => r.clubId);
        const playoff16 = sorted.slice(8, 24).map((r) => r.clubId);
        const userRank = sorted.findIndex((r) => r.clubId === state.userClubId) + 1;

        ec.phase = "knockout";
        ec.koRounds[0].matches = pairSeededPlayoffMatches(playoff16);

        if (userRank >= 1 && userRank <= 8) {
          const directBonus = meta.r16Bonus || 550000;
          prizeEarned += directBonus;
          ec.userStatus = `Son 16 Turu (Lig #${userRank})`;
          note += ` 🌟 36 takımlı ligi ${userRank}. bitirerek Play-Off oynamadan DOĞRUDAN SON 16 TURUNA yükseldik (+${formatEuro(directBonus)})!`;
          state.inbox.unshift({
            id: "eu_top8_" + Date.now(), week: state.week, unread: true, kind: "news",
            title: `${ec.icon} İlk 8 Zaferi: Doğrudan Son 16 Turundayız!`,
            body: `36 takımlı ${ec.name} lig aşamasını ${userRank}. sırada bitirdik! Play-Off turunu bay geçerek doğrudan Son 16'ya kaldık.`
          });
        } else if (userRank >= 9 && userRank <= 24) {
          ec.userStatus = `Play-Off Turu (Lig #${userRank})`;
          note += ` ⚔️ 36 takımlı ligi ${userRank}. sırada tamamlayarak Eleme Play-Off Turuna yükseldik!`;
          state.inbox.unshift({
            id: "eu_po_" + Date.now(), week: state.week, unread: true, kind: "news",
            title: `${ec.icon} Avrupa'da Play-Off Heyecanı (#${userRank})`,
            body: `${ec.name} lig etabını ${userRank}. bitirerek 9–24. sıra Eleme Play-Off biletini aldık! Kazanan Son 16'ya adını yazdıracak.`
          });
        } else {
          ec.userStatus = `Ligde Elendi (#${userRank}/36)`;
          note += ` (36 takımlı ligi ${userRank}. sırada bitirerek ilk 24 dışında kaldık ve Avrupa'ya veda ettik.)`;
        }
      }
      return { prizeEarned, note };
    }

    // Knockout Phase (0: Play-Off, 1: Son 16, 2: ÇF, 3: YF, 4: Final)
    const ko = ec.koRounds[rIdx];
    if (!ko || ko.completed) return { prizeEarned: 0, note: "" };
    const winners = [];

    ko.matches.forEach((m) => {
      if (!m.played) {
        if (userSession && (m.home === state.userClubId || m.away === state.userClubId)) {
          m.hg = userSession.hg; m.ag = userSession.ag;
          m.penText = userSession.penText || "";
          m.winnerId = userSession.winnerId || (m.hg >= m.ag ? m.home : m.away);
          m.played = true;
        } else {
          const res = simKnockoutMatch(getClubById(state, m.home), getClubById(state, m.away));
          m.hg = res.hg; m.ag = res.ag; m.penText = res.penText; m.winnerId = res.winnerId;
          m.played = true;
        }
      }
      winners.push(m.winnerId);

      if (m.home === state.userClubId || m.away === state.userClubId) {
        if (m.winnerId === state.userClubId) {
          prizeEarned = ko.bonus;
          if (ko.isFinal) {
            ec.winnerId = state.userClubId;
            ec.phase = "finished";
            ec.userStatus = "🏆 ŞAMPİYON!";
            state.trophies.push({ season: state.season, year: state.year, title: `${ec.name} Şampiyonluğu` });
            state.trust.fans = 100;
            state.trust.media = clamp(state.trust.media + 18, 5, 100);
            note = `🌟 AVRUPA KRALI! ${ec.name} KUPASINI MÜZEMİZE GÖTÜRDÜK! (+${formatEuro(prizeEarned)})`;
          } else {
            ec.userStatus = ec.koRounds[rIdx + 1]?.name || "Final";
            note = `🔥 ${ko.name} geçildi! (+${formatEuro(prizeEarned)} UEFA tur ödülü)`;
          }
        } else {
          ec.userStatus = `${ko.name} Elendi`;
          note = `${ec.name} ${ko.name} etabında Avrupa'ya veda ettik.`;
        }
      }
    });

    ko.completed = true;
    if (ko.isFinal) {
      if (!ec.winnerId && winners[0]) ec.winnerId = winners[0];
      ec.phase = "finished";
    } else if (rIdx === 0 && ec.koRounds[1]) {
      // Play-Off kazanan 8 takım, Lig Aşamasının İlk 8 takımıyla Son 16'da eşleşir!
      ec.koRounds[1].matches = pairRoundOf16WithSeeds(ec.top8Ids || [], winners);
      const myR16 = ec.koRounds[1].matches.find((m) => m.home === state.userClubId || m.away === state.userClubId);
      if (myR16 && (ec.top8Ids || []).includes(state.userClubId)) {
        const oppId = myR16.home === state.userClubId ? myR16.away : myR16.home;
        const oppClub = getClubById(state, oppId);
        state.inbox.unshift({
          id: "eu_r16_draw_" + Date.now(),
          week: state.week,
          unread: true,
          kind: "news",
          title: `${ec.icon} Son 16 Kurası Çekildi: Rakip ${oppClub?.name || "Belli Oldu"}!`,
          body: `Play-Off turu tamamlandı ve ${ec.name} Son 16 Turundaki rakibimiz ${oppClub?.name || ""} oldu!`
        });
      }
    } else if (rIdx + 1 < ec.koRounds.length) {
      ec.koRounds[rIdx + 1].matches = pairKnockoutMatches(winners);
    }
    return { prizeEarned, note };
  }

  function simBackgroundMatchesForDay(state, dayNum) {
    // 1) Tüm lig kademelerinde bugün oynanan yapay zeka maçları
    (state.divisions || []).forEach((div) => {
      if (!div.roundDays) div.roundDays = computeLeagueRoundDays(div.fixtures.length);
      const rIdx = div.roundDays.indexOf(dayNum);
      if (rIdx === -1 || !div.fixtures[rIdx]) return;
      div.fixtures[rIdx].forEach((m) => {
        if (m.played) return;
        if (m.home === state.userClubId || m.away === state.userClubId) return;
        const res = simQuickMatch(state.clubs[m.home], state.clubs[m.away]);
        m.hg = res.hg; m.ag = res.ag; m.played = true;
        applyResultToStandings(div, m.home, m.away, m.hg, m.ag);
      });
    });

    // 2) Ulusal Kupa (kullanıcı elendiyse veya maçı tamamlandıysa)
    const nc = state.nationalCup;
    if (nc && !nc.winnerId) {
      const r = nc.rounds.find((rd) => rd.day === dayNum && !rd.completed);
      if (r && !r.matches.some((m) => !m.played && (m.home === state.userClubId || m.away === state.userClubId))) {
        advanceNationalCupRound(state, r.index, null);
      }
    }

    // 3) 36 Takımlı UEFA Kupası (kullanıcı kupada yoksa veya o turda maçı yoksa)
    const ec = state.euroCup;
    if (ec && ec.phase !== "finished") {
      if (ec.phase === "group" && ec.groupDays) {
        const gIdx = ec.groupDays.indexOf(dayNum);
        if (gIdx !== -1 && ec.groupFixtures[gIdx] && !ec.groupFixtures[gIdx].some((m) => !m.played && (m.home === state.userClubId || m.away === state.userClubId))) {
          advanceEuroCupStep(state, "group", gIdx, null);
        }
      }
      if (ec.phase === "knockout") {
        const ko = ec.koRounds.find((rd) => rd.day === dayNum && !rd.completed);
        if (ko && !ko.matches.some((m) => !m.played && (m.home === state.userClubId || m.away === state.userClubId))) {
          advanceEuroCupStep(state, "knockout", ko.index, null);
        }
      }
    }
  }

  function syncCurrentLeagueWeek(state) {
    const userDiv = getUserDivision(state);
    if (!userDiv) return;
    if (!userDiv.roundDays) userDiv.roundDays = computeLeagueRoundDays(userDiv.fixtures.length);
    const total = userDiv.fixtures.length || 1;
    let nextUnplayed = userDiv.fixtures.findIndex((rnd) => rnd.some((m) => !m.played && (m.home === state.userClubId || m.away === state.userClubId)));
    if (nextUnplayed === -1) nextUnplayed = total - 1;
    state.week = clamp(nextUnplayed + 1, 1, total);
  }

  /* Her 7 takvim gününde bir (Haftalık Mali & Gelişim Döngüsü) */
  function runWeeklyBaselineSettlement(state) {
    const isPreSeason = (state.dayOfSeason || 1) < LEAGUE_START_DAY;
    const userDiv = getUserDivision(state);
    const userClub = state.clubs[state.userClubId];

    // Sakatlık, U19 Akademi ve Scout ilerlemesi (7 günde 1 hafta)
    state.squad.forEach((p) => {
      if ((p.injuryWeeks || 0) > 0) p.injuryWeeks -= 1;
    });

    const youthHeadOvr = state.staff?.youthHead?.ovr || 60;
    const acadLv = state.stadiumUpgrades?.academyPitch || 1;
    const mSchool = (window.GAME_DATA.managerSchools || []).find((s) => s.id === state.manager?.schoolId) || { youthGrowthBonus: 1.0 };
    const youthSkillMult = 1 + getChairmanSkillBonus(state, "youthSpeed");
    const totalYouthMult = (mSchool.youthGrowthBonus || 1.0) * youthSkillMult;
    (state.youthAcademy || []).forEach((y) => {
      y.progress = (y.progress || 0) + Math.round((5 + Math.round((youthHeadOvr - 55) * 0.14) + acadLv * 2) * totalYouthMult);
      if (y.progress >= 100 && y.ovr < y.pot) {
        y.progress -= 100;
        y.ovr += 1;
      }
    });

    if ((state.merchBoostWeeks || 0) > 0) state.merchBoostWeeks -= 1;

    if (state.scoutMission) {
      state.scoutMission.weeksLeft -= 1;
      if (state.scoutMission.weeksLeft <= 0) {
        completeScoutMission(state);
      }
    }

    const kitSp = window.GAME_DATA.sponsors.find((s) => s.id === state.sponsorId) || window.GAME_DATA.sponsors[0];
    const stSp = (window.GAME_DATA.stadiumNamingSponsors || []).find((s) => s.id === state.stadiumSponsorId) || { weeklyPay: 0 };
    const appSp = (window.GAME_DATA.apparelSponsors || []).find((s) => s.id === state.apparelSponsorId) || { weeklyBase: 0, merchMult: 1.0 };
    const stUpg = state.stadiumUpgrades || { stands: 1, roof: 1, vip: 1, turf: 1, plaza: 1, academyPitch: 1, medical: 1 };

    // Lig dönemindeki takvim haftası sayısı lig hafta sayısından fazladır; toplam sezon bilançosu dengeli kalsın
    const leagueCalWeeks = (SEASON_TOTAL_DAYS - LEAGUE_START_DAY) / 7;
    const seasonScale = clamp((userDiv.fixtures.length || 34) / leagueCalWeeks, 0.6, 1);
    const rate = isPreSeason ? 0.38 : seasonScale;
    const revSkillMult = 1 + getChairmanSkillBonus(state, "revBoost");
    const tvIncome = Math.round(userDiv.baseTv * (isPreSeason ? 0.42 : seasonScale));
    const sponsorBase = Math.round((kitSp.weeklyBase + stSp.weeklyPay + appSp.weeklyBase) * rate * revSkillMult);
    const merchIncome = Math.round(calcWeeklyMerchIncome(state, appSp) * rate);
    const venturesIncome = Math.round(getVenturesWeeklyIncome(state) * revSkillMult);
    const dividendIncome = stepStockMarket(state);

    const partnerUpkeep = state.partnerClub ? Math.round((state.partnerClub.weeklyUpkeep || 0) * rate) : 0;
    const rawCosts = estimateWeeklyWages(state);
    const totalOutflow = isPreSeason
      ? Math.round((rawCosts.playerWages + rawCosts.staffWages + rawCosts.upkeep) * 0.38) + rawCosts.debtPay + rawCosts.installmentsPay + partnerUpkeep
      : Math.round((rawCosts.playerWages + rawCosts.staffWages + rawCosts.upkeep) * seasonScale) + rawCosts.debtPay + rawCosts.installmentsPay + partnerUpkeep;

    const netWeekly = tvIncome + sponsorBase + merchIncome + venturesIncome + dividendIncome - totalOutflow;
    state.cash += netWeekly;

    if (state.debt > 0 && state.weeklyDebtPayment > 0) {
      state.debt = Math.max(0, state.debt - Math.round(state.weeklyDebtPayment * 0.82));
      if (state.debt === 0) state.weeklyDebtPayment = 0;
    }
    if ((state.transferInstallments || []).length > 0) {
      state.transferInstallments.forEach((it) => { it.weeksLeft -= 1; });
      state.transferInstallments = state.transferInstallments.filter((it) => it.weeksLeft > 0);
    }

    const cal = getCalendarDate(state);
    state.financeLog.unshift({
      week: state.week,
      title: `${cal.shortDate} • ${isPreSeason ? "Yaz Kampı Haftalık Bilanço" : "Haftalık Kulüp Bilançosu"}`,
      amount: netWeekly
    });
    state.financeLog = state.financeLog.slice(0, 20);

    return { netWeekly, venturesIncome, dividendIncome };
  }

  function checkPlayerGoalBonuses(state, wonTitle = false) {
    state.squad.forEach((p) => {
      if (p.perfBonus > 0 && !p.perfBonusPaid && (p.goals >= 12 || wonTitle)) {
        p.perfBonusPaid = true;
        state.cash -= p.perfBonus;
        state.financeLog.unshift({
          week: state.week,
          title: `Sözleşme Performans Bonusu: ${p.name}`,
          amount: -p.perfBonus
        });
      }
    });
  }

  /* ========================================================================
     GÜNLÜK TAKVİM MOTORU (GÜN 1, GÜN 2... & TRANSFER SEZONU GEÇİŞLERİ)
     ======================================================================== */
  function stepOneDay(state, opts = {}) {
    if (state.dayOfSeason == null) state.dayOfSeason = 1;

    if (!opts.skipMatchBlock) {
      const blocker = getDayAdvanceBlocker(state);
      if (blocker.blocked) {
        return {
          ok: false,
          blockedByMatch: blocker.code === "matchday",
          blocker,
          msg: `${blocker.title} — ${blocker.detail}`
        };
      }
    }

    // Bugünün arka plan maçlarını tamamla
    simBackgroundMatchesForDay(state, state.dayOfSeason);

    // 31 Mayıs (Gün 335) tamamlandıysa Sezon Sonu Devri -> Yeni Sezon 1 Temmuz (Gün 1)!
    if (state.dayOfSeason >= SEASON_TOTAL_DAYS) {
      const seasonSummary = processEndOfSeason(state);
      saveGame(state);
      return {
        ok: true,
        cal: getCalendarDate(state),
        winStatus: getTransferWindowStatus(state),
        gotOffer: false,
        hasMatchToday: Boolean(getActiveMatchInfo(state)),
        isDeadlineDay: false,
        hasEvent: Boolean(state.pendingEvent),
        seasonSummary
      };
    }

    const prevWin = getTransferWindowStatus(state);
    state.dayOfSeason += 1;
    syncCurrentLeagueWeek(state);
    tickSponsorContractsDaily(state);

    const cal = getCalendarDate(state);
    const winStatus = getTransferWindowStatus(state);

    // Günlük kondisyon yenilenmesi
    const medLv = state.stadiumUpgrades?.medical || 1;
    const docOvr = state.staff?.headDoctor?.ovr || 60;
    const dailyRecov = 3 + Math.floor((medLv + (docOvr - 55) * 0.05) * 0.4);
    state.squad.forEach((p) => {
      if ((p.injuryWeeks || 0) <= 0) {
        p.stamina = clamp((p.stamina ?? 92) + dailyRecov, 40, 100);
      }
    });

    // Her 7 takvim gününde bir haftalık mali & gelişim döngüsü
    if (state.dayOfSeason % 7 === 0) {
      runWeeklyBaselineSettlement(state);
    }

    // Transfer Sezonu Açılış / Son Gün / Kapanış Bildirimleri
    if (state.dayOfSeason === LEAGUE_START_DAY) {
      state.inbox.unshift({
        id: "lg_kickoff_" + state.season,
        week: 1,
        unread: true,
        kind: "news",
        title: `${cal.fullDate} — Resmi Lig Sezonu Başlıyor`,
        body: `Sezon öncesi hazırlık kampı tamamlandı ve lig fikstürü resmen açılıyor. Yaz transfer tescil dönemi 1 Eylül gece yarısına kadar açık kalacak.`
      });
    } else if (winStatus.isDeadline) {
      state.inbox.unshift({
        id: "dd_" + state.season + "_" + state.dayOfSeason,
        week: state.week,
        unread: true,
        kind: "transfer",
        title: `${cal.fullDate} — Transfer Tescil Döneminin Son Günü`,
        body: `Bu gece 23:59 itibarıyla ${winStatus.windowType === "summer" ? "Yaz" : "Kış Ara"} Transfer Dönemi sona eriyor. Eksik mevkilerdeki görüşmeleri bugün sonuçlandırmalısınız.`
      });
    } else if (prevWin.isOpen && !winStatus.isOpen) {
      state.incomingOffers = [];
      state.inbox.unshift({
        id: "win_closed_" + state.season + "_" + state.dayOfSeason,
        week: state.week,
        unread: true,
        kind: "news",
        title: `${cal.fullDate} — Transfer Dönemi Resmen Kapandı`,
        body: `Federasyon tescil penceresi kapandı. ${winStatus.detail}. Bu tarihe kadar kulüpler yeni oyuncu tescili gerçekleştiremeyecek.`
      });
    } else if (!prevWin.isOpen && winStatus.isOpen) {
      state.inbox.unshift({
        id: "win_open_" + state.season + "_" + state.dayOfSeason,
        week: state.week,
        unread: true,
        kind: "transfer",
        title: `${cal.fullDate} — Kış (Ara) Transfer Dönemi Açıldı`,
        body: `Ara transfer tescil dönemi 4 Ocak – 4 Şubat tarihleri arasında açık kalacak. İzleme listenizdeki hedefler için kulüp görüşmelerini başlatabilirsiniz.`
      });
    }

    // EVO-004: Sezon Ortası Akademi Gençlik Kupası (U19) Mini Turnuvası (Kilitlemeyen Otomatik Bildirim)
    if (state.dayOfSeason >= 185 && (state.u19CupSeasonDone || 0) < state.season) {
      simulateU19YouthCup(state);
    }

    // Açık Transfer Döneminde Canlı Günlük Piyasa Hareketliliği
    let gotOffer = false;
    if (winStatus.isOpen) {
      simulateWeeklyWorldTransfers(state);
      gotOffer = processWeeklyTransferOffers(state, true);
    }

    // Gazete baskısı (3 günde bir veya Son Gün / Pencere geçişlerinde)
    if (state.dayOfSeason % 3 === 0 || winStatus.isDeadline || prevWin.isOpen !== winStatus.isOpen) {
      buildWeeklyNewspaper(state, null);
    }

    // Çözülmeden Yeni Güne Geçilmesine Engel Olan Yönetim Kurulu / Başkanlık Olayları
    if (!state.pendingEvent && !opts.suppressRandomEvent) {
      const daysSinceLastEv = state.dayOfSeason - (state.lastEventDay || -10);
      if (state.dayOfSeason === 2) {
        const clubName = state.clubs[state.userClubId]?.name || "Kulübümüz";
        state.pendingEvent = {
          id: `board_kickoff_${state.season}`,
          title: `${cal.seasonLabel} Sezonu Yönetim Kurulu Strateji Toplantısı`,
          body: `${clubName} Yönetim Kurulu yeni sezon öncesi öncelikli stratejiyi belirlemek için kararınızı bekliyor. Seçiminiz sezon başı mali ve sportif yönelimimizi belirleyecek.`,
          choices: [
            { label: "Transfer & Kadro Yatırımı Önceliği (+150.000 € Yönetici Katkısı)", hint: "Transfer bütçesine katkı, taraftar beklentisi yükselir", effect: { fans: 5, squad: 4, media: 3, cash: 150000, msg: "Yönetim kurulu transfer hamleleri için ek kaynak ayırdı." } },
            { label: "Sıkı Mali Disiplin & Altyapı Vizyonu", hint: "Medya +6, UEFA FFP itibarı güçlenir, U19 morali artar", effect: { fans: 1, squad: 3, media: 6, cash: 40000, msg: "Sürdürülebilir mali disiplin vizyonu kuruldan tam onay aldı." } },
            { label: "Taraftar & Tribün Seferberliği (-20.000 €)", hint: "Taraftar güveni +9, kombine ilgisi zirveye çıkar", effect: { fans: 9, squad: 2, media: 3, cash: -20000, msg: "Sezon açılış kampanyası camiada büyük heyecan yarattı." } }
          ]
        };
        state.lastEventDay = state.dayOfSeason;
      } else if (daysSinceLastEv >= 3 && Math.random() < 0.17) {
        state.pendingEvent = pickDynamicEvent(state);
        state.lastEventDay = state.dayOfSeason;
      }
    }

    ensureValidLineup(state);
    if (!opts.deferSave) saveGame(state);

    return {
      ok: true,
      cal,
      winStatus,
      gotOffer,
      hasMatchToday: Boolean(getActiveMatchInfo(state)),
      isDeadlineDay: Boolean(winStatus.isDeadline),
      windowChanged: prevWin.isOpen !== winStatus.isOpen,
      hasEvent: Boolean(state.pendingEvent),
      seasonSummary: null
    };
  }

  /* Çoklu Gün İlerletme (+5 Gün veya Sonraki Maça Kadar İlerle — önemli anda otomatik durur) */
  function advanceDaysUntilStop(state, maxDays = 45) {
    if (getActiveMatchInfo(state)) {
      return {
        ok: false,
        daysAdvanced: 0,
        stopReason: "match_today",
        msg: "Bugün maç günü! Önce bugünkü maçınızı oynayın."
      };
    }

    const limit = clamp(Math.round(maxDays || 1), 1, 65);
    let daysAdvanced = 0;
    let stopReason = "completed";
    let seasonSummary = null;

    for (let i = 0; i < limit; i++) {
      const res = stepOneDay(state, { deferSave: true });
      if (!res.ok) {
        stopReason = "blocked";
        break;
      }
      daysAdvanced += 1;

      if (res.seasonSummary) {
        seasonSummary = res.seasonSummary;
        stopReason = "season_end";
        break;
      }
      if (res.hasMatchToday) {
        stopReason = "matchday";
        break;
      }
      if (res.gotOffer) {
        stopReason = "transfer_offer";
        break;
      }
      if (res.isDeadlineDay) {
        stopReason = "deadline_day";
        break;
      }
      if (res.windowChanged && res.winStatus?.isOpen) {
        stopReason = "window_opened";
        break;
      }
      if (res.hasEvent) {
        stopReason = "event";
        break;
      }
      if (state.dayOfSeason === LEAGUE_START_DAY) {
        stopReason = "league_kickoff";
        break;
      }
    }

    saveGame(state);
    return {
      ok: true,
      daysAdvanced,
      stopReason,
      cal: getCalendarDate(state),
      winStatus: getTransferWindowStatus(state),
      seasonSummary
    };
  }

  function finalizeFriendlyMatch(state, session) {
    const fr = (state.preSeasonFriendlies || [])[session.roundIndex];
    if (fr) {
      fr.played = true;
      fr.hg = session.hg;
      fr.ag = session.ag;
    }

    const playedSet = new Set(state.lineupIds);
    state.squad.forEach((p) => {
      if (playedSet.has(p.id)) {
        p.stamina = clamp((p.stamina ?? 95) - randInt(3, 6), 48, 100);
        p.morale = clamp((p.morale ?? 75) + 2, 20, 99);
      } else {
        p.stamina = clamp((p.stamina ?? 92) + 8, 50, 100);
      }
    });

    const userDiv = getUserDivision(state);
    const userClub = state.clubs[state.userClubId];
    const myGoals = session.isHome ? session.hg : session.ag;
    const oppGoals = session.isHome ? session.ag : session.hg;
    const won = myGoals > oppGoals;
    const drew = myGoals === oppGoals;

    const weatherFx = getWeatherAttendanceEffect(state, session.weather, session.isHome, false);
    let attendance = 0;
    let gateIncome = 0;
    if (session.isHome) {
      const ticketPrice = Math.round(getTicketPriceEuro(state, userDiv.level) * 0.65);
      const baseFill = clamp((state.trust.fans + 12) / 130, 0.28, 0.78);
      const fillRate = clamp(baseFill * weatherFx.mult, 0.20, 0.90);
      const rawAtt = Math.round((userClub.capacity || 0) * fillRate);
      attendance = Number.isFinite(rawAtt) && rawAtt > 0 ? rawAtt : 0;
      const rawGate = Math.round(attendance * ticketPrice * 0.55);
      gateIncome = Number.isFinite(rawGate) && rawGate > 0 ? rawGate : 0;
    } else {
      gateIncome = Math.round(22000 + userClub.ovr * 650); // Hazırlık turnuvası katılım/yayın payı
    }

    const bonusPaid = won ? state.nextMatchBonus : 0;
    state.nextMatchBonus = 0;
    state.nextMatchAttendanceBoost = 0;
    const netDelta = gateIncome - bonusPaid;
    state.cash += netDelta;

    if (won) state.trust.fans = clamp(state.trust.fans + 1, 5, 100);

    state.financeLog.unshift({
      week: state.week,
      title: `☀️ Hazırlık Maçı: ${session.homeClub.short} ${session.hg}-${session.ag} ${session.awayClub.short}`,
      amount: netDelta
    });
    state.financeLog = state.financeLog.slice(0, 20);

    buildWeeklyNewspaper(state, {
      homeName: session.homeClub.name,
      awayName: session.awayClub.name,
      hg: session.hg,
      ag: session.ag,
      won,
      drew,
      badge: session.matchBadge || "Yaz Kampı Hazırlık Maçı"
    });

    const cupNote = `Yaz Kampı Hazırlık Maçı tamamlandı${gateIncome > 0 ? ` (+${formatEuro(gateIncome)} kamp geliri)` : ""}.`;
    const matchReport = buildFcMatchReport(state, session, {
      won,
      drew,
      attendance,
      gateIncome,
      netDelta,
      cupNote,
      weatherAttendanceNote: weatherFx.note,
      weatherAttendanceDeltaPct: weatherFx.pctDelta
    });
    state.lastMatchReport = matchReport;

    const stepRes = stepOneDay(state, { skipMatchBlock: true, suppressRandomEvent: true });
    return {
      isMidweek: true,
      matchKind: "friendly",
      cupNote,
      netDelta,
      attendance,
      gateIncome,
      won,
      drew,
      matchReport,
      seasonSummary: stepRes.seasonSummary || null
    };
  }

  function finalizeMidweekMatch(state, session) {
    const playedSet = new Set([...(session.activeLineupIds || state.lineupIds), ...(session.subbedOutIds || [])]);
    state.squad.forEach((p) => {
      if (playedSet.has(p.id)) {
        p.apps++;
        p.stamina = clamp((p.stamina ?? 95) - randInt(5, 8), 38, 100);
      } else {
        if ((p.suspendedMatches || 0) > 0) p.suspendedMatches -= 1;
      }
    });

    const userDiv = getUserDivision(state);
    const userClub = state.clubs[state.userClubId];
    const weatherFx = getWeatherAttendanceEffect(state, session.weather, session.isHome, session.isFinal);
    let gateIncome = 0;
    let attendance = 0;
    const extraAtt = (session.isDerby ? 0.12 : 0) + (state.nextMatchAttendanceBoost || 0);
    state.nextMatchAttendanceBoost = 0;
    if (session.isHome || session.isFinal) {
      const ticketPrice = Math.round(getTicketPriceEuro(state, userDiv.level) * (session.matchKind === "euro" ? 1.45 : 1.15));
      const cap = session.isFinal ? 58000 : (userClub.capacity || 0);
      const baseFill = clamp((state.trust.fans + 24) / 108 + extraAtt, 0.45, 0.99);
      const fillRate = clamp(baseFill * weatherFx.mult, 0.32, 0.99);
      const rawAtt = Math.round(cap * fillRate);
      attendance = Number.isFinite(rawAtt) && rawAtt > 0 ? rawAtt : 0;
      const rawGate = Math.round(attendance * ticketPrice * (session.isFinal ? 0.45 : 0.72));
      gateIncome = Number.isFinite(rawGate) && rawGate > 0 ? rawGate : 0;
    }

    const res = session.matchKind === "euro"
      ? advanceEuroCupStep(state, session.subPhase, session.roundIndex, session)
      : advanceNationalCupRound(state, session.roundIndex, session);

    const myGoals = session.isHome ? session.hg : session.ag;
    const oppGoals = session.isHome ? session.ag : session.hg;
    const won = session.isKnockout ? session.winnerId === state.userClubId : myGoals > oppGoals;
    const drew = !session.isKnockout && myGoals === oppGoals;

    const bonusPaid = won ? state.nextMatchBonus : 0;
    state.nextMatchBonus = 0;

    const netDelta = gateIncome + (res.prizeEarned || 0) - bonusPaid;
    state.cash += netDelta;

    state.financeLog.unshift({
      week: state.week,
      title: `${session.matchBadge}: ${session.homeClub.short} ${session.hg}-${session.ag} ${session.awayClub.short}`,
      amount: netDelta
    });
    state.financeLog = state.financeLog.slice(0, 20);

    updateClubRecordsAfterMatch(state, session, won, drew);
    recordMatchAdaptation(state, session, won, drew);

    // Kupa / Avrupa / Libertadores Final Şampiyonluğu -> Müze Kaydı + 3D Kupa Seremonisi bayrağı!
    let wonMajorTrophy = false;
    let trophyTitle = "";
    if (won && session.isFinal) {
      wonMajorTrophy = true;
      const scoreStr = `${session.homeClub.short} ${session.hg}-${session.ag} ${session.awayClub.short}${session.penText ? " " + session.penText : ""}`;
      if (session.matchKind === "euro" && state.euroCup) {
        trophyTitle = state.euroCup.name || "Kıta Kupası Şampiyonluğu";
        recordTrophyMuseumEntry(state, { type: state.euroCup.compId || "ucl", title: trophyTitle, scoreText: scoreStr });
        grantChairmanXp(state, 90, `${trophyTitle} Şampiyonluğu`);
      } else {
        trophyTitle = state.nationalCup?.name || "Ulusal Kupa Şampiyonluğu";
        recordTrophyMuseumEntry(state, { type: "cup", title: trophyTitle, scoreText: scoreStr });
        grantChairmanXp(state, 55, `${trophyTitle} Şampiyonluğu`);
      }
      state.lockerRoomHarmony = clamp((state.lockerRoomHarmony || 80) + 12, 15, 100);
      state.managerTrust = clamp((state.managerTrust || 76) + 10, 10, 100);
    } else if (won) {
      grantChairmanXp(state, session.matchKind === "euro" ? 22 : 14, `${session.matchBadge} galibiyeti`);
      state.managerTrust = clamp((state.managerTrust || 76) + 2, 10, 100);
    }

    buildWeeklyNewspaper(state, {
      homeName: session.homeClub.name,
      awayName: session.awayClub.name,
      hg: session.hg,
      ag: session.ag,
      won,
      drew,
      badge: session.matchBadge
    });

    checkPlayerGoalBonuses(state, false);
    const matchReport = buildFcMatchReport(state, session, {
      won,
      drew,
      attendance,
      gateIncome,
      netDelta,
      cupNote: res.note,
      weatherAttendanceNote: weatherFx.note,
      weatherAttendanceDeltaPct: weatherFx.pctDelta
    });
    state.lastMatchReport = matchReport;

    const jobCrisis = checkChairmanJobSecurity(state);
    const stepRes = stepOneDay(state, { skipMatchBlock: true });

    return {
      isMidweek: true,
      matchKind: session.matchKind,
      cupNote: res.note,
      netDelta,
      attendance,
      gateIncome,
      won,
      drew,
      wonMajorTrophy,
      trophyTitle,
      matchReport,
      jobCrisis,
      seasonSummary: stepRes.seasonSummary || null
    };
  }

  /* ========================================================================
     MAÇ SONU KAPANIŞ & SEZON SONU DEVİR MOTORU
     ======================================================================== */
  function finalizeWeekAfterMatch(state, session) {
    if (session && session.matchKind === "friendly") {
      return finalizeFriendlyMatch(state, session);
    }
    if (session && (session.matchKind === "cup" || session.matchKind === "euro")) {
      return finalizeMidweekMatch(state, session);
    }

    const playedSet = new Set([...(session.activeLineupIds || state.lineupIds), ...(session.subbedOutIds || [])]);
    const medLv = state.stadiumUpgrades?.medical || 1;
    const docOvr = state.staff?.headDoctor?.ovr || 60;
    const recovBonus = medLv * 2 + Math.round((docOvr - 55) * 0.12);
    const mSch = (window.GAME_DATA.managerSchools || []).find((s) => s.id === state.manager?.schoolId) || { staminaCost: 1.0 };
    const weatherStam = session.weather?.staminaMult || 1.0;

    state.squad.forEach((p) => {
      if (playedSet.has(p.id)) {
        p.apps++;
        const rawFatigue = Math.round(randInt(7, 11) * (mSch.staminaCost || 1.0) * weatherStam);
        const netFatigue = Math.max(3, rawFatigue - Math.round(recovBonus * 0.45));
        p.stamina = clamp((p.stamina ?? 95) - netFatigue, 38, 100);
      } else {
        if ((p.suspendedMatches || 0) > 0) p.suspendedMatches -= 1;
      }
    });

    const userDiv = getUserDivision(state);
    if (!userDiv.roundDays) userDiv.roundDays = computeLeagueRoundDays(userDiv.fixtures.length);
    const curDay = state.dayOfSeason || LEAGUE_START_DAY;
    const roundIdx = session?.roundIndex != null
      ? session.roundIndex
      : (userDiv.roundDays.indexOf(curDay) !== -1 ? userDiv.roundDays.indexOf(curDay) : Math.max(0, state.week - 1));

    // Kullanıcının lig maçını ve o günkü diğer maçları işle
    const userRound = userDiv.fixtures[roundIdx];
    if (userRound) {
      userRound.forEach((m) => {
        if (m.played) return;
        if (m.home === state.userClubId || m.away === state.userClubId) {
          m.hg = session.hg; m.ag = session.ag; m.played = true;
        } else {
          const res = simQuickMatch(state.clubs[m.home], state.clubs[m.away]);
          m.hg = res.hg; m.ag = res.ag; m.played = true;
        }
        applyResultToStandings(userDiv, m.home, m.away, m.hg, m.ag);
      });
    }

    const userClub = state.clubs[state.userClubId];
    const myGoals = session.isHome ? session.hg : session.ag;
    const oppGoals = session.isHome ? session.ag : session.hg;
    const won = myGoals > oppGoals;
    const drew = myGoals === oppGoals;

    const kitSp = window.GAME_DATA.sponsors.find((s) => s.id === state.sponsorId) || window.GAME_DATA.sponsors[0];
    const stUpg = state.stadiumUpgrades || { stands: 1, roof: 1, vip: 1, turf: 1, plaza: 1, academyPitch: 1, medical: 1 };

    const weatherFx = getWeatherAttendanceEffect(state, session.weather, session.isHome, false);
    let gateIncome = 0;
    let attendance = 0;
    const extraAtt = (session.isDerby ? 0.14 : 0) + (state.nextMatchAttendanceBoost || 0);
    state.nextMatchAttendanceBoost = 0;
    if (session.isHome) {
      const ticketPrice = getTicketPriceEuro(state, userDiv.level);
      const pricePenalty = [1.06, 0.92, 0.74, 0.58][state.ticketTier] || 0.92;
      const roofLv = Number.isFinite(Number(stUpg.roof))
        ? Math.max(1, Number(stUpg.roof))
        : (Number.isFinite(Number(state.stadiumLevel)) ? Math.max(1, Number(state.stadiumLevel)) : 1);
      const roofBonus = 1 + (roofLv - 1) * 0.035;
      const baseFill = clamp(((state.trust.fans + 18) / 108) * pricePenalty * roofBonus + extraAtt, 0.30, 0.99);
      const fillRate = clamp(baseFill * weatherFx.mult, 0.22, 0.99);
      const rawAtt = Math.round((userClub.capacity || 0) * fillRate);
      attendance = Math.max(state.seasonTicketsSold || 0, Number.isFinite(rawAtt) ? rawAtt : 0);
      const singleTicketBuyers = Math.max(0, attendance - (state.seasonTicketsSold || 0));
      const vipLv = Number.isFinite(Number(stUpg.vip)) ? Math.max(1, Number(stUpg.vip)) : 1;
      const vipMultiplier = 1 + (vipLv - 1) * 0.09;
      const rawGate = Math.round(singleTicketBuyers * ticketPrice * vipMultiplier * 0.68);
      gateIncome = Number.isFinite(rawGate) && rawGate > 0 ? rawGate : 0;
    }

    const sponsorWinBonus = won ? (kitSp.winBonus || 0) : 0;
    const leaguePrize = won ? userDiv.winPrize : drew ? Math.round(userDiv.winPrize * 0.35) : 0;
    const bonusPaid = won ? state.nextMatchBonus : 0;
    state.nextMatchBonus = 0;

    // Maç günü hasılatı + puan primi (Haftalık maaş/TV/sponsor her 7 günde bir stepOneDay içinde işlenir)
    const matchDayNet = gateIncome + leaguePrize + sponsorWinBonus - bonusPaid;
    state.cash += matchDayNet;

    checkPlayerGoalBonuses(state, false);

    const crisisMult = 1 - getChairmanSkillBonus(state, "crisisShield");
    if (won) {
      state.trust.fans = clamp(state.trust.fans + (session.isDerby ? 5 : 3), 5, 100);
      state.trust.squad = clamp(state.trust.squad + 2, 5, 100);
      state.trust.media = clamp(state.trust.media + 2, 5, 100);
      state.lockerRoomHarmony = clamp((state.lockerRoomHarmony || 80) + 2, 15, 100);
      state.managerTrust = clamp((state.managerTrust || 76) + 2, 10, 100);
      grantChairmanXp(state, session.isDerby ? 28 : 12, session.isDerby ? "Derbi Zaferi" : "Lig Galibiyeti");
    } else if (!drew) {
      state.trust.fans = clamp(state.trust.fans - Math.max(1, Math.round((session.isDerby ? 6 : 4) * crisisMult)), 5, 100);
      state.trust.squad = clamp(state.trust.squad - Math.max(1, Math.round(3 * crisisMult)), 5, 100);
      state.trust.media = clamp(state.trust.media - Math.max(1, Math.round(2 * crisisMult)), 5, 100);
      state.lockerRoomHarmony = clamp((state.lockerRoomHarmony || 80) - 3, 15, 100);
      state.managerTrust = clamp((state.managerTrust || 76) - 2, 10, 100);
    }

    updateClubRecordsAfterMatch(state, session, won, drew);
    recordMatchAdaptation(state, session, won, drew);

    state.financeLog.unshift({
      week: roundIdx + 1,
      title: `${session.homeClub.short} ${session.hg}-${session.ag} ${session.awayClub.short} — Maç Günü Bilançosu`,
      amount: matchDayNet
    });
    state.financeLog = state.financeLog.slice(0, 20);

    buildWeeklyNewspaper(state, {
      homeName: session.homeClub.name,
      awayName: session.awayClub.name,
      hg: session.hg,
      ag: session.ag,
      won,
      drew,
      badge: session.matchBadge || `${userDiv.name} ${roundIdx + 1}. Hafta`
    });

    const matchReport = buildFcMatchReport(state, session, {
      won,
      drew,
      attendance,
      gateIncome,
      netDelta: matchDayNet,
      userRound,
      weatherAttendanceNote: weatherFx.note,
      weatherAttendanceDeltaPct: weatherFx.pctDelta
    });
    state.lastMatchReport = matchReport;

    const jobCrisis = checkChairmanJobSecurity(state);

    // Maç bittikten sonra takvimi bir sonraki sabaha ilerlet
    const stepRes = stepOneDay(state, { skipMatchBlock: true });
    const wonLeagueTrophy = Boolean(stepRes.seasonSummary && stepRes.seasonSummary.finishPos === 1);

    return {
      isMidweek: false,
      netDelta: matchDayNet,
      attendance,
      gateIncome,
      venturesIncome: getVenturesWeeklyIncome(state),
      dividendIncome: 0,
      won,
      drew,
      wonMajorTrophy: wonLeagueTrophy,
      trophyTitle: wonLeagueTrophy ? `${userDiv.name} Şampiyonluğu` : "",
      matchReport,
      jobCrisis,
      seasonSummary: stepRes.seasonSummary || null
    };
  }

  function processEndOfSeason(state) {
    // Kalan simüle edilmemiş kupa/lig maçları varsa tamamla
    (state.divisions || []).forEach((div) => {
      div.fixtures.forEach((rnd) => {
        rnd.forEach((m) => {
          if (m.played) return;
          const res = simQuickMatch(state.clubs[m.home], state.clubs[m.away]);
          m.hg = res.hg; m.ag = res.ag; m.played = true;
          applyResultToStandings(div, m.home, m.away, m.hg, m.ag);
        });
      });
    });

    const country = getCountry(state);
    const userDivIdx = state.divisions.findIndex((d) => d.clubIds.includes(state.userClubId));
    const userDiv = state.divisions[userDivIdx];
    const sortedUserTable = sortStandings(userDiv.standings, state.clubs);
    const finishPos = sortedUserTable.findIndex((r) => r.clubId === state.userClubId) + 1;
    const kitSp = window.GAME_DATA.sponsors.find((s) => s.id === state.sponsorId) || window.GAME_DATA.sponsors[0];
    const wonNationalCup = state.nationalCup?.winnerId === state.userClubId;

    const zone = getLeagueZoneForRank(state, userDivIdx, finishPos, sortedUserTable.length);
    let statusText = `${userDiv.name} ${state.year}/${String(state.year + 1).slice(-2)} sezonunu ${finishPos}. sırada tamamladınız.`;
    let prizeMoney = Math.max(45000, (sortedUserTable.length - finishPos + 1) * userDiv.winPrize * 1.6);

    if (finishPos === 1) {
      statusText = `🏆 ŞAMPİYON! ${userDiv.name} kupasını kazandınız (+${formatEuro(kitSp.titleBonus || 0)} Sponsor Şampiyonluk Primi)!`;
      prizeMoney = prizeMoney * 1.85 + (kitSp.titleBonus || 0);
      state.trophies.push({ season: state.season, year: state.year, title: `${userDiv.name} (${state.year}/${String(state.year + 1).slice(-2)})` });
      ensureV12Fields(state);
      recordTrophyMuseumEntry(state, { type: "league", title: userDiv.name, scoreText: `${finishPos}. Sıra Şampiyon` });
      grantChairmanXp(state, 70, `${userDiv.name} Şampiyonluğu`);
      const curCareer = state.careerClubsHistory[state.careerClubsHistory.length - 1];
      if (curCareer) curCareer.trophies = (curCareer.trophies || 0) + 1;
      state.trust.fans = clamp(state.trust.fans + 16, 0, 100);
      checkPlayerGoalBonuses(state, true);
    } else if (finishPos === 2 && userDivIdx > 0) {
      statusText = `🎉 DOĞRUDAN ÜST LİGE YÜKSELDİNİZ! (${userDiv.name} 2.'si)`;
      prizeMoney *= 1.35;
      grantChairmanXp(state, 40, "Üst lige yükselme");
    } else if (zone.code === "rel") {
      statusText = `⚠️ Küme Düştünüz! Ana göğüs sponsorunuz küme düşme maddesini kullanarak alt pakete geçti.`;
      state.sponsorId = "local_food";
      state.trust.fans = clamp(state.trust.fans - 14, 5, 100);
    }

    if (wonNationalCup) {
      ensureV12Fields(state);
      const curCareer = state.careerClubsHistory[state.careerClubsHistory.length - 1];
      if (curCareer) curCareer.trophies = (curCareer.trophies || 0) + 1;
    }

    // Hedef Bazlı Sponsorluk Bonusu değerlendirmesi
    const wonEuro = state.euroCup?.winnerId === state.userClubId;
    const sponsorGoalResult = evaluateSponsorTargetBonus(state, finishPos, wonNationalCup, wonEuro);
    if (sponsorGoalResult.met && sponsorGoalResult.amount > 0) {
      prizeMoney += sponsorGoalResult.amount;
      state.financeLog.unshift({
        week: state.week,
        title: `🎯 Sponsor Hedef Bonusu (${sponsorGoalResult.label})`,
        amount: sponsorGoalResult.amount
      });
    }

    const seasonAwards = computeSeasonAwards(state, finishPos, wonNationalCup);
    const worldGala = computeWorldGalaAwards(state, finishPos, wonNationalCup);
    const balanceAudit = runAutoBalanceAudit(state, finishPos);
    const careerOffers = (finishPos <= 2 || wonNationalCup || wonEuro)
      ? generateChairmanJobOffers(state, "voluntary")
      : null;

    let nextEuroComp = null;
    const isConmebolCountry = country?.continentalType === "conmebol";
    if (wonEuro) {
      if (isConmebolCountry) {
        nextEuroComp = "libertadores";
      } else {
        nextEuroComp = state.euroCup.compId === "conference" ? "europa" : "champions";
      }
    } else if (userDivIdx === 0) {
      if (zone.code === "ucl") nextEuroComp = isConmebolCountry ? "libertadores" : "champions";
      else if (zone.code === "uel" || wonNationalCup) nextEuroComp = isConmebolCountry ? (wonNationalCup ? "libertadores" : "sudamericana") : "europa";
      else if (zone.code === "uecl") nextEuroComp = isConmebolCountry ? "sudamericana" : "conference";
    } else if (wonNationalCup) {
      nextEuroComp = isConmebolCountry ? "libertadores" : "europa";
    }

    // Alt lig Play-Off kazananı (3–6. sıra) + 3 düşen / 3 çıkan gerçekçi lig geçişi
    const sortedByDiv = state.divisions.map((d) => sortStandings(d.standings, state.clubs));
    for (let i = 0; i < state.divisions.length - 1; i++) {
      const upper = state.divisions[i];
      const lower = state.divisions[i + 1];
      const moveCount = upper.clubIds.length >= 16 && lower.clubIds.length >= 10 ? 3 : 2;

      const relegated = sortedByDiv[i].slice(-moveCount).map((r) => r.clubId);
      const directPromoted = sortedByDiv[i + 1].slice(0, 2).map((r) => r.clubId);
      let promoted = [...directPromoted];

      if (moveCount === 3 && sortedByDiv[i + 1].length >= 6) {
        const playoffPool = sortedByDiv[i + 1].slice(2, 6).map((r) => r.clubId);
        const sf1 = simKnockoutMatch(state.clubs[playoffPool[0]], state.clubs[playoffPool[3]]);
        const sf2 = simKnockoutMatch(state.clubs[playoffPool[1]], state.clubs[playoffPool[2]]);
        const poFinal = simKnockoutMatch(state.clubs[sf1.winnerId], state.clubs[sf2.winnerId]);
        promoted.push(poFinal.winnerId);
        if (poFinal.winnerId === state.userClubId && i + 1 === userDivIdx) {
          statusText = `🔥 PLAY-OFF ŞAMPİYONU! ${userDiv.name} Play-Off Finalini kazanarak üst lige yükseldiniz!`;
          prizeMoney *= 1.25;
          state.trust.fans = clamp(state.trust.fans + 12, 5, 100);
        }
      }

      upper.clubIds = upper.clubIds.filter((id) => !relegated.includes(id)).concat(promoted);
      lower.clubIds = lower.clubIds.filter((id) => !promoted.includes(id)).concat(relegated);
      promoted.forEach((cid) => { if (cid !== state.userClubId) state.clubs[cid].ovr = clamp(state.clubs[cid].ovr + 3, 48, 88); });
      relegated.forEach((cid) => { if (cid !== state.userClubId) state.clubs[cid].ovr = clamp(state.clubs[cid].ovr - 3, 46, 86); });
    }

    state.cash += Math.round(prizeMoney);

    // Zorunlu satın alma opsiyonlu kiralıklar kalıcı olur; normal kiralıklar kulübüne döner
    const mandatoryLogs = [];
    state.squad = state.squad.filter((p) => {
      if (p.isLoanedIn && p.mandatoryBuy && p.buyOptionFee > 0) {
        state.cash -= p.buyOptionFee;
        p.isLoanedIn = false;
        p.mandatoryBuy = false;
        p.buyOptionFee = 0;
        p.contractYears = 3;
        mandatoryLogs.push(`${p.name} (-${formatEuro(p.value)})`);
        state.financeLog.unshift({ week: state.week, title: `✍️ Zorunlu Satın Alma Opsiyonu: ${p.name}`, amount: -p.value });
        return true;
      }
      return !p.isLoanedIn;
    });

    // Kiraya gönderilen oyuncular (Pilot Kulüp / diğer kulüpler) gelişerek kadroya döner!
    const youthSkillBonus = getChairmanSkillBonus(state, "youthSpeed") > 0 ? 1 : 0;
    const returnedLoans = [];
    (state.loanedOutPlayers || []).forEach((lp) => {
      const gain = clamp((lp.loanGrowthBoost || 2) + youthSkillBonus, 1, 6);
      lp.ovr = clamp(lp.ovr + gain, 48, Math.max(lp.pot || 88, lp.ovr + gain));
      lp.pot = clamp(Math.max(lp.pot || lp.ovr, lp.ovr + (lp.loanToPilot ? 1 : 0)), lp.ovr, 95);
      delete lp.loanDestClub;
      delete lp.loanToPilot;
      delete lp.loanGrowthBoost;
      delete lp.loanWageSaved;
      state.squad.push(lp);
      returnedLoans.push(`${lp.name} (+${gain} OVR -> ${lp.ovr})`);
    });
    state.loanedOutPlayers = [];

    const trainBonus = ((state.stadiumUpgrades?.academyPitch || 1) >= 3 ? 1 : 0) + youthSkillBonus;
    const retiredSquadNames = [];
    const remainingSquad = [];
    state.squad.forEach((p) => {
      p.seasonsAtClub = (Number(p.seasonsAtClub) || 1) + 1;
      const shouldRetire = (p.age >= 37 || (p.age >= 35 && Math.random() < 0.42)) && (state.squad.length - retiredSquadNames.length > 16);
      if (shouldRetire) {
        retiredSquadNames.push(p.name);
        evaluateClubLegendCandidate(state, p, "retired");
        return;
      }
      p.age += 1; p.goals = 0; p.assists = 0; p.apps = 0; p.perfBonusPaid = false;
      p.yellowCards = 0; p.suspendedMatches = 0; p.injuryWeeks = 0; p.stamina = 100;
      if (p.age <= 23 && p.ovr < p.pot) p.ovr = clamp(p.ovr + randInt(1, 1 + trainBonus), 46, p.pot);
      else if (p.age >= 33) p.ovr = clamp(p.ovr - 1, 46, 90);
      p.contractYears = Math.max(1, p.contractYears - 1);
      p.value = calcMarketValue(p.ovr, p.age, p.pot);
      remainingSquad.push(p);
    });
    state.squad = remainingSquad;
    if (retiredSquadNames.length > 0) {
      state.inbox.unshift({
        id: "squad_retire_" + state.season,
        week: state.week,
        unread: true,
        kind: "news",
        title: `👟 Kramponlarını Asanlar: ${retiredSquadNames.join(", ")}`,
        body: `Kulübümüzde görev yapan ${retiredSquadNames.join(", ")} sezon sonunda aktif futbolculuk kariyerini noktaladı.`
      });
    }

    const newDiv = getUserDivision(state);
    const youthHeadOvr = state.staff?.youthHead?.ovr || 60;
    const acadLv = state.stadiumUpgrades?.academyPitch || 1;
    const skillPotAdd = getChairmanSkillBonus(state, "youthPot");
    const hasGoldenGen = getChairmanSkillBonus(state, "goldenGen") > 0;
    (state.youthAcademy || []).forEach((y) => { y.age += 1; });
    const retainedYouth = (state.youthAcademy || []).filter((y) => y.age <= 19).slice(0, 4);
    const newYouth1 = createYouthCandidate(country, state.clubs[state.userClubId].ovr + (hasGoldenGen ? 3 : 0), newDiv.level, youthHeadOvr, acadLv);
    if (skillPotAdd > 0) newYouth1.pot = clamp(newYouth1.pot + skillPotAdd + (hasGoldenGen ? 3 : 0), newYouth1.ovr + 4, 95);
    const newYouth2 = createYouthCandidate(country, state.clubs[state.userClubId].ovr, newDiv.level, youthHeadOvr, acadLv);
    if (skillPotAdd > 0) newYouth2.pot = clamp(newYouth2.pot + skillPotAdd, newYouth2.ovr + 4, 94);
    const nextYouths = [...retainedYouth, newYouth1, newYouth2];

    // Pilot Kulüp (Brezilya / Arjantin / Hollanda / Portekiz) sezonluk Wonderkid keşfi!
    if (state.partnerClub && nextYouths.length < 7) {
      const pilotKid = createYouthCandidate(country, state.clubs[state.userClubId].ovr + 2, newDiv.level, youthHeadOvr + 6, acadLv + 1);
      pilotKid.pot = clamp(pilotKid.pot + (state.partnerClub.youthBoost || 3), pilotKid.ovr + 6, 95);
      pilotKid.isPilotGem = true;
      nextYouths.push(pilotKid);
    }
    state.youthAcademy = nextYouths;

    const finishedSeasonNum = state.season;
    state.season += 1;
    state.year += 1;
    state.dayOfSeason = 1; // Yeni Sezon: 1 Temmuz (Gün 1 — Sezon Öncesi Yaz Kampı & Yaz Transfer Sezonu Açılışı!)
    state.week = 1;
    state.seasonTicketsSold = 0;
    state.claimedNamingBonuses = [];
    state.incomingOffers = [];
    state.deadlineDayDesk = null;
    state.regenCampCooldown = 0;
    state.summerCamp = null;
    state.managerBriefingDoneDay = -1;
    state.lastManagerBriefingChoice = null;
    if (state.socialMeta) {
      state.socialMeta.lastPresidentPostDay = -10;
      state.socialMeta.lastLikeBonusDay = -10;
    }

    state.divisions.forEach((div) => {
      const fx = generateFixtures(div.clubIds);
      div.fixtures = fx;
      div.roundDays = computeLeagueRoundDays(fx.length);
      div.standings = div.clubIds.map((cid) => createStandingsRow(cid));
    });

    state.nationalCup = initNationalCup(state);
    state.euroCup = initEuroCup(state, nextEuroComp);
    state.preSeasonFriendlies = initPreSeasonFriendlies(state);

    // Her sezon bitiminde yıllık Başkanlık Seçimi (Genel Kurul Kongresi)
    const avgTrust = (state.trust.fans + state.trust.squad + state.trust.media) / 3;
    if (state.electionMode !== false) {
      state.pendingElection = createElectionState(
        state,
        finishedSeasonNum,
        avgTrust < 24
      );
      const congBonus = getChairmanSkillBonus(state, "congressShield");
      if (congBonus > 0 && state.pendingElection) {
        state.pendingElection.myVote = clamp(state.pendingElection.myVote + congBonus, 10, 88);
      }
    }

    ensureValidLineup(state);
    ensureTacticsDefaults(state);
    state.clubs[state.userClubId].ovr = getSquadStrength(state.squad, state.lineupIds);
    state.managerDemand = generateManagerDemand(state);

    // DÜNYA TRANSFER HAVUZUNU EVRİMLEŞTİR
    evolveTransferPoolForNewSeason(state);
    state.managerCandidates = generateManagerCandidates(country, newDiv.level, state.clubs[state.userClubId].ovr);

    simulateWeeklyWorldTransfers(state);
    buildWeeklyNewspaper(state, null);

    const euroQualText = state.euroCup ? ` 🌍 Kıta Bileti: ${state.euroCup.name} (36 Takım)!` : "";
    const sponsorGoalNote = sponsorGoalResult.met ? ` 🎯 Sponsor Hedef Primi: +${formatEuro(sponsorGoalResult.amount)}!` : "";
    const loanRetNote = returnedLoans.length ? ` ✈️ Kiradan Gelişerek Dönenler: ${returnedLoans.join(", ")}.` : "";
    state.inbox.unshift({
      id: "season_" + state.season,
      week: 1, unread: true, kind: "news",
      title: `📅 1 Temmuz ${state.year} — ${state.year}/${String(state.year + 1).slice(-2)} Yaz Kampı & Transfer Sezonu Açıldı!`,
      body: `${statusText}${euroQualText}${sponsorGoalNote}${loanRetNote} Toplam sezon ödülü: +${formatEuro(prizeMoney)}. Altın Top (Ballon d'Or): ${worldGala.ballonDor.name} (${worldGala.ballonDor.club})!`
    });

    return {
      finishPos,
      statusText,
      prizeMoney: Math.round(prizeMoney),
      sponsorGoalResult,
      returnedLoans,
      youthPlayer: newYouth1,
      newDivisionName: newDiv.name,
      euroCupName: state.euroCup?.name || null,
      hasElection: Boolean(state.pendingElection),
      seasonAwards,
      worldGala,
      careerOffers
    };
  }

  /* Eski v3 / v4 / v5 / v6 Kayıtlarını Otomatik v7'ye Yükseltme */
  function upgradeLegacyState(st) {
    if (!st) return null;
    if (st.version === 3) {
      const country = getCountry(st);
      const div = getUserDivision(st);
      const club = st.clubs[st.userClubId];
      if (!club.baseStadiumName) club.baseStadiumName = club.stadiumName;
      st.stadiumUpgrades.medical = st.stadiumUpgrades.medical || 1;
      const { staff, candidates } = buildInitialStaff(country, club.ovr, div.level);
      st.staff = staff;
      st.staffCandidates = candidates;
      st.youthAcademy = buildInitialYouthAcademy(country, club.ovr, div.level, staff.youthHead.ovr, st.stadiumUpgrades.academyPitch || 1);
      st.scoutMission = null;
      st.stadiumSponsorId = "none";
      st.claimedNamingBonuses = [];
      st.apparelSponsorId = div.level === 1 ? "puma" : "hummel";
      st.seasonTicketsSold = 0;
      st.squad.forEach((p) => {
        p.stamina = p.stamina ?? 95;
        p.injuryWeeks = p.injuryWeeks || 0;
        p.yellowCards = p.yellowCards || 0;
        p.suspendedMatches = p.suspendedMatches || 0;
      });
      st.version = 4;
    }
    if (st.version === 4) {
      st.electionMode = st.electionMode !== false;
      st.pendingElection = null;
      st.transferInstallments = st.transferInstallments || [];
      st.sellOnClausesOwned = st.sellOnClausesOwned || [];
      st.recentEventIds = st.recentEventIds || [];
      st.euroClubs = buildEuroClubsMap();
      st.nationalCup = initNationalCup(st);
      st.euroCup = null;
      st.version = 5;
    }
    if (st.version === 5) {
      st.euroClubs = buildEuroClubsMap();
      st.transferHistoryFeed = st.transferHistoryFeed || [];
      if (st.euroCup && st.euroCup.compId && (st.euroCup.groupClubIds?.length || 0) < 30 && st.week <= 2) {
        st.euroCup = initEuroCup(st, st.euroCup.compId);
      }
      if (st.pendingElection && !st.pendingElection.maxRounds) {
        st.pendingElection = createElectionState(st, st.pendingElection.term || 1, st.pendingElection.isEmergency);
      }
      st.version = 6;
    }
    if (st.version === 6) {
      (st.divisions || []).forEach((div) => {
        div.roundDays = computeLeagueRoundDays(div.fixtures.length);
      });
      const uDiv = getUserDivision(st);
      const wkIdx = clamp((st.week || 1) - 1, 0, Math.max(0, (uDiv?.roundDays?.length || 1) - 1));
      st.dayOfSeason = st.week <= 1 && !(uDiv?.fixtures?.[0]?.some((m) => m.played))
        ? 1
        : (uDiv?.roundDays?.[wkIdx] || LEAGUE_START_DAY);
      st.shortlistIds = st.shortlistIds || [];
      st.preSeasonFriendlies = initPreSeasonFriendlies(st);
      if (st.dayOfSeason >= LEAGUE_START_DAY) {
        st.preSeasonFriendlies.forEach((f) => { f.played = true; f.hg = 2; f.ag = 1; });
      }
      if (st.nationalCup && st.nationalCup.rounds && !st.nationalCup.rounds[0]?.day) {
        const usedSet = new Set(uDiv?.roundDays || []);
        const cupDays = pickFreeCalendarDays([82, 134, 198, 250, 294, 322].slice(6 - st.nationalCup.rounds.length), usedSet, 70, 326);
        st.nationalCup.rounds.forEach((r, idx) => { r.day = cupDays[idx] || (95 + idx * 42); });
      }
      if (st.euroCup && !st.euroCup.groupDays) {
        const usedSet = new Set([...(uDiv?.roundDays || []), ...((st.nationalCup?.rounds || []).map((r) => r.day))]);
        const cnt = st.euroCup.groupFixtures?.length || 8;
        const rawT = [];
        for (let i = 0; i < cnt; i++) rawT.push(78 + (i * 130) / Math.max(1, cnt - 1));
        st.euroCup.groupDays = pickFreeCalendarDays(rawT, usedSet, 72, 213);
        const koDays = pickFreeCalendarDays([232, 253, 279, 303, 331], usedSet, 224, 333);
        (st.euroCup.koRounds || []).forEach((kr, idx) => { kr.day = koDays[idx] || (232 + idx * 24); });
      }
      buildWeeklyNewspaper(st, null);
      st.version = 7;
      saveGame(st);
      return st;
    }
    if (st.version === 7) return st;
    return null;
  }

  function saveGame(state) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (_) {
      state.inbox = (state.inbox || []).slice(0, 10);
      state.transferHistoryFeed = (state.transferHistoryFeed || []).slice(0, 20);
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (__) {}
    }
  }

  function loadGame() {
    try {
      const rawV7 = localStorage.getItem(SAVE_KEY);
      if (rawV7) {
        const parsed = JSON.parse(rawV7);
        if (parsed && parsed.version === 7) return ensureV12Fields(parsed);
      }
      for (const k of [LEGACY_KEY_V6, LEGACY_KEY_V5, LEGACY_KEY_V4, LEGACY_KEY_V3]) {
        const raw = localStorage.getItem(k);
        if (raw) {
          const up = upgradeLegacyState(JSON.parse(raw));
          if (up) return ensureV12Fields(up);
        }
      }
      return null;
    } catch (_) {
      return null;
    }
  }

  return {
    LEAGUE_START_DAY,
    SQUAD_ROLE_META,
    LIVE_TACTICS,
    formatEuro,
    getCalendarDate,
    getTransferWindowStatus,
    getNextScheduledMatchInfo,
    getDayAdvanceBlocker,
    getPlayerFcAttributes,
    stepOneDay,
    advanceDaysUntilStop,
    toggleShortlistPlayer,
    calcMarketValue,
    calcWage,
    getSquadMarketValue,
    getMatchBonusAmount,
    createPlayer,
    createYouthCandidate,
    buildNewGameState,
    ensureV12Fields,
    ensureTacticsDefaults,
    setTacticRole,
    computeTeamChemistry,
    isDerbyMatch,
    pushSocialPost,
    createPressConference,
    answerPressQuestion,
    getBigMatchManagerBriefing,
    respondManagerBriefing,
    applyLiveTactic,
    makeLiveSubstitution,
    resolveLiveMatchDecision,
    generateChairmanJobOffers,
    acceptChairmanJobOffer,
    resignCurrentClub,
    checkChairmanJobSecurity,
    getClubById,
    getUserDivision,
    getCountry,
    getClubPrestige,
    getFfpStatus,
    getLeagueZoneForRank,
    getLeagueLegendItems,
    getActiveMatchInfo,
    getElectionApproval,
    createElectionState,
    runElectionCampaignRound,
    finalizeElectionBallot,
    concludeElectionResult,
    resolvePresidentialElection,
    markNewspaperRead,
    applyEventChoice,
    SPONSOR_TERM_DAYS,
    signMainSponsor,
    getSponsorContractStatus,
    tickSponsorContractsDaily,
    signStadiumNamingSponsor,
    signApparelSponsor,
    launchSeasonTicketCampaign,
    takeLoanPackage,
    hireSpecialist,
    promoteYouthToSenior,
    dismissYouthCandidate,
    startScoutMission,
    getPlayerTransferInterest,
    getRoleNegotiationReaction,
    getRealisticRecommendations,
    getPlayerAgentProfile,
    calcAgentCommission,
    submitClubOfferStage1,
    submitPlayerContractStage2,
    submitTransferNegotiation,
    exerciseLoanBuyOption,
    renewPlayerContract,
    togglePlayerTransferList,
    releasePlayerWithSeverance,
    counterIncomingOffer,
    respondIncomingOffer,
    getTicketPriceEuro,
    estimateWeeklyWages,
    getAdvisorSmartTip,
    autoPickLineup,
    ensureValidLineup,
    swapLineupPlayers,
    getPlayerMoodQuote,
    talkToPlayer,
    buyStock,
    sellStock,
    getPortfolioTotals,
    getVenturesWeeklyIncome,
    getSquadStrength,
    sortStandings,
    sortAnyStandings,
    createLiveMatchSession,
    stepLiveMatchMinute,
    applyHalftimeSpeech,
    simulateMatchToResult,
    finalizeWeekAfterMatch,
    getChairmanSkillBonus,
    grantChairmanXp,
    unlockChairmanSkill,
    acquirePartnerClub,
    releasePartnerClub,
    loanOutPlayer,
    generateManagerDemand,
    resolveEgoConflict,
    getHealthCenterReport,
    runRegenerationCamp,
    SUMMER_CAMP_OPTIONS,
    selectSummerCamp,
    simulateU19YouthCup,
    rollMatchWeather,
    getWeatherAttendanceEffect,
    initDeadlineDayDesk,
    advanceDeadlineHour,
    acceptDeadlineDeal,
    recordTrophyMuseumEntry,
    evaluateSponsorTargetBonus,
    computeWorldGalaAwards,
    generateProceduralEvent,
    getAdaptiveOpponentPlan,
    recordMatchAdaptation,
    runAutoBalanceAudit,
    calcWeeklyMerchIncome,
    getClubLegendsMerchBonus,
    isEligibleClubLegend,
    evaluateClubLegendCandidate,
    inductClubLegend,
    dismissLegendCandidate,
    buildTransferUniverse,
    syncTransferDatabase,
    getRealisticBuyerPool,
    getEligibleHijackRivals,
    getClubLoanPackages,
    payDebtAmount,
    payOffAllDebt,
    PRESIDENT_SOCIAL_CAMPAIGNS,
    getSocialHubSummary,
    likeSocialPost,
    publishPresidentSocialPost,
    generateManagerCandidates,
    saveGame,
    loadGame
  };
})();
