# Scorecard: every post is marked out of 100 (Opus, blind and unbiased)

**Who scores.** A FRESH Opus agent that did not build, brief or see the earlier reviews of this post. It gets only the
evidence below, never the builders' notes, the orchestrator's opinion or previous scores (so it can't anchor on them).
Tell it: "Score what is on screen and in the text, not the intent. A 100 means nothing could be improved. Most good
posts land 80–92. Do not round up to be kind; every point you take off needs a reason and a fix."

**Evidence it gets.** The cover/thumbnail PNG (with the 3:4 grid-crop box drawn on a copy), 12+ frames, the script,
the on-screen caption file, ebur128 + per-line voice-over-music dB numbers, the Instagram caption and the hashtags.

**Unbiased = 3 independent blind scorers, in parallel.** One scorer swings ±3–5 points and contradicts itself between
runs (tested 2026-12-04: one asked for the list in the caption, the next said cut it). So: spawn THREE fresh Opus scorers
with identical evidence, take the MEDIAN of each category as the score, and act only on fixes that at least 2 of the 3
asked for. A fix only one scorer wants is noise; skip it.

**Target 100 every time. Ship at ≥ 85 (median total) with no category below 70%.** Below that: apply the consensus
fixes, then three NEW blind scorers score again (never reuse an agent), up to 2 rounds. Log every round in SCORES.md.

**Score the script BEFORE voicing too.** Most lost points are script points (hook specificity, concrete moments,
escalation), and they can't be fixed after the voice is paid for. Run the video "hook / build / honest" items plus the
caption hook on the script JSON with three blind scorers; the script must reach 90% on those before vidIQ is called.

## Video (40)
- Hook in the first 2 s, payoff-first, no intro: 8
- Story/build: escalates, one quiet moment, payoff lands, ending loops or CTA is easy: 8
- Visuals: text inside frame and readable at phone size, nothing overlapping, change every ~1.5 s, timing on the word: 8
- Audio: voice clear on top (≥ 9 dB), -14 LUFS ±1, peak ≤ -1 dBTP, music follows the emotion: 8
- Relatable + honest: concrete real-life moments; no invented stats/quotes/promises: 8

## Thumbnail / cover (20)
- Readable as a tiny grid tile: ≤ 6 words, huge type, high contrast, text inside the 3:4 crop: 8
- Curiosity + clarity: tells you the topic and why to tap, matches the hook, not clickbait: 6
- Visual: one clear subject/emotion, on-brand colours, clean composition: 6

## Caption (25)
- Line 1 hook (what shows before "more") matches the video's hook: 7
- Value / emotion in 2–5 short lines, no filler, no preaching: 6
- A question that matches the video's CTA + a save/share line: 6
- Searchability: one plain sentence with the words people actually search: 6

## Hashtags (15)
- 12–15 tags, all relevant to this exact post: 6
- Mix of specific, medium and broad; none banned, spammy or misleading: 5
- No duplicates of the same idea, no unrelated trending tags: 4

**Format.**
```json
{"video": {"hook": 0, "build": 0, "visuals": 0, "audio": 0, "honest": 0},
 "thumbnail": {"readable": 0, "curiosity": 0, "visual": 0},
 "caption": {"hook": 0, "value": 0, "cta": 0, "search": 0},
 "hashtags": {"relevant": 0, "mix": 0, "clean": 0},
 "total": 0, "biggest_fixes": ["each specific and doable, in order of points gained"]}
```
