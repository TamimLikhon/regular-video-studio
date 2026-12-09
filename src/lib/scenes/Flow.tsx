import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {textWidth} from '../measure';
import {clamp, EASE_IN_OUT} from '../motions';
import {COLORS, colorOf, FONT, glass, isCream, useLayout} from '../theme';
import type {ColorName, CustomScene} from '../types';
import {ap, apOut, Badge, brandColor, Header, Icon, NS as NS0, past, useNow} from './kit';
import type {IconName, LogoName} from './kit';

/* ───────────────────────── Flow: architecture diagrams ───────────────────────── */

export type FlowNode = {
  id: string;
  label: string;
  sub?: string;
  icon?: IconName;
  logo?: LogoName; // real product logo; also tints the node in the brand colour
  x: number; // 0–1 of the content box (centre)
  y: number;
  w?: number; // px at 1080p
  color?: ColorName;
  at?: number;
  failAt?: number; // turns red with an X
  downAt?: number; // goes dark (knocked out by something else)
  greyAt?: number; // de-emphasised (not needed any more)
  litAt?: number; // highlighted amber
  outAt?: number; // leaves the stage
  healAt?: number; // recovers (green)
  pulse?: boolean; // health-check heartbeat
  moveTo?: {x: number; y: number; at: number; dur?: number};
  tags?: Array<{text: string; at: number; color?: ColorName}>;
};
export type FlowEdge = {from: string; to: string; at?: number; label?: string; color?: ColorName; failAt?: number; dashed?: boolean; outAt?: number};
export type FlowGroup = {label: string; x: number; y: number; w: number; h: number; at?: number; failAt?: number; color?: ColorName; outAt?: number};
export type FlowPackets = {path: string[]; from: number; to: number; every?: number; hop?: number; color?: ColorName};
export type FlowNote = {text: string; at: number; x: number; y: number; color?: ColorName; size?: number; outAt?: number};
export type FlowProps = {kicker?: string; title?: string; nodes: FlowNode[]; edges?: FlowEdge[]; groups?: FlowGroup[]; packets?: FlowPackets[]; notes?: FlowNote[]; top?: number; scale?: number};

/** Node scale: diagram boxes and their type, sized for reading on a phone. */


export const Flow: CustomScene = ({ctx, props}) => {
  const P = props as unknown as FlowProps;
  const L = useLayout();
  const u = L.u;
  const now = useNow(ctx);
  const {box} = ctx;
  // Sparse diagrams read bigger: few nodes → larger boxes and type (override with `scale`).
  const nCount = P.nodes.length;
  const sizeUp = P.scale ?? (nCount <= 2 ? 1.45 : nCount <= 3 ? 1.3 : nCount <= 4 ? 1.15 : 1);
  const NS = NS0 * sizeUp;
  // Diagram area: below the header.
  const top = box.y + (P.title || P.kicker ? (P.top ?? 150) * u : 30 * u);
  const area = {x: box.x, y: top, w: box.w, h: box.y + box.h - top};
  const drift = Math.sin(now * 0.35) * 4 * u;

  // Box size: at least the designed width, and always wide enough for its label and sub-label
  // (measured in the real font), so text can never run out of the box.
  const nodeH = 96 * u * NS;
  const nodeW = (n: FlowNode) => {
    const pad = 18 * u * 2;
    const badge = 46 * u * NS + 14 * u;
    const text = Math.max(textWidth(n.label, 22 * u * NS, 700), textWidth(n.sub ?? '', 16 * u * NS, 500));
    return Math.max((n.w ?? 230) * u * NS, pad + badge + text * 1.05 + 12 * u);
  };
  // Footprint = the box or the widest tag pill under it, whichever is wider.
  const footW = (n: FlowNode) =>
    Math.max(nodeW(n), ...(n.tags ?? []).map((tg) => textWidth(tg.text.toUpperCase(), 17 * u * NS, 700) + tg.text.length * 1.5 * u + 30 * u));

  // No overlaps: nodes on the same row (and on screen at the same time) are pushed apart to a
  // minimum gap and kept inside the area; if a row still can't fit, it shrinks as a whole.
  const layout = (() => {
    const GAP = 30 * u;
    const dx: Record<string, number> = {};
    const fit: Record<string, number> = {};
    const life = (n: FlowNode) => [n.at ?? -Infinity, n.outAt ?? Infinity] as const;
    const together = (a: FlowNode, b: FlowNode) => life(a)[0] < life(b)[1] && life(b)[0] < life(a)[1];
    const sameRow = (a: FlowNode, b: FlowNode) => Math.abs(a.y - b.y) * area.h < nodeH + 10 * u;
    const rows: FlowNode[][] = [];
    for (const n of [...P.nodes].sort((a, b) => a.y - b.y)) {
      const row = rows.find((r) => r.some((m) => sameRow(m, n)));
      if (row) row.push(n);
      else rows.push([n]);
    }
    for (const row of rows) {
      row.sort((a, b) => a.x - b.x);
      let k = 1;
      let cx: number[] = [];
      for (let iter = 0; iter < 4; iter++) {
        const w = row.map((n) => footW(n) * k);
        cx = row.map((n, i) => Math.min(area.x + area.w - w[i] / 2, Math.max(area.x + w[i] / 2, area.x + n.x * area.w)));
        for (let i = 0; i < row.length; i++)
          for (let j = 0; j < i; j++) if (together(row[i], row[j])) cx[i] = Math.max(cx[i], cx[j] + (w[i] + w[j]) / 2 + GAP * k);
        for (let i = row.length - 1; i >= 0; i--) {
          cx[i] = Math.min(cx[i], area.x + area.w - w[i] / 2);
          for (let j = i + 1; j < row.length; j++) if (together(row[i], row[j])) cx[i] = Math.min(cx[i], cx[j] - (w[i] + w[j]) / 2 - GAP * k);
        }
        const left = Math.min(...cx.map((c, i) => c - w[i] / 2));
        if (left >= area.x - 0.5) break;
        // Still too wide: shrink the row and try again.
        const span = Math.max(...cx.map((c, i) => c + w[i] / 2)) - left;
        k *= Math.min(0.97, area.w / (span + Math.max(0, area.x - left)));
      }
      row.forEach((n, i) => {
        dx[n.id] = cx[i] - (area.x + n.x * area.w);
        fit[n.id] = k;
      });
    }
    return {dx, fit};
  })();

  const pos = (n: FlowNode) => {
    let x = n.x;
    let y = n.y;
    let shift = layout.dx[n.id] ?? 0;
    if (n.moveTo) {
      const m = ap(now, n.moveTo.at, n.moveTo.dur ?? 1.2, EASE_IN_OUT);
      x = n.x + (n.moveTo.x - n.x) * m;
      y = n.y + (n.moveTo.y - n.y) * m;
      shift *= 1 - m;
    }
    // Keep the whole box on the canvas: clamp its centre inside the diagram area.
    const half = (nodeW(n) * (layout.fit[n.id] ?? 1)) / 2;
    const cx = Math.min(area.x + area.w - half, Math.max(area.x + half, area.x + x * area.w + shift));
    const cy = Math.min(area.y + area.h - nodeH / 2, Math.max(area.y + nodeH / 2, area.y + y * area.h));
    return {cx, cy};
  };
  const byId = Object.fromEntries(P.nodes.map((n) => [n.id, n]));
  const state = (n: FlowNode) => ({
    vis: ap(now, n.at) * (1 - apOut(now, n.outAt, 0.5)),
    fail: past(now, n.failAt) && !past(now, n.healAt),
    down: past(now, n.downAt) && !past(now, n.healAt),
    grey: past(now, n.greyAt),
    lit: past(now, n.litAt),
    healed: past(now, n.healAt),
  });

  // Packets
  const dots: React.ReactNode[] = [];
  // How recently a live packet landed on each node (1 = just now): the node flashes on each hit.
  const hits: Record<string, number> = {};
  const failedAt = (nd: FlowNode | undefined, t: number) =>
    !!nd && ((nd.failAt !== undefined && t >= nd.failAt && !(nd.healAt && t >= nd.healAt)) || (nd.downAt !== undefined && t >= nd.downAt && !(nd.healAt && t >= nd.healAt)));
  (P.packets ?? []).forEach((pk, k) => {
    const hop = pk.hop ?? 0.7;
    const every = pk.every ?? 0.55;
    const segs = pk.path.length - 1;
    for (let e = pk.from; e < pk.to; e += every) {
      const age = now - e;
      for (let s = 1; s <= segs; s++) {
        const arrive = e + s * hop;
        if (failedAt(byId[pk.path[s]], arrive)) break;
        const d = now - arrive;
        if (d >= 0 && d < 0.35) hits[pk.path[s]] = Math.max(hits[pk.path[s]] ?? 0, 1 - d / 0.35);
      }
      if (age < 0 || age > hop * segs + 0.3) continue;
      let si = Math.min(segs - 1, Math.floor(age / hop));
      let st = Math.min(1, (age - si * hop) / hop);
      // Stop at a failed node: the packet dies red on the way in.
      let dead = false;
      for (let s = 1; s <= segs; s++) {
        const nd = byId[pk.path[s]];
        const arrive = e + s * hop;
        if (nd && ((nd.failAt !== undefined && arrive >= nd.failAt && !(nd.healAt && arrive >= nd.healAt)) || (nd.downAt !== undefined && arrive >= nd.downAt && !(nd.healAt && arrive >= nd.healAt)))) {
          if (si >= s - 1) {
            si = s - 1;
            st = Math.min(st, 0.82);
            dead = age > (s - 1) * hop + 0.82 * hop;
          }
          break;
        }
      }
      if (age > hop * segs) st = 1;
      const a = byId[pk.path[si]];
      const b = byId[pk.path[si + 1]];
      if (!a || !b) continue;
      const pa = pos(a);
      const pb = pos(b);
      const ee = EASE_IN_OUT(st);
      const x = pa.cx + (pb.cx - pa.cx) * ee;
      const y = pa.cy + (pb.cy - pa.cy) * ee;
      const fade = dead ? interpolate(age - (si * hop + 0.82 * hop), [0, 0.3], [1, 0], clamp) : age > hop * segs ? interpolate(age - hop * segs, [0, 0.3], [1, 0], clamp) : 1;
      const c = dead ? COLORS.red : colorOf(pk.color, 'cyan');
      const r = 7 * u;
      dots.push(
        <div
          key={`p${k}-${e.toFixed(2)}`}
          style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, background: c, opacity: fade, boxShadow: `0 0 ${14 * u}px ${c}, 0 0 ${4 * u}px #fff8`}}
        />,
      );
    }
  });

  return (
    <AbsoluteFill>
      <Header now={now} ctx={ctx} kicker={P.kicker} title={P.title} />
      <div style={{position: 'absolute', inset: 0, translate: `0 ${drift}px`}}>
        {/* Groups (clusters, regions) */}
        {(P.groups ?? []).map((g, i) => {
          const v = ap(now, g.at) * (1 - apOut(now, g.outAt, 0.5));
          const f = past(now, g.failAt);
          const c = f ? COLORS.red : colorOf(g.color, 'cyan');
          return (
            <div
              key={`g${i}`}
              style={{
                position: 'absolute',
                left: area.x + g.x * area.w,
                top: area.y + g.y * area.h,
                width: g.w * area.w,
                height: g.h * area.h,
                border: `${1.5 * u}px dashed ${c}${f ? 'cc' : '77'}`,
                borderRadius: 22 * u,
                background: f ? 'rgba(255,90,95,0.06)' : 'rgba(95,212,255,0.03)',
                opacity: v,
                scale: `${0.97 + 0.03 * v}`,
              }}
            >
              <div style={{position: 'absolute', left: 18 * u, top: -14 * u, padding: `${3 * u}px ${12 * u}px`, background: COLORS.bg, fontFamily: FONT, fontWeight: 700, fontSize: 17 * u, letterSpacing: 2.5 * u, textTransform: 'uppercase', color: c}}>
                {g.label}
              </div>
            </div>
          );
        })}
        {/* Edges */}
        <svg width={L.W} height={L.H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          {(P.edges ?? []).map((ed, i) => {
            const a = byId[ed.from];
            const b = byId[ed.to];
            if (!a || !b) return null;
            const pa = pos(a);
            const pb = pos(b);
            const d = ap(now, ed.at ?? Math.max(a.at ?? ctx.beat.start, b.at ?? ctx.beat.start), 0.6, EASE_IN_OUT) * (1 - apOut(now, ed.outAt, 0.4));
            const broken = past(now, ed.failAt) || state(b).fail || state(a).fail || state(b).down || state(a).down;
            const c = broken ? COLORS.red : colorOf(ed.color, 'cyan');
            const len = Math.hypot(pb.cx - pa.cx, pb.cy - pa.cy);
            return (
              <g key={`e${i}`} opacity={d > 0 ? (broken ? 0.55 : 0.85) : 0}>
                <line
                  x1={pa.cx}
                  y1={pa.cy}
                  x2={pa.cx + (pb.cx - pa.cx) * d}
                  y2={pa.cy + (pb.cy - pa.cy) * d}
                  stroke={c}
                  strokeWidth={2 * u}
                  strokeDasharray={ed.dashed || broken ? `${8 * u} ${7 * u}` : undefined}
                  style={{filter: `drop-shadow(0 0 ${5 * u}px ${c}88)`}}
                />
                {ed.label && d > 0.9 ? (
                  <text x={(pa.cx + pb.cx) / 2} y={(pa.cy + pb.cy) / 2 - 12 * u} fill={COLORS.muted} fontFamily={FONT} fontSize={17 * u} fontWeight={600} textAnchor="middle">
                    {ed.label}
                  </text>
                ) : null}
                {len < 0 ? null : null}
              </g>
            );
          })}
        </svg>
        {dots}
        {/* Nodes */}
        {P.nodes.map((n) => {
          const s = state(n);
          if (s.vis <= 0.001) return null;
          const {cx, cy} = pos(n);
          const w = nodeW(n);
          const h = nodeH;
          const base = n.color ? colorOf(n.color) : n.logo ? brandColor(n.logo) : COLORS.cyan;
          const c = s.fail ? COLORS.red : s.healed ? COLORS.green : s.lit ? COLORS.amber : s.down ? (isCream() ? '#A9A497' : '#4A5670') : base;
          const hit = s.fail || s.down || s.grey ? 0 : hits[n.id] ?? 0;
          const shake = s.fail ? Math.sin(now * 40) * 3 * u * interpolate(now - (n.failAt ?? 0), [0, 0.5], [1, 0], clamp) : 0;
          const pulse = n.pulse && !s.fail && !s.down ? (now * 1.1) % 1 : -1;
          return (
            <div
              key={n.id}
              style={{
                position: 'absolute',
                left: cx - w / 2 + shake,
                top: cy - h / 2,
                width: w,
                height: h,
                opacity: s.vis * (s.grey ? 0.32 : s.down ? 0.55 : 1),
                scale: `${(0.86 + 0.14 * s.vis) * (1 + 0.035 * hit) * (layout.fit[n.id] ?? 1)}`,
                filter: s.grey ? 'grayscale(1)' : undefined,
              }}
            >
              {pulse >= 0 ? (
                <div style={{position: 'absolute', inset: -pulse * 26 * u, borderRadius: 20 * u + pulse * 26 * u, border: `${2 * u}px solid ${COLORS.green}`, opacity: (1 - pulse) * 0.6}} />
              ) : null}
              <div
                style={{
                  ...glass(u, c, 1),
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14 * u,
                  padding: `0 ${18 * u}px`,
                  background: s.fail ? (isCream() ? 'linear-gradient(160deg, #FFF3F2, #FBE2E1)' : 'linear-gradient(160deg, rgba(90,24,32,0.85), rgba(40,12,18,0.9))') : (glass(u, c).background as string),
                  boxShadow: `${glass(u, c).boxShadow as string}${hit > 0 ? `, 0 0 ${34 * u * hit}px ${c}` : ''}`,
                }}
              >
                <Badge now={now} at={n.at} logo={n.logo} icon={n.icon} color={c} override={n.logo && c !== base ? c : undefined} box={46 * u * NS} glyph={(n.logo ? 30 : 28) * u * NS} radius={12 * u} />
                <div style={{minWidth: 0}}>
                  <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 22 * u * NS, lineHeight: 1.1, color: s.down ? COLORS.muted : COLORS.text, whiteSpace: 'nowrap'}}>{n.label}</div>
                  {n.sub ? <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 16 * u * NS, color: COLORS.muted, marginTop: 4 * u, whiteSpace: 'nowrap'}}>{n.sub}</div> : null}
                </div>
              </div>
              {s.fail ? (
                <div style={{position: 'absolute', right: -14 * u, top: -14 * u, width: 34 * u, height: 34 * u, borderRadius: 17 * u, background: COLORS.red, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: `${ap(now, n.failAt, 0.3)}`, boxShadow: `0 0 ${16 * u}px ${COLORS.red}`}}>
                  <Icon name="x" size={20 * u} color="#fff" />
                </div>
              ) : null}
              {s.healed ? (
                <div style={{position: 'absolute', right: -14 * u, top: -14 * u, width: 34 * u, height: 34 * u, borderRadius: 17 * u, background: COLORS.green, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: `${ap(now, n.healAt, 0.3)}`}}>
                  <Icon name="check" size={20 * u} color="#06210F" />
                </div>
              ) : null}
              {/* Tags under the node */}
              <div style={{position: 'absolute', left: '50%', top: h + 12 * u, translate: '-50% 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 * u}}>
                {(n.tags ?? []).map((tg, k) => {
                  const tv = ap(now, tg.at, 0.35);
                  if (tv <= 0) return null;
                  const tc = colorOf(tg.color, 'amber');
                  return (
                    <div key={k} style={{opacity: tv, translate: `0 ${(1 - tv) * 10 * u}px`, fontFamily: FONT, fontWeight: 700, fontSize: 17 * u * NS, letterSpacing: 1.5 * u, textTransform: 'uppercase', color: tc, border: `${1.2 * u}px solid ${tc}66`, background: `${tc}14`, borderRadius: 99, padding: `${4 * u}px ${12 * u}px`, whiteSpace: 'nowrap'}}>
                      {tg.text}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        {/* Floating notes */}
        {(P.notes ?? []).map((nt, i) => {
          const v = ap(now, nt.at, 0.5) * (1 - apOut(now, nt.outAt, 0.4));
          if (v <= 0) return null;
          const c = colorOf(nt.color, 'amber');
          return (
            <div
              key={`n${i}`}
              style={{position: 'absolute', left: area.x + nt.x * area.w, top: area.y + nt.y * area.h, translate: '-50% -50%', opacity: v, scale: `${0.9 + 0.1 * v}`, fontFamily: FONT, fontWeight: 800, fontSize: (nt.size ?? 30) * u * Math.max(1, sizeUp), color: c, whiteSpace: 'nowrap', textShadow: `0 0 ${18 * u}px ${c}55`}}
            >
              {nt.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

