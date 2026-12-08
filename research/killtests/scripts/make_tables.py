"""Build the B3 token x weekend table (CSV + markdown) and the B4 table from the raw results,
and scan every saved file for the API key (prints only a match count, never the key)."""
import csv
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from cg_common import ROOT, load_key  # noqa: E402

RAW = ROOT / "raw"
r = json.load(open(RAW / "b_weekend_desk_result.json", encoding="utf-8"))
b4 = json.load(open(RAW / "b4_es_sunday.json", encoding="utf-8"))
weeks = r["b3_weekends"]

with open(RAW / "b3_table.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["token", "mint"] + weeks)
    for row in r["b3_table"]:
        w.writerow([row["token"], row["mint"]] + [row[s] for s in weeks])

hdr = "| token | " + " | ".join(s[5:] for s in weeks) + " |"
sep = "|---|" + "---|" * len(weeks)
lines = [hdr, sep]
for row in r["b3_table"]:
    lines.append(f"| {row['token']} | " + " | ".join("Y" if row[s] == "yes" else "N" for s in weeks) + " |")
lines.append("| **tokens with Y** | " + " | ".join(str(r["b3_yes_per_weekend"][s]) for s in weeks) + " |")
(RAW / "b3_table.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

b4_lines = ["| Sunday | ES=F bars 18:00-23:59 NY | 18:00 bar present | tokens with Y (B3) |", "|---|---|---|---|"]
for wk in b4["weekends"]:
    b4_lines.append(f"| {wk['sunday']} | {wk['evening_bars']} | {'yes' if wk['has_18_00_bar'] else 'no'} | "
                    f"{r['b3_yes_per_weekend'].get(wk['sunday'], '-')} |")
(RAW / "b4_table.md").write_text("\n".join(b4_lines) + "\n", encoding="utf-8")

key = load_key()
hits = [str(p.relative_to(ROOT)) for p in ROOT.rglob("*")
        if p.is_file() and ".venv" not in p.parts and key.encode() in p.read_bytes()]
print("files containing the API key:", len(hits))
