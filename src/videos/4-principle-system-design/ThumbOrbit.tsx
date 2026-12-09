import {loadFont} from '@remotion/google-fonts/Anton';
import React, {useEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile} from 'remotion';
import {Logo} from '../../lib/scenes/kit';
import type {LogoName} from '../../lib/scenes/kit';

// Wrap-around text thumbnail, 1280x720. Adil is centred and the hook bends around him in 3D:
// the near half passes in front of his chest, the far half behind his head. Plain letters only, no band.
// Each half is curved so that both read left to right.
const anton = loadFont('normal', {weights: ['400'], subsets: ['latin']});

const W = 1280;
const H = 720;
const CX = 640;

/* ───────── the invisible ring the words sit on (px) ───────── */
const RING = {
  a: 590, // half width
  c: 300, // half depth
  cy: 350, // screen y of the ring centre
  tilt: 0.6, // sin(camera pitch): how far apart the near and far halves sit
  cam: 1700, // camera distance: smaller = stronger perspective
  roll: -6, // degrees
};
// Where the far text meets Adil's head (px from the centre). The nearest letter on each side tucks
// a few px behind his hair: enough to read as "behind him", not enough to hide the letter.
const HEAD = {left: 106, right: 119};
// Tallest the capitals may be, before perspective.
const MAX_CAP = {front: 150, back: 130};

type Run = {text: string; color: string; side: string}[];
type Span = {from: number; to: number; align: 'start' | 'center' | 'end'; run: Run};

const WHITE = {color: '#FFFFFF', side: '#8E8A90'};
const GOLD = {color: '#FFC233', side: '#8F5200'};

const FRONT: Span[] = [{from: -540, to: 540, align: 'center', run: [{text: 'THINK AND SCALE', ...WHITE}]}];
const BACK: Span[] = [
  {from: -560, to: -HEAD.left, align: 'end', run: [{text: 'LIKE A ', ...WHITE}, {text: 'SENIOR', ...GOLD}]},
  {from: HEAD.right, to: 560, align: 'start', run: [{text: 'ENGINEER?', ...GOLD}]},
];

type Sample = {x: number; arc: number; y: number; s: number; facing: number};

/** Samples along one half of the ring, left to right, with arc length measured from its middle. */
const sampleHalf = (front: boolean): Sample[] => {
  const N = 6000;
  const reach = Math.PI / 2 + (front ? 0 : 0.5);
  const out: Sample[] = [];
  let arc = 0;
  let prev: [number, number] | null = null;
  for (let i = 0; i <= N; i++) {
    const t = -reach + (2 * reach * i) / N;
    const X = RING.a * Math.sin(t);
    const Z = RING.c * Math.cos(t) * (front ? 1 : -1);
    if (prev) arc += Math.hypot(X - prev[0], Z - prev[1]);
    prev = [X, Z];
    const s = RING.cam / (RING.cam - Z);
    out.push({x: X * s, arc, y: Z * RING.tilt * s, s, facing: 1});
  }
  const mid = out[N / 2].arc;
  // facing: 1 where the letters face the camera, 0 at the tips
  return out.map((p, i) => {
    const q = out[Math.min(N, i + 1)];
    const r = out[Math.max(0, i - 1)];
    return {...p, arc: p.arc - mid, facing: Math.max(0, Math.min(1, (q.x - r.x) / (q.arc - r.arc) / p.s))};
  });
};

/** Interpolated sample at screen x (from the centre). The outermost tips double back, so keep the rising part only. */
const atX = (pts: Sample[], x: number): Sample | null => {
  let lo = 0;
  let hi = pts.length - 1;
  while (lo < hi && pts[lo + 1].x < pts[lo].x) lo++;
  while (hi > lo && pts[hi - 1].x > pts[hi].x) hi--;
  if (x < pts[lo].x || x > pts[hi].x) return null;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (pts[m].x <= x) lo = m;
    else hi = m;
  }
  const A = pts[lo];
  const B = pts[hi];
  const k = B.x === A.x ? 0 : (x - A.x) / (B.x - A.x);
  const mix = (p: number, q: number) => p + (q - p) * k;
  return {x, arc: mix(A.arc, B.arc), y: mix(A.y, B.y), s: mix(A.s, B.s), facing: mix(A.facing, B.facing)};
};

const SS = 3; // drawing resolution per thumbnail px
const TS = 4; // texture resolution per ring px
const EDGE = 6; // thickness of the letters (px), drawn as a darker side under each one

/** Print the text on a flat transparent strip, then bend the strip around Adil one thin column at a time. */
const drawHalf = (canvas: HTMLCanvasElement, front: boolean) => {
  const pts = sampleHalf(front);
  const half = pts[pts.length - 1].arc;
  const strip = (front ? MAX_CAP.front : MAX_CAP.back) + EDGE * 4;
  const tex = document.createElement('canvas');
  tex.width = Math.ceil(half * 2 * TS);
  tex.height = Math.ceil(strip * TS);
  const t = tex.getContext('2d')!;

  // text: as large as the height limit and its span allow
  t.textBaseline = 'alphabetic';
  const font = (px: number) => `400 ${px}px ${anton.fontFamily}`;
  const spans = (front ? FRONT : BACK).map((sp) => {
    const a = atX(pts, sp.from)!.arc;
    const b = atX(pts, sp.to)!.arc;
    return {...sp, a: (a + half) * TS, b: (b + half) * TS};
  });
  const widthAt = (run: Run, px: number) => {
    t.font = font(px);
    return run.reduce((w, r) => w + t.measureText(r.text).width, 0);
  };
  t.font = font(1000);
  const cap = t.measureText('E').actualBoundingBoxAscent / 1000;
  const byHeight = ((front ? MAX_CAP.front : MAX_CAP.back) * TS) / cap;
  const px = Math.min(byHeight, ...spans.map((sp) => ((sp.b - sp.a) / widthAt(sp.run, 1000)) * 1000));
  const base = (tex.height + cap * px) / 2;
  for (const sp of spans) {
    const w = widthAt(sp.run, px);
    let x = sp.align === 'start' ? sp.a : sp.align === 'end' ? sp.b - w : (sp.a + sp.b - w) / 2;
    for (const r of sp.run) {
      t.fillStyle = r.side;
      for (let d = EDGE * TS; d > 0; d -= 1) t.fillText(r.text, x, base + d);
      t.fillStyle = r.color;
      t.fillText(r.text, x, base);
      x += t.measureText(r.text).width;
    }
  }

  // bend
  canvas.width = W * SS;
  canvas.height = H * SS;
  const g = canvas.getContext('2d')!;
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  const squash = Math.sqrt(1 - RING.tilt * RING.tilt);
  for (let col = 0; col < W * SS; col++) {
    const L = atX(pts, col / SS - CX);
    const R = atX(pts, (col + 1) / SS - CX);
    if (!L || !R) continue;
    const sx = (L.arc + half) * TS;
    const sw = Math.max(1, (R.arc - L.arc) * TS);
    const h = strip * squash * L.s * SS;
    const y = (RING.cy + L.y) * SS - h / 2;
    g.globalCompositeOperation = 'source-over';
    g.drawImage(tex, sx, 0, sw, tex.height, col, y, 1, h);
    // letters darken a little as they turn away (source-atop: only the letters, never the gaps)
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = `rgba(20,0,4,${(0.5 * Math.pow(1 - L.facing, 1.5)).toFixed(3)})`;
    g.fillRect(col, y, 1, h);
  }
};

const BentText: React.FC<{front: boolean; style?: React.CSSProperties}> = ({front, style}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender('bent text'));
  useEffect(() => {
    anton.waitUntilDone().then(() => {
      if (ref.current) drawHalf(ref.current, front);
      continueRender(handle);
    });
  }, [front, handle]);
  return <canvas ref={ref} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `rotate(${RING.roll}deg)`, transformOrigin: `${CX}px ${RING.cy}px`, ...style}} />;
};

/* ───────── app icons, left and right ───────── */
type Tile = {logo: LogoName; x: number; y: number; size: number; turn: number};

const TILES: Tile[] = [
  // left
  {logo: 'kafka', x: 372, y: 384, size: 104, turn: -8},
  {logo: 'docker', x: 232, y: 402, size: 80, turn: 7},
  {logo: 'rabbitmq', x: 112, y: 112, size: 84, turn: -10},
  {logo: 'nginx', x: 78, y: 648, size: 80, turn: 8},
  // right
  {logo: 'redis', x: 908, y: 346, size: 104, turn: 8},
  {logo: 'postgres', x: 1050, y: 314, size: 82, turn: -7},
  {logo: 'k8s', x: 1172, y: 84, size: 84, turn: 10},
  {logo: 'cloudflare', x: 1186, y: 592, size: 84, turn: -8},
];

const AppIcon: React.FC<{p: Tile}> = ({p}) => (
  <div
    style={{
      position: 'absolute', left: p.x - p.size / 2, top: p.y - p.size / 2, width: p.size, height: p.size,
      borderRadius: p.size * 0.24, transform: `rotate(${p.turn}deg)`,
      background: 'linear-gradient(160deg, #FFFFFF, #E4E5EA)',
      boxShadow: '0 14px 30px rgba(0,0,0,0.65)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}
  >
    <Logo name={p.logo} size={p.size * 0.62} />
  </div>
);

const SUBJECT = {h: 688, top: 66, headX: 0.4655, ratio: 1551 / 1617};

export const ThumbOrbit: React.FC = () => {
  const w = SUBJECT.h * SUBJECT.ratio;
  const photo = staticFile('videos/4-principle-system-design/thumb/adil-hq.png');
  const place: React.CSSProperties = {position: 'absolute', left: CX - w * SUBJECT.headX, top: SUBJECT.top, width: w, height: SUBJECT.h};
  return (
    <AbsoluteFill style={{background: '#070708', overflow: 'hidden'}}>
      {/* clean dark backdrop with one red light behind him */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 640px 520px at 640px 300px, rgba(229,9,20,0.78) 0%, rgba(150,4,14,0.45) 45%, transparent 100%)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 900px 560px at 640px 340px, transparent 62%, rgba(0,0,0,0.5) 100%)'}} />
      <BentText front={false} style={{filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.6))'}} />
      <Img src={photo} style={{...place, filter: 'brightness(1.12) contrast(1.05) saturate(1.06) drop-shadow(0 0 16px rgba(20,0,0,0.75))'}} />
      <AbsoluteFill style={{background: 'linear-gradient(to top, rgba(7,7,8,0.85), transparent 26%)'}} />
      {TILES.map((p) => <AppIcon key={p.logo} p={p} />)}
      <BentText front style={{filter: 'drop-shadow(0 14px 16px rgba(0,0,0,0.8))'}} />
    </AbsoluteFill>
  );
};
