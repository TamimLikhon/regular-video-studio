import {AbsoluteFill} from 'remotion';
import {COLORS, colorOf, FONT, glass, TRACK_TIGHT, useLayout} from '../theme';
import type {ColorName, CustomScene} from '../types';
import {ap, Badge, Header, Icon, past, useNow} from './kit';
import type {IconName, LogoName} from './kit';

/* ───────────────────────── Tiles: chips, checklists, columns ───────────────────────── */

export type Tile = {text: string; sub?: string; icon?: IconName; logo?: LogoName; at: number; color?: ColorName; checkAt?: number; crossAt?: number; litAt?: number; greyAt?: number};
export type TileGroup = {title?: string; color?: ColorName; at?: number; items: Tile[]};
export type TilesProps = {kicker?: string; title?: string; groups: TileGroup[]; columns?: number; footer?: {text: string; at: number; color?: ColorName}; numbered?: boolean; size?: number};

export const Tiles: CustomScene = ({ctx, props}) => {
  const P = props as unknown as TilesProps;
  const L = useLayout();
  const u = L.u;
  const now = useNow(ctx);
  const {box} = ctx;
  const hasHead = !!(P.title || P.kicker);
  const top = box.y + (hasHead ? 170 * u : 20 * u);
  const groups = P.groups;
  const gw = (box.w - (groups.length - 1) * 40 * u) / groups.length;
  const fs = (P.size ?? 1) * 27 * u;
  let n = 0;
  return (
    <AbsoluteFill>
      <Header now={now} ctx={ctx} kicker={P.kicker} title={P.title} />
      <div style={{position: 'absolute', left: box.x, top, width: box.w, display: 'flex', gap: 40 * u, translate: `0 ${Math.sin(now * 0.4) * 3 * u}px`}}>
        {groups.map((g, gi) => {
          const gc = colorOf(g.color, 'cyan');
          const cols = P.columns ?? 1;
          return (
            <div key={gi} style={{width: gw}}>
              {g.title ? (
                <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 22 * u, letterSpacing: 3 * u, textTransform: 'uppercase', color: gc, marginBottom: 20 * u, opacity: ap(now, g.at ?? ctx.beat.start), borderBottom: `${1.5 * u}px solid ${gc}55`, paddingBottom: 12 * u}}>
                  {g.title}
                </div>
              ) : null}
              <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: 18 * u}}>
                {g.items.map((it, i) => {
                  n++;
                  const v = ap(now, it.at, 0.5);
                  const c = past(now, it.crossAt) ? COLORS.red : past(now, it.checkAt) ? COLORS.green : past(now, it.litAt) ? COLORS.amber : colorOf(it.color, g.color ?? 'cyan');
                  const grey = past(now, it.greyAt);
                  return (
                    <div
                      key={i}
                      style={{
                        ...glass(u, c, 1),
                        display: 'flex',
                        alignItems: 'center',
                        gap: 18 * u,
                        padding: `${18 * u}px ${22 * u}px`,
                        opacity: v * (grey ? 0.35 : 1),
                        translate: `${(1 - v) * 30 * u}px 0`,
                        position: 'relative',
                      }}
                    >
                      {P.numbered ? (
                        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: fs * 1.1, color: c, minWidth: fs * 1.4, fontVariantNumeric: 'tabular-nums'}}>{String(n).padStart(2, '0')}</div>
                      ) : it.icon || it.logo ? (
                        <Badge now={now} at={it.at} logo={it.logo} icon={it.icon} color={c} override={it.logo && (past(now, it.crossAt) || grey) ? c : undefined} box={56 * u} glyph={(it.logo ? 34 : 30) * u} radius={13 * u} />
                      ) : null}
                      <div style={{minWidth: 0, flex: 1}}>
                        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: fs, lineHeight: 1.15, color: COLORS.text, textDecoration: past(now, it.crossAt) ? 'line-through' : undefined, textDecorationColor: COLORS.red}}>{it.text}</div>
                        {it.sub ? <div style={{fontFamily: FONT, fontWeight: 500, fontSize: fs * 0.66, color: COLORS.muted, marginTop: 5 * u}}>{it.sub}</div> : null}
                      </div>
                      {past(now, it.checkAt) || past(now, it.crossAt) ? (
                        <div style={{flexShrink: 0, width: 40 * u, height: 40 * u, borderRadius: 20 * u, background: c, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: `${ap(now, past(now, it.crossAt) ? it.crossAt : it.checkAt, 0.3)}`}}>
                          <Icon name={past(now, it.crossAt) ? 'x' : 'check'} size={22 * u} color={past(now, it.crossAt) ? '#fff' : '#06210F'} />
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      {P.footer ? (
        <div style={{position: 'absolute', left: box.x, width: box.w, top: box.y + box.h - 70 * u, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 40 * u, letterSpacing: TRACK_TIGHT, color: colorOf(P.footer.color, 'amber'), opacity: ap(now, P.footer.at, 0.5), translate: `0 ${(1 - ap(now, P.footer.at, 0.5)) * 16 * u}px`}}>
          {P.footer.text}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

