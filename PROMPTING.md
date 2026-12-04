# How every agent in this pipeline is prompted

Qasim's rule: before writing a topic, script or video, every agent learns from the reference slides in
`references/prompting/01.png` to `06.png` (a creator's "Bad vs Good vs Great prompt" guide, based on Anthropic's
prompting best practices). Open and read all six images first. This file condenses them.

## The formula (slide 06)
1. **Role**: tell the agent who it is ("You are a short-form scriptwriter for a self-improvement Instagram").
2. **Context**: the audience, the goal and the real source material (the topic, the timings, the previous video).
3. **Task**: one clear job, said directly.
4. **Rules**: say what TO do and give hard limits (word counts, seconds, 3 versions, 5 words max on screen).
5. **Format**: exactly how the answer must look (JSON shape, file path, table).
+ **Examples**: add 3–5 examples when the format matters. This is one of the most reliable ways to steer output.

## Patterns the slides use in every "Great" prompt
- **Role + audience** named up front.
- **Real data / source text pasted in**, never "make something about X" from nothing (slides 04, 05).
- **Payoff first, not an intro** (slide 02: "open with the payoff").
- **Several versions, then pick** (slide 02: question / bold claim / short story; slide 03: write 10, pick the best 3).
- **Hard limits**: under 60 words, 5 words max on screen, 60 characters, timestamps.
- **"Previous context"** line: what happened last time and what to avoid.
- **Honesty rule**: no clickbait; promise only what the video delivers; "if you're unsure, say so" or "say what is
  missing" (slides 01, 03, 04).
- **Priority order**: tell it what to fix first (slide 04).
- Ends with "Write the [thing]. Think step by step."

## How this pipeline applies it
- Every agent brief in `agents/` is written in Role / Context / Task / Rules / Format / Examples. The orchestrator fills
  in the `{{...}}` slots with real material (today's topic, yesterday's topic, timings, file paths) before spawning.
- Never send an agent a one-line ask. Always paste the source material it needs.
- Every builder writes 3 versions of the hook, then picks one and says why.
- Every builder ends its answer with a "Missing / unsure" line (empty if nothing).
- The Opus reviewer checks the work AGAINST THE CONTEXT it was given (does the script match the topic, the hook match
  the payoff, the scenes match the timings, the caption match the video) and scores each rule.
