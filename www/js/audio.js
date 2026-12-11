/* ==========================================================================
   BAŞKAN: EFSANE TAKIM — Next-Gen Web Audio Stadyum & Maç Akustik Motoru (v13)
   - Sıfır harici dosya bağımlılığı (saf tarayıcı içi akustik sentez)
   - Pink-noise formantlı gerçekçi tribün uğultusu & dinamik heyecan seviyesi
   - Bilyeli (pea-trill) + nefes katmanlı hakem düdüğü (başlama, faul, penaltı, bitiş)
   - Çok katmanlı gol patlaması, alkış dalgası, stadyum brass fanfarı & rakip gol iniltisi
   - Modal alüminyum direk çınlaması, deri top vuruşu, kart yuhalaması, kritik karar nabzı,
     kasa/sponsor çanı ve kupa zaferi fanfarı
   - 3 Ses Modu: "all" (Tümü + Tribün), "sfx" (Sadece Efektler), "mute" (Sessiz)
   ========================================================================== */

window.SoundFX = (function () {
  let ctx = null;
  let masterGain = null;
  let compressor = null;
  let soundMode = "all"; // "all" | "sfx" | "mute"
  let ambienceNodes = null;
  let chantTimer = null;
  let pinkNoiseBuffer = null;
  let whiteNoiseBuffer = null;

  function ensureContext() {
    if (soundMode === "mute") return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtx();
        compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -14;
        compressor.knee.value = 18;
        compressor.ratio.value = 4;
        compressor.attack.value = 0.005;
        compressor.release.value = 0.16;

        masterGain = ctx.createGain();
        masterGain.gain.value = 0.88;
        masterGain.connect(compressor);
        compressor.connect(ctx.destination);
      } catch {
        return null;
      }
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function getOut() {
    return masterGain || ctx?.destination;
  }

  function getWhiteNoiseBuffer(ac) {
    if (whiteNoiseBuffer && whiteNoiseBuffer.sampleRate === ac.sampleRate) return whiteNoiseBuffer;
    const len = ac.sampleRate * 2;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    whiteNoiseBuffer = buf;
    return buf;
  }

  /* Paul Kellet 1/f Pink Noise — Gerçek insan kalabalığı ve tribün akustiği için doğal spektrum */
  function getPinkNoiseBuffer(ac) {
    if (pinkNoiseBuffer && pinkNoiseBuffer.sampleRate === ac.sampleRate) return pinkNoiseBuffer;
    const len = ac.sampleRate * 3;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    pinkNoiseBuffer = buf;
    return buf;
  }

  /* Gerçekçi Fox-40 / Bilyeli Hakem Düdüğü (Çift osilatör + FM/AM bilye titreşimi + nefes havası) */
  function playWhistle(kind = "kickoff") {
    const ac = ensureContext();
    if (!ac) return;
    const out = getOut();
    const now = ac.currentTime;

    function burst(start, dur, baseFreq = 2710) {
      const osc1 = ac.createOscillator();
      const osc2 = ac.createOscillator();
      const harm = ac.createOscillator();
      const lfo = ac.createOscillator();
      const lfoFm = ac.createGain();
      const lfoAm = ac.createGain();
      const toneGain = ac.createGain();
      const envGain = ac.createGain();

      osc1.type = "sine";
      osc2.type = "sine";
      harm.type = "triangle";

      osc1.frequency.setValueAtTime(baseFreq, start);
      osc1.frequency.linearRampToValueAtTime(baseFreq + 70, start + dur * 0.35);
      osc1.frequency.linearRampToValueAtTime(baseFreq - 30, start + dur);

      osc2.frequency.setValueAtTime(baseFreq + 42, start);
      osc2.frequency.linearRampToValueAtTime(baseFreq + 115, start + dur * 0.35);
      osc2.frequency.linearRampToValueAtTime(baseFreq + 8, start + dur);

      harm.frequency.setValueAtTime(baseFreq * 2.01, start);

      lfo.type = "sine";
      lfo.frequency.setValueAtTime(36, start);
      lfoFm.gain.setValueAtTime(75, start);
      lfoAm.gain.setValueAtTime(0.18, start);
      lfo.connect(lfoFm);
      lfoFm.connect(osc1.frequency);
      lfoFm.connect(osc2.frequency);
      lfo.connect(lfoAm);
      lfoAm.connect(toneGain.gain);

      const harmGain = ac.createGain();
      harmGain.gain.value = 0.08;
      toneGain.gain.value = 0.85;

      envGain.gain.setValueAtTime(0.0001, start);
      envGain.gain.linearRampToValueAtTime(0.095, start + 0.018);
      envGain.gain.setValueAtTime(0.088, start + Math.max(0.03, dur - 0.035));
      envGain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc1.connect(toneGain);
      osc2.connect(toneGain);
      harm.connect(harmGain);
      harmGain.connect(toneGain);
      toneGain.connect(envGain);
      envGain.connect(out);

      // Nefes üfleme hava türbülansı
      const air = ac.createBufferSource();
      air.buffer = getWhiteNoiseBuffer(ac);
      const airBp = ac.createBiquadFilter();
      airBp.type = "bandpass";
      airBp.frequency.value = 3400;
      airBp.Q.value = 2.4;
      const airGain = ac.createGain();
      airGain.gain.setValueAtTime(0.0001, start);
      airGain.gain.linearRampToValueAtTime(0.028, start + 0.02);
      airGain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      air.connect(airBp);
      airBp.connect(airGain);
      airGain.connect(out);

      osc1.start(start);
      osc2.start(start);
      harm.start(start);
      lfo.start(start);
      air.start(start);

      const stopAt = start + dur + 0.025;
      osc1.stop(stopAt);
      osc2.stop(stopAt);
      harm.stop(stopAt);
      lfo.stop(stopAt);
      air.stop(stopAt);
    }

    if (kind === "fulltime") {
      burst(now, 0.21, 2740);
      burst(now + 0.27, 0.21, 2740);
      burst(now + 0.54, 0.58, 2670);
    } else if (kind === "halftime") {
      burst(now, 0.20, 2730);
      burst(now + 0.27, 0.44, 2680);
    } else if (kind === "penalty") {
      burst(now, 0.46, 2860);
    } else if (kind === "foul") {
      burst(now, 0.25, 2840);
    } else {
      burst(now, 0.34, 2710);
    }
  }

  /* Tok Deri Top Vuruşu (Sub-bass darbe + kısa deri temas şaplağı) */
  function playKick(power = 0.85) {
    const ac = ensureContext();
    if (!ac) return;
    const out = getOut();
    const now = ac.currentTime;
    const p = Math.max(0.35, Math.min(1.25, power));

    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(158 + p * 38, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.095);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18 * p, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.115);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.125);

    const slap = ac.createBufferSource();
    slap.buffer = getWhiteNoiseBuffer(ac);
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1550 + p * 400;
    bp.Q.value = 1.6;
    const sGain = ac.createGain();
    sGain.gain.setValueAtTime(0.001, now);
    sGain.gain.linearRampToValueAtTime(0.075 * p, now + 0.004);
    sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);
    slap.connect(bp);
    bp.connect(sGain);
    sGain.connect(out);
    slap.start(now);
    slap.stop(now + 0.032);
  }

  /* Alüminyum Kale Direği Çınlaması (İnharmonik modal rezonans + şaşkın tribün "OOOOH!") */
  function playPostHit() {
    const ac = ensureContext();
    if (!ac) return;
    const out = getOut();
    const now = ac.currentTime;

    const base = 392;
    const modes = [
      { ratio: 1.0, amp: 0.11, decay: 0.56 },
      { ratio: 2.74, amp: 0.065, decay: 0.38 },
      { ratio: 5.38, amp: 0.032, decay: 0.24 },
      { ratio: 8.85, amp: 0.015, decay: 0.14 }
    ];
    modes.forEach((m) => {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(base * m.ratio, now);
      osc.frequency.exponentialRampToValueAtTime(base * m.ratio * 0.975, now + m.decay);
      g.gain.setValueAtTime(0.0005, now);
      g.gain.linearRampToValueAtTime(m.amp, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + m.decay);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + m.decay + 0.02);
    });

    // Metalik çarpma klik darbesi
    playKick(0.65);

    // Tribünden kısa "OOOOOH!" tepkisi
    const crowd = ac.createBufferSource();
    crowd.buffer = getPinkNoiseBuffer(ac);
    const f = ac.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(840, now + 0.05);
    f.frequency.exponentialRampToValueAtTime(380, now + 0.72);
    f.Q.value = 1.8;
    const cg = ac.createGain();
    cg.gain.setValueAtTime(0.0001, now + 0.05);
    cg.gain.linearRampToValueAtTime(0.13, now + 0.15);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
    crowd.connect(f);
    f.connect(cg);
    cg.connect(out);
    crowd.start(now + 0.05);
    crowd.stop(now + 0.82);
  }

  /* Çok Katmanlı Gol Tribün Patlaması (2 Formantlı Roar + Alkış Krescendo + Stadyum Brass Fanfarı) */
  function playGoalRoar(isUserGoal = true) {
    const ac = ensureContext();
    if (!ac) return;
    const out = getOut();
    const now = ac.currentTime;

    if (!isUserGoal) {
      // Rakip golü: şok olmuş tribün iniltisi
      const groan = ac.createBufferSource();
      groan.buffer = getPinkNoiseBuffer(ac);
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(640, now);
      bp.frequency.exponentialRampToValueAtTime(240, now + 1.15);
      bp.Q.value = 1.6;
      const gg = ac.createGain();
      gg.gain.setValueAtTime(0.001, now);
      gg.gain.linearRampToValueAtTime(0.16, now + 0.16);
      gg.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
      groan.connect(bp);
      bp.connect(gg);
      gg.connect(out);
      groan.start(now);
      groan.stop(now + 1.3);
      return;
    }

    // 1) Çift formantlı stadyum kükremesi (alt göğüs uğultusu + üst insan çığlığı)
    [
      { f0: 460, f1: 980, f2: 640, q: 0.9, peak: 0.24, dur: 2.5 },
      { f0: 1120, f1: 1960, f2: 1220, q: 1.2, peak: 0.15, dur: 2.25 }
    ].forEach((layer) => {
      const src = ac.createBufferSource();
      src.buffer = getPinkNoiseBuffer(ac);
      src.loop = true;
      const flt = ac.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.setValueAtTime(layer.f0, now);
      flt.frequency.linearRampToValueAtTime(layer.f1, now + 0.38);
      flt.frequency.linearRampToValueAtTime(layer.f2, now + layer.dur);
      flt.Q.value = layer.q;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(layer.peak, now + 0.16);
      g.gain.setValueAtTime(layer.peak * 0.82, now + 1.15);
      g.gain.exponentialRampToValueAtTime(0.0001, now + layer.dur);
      src.connect(flt);
      flt.connect(g);
      g.connect(out);
      src.start(now);
      src.stop(now + layer.dur + 0.05);
    });

    // 2) Alkış dalgası (kısa ritmik el çırpma tekstürü)
    for (let k = 0; k < 6; k++) {
      const t = now + 0.28 + k * 0.14;
      const cl = ac.createBufferSource();
      cl.buffer = getWhiteNoiseBuffer(ac);
      const cbp = ac.createBiquadFilter();
      cbp.type = "bandpass";
      cbp.frequency.value = 1450 + (k % 3) * 180;
      cbp.Q.value = 1.9;
      const cg = ac.createGain();
      cg.gain.setValueAtTime(0.0001, t);
      cg.gain.linearRampToValueAtTime(0.042, t + 0.015);
      cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      cl.connect(cbp);
      cbp.connect(cg);
      cg.connect(out);
      cl.start(t);
      cl.stop(t + 0.11);
    }

    // 3) Sıcak Stadyum Brass / Gol Fanfarı (G4 - B4 - D5 - G5)
    [392.0, 493.88, 587.33, 783.99].forEach((freq, i) => {
      const t = now + 0.04 + i * 0.075;
      [-4, 4].forEach((detune) => {
        const osc = ac.createOscillator();
        const lp = ac.createBiquadFilter();
        const g = ac.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, t);
        osc.detune.value = detune;
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(750, t);
        lp.frequency.linearRampToValueAtTime(1950, t + 0.12);
        lp.frequency.exponentialRampToValueAtTime(920, t + 0.85);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.026, t + 0.045);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.88);
        osc.connect(lp);
        lp.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.92);
      });
    });
  }

  /* Kaleci Kurtarışı: Eldiven darbesi + Tribün "OOOOH!" + Alkış */
  function playSaveCrowd() {
    const ac = ensureContext();
    if (!ac) return;
    const out = getOut();
    const now = ac.currentTime;
    playKick(0.55);

    const src = ac.createBufferSource();
    src.buffer = getPinkNoiseBuffer(ac);
    const filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(980, now + 0.03);
    filter.frequency.exponentialRampToValueAtTime(460, now + 0.65);
    filter.Q.value = 1.45;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.001, now + 0.03);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.11);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.start(now + 0.03);
    src.stop(now + 0.76);
  }

  /* Kart / Sert Faul: Hakem düdüğü + Tribün yuhalaması */
  function playCardBoo(isRed = false) {
    const ac = ensureContext();
    if (!ac) return;
    const out = getOut();
    const now = ac.currentTime;
    playWhistle(isRed ? "penalty" : "foul");

    const boo = ac.createBufferSource();
    boo.buffer = getPinkNoiseBuffer(ac);
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(isRed ? 390 : 340, now + 0.14);
    bp.frequency.linearRampToValueAtTime(215, now + (isRed ? 1.35 : 0.85));
    bp.Q.value = 2.4;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, now + 0.14);
    g.gain.linearRampToValueAtTime(isRed ? 0.16 : 0.11, now + 0.26);
    g.gain.exponentialRampToValueAtTime(0.0001, now + (isRed ? 1.4 : 0.9));
    boo.connect(bp);
    bp.connect(g);
    g.connect(out);
    boo.start(now + 0.14);
    boo.stop(now + (isRed ? 1.45 : 0.95));
  }

  /* Kritik Maç Kararı Gerilim Nabzı (Çift kalp atışı sub-bas) */
  function playTension() {
    const ac = ensureContext();
    if (!ac) return;
    const out = getOut();
    const now = ac.currentTime;
    [0, 0.24].forEach((offset, idx) => {
      const t = now + offset;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(idx === 0 ? 78 : 66, t);
      osc.frequency.exponentialRampToValueAtTime(34, t + 0.16);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.10, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.21);
    });
  }

  /* Resmi Transfer İmza Kaşesi + Başarı Akoru */
  function playTransferStamp() {
    const ac = ensureContext();
    if (!ac) return;
    const out = getOut();
    const now = ac.currentTime;
    playKick(0.75);
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const t = now + 0.045 + idx * 0.062;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.065, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  /* Finans / Sponsor / Satış Geliri Çanı */
  function playCash() {
    const ac = ensureContext();
    if (!ac) return;
    const out = getOut();
    const now = ac.currentTime;
    [1318.5, 1975.5].forEach((freq, idx) => {
      const t = now + idx * 0.07;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.06, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.35);
    });
  }

  /* Şampiyonluk & Kupa Zaferi Orkestral Fanfarı */
  function playTrophyFanfare() {
    const ac = ensureContext();
    if (!ac) return;
    const out = getOut();
    const now = ac.currentTime;
    const notes = [
      { f: 523.25, t: 0.0, d: 0.28 },
      { f: 659.25, t: 0.14, d: 0.28 },
      { f: 783.99, t: 0.28, d: 0.32 },
      { f: 1046.5, t: 0.44, d: 0.95 }
    ];
    notes.forEach((n) => {
      const osc = ac.createOscillator();
      const lp = ac.createBiquadFilter();
      const g = ac.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(n.f, now + n.t);
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(2200, now + n.t);
      g.gain.setValueAtTime(0.0001, now + n.t);
      g.gain.linearRampToValueAtTime(0.055, now + n.t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
      osc.connect(lp);
      lp.connect(g);
      g.connect(out);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.04);
    });
  }

  /* Modern Soft UI Dokunuş Tıkı */
  function playClick() {
    const ac = ensureContext();
    if (!ac) return;
    const out = getOut();
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(590, now);
    osc.frequency.exponentialRampToValueAtTime(310, now + 0.032);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.028, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  /* Canlı Stadyum Ambiyansı (2 Formantlı Pink-Noise Tribün + Nefes Alan Dalgalanma + Hafif Tribün Davulu) */
  function startAmbience(isDerby = false) {
    stopAmbience();
    if (soundMode !== "all") return;
    const ac = ensureContext();
    if (!ac) return;
    const out = getOut();
    try {
      const src = ac.createBufferSource();
      src.buffer = getPinkNoiseBuffer(ac);
      src.loop = true;

      const lowFormant = ac.createBiquadFilter();
      lowFormant.type = "bandpass";
      lowFormant.frequency.value = 340;
      lowFormant.Q.value = 0.75;

      const highFormant = ac.createBiquadFilter();
      highFormant.type = "bandpass";
      highFormant.frequency.value = isDerby ? 960 : 780;
      highFormant.Q.value = 1.1;

      const lowGain = ac.createGain();
      lowGain.gain.value = 0.72;
      const highGain = ac.createGain();
      highGain.gain.value = 0.34;

      const swellLfo = ac.createOscillator();
      swellLfo.type = "sine";
      swellLfo.frequency.value = 0.21;
      const swellDepth = ac.createGain();
      swellDepth.gain.value = 0.009;

      const masterAmb = ac.createGain();
      const baseVol = isDerby ? 0.056 : 0.042;
      masterAmb.gain.setValueAtTime(0.0001, ac.currentTime);
      masterAmb.gain.linearRampToValueAtTime(baseVol, ac.currentTime + 0.7);

      swellLfo.connect(swellDepth);
      swellDepth.connect(masterAmb.gain);

      src.connect(lowFormant);
      src.connect(highFormant);
      lowFormant.connect(lowGain);
      highFormant.connect(highGain);
      lowGain.connect(masterAmb);
      highGain.connect(masterAmb);
      masterAmb.connect(out);

      src.start();
      swellLfo.start();
      ambienceNodes = { src, swellLfo, lowFormant, highFormant, masterAmb, baseVol };

      // Hafif ritmik tribün davulu (yalnızca canlı maç atmosferinde derinden)
      let beat = 0;
      chantTimer = setInterval(() => {
        if (!ambienceNodes || soundMode !== "all" || !ctx || ctx.state !== "running") return;
        const pattern = [1, 0, 1, 0.7, 0, 1, 0, 0];
        const amp = pattern[beat % pattern.length];
        beat++;
        if (!amp) return;
        const t = ctx.currentTime;
        const dOsc = ctx.createOscillator();
        const dGain = ctx.createGain();
        dOsc.type = "sine";
        dOsc.frequency.setValueAtTime(86, t);
        dOsc.frequency.exponentialRampToValueAtTime(44, t + 0.09);
        dGain.gain.setValueAtTime(0.0001, t);
        dGain.gain.linearRampToValueAtTime((isDerby ? 0.024 : 0.015) * amp, t + 0.008);
        dGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        dOsc.connect(dGain);
        dGain.connect(out);
        dOsc.start(t);
        dOsc.stop(t + 0.12);
      }, 420);
    } catch {
      ambienceNodes = null;
    }
  }

  /* Atak / Pozisyon Yoğunluğuna Göre Tribün Heyecanını Dinamik Yükselt (0..1) */
  function setCrowdExcitement(level = 0.2) {
    if (!ambienceNodes || !ctx || soundMode !== "all") return;
    const lv = Math.max(0, Math.min(1, Number(level) || 0));
    const now = ctx.currentTime;
    try {
      ambienceNodes.highFormant.frequency.setTargetAtTime(760 + lv * 520, now, 0.25);
      ambienceNodes.masterAmb.gain.setTargetAtTime(ambienceNodes.baseVol * (0.95 + lv * 1.15), now, 0.25);
    } catch {
      // ignore
    }
  }

  function stopAmbience() {
    if (chantTimer) {
      clearInterval(chantTimer);
      chantTimer = null;
    }
    if (!ambienceNodes) return;
    try {
      ambienceNodes.src.stop();
      ambienceNodes.swellLfo.stop();
      ambienceNodes.src.disconnect();
      ambienceNodes.swellLfo.disconnect();
      ambienceNodes.masterAmb.disconnect();
    } catch {
      // ignore
    }
    ambienceNodes = null;
  }

  function setMode(mode) {
    if (!["all", "sfx", "mute"].includes(mode)) return soundMode;
    soundMode = mode;
    if (soundMode !== "all") stopAmbience();
    return soundMode;
  }

  function getMode() {
    return soundMode;
  }

  function setEnabled(val) {
    soundMode = val ? (soundMode === "mute" ? "all" : soundMode) : "mute";
    if (soundMode === "mute") stopAmbience();
    return soundMode !== "mute";
  }

  function isEnabled() {
    return soundMode !== "mute";
  }

  function playDeadlineTick() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    try {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.045);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(g);
      g.connect(getOut());
      osc.start(now);
      osc.stop(now + 0.06);
    } catch { /* ignore */ }
  }

  function playSkillUnlock() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    try {
      notes.forEach((f, idx) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = "triangle";
        const t = now + idx * 0.07;
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.11, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(g);
        g.connect(getOut());
        osc.start(t);
        osc.stop(t + 0.30);
      });
    } catch { /* ignore */ }
  }

  return {
    setMode,
    getMode,
    setEnabled,
    isEnabled,
    playWhistle,
    playKick,
    playPostHit,
    playGoalRoar,
    playSaveCrowd,
    playCardBoo,
    playTension,
    playTransferStamp,
    playCash,
    playTrophyFanfare,
    playDeadlineTick,
    playSkillUnlock,
    playClick,
    startAmbience,
    setCrowdExcitement,
    stopAmbience
  };
})();
