#!/usr/bin/env node
/**
 * scripts/auto-evolve.mjs
 * Başkan: Efsane Takım — Otonom Kod Geliştirme Döngüsü
 *
 * Kullanım:
 *   node scripts/auto-evolve.mjs --dry-run
 *   node scripts/auto-evolve.mjs --agent=claude
 *   node scripts/auto-evolve.mjs --agent=codex --task=EVO-001
 *   node scripts/auto-evolve.mjs --agent=gemini --max-retries=2
 *
 * Çalışma Akışı:
 *   1. ROADMAP.md dosyasından ilk işaretlenmemiş (- [ ]) görevi (veya --task=ID) seçer.
 *   2. AGENTS.md kuralları + görev spesifikasyonu ile seçilen AI CLI ajanını çalıştırır.
 *   3. `npm test` (syntax check + build + headless balance + Playwright 10/10 QA Gate) çalıştırır.
 *   4. QA başarısız olursa hata çıktısını ajana geri besleyerek self-heal dener (--max-retries).
 *   5. Tüm denemeler başarısız olursa git çalışma dizinini güvenle geri alır (rollback).
 *   6. QA geçerse ROADMAP.md maddesini [x] yapar ve EVOLUTION_LOG.md'ye kayıt düşer.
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

function parseArgs(argv) {
  const opts = {
    agent: "claude",
    dryRun: false,
    taskId: null,
    maxRetries: 2,
    allowDirty: false
  };
  for (const arg of argv.slice(2)) {
    if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--allow-dirty") opts.allowDirty = true;
    else if (arg.startsWith("--agent=")) opts.agent = arg.split("=")[1].toLowerCase();
    else if (arg.startsWith("--task=")) opts.taskId = arg.split("=")[1].toUpperCase();
    else if (arg.startsWith("--max-retries=")) opts.maxRetries = Math.max(0, parseInt(arg.split("=")[1], 10) || 0);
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

function runCmd(cmd, args, extraOpts = {}) {
  return spawnSync(cmd, args, {
    cwd: projectRoot,
    encoding: "utf8",
    stdio: extraOpts.capture ? "pipe" : "inherit",
    ...extraOpts
  });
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
  console.log("⚠️ QA Gate başarısız — değişiklikler git rollback ile geri alınıyor...");
  runCmd("git", ["checkout", "--", "."], { capture: false });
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
    "- Değişiklik sonrası kod `npm test` (syntax + build + balance + Playwright QA) kapısından sıfır hatayla geçmeli.",
    failureFeedback ? `\n=== ÖNCEKİ QA HATASI (BUNU DÜZELT) ===\n${failureFeedback.slice(-2500)}` : "",
    "",
    "=== AGENTS.md ÖZETİ ===",
    agentsRules
  ].join("\n");
}

function invokeAgentCli(agentName, prompt) {
  const runners = {
    claude: { cmd: "claude", args: ["-p", prompt, "--allowedTools", "Edit,Write,Read,Bash"] },
    codex: { cmd: "codex", args: ["exec", prompt] },
    gemini: { cmd: "gemini", args: ["-p", prompt] }
  };
  const cfg = runners[agentName];
  if (!cfg) {
    throw new Error(`Desteklenmeyen ajan: '${agentName}'. Kullanılabilir: claude, codex, gemini`);
  }
  const which = spawnSync("which", [cfg.cmd], { encoding: "utf8" });
  if (which.status !== 0) {
    throw new Error(`'${cfg.cmd}' CLI sistemde bulunamadı. Kurup tekrar deneyin veya --agent=claude|codex|gemini seçin.`);
  }
  console.log(`🤖 Ajan başlatılıyor: ${cfg.cmd} ...`);
  const res = spawnSync(cfg.cmd, cfg.args, { cwd: projectRoot, encoding: "utf8", stdio: "inherit" });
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
  console.error("❌ QA Gate HATASI:\n", combined.slice(-2000));
  return { ok: false, output: combined };
}

function markTaskCompleted(task, agentName) {
  const md = fs.readFileSync(roadmapPath, "utf8");
  const updated = md.replace(
    `- [ ] **${task.id}: ${task.title}**`,
    `- [x] **${task.id}: ${task.title}**`
  );
  fs.writeFileSync(roadmapPath, updated, "utf8");

  const today = new Date().toISOString().slice(0, 10);
  const entry = `| ${today} | \`${task.id}\` | ${agentName} | PASS | ${task.title} |\n`;
  fs.appendFileSync(logPath, entry, "utf8");
  console.log(`📝 ROADMAP.md güncellendi ([x] ${task.id}) ve EVOLUTION_LOG.md'ye işlendi.`);
}

function main() {
  const opts = parseArgs(process.argv);
  if (!fs.existsSync(roadmapPath)) {
    console.error("HATA: ROADMAP.md bulunamadı.");
    process.exit(1);
  }

  const roadmapText = fs.readFileSync(roadmapPath, "utf8");
  const pending = parsePendingTasks(roadmapText);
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
  console.log(`🔧 Ajan: ${opts.agent} | Maks. Düzeltme Denemesi: ${opts.maxRetries} | Dry-Run: ${opts.dryRun}`);

  if (opts.dryRun) {
    console.log("\n--- DRY-RUN GÖREV ÖZETİ ---");
    console.log(task.details);
    console.log("--- DRY-RUN TAMAMLANDI (Kod değiştirilmedi) ---");
    process.exit(0);
  }

  if (isGitRepo() && !opts.allowDirty && !isGitClean()) {
    console.error("HATA: Git çalışma dizininde kaydedilmemiş değişiklikler var. Önce commit edin veya --allow-dirty kullanın.");
    process.exit(1);
  }

  let feedback = "";
  let passed = false;

  for (let attempt = 0; attempt <= opts.maxRetries; attempt++) {
    console.log(`\n🚀 Deneme ${attempt + 1}/${opts.maxRetries + 1} (${task.id})`);
    const prompt = buildAgentPrompt(task, feedback);
    try {
      invokeAgentCli(opts.agent, prompt);
    } catch (err) {
      console.error("HATA:", err.message);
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
    markTaskCompleted(task, opts.agent);
    console.log(`\n🏆 Otonom gelişim döngüsü tamamlandı: ${task.id}`);
    process.exit(0);
  } else {
    gitRollback();
    console.error(`\n💥 ${task.id} tüm denemelerde QA Gate'i geçemedi. Proje güvenli duruma döndürüldü.`);
    process.exit(1);
  }
}

main();
