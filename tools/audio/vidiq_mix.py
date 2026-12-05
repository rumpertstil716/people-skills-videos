"""Premium soundtrack from vidIQ (ElevenLabs) per-line voice files + a vidIQ music track.

usage: python3 tools/audio/vidiq_mix.py work/vN.mix.json
config (JSON):
{
  "lines": [{"file": "work/vN/lines/0.mp3", "text": "Nobody throws you a party...", "pause": 0.4}, ...],
  "music": "work/vN/music.mp3",        # vidIQ elevenlabs_music_v2_5 instrumental
  "tempo": 1.05,                        # voice speed-up (1.0-1.08)
  "chimes": [2,3,4,5,6,7],              # optional: line indexes that get a rising chime (numbered items)
  "drop": 8,                            # optional: line index where music falls to near silence (big quiet moment)
  "swell": 9,                           # optional: line index AFTER which the music crashes back in (the peak)
  "applause": true,                     # optional: applause/crowd on the swell
  "swell_src": 28.0,                    # where in the music to take the loud re-entry from (seconds)
  "out": "work/vN"                      # output prefix
}
outputs: <out>.mix.wav (final, -14 LUFS, -1 dBTP), <out>.timings.json (line starts/ends), <out>.cap.json (word timings
for tools/captions.py-style display: numbers "Number one" -> "#1").
Levels: music ~13 dB under the voice while speaking, ducked with a 60 ms / 450 ms sidechain.
"""
import json, re, subprocess, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

C = json.load(open(sys.argv[1]))
SR = 44100
rng = np.random.default_rng(7)
TEMPO = C.get('tempo', 1.05)
OUT = C['out']

def load(p, ch=2, tempo=1.0):
    af = ['-af', f'atempo={tempo}'] if tempo != 1.0 else []
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, *af, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'],
                       capture_output=True, check=True).stdout
    return np.frombuffer(b, dtype=np.float32).reshape(-1, ch).T.copy()
lp = lambda x, f, o=2: sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
hp = lambda x, f, o=2: sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
bp = lambda x, a, b, o=2: sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---- voice: trim each line, normalise, place with the designed pauses
segs = []
for ln in C['lines']:
    v = load(ln['file'], 1, TEMPO)[0]
    idx = np.where(np.abs(v) > 0.015)[0]
    segs.append(v[max(0, idx[0] - int(0.03 * SR)): min(len(v), idx[-1] + int(0.08 * SR))])
allv = np.concatenate(segs); rms = np.sqrt(np.mean(allv[np.abs(allv) > 0.01] ** 2))
segs = [s * 10 ** (-19 / 20) / rms for s in segs]
starts = []; t = 0.25
for ln, s in zip(C['lines'], segs):
    starts.append(t); t += len(s) / SR + ln.get('pause', 0.45)
ends = [a + len(s) / SR for a, s in zip(starts, segs)]
TOTAL = ends[-1] + 2.4; N = int(TOTAL * SR)
voice = np.zeros(N)
for a, s in zip(starts, segs):
    i = int(a * SR); voice[i:i + len(s)] += s

# ---- key of the music track (for in-key chimes / drone / chord)
mus = load(C['music'], 2)
mono = mus.mean(0)[::2]; sr2 = SR // 2; ch = np.zeros(12); n = 8192
for i in range(0, len(mono) - n, n // 2):
    X = np.abs(np.fft.rfft(mono[i:i + n] * np.hanning(n))); f = np.fft.rfftfreq(n, 1 / sr2); m = (f > 55) & (f < 2000)
    np.add.at(ch, ((np.round(12 * np.log2(f[m] / 440)) + 9) % 12).astype(int), X[m] ** 2)
maj = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
mnr = np.array([6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
best = max([(np.corrcoef(ch, np.roll(maj, k))[0, 1], k) for k in range(12)] +
           [(np.corrcoef(ch, np.roll(mnr, k))[0, 1], (k + 3) % 12) for k in range(12)])
ROOT = best[1]  # pitch class of the relative major
PENTA = [ROOT + 60 + d for d in (0, 2, 4, 7, 9, 12, 14, 16)]

# ---- music arrangement
L = np.zeros((2, N))
def put(sig, t0):
    i = int(t0 * SR); k = min(sig.shape[1], N - i)
    if k > 0: L[:, i:i + k] += sig[:, :k]
drop = C.get('drop'); swell = C.get('swell')
t_drop = starts[drop] if drop is not None else None
t_swell = ends[swell] + 0.08 if swell is not None else None
if t_drop is not None:
    bed = mus[:, :int((t_drop + 0.7) * SR)].copy(); fo = int(0.9 * SR); bed[:, -fo:] *= np.linspace(1, 0, fo) ** 2
else:
    need = int(TOTAL * SR); reps = int(np.ceil(need / mus.shape[1]))
    bed = np.concatenate([mus] * reps, axis=1)[:, :need]; fo = int(2.4 * SR); bed[:, -fo:] *= np.linspace(1, 0, fo) ** 1.5
# level the bed: slow auto-gain so loud sections of the track never bury the voice
_m = bed.mean(0); _w = int(1.5 * SR)
_env = np.sqrt(np.convolve(_m ** 2, np.ones(_w) / _w, 'same')) + 1e-6
_tgt = np.median(_env[int(5 * SR):]) if len(_env) > 6 * SR else np.median(_env)
_g = np.clip(_tgt / _env, 10 ** (-12 / 20), 10 ** (3 / 20))
_g = np.convolve(_g, np.ones(_w) / _w, 'same')
_tail = int(1.2 * SR); _g[-_tail:] = np.maximum(_g[-_tail:], 1.0) if t_drop is not None else _g[-_tail:]
bed = bed * _g
put(bed, 0)
if t_swell is not None:
    s0 = int(C.get('swell_src', 28.0) * SR); sw = mus[:, s0:s0 + int((TOTAL - t_swell) * SR)].copy()
    sw[:, :int(0.04 * SR)] *= np.linspace(0, 1, int(0.04 * SR)); fo = min(sw.shape[1], int(2.6 * SR))
    sw[:, -fo:] *= np.linspace(1, 0, fo) ** 1.5
    put(sw, t_swell)

# ---- sound design
def bell(m, v=0.16):
    k = int(2.6 * SR); tt = np.arange(k) / SR; s = np.zeros(k)
    for r, a, d in ((1, 1, 1.6), (2.76, .45, 3.2), (5.4, .22, 5), (8.9, .1, 8)):
        s += a * np.sin(2 * np.pi * hz(m) * r * tt) * np.exp(-tt * d)
    return s * np.minimum(1, tt / 0.002) * v
def kick(v=0.5):
    k = int(0.45 * SR); tt = np.arange(k) / SR; f = 46 + 70 * np.exp(-tt * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 7) * v
def sub(m, dur, v=0.16):
    k = int(dur * SR); tt = np.arange(k) / SR
    return np.sin(2 * np.pi * hz(m) * tt) * np.minimum(1, tt / 0.05) * np.minimum(1, (dur - tt) / 0.4) * v
def pad(notes, dur, amp=0.03):
    k = int(dur * SR); tt = np.arange(k) / SR; s = np.zeros(k)
    for m in notes:
        for d in (-0.08, 0, 0.07):
            ph = 2 * np.pi * hz(m) * (1 + d / 100) * tt + rng.uniform(0, 6.28); s += (ph / np.pi) % 2 - 1
    return lp(s, 3000) * np.minimum(1, tt / 0.3) * np.minimum(1, (dur - tt) / 2.0) * amp / len(notes)
FX = np.zeros((2, N))
def fx(sig, t0, pan=0.0):
    l = np.cos((pan + 1) * np.pi / 4) * 1.414; r = np.sin((pan + 1) * np.pi / 4) * 1.414
    i = int(t0 * SR); k = min(len(sig), N - i)
    if k > 0: FX[0, i:i + k] += sig[:k] * l; FX[1, i:i + k] += sig[:k] * r
for j, li in enumerate(C.get('chimes', [])):
    fx(bell(PENTA[min(j, len(PENTA) - 1)], 0.085), starts[li] - 0.04, 0.3 if j % 2 else -0.3)
if t_drop is not None:
    a = starts[max(0, drop - 1)]; rn = int((t_drop - a) * SR); rt = np.arange(rn) / SR
    fx(hp(rng.standard_normal(rn), 1800) * (rt / rt[-1]) ** 2.2 * 0.025, a)
    end_d = t_swell if t_swell else ends[drop] + 0.5
    dn = int((end_d - t_drop) * SR); dt = np.arange(dn) / SR
    fx((np.sin(2 * np.pi * hz(ROOT + 36) * dt) + 0.35 * np.sin(2 * np.pi * hz(ROOT + 48) * dt))
       * np.minimum(1, dt / 0.8) * np.minimum(1, (dn / SR - dt) / 0.3) * 0.014, t_drop)
    k = t_drop + 0.6
    while k < end_d - 0.5: fx(kick(0.07), k); fx(kick(0.04), k + 0.24); k += 1.05
if t_swell is not None:
    fx(kick(0.32), t_swell); fx(sub(ROOT + 36, 3.2, 0.05), t_swell)
    fx(pad([ROOT + 60, ROOT + 64, ROOT + 67, ROOT + 72, ROOT + 74, ROOT + 79], 4.2), t_swell)
    for j, m in enumerate([ROOT + 76, ROOT + 79, ROOT + 84, ROOT + 88]): fx(bell(m, 0.07), t_swell + 0.16 + j * 0.11, 0.5 - 0.3 * j)
    if C.get('applause'):
        AL = 4.6; an = int(AL * SR); app = np.zeros((2, an))
        for _ in range(1700):
            x = rng.beta(1.6, 3.0) * AL; cl = int(rng.uniform(0.006, 0.02) * SR); ct = np.arange(cl) / SR
            c = bp(rng.standard_normal(cl), rng.uniform(900, 1600), rng.uniform(2800, 5200)) * np.exp(-ct * rng.uniform(140, 260))
            i = int(x * SR); p = rng.uniform(-1, 1)
            if i + cl < an: app[0, i:i + cl] += c * (1 - p) * .5; app[1, i:i + cl] += c * (1 + p) * .5
        app *= np.minimum(1, np.arange(an) / (0.2 * SR)) * np.clip((AL - np.arange(an) / SR) / 1.8, 0, 1) * 0.035
        i = int((t_swell + 0.12) * SR); k = min(an, N - i); FX[:, i:i + k] += app[:, :k]
ir_n = int(2.2 * SR); irt = np.arange(ir_n) / SR
ir = rng.standard_normal((2, ir_n)) * np.exp(-irt * 2.8); ir[:, :int(0.012 * SR)] = 0
ir = np.stack([lp(ir[c], 6000) for c in (0, 1)]); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
FX += 0.3 * np.stack([fftconvolve(FX[c], ir[c])[:N] for c in (0, 1)])

# ---- ducking + level automation
env = np.convolve(np.abs(voice), np.ones(int(0.02 * SR)) / int(0.02 * SR), 'same'); act = (env > 0.01).astype(float)
g = np.zeros(N); ac = np.exp(-32 / (0.06 * SR)); rc = np.exp(-32 / (0.45 * SR)); y = 0.0
for i in range(0, N, 32):
    c = ac if act[i] > y else rc; y = c * y + (1 - c) * act[i]; g[i:i + 32] = y
duck = 10 ** (-8 * g / 20)
lvl = np.full(N, 10 ** (-6.5 / 20)); lvl[:int(starts[min(2, len(starts) - 1)] * SR)] = 10 ** (-3 / 20)
if t_swell is not None:
    lvl[int(t_swell * SR):] = 10 ** (1 / 20)
    if swell + 1 < len(starts): lvl[int(starts[swell + 1] * SR):] = 10 ** (-18 / 20)
lvl = np.convolve(lvl, np.ones(int(0.3 * SR)) / int(0.3 * SR), 'same')
stem = L * lvl * duck + FX * np.maximum(duck, 0.35)
sf.write(OUT + '.voice.wav', voice, SR); sf.write(OUT + '.music.wav', stem.T, SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT + '.voice.wav', '-af',
                'highpass=f=70,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1.2:g=2,equalizer=f=11000:t=q:w=1:g=1.5,'
                'acompressor=threshold=-24dB:ratio=2.5:attack=8:release=150:makeup=2', OUT + '.voiceeq.wav'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT + '.voiceeq.wav', '-i', OUT + '.music.wav', '-filter_complex',
                '[0:a]aformat=channel_layouts=stereo[v];[v][1:a]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.0:LRA=11,'
                'alimiter=limit=0.89:level=false[o]', '-map', '[o]', '-ar', '44100', OUT + '.mix.wav'], check=True)

# ---- level report (music should sit ~10-15 dB under the voice while speaking)
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
under = [db(voice[int(a * SR):int(b * SR)]) - db(stem.mean(0)[int(a * SR):int(b * SR)]) for a, b in zip(starts, ends)]
print("voice-over-music dB per line:", [round(float(u), 1) for u in under])

# ---- word timings for captions
NUM = {'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10'}
def syl(w):
    w = re.sub(r'[^a-z]', '', w.lower()); return max(1, len(re.findall(r'[aeiouy]+', w)) - (1 if w.endswith('e') and len(w) > 3 else 0))
caps = []
for i, (ln, s) in enumerate(zip(C['lines'], segs)):
    words = re.sub(r'\[[^\]]*\]', '', ln['text']).split(); toks = []; j = 0
    while j < len(words):
        nxt = re.sub(r'\W', '', words[j + 1].lower()) if j + 1 < len(words) else ''
        if words[j].lower() == 'number' and nxt in NUM: toks.append(('#' + NUM[nxt], 4)); j += 2
        else: toks.append((words[j], syl(words[j]))); j += 1
    e = np.convolve(np.abs(s), np.ones(int(0.015 * SR)) / int(0.015 * SR), 'same'); sp = e > 0.012
    regions = []; k = 0; n = len(sp); gap = int(0.18 * SR)
    while k < n:
        if sp[k]:
            a = k
            while k < n and (sp[k] or sp[k:k + gap].any()): k += 1
            regions.append((a / SR, k / SR))
        k += 1
    phrases = [[]]
    for tk in toks:
        phrases[-1].append(tk)
        if re.search(r'[.,?!…]$', tk[0]) or tk[0].startswith('#'): phrases.append([])
    phrases = [p for p in phrases if p]
    if len(regions) != len(phrases):
        regions = [(regions[0][0], regions[-1][1])]; phrases = [[t for p in phrases for t in p]]
    for (ra, rb), ph in zip(regions, phrases):
        tot = sum(w for _, w in ph); t0 = ra
        for word, wgt in ph:
            d = (rb - ra) * wgt / tot
            caps.append({'text': word, 'startMs': int((starts[i] + t0) * 1000), 'endMs': int((starts[i] + t0 + d) * 1000)}); t0 += d
json.dump(caps, open(OUT + '.cap.json', 'w'), indent=1)
json.dump({'starts': starts, 'ends': ends, 'total': TOTAL, 'drop': t_drop, 'swell': t_swell, 'key_root_pc': ROOT},
          open(OUT + '.timings.json', 'w'), indent=1)
print('total', round(TOTAL, 2), 'starts', [round(x, 2) for x in starts])
