import React from 'react';
import {Img} from 'remotion';
import {Annotate} from './Annotate';
import {CARD_SHADOW, COLORS, FONT} from './theme';
import type {Mark, Rect} from './types';
import {useImageSize} from './useImageSize';

export type Chrome = 'window' | 'news' | 'none';

// A screenshot/news card: fits the image into a box and keeps that card size fixed. The focus
// zoom is a camera *inside* the card (the image scales within the frame), so a zoom never spills
// over the avatar, captions or credit. Spotlight dims everything outside the focus; annotations
// live in the zoomed layer so they stay glued to the image.
export const ImageFrame: React.FC<{
  src: string;
  boxW: number;
  boxH: number;
  focus?: Rect;
  focusProgress?: number; // 0 = whole image, 1 = zoomed to focus
  spotlight?: boolean;
  marks?: Mark[];
  now: number; // absolute seconds
  chrome?: Chrome;
  outlet?: string;
  date?: string;
  u: number;
  /** Card-level transform (camera motion of the whole card). */
  outerTransform?: string;
}> = ({src, boxW, boxH, focus, focusProgress = 0, spotlight, marks = [], now, chrome = 'window', outlet, date, u, outerTransform}) => {
  const size = useImageSize(src);
  if (!size) return null;

  const headerH = chrome === 'none' ? 0 : chrome === 'news' ? 64 * u : 44 * u;
  const fit = Math.min(boxW / size.w, (boxH - headerH) / size.h);
  const w = size.w * fit;
  const h = size.h * fit;

  // Camera inside the card: translate the focus centre toward the card centre, then scale.
  // Translation is clamped so the image always covers the frame (no empty edges).
  let zoom = 1;
  let tx = 0;
  let ty = 0;
  if (focus && focusProgress > 0) {
    const target = Math.max(1, Math.min(3.2, 0.86 / focus.w, 0.86 / focus.h));
    zoom = 1 + (target - 1) * focusProgress;
    const limX = (w / 2) * (1 - 1 / zoom);
    const limY = (h / 2) * (1 - 1 / zoom);
    const wantX = (w / 2 - (focus.x + focus.w / 2) * w) * focusProgress;
    const wantY = (h / 2 - (focus.y + focus.h / 2) * h) * focusProgress;
    tx = Math.max(-limX, Math.min(limX, wantX));
    ty = Math.max(-limY, Math.min(limY, wantY));
  }

  const dim = spotlight && focus ? 0.62 * focusProgress : 0;

  return (
    <div
      style={{
        width: w,
        height: h + headerH,
        transform: outerTransform,
        borderRadius: 18 * u,
        overflow: 'hidden',
        boxShadow: CARD_SHADOW,
        border: `1px solid ${COLORS.line}`,
        background: COLORS.panel,
      }}
    >
      {chrome === 'window' ? (
        <div style={{height: headerH, display: 'flex', alignItems: 'center', gap: 10 * u, paddingLeft: 18 * u}}>
          {[COLORS.red, COLORS.amber, COLORS.green].map((c) => (
            <div key={c} style={{width: 13 * u, height: 13 * u, borderRadius: 99, background: c, opacity: 0.8}} />
          ))}
        </div>
      ) : null}
      {chrome === 'news' ? (
        <div
          style={{
            height: headerH,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: `0 ${24 * u}px`,
            borderLeft: `${6 * u}px solid ${COLORS.amber}`,
            fontFamily: FONT,
          }}
        >
          <span style={{color: COLORS.text, fontWeight: 800, fontSize: 26 * u, letterSpacing: 1}}>{outlet ?? 'News'}</span>
          <span style={{color: COLORS.muted, fontWeight: 500, fontSize: 22 * u}}>{date ?? ''}</span>
        </div>
      ) : null}
      <div style={{position: 'relative', width: w, height: h, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom}) translate(${tx}px, ${ty}px)`, transformOrigin: '50% 50%'}}>
          <Img
            src={src}
            style={{
              width: w,
              height: h,
              display: 'block',
              scale: 0.603,
              translate: '-125.5px -25.3px',
              rotate: '-0.2deg'
            }}
          />
          {dim > 0 && focus ? (
            <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
              <path
                fillRule="evenodd"
                fill={COLORS.bgDeep}
                opacity={dim}
                d={`M0 0 H${w} V${h} H0 Z M${focus.x * w} ${focus.y * h} V${(focus.y + focus.h) * h} H${(focus.x + focus.w) * w} V${focus.y * h} Z`}
              />
            </svg>
          ) : null}
          <Annotate marks={marks} w={w} h={h} now={now} zoom={zoom} />
        </div>
      </div>
    </div>
  );
};
