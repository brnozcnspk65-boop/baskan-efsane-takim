#!/usr/bin/env node
/**
 * scripts/run-playwright-qa.mjs
 * Sistemde Playwright kurulu Python yorumlayıcısını otomatik bularak tests/verify_all.py çalıştırır.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const qaScript = path.join(projectRoot, "tests/verify_all.py");

const candidates = [
  process.env.QA_PYTHON,
  "/opt/pyenv/shims/python",
  "python3",
  "python"
].filter(Boolean);

let chosenPython = null;
for (const py of candidates) {
  const probe = spawnSync(py, ["-c", "import playwright"], { stdio: "ignore" });
  if (probe.status === 0) {
    chosenPython = py;
    break;
  }
}

if (!chosenPython) {
  console.error("HATA: Playwright kurulu Python bulunamadı. Kurulum: pip install playwright && python3 -m playwright install chromium");
  process.exit(1);
}

const res = spawnSync(chosenPython, [qaScript], { cwd: projectRoot, stdio: "inherit" });
process.exit(res.status ?? 1);
