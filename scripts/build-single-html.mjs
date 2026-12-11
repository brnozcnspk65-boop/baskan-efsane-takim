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
  <meta name="description" content="Başkan: Efsane Takım (v16) — Hava Durumu Seyirci Eğrisi, Menajer Profilleri & Komisyon Pazarlığı, Yaz Kampı, U19 Gençlik Kupası, Hoca Rekabeti, 3D Penaltı/Duran Top Kamerası & Öz-Evrimleşen Dünya" />
  <title>Başkan: Efsane Takım — v16 Öz-Evrimleşen Dünya & Dinamik Yönetim</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <style>
${css}
  </style>
</head>
<body class="game-body">
  <div id="app" class="app-shell">
    <div style="padding:28px 20px; color:#f1f5f9; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; text-align:center;">
      <div style="font-size:40px; margin-bottom:10px;">⚽</div>
      <h2 style="margin:0 0 10px; color:#facc15; font-size:20px;">Başkan: Efsane Takım (v16)</h2>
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
  name: "Başkan: Efsane Takım (v16)",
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
console.log("Bundled portable HTML:", distOutFile, "Bytes:", Buffer.byteLength(html));
console.log("Bundled web-host index:", distIndexFile);

if (fs.existsSync(path.dirname(previewOutFile))) {
  fs.writeFileSync(previewOutFile, html, "utf8");
  console.log("Synced preview HTML:", previewOutFile);
}
