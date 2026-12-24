"""Letreiro LUDGERO: Archivo 900 bem larga, com as três luzes do semáforo de pé no fim.
letreiro() devolve (d da palavra, largura da palavra, [(cx, cy, r) das luzes], caixa da arte). Unidades da fonte, y para baixo, linha de base em 0."""
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
KERN = {'LU': -46, 'UD': -22, 'DG': -30, 'GE': -22, 'ER': -20, 'RO': -40}
ALT = 688  # altura das maiúsculas
def letreiro(fonte, texto='LUDGERO'):
    f = instancer.instantiateVariableFont(TTFont(fonte), {'wght': 900, 'wdth': 125}); gs = f.getGlyphSet(); cm = f.getBestCmap(); x = 0; d = []
    for i, c in enumerate(texto):
        g = gs[cm[ord(c)]]; p = SVGPathPen(gs, ntos=lambda v: str(round(v))); g.draw(TransformPen(p, (1, 0, 0, -1, x - (74 if i == 0 else 0), 0))); d.append(p.getCommands()); x += g.width + KERN.get(texto[i:i + 2], 0) - (74 if i == 0 else 0)
    w = x - 45  # sem a folga da direita do O
    r = 92; vao = (ALT + 12 - 6 * r) / 2; cx = w + 58 + r; luz = [(cx, -ALT + r + i * (2 * r + vao), r) for i in range(3)]
    return ''.join(d), w, luz, (0, -ALT - 12, cx + r, ALT + 24)
if __name__ == '__main__':
    import sys; d, w, luz, cx = letreiro(sys.argv[1]); print(w, luz, cx, len(d))
