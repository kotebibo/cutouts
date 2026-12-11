"""Token names as the site shows them: masked at build time by web/scripts/build_data.py (scripts/mask-names.mjs: the
obscenity English preset plus the LDNOOBW English list), read from web/public/data/token_names/NN.json. Reports that
print token names use these, never the raw names in data/derived, so a name the site hides is hidden in reports too."""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIR = ROOT / "web" / "public" / "data" / "token_names"


def site_names():
    """{address: name as shown (masked), or the symbol when there is no name; "" when the token has neither}."""
    out = {}
    for p in sorted(DIR.glob("*.json")):
        for a, (name, sym) in json.loads(p.read_text(encoding="utf-8")).items():
            out[a] = name or sym or ""
    if not out:
        raise SystemExit("web/public/data/token_names/ is missing: run npm run build-data first (names are masked there)")
    return out
