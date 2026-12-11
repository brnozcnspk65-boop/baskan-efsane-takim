/* ==========================================================================
   BAŞKAN: EFSANE TAKIM — Fotogerçekçi WebGL 3D Stadyum & Yayın Kalitesi Maç Motoru (v11)
   - Opak Yapısal Çatı & Çelik Makas Mimarisi (Sıfır Hayalet Çim Geçişi)
   - 360° Prosedürel Atmosferik Metropol Ufku + Boğaz Asma Köprüsü & Su Yansıması
   - Kulübe Özgü Gerçek Stadyum Profilleri (RAMS Park Kanatlı Çatı, Ülker Stadyumu
     Kadıköy Kazanı, Tüpraş Dolmabahçe Taş Kemer + Boğaz, Papara Park Karadeniz,
     Bernabéu Metalik Panjur + 360° Halo, Allianz ETFE, Signal Iduna Sarı Pilonlar)
   - Yakın Yayın Kamerası, 1.28x Atletik Eklemli Futbolcular, Gerçekçi Şut/Kurtarış/Kart
     Koreografisi, Kayar LED Panolar & Esneyen Kale Ağları
   - Sıfır Boşta GPU Kullanımı (Stadyum & Giriş ekranında yalnızca gerektiğinde çizer)
   ========================================================================== */

window.Scene3D = (function () {
  let liveRaf = null;
  let liveState = null;

  function hexToRgbNorm(hex) {
    const clean = String(hex || "#d4a017").replace("#", "");
    const full = clean.length === 3
      ? clean.split("").map((c) => c + c).join("")
      : clean.padEnd(6, "0");
    const num = parseInt(full, 16) || 0xd4a017;
    return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
  }

  function mixCol(c1, c2, t) {
    return [
      c1[0] + (c2[0] - c1[0]) * t,
      c1[1] + (c2[1] - c1[1]) * t,
      c1[2] + (c2[2] - c1[2]) * t
    ];
  }

  function hashString(str) {
    const s = String(str || "stadium");
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  /* ========================================================================
     KULÜBE ÖZGÜ GERÇEKÇİ STADYUM MİMARİ PROFİLLERİ
     ======================================================================== */
  function resolveStadiumProfile(opts = {}) {
    const stad = String(opts.stadiumName || "Stadyum").toLowerCase();
    const club = String(opts.clubName || "Kulüp").toLowerCase();
    const cap = Number(opts.capacity || 30000);
    const upg = opts.upgrades || { stands: 3, roof: 3, vip: 2, turf: 3, plaza: 2, academyPitch: 2, medical: 2 };
    const standsLv = upg.stands || (cap >= 45000 ? 4 : cap >= 24000 ? 3 : 2);
    const roofLv = upg.roof || (cap >= 25000 ? 3 : 2);
    const vipLv = upg.vip || (cap >= 35000 ? 3 : 2);

    const base = {
      shape: cap >= 28000 ? "oval_winged" : "cauldron_rect",
      facadeStyle: 0, // 0: modern_glass_ribs, 1: cauldron_steel_navy, 2: etfe_diamond, 3: louver_titanium, 4: heritage_stone_arches, 5: san_siro_concrete_fins
      roofStyle: "tension_ring", // tension_ring | winged_cantilever | rect_truss | dortmund_pylons | halo_360 | san_siro_truss
      floodlights: (cap < 18000 && standsLv <= 2) ? "corner_towers" : "roof_gantry",
      waterSide: 0, // 0: yok, 1: kıyı / Boğaz / deniz su hattı
      tifoPattern: "sectors", // sectors | halves | stripes | wall
      concreteTone: [0.17, 0.20, 0.25],
      tiersCount: standsLv >= 4 ? 3 : standsLv >= 2 ? 2 : 1,
      roofLv,
      vipLv,
      standsLv
    };

    if (stad.includes("rams") || club.includes("galatasaray")) {
      return {
        ...base,
        shape: "oval_winged",
        facadeStyle: 0,
        roofStyle: "winged_cantilever",
        floodlights: "roof_gantry",
        waterSide: 0,
        tifoPattern: "halves",
        concreteTone: [0.19, 0.22, 0.27],
        tiersCount: Math.max(2, standsLv >= 4 ? 3 : 2),
        roofLv: Math.max(3, roofLv)
      };
    }

    if (stad.includes("ülker") || stad.includes("saracoğlu") || club.includes("fenerbahçe")) {
      return {
        ...base,
        shape: "cauldron_rect",
        facadeStyle: 1,
        roofStyle: "rect_truss",
        floodlights: "roof_gantry",
        waterSide: 1,
        tifoPattern: "stripes",
        concreteTone: [0.10, 0.15, 0.28],
        tiersCount: 2,
        roofLv: Math.max(3, roofLv)
      };
    }

    if (stad.includes("tüpraş") || stad.includes("inönü") || club.includes("beşiktaş")) {
      return {
        ...base,
        shape: "oval_colonnade",
        facadeStyle: 4, // Dolmabahçe tarihi kemerli taş cephe
        roofStyle: "tension_ring",
        floodlights: "roof_gantry",
        waterSide: 1, // Dolmabahçe Boğaz Hattı
        tifoPattern: "stripes",
        concreteTone: [0.56, 0.54, 0.48],
        tiersCount: 2,
        roofLv: Math.max(3, roofLv)
      };
    }

    if (stad.includes("papara") || club.includes("trabzonspor")) {
      return {
        ...base,
        shape: "oval_winged",
        facadeStyle: 2,
        roofStyle: "tension_ring",
        floodlights: "roof_gantry",
        waterSide: 1,
        tifoPattern: "halves",
        concreteTone: [0.18, 0.21, 0.26],
        tiersCount: 2
      };
    }

    if (stad.includes("bernabéu") || stad.includes("bernabeu") || club.includes("real madrid")) {
      return {
        ...base,
        shape: "cauldron_rect",
        facadeStyle: 3,
        roofStyle: "halo_360",
        floodlights: "roof_gantry",
        tifoPattern: "sectors",
        concreteTone: [0.54, 0.58, 0.65],
        tiersCount: 3,
        roofLv: 4
      };
    }

    if (stad.includes("san siro") || stad.includes("meazza") || club.includes("inter milano") || club.includes("ac milan")) {
      return {
        ...base,
        shape: "cauldron_rect",
        facadeStyle: 5, // Brutalist beton kaburga + 4 ikonik silindirik spiral kule
        roofStyle: "san_siro_truss", // İkonik kırmızı dev çelik çatı kirişleri!
        floodlights: "roof_gantry",
        tifoPattern: "stripes",
        concreteTone: [0.34, 0.36, 0.39],
        tiersCount: 3,
        roofLv: 4
      };
    }

    if (stad.includes("maracan") || club.includes("flamengo") || club.includes("fluminense")) {
      return {
        ...base,
        shape: "oval_colonnade",
        facadeStyle: 4,
        roofStyle: "tension_ring",
        floodlights: "roof_gantry",
        waterSide: 1, // Rio körfezi ufku
        tifoPattern: "halves",
        concreteTone: [0.52, 0.54, 0.56],
        tiersCount: 3,
        roofLv: 4
      };
    }

    if (stad.includes("bombonera") || club.includes("boca juniors")) {
      return {
        ...base,
        shape: "cauldron_rect",
        facadeStyle: 1,
        roofStyle: "rect_truss",
        floodlights: "corner_towers",
        tifoPattern: "stripes",
        concreteTone: [0.08, 0.17, 0.42],
        tiersCount: 3,
        roofLv: 2
      };
    }

    if (stad.includes("monumental") || club.includes("river plate")) {
      return {
        ...base,
        shape: "oval_winged",
        facadeStyle: 5,
        roofStyle: "tension_ring",
        floodlights: "roof_gantry",
        waterSide: 1, // Río de la Plata
        tifoPattern: "halves",
        concreteTone: [0.46, 0.48, 0.52],
        tiersCount: 3,
        roofLv: 3
      };
    }

    if (stad.includes("parc des princes") || club.includes("paris saint-germain") || stad.includes("vélodrome") || club.includes("marseille")) {
      return {
        ...base,
        shape: "oval_winged",
        facadeStyle: 5,
        roofStyle: "winged_cantilever",
        floodlights: "roof_gantry",
        waterSide: stad.includes("vélodrome") ? 1 : 0,
        tifoPattern: "sectors",
        concreteTone: [0.38, 0.41, 0.46],
        tiersCount: 3,
        roofLv: 4
      };
    }

    if (stad.includes("allianz") || club.includes("bayern") || club.includes("juventus") || club.includes("palmeiras")) {
      return {
        ...base,
        shape: "oval_colonnade",
        facadeStyle: 2,
        roofStyle: "tension_ring",
        floodlights: "roof_gantry",
        tifoPattern: "sectors",
        concreteTone: [0.22, 0.24, 0.29],
        tiersCount: 3,
        roofLv: 4
      };
    }

    if (stad.includes("signal iduna") || stad.includes("westfalen") || club.includes("dortmund")) {
      return {
        ...base,
        shape: "cauldron_rect",
        facadeStyle: 1,
        roofStyle: "dortmund_pylons",
        floodlights: "roof_gantry",
        tifoPattern: "wall",
        concreteTone: [0.16, 0.18, 0.21],
        tiersCount: 3,
        roofLv: 3
      };
    }

    if (
      stad.includes("anfield") || stad.includes("old trafford") || stad.includes("stamford") ||
      stad.includes("st james") || stad.includes("villa park") || stad.includes("mestalla") ||
      stad.includes("de kuip") || stad.includes("philips")
    ) {
      return {
        ...base,
        shape: "cauldron_rect",
        facadeStyle: 1,
        roofStyle: "rect_truss",
        floodlights: "roof_gantry",
        tifoPattern: "sectors",
        concreteTone: [0.20, 0.22, 0.26],
        tiersCount: cap >= 50000 ? 3 : 2
      };
    }

    if (
      stad.includes("camp nou") || stad.includes("emirates") || stad.includes("etihad") ||
      stad.includes("metropolitano") || stad.includes("luz") || stad.includes("dragão") ||
      stad.includes("alvalade") || stad.includes("cruijff") || stad.includes("olimpico") ||
      stad.includes("maradona")
    ) {
      return {
        ...base,
        shape: "oval_winged",
        facadeStyle: (stad.includes("metropolitano") || stad.includes("luz")) ? 2 : 0,
        roofStyle: (stad.includes("luz") || stad.includes("dragão")) ? "winged_cantilever" : "tension_ring",
        floodlights: "roof_gantry",
        waterSide: (stad.includes("luz") || stad.includes("maradona")) ? 1 : 0,
        tifoPattern: "sectors",
        concreteTone: [0.24, 0.26, 0.30],
        tiersCount: 3,
        roofLv: Math.max(3, roofLv)
      };
    }

    // Geriye kalan tüm lig kulüpleri için tutarlı isim & kapasite bazlı profil
    const h = hashString(`${stad}|${club}`);
    return {
      ...base,
      shape: cap < 24000 ? "cauldron_rect" : (h % 2 === 0 ? "oval_winged" : "cauldron_rect"),
      facadeStyle: h % 4,
      roofStyle: cap < 24000 ? "rect_truss" : "tension_ring",
      floodlights: cap < 20000 ? "corner_towers" : "roof_gantry",
      waterSide: (h % 7 === 0) ? 1 : 0,
      tifoPattern: h % 2 === 0 ? "stripes" : "sectors",
      tiersCount: cap >= 42000 || standsLv >= 4 ? 3 : cap >= 18000 || standsLv >= 2 ? 2 : 1
    };
  }

  /* ========================================================================
     MATRİS MATEMATİĞİ (4x4 Sağ-El Perspektif + LookAt + MVP Projeksiyonu)
     ======================================================================== */
  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function mat4LookAt(eye, target, up = [0, 1, 0]) {
    let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
    const zLen = Math.hypot(zx, zy, zz) || 1;
    zx /= zLen; zy /= zLen; zz /= zLen;

    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    const xLen = Math.hypot(xx, xy, xz) || 1;
    xx /= xLen; xy /= xLen; xz /= xLen;

    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;

    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
      -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
      1
    ]);
  }

  function mat4Mul(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }

  function projectToScreen(mvp, x, y, z) {
    const cx = mvp[0] * x + mvp[4] * y + mvp[8] * z + mvp[12];
    const cy = mvp[1] * x + mvp[5] * y + mvp[9] * z + mvp[13];
    const cw = mvp[3] * x + mvp[7] * y + mvp[11] * z + mvp[15];
    if (cw <= 0.1) return { x: 0.5, y: 0.5, visible: false };
    const nx = (cx / cw) * 0.5 + 0.5;
    const ny = 0.5 - (cy / cw) * 0.5;
    const visible = nx >= 0.04 && nx <= 0.96 && ny >= 0.06 && ny <= 0.92;
    return { x: nx, y: ny, visible };
  }

  /* ========================================================================
     13-FLOAT DİNAMİK 3D GEOMETRİ OLUŞTURUCU
     Vertex Format (13 floats): x, y, z, nx, ny, nz, r, g, b, a, mat, u, v
     Materyal ID'leri:
       0  = Genel PBR Yüzey / Futbolcu Forması / Beton / Top İzi
       1  = FBM Doğal Futbol Çimi + UEFA Şeritleri + Aşınma + Çizgiler
       2  = Basamaklı Gerçekçi Tribün + Tifo Sektörleri + Kamera Flaşları
       3  = Emissive Lamba / Skor Işığı / Kart / Havai Fişek
       4  = Cam Loca / Fırçalanmış Çelik
       5  = 360° Prosedürel Gökyüzü Kubbesi
       6  = Elmas Örgülü 3D Kale Ağı (Golde Dalgalanır!)
       7  = Hacimsel Projektör Işık Hüzmesi
       8  = Panelli Futbol Topu
       9  = Top Taşıyıcı Halkası / Zemin Işık Efekti
       10 = UV Dokulu Işıklı Stadyum Tabelası & Canlı HD Jumbotron (Bant 0 & 1)
       11 = UV Kayar Broadcast LED Panosu & Tribün Tifo Kuşağı (Bant 2 & 3)
       12 = Mimari Stadyum Dış Cephesi (Kaburga / Çelik / ETFE Baklava / Panjur)
       13 = Kentsel Şehir Silüeti, Granit Yürüyüş Meydanı & Boğaz/Deniz Suyu
       14 = Yarı Saydam PTFE Germe Çatı Membranı
     ======================================================================== */
  const STRIDE_FLOATS = 13;

  function createMeshBuilder(initialFloats = 262144) {
    let buf = new Float32Array(initialFloats);
    let len = 0;

    function ensure(extra) {
      if (len + extra <= buf.length) return;
      let nextSize = buf.length * 2;
      while (nextSize < len + extra) nextSize *= 2;
      const nb = new Float32Array(nextSize);
      nb.set(buf);
      buf = nb;
    }

    function pushVert(x, y, z, nx, ny, nz, col, alpha, mat, u = 0, v = 0) {
      ensure(STRIDE_FLOATS);
      buf[len++] = x; buf[len++] = y; buf[len++] = z;
      buf[len++] = nx; buf[len++] = ny; buf[len++] = nz;
      buf[len++] = col[0]; buf[len++] = col[1]; buf[len++] = col[2]; buf[len++] = alpha;
      buf[len++] = mat;
      buf[len++] = u; buf[len++] = v;
    }

    function triNormal(p1, p2, p3) {
      const ux = p2[0] - p1[0], uy = p2[1] - p1[1], uz = p2[2] - p1[2];
      const vx = p3[0] - p1[0], vy = p3[1] - p1[1], vz = p3[2] - p1[2];
      const nx = uy * vz - uz * vy;
      const ny = uz * vx - ux * vz;
      const nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz) || 1;
      return [nx / l, ny / l, nz / l];
    }

    function addTriUV(p1, p2, p3, uv1, uv2, uv3, col, alpha = 1, mat = 0, customNormal = null) {
      const n = customNormal || triNormal(p1, p2, p3);
      pushVert(p1[0], p1[1], p1[2], n[0], n[1], n[2], col, alpha, mat, uv1[0], uv1[1]);
      pushVert(p2[0], p2[1], p2[2], n[0], n[1], n[2], col, alpha, mat, uv2[0], uv2[1]);
      pushVert(p3[0], p3[1], p3[2], n[0], n[1], n[2], col, alpha, mat, uv3[0], uv3[1]);
    }

    function addQuadUV(p1, p2, p3, p4, uv1, uv2, uv3, uv4, col, alpha = 1, mat = 0, customNormal = null) {
      const n = customNormal || triNormal(p1, p2, p3);
      addTriUV(p1, p2, p3, uv1, uv2, uv3, col, alpha, mat, n);
      addTriUV(p1, p3, p4, uv1, uv3, uv4, col, alpha, mat, n);
    }

    function addTri(p1, p2, p3, col, alpha = 1, mat = 0, customNormal = null) {
      addTriUV(p1, p2, p3, [0, 0], [1, 0], [0.5, 1], col, alpha, mat, customNormal);
    }

    function addQuad(p1, p2, p3, p4, col, alpha = 1, mat = 0, customNormal = null) {
      addQuadUV(p1, p2, p3, p4, [0, 0], [1, 0], [1, 1], [0, 1], col, alpha, mat, customNormal);
    }

    /* Dik ve Aynalanmamış Stadyum Tabelası / HD Jumbotron Dörtgeni */
    function addSignQuad(cx, cy, cz, width, height, nx, nz, u0, v0, u1, v1, col = [1, 1, 1], mat = 10) {
      const nLen = Math.hypot(nx, nz) || 1;
      const ux = nx / nLen, uz = nz / nLen;
      // Bakış ekseni = -normal, Sağ vektör = (-normal) x (0, 1, 0) = (uz, 0, -ux)
      const rx = uz, rz = -ux;
      const hw = width * 0.5, hh = height * 0.5;
      const tl = [cx - rx * hw, cy + hh, cz - rz * hw];
      const bl = [cx - rx * hw, cy - hh, cz - rz * hw];
      const br = [cx + rx * hw, cy - hh, cz + rz * hw];
      const tr = [cx + rx * hw, cy + hh, cz + rz * hw];
      addQuadUV(tl, bl, br, tr, [u0, v0], [u0, v1], [u1, v1], [u1, v0], col, 1, mat, [ux, 0, uz]);
    }

    function addBox(cx, cy, cz, sx, sy, sz, col, alpha = 1, mat = 0) {
      const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
      const x0 = cx - hx, x1 = cx + hx;
      const y0 = cy - hy, y1 = cy + hy;
      const z0 = cz - hz, z1 = cz + hz;
      addQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col, alpha, mat, [0, 1, 0]);
      addQuad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], col, alpha, mat, [0, 0, -1]);
      addQuad([x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1], col, alpha, mat, [0, 0, 1]);
      addQuad([x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], col, alpha, mat, [-1, 0, 0]);
      addQuad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], col, alpha, mat, [1, 0, 0]);
    }

    function addOrientedBox(cx, cy, cz, sx, sy, sz, yawRad, col, alpha = 1, mat = 0, leanForward = 0, rollRad = 0) {
      const sinA = Math.sin(yawRad), cosA = Math.cos(yawRad);
      const sinR = Math.sin(rollRad), cosR = Math.cos(rollRad);
      const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
      function pt(lx, ly, lz) {
        const zLean = lz + ly * leanForward;
        const rx = lx * cosR - ly * sinR;
        const ry = lx * sinR + ly * cosR;
        return [
          cx + rx * cosA + zLean * sinA,
          cy + ry,
          cz - rx * sinA + zLean * cosA
        ];
      }
      const p000 = pt(-hx, -hy, -hz), p100 = pt(hx, -hy, -hz);
      const p110 = pt(hx, hy, -hz), p010 = pt(-hx, hy, -hz);
      const p001 = pt(-hx, -hy, hz), p101 = pt(hx, -hy, hz);
      const p111 = pt(hx, hy, hz), p011 = pt(-hx, hy, hz);
      const nFront = [sinA, 0.08, cosA];
      const nBack = [-sinA, 0.08, -cosA];
      const nRight = [cosA, 0.08, -sinA];
      const nLeft = [-cosA, 0.08, sinA];
      addQuad(p011, p111, p110, p010, col, alpha, mat, [0, 1, 0]);
      addQuad(p001, p101, p111, p011, col, alpha, mat, nFront);
      addQuad(p100, p000, p010, p110, col, alpha, mat, nBack);
      addQuad(p101, p100, p110, p111, col, alpha, mat, nRight);
      addQuad(p000, p001, p011, p010, col, alpha, mat, nLeft);
    }

    function addTube(x1, y1, z1, x2, y2, z2, r1, r2, col, alpha = 1, mat = 0) {
      const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
      const lenL = Math.hypot(dx, dy, dz) || 0.001;
      const ux = dx / lenL, uy = dy / lenL, uz = dz / lenL;
      let ax = 0, ay = 1, az = 0;
      if (Math.abs(uy) > 0.92) { ax = 1; ay = 0; az = 0; }
      let bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
      const bLen = Math.hypot(bx, by, bz) || 1;
      bx /= bLen; by /= bLen; bz /= bLen;
      const cx = by * uz - bz * uy, cy = bz * ux - bx * uz, cz = bx * uy - by * ux;

      const dirs = [
        [bx, by, bz],
        [cx, cy, cz],
        [-bx, -by, -bz],
        [-cx, -cy, -cz]
      ];
      for (let i = 0; i < 4; i++) {
        const d0 = dirs[i], d1 = dirs[(i + 1) % 4];
        const a0 = [x1 + d0[0] * r1, y1 + d0[1] * r1, z1 + d0[2] * r1];
        const a1 = [x1 + d1[0] * r1, y1 + d1[1] * r1, z1 + d1[2] * r1];
        const b1 = [x2 + d1[0] * r2, y2 + d1[1] * r2, z2 + d1[2] * r2];
        const b0 = [x2 + d0[0] * r2, y2 + d0[1] * r2, z2 + d0[2] * r2];
        const nx = (d0[0] + d1[0]) * 0.707, ny = (d0[1] + d1[1]) * 0.707, nz = (d0[2] + d1[2]) * 0.707;
        addQuad(a0, a1, b1, b0, col, alpha, mat, [nx, ny, nz]);
      }
    }

    function addDiscXZ(cx, y, cz, rx, rz, segs, col, alpha = 1, mat = 0) {
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        addTri(
          [cx, y, cz],
          [cx + Math.cos(a1) * rx, y, cz + Math.sin(a1) * rz],
          [cx + Math.cos(a0) * rx, y, cz + Math.sin(a0) * rz],
          col, alpha, mat, [0, 1, 0]
        );
      }
    }

    function addSoftShadowXZ(cx, y, cz, rx, rz, alpha = 0.56) {
      addQuadUV(
        [cx - rx, y, cz + rz],
        [cx + rx, y, cz + rz],
        [cx + rx, y, cz - rz],
        [cx - rx, y, cz - rz],
        [0, 0], [1, 0], [1, 1], [0, 1],
        [0.01, 0.02, 0.01], alpha, 15, [0, 1, 0]
      );
    }

    function addRingXZ(cx, y, cz, rIn, rOut, segs, col, alpha = 1, mat = 9) {
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const c0 = Math.cos(a0), s0 = Math.sin(a0);
        const c1 = Math.cos(a1), s1 = Math.sin(a1);
        addQuad(
          [cx + c0 * rIn, y, cz + s0 * rIn],
          [cx + c1 * rIn, y, cz + s1 * rIn],
          [cx + c1 * rOut, y, cz + s1 * rOut],
          [cx + c0 * rOut, y, cz + s0 * rOut],
          col, alpha, mat, [0, 1, 0]
        );
      }
    }

    function addSphereApprox(cx, cy, cz, r, col, mat = 0, bands = 6, segs = 10, alpha = 1, invertNormals = false) {
      for (let b = 0; b < bands; b++) {
        const v0 = (b / bands) * Math.PI;
        const v1 = ((b + 1) / bands) * Math.PI;
        for (let s = 0; s < segs; s++) {
          const u0 = (s / segs) * Math.PI * 2;
          const u1 = ((s + 1) / segs) * Math.PI * 2;
          const n00 = [Math.sin(v0) * Math.cos(u0), Math.cos(v0), Math.sin(v0) * Math.sin(u0)];
          const n10 = [Math.sin(v0) * Math.cos(u1), Math.cos(v0), Math.sin(v0) * Math.sin(u1)];
          const n11 = [Math.sin(v1) * Math.cos(u1), Math.cos(v1), Math.sin(v1) * Math.sin(u1)];
          const n01 = [Math.sin(v1) * Math.cos(u0), Math.cos(v1), Math.sin(v1) * Math.sin(u0)];
          const p00 = [cx + n00[0] * r, cy + n00[1] * r, cz + n00[2] * r];
          const p10 = [cx + n10[0] * r, cy + n10[1] * r, cz + n10[2] * r];
          const p11 = [cx + n11[0] * r, cy + n11[1] * r, cz + n11[2] * r];
          const p01 = [cx + n01[0] * r, cy + n01[1] * r, cz + n01[2] * r];
          const sign = invertNormals ? -1 : 1;
          const midN = [
            sign * (n00[0] + n11[0]) * 0.5,
            sign * (n00[1] + n11[1]) * 0.5,
            sign * (n00[2] + n11[2]) * 0.5
          ];
          const ml = Math.hypot(midN[0], midN[1], midN[2]) || 1;
          addQuad(p00, p10, p11, p01, col, alpha, mat, [midN[0] / ml, midN[1] / ml, midN[2] / ml]);
        }
      }
    }

    function addSkyDome(radius) {
      const bands = 10, segs = 28;
      for (let b = 0; b < bands; b++) {
        const v0 = (b / bands) * (Math.PI * 0.56);
        const v1 = ((b + 1) / bands) * (Math.PI * 0.56);
        for (let s = 0; s < segs; s++) {
          const u0 = (s / segs) * Math.PI * 2;
          const u1 = ((s + 1) / segs) * Math.PI * 2;
          const p00 = [Math.sin(v0) * Math.cos(u0) * radius, Math.cos(v0) * radius - 14, Math.sin(v0) * Math.sin(u0) * radius];
          const p10 = [Math.sin(v0) * Math.cos(u1) * radius, Math.cos(v0) * radius - 14, Math.sin(v0) * Math.sin(u1) * radius];
          const p11 = [Math.sin(v1) * Math.cos(u1) * radius, Math.cos(v1) * radius - 14, Math.sin(v1) * Math.sin(u1) * radius];
          const p01 = [Math.sin(v1) * Math.cos(u0) * radius, Math.cos(v1) * radius - 14, Math.sin(v1) * Math.sin(u0) * radius];
          addQuad(p00, p01, p11, p10, [1, 1, 1], 1, 5, [0, -1, 0]);
        }
      }
    }

    return {
      reset() { len = 0; },
      addTri,
      addTriUV,
      addQuad,
      addQuadUV,
      addSignQuad,
      addBox,
      addOrientedBox,
      addTube,
      addDiscXZ,
      addSoftShadowXZ,
      addRingXZ,
      addSphereApprox,
      addSkyDome,
      getSubArray() { return buf.subarray(0, len); },
      getVertexCount() { return Math.floor(len / STRIDE_FLOATS); }
    };
  }

  /* ========================================================================
     1024×512 CANVASTEXTURE: DİNAMİK KULÜP MARKA & CANLI HD JUMBOTRON ATLASI
     Bant 0 (y: 0..128)   : Dış Cephe Stadyum Tabelası ("RAMS PARK", vb.)
     Bant 1 (y: 128..256) : İç Saha HD Jumbotron Skor Ekranı (Maçta canlı!)
     Bant 2 (y: 256..384) : 360° Kayar Broadcast LED Panosu
     Bant 3 (y: 384..512) : Tribün Koreografi / Tifo Kuşağı
     ======================================================================== */
  function drawCrestOnAtlas(ctx, x, y, r, col1, col2, short) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.85, -r * 0.65);
    ctx.lineTo(r * 0.72, r * 0.35);
    ctx.quadraticCurveTo(0, r * 1.02, 0, r * 1.02);
    ctx.quadraticCurveTo(0, r * 1.02, -r * 0.72, r * 0.35);
    ctx.lineTo(-r * 0.85, -r * 0.65);
    ctx.closePath();
    const grd = ctx.createLinearGradient(-r, -r, r, r);
    grd.addColorStop(0, col1 || "#a90432");
    grd.addColorStop(0.5, col1 || "#a90432");
    grd.addColorStop(0.51, col2 || "#fdb912");
    grd.addColorStop(1, col2 || "#fdb912");
    ctx.fillStyle = grd;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    ctx.fillStyle = "rgba(5, 12, 20, 0.78)";
    ctx.fillRect(-r * 0.64, -r * 0.25, r * 1.28, r * 0.54);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(r * 0.44)}px "Barlow Condensed", Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(short || "KLB").slice(0, 4), 0, r * 0.03);
    ctx.restore();
  }

  function renderAtlasBand1Jumbotron(ctx, info) {
    const col1 = info.homeColor || "#a90432";
    const col2 = info.homeSecondary || "#fdb912";
    ctx.save();
    ctx.clearRect(0, 128, 1024, 128);

    const bg = ctx.createLinearGradient(0, 128, 1024, 256);
    bg.addColorStop(0, "#07131e");
    bg.addColorStop(0.5, "#0d2233");
    bg.addColorStop(1, "#07131e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 128, 1024, 128);

    // Üst/alt parlak çizgiler
    ctx.fillStyle = info.isGoal ? "#22e58b" : col2;
    ctx.fillRect(0, 128, 1024, 6);
    ctx.fillRect(0, 250, 1024, 6);

    if (info.isLive) {
      const aCol1 = info.awayColor || "#38bdf8";
      const aCol2 = info.awaySecondary || "#f8fafc";
      drawCrestOnAtlas(ctx, 105, 192, 42, col1, col2, info.homeShort);
      drawCrestOnAtlas(ctx, 919, 192, 42, aCol1, aCol2, info.awayShort);

      if (info.isGoal) {
        ctx.fillStyle = "rgba(34, 229, 139, 0.24)";
        ctx.fillRect(165, 136, 694, 112);
      }

      // Ev & Dep kısa adları
      ctx.fillStyle = "#f8fafc";
      ctx.font = '800 40px "Barlow Condensed", Arial, sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(info.homeShort || "EV").toUpperCase(), 260, 188);
      ctx.fillText(String(info.awayShort || "DEP").toUpperCase(), 764, 188);

      // Merkez Skor Kutusu + Dakika
      ctx.fillStyle = "#040c14";
      ctx.fillRect(382, 144, 260, 74);
      ctx.strokeStyle = info.isGoal ? "#22e58b" : "#f4c430";
      ctx.lineWidth = 3;
      ctx.strokeRect(382, 144, 260, 74);

      ctx.fillStyle = "#ffffff";
      ctx.font = '900 58px "Barlow Condensed", Arial, sans-serif';
      ctx.fillText(`${info.hg ?? 0} - ${info.ag ?? 0}`, 512, 182);

      // Alt olay şeridi
      ctx.fillStyle = info.isGoal ? "#22e58b" : "#f4c430";
      ctx.font = '800 22px "Barlow Condensed", Arial, sans-serif';
      const subText = `${info.minute || 0}'  •  ${String(info.eventText || info.stadiumName || "").toUpperCase("tr-TR")}`;
      ctx.fillText(subText.slice(0, 44), 512, 234);
    } else {
      // Stadyum Vitrin Modu: Kulüp Arması + Dev Stadyum İsmi + Kapasite
      drawCrestOnAtlas(ctx, 108, 192, 42, col1, col2, info.clubShort);
      drawCrestOnAtlas(ctx, 916, 192, 42, col1, col2, info.clubShort);

      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = '900 48px "Barlow Condensed", Arial, sans-serif';
      ctx.fillText(String(info.stadiumName || "STADYUM").toUpperCase("tr-TR").slice(0, 26), 512, 178);

      ctx.fillStyle = col2 || "#f4c430";
      ctx.font = '700 22px "Barlow Condensed", Arial, sans-serif';
      const capStr = Number(info.capacity || 40000).toLocaleString("tr-TR");
      ctx.fillText(`${String(info.clubName || "").toUpperCase("tr-TR")}  •  ${capStr} KAPASİTE  •  2026/27`, 512, 224);
    }
    ctx.restore();
  }

  function createClubBrandAtlas(gl, opts = {}) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

    if (typeof document === "undefined") {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
      return { tex, canvas: null, ctx: null };
    }

    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");

    const clubName = String(opts.clubName || opts.homeName || "Efsane Kulüp");
    const clubShort = String(opts.clubShort || opts.homeShort || "EFS").slice(0, 4);
    const stadName = String(opts.stadiumName || "Efsane Stadyumu");
    const col1 = opts.primaryColor || opts.homeColor || "#a90432";
    const col2 = opts.secondaryColor || opts.homeSecondary || "#fdb912";

    // BANT 0 (0..128): Dış Cephe Işıklı Stadyum Tabelası
    const g0 = ctx.createLinearGradient(0, 0, 1024, 128);
    g0.addColorStop(0, "#081018");
    g0.addColorStop(0.5, "#111e2b");
    g0.addColorStop(1, "#081018");
    ctx.fillStyle = g0;
    ctx.fillRect(0, 0, 1024, 128);
    ctx.fillStyle = col1;
    ctx.fillRect(0, 0, 1024, 8);
    ctx.fillStyle = col2;
    ctx.fillRect(0, 120, 1024, 8);

    drawCrestOnAtlas(ctx, 104, 64, 42, col1, col2, clubShort);
    drawCrestOnAtlas(ctx, 920, 64, 42, col1, col2, clubShort);

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const signTitle = stadName.toUpperCase("tr-TR").slice(0, 32);
    const signFontPx = signTitle.length > 22 ? 44 : 54;
    ctx.font = `900 ${signFontPx}px "Barlow Condensed", Arial, sans-serif`;
    ctx.fillText(signTitle, 512, 52, 690);
    ctx.fillStyle = col2;
    ctx.font = '800 22px "Barlow Condensed", Arial, sans-serif';
    ctx.fillText(`${clubName.toUpperCase("tr-TR")}  •  RESMİ İÇ SAHA STADYUMU`, 512, 98);

    // BANT 1 (128..256): HD Jumbotron
    renderAtlasBand1Jumbotron(ctx, {
      isLive: false,
      clubName,
      clubShort,
      stadiumName: stadName,
      capacity: opts.capacity || 40000,
      homeColor: col1,
      homeSecondary: col2
    });

    // BANT 2 (256..384): 360° Kayar Broadcast LED Şeridi
    const g2 = ctx.createLinearGradient(0, 256, 1024, 256);
    g2.addColorStop(0, col1);
    g2.addColorStop(0.42, "#071812");
    g2.addColorStop(0.68, col1);
    g2.addColorStop(1, col2);
    ctx.fillStyle = g2;
    ctx.fillRect(0, 256, 1024, 128);
    ctx.fillStyle = "#f4c430";
    ctx.fillRect(0, 256, 1024, 6);
    ctx.fillRect(0, 378, 1024, 6);

    ctx.fillStyle = "#ffffff";
    ctx.font = '900 44px "Barlow Condensed", Arial, sans-serif';
    ctx.textAlign = "left";
    ctx.fillText(`★  ${clubName.toUpperCase("tr-TR")}  •  ${stadName.toUpperCase("tr-TR")}  •  2026/27  ★`, 28, 322);

    // BANT 3 (384..512): Tribün Tifo / Koreografi Kuşağı
    ctx.fillStyle = col1;
    ctx.fillRect(0, 384, 512, 128);
    ctx.fillStyle = col2;
    ctx.fillRect(512, 384, 512, 128);
    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    ctx.fillRect(0, 384, 1024, 22);
    ctx.fillRect(0, 490, 1024, 22);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = '900 50px "Barlow Condensed", Arial, sans-serif';
    ctx.fillText(clubShort.toUpperCase(), 256, 452);
    ctx.fillStyle = "#08121a";
    ctx.fillText(stadName.toUpperCase("tr-TR").slice(0, 18), 768, 452);

    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);

    return { tex, canvas, ctx };
  }

  function updateBrandScoreboard(ctxObj, info) {
    if (!ctxObj || !ctxObj.atlas || !ctxObj.atlas.ctx || !ctxObj.atlas.canvas) return;
    const { gl, atlas } = ctxObj;
    renderAtlasBand1Jumbotron(atlas.ctx, info);
    gl.bindTexture(gl.TEXTURE_2D, atlas.tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    // Tüm dokuyu güncelleyip mipmap yenile (en kararlı WebGL 1.0 yolu)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  /* ========================================================================
     NEXT-GEN GLSL ES 1.00 SHADER PIPELINE
     - Prosedürel Gökyüzü Kubbesi, Doğal FBM Çim, Katmanlı Tribünler
     - 4 Mimari Dış Cephe Tipi (Kaburga / Çelik-Cam / ETFE Baklava / Panjur)
     - Işıklı Stadyum Tabelaları, Canlı HD Jumbotron & Şehir Silüeti + Boğaz Suyu
     ======================================================================== */
  const VERT_SRC = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec4 aCol;
    attribute float aMat;
    attribute vec2 aUV;

    uniform mat4 uMVP;

    varying vec3 vWorld;
    varying vec3 vNorm;
    varying vec4 vCol;
    varying float vMat;
    varying vec2 vUV;

    void main() {
      vWorld = aPos;
      vNorm = aNorm;
      vCol = aCol;
      vMat = aMat;
      vUV = aUV;
      gl_Position = uMVP * vec4(aPos, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;

    varying vec3 vWorld;
    varying vec3 vNorm;
    varying vec4 vCol;
    varying float vMat;
    varying vec2 vUV;

    uniform vec3 uSunDir;
    uniform vec3 uCamPos;
    uniform vec3 uClubCol1;
    uniform vec3 uClubCol2;
    uniform float uTime;
    uniform float uNight;
    uniform float uTurfLv;
    uniform float uGoalFlash;
    uniform vec3 uBallPos;
    uniform sampler2D uTex;
    uniform float uFacadeStyle;
    uniform float uNetRipple;
    uniform float uWaterSide;
    uniform float uWeather;

    vec3 toLinear(vec3 c) {
      return pow(max(c, vec3(0.0001)), vec3(2.2));
    }

    float hash21(vec2 p) {
      p = fract(p * vec2(127.1, 311.7));
      p += dot(p, p + 34.23);
      return fract(p.x * p.y);
    }

    float vnoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      float a = hash21(i);
      float b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0));
      float d = hash21(i + vec2(1.0, 1.0));
      return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float amp = 0.5;
      for (int i = 0; i < 4; i++) {
        v += amp * vnoise(p);
        p = p * 2.06 + vec2(17.3, 9.2);
        amp *= 0.5;
      }
      return v;
    }

    vec3 acesToneMap(vec3 x) {
      const float a = 2.51;
      const float b = 0.03;
      const float c = 2.43;
      const float d = 0.59;
      const float e = 0.14;
      return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
    }

    float pitchLinesMask(vec2 p, float dist) {
      float lw = clamp(0.14 + dist * 0.0010, 0.14, 0.25);
      float d = 999.0;

      if (abs(p.x) <= 52.35 && abs(p.y) <= 34.35) {
        d = min(d, abs(abs(p.x) - 52.0));
        d = min(d, abs(abs(p.y) - 34.0));
      }
      if (abs(p.y) <= 34.05) d = min(d, abs(p.x));

      float rCenter = length(p);
      d = min(d, abs(rCenter - 9.15));
      if (rCenter < 0.34) return 1.0;

      vec2 ap = abs(p);
      if (ap.y <= 20.15 && ap.x >= 35.5 && ap.x <= 52.05) d = min(d, abs(ap.x - 35.5));
      if (ap.x >= 35.5 && ap.x <= 52.05) d = min(d, abs(ap.y - 20.15));

      if (ap.y <= 9.15 && ap.x >= 46.5 && ap.x <= 52.05) d = min(d, abs(ap.x - 46.5));
      if (ap.x >= 46.5 && ap.x <= 52.05) d = min(d, abs(ap.y - 9.15));

      vec2 penVec = vec2(ap.x - 41.0, p.y);
      float penDist = length(penVec);
      if (penDist < 0.32) return 1.0;
      if (ap.x < 35.5) d = min(d, abs(penDist - 9.15));

      vec2 corn = vec2(52.0 - ap.x, 34.0 - ap.y);
      if (corn.x >= 0.0 && corn.y >= 0.0) d = min(d, abs(length(corn) - 1.15));

      return 1.0 - smoothstep(lw * 0.45, lw * 1.12, d);
    }

    void main() {
      float camDist = length(uCamPos - vWorld);
      vec3 linClub1 = toLinear(uClubCol1);
      vec3 linClub2 = toLinear(uClubCol2);

      // MAT 15: YUMUŞAK GAUSSIAN ZEMİN GÖLGESİ (Futbolcular & Top — Sıfır Sert Disk!)
      if (vMat > 14.5 && vMat < 15.5) {
        vec2 dv = (vUV - vec2(0.5)) * 2.0;
        float r2 = dot(dv, dv);
        if (r2 > 1.0) discard;
        float soft = exp(-r2 * 3.1) * (1.0 - smoothstep(0.55, 1.0, r2));
        gl_FragColor = vec4(0.015, 0.040, 0.020, vCol.a * soft);
        return;
      }

      // MAT 5: 360° PROSEDÜREL GÖKYÜZÜ + ATMOSFERİK METROPOL UFKU & HAVA DURUMU
      if (vMat > 4.5 && vMat < 5.5) {
        vec3 dir = normalize(vWorld - vec3(0.0, -8.0, 0.0));
        float h = clamp(dir.y, -0.04, 1.0);
        float az = atan(dir.z, dir.x + 0.0001);
        vec3 sky;
        if (uNight > 0.5) {
          vec3 zenith = vec3(0.003, 0.007, 0.020);
          vec3 midSky = vec3(0.009, 0.020, 0.048);
          vec3 horizon = vec3(0.028, 0.042, 0.078);
          if (uWeather > 0.5 && uWeather < 1.5) {
            zenith = vec3(0.007, 0.012, 0.024);
            horizon = vec3(0.036, 0.048, 0.068);
          } else if (uWeather > 1.5 && uWeather < 2.5) {
            zenith = vec3(0.014, 0.024, 0.045);
            horizon = vec3(0.075, 0.095, 0.130);
          }
          sky = mix(horizon, midSky, smoothstep(0.0, 0.30, max(h, 0.0)));
          sky = mix(sky, zenith, smoothstep(0.22, 0.85, max(h, 0.0)));

          float cityGlow = exp(-max(h, 0.0) * 7.8) * (0.62 + 0.38 * sin(az * 3.0 + 0.8));
          sky += mix(vec3(0.06, 0.05, 0.08), linClub1 * 0.16, 0.28) * cityGlow;

          vec2 cloudUv = dir.xz / (max(h, 0.0) + 0.24) * 1.45 + vec2(uTime * 0.004, 0.0);
          float cl = smoothstep(uWeather > 0.5 ? 0.30 : 0.50, 0.82, fbm(cloudUv));
          sky = mix(sky, vec3(0.042, 0.058, 0.095), cl * (uWeather > 0.5 ? 0.65 : 0.34) * smoothstep(0.04, 0.28, max(h, 0.0)));
          if (uWeather < 0.5) {
            float star = pow(max(hash21(floor(dir.xz * 280.0 + dir.y * 140.0)), 0.0001), 38.0);
            sky += vec3(0.86, 0.92, 1.0) * star * smoothstep(0.26, 0.72, max(h, 0.0)) * 0.65;
          }
        } else {
          vec3 zenith = vec3(0.06, 0.22, 0.56);
          vec3 midSky = vec3(0.22, 0.46, 0.78);
          vec3 horizon = vec3(0.76, 0.68, 0.58);
          sky = mix(horizon, midSky, smoothstep(0.0, 0.28, max(h, 0.0)));
          sky = mix(sky, zenith, smoothstep(0.22, 0.86, max(h, 0.0)));
          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0001);
          sky += vec3(1.0, 0.78, 0.48) * pow(sunDot, 16.0) * 0.65;
          vec2 cloudUv = dir.xz / (max(h, 0.0) + 0.26) * 1.15 + vec2(uTime * 0.005, 0.0);
          float cl = smoothstep(0.48, 0.78, fbm(cloudUv));
          sky = mix(sky, vec3(0.95, 0.93, 0.89), cl * 0.48 * smoothstep(0.06, 0.34, max(h, 0.0)));
        }

        float ridgeH = 0.024 + 0.022 * fbm(vec2(az * 3.2, 1.7));
        float isRidge = 1.0 - smoothstep(ridgeH - 0.004, ridgeH + 0.004, h);
        vec3 ridgeCol = uNight > 0.5 ? vec3(0.009, 0.015, 0.028) : vec3(0.18, 0.26, 0.35);
        sky = mix(sky, ridgeCol, isRidge * 0.88);

        float towerSector = floor(az * 28.0);
        float tRnd = hash21(vec2(towerSector, 7.13));
        float tCluster = smoothstep(0.25, 0.75, sin(az * 2.4 + 0.5));
        float towerH = (0.018 + tRnd * 0.072 * tCluster) * step(0.48, tRnd);
        float isSeaArc = step(0.5, uWaterSide) * step(0.45, dir.z);
        towerH *= (1.0 - isSeaArc * 0.75);
        float inTower = (1.0 - smoothstep(towerH - 0.002, towerH + 0.002, h)) * step(0.002, towerH);
        if (inTower > 0.05) {
          vec3 tBase = uNight > 0.5 ? vec3(0.012, 0.020, 0.036) : vec3(0.20, 0.26, 0.34);
          if (uNight > 0.5) {
            float wx = fract(az * 28.0);
            float wy = fract(h * 190.0);
            float wLit = step(0.22, wx) * step(wx, 0.78) * step(0.30, wy) * step(wy, 0.72) * step(0.55, hash21(vec2(floor(az * 112.0), floor(h * 190.0))));
            tBase += vec3(0.95, 0.72, 0.36) * wLit * 0.30;
            float beacon = step(abs(h - towerH), 0.0028) * step(0.068, towerH) * step(abs(wx - 0.5), 0.14);
            tBase += vec3(1.1, 0.14, 0.10) * beacon * (0.65 + 0.35 * sin(uTime * 3.0 + towerSector));
          }
          sky = mix(sky, tBase, inTower * 0.90);
        }

        if (uWaterSide > 0.5 && dir.z > 0.35) {
          float bx = dir.x * 2.8;
          if (abs(bx) < 1.15) {
            float pier1 = exp(-pow((bx + 0.45) * 42.0, 2.0)) * step(h, 0.088) * step(0.0, h);
            float pier2 = exp(-pow((bx - 0.45) * 42.0, 2.0)) * step(h, 0.088) * step(0.0, h);
            float deck = exp(-pow((h - 0.026) * 260.0, 2.0));
            float cableY = 0.030 + 0.056 * pow(abs(bx) / 0.45, 2.0);
            if (abs(bx) > 0.45) cableY = 0.086 * max(0.0, 1.0 - (abs(bx) - 0.45) / 0.65);
            float cable = exp(-pow((h - cableY) * 240.0, 2.0));
            float bridgeMask = clamp(pier1 + pier2 + deck * 0.85 + cable * 0.8, 0.0, 1.0);
            vec3 brCol = uNight > 0.5 ? mix(vec3(0.95, 0.68, 0.28), linClub1 * 0.9 + vec3(0.35), 0.32) : vec3(0.18, 0.24, 0.32);
            sky = mix(sky, brCol, bridgeMask * (uNight > 0.5 ? 0.68 : 0.45));
          }
        }

        gl_FragColor = vec4(pow(max(acesToneMap(sky), vec3(0.0001)), vec3(1.0 / 2.2)), 1.0);
        return;
      }

      // MAT 7: HACİMSEL PROJEKTÖR IŞIK HÜZMESİ
      if (vMat > 6.5 && vMat < 7.5) {
        float heightFade = smoothstep(0.0, 11.0, vWorld.y) * (1.0 - smoothstep(22.0, 68.0, vWorld.y));
        vec3 beamCol = mix(vec3(0.76, 0.88, 1.0), vec3(1.0, 0.95, 0.84), 0.55);
        gl_FragColor = vec4(beamCol, vCol.a * heightFade);
        return;
      }

      // MAT 9: TAKTİK TOP SAHİBİ HALKASI / TOP İZİ / ÇİM PÜSKÜRTÜSÜ / HAVAİ FİŞEK / YAĞMUR & KAR / KONFETİ
      if (vMat > 8.5 && vMat < 9.5) {
        gl_FragColor = vec4(vCol.rgb, vCol.a);
        return;
      }

      // MAT 10: UV DOKULU STADYUM TABELASI & HD JUMBOTRON
      if (vMat > 9.5 && vMat < 10.5) {
        vec3 texLin = toLinear(texture2D(uTex, vUV).rgb);
        float glowBoost = uNight > 0.5 ? (1.28 + uGoalFlash * 0.55) : 1.05;
        vec3 signLit = texLin * glowBoost * toLinear(vCol.rgb);
        gl_FragColor = vec4(pow(max(acesToneMap(signLit), vec3(0.0001)), vec3(1.0 / 2.2)), 1.0);
        return;
      }

      // MAT 11: UV KAYAR BROADCAST LED PANOSU & TİFO KUŞAĞI
      if (vMat > 10.5 && vMat < 11.5) {
        float isTifo = step(0.748, vUV.y);
        vec2 suv = isTifo > 0.5 ? vUV : vec2(fract(vUV.x - uTime * 0.13), vUV.y);
        vec3 ledTex = toLinear(texture2D(uTex, suv).rgb);
        if (uGoalFlash > 0.05 && isTifo < 0.5) {
          float strobe = 0.5 + 0.5 * sin(uTime * 18.0 + vWorld.x * 0.35);
          ledTex = mix(ledTex, vec3(1.5, 1.15, 0.25), uGoalFlash * strobe);
        }
        float boost = isTifo > 0.5 ? (uNight > 0.5 ? 0.58 : 0.85) : (uNight > 0.5 ? 1.25 : 0.92);
        gl_FragColor = vec4(pow(max(acesToneMap(ledTex * boost), vec3(0.0001)), vec3(1.0 / 2.2)), 1.0);
        return;
      }

      // MAT 6: ELMAS ÖRGÜLÜ 3D KALE AĞI (GOLDE GERÇEKÇİ DALGALANMA)
      if (vMat > 5.5 && vMat < 6.5) {
        float rip = sin(vWorld.z * 2.2 + vWorld.y * 3.1 - uTime * 22.0) * uNetRipple;
        float uCoord = (vWorld.z + vWorld.x) * 3.8 + rip * 0.25;
        float vCoord = vWorld.y * 4.2 + rip * 0.18;
        float d1 = abs(fract(uCoord + vCoord) - 0.5);
        float d2 = abs(fract(uCoord - vCoord) - 0.5);
        float meshLine = 1.0 - smoothstep(0.05, 0.13, min(d1, d2));
        float netAlpha = mix(0.04, 0.78, meshLine);
        vec3 netLit = mix(vec3(0.72, 0.78, 0.85), vec3(0.98, 0.99, 1.0), meshLine);
        gl_FragColor = vec4(netLit, netAlpha);
        return;
      }

      vec3 N = normalize(vNorm + vec3(0.0, 0.0001, 0.0));
      vec3 L = normalize(uSunDir);
      vec3 V = normalize(uCamPos - vWorld + vec3(0.0, 0.0001, 0.0));

      // GERÇEK DOĞRUSAL RENK UZAYI (Double-Gamma Washout Bug Düzeltmesi!)
      vec3 base = toLinear(vCol.rgb);
      float alpha = vCol.a;
      float roughness = 0.74;
      float metallic = 0.04;
      vec3 emissive = vec3(0.0);

      // MAT 1: PHOTOREALISTIC UEFA BROADCAST HİBRİT ÇİM + YAĞMUR ISLAKLIĞI / KAR DOKUSU
      if (vMat > 0.5 && vMat < 1.5) {
        float turfQ = clamp((uTurfLv - 1.0) * 0.3, 0.0, 1.0);
        float mowerX = smoothstep(-0.05, 0.05, sin(vWorld.x * 0.5435));
        float mowerZ = smoothstep(-0.08, 0.08, sin(vWorld.z * 0.369));
        float organic = fbm(vWorld.xz * 0.14);
        float blades = fbm(vWorld.xz * 3.4);
        float microGrain = hash21(floor(vWorld.xz * 14.0));

        vec3 richDark = mix(vec3(0.015, 0.068, 0.014), vec3(0.014, 0.082, 0.016), turfQ);
        vec3 richLight = mix(vec3(0.034, 0.122, 0.025), vec3(0.038, 0.146, 0.029), turfQ);
        float stripeMix = mowerX * 0.80 + mowerZ * 0.08 + organic * 0.12;
        base = mix(richDark, richLight, clamp(stripeMix, 0.0, 1.0));
        base *= (0.86 + blades * 0.22 + microGrain * 0.06);

        float wearL = exp(-dot(vWorld.xz - vec2(-49.0, 0.0), vWorld.xz - vec2(-49.0, 0.0)) * 0.06);
        float wearR = exp(-dot(vWorld.xz - vec2(49.0, 0.0), vWorld.xz - vec2(49.0, 0.0)) * 0.06);
        float wear = clamp((wearL + wearR) * 0.36 * (1.0 - turfQ * 0.42), 0.0, 0.30);
        base = mix(base, vec3(0.075, 0.078, 0.032), wear);

        float inPitch = step(abs(vWorld.x), 52.35) * step(abs(vWorld.z), 34.35);
        base = mix(base * 0.58, base, inPitch);

        // Yağmurlu zeminde koyu ıslak çim + projektör su birikintisi parlaması
        if (uWeather > 0.5 && uWeather < 1.5) {
          float puddle = smoothstep(0.44, 0.78, fbm(vWorld.xz * 0.22));
          base *= mix(0.84, 0.72, puddle);
          emissive += vec3(0.028, 0.044, 0.062) * puddle * (0.7 + 0.3 * sin(uTime * 5.0 + vWorld.x * 0.4));
        }
        // Karlı zeminde doğal kış kırağısı ve saha kenarı kar örtüsü
        if (uWeather > 1.5 && uWeather < 2.5) {
          float frost = smoothstep(0.42, 0.78, fbm(vWorld.xz * 0.18)) * 0.48 + (1.0 - inPitch) * 0.48;
          base = mix(base, vec3(0.56, 0.64, 0.74), clamp(frost, 0.0, 0.72));
        }

        // Keskin kireç beyazı (veya karda turuncu-beyaz) saha çizgileri
        if (abs(vWorld.x) <= 52.5 && abs(vWorld.z) <= 34.5) {
          float lineM = pitchLinesMask(vWorld.xz, camDist);
          vec3 lineCol = (uWeather > 1.5 && uWeather < 2.5) ? vec3(0.95, 0.36, 0.08) : vec3(0.88, 0.92, 0.90);
          base = mix(base, lineCol, lineM * 0.96);
        }
        float edgeAO = 1.0 - smoothstep(42.0, 66.0, length(vWorld.xz * vec2(0.75, 1.0)));
        base *= (0.62 + 0.38 * edgeAO);
        roughness = (uWeather > 0.5 && uWeather < 1.5) ? 0.16 : mix(0.62, 0.44, mowerX);
      }

      // MAT 2: DRAMATİK GECE TRİBÜNÜ & GERÇEKÇİ SEYİRCİ DERİNLİĞİ (Sıfır Pastel Solma!)
      if (vMat > 1.5 && vMat < 2.5) {
        float ang = atan(vWorld.z, vWorld.x + 0.0001);
        float rowCoord = vWorld.y * 1.95;
        float rowIdx = floor(rowCoord);
        float rowFrac = fract(rowCoord);
        float seatIdx = floor((vWorld.x * 0.85 + vWorld.z * 0.85 + ang * 78.0));
        vec2 seatId = vec2(seatIdx, rowIdx);
        float r1 = hash21(seatId);
        float r2 = hash21(seatId + vec2(37.1, 14.9));

        float riserShadow = smoothstep(0.0, 0.36, rowFrac);
        float tierShade = mix(0.95, 0.34, clamp((vWorld.y - 2.0) / 26.0, 0.0, 1.0));
        vec3 concreteStep = vec3(0.018, 0.022, 0.030);

        float sectorBand = smoothstep(-0.22, 0.22, sin(ang * 5.0));
        vec3 clubA = linClub1 * 0.52;
        vec3 clubB = linClub2 * 0.46;
        vec3 darkJacket = mix(vec3(0.015, 0.020, 0.032), vec3(0.048, 0.056, 0.075), r2);
        vec3 crowdCol = mix(clubA, clubB, sectorBand * 0.55);
        if (r1 < 0.46) crowdCol = mix(crowdCol, darkJacket, 0.52);
        else if (r1 < 0.78) crowdCol = mix(darkJacket, clubA, 0.42);
        else if (r1 < 0.92) crowdCol = mix(clubB, vec3(0.28, 0.30, 0.34), 0.35);
        else crowdCol = concreteStep;

        float wave = sin(uTime * (2.6 + uGoalFlash * 7.5) + seatIdx * 0.22) * (0.04 + uGoalFlash * 0.12);
        float headBand = smoothstep(0.68 + wave, 0.82 + wave, rowFrac) * step(r1, 0.88);
        vec3 skinTone = mix(vec3(0.26, 0.16, 0.10), vec3(0.10, 0.06, 0.04), r2);
        vec3 seated = mix(crowdCol, skinTone, headBand * 0.44);

        float vomAng = fract(ang * 2.54648);
        float isVom = step(0.46, vomAng) * step(vomAng, 0.54) * step(0.24, fract(vWorld.y * 0.115)) * step(fract(vWorld.y * 0.115), 0.48);

        base = mix(concreteStep, seated, riserShadow) * tierShade;
        base = mix(base, vec3(0.005, 0.007, 0.011), isVom * 0.94);

        float flashSeed = hash21(seatId + floor(uTime * 3.5));
        float flash = step(0.9972 - uGoalFlash * 0.018, flashSeed) * uNight;
        emissive += vec3(1.6, 1.65, 1.85) * flash;
        roughness = 0.92;
      }

      // MAT 12: 6 FARKLI GERÇEKÇİ DÜNYA STADYUM DIŞ CEPHESİ + ZEMİN/SAÇAK AO (uFacadeStyle 0..5)
      if (vMat > 11.5 && vMat < 12.5) {
        float hNorm = clamp(vWorld.y / 30.0, 0.0, 1.0);
        float angF = atan(vWorld.z, vWorld.x + 0.0001);
        float concourse = smoothstep(0.74, 0.82, fract(vWorld.y * 0.115)) * (1.0 - smoothstep(0.94, 0.99, fract(vWorld.y * 0.115)));
        vec3 warmGlow = uNight > 0.5 ? mix(vec3(1.15, 0.68, 0.24), linClub1 * 1.1, 0.34) : vec3(0.08, 0.14, 0.22);
        vec3 linBase = toLinear(vCol.rgb);
        float wallTex = 0.88 + 0.24 * fbm(vec2(angF * 38.0, vWorld.y * 0.55));

        if (uFacadeStyle < 0.5) {
          // 0: RAMS Park & Modern Avrupa — Koyu Füme Cam + Beton Kaburga + Sıcak Concourse Işıkları
          float pillar = smoothstep(0.54, 0.88, abs(sin(angF * 32.0)));
          float glassBand = smoothstep(0.28, 0.78, hNorm);
          vec3 darkGlass = mix(vec3(0.016, 0.024, 0.042), warmGlow * 0.52, concourse);
          base = mix(linBase * 0.72 * wallTex, darkGlass, glassBand * (1.0 - pillar * 0.74));
          base = mix(base, linBase * 1.22 * wallTex, pillar * 0.68);
          if (uNight > 0.5) {
            emissive += warmGlow * concourse * (1.0 - pillar * 0.78) * 0.56;
            emissive += linClub1 * smoothstep(0.76, 0.96, hNorm) * 0.34;
          }
          roughness = mix(0.48, 0.14, glassBand);
          metallic = mix(0.14, 0.62, glassBand);
        } else if (uFacadeStyle < 1.5) {
          // 1: Ülker Stadyumu / Anfield / Old Trafford / Bombonera — Çelik Çerçeve + Cam Kuşak
          float bay = abs(sin((vWorld.x + vWorld.z) * 0.22));
          float frame = smoothstep(0.84, 0.95, bay);
          float glassRow = smoothstep(0.18, 0.84, fract(vWorld.y * 0.125));
          vec3 panelCol = mix(linBase * 0.76 * wallTex, vec3(0.022, 0.036, 0.075), glassRow * 0.58);
          base = mix(panelCol, vec3(0.24, 0.28, 0.36), frame * 0.72);
          base = mix(base, warmGlow * 0.7, concourse * (1.0 - frame) * 0.75);
          if (uNight > 0.5) {
            emissive += warmGlow * concourse * (1.0 - frame) * 0.60;
            emissive += linClub2 * smoothstep(0.84, 0.96, hNorm) * 0.36;
          }
          roughness = 0.28;
          metallic = 0.48;
        } else if (uFacadeStyle < 2.5) {
          // 2: Allianz Arena & Papara Park — Kabartmalı ETFE Işıklı Baklava Cephe
          float uC = angF * 18.0;
          float vC = vWorld.y * 0.24;
          float dDia = min(abs(fract(uC + vC) - 0.5), abs(fract(uC - vC) - 0.5));
          float pillow = smoothstep(0.04, 0.28, dDia);
          float seam = 1.0 - smoothstep(0.02, 0.07, dDia);
          vec3 etfe = mix(vec3(0.03, 0.04, 0.06), linClub1 * (0.65 + 0.55 * pillow), 1.0 - seam * 0.88);
          base = mix(etfe, linBase, 0.14);
          if (uNight > 0.5) emissive += linClub1 * pillow * (0.72 + 0.20 * sin(uTime * 1.1 + uC * 0.5));
          roughness = 0.18;
          metallic = 0.16;
        } else if (uFacadeStyle < 3.5) {
          // 3: Santiago Bernabéu — Fırçalanmış Gümüş Titanyum Yatay Panjur
          float louver = smoothstep(-0.18, 0.18, sin(vWorld.y * 2.5 + sin(angF * 6.0) * 1.4));
          base = mix(vec3(0.14, 0.17, 0.24), vec3(0.68, 0.73, 0.82), louver);
          if (uNight > 0.5) emissive += mix(vec3(0.95, 0.72, 0.36), linClub2, 0.40) * (1.0 - louver) * 0.42 * (1.0 - hNorm * 0.35);
          roughness = 0.16;
          metallic = 0.84;
        } else if (uFacadeStyle < 4.5) {
          // 4: Dolmabahçe Tüpraş & Maracanã — Kemerli Tarihi Taş Cephe + Sıcak Duvar Yıkama
          float archU = fract(angF * 12.7324);
          float archV = fract(vWorld.y * 0.085);
          float distArch = length(vec2((archU - 0.5) * 2.0, max(0.0, archV - 0.48) * 2.0));
          float inArchRecess = step(0.16, archU) * step(archU, 0.84) * step(0.08, archV) * (1.0 - smoothstep(0.60, 0.72, distArch));
          vec3 limestone = linBase * wallTex;
          vec3 archShadow = vec3(0.032, 0.030, 0.028);
          base = mix(limestone, archShadow, inArchRecess * 0.74);
          if (uNight > 0.5) {
            float upWash = exp(-archV * 3.0) * inArchRecess;
            emissive += vec3(1.05, 0.66, 0.28) * upWash * 0.68;
            emissive += vec3(0.75, 0.78, 0.84) * smoothstep(0.86, 0.97, hNorm) * 0.22;
          }
          roughness = 0.66;
          metallic = 0.05;
        } else {
          // 5: San Siro / Parc des Princes / Monumental — Heykelsi Brutalist Beton Kaburgalar + Işıklı Yürüyüş Rampaları
          float fin = smoothstep(0.45, 0.82, abs(sin(angF * 24.0 + vWorld.y * 0.08)));
          float rampGlow = smoothstep(0.76, 0.88, fract(vWorld.y * 0.14 + angF * 0.6));
          vec3 rawConcrete = linBase * (0.78 + 0.34 * wallTex);
          vec3 recessed = vec3(0.018, 0.022, 0.030);
          base = mix(recessed, rawConcrete, fin * 0.85 + 0.15);
          if (uNight > 0.5) {
            emissive += mix(vec3(1.0, 0.68, 0.28), linClub1, 0.30) * rampGlow * (1.0 - fin * 0.5) * 0.52;
            emissive += linClub1 * smoothstep(0.84, 0.96, hNorm) * 0.28;
          }
          roughness = 0.64;
          metallic = 0.12;
        }

        // Gerçekçi Zemin Temas Gölgesi (Ground AO) + Çatı Saçak Altı Gölgesi (Eave AO)
        float groundAO = mix(0.46, 1.0, smoothstep(0.0, 4.2, vWorld.y));
        float eaveAO = mix(1.0, 0.62, smoothstep(0.86, 1.0, hNorm));
        base *= groundAO * eaveAO;
      }

      // MAT 13: DOĞAL STADYUM PARKI, GRANİT MEYDAN, BULVAR LAMBA HAVUZLARI & BOĞAZ SUYU
      if (vMat > 12.5 && vMat < 13.5) {
        float dist = length(vWorld.xz);
        float isWater = step(0.5, uWaterSide) * step(112.0, vWorld.z);
        if (isWater > 0.5) {
          float w1 = sin(vWorld.x * 0.22 + uTime * 2.0) * cos(vWorld.z * 0.30 - uTime * 1.4);
          float w2 = fbm(vWorld.xz * 0.09 + vec2(uTime * 0.08, -uTime * 0.05));
          base = uNight > 0.5 ? vec3(0.004, 0.012, 0.032) : vec3(0.02, 0.11, 0.22);
          base += vec3(0.012, 0.022, 0.038) * max(w1 * 0.5 + w2 * 0.5, 0.0);
          if (uNight > 0.5) {
            float shimmer = pow(max(0.0, sin(vWorld.x * 0.55 + w2 * 5.0) * cos(vWorld.z * 0.35 - uTime * 1.8)), 6.0);
            float bridgeRefl = exp(-pow(vWorld.x * 0.012, 2.0));
            emissive += mix(vec3(0.88, 0.60, 0.26), linClub1, 0.25) * shimmer * (0.28 + bridgeRefl * 0.45);
          }
          roughness = 0.08;
          metallic = 0.65;
        } else {
          float gran = fbm(vWorld.xz * 0.16);
          float tile = step(0.94, fract(vWorld.x * 0.14)) + step(0.94, fract(vWorld.z * 0.14));
          base = toLinear(vCol.rgb) * (0.76 + gran * 0.38);
          base = mix(base, base * 0.72, clamp(tile * 0.35, 0.0, 0.35) * (1.0 - smoothstep(115.0, 160.0, dist)));
          // Stadyum gövdesi etrafında yumuşak zemin temas gölgesi
          float stadAO = mix(0.42, 1.0, smoothstep(82.0, 126.0, length(vWorld.xz * vec2(0.82, 1.0))));
          base *= stadAO;
          // Gece tören bulvarı sokak lambası sıcak ışık havuzları
          if (uNight > 0.5 && vWorld.z < -84.0 && vWorld.z > -196.0 && abs(vWorld.x) < 34.0) {
            float lampSpacing = abs(fract((vWorld.z + 185.0) / 18.0) - 0.5) * 18.0;
            float dxL = min(abs(vWorld.x - 18.0), abs(vWorld.x + 18.0));
            float pool = exp(-(dxL * dxL + lampSpacing * lampSpacing) * 0.018);
            emissive += vec3(0.24, 0.17, 0.08) * pool;
          }
          roughness = 0.68;
        }
      }

      // MAT 14: OPAK MİMARİ PTFE / TİTANYUM ÇATI KABUĞU
      if (vMat > 13.5 && vMat < 14.5) {
        float ang = atan(vWorld.z, vWorld.x + 0.0001);
        float seam = 1.0 - smoothstep(0.0, 0.075, abs(sin(ang * 32.0)));
        float rad = length(vWorld.xz * vec2(0.75, 1.0));
        float skylight = smoothstep(52.0, 62.0, rad) * (1.0 - smoothstep(66.0, 74.0, rad));
        vec3 memLight = uNight > 0.5 ? vec3(0.11, 0.14, 0.20) : vec3(0.42, 0.46, 0.54);
        vec3 memSeam = uNight > 0.5 ? vec3(0.032, 0.042, 0.062) : vec3(0.14, 0.17, 0.22);
        base = mix(memLight, memSeam, seam * 0.78);
        base = mix(base, uNight > 0.5 ? vec3(0.20, 0.25, 0.34) : vec3(0.58, 0.64, 0.72), skylight * 0.38);
        if (uNight > 0.5) {
          float innerRimGlow = 1.0 - smoothstep(46.0, 92.0, rad);
          emissive += mix(vec3(0.18, 0.23, 0.32), linClub1, 0.28) * innerRimGlow * 0.32;
          emissive += mix(vec3(0.52, 0.58, 0.68), linClub2, 0.28) * skylight * 0.16;
        }
        alpha = 1.0;
        roughness = 0.30;
        metallic = 0.22;
      }

      // MAT 3: EMISSIVE LED / LAMBA / KART
      if (vMat > 2.5 && vMat < 3.5) {
        vec3 emCol = toLinear(vCol.rgb) * (1.55 + uGoalFlash * 0.45);
        gl_FragColor = vec4(pow(max(acesToneMap(emCol), vec3(0.0001)), vec3(1.0 / 2.2)), alpha);
        return;
      }

      // MAT 8: PANELLİ FUTBOL TOPU
      if (vMat > 7.5 && vMat < 8.5) {
        vec3 lp = normalize(vWorld - uBallPos + vec3(0.0, 0.0001, 0.0));
        float spin = uTime * 6.5;
        vec3 rp = vec3(lp.x * cos(spin) - lp.z * sin(spin), lp.y, lp.x * sin(spin) + lp.z * cos(spin));
        float pat = sin(rp.x * 6.5) * sin(rp.y * 6.5) * sin(rp.z * 6.5);
        vec3 panelCol = pat > 0.22 ? vec3(0.02, 0.03, 0.05) : vec3(0.92, 0.93, 0.96);
        if (uGoalFlash > 0.2) panelCol = mix(panelCol, vec3(0.98, 0.74, 0.14), uGoalFlash * 0.45);
        base = panelCol;
        roughness = 0.24;
      }

      // MAT 4: CAM LOCA & FIRÇALANMIŞ ÇELİK
      if (vMat > 3.5 && vMat < 4.5) {
        roughness = 0.18;
        metallic = 0.62;
      }

      // BROADCAST PBR AYDINLATMA (Doğrusal Uzayda Dengeli Projektör + Gökyüzü Yarımküre + Altın Saat)
      float hemi = 0.5 + 0.5 * N.y;
      vec3 ambDark = uNight > 0.5 ? vec3(0.025, 0.042, 0.082) : vec3(0.14, 0.17, 0.22);
      vec3 ambSky = uNight > 0.5 ? vec3(0.12, 0.17, 0.29) : vec3(0.38, 0.48, 0.64);
      vec3 lighting = mix(ambDark, ambSky, hemi);

      float ndl = max(dot(N, L), 0.0);
      vec3 keyCol = uNight > 0.5 ? vec3(0.94, 0.97, 1.06) * 0.92 : vec3(1.28, 1.06, 0.80) * 1.25;
      lighting += keyCol * ndl;

      if (uNight > 0.5) {
        // Sıcak-beyaz UEFA stadyum projektör odaklanması (saha parlak, üst tribünler dramatik)
        float pitchSpot = exp(-dot(vWorld.xz * vec2(0.0155, 0.0215), vWorld.xz * vec2(0.0155, 0.0215)));
        float heightAtten = 1.0 - smoothstep(8.0, 32.0, vWorld.y) * 0.55;
        lighting += vec3(0.96, 0.98, 1.04) * pitchSpot * heightAtten * (0.45 + 0.55 * max(N.y, 0.0));
      }

      vec3 H = normalize(L + V);
      float shininess = mix(96.0, 14.0, roughness);
      float spec = pow(max(dot(N, H), 0.0001), shininess) * mix(0.68, 0.06, roughness);
      float fresnel = pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0001, 1.0), 3.6);
      vec3 rimCol = uNight > 0.5 ? vec3(0.35, 0.52, 0.86) : vec3(1.0, 0.86, 0.66);
      float rimStrength = vMat < 0.5 ? 0.14 : 0.10;

      vec3 lit = base * lighting + emissive + mix(vec3(1.0), base, metallic) * spec + rimCol * fresnel * rimStrength;

      vec3 fogCol = uNight > 0.5 ? vec3(0.012, 0.022, 0.044) : vec3(0.62, 0.60, 0.56);
      float fogAmt = clamp((camDist - 155.0) / 295.0, 0.0, 0.86);
      lit = mix(lit, fogCol, fogAmt);

      vec3 finalCol = pow(max(acesToneMap(lit), vec3(0.0001)), vec3(1.0 / 2.2));
      gl_FragColor = vec4(finalCol, alpha);
    }
  `;

  function initWebGLContext(canvas, atlasOpts = {}) {
    const gl = canvas.getContext("webgl", { antialias: true, alpha: false, depth: true, powerPreference: "default" });
    if (!gl) return null;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn("Shader error:", gl.getShaderInfoLog(sh));
        return null;
      }
      return sh;
    }

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

    gl.useProgram(prog);
    const vbo = gl.createBuffer();
    const atlas = createClubBrandAtlas(gl, atlasOpts);

    return {
      gl,
      prog,
      vbo,
      atlas,
      locs: {
        aPos: gl.getAttribLocation(prog, "aPos"),
        aNorm: gl.getAttribLocation(prog, "aNorm"),
        aCol: gl.getAttribLocation(prog, "aCol"),
        aMat: gl.getAttribLocation(prog, "aMat"),
        aUV: gl.getAttribLocation(prog, "aUV"),
        uMVP: gl.getUniformLocation(prog, "uMVP"),
        uSunDir: gl.getUniformLocation(prog, "uSunDir"),
        uCamPos: gl.getUniformLocation(prog, "uCamPos"),
        uClubCol1: gl.getUniformLocation(prog, "uClubCol1"),
        uClubCol2: gl.getUniformLocation(prog, "uClubCol2"),
        uTime: gl.getUniformLocation(prog, "uTime"),
        uNight: gl.getUniformLocation(prog, "uNight"),
        uTurfLv: gl.getUniformLocation(prog, "uTurfLv"),
        uGoalFlash: gl.getUniformLocation(prog, "uGoalFlash"),
        uBallPos: gl.getUniformLocation(prog, "uBallPos"),
        uTex: gl.getUniformLocation(prog, "uTex"),
        uFacadeStyle: gl.getUniformLocation(prog, "uFacadeStyle"),
        uNetRipple: gl.getUniformLocation(prog, "uNetRipple"),
        uWaterSide: gl.getUniformLocation(prog, "uWaterSide"),
        uWeather: gl.getUniformLocation(prog, "uWeather")
      }
    };
  }

  function resizeGLCanvas(canvas, gl, ecoMode) {
    const dpr = ecoMode ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width * dpr));
    const h = Math.max(180, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    return { w, h };
  }

  function bindMeshBuffer(gl, locs, vbo, data) {
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    const stride = STRIDE_FLOATS * 4;
    if (locs.aPos >= 0) { gl.enableVertexAttribArray(locs.aPos); gl.vertexAttribPointer(locs.aPos, 3, gl.FLOAT, false, stride, 0); }
    if (locs.aNorm >= 0) { gl.enableVertexAttribArray(locs.aNorm); gl.vertexAttribPointer(locs.aNorm, 3, gl.FLOAT, false, stride, 3 * 4); }
    if (locs.aCol >= 0) { gl.enableVertexAttribArray(locs.aCol); gl.vertexAttribPointer(locs.aCol, 4, gl.FLOAT, false, stride, 6 * 4); }
    if (locs.aMat >= 0) { gl.enableVertexAttribArray(locs.aMat); gl.vertexAttribPointer(locs.aMat, 1, gl.FLOAT, false, stride, 10 * 4); }
    if (locs.aUV >= 0) { gl.enableVertexAttribArray(locs.aUV); gl.vertexAttribPointer(locs.aUV, 2, gl.FLOAT, false, stride, 11 * 4); }
  }

  function uploadUniforms(ctxObj, uniforms) {
    const { gl, prog, locs, atlas } = ctxObj;
    gl.useProgram(prog);
    gl.uniformMatrix4fv(locs.uMVP, false, uniforms.mvp);
    gl.uniform3fv(locs.uSunDir, uniforms.sunDir);
    gl.uniform3fv(locs.uCamPos, uniforms.camPos);
    gl.uniform3fv(locs.uClubCol1, uniforms.col1);
    gl.uniform3fv(locs.uClubCol2, uniforms.col2);
    gl.uniform1f(locs.uTime, uniforms.time || 0);
    gl.uniform1f(locs.uNight, uniforms.night ? 1.0 : 0.0);
    gl.uniform1f(locs.uTurfLv, uniforms.turfLv || 2.0);
    gl.uniform1f(locs.uGoalFlash, uniforms.goalFlash || 0.0);
    gl.uniform3fv(locs.uBallPos, uniforms.ballPos || [0, 0.4, 0]);
    if (locs.uFacadeStyle) gl.uniform1f(locs.uFacadeStyle, uniforms.facadeStyle ?? 0);
    if (locs.uNetRipple) gl.uniform1f(locs.uNetRipple, uniforms.netRipple || 0);
    if (locs.uWaterSide) gl.uniform1f(locs.uWaterSide, uniforms.waterSide || 0);
    if (locs.uWeather) gl.uniform1f(locs.uWeather, uniforms.weatherCode ?? 0);

    if (atlas && atlas.tex && locs.uTex) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlas.tex);
      gl.uniform1i(locs.uTex, 0);
    }
  }

  function drawSceneLayers(ctxObj, opaqueMesh, transMesh, uniforms, clearCol) {
    const { gl, vbo, locs } = ctxObj;
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    gl.clearColor(clearCol[0], clearCol[1], clearCol[2], 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    uploadUniforms(ctxObj, uniforms);
    bindMeshBuffer(gl, locs, vbo, opaqueMesh.getSubArray());
    gl.drawArrays(gl.TRIANGLES, 0, opaqueMesh.getVertexCount());

    if (transMesh && transMesh.getVertexCount() > 0) {
      gl.depthMask(false);
      bindMeshBuffer(gl, locs, vbo, transMesh.getSubArray());
      gl.drawArrays(gl.TRIANGLES, 0, transMesh.getVertexCount());
      gl.depthMask(true);
    }
  }

  /* ========================================================================
     MİMARİ PARÇALAR: KALE AĞLARI, OVAL & DİKDÖRTGEN STADYUM, ŞEHİR SİLÜETİ
     ======================================================================== */
  function addGoalWithNet(opaqueMb, transMb, goalSign) {
    const gx = goalSign * 52.0;
    const backX = goalSign * 54.5;
    const postCol = [0.96, 0.97, 0.99];
    const stanchionCol = [0.42, 0.48, 0.56];

    opaqueMb.addTube(gx, 0, -3.66, gx, 2.46, -3.66, 0.11, 0.11, postCol, 1, 4);
    opaqueMb.addTube(gx, 0, 3.66, gx, 2.46, 3.66, 0.11, 0.11, postCol, 1, 4);
    opaqueMb.addTube(gx, 2.44, -3.72, gx, 2.44, 3.72, 0.11, 0.11, postCol, 1, 4);

    opaqueMb.addTube(backX, 0.04, -3.66, backX, 2.28, -3.66, 0.055, 0.055, stanchionCol, 1, 4);
    opaqueMb.addTube(backX, 0.04, 3.66, backX, 2.28, 3.66, 0.055, 0.055, stanchionCol, 1, 4);
    opaqueMb.addTube(gx, 0.05, -3.66, backX, 0.05, -3.66, 0.05, 0.05, stanchionCol, 1, 0);
    opaqueMb.addTube(gx, 0.05, 3.66, backX, 0.05, 3.66, 0.05, 0.05, stanchionCol, 1, 0);
    opaqueMb.addTube(backX, 0.05, -3.66, backX, 0.05, 3.66, 0.05, 0.05, stanchionCol, 1, 0);

    const netCol = [0.92, 0.95, 0.98];
    transMb.addQuad([gx, 2.42, -3.66], [backX, 2.26, -3.66], [backX, 2.26, 3.66], [gx, 2.42, 3.66], netCol, 0.72, 6);
    transMb.addQuad([backX, 0, -3.66], [backX, 0, 3.66], [backX, 2.26, 3.66], [backX, 2.26, -3.66], netCol, 0.72, 6);
    transMb.addQuad([gx, 0, -3.66], [backX, 0, -3.66], [backX, 2.26, -3.66], [gx, 2.42, -3.66], netCol, 0.72, 6);
    transMb.addQuad([gx, 0, 3.66], [gx, 2.42, 3.66], [backX, 2.26, 3.66], [backX, 0, 3.66], netCol, 0.72, 6);
  }

  function addCornerFlags(mb, col1) {
    [[-52, -34], [52, -34], [-52, 34], [52, 34]].forEach(([x, z]) => {
      mb.addTube(x, 0, z, x, 1.55, z, 0.04, 0.035, [0.95, 0.96, 0.98], 1, 0);
      mb.addQuad([x, 1.52, z], [x + 0.58, 1.44, z + 0.14], [x + 0.54, 1.12, z + 0.12], [x, 1.18, z], col1, 1, 0);
    });
  }

  function stadiumSuperEllipse(a, rx, rz) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const p = 0.74;
    return [
      Math.sign(ca) * Math.pow(Math.abs(ca), p) * rx,
      Math.sign(sa) * Math.pow(Math.abs(sa), p) * rz
    ];
  }

  /* 4 Kenarlı Dikdörtgen Kazan (Fenerbahçe Ülker, Bernabéu, Dortmund, İngiliz Stadları) */
  function buildRectCauldron(mb, transMb, prof, col1, col2, night, isMatchView) {
    const tiersCfg = prof.tiersCount === 3
      ? [
          { off: 0, depth: 14, y0: 1.4, y1: 10.6 },
          { off: 14.5, depth: 14.5, y0: 12.6, y1: 23.0 },
          { off: 29.5, depth: 12.0, y0: 24.6, y1: 33.8 }
        ]
      : prof.tiersCount === 2
        ? [
            { off: 0, depth: 15.5, y0: 1.4, y1: 11.4 },
            { off: 16.0, depth: 15.5, y0: 13.2, y1: 24.4 }
          ]
        : [
            { off: 0, depth: 14.0, y0: 1.4, y1: 10.8 }
          ];

    const topTier = tiersCfg[tiersCfg.length - 1];
    const halfInX = 59.0;
    const halfInZ = 40.5;
    const maxSpanX = halfInX + topTier.off + topTier.depth;
    const maxSpanZ = halfInZ + topTier.off + topTier.depth;
    const topH = topTier.y1;
    const steelCol = [0.64, 0.70, 0.78];
    const cTone = prof.concreteTone;
    const vipCol = prof.vipLv >= 3 ? [0.85, 0.70, 0.30] : [0.28, 0.48, 0.68];

    // 4 Kenarlı Tribün: Kuzey(-Z), Güney(+Z), Batı(-X), Doğu(+X)
    const sides = [
      { axis: "z", sign: -1, inDist: halfInZ, lenHalf: halfInX },
      { axis: "z", sign: 1, inDist: halfInZ, lenHalf: halfInX },
      { axis: "x", sign: -1, inDist: halfInX, lenHalf: halfInZ },
      { axis: "x", sign: 1, inDist: halfInX, lenHalf: halfInZ }
    ];

    sides.forEach((sd) => {
      const s = sd.sign;
      // Saha kenarı beton duvar + üst katman
      if (sd.axis === "z") {
        const zW = s * sd.inDist;
        mb.addBox(0, 0.7, zW, sd.lenHalf * 2 + 12, 1.4, 0.5, [0.11, 0.13, 0.17], 1, 0);
      } else {
        const xW = s * sd.inDist;
        mb.addBox(xW, 0.7, 0, 0.5, 1.4, sd.lenHalf * 2 + 12, [0.11, 0.13, 0.17], 1, 0);
      }

      const subSegs = 12;
      tiersCfg.forEach((tr, tIdx) => {
        const d0 = sd.inDist + tr.off;
        const d1 = d0 + tr.depth;
        const lh0 = sd.lenHalf + tr.off * 0.68;
        const lh1 = sd.lenHalf + (tr.off + tr.depth) * 0.68;

        for (let k = 0; k < subSegs; k++) {
          const tA = -1 + (k / subSegs) * 2;
          const tB = -1 + ((k + 1) / subSegs) * 2;
          const a0 = tA * lh0, b0 = tB * lh0;
          const a1 = tA * lh1, b1 = tB * lh1;
          if (sd.axis === "z") {
            const p00 = [a0, tr.y0, s * d0], p10 = [b0, tr.y0, s * d0];
            const p11 = [b1, tr.y1, s * d1], p01 = [a1, tr.y1, s * d1];
            if (s < 0) mb.addQuad(p10, p00, p01, p11, col1, 1, 2);
            else mb.addQuad(p00, p10, p11, p01, col1, 1, 2);
          } else {
            const p00 = [s * d0, tr.y0, a0], p10 = [s * d0, tr.y0, b0];
            const p11 = [s * d1, tr.y1, b1], p01 = [s * d1, tr.y1, a1];
            if (s > 0) mb.addQuad(p10, p00, p01, p11, col1, 1, 2);
            else mb.addQuad(p00, p10, p11, p01, col1, 1, 2);
          }
        }

        // Katlar arası VIP Loca Camı + Kulüp Tifo Alınlık Kuşağı
        if (tIdx < tiersCfg.length - 1) {
          const midD = d1;
          if (sd.axis === "z") {
            mb.addQuadUV([-lh1, tr.y1 + 0.1, s * midD], [-lh1, tr.y1 + 1.5, s * midD], [lh1, tr.y1 + 1.5, s * midD], [lh1, tr.y1 + 0.1, s * midD], [0, 0.76], [0, 0.98], [4, 0.98], [4, 0.76], col1, 1, 11);
            mb.addBox(0, tr.y1 + 1.9, s * (midD - s * 0.2), lh1 * 2, 0.75, 0.4, vipCol, 0.95, 4);
          } else {
            mb.addQuadUV([s * midD, tr.y1 + 0.1, -lh1], [s * midD, tr.y1 + 1.5, -lh1], [s * midD, tr.y1 + 1.5, lh1], [s * midD, tr.y1 + 0.1, lh1], [0, 0.76], [0, 0.98], [4, 0.98], [4, 0.76], col1, 1, 11);
            mb.addBox(s * (midD - s * 0.2), tr.y1 + 1.9, 0, 0.4, 0.75, lh1 * 2, vipCol, 0.95, 4);
          }
        }
      });

      // Dış Mimari Cephe Duvarı (mat = 12) + Dış Kaburga Kolonları
      const outerD = sd.inDist + topTier.off + topTier.depth + 2.2;
      const outerW = maxSpanX + 2.2;
      const outerL = maxSpanZ + 2.2;
      if (sd.axis === "z") {
        const wSpan = outerW * 2;
        mb.addBox(0, topH * 0.5, s * outerD, wSpan, topH, 1.4, cTone, 1, 12);
        // Kulüp renkli dış ışık bandı
        mb.addBox(0, topH * 0.88, s * (outerD + 0.8), wSpan - 4, 1.1, 0.2, col1, 1, 3);
        if (!isMatchView) {
          for (let px = -outerW + 10; px <= outerW - 10; px += 14) {
            mb.addTube(px, 0, s * (outerD + 0.9), px, topH + 3.2, s * (outerD + 0.9), 0.52, 0.40, steelCol, 1, 4);
          }
        }
      } else {
        const lSpan = outerL * 2;
        mb.addBox(s * outerD, topH * 0.5, 0, 1.4, topH, lSpan, cTone, 1, 12);
        mb.addBox(s * (outerD + 0.8), topH * 0.88, 0, 0.2, 1.1, lSpan - 4, col2, 1, 3);
        if (!isMatchView) {
          for (let pz = -outerL + 10; pz <= outerL - 10; pz += 14) {
            mb.addTube(s * (outerD + 0.9), 0, pz, s * (outerD + 0.9), topH + 3.2, pz, 0.52, 0.40, steelCol, 1, 4);
          }
        }
      }

      // Çatı Sistemi (mat = 14 OPAK yapısal PTFE/çelik çatı + dış alınlık + çelik makas kirişler)
      if (prof.roofLv >= 2) {
        const hasSideRoof = prof.roofLv >= 3 || sd.axis === "z";
        const skipCameraRoof = Boolean(isMatchView && sd.axis === "z" && s > 0);
        if (!skipCameraRoof && hasSideRoof) {
          const overhang = prof.roofLv >= 4 ? 22 : 17;
          const innerD = outerD - topTier.depth - overhang;
          const rOutY = topH + 3.0;
          const rInY = topH + 5.2;
          const fasciaCol = mixCol(cTone, [0.22, 0.25, 0.31], 0.55);
          if (sd.axis === "z") {
            const rw = outerW;
            const rwIn = outerW - overhang * 0.58;
            const p0 = [-rw, rOutY, s * outerD], p1 = [rw, rOutY, s * outerD];
            const p2 = [rwIn, rInY, s * innerD], p3 = [-rwIn, rInY, s * innerD];
            if (s < 0) mb.addQuad(p1, p0, p3, p2, [0.86, 0.90, 0.95], 1.0, 14);
            else mb.addQuad(p0, p1, p2, p3, [0.86, 0.90, 0.95], 1.0, 14);
            // Dış çatı kalın alınlık kirişi + kulüp ışık şeridi
            mb.addBox(0, rOutY - 0.55, s * (outerD + 0.6), rw * 2 + 1.4, 1.5, 1.4, fasciaCol, 1, 4);
            mb.addTube(-rwIn, rInY - 0.2, s * innerD, rwIn, rInY - 0.2, s * innerD, 0.42, 0.42, steelCol, 1, 4);
            for (let rx = -rwIn + 8; rx <= rwIn - 8; rx += 14) {
              mb.addTube(rx, topH + 0.6, s * outerD, rx, rInY + 0.45, s * innerD, 0.34, 0.26, steelCol, 1, 4);
              mb.addTube(rx, rOutY + 0.2, s * outerD, rx, rInY + 1.1, s * (innerD + overhang * 0.45), 0.24, 0.20, steelCol, 1, 4);
              if (night) mb.addBox(rx, rInY - 0.45, s * innerD, 2.6, 0.36, 1.4, [1.0, 0.98, 0.92], 1, 3);
            }
          } else {
            const rl = outerL;
            const rlIn = outerL - overhang * 0.58;
            const p0 = [s * outerD, rOutY, -rl], p1 = [s * outerD, rOutY, rl];
            const p2 = [s * innerD, rInY, rlIn], p3 = [s * innerD, rInY, -rlIn];
            if (s > 0) mb.addQuad(p1, p0, p3, p2, [0.86, 0.90, 0.95], 1.0, 14);
            else mb.addQuad(p0, p1, p2, p3, [0.86, 0.90, 0.95], 1.0, 14);
            mb.addBox(s * (outerD + 0.6), rOutY - 0.55, 0, 1.4, 1.5, rl * 2 + 1.4, fasciaCol, 1, 4);
            mb.addTube(s * innerD, rInY - 0.2, -rlIn, s * innerD, rInY - 0.2, rlIn, 0.42, 0.42, steelCol, 1, 4);
            for (let rz = -rlIn + 8; rz <= rlIn - 8; rz += 14) {
              mb.addTube(s * outerD, topH + 0.6, rz, s * innerD, rInY + 0.45, rz, 0.34, 0.26, steelCol, 1, 4);
              if (night) mb.addBox(s * innerD, rInY - 0.45, rz, 1.4, 0.36, 2.6, [1.0, 0.98, 0.92], 1, 3);
            }
          }
        }
      }
    });

    // 4 Köşe Mimari Kuleler & Çelik Çatı Bağlantı Direkleri (Fenerbahçe / İngiliz Stadyumları)
    const cX = maxSpanX + 2.2, cZ = maxSpanZ + 2.2;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      mb.addBox(sx * cX, topH * 0.52, sz * cZ, 9.2, topH + 3.4, 9.2, cTone, 1, 12);
      mb.addTube(sx * (cX + 1.5), 0, sz * (cZ + 1.5), sx * (cX - 1.5), topH + 9.5, sz * (cZ - 1.5), 0.56, 0.36, steelCol, 1, 4);
      if (night) {
        mb.addBox(sx * cX, topH * 0.92, sz * cZ, 9.6, 1.1, 9.6, col2, 1, 3);
      }
    });

    // Borussia Dortmund İkonik Sarı Dış Çelik Pilonları
    if (prof.roofStyle === "dortmund_pylons") {
      [[-45, -1], [45, -1], [-45, 1], [45, 1]].forEach(([px, sz]) => {
        mb.addTube(px, 0, sz * (cZ + 8), px, topH + 22, sz * (cZ + 4), 0.72, 0.48, [0.96, 0.82, 0.08], 1, 4);
        mb.addTube(px, topH + 21, sz * (cZ + 4), px, topH + 4.5, sz * (halfInZ + 8), 0.14, 0.14, steelCol, 1, 4);
      });
    }

    // San Siro / Giuseppe Meazza İkonik 4 Spiral Beton Kule & Kırmızı Dev Çelik Çatı Kirişleri!
    if (prof.roofStyle === "san_siro_truss") {
      const redTruss = [0.76, 0.10, 0.12];
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
        mb.addTube(sx * (cX + 3.2), 0, sz * (cZ + 3.2), sx * (cX + 3.2), topH + 14.5, sz * (cZ + 3.2), 4.6, 4.2, [0.42, 0.44, 0.48], 1, 12);
        mb.addBox(sx * (cX + 3.2), topH + 15.0, sz * (cZ + 3.2), 10.5, 2.2, 10.5, redTruss, 1, 4);
      });
      // Ana devasa kırmızı çelik uzay kirişleri (tüm stadyumu boydan boya aşan imzası)
      if (!isMatchView) {
        mb.addBox(0, topH + 11.2, -(cZ - 14), cX * 2 + 12, 3.6, 3.4, redTruss, 1, 4);
        mb.addBox(0, topH + 11.2, (cZ - 14), cX * 2 + 12, 3.6, 3.4, redTruss, 1, 4);
        mb.addBox(-(cX - 16), topH + 11.2, 0, 3.4, 3.6, cZ * 2 + 10, redTruss, 1, 4);
        mb.addBox((cX - 16), topH + 11.2, 0, 3.4, 3.6, cZ * 2 + 10, redTruss, 1, 4);
      } else {
        mb.addBox(0, topH + 11.2, -(cZ - 14), cX * 2 + 12, 3.6, 3.4, redTruss, 1, 4);
      }
    }

    // Real Madrid Santiago Bernabéu 360° Çatı İçi Halo Video Ekranı
    if (prof.roofStyle === "halo_360") {
      [-1, 1].forEach((s) => {
        if (isMatchView && s > 0) return;
        mb.addSignQuad(0, topH + 1.8, s * (halfInZ + 1), 62, 3.6, 0, -s, 0, 0.25, 1, 0.50, [1, 1, 1], 10);
      });
    }

    // Dış Cephe Dev Işıklı Stadyum Tabelaları (Bant 0 UV: u=0..1, v=0.01..0.24)
    if (!isMatchView) {
      mb.addSignQuad(0, topH * 0.72, -(cZ + 3.0), 56, 7.6, 0, -1, 0, 0.01, 1, 0.24, [1, 1, 1], 10);
      mb.addSignQuad(0, topH * 0.72, (cZ + 3.0), 56, 7.6, 0, 1, 0, 0.01, 1, 0.24, [1, 1, 1], 10);
      mb.addSignQuad(-(cX + 3.0), topH * 0.72, 0, 46, 6.8, -1, 0, 0, 0.01, 1, 0.24, [1, 1, 1], 10);
      mb.addSignQuad((cX + 3.0), topH * 0.72, 0, 46, 6.8, 1, 0, 0, 0.01, 1, 0.24, [1, 1, 1], 10);
    }

    // İki Kale Arkası HD Jumbotron Skor Ekranları (Bant 1 UV: v=0.25..0.50)
    [-1, 1].forEach((sg) => {
      const ex = sg * (halfInX + 11.5);
      mb.addBox(ex + sg * 0.6, topH + 2.6, 0, 1.2, 6.0, 18.5, [0.06, 0.08, 0.12], 1, 4);
      mb.addSignQuad(ex, topH + 2.6, 0, 17.5, 5.1, -sg, 0, 0, 0.25, 1, 0.50, [1, 1, 1], 10);
    });

    return { topH, outerX: cX, outerZ: cZ };
  }

  /* 64 Segmentli Oval Avrupa Stadyum Çanağı (RAMS Park, Tüpraş, Allianz, Camp Nou) */
  function buildOvalArena(mb, transMb, prof, col1, col2, night, isMatchView) {
    const segs = 64;
    const tiers = [
      { rInX: 60.5, rInZ: 42.5, rOutX: 76.5, rOutZ: 56.5, y0: 1.3, y1: 10.6 }
    ];
    if (prof.tiersCount >= 2) {
      tiers.push({ rInX: 77.2, rInZ: 57.2, rOutX: 93.8, rOutZ: 71.5, y0: 12.6, y1: 23.0 });
    }
    if (prof.tiersCount >= 3) {
      tiers.push({ rInX: 94.4, rInZ: 72.1, rOutX: 108.5, rOutZ: 84.5, y0: 24.6, y1: 34.0 });
    }

    const topTier = tiers[tiers.length - 1];
    const concreteDark = [0.09, 0.11, 0.15];
    const concreteMid = prof.concreteTone;
    const steelCol = [0.64, 0.70, 0.78];
    const vipGlass = prof.vipLv >= 3 ? [0.85, 0.69, 0.30] : [0.28, 0.48, 0.68];

    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * Math.PI * 2;
      const a1 = ((s + 1) / segs) * Math.PI * 2;
      const midA = (a0 + a1) * 0.5;

      const [wx0, wz0] = stadiumSuperEllipse(a0, 60.5, 42.5);
      const [wx1, wz1] = stadiumSuperEllipse(a1, 60.5, 42.5);
      mb.addQuad([wx0, 0, wz0], [wx1, 0, wz1], [wx1, 1.4, wz1], [wx0, 1.4, wz0], concreteDark, 1, 0);

      tiers.forEach((tr, tIdx) => {
        const [ix0, iz0] = stadiumSuperEllipse(a0, tr.rInX, tr.rInZ);
        const [ix1, iz1] = stadiumSuperEllipse(a1, tr.rInX, tr.rInZ);
        const [ox0, oz0] = stadiumSuperEllipse(a0, tr.rOutX, tr.rOutZ);
        const [ox1, oz1] = stadiumSuperEllipse(a1, tr.rOutX, tr.rOutZ);

        mb.addQuad([ix0, tr.y0, iz0], [ix1, tr.y0, iz1], [ox1, tr.y1, oz1], [ox0, tr.y1, oz0], col1, 1, 2);

        if (s % 4 === 0) {
          const sx0 = ix0 + (ix1 - ix0) * 0.18, sz0 = iz0 + (iz1 - iz0) * 0.18;
          const sx1 = ox0 + (ox1 - ox0) * 0.18, sz1 = oz0 + (oz1 - oz0) * 0.18;
          mb.addQuad([ix0, tr.y0 + 0.06, iz0], [sx0, tr.y0 + 0.06, sz0], [sx1, tr.y1 + 0.06, sz1], [ox0, tr.y1 + 0.06, oz0], [0.24, 0.27, 0.32], 1, 0);
        }

        if (tIdx < tiers.length - 1) {
          mb.addQuad([ox0, tr.y1, oz0], [ox1, tr.y1, oz1], [ox1, tr.y1 + 1.15, oz1], [ox0, tr.y1 + 1.15, oz0], vipGlass, 1.0, 4);
          // Kulüp Tifo / LED kat şeridi (Bant 3 UV)
          mb.addQuadUV(
            [ox0 * 0.996, tr.y1 + 1.25, oz0 * 0.996],
            [ox1 * 0.996, tr.y1 + 1.25, oz1 * 0.996],
            [ox1 * 0.996, tr.y1 + 2.05, oz1 * 0.996],
            [ox0 * 0.996, tr.y1 + 2.05, oz0 * 0.996],
            [s / 8, 0.76], [(s + 1) / 8, 0.76], [(s + 1) / 8, 0.98], [s / 8, 0.98],
            [1, 1, 1], 1, 11
          );
        }
      });

      const [fx0, fz0] = stadiumSuperEllipse(a0, topTier.rOutX + 3.2, topTier.rOutZ + 3.2);
      const [fx1, fz1] = stadiumSuperEllipse(a1, topTier.rOutX + 3.2, topTier.rOutZ + 3.2);
      const [tx0, tz0] = stadiumSuperEllipse(a0, topTier.rOutX, topTier.rOutZ);
      const [tx1, tz1] = stadiumSuperEllipse(a1, topTier.rOutX, topTier.rOutZ);

      mb.addQuad([tx0, topTier.y1, tz0], [tx1, topTier.y1, tz1], [fx1, topTier.y1, fz1], [fx0, topTier.y1, fz0], concreteDark, 1, 0, [0, 1, 0]);
      mb.addQuad([fx1, -0.3, fz1], [fx0, -0.3, fz0], [fx0, topTier.y1, fz0], [fx1, topTier.y1, fz1], concreteMid, 1, 12);

      // Kulübe Özgü Heykelsi Dış Cephe Kolonları (RAMS Park Y-Payandaları / Dolmabahçe Taş Sütunları)
      if (!isMatchView && s % 2 === 0) {
        const isStone = prof.facadeStyle === 4;
        const colColor = isStone ? concreteMid : steelCol;
        const rThick = isStone ? 0.92 : 0.62;
        if (prof.roofStyle === "winged_cantilever") {
          // RAMS Park ikonik eğimli dış beton/çelik kaburgaları
          mb.addTube(fx0 * 1.035, -0.3, fz0 * 1.035, fx0 * 1.008, topTier.y1 + 3.5, fz0 * 1.008, rThick, rThick * 0.68, colColor, 1, 4);
        } else {
          mb.addTube(fx0 * 1.014, -0.3, fz0 * 1.014, fx0 * 1.018, topTier.y1 + 3.2, fz0 * 1.018, rThick, rThick * 0.78, colColor, 1, 4);
        }
      }

      if (prof.tiersCount >= 2) {
        const bY = topTier.y1 * 0.90;
        const bandCol = prof.facadeStyle === 4 ? [0.94, 0.95, 0.97] : col1;
        mb.addQuad([fx1 * 1.009, bY, fz1 * 1.009], [fx0 * 1.009, bY, fz0 * 1.009], [fx0 * 1.009, bY + 0.95, fz0 * 1.009], [fx1 * 1.009, bY + 0.95, fz1 * 1.009], bandCol, 1, 3);
      }

      if (prof.roofLv >= 2) {
        const fullRoof = prof.roofLv >= 3 || prof.roofStyle === "winged_cantilever";
        const isMainSide = Math.abs(Math.sin(a0)) > 0.35;
        const skipCameraRoof = Boolean(isMatchView && Math.sin(midA) > 0.15);
        if (!skipCameraRoof && (fullRoof || isMainSide)) {
          // RAMS Park kanatlı konsol çatı yayı / Tüpraş dalgalı çatı halkası
          const wave0 = prof.roofStyle === "winged_cantilever"
            ? Math.pow(Math.abs(Math.sin(a0)), 1.6) * 5.4
            : (prof.facadeStyle === 4 ? Math.sin(a0 * 2.0) * 2.4 : 0);
          const wave1 = prof.roofStyle === "winged_cantilever"
            ? Math.pow(Math.abs(Math.sin(a1)), 1.6) * 5.4
            : (prof.facadeStyle === 4 ? Math.sin(a1 * 2.0) * 2.4 : 0);
          const overhang = (prof.roofLv >= 4 ? 27 : 22) + (prof.roofStyle === "winged_cantilever" ? Math.abs(Math.sin(midA)) * 4 : 0);
          const [rx0, rz0] = stadiumSuperEllipse(a0, topTier.rOutX - overhang, topTier.rOutZ - overhang * 0.78);
          const [rx1, rz1] = stadiumSuperEllipse(a1, topTier.rOutX - overhang, topTier.rOutZ - overhang * 0.78);
          const roofYOut0 = topTier.y1 + 2.8 + wave0 * 0.55;
          const roofYOut1 = topTier.y1 + 2.8 + wave1 * 0.55;
          const roofYIn0 = topTier.y1 + 5.6 + wave0;
          const roofYIn1 = topTier.y1 + 5.6 + wave1;

          // Opak Çatı Kabuğu (alpha = 1.0 -> Sıfır hayalet çim geçişi!)
          mb.addQuad([fx0, roofYOut0, fz0], [fx1, roofYOut1, fz1], [rx1, roofYIn1, rz1], [rx0, roofYIn0, rz0], [0.85, 0.89, 0.94], 1.0, 14);
          // Dış çatı kalın metalik alınlık şeridi
          mb.addQuad([fx1 * 1.006, topTier.y1, fz1 * 1.006], [fx0 * 1.006, topTier.y1, fz0 * 1.006], [fx0 * 1.006, roofYOut0 + 0.35, fz0 * 1.006], [fx1 * 1.006, roofYOut1 + 0.35, fz1 * 1.006], [0.22, 0.26, 0.32], 1.0, 4);
          mb.addTube(rx0, roofYIn0 - 0.15, rz0, rx1, roofYIn1 - 0.15, rz1, 0.42, 0.42, steelCol, 1, 4);
          if (s % 2 === 0) {
            mb.addTube(fx0, topTier.y1 + 0.5, fz0, rx0, roofYIn0 + 0.55, rz0, 0.36, 0.24, steelCol, 1, 4);
          }
          if (night && s % 2 === 0) {
            mb.addBox((rx0 + rx1) * 0.5, (roofYIn0 + roofYIn1) * 0.5 - 0.45, (rz0 + rz1) * 0.5, 2.4, 0.34, 2.4, [1.0, 0.98, 0.90], 1, 3);
          }
        }
      }
    }

    const topH = topTier.y1;
    const endDist = topTier.rInX + 7.5;
    // İki Kale Arkası HD Jumbotron (Bant 1 UV)
    [-1, 1].forEach((sg) => {
      const ex = sg * endDist;
      mb.addBox(ex + sg * 0.7, topH + 2.8, 0, 1.3, 5.8, 17.6, [0.06, 0.08, 0.12], 1, 4);
      mb.addSignQuad(ex, topH + 2.8, 0, 16.5, 4.9, -sg, 0, 0, 0.25, 1, 0.50, [1, 1, 1], 10);
    });

    // Dış Cephe Dev Işıklı Stadyum Tabelaları (Bant 0 UV)
    if (!isMatchView) {
      mb.addSignQuad(0, topH * 0.72, -(topTier.rOutZ + 6.6), 56, 7.6, 0, -1, 0, 0.01, 1, 0.24, [1, 1, 1], 10);
      mb.addSignQuad(0, topH * 0.72, (topTier.rOutZ + 6.6), 56, 7.6, 0, 1, 0, 0.01, 1, 0.24, [1, 1, 1], 10);
      mb.addSignQuad(-(topTier.rOutX + 6.6), topH * 0.72, 0, 46, 6.8, -1, 0, 0, 0.01, 1, 0.24, [1, 1, 1], 10);
      mb.addSignQuad((topTier.rOutX + 6.6), topH * 0.72, 0, 46, 6.8, 1, 0, 0, 0.01, 1, 0.24, [1, 1, 1], 10);
    }

    return { topH, outerX: topTier.rOutX + 3, outerZ: topTier.rOutZ + 3 };
  }

  function buildFullStadiumGeometry(mb, transMb, opts) {
    const prof = resolveStadiumProfile(opts);
    const upg = opts.upgrades || { stands: 3, roof: 3, vip: 3, turf: 3, plaza: 2, academyPitch: 2, medical: 2 };
    const col1 = hexToRgbNorm(opts.primaryColor || "#a90432");
    const col2 = hexToRgbNorm(opts.secondaryColor || "#fdb912");
    const plazaLv = upg.plaza || 2;
    const acadLv = upg.academyPitch || 2;
    const medLv = upg.medical || 2;
    const isMatchView = !!opts.isMatchView;
    const night = opts.nightMode !== false;

    // 0) 360° Prosedürel Gökyüzü + Atmosferik Şehir Ufku & Boğaz Köprüsü Kubbesi
    mb.addSkyDome(480);

    // 1) Geniş Doğal Stadyum Parkı, Koyu Granit Meydan, Bulvar & Su Yansıması (Sıfır kübik maket binası!)
    mb.addQuad([-520, -0.58, 520], [520, -0.58, 520], [520, -0.58, -520], [-520, -0.58, -520], [0.036, 0.068, 0.046], 1, 13, [0, 1, 0]);
    if (!isMatchView) {
      mb.addDiscXZ(0, -0.34, 0, 148, 120, 48, [0.085, 0.10, 0.125], 1, 13);
      mb.addDiscXZ(0, -0.28, 0, 126, 102, 48, [0.115, 0.132, 0.162], 1, 13);
      // Tören Bulvarı ve Sıcak Sokak Lambaları
      mb.addQuad([-20, -0.22, -210], [20, -0.22, -210], [17, -0.22, -88], [-17, -0.22, -88], [0.11, 0.125, 0.15], 1, 13, [0, 1, 0]);
      for (let z = -185; z <= -94; z += 18) {
        [-18, 18].forEach((lx) => {
          mb.addTube(lx, -0.2, z, lx, 5.2, z, 0.16, 0.12, [0.28, 0.32, 0.38], 1, 4);
          if (night) mb.addBox(lx, 5.3, z, 1.1, 0.35, 0.5, [1.0, 0.92, 0.72], 1, 3);
        });
      }
      // Kıyı Rıhtımı (Boğaz / Deniz Hattı Kulüpleri)
      if (prof.waterSide > 0) {
        mb.addBox(0, -0.05, 110, 560, 1.3, 3.6, [0.20, 0.23, 0.28], 1, 0);
      }
    }

    // 2) Saha Çevresi Tartan/Suni Çim + FBM HD Futbol Çimi (mat = 1)
    mb.addQuad([-64, -0.07, 46], [64, -0.07, 46], [64, -0.07, -46], [-64, -0.07, -46], [0.032, 0.11, 0.055], 1, 0, [0, 1, 0]);
    mb.addQuad([-57, 0.0, 39], [57, 0.0, 39], [57, 0.0, -39], [-57, 0.0, -39], [0.08, 0.28, 0.10], 1, 1, [0, 1, 0]);

    // 3) Elmas Örgülü Kaleler, Korner Bayrakları, Yedek Kulübeleri & Kayar UV LED Panolar (mat = 11)
    addGoalWithNet(mb, transMb, -1);
    addGoalWithNet(mb, transMb, 1);
    addCornerFlags(mb, col1);

    // 4 Kenarlı UV Kayar Kulüp Broadcast LED Panoları (Bant 2 UV: v = 0.51..0.74)
    mb.addSignQuad(0, 0.65, 36.8, 108, 1.25, 0, -1, 0, 0.51, 3.5, 0.74, [1, 1, 1], 11);
    mb.addSignQuad(0, 0.65, -36.8, 92, 1.22, 0, 1, 0, 0.51, 3.0, 0.74, [1, 1, 1], 11);
    mb.addSignQuad(-55.6, 0.65, 0, 68, 1.22, 1, 0, 0, 0.51, 2.2, 0.74, [1, 1, 1], 11);
    mb.addSignQuad(55.6, 0.65, 0, 68, 1.22, -1, 0, 0, 0.51, 2.2, 0.74, [1, 1, 1], 11);

    // Detaylı Cam Yedek Kulübeleri + Takım Koltukları + 4. Hakem Masası + Yayın Kameraları (z = -38.8)
    [-13.5, 13.5].forEach((bx, dIdx) => {
      const seatCol = dIdx === 0 ? col1 : [0.22, 0.28, 0.36];
      mb.addBox(bx, 0.14, -38.6, 9.4, 0.28, 2.5, [0.10, 0.13, 0.17], 1, 0);
      mb.addBox(bx, 1.32, -39.6, 9.4, 2.2, 0.18, [0.12, 0.16, 0.22], 1, 4);
      mb.addBox(bx, 2.40, -38.6, 9.4, 0.14, 2.3, [0.24, 0.30, 0.38], 1, 4);
      // 6 adet spor bucket koltuk
      for (let s = -3.5; s <= 3.5; s += 1.4) {
        mb.addBox(bx + s, 0.72, -38.8, 0.72, 0.92, 0.65, seatCol, 1, 0);
        mb.addBox(bx + s, 1.18, -39.05, 0.68, 0.56, 0.18, seatCol, 1, 0);
      }
      // Teknik alan beyaz zemin çizgisi
      mb.addBox(bx, 0.03, -36.0, 9.8, 0.03, 0.14, [0.92, 0.94, 0.96], 1, 0);
    });
    // 4. Hakem Masası & Saha Kenarı Yayın Kameraları
    mb.addBox(0, 0.65, -38.5, 2.6, 1.1, 1.1, [0.14, 0.18, 0.24], 1, 4);
    [[-54.8, -11], [-54.8, 11], [54.8, -11], [54.8, 11], [0, -38.0]].forEach(([cx, cz]) => {
      mb.addTube(cx, 0, cz, cx, 1.35, cz, 0.06, 0.04, [0.20, 0.22, 0.26], 1, 4);
      mb.addBox(cx, 1.48, cz, 0.52, 0.34, 0.78, [0.09, 0.10, 0.13], 1, 4);
      mb.addBox(cx + (cx < 0 ? 0.32 : -0.32), 1.48, cz, 0.20, 0.20, 0.20, [0.18, 0.24, 0.32], 1, 4);
    });

    // 4) Kulübe Özgü Ana Stadyum Mimarisi (Oval veya Dikdörtgen Kazan)
    const archInfo = prof.shape === "cauldron_rect"
      ? buildRectCauldron(mb, transMb, prof, col1, col2, night, isMatchView)
      : buildOvalArena(mb, transMb, prof, col1, col2, night, isMatchView);

    const topH = archInfo.topH;
    const steelCol = [0.64, 0.70, 0.78];

    // 5) Aydınlatma Direkleri / Çatı Üstü Projektör Kirişleri & Hacimsel Işık Hüzmesi
    if (prof.floodlights === "corner_towers") {
      const txBase = archInfo.outerX + 2.5, tzBase = archInfo.outerZ + 2.5;
      const tH = topH + 20;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
        const px = sx * txBase * 0.86, pz = sz * tzBase * 0.86;
        mb.addTube(px - 0.8, 0, pz - 0.8, px - 0.4, tH, pz - 0.4, 0.25, 0.17, steelCol, 1, 4);
        mb.addTube(px + 0.8, 0, pz + 0.8, px + 0.4, tH, pz + 0.4, 0.25, 0.17, steelCol, 1, 4);
        mb.addBox(px - sx * 1.1, tH + 1.4, pz - sz * 1.1, 5.2, 3.4, 5.2, [0.16, 0.20, 0.26], 1, 4);
        mb.addBox(px - sx * 1.6, tH + 1.2, pz - sz * 1.6, 4.4, 2.6, 4.4, night ? [1.0, 0.98, 0.90] : [0.76, 0.80, 0.86], 1, night ? 3 : 4);
        if (night) {
          const aimX = sx * 22, aimZ = sz * 14;
          transMb.addTri([px, tH + 0.5, pz], [aimX - 15, 0.5, aimZ + 13], [aimX + 15, 0.5, aimZ - 13], [0.85, 0.92, 1.0], 0.055, 7);
        }
      });
    } else {
      // Modern Çatı Gantry Projektör Kümesi + 4 Köşe Işık Hüzmesi
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
        const gx = sx * 68, gy = topH + 5.2, gz = sz * 48;
        mb.addBox(gx, gy, gz, 8.6, 1.7, 2.8, [0.18, 0.22, 0.28], 1, 4);
        mb.addBox(gx - sx * 0.5, gy - 0.4, gz - sz * 0.5, 8.0, 1.1, 2.2, night ? [1.0, 0.98, 0.92] : [0.76, 0.80, 0.86], 1, night ? 3 : 4);
        if (night) {
          const aimX = sx * 20, aimZ = sz * 13;
          transMb.addTri([gx, gy - 0.6, gz], [aimX - 16, 0.5, aimZ + 14], [aimX + 16, 0.5, aimZ - 14], [0.85, 0.92, 1.0], 0.052, 7);
        }
      });
    }

    // 6) Dış Kampüs Kompleksi (Yan kanatlarda modern mimari tesisler — ana meydan görüşünü kapatmaz!)
    if (!isMatchView) {
      // Megastore & Kulüp Müzesi (Sol kanat kampüs)
      const mw = 24 + plazaLv * 3.0;
      const mh = 6.5 + plazaLv * 1.2;
      mb.addBox(-124, mh * 0.5, -56, mw, mh, 16, [0.10, 0.13, 0.18], 1, 4);
      mb.addBox(-124, mh * 0.52, -47.8, mw - 2, mh * 0.66, 0.3, [0.32, 0.52, 0.72], 1.0, 4);
      mb.addBox(-124, mh + 0.5, -56, mw + 2, 0.85, 17.2, col1, 1, 3);
      mb.addSignQuad(-124, mh + 2.2, -47.5, 16, 2.4, 0, -1, 0, 0.01, 1, 0.24, [1, 1, 1], 10);

      if (medLv >= 2) {
        // Modern Spor Performans & Sağlık Merkezi (Sağ kanat kampüs — koyu mimari cam cephe)
        const ch = 6.2 + medLv * 1.2;
        mb.addBox(124, ch * 0.5, -56, 24, ch, 16, [0.16, 0.20, 0.26], 1, 4);
        mb.addBox(124, ch * 0.5, -47.8, 19, ch * 0.58, 0.3, [0.24, 0.48, 0.68], 1.0, 4);
        mb.addBox(124, ch + 0.45, -56, 25.2, 0.75, 17.0, [0.22, 0.80, 0.56], 1, 3);
      }

      if (acadLv >= 2) {
        mb.addQuad([128, -0.05, 36], [184, -0.05, 36], [184, -0.05, -36], [128, -0.05, -36], [0.09, 0.35, 0.14], 1, 0, [0, 1, 0]);
        mb.addBox(156, 0.04, 0, 50, 0.04, 0.35, [0.94, 0.96, 0.98], 1, 0);
        mb.addBox(156, 1.1, -34, 5.0, 2.1, 0.25, [0.94, 0.96, 0.98], 1, 0);
        mb.addBox(156, 1.1, 34, 5.0, 2.1, 0.25, [0.94, 0.96, 0.98], 1, 0);
        [[130, -34], [182, -34], [130, 34], [182, 34]].forEach(([ax, az]) => {
          mb.addTube(ax, 0, az, ax, 14, az, 0.2, 0.14, steelCol, 1, 4);
          if (night) mb.addBox(ax, 14.2, az, 1.6, 0.8, 1.6, [1.0, 0.97, 0.88], 1, 3);
        });
      }

      // Kulüp Takım Otobüsü
      mb.addBox(-11, 1.85, -104, 14.2, 3.3, 3.4, col1, 1, 4);
      mb.addBox(-11, 2.45, -104, 14.3, 1.2, 3.5, [0.08, 0.13, 0.20], 1, 4);
      if (night) mb.addBox(-3.8, 1.1, -104, 0.25, 0.45, 2.5, [1.0, 0.96, 0.78], 1, 3);

      // Doğal Park Çam / Servi Ağaçları (Koyu gerçekçi yeşillik)
      const treeCoords = [
        [-96, -104], [-112, -68], [-122, -22], [-118, 36], [-100, 88],
        [96, -104], [114, -68], [118, 56], [96, 92], [-34, -142], [34, -142], [-68, -138], [68, -138],
        [-138, -88], [138, -88], [-142, 18], [142, 18]
      ];
      treeCoords.forEach(([tx, tz], idx) => {
        const h = 7.2 + (idx % 3) * 1.8;
        mb.addTube(tx, -0.3, tz, tx, h * 0.65, tz, 0.44, 0.22, [0.18, 0.12, 0.08], 1, 0);
        const foliage = idx % 2 === 0 ? [0.04, 0.14, 0.06] : [0.055, 0.17, 0.075];
        mb.addSphereApprox(tx, h * 0.72, tz, 3.3, foliage, 0, 5, 7);
        mb.addSphereApprox(tx + 1.4, h * 0.62, tz - 0.9, 2.3, mixCol(foliage, [0.025, 0.09, 0.04], 0.45), 0, 4, 6);
        mb.addSphereApprox(tx - 1.2, h * 0.90, tz + 0.7, 2.2, mixCol(foliage, [0.08, 0.22, 0.09], 0.35), 0, 4, 6);
      });
    }

    return prof;
  }

  /* ========================================================================
     1.18x GERÇEKÇİ ATLETİK 3D FUTBOLCU MODELİ (Yumuşak Zemin Gölgesi, Şut, Dalış, Sevinç)
     ======================================================================== */
  function addArticulatedPlayer(opaqueMb, transMb, x, z, facingAngle, stridePhase, runFactor, kitCol, stripeCol, shortsCol, socksCol, skinCol, hairCol, isKeeper = false, pose = null) {
    const S = 1.18; // Doğal atletik TV yayın oranı
    transMb.addSoftShadowXZ(x, 0.04, z, 1.12 * S, 0.88 * S, 0.62);

    const diveAmt = pose?.diveAmt || 0;
    const diveDir = pose?.diveDir || 1;
    const kickAmt = pose?.kickAmt || 0;
    const isCelebrate = !!pose?.celebrating;
    const rollRad = diveAmt * diveDir * 1.34;
    const airOffsetY = diveAmt * 0.96 * S;

    const sinA = Math.sin(facingAngle), cosA = Math.cos(facingAngle);
    const rx = cosA, rz = -sinA;
    const fx = sinA, fz = cosA;

    const amp = 0.26 + runFactor * 0.78;
    const sL = Math.sin(stridePhase) * amp;
    const sR = kickAmt > 0.05 ? (0.94 * kickAmt) : -sL;
    const kneeBendL = Math.max(0, -Math.cos(stridePhase)) * 0.44 * amp;
    const kneeBendR = kickAmt > 0.05 ? (0.36 * kickAmt) : (Math.max(0, Math.cos(stridePhase)) * 0.44 * amp);
    const bounce = (Math.abs(Math.cos(stridePhase)) * 0.13 * runFactor + (isCelebrate ? Math.abs(Math.sin(stridePhase * 1.6)) * 0.42 : 0)) * S;
    const lean = (runFactor * 0.22 + kickAmt * 0.14);

    const hipY = 1.04 * S + bounce + airOffsetY * 0.5;
    const shoulderY = 1.82 * S + bounce + airOffsetY * 0.6;
    const bootCol = isKeeper ? [0.96, 0.84, 0.18] : [0.06, 0.07, 0.09];

    function addLeg(sideSign, swing, kneeB) {
      const hx = x + rx * 0.17 * S * sideSign;
      const hz = z + rz * 0.17 * S * sideSign;
      const kx = hx + fx * (swing * 0.38 + kneeB * 0.22) * S;
      const ky = Math.max(0.18 * S, hipY * 0.54 + kneeB * 0.15 * S);
      const kz = hz + fz * (swing * 0.38 + kneeB * 0.22) * S;
      const ax = hx + fx * (swing * 0.60 - kneeB * 0.26) * S;
      const ay = Math.max(0.09 * S, (0.09 + kneeB * 0.24) * S + airOffsetY * 0.4);
      const az = hz + fz * (swing * 0.60 - kneeB * 0.26) * S;
      opaqueMb.addTube(hx, hipY, hz, kx, ky, kz, 0.125 * S, 0.102 * S, skinCol, 1, 0);
      opaqueMb.addTube(kx, ky, kz, ax, ay, az, 0.098 * S, 0.076 * S, socksCol, 1, 0);
      opaqueMb.addOrientedBox(ax + fx * 0.09 * S, ay, az + fz * 0.09 * S, 0.15 * S, 0.11 * S, 0.30 * S, facingAngle, bootCol, 1, 0);
    }

    if (diveAmt > 0.18) {
      const span = 1.55 * S * diveAmt;
      const gxOff = rx * diveDir * span;
      const gzOff = rz * diveDir * span;
      opaqueMb.addOrientedBox(x + gxOff * 0.35, 0.85 * S + airOffsetY, z + gzOff * 0.35, 0.58 * S, 0.68 * S, 0.32 * S, facingAngle, kitCol, 1, 0, 0, rollRad);
      opaqueMb.addTube(x, 0.72 * S, z, x - gxOff * 0.65, 0.45 * S, z - gzOff * 0.65, 0.12 * S, 0.085 * S, socksCol, 1, 0);
      opaqueMb.addTube(x + gxOff * 0.45, 0.92 * S + airOffsetY, z + gzOff * 0.45, x + gxOff * 1.18, 1.34 * S + airOffsetY, z + gzOff * 1.18, 0.105 * S, 0.088 * S, [0.96, 0.97, 0.99], 1, 0);
      opaqueMb.addSphereApprox(x + gxOff * 0.72, 1.06 * S + airOffsetY, z + gzOff * 0.72, 0.24 * S, skinCol, 0, 5, 7);
      return;
    }

    addLeg(-1, sL, kneeBendL);
    addLeg(1, sR, kneeBendR);

    // Atletik bel/şort + üst göğüs + forma göğüs kuşağı + yaka detayı
    opaqueMb.addOrientedBox(x, hipY + 0.11 * S, z, 0.50 * S, 0.34 * S, 0.31 * S, facingAngle, shortsCol, 1, 0, lean * 0.4);
    opaqueMb.addOrientedBox(x + fx * lean * 0.16 * S, hipY + 0.55 * S, z + fz * lean * 0.16 * S, 0.58 * S, 0.66 * S, 0.31 * S, facingAngle, kitCol, 1, 0, lean);
    opaqueMb.addOrientedBox(x + fx * lean * 0.20 * S, hipY + 0.65 * S, z + fz * lean * 0.20 * S, 0.60 * S, 0.16 * S, 0.33 * S, facingAngle, stripeCol, 1, 0, lean);
    opaqueMb.addOrientedBox(x + fx * lean * 0.28 * S, shoulderY + 0.04 * S, z + fz * lean * 0.28 * S, 0.32 * S, 0.08 * S, 0.24 * S, facingAngle, stripeCol, 1, 0, lean);

    const handCol = isKeeper ? [0.96, 0.97, 0.99] : skinCol;
    function addArm(sideSign, armSw) {
      const shx = x + rx * 0.35 * S * sideSign + fx * lean * 0.24 * S;
      const shz = z + rz * 0.35 * S * sideSign + fz * lean * 0.24 * S;
      if (isCelebrate) {
        const elx = shx + rx * 0.16 * S * sideSign;
        const ely = shoulderY + 0.34 * S;
        const elz = shz + rz * 0.16 * S * sideSign;
        opaqueMb.addTube(shx, shoulderY, shz, elx, ely, elz, 0.095 * S, 0.078 * S, kitCol, 1, 0);
        opaqueMb.addTube(elx, ely, elz, elx + rx * 0.06 * S * sideSign, ely + 0.32 * S, elz + rz * 0.06 * S * sideSign, 0.074 * S, 0.062 * S, handCol, 1, 0);
        return;
      }
      const elx = shx + rx * 0.08 * S * sideSign + fx * (armSw * 0.28) * S;
      const ely = shoulderY - 0.34 * S;
      const elz = shz + rz * 0.08 * S * sideSign + fz * (armSw * 0.28) * S;
      const hnx = elx + fx * (armSw * 0.28 + 0.14) * S;
      const hny = ely - 0.24 * S + Math.abs(armSw) * 0.15 * S;
      const hnz = elz + fz * (armSw * 0.28 + 0.14) * S;
      opaqueMb.addTube(shx, shoulderY, shz, elx, ely, elz, 0.098 * S, 0.080 * S, kitCol, 1, 0);
      opaqueMb.addTube(elx, ely, elz, hnx, hny, hnz, 0.074 * S, 0.060 * S, handCol, 1, 0);
    }
    addArm(-1, -sL * 0.85);
    addArm(1, -sR * 0.85);

    const headX = x + fx * (lean * 0.36 * S);
    const headZ = z + fz * (lean * 0.36 * S);
    opaqueMb.addSphereApprox(headX, shoulderY + 0.30 * S, headZ, 0.23 * S, skinCol, 0, 5, 7);
    opaqueMb.addSphereApprox(headX - fx * 0.03 * S, shoulderY + 0.37 * S, headZ - fz * 0.03 * S, 0.215 * S, hairCol, 0, 4, 6);
  }

  /* ========================================================================
     1. 360° İNTERAKTİF 3D STADYUM KOMPLEKSİ (3 Gerçekçi Kamera Modu, Sıfır Boşta GPU!)
     ======================================================================== */
  function mountStadiumShowcase(canvas, opts = {}) {
    if (!canvas) return null;
    const ctxObj = initWebGLContext(canvas, opts);
    if (!ctxObj) return null;

    let yaw = opts.initialYaw ?? 0.24;
    let pitch = opts.initialPitch ?? 0.22; // Anıtsal dış cephe + tam stadyum kadrajı
    let zoom = opts.initialZoom ?? 1.0;
    let nightMode = opts.nightMode !== false;
    let viewMode = opts.viewMode || "exterior"; // "exterior" | "interior" | "aerial"
    let dragging = false;
    let lastX = 0, lastY = 0;
    let pinchDist = 0;

    const opaqueMesh = createMeshBuilder(393216);
    const transMesh = createMeshBuilder(32768);
    let prof = resolveStadiumProfile(opts);
    function rebuildMesh() {
      opaqueMesh.reset();
      transMesh.reset();
      prof = buildFullStadiumGeometry(opaqueMesh, transMesh, { ...opts, nightMode, isMatchView: false });
    }
    rebuildMesh();

    const col1 = hexToRgbNorm(opts.primaryColor || "#a90432");
    const col2 = hexToRgbNorm(opts.secondaryColor || "#fdb912");
    const turfLv = opts.upgrades?.turf || 2;

    function drawSingleFrame() {
      const { w, h } = resizeGLCanvas(canvas, ctxObj.gl, opts.ecoMode);
      let camPos, lookTarget, fovDeg;
      if (viewMode === "interior") {
        // VIP Basın Tribünü Panoraması (Stadyumun İÇİNDE hissettirir!)
        const iYaw = (yaw - 0.24) * 0.55;
        camPos = [-45 + Math.sin(iYaw) * 14, 16.5 + (pitch - 0.22) * 14, Math.cos(iYaw) * 32];
        lookTarget = [16, 4.5, -2];
        fovDeg = 48;
      } else if (viewMode === "aerial") {
        // Kuş Bakışı Kompleks & Boğaz / Kampüs Turu
        const dist = 248 / Math.max(0.65, Math.min(1.75, zoom));
        const elev = Math.max(0.36, Math.min(1.12, Math.max(pitch, 0.52)));
        camPos = [
          Math.sin(yaw) * Math.cos(elev) * dist,
          Math.sin(elev) * dist + 14,
          -Math.cos(yaw) * Math.cos(elev) * dist
        ];
        lookTarget = [0, 6, -4];
        fovDeg = 44;
      } else {
        // Anıtsal Dış Cephe Hero Açısı (Tüm stadyum + tam ortalanmış tabela + şehir ufku)
        const dist = 212 / Math.max(0.70, Math.min(1.65, zoom));
        const elev = Math.max(0.11, Math.min(0.85, pitch));
        camPos = [
          Math.sin(yaw) * Math.cos(elev) * dist,
          Math.sin(elev) * dist + 6.0,
          -Math.cos(yaw) * Math.cos(elev) * dist
        ];
        lookTarget = [0, 12.0, 0];
        fovDeg = 44;
      }

      const proj = mat4Perspective(fovDeg * (Math.PI / 180), w / h, 2.0, 960.0);
      const view = mat4LookAt(camPos, lookTarget);
      const mvp = mat4Mul(proj, view);

      const clearCol = nightMode ? [0.015, 0.028, 0.056] : [0.58, 0.66, 0.78];
      const sunDir = nightMode ? [0.22, 0.90, -0.35] : [0.64, 0.44, -0.56];

      drawSceneLayers(ctxObj, opaqueMesh, transMesh, {
        mvp,
        sunDir,
        camPos,
        col1,
        col2,
        time: 2.2,
        night: nightMode,
        turfLv,
        goalFlash: 0,
        ballPos: [0, 0.4, 0],
        facadeStyle: prof.facadeStyle,
        netRipple: 0,
        waterSide: prof.waterSide
      }, clearCol);
    }

    if (!opts.readOnly) {
      canvas.onpointerdown = (e) => {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        canvas.setPointerCapture?.(e.pointerId);
      };
      canvas.onpointermove = (e) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        yaw += dx * 0.0085;
        pitch = Math.max(0.11, Math.min(1.08, pitch + dy * 0.0065));
        drawSingleFrame();
      };
      canvas.onpointerup = canvas.onpointercancel = () => { dragging = false; };
      canvas.onwheel = (e) => {
        e.preventDefault();
        zoom = Math.max(0.70, Math.min(1.65, zoom * (e.deltaY < 0 ? 1.08 : 0.92)));
        drawSingleFrame();
      };
      canvas.ontouchstart = (e) => {
        if (e.touches.length === 2) {
          pinchDist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
        }
      };
      canvas.ontouchmove = (e) => {
        if (e.touches.length === 2 && pinchDist > 10) {
          const d = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          zoom = Math.max(0.70, Math.min(1.65, zoom * (d / pinchDist)));
          pinchDist = d;
          drawSingleFrame();
        }
      };
    }

    requestAnimationFrame(drawSingleFrame);

    return {
      redraw: drawSingleFrame,
      toggleNight() {
        nightMode = !nightMode;
        rebuildMesh();
        drawSingleFrame();
        return nightMode;
      },
      setViewPreset(mode) {
        viewMode = (mode === "interior" || mode === "aerial") ? mode : "exterior";
        if (viewMode === "exterior") { yaw = 0.24; pitch = 0.22; zoom = 1.0; }
        else if (viewMode === "aerial") { pitch = 0.52; zoom = 1.0; }
        drawSingleFrame();
        return viewMode;
      },
      zoomStep(mult) {
        zoom = Math.max(0.70, Math.min(1.65, zoom * mult));
        drawSingleFrame();
      },
      getState() {
        return { yaw, pitch, zoom, nightMode, viewMode };
      }
    };
  }

  /* ========================================================================
     2. OLAYLARLA EŞ ZAMANLI 3D CANLI MAÇ YÖNETMENİ & KOREOGRAFİ MOTORU
     ======================================================================== */
  const HOME_BASE_SLOTS = [
    [-49.5, 0],
    [-33, -21], [-36, -7.5], [-36, 7.5], [-33, 21],
    [-15, -16], [-19, 0], [-15, 16],
    [-2, -20], [3, 0], [-2, 20]
  ];
  const AWAY_BASE_SLOTS = [
    [49.5, 0],
    [33, 21], [36, 7.5], [36, -7.5], [33, -21],
    [15, 16], [19, 0], [15, -16],
    [2, 20], [-3, 0], [2, -20]
  ];
  const SKIN_PALETTE = [
    [0.92, 0.74, 0.60],
    [0.84, 0.63, 0.45],
    [0.42, 0.25, 0.14],
    [0.95, 0.79, 0.65],
    [0.64, 0.41, 0.24]
  ];
  const HAIR_PALETTE = [
    [0.10, 0.08, 0.07],
    [0.24, 0.16, 0.10],
    [0.48, 0.36, 0.20],
    [0.07, 0.07, 0.08]
  ];

  function createLiveActors(homeNames = [], awayNames = []) {
    const actors = [];
    HOME_BASE_SLOTS.forEach(([bx, bz], i) => {
      actors.push({
        team: 0, roleIdx: i, bx, bz, x: bx, z: bz,
        name: homeNames[i] || (i === 0 ? "Kaleci" : `Oyuncu ${i}`),
        angle: Math.PI * 0.5, stride: i * 0.9, runFactor: 0.2,
        diveAmt: 0, diveDir: 1, celebrating: false,
        skin: SKIN_PALETTE[i % SKIN_PALETTE.length],
        hair: HAIR_PALETTE[i % HAIR_PALETTE.length]
      });
    });
    AWAY_BASE_SLOTS.forEach(([bx, bz], i) => {
      actors.push({
        team: 1, roleIdx: i, bx, bz, x: bx, z: bz,
        name: awayNames[i] || (i === 0 ? "Kaleci" : `Rakip ${i}`),
        angle: -Math.PI * 0.5, stride: i * 1.1, runFactor: 0.2,
        diveAmt: 0, diveDir: 1, celebrating: false,
        skin: SKIN_PALETTE[(i + 2) % SKIN_PALETTE.length],
        hair: HAIR_PALETTE[(i + 1) % HAIR_PALETTE.length]
      });
    });
    return actors;
  }

  function findActorIndexByName(actors, team, name) {
    if (!name) return -1;
    const clean = String(name).trim().toLowerCase();
    const last = clean.split(" ").pop();
    const found = actors.findIndex((a) => a.team === team && a.name && (a.name.toLowerCase().includes(last) || clean.includes(a.name.toLowerCase())));
    return found;
  }

  function spawnGoalFireworks(st, goalX) {
    st.fireworks = [];
    const cols = [st.homeCol, st.homeSec, [1.0, 0.88, 0.25]];
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2;
      const spd = 6 + (i % 4) * 3.5;
      st.fireworks.push({
        x: goalX + (goalX > 0 ? 4 : -4),
        y: 5.5,
        z: (i % 5 - 2) * 3.2,
        vx: Math.cos(ang) * spd * 0.5,
        vy: 9 + (i % 5) * 2.5,
        vz: Math.sin(ang) * spd,
        life: 1.4,
        col: cols[i % cols.length]
      });
    }
  }

  function spawnTurfPuff(st, x, z, count = 8) {
    if (!st || !st.grassPuffs) return;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 3.4;
      st.grassPuffs.push({
        x, y: 0.16, z,
        vx: Math.cos(ang) * spd,
        vy: 1.8 + Math.random() * 2.6,
        vz: Math.sin(ang) * spd,
        life: 0.42 + Math.random() * 0.25,
        col: i % 3 === 0 ? [0.76, 0.86, 0.78] : [0.10, 0.36, 0.12]
      });
    }
    if (st.grassPuffs.length > 36) st.grassPuffs.splice(0, st.grassPuffs.length - 36);
  }

  function activateSetPieceCam(st, kind, team, dir, focusX, focusZ, holdDur) {
    if (!st) return;
    const nowSec = performance.now() * 0.001;
    st.setPieceCam = {
      active: true,
      kind,
      team,
      dir,
      focusX,
      focusZ,
      blend: st.setPieceCam?.blend || 0,
      startedAt: nowSec,
      holdDur: holdDur || 2.2
    };
    // Kritik karar duraklatması sırasında kamera hedef açıya yumuşakça yakınlaşabilsin
    if (st === liveState && st.paused && !st.running && !liveRaf && !st.ceremonyActive && !st.replayActive && st.setPieceCam.blend < 0.999) {
      st.running = true;
      st.lastTime = 0;
      liveRaf = requestAnimationFrame(renderLiveMatchFrame);
    }
  }

  function clearSetPieceCam(st) {
    if (!st || !st.setPieceCam) return;
    st.setPieceCam.active = false;
    st.setPieceCam.blend = 0;
    st.setPieceCam.kind = "";
    st.setPieceCam.startedAt = 0;
  }

  function resolveSetPieceKindFromEvent(ev) {
    if (ev?.setPieceKind === "penalty" || ev?.setPieceKind === "freekick") {
      return ev.setPieceKind;
    }
    const lbl = String(ev?.label || "").toUpperCase();
    if (lbl.includes("PENALTI")) return "penalty";
    if (lbl.includes("FRİKİ") || lbl.includes("FRIKI")) return "freekick";
    return "";
  }

  function triggerMatchEvent(ev) {
    const st = liveState;
    if (!st || !ev) return;

    const kind = ev.type || "buildup";
    const team = ev.team === 1 ? 1 : 0;
    const atkDir = team === 0 ? 1 : -1;
    const actors = st.actors;

    // Eski gol sevinçlerini sıfırla
    actors.forEach((a) => { a.celebrating = false; });

    st.choreo = {
      type: kind,
      team,
      elapsed: 0,
      duration: kind === "goal" ? 2.1 : (kind === "save" || kind === "post" || kind === "corner" || kind === "penalty" || kind === "freekick" || kind === "card" || kind === "injury") ? 1.05 : 0.65,
      shotFired: false,
      keeperSaved: false,
      actorName: ev.scorerName || ev.shooterName || ev.takerName || ev.actorName || ev.playerName || "",
      side: ev.side || 1,
      foulX: ev.foulX || 0,
      foulZ: ev.foulZ || 0
    };

    if (kind === "kickoff") {
      st.ballX = 0; st.ballZ = 0; st.ballY = 0.36;
      st.targetBallX = atkDir * 12; st.targetBallZ = (Math.random() - 0.5) * 14;
      st.ballArcDur = 0.45; st.ballArcT = 0; st.ballPeakY = 0.6;
      actors.forEach((a) => { a.x = a.bx; a.z = a.bz; });
      const idx = team === 0 ? 9 : 20;
      st.carrierIdx = idx;
      if (actors[idx] && ev.actorName) actors[idx].name = ev.actorName;
      return;
    }

    if (kind === "goal") {
      const goalX = atkDir * 53.6;
      const goalZ = ev.goalZ ?? ((Math.random() - 0.5) * 4.8);
      const shooterX = atkDir * (33 + Math.random() * 8);
      const shooterZ = (Math.random() - 0.5) * 14;
      let idx = findActorIndexByName(actors, team, ev.scorerName);
      if (idx < 0) idx = team === 0 ? 9 : 20;
      if (actors[idx] && ev.scorerName) actors[idx].name = ev.scorerName;

      st.carrierIdx = idx;
      actors[idx].x = shooterX;
      actors[idx].z = shooterZ;
      st.ballX = shooterX; st.ballZ = shooterZ;
      st.targetBallX = goalX;
      st.targetBallZ = goalZ;
      st.ballArcDur = 0.58; st.ballArcT = 0; st.ballPeakY = 2.4;
      st.ballShot = true;
      st.passCooldown = 2.3;
      st.goalFlash = 1.0;
      st.netRipple = 1.0;
      st.camShake = 0.85;
      actors[idx].celebrating = true;

      // Rakip kaleci tam boy yatay dalış yapar
      const gkIdx = team === 0 ? 11 : 0;
      if (actors[gkIdx]) {
        actors[gkIdx].diveAmt = 1.0;
        actors[gkIdx].diveDir = goalZ >= 0 ? -1 : 1;
      }
      spawnGoalFireworks(st, goalX);
      // Gol sonrası otomatik ağır çekim tekrar (Slow-Mo Replay) kuyruğu
      st.replayPending = 0.95;
      st.replayScorerName = ev.scorerName || actors[idx]?.name || "";
      st.replayGoalX = goalX;
      st.tifoTimer = Math.max(st.tifoTimer || 0, 2.8);
      const goalSpKind = resolveSetPieceKindFromEvent(ev);
      if (goalSpKind) {
        activateSetPieceCam(st, goalSpKind, team, atkDir, atkDir * 44.5, goalZ * 0.4, 1.45);
      }
      return;
    }

    if (kind === "save") {
      const goalX = atkDir * 50.4;
      const goalZ = ev.shotZ ?? ((Math.random() - 0.5) * 5.6);
      const shooterX = atkDir * (31 + Math.random() * 9);
      let idx = findActorIndexByName(actors, team, ev.shooterName);
      if (idx < 0) idx = team === 0 ? 9 : 20;
      if (actors[idx] && ev.shooterName) actors[idx].name = ev.shooterName;
      st.carrierIdx = idx;
      st.ballX = shooterX; st.ballZ = goalZ * 1.4;
      st.targetBallX = goalX; st.targetBallZ = goalZ;
      st.ballArcDur = 0.48; st.ballArcT = 0; st.ballPeakY = 2.1;
      st.ballShot = true;
      st.passCooldown = 1.15;

      const gkIdx = team === 0 ? 11 : 0;
      if (actors[gkIdx]) {
        actors[gkIdx].diveAmt = 1.0;
        actors[gkIdx].diveDir = goalZ >= 0 ? 1 : -1;
      }
      const saveSpKind = resolveSetPieceKindFromEvent(ev);
      if (saveSpKind) {
        activateSetPieceCam(st, saveSpKind, team, atkDir, atkDir * 44.5, goalZ * 0.4, 1.45);
      }
      return;
    }

    if (kind === "post") {
      const postX = atkDir * 52.0;
      const postZ = (Math.random() < 0.5 ? 1 : -1) * 3.6;
      st.ballX = atkDir * 35; st.ballZ = (Math.random() - 0.5) * 10;
      st.targetBallX = postX; st.targetBallZ = postZ;
      st.ballArcDur = 0.42; st.ballArcT = 0; st.ballPeakY = 2.2;
      st.ballShot = true;
      st.camShake = 0.6;
      st.passCooldown = 1.1;
      return;
    }

    if (kind === "corner") {
      const cornerX = atkDir * 51.5;
      const cornerZ = (ev.side || 1) * 33.4;
      let idx = findActorIndexByName(actors, team, ev.takerName);
      if (idx < 0) idx = team === 0 ? 8 : 19;
      if (actors[idx] && ev.takerName) actors[idx].name = ev.takerName;
      st.carrierIdx = idx;
      actors[idx].x = cornerX; actors[idx].z = cornerZ;
      st.ballX = cornerX; st.ballZ = cornerZ;
      st.targetBallX = atkDir * 41.5;
      st.targetBallZ = (Math.random() - 0.5) * 6;
      st.ballArcDur = 0.85; st.ballArcT = 0; st.ballPeakY = 5.4;
      st.ballShot = true;
      st.passCooldown = 1.25;
      return;
    }

    if (kind === "penalty") {
      const spotX = atkDir * 41.0;
      const spotZ = 0;
      let idx = findActorIndexByName(actors, team, ev.shooterName || ev.takerName);
      if (idx < 0) idx = team === 0 ? 9 : 20;
      if (actors[idx] && (ev.shooterName || ev.takerName)) actors[idx].name = ev.shooterName || ev.takerName;
      st.carrierIdx = idx;
      if (actors[idx]) {
        actors[idx].x = spotX - atkDir * 3.2;
        actors[idx].z = 0;
        actors[idx].kickAmt = 1.0;
      }
      const gkIdx = team === 0 ? 11 : 0;
      if (actors[gkIdx]) {
        actors[gkIdx].x = atkDir * 51.0;
        actors[gkIdx].z = 0;
      }
      st.ballX = spotX; st.ballZ = spotZ;
      st.targetBallX = atkDir * 52.2;
      st.targetBallZ = (Math.random() < 0.5 ? -1 : 1) * (1.8 + Math.random() * 1.4);
      st.ballArcDur = 0.58; st.ballArcT = 0; st.ballPeakY = 1.6;
      st.ballShot = true;
      st.passCooldown = 1.65;
      activateSetPieceCam(st, "penalty", team, atkDir, atkDir * 44.5, 0, 2.35);
      return;
    }

    if (kind === "freekick") {
      const fkX = ev.fkX ?? (atkDir * 29);
      const fkZ = ev.fkZ ?? ((Math.random() - 0.5) * 16);
      let idx = findActorIndexByName(actors, team, ev.takerName);
      if (idx < 0) idx = team === 0 ? 6 : 17;
      if (actors[idx] && ev.takerName) actors[idx].name = ev.takerName;
      st.carrierIdx = idx;
      actors[idx].x = fkX - atkDir * 1.8; actors[idx].z = fkZ;
      st.ballX = fkX; st.ballZ = fkZ;
      st.targetBallX = atkDir * 50.5; st.targetBallZ = (Math.random() - 0.5) * 5.2;
      st.ballArcDur = 0.72; st.ballArcT = 0; st.ballPeakY = 3.6;
      st.ballShot = true;
      st.passCooldown = 1.25;
      activateSetPieceCam(st, "freekick", team, atkDir, atkDir * 41.5, fkZ * 0.45, 2.2);
      return;
    }

    if (kind === "card" || kind === "injury") {
      const fx = ev.foulX ?? ((Math.random() - 0.5) * 44);
      const fz = ev.foulZ ?? ((Math.random() - 0.5) * 36);
      st.targetBallX = fx; st.targetBallZ = fz;
      st.ballX = fx; st.ballZ = fz;
      st.passCooldown = 1.25;
      st.cardFx = kind === "card" ? { x: fx, z: fz, timer: 1.35 } : null;
      return;
    }

    // Normal buildup / attack
    const tx = ev.x !== undefined ? ev.x : (atkDir * (6 + Math.random() * 28));
    const tz = ev.z !== undefined ? ev.z : ((Math.random() - 0.5) * 36);
    st.targetBallX = Math.max(-49, Math.min(49, tx));
    st.targetBallZ = Math.max(-31, Math.min(31, tz));
    st.ballArcDur = 0.46; st.ballArcT = 0; st.ballPeakY = 1.2;
    st.ballShot = Math.abs(st.targetBallX) > 35;
    st.passCooldown = 0.75;
    if (ev.actorName) {
      const idx = findActorIndexByName(actors, team, ev.actorName);
      if (idx >= 0) st.carrierIdx = idx;
    }
    if (actors[st.carrierIdx]) actors[st.carrierIdx].kickAmt = 1.0;
  }

  function stepLivePhysics(st, dt) {
    st.time += dt;
    if (st.goalFlash > 0) st.goalFlash = Math.max(0, st.goalFlash - dt * 0.75);
    if (st.netRipple > 0) st.netRipple = Math.max(0, st.netRipple - dt * 0.85);
    if (st.camShake > 0) st.camShake = Math.max(0, st.camShake - dt * 2.4);
    if (st.cardFx) {
      st.cardFx.timer -= dt;
      if (st.cardFx.timer <= 0) st.cardFx = null;
    }

    // Kaleci dalış geri kazanımı, şut bacağı animasyonu & gol havai fişekleri
    st.actors.forEach((a) => {
      if (a.diveAmt > 0) a.diveAmt = Math.max(0, a.diveAmt - dt * 1.15);
      if (a.kickAmt > 0) a.kickAmt = Math.max(0, a.kickAmt - dt * 2.8);
    });
    if (st.fireworks.length) {
      st.fireworks.forEach((fw) => {
        fw.x += fw.vx * dt;
        fw.y += fw.vy * dt;
        fw.z += fw.vz * dt;
        fw.vy -= 14.5 * dt;
        fw.life -= dt;
      });
      st.fireworks = st.fireworks.filter((fw) => fw.life > 0 && fw.y > 0.2);
    }
    if (st.grassPuffs && st.grassPuffs.length) {
      st.grassPuffs.forEach((gp) => {
        gp.x += gp.vx * dt;
        gp.y += gp.vy * dt;
        gp.z += gp.vz * dt;
        gp.vy -= 11.5 * dt;
        gp.life -= dt;
      });
      st.grassPuffs = st.grassPuffs.filter((gp) => gp.life > 0 && gp.y > 0.04);
    }

    const dxB = st.targetBallX - st.ballX;
    const dzB = st.targetBallZ - st.ballZ;
    const distRem = Math.hypot(dxB, dzB);
    const lerpSpeed = st.ballShot ? 7.6 : 4.8;
    st.ballX += dxB * Math.min(1, dt * lerpSpeed);
    st.ballZ += dzB * Math.min(1, dt * lerpSpeed);

    if (st.ballArcDur > 0) {
      st.ballArcT = Math.min(1, st.ballArcT + dt / st.ballArcDur);
      const parabola = 4 * st.ballArcT * (1 - st.ballArcT);
      st.ballY = 0.42 + parabola * st.ballPeakY;
      if (st.ballArcT >= 1) {
        if (st.choreo && st.choreo.type === "post" && !st.choreo.shotFired) {
          st.choreo.shotFired = true;
          st.targetBallX *= 0.68;
          st.targetBallZ += (Math.random() - 0.5) * 14;
          st.ballArcDur = 0.35; st.ballArcT = 0; st.ballPeakY = 1.4;
        } else {
          st.ballArcDur = 0; st.ballShot = false;
        }
      }
    } else {
      st.ballY = 0.42 + Math.abs(Math.sin(st.time * 8.0)) * Math.min(0.45, distRem * 0.04);
    }

    // Parlayan Top İz Kuyruğu (Şut & Kavisli Ortalar)
    if (st.ballShot || st.ballY > 0.85) {
      if (st.ballShot && st.ballArcT < 0.08) spawnTurfPuff(st, st.ballX, st.ballZ, 7);
      st.ballTrail.unshift({ x: st.ballX, y: st.ballY, z: st.ballZ, life: 0.42 });
      if (st.ballTrail.length > 14) st.ballTrail.pop();
    }
    st.ballTrail.forEach((tr) => { tr.life -= dt; });
    st.ballTrail = st.ballTrail.filter((tr) => tr.life > 0);

    // Organik paslaşma (kritik koreografi yoksa)
    st.passCooldown -= dt;
    if (distRem < 1.6 && st.passCooldown <= 0) {
      st.passCooldown = 0.72 + Math.random() * 0.85;
      const carrier = st.actors[st.carrierIdx];
      if (carrier) carrier.kickAmt = 0.85;
      const teamId = carrier ? carrier.team : (Math.random() < 0.5 ? 0 : 1);
      const mates = st.actors.filter((a, idx) => a.team === teamId && idx !== st.carrierIdx && a.roleIdx !== 0);
      if (mates.length) {
        const atkDir = teamId === 0 ? 1 : -1;
        const ranked = mates.sort((a, b) => ((b.x - st.ballX) * atkDir) - ((a.x - st.ballX) * atkDir));
        const targetMate = ranked[Math.floor(Math.random() * Math.min(5, ranked.length))];
        st.targetBallX = Math.max(-47, Math.min(47, targetMate.x + atkDir * (3 + Math.random() * 6)));
        st.targetBallZ = Math.max(-29, Math.min(29, targetMate.z + (Math.random() - 0.5) * 6));
        st.ballArcDur = 0.44 + Math.random() * 0.25;
        st.ballArcT = 0;
        st.ballPeakY = 0.5 + Math.random() * 1.3;
      }
    }

    let closestHome = 1, closestAway = 12;
    let minHD = 999, minAD = 999;
    st.actors.forEach((ac, idx) => {
      if (ac.roleIdx === 0) return;
      const d = Math.hypot(ac.x - st.ballX, ac.z - st.ballZ);
      if (ac.team === 0 && d < minHD) { minHD = d; closestHome = idx; }
      if (ac.team === 1 && d < minAD) { minAD = d; closestAway = idx; }
    });
    if (!st.choreo || (st.choreo.type !== "goal" && st.choreo.type !== "corner" && st.choreo.type !== "freekick")) {
      st.carrierIdx = minHD <= minAD ? closestHome : closestAway;
    }
    const possTeam = st.actors[st.carrierIdx]?.team ?? 0;
    const isSetPiece = st.choreo && (st.choreo.type === "corner" || st.choreo.type === "freekick");

    st.actors.forEach((ac, idx) => {
      const teamAttacking = ac.team === possTeam;
      const pushShift = teamAttacking ? (ac.team === 0 ? 5.8 : -5.8) : (ac.team === 0 ? -4.5 : 4.5);
      let tacticShift = 0;
      let tempoMul = 1.0;
      if (ac.roleIdx !== 0 && ac.team === st.userTeamIdx) {
        const dirT = ac.team === 0 ? 1 : -1;
        if (st.userTactic === "press") { tacticShift = dirT * 10.5; tempoMul = 1.18; }
        else if (st.userTactic === "counter") { tacticShift = -dirT * 6.5; tempoMul = 1.12; }
        else if (st.userTactic === "park") { tacticShift = -dirT * 13.0; tempoMul = 0.92; }
      }
      let tx = ac.bx + st.ballX * 0.40 + pushShift + tacticShift;
      let tz = ac.bz * 0.92 + st.ballZ * 0.30;

      if (ac.roleIdx === 0) {
        tx = ac.bx + (ac.team === 0 ? 1.8 : -1.8) + Math.max(-2.5, Math.min(2.5, st.ballX * 0.05));
        tz = Math.max(-3.3, Math.min(3.3, st.ballZ * 0.24));
      } else if (ac.celebrating) {
        // Gol sevinci koşusu
        tx = Math.max(-44, Math.min(44, (st.actors[st.carrierIdx]?.x || 0) * 0.85));
        tz = (st.actors[st.carrierIdx]?.z || 0) + Math.sin(st.time * 4.5) * 4;
      } else if (isSetPiece && st.choreo.type === "corner" && idx !== st.carrierIdx) {
        // Ceza sahası içi kafa vuruşu kalabalığı
        const boxX = st.choreo.team === 0 ? 41.5 : -41.5;
        tx = boxX + ((idx % 5) - 2) * 2.2;
        tz = ((idx % 7) - 3) * 3.1;
      } else if (isSetPiece && st.choreo.type === "freekick" && idx !== st.carrierIdx && !teamAttacking && ac.roleIdx >= 4 && ac.roleIdx <= 7) {
        // 4 Kişilik Frikik Barajı (topun 9m önünde)
        const dirW = st.choreo.team === 0 ? 1 : -1;
        tx = Math.max(-49, Math.min(49, st.ballX + dirW * 8.8));
        tz = st.ballZ + (ac.roleIdx - 5.5) * 0.85;
      } else if (idx === st.carrierIdx) {
        tx = st.ballX - Math.sign(st.targetBallX - st.ballX || 1) * 0.7;
        tz = st.ballZ;
      } else if (idx === closestHome || idx === closestAway) {
        const off = ac.team === 0 ? -1.4 : 1.4;
        tx = st.ballX + off;
        tz = st.ballZ + (ac.team === 0 ? -0.9 : 0.9);
      } else {
        tx += Math.sin(st.time * 1.4 + idx * 1.1) * 2.6;
        tz += Math.cos(st.time * 1.2 + idx * 1.5) * 2.2;
      }

      tx = Math.max(-50.5, Math.min(50.5, tx));
      tz = Math.max(-32.2, Math.min(32.2, tz));

      const vx = tx - ac.x;
      const vz = tz - ac.z;
      const spd = Math.hypot(vx, vz);
      const maxRate = ((idx === closestHome || idx === closestAway || ac.celebrating) ? 15.2 : 9.8) * tempoMul;
      const step = Math.min(spd, dt * maxRate);
      if (spd > 0.08) {
        ac.x += (vx / spd) * step;
        ac.z += (vz / spd) * step;
        ac.angle = Math.atan2(vx, vz);
        ac.stride += step * 2.55;
        ac.runFactor = Math.min(1, spd / 3.5);
      } else {
        ac.angle = Math.atan2(st.ballX - ac.x, st.ballZ - ac.z);
        ac.runFactor = Math.max(0, ac.runFactor - dt * 4);
      }
    });

    st.camFollowX += (st.ballX * 0.65 - st.camFollowX) * Math.min(1, dt * 4.2);
    st.camFollowZ += (st.ballZ * 0.28 - st.camFollowZ) * Math.min(1, dt * 4.2);
  }

  function renderLiveMatchFrame(nowMs) {
    liveRaf = null;
    const st = liveState;
    if (!st || !st.ctxObj) return;
    if (typeof document !== "undefined" && document.hidden && st.running) {
      st.lastTime = 0;
      liveRaf = setTimeout(() => renderLiveMatchFrame(performance.now()), 250);
      return;
    }

    const tSec = (nowMs || performance.now()) * 0.001;
    const rawDt = st.lastTime ? Math.max(0.008, tSec - st.lastTime) : 0.016;
    const dt = Math.min(0.05, rawDt);
    const camDt = Math.min(1.0, rawDt);
    st.lastTime = tSec;

    // 1) Replay / Ceremony / Paused Decision / Live Fizik Akışı
    let renderBallX = st.ballX;
    let renderBallY = st.ballY;
    let renderBallZ = st.ballZ;
    let renderActors = st.actors;

    if (st.ceremonyActive) {
      clearSetPieceCam(st);
      st.time += dt;
      st.ceremonyTime = (st.ceremonyTime || 0) + dt;
      // Konfeti parçacıklarını güncelle
      (st.confetti || []).forEach((cf) => {
        cf.y -= cf.vy * dt;
        cf.x += Math.sin(st.time * 2.4 + cf.phase) * 2.2 * dt;
        cf.z += Math.cos(st.time * 2.0 + cf.phase) * 2.2 * dt;
        if (cf.y < 0.2) {
          cf.y = 18 + Math.random() * 14;
          cf.x = (Math.random() - 0.5) * 32;
          cf.z = (Math.random() - 0.5) * 24;
        }
      });
    } else if (st.replayActive && st.replayFrames && st.replayFrames.length > 6) {
      clearSetPieceCam(st);
      st.time += dt * 0.42;
      st.replayIdx += dt * 21.0; // ~0.36x ağır çekim oynatma
      const fi = Math.min(st.replayFrames.length - 1, Math.floor(st.replayIdx));
      const rf = st.replayFrames[fi];
      renderBallX = rf.ballX;
      renderBallY = rf.ballY;
      renderBallZ = rf.ballZ;
      renderActors = st.actors.map((baseAc, i) => {
        const ra = rf.actors[i];
        return ra ? { ...baseAc, ...ra } : baseAc;
      });
      if (st.replayIdx >= st.replayFrames.length - 1) {
        st.replayActive = false;
        st.replayFrames = [];
      }
    } else if (st.paused) {
      // Fizik duraklatılı kalırken kritik penaltı/frikik karar kartı için kamera yumuşakça yakınlaşır ve tutulur
      if (st.setPieceCam && st.setPieceCam.active) {
        st.setPieceCam.blend = Math.min(1, st.setPieceCam.blend + camDt * 3.0);
        st.setPieceCam.startedAt = tSec;
        if (st.setPieceCam.blend >= 0.999) {
          st.setPieceCam.blend = 1;
          st.running = false;
        }
      } else {
        st.running = false;
      }
    } else {
      stepLivePhysics(st, dt);
      if (st.setPieceCam) {
        const sp = st.setPieceCam;
        if (sp.active) {
          const holdDur = sp.holdDur || 2.2;
          const elapsed = Math.max(0, tSec - (sp.startedAt || tSec));
          if (elapsed >= holdDur) {
            sp.active = false;
            const decayDt = Math.min(1.0, Math.max(camDt, elapsed - holdDur));
            sp.blend = Math.max(0, sp.blend - decayDt * 2.1);
            if (sp.blend <= 0.001) {
              sp.blend = 0;
              sp.kind = "";
            }
          } else {
            sp.blend = Math.min(1, sp.blend + camDt * 3.0);
          }
        } else if (sp.blend > 0) {
          sp.blend = Math.max(0, sp.blend - camDt * 2.1);
          if (sp.blend <= 0.001) {
            sp.blend = 0;
            sp.kind = "";
          }
        }
      }
      if (st.tifoTimer > 0) st.tifoTimer = Math.max(0, st.tifoTimer - dt);

      // Son ~72 kareyi dairesel tamponda sakla (Ağır çekim gol tekrarı için)
      st.replayBuffer.push({
        ballX: st.ballX,
        ballY: st.ballY,
        ballZ: st.ballZ,
        actors: st.actors.map((a) => ({
          x: a.x, z: a.z, angle: a.angle, stride: a.stride,
          runFactor: a.runFactor, diveAmt: a.diveAmt, diveDir: a.diveDir,
          kickAmt: a.kickAmt || 0, celebrating: a.celebrating
        }))
      });
      if (st.replayBuffer.length > 72) st.replayBuffer.shift();

      if (st.replayPending > 0) {
        st.replayPending -= dt;
        if (st.replayPending <= 0 && st.replayBuffer.length >= 8) {
          st.replayFrames = st.replayBuffer.slice(-58);
          st.replayIdx = 0;
          st.replayActive = true;
          clearSetPieceCam(st);
        }
      }
      renderBallX = st.ballX;
      renderBallY = st.ballY;
      renderBallZ = st.ballZ;
      renderActors = st.actors;
    }

    const { w, h } = resizeGLCanvas(st.canvas, st.ctxObj.gl, st.ecoMode);
    const boxExcitement = Math.min(1, Math.abs(renderBallX) / 48);
    const shakeX = st.camShake > 0.01 && !st.replayActive ? Math.sin(st.time * 42) * st.camShake * 0.85 : 0;
    const shakeY = st.camShake > 0.01 && !st.replayActive ? Math.cos(st.time * 36) * st.camShake * 0.45 : 0;

    let camPos, lookTarget, fovDeg;
    if (st.ceremonyActive) {
      const ang = (st.ceremonyTime || 0) * 0.42;
      camPos = [Math.sin(ang) * 20.5, 8.6 + Math.sin(ang * 1.5) * 1.4, Math.cos(ang) * 20.5];
      lookTarget = [0, 3.2, 0];
      fovDeg = 38;
    } else if (st.replayActive) {
      const dirSign = (st.replayGoalX || 50) >= 0 ? 1 : -1;
      const sweep = (st.replayIdx / Math.max(1, st.replayFrames.length)) * 0.9;
      camPos = [renderBallX - dirSign * (15.5 - sweep * 4.5), 6.2 + sweep * 2.2, renderBallZ + 17.5 - sweep * 5.0];
      lookTarget = [renderBallX + dirSign * 4.0, 1.5, renderBallZ * 0.6];
      fovDeg = 34;
    } else if (st.cameraMode === "tactical") {
      camPos = [st.camFollowX * 0.42, 52.0, 58.0 + st.camFollowZ * 0.10];
      lookTarget = [st.camFollowX * 0.48, 0.0, st.camFollowZ * 0.22 - 1.5];
      fovDeg = 45;
    } else if (st.cameraMode === "dynamic") {
      const dist = 31.5 - boxExcitement * 5.0 - st.goalFlash * 3.5;
      camPos = [st.camFollowX * 0.92 + shakeX, 12.2 - boxExcitement * 1.4 + shakeY, dist + st.camFollowZ * 0.42];
      lookTarget = [st.camFollowX, 1.8, st.camFollowZ * 0.78 - 1.6];
      fovDeg = 38;
    } else {
      const dist = 44.5 - boxExcitement * 6.5 - st.goalFlash * 5.0;
      camPos = [st.camFollowX * 0.84 + shakeX, 19.8 - boxExcitement * 2.2 + shakeY, dist + st.camFollowZ * 0.34];
      lookTarget = [st.camFollowX, 1.5, st.camFollowZ * 0.70 - 1.8];
      fovDeg = 37;
    }

    // EVO-006: Penaltı & Duran Top yumuşak kamera odaklanması (seremoni ve gol tekrarı önceliğini korur)
    if (!st.ceremonyActive && !st.replayActive && st.setPieceCam && st.setPieceCam.blend > 0.001) {
      const b = Math.max(0, Math.min(1, st.setPieceCam.blend));
      const k = b * b * (3 - 2 * b);
      const spDir = st.setPieceCam.dir || 1;
      const isPen = st.setPieceCam.kind === "penalty";
      const spCamPos = [
        spDir * (isPen ? 23.5 : 21.0) + shakeX * 0.4,
        (isPen ? 8.6 : 10.4) + shakeY * 0.4,
        (isPen ? 15.2 : 19.2) + (st.setPieceCam.focusZ || 0) * 0.25
      ];
      const spLook = [
        spDir * (isPen ? 46.5 : 44.0),
        1.5,
        (st.setPieceCam.focusZ || 0) * 0.35
      ];
      const spFov = isPen ? 30.5 : 32.0;
      camPos = [
        camPos[0] + (spCamPos[0] - camPos[0]) * k,
        camPos[1] + (spCamPos[1] - camPos[1]) * k,
        camPos[2] + (spCamPos[2] - camPos[2]) * k
      ];
      lookTarget = [
        lookTarget[0] + (spLook[0] - lookTarget[0]) * k,
        lookTarget[1] + (spLook[1] - lookTarget[1]) * k,
        lookTarget[2] + (spLook[2] - lookTarget[2]) * k
      ];
      fovDeg = fovDeg + (spFov - fovDeg) * k;
    }

    const proj = mat4Perspective(fovDeg * (Math.PI / 180), w / h, 1.5, 680.0);
    const view = mat4LookAt(camPos, lookTarget);
    const mvp = mat4Mul(proj, view);
    st.lastMvp = mvp;

    st.frameMesh.reset();
    st.frameTransMesh.reset();

    if (st.ceremonyActive) {
      // 3D KUPA KALDIRMA SEREMONİSİ — Altın Şampiyonluk Podyumu, 3D Dev Kupa, Zıplayan Şampiyon Takım & Konfeti!
      const gold = [0.96, 0.78, 0.20];
      const darkPodium = [0.06, 0.09, 0.14];
      st.frameMesh.addBox(0, 0.45, 0, 11.5, 0.9, 5.2, darkPodium, 1, 3);
      st.frameMesh.addBox(0, 0.94, 0, 11.7, 0.14, 5.4, gold, 1, 3);
      st.frameMesh.addBox(0, 1.35, -0.4, 4.4, 0.75, 2.8, st.userTeamIdx === 0 ? st.homeCol : st.awayCol, 1, 3);
      st.frameMesh.addBox(0, 1.76, -0.4, 4.55, 0.12, 2.95, gold, 1, 3);

      // Kaptanın Başının Üstünde Yükselen Parlak 3D Kupa (Gövde + Kadeh + Kulplar)
      const liftY = 4.65 + Math.sin(st.time * 4.8) * 0.32;
      st.frameMesh.addBox(0, liftY - 0.55, -0.4, 0.78, 0.35, 0.78, [0.16, 0.12, 0.08], 1, 3);
      st.frameMesh.addBox(0, liftY - 0.05, -0.4, 0.28, 0.72, 0.28, gold, 1, 3);
      st.frameMesh.addSphereApprox(0, liftY + 0.52, -0.4, 0.66, gold, 3, 6, 8);
      st.frameMesh.addBox(-0.76, liftY + 0.52, -0.4, 0.24, 0.72, 0.18, gold, 1, 3);
      st.frameMesh.addBox(0.76, liftY + 0.52, -0.4, 0.24, 0.72, 0.18, gold, 1, 3);

      // Şampiyon Takım Podyumda & Çevresinde Sevinç Zıplaması Yapıyor
      const winTeam = st.userTeamIdx;
      const winActors = st.actors.filter((a) => a.team === winTeam);
      const wKit = winTeam === 0 ? st.homeCol : st.awayCol;
      const wSec = winTeam === 0 ? st.homeSec : st.awaySec;
      const wSh = winTeam === 0 ? st.homeShorts : st.awayShorts;
      winActors.forEach((ac, wi) => {
        const px = wi === 0 ? 0 : (wi - 5.5) * 1.45;
        const pz = wi === 0 ? -0.4 : (wi % 2 === 0 ? 1.5 : 3.2);
        const ang = Math.atan2(camPos[0] - px, camPos[2] - pz);
        addArticulatedPlayer(
          st.frameMesh, st.frameTransMesh,
          px, pz, ang, st.time * 6 + wi, 0.2,
          wKit, wSec, wSh, wKit, ac.skin, ac.hair, ac.roleIdx === 0,
          { celebrating: true }
        );
      });

      // Konfeti Yağmuru
      (st.confetti || []).forEach((cf) => {
        st.frameTransMesh.addBox(cf.x, cf.y, cf.z, 0.34, 0.14, 0.22, cf.col, 0.92, 9);
      });
    } else {
      renderActors.forEach((ac, idx) => {
        const isK = ac.roleIdx === 0;
        const kit = isK
          ? (ac.team === 0 ? [0.10, 0.72, 0.42] : [0.95, 0.54, 0.10])
          : (ac.team === 0 ? st.homeCol : st.awayCol);
        const stripe = isK ? [0.06, 0.12, 0.16] : (ac.team === 0 ? st.homeSec : st.awaySec);
        const shorts = ac.team === 0 ? st.homeShorts : st.awayShorts;
        const socks = ac.team === 0 ? st.homeCol : st.awayCol;

        if (idx === st.carrierIdx && !st.replayActive) {
          const ringCol = ac.team === 0 ? [0.13, 0.90, 0.55] : [0.96, 0.82, 0.22];
          st.frameTransMesh.addRingXZ(ac.x, 0.06, ac.z, 1.05, 1.44, 18, ringCol, 0.85, 9);
        }

        addArticulatedPlayer(
          st.frameMesh, st.frameTransMesh,
          ac.x, ac.z, ac.angle, ac.stride, ac.runFactor,
          kit, stripe, shorts, socks, ac.skin, ac.hair, isK,
          { diveAmt: ac.diveAmt, diveDir: ac.diveDir, kickAmt: ac.kickAmt || 0, celebrating: ac.celebrating }
        );
      });

      // Hakem (Koşan ve Faul/Kartta Kart Kaldıran Hakem!)
      const refX = st.cardFx ? st.cardFx.x - 1.3 : renderBallX * 0.48;
      const refZ = st.cardFx ? st.cardFx.z - 1.7 : renderBallZ * 0.44 + 5.6;
      addArticulatedPlayer(
        st.frameMesh, st.frameTransMesh,
        refX, refZ,
        Math.atan2(renderBallX - refX, renderBallZ - refZ),
        st.time * 4.5, st.cardFx ? 0.1 : 0.45,
        [0.14, 0.16, 0.20], [0.92, 0.80, 0.18], [0.08, 0.09, 0.11],
        [0.12, 0.14, 0.18], [0.90, 0.73, 0.58], [0.16, 0.13, 0.11],
        false, null
      );
      if (st.cardFx && !st.replayActive) {
        st.frameMesh.addBox(refX + 0.52, 3.35, refZ, 0.34, 0.52, 0.07, [1.0, 0.86, 0.10], 1, 3);
      }

      // Top Yumuşak Zemin Gölgesi + Parlayan Şut İzi + Futbol Topu (Karda Turuncu Kış Topu!)
      const bShadowScale = Math.max(0.45, 0.92 - renderBallY * 0.08);
      st.frameTransMesh.addSoftShadowXZ(renderBallX, 0.05, renderBallZ, bShadowScale, bShadowScale * 0.85, Math.max(0.22, 0.62 - renderBallY * 0.07));
      st.ballTrail.forEach((tr, ti) => {
        const a = Math.max(0.05, (tr.life / 0.42) * 0.45);
        const r = Math.max(0.11, 0.30 - ti * 0.016);
        st.frameTransMesh.addSphereApprox(tr.x, tr.y, tr.z, r, [0.98, 0.88, 0.34], 9, 3, 5, a);
      });
      const ballCol = st.weatherCode === 2 ? [1.0, 0.46, 0.08] : [0.98, 0.98, 0.99];
      st.frameMesh.addSphereApprox(renderBallX, renderBallY, renderBallZ, 0.43, ballCol, 8, 6, 8);

      // Çim & Çiy Püskürtü Parçacıkları
      (st.grassPuffs || []).forEach((gp) => {
        st.frameTransMesh.addSphereApprox(gp.x, gp.y, gp.z, 0.13, gp.col, 9, 3, 4, Math.min(0.85, gp.life * 1.8));
      });

      // Gol Havai Fişek Parçacıkları
      st.fireworks.forEach((fw) => {
        st.frameTransMesh.addSphereApprox(fw.x, fw.y, fw.z, 0.34, fw.col, 9, 3, 5, Math.min(1, fw.life));
      });
    }

    // Derbi / Avrupa Gecesi 3D Tribün Koreografisi (Tifo) & Yükselen Meşale Dumanları!
    if ((st.tifoTimer > 0 || st.ceremonyActive) && !st.replayActive) {
      const tAlpha = st.ceremonyActive ? 0.88 : Math.min(0.92, st.tifoTimer * 0.35);
      const waveY = Math.sin(st.time * 3.4) * 0.35;
      // Kuzey Maraton Tribününde Dev Kulüp Renkli Tifo Pankartı
      for (let ti = -3; ti <= 3; ti++) {
        const segCol = Math.abs(ti) % 2 === 0 ? st.homeCol : st.homeSec;
        st.frameTransMesh.addBox(ti * 11.2, 10.6 + waveY * ((ti % 2) ? 1 : -1), -42.5, 10.8, 7.2, 0.35, segCol, tAlpha * 0.82, 9);
      }
      st.frameTransMesh.addBox(0, 14.4 + waveY * 0.5, -42.3, 76.0, 0.55, 0.4, [0.96, 0.80, 0.24], tAlpha, 9);

      // Tribün Meşale Işıkları & Renkli Duman Kümeleri
      for (let fi = 0; fi < 10; fi++) {
        const fx = -44 + fi * 9.8;
        const fz = -39.5;
        const cycle = (st.time * 1.2 + fi * 0.47) % 1.0;
        const py = 5.2 + cycle * 9.5;
        const rad = 0.55 + cycle * 1.65;
        const fCol = fi % 2 === 0 ? st.homeCol : st.homeSec;
        st.frameTransMesh.addSphereApprox(fx + Math.sin(st.time * 2 + fi) * 0.9, py, fz, rad, fCol, 9, 3, 5, (1.0 - cycle) * 0.42 * tAlpha);
        st.frameTransMesh.addSphereApprox(fx, 4.9, fz + 0.5, 0.42, [1.0, 0.88, 0.52], 9, 3, 4, 0.85 * tAlpha);
      }
    }

    // Dinamik 3D Hava Durumu Parçacıkları (Yağmur Çizgileri & Kar Taneleri)
    if (st.weatherCode === 1) {
      // Yağmur Damlaları
      const count = st.ecoMode ? 48 : 88;
      for (let i = 0; i < count; i++) {
        const seed = i * 17.31;
        const fall = ((st.time * 34.0 + seed * 3.7) % 34.0);
        const rx = camPos[0] + ((Math.sin(seed * 1.7) * 0.5) * 78) - fall * 0.14;
        const ry = 34.0 - fall;
        const rz = (lookTarget[2] + camPos[2]) * 0.5 + (Math.cos(seed * 2.3) * 0.5) * 64;
        st.frameTransMesh.addBox(rx, ry, rz, 0.06, 1.45, 0.06, [0.72, 0.84, 0.98], 0.42, 9);
      }
    } else if (st.weatherCode === 2) {
      // Kar Taneleri
      const count = st.ecoMode ? 42 : 76;
      for (let i = 0; i < count; i++) {
        const seed = i * 23.7;
        const fall = ((st.time * 6.8 + seed * 2.9) % 32.0);
        const sx = camPos[0] + (Math.sin(seed * 1.3) * 0.5) * 76 + Math.sin(st.time * 1.6 + seed) * 2.4;
        const sy = 32.0 - fall;
        const sz = (lookTarget[2] + camPos[2]) * 0.5 + (Math.cos(seed * 1.9) * 0.5) * 62 + Math.cos(st.time * 1.2 + seed) * 1.8;
        st.frameTransMesh.addSphereApprox(sx, sy, sz, 0.16, [0.94, 0.97, 1.0], 9, 3, 4, 0.78);
      }
    }

    const isNightMatch = st.weatherCode !== 3; // weatherCode 3 = Güneşli Öğlen Maçı
    const uniforms = {
      mvp,
      sunDir: isNightMatch ? [0.24, 0.90, -0.34] : [0.58, 0.72, -0.38],
      camPos,
      col1: st.homeCol,
      col2: st.awayCol,
      time: st.time,
      night: isNightMatch,
      turfLv: st.turfLv,
      goalFlash: st.goalFlash,
      ballPos: [renderBallX, renderBallY, renderBallZ],
      facadeStyle: st.prof.facadeStyle,
      netRipple: st.netRipple,
      waterSide: st.prof.waterSide,
      weatherCode: st.weatherCode || 0
    };

    const { gl, vbo, locs } = st.ctxObj;
    const clearBg = st.weatherCode === 3 ? [0.36, 0.58, 0.84] : st.weatherCode === 2 ? [0.06, 0.09, 0.14] : [0.025, 0.045, 0.085];
    drawSceneLayers(st.ctxObj, st.stadiumMesh, null, uniforms, clearBg);

    if (st.frameMesh.getVertexCount() > 0) {
      bindMeshBuffer(gl, locs, vbo, st.frameMesh.getSubArray());
      gl.drawArrays(gl.TRIANGLES, 0, st.frameMesh.getVertexCount());
    }

    gl.depthMask(false);
    if (st.stadiumTransMesh.getVertexCount() > 0) {
      bindMeshBuffer(gl, locs, vbo, st.stadiumTransMesh.getSubArray());
      gl.drawArrays(gl.TRIANGLES, 0, st.stadiumTransMesh.getVertexCount());
    }
    if (st.frameTransMesh.getVertexCount() > 0) {
      bindMeshBuffer(gl, locs, vbo, st.frameTransMesh.getSubArray());
      gl.drawArrays(gl.TRIANGLES, 0, st.frameTransMesh.getVertexCount());
    }
    gl.depthMask(true);

    if (st.onFrame) st.onFrame(getLiveSnapshot());

    if (st.running) {
      if (st.ecoMode) {
        liveRaf = setTimeout(() => renderLiveMatchFrame(performance.now()), 40);
      } else {
        liveRaf = requestAnimationFrame(renderLiveMatchFrame);
      }
    }
  }

  function startLiveMatch(canvas, opts = {}) {
    stopLiveMatch();
    if (!canvas) return;
    const ctxObj = initWebGLContext(canvas, {
      clubName: opts.homeName || "Ev Sahibi",
      clubShort: opts.homeShort || "EV",
      stadiumName: opts.stadiumName || "Stadyum",
      capacity: opts.capacity || 40000,
      primaryColor: opts.homeColor || "#a90432",
      secondaryColor: opts.homeSecondary || "#fdb912"
    });
    if (!ctxObj) return;

    const homeCol = hexToRgbNorm(opts.homeColor || "#a90432");
    const homeSec = hexToRgbNorm(opts.homeSecondary || "#fdb912");
    const awayCol = hexToRgbNorm(opts.awayColor || "#0ea5e9");
    const awaySec = hexToRgbNorm(opts.awaySecondary || "#f8fafc");
    const stadiumLv = opts.stadiumLevel || 3;
    const weatherCode = opts.weatherCode ?? 0;

    const stadiumMesh = createMeshBuilder(262144);
    const stadiumTransMesh = createMeshBuilder(24576);
    const prof = buildFullStadiumGeometry(stadiumMesh, stadiumTransMesh, {
      stadiumName: opts.stadiumName || "Stadyum",
      clubName: opts.homeName || "Ev Sahibi",
      capacity: opts.capacity || 40000,
      upgrades: opts.upgrades || {
        stands: Math.max(2, stadiumLv),
        roof: stadiumLv >= 3 ? 3 : 2,
        vip: stadiumLv >= 2 ? 2 : 1,
        turf: opts.turfLevel || 3
      },
      primaryColor: opts.homeColor || "#a90432",
      secondaryColor: opts.homeSecondary || "#fdb912",
      nightMode: weatherCode !== 3,
      isMatchView: true
    });

    updateBrandScoreboard(ctxObj, {
      isLive: true,
      homeShort: opts.homeShort || "EV",
      awayShort: opts.awayShort || "DEP",
      homeColor: opts.homeColor || "#a90432",
      homeSecondary: opts.homeSecondary || "#fdb912",
      awayColor: opts.awayColor || "#0ea5e9",
      awaySecondary: opts.awaySecondary || "#f8fafc",
      stadiumName: opts.stadiumName || "Stadyum",
      hg: 0,
      ag: 0,
      minute: 0,
      eventText: "BAŞLIYOR",
      isGoal: false
    });

    liveState = {
      canvas,
      ctxObj,
      prof,
      stadiumMesh,
      stadiumTransMesh,
      frameMesh: createMeshBuilder(65536),
      frameTransMesh: createMeshBuilder(65536),
      actors: createLiveActors(opts.homeNames || [], opts.awayNames || []),
      homeCol,
      homeSec,
      awayCol,
      awaySec,
      homeColorHex: opts.homeColor || "#a90432",
      homeSecHex: opts.homeSecondary || "#fdb912",
      awayColorHex: opts.awayColor || "#0ea5e9",
      awaySecHex: opts.awaySecondary || "#f8fafc",
      homeShort: opts.homeShort || "EV",
      awayShort: opts.awayShort || "DEP",
      stadiumName: opts.stadiumName || "Stadyum",
      homeShorts: mixCol(homeCol, [0.08, 0.10, 0.14], 0.58),
      awayShorts: [0.93, 0.95, 0.98],
      turfLv: opts.turfLevel || 3,
      weatherCode,
      isBigMatch: Boolean(opts.isBigMatch),
      tifoTimer: opts.isBigMatch ? 11.0 : 0,
      ecoMode: !!opts.ecoMode,
      cameraMode: opts.cameraMode || "broadcast",
      userTeamIdx: opts.userTeamIdx === 1 ? 1 : 0,
      userTactic: opts.userTactic || "balanced",
      onFrame: opts.onFrame || null,
      running: true,
      paused: false,
      time: 0,
      lastTime: 0,
      lastMvp: null,
      passCooldown: 0.4,
      carrierIdx: 9,
      ballX: 0,
      ballY: 0.42,
      ballZ: 0,
      ballArcT: 0,
      ballArcDur: 0,
      ballPeakY: 1.0,
      ballShot: false,
      targetBallX: 0,
      targetBallZ: 0,
      camFollowX: 0,
      camFollowZ: 0,
      goalFlash: 0,
      netRipple: 0,
      camShake: 0,
      choreo: null,
      ballTrail: [],
      grassPuffs: [],
      fireworks: [],
      cardFx: null,
      replayBuffer: [],
      replayFrames: [],
      replayIdx: 0,
      replayActive: false,
      replayPending: 0,
      replayScorerName: "",
      replayGoalX: 50,
      ceremonyActive: false,
      ceremonyTitle: "",
      ceremonyTime: 0,
      confetti: [],
      setPieceCam: {
        active: false,
        kind: "",
        team: 0,
        dir: 1,
        focusX: 0,
        focusZ: 0,
        blend: 0,
        startedAt: 0,
        holdDur: 2.2
      }
    };

    liveRaf = requestAnimationFrame(renderLiveMatchFrame);
  }

  function skipReplay() {
    if (!liveState) return;
    liveState.replayActive = false;
    liveState.replayPending = 0;
    liveState.replayFrames = [];
  }

  function triggerTrophyCeremony(title = "ŞAMPİYONLUK KUPASI") {
    if (!liveState) return;
    clearSetPieceCam(liveState);
    liveState.paused = false;
    liveState.replayActive = false;
    liveState.replayPending = 0;
    liveState.ceremonyActive = true;
    liveState.ceremonyTitle = title;
    liveState.ceremonyTime = 0;
    liveState.goalFlash = 0.7;
    const palette = [liveState.homeCol, liveState.homeSec, [0.98, 0.84, 0.22], [1.0, 1.0, 1.0], [0.16, 0.88, 0.56]];
    liveState.confetti = [];
    for (let i = 0; i < 110; i++) {
      liveState.confetti.push({
        x: (Math.random() - 0.5) * 32,
        y: 3 + Math.random() * 24,
        z: (Math.random() - 0.5) * 24,
        vy: 2.2 + Math.random() * 2.8,
        phase: Math.random() * Math.PI * 2,
        col: palette[i % palette.length]
      });
    }
    if (!liveState.running || !liveRaf) {
      liveState.running = true;
      liveState.lastTime = 0;
      if (liveRaf) { cancelAnimationFrame(liveRaf); clearTimeout(liveRaf); liveRaf = null; }
      liveRaf = requestAnimationFrame(renderLiveMatchFrame);
    }
  }

  function setLiveTactic(tacticId, teamIdx) {
    if (!liveState) return;
    liveState.userTactic = tacticId || "balanced";
    if (teamIdx === 0 || teamIdx === 1) liveState.userTeamIdx = teamIdx;
  }

  function updateActorName(teamIdx, roleIdx, newName) {
    if (!liveState || !newName) return;
    const actor = liveState.actors.find((a) => a.team === teamIdx && a.roleIdx === roleIdx);
    if (actor) actor.name = newName;
  }

  function updateMatchScoreboard(info = {}) {
    if (!liveState || !liveState.ctxObj) return;
    updateBrandScoreboard(liveState.ctxObj, {
      isLive: true,
      homeShort: info.homeShort || liveState.homeShort,
      awayShort: info.awayShort || liveState.awayShort,
      homeColor: liveState.homeColorHex,
      homeSecondary: liveState.homeSecHex,
      awayColor: liveState.awayColorHex,
      awaySecondary: liveState.awaySecHex,
      stadiumName: liveState.stadiumName,
      hg: info.hg ?? 0,
      ag: info.ag ?? 0,
      minute: info.minute ?? 0,
      eventText: info.eventText || liveState.stadiumName,
      isGoal: Boolean(info.isGoal)
    });
  }

  function pushLiveImpulse(zoneX, zoneZ, isGoal) {
    triggerMatchEvent({
      type: isGoal ? "goal" : "attack",
      team: zoneX >= 0 ? 0 : 1,
      x: zoneX,
      z: zoneZ
    });
  }

  function setCameraMode(mode) {
    if (!liveState) return;
    liveState.cameraMode = mode || "broadcast";
    if (!liveState.running) renderLiveMatchFrame(performance.now());
  }

  function getCameraMode() {
    return liveState ? liveState.cameraMode : "broadcast";
  }

  function getLiveSnapshot() {
    if (!liveState) return null;
    const carrier = liveState.actors[liveState.carrierIdx];
    const carrierScreen = (carrier && liveState.lastMvp)
      ? projectToScreen(liveState.lastMvp, carrier.x, 3.25, carrier.z)
      : { x: 0.5, y: 0.5, visible: false };

    return {
      ballX: liveState.ballX,
      ballZ: liveState.ballZ,
      carrierIdx: liveState.carrierIdx,
      carrierName: carrier ? carrier.name : "",
      carrierTeam: carrier ? carrier.team : 0,
      carrierScreen,
      replayActive: Boolean(liveState.replayActive),
      replayScorerName: liveState.replayScorerName || "",
      ceremonyActive: Boolean(liveState.ceremonyActive),
      ceremonyTitle: liveState.ceremonyTitle || "",
      setPieceCamActive: Boolean(liveState.setPieceCam && liveState.setPieceCam.active),
      setPieceCamBlend: +(liveState.setPieceCam?.blend || 0).toFixed(3),
      setPieceCamKind: liveState.setPieceCam?.kind || "",
      ballTrail: liveState.ballTrail.slice(0, 6).map((t) => ({ x: t.x, z: t.z })),
      actors: liveState.actors.map((a) => ({ x: a.x, z: a.z, team: a.team, gk: a.roleIdx === 0 }))
    };
  }

  function setLivePaused(paused) {
    if (!liveState) return;
    if (paused) {
      liveState.paused = true;
      const needsSetPieceZoom = Boolean(
        liveState.setPieceCam &&
        liveState.setPieceCam.active &&
        liveState.setPieceCam.blend < 0.999 &&
        !liveState.ceremonyActive &&
        !liveState.replayActive
      );
      if (needsSetPieceZoom) {
        liveState.running = true;
        if (!liveRaf) {
          liveState.lastTime = 0;
          liveRaf = requestAnimationFrame(renderLiveMatchFrame);
        }
      } else {
        liveState.running = false;
        if (liveRaf) { cancelAnimationFrame(liveRaf); clearTimeout(liveRaf); liveRaf = null; }
      }
    } else {
      liveState.paused = false;
      if (liveState.setPieceCam && liveState.setPieceCam.active) {
        liveState.setPieceCam.startedAt = performance.now() * 0.001;
      }
      if (!liveState.running || !liveRaf) {
        liveState.running = true;
        liveState.lastTime = 0;
        if (liveRaf) { cancelAnimationFrame(liveRaf); clearTimeout(liveRaf); liveRaf = null; }
        liveRaf = requestAnimationFrame(renderLiveMatchFrame);
      }
    }
  }

  function stopLiveMatch() {
    if (liveRaf) { cancelAnimationFrame(liveRaf); clearTimeout(liveRaf); liveRaf = null; }
    if (liveState) liveState.running = false;
    liveState = null;
  }

  return {
    startLiveMatch,
    triggerMatchEvent,
    skipReplay,
    triggerTrophyCeremony,
    setLiveTactic,
    updateActorName,
    updateMatchScoreboard,
    pushLiveImpulse,
    setCameraMode,
    getCameraMode,
    getLiveSnapshot,
    setLivePaused,
    stopLiveMatch,
    mountStadiumShowcase,
    resolveStadiumProfile
  };
})();
