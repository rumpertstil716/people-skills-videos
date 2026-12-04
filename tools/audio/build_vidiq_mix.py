"""Build the GrowingQuietly soundtrack from the vidIQ (ElevenLabs) Daniel lines + vidIQ music.
Outputs: mix.wav, timings.json (line starts), captions.json (word timings)."""
import json, re, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
rng = np.random.default_rng(7)
TEMPO = 1.05
LEAD = 0.25
PAUSE = [0.4, 0.6, 0.45, 0.45, 0.45, 0.45, 0.45, 0.8, 0.9, 1.8, 0]
TEXT = ["Nobody throws you a party for this kind of growth.",
        "But if you've done any of these, you're winning.",
        "Number one. You stopped explaining yourself to people who already decided who you are.",
        "Number two. You can say, I was wrong. And your whole day doesn't fall apart.",
        "Number three. You let them have the last word, and you walk away lighter.",
        "Number four. You feel the anger rise, and you catch it, before it catches you.",
        "Number five. You rest, without feeling like you have to earn it.",
        "And number six. You're proud of progress nobody else can see.",
        "No crowd. No trophy. No applause.",
        "So, here's yours.",
        "Which one are you? Comment the number."]

def load(p, ch=2, tempo=1.0):
    af = ['-af', f'atempo={tempo}'] if tempo != 1.0 else []
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, *af, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'],
                       capture_output=True, check=True).stdout
    return np.frombuffer(b, dtype=np.float32).reshape(-1, ch).T.copy()

lp = lambda x, f, o=2: sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
hp = lambda x, f, o=2: sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
bp = lambda x, a, b, o=2: sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------- voice: trim each line, place with designed pauses
segs = []
for i in range(11):
    v = load(f'lines/{i}.mp3', 1, TEMPO)[0]
    idx = np.where(np.abs(v) > 0.015)[0]
    s, e = max(0, idx[0] - int(0.03 * SR)), min(len(v), idx[-1] + int(0.08 * SR))
    segs.append(v[s:e])
starts = []; t = LEAD
for i, s in enumerate(segs):
    starts.append(t); t += len(s) / SR + PAUSE[i]
voice_end = starts[-1] + len(segs[-1]) / SR
TOTAL = voice_end + 2.4
N = int(TOTAL * SR)
voice = np.zeros(N)
_c = np.concatenate(segs); _rms = np.sqrt(np.mean(_c[np.abs(_c) > 0.01] ** 2)); segs = [x * (10 ** (-19 / 20)) / _rms for x in segs]
for st, s in zip(starts, segs):
    i = int(st * SR); voice[i:i + len(s)] += s
st = lambda i: starts[i]
en = lambda i: starts[i] + len(segs[i]) / SR

# ---------- music arrangement
mus = load('music.mp3', 2)
L = np.zeros((2, N))
def put(sig, t, g=1.0, pan=0.0):
    if sig.ndim == 1:
        l = np.cos((pan + 1) * np.pi / 4) * 1.414; r = np.sin((pan + 1) * np.pi / 4) * 1.414
        sig = np.stack([sig * l, sig * r])
    i = int(t * SR); n = min(sig.shape[1], N - i)
    if n > 0: L[:, i:i + n] += sig[:, :n] * g

t_drop = st(8); t_swell = en(9) + 0.08; t_cta = st(10)
# A) bed until the drop, fading out over 0.7 s into the drop
a_len = int((t_drop + 0.7) * SR)
bed = mus[:, :a_len].copy()
fo = int(0.9 * SR); bed[:, -fo:] *= np.linspace(1, 0, fo) ** 2
put(bed, 0)
# B) the swell: a loud stretch of the track re-enters with the applause, then fades
src0 = 28.0; b_len = TOTAL - t_swell
sw = mus[:, int(src0 * SR): int(src0 * SR) + int(b_len * SR)].copy()
fi = int(0.04 * SR); sw[:, :fi] *= np.linspace(0, 1, fi)
fo = int(2.6 * SR); sw[:, -fo:] *= np.linspace(1, 0, fo) ** 1.5
put(sw, t_swell, 1.0)

# ---------- sound design (C major to match the track)
def bell(m, v=0.16):
    n = int(2.6 * SR); tt = np.arange(n) / SR; f = hz(m); s = np.zeros(n)
    for r, a, d in ((1, 1, 1.6), (2.76, .45, 3.2), (5.4, .22, 5), (8.9, .1, 8)):
        s += a * np.sin(2 * np.pi * f * r * tt) * np.exp(-tt * d)
    return s * np.minimum(1, tt / 0.002) * v
def kick(v=0.5):
    n = int(0.45 * SR); tt = np.arange(n) / SR; f = 46 + 70 * np.exp(-tt * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 7) * v
def sub(m, dur, v=0.16):
    n = int(dur * SR); tt = np.arange(n) / SR
    return np.sin(2 * np.pi * hz(m) * tt) * np.minimum(1, tt / 0.05) * np.minimum(1, (dur - tt) / 0.4) * v
def pad(notes, dur, att=0.3, rel=2.5, cut=3000, amp=0.12):
    n = int(dur * SR); tt = np.arange(n) / SR; s = np.zeros(n)
    for m in notes:
        for d in (-0.08, 0, 0.07):
            ph = 2 * np.pi * hz(m) * (1 + d / 100) * tt + rng.uniform(0, 6.28); s += ((ph / np.pi) % 2 - 1)
    return lp(s, cut) * np.minimum(1, tt / att) * np.minimum(1, (dur - tt) / rel) * amp / len(notes)

FX = np.zeros((2, N)); FXG = 1.0
def fx(sig, t, g=1.0, pan=0.0):
    l = np.cos((pan + 1) * np.pi / 4) * 1.414; r = np.sin((pan + 1) * np.pi / 4) * 1.414
    i = int(t * SR); n = min(len(sig), N - i)
    if n > 0: FX[0, i:i + n] += sig[:n] * g * l; FX[1, i:i + n] += sig[:n] * g * r
# chime on each number, rising C pentatonic
for i, m in zip(range(2, 8), (72, 74, 76, 79, 81, 84)):
    fx(bell(m, 0.13), st(i) - 0.04, 1.0, 0.3 if i % 2 else -0.3)
# riser into the drop
rn = int((t_drop - st(7)) * SR); rt = np.arange(rn) / SR
fx(hp(rng.standard_normal(rn), 1800) * (rt / rt[-1]) ** 2.2 * 0.025, st(7))
# the drop: low C drone + heartbeat
dn = int((t_swell - t_drop) * SR); dt = np.arange(dn) / SR
drone = (np.sin(2 * np.pi * hz(36) * dt) + 0.35 * np.sin(2 * np.pi * hz(48) * dt)) * np.minimum(1, dt / 0.8) * np.minimum(1, (dn / SR - dt) / 0.3) * 0.014
fx(drone, t_drop)
k = t_drop + 0.6
while k < t_swell - 0.5:
    fx(kick(0.07), k); fx(kick(0.04), k + 0.24); k += 1.05
# the swell hit
fx(kick(0.32), t_swell); fx(sub(36, 3.2, 0.05), t_swell)
fx(pad([60, 64, 67, 74, 72, 79], 4.2, rel=2.0, amp=0.03), t_swell)
for j, m in enumerate([76, 79, 84, 88]):
    fx(bell(m, 0.07), t_swell + 0.16 + j * 0.11, 1.0, 0.5 - 0.3 * j)
# applause
AL = 4.6; an = int(AL * SR); app = np.zeros((2, an))
for _ in range(1700):
    x = rng.beta(1.6, 3.0) * AL; cl = int(rng.uniform(0.006, 0.02) * SR); ct = np.arange(cl) / SR
    c = bp(rng.standard_normal(cl), rng.uniform(900, 1600), rng.uniform(2800, 5200)) * np.exp(-ct * rng.uniform(140, 260))
    i = int(x * SR); p = rng.uniform(-1, 1)
    if i + cl < an: app[0, i:i + cl] += c * (1 - p) * .5; app[1, i:i + cl] += c * (1 + p) * .5
app *= np.minimum(1, np.arange(an) / (0.2 * SR)) * np.clip((AL - np.arange(an) / SR) / 1.8, 0, 1) * 0.035
i = int((t_swell + 0.12) * SR); n = min(an, N - i); FX[:, i:i + n] += app[:, :n]
# reverb on fx
ir_n = int(2.2 * SR); irt = np.arange(ir_n) / SR
ir = rng.standard_normal((2, ir_n)) * np.exp(-irt * 2.8); ir[:, :int(0.012 * SR)] = 0
ir = np.stack([lp(ir[c], 6000) for c in (0, 1)]); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
FX += 0.3 * np.stack([fftconvolve(FX[c], ir[c])[:N] for c in (0, 1)])

# ---------- voice polish: gentle presence + compression handled by ffmpeg; envelope for ducking
env = np.abs(voice); w = int(0.02 * SR)
env = np.convolve(env, np.ones(w) / w, 'same')
active = (env > 0.01).astype(float)
# attack 60ms / release 450ms smoothing
g = np.zeros(N); a_c = np.exp(-1 / (0.06 * SR)); r_c = np.exp(-1 / (0.45 * SR)); y = 0.0
for n_ in range(0, N, 32):
    x = active[n_]; c = a_c if x > y else r_c
    y = c ** 32 * y + (1 - c ** 32) * x; g[n_:n_ + 32] = y
duck = 10 ** (-6 * g / 20)
# music level automation: base, lifted in the swell
lvl = np.full(N, 10 ** (-2 / 20)); lvl[:int(st(2) * SR)] = 10 ** (2 / 20)
s0 = int(t_swell * SR); lvl[s0:] = 10 ** (1 / 20)
c0 = int((t_cta + 0.0) * SR); lvl[c0:] = np.minimum(lvl[c0:], 10 ** (-6 / 20))
lvl = np.convolve(lvl, np.ones(int(0.3 * SR)) / int(0.3 * SR), 'same')
music = L * lvl * duck
fxm = FX * FXG * np.maximum(duck, 0.6)

sf.write('voice_placed.wav', voice, SR)
sf.write('music_stem.wav', (music + fxm).T, SR); sf.write('m_only.wav', music.T, SR); sf.write('fx_only.wav', fxm.T, SR)
json.dump({'starts': starts, 'ends': [en(i) for i in range(11)], 'total': TOTAL,
           't_drop': t_drop, 't_swell': t_swell}, open('timings.json', 'w'), indent=1)

# ---------- captions: words spread over speech regions inside each line
NUM = {'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6'}
def syl(w):
    w = re.sub(r'[^a-z]', '', w.lower()); return max(1, len(re.findall(r'[aeiouy]+', w)) - (1 if w.endswith('e') and len(w) > 3 else 0))
caps = []
for i, s in enumerate(segs):
    words = TEXT[i].split()
    toks = []; j = 0
    while j < len(words):
        if words[j].lower() == 'number' and j + 1 < len(words):
            toks.append(('#' + NUM[re.sub(r'\W', '', words[j + 1].lower())], 4)); j += 2
        else:
            toks.append((words[j], syl(words[j]))); j += 1
    # speech regions
    e = np.convolve(np.abs(s), np.ones(int(0.015 * SR)) / int(0.015 * SR), 'same')
    sp = e > 0.012; regions = []; k = 0; n = len(sp)
    while k < n:
        if sp[k]:
            a = k
            while k < n and (sp[k] or (k + int(0.18 * SR) < n and sp[k:k + int(0.18 * SR)].any())): k += 1
            regions.append((a / SR, k / SR))
        k += 1
    # phrases split at punctuation
    phrases = [[]]
    for tk in toks:
        phrases[-1].append(tk)
        if re.search(r'[.,?!]$', tk[0]) or tk[0].startswith('#'): phrases.append([])
    phrases = [p for p in phrases if p]
    if len(regions) != len(phrases):
        regions = [(regions[0][0], regions[-1][1])]; phrases = [[t for p in phrases for t in p]]
    for (ra, rb), ph in zip(regions, phrases):
        tot = sum(w for _, w in ph); t0 = ra
        for word, wgt in ph:
            d = (rb - ra) * wgt / tot
            caps.append({'text': word, 'startMs': int((starts[i] + t0) * 1000), 'endMs': int((starts[i] + t0 + d) * 1000)}); t0 += d
json.dump(caps, open('captions.json', 'w'), indent=1)
print('total', round(TOTAL, 2), 'drop', round(t_drop, 2), 'swell', round(t_swell, 2))
print([round(x, 3) for x in starts])
