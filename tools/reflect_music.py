"""Original reflective score: felt piano, warm pad, soft drums, a drop-out and an applause swell.
usage: reflect_music.py timings.json out.wav
Sections are placed from the voice timings: intro, numbered list (chime on each number),
build, near-silence on the 'no applause' line, then a big warm swell with applause.
"""
import sys, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
rng = np.random.default_rng(11)
T = json.load(open(sys.argv[1]))
lines = T['lines']
total = T['total'] + 2.4
N = int(total * SR)
L = np.zeros(N); R = np.zeros(N)
st = lambda i: lines[i]['start']
end = lambda i: lines[i]['start'] + lines[i]['duration']

def hz(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    sig = sig[: N - i]
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(sig)] += sig * gain * l * 1.414
    R[i:i + len(sig)] += sig * gain * r * 1.414

def piano(m, dur=2.8, vel=0.6):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m); s = np.zeros(n)
    for k in range(1, 9):
        fk = f * k * (1 + 0.0004 * k * k)
        s += (1 / k ** 1.35) * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28)) * np.exp(-t * (0.9 + 0.55 * k) * (1 + (m - 60) / 60))
    s *= np.minimum(1, t / 0.006)
    s += 0.02 * lp(rng.standard_normal(n), 2500) * np.exp(-t * 60)  # felt hammer
    s = lp(s, 2600 + vel * 2500)
    return s * vel * 0.32

def pad(notes, dur, att=1.2, rel=1.5, cut=1100, amp=0.06):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for m in notes:
        for d in (-0.08, 0, 0.07):
            ph = 2 * np.pi * hz(m) * (1 + d / 100) * t + rng.uniform(0, 6.28)
            s += ((ph / np.pi) % 2 - 1)
    env = np.minimum(1, t / att) * np.minimum(1, (dur - t) / rel)
    return lp(s, cut, 2) * env * amp / len(notes)

def kick(v=0.5):
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 46 + 70 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * v

def rim(v=0.12):
    n = int(0.12 * SR); t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 1800, 4200) * np.exp(-t * 55) * v

def shaker(v=0.035):
    n = int(0.09 * SR); t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 6500) * np.exp(-t * 45) * np.minimum(1, t / 0.01) * v

def bell(m, v=0.16):
    n = int(2.6 * SR); t = np.arange(n) / SR; f = hz(m); s = np.zeros(n)
    for r, a, d in ((1, 1, 1.6), (2.76, .45, 3.2), (5.4, .22, 5), (8.9, .1, 8)):
        s += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d)
    return s * np.minimum(1, t / 0.002) * v

def sub(m, dur, v=0.16):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * hz(m) * t) * np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.3) * v

# F major. chords (MIDI): voicings around middle C
CH = {'Fmaj7': [53, 57, 60, 64], 'Am7': [57, 60, 64, 67], 'Dm9': [50, 57, 60, 64, 65], 'Bbmaj7': [46, 53, 57, 62],
      'Csus': [48, 53, 55, 60], 'Fadd9': [41, 53, 57, 60, 67, 69]}
ROOT = {'Fmaj7': 41, 'Am7': 45, 'Dm9': 38, 'Bbmaj7': 34, 'Csus': 36, 'Fadd9': 29}
PROG = ['Fmaj7', 'Am7', 'Dm9', 'Bbmaj7']
bpm = 76; beat = 60 / bpm; bar = beat * 4

t_list = st(2); t_build = st(7); t_drop = st(8); t_swell = end(9) + 0.05; t_cta = st(10)
# --- piano + pad + bass bars until the drop
t = 0.0; b = 0
while t < t_drop - 0.1:
    c = PROG[b % 4]; notes = CH[c]
    dense = t >= t_list - 0.05
    building = t >= t_build - 0.05
    v = 0.42 if not dense else 0.55
    add(piano(notes[0], 3.5, v), t, 1.0, -0.2)
    for i, m in enumerate(notes[1:]):
        add(piano(m, 3.2, v * 0.8), t + 0.012 * i, 1.0, 0.25 - 0.1 * i)
    if dense:  # arpeggio eighths, upper octave
        arp = [notes[1] + 12, notes[2] + 12, notes[-1] + 12, notes[2] + 12]
        for k in range(8):
            tt = t + k * beat / 2
            if tt >= t_drop - 0.05: break
            add(piano(arp[k % 4], 1.6, 0.32 + (0.08 if building else 0)), tt, 1.0, 0.35 if k % 2 else -0.35)
        add(sub(ROOT[c], min(bar, t_drop - t), 0.14), t)
    plen = min(bar + 1.0, t_drop - t + 0.6)
    add(pad([m + 12 for m in notes], plen, cut=900 if not building else 2200, amp=0.05 if not building else 0.08), t)
    # drums in the list section
    if dense:
        for k in range(4):
            tt = t + k * beat
            if tt >= t_drop - 0.1: break
            if k in (0, 2) and not (k == 2 and b % 2): add(kick(0.42), tt)
            if k in (1, 3): add(rim(0.10), tt, 1.0, 0.15)
            add(shaker(), tt + beat / 2, 1.0, -0.4)
            if building: add(shaker(0.03), tt + beat / 4, 1.0, 0.4)
    t += bar; b += 1
# riser into the drop
rn = int((t_drop - t_build) * SR); rt = np.arange(rn) / SR
riser = hp(rng.standard_normal(rn), 1500) * (rt / rt[-1]) ** 2 * 0.06
add(riser, t_build, 1.0, 0)
# chime on each numbered line
for i, m in zip(range(2, 8), (72, 74, 76, 77, 79, 81)):
    add(bell(m), st(i) - 0.05, 1.0, 0.3)
# the drop: only a low drone + one heartbeat
dn = int((t_swell - t_drop) * SR); dt = np.arange(dn) / SR
drone = (np.sin(2 * np.pi * hz(41) * dt) + 0.4 * np.sin(2 * np.pi * hz(53) * dt)) * np.minimum(1, dt / 0.6) * 0.05
add(drone, t_drop)
for k in range(3):
    add(kick(0.22), t_drop + 0.9 + k * 1.15)
# the swell: big warm chord, strings pad, low hit, applause
add(kick(0.7), t_swell)
add(sub(29, 5.5, 0.22), t_swell)
add(pad([m + 12 for m in CH['Fadd9']] + [72, 76], 6.0, att=0.25, rel=2.5, cut=3200, amp=0.16), t_swell)
for i, m in enumerate(CH['Fadd9'][1:] + [72]):
    add(piano(m, 4.5, 0.6), t_swell + 0.03 * i, 1.0, -0.3 + 0.12 * i)
for k, m in enumerate([77, 81, 84, 88]):
    add(bell(m, 0.08), t_swell + 0.18 + k * 0.12, 1.0, 0.5 - 0.3 * k)
# applause: many claps with a density curve
an = int(4.2 * SR); app = np.zeros((2, an))
for _ in range(1400):
    x = rng.beta(1.6, 3.2) * 4.2
    cl = int(rng.uniform(0.006, 0.02) * SR); ct = np.arange(cl) / SR
    c = bp(rng.standard_normal(cl), rng.uniform(900, 1600), rng.uniform(2800, 5200)) * np.exp(-ct * rng.uniform(140, 260))
    i = int(x * SR); p = rng.uniform(-1, 1)
    if i + cl < an:
        app[0, i:i + cl] += c * (1 - p) * 0.5; app[1, i:i + cl] += c * (1 + p) * 0.5
fade = np.minimum(1, np.arange(an) / (0.25 * SR)) * np.clip((4.2 - np.arange(an) / SR) / 1.6, 0, 1)
app *= fade * 0.09
i = int((t_swell + 0.15) * SR)
L[i:i + an] += app[0][: max(0, N - i)]; R[i:i + an] += app[1][: max(0, N - i)]
# CTA: gentle resolve
add(piano(65, 3.5, 0.35), t_cta + 0.6, 1.0, 0.3); add(piano(69, 3.5, 0.3), t_cta + 1.0, 1.0, -0.2)
# room reverb
ir_n = int(2.4 * SR); irt = np.arange(ir_n) / SR
ir = rng.standard_normal((2, ir_n)) * np.exp(-irt * 2.6); ir[:, :int(0.012 * SR)] = 0
ir = np.stack([lp(ir[0], 6000), lp(ir[1], 6000)])
wetL = fftconvolve(L, ir[0])[:N]; wetR = fftconvolve(R, ir[1])[:N]
mixL = L + 0.06 * wetL; mixR = R + 0.06 * wetR
# warm tape-ish saturation + fade out
mix = np.stack([mixL, mixR])
mix = np.tanh(mix * 1.4) / 1.4
fo = int(2.0 * SR); mix[:, -fo:] *= np.linspace(1, 0, fo)
mix /= np.max(np.abs(mix)) * 1.12
sf.write(sys.argv[2], mix.T, SR)
print('music', round(total, 2), 's')
