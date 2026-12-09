import {AbsoluteFill} from 'remotion';
import {fitFont} from '../../lib/measure';
import {EASE_IN_OUT} from '../../lib/motions';
import {COLORS, FONT, glass, TRACK_TIGHT, useLayout} from '../../lib/theme';
import type {CustomScene} from '../../lib/types';
import {SCENES} from '../../lib/scenes';
import {ap, useNow} from '../../lib/scenes/kit';

// Every library scene (Flow, Tiles, Paper, Talk, …) plus the one-off scenes this video needs.
// Instagram scaling: IdBits (the 64-bit ID), Reshuffle (why server-count sharding hurts), Shards (logical → physical).

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ───────────────────────── IdBits: Instagram's 64-bit ID, split into 41+13+10 bits ───────────────────────── */

const IdBits: CustomScene = ({ctx, props}) => {
  const P = props as {barAt: number; timeAt: number; shardAt: number; seqAt: number};
  const L = useLayout();
  const u = L.u;
  const now = useNow(ctx);
  const {box} = ctx;
  const barW = box.w * 0.84;
  const barH = 130 * u;
  const barX = box.x + (box.w - barW) / 2;
  const barY = box.y + box.h * 0.3;
  const segs = [
    {bits: 41, label: 'Time', sub: 'ms since a custom epoch', line: 'Time: when the record was created', color: COLORS.cyan, at: P.timeAt},
    {bits: 13, label: 'Shard ID', sub: '8,192 shards', line: 'Shard ID: which logical shard made it', color: COLORS.amber, at: P.shardAt},
    {bits: 10, label: 'Sequence', sub: '1,024 per ms', line: 'Sequence: keeps IDs unique within the same millisecond', color: COLORS.green, at: P.seqAt},
  ];
  const barV = ap(now, P.barAt, 0.5);
  const starts = [0, 41, 54];
  const active = segs.reduce((acc, s, i) => (now >= s.at ? i : acc), -1);
  const cellW = barW / 64;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: barX, top: barY - 64 * u, width: barW, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 34 * u, letterSpacing: 6 * u, color: COLORS.muted, opacity: barV}}>A 64-BIT ID</div>
      <div style={{position: 'absolute', left: barX, top: barY, width: barW, height: barH, borderRadius: 18 * u, overflow: 'hidden', opacity: barV, display: 'flex', boxShadow: `0 ${18 * u}px ${44 * u}px rgba(0,0,0,0.3)`, background: 'rgba(138,151,181,0.18)'}}>
        {segs.map((s, i) => {
          const w = (s.bits / 64) * barW;
          const v = ap(now, s.at, 0.5);
          const isActive = active === i;
          return (
            <div key={i} style={{width: w, height: '100%', background: s.color, opacity: 0.2 + 0.8 * v, borderRight: i < 2 ? `${3 * u}px solid rgba(10,14,22,0.45)` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', filter: isActive ? 'brightness(1.12)' : undefined}}>
              <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 56 * u, color: '#0A0E16', letterSpacing: TRACK_TIGHT, translate: `0 ${(1 - v) * 14 * u}px`, opacity: v}}>{s.bits}</div>
            </div>
          );
        })}
      </div>
      {/* The 64 bits, lighting up section by section */}
      <div style={{position: 'absolute', left: barX, top: barY + barH + 18 * u, width: barW, height: 26 * u, opacity: barV}}>
        {Array.from({length: 64}).map((_, i) => {
          const si = i < 41 ? 0 : i < 54 ? 1 : 2;
          const seg = segs[si];
          const v = ap(now, seg.at + ((i - starts[si]) / seg.bits) * 1.8, 0.2);
          return <div key={i} style={{position: 'absolute', left: i * cellW + cellW * 0.12, top: 0, width: cellW * 0.76, height: '100%', borderRadius: 3 * u, background: v > 0 ? seg.color : 'rgba(138,151,181,0.28)', opacity: 0.35 + 0.65 * v}} />;
        })}
      </div>
      {segs.map((s, i) => {
        const w = (s.bits / 64) * barW;
        const cx = barX + (starts[i] / 64) * barW + w / 2;
        const v = ap(now, s.at, 0.5);
        const bw = Math.max(w, 330 * u);
        return (
          <div key={i} style={{position: 'absolute', left: cx - bw / 2, top: barY + barH + 66 * u, width: bw, textAlign: 'center', opacity: v, translate: `0 ${(1 - v) * -12 * u}px`}}>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 42 * u, color: s.color}}>{s.label}</div>
            <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 26 * u, color: COLORS.muted, marginTop: 6 * u}}>{s.sub}</div>
          </div>
        );
      })}
      {active >= 0 ? (
        <div key={active} style={{position: 'absolute', left: box.x, width: box.w, top: barY + barH + 230 * u, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 44 * u, color: segs[active].color, opacity: ap(now, segs[active].at + 0.3, 0.5), translate: `0 ${(1 - ap(now, segs[active].at + 0.3, 0.5)) * 14 * u}px`}}>
          {segs[active].line}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ───────────────────────── Reshuffle: add a server and server = ID mod N changes for most users ───────────────────────── */

const Reshuffle: CustomScene = ({ctx, props}) => {
  const P = props as {addAt: number; moveAt: number; costAt: number};
  const L = useLayout();
  const u = L.u;
  const now = useNow(ctx);
  const {box} = ctx;
  const t0 = ctx.beat.start;
  const N = 12;
  const cols = 4;
  const cell = 70 * u;
  const panelW = cols * cell + 36 * u;
  const panelH = 3 * cell + 96 * u;
  const gap = 56 * u;
  const total = 3 * panelW + 2 * gap;
  const px0 = box.x + (box.w - total) / 2;
  const py = box.y + box.h * 0.3;
  const names = ['Server A', 'Server B', 'Server C'];
  const cols3 = [COLORS.amber, COLORS.cyan, COLORS.green];
  const vC = ap(now, P.addAt, 0.6);
  const mv = ap(now, P.moveAt, 1.6, EASE_IN_OUT);
  const afterMod = mv > 0.5 ? 3 : 2;
  const moved = Array.from({length: N}, (_, i) => (i + 1) % 2 !== (i + 1) % 3);
  const movedCount = moved.filter(Boolean).length;
  const pos = (server: number, id: number) => {
    const c = (id - 1) % cols;
    const r = Math.floor((id - 1) / cols);
    return {x: px0 + server * (panelW + gap) + 18 * u + c * cell, y: py + 70 * u + r * cell};
  };
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: box.x, width: box.w, top: box.y + box.h * 0.09, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 54 * u, letterSpacing: TRACK_TIGHT, color: COLORS.text}}>
        Server for a user = <span style={{color: COLORS.amber}}>user ID mod {afterMod}</span>
      </div>
      {[0, 1, 2].map((s) => {
        const show = s < 2 ? 1 : vC;
        const label = s === 2 ? names[s] : names[s];
        return (
          <div key={s} style={{position: 'absolute', left: px0 + s * (panelW + gap), top: py, width: panelW, height: panelH, ...glass(u, cols3[s]), opacity: show, borderStyle: s === 2 && vC < 1 ? 'dashed' : undefined}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 14 * u, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 34 * u, color: cols3[s]}}>{label}</div>
          </div>
        );
      })}
      {Array.from({length: N}, (_, i) => {
        const id = i + 1;
        const from = pos(id % 2, id);
        const to = pos(id % 3, id);
        const stagger = Math.min(0.9, i * 0.07);
        const e = moved[i] ? ap(now, P.moveAt + stagger, 1.2, EASE_IN_OUT) : 0;
        const x = lerp(from.x, to.x, e);
        const y = lerp(from.y, to.y, e);
        const color = e > 0.5 ? cols3[id % 3] : cols3[id % 2];
        const appear = ap(now, t0 + i * 0.05, 0.4);
        const flash = moved[i] ? Math.sin(Math.min(1, e) * Math.PI) : 0;
        return (
          <div key={id} style={{position: 'absolute', left: x, top: y, width: cell * 0.84, height: cell * 0.84, borderRadius: 14 * u, background: color, boxShadow: flash > 0.05 ? `0 0 0 ${4 * u}px ${COLORS.red}, 0 ${6 * u}px ${18 * u}px rgba(0,0,0,0.3)` : `0 ${6 * u}px ${14 * u}px rgba(0,0,0,0.22)`, opacity: appear, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 32 * u, color: '#0A0E16'}}>
            {id}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: box.x, width: box.w, top: py + panelH + 44 * u, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 60 * u, letterSpacing: TRACK_TIGHT, color: COLORS.red, opacity: ap(now, P.costAt, 0.5), scale: `${0.94 + 0.06 * ap(now, P.costAt, 0.5)}`}}>
        {movedCount} of {N} users have to move
      </div>
      <div style={{position: 'absolute', left: box.x, width: box.w, top: py + panelH + 124 * u, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 34 * u, color: COLORS.muted, opacity: ap(now, P.costAt + 0.6, 0.5)}}>
        Expensive and complicated at real scale
      </div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── Shards: logical shards mapped onto a few physical servers ───────────────────────── */

const Shards: CustomScene = ({ctx, props}) => {
  const P = props as {logicAt: number; physAt: number; mapAAt: number; mapBAt: number; fullAt: number; cAt: number; moveAt: number; mapAt: number};
  const L = useLayout();
  const u = L.u;
  const now = useNow(ctx);
  const {box} = ctx;
  const areaW = box.w * 0.7;
  const x0 = box.x + box.w * 0.02;
  const chip = 82 * u;
  const panelW = (areaW - 2 * 40 * u) / 3;
  const panelH = 250 * u;
  const rowY = box.y + box.h * 0.12;
  const panelY = box.y + box.h * 0.5;
  const names = ['Server A', 'Server B', 'Server C'];
  const accent = [COLORS.amber, COLORS.cyan, COLORS.green];
  const slotIn = (server: number, k: number) => ({x: x0 + server * (panelW + 40 * u) + 30 * u + (k % 2) * (chip + 28 * u), y: panelY + 76 * u + Math.floor(k / 2) * (chip + 20 * u)});
  // Where each shard (1..8) sits in each phase.
  const home = (id: number) => ({x: x0 + (id - 1) * ((areaW - chip) / 7), y: rowY + 62 * u});
  const phase1 = (id: number) => slotIn(id <= 4 ? 0 : 1, (id - 1) % 4);
  const phase2 = (id: number) => {
    if (id <= 4) return slotIn(0, id - 1);
    if (id <= 6) return slotIn(1, id - 5);
    return slotIn(2, id - 7);
  };
  const full = ap(now, P.fullAt, 0.5);
  const cV = ap(now, P.cAt, 0.6);
  const mapRows = [
    {before: '1 – 4  →  Server A', after: '1 – 4  →  Server A', c: accent[0], changed: false},
    {before: '5 – 8  →  Server B', after: '5 – 6  →  Server B', c: accent[1], changed: true},
    {before: '', after: '7 – 8  →  Server C', c: accent[2], changed: true},
  ];
  const mapV = ap(now, P.mapAAt, 0.5);
  const upd = ap(now, P.mapAt, 0.6);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: x0, top: rowY - 6 * u, width: areaW, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 36 * u, letterSpacing: 5 * u, color: COLORS.muted, opacity: ap(now, P.logicAt, 0.5)}}>LOGICAL SHARDS</div>
      {[0, 1, 2].map((s) => {
        const show = s === 2 ? cV : ap(now, P.physAt + s * 0.25, 0.6);
        const isFull = s === 1 && full > 0 && now < P.moveAt + 2.0;
        const col = isFull ? COLORS.red : accent[s];
        return (
          <div key={s} style={{position: 'absolute', left: x0 + s * (panelW + 40 * u), top: panelY, width: panelW, height: panelH, ...glass(u, col), opacity: show}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 14 * u, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 34 * u, color: col}}>{names[s]}</div>
            {s === 1 ? <div style={{position: 'absolute', left: 0, right: 0, bottom: 10 * u, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 30 * u, letterSpacing: 4 * u, color: COLORS.red, opacity: isFull ? full : 0}}>FULL</div> : null}
          </div>
        );
      })}
      {Array.from({length: 8}, (_, i) => {
        const id = i + 1;
        const h = home(id);
        const p1 = phase1(id);
        const p2 = phase2(id);
        const e1 = ap(now, id <= 4 ? P.mapAAt + i * 0.12 : P.mapBAt + (i - 4) * 0.12, 1.0, EASE_IN_OUT);
        const e2 = id >= 7 ? ap(now, P.moveAt + (id - 7) * 0.25, 1.1, EASE_IN_OUT) : 0;
        const a = {x: lerp(h.x, p1.x, e1), y: lerp(h.y, p1.y, e1)};
        const b = {x: lerp(a.x, p2.x, e2), y: lerp(a.y, p2.y, e2)};
        const server = id <= 4 ? 0 : id <= 6 ? 1 : e2 > 0.5 ? 2 : 1;
        const color = e1 < 0.5 ? COLORS.muted : accent[server];
        const appear = ap(now, P.logicAt + i * 0.12, 0.4);
        return (
          <div key={id} style={{position: 'absolute', left: b.x, top: b.y, width: chip, height: chip * 0.82, borderRadius: 14 * u, background: color, opacity: appear, boxShadow: `0 ${6 * u}px ${16 * u}px rgba(0,0,0,0.25)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 30 * u, color: '#0A0E16'}}>
            {id}
          </div>
        );
      })}
      {/* The mapping the application keeps */}
      <div style={{position: 'absolute', left: box.x + box.w * 0.745, top: panelY - 70 * u, width: box.w * 0.245, opacity: mapV}}>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 30 * u, letterSpacing: 4 * u, color: COLORS.muted, marginBottom: 14 * u, textAlign: 'center'}}>SHARD MAP</div>
        <div style={{...glass(u, COLORS.amber), padding: `${22 * u}px ${20 * u}px`, display: 'flex', flexDirection: 'column', gap: 20 * u}}>
          {mapRows.map((r, i) => {
            const txt = upd > 0.5 ? r.after : r.before;
            const show = i < 2 ? 1 : upd;
            return (
              <div key={i} style={{fontFamily: FONT, fontWeight: 800, fontSize: fitFont('5 – 8  →  Server B', box.w * 0.245 - 44 * u, 34 * u, 800), color: r.changed && upd > 0.5 ? COLORS.amber : COLORS.text, opacity: show, whiteSpace: 'nowrap', minHeight: 40 * u, display: 'flex', alignItems: 'center', gap: 10 * u}}>
                <span style={{display: 'inline-block', width: 14 * u, height: 14 * u, borderRadius: 99, background: r.c}} />
                {txt}
              </div>
            );
          })}
        </div>
        <div style={{marginTop: 16 * u, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 28 * u, color: COLORS.green, opacity: upd}}>mapping updated ✓</div>
      </div>
    </AbsoluteFill>
  );
};

export const scenes: Record<string, CustomScene> = {...SCENES, IdBits, Reshuffle, Shards};
