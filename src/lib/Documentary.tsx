import type {Caption} from '@remotion/captions';
import {Audio} from '@remotion/media';
import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {avatarSegments, AvatarLayer, segmentAt} from './Avatar';
import {Background, Grain, PURE_BG} from './Background';
import {ChapterBeat, CodeBeat, CustomBeat, DiagramBeat, PosterBeat, QuoteBeat, ScreenshotBeat, StatBeat, TitleBeat} from './beats';
import {Captions} from './Captions';
import {ChapterProgress} from './ChapterProgress';
import {ChannelMark} from './ChannelMark';
import {clamp, EASE_OUT} from './motions';
import {sfxGain} from './sfx';
import {COLORS, contentBox, FONT, LangContext, LangStyle, setCanvas, useLayout} from './theme';
import {FaceLayer, layoutOf} from './FaceLayer';
import {Enter, TRANSITION_FRAMES} from './Transition';
import type {Beat, BeatContext, CustomScene, Episode, TransitionName} from './types';

export type DocumentaryProps = {
  slug: string;
  episode: Episode;
  captions: Caption[];
  scenes: Record<string, CustomScene>;
};

/** Face layout of the beat on screen at an absolute frame. */
const faceLayoutAt = (beats: Beat[], frame: number, fps: number) => {
  let cur = beats[0];
  for (const b of beats) if (frame >= Math.round(b.start * fps)) cur = b;
  return layoutOf(cur);
};

export const episodeFrames =(episode: Episode, fps: number) => {
  const last = episode.beats[episode.beats.length - 1];
  return Math.max(fps, Math.ceil((last?.end ?? 1) * fps));
};

const BeatView: React.FC<{ctx: BeatContext; scenes: Record<string, CustomScene>}> = ({ctx, scenes}) => {
  switch (ctx.beat.kind) {
    case 'poster':
      return <PosterBeat ctx={ctx} />;
    case 'screenshot':
    case 'news':
      return <ScreenshotBeat ctx={ctx} />;
    case 'chapter':
      // A chapter beat may draw a custom scene instead of the standard card (it still marks the chapter).
      return ctx.beat.scene ? <CustomBeat ctx={ctx} scenes={scenes} /> : <ChapterBeat ctx={ctx} />;
    case 'title':
      return <TitleBeat ctx={ctx} />;
    case 'quote':
      return <QuoteBeat ctx={ctx} />;
    case 'stat':
      return <StatBeat ctx={ctx} />;
    case 'code':
      return <CodeBeat ctx={ctx} />;
    case 'diagram':
      return <DiagramBeat ctx={ctx} />;
    case 'custom':
      return <CustomBeat ctx={ctx} scenes={scenes} />;
    default:
      return null;
  }
};

// Clean handoff between beats. The outgoing beat clears during the FIRST half of the incoming
// transition, and the incoming beat only reveals during the SECOND half, so two beats' text is
// never on screen at the same time. The background (grid, or the flat fill in a 'pure' episode) stays visible, so the frame itself is never missing.
// A beat with `crossfade: true` keeps the old overlapping dissolve (use for poster → poster only).
const EnterWrap: React.FC<{type: TransitionName; beat: Beat; delay: number; children: React.ReactNode}> = ({type, beat, delay, children}) => {
  const f = useCurrentFrame();
  const dur = TRANSITION_FRAMES[type];
  // Remap so the full entrance animation plays inside the frames left after the delay.
  const fEff = dur > delay ? (Math.max(0, f - delay) * dur) / (dur - delay) : f;
  return (
    <Enter type={type} f={f < delay ? 0 : fEff} focus={beat.focus}>
      <div style={{position: 'absolute', inset: 0, opacity: f < delay ? 0 : 1}}>{children}</div>
    </Enter>
  );
};

/** Fades and softens a beat out over its last frames, before the next beat appears. */
const ExitWrap: React.FC<{fromFrame: number; endFrame: number; exit: number; children: React.ReactNode}> = ({fromFrame, endFrame, exit, children}) => {
  const abs = useCurrentFrame() + fromFrame;
  if (exit <= 0) return <>{children}</>;
  const clearAt = endFrame - Math.floor(exit / 2);
  const o = interpolate(abs, [endFrame - exit, clearAt], [1, 0], {...clamp, easing: EASE_OUT});
  return <AbsoluteFill style={{opacity: o, filter: o < 1 ? `blur(${(1 - o) * 6}px)` : undefined}}>{children}</AbsoluteFill>;
};

/** Frames the next beat's entrance overlaps this beat (0 when the next beat cuts or crossfades). */
export const handoffFrames = (beats: Beat[], i: number) => {
  const next = beats[i + 1];
  if (!next || next.crossfade) return 0;
  return TRANSITION_FRAMES[next.transition ?? 'fade'];
};

/** Small "Source: …" pill for screenshot/news beats, top-left: never collides with captions or avatar. */
const SourceCredit: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame();
  const L = useLayout();
  const p = interpolate(f, [8, 20], [0, 1], {...clamp, easing: EASE_OUT});
  const fs = L.type.credit * L.u;
  return (
    <div
      style={{
        position: 'absolute',
        left: L.marginX,
        top: L.vertical ? 110 * L.u : 66 * L.u,
        opacity: p,
        fontFamily: FONT,
        fontSize: fs,
        fontWeight: 500,
        color: COLORS.muted,
        background: 'rgba(6,10,20,0.7)',
        border: `1px solid ${COLORS.line}`,
        borderRadius: 99,
        padding: `${fs * 0.35}px ${fs * 0.8}px`,
        letterSpacing: 0.5,
      }}
    >
      <span style={{fontWeight: 800, letterSpacing: 2, marginRight: fs * 0.5}}>SOURCE</span>
      {text}
    </div>
  );
};

export const Documentary: React.FC<DocumentaryProps> = ({slug, episode, captions, scenes}) => {
  // Pick the palette before any child reads COLORS (dark blueprint by default, or the cream canvas).
  setCanvas(episode.background === 'cream' ? 'cream' : 'dark');
  const {fps, durationInFrames} = useVideoConfig();
  const frame = useCurrentFrame();
  const L = useLayout();
  const asset = (p: string) => staticFile(`videos/${slug}/${p}`);
  const segments = useMemo(() => avatarSegments(episode.beats, fps), [episode.beats, fps]);
  const seg = segmentAt(segments, frame);

  // Music ducking: lower the bed while words are spoken.
  const music = episode.music;
  const musicVol = music?.volume ?? 0.14;
  const speechEnvelope = (absFrame: number) => {
    const ms = (absFrame / fps) * 1000;
    let near = Infinity;
    for (const c of captions) {
      if (ms >= c.startMs && ms < c.endMs) return 1;
      const d = ms < c.startMs ? c.startMs - ms : ms - c.endMs;
      if (d < near) near = d;
      if (c.startMs > ms + 400) break;
    }
    return interpolate(near, [0, 300], [1, 0], clamp);
  };

  const voiceover = episode.voiceover === null ? null : (episode.voiceover ?? 'audio/voiceover.mp3');

  const lang = episode.language ?? 'en';
  const pure = episode.background === 'pure';
  const showChapterBar = episode.chapterBar ?? !pure;
  return (
    <LangContext.Provider value={lang}>
    <AbsoluteFill
      lang={lang}
      style={{
        backgroundColor: pure ? PURE_BG : COLORS.bg,
        scale: 1.002
      }}
    >
      {lang === 'bn' ? <LangStyle /> : null}
      <Background pure={pure} />
      {/* Full-screen face sits under the beats, so talk-beat overlays (name card, subscribe) draw on top of it. */}
      {episode.face ? <FaceLayer beats={episode.beats} face={episode.face} slug={slug} /> : null}

      {episode.beats.map((beat, i) => {
        const startFrame = Math.round(beat.start * fps);
        const endFrame = Math.round(beat.end * fps);
        const type: TransitionName = i === 0 ? 'cut' : (beat.transition ?? 'fade');
        const fromFrame = Math.max(0, startFrame - TRANSITION_FRAMES[type]);
        const side = beat.avatar ? (beat.avatar.side ?? 'right') : null;
        const layout = episode.face ? layoutOf(beat) : 'anim';
        const ctx: BeatContext = {
          beat,
          slug,
          fps,
          fromFrame,
          startFrame,
          endFrame,
          box: contentBox(L, side, episode.avatarScale ?? 1, layout),
          local: (s: number) => Math.round(s * fps) - fromFrame,
          asset,
          layout,
        };
        return (
          <Sequence key={beat.id} from={fromFrame} durationInFrames={Math.max(1, endFrame - fromFrame)} name={`${beat.id} ${beat.kind}`}>
            <EnterWrap type={type} beat={beat} delay={beat.crossfade ? 0 : Math.floor(TRANSITION_FRAMES[type] / 2)}>
              <ExitWrap fromFrame={fromFrame} endFrame={endFrame} exit={handoffFrames(episode.beats, i)}>
                <BeatView ctx={ctx} scenes={scenes} />
              </ExitWrap>
            </EnterWrap>
            {beat.source ? (
              <Sequence from={startFrame - fromFrame} layout="none">
                <SourceCredit text={beat.source} />
              </Sequence>
            ) : null}
          </Sequence>
        );
      })}

      {showChapterBar ? <ChapterProgress beats={episode.beats} /> : null}
      <AvatarLayer segments={segments} captions={captions} scale={episode.avatarScale ?? 1} />
      {episode.captions !== false ? (
        <Captions captions={captions} avatarSide={seg ? seg.side : null} avatarScale={episode.avatarScale ?? 1} faceLayout={episode.face ? faceLayoutAt(episode.beats, frame, fps) : 'anim'} />
      ) : null}

      {pure ? null : <Grain opacity={0.035} />}
      <ChannelMark />

      {voiceover ? <Audio src={asset(voiceover)} /> : null}
      {music ? (
        <Audio
          src={asset(music.file)}
          loop
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 1.5 * fps], [0, 1], clamp);
            const fadeOut = interpolate(f, [durationInFrames - 2 * fps, durationInFrames], [1, 0], clamp);
            const duck = 1 - 0.55 * speechEnvelope(f);
            return musicVol * fadeIn * fadeOut * duck;
          }}
        />
      ) : null}
      {episode.beats.flatMap((b) =>
        (b.sfx ?? []).map((cue, k) => (
          <Sequence key={`${b.id}-sfx-${k}`} from={Math.max(0, Math.round(cue.at * fps))} layout="none" name={`sfx ${cue.file}`}>
            <Audio src={staticFile(`sfx/${cue.file}.mp3`)} volume={sfxGain(cue.file, cue.volume) * (episode.sfxVolume ?? 1)} />
          </Sequence>
        )),
      )}
    </AbsoluteFill>
    </LangContext.Provider>
  );
};
