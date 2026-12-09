// Render review stills for an episode in one bundle: frame 0, the middle of every beat, and
// any extra seconds you pass. Every format in beats.json `formats` (default 16x9) unless --only=16x9|9x16.
// Usage: node scripts/stills.mjs <slug> [extraSeconds...] [--only=16x9]
// Output: out/check/<slug>/<format>/<beatId>-<seconds>s.jpg
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync, readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('--') && isNaN(Number(a)));
if (!slug) throw new Error('Usage: node scripts/stills.mjs <slug> [extraSeconds...] [--only=16x9]');
const extra = args.filter((a) => !isNaN(Number(a))).map(Number);
const only = args.find((a) => a.startsWith('--only='))?.slice(7);

const ep = JSON.parse(readFileSync(join(root, 'src', 'videos', slug, 'beats.json'), 'utf8'));
const id = slug
  .split('-')
  .map((p) => p[0].toUpperCase() + p.slice(1))
  .join('');

const points = [{name: 'start', s: 0}];
for (const b of ep.beats) points.push({name: b.id, s: (b.start + b.end) / 2});
for (const s of extra) points.push({name: 'at', s});

console.log('Bundling…');
const serveUrl = await bundle({entryPoint: join(root, 'src', 'index.ts')});

for (const fmt of ep.formats ?? ['16x9']) {
  if (only && only !== fmt) continue;
  const composition = await selectComposition({serveUrl, id: `${id}-${fmt}`});
  const dir = join(root, 'out', 'check', slug, fmt);
  mkdirSync(dir, {recursive: true});
  for (const p of points) {
    const frame = Math.min(composition.durationInFrames - 1, Math.round(p.s * composition.fps));
    const output = join(dir, `${p.name}-${p.s.toFixed(1)}s.jpg`);
    await renderStill({composition, serveUrl, frame, output, imageFormat: 'jpeg', jpegQuality: 80, scale: 0.5});
    console.log(output);
  }
}
