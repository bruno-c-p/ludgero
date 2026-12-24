"""Marca do Ludgero: fonte dos menus, ícones e o letreiro em SVG.
uso: python3 pipeline/marca/marca.py "Archivo[wdth,wght].ttf" game
A fonte é a Archivo variável (OFL), de https://github.com/google/fonts/tree/main/ofl/archivo. Precisa de fonttools, brotli, numpy e pillow.
Grava game/fonts/archivo.woff2 (só o latim, peso 400 a 900, largura 75 a 125) e os quatro ícones, e mostra o letreiro para colar no game/index.html."""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from letreiro import letreiro
ASFALTO, CAL, LUZES = (13, 15, 17), (244, 238, 225), ((239, 74, 54), (246, 185, 59), (53, 196, 111))

def fonte(ttf, saida):
    f = instancer.instantiateVariableFont(TTFont(ttf), {'wght': (400, 900), 'wdth': (75, 125)})
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'tnum', 'lnum', 'case', 'locl', 'mark', 'mkmk', 'ccmp']; o.name_IDs = [1, 2, 3, 4, 6]; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(unicodes=[*range(0x20, 0x7f), *range(0xa0, 0x100), 0x2013, 0x2014, 0x2018, 0x2019, 0x201c, 0x201d, 0x2026, 0x2022, 0x2032, 0x2033, 0x2190, 0x2191, 0x2192, 0x2193, 0xd7, 0x2212]); s.subset(f); f.flavor = 'woff2'; f.save(saida)

def icone(n, parte):
    """As três luzes de pé no asfalto. parte = altura do conjunto na tela (menor no ícone que o celular recorta)."""
    k = 4; N = n * k; y, x = np.mgrid[0:N, 0:N] / N; g = np.clip(1 - np.hypot(x - .5, y - .42) / .75, 0, 1)[..., None]  # asfalto um pouco mais claro no meio
    im = Image.fromarray((np.array(ASFALTO) + g * 16).astype(np.uint8)).convert('RGB'); r = N * parte / 6 * .78; passo = N * parte / 3
    for i, c in enumerate(LUZES):
        cy = N / 2 + (i - 1) * passo; b = Image.new('L', (N, N), 0); ImageDraw.Draw(b).ellipse((N / 2 - r, cy - r, N / 2 + r, cy + r), fill=255)
        im.paste(Image.new('RGB', (N, N), c), mask=b.filter(ImageFilter.GaussianBlur(r * .55)).point(lambda v: v * .5)); im.paste(Image.new('RGB', (N, N), c), mask=b)  # clarão e a luz
    return im.resize((n, n), Image.LANCZOS)

if __name__ == '__main__':
    ttf, jogo = sys.argv[1], sys.argv[2]; fonte(ttf, f'{jogo}/fonts/archivo.woff2')
    for nome, n, p in (('icone-512', 512, .7), ('icone-192', 192, .7), ('icone-corte', 512, .52), ('icone-ios', 180, .66)): icone(n, p).save(f'{jogo}/img/{nome}.png')
    d, w, luz, cx = letreiro(ttf); print('viewBox="%d %d %d %d"' % cx); print('<path id="lw" d="%s"/>' % d); print(''.join('<circle class="l%d" cx="%d" cy="%d" r="%d"/>' % (i + 1, a, b, r) for i, (a, b, r) in enumerate(luz)))
