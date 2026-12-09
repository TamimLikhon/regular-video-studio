import type {Caption} from '@remotion/captions';
import type React from 'react';

// Fractions (0–1) of an image or of the content area. x/y = top-left corner.
export type Rect = {x: number; y: number; w: number; h: number};

export type ColorName = 'amber' | 'red' | 'green' | 'cyan' | 'text' | 'muted';

export type MarkType = 'underline' | 'circle' | 'box' | 'cross' | 'strike' | 'highlight' | 'check' | 'arrow';

export type Mark = Rect & {
  type: MarkType;
  at: number; // absolute seconds when drawing starts
  dur?: number;
  color?: ColorName;
  label?: string;
};

export type Pose = 'idle' | 'talk' | 'point' | 'wave' | 'surprised' | 'celebrate';

export type AvatarSpec = {
  pose: Pose;
  side?: 'left' | 'right';
  changes?: Array<{at: number; pose: Pose}>;
};

export type SfxCue = {file: string; at: number; volume?: number};

export type BeatKind =
  | 'poster'
  | 'screenshot'
  | 'news'
  | 'chapter'
  | 'title'
  | 'stat'
  | 'quote'
  | 'code'
  | 'diagram'
  | 'custom';

export type TransitionName =
  | 'cut'
  | 'fade'
  | 'whip-left'
  | 'whip-right'
  | 'wipe'
  | 'zoom-through'
  | 'glitch'
  | 'iris'
  | 'slide-up';

export type MotionName =
  | 'push-in'
  | 'pull-out'
  | 'pan-left'
  | 'pan-right'
  | 'rise'
  | 'parallax'
  | 'drift'
  | 'focus-zoom'
  | 'tilt-3d'
  | 'draw'
  | 'slam'
  | 'mask-up'
  | 'split-words'
  | 'blur-in'
  | 'typewriter'
  | 'count-up'
  | 'type-code'
  | 'line-by-line'
  | 'build'
  | (string & {});

export type DiagramNode = {id: string; label: string; x: number; y: number; color?: ColorName};
export type DiagramEdge = {from: string; to: string; label?: string; color?: ColorName};

export type Beat = {
  id: string;
  start: number;
  end: number;
  kind: BeatKind;
  motion: MotionName;
  transition?: TransitionName;
  /** Overlap this beat's entrance with the previous beat (dissolve). Default false: the previous beat clears first. Posters only. */
  crossfade?: boolean;
  image?: string;
  /** Poster only: an AI video clip (e.g. Google Flow) shown instead of the still image, always muted. */
  video?: string;
  /** Length of the clip in seconds (default 8, Flow's clip length). Used to slow it down to fill the beat. */
  videoSeconds?: number;
  focus?: Rect;
  focusAt?: number;
  spotlight?: boolean;
  marks?: Mark[];
  kicker?: string;
  title?: string;
  body?: string;
  chapter?: number;
  value?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label?: string;
  code?: string;
  fileName?: string;
  highlights?: Array<{lines: number[]; at: number; color?: ColorName}>;
  nodes?: DiagramNode[];
  edges?: DiagramEdge[];
  outlet?: string;
  date?: string;
  source?: string;
  avatar?: AvatarSpec | null;
  sfx?: SfxCue[];
  scene?: string;
  props?: Record<string, unknown>;
  /** Face-footage episodes: where Adil's own video sits during this beat (default 'anim' = hidden). */
  layout?: FaceLayout;
};

/** talk = full-screen face · explain = animation + face circle bottom-right · split = face panel left, text right · anim = animation only. */
export type FaceLayout = 'talk' | 'explain' | 'split' | 'anim';

/** Adil's own footage for face-footage episodes. Always played muted; the voice comes from the voiceover track. */
export type FaceSpec = {
  file: string; // relative to public/videos/<slug>/, e.g. video/face.mp4
  aspect?: number; // source width / height
  focusX?: number; // face centre as a fraction of the source frame (corner + split crops)
  focusY?: number;
  talkY?: number; // vertical focal point when full screen
  cornerZoom?: number;
  cornerShape?: 'square' | 'circle'; // corner window shape while explaining (default square, rounded)
};

/** 'en' English (default) or 'bn' Bangla. Drives fonts, numerals, line spacing and transcription. */
export type Language = 'en' | 'bn';

export type Format = '16x9' | '9x16';

export type Episode = {
  title: string;
  language?: Language;
  /** 'blueprint' (default): navy with the drifting grid, glow and vignette. 'pure': one flat near-black fill, no grid, no glow, no grain. */
  background?: 'blueprint' | 'pure' | 'cream';
  /** The thin chapter progress line with dots at the top. Default: shown, except in a 'pure' background. */
  chapterBar?: boolean;
  /** Compositions to register. Default ['16x9']; add '9x16' only when Adil asks for a vertical cut. */
  formats?: Format[];
  /** Mini Adil size multiplier (default 1 = 46% of the 16:9 frame height). The content box makes room for it. */
  avatarScale?: number;
  /** Adil's own talking-head footage, placed per beat by `layout` (replaces Mini Adil). */
  face?: FaceSpec | null;
  /** Master SFX level for the whole episode (multiplies every cue; 1 = library default). */
  sfxVolume?: number;
  voiceover?: string | null; // relative to public/videos/<slug>/, default audio/voiceover.mp3
  music?: {file: string; volume?: number} | null;
  captions?: boolean;
  beats: Beat[];
};

// Everything a beat component needs to place itself in time and space.
export type BeatContext = {
  beat: Beat;
  slug: string;
  fps: number;
  /** Absolute frame where this beat's Sequence starts (includes the transition overlap). */
  fromFrame: number;
  /** Absolute frame of beat.start / beat.end. */
  startFrame: number;
  endFrame: number;
  /** Content box (px) after avatar inset and safe margins. */
  box: {x: number; y: number; w: number; h: number};
  /** Convert absolute seconds to a frame relative to this Sequence. */
  local: (seconds: number) => number;
  /** Path under public/ for a file of this episode. */
  asset: (path: string) => string;
  /** Face layout of this beat (face-footage episodes). */
  layout: FaceLayout;
};

export type CustomScene = React.FC<{ctx: BeatContext; props: Record<string, unknown>}>;

export type EpisodeEntry = {
  slug: string;
  id: string; // composition id prefix, PascalCase
  episode: Episode;
  captions: Caption[];
  scenes: Record<string, CustomScene>;
};
