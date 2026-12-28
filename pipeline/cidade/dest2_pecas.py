from bairro_pecas import *
from q_joseeing import anda, bloco3, globo, cipreste
casas.telha, casas.cumeeira = telha, cumeeira
def rosto(p, w, y0, y1, c, F=(), z=0, mt='reboco'):
    with p.em(mv(0, 0, z)): par(p, w, y0, y1, c, F, mt)
def nome(p, s, x, y, h, z, c, larg):
    with perto(): texto(p, s, x, y, h, z, c, larg=larg, grosso=.012)
def tabua(p, x0, x1, y0, y1, z0, z1, c=0x8a6242, t=''): p.mat('madeira', c); p.cx(x0, x1, y0, y1, z0, z1, 0, t)
def mesa(p, x, z):
    def f():
        p.mat('liso', 0x8a6242); p.cx(-.75, .75, .7, .76, -.35, .35); [p.cx(-.75, .75, .42, .47, a - .14, a + .14) for a in (-.62, .62)]; p.mat('liso', 0x6b4a36); [p.cx(a - .05, a + .05, -.2, .7, -.66, .66, 0, 'cb') for a in (-.55, .55)]
    p.peca(('mesa',), x, 0, z, f); solido(p, x - .75, x + .75, z - .7, z + .7, -.3, .75)
def ripado(p, x0, x1, h=1.1, c=0xe4e2db): grade2(p, x0, x1, .1, h, c, 'e', -.06, dd=1); solido(p, x0, x1, -.12, 0, -.5, h)
