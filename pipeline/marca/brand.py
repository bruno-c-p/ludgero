"""Ludgero branding: menu font, icons and the wordmark in SVG.
usage: python3 pipeline/marca/brand.py "Archivo[wdth,wght].ttf" game
The font is variable Archivo (OFL), from https://github.com/google/fonts/tree/main/ofl/archivo. Needs fonttools, brotli, numpy and pillow.
Writes game/fonts/archivo.woff2 (Latin only, weight 400 to 900, width 75 to 125) and the four icons, and prints the wordmark to paste into game/index.html."""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lettering import letreiro
ASPHALT, LIME, LIGHTS = (13, 15, 17), (244, 238, 225), ((239, 74, 54), (246, 185, 59), (53, 196, 111))

def build_font(ttf, target):
    f = instancer.instantiateVariableFont(TTFont(ttf), {'wght': (400, 900), 'wdth': (75, 125)})
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'tnum', 'lnum', 'case', 'locl', 'mark', 'mkmk', 'ccmp']; o.name_IDs = [1, 2, 3, 4, 6]; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(unicodes=[*range(0x20, 0x7f), *range(0xa0, 0x100), 0x2013, 0x2014, 0x2018, 0x2019, 0x201c, 0x201d, 0x2026, 0x2022, 0x2032, 0x2033, 0x2190, 0x2191, 0x2192, 0x2193, 0xd7, 0x2212]); s.subset(f); f.flavor = 'woff2'; f.save(target)

def icon(n, share):
    k = 4; N = n * k; y, x = np.mgrid[0:N, 0:N] / N; g = np.clip(1 - np.hypot(x - .5, y - .42) / .75, 0, 1)[..., None]
    im = Image.fromarray((np.array(ASPHALT) + g * 16).astype(np.uint8)).convert('RGB'); r = N * share / 6 * .78; step = N * share / 3
    for i, c in enumerate(LIGHTS):
        cy = N / 2 + (i - 1) * step; b = Image.new('L', (N, N), 0); ImageDraw.Draw(b).ellipse((N / 2 - r, cy - r, N / 2 + r, cy + r), fill=255)
        im.paste(Image.new('RGB', (N, N), c), mask=b.filter(ImageFilter.GaussianBlur(r * .55)).point(lambda v: v * .5)); im.paste(Image.new('RGB', (N, N), c), mask=b)
    return im.resize((n, n), Image.LANCZOS)

if __name__ == '__main__':
    ttf, game = sys.argv[1], sys.argv[2]; build_font(ttf, f'{game}/fonts/archivo.woff2')
    for name, n, p in (('icone-512', 512, .7), ('icone-192', 192, .7), ('icone-corte', 512, .52), ('icone-ios', 180, .66)): icon(n, p).save(f'{game}/img/{name}.png')
    d, w, lights, cx = letreiro(ttf); print('viewBox="%d %d %d %d"' % cx); print('<path id="lw" d="%s"/>' % d); print(''.join('<circle class="l%d" cx="%d" cy="%d" r="%d"/>' % (i + 1, a, b, r) for i, (a, b, r) in enumerate(lights)))
