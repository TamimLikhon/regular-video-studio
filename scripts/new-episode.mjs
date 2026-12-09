// Set up a new regular video in this studio and register its composition.
// Usage (from the studio folder):
//   node scripts/new-episode.mjs <slug> --video=<talking-head.mp4> [--voiceover=<voice.mp3|wav>] [--script=<script.md>]
//                                [--voiceover-text=<voiceover-en.txt>] [--title="Video title"] [--lang=bn]
// The raw talking-head video is NOT copied (it can be gigabytes): its path goes into episodes/<slug>/source.json
// and scripts/prep-media.mjs makes the muted working copy from it. Small inputs (script, voice text, voiceover)
// are copied into episodes/<slug>/.
import {copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {basename, extname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const studio = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const opt = (k) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const slug = args.find((a) => !a.startsWith('--'));
if (!slug) throw new Error('Usage: node scripts/new-episode.mjs <slug> --video=<file.mp4> [--voiceover=…] [--script=…] [--title=…] [--lang=bn]');
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error('Slug must be kebab-case, e.g. 4-principle-system-design');
const lang = (opt('lang') ?? 'en').toLowerCase();
if (!['en', 'bn'].includes(lang)) throw new Error('--lang must be en or bn');

const id = slug
  .split('-')
  .map((p) => p[0].toUpperCase() + p.slice(1))
  .join('');
const title = opt('title') ?? id.replace(/([a-z])([A-Z])/g, '$1 $2');

const dirs = {
  episode: join(studio, 'episodes', slug),
  video: join(studio, 'public', 'videos', slug, 'video'),
  audio: join(studio, 'public', 'videos', slug, 'audio'),
  src: join(studio, 'src', 'videos', slug),
};
for (const d of Object.values(dirs)) mkdirSync(d, {recursive: true});

const need = (p, what) => {
  const abs = resolve(p);
  if (!existsSync(abs)) throw new Error(`${what} not found: ${abs}`);
  return abs;
};

// Inputs
const source = {};
if (opt('video')) source.video = need(opt('video'), 'Talking-head video');
if (opt('voiceover')) {
  const vo = need(opt('voiceover'), 'Voiceover');
  const ext = extname(vo).toLowerCase();
  const dest = join(dirs.episode, `voiceover${ext}`);
  if (resolve(dest) !== vo) copyFileSync(vo, dest);
  source.voiceover = dest;
}
if (opt('script')) {
  const sc = need(opt('script'), 'Script');
  const dest = join(dirs.episode, lang === 'bn' ? 'script-bn.md' : 'script.md');
  if (resolve(dest) !== sc) copyFileSync(sc, dest);
}
if (opt('voiceover-text')) {
  const vt = need(opt('voiceover-text'), 'Voiceover text');
  const dest = join(dirs.episode, `voiceover-${lang}.txt`);
  if (resolve(dest) !== vt) copyFileSync(vt, dest);
}
const srcFile = join(dirs.episode, 'source.json');
const prev = existsSync(srcFile) ? JSON.parse(readFileSync(srcFile, 'utf8')) : {};
writeFileSync(srcFile, JSON.stringify({...prev, ...source, lang, title}, null, 2) + '\n');

const writeIfMissing = (file, content) => {
  if (!existsSync(file)) writeFileSync(file, content);
};

// Placeholder data so the studio compiles; episodes/<slug>/gen_beats.py replaces beats.json.
writeIfMissing(
  join(dirs.src, 'beats.json'),
  JSON.stringify(
    {
      title,
      language: lang,
      voiceover: 'audio/voiceover.mp3',
      music: null,
      captions: true,
      background: 'cream',
      sfxVolume: 0.5,
      beats: [{id: 'b01', start: 0, end: 4, kind: 'title', layout: 'anim', motion: 'mask-up', transition: 'cut', title}],
    },
    null,
    2,
  ) + '\n',
);
writeIfMissing(join(dirs.src, 'captions.json'), '[]\n');
writeIfMissing(
  join(dirs.src, 'scenes.tsx'),
  `import type {CustomScene} from '../../lib/types';
import {SCENES} from '../../lib/scenes';

// Every library scene (Flow, Tiles, Paper, Talk, …) plus any one-off scenes this video needs.
// Write one-offs here with the helpers in src/lib/scenes/kit.tsx and add them to the object below.
export const scenes: Record<string, CustomScene> = {...SCENES};
`,
);

// Register in src/videos/registry.ts
const registry = join(studio, 'src', 'videos', 'registry.ts');
let reg = readFileSync(registry, 'utf8');
const v = `ep_${id}`;
if (!reg.includes(`'./${slug}/beats.json'`)) {
  reg = reg.replace(
    '// @episode-imports',
    `// @episode-imports\nimport ${v}_beats from './${slug}/beats.json';\nimport ${v}_captions from './${slug}/captions.json';\nimport {scenes as ${v}_scenes} from './${slug}/scenes';`,
  );
  reg = reg.replace('// @episode-entries', `// @episode-entries\n  entry('${slug}', '${id}', ${v}_beats, ${v}_captions, ${v}_scenes),`);
  writeFileSync(registry, reg);
}

console.log(`Video "${slug}" set up (${lang === 'bn' ? 'Bangla' : 'English'}).
  Inputs:  episodes/${slug}/source.json  (video: ${source.video ? basename(source.video) : prev.video ? basename(prev.video) : 'MISSING: pass --video='})
  Docs:    episodes/${slug}/  (script${lang === 'bn' ? '-bn' : ''}.md, voiceover-${lang}.txt, gen_beats.py, storyboard.md)
  Next:    node scripts/prep-media.mjs ${slug}
  Comp:    ${id}-16x9`);
