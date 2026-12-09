// Validate a regular video's beats.json: timing, readability, rotation, face layouts, files.
// Usage (from the studio folder): node scripts/check-beats.mjs <slug>
// Errors (exit 1) must be fixed; warnings are judgement calls — fix or justify them.
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const slug = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!slug) throw new Error('Usage: node scripts/check-beats.mjs <slug>');
const studio = fileURLToPath(new URL('..', import.meta.url));
const pub = join(studio, 'public', 'videos', slug);
const ep = JSON.parse(readFileSync(join(studio, 'src', 'videos', slug, 'beats.json'), 'utf8'));
const capFile = join(studio, 'src', 'videos', slug, 'captions.json');
const captions = existsSync(capFile) ? JSON.parse(readFileSync(capFile, 'utf8')) : [];

const errors = [];
const warns = [];
const E = (id, m) => errors.push(`${id}: ${m}`);
const W = (id, m) => warns.push(`${id}: ${m}`);

const MOTIONS = {
  poster: ['push-in', 'pull-out', 'pan-left', 'pan-right', 'rise', 'parallax', 'drift'],
  screenshot: ['focus-zoom', 'tilt-3d', 'push-in', 'pan-left', 'pan-right', 'rise', 'drift'],
  news: ['focus-zoom', 'tilt-3d', 'push-in', 'pan-left', 'pan-right', 'rise', 'drift', 'typewriter', 'mask-up'],
  chapter: ['draw', 'slam', 'mask-up'],
  title: ['slam', 'mask-up', 'split-words', 'blur-in', 'typewriter'],
  quote: ['slam', 'mask-up', 'split-words', 'blur-in', 'typewriter'],
  stat: ['count-up', 'slam'],
  code: ['type-code', 'line-by-line'],
  diagram: ['draw', 'build'],
};
const TRANSITIONS = ['cut', 'fade', 'whip-left', 'whip-right', 'wipe', 'zoom-through', 'glitch', 'iris', 'slide-up'];
const MARKS = ['underline', 'circle', 'box', 'cross', 'strike', 'highlight', 'check', 'arrow'];

const beats = ep.beats ?? [];
if (!beats.length) E('episode', 'no beats');

// Must match TRANSITION_FRAMES in src/lib/Transition.tsx (30 fps).
const FPS = 30;
const TRANS_FRAMES = {cut: 0, fade: 14, 'whip-left': 14, 'whip-right': 14, wipe: 18, 'zoom-through': 16, glitch: 14, iris: 18, 'slide-up': 14};

// Reading time: on-screen text must finish its entrance and then stay fully readable
// before the next beat starts clearing it. Reading speed ≈ 3.5 words/s, minimum hold 1.2 s.
const TEXT_KINDS = ['title', 'quote', 'chapter', 'stat'];
const textOf = (b) => {
  if (TEXT_KINDS.includes(b.kind)) return [b.kicker, b.title, b.body, b.label].filter(Boolean).join(' ');
  if (b.kind === 'news' && !b.image) return [b.outlet, b.title].filter(Boolean).join(' ');
  if (b.kind === 'poster') return [b.kicker, b.title].filter(Boolean).join(' ');
  return '';
};
const entranceSec = (b, text) => {
  const chars = (b.title ?? text).length;
  const words = (b.title ?? text).split(/\s+/).filter(Boolean).length;
  const lines = (b.title ?? '').split('\n').length;
  switch (b.motion) {
    case 'typewriter':
      return Math.max(12, chars * 1.4) / FPS;
    case 'split-words':
      return (words * 3 + 16) / FPS;
    case 'count-up':
      return 1.3 + 0.4;
    default:
      return (lines * 5 + 24) / FPS; // mask-up, slam, blur-in, draw
  }
};

// Files
if (ep.voiceover !== null) {
  const vo = ep.voiceover ?? 'audio/voiceover.mp3';
  if (!existsSync(join(pub, vo))) E('episode', `voiceover missing: public/videos/${slug}/${vo}`);
} else {
  W('episode', 'voiceover is null — set "voiceover": "audio/voiceover.mp3" once Adil shares the recording');
}
if (ep.music && !existsSync(join(pub, ep.music.file))) E('episode', `music missing: ${ep.music.file}`);
if (ep.voiceover !== null && !captions.length) E('episode', 'captions.json is empty — run scripts/transcribe.mjs');

const wordStarts = captions.map((c) => c.startMs / 1000);
const nearWord = (s) => wordStarts.some((w) => Math.abs(w - s) <= 0.12);

let prev = null;
let sameTransRun = 1;
const motionCount = {};
const transSet = new Set();
const motionSet = new Set();

beats.forEach((b, i) => {
  const id = b.id ?? `#${i + 1}`;
  if (i === 0 && b.start !== 0) E(id, `first beat must start at 0 (starts at ${b.start}) — no blank opening`);
  if (prev && Math.abs(b.start - prev.end) > 0.001) E(id, `starts at ${b.start} but previous beat ends at ${prev.end} (gap/overlap → blank or doubled frames)`);
  if (!(b.end > b.start)) E(id, 'end must be after start');
  if (b.end - b.start < 1.2 && b.kind !== 'chapter') W(id, `only ${(b.end - b.start).toFixed(2)}s long — hard to read`);
  if (i > 0 && captions.length && !nearWord(b.start)) W(id, `start ${b.start}s is not on a spoken word start (cut on the word)`);

  // kind / motion / transition
  if (b.kind !== 'custom') {
    const ok = MOTIONS[b.kind];
    if (!ok) E(id, `unknown kind "${b.kind}"`);
    else if (!ok.includes(b.motion)) E(id, `motion "${b.motion}" doesn't fit kind ${b.kind} (use one of: ${ok.join(', ')})`);
  } else if (!b.scene) E(id, 'custom beat needs "scene"');
  const tr = b.transition ?? 'fade';
  if (!TRANSITIONS.includes(tr)) E(id, `unknown transition "${tr}"`);
  if (b.kind === 'chapter' && !['glitch', 'wipe', 'zoom-through'].includes(tr)) W(id, 'chapter cards should enter with glitch, wipe or zoom-through');
  if (b.crossfade && b.kind !== 'poster') E(id, '"crossfade" is only for poster beats — text beats must hand off cleanly');
  if (b.crossfade && prev && prev.kind !== 'poster') E(id, '"crossfade" needs a poster before it — otherwise two beats\' text overlaps');

  // Readable time for on-screen text.
  const text = textOf(b);
  if (text) {
    const next = beats[i + 1];
    // The text starts clearing this long before the beat ends (see ExitWrap in Documentary.tsx).
    const exitSec = next && !next.crossfade ? (TRANS_FRAMES[next.transition ?? 'fade'] ?? 14) / FPS : 0;
    const words = text.split(/\s+/).filter(Boolean).length;
    // Bangla words are longer on average; read at ~3 words/s.
    const need = entranceSec(b, text) + Math.max(1.2, words / (ep.language === 'bn' ? 3.0 : 3.5));
    if (ep.language === 'bn') {
      const latinNumbers = text.match(/(?<![A-Za-z])[0-9][0-9.,%]*(?![A-Za-z0-9])/g);
      if (latinNumbers) W(id, `Bangla episode shows Latin digits ${latinNumbers.join(', ')} — write them as Bangla digits (২১২). Digits inside tech names like Argon2 are fine.`);
    }
    const have = b.end - b.start - exitSec;
    if (have < need) {
      E(id, `text needs ${need.toFixed(1)}s to appear and be read (${words} words, ${b.motion}) but is fully visible only ${have.toFixed(1)}s — lengthen the beat, shorten the text, or use a faster entrance than ${b.motion}`);
    }
  }

  if (prev && prev.motion === b.motion) E(id, `same motion "${b.motion}" as previous beat — vary it`);
  if (prev && (prev.transition ?? 'fade') === tr) sameTransRun++;
  else sameTransRun = 1;
  if (sameTransRun >= 3) E(id, `transition "${tr}" used 3 times in a row`);
  motionCount[b.motion] = (motionCount[b.motion] ?? 0) + 1;
  motionSet.add(b.motion);
  transSet.add(tr);

  // assets
  if (b.kind === 'poster' && !b.image && !b.video) E(id, 'poster needs "image" or "video"');
  if (b.kind === 'screenshot' && !b.image) E(id, 'screenshot needs "image"');
  if (b.video) {
    if (b.kind !== 'poster') E(id, '"video" is only supported on poster beats');
    if (!existsSync(join(pub, b.video))) E(id, `video not found: public/videos/${slug}/${b.video} (remove "video" to fall back to the still image)`);
    const clip = b.videoSeconds ?? 8;
    if (b.end - b.start > clip * 2) W(id, `beat is ${(b.end - b.start).toFixed(1)}s but the clip is ${clip}s; it will loop. Split the beat or use the still image`);
    if (b.focus) W(id, 'focus is ignored for video clips; the 9:16 crop is centred');
  }
  if (b.kind === 'news' && !b.image && !b.title) E(id, 'news needs "image" or a "title" headline');
  if (b.image && !existsSync(join(pub, b.image))) E(id, `image not found: public/videos/${slug}/${b.image}`);
  if (['screenshot', 'news'].includes(b.kind) && !b.source) E(id, 'screenshot/news beats need a "source" credit');
  if (b.motion === 'focus-zoom' && !b.focus) E(id, 'focus-zoom needs "focus"');
  if (b.kind === 'stat' && typeof b.value !== 'number') E(id, 'stat needs numeric "value"');
  if (b.kind === 'code' && !b.code) E(id, 'code beat needs "code"');
  if (b.kind === 'diagram') {
    const ids = new Set((b.nodes ?? []).map((n) => n.id));
    if (!ids.size) E(id, 'diagram needs nodes');
    for (const e of b.edges ?? []) if (!ids.has(e.from) || !ids.has(e.to)) E(id, `edge ${e.from}→${e.to} references a missing node`);
  }

  // marks
  const marks = b.marks ?? [];
  if (marks.length > 3) W(id, `${marks.length} marks — max 3 per beat, split the beat`);
  marks.forEach((m, k) => {
    if (!MARKS.includes(m.type)) E(id, `mark ${k + 1} unknown type "${m.type}"`);
    for (const key of ['x', 'y', 'w', 'h']) if (typeof m[key] !== 'number' || m[key] < 0 || m[key] > 1) E(id, `mark ${k + 1} ${key} must be 0–1`);
    if (m.at < b.start || m.at > b.end) E(id, `mark ${k + 1} at ${m.at}s is outside the beat (${b.start}–${b.end})`);
    if (b.focusAt && b.motion === 'focus-zoom' && m.at < b.focusAt + 0.9 && k === 0) W(id, 'first mark starts before the zoom settles (focusAt + 0.9s) — text will be moving');
  });

  // sfx
  for (const s of b.sfx ?? []) {
    if (!existsSync(join(studio, 'public', 'sfx', `${s.file}.mp3`))) E(id, `sfx "${s.file}" not in public/sfx (run scripts/gen-sfx.mjs)`);
    if (s.at < b.start - 0.5 || s.at > b.end) W(id, `sfx ${s.file} at ${s.at}s is outside the beat`);
  }

  // something should change inside long beats
  const dur = b.end - b.start;
  const changes = marks.length + (b.motion === 'focus-zoom' ? 1 : 0) + (b.highlights?.length ?? 0);
  if (dur > 10 && changes === 0 && !['code', 'diagram', 'custom'].includes(b.kind)) W(id, `${dur.toFixed(1)}s with nothing changing inside — add a mark, zoom or pose change, or split it`);

  prev = b;
});

// Global rotation rules
const n = beats.length;
if (n >= 8) {
  for (const [m, c] of Object.entries(motionCount)) if (c / n > 0.25) E('rotation', `motion "${m}" used on ${c}/${n} beats (>25%)`);
}
if (n >= 10) {
  if (motionSet.size < 6) W('rotation', `only ${motionSet.size} different motions (aim for 6+)`);
  if (transSet.size < 4) W('rotation', `only ${transSet.size} different transitions (aim for 4+)`);
}

// Face footage and layouts (regular videos: Adil's own talking head, no Mini Adil, no music)
const total = n ? beats[n - 1].end : 0;
const LAYOUTS = ['talk', 'explain', 'split', 'anim'];
const share = {talk: 0, explain: 0, split: 0, anim: 0};
if (!ep.face?.file) E('episode', 'no "face" in beats.json — regular videos are built on the talking-head video');
else if (!existsSync(join(pub, ep.face.file))) E('episode', `face video missing: public/videos/${slug}/${ep.face.file} (run scripts/prep-media.mjs)`);
if (ep.music) W('episode', 'music is set — regular videos have no music unless Adil asks for it');
beats.forEach((b, i) => {
  const id = b.id ?? `#${i + 1}`;
  if (!LAYOUTS.includes(b.layout)) E(id, `layout "${b.layout}" must be one of ${LAYOUTS.join(', ')}`);
  else share[b.layout] += b.end - b.start;
  if (b.avatar) E(id, 'no Mini Adil in regular videos — remove "avatar"');
  for (const s of b.sfx ?? []) if (['buzz', 'alarm', 'impact', 'tick', 'chime', 'count'].includes(s.file)) W(id, `sfx "${s.file}" is outside the palette (pop / blip on appear, shutter on errors)`);
});
if (beats[0] && beats[0].layout !== 'talk') W(beats[0].id ?? '#1', 'the opening should be Adil talking full screen, no animation');
const pct = (k) => (total ? (100 * share[k]) / total : 0);
if (n >= 10 && pct('talk') > 45) W('layout', `full-screen talking is ${pct('talk').toFixed(0)}% of the video — explain more with animation`);
if (n >= 10 && pct('talk') < 10) W('layout', `full-screen talking is only ${pct('talk').toFixed(0)}% — let Adil be seen between explainers`);

// Voiceover coverage
if (captions.length) {
  const lastWord = captions[captions.length - 1].endMs / 1000;
  if (total < lastWord) E('episode', `last beat ends at ${total}s but the voiceover runs to ${lastWord.toFixed(2)}s`);
  if (total > lastWord + 4) W('episode', `video runs ${(total - lastWord).toFixed(1)}s past the last word`);
}

console.log(`\n${slug}: ${n} beats, ${total.toFixed(1)}s · layouts ${LAYOUTS.map((k) => `${k} ${pct(k).toFixed(0)}%`).join(', ')}`);
console.log('motions:', Object.entries(motionCount).map(([m, c]) => `${m}×${c}`).join('  '));
console.log('transitions:', [...transSet].join(', '));
if (warns.length) console.log(`\nWARNINGS (${warns.length})\n  ` + warns.join('\n  '));
if (errors.length) {
  console.log(`\nERRORS (${errors.length})\n  ` + errors.join('\n  '));
  process.exit(1);
}
console.log('\nOK: no errors.');
