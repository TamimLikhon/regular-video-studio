// One-off: remove duplicate-take ranges (stutters/restarts caught after transcription) from the
// already-prepped, already-synced face.mp4 + voiceover.mp3 for instagram-postgresql-scaling.
// Each range is cut independently from each file (video frame-exact, audio duration-exact) at the
// SAME timestamps, then the pieces are concatenated. Overwrites face.mp4 and voiceover.mp3 in place
// (originals kept as .bak) and updates media.json's durations.
import {spawnSync} from 'node:child_process';
import {copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const studio = fileURLToPath(new URL('..', import.meta.url));
const slug = 'instagram-postgresql-scaling';
const pub = join(studio, 'public', 'videos', slug);
const videoFile = join(pub, 'video', 'face.mp4');
const audioFile = join(pub, 'audio', 'voiceover.mp3');
const mediaFile = join(studio, 'episodes', slug, 'media.json');

// [start, end) ranges to remove, seconds, on the current (post silence-cut) timeline.
// Round 2 (verified against raw whisper word timings + ffmpeg silencedetect before cutting):
//   453.2-457.78   first take "So let's move to another platform." (kept take: "...another problem.")
//   1055.3-1058.25 stutter "imagine you have eight," (kept take: "imagine you have eight logical shards...")
//   1350.4-1355.9  ~5.5s dead air before "Now, let's put everything together."
//   1385.05-1394.46 aborted restart "PostgreSQL's internal using PL/pgSQL" (kept: "...which is PostgreSQL's internal programming language.")
//   1409.55-1428.9 ~19.3s dead air (long pause) before "they wanted to avoid adding..."
//   1459.9-1462.5  false start "there's" (kept take: "there's one thing worth understanding.")
//   1500.6-1506.1  ad-libbed "When comes the result of that solution" (cut straight to "PostgreSQL Kept Scaling")
//   1669.15-1671.05 false start "Instagram" (kept take: "Instagram's 64-bit ID system...")
const REMOVE = [
  [1097.54, 1102.74],
];

const remotionDir = join(studio, 'node_modules', '@remotion');
const compositor = readdirSync(remotionDir).find((d) => d.startsWith('compositor-'));
const FF = join(remotionDir, compositor, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
const ff = (args) => spawnSync(FF, args, {encoding: 'utf8', maxBuffer: 1 << 29});
const probe = (file) => {
  const {stderr: err} = ff(['-hide_banner', '-i', file]);
  const d = /Duration: (\d+):(\d+):([\d.]+)/.exec(err ?? '');
  const fpsM = /, ([\d.]+) fps,/.exec(err ?? '');
  return {duration: d ? +d[1] * 3600 + +d[2] * 60 + +d[3] : 0, fps: fpsM ? +fpsM[1] : 30};
};
const realDuration = (file) => {
  const {stderr: err} = ff(['-hide_banner', '-i', file, '-map', '0', '-c', 'copy', '-f', 'null', '-']);
  const matches = [...(err ?? '').matchAll(/time=(\d+):(\d+):([\d.]+)/g)];
  if (!matches.length) return 0;
  const m = matches[matches.length - 1];
  return +m[1] * 3600 + +m[2] * 60 + +m[3];
};

const {duration: vTotal, fps} = probe(videoFile);
const {duration: aTotal} = probe(audioFile);
console.log(`video: ${vTotal.toFixed(2)}s @ ${fps}fps, audio: ${aTotal.toFixed(2)}s`);

const frameDur = 1 / fps;
const snap = (s) => Math.round(s / frameDur) * frameDur;
const removedSnapped = REMOVE.map(([s, e]) => [snap(s), snap(e)]).sort((a, b) => a[0] - b[0]);

const keep = [];
let cursor = 0;
for (const [s, e] of removedSnapped) {
  if (s > cursor) keep.push([cursor, s]);
  cursor = Math.max(cursor, e);
}
if (cursor < vTotal) keep.push([cursor, vTotal]);
console.log(`Removing ${removedSnapped.length} duplicate-take ranges, keeping ${keep.length} segments.`);
const keptSeconds = keep.reduce((a, [s, e]) => a + (e - s), 0);
console.log(`New duration: ${keptSeconds.toFixed(3)}s (removed ${(vTotal - keptSeconds).toFixed(2)}s)`);

const tmpDir = join(studio, 'episodes', slug, 'dup-cut-parts');
rmSync(tmpDir, {recursive: true, force: true});
mkdirSync(tmpDir, {recursive: true});

const vList = [];
const aList = [];
keep.forEach(([s, e], i) => {
  const idx = String(i).padStart(3, '0');
  const vFile = join(tmpDir, `v${idx}.mp4`);
  const aFile = join(tmpDir, `a${idx}.wav`);
  const nFrames = Math.round((e - s) * fps);
  const exactDur = nFrames / fps;
  const rv = ff(['-hide_banner', '-v', 'error', '-y', '-ss', s.toFixed(4), '-i', videoFile, '-an', '-frames:v', String(nFrames), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps), vFile]);
  if (rv.status !== 0) throw new Error(`video cut failed on segment ${i}: ${rv.stderr}`);
  const ra = ff(['-hide_banner', '-v', 'error', '-y', '-ss', s.toFixed(4), '-t', exactDur.toFixed(6), '-i', audioFile, '-c:a', 'pcm_s16le', aFile]);
  if (ra.status !== 0) throw new Error(`audio cut failed on segment ${i}: ${ra.stderr}`);
  vList.push(`file '${vFile.replace(/'/g, "'\\''")}'`);
  aList.push(`file '${aFile.replace(/'/g, "'\\''")}'`);
});

const vListFile = join(tmpDir, 'vlist.txt');
const aListFile = join(tmpDir, 'alist.txt');
writeFileSync(vListFile, vList.join('\n') + '\n');
writeFileSync(aListFile, aList.join('\n') + '\n');

const newVideo = join(tmpDir, 'new-face.mp4');
const newAudioWav = join(tmpDir, 'new-voice.wav');
const newAudioMp3 = join(tmpDir, 'new-voice.mp3');
console.log('Concatenating video…');
let r = ff(['-hide_banner', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', vListFile, '-c', 'copy', '-movflags', '+faststart', newVideo]);
if (r.status !== 0) throw new Error(`video concat failed: ${r.stderr}`);
console.log('Concatenating audio…');
r = ff(['-hide_banner', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', aListFile, '-c', 'copy', newAudioWav]);
if (r.status !== 0) throw new Error(`audio concat failed: ${r.stderr}`);
console.log('Encoding final mp3…');
r = ff(['-hide_banner', '-v', 'error', '-y', '-i', newAudioWav, '-codec:a', 'libmp3lame', '-q:a', '2', newAudioMp3]);
if (r.status !== 0) throw new Error(`mp3 encode failed: ${r.stderr}`);

const newVDur = realDuration(newVideo);
const newADur = realDuration(newAudioMp3);
console.log(`New video: ${newVDur.toFixed(3)}s, new audio: ${newADur.toFixed(3)}s, drift: ${(newADur - newVDur).toFixed(3)}s`);
if (Math.abs(newADur - newVDur) > 0.5) throw new Error('Drift exceeds 0.5s after duplicate-take removal - aborting swap.');

if (!existsSync(videoFile + '.bak')) copyFileSync(videoFile, videoFile + '.bak');
if (!existsSync(audioFile + '.bak')) copyFileSync(audioFile, audioFile + '.bak');
renameSync(newVideo, videoFile);
renameSync(newAudioMp3, audioFile);
rmSync(tmpDir, {recursive: true, force: true});

const media = JSON.parse(readFileSync(mediaFile, 'utf8'));
media.duration = +newVDur.toFixed(2);
media.voiceoverDuration = +newADur.toFixed(2);
writeFileSync(mediaFile, JSON.stringify(media, null, 2) + '\n');
console.log('media.json updated. Re-run: node scripts/transcribe.mjs instagram-postgresql-scaling');
