import React from 'react';
import {interpolate} from 'remotion';
import {clamp, EASE_IN_OUT, EASE_OUT, rand} from './motions';
import {COLORS, colorOf, FONT} from './theme';
import type {Mark} from './types';

// Pen-style annotations drawn over an image. Coordinates in marks are fractions of the image;
// this component works in the image's displayed pixel size (w × h) so strokes are exact.
// `now` = absolute seconds. `zoom` = current camera scale, used to keep pen width constant on screen.

const DEFAULT_DUR: Record<Mark['type'], number> = {
  underline: 0.5,
  strike: 0.5,
  highlight: 0.5,
  check: 0.5,
  circle: 0.7,
  box: 0.7,
  arrow: 0.7,
  cross: 0.9,
};

const DEFAULT_COLOR: Record<Mark['type'], Mark['color']> = {
  underline: 'amber',
  strike: 'red',
  highlight: 'amber',
  check: 'green',
  circle: 'amber',
  box: 'amber',
  arrow: 'amber',
  cross: 'red',
};

const p2 = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** A hand-drawn ellipse that overshoots its start a little, like a real pen loop. */
const loopPath = (cx: number, cy: number, rx: number, ry: number, seed: number) => {
  const pts: string[] = [];
  const steps = 56;
  const start = -1.9 + rand(seed) * 0.4;
  const sweep = Math.PI * 2 * 1.08;
  for (let i = 0; i <= steps; i++) {
    const a = start + (sweep * i) / steps;
    const wob = 1 + (rand(seed + i * 0.37) - 0.5) * 0.04 + (i / steps) * 0.05;
    pts.push(p2(cx + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob));
  }
  return `M ${pts[0]} L ${pts.slice(1).join(' L ')}`;
};

const Stroke: React.FC<{d: string; progress: number; color: string; width: number; opacity?: number}> = ({
  d,
  progress,
  color,
  width,
  opacity = 1,
}) =>
  progress <= 0 ? null : (
    <path
      d={d}
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={1 - progress}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
    />
  );

export const Annotate: React.FC<{marks: Mark[]; w: number; h: number; now: number; zoom?: number}> = ({
  marks,
  w,
  h,
  now,
  zoom = 1,
}) => {
  const base = Math.max(4, Math.min(w, h) * 0.006);
  const pen = (base * 1.4) / zoom;
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}}>
      {marks.map((m, i) => {
        const dur = m.dur ?? DEFAULT_DUR[m.type];
        const color = colorOf(m.color ?? DEFAULT_COLOR[m.type]);
        const t = interpolate(now, [m.at, m.at + dur], [0, 1], {...clamp, easing: EASE_IN_OUT});
        if (now < m.at) return null;
        const x = m.x * w;
        const y = m.y * h;
        const mw = m.w * w;
        const mh = m.h * h;
        const seed = i * 7.3 + m.at;
        const j = (k: number) => (rand(seed + k) - 0.5) * mh * 0.25;
        let shape: React.ReactNode = null;
        let labelAnchor = {x: x + mw, y: y};
        switch (m.type) {
          case 'underline': {
            const yy = y + mh + mh * 0.12;
            shape = (
              <Stroke
                d={`M ${p2(x - mw * 0.01, yy + j(1))} Q ${p2(x + mw / 2, yy + mh * 0.12 + j(2))} ${p2(x + mw * 1.01, yy + j(3))}`}
                progress={t}
                color={color}
                width={pen}
              />
            );
            break;
          }
          case 'strike': {
            const yy = y + mh * 0.55;
            shape = (
              <Stroke
                d={`M ${p2(x - mw * 0.02, yy + j(1))} L ${p2(x + mw * 1.02, yy + j(2))}`}
                progress={t}
                color={color}
                width={pen * 0.9}
              />
            );
            break;
          }
          case 'highlight': {
            const ease = EASE_OUT(t);
            shape = (
              <rect
                x={x - mh * 0.1}
                y={y - mh * 0.05}
                width={(mw + mh * 0.2) * ease}
                height={mh * 1.1}
                rx={mh * 0.15}
                fill={color}
                opacity={0.38}
              />
            );
            break;
          }
          case 'circle': {
            shape = (
              <Stroke
                d={loopPath(x + mw / 2, y + mh / 2, (mw / 2) * 1.14 + pen * 2, (mh / 2) * 1.35 + pen * 2, seed)}
                progress={t}
                color={color}
                width={pen}
              />
            );
            labelAnchor = {x: x + mw * 1.08, y: y - mh * 0.2};
            break;
          }
          case 'box': {
            const pad = pen * 3;
            const x0 = x - pad;
            const y0 = y - pad;
            const x1 = x + mw + pad;
            const y1 = y + mh + pad;
            shape = (
              <Stroke
                d={`M ${p2(x0, y0)} L ${p2(x1, y0 + j(1) * 0.3)} L ${p2(x1 + j(2) * 0.3, y1)} L ${p2(x0, y1 + j(3) * 0.3)} L ${p2(x0 + j(4) * 0.2, y0 - pen)} L ${p2(x0 + mw * 0.08, y0 + j(5) * 0.2)}`}
                progress={t}
                color={color}
                width={pen * 0.85}
              />
            );
            break;
          }
          case 'cross': {
            const a = interpolate(t, [0, 0.5], [0, 1], clamp);
            const b = interpolate(t, [0.5, 1], [0, 1], clamp);
            shape = (
              <>
                <Stroke d={`M ${p2(x, y)} L ${p2(x + mw, y + mh)}`} progress={a} color={color} width={pen * 1.2} />
                <Stroke d={`M ${p2(x + mw, y)} L ${p2(x, y + mh)}`} progress={b} color={color} width={pen * 1.2} />
              </>
            );
            break;
          }
          case 'check': {
            shape = (
              <Stroke
                d={`M ${p2(x + mw * 0.08, y + mh * 0.55)} L ${p2(x + mw * 0.38, y + mh * 0.88)} L ${p2(x + mw * 0.95, y + mh * 0.08)}`}
                progress={t}
                color={color}
                width={pen * 1.3}
              />
            );
            break;
          }
          case 'arrow': {
            // From a point up-left of the target to the target's left-middle edge.
            const sx = Math.max(-w * 0.05, x - mw * 0.35 - w * 0.08);
            const sy = Math.max(-h * 0.05, y - mh - h * 0.08);
            const ex = x - pen * 2;
            const ey = y + mh / 2;
            const head = pen * 4;
            const ang = Math.atan2(ey - (sy + ey) / 2, ex - (sx + ex) / 2 + w * 0.02);
            const headT = interpolate(t, [0.8, 1], [0, 1], clamp);
            shape = (
              <>
                <Stroke
                  d={`M ${p2(sx, sy)} Q ${p2(sx + w * 0.02, ey)} ${p2(ex, ey)}`}
                  progress={t}
                  color={color}
                  width={pen}
                />
                <Stroke
                  d={`M ${p2(ex - head * Math.cos(ang - 0.5), ey - head * Math.sin(ang - 0.5))} L ${p2(ex, ey)} L ${p2(ex - head * Math.cos(ang + 0.5), ey - head * Math.sin(ang + 0.5))}`}
                  progress={headT}
                  color={color}
                  width={pen}
                />
              </>
            );
            labelAnchor = {x: sx, y: sy - pen * 6};
            break;
          }
        }
        const labelT = interpolate(now, [m.at + dur * 0.7, m.at + dur * 0.7 + 0.3], [0, 1], {...clamp, easing: EASE_OUT});
        const fs = (Math.min(w, h) * 0.035) / zoom;
        return (
          <g key={i}>
            {shape}
            {m.label && labelT > 0 ? (
              <foreignObject
                x={labelAnchor.x}
                y={labelAnchor.y - fs * 2}
                width={fs * 30}
                height={fs * 2.2}
                style={{overflow: 'visible'}}
              >
                <div
                  style={{
                    display: 'inline-block',
                    fontFamily: FONT,
                    fontWeight: 800,
                    fontSize: fs,
                    color: COLORS.bg,
                    background: color,
                    padding: `${fs * 0.2}px ${fs * 0.5}px`,
                    borderRadius: fs * 0.3,
                    whiteSpace: 'nowrap',
                    opacity: labelT,
                    transform: `translateY(${(1 - labelT) * fs * 0.5}px) rotate(-2deg)`,
                  }}
                >
                  {m.label}
                </div>
              </foreignObject>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};
