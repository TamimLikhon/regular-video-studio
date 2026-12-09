import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, EASE_OUT} from './motions';
import {COLORS, FONT, localDigits, useLang, useLayout} from './theme';
import type {Beat} from './types';

// A thin progress line across the top: one tick per chapter, filled up to "now", plus a small
// label with the current chapter. Built from the chapter beats, so every episode gets it for free.
// Hidden before the first chapter (cold open) and while a chapter card itself is on screen.
export const ChapterProgress: React.FC<{beats: Beat[]}> = ({beats}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const L = useLayout();
  const lang = useLang();
  const u = L.u;
  const now = frame / fps;
  const total = durationInFrames / fps;
  const chapters = beats.filter((b) => b.kind === 'chapter');
  if (chapters.length === 0) return null;
  const first = chapters[0];
  const onCard = chapters.find((c) => now >= c.start - 0.2 && now < c.end);
  const current = [...chapters].reverse().find((c) => now >= c.start);

  const appear = interpolate(now, [first.end - 0.2, first.end + 0.5], [0, 1], {...clamp, easing: EASE_OUT});
  const cardDim = onCard && onCard !== first ? interpolate(now, [onCard.start - 0.3, onCard.start, onCard.end - 0.3, onCard.end + 0.2], [1, 0, 0, 1], clamp) : 1;
  const opacity = appear * (onCard === first ? 0 : cardDim);
  if (opacity <= 0.001) return null;

  const x0 = L.marginX;
  const x1 = L.W - L.marginX;
  const y = (L.vertical ? 60 : 30) * u;
  const X = (s: number) => x0 + (Math.min(total, Math.max(0, s)) / total) * (x1 - x0);
  const label = current ? `${localDigits(String(current.chapter ?? 1).padStart(2, '0'), lang)} · ${(current.title ?? '').replace(/\n/g, ' ')}` : '';

  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity}}>
      <div style={{position: 'absolute', left: x0, top: y, width: x1 - x0, height: 2 * u, background: 'rgba(138,151,181,0.18)', borderRadius: 2}} />
      <div
        style={{
          position: 'absolute',
          left: x0,
          top: y,
          width: X(now) - x0,
          height: 2 * u,
          background: `linear-gradient(90deg, ${COLORS.cyan}55, ${COLORS.cyan})`,
          boxShadow: `0 0 ${10 * u}px ${COLORS.cyan}88`,
          borderRadius: 2,
        }}
      />
      {chapters.map((c) => {
        const passed = now >= c.start;
        return (
          <div
            key={c.id}
            style={{
              position: 'absolute',
              left: X(c.start),
              top: y + u,
              width: 7 * u,
              height: 7 * u,
              transform: 'translate(-50%, -50%)',
              borderRadius: 99,
              background: passed ? COLORS.cyan : COLORS.bg,
              border: `${1.25 * u}px solid ${passed ? COLORS.cyan : 'rgba(138,151,181,0.5)'}`,
            }}
          />
        );
      })}
      <div
        style={{
          position: 'absolute',
          right: L.W - x1,
          top: y + 14 * u,
          textAlign: 'right',
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 16 * u,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: COLORS.muted,
        }}
      >
        {label}
      </div>
    </AbsoluteFill>
  );
};
