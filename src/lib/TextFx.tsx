import React from 'react';
import {interpolate, spring} from 'remotion';
import {clamp, EASE_OUT} from './motions';
import {COLORS} from './theme';

type Segmenter = {segment: (s: string) => Iterable<{segment: string}>};
const SegmenterCtor = (Intl as unknown as {Segmenter?: new (l?: string, o?: {granularity: string}) => Segmenter}).Segmenter;
const segmenter = SegmenterCtor ? new SegmenterCtor(undefined, {granularity: 'grapheme'}) : null;
/** Split into user-perceived characters (keeps Bangla vowel signs with their consonant). */
export const graphemes = (s: string): string[] => (segmenter ? Array.from(segmenter.segment(s), (x) => x.segment) : Array.from(s));

// Kinetic text entrances shared by title, quote, chapter and news beats.
// `f` = frames since the text should start appearing.
export const TextFx: React.FC<{
  text: string;
  motion: string;
  f: number;
  fps: number;
  style: React.CSSProperties;
  align?: 'left' | 'center';
}> = ({text, motion, f, fps, style, align = 'left'}) => {
  const lines = text.split('\n');
  const base: React.CSSProperties = {...style, textAlign: align, margin: 0};

  if (motion === 'slam') {
    // Calm "settle": a slight scale-down from 104% with a focus pull. No overshoot, no shake.
    const s = spring({frame: f, fps, config: {damping: 200, stiffness: 120, mass: 0.9}});
    return (
      <div
        style={{
          ...base,
          opacity: interpolate(f, [0, 8], [0, 1], clamp),
          filter: `blur(${(1 - s) * 10}px)`,
          transform: `scale(${1.04 - 0.04 * s})`,
          transformOrigin: align === 'center' ? '50% 50%' : '0% 50%',
        }}
      >
        {lines.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    );
  }

  if (motion === 'split-words') {
    let k = 0;
    return (
      <div style={base}>
        {lines.map((l, li) => (
          <div key={li}>
            {l.split(' ').map((w, wi) => {
              const p = interpolate(f - k++ * 3, [0, 16], [0, 1], {...clamp, easing: EASE_OUT});
              return (
                <span
                  key={wi}
                  style={{display: 'inline-block', opacity: p, filter: `blur(${(1 - p) * 6}px)`, transform: `translateY(${(1 - p) * 0.25}em)`, marginRight: '0.25em'}}
                >
                  {w}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    );
  }

  if (motion === 'blur-in') {
    const p = interpolate(f, [0, 30], [0, 1], {...clamp, easing: EASE_OUT});
    return (
      <div style={{...base, opacity: p, filter: `blur(${(1 - p) * 14}px)`, transform: `scale(${1.02 - 0.02 * p})`}}>
        {lines.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    );
  }

  if (motion === 'typewriter') {
    // Type by grapheme cluster, not UTF-16 unit, so Bangla vowel signs and conjuncts
    // (কি, ক্ষ) never appear half-built.
    const glyphLines = lines.map(graphemes);
    const total = glyphLines.reduce((a, g) => a + g.length + 1, -1);
    const n = Math.floor(interpolate(f, [0, Math.max(12, total * 1.4)], [0, total], clamp));
    let left = n;
    const cursorOn = Math.floor(f / 8) % 2 === 0 || n < total;
    return (
      <div style={base}>
        {lines.map((l, i) => {
          const g = glyphLines[i];
          const shown = g.slice(0, Math.max(0, left)).join('');
          const isCursorLine = left >= 0 && left <= g.length;
          left -= g.length + 1;
          return (
            <div key={i} style={{minHeight: '1em'}}>
              {shown}
              {isCursorLine && cursorOn ? (
                <span style={{display: 'inline-block', width: '0.5em', height: '0.9em', background: COLORS.amber, marginLeft: '0.06em', verticalAlign: '-0.08em'}} />
              ) : null}
            </div>
          );
        })}
      </div>
    );
  }

  // mask-up (default): each line rises from behind a mask, staggered.
  return (
    <div style={base}>
      {lines.map((l, i) => {
        const p = interpolate(f - i * 5, [0, 24], [0, 1], {...clamp, easing: EASE_OUT});
        return (
          <div key={i} style={{overflow: 'hidden', paddingBottom: '0.1em'}}>
            <div style={{transform: `translateY(${(1 - p) * 105}%)`, opacity: 0.2 + 0.8 * p}}>{l}</div>
          </div>
        );
      })}
    </div>
  );
};
