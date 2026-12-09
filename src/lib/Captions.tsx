import {createTikTokStyleCaptions} from '@remotion/captions';
import type {Caption} from '@remotion/captions';
import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, EASE_OUT} from './motions';
import {COLORS, faceCorner, FONT, isCream, useLang, useLayout} from './theme';

// Word-by-word captions: short pages, the spoken word turns amber.
// When the avatar is on screen (16:9), the block narrows and moves away from it.
export const Captions: React.FC<{captions: Caption[]; avatarSide: 'left' | 'right' | null; avatarScale?: number; faceLayout?: 'talk' | 'explain' | 'split' | 'anim'}> = ({captions, avatarSide, avatarScale = 1, faceLayout = 'anim'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const L = useLayout();
  const ms = (frame / fps) * 1000;

  const {pages} = useMemo(() => createTikTokStyleCaptions({captions, combineTokensWithinMilliseconds: L.vertical ? 600 : 1100}), [captions, L.vertical]);

  let idx = -1;
  for (let i = 0; i < pages.length; i++) if (ms >= pages[i].startMs) idx = i;
  const page = idx >= 0 ? pages[idx] : undefined;
  if (!page) return null;
  const next = pages[idx + 1];
  const hideAt = next ? next.startMs : page.startMs + page.durationMs + 400;
  if (ms > hideAt) return null;

  const pop = interpolate(ms - page.startMs, [0, 140], [0, 1], {...clamp, easing: EASE_OUT});
  let shift = avatarSide && !L.vertical ? (avatarSide === 'right' ? -1 : 1) * L.W * 0.08 * avatarScale : 0;
  let maxW = avatarSide && !L.vertical ? L.captionMaxW * (1 - 0.22 * avatarScale) : L.captionMaxW;
  if (!L.vertical && faceLayout === 'explain') {
    // Centre in the space left of the face window in the bottom-right corner.
    const c = faceCorner(L);
    const right = c.x - c.gap;
    maxW = Math.min(1180 * L.u, right - L.marginX);
    shift = (L.marginX + right) / 2 - L.W / 2;
  } else if (!L.vertical && faceLayout === 'split') {
    // Centre under the text side, right of the face panel.
    const x0 = 0.36 * L.W + 150 * L.u;
    shift = (x0 + (L.W - L.marginX - x0) / 2) - L.W / 2;
    maxW = L.W - L.marginX - x0;
  }
  const fs = L.type.caption * L.u;
  // On the cream canvas captions are navy ink; over Adil's full-screen video they stay white.
  const ink = isCream() && faceLayout !== 'talk';
  const spokenC = ink ? COLORS.text : '#F4F6FB';
  const restC = ink ? 'rgba(22,33,58,0.45)' : 'rgba(244,246,251,0.62)';
  const shadow = ink ? '0 1px 12px rgba(246,241,231,0.9)' : '0 2px 18px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.6)';
  const underC = ink ? COLORS.amber : '#FFB547';
  // Bangla vowel signs below the line (ু ূ ৃ) would collide with the underline; drop it lower.
  const underOffset = useLang() === 'bn' ? fs * 0.24 : fs * 0.06;

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: L.W / 2 + shift,
          top: L.captionY,
          transform: `translate(-50%, -50%) translateY(${(1 - pop) * 16}px)`,
          width: maxW,
          textAlign: 'center',
          opacity: pop,
        }}
      >
        <span
          style={{
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: fs,
            lineHeight: 1.4,
            letterSpacing: '-0.005em',
            textShadow: shadow,
          }}
        >
          {page.tokens.map((tok, i) => {
            const active = ms >= tok.fromMs && ms < tok.toMs;
            const spoken = ms >= tok.fromMs;
            const lead = tok.text.length - tok.text.trimStart().length;
            const under = interpolate(ms - tok.fromMs, [0, 160], [0, 1], {...clamp, easing: EASE_OUT});
            return (
              <span key={i} style={{whiteSpace: 'pre'}}>
                {tok.text.slice(0, lead)}
                <span style={{position: 'relative', color: spoken ? spokenC : restC}}>
                  {tok.text.slice(lead)}
                  {active ? (
                    <span
                      style={{
                        position: 'absolute',
                        left: 0,
                        bottom: -underOffset,
                        height: Math.max(2, fs * 0.07),
                        width: `${under * 100}%`,
                        background: underC,
                        borderRadius: 2,
                        boxShadow: `0 0 10px ${underC}88`,
                      }}
                    />
                  ) : null}
                </span>
              </span>
            );
          })}
        </span>
      </div>
    </AbsoluteFill>
  );
};
