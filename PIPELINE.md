# Daily content pipeline (followed by the scheduled task, runs in the cloud)

Every day: ONE animated hype Reel (posts 18:47) + ONE swipe carousel for the NEXT day (posts 12:13).
Instagram account: @zqaiconsulting (Buffer still lists it as zobothehobo716; same account).
Audience: young people (teens to late 20s) who want to improve themselves. Topics: self-improvement and
motivation: gym/discipline, procrastination, phone addiction, confidence, people skills, mindset, money habits.
The bar: a viewer must WANT to keep watching, feel seen, and feel hyped to act today. Never boring, never preachy.

## Setup (fresh cloud session)
1. Clone this repo (push access), `npm ci`, `pip install --break-system-packages kokoro-onnx soundfile numpy scipy pillow`.
2. Only if falling back to Kokoro: model (GitHub release, ~350 MB) into ./kokoro:
   `curl -L -o kokoro/kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx`
   `curl -L -o kokoro/voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin`

## A. The Reel
Agents and their briefs: PROMPTING.md + agents/1..6 (fill every {{slot}} with real material before spawning).
Models: src/scripts/video4.ts (reflective style) and src/scripts/video3.ts (hype level-up style).
N = next number, ID = PascalCase id, DATE = today in America/Edmonton.
1. Topic + hook: agent 1. Script: agent 2 (JSON with lines, pauses, chimes, drop, swell, on_screen).
   Review the script with the reviewer BEFORE spending credits on voice.
2. Voice (vidIQ, premium): vidiq_voiceover_generate with voiceId "onwK4e9ZLuTAKqWW03F9" (Daniel, steady British
   narrator) and scriptLines = the line texts (audio tags allowed). ~15–20 credits. Download every lines[i].audioUrl
   to work/vN/lines/i.mp3.
3. Music (vidIQ): vidiq_audio_generate, model "elevenlabs_music_v2_5", instrumental true, durationSeconds = estimated
   length + 5 (max 60), a prompt describing the arc (intimate piano intro → warm groove under the list → build →
   near-silence at the drop → big emotional swell → soft resolve; or for hype: dark trap/cinematic build → drop on the
   level-up). Poll vidiq_job_poll, download to work/vN/music.mp3. 40 credits.
   Credit guard: call vidiq_balance first. Below 120 credits: skip vidIQ music and use tools/beat.py or
   tools/reflect_music.py. Below 40 or vidIQ tools missing: use Kokoro (old steps below) for the voice too.
4. Mix: write work/vN.mix.json (see the docstring of tools/audio/vidiq_mix.py; "chimes", "drop", "swell" from agent 2;
   "swell_src" = a loud, full part of the music, find it by RMS), run `python3 tools/audio/vidiq_mix.py work/vN.mix.json`,
   then `ffmpeg -y -i work/vN.mix.wav -b:a 256k public/videoN-mix.mp3`. It prints voice-over-music dB per line
   (want ≥ 9 on every line) and writes work/vN.timings.json + work/vN.cap.json.
5. Captions: `cp work/vN.cap.json src/scripts/videoN.captions.json` (digits/"#1" already done).
6. Scenes: agent 3 writes src/scripts/videoN.ts with voiceover {file: 'videoN-mix.mp3', volume: 1} and no music field.
7. `npx tsc --noEmit`, render: `npx remotion render ID out/videoN.mp4 --browser-executable=/usr/bin/google-chrome --concurrency=2`
   (~5 min for 55 s). Use --concurrency=1 for the final render: concurrency 2 once produced a tiled, corrupted frame (2026-12-05). Then scan the MP4 for broken frames before posting.
8. Extract 12+ frames (hook, every ~4 s, drop, payoff, CTA) and `ffmpeg -i out/videoN.mp4 -af ebur128=peak=true -f null -`
   for the reviewer (agent 6). Fix and re-render until every score ≥ 8 (max 2 rounds).
8b. Cover: render the cover still (`npx remotion still ID out/videoN-cover.png --frame=<last frame - 10>`), draw the
   3:4 crop box on a copy, and include it in the review. Buffer: video.metadata.thumbnailOffset = (durationSeconds - 0.4) * 1000.
8c. Scorecard: a NEW blind Opus agent scores video + cover + caption + hashtags out of 100 with agents/7-scorecard.md.
   Target 100; ship at ≥ 85 with no category below 70%; otherwise fix and re-score with another new agent (max 2 rounds).
   Append the scorecard to SCORES.md (date, post, each category, total, fixes applied).
9. Copy to videos/DATE-kebab-title.mp4, add a TOPICS.md row, commit, push to main.

Fallback voice (Kokoro, free): lines to work/vN.json ("line|0.6" pauses), `python3 tools/tts.py work/vN.json work/vN am_fenrir 1.12`,
EQ `ffmpeg -y -i work/vN.wav -af "highpass=f=90,equalizer=f=250:t=o:w=1:g=-5,equalizer=f=3200:t=o:w=1.5:g=6,equalizer=f=7500:t=o:w=1:g=4,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=7" -b:a 192k public/videoN-voiceover.mp3`,
captions via tools/captions.py, original beat via tools/beat.py (music volume 0.12–0.15).

## B. The carousel (for TOMORROW 12:13)
Briefs: agents/1 (topic + hooks) and agents/4 (copy); captions agents/5; review agents/6.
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
- Carousels are scored with the same scorecard (slide 1 counts as the thumbnail; video section = the slides).
- URLs: always use the pushed commit's full SHA (`git rev-parse HEAD`), never `main`:
  https://raw.githubusercontent.com/rumpertstil716/people-skills-videos/<SHA>/<path>. curl -I each → HTTP 200.
  Never delete or rename files in videos/ or carousels/: scheduled posts point at them.
- Buffer: organization 6b0f78d25cb857fdbc13e2f5, Instagram channel 6b0f7be18541f09ecb14883e, schedulingType automatic,
  mode customScheduled.
  - Reel: type reel, shouldShareToFeed true, isAiGenerated true, dueAt DATE 18:47 America/Edmonton (shareNow if past).
  - Carousel: type post, shouldShareToFeed true, one image asset per slide in order with altText = the slide text,
    dueAt TOMORROW 12:13 America/Edmonton.
- Captions: hook line, 2–5 short lines of value, a question + "👇", a save/share line, then 12–15 hashtags
  (mix specific + medium + broad). Reel captions add "Follow for one life skill a day."
- Free Buffer plan holds 10 scheduled posts: if create_post fails for the limit, stop and report it.
