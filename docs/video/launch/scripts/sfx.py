"""Sound effects for the launch video, synthesized with numpy (no samples, nothing to license). 48 kHz WAV in
public/sfx/: whoosh (scene changes), click (mouse), key1..key4 (typing), pop (a sticker pressed in), chime (a number
lands), riser (the opening build). Peaks at -3 dBFS; the video sets each one's level.
"""
import pathlib
import wave

import numpy as np

RATE = 48000
OUT = pathlib.Path(__file__).resolve().parent.parent / "public" / "sfx"
rng = np.random.default_rng(7)


def t_axis(seconds):
    return np.arange(int(seconds * RATE)) / RATE


def one_pole_lowpass(x, cutoff):
    """Lowpass with a cutoff (Hz) that may change per sample."""
    cutoff = np.broadcast_to(np.asarray(cutoff, dtype=np.float64), x.shape)
    a = np.exp(-2 * np.pi * cutoff / RATE)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def highpass(x, cutoff):
    return x - one_pole_lowpass(x, cutoff)


def save(name, mono, stereo_pan=None):
    peak = np.max(np.abs(mono)) or 1.0
    mono = mono / peak * 10 ** (-3 / 20)
    if stereo_pan is None:
        left = right = mono
    else:  # pan from -1 (left) to 1 (right), one value per sample
        p = (np.asarray(stereo_pan) + 1) / 2
        left, right = mono * np.cos(p * np.pi / 2), mono * np.sin(p * np.pi / 2)
    pcm = (np.stack([left, right], axis=1) * 32767).astype("<i2")
    OUT.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(pcm.tobytes())
    print(f"[sfx] {name}: {len(mono) / RATE:.2f} s")


def whoosh():
    t = t_axis(0.62)
    n = rng.standard_normal(len(t))
    f = t / t[-1]
    cutoff = 300 + 4200 * np.sin(np.pi * np.clip(f * 1.1, 0, 1)) ** 2  # the band opens and closes
    x = highpass(one_pole_lowpass(n, cutoff), 180)
    env = np.sin(np.pi * np.clip(f, 0, 1)) ** 1.6 * np.exp(-1.2 * f)
    save("whoosh", x * env, stereo_pan=-0.6 + 1.2 * f)


def click():
    t = t_axis(0.06)
    burst = highpass(rng.standard_normal(len(t)), 1500) * np.exp(-t / 0.0025)
    body = np.sin(2 * np.pi * 2200 * t) * np.exp(-t / 0.008) * 0.5
    thump = np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.012) * 0.6
    save("click", burst + body + thump)


def keys():
    for i, pitch in enumerate([2600, 3100, 2300, 2850], 1):
        t = t_axis(0.045)
        tick = highpass(rng.standard_normal(len(t)), pitch) * np.exp(-t / 0.004)
        knock = np.sin(2 * np.pi * (pitch / 9) * t) * np.exp(-t / 0.006) * 0.35
        save(f"key{i}", tick + knock)


def pop():
    t = t_axis(0.22)
    freq = 160 * np.exp(-t / 0.05) + 70  # pitch drops
    phase = 2 * np.pi * np.cumsum(freq) / RATE
    tone = np.sin(phase) * np.exp(-t / 0.06)
    snap = highpass(rng.standard_normal(len(t)), 2500) * np.exp(-t / 0.004) * 0.5
    save("pop", tone + snap)


def chime():
    t = t_axis(1.6)
    env = (1 - np.exp(-t / 0.004)) * np.exp(-t / 0.45)
    tone = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in [(1318.5, 1.0, 0.6), (1975.5, 0.45, 0.35), (2637.0, 0.2, 0.2), (659.3, 0.3, 0.8)])
    save("chime", tone * env)


def riser():
    t = t_axis(1.4)
    f = t / t[-1]
    noise = highpass(one_pole_lowpass(rng.standard_normal(len(t)), 400 + 6000 * f ** 2), 200)
    sweep_hz = 180 + 620 * f ** 2
    sweep = np.sin(2 * np.pi * np.cumsum(sweep_hz) / RATE) * 0.35
    env = f ** 2.2
    save("riser", (noise * 0.7 + sweep) * env)


if __name__ == "__main__":
    whoosh()
    click()
    keys()
    pop()
    chime()
    riser()
