// One-off: detect silence ranges in the raw Instagram-PostgreSQL recording so we can
// decide which empty spaces to cut. Usage: node scripts/detect-silence.mjs <input> [noiseDb] [minDur]
import {spawnSync} from 'node:child_process';
import {readdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const studio = fileURLToPath(new URL('..', import.meta.url));
const input = process.argv[2];
const noiseDb = process.argv[3] ?? '-30dB';
const minDur = process.argv[4] ?? '0.6';
if (!input) throw new Error('Usage: node scripts/detect-silence.mjs <input> [noiseDb] [minDur]');

const remotionDir = join(studio, 'node_modules', '@remotion');
const compositor = readdirSync(remotionDir).find((d) => d.startsWith('compositor-'));
const FF = join(remotionDir, compositor, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');

const r = spawnSync(FF, ['-hide_banner', '-i', input, '-vn', '-af', `silencedetect=noise=${noiseDb}:d=${minDur}`, '-f', 'null', '-'], {encoding: 'utf8', maxBuffer: 1 << 29});
const err = r.stderr ?? '';
const starts = [...err.matchAll(/silence_start:\s*([\d.]+)/g)].map((m) => +m[1]);
const ends = [...err.matchAll(/silence_end:\s*([\d.]+)\s*\|\s*silence_duration:\s*([\d.]+)/g)].map((m) => ({end: +m[1], dur: +m[2]}));
const ranges = starts.map((s, i) => ({start: s, end: ends[i]?.end ?? s, dur: ends[i]?.dur ?? 0}));
writeFileSync(join(studio, 'episodes', 'instagram-postgresql-scaling', 'silence.json'), JSON.stringify({durationStderr: err.slice(0, 200), ranges}, null, 2));
console.log(`Found ${ranges.length} silence ranges.`);
for (const rr of ranges) console.log(`  ${rr.start.toFixed(2)}s -> ${rr.end.toFixed(2)}s  (${rr.dur.toFixed(2)}s)`);
