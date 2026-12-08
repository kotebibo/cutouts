"""Proof round, task 4 facts for the report: counts behind the site's age filter, recomputed from the data, plus the
dataset wording as the site ships it (web/lib/dataset.ts). Writes data/derived/proof4_site.json. No API calls."""
import pathlib
import re
import sys

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[1]
CUTOFF = pd.Timestamp("2026-11-02", tz="UTC")   # web/lib/age.ts: 30 days or less at the pull (2 Dec 2026)


def main():
    src = (ROOT / "web" / "lib" / "dataset.ts").read_text(encoding="utf-8")
    desc = re.search(r'DATASET_DESC\s*=\s*"([^"]+)"', src).group(1)
    caveat = re.search(r'DATASET_CAVEAT\s*=\s*"([^"]+)"', src).group(1)
    t = pd.read_parquet(C.DER / "tokens.parquet", columns=["linked", "stable_core_id", "creation_time"])
    v = pd.to_datetime(t["creation_time"], utc=True) >= CUTOFF
    cores = pd.read_parquet(C.DER / "cores.parquet", columns=["core_id", "tokens", "merged_into"])
    live = cores[cores["merged_into"].isna()].copy()
    live["in_view"] = live["core_id"].map(t[v].groupby("stable_core_id").size()).fillna(0).astype(int)
    z = live[live["in_view"] == 0]
    out = {
        "desc": desc, "caveat": caveat,
        "tokens_all": int(len(t)), "tokens_30d": int(v.sum()),
        "linked_all": int(t["linked"].sum()), "linked_30d": int((t["linked"] & v).sum()),
        "unlinked_all": int((~t["linked"]).sum()), "unlinked_30d": int((~t["linked"] & v).sum()),
        "cores": int(len(live)), "cores_zero_30d": int(len(z)), "cores_zero_30d_tokens": int(z["tokens"].sum()),
        "cores_zero_30d_ids": sorted(int(x) for x in z["core_id"]),
        "decisions": [
            "One wording constant in web/lib/dataset.ts with \"50,000\" written in, over repeating the text or counting "
            "rows live: one place to change it, and it matches the brief's wording; the README copies it.",
            "The 30-day filter is built in the browser from creation_time (already in points.bin), with the cutoff "
            "2026-11-02 00:00 UTC fixed in code, over a new build column or setting; tokens without a creation time would "
            "count as outside the view (0 such tokens).",
            "Search shows matches in view plus a line giving the number of older matches with a \"Show all ages\" link, over "
            "hiding older matches: a pasted older address would otherwise read as not in the dataset.",
            "Selecting any token older than 30 days switches to all ages, over doing this for URL links only.",
            "Colours and legend order stay based on all ages and only counts change, over re-ranking for the 30-day view: "
            "colours do not jump on toggle; some top-8 legend rows can show 0.",
            "share_older and share_older_1usd are dropped in the build plus a browser guard, over a browser guard only: the "
            "values never reach the browser (the manifest still lists the source file's column names, without values).",
            "The related-cores note shows only when the data has the shuffle columns, over always: with older data the "
            "note would be false.",
            "The chance figure from task 2 (20.2 pairs per shuffle) is not on the page, as it is not in the site data.",
            "The sidebar scrolls and the core list keeps at least 260 px, over shortening the required text: the new header "
            "text and age section left about two rows of the core list at a 900 px window height."],
        "problems": [
            f"With the default 30-day view, {len(z)} of {len(live)} cores have no tokens on the map ({int(z['tokens'].sum()):,} "
            "tokens), cores 3 and 5 among them; they stay in the core list and legend with \"0 in view\".",
            "Not tested: phone-width layout, the dev server, the older related-cores file rendered end to end (its parser "
            "was tested), and hover or click on points hidden by the filter.",
            "Found while editing: the earlier label filter contained literal backspace characters and dropped only "
            "\"still trading\"; it now drops \"still trading\" and \"traded\" as well."]}
    C.save_json("proof4_site.json", out)
    print({k: v for k, v in out.items() if k not in ("decisions", "problems", "desc", "caveat")})


if __name__ == "__main__":
    main()
