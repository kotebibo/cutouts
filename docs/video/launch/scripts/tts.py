"""Voiceover for the launch video with Kokoro (kokoro-onnx, model v1.0 in full precision, voice af_heart: the voice the
Kokoro authors grade highest). One WAV per line in public/vo/, and public/data/vo.json with each line's length, which
the video's timeline is built from.

Model files (not committed; about 340 MB): kokoro-v1.0.onnx and voices-v1.0.bin, looked for in KOKORO_DIR, then in
HyperFrames' cache (~/.cache/hyperframes/tts/models and .../voices), then in tmp/tts. Source:
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0

Numbers are written out as words so they are read the way the screen shows them; each line's on-screen numbers are in
the video's scene files and come from the site's data.
"""
import json
import os
import pathlib
import sys
import wave

import numpy as np
from kokoro_onnx import Kokoro

HERE = pathlib.Path(__file__).resolve().parent
PROJECT = HERE.parent
ROOT = PROJECT.parent.parent.parent
HF = pathlib.Path.home() / ".cache" / "hyperframes" / "tts"


def find_models():
    """(model, voices): KOKORO_DIR, else HyperFrames' cache, else tmp/tts."""
    if os.environ.get("KOKORO_DIR"):
        d = pathlib.Path(os.environ["KOKORO_DIR"])
        return d / "kokoro-v1.0.onnx", d / "voices-v1.0.bin"
    if (HF / "models" / "kokoro-v1.0.onnx").exists():
        return HF / "models" / "kokoro-v1.0.onnx", HF / "voices" / "voices-v1.0.bin"
    return ROOT / "tmp" / "tts" / "kokoro-v1.0.onnx", ROOT / "tmp" / "tts" / "voices-v1.0.bin"
VOICE = os.environ.get("KOKORO_VOICE", "af_heart")
SPEED = float(os.environ.get("KOKORO_SPEED", "1.0"))

# What the voice reads: numbers as words, and Solana's token as "soul" (written "SOL", Kokoro spells it out letter
# by letter; "Sol" comes out as "sahl"). CAPTIONS is the same line as written, for the subtitles.
LINES = {
    "hook": "Fifty thousand Solana tokens. Every dot is one token, and tokens that share wallets end up side by side.",
    "title": "Same wallets. Different tokens. This is Cutouts.",
    "problem": "When a token launches, hundreds of wallets buy in its first minute. Is that new interest, "
               "or the same crowd that turns up every time? From the token's own page, you can't tell.",
    "built": "So we pulled fifty thousand long-tail Solana tokens from Coin Gecko, with the top traders and holders of each one: "
             "about a hundred and seventy-nine thousand calls in all. When three or more of the same wallets turn up on two tokens, "
             "we tie them together. That makes three point nine million ties, and a hundred and thirty-six groups.",
    "map": "Here's the map. Press play, and it fills in by creation date. Click any group to fly to it.",
    "group": "Every group has its own page: its tokens, its regulars, and who funded them.",
    "chain": "Then we went on chain. For two thousand three hundred fifty-six launches, we read every buy in the first sixty seconds "
             "straight from Solana. In forty-three groups, the same wallets come back at launch after launch. "
             "One wallet bought in the first minute of two hundred seventy-seven launches, with a median buy of forty-six cents.",
    "home": "Paste a token, and see who bought its first minute.",
    "album": "Every square is one buyer. Yellow ones are regulars: wallets seen together at other launches of the same group.",
    "scrub": "Scrub through the minute, second by second.",
    "fan": "Then see who funded them. Three hundred sixty-nine wallets bought Port in its first minute. "
           "Two hundred ninety-two of them got their first soul from the same wallet.",
    "funding": "Click it, and every number links to its evidence on chain.",
    "compare": "Mars coin: sixty-four of its eighty buyers were sent soul, by the token's creator. "
               "Goku, for contrast: three hundred ninety-five buyers, three hundred ninety-two funders.",
    "live": "And it works on any Solana token, live. This one was twelve minutes old.",
    "liveResult": "Cutouts read its first minute from the chain in seconds, and found a regular of group three.",
    "verify": "Every number on the site is recomputed from the data by one command, and it all runs from the read me.",
    "outro": "Cutouts. Same wallets, different tokens. Data provided by Coin Gecko.",
    # the square X clips: the fan scene alone, said without "then"
    "fanclip": "Three hundred sixty-nine wallets bought this token in its first minute. "
               "Two hundred ninety-two of them got their first soul from the same wallet.",
}
CAPTIONS = {
    "hook": "50,000 Solana tokens. Every dot is one token, and tokens that share wallets end up side by side.",
    "title": "Same wallets. Different tokens. This is Cutouts.",
    "problem": "When a token launches, hundreds of wallets buy in its first minute. Is that new interest, or the same crowd that turns up every time? From the token's own page, you can't tell.",
    "built": "So we pulled 50,000 long-tail Solana tokens from CoinGecko, with the top traders and holders of each one: about 179,000 calls in all. When 3 or more of the same wallets turn up on two tokens, we tie them together. That makes 3.9 million ties, and 136 groups.",
    "map": "Here's the map. Press play, and it fills in by creation date. Click any group to fly to it.",
    "group": "Every group has its own page: its tokens, its regulars, and who funded them.",
    "chain": "Then we went on chain. For 2,356 launches, we read every buy in the first 60 seconds straight from Solana. In 43 groups, the same wallets come back at launch after launch. One wallet bought in the first minute of 277 launches, with a median buy of 46 cents.",
    "home": "Paste a token, and see who bought its first minute.",
    "album": "Every square is one buyer. Yellow ones are regulars: wallets seen together at other launches of the same group.",
    "scrub": "Scrub through the minute, second by second.",
    "fan": "Then see who funded them. 369 wallets bought Port in its first minute. 292 of them got their first SOL from the same wallet.",
    "funding": "Click it, and every number links to its evidence on chain.",
    "compare": "MarsCoin: 64 of its 80 buyers were sent SOL by the token's creator. Goku, for contrast: 395 buyers, 392 funders.",
    "live": "And it works on any Solana token, live. This one was 12 minutes old.",
    "liveResult": "Cutouts read its first minute from the chain in seconds, and found a regular of group 3.",
    "verify": "Every number on the site is recomputed from the data by one command, and it all runs from the README.",
    "outro": "Cutouts. Same wallets, different tokens. Data provided by CoinGecko.",
    "fanclip": "369 wallets bought this token in its first minute. 292 of them got their first SOL from the same wallet.",
}


def main():
    model, voices = find_models()
    if not model.exists() or not voices.exists():
        sys.exit(f"Kokoro model files missing: {model}, {voices} (see this file's header)")
    print(f"[voice] model {model}")
    kokoro = Kokoro(str(model), str(voices))
    out_dir = PROJECT / "public" / "vo"
    out_dir.mkdir(parents=True, exist_ok=True)
    meta = {"voice": VOICE, "speed": SPEED, "model": "kokoro-v1.0 (fp32)", "lines": {}}
    for key, text in LINES.items():
        samples, rate = kokoro.create(text, voice=VOICE, speed=SPEED, lang="en-us")
        audio = np.asarray(samples, dtype=np.float32)
        # trim silence at both ends (below -50 dB), keep 40 ms either side, normalise peaks to -1 dBFS
        loud = np.where(np.abs(audio) > 10 ** (-50 / 20))[0]
        if loud.size:
            pad = int(0.04 * rate)
            audio = audio[max(0, loud[0] - pad): loud[-1] + pad]
        peak = float(np.max(np.abs(audio))) or 1.0
        audio = audio * (10 ** (-1 / 20) / peak)
        pcm = (np.clip(audio, -1, 1) * 32767).astype("<i2")
        path = out_dir / f"{key}.wav"
        with wave.open(str(path), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(rate)
            w.writeframes(pcm.tobytes())
        meta["lines"][key] = {"file": f"vo/{key}.wav", "seconds": round(len(pcm) / rate, 3), "text": text, "caption": CAPTIONS[key]}
        print(f"[voice] {key}: {len(pcm) / rate:.2f} s")
    (PROJECT / "public" / "data" / "vo.json").write_text(json.dumps(meta, indent=1), encoding="utf-8")
    print(f"[voice] total {sum(v['seconds'] for v in meta['lines'].values()):.1f} s of speech, voice {VOICE}")


if __name__ == "__main__":
    main()
