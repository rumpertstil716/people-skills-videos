"""Synthesize the sound effects used by the videos into public/sfx/ (original, no copyright).
Usage: python3 tools/sfx.py public/sfx"""
import os
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

SR = 44100
rng = np.random.default_rng(7)


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)


def t_(sec):
    return np.arange(int(sec * SR)) / SR


def whoosh():
    t = t_(0.45)
    n = rng.standard_normal(len(t))
    centre = 400 + 3000 * np.sin(np.pi * t / t[-1])
    out = np.zeros_like(n)
    for i in range(0, len(t), 512):
        c = centre[i]
        out[i:i + 512] = bp(n[i:i + 512], max(100, c * 0.6), min(15000, c * 1.6))
    return out * np.sin(np.pi * t / t[-1]) ** 2 * 0.8


def hit():
    t = t_(0.6)
    boom = np.sin(2 * np.pi * np.cumsum(50 + 120 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.18)
    snap = bp(rng.standard_normal(len(t)), 1500, 8000) * np.exp(-t / 0.04) * 0.5
    return np.tanh(1.8 * boom) + snap


def levelup():
    out = np.zeros(int(1.1 * SR))
    for k, f in enumerate([523.25, 659.25, 783.99, 1046.5, 1318.5]):
        t = t_(0.5)
        tone = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t / 0.18)
        i = int(k * 0.07 * SR)
        out[i:i + len(tone)] += tone * 0.35
    sparkle = bp(rng.standard_normal(len(out)), 6000, 14000) * np.exp(-np.arange(len(out)) / SR / 0.35) * 0.15
    return out + sparkle


def pop():
    t = t_(0.12)
    return np.sin(2 * np.pi * np.cumsum(900 - 500 * t / t[-1]) / SR) * np.exp(-t / 0.03) * 0.6


def xp():
    out = np.zeros(int(0.35 * SR))
    for k, f in enumerate([880, 1318.5]):
        t = t_(0.2)
        tone = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.07) * 0.4
        i = int(k * 0.08 * SR)
        out[i:i + len(tone)] += tone
    return out


if __name__ == '__main__':
    d = sys.argv[1] if len(sys.argv) > 1 else 'public/sfx'
    os.makedirs(d, exist_ok=True)
    for name, fn in [('whoosh', whoosh), ('hit', hit), ('levelup', levelup), ('pop', pop), ('xp', xp)]:
        x = fn()
        x = x / max(1e-6, np.abs(x).max()) * 0.9
        sf.write(os.path.join(d, f'{name}.wav'), x, SR)
        print('wrote', name)
