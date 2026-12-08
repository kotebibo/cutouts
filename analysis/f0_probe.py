"""Fix round: endpoint probes before each part (small, counted in part 'probe', 30 calls/min).

Usage: python -I analysis/f0_probe.py <name> <path> [k=v ...]
Saves the raw response to data/raw/probe/<name>.json and prints a compact structural summary (never the key).
"""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import fixapi as F  # noqa: E402


def summary(b, depth=0, maxdepth=3):
    if depth > maxdepth:
        return "..."
    if isinstance(b, dict):
        return {k: summary(v, depth + 1, maxdepth) for k, v in list(b.items())[:40]}
    if isinstance(b, list):
        return [f"list[{len(b)}]"] + ([summary(b[0], depth + 1, maxdepth)] if b else [])
    if isinstance(b, str) and len(b) > 80:
        return b[:80] + "..."
    return b


def main():
    name, path = sys.argv[1], sys.argv[2]
    params = dict(a.split("=", 1) for a in sys.argv[3:])
    cl = F.Client("probe", cap=400, rate_per_min=30)
    s, b = cl.get(path, params)
    cl.save()
    F.save_raw("probe", name, {"path": path, "params": params, "status": s, "body": b})
    print("status", s)
    print(json.dumps(summary(b), indent=1, default=str)[:3500])


if __name__ == "__main__":
    main()
