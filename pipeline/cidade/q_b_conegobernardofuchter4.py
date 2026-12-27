from bairro import *
from dest2_pecas import *
BR_, CZ_, PT_ = 0xe8e6e0, 0x9a9c9c, 0x232527
def lanchonete(p, l, c): # esquina à esquerda: varanda de madeira embaixo, terraço com pergolado e vidro na quina de cima
    W, D = c['w'], c['d']; h1, h2 = 3.5, 6.9; q = 6.; z1 = -6.
    Fa = [dict(k='W', ramo=2, x=1., y=.1, w=4.2, h=2.5, c=0x6b4a36, rc=CZ_), dict(k='P', x=6.4, y=.02, w=1.6, h=2.2, c=0x7a5238, rc=CZ_), dict(k='c', x=9.2, y=1., w=2., h=1.2, c=0xd4d6d6, rc=CZ_), dict(k='G', x=W - 4., y=.02, w=3., h=2.6, c=0xd4d6d4, pt=1, rc=CZ_)]
    caixa(p, (0, W, -D, 0, h1), BR_, dict(a=Fa, e=[dict(k='W', ramo=2, x=D - 5.4, y=.1, w=4.2, h=2.5, c=0x6b4a36, rc=CZ_)])); caixa(p, (q, W, -D, 0, h2), BR_, dict(a=[dict(k='c', x=x, y=h1 + 1.1, w=1.8, h=1.2, c=0xd4d6d6, rc=CZ_) for x in (2., W - q - 3.6)], e=[dict(k='X', x=D - 3.4, y=h1 + .1, w=1.8, h=2.1, c=PT_, rc=CZ_)], f=[dict(k='c', x=3., y=h1 + 1., w=1.6, h=1.1, r=2)]), y0=h1); caixa(p, (0, q, -D, z1, h2), BR_, dict(a=[dict(k='X', x=1.8, y=h1 + .1, w=2., h=2.1, c=PT_, rc=CZ_)]), y0=h1, faces='aef')
    p.mat('reboco', CZ_, 3); p.cx(-.05, W + .05, h1 - .12, h1 + .08, -D - .05, .05, 0, ''); p.mat('ladrilho', 0xa79f90); p.quad((0, h1 + .1, 0), (q, h1 + .1, 0), (q, h1 + .1, z1), (0, h1 + .1, z1)); solido(p, q, W, -D, 0, -1.5, h2 + .15); solido(p, 0, q, -D, z1, -1.5, h2 + .15); solido(p, 0, q, z1, 0, -1.5, h1 + .1)
    cobre(p, 'plat', q, W, -D, 0, h2, 'fibro', BR_, pl=1.1, forro=0, capa=CZ_); cobre(p, 'plat', 0, q, -D, z1, h2, 'fibro', BR_, pl=1.1, forro=0, capa=CZ_)
    def nerv(): p.mat('reboco', CZ_, 3); p.cx(-.05, .05, 0, 1.0, 0, .07, 0, 'tb')
    [p.peca(('nerv',), x, h2 + .02, z, nerv) for a, b, z in ((q + .3, W - .2, 0), (.3, q - .2, z1)) for x in np.arange(a, b, .62)]
    # terraço da quina: vidro e pergolado preto
    vi = lambda a, b, y, z=0: grade2(p, a, b, y, y + 1.05, PT_, 'w', z, 2., dd=1); vi(.05, q, h1 + .1, -.05); solido(p, 0, q, -.12, 0, h1, h1 + 1.1)
    with p.lado('e', 0, W, -D, 0): vi(D + z1, D - .05, h1 + .1, -.05); solido(p, D + z1, D, -.12, 0, h1, h1 + 1.1)
    p.mat('liso', PT_); [p.cx(x - .07, x + .07, h1 + .1, h1 + 2.75, z - .07, z + .07, 0, 'b') for x in (.12, q - .15) for z in (-.15, z1 / 2)]; [p.cx(0, q, h1 + 2.7, h1 + 2.86, z - .05, z + .05) for z in (-.15, z1 / 2, z1 + .06)]; [p.cx(x - .03, x + .03, h1 + 2.86, h1 + 3.0, z1, .1) for x in np.arange(.12, q, .72)]
    # varanda de madeira com cobertura de telha cinza
    b, V = 2.5, W - 4.4; tabua(p, -.1, V, p.low, .04, 0, b, 0x9a7350, 'tb'); [tabua(p, x - .07, x + .07, 0, 2.55, b - .17, b - .03, 0x6b4a36, 'b') for x in np.linspace(.05, V - .1, 5)]; meia(p, -.1, V, 0, b, 2.55, .55, .15, *TEL['cinza'], BR_, -1, 0); tabua(p, -.1, V, 2.42, 2.56, b - .14, b - .06, 0x6b4a36)
    for a, e_ in ((2.2, 6.), (8.2, V - .1)): tabua(p, a, e_, .85, .93, b - .15, b - .05, 0x8a6242); [tabua(p, x - .03, x + .03, .04, .85, b - .13, b - .07, 0x8a6242, 'cb') for x in np.arange(a + .1, e_, .45)]; solido(p, a, e_, b - .16, b - .04, -.5, .93)
    [mesa(p, x, 1.25) for x in (3.6, 9.4, 11.6) if x < V - 1]
    p.mat('ladrilho', 0x9c4238); [p.cx(-.1, 2.1, p.low, -.0 - i * .16, b + i * .3 - .02, b + .3 + i * .3, 0, 'bt') for i in range(2)]
    p.mat('liso', 0xefede6); p.cx(6.3, 12.3, h1 + .28, h1 + .98, .0, .12, 0, 't'); nome(p, 'LANCHONETE', 9.3, h1 + .57, .3, .12, 0x26282a, 4.6); nome(p, 'PORÇÕES', 9.3, h1 + .34, .15, .12, 0x26282a, 1.6)
B = Bairro(__name__, ficha='conego_bernardo_fuchter', lim=(431, 572), semente=647, sem=['casa d28'], especiais={'e24': lanchonete})
TIRA, OBRAS = B.faz()
