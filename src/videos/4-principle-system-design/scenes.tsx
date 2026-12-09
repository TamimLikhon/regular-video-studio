import {AbsoluteFill} from 'remotion';
import {fitFont} from '../../lib/measure';
import {EASE_IN_OUT} from '../../lib/motions';
import {COLORS, FONT, glass, TRACK_TIGHT, useLayout} from '../../lib/theme';
import type {CustomScene} from '../../lib/types';
import {SCENES} from '../../lib/scenes';
import {ap, Icon, useNow} from '../../lib/scenes/kit';

// Episode-only scenes for "4 System Design Principles". Everything reusable lives in src/lib/scenes.

/* ───────────────────────── Mismatch: Google scale vs ten users ───────────────────────── */

const Mismatch: CustomScene = ({ctx, props}) => {
  const P = props as {towerAt: number; usersAt: number; noteAt: number};
  const L = useLayout();
  const u = L.u;
  const now = useNow(ctx);
  const {box} = ctx;
  const baseY = box.y + box.h - 40 * u;
  const rows = 12;
  const cx = box.x + box.w * 0.32;
  return (
    <AbsoluteFill>
      {Array.from({length: rows}).map((_, r) =>
        Array.from({length: 4}).map((__, c) => {
          const v = ap(now, P.towerAt + (r * 4 + c) * 0.05, 0.3);
          return (
            <div key={`${r}-${c}`} style={{position: 'absolute', left: cx - 190 * u + c * 98 * u, top: baseY - (r + 1) * 52 * u, width: 88 * u, height: 42 * u, opacity: v, translate: `0 ${(1 - v) * -20 * u}px`, ...glass(u, COLORS.cyan, 0.8), borderRadius: 8 * u, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Icon name="server" size={24 * u} color={COLORS.cyan} />
            </div>
          );
        }),
      )}
      <div style={{position: 'absolute', left: cx - 200 * u, width: 400 * u, top: baseY + 8 * u, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 26 * u, color: COLORS.cyan, opacity: ap(now, P.towerAt, 0.5)}}>Google-scale architecture</div>
      <div style={{position: 'absolute', left: box.x + box.w * 0.72 - 130 * u, top: baseY - 150 * u, width: 260 * u, display: 'flex', flexWrap: 'wrap', gap: 10 * u, justifyContent: 'center', opacity: ap(now, P.usersAt, 0.5)}}>
        {Array.from({length: 10}).map((_, i) => (
          <div key={i} style={{opacity: ap(now, P.usersAt + i * 0.08, 0.3)}}>
            <Icon name="users" size={40 * u} color={COLORS.amber} />
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: box.x + box.w * 0.72 - 200 * u, width: 400 * u, top: baseY + 8 * u, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 26 * u, color: COLORS.amber, opacity: ap(now, P.usersAt, 0.5)}}>10 users</div>
      <div style={{position: 'absolute', left: box.x + box.w * 0.72 - 260 * u, width: 520 * u, top: box.y + 60 * u, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 56 * u, letterSpacing: TRACK_TIGHT, color: COLORS.red, opacity: ap(now, P.noteAt, 0.5), scale: `${0.9 + 0.1 * ap(now, P.noteAt, 0.5)}`}}>Overkill</div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── Migrate: credits elsewhere, but you're locked in ───────────────────────── */

const Migrate: CustomScene = ({ctx, props}) => {
  const P = props as {creditsAt: number; moveAt: number; weeksAt: number; monthsAt: number};
  const L = useLayout();
  const u = L.u;
  const now = useNow(ctx);
  const {box} = ctx;
  const t0 = ctx.beat.start;
  const cy = box.y + box.h * 0.36;
  const ax = box.x + box.w * 0.2;
  const bx = box.x + box.w * 0.8;
  const try1 = ap(now, P.moveAt, 1.0, EASE_IN_OUT);
  const pull = Math.sin(Math.min(1, try1) * Math.PI) * 0.18; // tries to move, snaps back: locked in
  const stretch = ap(now, P.weeksAt, 0.8) * 0.35 + ap(now, P.monthsAt, 1.6, EASE_IN_OUT) * 0.65;
  const cloud = (x: number, label: string, c: string, at: number) => (
    <div style={{position: 'absolute', left: x - 170 * u, top: cy - 110 * u, width: 340 * u, height: 220 * u, ...glass(u, c), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 * u, opacity: ap(now, at, 0.5)}}>
      <Icon name="cloud" size={70 * u} color={c} />
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: fitFont(label, 300 * u, 30 * u, 800), color: COLORS.text, whiteSpace: 'nowrap'}}>{label}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      {cloud(ax, 'Current provider', COLORS.cyan, t0)}
      {cloud(bx, 'New provider', COLORS.green, t0 + 0.4)}
      <div style={{position: 'absolute', left: bx - 120 * u, top: cy - 170 * u, opacity: ap(now, P.creditsAt, 0.4), scale: `${0.7 + 0.3 * ap(now, P.creditsAt, 0.4)}`, display: 'flex', alignItems: 'center', gap: 10 * u, fontFamily: FONT, fontWeight: 800, fontSize: 28 * u, color: '#06210F', background: COLORS.green, borderRadius: 99, padding: `${8 * u}px ${20 * u}px`}}>
        <Icon name="money" size={28 * u} color="#06210F" />
        $$$ startup credits
      </div>
      <div style={{position: 'absolute', left: ax + (bx - ax) * pull - 90 * u, top: cy + 140 * u, width: 180 * u, ...glass(u, COLORS.amber), padding: `${14 * u}px 0`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 * u, opacity: ap(now, t0 + 0.6, 0.4)}}>
        <Icon name="code" size={30 * u} color={COLORS.amber} />
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 22 * u, color: COLORS.text}}>Your codebase</div>
      </div>
      {/* Chains back to the current provider */}
      <svg width={L.W} height={L.H} style={{position: 'absolute', inset: 0}}>
        {[0, 1, 2].map((k) => (
          <line key={k} x1={ax - 60 * u + k * 60 * u} y1={cy + 110 * u} x2={ax + (bx - ax) * pull - 40 * u + k * 40 * u} y2={cy + 150 * u} stroke={COLORS.red} strokeWidth={3 * u} strokeDasharray={`${10 * u} ${6 * u}`} opacity={ap(now, P.moveAt, 0.4) * 0.9} />
        ))}
      </svg>
      {/* Migration time bar */}
      <div style={{position: 'absolute', left: box.x + box.w * 0.1, width: box.w * 0.8, top: box.y + box.h - 70 * u, opacity: ap(now, P.weeksAt, 0.4)}}>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 20 * u, letterSpacing: 3 * u, color: COLORS.muted, marginBottom: 10 * u}}>MIGRATION TIME</div>
        <div style={{height: 24 * u, borderRadius: 12 * u, background: 'rgba(138,151,181,0.15)', border: `${1 * u}px solid ${COLORS.line}`}}>
          <div style={{width: `${stretch * 100}%`, height: '100%', borderRadius: 12 * u, background: `linear-gradient(90deg, ${COLORS.amber}, ${COLORS.red})`}} />
        </div>
        <div style={{position: 'relative', height: 40 * u, marginTop: 8 * u, fontFamily: FONT, fontWeight: 800, fontSize: 26 * u}}>
          <span style={{position: 'absolute', left: '33%', translate: '-50% 0', color: COLORS.amber, opacity: ap(now, P.weeksAt, 0.4)}}>weeks</span>
          <span style={{position: 'absolute', right: 0, color: COLORS.red, opacity: ap(now, P.monthsAt, 0.4)}}>months</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};


export const scenes: Record<string, CustomScene> = {...SCENES, Mismatch, Migrate};
