"""Word timings of the voiceover (faster-whisper small.en, run locally), so a number lands on screen as it is said:
public/data/vo-words.json maps each line to [[word, start, end], ...] in seconds. Also checks each line reads back as
written (the transcript is printed)."""
import json
import pathlib

from faster_whisper import WhisperModel

PROJECT = pathlib.Path(__file__).resolve().parent.parent
vo = json.loads((PROJECT / "public" / "data" / "vo.json").read_text(encoding="utf-8"))
model = WhisperModel("small.en", device="cpu", compute_type="int8")
out = {}
for key, line in vo["lines"].items():
    segs, _ = model.transcribe(str(PROJECT / "public" / line["file"]), beam_size=5, word_timestamps=True)
    words = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
    out[key] = words
    print(f"{key:8} {' '.join(w[0] for w in words)}")
(PROJECT / "public" / "data" / "vo-words.json").write_text(json.dumps(out), encoding="utf-8")
