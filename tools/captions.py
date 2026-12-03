"""Estimate word-level caption timings from tools/tts.py line timings.
Usage: python3 tools/captions.py <timings.json> <out captions.json>"""
import json, re, sys
d = json.load(open(sys.argv[1])); out = []
for l in d['lines']:
    s, dur, words = l['start'], l['duration'], l['text'].split()
    def weight(x):
        return len(re.sub(r"[^A-Za-z0-9']", "", x)) + 1.5 + (3 if re.search(r"[.:?!]$", x) else 1.5 if x.endswith(',') else 0)
    w = [weight(x) for x in words]; tot = sum(w); speech = dur * 0.97; cur = s + 0.02
    for x, wi in zip(words, w):
        ln = speech * wi / tot
        pause = speech * 3 / tot if re.search(r"[.:?!]$", x) else speech * 1.5 / tot if x.endswith(',') else 0
        out.append({'text': x, 'startMs': round(cur * 1000), 'endMs': round((cur + ln - pause) * 1000)})
        cur += ln
json.dump(out, open(sys.argv[2], 'w'), indent=1)
print(f"{len(out)} words, {d['total']}s")
