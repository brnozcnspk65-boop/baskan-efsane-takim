#!/usr/bin/env node
/**
 * scripts/test-balance.mjs
 * Hızlı, sıfır bağımlılıklı headless Node.js motor & ekonomi/öz-evrim denge doğrulaması.
 * Birden fazla ülkede (TR, EN, BR) yeni kariyer, prosedürel olay üretimi, rakip AI adaptasyonu
 * ve çok sezonlu ekonomi oto-denge denetimini test eder.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const wwwJs = path.join(projectRoot, "www/js");

function createSandbox() {
  const store = new Map();
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(String(k), String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear()
  };
  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
    RegExp,
    Map,
    Set,
    Error,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    localStorage,
    setTimeout,
    clearTimeout
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  for (const file of ["avatars.js", "data.js", "engine.js"]) {
    const code = fs.readFileSync(path.join(wwwJs, file), "utf8");
    vm.runInContext(code, sandbox, { filename: file });
  }
  return sandbox;
}

function assertFiniteNumbers(state, label) {
  assert.ok(Number.isFinite(state.cash), `${label}: cash NaN/Infinity (${state.cash})`);
  assert.ok(Number.isFinite(state.debt), `${label}: debt NaN/Infinity (${state.debt})`);
  assert.ok(Number.isFinite(state.trust?.fans), `${label}: trust.fans invalid (${state.trust?.fans})`);
  assert.ok(Number.isFinite(state.lockerRoomHarmony), `${label}: lockerRoomHarmony invalid (${state.lockerRoomHarmony})`);
  assert.ok(Array.isArray(state.squad) && state.squad.length >= 16, `${label}: squad too small (${state.squad?.length})`);
  for (const p of state.squad) {
    assert.ok(Number.isFinite(p.ovr) && p.ovr >= 40 && p.ovr <= 99, `${label}: invalid player OVR (${p.name}: ${p.ovr})`);
    assert.ok(Number.isFinite(p.value) && p.value > 0, `${label}: invalid player value (${p.name}: ${p.value})`);
    assert.ok(Number.isFinite(p.wage) && p.wage > 0, `${label}: invalid player wage (${p.name}: ${p.wage})`);
  }
}

function main() {
  const sandbox = createSandbox();
  const E = sandbox.GameEngine;
  const D = sandbox.GAME_DATA;

  assert.ok(E && D, "GameEngine / GAME_DATA yüklenemedi!");
  assert.equal(D.countries.length, 10, `10 büyük ülke bekleniyordu, bulunan: ${D.countries.length}`);

  // 1. Çoklu ülke başlangıç ve ekonomi doğrulaması (TR, EN, BR)
  const testCountries = ["TR", "EN", "BR"];
  for (const cCode of testCountries) {
    const country = D.countries.find((c) => c.id === cCode);
    assert.ok(country, `${cCode} ülkesi bulunamadı`);
    const clubs = country.tiers?.[0]?.clubs || [];
    assert.ok(clubs.length >= 16, `${cCode} Tier 1 kulüp sayısı yetersiz: ${clubs.length}`);
    const state = E.buildNewGameState({
      countryId: cCode,
      clubId: `${cCode}_1_0`,
      chairmanName: "Şevder Yiğit"
    });
    assertFiniteNumbers(state, `Init-${cCode}`);
    assert.ok(state.autoEvo, `${cCode}: autoEvo başlatılmadı`);
    assert.equal(state.autoEvo.inflationIndex, 1.0, `${cCode}: başlangıç enflasyon endeksi 1.0 olmalı`);
    assert.ok(state.transferPool.length >= 40, `${cCode}: transfer havuzu yetersiz`);
  }
  console.log("BALANCE-1 PASS: TR / EN / BR başlangıç ekonomisi, 10 ülke & Transfermarkt değerleri doğrulandı.");

  // 2. Prosedürel hikâye üretici (v15) doğrulaması
  const state = E.buildNewGameState({
    countryId: "TR",
    clubId: "TR_1_0",
    chairmanName: "Şevder Yiğit"
  });
  state.autoEvo.recentResults = ["W", "W", "W"];
  const generatedTitles = new Set();
  for (let i = 0; i < 12; i++) {
    const ev = E.generateProceduralEvent(state);
    assert.ok(ev && ev.procedural === true, "Prosedürel olay üretilemedi");
    assert.ok(ev.title && ev.body && Array.isArray(ev.choices) && ev.choices.length >= 2, "Prosedürel olay yapısı eksik");
    generatedTitles.add(ev.title);
  }
  assert.ok(state.autoEvo.totalProceduralEvents >= 12, "Prosedürel olay sayacı artmadı");
  assert.ok(generatedTitles.size >= 2, "Prosedürel olay çeşitliliği yetersiz");
  console.log(`BALANCE-2 PASS: Prosedürel hikâye üretici ${generatedTitles.size} farklı senaryo üretti.`);

  // 3. Öğrenen Rakip AI Adaptasyon döngüsü (v15) doğrulaması
  const oppId = state.divisions[0].clubIds.find((id) => id !== state.userClubId);
  const oppClub = state.clubs[oppId];
  state.autoEvo.recentTactics = [];
  state.autoEvo.recentFormations = [];
  state.autoEvo.recentResults = [];
  state.formation = "4-3-3";

  for (let m = 0; m < 4; m++) {
    E.recordMatchAdaptation(state, { userTactic: "press" }, true, false);
  }
  const counterPlan = E.getAdaptiveOpponentPlan(state, oppClub);
  assert.equal(counterPlan.code, "anti_press", `Spam pres karşısında anti_press bekleniyordu, gelen: ${counterPlan.code}`);
  assert.ok(counterPlan.oppBonus > 0.7, `Rakip adaptasyon bonusu bekleniyordu, gelen: ${counterPlan.oppBonus}`);
  assert.ok(state.autoEvo.aiAdaptLevel >= 1, `aiAdaptLevel artmalıydı, gelen: ${state.autoEvo.aiAdaptLevel}`);

  // Diziliş değiştirerek sürpriz avantajı test et
  state.formation = "3-5-2";
  const surprisePlan = E.getAdaptiveOpponentPlan(state, oppClub);
  assert.equal(surprisePlan.code, "surprised", `Diziliş değişiminde surprised bekleniyordu, gelen: ${surprisePlan.code}`);
  assert.ok(surprisePlan.userSurpriseBonus >= 1.0, "Taktik sürpriz bonusu bekleniyordu");
  console.log("BALANCE-3 PASS: Öğrenen Rakip AI (anti_press -> diziliş sürprizi) doğrulandı.");

  // 4. Çok sezonlu otomatik ekonomi & rekabet denge denetimi (v15)
  const initialRivalOvr = oppClub.ovr;
  for (let s = 1; s <= 4; s++) {
    state.season = s;
    state.year = 2025 + s;
    state.cash = 180000000; // Zengin kulüp senaryosu -> enflasyon 1.25 sınırında kalmalı
    const audit = E.runAutoBalanceAudit(state, 1);
    assert.ok(audit && audit.inflationIndex >= 0.88 && audit.inflationIndex <= 1.25, `Enflasyon güvenli bant dışına çıktı: ${audit?.inflationIndex}`);
  }
  assert.ok(oppClub.ovr >= initialRivalOvr, "Şampiyonluk sonrası üst lig rakipleri güçlenmeli");
  assert.equal(state.autoEvo.seasonLogs.length, 4, "Sezon denetim logları 4 kayıt tutmalı");

  // Borç/kriz senaryosunda enflasyon düşüş testi (0.88 alt sınır koruması)
  for (let s = 5; s <= 15; s++) {
    state.season = s;
    state.cash = -5000000;
    E.runAutoBalanceAudit(state, 10);
  }
  assert.ok(state.autoEvo.inflationIndex >= 0.88 && state.autoEvo.inflationIndex <= 1.25, `Alt sınır ihlali: ${state.autoEvo.inflationIndex}`);
  assert.equal(state.autoEvo.seasonLogs.length, 10, "Sezon denetim logları en fazla 10 kayıtla sınırlanmalı");
  assertFiniteNumbers(state, "Post-MultiSeason");
  console.log(`BALANCE-4 PASS: 15 sezonluk oto-denge & enflasyon bant koruması doğrulandı (son endeks: x${state.autoEvo.inflationIndex.toFixed(2)}).`);

  // 5. EVO-001: Hava Durumuna Göre Stadyum Seyirci & Bilet Geliri Eğrisi
  const st1 = E.buildNewGameState({ countryId: "TR", clubId: "TR_1_0", chairmanName: "Şevder Yiğit" });
  st1.stadiumUpgrades.roof = 1;
  const rainLow = E.getWeatherAttendanceEffect(st1, D.weatherTypes.rain, true, false);
  const snowLow = E.getWeatherAttendanceEffect(st1, D.weatherTypes.snow, true, false);
  const sunnyLow = E.getWeatherAttendanceEffect(st1, D.weatherTypes.sunny, true, false);
  const clearLow = E.getWeatherAttendanceEffect(st1, D.weatherTypes.clear, true, false);
  assert.ok(rainLow.pctDelta <= -6 && rainLow.pctDelta >= -12 && !rainLow.roofExempt, `Roof 1 rain beklenmeyen delta: ${rainLow.pctDelta}`);
  assert.ok(snowLow.pctDelta <= -6 && snowLow.pctDelta >= -12 && !snowLow.roofExempt, `Roof 1 snow beklenmeyen delta: ${snowLow.pctDelta}`);
  assert.equal(sunnyLow.pctDelta, 6, "Sunny +%6 olmalı");
  assert.equal(clearLow.pctDelta, 0, "Clear %0 olmalı");

  st1.stadiumUpgrades.roof = 3;
  const rainHigh = E.getWeatherAttendanceEffect(st1, D.weatherTypes.rain, true, false);
  const snowHigh = E.getWeatherAttendanceEffect(st1, D.weatherTypes.snow, true, false);
  assert.equal(rainHigh.pctDelta, 0, "Roof >= 3 yağmur kaybından muaf olmalı");
  assert.equal(rainHigh.roofExempt, true, "Roof >= 3 roofExempt true olmalı");
  assert.equal(snowHigh.pctDelta, 0, "Roof >= 3 kar kaybından muaf olmalı");
  assert.equal(snowHigh.roofExempt, true, "Roof >= 3 kar roofExempt true olmalı");

  // Maç sonlandırmada sıfır NaN + kombine tabanı + maç raporu hava notu doğrulaması
  st1.stadiumUpgrades.roof = 1;
  st1.seasonTicketsSold = 12000;
  st1.dayOfSeason = 14;
  if (st1.preSeasonFriendlies?.[0]) {
    st1.preSeasonFriendlies[0].home = st1.userClubId;
    st1.preSeasonFriendlies[0].played = false;
  }
  const fSess = E.createLiveMatchSession(st1);
  assert.ok(fSess, "Hazırlık maçı oturumu oluşturulamadı");
  fSess.isHome = true;
  fSess.weather = D.weatherTypes.snow;
  fSess.hg = 2; fSess.ag = 1;
  const fRes = E.finalizeWeekAfterMatch(st1, fSess);
  assert.ok(Number.isFinite(fRes.attendance) && fRes.attendance >= 0, "Hazırlık seyirci NaN/negatif");
  assert.ok(Number.isFinite(fRes.gateIncome) && fRes.gateIncome >= 0, "Hazırlık gişe NaN/negatif");
  assert.ok(fRes.matchReport?.weatherAttendanceNote?.includes("Kar"), `Maç raporu hava notu eksik: ${fRes.matchReport?.weatherAttendanceNote}`);
  assert.equal(fRes.matchReport?.weatherAttendanceDeltaPct, -12, "Kar delta -12 olmalı");
  // Eksik stadiumUpgrades.roof / .vip ile finalizeWeekAfterMatch NaN/0 çökmesi olmamalı
  const stPartialUpg = E.buildNewGameState({ countryId: "TR", clubId: "TR_1_0", chairmanName: "Şevder Yiğit" });
  delete stPartialUpg.stadiumUpgrades.roof;
  delete stPartialUpg.stadiumUpgrades.vip;
  stPartialUpg.seasonTicketsSold = 0;
  stPartialUpg.trust.fans = 70;
  const oppPartialId = stPartialUpg.divisions[0].clubIds.find((id) => id !== stPartialUpg.userClubId);
  const partialRes = E.finalizeWeekAfterMatch(stPartialUpg, {
    matchKind: "league", roundIndex: 0, isHome: true, isFinal: false, isKnockout: false, isDerby: false,
    homeClub: stPartialUpg.clubs[stPartialUpg.userClubId], awayClub: stPartialUpg.clubs[oppPartialId],
    hg: 2, ag: 0, weather: D.weatherTypes.sunny, matchBadge: "Lig",
    homePoss: 55, homeShots: 10, awayShots: 4, homeOnTarget: 5, awayOnTarget: 2,
    homeXg: 1.7, awayXg: 0.5, homeStrength: 80, awayStrength: 70, scorers: [],
    activeLineupIds: [...stPartialUpg.lineupIds], subbedOutIds: [], userTactic: "balanced"
  });
  assert.ok(Number.isFinite(partialRes.attendance) && partialRes.attendance > 15000, `roof=undefined seyirci çökmemeli: ${partialRes.attendance}`);
  assert.ok(Number.isFinite(partialRes.gateIncome) && partialRes.gateIncome > 50000, `vip=undefined gişe çökmemeli: ${partialRes.gateIncome}`);
  assertFiniteNumbers(st1, "Post-EVO001");
  console.log("BALANCE-5 PASS: EVO-001 hava durumu seyirci eğrisi (roof < 3 vs >= 3, eksik roof/vip koruması, sıfır NaN) doğrulandı.");

  // 6. EVO-002: Oyuncu Menajer Kişilikleri & Komisyon Pazarlığı
  assert.equal(D.agentProfiles.length, 4, "4 menajer kişiliği tanımlı olmalı");
  const expectedAgentNames = ["Sert Pazarlıkçı", "Vizyon Odaklı", "Aile Dostu", "Süper Menajer"];
  expectedAgentNames.forEach((nm) => assert.ok(D.agentProfiles.some((a) => a.name === nm), `Menajer profili eksik: ${nm}`));

  const st2 = E.buildNewGameState({ countryId: "TR", clubId: "TR_1_0", chairmanName: "Şevder Yiğit" });
  st2.cash = 150000000;
  const seenProfiles = new Set();
  for (const pl of st2.transferPool.slice(0, 40)) {
    const p1 = E.getPlayerAgentProfile(st2, pl);
    const p2 = E.getPlayerAgentProfile(st2, pl);
    assert.equal(p1.id, p2.id, "Menajer profili deterministik olmalı");
    assert.equal(p1.baseCommissionPct, p2.baseCommissionPct, "Komisyon oranı deterministik olmalı");
    assert.ok(p1.baseCommissionPct >= 3.0 && p1.baseCommissionPct <= 8.0, `Komisyon 3..8 dışında: ${p1.baseCommissionPct}`);
    seenProfiles.add(p1.id);
  }
  assert.equal(seenProfiles.size, 4, "Transfer havuzunda tüm 4 menajer profili dağılmalı");

  const sampleBuy = st2.transferPool.find((x) => x.transferStatus !== "free" && x.transferStatus !== "loan");
  const sampleFree = st2.transferPool.find((x) => x.transferStatus === "free") || { ...sampleBuy, transferStatus: "free" };
  const cBefore = E.calcAgentCommission(st2, sampleBuy, { upfront: 10000000, instTotal: 0, isLoan: false, isFree: false });
  const cLoan = E.calcAgentCommission(st2, sampleBuy, { upfront: 1000000, dealMode: "loan_opt", isLoan: true, offerWage: sampleBuy.wage });
  const cFree = E.calcAgentCommission(st2, sampleFree, { isFree: true, offerWage: sampleFree.wage, contractYears: 3, signingBonusOffer: 200000 });
  assert.ok(Number.isFinite(cLoan.fee) && cLoan.fee > 0, "Kiralama komisyonu geçersiz");
  assert.ok(Number.isFinite(cFree.fee) && cFree.fee > 0, "Serbest oyuncu komisyonu geçersiz");
  assert.equal(cBefore.hasSkillDiscount, false, "transfer_1 açılmadan indirim olmamalı");

  const unlockRes = E.unlockChairmanSkill(st2, "transfer_1");
  assert.equal(unlockRes.ok, true, "transfer_1 kilidi açılabilmeli");
  const cAfter = E.calcAgentCommission(st2, sampleBuy, { upfront: 10000000, instTotal: 0, isLoan: false, isFree: false });
  assert.equal(cAfter.hasSkillDiscount, true, "transfer_1 sonrası indirim aktif olmalı");
  assert.equal(cAfter.discountPct, 25, "transfer_1 indirimi tam %25 olmalı");
  assert.equal(cAfter.effectiveRatePct, +(cBefore.baseRatePct * 0.75).toFixed(2), "Etkin oran tam 0.75x olmalı");
  assert.ok(cAfter.fee < cBefore.fee, "transfer_1 sonrası komisyon tutarı düşmeli");

  // Stage 2 nakit kontrolü (komisyon dahil) ve başarılı sözleşme testi
  const cashBeforeDeal = 50000000;
  st2.cash = cashBeforeDeal;
  const negShort = {
    player: sampleBuy,
    clubAgreed: true,
    agreedClubTerms: { dealMode: "buy", isLoan: false, isMandatoryLoan: false, upfront: cashBeforeDeal - 1000, instWeeks: 0, instTotal: 0, sellOn: 0, perfBonus: 0, wantBuyOption: false, buyOptionFee: 0 },
    squadRole: "starter",
    offerWage: Math.round(sampleBuy.wage * 2.5),
    signingBonusOffer: 0,
    contractYears: 3,
    releaseClauseMult: 0,
    playerPatience: 100
  };
  const resShort = E.submitPlayerContractStage2(st2, negShort);
  assert.equal(resShort.accepted, false, "Komisyonla nakit yetmeyince transfer reddedilmeli");
  assert.equal(st2.cash, cashBeforeDeal, "Reddedilen transferde kasa değişmemeli");

  const upfrontOk = 5000000;
  const signOk = Math.max(500000, Math.round(sampleBuy.wage * 6));
  const expectedComm = E.calcAgentCommission(st2, sampleBuy, { isFree: false, isLoan: false, dealMode: "buy", upfront: upfrontOk, instTotal: 0, offerWage: Math.round(sampleBuy.wage * 2.5), contractYears: 3, signingBonusOffer: signOk });
  const resOk = E.submitPlayerContractStage2(st2, {
    ...negShort,
    agreedClubTerms: { ...negShort.agreedClubTerms, upfront: upfrontOk },
    signingBonusOffer: signOk
  });
  assert.equal(resOk.accepted, true, `Aşama 2 sözleşme kabul edilmeliydi: ${resOk.feedback}`);
  assert.equal(resOk.agentCommission, expectedComm.fee, "Dönen komisyon tutarı eşleşmeli");
  assertFiniteNumbers(st2, "Post-EVO002");
  console.log(`BALANCE-6 PASS: EVO-002 menajer profilleri, %3-%8 komisyon, transfer_1 -%25 indirim & Aşama 2 akışı doğrulandı.`);

  // 7. EVO-003: Sezon Öncesi Yaz Kampı Yoğunluk Seçimi
  assert.equal(E.SUMMER_CAMP_OPTIONS.length, 3, "3 yaz kampı programı olmalı");
  for (const campId of ["physical", "tactical", "commercial"]) {
    const stCamp = E.buildNewGameState({ countryId: "TR", clubId: "TR_1_0", chairmanName: "Şevder Yiğit" });
    stCamp.dayOfSeason = 5;
    const prevCash = stCamp.cash;
    const prevHarm = stCamp.lockerRoomHarmony;
    const prevChem = E.computeTeamChemistry(stCamp).score;
    const r1 = E.selectSummerCamp(stCamp, campId);
    assert.equal(r1.ok, true, `${campId} kampı seçilebilmeliydi: ${r1.msg}`);
    const r2 = E.selectSummerCamp(stCamp, campId);
    assert.equal(r2.ok, false, `${campId} aynı sezonda 2. kez seçilememeli`);
    if (campId === "physical") {
      const healthyCount = stCamp.squad.filter((p) => !(p.injuryWeeks > 0)).length;
      assert.ok(healthyCount >= 11, `Fiziksel kamp ilk 11'i bozmamalı (sağlam: ${healthyCount})`);
    } else if (campId === "tactical") {
      assert.ok(stCamp.lockerRoomHarmony >= prevHarm, "Taktik kamp uyumu artırmalı");
      assert.ok(E.computeTeamChemistry(stCamp).score >= prevChem, "Taktik kamp takım kimyasını artırmalı");
    } else if (campId === "commercial") {
      assert.ok(stCamp.cash > prevCash, "Ticari tur nakit geliri eklemeli");
      assert.ok(stCamp.merchBoostWeeks >= 4, "Ticari tur ürün satışı artışı sağlamalı");
    }
    assertFiniteNumbers(stCamp, `Post-EVO003-${campId}`);
  }
  const stLateCamp = E.buildNewGameState({ countryId: "TR", clubId: "TR_1_0", chairmanName: "Şevder Yiğit" });
  stLateCamp.dayOfSeason = 0;
  assert.equal(E.selectSummerCamp(stLateCamp, "tactical").ok, false, "Gün 0'da yaz kampı kilitli olmalı");
  stLateCamp.dayOfSeason = 19;
  assert.equal(E.selectSummerCamp(stLateCamp, "tactical").ok, false, "Gün 19'da yaz kampı kilitli olmalı");
  stLateCamp.dayOfSeason = 10;
  assert.equal(E.selectSummerCamp(stLateCamp, "tactical").ok, true, "Gün 10'da seçilebilmeli");
  // Sezon devrinde sıfırlanma kontrolü
  stLateCamp.dayOfSeason = 335;
  stLateCamp.pendingEvent = null;
  stLateCamp.incomingOffers = [];
  const rollRes = E.stepOneDay(stLateCamp, { skipMatchBlock: true });
  assert.equal(rollRes.ok, true, "Sezon devri çalışmalı");
  assert.equal(stLateCamp.summerCamp, null, "Yeni sezonda summerCamp sıfırlanmalı");
  assert.equal(E.selectSummerCamp(stLateCamp, "commercial").ok, true, "Yeni sezonda kamp tekrar seçilebilmeli");
  console.log("BALANCE-7 PASS: EVO-003 Sezon Öncesi Yaz Kampı (3 program, Gün 0/19 kilidi, sezon sıfırlaması) doğrulandı.");

  // 8. EVO-004: Akademi Gençlik Kupası (U19) Mini Turnuvası & POT Tavanı
  const st4 = E.buildNewGameState({ countryId: "TR", clubId: "TR_1_0", chairmanName: "Şevder Yiğit" });
  st4.stadiumUpgrades.academyPitch = 5;
  st4.staff.youthHead.ovr = 92;
  st4.partnerClub = D.partnerClubs[3]; // Brezilya +5
  const nearCapKid = { ...st4.squad[0], id: "u19_near_cap", name: "Test Harika Çocuk", age: 18, ovr: 89, pot: 90, value: E.calcMarketValue(89, 18, 90) };
  st4.squad.push(nearCapKid);
  // Finale çıkmayı garantilemek için birkaç deneme (yüksek güçle neredeyse kesin)
  let finalHit = false;
  for (let tries = 0; tries < 10 && !finalHit; tries++) {
    nearCapKid.ovr = 89;
    st4.u19CupSeasonDone = 0;
    const cupRes = E.simulateU19YouthCup(st4);
    assert.equal(cupRes.ok, true, "U19 kupası simüle edilebilmeli");
    assert.ok(nearCapKid.ovr <= nearCapKid.pot && nearCapKid.ovr <= 99, `OVR pot sınırını aştı! ${nearCapKid.ovr} > ${nearCapKid.pot}`);
    if (cupRes.report.reachedFinal) {
      finalHit = true;
      assert.equal(nearCapKid.ovr, 90, `ovr=89, pot=90 iken +2 sıçrama tam 90'da durmalı, gelen: ${nearCapKid.ovr}`);
    }
  }
  assert.equal(finalHit, true, "Sv.5 akademi + Brezilya Pilot Kulüp ile U19 finaline çıkılabilmeli");
  // Zaten POT tavanındaysa (ovr === pot) aşmamalı
  nearCapKid.ovr = 90;
  st4.u19CupSeasonDone = 0;
  E.simulateU19YouthCup(st4);
  assert.equal(nearCapKid.ovr, 90, "ovr === pot iken asla artmamalı");
  // stepOneDay ile Gün 185'te otomatik tetiklenme ve kilitlememe kontrolü
  const st4Auto = E.buildNewGameState({ countryId: "TR", clubId: "TR_1_0", chairmanName: "Şevder Yiğit" });
  st4Auto.dayOfSeason = 184;
  st4Auto.pendingEvent = null;
  st4Auto.incomingOffers = [];
  const step185 = E.stepOneDay(st4Auto, { skipMatchBlock: true, suppressRandomEvent: true });
  assert.equal(step185.ok, true, "Gün 185 geçişi çalışmalı");
  assert.equal(st4Auto.u19CupSeasonDone, st4Auto.season, "Gün 185'te U19 kupası otomatik tetiklenmeli");
  assert.ok(st4Auto.lastU19CupReport, "lastU19CupReport kaydedilmeli");
  assert.equal(st4Auto.pendingEvent, null, "U19 kupası pendingEvent ile günü kilitlememeli");
  assert.equal(E.getDayAdvanceBlocker(st4Auto).blocked, false, "U19 kupası gün ilerletme engelini tetiklememeli");
  assertFiniteNumbers(st4, "Post-EVO004");
  console.log("BALANCE-8 PASS: EVO-004 Akademi U19 Gençlik Kupası (POT tavanı, Gün 185 oto-tetik, kilitsiz akış) doğrulandı.");

  // 9. EVO-005: Teknik Direktör Basın Toplantısı & Rakip Hoca Rekabeti
  const st5 = E.buildNewGameState({ countryId: "TR", clubId: "TR_1_0", chairmanName: "Şevder Yiğit" });
  const fbClub = Object.values(st5.clubs).find((c) => c.name.includes("Fenerbahçe"));
  assert.ok(fbClub, "Derbi rakibi Fenerbahçe bulunamadı");
  const derbyMock = { kind: "league", badge: "Süper Lig Derbisi", fixture: { home: st5.userClubId, away: fbClub.id }, isKnockout: false, isFinal: false };
  const euroKoMock = { kind: "euro", badge: "UEFA ŞL Çeyrek Final", fixture: { home: st5.userClubId, away: Object.keys(st5.euroClubs)[0] }, isKnockout: true, isFinal: false };
  const normalOppId = st5.divisions[0].clubIds.find((id) => id !== st5.userClubId && !E.isDerbyMatch(st5.clubs[st5.userClubId], st5.clubs[id]));
  const normalMock = { kind: "league", badge: "Normal Lig", fixture: { home: st5.userClubId, away: normalOppId }, isKnockout: false, isFinal: false };

  assert.equal(E.getBigMatchManagerBriefing(st5, normalMock), null, "Normal lig maçında büyük maç brifingi çıkmamalı");
  const quotesBySchool = new Set();
  for (const sch of ["gegenpress", "possession", "counter", "youth", "catenaccio"]) {
    st5.manager.schoolId = sch;
    const br = E.getBigMatchManagerBriefing(st5, derbyMock);
    assert.ok(br && br.isDerby && typeof br.quote === "string" && br.quote.length > 25, `${sch} ekolü için brifing üretilemedi`);
    quotesBySchool.add(br.quote);
  }
  assert.equal(quotesBySchool.size, 5, "5 teknik direktör ekolü için 5 farklı analiz cümlesi üretilmeli");
  const euroBr = E.getBigMatchManagerBriefing(st5, euroKoMock);
  assert.ok(euroBr && euroBr.isEuroKo, "UEFA eleme maçında da brifing üretilmeli");

  // Yanıtlanmamış brifing gün atlama engelini tetiklememeli
  st5.dayOfSeason = 5;
  st5.pendingEvent = null;
  st5.incomingOffers = [];
  assert.equal(E.getDayAdvanceBlocker(st5).blocked, false, "Yanıtlanmamış hoca brifingi günü kilitlememeli");

  const rSup = E.respondManagerBriefing(st5, "support");
  assert.equal(rSup.ok, true, "Hocaya Tam Destek çalışmalı");
  assert.equal(E.respondManagerBriefing(st5, "calm").ok, false, "Aynı gün 2. kez yanıtlanamamalı");
  st5.dayOfSeason = 6;
  const rCalm = E.respondManagerBriefing(st5, "calm");
  assert.equal(rCalm.ok, true, "Ertesi maç gününde Sakin Kal çalışmalı");
  assertFiniteNumbers(st5, "Post-EVO005");
  console.log("BALANCE-9 PASS: EVO-005 Teknik Direktör Basın Brifingi (5 ekol, destek/sakin, kilitsiz akış) doğrulandı.");

  // 10. EVO-007: Kulüp Efsaneleri & Forma Numarası Emekliliği (Hall of Fame)
  const st7 = E.buildNewGameState({ countryId: "TR", clubId: "TR_1_0", chairmanName: "Şevder Yiğit" });
  delete st7.clubLegends;
  delete st7.clubLegendCandidates;
  delete st7.retiredJerseys;
  E.ensureV12Fields(st7);
  assert.ok(Array.isArray(st7.clubLegends) && Array.isArray(st7.clubLegendCandidates) && Array.isArray(st7.retiredJerseys), "Eski kayıtlarda EVO-007 alanları otomatik başlatılmalı");
  assert.ok(st7.squad.every((p) => Number.isInteger(p.jerseyNumber) && p.jerseyNumber >= 1 && p.jerseyNumber <= 99), "Her oyuncuya geçerli forma numarası atanmalı");

  const rookie = st7.squad[0];
  rookie.seasonsAtClub = 1;
  rookie.goals = 3;
  st7.trophies = [];
  assert.equal(E.isEligibleClubLegend(st7, rookie).eligible, false, "1 sezon/3 gol/0 kupa oyuncu efsane adayı olmamalı");

  const loyalHero = { ...st7.squad[1], id: "leg_loyal_1", name: "Hakan Efsane", pos: "OS", age: 35, ovr: 82, seasonsAtClub: 4, jerseyNumber: 10, goals: 12 };
  assert.equal(E.isEligibleClubLegend(st7, loyalHero).eligible, true, "3+ sezon sadakat efsane adayı olmalı");

  const goalMachine = { ...st7.squad[2], id: "leg_goals_1", name: "Metin Golmakinesi", pos: "FV", age: 31, ovr: 84, seasonsAtClub: 1, jerseyNumber: 9, goals: 54 };
  assert.equal(E.isEligibleClubLegend(st7, goalMachine).eligible, true, "50+ gol atan oyuncu efsane adayı olmalı");

  const appSp7 = (D.apparelSponsors || []).find((s) => s.id === st7.apparelSponsorId) || { merchMult: 1 };
  const merchBefore = E.calcWeeklyMerchIncome(st7, appSp7);
  const candRes = E.evaluateClubLegendCandidate(st7, loyalHero, "retired");
  assert.equal(candRes.added, true, "Uygun efsane adayı listeye eklenmeli");
  st7.pendingEvent = null;
  st7.incomingOffers = [];
  assert.equal(E.getDayAdvanceBlocker(st7).blocked, false, "Efsane adaylığı günü kilitlememeli");

  const indRes = E.inductClubLegend(st7, candRes.candidate.id, true);
  assert.equal(indRes.ok, true, "Efsane Onur Listesi'ne eklenebilmeli");
  assert.equal(st7.clubLegends.length, 1, "clubLegends 1 olmalı");
  assert.ok(st7.retiredJerseys.includes(10), "#10 forma emekli edilmeli");
  assert.equal(st7.squad.some((p) => p.jerseyNumber === 10), false, "Emekli edilen #10 aktif kadroda kalmamalı");
  assert.equal(E.getClubLegendsMerchBonus(st7), 0.015, "1 efsane +%1.5 bonus vermeli");
  const merchAfter = E.calcWeeklyMerchIncome(st7, appSp7);
  assert.ok(merchAfter > merchBefore, `Forma geliri artmalı (${merchAfter} > ${merchBefore})`);

  // %9 üst sınır kontrolü (8 efsane)
  for (let i = 0; i < 7; i++) {
    st7.clubLegends.push({ id: "cap_" + i, name: "Efsane " + i, pos: "OS", jerseyNumber: 20 + i, jerseyRetired: true });
  }
  assert.equal(E.getClubLegendsMerchBonus(st7), 0.09, "Efsane forma bonusu %9 üst sınırını aşmamalı");
  assertFiniteNumbers(st7, "Post-EVO007");
  console.log("BALANCE-10 PASS: EVO-007 Kulüp Efsaneleri & Forma Emekliliği (geriye dönük uyum, %1.5-%9 bonus tavanı, çakışmasız forma) doğrulandı.");

  // 11. Transfermarkt Genişletilmiş Veritabanı, Sabit Karikatürler & Gerçekçi Transfer Piyasası Kademeleri
  const C = sandbox.CartoonArt;
  assert.ok(C, "CartoonArt yüklenemedi!");
  assert.ok(C.getLikenessCount() >= 260, `En az 260 yıldız karikatür profili bekleniyordu, bulunan: ${C.getLikenessCount()}`);

  const st11 = E.buildNewGameState({ countryId: "TR", clubId: "TR_1_0", chairmanName: "Şevder Yiğit" });
  assert.ok(st11.transferPool.length >= 750, `Genişletilmiş transfer havuzu >= 750 bekleniyordu, bulunan: ${st11.transferPool.length}`);
  const expectedStars = [
    "Kylian Mbappé", "Lionel Messi", "Cristiano Ronaldo", "Martin Ødegaard",
    "Kevin De Bruyne", "Bruno Fernandes", "Merih Demiral", "Yusuf Sarı"
  ];
  for (const starName of expectedStars) {
    assert.ok(
      st11.transferPool.some((p) => p.name === starName) || st11.squad.some((p) => p.name === starName),
      `Transfermarkt oyuncusu havuzda bulunamadı: ${starName}`
    );
  }

  // Eski kayıtlara otomatik senkronizasyon (syncTransferDatabase)
  const beforeLen = st11.transferPool.length;
  st11.transferPool = st11.transferPool.filter((p) => p.name !== "Lionel Messi" && p.name !== "Martin Ødegaard");
  delete st11.transferDbStamp;
  E.ensureV12Fields(st11);
  assert.equal(st11.transferPool.some((p) => p.name === "Lionel Messi"), true, "syncTransferDatabase Lionel Messi'yi eski kayda eklemeli");
  assert.equal(st11.transferPool.some((p) => p.name === "Martin Ødegaard"), true, "syncTransferDatabase Martin Ødegaard'ı eski kayda eklemeli");
  assert.equal(st11.transferPool.length, beforeLen, "syncTransferDatabase mükerrer kayıt oluşturmamalı");

  // Gerçekçi Transfer Çalımı & Alıcı Kademesi (Başakşehir FK asla Kylian Mbappé için çalıma giremez!)
  const mbappe = st11.transferPool.find((p) => p.name === "Kylian Mbappé");
  assert.ok(mbappe && mbappe.ovr >= 90, "Kylian Mbappé havuzda OVR >= 90 olmalı");
  const mbappeHijackers = E.getEligibleHijackRivals(st11, mbappe, Math.max(mbappe.askingPrice, 160000000));
  assert.ok(mbappeHijackers.length >= 3, "Mbappé için en az 3 süper elit rakip kulüp bulunmalı");
  const forbiddenForMbappe = ["Başakşehir FK", "Göztepe", "Eyüpspor", "Trabzonspor", "Galatasaray", "Fenerbahçe", "Beşiktaş", "SL Benfica", "Sporting CP"];
  for (const rv of mbappeHijackers) {
    assert.equal(rv.tier, "super_elite", `Mbappé çalımına sadece super_elite girebilir, gelen: ${rv.club} (${rv.tier})`);
    assert.equal(forbiddenForMbappe.includes(rv.club), false, `${rv.club} asla Mbappé transfer çalımına girememeli!`);
  }
  const mbappeBuyers = E.getRealisticBuyerPool(mbappe.ovr, 160000000);
  assert.equal(mbappeBuyers.includes("Başakşehir FK"), false, "Başakşehir FK 91 OVR/160M€ alıcı havuzunda olamaz");
  assert.equal(mbappeBuyers.includes("Galatasaray"), false, "Galatasaray 91 OVR/160M€ alıcı havuzunda olamaz");

  const midPlayer = { name: "Test Orta Seviye", ovr: 73, value: 3000000, askingPrice: 3500000, sellerClub: "Samsunspor" };
  const midHijackers = E.getEligibleHijackRivals(st11, midPlayer, 3500000);
  assert.ok(midHijackers.some((r) => r.club === "Başakşehir FK"), "Başakşehir FK 73 OVR / 3.5M€ oyuncu için çalıma girebilmeli");
  assert.equal(midHijackers.some((r) => r.tier === "super_elite"), false, "Real Madrid 73 OVR / 3.5M€ oyuncu için çalıma girmemeli");
  const lowBuyers = E.getRealisticBuyerPool(71, 2500000);
  assert.ok(lowBuyers.includes("Başakşehir FK"), "Başakşehir FK 71 OVR oyuncu alıcı havuzunda olmalı");
  assert.equal(lowBuyers.includes("Real Madrid"), false, "Real Madrid 71 OVR oyuncu alıcı havuzunda olmamalı");

  // Sabit & Gerçekçi Karikatür Doğrulaması (Aksansız eşleşme + Determinizm)
  const profOde1 = C.resolveTraitProfile({ name: "Martin Ødegaard", age: 27 });
  const profOde2 = C.resolveTraitProfile({ name: "martin odegaard", age: 27 });
  assert.deepEqual(profOde1.skin, profOde2.skin, "Ødegaard aksansız aramada aynı ten profilini vermeli");
  assert.equal(profOde1.hairStyle, profOde2.hairStyle, "Ødegaard aksansız aramada aynı saç stilini vermeli");
  const profMba1 = C.resolveTraitProfile({ name: "Kylian Mbappé", age: 27 });
  const profMba2 = C.resolveTraitProfile({ name: "kylian mbappe", age: 27 });
  assert.equal(profMba1.hairColor, profMba2.hairColor, "Mbappé aksansız aramada aynı saç rengini vermeli");
  for (const sampleName of ["Lionel Messi", "Cristiano Ronaldo", "Kylian Mbappé", "Martin Ødegaard", "Kevin De Bruyne", "Örnek Genç Yetenek"]) {
    const svg = C.renderPlayerAvatar({ name: sampleName, age: 25, morale: 80 }, { primary: "#a90432", secondary: "#fdb912" }, 48);
    assert.ok(svg.includes("<svg") && !svg.includes("NaN") && !svg.includes("undefined"), `Geçersiz avatar SVG: ${sampleName}`);
  }
  console.log(`BALANCE-11 PASS: Transfermarkt ${st11.transferPool.length} oyuncu havuzu, ${C.getLikenessCount()} yıldız karikatürü ve gerçekçi kademeli transfer piyasası doğrulandı.`);

  // 12. Issues #1-#6: Kulüp Bazlı Kredi, Esnek & Tam Borç Kapatma, Yıllık Başkanlık Seçimi & Gelişmiş Sosyal Medya
  const stCity = E.buildNewGameState({ countryId: "EN", tierIndex: 0, clubIndex: 0, chairmanName: "Şevder Yiğit" });
  const stGs = E.buildNewGameState({ countryId: "TR", tierIndex: 0, clubIndex: 0, chairmanName: "Şevder Yiğit" });
  const stTier2 = E.buildNewGameState({ countryId: "TR", tierIndex: 1, clubIndex: 0, chairmanName: "Şevder Yiğit" });

  const pkgsCity = E.getClubLoanPackages(stCity);
  const pkgsGs = E.getClubLoanPackages(stGs);
  const pkgsT2 = E.getClubLoanPackages(stTier2);
  assert.equal(pkgsCity.length, 4, "4 kredi paketi bulunmalı");
  assert.ok(pkgsCity[0].principal > pkgsGs[0].principal && pkgsGs[0].principal > pkgsT2[0].principal,
    `Kulüp bazlı kredi ölçeklemesi hatalı: EN=${pkgsCity[0].principal}, GS=${pkgsGs[0].principal}, T2=${pkgsT2[0].principal}`);
  assert.ok(pkgsGs.every((p) => p.interestRate >= 0.20 && p.weeks <= 30), "Faiz >= %20 ve taksit sayısı <= 30 hafta olmalı");

  stGs.cash = 80000000;
  stGs.debt = 0;
  stGs.weeklyDebtPayment = 0;
  const loanTake = E.takeLoanPackage(stGs, "short_cash");
  assert.equal(loanTake.ok, true, "Kısa vadeli kredi kullanılabilmeli");
  const debtAfterLoan = stGs.debt;
  const weeklyAfterLoan = stGs.weeklyDebtPayment;
  assert.ok(debtAfterLoan > loanTake.pkg.principal && weeklyAfterLoan > 0, "Borç ve haftalık taksit pozitif olmalı");

  const partPay = E.payDebtAmount(stGs, 1500000);
  assert.equal(partPay.ok, true, "İstenilen miktarda kısmi borç ödenebilmeli");
  assert.equal(stGs.debt, debtAfterLoan - 1500000, "Kısmi ödeme borcu tam düşürmeli");
  assert.ok(stGs.weeklyDebtPayment < weeklyAfterLoan, "Kısmi ödeme sonrası haftalık taksit azalmalı");

  const fullPay = E.payOffAllDebt(stGs);
  assert.equal(fullPay.ok, true, "Tüm borçlar tek seferde kapatılabilmeli");
  assert.equal(stGs.debt, 0, "Tüm borç kapatma sonrası borç 0 olmalı");
  assert.equal(stGs.weeklyDebtPayment, 0, "Tüm borç kapatma sonrası haftalık taksit 0 olmalı");

  // Her sezon sonu (Sezon 1 bitiminde!) Başkanlık Seçimi tetiklenmesi (Issue #6)
  const stElec = E.buildNewGameState({ countryId: "TR", clubId: "TR_1_0", chairmanName: "Şevder Yiğit" });
  stElec.electionMode = true;
  stElec.dayOfSeason = 335;
  stElec.pendingEvent = null;
  stElec.incomingOffers = [];
  const endS1 = E.stepOneDay(stElec, { skipMatchBlock: true });
  assert.equal(endS1.ok, true, "Sezon 1 bitişi tamamlanmalı");
  assert.ok(stElec.pendingElection && stElec.pendingElection.term === 1, "Sezon 1 bitiminde yıllık Başkanlık Seçimi tetiklenmeli!");

  // Gelişmiş Sosyal Medya Merkezi (Issue #3)
  const socSumBefore = E.getSocialHubSummary(stGs);
  assert.ok(socSumBefore.followers >= 1000000 && socSumBefore.canPublish && socSumBefore.trends.length >= 3, "Sosyal medya özeti eksik");
  const pubRes = E.publishPresidentSocialPost(stGs, "transfer_tease");
  assert.equal(pubRes.ok, true, "Başkan resmi paylaşım yapabilmeli");
  assert.equal(pubRes.post.verified, true, "Resmi paylaşım doğrulanmış olmalı");
  assert.ok(E.getSocialHubSummary(stGs).followers > socSumBefore.followers, "Resmi paylaşım takipçi artırmalı");
  assert.equal(E.publishPresidentSocialPost(stGs, "thank_fans").ok, false, "5 günlük paylaşım bekleme süresi korunmalı");
  const likesBefore = pubRes.post.likes;
  const likeRes = E.likeSocialPost(stGs, pubRes.post.id);
  assert.equal(likeRes.ok, true, "Gönderi beğenilebilmeli");
  assert.equal(likeRes.likes, likesBefore + 1, "Beğeni sayısı 1 artmalı");
  assertFiniteNumbers(stGs, "Post-Issues1to6");
  console.log("BALANCE-12 PASS: Kulüp bazlı kredi, kısmi/tam borç kapatma, her sezon sonu Başkanlık Seçimi ve Gelişmiş Sosyal Medya Merkezi doğrulandı.");

  // 13. Issue #7 (Sonucu Atla), Gerçekçi Maç Motoru (Köy Takımı vs Bayern) & Sosyal Medya Stabilitesi
  let bayernWins = 0;
  let villageWins = 0;
  const totalSim = 120;
  for (let i = 0; i < totalSim; i++) {
    const stV = E.buildNewGameState({ countryId: "TR", tierIndex: 1, clubIndex: 0, chairmanName: "Şevder Yiğit" });
    stV.squad.forEach((p) => { p.ovr = 60; });
    stV.clubs[stV.userClubId].ovr = 60;
    stV.dayOfSeason = 14;
    const f0 = stV.preSeasonFriendlies[0];
    f0.played = false;
    const oppId = f0.home === stV.userClubId ? f0.away : f0.home;
    f0.home = stV.userClubId;
    f0.away = oppId;
    const oppObj = stV.clubs[oppId] || stV.euroClubs[oppId];
    oppObj.ovr = 88; // Bayern seviyesi
    const sess = E.createLiveMatchSession(stV);
    sess.skipInteractive = true;
    while (!sess.finished) E.stepLiveMatchMinute(stV, sess);
    if (sess.ag > sess.hg) bayernWins++;
    else if (sess.hg > sess.ag) villageWins++;
  }
  assert.ok(bayernWins >= Math.round(totalSim * 0.88), `Bayern (88) vs Köy Takımı (60) >= %88 kazanmalıydı, gelen: ${bayernWins}/${totalSim}`);
  assert.ok(villageWins <= Math.round(totalSim * 0.05), `Köy Takımı (60) vs Bayern (88) <= %5 kazanmalıydı, gelen: ${villageWins}/${totalSim}`);

  // Maç öncesi ve maç ortası Sonucu Atla (simulateMatchToResult)
  const stSkip1 = E.buildNewGameState({ countryId: "TR", tierIndex: 0, clubIndex: 0, chairmanName: "Şevder Yiğit" });
  stSkip1.dayOfSeason = 14;
  stSkip1.preSeasonFriendlies[0].played = false;
  const preSkip = E.simulateMatchToResult(stSkip1);
  assert.equal(preSkip.ok, true, "Maç öncesi Sonucu Atla çalışmalı");
  assert.equal(preSkip.session.finished, true, "Simüle edilen maç bitmiş olmalı");
  assert.ok(preSkip.summary?.matchReport && Number.isFinite(preSkip.session.hg) && Number.isFinite(preSkip.session.ag), "Geçerli maç raporu üretilmeli");

  const stSkip2 = E.buildNewGameState({ countryId: "TR", tierIndex: 0, clubIndex: 0, chairmanName: "Şevder Yiğit" });
  stSkip2.dayOfSeason = 14;
  stSkip2.preSeasonFriendlies[0].played = false;
  const midSess = E.createLiveMatchSession(stSkip2);
  for (let mm = 0; mm < 25 && !midSess.finished; mm++) {
    const r = E.stepLiveMatchMinute(stSkip2, midSess);
    if (r?.decision && midSess.pendingDecision) E.resolveLiveMatchDecision(stSkip2, midSess, 0);
  }
  const midSkip = E.simulateMatchToResult(stSkip2, midSess);
  assert.equal(midSkip.ok, true, "Maç ortası Sonucu Atla çalışmalı");
  assert.equal(midSkip.session.finished, true, "Maç ortası atlama sonrası maç bitmiş olmalı");

  // Sosyal Medya eski kayıt / bozuk veri normalizasyonu
  const stSoc = E.buildNewGameState({ countryId: "TR", tierIndex: 0, clubIndex: 0, chairmanName: "Şevder Yiğit" });
  stSoc.socialMeta.followers = NaN;
  stSoc.socialFeed = [{ name: "Eski Gönderi", text: "Test mesajı #Galatasaray", likes: NaN }];
  E.ensureV12Fields(stSoc);
  assert.ok(Number.isFinite(stSoc.socialMeta.followers) && stSoc.socialMeta.followers >= 10000, "NaN followers otomatik onarılmalı");
  assert.ok(stSoc.socialFeed.length >= 2, "Sosyal medya akışı başlangıç gönderileriyle dolmalı");
  assert.ok(stSoc.socialFeed.every((p) => typeof p.id === "string" && p.id.length > 0 && Number.isFinite(p.likes) && p.author && p.category), "Tüm sosyal medya gönderileri eksiksiz normalize edilmeli");
  assert.equal(E.likeSocialPost(stSoc, stSoc.socialFeed[0].id).ok, true, "Normalize edilen eski gönderi beğenilebilmeli");
  console.log(`BALANCE-13 PASS: Maç gerçekçiliği (Bayern ${bayernWins}/${totalSim}, Köy ${villageWins}/${totalSim}), Sonucu Atla ve Sosyal Medya stabilitesi doğrulandı.`);

  // 14. Issue #8 (6 Aylık Sponsorluk Yenilemesi) & Issue #9 (Zorlaştırılmış Transfer ve Kiralama Pazarlığı)
  const stSp = E.buildNewGameState({ countryId: "TR", tierIndex: 0, clubIndex: 0, chairmanName: "Şevder Yiğit" });
  const namingPick = D.stadiumNamingSponsors.find((s) => s.id !== "none" && E.getClubPrestige(stSp) >= s.minPrestige);
  if (namingPick) assert.equal(E.signStadiumNamingSponsor(stSp, namingPick.id).ok, true, "Stadyum isim sponsoru imzalanabilmeli");
  const spInit = E.getSponsorContractStatus(stSp);
  assert.equal(spInit.termDays, 168, "Sponsorluk süresi 6 ay (168 gün) olmalı");
  assert.equal(spInit.shirt.daysLeft, 168, "Göğüs sponsoru 168 gün ile başlamalı");
  assert.equal(spInit.shirt.canRenewSame, false, "Yeni imzalanan göğüs sponsoru hemen tekrar yenilenememeli");
  assert.equal(spInit.apparel.daysLeft, 168, "Forma tedarikçisi 168 gün ile başlamalı");
  const inboxBeforeExp = stSp.inbox.length;
  for (let d = 0; d < E.SPONSOR_TERM_DAYS; d++) {
    E.tickSponsorContractsDaily(stSp);
  }
  const spExpired = E.getSponsorContractStatus(stSp);
  assert.equal(spExpired.shirt.expired, true, "168 gün sonunda göğüs sponsoru süresi dolmalı");
  assert.equal(spExpired.shirt.daysLeft, 0, "Süresi dolan göğüs sponsorunda 0 gün kalmalı");
  assert.equal(spExpired.shirt.canRenewSame, true, "Süresi dolan göğüs sponsoru yenilenebilir olmalı");
  assert.equal(spExpired.apparel.expired, true, "168 gün sonunda forma tedarikçisi süresi dolmalı");
  if (namingPick) assert.equal(spExpired.naming.expired, true, "168 gün sonunda stadyum isim sponsoru süresi dolmalı");
  assert.ok(stSp.inbox.length > inboxBeforeExp, "Süresi dolan sponsorluk için Gelen Kutusu bildirimi düşmeli");

  assert.equal(E.signMainSponsor(stSp, stSp.sponsorId).ok, true, "Süresi dolan göğüs sponsoru 6 aylık yenilenebilmeli");
  assert.equal(E.signApparelSponsor(stSp, stSp.apparelSponsorId).ok, true, "Süresi dolan forma tedarikçisi 6 aylık yenilenebilmeli");
  if (namingPick) assert.equal(E.signStadiumNamingSponsor(stSp, namingPick.id).ok, true, "Süresi dolan stadyum isim sponsoru 6 aylık yenilenebilmeli");
  const spRenewed = E.getSponsorContractStatus(stSp);
  assert.equal(spRenewed.shirt.daysLeft, 168, "Yenilenen göğüs sponsoru 168 güne sıfırlanmalı");
  assert.equal(spRenewed.shirt.expired, false, "Yenilenen göğüs sponsoru aktif olmalı");
  assert.equal(spRenewed.apparel.daysLeft, 168, "Yenilenen forma tedarikçisi 168 güne sıfırlanmalı");

  // Issue #9: Daha zor bonservis ve kiralama pazarlığı
  const stHard = E.buildNewGameState({ countryId: "TR", tierIndex: 0, clubIndex: 0, chairmanName: "Şevder Yiğit" });
  stHard.cash = 150000000;
  const hardTarget = stHard.transferPool.find((p) =>
    p.transferStatus === "club" && p.ovr >= 74 && p.ovr <= 80 && p.askingPrice >= 5000000 &&
    E.getPlayerTransferInterest(stHard, p).code !== "no"
  );
  assert.ok(hardTarget, "Zorluk testi için sözleşmeli hedef oyuncu bulunmalı");
  const lowBuy = E.submitClubOfferStage1(stHard, {
    player: hardTarget,
    dealMode: "buy",
    offerFee: Math.round(hardTarget.askingPrice * 0.85),
    installmentWeeks: 0,
    installmentTotal: 0,
    sellOn: 0,
    perfBonus: 0,
    clubPatience: 100
  });
  assert.equal(lowBuy.clubAccepted, false, "Sözleşmeli as oyuncuda %85 teklif artık kabul edilmemeli");

  const lowLoan = E.submitClubOfferStage1(stHard, {
    player: hardTarget,
    dealMode: "loan_opt",
    offerFee: Math.round(hardTarget.value * 0.08),
    loanBuyOption: true,
    clubPatience: 100
  });
  assert.equal(lowLoan.clubAccepted, false, "Sözleşmeli oyuncuda %8 düşük kiralama bedeli kabul edilmemeli");
  assert.ok((lowLoan.counterClub?.offerFee || 0) >= Math.round(hardTarget.value * 0.14), `Kiralama karşı teklifi gerçekçi biçimde yüksek olmalı: ${lowLoan.counterClub?.offerFee}`);

  // Aşama 2 kiralama maaş zorluğu: %85 maaş teklifi kabul edilmemeli
  const lowLoanWage = E.submitPlayerContractStage2(stHard, {
    player: hardTarget,
    clubAgreed: true,
    agreedClubTerms: {
      dealMode: "loan_opt",
      isLoan: true,
      isMandatoryLoan: false,
      upfront: lowLoan.counterClub?.offerFee || Math.round(hardTarget.value * 0.2),
      instWeeks: 0,
      instTotal: 0,
      sellOn: 0,
      perfBonus: 0,
      wantBuyOption: true,
      buyOptionFee: Math.round(hardTarget.value * 1.15)
    },
    squadRole: "starter",
    offerWage: Math.round(hardTarget.wage * 0.85),
    signingBonusOffer: 0,
    contractYears: 1,
    releaseClauseMult: 0,
    playerPatience: 100
  });
  assert.equal(lowLoanWage.accepted, false, "Kiralamada oyuncunun maaşının %85'i artık kabul edilmemeli");
  assertFiniteNumbers(stSp, "Post-Issue8-Sponsors");
  assertFiniteNumbers(stHard, "Post-Issue9-Transfers");
  console.log("BALANCE-14 PASS: 6 aylık (168 gün) sponsorluk yenilemesi (#8) ve zorlaştırılmış bonservis/kiralama pazarlığı (#9) doğrulandı.");

  console.log("ALL HEADLESS BALANCE, V15 SELF-EVOLUTION, V16/V17 EVO-001..007 & ISSUES #1-#10 TESTS PASSED!");
}

main();
