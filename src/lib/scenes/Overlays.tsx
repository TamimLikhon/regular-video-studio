import {AbsoluteFill} from 'remotion';
import {EASE_IN_OUT} from '../motions';
import {FONT, glass, ON_VIDEO, useLayout} from '../theme';
import type {CustomScene} from '../types';
import {ap, Icon, past, useNow, useT} from './kit';
import type {IconName} from './kit';

/* ───────────────────────── Talk overlays (full-screen face) ───────────────────────── */

/** Optional small context chip, top-left, over the full-screen face. */
export const Talk: CustomScene = ({ctx, props}) => {
  const P = props as {tag?: string};
  const L = useLayout();
  const u = L.u;
  const now = useNow(ctx);
  if (!P.tag) return null;
  const v = ap(now, ctx.beat.start + 0.3, 0.5) * (1 - ap(now, ctx.beat.end - 0.5, 0.4));
  return (
    <div style={{position: 'absolute', left: 64 * u, top: 78 * u, opacity: v, translate: `${(1 - v) * -20 * u}px 0`, fontFamily: FONT, fontWeight: 700, fontSize: 18 * u, letterSpacing: 3 * u, color: ON_VIDEO.text, background: 'rgba(6,10,20,0.72)', border: `${1.2 * u}px solid ${ON_VIDEO.amber}88`, borderRadius: 99, padding: `${8 * u}px ${18 * u}px`}}>
      <span style={{color: ON_VIDEO.amber}}>●</span> {P.tag}
    </div>
  );
};

/** Lower-third name card + credential chips, over the full-screen face. */
export const NameCard: CustomScene = ({ctx, props}) => {
  const P = props as {name: string; role: string; chips: Array<{text: string; at: number; icon?: IconName}>};
  const L = useLayout();
  const u = L.u;
  const now = useNow(ctx);
  const t0 = ctx.beat.start;
  const v = ap(now, t0 + 0.2, 0.6);
  const bar = ap(now, t0 + 0.1, 0.5, EASE_IN_OUT);
  const x = 80 * u;
  const y = L.H - 330 * u;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: x, top: y, height: 118 * u, width: 6 * u, borderRadius: 3 * u, background: ON_VIDEO.amber, scale: `1 ${bar}`, transformOrigin: 'top', boxShadow: `0 0 ${18 * u}px ${ON_VIDEO.amber}`}} />
      <div style={{position: 'absolute', left: x + 28 * u, top: y + 2 * u, opacity: v, translate: `${(1 - v) * -30 * u}px 0`}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 66 * u, lineHeight: 1, letterSpacing: '-0.025em', color: ON_VIDEO.text, textShadow: '0 4px 24px rgba(0,0,0,0.6)'}}>{P.name}</div>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 24 * u, letterSpacing: 4 * u, textTransform: 'uppercase', color: ON_VIDEO.amber, marginTop: 14 * u}}>{P.role}</div>
      </div>
      {/* Credentials: stacked in the right corner, each sliding in from the edge as it is said. */}
      <div style={{position: 'absolute', right: 72 * u, top: L.H - 400 * u, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 16 * u}}>
        {P.chips.map((c, i) => {
          const cv = ap(now, c.at, 0.5);
          return (
            <div
              key={i}
              style={{
                opacity: cv,
                translate: `${(1 - cv) * 60 * u}px 0`,
                display: 'flex',
                alignItems: 'center',
                gap: 14 * u,
                fontFamily: FONT,
                fontWeight: 700,
                fontSize: 28 * u,
                color: ON_VIDEO.text,
                background: ON_VIDEO.pill,
                border: `${1.4 * u}px solid ${ON_VIDEO.amber}99`,
                borderRadius: 16 * u,
                padding: `${14 * u}px ${24 * u}px`,
                boxShadow: `0 ${12 * u}px ${30 * u}px rgba(0,0,0,0.45)`,
              }}
            >
              <Icon name={c.icon ?? 'check'} size={30 * u} color={ON_VIDEO.amber} />
              {c.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Like / subscribe + the comment question, over the full-screen face. */
export const Subscribe: CustomScene = ({ctx, props}) => {
  const P = props as {subAt: number; askAt: number; question: string; byeAt: number};
  const L = useLayout();
  const u = L.u;
  const now = useNow(ctx);
  const t = useT();
  const sv = ap(now, P.subAt, 0.5) * (1 - ap(now, P.askAt - 0.2, 0.3));
  const pressed = past(now, P.subAt + 1.4);
  const qv = ap(now, P.askAt, 0.5) * (1 - ap(now, P.byeAt, 0.4));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: '50%', top: L.H - 300 * u, translate: '-50% 0', opacity: sv, scale: `${0.8 + 0.2 * sv}`, display: 'flex', gap: 18 * u}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12 * u, fontFamily: FONT, fontWeight: 800, fontSize: 30 * u, color: ON_VIDEO.text, background: 'rgba(6,10,20,0.8)', border: `${1.5 * u}px solid rgba(138,151,181,0.35)`, borderRadius: 99, padding: `${14 * u}px ${30 * u}px`}}>
          <Icon name="check" size={28 * u} color={ON_VIDEO.green} /> {t('Like', 'লাইক')}
        </div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 30 * u, letterSpacing: 1 * u, color: pressed ? ON_VIDEO.muted : '#fff', background: pressed ? '#2A3350' : ON_VIDEO.red, borderRadius: 99, padding: `${14 * u}px ${36 * u}px`, boxShadow: pressed ? undefined : `0 0 ${30 * u}px ${ON_VIDEO.red}88`, scale: `${pressed ? 0.96 : 1}`}}>
          {pressed ? t('SUBSCRIBED', 'সাবস্ক্রাইবড') : t('SUBSCRIBE', 'সাবস্ক্রাইব')}
        </div>
      </div>
      <div style={{position: 'absolute', left: '50%', top: L.H - 360 * u, width: 1100 * u, translate: '-50% 0', opacity: qv, scale: `${0.94 + 0.06 * qv}`, ...glass(u, ON_VIDEO.amber), background: 'rgba(10,15,30,0.86)', padding: `${24 * u}px ${34 * u}px`, display: 'flex', gap: 20 * u, alignItems: 'center'}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 50 * u, color: ON_VIDEO.amber}}>?</div>
        <div>
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 18 * u, letterSpacing: 3 * u, color: ON_VIDEO.amber}}>{t('TELL ME IN THE COMMENTS', 'কমেন্টে জানাও')}</div>
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 32 * u, lineHeight: 1.25, color: ON_VIDEO.text, marginTop: 6 * u}}>{P.question}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

