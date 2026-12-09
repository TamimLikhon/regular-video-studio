import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {fitFont} from '../../lib/measure';
import {FONT} from '../../lib/theme';
import {Icon, Logo} from '../../lib/scenes/kit';
import type {IconName, LogoName} from '../../lib/scenes/kit';

// YouTube thumbnail, 1280x720. Cinematic dark frame, red key light, one hook in 3 short lines.
const RED = '#E50914';
const W = 1280;
const H = 720;

type Line = {text: string; red?: boolean};
type Props = {tag: string; lines: Line[]; tile: {logo?: LogoName; icon?: IconName; mode: 'ban' | 'down'}};

const Grain: React.FC = () => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.09, mixBlendMode: 'overlay'}}>
    <filter id="g">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width={W} height={H} filter="url(#g)" />
  </svg>
);

// A service tile. `ban`: a red prohibition sign over the logo (the thing "you don't need").
// `down`: red border and glow with a ✕ badge, the same "failed" look the video's diagrams use.
const XTile: React.FC<{size: number; logo?: LogoName; icon?: IconName; mode: 'ban' | 'down'}> = ({size, logo, icon, mode}) => {
  const down = mode === 'down';
  return (
    <div style={{position: 'relative', width: size, height: size}}>
      <div
        style={{
          width: size, height: size, borderRadius: size * 0.24, background: '#fff',
          border: down ? `5px solid ${RED}` : 'none', boxSizing: 'border-box',
          boxShadow: down ? `0 18px 50px rgba(0,0,0,0.7), 0 0 50px rgba(229,9,20,0.65)` : '0 18px 50px rgba(0,0,0,0.7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        {logo ? <Logo name={logo} size={size * 0.6} /> : null}
        {!logo && icon ? <Icon name={icon} size={size * 0.6} color={down ? RED : '#1d2433'} /> : null}
      </div>
      {down ? (
        <div style={{position: 'absolute', right: -size * 0.16, top: -size * 0.16, width: size * 0.42, height: size * 0.42, borderRadius: '50%', background: RED, border: '4px solid #fff', boxShadow: '0 6px 20px rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <svg width={size * 0.2} height={size * 0.2} viewBox="0 0 10 10"><path d="M2 2 L8 8 M8 2 L2 8" stroke="#fff" strokeWidth={2} strokeLinecap="round" /></svg>
        </div>
      ) : (
        <svg width={size * 1.36} height={size * 1.36} viewBox="0 0 100 100" style={{position: 'absolute', left: -size * 0.18, top: -size * 0.18, filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.6))'}}>
          <circle cx={50} cy={50} r={44} fill="none" stroke={RED} strokeWidth={8} />
          <path d="M19 19 L81 81" stroke={RED} strokeWidth={8} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

export const Thumbnail: React.FC<Props> = ({tag, lines, tile}) => {
  const textMax = 600;
  const sizes = lines.map((l) => Math.min(150, fitFont(l.text, textMax, 150, 900)));
  return (
    <AbsoluteFill style={{background: '#070708', fontFamily: FONT, overflow: 'hidden'}}>
      {/* key light: crimson glow behind Adil, cold falloff to the left */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse 620px 520px at 960px 330px, rgba(229,9,20,0.55), rgba(120,0,8,0.25) 45%, transparent 75%)`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 700px 500px at 200px 360px, rgba(40,48,70,0.35), transparent 70%)'}} />
      {/* light beam */}
      <AbsoluteFill style={{background: 'linear-gradient(115deg, transparent 38%, rgba(255,60,60,0.10) 50%, transparent 62%)'}} />

      {/* Adil, rim-lit */}
      <Img
        src={staticFile('videos/4-principle-system-design/thumb/adil.png')}
        style={{
          position: 'absolute', left: 610, bottom: -8, height: 712,
          filter: 'drop-shadow(0 0 1.5px rgba(255,120,120,0.9)) drop-shadow(0 0 36px rgba(229,9,20,0.55)) contrast(1.06) saturate(1.05)',
        }}
      />
      {/* ground fade + vignette */}
      <AbsoluteFill style={{background: 'linear-gradient(to top, rgba(7,7,8,0.92), transparent 22%)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 900px 560px at 640px 360px, transparent 55%, rgba(0,0,0,0.75) 100%)'}} />

      {/* the crossed-out service */}
      <div style={{position: 'absolute', left: 570, top: 62, transform: 'rotate(-8deg)'}}>
        <XTile size={128} logo={tile.logo} icon={tile.icon} mode={tile.mode} />
      </div>

      {/* hook */}
      <div style={{position: 'absolute', left: 56, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6}}>
        <div style={{alignSelf: 'flex-start', background: RED, color: '#fff', fontWeight: 800, fontSize: 24, letterSpacing: '0.12em', padding: '9px 16px 8px', borderRadius: 6, marginBottom: 14, boxShadow: '0 8px 30px rgba(229,9,20,0.45)'}}>
          {tag}
        </div>
        {lines.map((l, i) => (
          <div
            key={i}
            style={{
              fontWeight: 900, fontSize: sizes[i], lineHeight: 0.92, letterSpacing: '-0.035em', whiteSpace: 'nowrap',
              color: l.red ? RED : '#fff',
              textShadow: l.red ? `0 0 40px rgba(229,9,20,0.55), 0 6px 24px rgba(0,0,0,0.9)` : '0 6px 28px rgba(0,0,0,0.9)',
            }}
          >
            {l.text}
          </div>
        ))}
      </div>
      <Grain />
    </AbsoluteFill>
  );
};

export const ThumbKafka: React.FC = () => (
  <Thumbnail
    tag="4 SYSTEM DESIGN RULES"
    lines={[{text: 'YOU DON’T'}, {text: 'NEED'}, {text: 'KAFKA.', red: true}]}
    tile={{logo: 'kafka', mode: 'ban'}}
  />
);

export const ThumbOneServer: React.FC = () => (
  <Thumbnail
    tag="4 SYSTEM DESIGN RULES"
    lines={[{text: 'ONE SERVER'}, {text: 'WILL KILL'}, {text: 'YOUR APP.', red: true}]}
    tile={{icon: 'server', mode: 'down'}}
  />
);
