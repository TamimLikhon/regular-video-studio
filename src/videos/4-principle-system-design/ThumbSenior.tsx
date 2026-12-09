import {loadFont} from '@remotion/google-fonts/BebasNeue';
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Logo} from '../../lib/scenes/kit';
import type {LogoName} from '../../lib/scenes/kit';

// Adil's thumbnail style, 1280x720 (from his own reference):
// a small spaced line over one huge Bebas Neue line, his hair overlapping the bottom of the letters,
// a warm glow behind him on near-black navy, and glowing dark-glass tiles along two thin curves.
// Near tiles are big and sharp, far ones small and blurred. The inner curve passes behind his head
// and in front of his chest.
const bebas = loadFont('normal', {weights: ['400'], subsets: ['latin']});

const W = 1280;
const H = 720;
const CX = 640;

const TEXT = {small: 'THINK AND SCALE LIKE A', big: 'SENIOR ENGINEER?'};
const PHOTO = 'videos/4-principle-system-design/thumb/adil-hq.png';

// Photo placement: height and top in px; headX = where the middle of his head sits across the photo.
// His hair should overlap the letters only a little: more hides the foot of the "E" and it reads as an "F".
const SUBJECT = {h: 664, top: 212, headX: 0.4655, ratio: 1551 / 1617};

/* ───────── curves ───────── */
const CURVE = {cx: CX, cy: 432, rx: 478, ry: 166, roll: -10};

const Curve: React.FC<{part: 'behind' | 'front'}> = ({part}) => {
  const {cx, cy, rx, ry, roll} = CURVE;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id={`c-${part}`} x1="0" x2="1" y1="0" y2="0">
          {/* same strength at both ends, so the two halves join smoothly */}
          <stop offset="0" stopColor="#fff" stopOpacity={0.3} />
          <stop offset="0.5" stopColor="#fff" stopOpacity={part === 'front' ? 0.75 : 0.35} />
          <stop offset="1" stopColor="#fff" stopOpacity={0.3} />
        </linearGradient>
      </defs>
      <g transform={`translate(${cx} ${cy}) rotate(${roll})`} fill="none">
        {part === 'behind' ? <ellipse rx={604} ry={226} stroke="#fff" strokeOpacity={0.14} strokeWidth={1.2} /> : null}
        {/* upper arc = far side (behind him), lower arc = near side (over his chest) */}
        <path d={`M ${-rx} 0 A ${rx} ${ry} 0 0 ${part === 'behind' ? 1 : 0} ${rx} 0`} stroke={`url(#c-${part})`} strokeWidth={1.9} />
      </g>
    </svg>
  );
};

/* ───────── tiles ───────── */
type Tile = {logo: LogoName; name: string; glow: string; ink: string; x: number; y: number; size: number; turn: number; yaw: number; blur: number};

const TILES: Tile[] = [
  // far (drawn first)
  {logo: 'rabbitmq', name: 'RabbitMQ', glow: '#FF7A2E', ink: '#FF8A45', x: 92, y: 372, size: 78, turn: -8, yaw: 20, blur: 2.6},
  {logo: 'nginx', name: 'NGINX', glow: '#22C465', ink: '#2FD673', x: 1206, y: 452, size: 78, turn: 8, yaw: -20, blur: 2.6},
  {logo: 'postgres', name: 'Postgres', glow: '#8A6BFF', ink: '#FFFFFF', x: 318, y: 350, size: 116, turn: 5, yaw: 16, blur: 1.5},
  {logo: 'docker', name: 'Docker', glow: '#2BB3D9', ink: '#FFFFFF', x: 1074, y: 308, size: 108, turn: -5, yaw: -16, blur: 1.5},
  // near
  {logo: 'kafka', name: 'Kafka', glow: '#5B93FF', ink: '#FFFFFF', x: 212, y: 548, size: 176, turn: 7, yaw: 14, blur: 0},
  {logo: 'redis', name: 'Redis', glow: '#FF4F43', ink: '#FF5A4E', x: 1040, y: 490, size: 156, turn: -6, yaw: -14, blur: 0},
];

const GlassTile: React.FC<{t: Tile}> = ({t}) => {
  const near = t.blur === 0;
  return (
    <div
      style={{
        position: 'absolute', left: t.x - t.size / 2, top: t.y - t.size / 2, width: t.size, height: t.size,
        transform: `perspective(900px) rotateZ(${t.turn}deg) rotateY(${t.yaw}deg)`,
        filter: t.blur ? `blur(${t.blur}px)` : undefined, opacity: near ? 1 : 0.82,
      }}
    >
      <div
        style={{
          width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: t.size * 0.15, position: 'relative',
          background: `linear-gradient(155deg, ${t.glow}42 0%, rgba(14,20,40,0.96) 42%, rgba(9,13,28,0.98) 100%)`,
          border: `${near ? 2 : 2.4}px solid ${t.glow}`,
          boxShadow: `0 0 ${t.size * 0.26}px ${t.glow}80, 0 0 ${t.size * 0.07}px ${t.glow}, inset 0 0 ${t.size * 0.2}px ${t.glow}30, 0 18px 34px rgba(0,0,0,0.6)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        <div style={{position: 'absolute', left: t.size * 0.1, top: t.size * 0.065, fontFamily: bebas.fontFamily, fontSize: t.size * 0.155, letterSpacing: '0.04em', color: t.glow, filter: 'brightness(1.3)', lineHeight: 1.1}}>
          {t.name}
        </div>
        {/* the small "healthy service" light */}
        <div style={{position: 'absolute', right: t.size * 0.1, top: t.size * 0.1, width: t.size * 0.075, height: t.size * 0.075, borderRadius: '50%', background: '#52F29A', boxShadow: `0 0 ${t.size * 0.08}px #52F29A`}} />
        <div style={{marginTop: t.size * 0.15, filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.5))'}}>
          <Logo name={t.logo} size={t.size * 0.54} color={t.ink} />
        </div>
      </div>
    </div>
  );
};

export const ThumbSenior: React.FC = () => {
  const w = SUBJECT.h * SUBJECT.ratio;
  return (
    <AbsoluteFill style={{background: '#030409', overflow: 'hidden'}}>
      {/* near-black navy, with a warm glow behind him */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 420px 400px at 210px 470px, rgba(24,44,96,0.55), transparent 100%), radial-gradient(ellipse 420px 400px at 1080px 430px, rgba(24,44,96,0.5), transparent 100%)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 430px 400px at 640px 430px, rgba(226,118,52,0.78) 0%, rgba(150,78,44,0.55) 42%, rgba(70,38,34,0.28) 72%, transparent 100%)'}} />

      {/* headline, behind his hair */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 19, textAlign: 'center', fontFamily: bebas.fontFamily, fontSize: 46, lineHeight: 1, color: '#E9EAEE', letterSpacing: '0.24em', paddingLeft: '0.24em', textShadow: '0 2px 10px rgba(0,0,0,0.8)'}}>
        {TEXT.small}
      </div>
      <div
        style={{
          position: 'absolute', left: -100, right: -100, top: 55, textAlign: 'center', whiteSpace: 'nowrap',
          fontFamily: bebas.fontFamily, fontSize: 196, lineHeight: 1, transform: 'scaleY(1.1)', transformOrigin: '50% 0',
          backgroundImage: 'linear-gradient(90deg, #D6D8DF 13%, #FFFFFF 26%, #FFFFFF 74%, #D6D8DF 87%)',
          WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
          filter: 'drop-shadow(0 8px 18px rgba(0,0,0,0.55))',
        }}
      >
        {TEXT.big}
      </div>
      {/* his glow spills onto the bottom of the letters */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 190px 120px at 640px 262px, rgba(214,104,44,0.75), transparent 100%)'}} />

      <Curve part="behind" />
      <Img
        src={staticFile(PHOTO)}
        style={{
          position: 'absolute', left: CX - w * SUBJECT.headX, top: SUBJECT.top, width: w, height: SUBJECT.h,
          filter: 'brightness(1.08) contrast(1.04) drop-shadow(0 0 9px rgba(255,132,62,0.5))',
        }}
      />
      <AbsoluteFill style={{background: 'linear-gradient(to top, rgba(3,4,9,0.8), transparent 22%)'}} />
      <Curve part="front" />
      {/* all tiles sit on top of both halves of the curve, so the join never shows; none of them touch him */}
      {TILES.map((t) => <GlassTile key={t.logo} t={t} />)}
    </AbsoluteFill>
  );
};
