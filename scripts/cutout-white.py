"""Cut a person on a plain white background out into a clean transparent PNG (2x size).

Usage:  python scripts/cutout-white.py <in.jpg> <out.png> [threshold=232]
- Near-white pixels connected to the image border become transparent, so white inside the subject stays.
- Only the piece in the middle of the picture is kept, so stray marks in the corners disappear.
- The outline is smoothed (no stair-steps) and pulled slightly inwards, and light fringe colours along
  it are darkened to match the subject, so there is no white halo on a dark background."""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

if len(sys.argv) < 3:
    sys.exit(__doc__)
src, out = sys.argv[1], sys.argv[2]
thr = int(sys.argv[3]) if len(sys.argv) > 3 else 232

img = Image.open(src).convert('RGB')
img = img.resize((img.width * 2, img.height * 2), Image.LANCZOS)
w, h = img.size
rgb = np.asarray(img).astype(np.float32)

# 1. background = near-white pixels reachable from the border
white = Image.fromarray(((rgb.min(axis=2) >= thr) * 255).astype(np.uint8)).copy()  # copy: fromarray is read-only
edge = [(x, y) for x in range(0, w, 8) for y in (0, h - 1)] + [(x, y) for y in range(0, h, 8) for x in (0, w - 1)]
for s in edge:
    if white.getpixel(s) == 255:
        ImageDraw.floodfill(white, s, 128)
fg = Image.fromarray(((np.asarray(white) != 128) * 255).astype(np.uint8)).copy()

# 2. keep only the subject (the piece under the centre of the picture)
ImageDraw.floodfill(fg, (w // 2, int(h * 0.7)), 200)
mask = Image.fromarray(((np.asarray(fg) == 200) * 255).astype(np.uint8))
share = float((np.asarray(mask) > 0).mean())
if not 0.02 < share < 0.95:
    sys.exit(f'Cutout failed: the subject covers {share:.0%} of the picture. Is the background plain white?')


def blur(arr, r):
    return np.asarray(Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)


# 3. smooth the outline and pull it in by about a pixel. The picture is padded by repeating its edge rows
#    so the blur doesn't fade the subject where it touches the bottom of the photo.
P = 24
m = np.pad(np.asarray(mask), P, mode='edge')
soft = blur(m, 3.2)[P:-P, P:-P] / 255
alpha = np.clip((soft - 0.52) / 0.34, 0, 1)

# 4. remove the halo. Near the outline a pixel is a mix of the subject and the white background, so compare it
#    with the subject's colour just inside: the closer to white it is, the more transparent it becomes. Only
#    done where the subject is dark (hair, clothes); on lit skin the two can't be told apart.
core_img = Image.fromarray(np.pad(np.asarray(mask), P, mode='edge')).filter(ImageFilter.MinFilter(19))
core = np.asarray(core_img)[P:-P, P:-P].astype(np.float32) / 255
weight = blur(core * 255, 9) / 255
near = np.stack([blur(rgb[..., c] * core, 9) for c in range(3)], axis=2) / np.maximum(weight, 0.01)[..., None]
near = np.clip(near, 0, 255)
band = (core < 0.5) & (weight > 0.01)
#    Narrow lit skin next to something dark (an earlobe beside a beard) looks like halo too. Skin is clearly
#    coloured and reaches deeper than the few px of real halo, so leave coloured pixels 4+ px inside alone.
deep_img = Image.fromarray(np.pad(np.asarray(mask), P, mode='edge')).filter(ImageFilter.MinFilter(9))
deep = np.asarray(deep_img)[P:-P, P:-P] > 0
saturation = (rgb.max(axis=2) - rgb.min(axis=2)) / np.maximum(rgb.max(axis=2), 1)
band &= ~(deep & (saturation > 0.3))
bright, inside = rgb.max(axis=2), near.max(axis=2)
mix = np.clip((255 - bright) / np.maximum(255 - inside, 1), 0, 1)
mix = blur(np.clip((mix - 0.45) / 0.45, 0, 1) * 255, 1.2) / 255
alpha = np.where(band & (inside < 130), np.minimum(alpha, mix), alpha)
#    What's left along the edge takes the subject's own colour, so nothing light remains.
rgb = np.where(band[..., None], np.minimum(rgb, near * 1.1 + 6), rgb)

rgba = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), alpha * 255]).astype(np.uint8), 'RGBA')
box = rgba.getchannel('A').getbbox()
if box:
    rgba = rgba.crop(box)
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
rgba.save(out)
print(f'{out}  {rgba.width}x{rgba.height}  (crop {box})')
