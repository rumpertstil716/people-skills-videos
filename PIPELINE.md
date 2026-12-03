# Daily content pipeline (followed by the scheduled task, runs in the cloud)

Every day: ONE animated hype Reel (posts 18:47) + ONE swipe carousel for the NEXT day (posts 12:13).
Instagram account: @zqaiconsulting (Buffer still lists it as zobothehobo716; same account).
Audience: young people (teens to late 20s) who want to improve themselves. Topics: self-improvement and
motivation: gym/discipline, procrastination, phone addiction, confidence, people skills, mindset, money habits.
The bar: a viewer must WANT to keep watching, feel seen, and feel hyped to act today. Never boring, never preachy.

## Setup (fresh cloud session)
1. Clone this repo (push access), `npm ci`, `pip install --break-system-packages kokoro-onnx soundfile numpy scipy pillow`.
2. Kokoro model (GitHub release, ~350 MB) into ./kokoro:
   `curl -L -o kokoro/kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx`
   `curl -L -o kokoro/voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin`

## A. The Reel (model: src/scripts/video3.ts, the "level up" style)
N = next number, ID = PascalCase id, DATE = today in America/Edmonton.
1. Read TOPICS.md; pick a topic not used in the last 30 days and a different category from yesterday.
2. Script: 10–12 short punchy lines, ~95–110 words, ~34 s. Rules for a script people finish:
   - Line 1 (< 2 s) hooks with the viewer's own life ("This is you." / "Be honest." / a callout) — pattern interrupt.
   - Show the painful "before" in concrete images (phone at 2 AM, skipped workout, fake smile).
   - A twist line ("But here's what nobody tells you.").
   - A game/progress frame: days, levels, XP, streaks, before/after — escalating build (Day 1 → 7 → 30 → 100 or similar).
   - A payoff peak (LEVEL UP / transformation) with a big pause before it.
   - One quotable line, then a call to comment ("Comment DAY 1").
   - Plain words, second person, short sentences. Numbers as words for the voice ("Day thirty"), and "X P" for XP.
   - No invented statistics, studies or quotes; no medical/legal/financial claims; no promises of results.
   Add pauses with "line|0.6" (seconds) before big moments.
3. Save lines to work/vN.json, then: `python3 tools/tts.py work/vN.json work/vN am_fenrir 1.12`
4. Voice EQ (fixes muffled Kokoro):
   `ffmpeg -y -i work/vN.wav -af "highpass=f=90,equalizer=f=250:t=o:w=1:g=-5,equalizer=f=3200:t=o:w=1.5:g=6,equalizer=f=7500:t=o:w=1:g=4,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=7" -b:a 192k public/videoN-voiceover.mp3`
5. Captions: copy timings to a caption file with display text (digits, "XP", "2 AM"), then
   `python3 tools/captions.py work/vN.cap.json src/scripts/videoN.captions.json`
6. Original beat (never copyrighted music): `python3 tools/beat.py work/beatN.wav --length <total+1> --drop <first build line start> --riser <pre-peak line start> --drop2 <peak line start> --seed N`
   then `ffmpeg -y -i work/beatN.wav -b:a 192k public/videoN-beat.mp3`. Music volume 0.12–0.15.
7. Write src/scripts/videoN.ts modelled on video3.ts: one scene per line (start = line start). Use the visual kit EVERY video:
   backgrounds (bedroom+clock, gym, sunrise, game, spotlight), HUD level + XP bar that fills, +XP popups, props (phone,
   dumbbell), muscle growth, camera punch / shake / slowZoom, flash cuts, burst ("LEVEL UP!" or topic-specific win word),
   slams, headlines (max ~6 words), SFX (whoosh on cuts, hit on slams, xp on popups, levelup on the peak).
   Something must change on screen at least every 1.5 s. Characters have hair; keep Calm (blue) as "you".
   Register it in src/scripts/index.ts.
8. `npx tsc --noEmit`, render: `npx remotion render ID out/videoN.mp4 --browser-executable=/usr/bin/google-chrome --concurrency=2`
9. Check 8 frames (text inside frame, nothing overlapping, audio present: `ffmpeg -i out/videoN.mp4 -af ebur128 -f null -`).
10. Copy to videos/DATE-kebab-title.mp4, add a TOPICS.md row, commit, push to main.

## B. The carousel (for TOMORROW 12:13)
1. Pick a different topic from the Reel (see TOPICS.md carousel pool), not used in 30 days.
2. Write carousels/DATE-slug.json in the same shape as carousels/not-lazy.json (dark) or carousels/growing.json (light);
   alternate the two themes day to day. 6–8 slides:
   - Slide 1: a scroll-stopping, relatable hook (kicker + big title, one italic accent word).
   - Middle: one idea per slide, short (title ≤ 12 words, body ≤ 30 words). Either a story arc
     (problem → why → fix → payoff) or a numbered list ("num": "01").
   - Last: a quotable line + a CTA chip ("Save this…" or "Send this to…").
   - Handle "@zqaiconsulting". Same honesty rules as the Reel.
3. `python3 carousels/make.py carousels/DATE-slug.json` (set "out" to "out/DATE-slug"), view every PNG, then copy
   the PNGs into carousels/ (names DATE-slug-01.png …), commit, push.

## Post (Buffer)
- URLs: always use the pushed commit's full SHA (`git rev-parse HEAD`), never `main`:
  https://raw.githubusercontent.com/rumpertstil716/people-skills-videos/<SHA>/<path>. curl -I each → HTTP 200.
  Never delete or rename files in videos/ or carousels/: scheduled posts point at them.
- Buffer: organization 6b0f78d25cb857fdbc13e2f5, Instagram channel 6b0f7be18541f09ecb14883e, schedulingType automatic,
  mode customScheduled.
  - Reel: type reel, shouldShareToFeed true, isAiGenerated true, dueAt DATE 18:47 America/Edmonton (shareNow if past).
  - Carousel: type post, shouldShareToFeed true, one image asset per slide in order with altText = the slide text,
    dueAt TOMORROW 12:13 America/Edmonton.
- Captions: hook line, 2–5 short lines of value, a question + "👇", a save/share line, then 12–15 hashtags
  (mix specific + medium + broad). Reel captions add "Follow for a daily level up."
- Free Buffer plan holds 10 scheduled posts: if create_post fails for the limit, stop and report it.
