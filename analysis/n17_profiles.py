"""Item 6 (useful for every token): per-token flags, core profiles, downloads. No API or RPC calls.

Per token (data/derived/token_flags.parquet):
  core_id, core_size            stable core and its token count (tokens.parquet stable_core_id; no core = not linked)
  sub_core_id, family_id        sub-core (core 1 only) and family (data/derived/families.parquet)
  reserve_usd                   reported liquidity: the listing pool's reserve in USD as CoinGecko reported it at the pull
  sellable_usd                  quote-side liquidity: SOL, USDC or USDT side of the token's pools (fix round part B);
                                $0 when no such side was found (sellable_side_found false)
  stale_vol24                   the saved 24-hour volume is above zero while the 1 Dec 2026 daily candle has no volume
                                (as research/mapfix.md part A; null when the token has no daily candles)
  borrowed_name, borrowed_coin  name or symbol equals one of the top 1,000 coins with a different address (part C)
Per core (data/derived/core_profiles.parquet; report research/profiles.md):
  tokens, created_first, created_last, median_sellable_usd ($0 when none), share_sellable_under_100usd,
  share_stale_vol24 (of tokens with daily candles), share_borrowed_name, and the launch figures where tokens were read
  from the chain (data/derived/launch_cores.parquet: tokens_read, median first-minute buyers, median first-minute buy,
  share of first-minute buys under $1, badge).
Downloads (data/derived/downloads/): groups_per_token.csv and its notes; the regulars file is wallet_pools.csv.
Checks: stale and borrowed totals equal research/mapfix.md (19,196 and 4,297).
"""
import json
import pathlib
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
from q5_report import n, pc, table  # noqa: E402
import n7_facts as F  # noqa: E402

OUT = C.ROOT / "research" / "profiles.md"
DL = C.DER / "downloads"
DL.mkdir(parents=True, exist_ok=True)


def usd(x):
    return "n/a" if x is None or x != x else F.fusd(x)


def main():
    with C.Step("n17_profiles"):
        t = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "stable_core_id", "sub_core_id", "creation_time",
                                                               "reserve_usd", "quote_liquidity_usd", "vol24_usd", "borrowed_name",
                                                               "borrowed_name_match"])
        a = pd.read_parquet(C.DER / "activity.parquet", columns=["token_address", "activity_status", "vol_24h_before_pull_approx_usd"])
        fam = pd.read_parquet(C.DER / "families.parquet", columns=["core_id", "family_id"])
        lc = pd.read_parquet(C.DER / "launch_cores.parquet")
        m = t.merge(a, on="token_address", how="left").merge(fam, left_on="stable_core_id", right_on="core_id", how="left")
        has = m["activity_status"].notna() & (m["activity_status"] != "no_data")
        stale = (m["vol24_usd"] > 0) & (m["vol_24h_before_pull_approx_usd"] == 0)
        m["stale_vol24"] = stale.where(has, other=pd.NA).astype("boolean")
        m["sellable_side_found"] = m["quote_liquidity_usd"].notna()
        m["sellable_usd"] = m["quote_liquidity_usd"].fillna(0.0)
        m["borrowed_name"] = m["borrowed_name"].fillna(False).astype(bool)
        size = m.groupby("stable_core_id").size()
        m["core_size"] = m["stable_core_id"].map(size)
        flags = pd.DataFrame({
            "token_address": m["token_address"], "core_id": m["stable_core_id"].astype("Int32"), "core_size": m["core_size"].astype("Int32"),
            "sub_core_id": m["sub_core_id"].astype("Int32"), "family_id": m["family_id"].astype("Int32"),
            "reserve_usd": m["reserve_usd"], "sellable_usd": m["sellable_usd"], "sellable_side_found": m["sellable_side_found"],
            "stale_vol24": m["stale_vol24"], "borrowed_name": m["borrowed_name"],
            "borrowed_coin": m["borrowed_name_match"].where(m["borrowed_name"], other=None)})
        flags.to_parquet(C.DER / "token_flags.parquet", index=False)
        checks = {"stale_vol24_tokens": int(flags["stale_vol24"].fillna(False).sum()), "borrowed_tokens": int(flags["borrowed_name"].sum())}
        f1b = json.loads((C.DER / "f1b.json").read_text(encoding="utf-8"))["vol24_vs_dec1_candle"]["vol24_gt0_and_dec1_eq0"]
        assert checks["stale_vol24_tokens"] == f1b, (checks, f1b)
        assert checks["borrowed_tokens"] == 4297, checks
        # core profiles
        rows = []
        lcx = lc.set_index("core_id")
        ct = pd.to_datetime(m["creation_time"], utc=True)
        m["_ct"] = ct
        for c, g in m[m["stable_core_id"].notna()].groupby("stable_core_id"):
            c = int(c)
            st = g["stale_vol24"].dropna()
            r = {"core_id": c, "tokens": len(g), "created_first": g["_ct"].min().strftime("%Y-%m-%d"),
                 "created_last": g["_ct"].max().strftime("%Y-%m-%d"),
                 "median_sellable_usd": float(g["sellable_usd"].median()),
                 "share_sellable_under_100usd": float((g["sellable_usd"] < 100).mean()),
                 "tokens_with_candles": int(len(st)), "share_stale_vol24": float(st.astype(bool).mean()) if len(st) else None,
                 "share_borrowed_name": float(g["borrowed_name"].mean()),
                 "family_id": None if pd.isna(g["family_id"].iloc[0]) else int(g["family_id"].iloc[0])}
            if c in lcx.index and lcx.loc[c, "tokens_read"] > 0:
                L = lcx.loc[c]
                r.update({"tokens_read": int(L["tokens_read"]), "median_first_minute_buyers": float(L["median_first_minute_buyers"]),
                          "median_buy_usd": float(L["median_buy_usd"]) if L["median_buy_usd"] == L["median_buy_usd"] else None,
                          "share_buys_under_1usd": float(L["share_buys_under_1usd"]) if L["share_buys_under_1usd"] == L["share_buys_under_1usd"] else None,
                          "launch_badge": L["launch_badge"]})
            else:
                r.update({"tokens_read": 0, "launch_badge": "not checked"})
            rows.append(r)
        prof = pd.DataFrame(rows).sort_values(["tokens", "core_id"], ascending=[False, True])
        prof.to_parquet(C.DER / "core_profiles.parquet", index=False)
        # static copies for the site: profile pages read this at build time; downloads are served as files
        web = C.ROOT / "web" / "public" / "data"
        (web / "downloads").mkdir(parents=True, exist_ok=True)
        recs = json.loads(prof.to_json(orient="records"))
        (web / "core_profiles.json").write_text(json.dumps({"cores": recs, "tokens": int(len(flags)),
            "linked": int(flags["core_id"].notna().sum()), "stale_tokens": checks["stale_vol24_tokens"],
            "borrowed_tokens": checks["borrowed_tokens"]}, separators=(",", ":")), encoding="utf-8")
        # downloads
        g = flags[["token_address", "core_id", "core_size", "sub_core_id", "family_id"]].copy()
        g = g.merge(lc[["core_id", "launch_badge"]], on="core_id", how="left")
        g.to_csv(DL / "groups_per_token.csv", index=False)
        (DL / "groups_per_token_notes.md").write_text(NOTES.format(tokens=f"{len(g):,}", linked=f"{int(g['core_id'].notna().sum()):,}",
                                                                    cores=f"{prof.shape[0]:,}"), encoding="utf-8")
        import shutil
        for f in ("groups_per_token.csv", "groups_per_token_notes.md"):
            shutil.copyfile(DL / f, web / "downloads" / f)
        for f in ("wallet_pools.csv", "wallet_pools_dictionary.md"):
            shutil.copyfile(C.DER / f, web / "downloads" / f)
        # report
        L = ["# Core profiles and token flags", "",
             "Script: analysis/n17_profiles.py. Outputs: data/derived/token_flags.parquet, core_profiles.parquet, "
             "downloads/groups_per_token.csv. No API or RPC calls. Definitions are in the script header.", "",
             f"Tokens: {n(len(flags))}. In a stable core: {n(int(flags['core_id'].notna().sum()))}. Stale 24-hour volume flag: "
             f"{n(checks['stale_vol24_tokens'])} tokens (of {n(int(flags['stale_vol24'].notna().sum()))} with daily candles). "
             f"Borrowed-name flag: {n(checks['borrowed_tokens'])} tokens. Sellable side found: "
             f"{n(int(flags['sellable_side_found'].sum()))} tokens; {n(int((~flags['sellable_side_found']).sum()))} count as $0.", "",
             f"Cores with tokens read from the chain: {n(int((prof['tokens_read'] > 0).sum()))} of {n(len(prof))}; tokens read: "
             f"{n(int(prof['tokens_read'].sum()))}.", ""]
        L += table(["core", "tokens", "created", "median sellable", "sellable under $100", "stale 24h volume", "borrowed name",
                    "read from chain", "median first-minute buyers", "median first-minute buy", "buys under $1", "badge"],
                   [[n(r.core_id), n(r.tokens), f"{r.created_first} to {r.created_last}", usd(r.median_sellable_usd),
                     pc(r.share_sellable_under_100usd), pc(r.share_stale_vol24) if r.share_stale_vol24 == r.share_stale_vol24 else "n/a",
                     pc(r.share_borrowed_name), n(r.tokens_read),
                     F.fdec(r.median_first_minute_buyers, 1) if r.tokens_read else "", usd(r.median_buy_usd) if r.tokens_read else "",
                     pc(r.share_buys_under_1usd) if r.tokens_read and r.share_buys_under_1usd == r.share_buys_under_1usd else "",
                     r.launch_badge] for r in prof.itertuples()])
        L.append("")
        OUT.write_text("\n".join(L) + "\n", encoding="utf-8")
        print(json.dumps({**checks, "cores": len(prof), "cores_read": int((prof['tokens_read'] > 0).sum())}))


NOTES = """# Groups per token: notes

File: groups_per_token.csv ({tokens} rows, one per token). Made by analysis/n17_profiles.py from data/derived (no API
calls).

| column | meaning |
|---|---|
| token_address | Solana token (mint) address |
| core_id | the stable core (group) the token belongs to; empty when the token is in no core ({linked} of the tokens are in one of {cores} cores) |
| core_size | number of tokens in that core |
| sub_core_id | sub-core inside core 1 (empty elsewhere) |
| family_id | family of cores the core belongs to (empty when the core is in no family) |
| launch_badge | the core's launch badge: confirmed, not confirmed or not checked |

How the groups were made: two tokens are linked when at least 3 of the same wallets appear in both tokens' saved
top-trader or top-holder lists (CoinGecko, pulled 2 Dec 2026), after removing hub wallets and labelled addresses; a core
is a group of 5 or more tokens that land together in at least 8 of 10 community-detection runs.

Known limits: the sample is 50,000 Solana pools that CoinGecko's pool listing still returned on 2 Dec 2026, so tokens
with no recent trades are under-represented; wallet lists are top lists at the pull, not every wallet and not as of
launch; groups are defined by shared wallets, so wallets recurring within a group is partly built in. Past patterns,
not a prediction or a recommendation.
"""


if __name__ == "__main__":
    main()
