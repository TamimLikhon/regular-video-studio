import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT, ON_VIDEO, useLayout} from './theme';

// A small, constant channel wordmark in the bottom-left corner — the one corner nothing else in
// this library ever draws into (captions are centred, the face window and NameCard credentials
// sit on the right, the chapter bar and its label sit along the top). Kept deliberately quiet:
// a thin ring, one letter, the name in small caps, low opacity. Uses ON_VIDEO colours so it reads
// the same over Adil's footage and over the cream canvas.
export const ChannelMark: React.FC<{name?: string}> = ({name = 'Adil'}) => {
  const L = useLayout();
  const u = L.u;
  const d = 30 * u;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: L.marginX * 0.55,
          bottom: 22 * u,
          display: 'flex',
          alignItems: 'center',
          gap: 10 * u,
          opacity: 0.62,
        }}
      >
        <div
          style={{
            width: d,
            height: d,
            borderRadius: d / 2,
            border: `${1.4 * u}px solid ${ON_VIDEO.amber}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: ON_VIDEO.pill,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 15 * u,
            color: ON_VIDEO.amber,
          }}
        >
          {name[0]}
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 13 * u,
            letterSpacing: 2 * u,
            textTransform: 'uppercase',
            color: ON_VIDEO.text,
            textShadow: '0 2px 10px rgba(0,0,0,0.5)',
          }}
        >
          Programming with {name}
        </div>
      </div>
    </AbsoluteFill>
  );
};
