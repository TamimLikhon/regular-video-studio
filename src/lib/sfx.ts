// Playback gain per SFX file so each sits ~10–12 dB under the voiceover (voiceover = 1.0).
// Files come from scripts/gen-sfx.mjs into public/sfx/. Cue `volume` multiplies these.
export const SFX_GAIN: Record<string, number> = {
  whoosh: 0.14,
  swell: 0.22,
  sweep: 0.3,
  blip: 0.35,
  swipe: 0.6,
  pop: 0.6,
  tick: 0.5,
  impact: 0.18,
  riser: 0.15,
  glitch: 0.22,
  buzz: 0.25,
  chime: 0.5,
  paper: 0.4,
  shutter: 0.4,
  count: 0.25,
  drone: 0.12,
};

export const sfxGain = (file: string, volume = 1) => (SFX_GAIN[file] ?? 0.4) * volume;
