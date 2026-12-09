// Prepare a regular video's media from episodes/<slug>/source.json (written by new-episode.mjs).
// Usage (from the studio folder): node scripts/prep-media.mjs <slug> [--force]
//
//   face video  -> public/videos/<slug>/video/face.mp4   black bars cropped, 30 fps, AUDIO STRIPPED (-an),
//                  at most 1080 px tall. The talking-head file has its own audio; the video only ever plays
//                  muted, and the voice comes from voiceover.mp3 alone, so it is never doubled.
//   voiceover   -> public/videos/<slug>/audio/voiceover.mp3  from --voiceover (converted if not mp3), or, when
//                  there is no separate voiceover, extracted from the talking-head video itself (same take,
//                  so it is in sync by construction).
//   media.json  -> episodes/<slug>/media.json  {width, height, aspect, crop, duration, voiceoverDuration}
//
// Uses Remotion's bundled ffmpeg directly (ffmpeg is not on the PATH, and `npx remotion ffmpeg` mangles
// filter strings that contain commas). Re-encoding a long 4K file takes a while: run it in the background.
import {spawnSync} from 'node:child_process';
import {copyFileSync, existsSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {extname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const studio = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('--'));
const force = args.includes('--force');
if (!slug) throw new Error('Usage: node scripts/prep-media.mjs <slug> [--force]');

const epDir = join(studio, 'episodes', slug);
const srcFile = join(epDir, 'source.json');
if (!existsSync(srcFile)) throw new Error(`No ${srcFile}. Run: node scripts/new-episode.mjs ${slug} --video=<file>`);
const source = JSON.parse(readFileSync(srcFile, 'utf8'));
if (!source.video || !existsSync(source.video)) throw new Error(`Talking-head video not found: ${source.video}`);

// Remotion's bundled ffmpeg (node_modules/@remotion/compositor-<platform>/ffmpeg[.exe])
const remotionDir = join(studio, 'node_modules', '@remotion');
const compositor = readdirSync(remotionDir).find((d) => d.startsWith('compositor-'));
if (!compositor) throw new Error('Remotion compositor not installed; run npm i in the studio');
const FF = join(remotionDir, compositor, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');

const ff = (ffArgs, {inherit = false} = {}) => {
  const r = spawnSync(FF, ffArgs, {encoding: 'utf8', maxBuffer: 1 << 28, stdio: inherit ? ['ignore', 'inherit', 'inherit'] : 'pipe'});
  return {code: r.status, err: r.stderr ?? ''};
};
const probe = (file) => {
  const {err} = ff(['-hide_banner', '-i', file]);
  const d = /Duration: (\d+):(\d+):([\d.]+)/.exec(err);
  const v = /Stream #[^\n]*Video:[^\n]*?(\d{2,5})x(\d{2,5})/.exec(err);
  return {duration: d ? +d[1] * 3600 + +d[2] * 60 + +d[3] : 0, width: v ? +v[1] : 0, height: v ? +v[2] : 0, hasAudio: /Stream #[^\n]*Audio:/.test(err)};
};

const info = probe(source.video);
if (!info.duration || !info.width) throw new Error(`Could not read ${source.video}`);
console.log(`Source: ${info.width}x${info.height}, ${info.duration.toFixed(2)}s, audio: ${info.hasAudio ? 'yes (will be stripped)' : 'no'}`);

// 1. Black-bar crop: sample a few moments and keep the crop most of them agree on.
const crops = {};
for (const f of [0.12, 0.3, 0.5, 0.7, 0.88]) {
  const {err} = ff(['-hide_banner', '-ss', String((info.duration * f).toFixed(2)), '-i', source.video, '-t', '2', '-vf', 'cropdetect=24:2:0', '-f', 'null', '-']);
  const all = [...err.matchAll(/crop=(\d+):(\d+):(\d+):(\d+)/g)];
  if (all.length) {
    const c = all[all.length - 1][0];
    crops[c] = (crops[c] ?? 0) + 1;
  }
}
let crop = Object.entries(crops).sort((a, b) => b[1] - a[1])[0]?.[0];
let [cw, ch, cx, cy] = crop ? crop.slice(5).split(':').map(Number) : [info.width, info.height, 0, 0];
// Ignore tiny crops (noise) and keep dimensions even for H.264.
if (info.width - cw < 8 && info.height - ch < 8) [cw, ch, cx, cy] = [info.width, info.height, 0, 0];
cw -= cw % 2;
ch -= ch % 2;
const cropped = cw !== info.width || ch !== info.height;
console.log(cropped ? `Black bars found: crop=${cw}:${ch}:${cx}:${cy}` : 'No black bars to crop');

// 2. Muted working copy of the face video.
const face = join(studio, 'public', 'videos', slug, 'video', 'face.mp4');
const filters = [];
if (cropped) filters.push(`crop=${cw}:${ch}:${cx}:${cy}`);
if (ch > 1080) filters.push('scale=-2:1080');
if (force || !existsSync(face)) {
  console.log('Encoding muted face.mp4 (30 fps)… this can take several minutes for a long video.');
  const r = ff(
    ['-hide_banner', '-v', 'error', '-nostats', '-y', '-i', source.video, ...(filters.length ? ['-vf', filters.join(',')] : []), '-r', '30', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', face],
    {inherit: true},
  );
  if (r.code !== 0) throw new Error('ffmpeg failed while encoding face.mp4');
} else console.log('face.mp4 already exists (pass --force to re-encode)');
const faceInfo = probe(face);
if (faceInfo.hasAudio) throw new Error('face.mp4 still has an audio stream; it must be muted. Re-run with --force.');

// 3. Voiceover.
const vo = join(studio, 'public', 'videos', slug, 'audio', 'voiceover.mp3');
if (force || !existsSync(vo)) {
  if (source.voiceover) {
    if (extname(source.voiceover).toLowerCase() === '.mp3') copyFileSync(source.voiceover, vo);
    else if (ff(['-hide_banner', '-v', 'error', '-y', '-i', source.voiceover, '-codec:a', 'libmp3lame', '-q:a', '2', vo]).code !== 0) throw new Error('Could not convert the voiceover to mp3');
    console.log('Voiceover copied from the separate voice file');
  } else {
    if (!info.hasAudio) throw new Error('No voiceover given and the video has no audio. Pass --voiceover= to new-episode.mjs.');
    if (ff(['-hide_banner', '-v', 'error', '-y', '-i', source.video, '-vn', '-codec:a', 'libmp3lame', '-q:a', '2', vo]).code !== 0) throw new Error('Could not extract the voice from the video');
    console.log('Voiceover extracted from the talking-head video (same take, in sync)');
  }
}
const voInfo = probe(vo);

// 4. Sync check: picture and voice share one timeline, so their lengths must match.
const diff = Math.abs(voInfo.duration - faceInfo.duration);
if (diff > 0.5) {
  console.log(`\nWARNING: voiceover is ${voInfo.duration.toFixed(2)}s but the face video is ${faceInfo.duration.toFixed(2)}s (${diff.toFixed(2)}s apart).`);
  console.log('Lips will drift unless both come from the same take, uncut. Ask Adil which one was trimmed before building.');
}

const media = {
  width: faceInfo.width,
  height: faceInfo.height,
  aspect: +(faceInfo.width / faceInfo.height).toFixed(4),
  crop: cropped ? {w: cw, h: ch, x: cx, y: cy} : null,
  duration: +faceInfo.duration.toFixed(2),
  voiceoverDuration: +voInfo.duration.toFixed(2),
};
writeFileSync(join(epDir, 'media.json'), JSON.stringify(media, null, 2) + '\n');
console.log(`\nface.mp4 ${media.width}x${media.height} (aspect ${media.aspect}), ${media.duration}s · voiceover ${media.voiceoverDuration}s`);
console.log(`Next: write episodes/${slug}/voiceover-${source.lang ?? 'en'}.txt (spoken words only), then node scripts/transcribe.mjs ${slug}`);
