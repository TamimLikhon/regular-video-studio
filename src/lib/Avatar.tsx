import type {Caption} from '@remotion/captions';
import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, EASE_IN} from './motions';
import {useLayout} from './theme';
import type {Beat, Pose} from './types';

// Mini Adil pose sheet. w/h = image size in px, cx = x of the torso centre (so poses line up).
export const POSES: Record<Pose, {file: string; w: number; h: number; cx: number}> = {
  idle: {file: 'avatar/mini-adil-idle.png', w: 538, h: 997, cx: 269},
  talk: {file: 'avatar/mini-adil-talk.png', w: 538, h: 997, cx: 269},
  surprised: {file: 'avatar/mini-adil-surprised.png', w: 538, h: 997, cx: 269},
  point: {file: 'avatar/mini-adil-point.png', w: 736, h: 998, cx: 269},
  wave: {file: 'avatar/mini-adil-wave.png', w: 672, h: 998, cx: 269},
  celebrate: {file: 'avatar/mini-adil-celebrate.png', w: 718, h: 998, cx: 359},
};

export type AvatarSegment = {
  from: number; // frame
  to: number; // frame (exclusive)
  side: 'left' | 'right';
  poses: Array<{frame: number; pose: Pose}>;
};

/** Consecutive beats with an avatar form one continuous appearance. */
export const avatarSegments = (beats: Beat[], fps: number): AvatarSegment[] => {
  const segs: AvatarSegment[] = [];
  let cur: AvatarSegment | null = null;
  for (const b of beats) {
    const from = Math.round(b.start * fps);
    const to = Math.round(b.end * fps);
    if (b.avatar) {
      if (!cur) {
        cur = {from, to, side: b.avatar.side ?? 'right', poses: []};
        segs.push(cur);
      }
      cur.to = to;
      cur.poses.push({frame: from, pose: b.avatar.pose});
      for (const c of b.avatar.changes ?? []) cur.poses.push({frame: Math.round(c.at * fps), pose: c.pose});
    } else {
      cur = null;
    }
  }
  segs.forEach((s) => s.poses.sort((a, b) => a.frame - b.frame));
  return segs;
};

export const segmentAt = (segs: AvatarSegment[], frame: number) => segs.find((s) => frame >= s.from && frame < s.to) ?? null;

const speakingAt = (captions: Caption[], ms: number) => {
  // captions are sorted; binary search for the word containing ms
  let lo = 0;
  let hi = captions.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const c = captions[mid];
    if (ms < c.startMs) hi = mid - 1;
    else if (ms >= c.endMs) lo = mid + 1;
    else return true;
  }
  return false;
};

const EXIT = 10;

export const AvatarLayer: React.FC<{segments: AvatarSegment[]; captions: Caption[]; scale?: number}> = ({segments, captions, scale = 1}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const L = useLayout();
  const seg = segmentAt(segments, frame);
  if (!seg) return null;

  // Current pose and time since it started.
  let pose: Pose = seg.poses[0]?.pose ?? 'idle';
  let poseFrame = seg.from;
  for (const p of seg.poses) {
    if (p.frame <= frame) {
      if (p.pose !== pose) poseFrame = p.frame;
      pose = p.pose;
    }
  }
  // Mouth flap: talk pose alternates talk/idle every 4 frames while a word is being spoken.
  let shown: Pose = pose;
  if (pose === 'talk') {
    const speaking = speakingAt(captions, (frame / fps) * 1000);
    shown = speaking && Math.floor(frame / 4) % 2 === 0 ? 'talk' : 'idle';
  }

  const enter = spring({frame: frame - seg.from, fps, config: {damping: 13, stiffness: 140, mass: 0.8}});
  const exit = interpolate(frame, [seg.to - EXIT, seg.to], [0, 1], {...clamp, easing: EASE_IN});
  const yOff = (1 - enter) * 1.15 + exit * 1.15; // in avatar heights

  const sec = frame / fps;
  const bob = Math.sin((sec * Math.PI * 2) / 2.5) * 6 * L.u;
  const sway = Math.sin((sec * Math.PI * 2) / 3.7) * 1.2;
  const d = frame - poseFrame;
  const squash = d >= 0 && d < 6 && poseFrame !== seg.from ? Math.sin((Math.PI * d) / 6) : 0;

  const H = L.avatarHeight * scale;
  const s = H / 998;
  const mirrored = seg.side === 'right';
  const margin = L.vertical ? 40 * L.u : 70 * L.u;
  const halfBody = 269 * s;
  const anchorX = seg.side === 'right' ? L.W - margin - halfBody : margin + halfBody;
  const bottom = -H * 0.04;

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {(Object.keys(POSES) as Pose[]).map((k) => {
        const P = POSES[k];
        const w = P.w * s;
        // Flip around the torso centre so the body stays on the anchor when mirrored.
        const cx = P.cx * s;
        return (
          <Img
            key={k}
            src={staticFile(P.file)}
            style={{
              position: 'absolute',
              height: H,
              width: w,
              left: anchorX - cx,
              bottom: bottom - bob,
              opacity: k === shown ? 1 : 0,
              transformOrigin: `${cx}px 100%`,
              transform: `translateY(${yOff * H}px) rotate(${sway}deg) scaleX(${(mirrored ? -1 : 1) * (1 + squash * 0.04)}) scaleY(${1 - squash * 0.06})`,
              filter: 'drop-shadow(0 18px 30px rgba(0,0,0,0.45))',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
