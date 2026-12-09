import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {clamp, EASE_IN_OUT, EASE_OUT} from './motions';
import type {Rect, TransitionName} from './types';

// Frames a beat overlaps the previous one while it enters. The transition finishes exactly
// on beat.start, so the reveal lands on the spoken word.
// House style is calm cinematic: soft focus pulls, short glides, masked reveals. The names are
// kept for compatibility, but `glitch` and `whip-*` are rendered as gentle variants.
export const TRANSITION_FRAMES: Record<TransitionName, number> = {
  cut: 0,
  fade: 14,
  'whip-left': 14,
  'whip-right': 14,
  wipe: 18,
  'zoom-through': 16,
  glitch: 14,
  iris: 18,
  'slide-up': 14,
};

/** Wraps a beat and animates its entrance. `f` = frame since the Sequence started. */
export const Enter: React.FC<{type: TransitionName; f: number; focus?: Rect; children: React.ReactNode}> = ({
  type,
  f,
  focus,
  children,
}) => {
  const dur = TRANSITION_FRAMES[type];
  const p = dur === 0 ? 1 : interpolate(f, [0, dur], [0, 1], {...clamp, easing: type === 'wipe' ? EASE_IN_OUT : EASE_OUT});
  if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;

  let style: React.CSSProperties = {};
  let overlay: React.ReactNode = null;
  switch (type) {
    case 'fade':
      style = {opacity: p};
      break;
    case 'glitch':
      // Soft blur-dissolve.
      style = {opacity: p, filter: `blur(${(1 - p) * 12}px)`};
      break;
    case 'whip-left':
    case 'whip-right': {
      // Short glide.
      const dir = type === 'whip-left' ? 1 : -1;
      style = {opacity: p, transform: `translateX(${dir * (1 - p) * 6}%)`, filter: `blur(${(1 - p) * 6}px)`};
      break;
    }
    case 'slide-up':
      style = {opacity: p, transform: `translateY(${(1 - p) * 6}%)`};
      break;
    case 'zoom-through':
      style = {transform: `scale(${1.06 - 0.06 * p})`, opacity: p, filter: `blur(${(1 - p) * 10}px)`};
      break;
    case 'wipe': {
      // Feathered mask sweeping left→right with a thin light edge.
      const edge = p * 120 - 10;
      const mask = `linear-gradient(90deg, black ${edge - 8}%, transparent ${edge + 8}%)`;
      style = {WebkitMaskImage: mask, maskImage: mask};
      overlay = (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${edge}%`,
            width: '8%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(90deg, transparent, rgba(95,212,255,0.10), transparent)',
            opacity: Math.sin(Math.PI * p),
          }}
        />
      );
      break;
    }
    case 'iris': {
      const cx = focus ? (focus.x + focus.w / 2) * 100 : 50;
      const cy = focus ? (focus.y + focus.h / 2) * 100 : 50;
      const r = p * 85;
      const mask = `radial-gradient(circle at ${cx}% ${cy}%, black ${r}%, transparent ${r + 12}%)`;
      style = {WebkitMaskImage: mask, maskImage: mask};
      break;
    }
    default:
      break;
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill style={style}>{children}</AbsoluteFill>
      {overlay}
    </AbsoluteFill>
  );
};
