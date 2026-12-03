"""Original hype trap beat, synthesized from scratch (no samples, no copyright).

Usage:
  python3 tools/beat.py OUT.wav --length 36 --drop 11.2 --riser 23.0 --drop2 25.05 [--seed 1] [--key A]

  --drop    time the full beat kicks in (before it: pad + light hats only)
  --riser   time drums cut out and a riser builds
  --drop2   time of the big second drop (impact hit)
"""
import argparse

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
NOTE = {'C': -9, 'C#': -8, 'D': -7, 'D#': -6, 'E': -5, 'F': -4, 'F#': -3, 'G': -2, 'G#': -1, 'A': 0, 'A#': 1, 'B': 2}


def hz(semitones_from_a4):
    return 440.0 * 2 ** (semitones_from_a4 / 12)


def env(n, attack=0.005, decay=0.2):
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-t / decay)


def lp(x, cutoff, order=2):
    return sosfilt(butter(order, cutoff, 'low', fs=SR, output='sos'), x)


def hp(x, cutoff, order=2):
    return sosfilt(butter(order, cutoff, 'high', fs=SR, output='sos'), x)


def add(buf, sig, t):
    i = int(t * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i]


def kick():
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t / 0.035)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.28) * 1.0


def clap(rng):
    n = int(0.25 * SR)
    out = np.zeros(n)
    for k, off in enumerate([0, 0.011, 0.022]):
        burst = rng.standard_normal(n) * env(n, 0.001, 0.012 if k < 2 else 0.12)
        out[int(off * SR):] += burst[: n - int(off * SR)]
    return hp(lp(out, 6000), 900) * 0.55


def hat(rng, length=0.04):
    n = int(length * SR)
    return hp(rng.standard_normal(n), 7500, 4) * env(n, 0.001, length / 3) * 0.22


def bass808(freq, length=0.9):
    n = int(length * SR)
    t = np.arange(n) / SR
    f = freq * (1 + 0.6 * np.exp(-t / 0.02))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return np.tanh(2.2 * s) * env(n, 0.003, length / 2.2) * 0.55


def saw_chord(freqs, length, rng):
    n = int(length * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.0, 0.12):
            ff = f * 2 ** (det / 12)
            out += 2 * ((t * ff + rng.random()) % 1) - 1
    a = np.clip(t / 0.25, 0, 1) * np.clip((length - t) / 0.4, 0, 1)
    return lp(out / (len(freqs) * 3), 1800) * a * 0.35


def pluck(freq, length=0.22):
    n = int(length * SR)
    t = np.arange(n) / SR
    s = np.sign(np.sin(2 * np.pi * freq * t)) * 0.5 + np.sin(2 * np.pi * freq * 2 * t) * 0.3
    return lp(s, 3500) * env(n, 0.002, 0.09) * 0.18


def riser(rng, length):
    n = int(length * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    sweep = np.sin(2 * np.pi * np.cumsum(200 + 1800 * (t / length) ** 2) / SR)
    out = hp(noise, 1500) * 0.5 + sweep * 0.25
    return out * (t / length) ** 2 * 0.6


def impact(rng):
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(38 + 80 * np.exp(-t / 0.08)) / SR) * np.exp(-t / 0.6)
    crash = hp(rng.standard_normal(n), 3000) * np.exp(-t / 0.5) * 0.35
    return np.tanh(boom * 1.6) * 0.9 + crash


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out')
    ap.add_argument('--length', type=float, default=36)
    ap.add_argument('--drop', type=float, default=8)
    ap.add_argument('--riser', type=float, default=-1)
    ap.add_argument('--drop2', type=float, default=-1)
    ap.add_argument('--bpm', type=float, default=140)
    ap.add_argument('--key', default='A')
    ap.add_argument('--seed', type=int, default=1)
    a = ap.parse_args()
    rng = np.random.default_rng(a.seed)

    beat = 60 / a.bpm
    bar = beat * 4
    root = NOTE[a.key]
    # minor progression i - VI - III - VII, 2 bars each
    prog = [(0, [0, 3, 7]), (-4, [0, 4, 7]), (3, [0, 4, 7]), (-2, [0, 4, 7])]
    L = int(a.length * SR)
    drums = np.zeros(L); bass = np.zeros(L); music = np.zeros(L); fx = np.zeros(L)
    K, C = kick(), clap(rng)

    def drums_on(t):
        if t < a.drop:
            return False
        if a.riser > 0 and a.riser <= t < a.drop2:
            return False
        return True

    nbars = int(a.length / bar) + 1
    for b in range(nbars):
        t0 = b * bar
        deg, chord = prog[(b // 2) % 4]
        r = root + deg
        # pad + arp always (quieter before drop)
        pad_gain = 0.55 if t0 < a.drop else 1.0
        if b % 2 == 0:
            freqs = [hz(r - 12 + c) for c in chord] + [hz(r)]
            add(music, saw_chord(freqs, bar * 2, rng) * pad_gain, t0)
        for s in range(8):
            t = t0 + s * beat / 2
            note = r + [0, 7, 12, 7, 3, 7, 12, 15][s] if chord[1] == 3 else r + [0, 7, 12, 7, 4, 7, 12, 16][s]
            if t >= a.drop - bar and not (a.riser > 0 and a.riser <= t < a.drop2):
                add(music, pluck(hz(note)), t)
        # hats (light before drop)
        for s in range(8):
            t = t0 + s * beat / 2
            if t < a.drop:
                if s % 2 == 0:
                    add(drums, hat(rng) * 0.6, t)
            elif drums_on(t):
                add(drums, hat(rng), t)
                if b % 2 == 1 and s >= 6:  # 16th rolls
                    add(drums, hat(rng, 0.025) * 0.8, t + beat / 4)
        # kick / clap / 808 (half-time trap pattern)
        for pos in (0, 1.5, 2.75):
            t = t0 + pos * beat
            if drums_on(t):
                add(drums, K, t)
                add(bass, bass808(hz(r - 24), 0.8 if pos == 0 else 0.5), t)
        t = t0 + 2 * beat
        if drums_on(t):
            add(drums, C, t)

    if a.riser > 0 and a.drop2 > a.riser:
        add(fx, riser(rng, a.drop2 - a.riser), a.riser)
        add(fx, impact(rng), a.drop2)
    if a.drop > 0.5:
        add(fx, impact(rng) * 0.7, a.drop)

    mix = drums * 0.9 + bass * 0.9 + music * 0.8 + fx * 0.8
    mix = hp(mix, 30)
    fade = int(1.5 * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)
    mix = np.tanh(mix * 1.2) / np.tanh(1.2)
    mix /= max(1e-6, np.abs(mix).max()) / 0.89
    import soundfile as sf
    sf.write(a.out, np.stack([mix, mix], axis=1), SR)
    print(f'wrote {a.out} ({a.length}s)')


if __name__ == '__main__':
    main()
