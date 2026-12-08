"""Key scan: fails when the CoinGecko key or the Solana RPC URL (or its api-key value) appears in the given files.

Usage:
  python -I analysis/keyscan.py --staged        files staged for commit (used by the git pre-commit hook)
  python -I analysis/keyscan.py PATH [PATH...]  files or folders (node_modules, .venv, .git and data/raw skipped)
Prints counts only, never the secrets or the matching lines. Exit code 1 on any hit.
"""
import os
import pathlib
import subprocess
import sys
import urllib.parse

ROOT = pathlib.Path(__file__).resolve().parents[1]
SKIP = {"node_modules", ".venv", ".git", ".next", "raw"}


def needles():
    env = {}
    p = ROOT / ".env.local"
    if p.exists():
        for line in p.read_text(encoding="utf-8").splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                k, v = line.split("=", 1)
                env[k.strip()] = v.strip().strip('"').strip("'")
    out = []
    if env.get("COINGECKO_API_KEY"):
        out.append(env["COINGECKO_API_KEY"].encode())
    u = env.get("SOLANA_RPC_URL", "")
    if u:
        out.append(u.encode())
        for vs in urllib.parse.parse_qs(urllib.parse.urlparse(u).query).values():
            out += [v.encode() for v in vs if len(v) >= 8]
    return out


def files(args):
    if args == ["--staged"]:
        r = subprocess.run(["git", "diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"], cwd=ROOT,
                           capture_output=True, check=True)
        for name in r.stdout.decode("utf-8", "replace").split("\0"):
            if name:
                yield ROOT / name
        return
    for a in args:
        a = pathlib.Path(a)
        if a.is_file():
            yield a
            continue
        for dp, dn, fn in os.walk(a):
            dn[:] = [d for d in dn if d not in SKIP]
            for f in fn:
                yield pathlib.Path(dp) / f


def main():
    nd = needles()
    if not nd:
        print("keyscan: no secrets found in .env.local to scan for")
        return 0
    n = hits = 0
    for p in files(sys.argv[1:] or ["--staged"]):
        try:
            if p.stat().st_size > 300_000_000:
                continue
            b = p.read_bytes()
        except OSError:
            continue
        n += 1
        if any(x in b for x in nd):
            hits += 1
    print(f"keyscan: {n} files scanned, {hits} with a secret")
    return 1 if hits else 0


if __name__ == "__main__":
    sys.exit(main())
