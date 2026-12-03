# Daily video pipeline (followed by the scheduled task)

Goal: one 30–40 s animated vertical Reel per day, posted to Instagram @zobothehobo716 via Buffer.
Style: motivational, reflective AND entertaining; a relatable mini-story with the two characters
(Calm = blue, the viewer stand-in; Other = orange, friend / coworker / inner voice), a turning point,
1–3 practical moves, one memorable line, and a reflective question to the viewer to comment on.

## Setup (fresh cloud session)
1. Clone this repo (push access), `npm ci`, `pip install kokoro-onnx soundfile`.
2. Kokoro model (GitHub release, ~350 MB) into ./kokoro:
   `curl -L -o kokoro/kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx`
   `curl -L -o kokoro/voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin`

## Make the video (N = next number, ID = PascalCase id, DATE = today in America/Edmonton)
1. Read TOPICS.md; pick a topic NOT used in the last 30 days, alternating category from yesterday.
2. Write 8–11 short spoken lines (~85–100 words total, ~33 s). Line 1 is the hook (a question or bold
   statement, < 3 s). Plain words, no invented statistics, no medical/legal claims, no promises.
   Write numbers as words ("two minutes") so the voice reads them well.
3. Save lines to work/vN.json, then: `python3 tools/tts.py work/vN.json work/vN am_michael 1.0`
4. `ffmpeg -y -i work/vN.wav -ar 44100 -b:a 160k public/videoN-voiceover.mp3`
5. `python3 tools/captions.py work/vN.timings.json src/scripts/videoN.captions.json`
6. Copy src/scripts/video2.ts to src/scripts/videoN.ts; one scene per line, scene `start` = that line's
   start from work/vN.timings.json; durationSeconds = total + 0.6. Reuse music file video1-music.mp3.
   Use labels / badges / bubbles / slams / headlines as in video2.ts. Headlines max ~6 words; bubbles
   max ~9 words. Vary poses and moods to act out the story. Register it in src/scripts/index.ts.
7. `npx tsc --noEmit`, then
   `npx remotion render ID out/videoN.mp4 --browser-executable=/usr/bin/google-chrome --concurrency=2`
   (use whatever Chrome/Chromium exists; drop the flag if none and let Remotion download one).
8. Check 5 frames with ffmpeg (text inside the frame, nothing overlapping, characters visible).
9. Copy to videos/DATE-kebab-title.mp4, add a TOPICS.md row, commit, push to main.

## Post
- Video URL: use the pushed commit's full SHA (`git rev-parse HEAD`), never `main` (GitHub caches `main`
  links for minutes and Buffer gets a 404):
  https://raw.githubusercontent.com/rumpertstil716/people-skills-videos/<SHA>/videos/<file>
  Confirm it returns HTTP 200 with curl -I before posting. Never delete or rename files in videos/:
  scheduled posts point at them.
- Buffer: organization 6b0f78d25cb857fdbc13e2f5, Instagram channel 6b0f7be18541f09ecb14883e.
  create_post with type reel, shouldShareToFeed true, isAiGenerated true, schedulingType automatic,
  mode customScheduled, dueAt DATE 18:47 America/Edmonton (if already past, shareNow).
- Caption: hook line, 3–6 short lines of value, the reflective question + "Tell me in the comments 👇",
  "Follow for one life skill a day.", one plain keyword sentence, then 12–15 relevant hashtags
  (mix specific + medium + broad).
