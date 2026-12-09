"""Tile review stills into contact sheets (8 per sheet, 2 columns, filename on each tile).

Usage (from the studio folder):  python scripts/sheet.py <slug> [b08 b12 at-112 …]
Reads out/check/<slug>/16x9/*.jpg (from scripts/stills.mjs); with ids, only stills whose name starts with one.
Writes out/check/<slug>/sheet-1.jpg, sheet-2.jpg, … and prints their paths. Look at every sheet.
Stills are half resolution, where small text looks wider than it is: judge a tight label on a
full-size frame instead (npx remotion still <Comp> out/check/x.png --frame=<n>)."""
import glob
import os
import re
import sys

from PIL import Image, ImageDraw

if len(sys.argv) < 2:
    sys.exit(__doc__)
slug, ids = sys.argv[1], sys.argv[2:]
STUDIO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
src = os.path.join(STUDIO, 'out', 'check', slug, '16x9')
files = sorted(glob.glob(os.path.join(src, '*.jpg')), key=lambda f: float(re.search(r'-([\d.]+)s\.jpg$', f).group(1)))
if ids:
    files = [f for f in files if any(os.path.basename(f).startswith(i) for i in ids)]
if not files:
    sys.exit(f'No stills in {src}: run  node scripts/stills.mjs {slug}  first')
TW, TH, COLS, PER = 800, 450, 2, 8
for n in range(0, len(files), PER):
    chunk = files[n:n + PER]
    rows = (len(chunk) + COLS - 1) // COLS
    sheet = Image.new('RGB', (COLS * TW, rows * (TH + 24)), (20, 20, 20))
    d = ImageDraw.Draw(sheet)
    for i, f in enumerate(chunk):
        x, y = (i % COLS) * TW, (i // COLS) * (TH + 24)
        sheet.paste(Image.open(f).resize((TW, TH)), (x, y + 24))
        d.text((x + 6, y + 5), os.path.basename(f), fill=(255, 255, 0))
    out = os.path.join(STUDIO, 'out', 'check', slug, f'sheet-{n // PER + 1}.jpg')
    sheet.save(out, quality=85)
    print(os.path.abspath(out))
