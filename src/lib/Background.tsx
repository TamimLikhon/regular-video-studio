import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS} from './theme';

// The base layer under every frame: deep navy, a fine slowly drifting blueprint grid, two soft
// light blobs for depth, a vignette and a whisper of film grain.
// Because it is always rendered, no frame of a video can ever be blank.
export const PURE_BG = '#05070C';

export const Background: React.FC<{pure?: boolean}> = ({pure = false}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const sec = frame / fps;
  const u = Math.min(width, height) / 1080;
  const cell = 48 * u;
  const off = (sec * 6 * u) % cell;
  const major = cell * 6;
  const offMajor = (sec * 6 * u) % major;
  // Two light blobs drifting on slow Lissajous paths.
  const ax = 30 + Math.sin(sec * 0.07) * 14;
  const ay = 30 + Math.cos(sec * 0.05) * 12;
  const bx = 72 + Math.cos(sec * 0.06) * 12;
  const by = 72 + Math.sin(sec * 0.045) * 10;
  // Flat mode: no grid, glow, vignette or grain. Every beat has to bring its own visible element from frame 0.
  if (pure) return <AbsoluteFill style={{backgroundColor: PURE_BG}} />;
  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 45% 40% at ${ax}% ${ay}%, rgba(95,212,255,0.075), transparent 70%), radial-gradient(ellipse 40% 38% at ${bx}% ${by}%, rgba(255,181,71,0.045), transparent 70%)`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: 0.18,
          backgroundImage: `linear-gradient(${COLORS.line} 1px, transparent 1px), linear-gradient(90deg, ${COLORS.line} 1px, transparent 1px)`,
          backgroundSize: `${cell}px ${cell}px`,
          backgroundPosition: `${off}px ${off}px`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: 0.32,
          backgroundImage: `linear-gradient(${COLORS.line} 1px, transparent 1px), linear-gradient(90deg, ${COLORS.line} 1px, transparent 1px)`,
          backgroundSize: `${major}px ${major}px`,
          backgroundPosition: `${offMajor}px ${offMajor}px`,
        }}
      />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 72% 68% at 50% 46%, transparent 35%, ${COLORS.bgDeep} 100%)`}} />
    </AbsoluteFill>
  );
};

/** Film grain overlay. Seed changes every 2 frames. */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.05}) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2);
  return (
    <AbsoluteFill style={{opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id={`grain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};
