import {Video} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, EASE_IN_OUT} from './motions';
import {COLORS, faceCorner, useLayout} from './theme';
import type {Layout} from './theme';
import type {Beat, FaceLayout, FaceSpec} from './types';

// Adil's own footage, placed by each beat's `layout`:
//   talk    full screen
//   explain rounded square (or circle, face.cornerShape) in the bottom-right corner, animation beside it
//   split   rounded panel on the left, one key line on the right
//   anim    hidden (animation only)
// One video element runs on the absolute timeline (never inside a Sequence), so the picture always
// matches voiceover.mp3. It is ALWAYS muted: the voice plays only from the voiceover track.
// Between layouts the box glides and resizes instead of cutting.

type Slot = {x: number; y: number; w: number; h: number; r: number; ring: number; o: number; zoom: number; fx: number; fy: number};

// Corner window geometry lives in theme.ts (contentBox and Captions use it too).
export {faceCorner};

/** Split panel geometry. */
export const faceSplit = (L: Layout) => {
  const w = 0.36 * L.W;
  const h = 0.74 * L.H;
  return {x: 80 * L.u, y: (L.H - h) / 2 - 10 * L.u, w, h};
};

const slotFor = (layout: FaceLayout, L: Layout, face: FaceSpec): Slot => {
  const fx = face.focusX ?? 0.47;
  const fy = face.focusY ?? 0.4;
  if (layout === 'talk') return {x: 0, y: 0, w: L.W, h: L.H, r: 0, ring: 0, o: 1, zoom: 1, fx: 0.5, fy: face.talkY ?? 0.46};
  if (layout === 'split') {
    const s = faceSplit(L);
    return {x: s.x, y: s.y, w: s.w, h: s.h, r: 28 * L.u, ring: 2.5 * L.u, o: 1, zoom: 1.12, fx, fy};
  }
  const c = faceCorner(L);
  const circle = face.cornerShape === 'circle';
  const r = circle ? c.d / 2 : 28 * L.u;
  const base = {x: c.x, y: c.y, w: c.d, h: c.d, r, ring: (circle ? 4 : 3) * L.u, zoom: face.cornerZoom ?? 1.15, fx, fy};
  if (layout === 'explain') return {...base, o: 1};
  // anim: hidden, collapsed into the corner
  return {...base, x: c.x + c.d * 0.2, y: c.y + c.d * 0.2, w: c.d * 0.6, h: c.d * 0.6, r: circle ? c.d * 0.3 : r * 0.6, o: 0};
};

const mix = (a: Slot, b: Slot, p: number): Slot => {
  const m = (k: keyof Slot) => a[k] + (b[k] - a[k]) * p;
  return {x: m('x'), y: m('y'), w: m('w'), h: m('h'), r: m('r'), ring: m('ring'), o: m('o'), zoom: m('zoom'), fx: m('fx'), fy: m('fy')};
};

export const layoutOf = (b: Beat | undefined): FaceLayout => b?.layout ?? 'anim';

/** Which layout is on screen at an absolute frame, and how far the glide into it has got. */
const stateAt = (beats: Beat[], frame: number, fps: number) => {
  let i = 0;
  for (let k = 0; k < beats.length; k++) if (frame >= Math.round(beats[k].start * fps) - 8) i = k;
  const cur = layoutOf(beats[i]);
  const prev = i > 0 ? layoutOf(beats[i - 1]) : cur;
  const s = Math.round(beats[i].start * fps);
  // Glide over ~0.6 s centred on the cut; showing/hiding is a little quicker.
  const p = interpolate(frame, [s - 8, s + 10], [0, 1], {...clamp, easing: EASE_IN_OUT});
  return {cur, prev, p};
};

export const FaceLayer: React.FC<{beats: Beat[]; face: FaceSpec; slug: string}> = ({beats, face, slug}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const L = useLayout();
  const {cur, prev, p} = stateAt(beats, frame, fps);
  const s = mix(slotFor(prev, L, face), slotFor(cur, L, face), p);
  if (s.o <= 0.001) return null;

  // Cover the box, then zoom towards the face and keep the picture covering the box.
  const aspect = face.aspect ?? 1662 / 1048;
  const hd = Math.max(s.h, s.w / aspect) * s.zoom;
  const wd = hd * aspect;
  const left = Math.min(0, Math.max(s.w - wd, s.w / 2 - s.fx * wd));
  const top = Math.min(0, Math.max(s.h - hd, s.h / 2 - s.fy * hd));
  const full = cur === 'talk' && p >= 1;
  const talkness = (prev === 'talk' ? 1 - p : 0) + (cur === 'talk' ? p : 0);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: s.x,
          top: s.y,
          width: s.w,
          height: s.h,
          borderRadius: s.r,
          overflow: 'hidden',
          opacity: s.o,
          boxShadow: full ? undefined : `0 0 0 ${s.ring * 0.6}px ${COLORS.amber}, 0 0 ${14 * L.u}px ${COLORS.amber}30, 0 ${24 * L.u}px ${60 * L.u}px rgba(0,0,0,0.55)`,
          background: COLORS.bgDeep,
        }}
      >
        <div style={{position: 'absolute', left, top, width: wd, height: hd}}>
          {/* Professional-looking grade on Adil's own footage: a touch more contrast and punch, slightly cleaner whites. */}
          <Video
            src={staticFile(`videos/${slug}/${face.file}`)}
            muted
            objectFit="fill"
            style={{width: '100%', height: '100%', filter: 'contrast(1.08) saturate(1.12) brightness(1.03) sepia(0.015)'}}
          />
        </div>
        {/* Talk: a soft dark fade at the bottom so captions and name cards stay readable. */}
        <AbsoluteFill
          style={{
            background: 'linear-gradient(180deg, rgba(6,10,20,0) 55%, rgba(6,10,20,0.55) 82%, rgba(6,10,20,0.8) 100%)',
            opacity: talkness,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
