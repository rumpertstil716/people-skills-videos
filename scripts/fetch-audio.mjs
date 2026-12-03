// Downloads each video's voiceover and music into /public (skips files that already exist).
// Reads the URLs from src/scripts/*.ts so each new video only needs its data file.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scriptsDir = path.join(root, 'src', 'scripts');
const publicDir = path.join(root, 'public');
fs.mkdirSync(publicDir, {recursive: true});

const pairs = [];
for (const name of fs.readdirSync(scriptsDir)) {
	if (!name.endsWith('.ts')) continue;
	const src = fs.readFileSync(path.join(scriptsDir, name), 'utf8');
	const re = /file:\s*'([^']+)'\s*,\s*url:\s*'([^']+)'/g;
	let m;
	while ((m = re.exec(src))) pairs.push({file: m[1], url: m[2]});
}

for (const {file, url} of pairs) {
	const dest = path.join(publicDir, file);
	if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
		console.log(`✓ ${file} already downloaded`);
		continue;
	}
	process.stdout.write(`↓ ${file} ... `);
	const res = await fetch(url);
	if (!res.ok) {
		console.error(`failed (${res.status}). Download it by hand from ${url} and save it as public/${file}`);
		process.exitCode = 1;
		continue;
	}
	fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
	console.log('done');
}
