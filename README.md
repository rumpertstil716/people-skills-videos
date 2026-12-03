# People Skills Videos (Remotion template)

Animated 9:16 Reels / Shorts: two flat characters ("Calm" in blue, "Other" in orange), speech bubbles, wrong/right labels, number badges and word-by-word captions. Each video is one data file.

## First run (Windows)

1. Unzip this folder somewhere, e.g. `Documents\people-skills-videos`.
2. Open that folder in Claude Desktop's **Code** tab (or a terminal in that folder).
3. Run:

```
npm install
npm run dev
```

`npm run dev` downloads the voiceover and music into `public\`, then opens Remotion Studio (usually http://localhost:3000). Pick **StopDefendingYourself** to preview.

## Render the video

```
npm run render:video1
```

The file is saved to `out\video1.mp4`.

## Exact caption timings (optional)

Captions use estimated word timings from the voiceover's line timings. For exact timings run:

```
npm run transcribe:video1
```

The first run downloads Whisper (about 150 MB). It rewrites `src\scripts\video1.captions.json`.

## Make a new video

1. Copy `src\scripts\video1.ts` to `video2.ts` and change `id`, `title`, the audio URLs/file names and the `scenes`.
2. Create `src\scripts\video2.captions.json` (start with `[]`, then run `node scripts/transcribe.mjs video2`).
3. Add it to `src\scripts\index.ts`.

### Scene options

| Field | What it does |
| --- | --- |
| `start` | Scene start, seconds from the start of the video |
| `label` | Pill at the top: `wrong` (red ✕), `right` (green ✓), `accent` (amber) |
| `badge` | Big amber number |
| `headlines` | Big text lines; `size`, `color`, `at`, optional `highlight` word |
| `bubble` | Speech bubble from `calm` or `other`; `kind` wrong/right/neutral, `emphasis` words, `thinkingFor` shows "..." first |
| `slam` | Text that slams in, e.g. "ARGUMENT" |
| `calm` / `other` | `pose`: neutral, relaxed, smiling, tense, pointing, raisedPalm, armsCrossed, nodding, angry. `mood`: neutral, tense, angry, happy, soft, thinking. `visible: false` hides a character |

Colours, sizes and positions live in `src\theme.ts`.
