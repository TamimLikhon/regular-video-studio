// Generate the shared SFX library with the ElevenLabs Sound Effects API into public/sfx/.
// Usage: node scripts/gen-sfx.mjs            (creates any missing files)
//        node scripts/gen-sfx.mjs --force pop (regenerates one)
// Add a new sound by adding a line here; gains live in src/lib/sfx.ts.
import {existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {elevenKey, studioRoot} from './env.mjs';

const SFX = {
  whoosh: ['short soft cinematic whoosh transition, clean, no echo', 0.8],
  swipe: ['fast crisp UI swipe, airy, short', 0.6],
  pop: ['soft UI pop click, light and tidy', 0.5],
  tick: ['single soft mechanical keyboard key tap, dry, close mic', 0.5],
  impact: ['deep cinematic impact hit with sub bass boom, short tail, documentary trailer', 1.5],
  riser: ['low rising electronic tension riser, building suspense, documentary', 4.0],
  glitch: ['short digital glitch scramble burst, data corruption', 1.0],
  buzz: ['harsh short error buzzer, access denied tone', 0.8],
  chime: ['bright positive success chime, two ascending notes', 1.2],
  paper: ['single sheet of newspaper sliding on a desk, crisp paper swish', 0.8],
  shutter: ['clean camera shutter click, single, modern', 0.5],
  count: ['rapid soft digital counter ticking, numbers rolling up, short', 1.2],
  drone: ['low dark ambient drone, documentary tension, smooth, no melody', 6.0],
  swell: ['soft cinematic reverse swell rising into a gentle bloom, airy synth pad, premium documentary transition', 2.0],
  sweep: ['airy light sweep, soft shimmering whoosh, glassy and subtle, premium UI', 1.0],
  blip: ['soft rounded digital data blip, gentle and warm, premium interface sound, very short', 0.5],
};

const force = process.argv.includes('--force');
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const dir = new URL('public/sfx/', studioRoot);
mkdirSync(dir, {recursive: true});
const key = elevenKey();

for (const [name, [text, seconds]] of Object.entries(SFX)) {
  if (only.length && !only.includes(name)) continue;
  const out = new URL(`${name}.mp3`, dir);
  if (existsSync(out) && !force) continue;
  const res = await fetch('https://api.elevenlabs.io/v1/sound-generation', {
    method: 'POST',
    headers: {'xi-api-key': key, 'Content-Type': 'application/json'},
    body: JSON.stringify({text, duration_seconds: seconds, prompt_influence: 0.5}),
  });
  if (!res.ok) throw new Error(`${name}: ${res.status} ${await res.text()}`);
  writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  console.log('saved', name);
}
console.log('SFX library ready in public/sfx/');
