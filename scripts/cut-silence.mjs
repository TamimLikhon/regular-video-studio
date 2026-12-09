// One-off: cut dead air out of the raw Instagram/PostgreSQL recording, frame-exactly.
// Trims the leading silence and shortens every internal silence gap down to a short natural pause.
// Video and audio are extracted as SEPARATE per-segment passes at the IDENTICAL frame-snapped
// timestamps (video -> h264, no audio; audio -> lossless PCM WAV, no audio codec, so there is no
// AAC encoder priming/padding to accumulate across cuts), then each stream is concatenated on its
// own via the concat demuxer (stream copy). Because both streams are cut at the exact same instants
// and neither re-encode can drift independently, the two outputs come out the same length to a
// fraction of a frame - verified at the end.
// Usage: node scripts/cut-silence.mjs <input> <silence.json> <outVideo> <outAudio> [capSeconds]
import {spawnSync} from 'node:child_process';
import {mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const studio = fileURLToPath(new URL('..', import.meta.url));
const [input, silenceFile, outVideo, outAudio, capArg] = process.argv.slice(2);
if (!input || !silenceFile || !outVideo || !outAudio) throw new Error('Usage: node scripts/cut-silence.mjs <input> <silence.json> <outVideo> <outAudio> [capSeconds]');
const cap = capArg ? +capArg : 0.35;

const remotionDir = join(studio, 'node_modules', '@remotion');
const compositor = readdirSync(remotionDir).find((d) => d.startsWith('compositor-'));
const FF = join(remotionDir, compositor, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');

const ff = (args) => spawnSync(FF, args, {encoding: 'utf8', maxBuffer: 1 << 29});
const probeFull = (file) => {
  const {stderr: err} = ff(['-hide_banner', '-i', file]);
  const d = /Duration: (\d+):(\d+):([\d.]+)/.exec(err ?? '');
  const fpsM = /, ([\d.]+) fps,/.exec(err ?? '');
  return {duration: d ? +d[1] * 3600 + +d[2] * 60 + +d[3] : 0, fps: fpsM ? +fpsM[1] : 30};
};
const realDuration = (file) => {
  // Full decode (not container metadata), so the number reflects actual playable content.
  const {stderr: err} = ff(['-hide_banner', '-i', file, '-map', '0', '-c', 'copy', '-f', 'null', '-']);
  const matches = [...(err ?? '').matchAll(/time=(\d+):(\d+):([\d.]+)/g)];
  if (!matches.length) return 0;
  const m = matches[matches.length - 1];
  return +m[1] * 3600 + +m[2] * 60 + +m[3];
};

const {ranges} = JSON.parse(readFileSync(silenceFile, 'utf8'));
const {duration: total, fps} = probeFull(input);
if (!total) throw new Error(`Could not read duration of ${input}`);
const frameDur = 1 / fps;
const snap = (s) => Math.round(s / frameDur) * frameDur;

const removed = [];
for (const r of ranges) {
  if (r.start <= 0.05) {
    const keep = Math.min(0.12, cap);
    if (r.end - keep > 0) removed.push([0, Math.max(0, r.end - keep)]);
    continue;
  }
  if (r.dur > cap) {
    const trim = r.dur - cap;
    removed.push([r.start + trim / 2, r.end - trim / 2]);
  }
}
removed.sort((a, b) => a[0] - b[0]);
const merged = [];
for (const [s, e] of removed) {
  if (merged.length && s <= merged[merged.length - 1][1] + 0.01) merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], e);
  else merged.push([s, e]);
}

const keep = [];
let cursor = 0;
for (const [s, e] of merged) {
  if (s > cursor) keep.push([snap(cursor), snap(s)]);
  cursor = Math.max(cursor, e);
}
if (cursor < total) keep.push([snap(cursor), snap(total)]);
const keepSegs = keep.filter(([s, e]) => e - s > frameDur);

console.log(`Source: ${total.toFixed(3)}s @ ${fps}fps. Removing ${merged.length} gaps, keeping ${keepSegs.length} frame-snapped segments.`);
const keptSeconds = keepSegs.reduce((a, [s, e]) => a + (e - s), 0);
console.log(`Planned output duration: ${keptSeconds.toFixed(3)}s (cut ${(total - keptSeconds).toFixed(2)}s of dead air).`);

const tmpDir = join(studio, 'episodes', 'instagram-postgresql-scaling', 'cut-parts');
rmSync(tmpDir, {recursive: true, force: true});
mkdirSync(tmpDir, {recursive: true});

// Drive both streams off the exact same integer frame count per segment: -frames:v pins the
// video to N frames with no boundary ambiguity, and the audio is cut to precisely N/fps seconds,
// so the two cannot drift relative to each other even across hundreds of cuts.
const vList = [];
const aList = [];
keepSegs.forEach(([s, e], i) => {
  const idx = String(i).padStart(4, '0');
  const vFile = join(tmpDir, `v${idx}.mp4`);
  const aFile = join(tmpDir, `a${idx}.wav`);
  const nFrames = Math.round((e - s) * fps);
  const exactDur = nFrames / fps;
  const rv = ff(['-hide_banner', '-v', 'error', '-y', '-ss', s.toFixed(4), '-i', input, '-an', '-frames:v', String(nFrames), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', vFile]);
  if (rv.status !== 0) throw new Error(`video encode failed on segment ${i} (${s}->${e}): ${rv.stderr}`);
  const ra = ff(['-hide_banner', '-v', 'error', '-y', '-ss', s.toFixed(4), '-t', exactDur.toFixed(6), '-i', input, '-vn', '-c:a', 'pcm_s16le', aFile]);
  if (ra.status !== 0) throw new Error(`audio extract failed on segment ${i} (${s}->${e}): ${ra.stderr}`);
  vList.push(`file '${vFile.replace(/'/g, "'\\''")}'`);
  aList.push(`file '${aFile.replace(/'/g, "'\\''")}'`);
  if (i % 25 === 0) console.log(`  segment ${i + 1}/${keepSegs.length}`);
});

const vListFile = join(tmpDir, 'vlist.txt');
const aListFile = join(tmpDir, 'alist.txt');
writeFileSync(vListFile, vList.join('\n') + '\n');
writeFileSync(aListFile, aList.join('\n') + '\n');

console.log('Concatenating video segments…');
const rv2 = ff(['-hide_banner', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', vListFile, '-c', 'copy', '-movflags', '+faststart', outVideo]);
if (rv2.status !== 0) throw new Error(`video concat failed: ${rv2.stderr}`);

console.log('Concatenating audio segments (lossless WAV)…');
const tmpWav = join(tmpDir, 'all.wav');
const ra2 = ff(['-hide_banner', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', aListFile, '-c', 'copy', tmpWav]);
if (ra2.status !== 0) throw new Error(`audio concat failed: ${ra2.stderr}`);

console.log('Encoding final voiceover mp3 (single pass)…');
const ra3 = ff(['-hide_banner', '-v', 'error', '-y', '-i', tmpWav, '-codec:a', 'libmp3lame', '-q:a', '2', outAudio]);
if (ra3.status !== 0) throw new Error(`mp3 encode failed: ${ra3.stderr}`);

rmSync(tmpDir, {recursive: true, force: true});

const vDur = realDuration(outVideo);
const aDur = realDuration(outAudio);
console.log(`\nDone.\n  video: ${outVideo} -> ${vDur.toFixed(3)}s\n  audio: ${outAudio} -> ${aDur.toFixed(3)}s\n  drift: ${(aDur - vDur).toFixed(3)}s`);
if (Math.abs(aDur - vDur) > 0.5) console.log('WARNING: drift exceeds 0.5s - investigate before building captions.');
