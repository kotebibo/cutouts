"""TEST A step 1: try to fetch Pump.fun callouts without login.

Endpoints come from github.com/BankkRoll/pumpfun-apis captures/2026-06-17:
  GET https://advanced-api-v2.pump.fun/callout/leaderboard?limit=
  GET https://advanced-api-v2.pump.fun/callout/list/{listId}?limit=&sortBy=&sortOrder=
  GET https://advanced-api-v2.pump.fun/callout/top/{topId}?limit=&sortBy=&sortOrder=
The docs do not say what listId/topId are; this script tries a leaderboard userId for both (a guess).

Rules: no auth header, at least 1.1 s between requests, stop at the first 401/403/429 or
HTML/challenge response. Raw responses are saved to raw/pumpfun/.
"""
import json
import pathlib
import sys
import time

import requests

# Documented host first; then the other API hosts listed under "servers" in the same captured spec.
HOSTS = ["https://advanced-api-v2.pump.fun", "https://frontend-api-v3.pump.fun", "https://advanced-indexer.pump.fun"]
BASE = HOSTS[0]
OUT = pathlib.Path(__file__).resolve().parent.parent / "raw" / "pumpfun"
OUT.mkdir(parents=True, exist_ok=True)
HEADERS = {"Accept": "application/json", "User-Agent": "Mozilla/5.0"}
MIN_GAP = 1.1
_last = [0.0]
log = []


class Blocked(Exception):
    pass


def get(name, path, params, base=None):
    wait = MIN_GAP - (time.time() - _last[0])
    if wait > 0:
        time.sleep(wait)
    url = (base or BASE) + path
    _last[0] = time.time()
    try:
        r = requests.get(url, params=params, headers=HEADERS, timeout=30)
    except requests.RequestException as e:
        log.append({"name": name, "url": url, "params": params, "error": repr(e)})
        raise Blocked(f"network error: {e!r}")
    ctype = r.headers.get("content-type", "")
    entry = {"name": name, "url": r.url, "status": r.status_code, "content_type": ctype,
             "bytes": len(r.content),
             "ratelimit": {k: v for k, v in r.headers.items() if k.lower().startswith("x-ratelimit")}}
    log.append(entry)
    (OUT / f"{name}.body").write_bytes(r.content)
    if r.status_code in (401, 403, 429):
        raise Blocked(f"{name}: HTTP {r.status_code}")
    if "json" not in ctype:
        raise Blocked(f"{name}: non-JSON response ({ctype}), treated as block")
    if r.status_code != 200:
        return None
    return r.json()


def main():
    callouts = []
    stopped = None
    try:
        global BASE
        lb = None
        for h in HOSTS:
            tag = h.split("//")[1].split(".")[0]
            lb = get(f"leaderboard_limit100_{tag}", "/callout/leaderboard", {"limit": "100"}, base=h)
            if isinstance(lb, dict) and lb.get("callouts") is not None:
                BASE = h
                break
        users = (lb or {}).get("callouts", []) if isinstance(lb, dict) else []
        for u in users:
            for c in u.get("topCallouts", []) or []:
                c = dict(c)
                c["_source"] = "leaderboard.topCallouts"
                c["_primaryWallet"] = u.get("primaryWallet")
                c["_wallets"] = u.get("wallets")
                callouts.append(c)
        # Guess: listId/topId = a caller's userId. Try the first 2 leaderboard users.
        for i, u in enumerate(users[:2]):
            uid = u.get("userId")
            if not uid:
                continue
            for kind in ("list", "top"):
                data = get(f"{kind}_{i}", f"/callout/{kind}/{uid}",
                           {"limit": "100", "sortBy": "createdAt", "sortOrder": "desc"})
                for c in (data or {}).get("callouts", []) if isinstance(data, dict) else []:
                    c = dict(c)
                    c["_source"] = f"callout/{kind}/{{userId}}"
                    c["_primaryWallet"] = u.get("primaryWallet")
                    c["_wallets"] = u.get("wallets")
                    callouts.append(c)
    except Blocked as e:
        stopped = str(e)

    (OUT / "callouts_collected.json").write_text(json.dumps(callouts, indent=1), encoding="utf-8")
    (OUT / "request_log.json").write_text(json.dumps({"stopped": stopped, "requests": log}, indent=1),
                                          encoding="utf-8")
    print(json.dumps({"stopped": stopped, "requests": log}, indent=1))
    print("callouts collected (incl. duplicates):", len(callouts))


if __name__ == "__main__":
    sys.exit(main())
