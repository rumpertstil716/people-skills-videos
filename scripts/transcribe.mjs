// OPTIONAL: replace the estimated caption timings with exact word timings from Whisper.
// Usage: npm run transcribe:video1
// First run downloads whisper.cpp and a ~150 MB English model into ./whisper (one time).
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {downloadWhisperModel, installWhisperCpp, toCaptions, transcribe} from '@remotion/install-whisper-cpp';

const videoKey = process.argv[2] ?? 'video1';
const root = process.cwd();
const whisperPath = path.join(root, 'whisper');
const version = '1.5.5';
const model = 'base.en';

const mp3 = path.join(root, 'public', `${videoKey}-voiceover.mp3`);
const wav = path.join(root, 'public', `${videoKey}-voiceover.wav`);
const out = path.join(root, 'src', 'scripts', `${videoKey}.captions.json`);

if (!fs.existsSync(mp3)) {
	console.error(`Missing ${mp3}. Run "npm run fetch-audio" first.`);
	process.exit(1);
}

await installWhisperCpp({to: whisperPath, version});
await downloadWhisperModel({model, folder: whisperPath});

// Whisper needs 16 kHz WAV.
execSync(`npx remotion ffmpeg -y -i "${mp3}" -ar 16000 -ac 1 "${wav}"`, {stdio: 'inherit'});

const output = await transcribe({
	inputPath: wav,
	whisperPath,
	whisperCppVersion: version,
	model,
	tokenLevelTimestamps: true,
});
const {captions} = toCaptions({whisperCppOutput: output});
// Whisper tokens can be word pieces: a token without a leading space continues the previous word.
const words = [];
for (const c of captions) {
	const raw = c.text;
	if (!raw.trim() || /^\[.*\]$/.test(raw.trim())) continue;
	const continues = words.length > 0 && !raw.startsWith(' ');
	if (continues) {
		const last = words[words.length - 1];
		last.text += raw.trim();
		last.endMs = Math.round(c.endMs);
	} else {
		words.push({text: raw.trim(), startMs: Math.round(c.startMs), endMs: Math.round(c.endMs)});
	}
}

fs.writeFileSync(out, JSON.stringify(words, null, 1));
fs.unlinkSync(wav);
console.log(`Wrote ${words.length} words to ${path.relative(root, out)}`);
