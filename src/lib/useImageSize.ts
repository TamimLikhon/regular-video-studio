import {useEffect, useState} from 'react';
import {continueRender, delayRender} from 'remotion';

// Natural pixel size of an image, resolved before the frame renders (delayRender),
// so annotation and zoom maths are exact and deterministic.
const cache = new Map<string, {w: number; h: number}>();

export const useImageSize = (src: string) => {
  const [size, setSize] = useState(() => cache.get(src) ?? null);
  const [handle] = useState(() => (cache.has(src) ? null : delayRender(`image size ${src}`)));
  useEffect(() => {
    if (cache.has(src)) {
      setSize(cache.get(src)!);
      if (handle !== null) continueRender(handle);
      return;
    }
    const img = new Image();
    img.onload = () => {
      const s = {w: img.naturalWidth, h: img.naturalHeight};
      cache.set(src, s);
      setSize(s);
      if (handle !== null) continueRender(handle);
    };
    img.onerror = () => {
      // Missing file: fall back to 16:9 so the render fails loudly elsewhere (Img) rather than hanging.
      setSize({w: 1600, h: 900});
      if (handle !== null) continueRender(handle);
    };
    img.src = src;
  }, [src, handle]);
  return size;
};
