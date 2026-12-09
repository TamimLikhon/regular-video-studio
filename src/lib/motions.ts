import {Easing, interpolate} from 'remotion';

export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_IN = Easing.bezier(0.7, 0, 0.84, 0);

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 0→1 between two frames, eased. */
export const ramp = (frame: number, from: number, dur: number, easing = EASE_OUT) =>
  dur <= 0 ? (frame >= from ? 1 : 0) : interpolate(frame, [from, from + dur], [0, 1], {...clamp, easing});

/**
 * Camera move over a whole beat. `t` is 0→1 across the beat, `sec` is seconds since the
 * beat started (for slow periodic drift). Returns a CSS transform.
 * `strength` scales the amplitude: 1 for full-bleed posters, ~0.4 for cards that hold text.
 */
export const camera = (motion: string, t: number, sec: number, strength = 1): string => {
  const e = EASE_IN_OUT(Math.min(1, Math.max(0, t)));
  const s = strength;
  switch (motion) {
    case 'push-in':
      return `scale(${1 + s * (0.04 + 0.14 * e)})`;
    case 'pull-out':
      return `scale(${1 + s * (0.22 - 0.18 * e)})`;
    case 'pan-left':
      return `scale(${1 + 0.15 * s}) translateX(${s * (4 - 8 * e)}%)`;
    case 'pan-right':
      return `scale(${1 + 0.15 * s}) translateX(${s * (-4 + 8 * e)}%)`;
    case 'rise':
      return `scale(${1 + 0.12 * s}) translateY(${s * (4 - 7 * e)}%)`;
    case 'drift':
    default: {
      const dx = Math.sin(sec * 0.6) * 0.8 * s;
      const dy = Math.cos(sec * 0.45) * 0.6 * s;
      return `scale(${1 + 0.06 * s}) translate(${dx}%, ${dy}%)`;
    }
  }
};

/** Deterministic pseudo-random in [0,1) from a numeric seed. */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
