// Numbers audit: runs analysis/n8_verify.py with a Python that has pandas + pyarrow (same search as build-data.mjs).
// Fails (exit 1) when a number on the site does not recompute from data/derived. Details: research/numbers-audit.md.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..", "..");
const candidates = [
  process.env.PYTHON,
  join(root, "analysis", ".venv", "Scripts", "python.exe"),
  join(root, "analysis", ".venv", "bin", "python"),
  "python3",
  "python",
].filter(Boolean);
const script = join(root, "analysis", "n8_verify.py");
for (const py of candidates) {
  const isPath = py.includes("/") || py.includes("\\");
  if (isPath && !existsSync(py)) continue;
  const probe = spawnSync(py, ["-I", "-c", "import pyarrow, numpy, pandas"], { stdio: "ignore" });
  if (probe.status !== 0) continue;
  const run = spawnSync(py, ["-I", script], { stdio: "inherit", cwd: root });
  process.exit(run.status ?? 1);
}
console.error("[verify] no Python with pandas + pyarrow + numpy found. Set PYTHON=/path/to/python.");
process.exit(1);
