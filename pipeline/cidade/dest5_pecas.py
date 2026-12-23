# Peças dos lugares de destaque da Jacó H. Buss, Jacó Buss, Munster e Santos Dumont: escola, quadra coberta, delegacia, mercados.
from bairro_destaque import *
from q_joseeing import brinquedos
casas.telha, casas.cumeeira = telha, cumeeira # q_joseeing troca estas duas: voltam as do gerador
CRE, BGE, VTE = 0xe3d9bd, 0xa8977a, 0x3f7a52
def reta(A, B): # (s, o) da vista aérea -> mapa; o positivo = esquerda de quem vai de A para B
    A = np.array(A, float); d = nz(np.array(B, float) - A); n = np.array([d[1], -d[0]]); return lambda s, o: A + d * s + n * o
def nome(p, s, x, y, h, z, c, larg, g=.014):
    with perto(): texto(p, s, x, y, h, z, c, larg=larg, grosso=g)
def ribs(p, x0, x1, y0, y1, z, c): p.mat('enrolar', c, 0, 9, 9); q = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]; p.quad(*[(*t, z) for t in q], [(t[1], t[0]) for t in q]) # chapa ondulada em pé
def telav(p, x0, x1, mur=.35, h=2.1): # tela verde de postes verdes sobre mureta
    if mur: muro(p, x0, x1, mur, 0xaaa69b, sol=0)
    n, w, k = cabe(x1 - x0, 2.6)
    def f():
        p.mat('liso', VTE); p.cx(-.035, .035, -.3, h, -.035, .035, 0, 'b'); [regua(p, .035, 2.6, y - .018, y + .018) for y in (mur + .08, h - .03)]
        [fio(p, x, mur + .08, h, .006) for x in np.linspace(0, 2.6, 15)[1:-1]]; [regua(p, .035, 2.6, y - .006, y + .006) for y in np.linspace(mur + .08, h, 9)[1:-1]]
    [p.peca(('telav', mur, h), x0 + i * w, 0, -.07, lambda: dois(f), esp(k)) for i in range(n)]; solido(p, x0, x1, -.14, 0, -.8, h)
def bandeira(p, x, z, k): # mastro de 7 m; k = 0 Brasil, 1 Santa Catarina, 2 e 3 sem referência
    p.mat('zinco', 0xc4c7c8); p.tubo([(x, -.3, z), (x, 7, z)], [.055, .035], 6, 0, 1); a, b, u, v = x + .05, x + 1.55, 5.75, 6.85; m, n = (a + b) / 2, (u + v) / 2
    def pano(c, q, e): 
        for s in (1, -1): p.mat('liso', c); t = [(*i, z + s * (.009 + e * 7)) for i in q]; p.quad(*(t if s > 0 else [t[1], t[0], t[3], t[2]]))
    r = lambda a, b, u, v: [(a, u), (b, u), (b, v), (a, v)]; los = lambda d: [(a + d, n), (m, u + d * .8), (b - d, n), (m, v - d * .8)]
    if k == 0: pano(0x2f8a4a, r(a, b, u, v), 0); pano(0xe5c23a, los(.13), .003); pano(0x2b4c96, r(m - .2, m + .2, n - .2, n + .2), .006)
    elif k == 1: pano(0xe4e4e0, r(a, b, u, v), 0); pano(0xb23a34, r(a, b, u, u + .36), .003); pano(0xb23a34, r(a, b, v - .36, v), .003); pano(0x3f8f55, los(.3), .006)
    else: pano((0xe4e4e0, 0x3b66a5)[k - 2], r(a, b, u, v), 0); pano((0x3f8f55, 0xe4e4e0)[k - 2], r(a, b, n - .17, n + .17), .003)
    solido(p, x - .08, x + .08, z - .08, z + .08, -1, 6)
def banco5(p, x, z): # banco de cimento e ripa
    p.peca(('ban5',), x, 0, z, lambda: (p.mat('concreto', 0xa9a59b), [p.cx(a - .08, a + .08, -.2, .42, -.2, .2, 0, 'cb') for a in (-.6, .6)], p.mat('madeira', 0x7d5b41), p.cx(-.85, .85, .42, .48, -.23, .23))); solido(p, x - .85, x + .85, z - .23, z + .23, -.3, .48)
def coberto(p, x0, x1, z0, z1, h=2.9, c=0x8f979b, post=0xd9dad6): # passarela: chapa de duas quedas leves sobre postes de ferro
    m = (x0 + x1) / 2; k = max(2, round((z1 - z0) / 3) + 1)
    for z in np.linspace(z0 + .15, z1 - .15, k):
        for x in (x0 + .15, x1 - .15): p.mat('liso', post); p.cx(x - .045, x + .045, -.3, h, z - .045, z + .045, 0, 'bc'); solido(p, x - .06, x + .06, z - .06, z + .06, -1, h)
    for s in (0, 1):
        q = [(x0 - .2, h, z1), (m, h + .32, z1), (m, h + .32, z0), (x0 - .2, h, z0)] if not s else [(m, h + .32, z1), (x1 + .2, h, z1), (x1 + .2, h, z0), (m, h + .32, z0)]
        p.mat('fibro', c); p.quad(*q); p.mat('zinco', 0xb9bdbd); p.quad(*[(a, b - .05, d) for a, b, d in (q[1], q[0], q[3], q[2])])
    p.mat('liso', 0xe2e2dd); p.cx(x0 - .24, x1 + .24, h - .12, h + .02, z1, z1 + .05, 0, ''); [p.cx(x - .03, x + .03, h - .12, h + .02, z0, z1, 0, '') for x in (x0 - .2, x1 + .2)]
def viatura(p, x, z, r): # carro branco com laterais pretas e barra de luz; o emblema não aparece na ficha
    carro(p, x, z, r, 0xe4e4e0)
    def f():
        for s in (1, -1): p.mat('liso', 0x1f2123); t = [(-1.95, .42), (.5, .42), (.5, .93), (-1.7, .93)]; q = [(a, b, .812 * s) for a, b in t]; p.quad(*(q if s > 0 else [q[1], q[0], q[3], q[2]]))
        p.mat('liso', 0x2a2c30); p.cx(-.12, .12, 1.44, 1.5, -.55, .55); [(p.mat('liso', c), p.cx(-.1, .1, 1.5, 1.6, a, b)) for c, a, b in ((0xc03a32, -.52, -.05), (0x2f59b8, .05, .52))]
    p.peca(('viat',), x, .12, z, f, mv(0, 0, 0, r))
def vagas(p, x0, x1, z0, z1, n, incl=1.2, c=0xe2e1da, y=.135): # riscos das vagas em diagonal
    for x in np.linspace(x0, x1, n + 1): chao_(p, [(x - .06, z1), (x + .06, z1), (x + .06 + incl, z0), (x - .06 + incl, z0)], 'liso', c, y, 8)
