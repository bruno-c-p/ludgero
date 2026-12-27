# Avenida Henrique Buss, lado oposto à praça, e o fundo do quarteirão até a Rua Padre Roher, pelo Street View de junho de 2025 e pela vista aérea.
# R corre pela Henrique Buss (s a partir da SC-108, o negativo = lado dos prédios); RO pela Padre Roher (lado 'e' = este quarteirão); AU pela Padre Auling (t = distância da Henrique Buss).
from casas import *
R = Rua((-14, -109), (-92, -26)); RO = Rua((-58, -145), (-135, -64)); q_ = lambda s, o: tuple(R.A + R.d * s + R.n * o); AU = Rua(q_(106.7, 0), q_(107.0, -50))
TIRA = [[-106.8, -73.3], [-101.4, -52.3]]
PR, BR, CX = 0x23262a, 0xe9e9e6, 0xd2d5d6
SERIF = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
def ribs(p, x0, x1, y0, y1, z, c, passo=.3): # chapa cinza de frisos em pé dos letreiros
    p.mat('liso', c); [p.cx(x, x + .03, y0 + .01, y1 - .01, z, z + .018, 0, 'tbc') for x in np.arange(x0 + passo, x1 - .05, passo)]
# ---------------- Padre Roher ----------------
def exata(p): # três pisos brancos: letreiro cinza com letras douradas, duas sacadas de balaústre, janelas de quadros à direita; anexo baixo nos fundos
    L, D = p.L, p.D; b = 0xe6e5e1; cz = 0x9aa0a6; F = -11.6; H = 11.1
    corpo(p, 0, L, F, 0, 4.7, b, [V_(.75, .12, 2.85, 2.85, n=3, pf=2, cq=0xc9ccca, ramo=2), V_(5.75, .3, 2.45, 2.7, n=2, cq=0x141517, ramo=3), V_(9.3, .04, 2.4, 2.9, n=2, pf=1, cq=0x141517, ramo=3)], [], [], [P_(3, .9, al=(1, 3)), J(6, 1.2, 1.4, 1.1, n=2, fino=1)], suj=.5)
    p.mat('concreto', 0xa19a90); p.cx(3.65, 4.75, -1.2, 3.1, 0, .07, .006, 't'); p.mat('borracha', 0x6c665e); [p.cx(3.66, 4.74, y, y + .012, .068, .072, 0, 'tb') for y in (.78, 1.56, 2.34)]
    p.mat('liso', 0xe4e4e2); p.cx(4.75, 5.62, -1.2, 3.1, 0, .05, .004, 't'); p.mat('borracha', 0xb9bab8); [p.cx(x, x + .01, 0, 3.1, .048, .053, 0, 't') for x in np.arange(4.9, 5.6, .14)]; p.mat('liso', 0x141517)
    for q in ((5.62, 5.75, .1, 3.1), (8.2, 8.33, .1, 3.1), (5.75, 8.2, 3.0, 3.1), (9.17, 9.3, 0, 3.1), (11.7, 11.83, 0, 3.1)): p.cx(*q, 0, .1, .005, 't')
    p.mat('liso', 0xdedfdd); p.cx(.0, .7, -1.2, 3.1, 0, .06, .004, 't')
    def barra(): p.mat('alu', 0xb9bdbb); p.cx(-.012, .012, .15, 2.95, 0, .02, 0, 'tbc')
    for x in np.arange(.95, 3.55, .15): p.peca(('barra',), x, 0, -.2, barra)
    p.mat('alu', 0xaeb6b4); p.cx(.78, 3.58, 1.15, 1.32, -.19, -.15, .004, 't')
    # letreiro
    p.mat('liso', 0xb4b8bd); p.cx(.08, 5.9, 3.12, 4.36, .05, .78, .01, 't'); p.mat('zinco', 0xe2e3e3); p.cx(.05, 5.93, 4.36, 4.4, .03, .8)
    texto(p, 'Exata', 3.05, 3.24, .74, .78, 0xb98532, fonte=SERIF, larg=4.4, e=.07); texto(p, 'RELOJOARIA E ÓTICA', 3.7, 4.12, .15, .78, 0xb98532, larg=2.9, e=.03)
    p.mat('liso', 0xa9aeb3); p.cx(1.3, 2.75, 2.62, 3.08, .5, .56, .004); texto(p, 'Exata', 2.02, 2.76, .2, .56, 0x5e4a3a, fonte=SERIF, larg=.95, e=.012)
    p.mat('liso', cz); p.cx(6.0, 7.85, 3.05, 4.5, .05, .92, .01, 't'); ribs(p, 6.0, 7.85, 3.05, 4.5, .92, 0x90969c); p.mat('liso', cz); p.cx(7.85, L - .02, 3.1, 4.36, .05, .72, .01, 't'); ribs(p, 7.85, L, 3.1, 4.36, .72, 0x90969c)
    p.mat('liso', 0xc2a45a); t = np.linspace(0, 2 * math.pi, 15); p.tubo([(10.6 + .16 * math.cos(a), 3.75 + .33 * math.sin(a), .745) for a in t], .012, 5) # emblema oval vazado
    p.mat('liso', 0xe3e3df); p.cx(9.0, L - .6, 2.98, 3.08, .0, .95, .006, 't'); p.mat('liso', 0xc4562c); p.cx(12.35, 12.75, .3, 2.75, 0, .05, 0, 't')
    # sacadas
    q = [J(.9, .02, 2.2, 2.2, n=2, cq=BR, ps=0, fino=1), J(5.2, .02, 2.6, 2.2, n=3, cq=BR, ps=0, fino=1), dict(t='i', x=9.85, y=.95, w=2.25, h=1.4, n=3, mh=2, mv=1, cq=0xdfe1df)]
    with p.em(mv(0, 4.7, 0)): parede(p, 0, L, 0, H - 4.7, b, [{**v, 'y': v['y'] + k} for v in q for k in (.35, 3.45)], base=0, suj=.6)
    for s in 'de':
        with p.lado(s, z0=F): parede(p, 0, -F, 4.7, H, 0xdcdbd6, [J(6.5, y, 1.2, 1.0, n=2, fino=1) for y in (6.1, 9.2)] if s == 'e' else [], base=0)
    with p.lado('f', z0=F): parede(p, 0, L, 4.7, H, 0xd6d4cd, [J(x, y, 1.5, 1.1, n=2, fino=1) for x in (1.4, 5.2, 9.6) for y in (6.1, 9.2)], base=0, suj=1.2)
    def bal(): p.mat('reboco', 0xe9e8e4); p.tubo([(0, 0, 0), (0, .19, 0), (0, .38, 0), (0, .58, 0)], [.045, .062, .028, .048], 5)
    for y in (4.98, 8.08):
        p.mat('reboco', b); p.perfil([(.0, y - .34), (.82, y - .34), (.82, y - .2), (.92, y - .16), (.92, y - .02), (1.0, y + .02), (1.0, y + .08), (.0, y + .08)], -.02, 9.35); p.cx(-.02, 9.35, y + .72, y + .83, .82, .99, .012)
        for x in np.linspace(.0, 9.15, 4): p.cx(x, x + .18, y + .08, y + .74, .81, .99, .006, 'bc')
        for x in np.arange(.32, 9.1, .23):
            if min(abs(x - k - .09) for k in np.linspace(.0, 9.15, 4)) > .13: p.peca(('bal',), x, y + .1, .9, bal)
        for x in (.09, 9.24):
            for z in (.2, .42, .64): p.peca(('bal',), x, y + .1, z, bal)
            p.mat('reboco', b); p.cx(x - .08, x + .08, y + .72, y + .83, 0, .82, 0, 't')
    p.mat('reboco', b); p.perfil([(0, H - .2), (.55, H - .2), (.6, H - .12), (1.02, H - .1), (1.02, H + .1), (0, H + .1)], -.02, 9.35); platibanda(p, 0, L, F, 0, H - .05, .55, b); caixadagua(p, 9.4, H, -8.4); suporte(p, 12.8, 7.2); split(p, 8.55, 8.35, 0, 1, 1)
    # anexo dos fundos, parede crua de bloco e telha de fibrocimento
    with p.em(mv(0, 0, 0)):
        for s in 'def':
            with p.lado(s, z0=-D, z1=F if s != 'f' else 0): parede(p, 0, L if s == 'f' else D + F, p.low, 3.5, 0xbfb8ab, [dict(t='r', x=1.6, y=.02, w=3.0, h=2.5, pc=0x8e9498), J(6.6, 1.6, 1.4, .8, n=2, fino=1), J(9.8, 1.6, 1.4, .8, n=2, fino=1)] if s == 'f' else [], mat='casca')
    telha(p, (L + .3, 3.45, -D - .5), (-.3, 3.45, -D - .5), (-.3, 4.5, F), (L + .3, 4.5, F), 0x8f8d88, 'fibro'); [p.quad(*q) for q in (((L, 3.4, -D), (L, 3.4, F), (L, 4.45, F), (L, 3.5, -D)), ((0, 3.4, F), (0, 3.4, -D), (0, 3.5, -D), (0, 4.45, F)))]
    solido(p, 0, L, F, 0, -1, H); solido(p, 0, L, -D, F, -1, 4)
def rosa(p): # quatro pisos rosados da esquina com a Padre Auling: loja verde, faixa baixa de basculantes, sacadas embutidas em cima, beiral cor de vinho
    L, D = p.L, p.D; c = 0xdfcec6; vn = 0x5e2c26; vd = 0x9ab783; md = 0x4a3a35; H = 11.0
    vs = [V_(.95, .12, 1.0, 2.85, n=1, cq=0xd8c23e, ramo=2), V_(2.7, .55, 3.0, 2.35, n=2, cq=0xe7e8e4, ramo=2), V_(6.5, .55, 2.6, 2.35, n=2, cq=0xe7e8e4, ramo=2), dict(t='o', x=10.9, y=.02, w=2.0, h=2.85, d=1.6, fc=0x6e675f, vs=[P_(11.35, 1.0, 2.2, pc=md, al=(1, 3))]), V_(13.6, .12, 3.6, 2.85, n=3, pf=2, cq=PR, ramo=0)]
    parede(p, 0, 10.35, p.low, 3.25, vd, vs[:3], suj=.5); parede(p, 10.35, L, p.low, 3.25, 0xcfc2b8, vs[3:], suj=.5)
    with p.lado('d'): parede(p, 0, D, p.low, 3.25, 0x45484b, [V_(.7, .5, 2.9, 2.35, n=2, cq=PR, ramo=0), V_(4.0, .5, 2.3, 2.35, n=2, cq=PR, ramo=0), P_(6.6, 1.0, 2.2, pc=md, al=(1, 3))], suj=.3); p.mat('reboco', 0x45484b, 5); p.cx(0, D, 3.05, 3.25, 0, .8, 0, 't') # Padre Auling: térreo grafite de duas vitrines e marquise lisa
    for q in 'ef':
        with p.lado(q): parede(p, 0, D if q == 'e' else L, p.low, 3.25, c, [])
    p.mat('liso', 0xc65f2e); p.cx(.02, .5, .02, 3.0, 0, .06, .004, 't'); p.mat('liso', 0x3b3f7a); p.cx(.5, .9, .02, 3.0, 0, .06, .004, 't'); p.mat('reboco', c); p.cx(10.35, L + .05, 3.0, 3.3, -.0, .1, .006, 't')
    p.mat('liso', 0xe6ebea) # cartazes da loja, sem os dizeres (ilegíveis)
    for x0, x1 in ((2.95, 4.05), (4.3, 5.4), (6.75, 7.75), (7.95, 8.85)): p.mat('liso', 0xe3e9e8); p.cx(x0, x1, .75, 2.7, -.27, -.262, 0, 'tedcb'); p.mat('liso', 0x3d8a86); p.cx(x0 + .12, x1 - .12, 2.2, 2.42, -.262, -.258, 0, 'tedcb'); p.mat('liso', 0x9fb6b4); [p.cx(x0 + .15, x1 - .2, y, y + .04, -.262, -.258, 0, 'tedcb') for y in (1.2, 1.4, 1.6, 1.8)]
    def andares(w, fl, sj=.7): parede(p, 0, w, 3.25, H, c, fl, base=0, suj=sj)
    cq = 0x7f8b90; pj = 0xd3b8aa
    v = [dict(t='l', x=x, y=3.72, w=.95, h=.5, cq=0x8a776c) for x in (4.6, 8.0, 11.4, 14.6)] + [J(.5, 5.2, 1.7, 1.7, n=2, cq=cq, fino=1, grade=0xcfc9c2), J(3.6, 5.45, 2.0, 1.3, n=3, cq=cq, fino=1), J(7.9, 5.45, 1.6, 1.3, n=2, cq=cq, fino=1), J(11.7, 5.45, 1.9, 1.3, n=3, cq=cq, fino=1), J(15.2, 5.45, 1.6, 1.3, n=2, cq=cq, fino=1),
         dict(t='o', x=.45, y=7.95, w=2.1, h=1.75, d=1.3, fc=0xd9b59c, piso=0xb8a798, vs=[J(.7, 7.97, 1.5, 1.68, n=2, cq=cq, ps=0, fino=1)]), J(3.4, 8.2, 2.0, 1.35, n=3, cq=cq, fino=1), dict(t='o', x=6.7, y=7.95, w=3.4, h=1.75, d=1.3, fc=0xd9b59c, piso=0xb8a798, vs=[J(7.1, 7.97, 1.8, 1.68, n=2, cq=cq, ps=0, fino=1)]), J(11.4, 8.2, 2.1, 1.35, n=3, cq=cq, fino=1), J(14.9, 8.2, 1.9, 1.35, n=3, cq=cq, fino=1)]
    andares(L, v)
    with p.lado('d'): andares(D, [J(x, y, 1.5, 1.3, n=2, cq=cq, fino=1) for x in (1.4, 6.0) for y in (5.45, 8.2)], 1.)
    with p.lado('e'): andares(D, [], 1.)
    with p.lado('f'): andares(L, [J(x, y, 1.3, 1.1, n=2, cq=cq, fino=1) for x in (2, 6.4, 10.6, 14.6) for y in (5.45, 8.2)], 1.2)
    p.mat('reboco', vn); p.perfil([(0, 4.5), (.05, 4.5), (.09, 4.54), (.09, 4.62), (0, 4.64)], -.02, L + .02); p.mat('reboco', 0xd7bdb0); [p.cx(0, L, y, y + .025, 0, .012, 0, 't') for y in (7.62,)]
    p.mat('zinco', 0x55585a); p.tubo([(.06, 3.4, .07), (.06, H - .1, .07)], .045, 7)
    duas_aguas(p, 0, L, -D, 0, H, 1.3, .42, 0x86837e, 'fibro', c, 0, vn)
    for x, y in ((1.35, 4.62), (1.2, 7.15), (6.35, 5.7), (10.4, 5.0), (14.1, 5.9), (14.15, 4.66)): split(p, x, y, 0, 1, 1)
    suporte(p, 13.0, 7.3); medidor(p, 13.05, 1.1, 0, 1); solido(p, 0, L, -D, 0, -1, H)
def lojinha(p): # vão entre os dois prédios grandes (a aérea mostra telhado de barro): loja de dois pisos simples
    L, D = p.L, p.D; c = 0xd9d3c4; corpo(p, 0, L, -D, 0, 6.2, c, [dict(t='r', x=.45, y=.02, w=2.5, h=2.6, pc=0xb7bbbb), V_(3.4, .1, 1.9, 2.5, n=2, pf=1, cq=0x8e9294, ramo=1), J(.8, 4.1, 1.5, 1.2, n=2, cq=CX, fino=1), J(3.4, 4.1, 1.5, 1.2, n=2, cq=CX, fino=1)], [], [], [J(1, 1.2, 1.3, 1.1, n=2, fino=1), J(1, 4.1, 1.3, 1.1, n=2, fino=1), J(3.4, 4.1, 1.3, 1.1, n=2, fino=1), P_(3.6, al=(1, 3))])
    p.mat('reboco', 0xc9c2b2); p.cx(-.0, L, 2.85, 3.0, 0, .75, .01, 't'); p.mat('reboco', 0xb9b09c); p.cx(0, L, 3.0, 3.1, 0, .04, .004, 't'); duas_aguas(p, 0, L, -D, 0, 6.2, 1.5, .3, 0x8a766b, parede_=c, frente=1, bf=.45); solido(p, 0, L, -D, 0, -1, 6.2)
def calcada_roher(p): tapete(p, 0, p.L, -.9, .1, 'ladrilho', 0xa29d94, .19, 3)
# ---------------- Padre Auling ----------------
def cinza(p): # prédio cinza-claro da Auling: empena lisa para a avenida, volume mais baixo na frente dela, torre da escada; x=0 do lado da Roher
    L, D = p.L, p.D; g = 0xcfd1d0; k = 0xb9bdbf; m = L - 5.2; H = 12.1; h = 6.3; al = 0x3b4247
    corpo(p, 0, m, -D, 0, 3.6, g, [V_(.5, .06, 3.1, 2.9, n=3, pf=2, cq=PR, ramo=2), V_(4.2, .06, 3.1, 2.9, n=3, cq=PR, ramo=0), dict(t='o', x=7.9, y=.02, w=1.9, h=2.9, d=1.5, fc=0xa7abad, vs=[P_(8.3, 1.1, 2.3, pc=0x3d4347, al=(1, 3))]), ], [], [], [], suj=.5)
    with p.em(I4): parede(p, 0, m, 3.6, H, g, [J(x, y, 2.5, 1.45, n=3, cq=al, fino=1) for y in (4.7, 7.55, 10.2) for x in (.7, 4.0)] + [J(7.8, y, 1.9, 1.45, n=2, cq=al, fino=1) for y in (4.7, 7.55, 10.2)], base=0, suj=.6)
    with p.lado('d', x1=m): parede(p, 0, D, 3.6, H, 0xc6c8c7, [J(9.4, y, .8, .7, n=1, cq=al, fino=1) for y in (7.9, 10.6)], base=0, suj=.9)
    with p.lado('e'): parede(p, 0, D, 3.6, H, 0xc6c8c7, [], base=0)
    with p.lado('f', x1=m): parede(p, 0, m, 3.6, H, 0xc6c8c7, [J(x, y, 1.6, 1.2, n=2, cq=al, fino=1) for x in (1.2, 4.6, 8) for y in (4.7, 7.55, 10.2)], base=0)
    p.mat('reboco', 0xe3e4e2); p.cx(-.02, m + .02, H - .2, H + .55, -.05, .75, .012, ''); platibanda(p, 0, m, -D, 0, H - .06, .6, g); p.mat('reboco', 0xe3e4e2); p.cx(-.02, L, 3.18, 3.5, 0, .95, .012, 't')
    p.mat('liso', k); [p.cx(x, x + .28, 3.5, H - .2, 0, .32, .01, 'tb') for x in (3.45, 7.2)]
    p.mat('reboco', 0xe4e5e2); p.cx(4.3, 10.7, H, H + 3.1, -5.9, -3.3, .01, 'b'); p.mat('zinco', 0xb4b7b7); p.cx(4.2, 10.8, H + 3.1, H + 3.16, -6.0, -3.2) # volume alto que aparece na aérea e acima da empena na captura
    p.mat('reboco', 0xc9cbca); p.cx(.4, 3.4, H, H + 1.5, -D + .3, -D + 2.6, .01, 'b'); p.mat('zinco', 0xaeb2b3); p.cx(.3, 3.5, H + 1.5, H + 1.56, -D + .2, -D + 2.7)
    with p.em(mv(m, 0, 0)):
        w = L - m; corpo(p, 0, w, -D + 1.2, -.25, h, 0xc9cbca, [dict(t='r', x=.6, y=.02, w=3.6, h=2.8, pc=0xa9aeb0, passo=.16), J(.9, 4.1, 3.0, 1.3, n=4, cq=al, fino=1)], [J(11.4, 4.3, .9, .7, n=1, cq=al, fino=1)], [], [J(1.6, 1.3, 1.6, 1.1, n=2, cq=al, fino=1), J(1.6, 4.2, 1.6, 1.1, n=2, cq=al, fino=1)], suj=.8); platibanda(p, 0, w, -D + 1.2, -.25, h - .06, .35, 0xc9cbca)
    split(p, 6.75, 6.6, 0, 1, 1); split(p, 10.1, 6.6, 0, 1, 1)
    with p.lado('d', x1=L): split(p, 13.2, 3.2, 0, 1, 1); split(p, 11.9, 3.2, 0, 1, 1)
    with p.lado('d', x1=m): suporte(p, .5, 9.2)
    medidor(p, L - .75, 1.1, -.25, 1); solido(p, 0, m, -D, 0, -1, H); solido(p, m, L, -D + 1.2, -.25, -1, h)
def baixinha(p): # sorveteria térrea de telhado pardo, entre o prédio cinza e o rosado
    L, D = p.L, p.D; c = 0xe2d8c6; corpo(p, 0, L, -D, 0, 3.7, c, [V_(.5, .06, 3.4, 2.6, n=3, pf=2, cq=0xe1e2df, ramo=1), V_(4.4, .8, 1.7, 1.8, n=2, cq=0xe1e2df, ramo=1)], [], [], [J(2, 1.4, 1.4, 1, n=2, fino=1)]); p.mat('liso', 0xb9b4a8); p.cx(.1, L - .1, 2.85, 3.62, 0, .14, .008, 't'); p.mat('liso', 0xe9e4e0); p.cx(1.1, L - 1.1, 3.1, 3.36, .14, .15, 0, 't'); telha(p, (-.0, 3.75, .5), (L, 3.75, .5), (L, 4.5, -D), (0, 4.5, -D), 0xa39484, 'fibro'); p.mat('reboco', c); [p.quad(*q) for q in (((L, 3.6, 0), (L, 3.6, -D), (L, 4.45, -D), (L, 3.78, 0)), ((0, 3.6, -D), (0, 3.6, 0), (0, 3.78, 0), (0, 4.45, -D)))]; p.quad((L, 3.6, -D), (0, 3.6, -D), (0, 4.45, -D), (L, 4.45, -D)); solido(p, 0, L, -D, 0, -1, 4)
def calcada_auling(p): tapete(p, 0, p.L, -1.0, .55, 'ladrilho', 0xa8a196, .19, 3)
# ---------------- pátio de chão batido da avenida ----------------
def patio(p): # estacionamento de terra clara, x=0 na Padre Auling
    L, D = p.L, p.D; tr = 0xb09a78; tapete(p, 0, L, -D, 0, 'caiado', tr, .06, 3, 7)
    for a, b, z0, z1, c in ((6, 12.4, -6.2, -3.4, 0xa99371), (13.5, 21, -4.6, -2.6, 0xb6a07e), (18.6, 24.4, -7.6, -5.8, 0xa99371), (8.2, 9.8, -5, -2, 0xb5a07d)): # rastros de pneu e manchas
        t = np.linspace(0, 2 * math.pi, 27); r = np.random.default_rng(int(a * 7)); k = r.uniform(.6, 1.15, 27); k[-1] = k[0]; P = np.stack([(a + b) / 2 + (b - a) / 2 * k * np.cos(t), 0 * t + .072, (z0 + z1) / 2 - (z1 - z0) / 2 * k * np.sin(t)], 1); p.mat('caiado', c, 3); V = np.concatenate([[[(a + b) / 2, .072, (z0 + z1) / 2]], P]); p._p(V, [(0, 1, 0)] * len(V), V[:, [0, 2]], [(0, i, i + 1) for i in range(1, 27)])
def guia(p): # meio-fio baixo de concreto que separa a calçada do pátio, com duas entradas
    L = p.L; p.mat('concreto', 0xb4ada0)
    for a, b in ((0, 7.2), (12.6, 19.4), (24.0, L)):
        n = max(1, round((b - a) / 1.0)); w = (b - a) / n
        for i in range(n): p.peca(('gu', round(w, 2)), a + i * w, 0, 0, lambda: (p.mat('concreto', 0xb4ada0), p.cx(.008, w - .008, -.3, .17, -.13, 0, .012, 'b')))
def entulho(p): # monte de terra e restos de obra encostado no anexo, como na aérea
    r = np.random.default_rng(4); n, m = 13, 5; t = np.linspace(0, 2 * math.pi, n); k = r.uniform(.8, 1.15, (n, m)); k[-1] = k[0]; A = np.array([[(2.4 + math.cos(b) * 2.3 * (1 - q) * k[i, j], .05 + .85 * q ** .8 * k[i, j] ** .5, -1.3 - math.sin(b) * 1.2 * (1 - q) * k[i, j]) for j, q in enumerate(np.linspace(0, .97, m))] for i, b in enumerate(t)]); p.mat('caiado', 0xa58e6c, 5); p.fita(A, t, np.linspace(0, 1.4, m), lisoj=1)
    for i in range(16): x, z, a = float(r.uniform(.2, 5.6)), float(r.uniform(-2.4, .5)), float(r.uniform(.07, .17)); p.mat('concreto', [0x9b958a, 0xa9745a, 0x8b857a][i % 3]); p.cx(x, x + a * 1.7, -.02, .05 + a, z, z + a * 1.2, .02, 'b')
    p.mat('madeira', 0x8a7458); [p.cx(5.4 + i * .14, 5.52 + i * .14, .05, .1 + .05 * (i % 2), -2.6, .2) for i in range(4)]
def verde(p): # copas fechadas ao lado da loja de móveis; x=0 do lado do pátio
    tapete(p, 0, p.L, -p.D, 0, 'grama', 0xffffff, .05, 3)
    for t, x, z, s in (('figueira', 2.9, -5.2, .5), ('mata2', 1.7, -9.6, .62), ('mata2', 5.2, -10.6, .55), ('ligustro', .9, -2.6, .7), ('ligustro', 4.6, -13.6, .8), ('bana', 7.2, -12.6, .8)): planta(p, t, x, z, s, 1)
    canteiro(p, .3, 4.6, -1.6, -.6, 5, 9); canteiro(p, .4, 1.4, -13, -5, 3, 5)
P = RO.poe
P('lojinha', 'e', 65.0, 70.75, 7.7, 13, lojinha); P('exata', 'e', 70.9, 84.0, 7.6, 25.6, exata); P('rosa', 'e', 84.1, 102.3, 7.6, 9.2, rosa); P('calcada roher', 'e', 64.9, 102.4, 7.5, 1, calcada_roher, cola=1)
P = AU.poe
P('cinza', 'd', 17.0, 33.4, 0, 16.2, cinza); P('baixinha', 'd', 33.6, 39.9, .1, 14.5, baixinha); P('calcada auling', 'd', 16.9, 49.4, 0, 1, calcada_auling, cola=1)
P = R.poe
P('patio', 'd', 81.3, 107.0, 8.4, 8.4, patio, cola=1); P('patio fundo', 'd', 81.3, 90.2, 16.8, 6.4, lambda p: tapete(p, 0, p.L, -p.D, 0, 'caiado', 0xb09a78, .06, 3, 7), cola=1); P('guia', 'd', 75.4, 106.4, 8.4, 1, guia, cola=1); P('entulho', 'd', 80.4, 87.0, 20.2, 3, entulho, cola=1); P('verde', 'd', 75.2, 81.5, 8.6, 14.6, verde, cola=1)
OBRAS = R.obras + RO.obras + AU.obras
