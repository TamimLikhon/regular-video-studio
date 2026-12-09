import {AbsoluteFill} from 'remotion';
import {fitFont, textWidth} from '../measure';
import {EASE_IN_OUT, rand} from '../motions';
import {COLORS, FONT, glass, isCream, localDigits, useLang, useLayout} from '../theme';
import type {CustomScene} from '../types';
import {ap, Badge, Header, Icon, useNow, useT} from './kit';
import type {IconName, LogoName} from './kit';

/* ───────────────────────── Paths: one problem, many solutions ───────────────────────── */

export const Paths: CustomScene = ({ctx, props}) => {
  const P = props as {winAt?: number; chips?: Array<{text: string; at: number}>; tangled?: boolean; label?: string};
  const L = useLayout();
  const u = L.u;
  const now = useNow(ctx);
  const t = useT();
  const label = P.label ?? t('Problem', 'সমস্যা');
  const {box} = ctx;
  const sx = box.x + 150 * u;
  const sy = box.y + box.h * 0.48;
  const ex = box.x + box.w - 120 * u;
  const N = 7;
  const win = 3;
  const t0 = ctx.beat.start;
  const resolved = ap(now, P.winAt, 1.2, EASE_IN_OUT);
  return (
    <AbsoluteFill>
      <svg width={L.W} height={L.H} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: N}).map((_, i) => {
          const ey = box.y + 60 * u + (i / (N - 1)) * (box.h - 160 * u);
          const wob = P.tangled === false ? 0 : 1;
          const c1y = sy + (rand(i + 3) - 0.5) * box.h * 1.1 * wob;
          const c2y = ey + (rand(i + 11) - 0.5) * box.h * 0.9 * wob;
          const d = `M ${sx} ${sy} C ${sx + (ex - sx) * 0.35} ${c1y}, ${sx + (ex - sx) * 0.65} ${c2y}, ${ex} ${ey}`;
          const draw = ap(now, t0 + 0.3 + i * 0.35, 1.4, EASE_IN_OUT);
          const isWin = i === win;
          const c = isWin && resolved > 0 ? COLORS.amber : COLORS.cyan;
          const op = isWin ? 0.85 : 0.6 - 0.45 * resolved;
          return (
            <g key={i}>
              <path d={d} fill="none" stroke={c} strokeWidth={(isWin ? 2.5 + 2 * resolved : 2) * u} strokeDasharray="4000" strokeDashoffset={4000 * (1 - draw)} opacity={op} style={{filter: `drop-shadow(0 0 ${6 * u}px ${c}99)`}} />
              <g opacity={draw * (isWin ? 1 : 1 - 0.6 * resolved)} transform={`translate(${ex + 26 * u}, ${ey})`}>
                <circle r={20 * u} fill={`${c}22`} stroke={c} strokeWidth={1.5 * u} />
                <g transform={`translate(${-12 * u}, ${-12 * u})`}>
                  <foreignObject width={24 * u} height={24 * u}>
                    <Icon name={isWin && resolved > 0.5 ? 'check' : 'question'} size={24 * u} color={c} />
                  </foreignObject>
                </g>
              </g>
            </g>
          );
        })}
      </svg>
      <div style={{...glass(u, COLORS.cyan), position: 'absolute', left: sx - 130 * u, top: sy - 52 * u, width: 200 * u, height: 104 * u, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 * u, opacity: ap(now, t0, 0.5)}}>
        <Icon name="box" size={30 * u} color={COLORS.cyan} />
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: fitFont(label, 130 * u, 26 * u, 800), color: COLORS.text, whiteSpace: 'nowrap'}}>{label}</div>
      </div>
      <div style={{position: 'absolute', left: box.x, top: box.y + box.h - 40 * u, width: box.w, display: 'flex', justifyContent: 'center', gap: 22 * u}}>
        {(P.chips ?? []).map((ch, i) => {
          const v = ap(now, ch.at, 0.4);
          return (
            <div key={i} style={{opacity: v, translate: `0 ${(1 - v) * 14 * u}px`, fontFamily: FONT, fontWeight: 700, fontSize: 26 * u, color: COLORS.amber, border: `${1.5 * u}px solid ${COLORS.amber}77`, background: `${COLORS.amber}14`, borderRadius: 99, padding: `${10 * u}px ${24 * u}px`}}>
              {ch.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── Ladder: grow your architecture in stages ───────────────────────── */

// Default staircase: requests per second. Pass `stages` + `unit` for any other growth ladder
// (users, team size, GB, …). Up to ~6 stages fit beside the detail column.
const STAGES = ['10', '100', '1,000', '10,000', '100,000'];

export const Ladder: CustomScene = ({ctx, props}) => {
  const P = props as {step: number; title: string; items: Array<{text: string; icon?: IconName; logo?: LogoName; at: number}>; stages?: string[]; unit?: string};
  const L = useLayout();
  const u = L.u;
  const now = useNow(ctx);
  const t = useT();
  const lang = useLang();
  const STAGES_ = (P.stages ?? STAGES).map((s) => localDigits(s, lang));
  const unit = P.unit ?? 'req/s';
  const {box} = ctx;
  const t0 = ctx.beat.start;
  const n = STAGES_.length;
  const stepW = (150 * u * 5) / Math.max(5, n);
  const stepH = Math.min(92 * u, (box.h - 30 * u) / n);
  const baseY = box.y + box.h - 10 * u;
  const lx = box.x;
  const on = ap(now, t0 + 0.1, 0.7);
  const stepFs = (s: string) => fitFont(s, stepW - 12 * u, 26 * u, 900);
  return (
    <AbsoluteFill>
      {/* The staircase */}
      {STAGES_.map((s, i) => {
        const active = i + 1 === P.step;
        const done = i + 1 < P.step;
        const c = active ? COLORS.amber : done ? COLORS.cyan : isCream() ? '#CBBFA8' : '#33405E';
        const h = stepH * (i + 1);
        const v = ap(now, t0 + i * 0.08, 0.5);
        return (
          <div key={i} style={{position: 'absolute', left: lx + i * (stepW + 8 * u), top: baseY - h, width: stepW, height: h, opacity: v, translate: `0 ${(1 - v) * 20 * u}px`}}>
            <div style={{position: 'absolute', inset: 0, borderRadius: `${12 * u}px ${12 * u}px 0 0`, background: active ? `linear-gradient(180deg, ${COLORS.amber}40, ${COLORS.amber}08)` : `linear-gradient(180deg, ${c}22, transparent)`, border: `${1.5 * u}px solid ${c}`, borderBottom: 'none', boxShadow: active ? `0 0 ${36 * u * on}px ${COLORS.amber}55` : undefined}} />
            <div style={{position: 'absolute', top: 14 * u, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: stepFs(s), color: active ? COLORS.text : c, fontVariantNumeric: 'tabular-nums'}}>{s}</div>
            <div style={{position: 'absolute', top: 46 * u, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: fitFont(unit.toUpperCase(), stepW - 12 * u, 15 * u, 600), letterSpacing: 1.5 * u, color: COLORS.muted}}>{unit.toUpperCase()}</div>
          </div>
        );
      })}
      {/* Current stage detail */}
      <div style={{position: 'absolute', left: lx + n * (stepW + 8 * u) + 60 * u, top: box.y + 10 * u, width: box.x + box.w - (lx + n * (stepW + 8 * u) + 60 * u)}}>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: L.type.kicker * u, letterSpacing: L.type.kicker * u * 0.16, color: COLORS.amber, opacity: ap(now, t0, 0.4)}}>{t(`STAGE ${P.step} · AROUND`, `ধাপ ${localDigits(String(P.step), lang)} · প্রায়`)}</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: fitFont(STAGES_[P.step - 1] ?? '', box.x + box.w - (lx + n * (stepW + 8 * u) + 60 * u) - textWidth(unit, 34 * u, 700) - 20 * u, 104 * u, 900), lineHeight: 1, letterSpacing: '-0.03em', color: COLORS.text, fontVariantNumeric: 'tabular-nums', opacity: ap(now, t0 + 0.1, 0.5), marginTop: 8 * u, whiteSpace: 'nowrap'}}>
          {STAGES_[P.step - 1]}
          <span style={{fontSize: 34 * u, fontWeight: 700, color: COLORS.muted, marginLeft: 14 * u, letterSpacing: 0}}>{unit}</span>
        </div>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 38 * u, color: COLORS.cyan, marginTop: 14 * u, marginBottom: 26 * u, opacity: ap(now, t0 + 0.3, 0.5)}}>{P.title}</div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 14 * u}}>
          {P.items.map((it, i) => {
            const v = ap(now, it.at, 0.45);
            return (
              <div key={i} style={{...glass(u, COLORS.cyan, 0.9), display: 'flex', alignItems: 'center', gap: 16 * u, padding: `${13 * u}px ${18 * u}px`, opacity: v, translate: `${(1 - v) * 30 * u}px 0`}}>
                <Badge now={now} at={it.at} logo={it.logo} icon={it.icon ?? 'check'} color={COLORS.cyan} box={44 * u} glyph={(it.logo ? 28 : 26) * u} radius={10 * u} />
                <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 25 * u, color: COLORS.text}}>{it.text}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── Gauges: metrics climbing into the red ───────────────────────── */

type GaugeItem = {label: string; at: number; to: number; redAt?: number; value?: string};
export const Gauges: CustomScene = ({ctx, props}) => {
  const P = props as {kicker?: string; title?: string; items: GaugeItem[]; footer?: {text: string; at: number}};
  const L = useLayout();
  const u = L.u;
  const now = useNow(ctx);
  const {box} = ctx;
  // Few gauges → bigger rows, so a sparse canvas still reads clearly.
  const k = P.items.length <= 3 ? 1.55 : P.items.length <= 5 ? 1.3 : 1;
  const top = box.y + (k > 1 ? 200 : 170) * u;
  return (
    <AbsoluteFill>
      <Header now={now} ctx={ctx} kicker={P.kicker} title={P.title} />
      <div style={{position: 'absolute', left: box.x, top, width: box.w * 0.94, display: 'flex', flexDirection: 'column', gap: 24 * u * k}}>
        {P.items.map((g, i) => {
          const v = ap(now, g.at, 0.45);
          const fill = ap(now, g.at + 0.2, 1.4, EASE_IN_OUT) * g.to;
          const climb = g.redAt !== undefined ? ap(now, g.redAt, 1.6, EASE_IN_OUT) : 0;
          const level = Math.min(1, fill + (1 - fill) * climb * 0.85);
          const c = level > 0.78 ? COLORS.red : level > 0.55 ? COLORS.amber : COLORS.green;
          return (
            <div key={i} style={{opacity: v, translate: `${(1 - v) * 24 * u}px 0`, display: 'flex', alignItems: 'center', gap: 24 * u}}>
              <div style={{width: 330 * u * (1 + (k - 1) * 0.8), fontFamily: FONT, fontWeight: 700, fontSize: 26 * u * k, lineHeight: 1.1, color: COLORS.text}}>{g.label}</div>
              <div style={{flex: 1, height: 22 * u * k, borderRadius: 11 * u * k, background: 'rgba(138,151,181,0.15)', overflow: 'hidden', border: `${1 * u}px solid ${COLORS.line}`}}>
                <div style={{width: `${level * 100}%`, height: '100%', borderRadius: 11 * u * k, background: `linear-gradient(90deg, ${COLORS.green}, ${c})`, boxShadow: `0 0 ${16 * u}px ${c}88`}} />
              </div>
              <div style={{width: 120 * u * k, textAlign: 'right', fontFamily: FONT, fontWeight: 800, fontSize: 26 * u * k, color: c, fontVariantNumeric: 'tabular-nums'}}>{g.value ?? `${Math.round(level * 100)}%`}</div>
            </div>
          );
        })}
      </div>
      {P.footer ? (
        <div style={{position: 'absolute', left: box.x, width: box.w, top: box.y + box.h - 60 * u, fontFamily: FONT, fontWeight: 800, fontSize: 40 * u, color: COLORS.amber, opacity: ap(now, P.footer.at, 0.5)}}>{P.footer.text}</div>
      ) : null}
    </AbsoluteFill>
  );
};

