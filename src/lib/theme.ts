import {loadFont} from '@remotion/google-fonts/Inter';
import {loadFont as loadBengali} from '@remotion/google-fonts/NotoSansBengali';
import React, {createContext, useContext} from 'react';
import {useVideoConfig} from 'remotion';
import type {ColorName, Language} from './types';

// Inter is the typeface of Adil's Legacy. Bangla text uses Noto Sans Bengali (Adil's pick).
// FONT is one stack for every component: Inter has no Bengali glyphs, so the browser draws
// Latin letters and English tech terms in Inter and Bangla letters in Noto Sans Bengali,
// with no per-component switching. English episodes never contain Bengali, so nothing changes for them.
const inter = loadFont('normal', {weights: ['400', '500', '700', '800', '900'], subsets: ['latin']});
const bengali = loadBengali('normal', {weights: ['400', '500', '700', '800', '900'], subsets: ['bengali']});
export const FONT = `${inter.fontFamily}, ${bengali.fontFamily}`;

/** The episode's language, provided by Documentary from beats.json `language`. */
export const LangContext = createContext<Language>('en');
export const useLang = () => useContext(LangContext);

/** Number formatting per language: Bangla digits + South Asian grouping for 'bn' (১০,৪৮,৫৭৬). */
export const formatNumber = (n: number, lang: Language, decimals = 0) =>
  n.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', {minimumFractionDigits: decimals, maximumFractionDigits: decimals});

/** Swap 0–9 for Bangla digits in Bangla episodes (for labels like chapter numbers). */
export const localDigits = (s: string, lang: Language) => (lang === 'bn' ? s.replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]) : s);

/** Fixed UI words per language. */
export const UI_TEXT: Record<Language, {chapter: string}> = {
  en: {chapter: 'CHAPTER'},
  bn: {chapter: 'অধ্যায়'},
};

/**
 * Global type fixes for Bangla, applied under `[lang="bn"]` by Documentary:
 * - letter-spacing 0: tracking breaks the matra (headline stroke) that joins Bangla letters
 * - line-height ≥ 1.38: vowel signs sit above (ি ে) and below (ু ৃ) the line and would be
 *   clipped by masks and overlap the next line at Inter's tight 1.0 leading
 * - no uppercase transform (meaningless for Bangla)
 */
export const BANGLA_CSS = `
[lang="bn"], [lang="bn"] * { letter-spacing: 0 !important; text-transform: none !important; }
[lang="bn"] *:not([data-keep-leading]):not([data-keep-leading] *) { line-height: 1.38 !important; }
`;

export const LangStyle: React.FC = () => React.createElement('style', null, BANGLA_CSS);

const DARK_COLORS = {
  bg: '#0A0F1E',
  bgDeep: '#060A14',
  panel: '#121A2E',
  line: '#1E2A44',
  cyan: '#5FD4FF',
  amber: '#FFB547',
  red: '#FF5A5F',
  green: '#4ADE80',
  text: '#F4F6FB',
  muted: '#8A97B5',
};

// Cream canvas (beats.json "background": "cream"): warm off-white paper, navy ink, and accents
// darkened so they keep contrast on a light ground.
const CREAM_COLORS: typeof DARK_COLORS = {
  bg: '#F6F1E7',
  bgDeep: '#EAE2D1',
  panel: '#FFFFFF',
  line: '#DCD2BF',
  cyan: '#0A7EA8',
  amber: '#C77806',
  red: '#D7373F',
  green: '#178A43',
  text: '#16213A',
  muted: '#5E6A80',
};

/** The live palette. Documentary switches it per episode with setCanvas() before anything renders. */
export const COLORS: {[K in keyof typeof DARK_COLORS]: string} = {...DARK_COLORS};

let cream = false;
export const setCanvas = (mode: 'dark' | 'cream') => {
  cream = mode === 'cream';
  Object.assign(COLORS, cream ? CREAM_COLORS : DARK_COLORS);
};
export const isCream = () => cream;

/** Fixed light-on-dark colours for anything drawn over Adil's video, whatever the canvas. */
export const ON_VIDEO = {text: '#F4F6FB', muted: '#C3CCDD', amber: '#FFB547', cyan: '#5FD4FF', green: '#4ADE80', red: '#FF5A5F', pill: 'rgba(6,10,20,0.78)'};

export const colorOf = (c: ColorName | undefined, fallback: ColorName = 'amber'): string => COLORS[c ?? fallback];

export const CARD_SHADOW = '0 30px 80px rgba(0,0,0,0.5)';

/** Glass panel: soft gradient fill, hairline tinted border, inner glow. `u` = layout unit. */
export const glass = (u: number, accent: string = COLORS.cyan, strength = 1): React.CSSProperties =>
  cream
    ? {
        // White card on cream: soft warm shadow, tinted hairline.
        background: `linear-gradient(160deg, rgba(255,255,255,${0.97 * strength}) 0%, rgba(251,248,242,${0.97 * strength}) 100%)`,
        border: `${1.25 * u}px solid ${accent}66`,
        borderRadius: 18 * u,
        boxShadow: `0 ${10 * u}px ${28 * u}px rgba(80,60,25,0.13), 0 ${2 * u}px ${6 * u}px rgba(80,60,25,0.08), 0 0 ${24 * u}px ${accent}14`,
      }
    : {
        background: `linear-gradient(160deg, rgba(30,42,70,${0.72 * strength}) 0%, rgba(14,20,36,${0.82 * strength}) 100%)`,
        border: `${1.25 * u}px solid ${accent}55`,
        borderRadius: 18 * u,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.06), inset 0 0 ${30 * u}px ${accent}12, 0 ${24 * u}px ${60 * u}px rgba(0,0,0,0.45), 0 0 ${40 * u}px ${accent}14`,
      };

/** Display-type tracking for headings. */
export const TRACK_TIGHT = '-0.02em';

export type Layout = {
  W: number;
  H: number;
  vertical: boolean;
  /** Scale factor relative to the 1080-px short side. */
  u: number;
  marginX: number;
  marginTop: number;
  marginBottom: number;
  /** Horizontal space reserved for the avatar on its side (16:9 only). */
  avatarInset: number;
  avatarHeight: number;
  captionY: number; // px from top where caption block is centred
  captionMaxW: number;
  type: {
    chapterNum: number;
    chapterTitle: number;
    title: number;
    kicker: number;
    body: number;
    stat: number;
    caption: number;
    credit: number;
    code: number;
  };
};

export const useLayout = (): Layout => {
  const {width: W, height: H} = useVideoConfig();
  const vertical = H > W;
  const u = Math.min(W, H) / 1080;
  const L = baseLayout(W, H, vertical, u);
  // Bangla small labels have no uppercase or tracking to carry them, so they read smaller than
  // English at the same size. Lift the small roles a little; big type stays as it is.
  if (useLang() === 'bn') L.type = {...L.type, kicker: L.type.kicker * 1.25, chapterNum: L.type.chapterNum * 1.2};
  return L;
};

const baseLayout = (W: number, H: number, vertical: boolean, u: number): Layout => {
  return vertical
    ? {
        W,
        H,
        vertical,
        u,
        marginX: 72 * u,
        marginTop: 160 * u,
        marginBottom: 380 * u,
        avatarInset: 0,
        avatarHeight: H * 0.3,
        captionY: H * 0.7,
        captionMaxW: 940 * u,
        type: {chapterNum: 24, chapterTitle: 76, title: 76, kicker: 22, body: 38, stat: 170, caption: 48, credit: 20, code: 24},
      }
    : {
        W,
        H,
        vertical,
        u,
        marginX: 96 * u,
        marginTop: 72 * u,
        marginBottom: 150 * u,
        avatarInset: W * 0.12,
        avatarHeight: H * 0.46,
        captionY: H - 64 * u - 40 * u,
        captionMaxW: 1400 * u,
        // Premium, editorial scale (≈30% under the original 120/220/54).
        type: {chapterNum: 22, chapterTitle: 84, title: 84, kicker: 20, body: 34, stat: 150, caption: 38, credit: 18, code: 26},
      };
};

/** Adil's face window in the bottom-right corner while explaining (16:9). Shared by FaceLayer, contentBox and Captions. */
export const faceCorner = (L: Layout) => {
  const d = 400 * L.u;
  const m = 48 * L.u;
  return {x: L.W - m - d, y: L.H - m - d, d, gap: 40 * L.u};
};

/** Content box for beats, shrunk away from the avatar (or Adil's face) when it is on screen. */
export const contentBox = (L: Layout, avatarSide: 'left' | 'right' | null, avatarScale = 1, faceLayout: 'talk' | 'explain' | 'split' | 'anim' = 'anim') => {
  const top = L.marginTop;
  const bottom = L.vertical ? L.H * 0.62 : L.H - L.marginBottom;
  let x = L.marginX;
  let w = L.W - 2 * L.marginX;
  if (avatarSide && !L.vertical) {
    const inset = L.avatarInset * avatarScale;
    w -= inset;
    if (avatarSide === 'left') x += inset;
  }
  if (!L.vertical && faceLayout === 'explain') {
    // The face window sits bottom-right: keep content left of it.
    const c = faceCorner(L);
    w = Math.min(w, c.x - c.gap - x);
  }
  if (!L.vertical && faceLayout === 'split') {
    x = 0.36 * L.W + 80 * L.u + 70 * L.u; // right of the face panel
    w = L.W - x - L.marginX;
  }
  return {x, y: top, w, h: bottom - top};
};
