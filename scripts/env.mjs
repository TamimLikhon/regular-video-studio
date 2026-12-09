// Reads ELEVENLABS_API_KEY from the studio's .env (never hardcode keys).
import {existsSync, readFileSync} from 'node:fs';

export const studioRoot = new URL('..', import.meta.url);

export const elevenKey = () => {
  const file = new URL('.env', studioRoot);
  if (!existsSync(file)) throw new Error('Missing .env in the studio folder. Add ELEVENLABS_API_KEY=... to it.');
  const env = Object.fromEntries(
    readFileSync(file, 'utf8')
      .split(/\r?\n/)
      .filter((l) => l.includes('=') && !l.trim().startsWith('#'))
      .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
  );
  if (!env.ELEVENLABS_API_KEY) throw new Error('ELEVENLABS_API_KEY missing in .env');
  return env.ELEVENLABS_API_KEY;
};
