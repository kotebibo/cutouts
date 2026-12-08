"""Night run, final recompute (no CoinGecko calls; RPC only in n13 and n10 for wallets not yet cached).

Order: creator fix -> per-core launch findings and pools -> families -> bot check -> findings report -> lookup index
and examples -> fact registry -> drafts -> site data -> site build -> numbers audit. Stops at the first failing step.
Usage: python -I analysis/night_final.py [--skip-rpc]   (--skip-rpc leaves out n13 and n10)
"""
import pathlib
import subprocess
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parents[1]
PY = sys.executable
NPM = "npm.cmd" if sys.platform.startswith("win") else "npm"


def run(label, cmd, cwd=ROOT):
    t = time.monotonic()
    print(f"== {label}: {' '.join(str(c) for c in cmd)}", flush=True)
    r = subprocess.run(cmd, cwd=cwd)
    print(f"== {label}: exit {r.returncode} in {time.monotonic() - t:.0f} s", flush=True)
    if r.returncode != 0:
        sys.exit(r.returncode)


def main():
    a = ROOT / "analysis"
    rpc = "--skip-rpc" not in sys.argv
    if rpc:
        run("creator fix", [PY, "-I", a / "n13_creator_fix.py"])
    run("launch findings and pools", [PY, "-I", a / "n2_launch_cores.py"])
    run("families", [PY, "-I", a / "n3_families.py"])
    if rpc:
        run("bot check", [PY, "-I", a / "n10_bots.py"])
    if rpc:
        run("held-out pool check", [PY, "-I", a / "n14_holdout.py"])
    run("findings report", [PY, "-I", a / "n4_report.py"])
    run("lookup index", [PY, "-I", a / "lookup_index.py"])
    run("lookup examples", [PY, "-I", a / "lookup_examples.py"])
    run("facts", [PY, "-I", a / "n7_facts.py"])
    run("drafts", [PY, "-I", a / "n11_drafts.py"])
    run("site data", [NPM, "run", "build-data"], cwd=ROOT / "web")
    run("site build", [NPM, "run", "build"], cwd=ROOT / "web")
    run("numbers audit", [NPM, "run", "verify"], cwd=ROOT / "web")


if __name__ == "__main__":
    main()
