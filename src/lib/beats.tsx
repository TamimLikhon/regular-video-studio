import {Video} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, useCurrentFrame} from 'remotion';
import {Grain} from './Background';
import {ImageFrame} from './ImageFrame';
import {camera, clamp, EASE_IN_OUT, EASE_OUT, ramp} from './motions';
import {TextFx} from './TextFx';
import {textWidth} from './measure';
import {CARD_SHADOW, COLORS, colorOf, FONT, formatNumber, glass, localDigits, UI_TEXT, useLang, useLayout} from './theme';
import type {BeatContext, CustomScene} from './types';

// One component per beat kind. Each receives a BeatContext and renders inside a Sequence
// that starts at ctx.fromFrame (transition overlap included).

const useClock = (ctx: BeatContext) => {
  const f = useCurrentFrame();
  const abs = f + ctx.fromFrame;
  const total = Math.max(1, ctx.endFrame - ctx.fromFrame);
  return {
    f,
    abs,
    now: abs / ctx.fps,
    t: f / total, // 0→1 over the whole Sequence
    sec: f / ctx.fps,
    sinceStart: abs - ctx.startFrame, // frames since beat.start (negative during the transition)
  };
};

const Kicker: React.FC<{text: string; size: number; color?: string; opacity?: number}> = ({text, size, color = COLORS.muted, opacity = 1}) => (
  <div
    style={{
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: size * 0.16,
      textTransform: 'uppercase',
      color,
      opacity,
      marginBottom: size * 0.7,
    }}
  >
    {text}
  </div>
);

/* ───────────────────────── poster ───────────────────────── */

export const PosterBeat: React.FC<{ctx: BeatContext}> = ({ctx}) => {
  const {beat} = ctx;
  const L = useLayout();
  const {t, sec, f} = useClock(ctx);
  const src = ctx.asset(beat.image ?? '');
  const fx = beat.focus ? beat.focus.x + beat.focus.w / 2 : 0.5;
  const fy = beat.focus ? beat.focus.y + beat.focus.h / 2 : 0.5;
  const imgStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: `${fx * 100}% ${fy * 100}%`,
  };
  const textIn = Math.max(0, f - 8);

  let image: React.ReactNode;
  if (beat.video) {
    // Clips are "living posters" (ambient motion, near-still camera, see the master Flow prompt),
    // so Remotion owns the camera move, at slightly reduced strength.
    // Playback slows (down to 0.5×) so the clip covers the whole beat instead of looping visibly;
    // beats longer than 2× the clip loop.
    const seqSeconds = (ctx.endFrame - ctx.fromFrame) / ctx.fps;
    const clipSeconds = beat.videoSeconds ?? 8;
    const rate = Math.max(0.5, Math.min(1, clipSeconds / seqSeconds));
    image = (
      <AbsoluteFill style={{transform: camera(beat.motion === 'parallax' ? 'drift' : beat.motion, t, sec, 0.7)}}>
        <Video src={ctx.asset(beat.video)} muted loop playbackRate={rate} objectFit="cover" style={{width: '100%', height: '100%'}} />
      </AbsoluteFill>
    );
  } else if (beat.motion === 'parallax') {
    const e = EASE_IN_OUT(Math.min(1, t));
    image = (
      <>
        <AbsoluteFill style={{transform: `scale(1.25) translateX(${-2 + 4 * e}%)`, filter: 'blur(3px) brightness(0.7)'}}>
          <Img src={src} style={imgStyle} />
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            transform: `scale(${1.1 + 0.05 * e}) translateX(${3 - 6 * e}%)`,
            WebkitMaskImage: 'radial-gradient(ellipse 50% 58% at 50% 52%, black 55%, transparent 100%)',
            maskImage: 'radial-gradient(ellipse 50% 58% at 50% 52%, black 55%, transparent 100%)',
          }}
        >
          <Img src={src} style={imgStyle} />
        </AbsoluteFill>
      </>
    );
  } else {
    image = (
      <AbsoluteFill style={{transform: camera(beat.motion, t, sec, 1)}}>
        <Img src={src} style={imgStyle} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bgDeep, overflow: 'hidden'}}>
      {image}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(6,10,20,0.78) 0%, rgba(6,10,20,0.15) 38%, rgba(6,10,20,0.1) 60%, rgba(6,10,20,0.7) 100%)`,
        }}
      />
      <Grain opacity={0.05} />
      {beat.title || beat.kicker ? (
        <div
          style={{
            position: 'absolute',
            left: L.marginX,
            right: L.marginX,
            top: L.marginTop + 30 * L.u,
            textAlign: L.vertical ? 'center' : 'left',
          }}
        >
          {beat.kicker ? (
            <Kicker text={beat.kicker} size={L.type.kicker * L.u} color={COLORS.amber} opacity={ramp(textIn, 0, 12)} />
          ) : null}
          {beat.title ? (
            <TextFx
              text={beat.title}
              motion="mask-up"
              f={textIn - 4}
              fps={ctx.fps}
              align={L.vertical ? 'center' : 'left'}
              style={{
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: L.type.title * L.u * 0.85,
                lineHeight: 1.0,
                color: COLORS.text,
                letterSpacing: -2,
                textShadow: '0 6px 40px rgba(0,0,0,0.6)',
                maxWidth: L.vertical ? undefined : L.W * 0.62,
              }}
            />
          ) : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ─────────────────── screenshot & news ─────────────────── */

export const ScreenshotBeat: React.FC<{ctx: BeatContext}> = ({ctx}) => {
  const {beat, box} = ctx;
  const L = useLayout();
  const {t, sec, abs, now, sinceStart} = useClock(ctx);
  const isNews = beat.kind === 'news';

  if (isNews && !beat.image) return <HeadlineCard ctx={ctx} />;

  const focusAt = beat.focusAt ?? beat.start + 0.4;
  const focusProgress =
    beat.focus && beat.motion === 'focus-zoom' ? ramp(abs, Math.round(focusAt * ctx.fps), Math.round(0.9 * ctx.fps), EASE_IN_OUT) : 0;

  let outer: string;
  if (beat.motion === 'tilt-3d') {
    const p = ramp(sinceStart, -6, Math.round(1.1 * ctx.fps));
    outer = `perspective(${2000 * L.u}px) rotateX(${(1 - p) * 16}deg) rotateY(${(1 - p) * -18}deg) translateY(${(1 - p) * 40 * L.u}px)`;
  } else if (beat.motion === 'focus-zoom') {
    outer = camera('drift', t, sec, 0.1);
  } else {
    outer = camera(beat.motion, t, sec, 0.35);
  }

  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: 2000 * L.u,
        }}
      >
        <ImageFrame
          src={ctx.asset(beat.image ?? '')}
          boxW={box.w}
          boxH={box.h}
          focus={beat.focus}
          focusProgress={focusProgress}
          spotlight={beat.spotlight}
          marks={beat.marks}
          now={now}
          chrome={isNews ? 'news' : 'window'}
          outlet={beat.outlet}
          date={beat.date}
          u={L.u}
          outerTransform={outer}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Text-only news: a headline built in Inter when there is no screenshot. */
const HeadlineCard: React.FC<{ctx: BeatContext}> = ({ctx}) => {
  const {beat, box} = ctx;
  const L = useLayout();
  const {t, sec, sinceStart} = useClock(ctx);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div
          style={{
            width: Math.min(box.w, 1400 * L.u),
            background: COLORS.panel,
            border: `1px solid ${COLORS.line}`,
            borderLeft: `${8 * L.u}px solid ${COLORS.amber}`,
            borderRadius: 18 * L.u,
            boxShadow: CARD_SHADOW,
            padding: `${48 * L.u}px ${56 * L.u}px`,
            transform: camera(beat.motion === 'tilt-3d' ? 'drift' : beat.motion, t, sec, 0.3),
          }}
        >
          <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: FONT, marginBottom: 28 * L.u}}>
            <span style={{color: COLORS.text, fontWeight: 800, fontSize: 30 * L.u}}>{beat.outlet ?? 'News'}</span>
            <span style={{color: COLORS.muted, fontWeight: 500, fontSize: 26 * L.u}}>{beat.date ?? ''}</span>
          </div>
          <TextFx
            text={beat.title ?? ''}
            motion={beat.motion === 'typewriter' ? 'typewriter' : 'mask-up'}
            f={sinceStart}
            fps={ctx.fps}
            style={{fontFamily: FONT, fontWeight: 800, fontSize: 64 * L.u, lineHeight: 1.12, color: COLORS.text}}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── chapter ───────────────────────── */

export const ChapterBeat: React.FC<{ctx: BeatContext}> = ({ctx}) => {
  const {beat} = ctx;
  const L = useLayout();
  const {sinceStart, sec} = useClock(ctx);
  const f = sinceStart + 4;
  const lang = useLang();
  const num = localDigits(String(beat.chapter ?? 1).padStart(2, '0'), lang);
  const u = L.u;
  const numIn = ramp(f, -2, 30, EASE_OUT);
  const lineP = ramp(f, 4, 22, EASE_IN_OUT);
  // A single soft light sweep across the title after it lands.
  const sweep = interpolate(f, [26, 62], [-30, 130], clamp);
  const zoom = 1 + sec * 0.008;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      {/* Huge outlined chapter number, drifting behind the title */}
      <div
        style={{
          position: 'absolute',
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 520 * u,
          lineHeight: 1,
          color: 'transparent',
          WebkitTextStroke: `${1.5 * u}px rgba(95,212,255,0.16)`,
          letterSpacing: '-0.04em',
          opacity: numIn,
          transform: `translateY(${(1 - numIn) * 30 * u}px) scale(${1.04 - 0.04 * numIn + sec * 0.006})`,
          filter: `blur(${(1 - numIn) * 8}px)`,
        }}
      >
        {num}
      </div>
      <div style={{position: 'relative', textAlign: 'center', transform: `scale(${zoom})`, maxWidth: L.W - 2 * L.marginX}}>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: L.type.chapterNum * u,
            letterSpacing: '0.32em',
            color: COLORS.cyan,
            opacity: ramp(f, 2, 16),
            marginBottom: 22 * u,
          }}
        >
          {UI_TEXT[lang].chapter} {num}
        </div>
        <div style={{height: 1.5 * u, background: `linear-gradient(90deg, transparent, ${COLORS.cyan}, transparent)`, width: `${lineP * 260 * u}px`, margin: `0 auto ${30 * u}px`}} />
        <div style={{position: 'relative'}}>
          <TextFx
            text={beat.title ?? ''}
            motion={beat.motion === 'slam' ? 'slam' : 'mask-up'}
            f={f - 6}
            fps={ctx.fps}
            align="center"
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: L.type.chapterTitle * u,
              lineHeight: 1.04,
              letterSpacing: '-0.025em',
              backgroundImage: `linear-gradient(100deg, ${COLORS.text} ${sweep - 8}%, #FFFFFF ${sweep}%, #BFEFFF ${sweep + 3}%, ${COLORS.text} ${sweep + 10}%)`,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          />
        </div>
        {beat.body ? (
          <div style={{fontFamily: FONT, fontWeight: 500, fontSize: L.type.body * u * 0.8, color: COLORS.muted, marginTop: 26 * u, opacity: ramp(f, 18, 16)}}>
            {beat.body}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── title & quote ───────────────────────── */

export const TitleBeat: React.FC<{ctx: BeatContext}> = ({ctx}) => {
  const {beat, box} = ctx;
  const L = useLayout();
  const {sinceStart, sec} = useClock(ctx);
  const f = sinceStart + 2;
  // Big headings (often a question) stay at most two balanced lines: a calmer size than the
  // type scale, shrunk further from the measured width when a long line would wrap to a third.
  const title = beat.title ?? '';
  const titleW = Math.min(box.w * 0.9, 1240 * L.u);
  const baseFs = L.type.title * L.u * 0.8;
  const parts = title.split(/\n/);
  const oneLine = Math.max(...parts.map((t) => textWidth(t, baseFs, 800)));
  const lines = parts.length > 1 ? 1 : 2; // hand-broken titles keep each part on one line
  const budget = titleW * lines * 0.86; // word wrap never fills a line completely
  const titleFs = oneLine <= budget ? baseFs : Math.floor(baseFs * (budget / oneLine));
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: box.x,
          top: box.y,
          width: box.w,
          // Centre in the upper ~80% of the box: keeps the title well clear of the caption line below.
          height: box.h * 0.8,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          transform: `scale(${1 + sec * 0.01})`,
        }}
      >
        {beat.kicker ? <Kicker text={beat.kicker} size={L.type.kicker * L.u} color={COLORS.amber} opacity={ramp(f, 0, 10)} /> : null}
        <div style={{width: titleW, textWrap: 'balance'} as React.CSSProperties}>
          <TextFx
            text={title}
            motion={beat.motion}
            f={f}
            fps={ctx.fps}
            align="center"
            style={{fontFamily: FONT, fontWeight: 800, fontSize: titleFs, lineHeight: 1.1, color: COLORS.text, letterSpacing: '-0.022em', textWrap: 'balance'} as React.CSSProperties}
          />
        </div>
        {beat.body ? (
          <div style={{fontFamily: FONT, fontWeight: 500, fontSize: L.type.body * L.u, color: COLORS.muted, marginTop: 34 * L.u, opacity: ramp(f, 14, 14)}}>
            {beat.body}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

export const QuoteBeat: React.FC<{ctx: BeatContext}> = ({ctx}) => {
  const {beat, box} = ctx;
  const L = useLayout();
  const {sinceStart, sec} = useClock(ctx);
  const f = sinceStart + 2;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: box.x + box.w * 0.06,
          top: box.y,
          width: box.w * 0.88,
          // Centre in the upper ~80% of the box: keeps the quote well clear of the caption line below.
          height: box.h * 0.8,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          transform: `translateY(${-sec * 2 * L.u}px)`,
        }}
      >
        <div data-keep-leading style={{fontFamily: FONT, fontWeight: 900, fontSize: 200 * L.u, lineHeight: 0.6, color: COLORS.amber, opacity: ramp(f, 0, 10), height: 110 * L.u}}>“</div>
        <TextFx
          text={beat.title ?? ''}
          motion={beat.motion}
          f={f + 2}
          fps={ctx.fps}
          style={{fontFamily: FONT, fontWeight: 600, fontSize: L.type.body * L.u * 1.7, lineHeight: 1.22, color: COLORS.text}}
        />
        {beat.body ? (
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: L.type.kicker * L.u * 1.3, letterSpacing: 2, color: COLORS.muted, marginTop: 36 * L.u, opacity: ramp(f, 18, 12)}}>
            — {beat.body}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── stat ───────────────────────── */

export const StatBeat: React.FC<{ctx: BeatContext}> = ({ctx}) => {
  const {beat, box} = ctx;
  const L = useLayout();
  const {sinceStart, sec} = useClock(ctx);
  const f = sinceStart + 2;
  const value = beat.value ?? 0;
  const decimals = beat.decimals ?? 0;
  const slam = beat.motion === 'slam';
  const p = slam ? 1 : interpolate(f, [0, Math.round(1.3 * ctx.fps)], [0, 1], {...clamp, easing: EASE_OUT});
  const lang = useLang();
  const shown = formatNumber(value * p, lang, decimals); // Bangla digits in Bangla episodes
  const s = slam ? spring({frame: f, fps: ctx.fps, config: {damping: 200, stiffness: 120}}) : 1;
  // Auto-fit: long numbers shrink to stay on one line inside the box.
  const finalText = `${beat.prefix ?? ''}${formatNumber(value, lang, decimals)}${beat.suffix ?? ''}`;
  const statSize = Math.min(L.type.stat * L.u, (box.w * 0.92) / (finalText.length * 0.62));
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${1 + sec * 0.008})`,
        }}
      >
        {beat.kicker ? <Kicker text={beat.kicker} size={L.type.kicker * L.u} opacity={ramp(f, 0, 10)} /> : null}
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: statSize,
            lineHeight: 1,
            color: COLORS.amber,
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: -statSize * 0.02,
            whiteSpace: 'nowrap',
            transform: `scale(${1.04 - 0.04 * s})`,
            filter: `blur(${(1 - s) * 8}px)`,
            opacity: interpolate(f, [0, 8], [0, 1], clamp),
            textShadow: `0 0 ${50 * L.u}px rgba(255,181,71,0.22)`,
          }}
        >
          {beat.prefix ?? ''}
          {shown}
          {beat.suffix ?? ''}
        </div>
        {beat.label ? (
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: L.type.body * L.u,
              color: COLORS.text,
              marginTop: 24 * L.u,
              opacity: ramp(f, 10, 12),
              transform: `translateY(${(1 - ramp(f, 10, 12)) * 20}px)`,
            }}
          >
            {beat.label}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── code ───────────────────────── */

const KEYWORDS = new Set(
  'const let var function return if else for while do switch case break continue import from export default class new async await try catch finally throw def fn pub struct impl use mod match self this null undefined true false None True False in of typeof interface type enum package func go defer chan select'.split(
    ' ',
  ),
);

const tokenize = (line: string): Array<{t: string; c: string}> => {
  const out: Array<{t: string; c: string}> = [];
  const re = /(\/\/.*$|#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|(\s+)|(.)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m[1]) out.push({t: m[1], c: COLORS.muted});
    else if (m[2]) out.push({t: m[2], c: COLORS.green});
    else if (m[3]) out.push({t: m[3], c: COLORS.amber});
    else if (m[4]) out.push({t: m[4], c: KEYWORDS.has(m[4]) ? COLORS.cyan : COLORS.text});
    else out.push({t: m[0], c: COLORS.text});
  }
  return out;
};

export const CodeBeat: React.FC<{ctx: BeatContext}> = ({ctx}) => {
  const {beat, box} = ctx;
  const L = useLayout();
  const {sinceStart, abs, t, sec} = useClock(ctx);
  const f = sinceStart + 2;
  const lines = (beat.code ?? '').replace(/\t/g, '  ').split('\n');
  const total = lines.reduce((a, l) => a + l.length + 1, 0);
  const typing = beat.motion === 'type-code';
  const beatFrames = ctx.endFrame - ctx.startFrame;
  const typeDur = Math.min(3.5 * ctx.fps, beatFrames * 0.55);
  let budget = typing ? Math.floor(interpolate(f, [0, typeDur], [0, total], clamp)) : Infinity;
  const fs = L.type.code * L.u;
  const width = Math.min(box.w, 1500 * L.u);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div
          style={{
            width,
            maxHeight: box.h,
            background: COLORS.panel,
            border: `1px solid ${COLORS.line}`,
            borderRadius: 18 * L.u,
            boxShadow: CARD_SHADOW,
            overflow: 'hidden',
            transform: camera('drift', t, sec, 0.12),
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 10 * L.u, padding: `${14 * L.u}px ${20 * L.u}px`, borderBottom: `1px solid ${COLORS.line}`}}>
            {[COLORS.red, COLORS.amber, COLORS.green].map((c) => (
              <div key={c} style={{width: 13 * L.u, height: 13 * L.u, borderRadius: 99, background: c, opacity: 0.8}} />
            ))}
            <span style={{fontFamily: FONT, fontWeight: 700, fontSize: fs * 0.7, color: COLORS.muted, marginLeft: 14 * L.u}}>{beat.fileName ?? ''}</span>
          </div>
          <div data-keep-leading style={{padding: `${24 * L.u}px 0`, fontFamily: FONT, fontSize: fs, lineHeight: 1.5, fontVariantNumeric: 'tabular-nums', fontWeight: 500}}>
            {lines.map((line, i) => {
              const hl = (beat.highlights ?? []).find((h) => h.lines.includes(i + 1));
              const hlP = hl ? ramp(abs, Math.round(hl.at * ctx.fps), 8) : 0;
              const lineIn = typing ? 1 : ramp(f - i * 4, 0, 10);
              const visible = typing ? Math.max(0, Math.min(line.length, budget)) : line.length;
              const showCursor = typing && budget >= 0 && budget <= line.length;
              if (typing) budget -= line.length + 1;
              let left = visible;
              return (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    whiteSpace: 'pre',
                    opacity: lineIn,
                    transform: `translateX(${(1 - lineIn) * 30}px)`,
                    background: hlP > 0 ? `rgba(255,181,71,${0.16 * hlP})` : undefined,
                    boxShadow: hlP > 0 ? `inset ${6 * L.u * hlP}px 0 0 ${colorOf(hl?.color)}` : undefined,
                  }}
                >
                  <span style={{width: fs * 2.4, textAlign: 'right', paddingRight: fs * 0.9, color: COLORS.line, flexShrink: 0}}>{i + 1}</span>
                  <span>
                    {tokenize(line).map((tok, k) => {
                      if (left <= 0) return null;
                      const piece = tok.t.slice(0, left);
                      left -= tok.t.length;
                      return (
                        <span key={k} style={{color: tok.c}}>
                          {piece}
                        </span>
                      );
                    })}
                    {showCursor && Math.floor(f / 8) % 2 === 0 ? (
                      <span style={{display: 'inline-block', width: fs * 0.5, height: fs * 1.05, background: COLORS.amber, verticalAlign: 'middle'}} />
                    ) : null}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── diagram ───────────────────────── */

export const DiagramBeat: React.FC<{ctx: BeatContext}> = ({ctx}) => {
  const {beat, box} = ctx;
  const L = useLayout();
  const {sinceStart, sec} = useClock(ctx);
  const f = sinceStart + 2;
  const u = L.u;
  // Nodes are authored for 16:9 (left→right flow). In 9:16 the axes swap so the flow runs top→bottom.
  const nodes = (beat.nodes ?? []).map((n) => (L.vertical ? {...n, x: n.y, y: n.x} : n));
  const edges = beat.edges ?? [];
  const pos = (id: string) => {
    const n = nodes.find((k) => k.id === id);
    return n ? {x: box.x + n.x * box.w, y: box.y + n.y * box.h} : {x: 0, y: 0};
  };
  const stagger = 7;
  const nodeAt = (i: number) => i * stagger;
  const edgeAt = (e: {from: string; to: string}) =>
    Math.max(nodeAt(nodes.findIndex((n) => n.id === e.from)), nodeAt(nodes.findIndex((n) => n.id === e.to))) + 10;
  const build = beat.motion === 'build';
  const fs = 26 * u;
  // Gentle S-curves: horizontal tangents at both ends.
  const pathOf = (a: {x: number; y: number}, b: {x: number; y: number}) => {
    const dx = (b.x - a.x) * 0.5;
    return L.vertical
      ? `M${a.x} ${a.y} C${a.x} ${a.y + (b.y - a.y) * 0.5} ${b.x} ${b.y - (b.y - a.y) * 0.5} ${b.x} ${b.y}`
      : `M${a.x} ${a.y} C${a.x + dx} ${a.y} ${b.x - dx} ${b.y} ${b.x} ${b.y}`;
  };
  const bez = (a: {x: number; y: number}, b: {x: number; y: number}, t: number) => {
    const dx = (b.x - a.x) * 0.5;
    const p1 = L.vertical ? {x: a.x, y: a.y + (b.y - a.y) * 0.5} : {x: a.x + dx, y: a.y};
    const p2 = L.vertical ? {x: b.x, y: b.y - (b.y - a.y) * 0.5} : {x: b.x - dx, y: b.y};
    const m = 1 - t;
    return {
      x: m * m * m * a.x + 3 * m * m * t * p1.x + 3 * m * t * t * p2.x + t * t * t * b.x,
      y: m * m * m * a.y + 3 * m * m * t * p1.y + 3 * m * t * t * p2.y + t * t * t * b.y,
    };
  };
  return (
    <AbsoluteFill style={{transform: `scale(${1 + sec * 0.006})`}}>
      <svg width={L.W} height={L.H} style={{position: 'absolute', inset: 0}}>
        <defs>
          {edges.map((e, i) => {
            const a = pos(e.from);
            const b = pos(e.to);
            const c = colorOf(e.color, 'cyan');
            return (
              <linearGradient key={i} id={`dg-${beat.id}-${i}`} gradientUnits="userSpaceOnUse" x1={a.x} y1={a.y} x2={b.x} y2={b.y}>
                <stop offset="0%" stopColor={c} stopOpacity={0.15} />
                <stop offset="50%" stopColor={c} stopOpacity={0.75} />
                <stop offset="100%" stopColor={c} stopOpacity={0.15} />
              </linearGradient>
            );
          })}
        </defs>
        {edges.map((e, i) => {
          const a = pos(e.from);
          const b = pos(e.to);
          const p = ramp(f, edgeAt(e), 22, EASE_IN_OUT);
          const c = colorOf(e.color, 'cyan');
          // Two packets per edge, looping once the edge is drawn.
          const live = f - edgeAt(e) - 22;
          return (
            <g key={i}>
              <path d={pathOf(a, b)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} stroke={`url(#dg-${beat.id}-${i})`} strokeWidth={2 * u} fill="none" />
              {live > 0
                ? [0, 0.5].map((off) => {
                    const t = ((live / 48 + off + i * 0.17) % 1 + 1) % 1;
                    const pt = bez(a, b, t);
                    const fade = Math.sin(Math.PI * t);
                    return (
                      <g key={off} opacity={fade}>
                        <circle cx={pt.x} cy={pt.y} r={9 * u} fill={c} opacity={0.18} />
                        <circle cx={pt.x} cy={pt.y} r={3.4 * u} fill={c} />
                      </g>
                    );
                  })
                : null}
            </g>
          );
        })}
      </svg>
      {edges.map((e, i) => {
        if (!e.label) return null;
        const a = pos(e.from);
        const b = pos(e.to);
        const mid = bez(a, b, 0.5);
        return (
          <div
            key={`l${i}`}
            style={{
              position: 'absolute',
              left: mid.x,
              top: mid.y,
              transform: 'translate(-50%, -50%)',
              fontFamily: FONT,
              fontWeight: 600,
              fontSize: fs * 0.66,
              letterSpacing: '0.04em',
              color: COLORS.muted,
              background: 'rgba(10,15,30,0.92)',
              border: `1px solid ${COLORS.line}`,
              borderRadius: 99,
              padding: `${4 * u}px ${12 * u}px`,
              whiteSpace: 'nowrap',
              opacity: ramp(f, edgeAt(e) + 14, 12),
            }}
          >
            {e.label}
          </div>
        );
      })}
      {nodes.map((n, i) => {
        const p = build ? spring({frame: f - nodeAt(i), fps: ctx.fps, config: {damping: 200, stiffness: 140}}) : ramp(f, nodeAt(i), 16);
        const c = colorOf(n.color, 'cyan');
        return (
          <div
            key={n.id}
            style={{
              position: 'absolute',
              left: box.x + n.x * box.w,
              top: box.y + n.y * box.h,
              transform: `translate(-50%, -50%) translateY(${(1 - p) * 14 * u}px) scale(${0.96 + 0.04 * p})`,
              opacity: p,
              filter: `blur(${(1 - p) * 6}px)`,
              ...glass(u, c),
              padding: `${16 * u}px ${24 * u}px`,
              display: 'flex',
              alignItems: 'center',
              gap: 12 * u,
              fontFamily: FONT,
              fontWeight: 600,
              fontSize: fs,
              color: COLORS.text,
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{width: 8 * u, height: 8 * u, borderRadius: 99, background: c, boxShadow: `0 0 ${12 * u}px ${c}`}} />
            {n.label}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ───────────────────────── custom ───────────────────────── */

export const CustomBeat: React.FC<{ctx: BeatContext; scenes: Record<string, CustomScene>}> = ({ctx, scenes}) => {
  const Scene = ctx.beat.scene ? scenes[ctx.beat.scene] : undefined;
  if (!Scene) {
    throw new Error(`Beat ${ctx.beat.id}: custom scene "${ctx.beat.scene}" is not exported from scenes.tsx`);
  }
  return <Scene ctx={ctx} props={ctx.beat.props ?? {}} />;
};
