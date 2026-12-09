import {measureText} from '@remotion/layout-utils';
import {FONT} from './theme';

// Exact text width in the real font, measured by the browser on a hidden DOM span
// (@remotion/layout-utils). Use it to size any box around a label (diagram nodes, chips,
// badges) so text can never spill out of its box, whatever the label length.
// Fonts load through delayRender before the first frame is captured.

const guessW = (text: string, sizePx: number) => text.length * sizePx * 0.62;

export const textWidth = (text: string, sizePx: number, weight: number | string = 400, family: string = FONT, letterSpacing?: string): number => {
  if (!text) return 0;
  if (typeof document === 'undefined') return guessW(text, sizePx);
  // measureText caches its results, so never measure while web fonts are still loading
  // (that would cache the narrower fallback font). The generous guess covers that moment.
  if (document.fonts && document.fonts.status !== 'loaded') return guessW(text, sizePx);
  try {
    // validateFontIsLoaded is off: we only read the width, and a box a little too wide is harmless.
    return measureText({text, fontFamily: family, fontSize: sizePx, fontWeight: String(weight), letterSpacing, validateFontIsLoaded: false}).width;
  } catch {
    return guessW(text, sizePx);
  }
};

/** Largest font size (up to `sizePx`) at which `text` fits in `maxWidth` on one line. */
export const fitFont = (text: string, maxWidth: number, sizePx: number, weight: number | string = 400, family: string = FONT): number => {
  const w = textWidth(text, sizePx, weight, family);
  return w <= maxWidth ? sizePx : Math.floor(sizePx * (maxWidth / w) * 100) / 100;
};
