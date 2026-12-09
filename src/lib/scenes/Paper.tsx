import {loadFont as loadCaveat} from '@remotion/google-fonts/Caveat';
import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {fitFont} from '../measure';
import {clamp, EASE_IN_OUT, EASE_OUT} from '../motions';
import {COLORS, FONT, isCream, localDigits, useLang, useLayout} from '../theme';
import type {CustomScene} from '../types';
import {ap, useNow} from './kit';

/* ───────────────────────── Paper: the principles, handwritten one by one ───────────────────────── */

// A sheet of lined paper that comes back at every principle: the earlier ones are already on it,
// the new one is written in by a pencil as Adil names it. The recap shows the full sheet and ticks
// each line. Handwriting is Caveat (the only non-Inter type in the episode, on purpose: it is "paper").
const caveat = loadCaveat('normal', {weights: ['600', '700'], subsets: ['latin']});
// Caveat has no Bangla letters: they fall through to the Bangla font in FONT.
const HAND = `${caveat.fontFamily}, ${FONT}`;
const INK = '#22304F';
const PAPER = '#F6F1E6';

const Pencil: React.FC<{len: number}> = ({len}) => (
  <svg width={len} height={len / 6} viewBox="0 0 120 20" style={{display: 'block', overflow: 'visible', filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.35))'}}>
    <path d="M0 10 14 3.5v13z" fill="#E9CC9F" />
    <path d="M0 10 5 7.6v4.8z" fill="#2B2B33" />
    <rect x="14" y="3.5" width="86" height="13" fill="#F2B53A" />
    <rect x="14" y="8.6" width="86" height="2.8" fill="#D99A22" />
    <rect x="100" y="3.5" width="8" height="13" fill="#B9BDC6" />
    <path d="M108 3.5h7a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7z" fill="#EF8AA0" />
  </svg>
);

type PaperProps = {heading: string; principles: string[]; index: number; writeAt?: number; headAt?: number; checks?: number[]};

export const Paper: CustomScene = ({ctx, props}) => {
  const P = props as unknown as PaperProps;
  const L = useLayout();
  const u = L.u;
  const now = useNow(ctx);
  const {box} = ctx;
  const W = Math.min(1240 * u, box.w);
  const H = 740 * u;
  const x0 = box.x + (box.w - W) / 2;
  const y0 = box.y + (box.h - H) / 2 + 12 * u;
  const t0 = ctx.beat.start;
  const e = ap(now, t0 - 0.2, 0.9, EASE_OUT);
  const rot = -1.6 + (1 - e) * -7 + Math.sin(now * 0.6) * 0.25;
  const lang = useLang();
  // Rows share the sheet: 4 points get the full 114 px rhythm, more points tighten it.
  const rows = Math.max(4, P.principles.length);
  const rowTop = 190 * u;
  const lh = Math.min(114 * u, (H - rowTop - 34 * u) / rows);
  const textX = 160 * u;
  const lineMax = W - textX - 110 * u; // room for the tick mark at the end
  const fs = Math.min(62 * u, lh * 0.56);
  const fitLine = (text: string, size: number, weight: number) => fitFont(text, lineMax, size, weight, HAND);
  const writing = (start: number, text: string) => {
    const dur = Math.min(2.6, Math.max(1.3, text.length * 0.055));
    return {p: interpolate(now, [start, start + dur], [0, 1], {...clamp, easing: EASE_IN_OUT}), end: start + dur};
  };
  // Heading: written on the first visit, already there afterwards.
  const head = P.headAt !== undefined ? writing(P.headAt, P.heading) : {p: 1, end: -1};
  const cur = P.index > 0 && P.writeAt !== undefined ? writing(P.writeAt, P.principles[P.index - 1]) : null;

  // A plain render function (not a component) so nothing remounts between frames.
  const line = ({text, p, size, weight, color, under}: {text: string; p: number; size: number; weight: number; color: string; under?: number}) => (
    <div style={{position: 'relative', display: 'inline-block'}}>
      <div style={{fontFamily: HAND, fontWeight: weight, fontSize: size, lineHeight: 1, color, whiteSpace: 'nowrap', clipPath: `inset(-40% ${(1 - p) * 100}% -40% 0)`}}>{text}</div>
      {under !== undefined && under > 0 ? (
        // Marker swipe under the new line, drawn left to right.
        <div style={{position: 'absolute', left: -6 * u, bottom: -12 * u, height: 9 * u, width: `calc(${under * 100}% + ${12 * u}px)`, borderRadius: 6 * u, background: 'rgba(232,163,61,0.85)', rotate: '-0.7deg', transformOrigin: '0 50%'}} />
      ) : null}
      {p > 0 && p < 1 ? (
        <div style={{position: 'absolute', left: `${p * 100}%`, top: size * 0.72 + Math.sin(now * 38) * 3 * u, rotate: '-38deg', transformOrigin: '0 50%', translate: `0 ${-size / 12}px`}}>
          <Pencil len={190 * u} />
        </div>
      ) : null}
    </div>
  );

  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: x0,
          top: y0,
          width: W,
          height: H,
          opacity: e > 0 ? 1 : 0,
          translate: `0 ${(1 - e) * 640 * u}px`,
          rotate: `${rot}deg`,
          borderRadius: 10 * u,
          background: isCream() ? 'radial-gradient(120% 90% at 50% 40%, #FFFEFA 62%, #F1EBDD 100%)' : `radial-gradient(120% 90% at 50% 40%, ${PAPER} 60%, #E9E1D0 100%)`,
          boxShadow: `0 ${30 * u}px ${70 * u}px rgba(0,0,0,0.55), 0 ${4 * u}px ${10 * u}px rgba(0,0,0,0.25)`,
          overflow: 'visible',
        }}
      >
        {/* Ruled lines, margin and punch holes */}
        {Array.from({length: rows + 1}).map((_, k) => (
          <div key={k} style={{position: 'absolute', left: 36 * u, right: 36 * u, top: rowTop + (k + 1) * lh - 8 * u, height: 2 * u, background: 'rgba(80,125,190,0.3)'}} />
        ))}
        <div style={{position: 'absolute', left: 120 * u, top: 0, bottom: 0, width: 2 * u, background: 'rgba(214,80,80,0.45)'}} />
        {[0.2, 0.5, 0.8].map((f) => (
          <div key={f} style={{position: 'absolute', left: 44 * u, top: H * f - 16 * u, width: 32 * u, height: 32 * u, borderRadius: 16 * u, background: COLORS.bgDeep, boxShadow: 'inset 0 3px 5px rgba(0,0,0,0.6)'}} />
        ))}
        {/* Heading */}
        <div style={{position: 'absolute', left: textX, top: 54 * u}}>
          {line({text: P.heading, p: head.p, size: fitLine(P.heading, 76 * u, 700), weight: 700, color: INK})}
        </div>
        {/* Principles */}
        {P.principles.map((text, k) => {
          const shown = P.index === 0 || k < P.index;
          if (!shown) return null;
          const isCur = cur && k === P.index - 1;
          const p = isCur ? cur.p : 1;
          const under = isCur ? ap(now, cur.end + 0.1, 0.5, EASE_IN_OUT) : undefined;
          const check = P.checks?.[k];
          const ck = check !== undefined ? ap(now, check, 0.45, EASE_IN_OUT) : 0;
          return (
            <div key={k} style={{position: 'absolute', left: textX, top: rowTop + (k + 1) * lh - 8 * u - fs * 0.95, display: 'flex', alignItems: 'baseline', gap: 16 * u, opacity: isCur || P.index === 0 ? 1 : 0.78}}>
              {line({text: `${localDigits(String(k + 1), lang)}. ${text}`, p, size: fitLine(`${k + 1}. ${text}`, fs, 600), weight: 600, color: INK, under})}
              {check !== undefined && ck > 0 ? (
                <svg width={52 * u} height={44 * u} viewBox="0 0 26 22" style={{overflow: 'visible', translate: `0 ${6 * u}px`}}>
                  <path d="M2 12 9 19 24 2" fill="none" stroke="#2E9E5B" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ck} />
                </svg>
              ) : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

