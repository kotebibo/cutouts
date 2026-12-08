"""TEST B step 4: yfinance ES=F at 1h for 730d; do Sunday evening bars exist for each weekend
from 1 July 2026 to today?

"Sunday evening bar" = any bar whose start time is on that Sunday between 18:00 and 23:59
America/New_York. Also records whether the 18:00 bar itself exists.
Run with the venv in ../.venv (yfinance). Writes raw/es_f_1h_730d.csv and raw/b4_es_sunday.json.
"""
import datetime as dt
import json
import pathlib

import yfinance as yf

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "raw"
RAW.mkdir(exist_ok=True)
NY = "America/New_York"
START = dt.date(2026, 7, 1)


def sundays(start, end):
    d = start + dt.timedelta(days=(6 - start.weekday()) % 7)
    while d <= end:
        yield d
        d += dt.timedelta(days=7)


def main():
    today = dt.date.today()
    df = yf.download("ES=F", period="730d", interval="1h", auto_adjust=False, progress=False)
    df.to_csv(RAW / "es_f_1h_730d.csv")
    idx = df.index
    if idx.tz is None:
        idx = idx.tz_localize("UTC")
    idx = idx.tz_convert(NY)
    out = {"rows": int(len(df)),
           "first_bar_ny": str(idx.min()) if len(idx) else None,
           "last_bar_ny": str(idx.max()) if len(idx) else None,
           "weekends": []}
    for sun in sundays(START, today):
        evening = [t for t in idx if t.date() == sun and t.hour >= 18]
        out["weekends"].append({
            "sunday": sun.isoformat(),
            "evening_bars": len(evening),
            "has_18_00_bar": any(t.hour == 18 and t.minute == 0 for t in evening),
            "first_evening_bar_ny": str(min(evening)) if evening else None,
        })
    (RAW / "b4_es_sunday.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
