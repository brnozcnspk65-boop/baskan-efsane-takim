#!/usr/bin/env node
/**
 * scripts/auto-evolve.mjs
 * Başkan: Efsane Takım — Tam Otonom Sonsuz Evrim Motoru (v2)
 *
 * Kullanım:
 *   node scripts/auto-evolve.mjs --dry-run
 *   node scripts/auto-evolve.mjs --agent=auto
 *   node scripts/auto-evolve.mjs --agent=gemini --task=EVO-007
 *   node scripts/auto-evolve.mjs --agent=claude --max-retries=2
 *   node scripts/auto-evolve.mjs --plan-only
 *
 * Çalışma Akışı:
 *   1. --agent=auto ise ortam değişkeni + kurulu CLI'a göre sağlayıcıyı seçer (gemini -> claude -> codex).
 *   2. ROADMAP.md dosyasından ilk işaretlenmemiş (- [ ]) görevi seçer.
 *   3. Bekleyen görev kalmadıysa Sonsuz Evrim (Self-Planner) modunda 5 yeni EVO-XXX görevi üretir.
 *   4. AGENTS.md kuralları + görev spesifikasyonu ile AI CLI ajanını çalıştırır.
 *   5. `npm test` (syntax + build + balance + Playwright QA Gate) çalıştırır.
 *   6. QA başarısız olursa hata çıktısını ajana geri besleyerek self-heal dener (--max-retries).
 *   7. Tüm denemeler başarısız olursa git çalışma dizinini eksiksiz geri alır (checkout + clean).
 *   8. QA geçerse ROADMAP.md'yi [x] yapar, package.json sürümünü artırır, EVOLUTION_LOG.md'ye işler
 *      ve dist/ derlemesini son kez günceller.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const roadmapPath = path.join(projectRoot, "ROADMAP.md");
const logPath = path.join(projectRoot, "EVOLUTION_LOG.md");
const agentsMdPath = path.join(projectRoot, "AGENTS.md");
const pkgPath = path.join(projectRoot, "package.json");

function parseArgs(argv) {
  const opts = {
    agent: "auto",
    dryRun: false,
    planOnly: false,
    noAutoPlan: false,
    taskId: null,
    maxRetries: 2,
    allowDirty: false,
    summaryFile: null
  };
  for (const arg of argv.slice(2)) {
    if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--plan-only") opts.planOnly = true;
    else if (arg === "--no-auto-plan") opts.noAutoPlan = true;
    else if (arg === "--allow-dirty") opts.allowDirty = true;
    else if (arg.startsWith("--agent=")) opts.agent = arg.split("=")[1].toLowerCase();
    else if (arg.startsWith("--task=")) opts.taskId = arg.split("=")[1].toUpperCase();
    else if (arg.startsWith("--max-retries=")) opts.maxRetries = Math.max(0, parseInt(arg.split("=")[1], 10) || 0);
    else if (arg.startsWith("--summary-file=")) opts.summaryFile = arg.slice("--summary-file=".length);
  }
  return opts;
}

function parsePendingTasks(markdown) {
  const lines = markdown.split(/\r?\n/);
  const tasks = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^- \[ \] \*\*([A-Z0-9-]+):\s*(.+?)\*\*\s*$/);
    if (!m) continue;
    const bodyLines = [];
    let j = i + 1;
    while (j < lines.length && !lines[j].startsWith("- [") && !lines[j].startsWith("## ")) {
      bodyLines.push(lines[j]);
      j++;
    }
    tasks.push({
      id: m[1],
      title: m[2].trim(),
      lineIndex: i,
      details: bodyLines.join("\n").trim()
    });
  }
  return tasks;
}

function findNextEvoNumber(markdown) {
  const matches = [...markdown.matchAll(/EVO-(\d{3,})/g)];
  let maxNum = 0;
  for (const m of matches) {
    const n = parseInt(m[1], 10);
    if (n > maxNum) maxNum = n;
  }
  return maxNum + 1;
}

function runCmd(cmd, args, extraOpts = {}) {
  return spawnSync(cmd, args, {
    cwd: projectRoot,
    encoding: "utf8",
    stdio: extraOpts.capture ? "pipe" : "inherit",
    ...extraOpts
  });
}

function commandExists(cmd) {
  const which = spawnSync("which", [cmd], { encoding: "utf8" });
  return which.status === 0;
}

function resolveAgent(requestedAgent) {
  const candidates = [
    { name: "gemini", cmd: "gemini", envKey: "GEMINI_API_KEY" },
    { name: "claude", cmd: "claude", envKey: "ANTHROPIC_API_KEY" },
    { name: "codex", cmd: "codex", envKey: "OPENAI_API_KEY" }
  ];

  if (requestedAgent && requestedAgent !== "auto") {
    return requestedAgent;
  }

  for (const c of candidates) {
    if (process.env[c.envKey] && commandExists(c.cmd)) {
      return c.name;
    }
  }
  for (const c of candidates) {
    if (process.env[c.envKey]) {
      return c.name;
    }
  }
  for (const c of candidates) {
    if (commandExists(c.cmd)) {
      return c.name;
    }
  }
  return "gemini";
}

function isGitRepo() {
  const res = runCmd("git", ["rev-parse", "--is-inside-work-tree"], { capture: true });
  return res.status === 0 && res.stdout.trim() === "true";
}

function isGitClean() {
  const res = runCmd("git", ["status", "--porcelain"], { capture: true });
  return res.status === 0 && res.stdout.trim().length === 0;
}

function gitRollback() {
  if (!isGitRepo()) return;
  console.log("⚠️ QA Gate başarısız — değişiklikler git rollback + clean ile geri alınıyor...");
  runCmd("git", ["checkout", "--", "."], { capture: false });
  runCmd("git", ["clean", "-fd", "-e", "node_modules"], { capture: false });
}

function buildPlannerPrompt(nextEvoNum) {
  const agentsRules = fs.existsSync(agentsMdPath) ? fs.readFileSync(agentsMdPath, "utf8") : "";
  const roadmapText = fs.existsSync(roadmapPath) ? fs.readFileSync(roadmapPath, "utf8") : "";
  const evoLogText = fs.existsSync(logPath) ? fs.readFileSync(logPath, "utf8") : "";
  const startId = `EVO-${String(nextEvoNum).padStart(3, "0")}`;
  const endId = `EVO-${String(nextEvoNum + 4).padStart(3, "0")}`;

  return [
    "Sen 'Başkan: Efsane Takım' projesinin Baş Oyun Tasarımcısı ve Otonom Ürün Mimarısın.",
    "ROADMAP.md içinde bekleyen (- [ ]) görev kalmadı. Oyunu bir üst seviyeye taşıyacak 5 yeni otonom geliştirme görevi planla.",
    "",
    "=== GÖREVİN ===",
    `SADECE ROADMAP.md dosyasının sonuna yeni bir başlık ve ${startId}..${endId} aralığında tam 5 adet işaretlenmemiş (- [ ]) görev ekle.`,
    "Başka hiçbir dosyayı değiştirme.",
    "",
    "=== ZORUNLU FORMAT (Her görev tam olarak bu şablonda olmalı) ===",
    `- [ ] **${startId}: Kısa ve Çarpıcı Türkçe Özellik Başlığı**`,
    "  - **Hedef Dosyalar:** `www/js/engine.js`, `www/js/app.js`",
    "  - **Kapsam:** Net, somut, tek döngüde sıfır bağımlılıkla uygulanabilir oyun mekaniği veya görsel/ses/3D iyileştirmesi.",
    "  - **Kabul Kriterleri:** Mevcut kurallar korunur, sıfır NaN, Türkçe metinler kısa ve profesyonel, `npm test` geçer.",
    "",
    "=== TASARIM KURALLARI ===",
    "- EVOLUTION_LOG.md'de zaten yapılmış özellikleri tekrarlama.",
    "- Her görev birbirinden bağımsız ve 1 geliştirme döngüsünde güvenle test edilebilir boyutta olmalı.",
    "- AGENTS.md değişmez kurallarını (Türkçe dil, Yağız Arda Mazlum, 4 başkan adı, 0.7sn×10 kilit, sıfır harici kütüphane, enflasyon/AI sınırları) asla ihlal etme.",
    "- Denge: Oynanış derinliği, kulüp yönetimi, 3D maç görselliği/sesi ve transfer/akademi/taraftar sistemleri arasında çeşitlilik kur.",
    "",
    "=== MEVCUT EVOLUTION_LOG.md ===",
    evoLogText,
    "",
    "=== MEVCUT ROADMAP.md ===",
    roadmapText,
    "",
    "=== AGENTS.md ===",
    agentsRules
  ].join("\n");
}

function buildAgentPrompt(task, failureFeedback = "") {
  const agentsRules = fs.existsSync(agentsMdPath) ? fs.readFileSync(agentsMdPath, "utf8") : "";
  return [
    "Sen 'Başkan: Efsane Takım' projesinin otonom geliştirme ajanısın.",
    "Aşağıdaki AGENTS.md değişmez kurallarına %100 uyarak SADECE verilen görevi uygula.",
    "",
    "=== GÖREV ===",
    `Kod: ${task.id}`,
    `Başlık: ${task.title}`,
    task.details,
    "",
    "=== ZORUNLU KURALLAR ===",
    "- Sıfır harici runtime kütüphanesi (saf Vanilla JS, inline SVG, WebGL, Web Audio).",
    "- Tüm kullanıcı metinleri profesyonel Türkçe olmalı.",
    "- Mevcut 0.7sn × 10 tıklama kilidi, Yağız Arda Mazlum, 4 başkan ismi ve 10 ülke korunmalı.",
    "- Yeni özellik için scripts/test-balance.mjs içine anlamlı bir headless doğrulama ekle.",
    "- Değişiklik sonrası kod `npm test` (syntax + build + balance + Playwright QA) kapısından sıfır hatayla geçmeli.",
    "- ROADMAP.md ve EVOLUTION_LOG.md dosyalarını sen değiştirme; QA geçince orkestratör otomatik işleyecek.",
    failureFeedback ? `\n=== ÖNCEKİ QA HATASI (BUNU DÜZELT) ===\n${failureFeedback.slice(-3000)}` : "",
    "",
    "=== AGENTS.md ÖZETİ ===",
    agentsRules
  ].join("\n");
}

function invokeAgentCli(agentName, prompt) {
  const runners = {
    gemini: { cmd: "gemini", args: ["--yolo", "--skip-trust", "-p", prompt] },
    claude: { cmd: "claude", args: ["-p", prompt, "--dangerously-skip-permissions", "--allowedTools", "Edit,Write,Read,Bash"] },
    codex: { cmd: "codex", args: ["exec", "--full-auto", prompt] }
  };
  const cfg = runners[agentName];
  if (!cfg) {
    throw new Error(`Desteklenmeyen ajan: '${agentName}'. Kullanılabilir: auto, gemini, claude, codex`);
  }
  if (!commandExists(cfg.cmd)) {
    throw new Error(`'${cfg.cmd}' CLI sistemde bulunamadı. Kurup tekrar deneyin veya --agent=gemini|claude|codex seçin.`);
  }
  console.log(`🤖 Ajan başlatılıyor: ${cfg.cmd} (${agentName}) ...`);
  const res = spawnSync(cfg.cmd, cfg.args, {
    cwd: projectRoot,
    encoding: "utf8",
    stdio: "inherit",
    env: { ...process.env, GEMINI_CLI_TRUST_WORKSPACE: "true" }
  });
  return res.status === 0;
}

function runQaGate() {
  console.log("🧪 QA Gate çalıştırılıyor: npm test ...");
  const res = runCmd("npm", ["test"], { capture: true });
  const combined = `${res.stdout || ""}\n${res.stderr || ""}`.trim();
  if (res.status === 0) {
    console.log("✅ QA Gate BAŞARILI!");
    return { ok: true, output: combined };
  }
  console.error("❌ QA Gate HATASI:\n", combined.slice(-2500));
  return { ok: false, output: combined };
}

function bumpPackageVersion(promoteMajor = false) {
  if (!fs.existsSync(pkgPath)) return null;
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  const parts = String(pkg.version || "16.0.0").split(".").map((n) => parseInt(n, 10) || 0);
  while (parts.length < 3) parts.push(0);
  if (promoteMajor) {
    parts[0] += 1;
    parts[1] = 0;
    parts[2] = 0;
  } else {
    parts[2] += 1;
  }
  const nextVersion = parts.join(".");
  pkg.version = nextVersion;
  fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, "utf8");
  return nextVersion;
}

function markTaskCompleted(task, agentName, newVersion) {
  const md = fs.readFileSync(roadmapPath, "utf8");
  const updated = md.replace(
    `- [ ] **${task.id}: ${task.title}**`,
    `- [x] **${task.id}: ${task.title}**`
  );
  fs.writeFileSync(roadmapPath, updated, "utf8");

  const today = new Date().toISOString().slice(0, 10);
  const verTag = newVersion ? ` (v${newVersion})` : "";
  const entry = `| ${today} | \`${task.id}\` | ${agentName} | PASS | ${task.title}${verTag} |\n`;
  fs.appendFileSync(logPath, entry, "utf8");
  console.log(`📝 ROADMAP.md güncellendi ([x] ${task.id}), sürüm v${newVersion || "?"} ve EVOLUTION_LOG.md'ye işlendi.`);
}

function writeSummary(summaryFile, payload) {
  if (!summaryFile) return;
  fs.writeFileSync(summaryFile, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
}

function ensureRoadmapHasTasks(agentName, opts) {
  let roadmapText = fs.readFileSync(roadmapPath, "utf8");
  let pending = parsePendingTasks(roadmapText);
  if (pending.length > 0 && !opts.planOnly) {
    return pending;
  }

  if (opts.noAutoPlan) {
    console.log("ℹ️ Bekleyen görev yok ve --no-auto-plan aktif.");
    return [];
  }

  const nextEvo = findNextEvoNumber(roadmapText);
  console.log(`🧠 Sonsuz Evrim Planlayıcı devreye giriyor (EVO-${String(nextEvo).padStart(3, "0")}+ üretilecek)...`);

  if (opts.dryRun) {
    console.log("--- DRY-RUN: ROADMAP.md boş, gerçek çalıştırmada ajan 5 yeni EVO görevi üretecek ---");
    return [];
  }

  const backup = roadmapText;
  const prompt = buildPlannerPrompt(nextEvo);
  invokeAgentCli(agentName, prompt);

  roadmapText = fs.readFileSync(roadmapPath, "utf8");
  pending = parsePendingTasks(roadmapText);
  if (pending.length === 0) {
    console.error("❌ Planlayıcı geçerli '- [ ] **EVO-XXX: ...**' formatında yeni görev üretemedi. ROADMAP.md geri alınıyor.");
    fs.writeFileSync(roadmapPath, backup, "utf8");
    process.exit(1);
  }

  console.log(`✨ Sonsuz Evrim Planlayıcı ${pending.length} yeni görev üretti: ${pending.map((t) => t.id).join(", ")}`);
  return pending;
}

function main() {
  const opts = parseArgs(process.argv);
  if (!fs.existsSync(roadmapPath)) {
    console.error("HATA: ROADMAP.md bulunamadı.");
    process.exit(1);
  }

  const resolvedAgent = resolveAgent(opts.agent);
  console.log(`🔧 Seçilen Ajan: ${resolvedAgent} (istenen: ${opts.agent}) | Maks. Düzeltme: ${opts.maxRetries} | Dry-Run: ${opts.dryRun}`);

  if (!opts.dryRun && isGitRepo() && !opts.allowDirty && !isGitClean()) {
    console.error("HATA: Git çalışma dizininde kaydedilmemiş değişiklikler var. Önce commit edin veya --allow-dirty kullanın.");
    process.exit(1);
  }

  const pending = ensureRoadmapHasTasks(resolvedAgent, opts);
  if (opts.planOnly) {
    console.log("📋 --plan-only tamamlandı.");
    process.exit(0);
  }

  if (pending.length === 0) {
    console.log("🎉 ROADMAP.md içindeki tüm otonom görevler tamamlanmış!");
    process.exit(0);
  }

  const task = opts.taskId
    ? pending.find((t) => t.id === opts.taskId)
    : pending[0];

  if (!task) {
    console.error(`HATA: '${opts.taskId}' kodlu bekleyen görev bulunamadı.`);
    process.exit(1);
  }

  console.log(`🎯 Seçilen Otonom Görev: ${task.id} — ${task.title}`);

  if (opts.dryRun) {
    console.log("\n--- DRY-RUN GÖREV ÖZETİ ---");
    console.log(task.details);
    console.log(`--- DRY-RUN TAMAMLANDI (Kuyrukta toplam ${pending.length} görev var, kod değiştirilmedi) ---`);
    process.exit(0);
  }

  let feedback = "";
  let passed = false;

  for (let attempt = 0; attempt <= opts.maxRetries; attempt++) {
    console.log(`\n🚀 Deneme ${attempt + 1}/${opts.maxRetries + 1} (${task.id})`);
    const prompt = buildAgentPrompt(task, feedback);
    try {
      invokeAgentCli(resolvedAgent, prompt);
    } catch (err) {
      console.error("HATA:", err.message);
      gitRollback();
      process.exit(1);
    }

    const qa = runQaGate();
    if (qa.ok) {
      passed = true;
      break;
    }
    feedback = qa.output;
  }

  if (passed) {
    const newVersion = bumpPackageVersion(pending.length === 1);
    markTaskCompleted(task, resolvedAgent, newVersion);
    runCmd("npm", ["run", "build"], { capture: false });
    writeSummary(opts.summaryFile, {
      status: "success",
      taskId: task.id,
      title: task.title,
      agent: resolvedAgent,
      version: newVersion
    });
    console.log(`\n🏆 Otonom gelişim döngüsü tamamlandı: ${task.id} (v${newVersion})`);
    process.exit(0);
  } else {
    gitRollback();
    writeSummary(opts.summaryFile, {
      status: "failed",
      taskId: task.id,
      title: task.title,
      agent: resolvedAgent
    });
    console.error(`\n💥 ${task.id} tüm denemelerde QA Gate'i geçemedi. Proje güvenli duruma döndürüldü.`);
    process.exit(1);
  }
}

main();
