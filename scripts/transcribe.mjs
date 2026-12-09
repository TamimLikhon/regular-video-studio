// Word timings for an episode's voiceover, fully local. Never calls ElevenLabs (or any online service).
// Usage: node scripts/transcribe.mjs <slug> [--model=small] [--no-script]
// Runs scripts/transcribe.py (faster-whisper on the CPU, caption words taken from the voiceover file).
import {spawnSync} from 'node:child_process';
import {studioRoot} from './env.mjs';
import {fileURLToPath} from 'node:url';

if (!process.argv[2]) throw new Error('Usage: node scripts/transcribe.mjs <slug> [--model=small] [--no-script]');
const r = spawnSync('python', ['scripts/transcribe.py', ...process.argv.slice(2)], {
  cwd: fileURLToPath(studioRoot),
  stdio: 'inherit',
});
process.exit(r.status ?? 1);
