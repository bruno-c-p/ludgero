from bairro import *
from dest2_pecas import *
AM, AZ, RO, RE = 0xe6d68e, 0x2b4a8c, 0xd8aca6, 0x9c5f60
def coluna(p, x, z=.02, h=3.3): # coluna quadriculada de branco e rosa
    def f(): p.mat('reboco', 0xe6e2da, 3); p.cx(-.28, .28, 0, h, -.05, .16, 0, 'tb'); p.mat('reboco', RE, 3); [qd(p, -.28 + i * .28, i * .28, j * .275, j * .275 + .275, .172) for j in range(12) for i in range(2) if (i + j) % 2]
    p.peca(('colq',), x, 0, z, f)
def mercado(p, l, c): # térreo rosa e andar branco; a fachada de vidro olha para a rua transversal, à direita de quem vê da Cônego Fuchter
    W, D = c['w'], c['d']; n = 3; e = D / n; h1, h2 = 3.7, 7.1; wd = round(e - .9, 1)
    Fd = [dict(k='W', ramo=0, x=i * e + (e - wd) / 2, y=.1, w=wd, h=2.9, c=0xc9cccc, rc=0xe6e2da) for i in range(n)]; Fa = [dict(k='G', x=W * .36, y=.02, w=2.6, h=2.6, c=0xb9bcbc, pt=1, rc=RO), dict(k='A', x=W * .36 + 3.4, y=.02, w=.9, h=2.1, c=0xe4e4e0, rc=RO)] + [dict(k='b', x=x, y=2.2, w=1.6, h=.7, c=0xd4d6d6, rc=RO) for x in (W * .08, W * .2, W * .62, W * .74)]
    B_ = lambda L, m: [dict(k='b', x=(i + .5) * L / m - .8, y=5.6, w=1.6, h=.7, c=0xd4d6d6, rc=0xe6e2da) for i in range(m)]
    caixa(p, (0, W, -D, 0, h1), RO, dict(a=Fa, d=Fd), barra=(RE, .9)); caixa(p, (0, W, -D, 0, h2), 0xe8e5de, dict(a=B_(W, 7), f=[v | dict(r=2) for v in B_(W, 5)], d=[]), y0=h1); solido(p, 0, W, -D, 0, -1.5, h2 + chao_plat(.6))
    p.mat('reboco', RE, 3); p.cx(-.05, W + .05, h1 - .1, h1 + .1, -D - .05, .05, 0, ''); cobre(p, 'plat', 0, W, -D, 0, h2, 'fibro', 0xe8e5de, pl=.6, capa=RE, forro=0); caixadagua2(p, W * .3, h2 + .18, -D * .6, 1)
    toldo2(p, W * .36 - .2, 2.85, 4.8, 0x8a3a34)
    with p.lado('d', 0, W, -D, 0):
        [coluna(p, x) for x in (.35, e, 2 * e, D - .35)]; p.mat('reboco', 0xe6e2da, 3); p.cx(0, D, 3.35, 3.55, 0, 1.3, 0, 't'); p.mat('liso', AM); p.cx(.3, D - .3, 4.0, 5.5, 0, .14, 0, 't'); p.mat('liso', AZ); [p.cx(.3, D - .3, *y, .14, .16, 0, 't') for y in ((4.0, 4.1), (5.4, 5.5))]; nome(p, 'SUPERMERCADO MEDEIROS', D / 2, 4.78, .5, .14, AZ, D - 1.4); nome(p, 'Bom Atendimento e Qualidade', D / 2, 4.28, .28, .14, AZ, D - 5)
    p.mat('liso', AM); p.cx(W - 11.4, W - .3, 4.0, 5.2, 0, .14, 0, 't'); p.mat('liso', AZ); [p.cx(W - 11.4, W - .3, *y, .14, .16, 0, 't') for y in ((4.0, 4.1), (5.1, 5.2))]; nome(p, 'SUPERMERCADO', W - 5.85, 4.36, .56, .14, AZ, 9.4)
B = Bairro(__name__, ficha='conego_bernardo_fuchter', lim=(323, 431), semente=750, especiais={'d17': mercado})
TIRA, OBRAS = B.faz()
