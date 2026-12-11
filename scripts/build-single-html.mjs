import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const root = path.join(projectRoot, "www");
const distDir = path.join(projectRoot, "dist");
const distOutFile = path.join(distDir, "baskan_efsane_takim.html");
const distIndexFile = path.join(distDir, "index.html");
const previewOutFile = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/529aab81-6ef6-428c-8236-3911de93cda4/baskan_efsane_takim.html";

function formatTrDate(isoDate) {
  const m = String(isoDate || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return isoDate || "";
  return `${m[3]}.${m[2]}.${m[1]}`;
}

function readBuildInfo() {
  let version = "16.0.0";
  const pkgPath = path.join(projectRoot, "package.json");
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
      if (pkg.version) version = String(pkg.version).trim();
    } catch {}
  }

  const history = [];
  const logPath = path.join(projectRoot, "EVOLUTION_LOG.md");
  if (fs.existsSync(logPath)) {
    const lines = fs.readFileSync(logPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\|\s*(\d{4}-\d{2}-\d{2})\s*\|\s*`?([A-Z0-9-]+)`?\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*(.+?)\s*\|$/);
      if (!m) continue;
      history.push({
        date: m[1].trim(),
        dateTr: formatTrDate(m[1].trim()),
        taskId: m[2].trim(),
        agent: m[3].trim(),
        status: m[4].trim(),
        summary: m[5].trim()
      });
    }
  }

  const recentHistory = history.slice(-8).reverse();
  const latest = recentHistory[0] || null;
  const nowIso = new Date().toISOString().slice(0, 10);
  const updatedIso = latest?.date || nowIso;

  return {
    version,
    majorTag: `v${version.split(".")[0]}`,
    updatedDate: updatedIso,
    updatedDateTr: formatTrDate(updatedIso),
    latestTaskId: latest?.taskId || "V16-CORE",
    latestAgent: latest?.agent || "Antigravity",
    latestSummary: latest?.summary || "Öz-Evrimleşen Dünya & Dinamik Yönetim",
    totalEvolutions: history.length,
    history: recentHistory
  };
}

const buildInfo = readBuildInfo();
const buildInfoScript = `window.BASKAN_BUILD_INFO = ${JSON.stringify(buildInfo)};`;

const css = fs.readFileSync(path.join(root, "css/styles.css"), "utf8");
const avatarsJs = fs.readFileSync(path.join(root, "js/avatars.js"), "utf8");
const dataJs = fs.readFileSync(path.join(root, "js/data.js"), "utf8");
const audioJs = fs.readFileSync(path.join(root, "js/audio.js"), "utf8");
const scene3dJs = fs.readFileSync(path.join(root, "js/scene3d.js"), "utf8");
const engineJs = fs.readFileSync(path.join(root, "js/engine.js"), "utf8");
const appJs = fs.readFileSync(path.join(root, "js/app.js"), "utf8");

const html = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="theme-color" content="#0c351e" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="Başkan: Efsane" />
  <meta name="format-detection" content="telephone=no" />
  <meta name="description" content="Başkan: Efsane Takım (v${buildInfo.version}) — Hava Durumu Seyirci Eğrisi, Menajer Profilleri & Komisyon Pazarlığı, Yaz Kampı, U19 Gençlik Kupası, Hoca Rekabeti, 3D Penaltı/Duran Top Kamerası, Kulüp Efsaneleri & Öz-Evrimleşen Dünya" />
  <title>Başkan: Efsane Takım — v${buildInfo.version} Öz-Evrimleşen Dünya & Dinamik Yönetim</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <style>
${css}
  </style>
</head>
<body class="game-body">
  <div id="boot-splash-screen" class="boot-splash" role="status" aria-live="polite">
    <div class="boot-splash-card">
      <div class="boot-splash-emblem" aria-hidden="true">⚽</div>
      <div class="boot-splash-kicker">v${buildInfo.version} • CANLI FUTBOL EVRENİ</div>
      <h1 class="boot-splash-title">BAŞKAN: EFSANE TAKIM</h1>
      <div class="boot-splash-bar-track">
        <div id="boot-splash-bar" class="boot-splash-bar-fill"></div>
      </div>
      <div id="boot-splash-status" class="boot-splash-status">Transfermarkt 774 oyuncu, 3D Stadyum &amp; Ses motoru yükleniyor…</div>
    </div>
  </div>
  <div id="app" class="app-shell">
    <div style="padding:28px 20px; color:#f1f5f9; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; text-align:center;">
      <div style="font-size:40px; margin-bottom:10px;">⚽</div>
      <h2 style="margin:0 0 10px; color:#facc15; font-size:20px;">Başkan: Efsane Takım (v${buildInfo.version})</h2>
      <p style="margin:0 0 14px; font-size:14px; line-height:1.5; color:#cbd5e1;">
        Bu ekranı görüyorsanız cihazınız (özellikle <strong>iPad / iPhone Dosyalar, WhatsApp veya AirDrop önizlemesi</strong>) güvenlik gereği yerel HTML dosyasında JavaScript çalıştırmayı engelliyor.
      </p>
      <div style="text-align:left; background:rgba(0,0,0,0.35); border:1px solid rgba(52,211,153,0.35); border-radius:12px; padding:14px; font-size:13px; line-height:1.55; color:#e2e8f0;">
        <strong>iPad / iPhone'da Açmanın 2 Kolay Yolu:</strong><br/>
        1. <strong>En Kolayı (Safari Linki):</strong> <code>dist/</code> klasörünü ücretsiz <strong>Netlify Drop</strong> (app.netlify.com/drop) veya GitHub Pages'e bırakıp oluşan linki Safari'de açın (Paylaş → Ana Ekrana Ekle ile tam ekran uygulama olur).<br/>
        2. <strong>İnternetsiz (Uygulama ile):</strong> App Store'dan ücretsiz <strong>HTML Viewer Q</strong> veya <strong>Koder</strong> indirip bu HTML dosyasını uygulama içinden açın.
      </div>
    </div>
  </div>
  <script>
if (typeof location !== "undefined" && /^https?:$/i.test(location.protocol)) {
  var _m = document.createElement("link");
  _m.rel = "manifest";
  _m.href = "./manifest.webmanifest";
  document.head.appendChild(_m);
}
${buildInfoScript}
${avatarsJs}
${dataJs}
${audioJs}
${scene3dJs}
${engineJs}
${appJs}
  </script>
</body>
</html>
`;

const manifestJson = JSON.stringify({
  name: `Başkan: Efsane Takım (v${buildInfo.version})`,
  short_name: "Başkan Efsane",
  description: "Öz-Evrimleşen Dünya & Dinamik Futbol Kulübü Başkanlığı Simülasyonu",
  start_url: "./index.html",
  display: "standalone",
  background_color: "#072515",
  theme_color: "#0c351e",
  lang: "tr"
}, null, 2);

fs.mkdirSync(distDir, { recursive: true });
fs.writeFileSync(distOutFile, html, "utf8");
fs.writeFileSync(distIndexFile, html, "utf8");
fs.writeFileSync(path.join(distDir, "manifest.webmanifest"), manifestJson, "utf8");
console.log("Bundled portable HTML:", distOutFile, "Version: v" + buildInfo.version, "Bytes:", Buffer.byteLength(html));
console.log("Bundled web-host index:", distIndexFile);

if (fs.existsSync(path.dirname(previewOutFile))) {
  fs.writeFileSync(previewOutFile, html, "utf8");
  console.log("Synced preview HTML:", previewOutFile);
}
