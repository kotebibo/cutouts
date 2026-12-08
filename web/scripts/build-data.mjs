// Runs scripts/build_data.py with a Python that has pandas + pyarrow.
// Python is taken from $PYTHON, else ../analysis/.venv, else python3 / python on PATH.
// Extra arguments are passed through (e.g. --derived DIR --out DIR).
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

const script = join(here, "build_data.py");
for (const py of candidates) {
  const isPath = py.includes("/") || py.includes("\\");
  if (isPath && !existsSync(py)) continue;
  const probe = spawnSync(py, ["-I", "-c", "import pyarrow, numpy"], { stdio: "ignore" });
  if (probe.status !== 0) continue;
  console.log(`[build-data] python: ${py}`);
  const run = spawnSync(py, ["-I", script, ...process.argv.slice(2)], { stdio: "inherit" });
  process.exit(run.status ?? 1);
}
console.error("[build-data] no Python with pyarrow + numpy found. Set PYTHON=/path/to/python.");
process.exit(1);
