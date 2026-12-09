import {AbsoluteFill} from 'remotion';
import {COLORS, FONT, TRACK_TIGHT, useLayout} from '../../lib/theme';
import type {CustomScene} from '../../lib/types';
import {SCENES} from '../../lib/scenes';
import {ap, useNow} from '../../lib/scenes/kit';

// Every library scene (Flow, Tiles, Paper, Talk, …) plus any one-off scenes this video needs.
// Write one-offs here with the helpers in src/lib/scenes/kit.tsx and add them to the object below.

/* ───────────────────────── IdBits: Instagram's 64-bit ID, split into 41+13+10 bits ───────────────────────── */

const IdBits: CustomScene = ({ctx, props}) => {
  const P = props as {barAt: number; timeAt: number; shardAt: number; seqAt: number};
  const L = useLayout();
  const u = L.u;
  const now = useNow(ctx);
  const {box} = ctx;
  const barW = box.w * 0.82;
  const barH = 110 * u;
  const barX = box.x + (box.w - barW) / 2;
  const barY = box.y + box.h * 0.42 - barH / 2;
  const segs = [
    {bits: 41, label: 'Time', sub: 'ms since epoch', color: COLORS.cyan, at: P.timeAt},
    {bits: 13, label: 'Shard ID', sub: 'up to 8,192 shards', color: COLORS.amber, at: P.shardAt},
    {bits: 10, label: 'Sequence', sub: 'up to 1,024 / ms', color: COLORS.green, at: P.seqAt},
  ];
  const barV = ap(now, P.barAt, 0.5);
  let xCursor = 0;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: barX, top: barY, width: barW, height: barH, borderRadius: 14 * u, overflow: 'hidden', opacity: barV, display: 'flex', boxShadow: `0 ${18 * u}px ${44 * u}px rgba(0,0,0,0.35)`}}>
        {segs.map((s, i) => {
          const w = (s.bits / 64) * barW;
          const x = xCursor;
          xCursor += w;
          const v = ap(now, s.at, 0.5);
          return (
            <div key={i} style={{position: 'absolute', left: x, top: 0, width: w, height: '100%', background: s.color, opacity: 0.22 + 0.68 * v, borderRight: i < 2 ? `${2 * u}px solid rgba(10,14,22,0.5)` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 30 * u, color: '#0A0E16', letterSpacing: TRACK_TIGHT, translate: `0 ${(1 - v) * 12 * u}px`, opacity: v}}>{s.bits}</div>
            </div>
          );
        })}
      </div>
      {(() => {
        xCursor = 0;
        return segs.map((s, i) => {
          const w = (s.bits / 64) * barW;
          const cx = barX + xCursor + w / 2;
          xCursor += w;
          const v = ap(now, s.at, 0.5);
          return (
            <div key={i} style={{position: 'absolute', left: cx - 160 * u, top: barY + barH + 22 * u, width: 320 * u, textAlign: 'center', opacity: v, translate: `0 ${(1 - v) * -10 * u}px`}}>
              <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 28 * u, color: s.color}}>{s.label}</div>
              <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 20 * u, color: COLORS.muted, marginTop: 4 * u}}>{s.sub}</div>
            </div>
          );
        });
      })()}
      <div style={{position: 'absolute', left: barX, top: barY - 52 * u, width: barW, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 22 * u, letterSpacing: 3 * u, color: COLORS.muted, opacity: barV}}>64-BIT ID</div>
    </AbsoluteFill>
  );
};

export const scenes: Record<string, CustomScene> = {...SCENES, IdBits};
