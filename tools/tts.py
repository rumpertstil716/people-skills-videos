import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
# usage: tts.py lines.json out_prefix voice speed
lines = json.load(open(sys.argv[1])); out = sys.argv[2]; voice = sys.argv[3] if len(sys.argv)>3 else 'am_michael'; speed=float(sys.argv[4]) if len(sys.argv)>4 else 1.0
import os
MODEL_DIR = os.environ.get('KOKORO_DIR', os.path.join(os.path.dirname(__file__), '..', 'kokoro'))
k = Kokoro(os.path.join(MODEL_DIR, 'kokoro-v1.0.onnx'), os.path.join(MODEL_DIR, 'voices-v1.0.bin'))
chunks=[]; timings=[]; t=0.0; gap=0.28
for i, line in enumerate(lines):
    # optional pause after a line: "Day one hundred.|0.9"
    pause = gap
    if '|' in line:
        line, p = line.rsplit('|', 1); pause = float(p)
    audio, sr = k.create(line, voice=voice, speed=speed, lang='en-us')
    # trim leading/trailing near-silence
    a = np.abs(audio); idx = np.where(a > 0.01)[0]
    if len(idx): audio = audio[max(0, idx[0]-int(0.03*sr)) : min(len(audio), idx[-1]+int(0.06*sr))]
    dur = len(audio)/sr
    timings.append({'index': i, 'text': line, 'start': round(t,3), 'duration': round(dur,3)})
    chunks.append(audio); t += dur
    if i < len(lines)-1:
        chunks.append(np.zeros(int(pause*sr), dtype=audio.dtype)); t += pause
sf.write(out + '.wav', np.concatenate(chunks), sr)
json.dump({'total': round(t,3), 'lines': timings}, open(out + '.timings.json','w'), indent=1)
print(json.dumps({'total': round(t,3)}))
