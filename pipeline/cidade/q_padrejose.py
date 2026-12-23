# SC-108 na Rua Padre José, da Rua Padre Roher (s=0) até a Rua Jorge Lacerda, pelo Street View de junho de 2025 e pela aérea.
# As frentes não seguem a pista: cada obra tem o seu par de pontos no mundo (a = esquerda de quem olha, b = direita). L sai dos pontos.
from leve import *
TIRA = [[49.7, -214.5], [56.7, -226.5], [71, -232.9], [85.6, -279.7], [31, -270.4], [19.5, -254.9], [145.9, -308.7], [119.2, -296.6], [103.4, -292], [103.1, -283], [137.6, -295.5], [146.1, -232.1], [90.3, -252.6]]
J = lambda x, y, w, h, **k: dict(t='j', x=x, y=y, w=w, h=h, **({'cq': 0xd4d6d6} | k)); OBRAS = []; AZ, AM, VM = 0x1d3f86, 0xe3a92c, 0xb8302c
def P(nome, a, b, D, fn, **k): OBRAS.append(dict(nome=nome, a=list(a), b=list(b), L=round(math.dist(a, b), 3), D=D, fn=fn, **k))
def loc(a, b): # mundo -> coordenadas da obra
    a, b = np.array(a, float), np.array(b, float); d = nz(b - a); f = np.array([-d[1], d[0]]); return lambda q: (float((np.array(q) - a) @ d), float((np.array(q) - a) @ f))
def poli(p, Q, z=0): F = orelhas(Q); p._p([(x, y, z) for x, y in Q], [(0, 0, 1)] * len(Q), Q, F)
def tampa(p, Q, y, mt, c, cima=1): # laje ou piso de contorno qualquer em planta [(x, z)]
    p.mat(mt, c); F = orelhas([(x, -z) for x, z in Q]); F = [f if cima > 0 else f[::-1] for f in F]; p._p([(x, y, z) for x, z in Q], [(0, cima, 0)] * len(Q), [(x, -z) for x, z in Q], F)
def lado_(p, a, b): return p.em(mv(a[0], 0, a[1], math.atan2(-(b[1] - a[1]), b[0] - a[0])))
def prisma(p, Q, y0, y1, c, vs={}, mat='reboco', suj=.5, teto=0x8f8d88): # paredes por um contorno, da frente para a direita e para trás
    for i, (a, b) in enumerate(zip(Q, Q[1:] + Q[:1])):
        with lado_(p, a, b): parede(p, 0, math.dist(a, b), y0, y1, c, vs.get(i, ()), mat=mat, suj=suj)
    if teto is not None: tampa(p, Q, y1 - .35, 'concreto', teto)
def patio(nome, F, C, cor, mt='ladrilho', y=(.19, .185), passo=2.6, faixa=None): # chão entre a fachada (F) e o fundo da calçada (C), pontos do mundo
    a, b = F[0], F[-1]; t = loc(a, b); A, B = [np.array([t(q) for q in l]) for l in (F, C)]
    def fn(p):
        n = max(2, round(p.L / passo)); m = max(1, math.ceil(float(np.max(np.linalg.norm(A[[0, -1]] - B[[0, -1]], axis=1))) / passo)); u = np.linspace(0, 1, n + 1); g = lambda M: np.stack([np.interp(u, np.linspace(0, 1, len(M)), M[:, k]) for k in (0, 1)], 1); X, Y = g(A), g(B)
        def malha(c, m0, m1, dy, k):
            p.mat(mt, c); V = [(*(X[i] + (Y[i] - X[i]) * v), v) for i in range(n + 1) for v in np.linspace(m0, m1, k + 1)]; F_ = [f for i in range(n) for j in range(k) for q in [i * (k + 1) + j] for f in ((q, q + 1, q + k + 2), (q, q + k + 2, q + k + 1))]; u_, v_, w_ = (np.array(V[i])[[0, 1]] for i in F_[0]); F_ = F_ if (v_ - u_)[1] * (w_ - u_)[0] - (v_ - u_)[0] * (w_ - u_)[1] > 0 else [f[::-1] for f in F_]; p._p([(x, y[0] + (y[1] - y[0]) * v + dy, z) for x, z, v in V], [(0, 1, 0)] * len(V), [(x, -z) for x, z, _ in V], F_)
        malha(cor, 0, 1, 0, m)
        if faixa: malha(faixa[2], faixa[0], faixa[1], .012, 1)
    P(nome, a, b, 1, fn, cola=1)
def ilha(nome, Q, fn=None, guia=0xd9d7cf, y=.27): # canteiro gramado do posto com guia caiada; Q em volta, a partir da ponta leste, pela frente
    a, b = Q[0], Q[1]; t = loc(a, b)
    def f(p):
        W = []; q = [t(v) for v in Q]
        for u, v in zip(q, q[1:] + q[:1]): n = max(1, round(math.dist(u, v) / 2.2)); W += [(u[0] + (v[0] - u[0]) * i / n, u[1] + (v[1] - u[1]) * i / n) for i in range(n)]
        s = sum(m[0] * -n[1] + n[0] * m[1] for m, n in zip(W, W[1:] + W[:1])); W = W if s > 0 else W[::-1]; tampa(p, W, y - .01, 'grama', 0xffffff); p.mat('concreto', guia)
        for u, v in zip(W, W[1:] + W[:1]):
            with lado_(p, u, v): l = math.dist(u, v); p.cx(-.02, l + .02, -.2, y, -.09, .05, 0, 'b')
        if fn: fn(p, t)
    P(nome, a, b, 1, f, cola=1)
def vaso(p, x, z, c=0xb5562c, h=.75, pl='hortensia'): # vaso alto de barro com planta
    p.peca(('vas', c, h), x, 0, z, lambda: (p.mat('liso', c), p.tubo([(0, 0, 0), (0, h * .5, 0), (0, h, 0)], [.14, .2, .23], 9), p.mat('grama', 0x5a4a38), p.tubo([(0, h - .02, 0), (0, h, 0)], .19, 8))); planta(p, pl, x, z, .55)
def cartaz(p, x0, x1, y0, y1, z, nx, ny, cs, borda=0x20242a): # vidro coberto de cartazes: grade de folhas coloridas, sem texto
    fx(p, borda, x0, x1, y0, y1, z, z + .03, t='tb'); w, h = (x1 - x0) / nx, (y1 - y0) / ny
    for i in range(nx):
        for j in range(ny): p.mat('liso', cs[(i + j * 3) % len(cs)]); a, b = x0 + i * w + .05, y0 + j * h + .05; p.quad((a, b, z + .04), (a + w - .1, b, z + .04), (a + w - .1, b + h - .1, z + .04), (a, b + h - .1, z + .04))
def ripas(p, x0, x1, y0, y1, z, passo, c): p.mat('liso', c); [p.cx(x, x + .03, y0, y1, z, z + .02, 0, 'tb') for x in np.arange(x0 + passo, x1 - .02, passo)]
# ---------- lado da Padre Roher ----------
def becker(p): # loja escura: duas alas de testeira cinza-chumbo e pórtico mais alto no meio, tudo vidro embaixo
    L, D = p.L, p.D; k, g, e = 0x2b2c30, 0x4b4b51, 0x1f2023; a, b = L * .397, L * .682; v = lambda x0, x1, **q: V_(x0, .12, x1 - x0, 2.72, n=q.pop('n', 2), cq=PR, ramo=q.pop('ramo', 1), d=.35, **q)
    corpo(p, 0, L, -D, 0, 6.0, k, [v(L * .035, L * .2), v(L * .228, L * .385), v(a + .45, b - .45, n=4, pf=2, ramo=2), v(b + .2, L * .82), v(L * .845, L * .975, n=2)] + [J(x0, 2.9, x1 - x0, .75, n=n, cq=PR, ps=0, d=.35) for x0, x1, n in ((L * .035, L * .2, 2), (L * .228, L * .385, 2), (a + .45, b - .45, 4), (b + .2, L * .82, 2), (L * .845, L * .975, 2))], suj=.2)
    for x0, x1 in ((0, a), (b, L)): fx(p, g, x0, x1, 3.75, 6.0, 0, .38, mt='zinco', t=''); fx(p, e, x0, x1, 3.62, 3.75, 0, .42); ripas(p, x0, x1, 3.75, 6.0, .38, 1.9, 0x3b3b40)
    for x0, x1 in ((a, a + .42), (b - .42, b)): fx(p, k, x0, x1, 0, 3.75, 0, .95)
    fx(p, k, a, b, 3.75, 6.95, -.4, .95, t=''); fx(p, 0x3a3a3e, a - .03, b + .03, 6.95, 7.0, -.4, .99)
    for x in (L * .213, L * .832): fx(p, 0xd9d8d4, x - .1, x + .12, .1, 3.6, 0, .06)
    x0 = a + .55
    for i, (s, q) in enumerate((('BE', 2), ('CK', 0), ('ER', 2))):
        y = 6.05 - i * .78
        for j, c in enumerate(s): texto(p, c, x0 + .22 + (j + (1 if q == 0 else 0)) * .72, y, .5, .96, 0xe4e4e2)
        fx(p, 0xa87350, x0 + .06 + q * .72, x0 + .34 + q * .72, y + .1, y + .38, .95, 1.0)
    for i, s in enumerate(('HOME DECOR', '& MÓVEIS', 'SOB MEDIDA')): texto(p, s, b - 2.35, 5.3 - i * .3, .16, .96, 0xe4e4e2, meio=0)
    p.mat('madeira', 0x7c5040); p.cx(-.1, L + .1, -.7, .1, 0, 1.5, 0, 'b'); [vaso(p, x, 1.15) for x in (L * .045, L * .375, L * .715, L * .96)]; laje(p, 0, L, -D, 0, 5.6, 0x8f8d88); platibanda(p, 0, L, -D, 0, 5.55, .45, 0x6a6a6c); solido(p, 0, L, -D, 0, -1, 6); [solido(p, x, x + .42, 0, .95, -1, 4) for x in (a, b - .42)]
def execute(p): # galpão de esquina: testeira azul alta em toda a frente, vitrines entre pilares de concreto
    L, D = p.L, p.D; c = 0xdcdad3; n = 5; w = L / n
    corpo(p, 0, L, -D, -1.1, 6.3, c, [V_(i * w + .28, .08, w - .5, 2.75, n=3, pf=1 if i == 2 else 0, cq=PR, ramo=[1, 0, 1, 0, 1][i]) for i in range(n)], lados([J(k, 2.2, 1.8, .9, n=2) for k in (4, 9, 13.5)]), [], suj=.5)
    p.mat('concreto', 0xb0aca3); [p.cx(max(0, x - .18), min(L, x + .18), -1, 2.95, -.35, 0, 0, 't') for x in np.linspace(0, L, n + 1)]
    fx(p, AZ, -.02, L + .02, 2.95, 6.7, -1.1, .1, mt='zinco', t='t'); fx(p, 0x16306a, -.04, L + .04, 6.7, 6.76, -1.1, .14); fx(p, c, -.03, 0, -1, 2.95, -1.1, 0); fx(p, 0xe9e8e4, 0, L, 2.86, 2.95, -1.1, .08)
    x = L * .47; texto(p, 'E', x - 2.75, 4.0, 1.65, .12, 0xf2d21f, larg=1.15, grosso=.03, e=.08); texto(p, 'XECUTE', x + .75, 4.0, 1.2, .12, 0xf2d21f, larg=5.4, grosso=.03, e=.08); texto(p, 'AUTOMAÇÃO E FERRAGENS', x + .75, 5.38, .27, .12, 0xf0efea, larg=5.3); fx(p, 0xf2d21f, x - 2.6, x + 3.4, 3.72, 3.78, .1, .115)
    telha(p, (0, 6.35, -1.2), (L, 6.35, -1.2), (L, 6.75, -D), (0, 6.75, -D), 0x9a9a98, 'fibro'); laje(p, 0, L, -1.1, 0, .06, 0x9a958b); solido(p, 0, L, -D, -1.1, -1, 6.6); [solido(p, max(0, x - .18), min(L, x + .18), -.35, 0, -1, 3) for x in np.linspace(0, L, n + 1)]
# ---------- lado da XV ----------
CP = ((51.5, -239.4), (42.0, -232.6))  # pontas da marquise amarela
def pontao(p): # loja de roupas: marquise amarela em cunha com treliça, vitrines, faixa de fotos em cima e telhado de duas águas atrás
    L, D = p.L, p.D; am = 0xe8c860; t = loc(O_PON[0], O_PON[1]); (x0, z0), (x1, z1) = t(CP[0]), t(CP[1]); b = 0xe2e1dc
    v = [V_(.35, .08, 3.6, 2.35, n=3, pf=1, cq=0x9a9b98, ramo=1), V_(4.4, .35, L * .5 - 1.75, 2.1, n=3, cq=0xc9cac6, ramo=0), V_(L * .5 + 3.0, .35, L * .5 - 3.4, 2.1, n=3, cq=0xc9cac6, ramo=0)]
    corpo(p, 0, L, -D, 0, 5.2, b, v, lados([J(k, 2.8, 1.6, .7, n=2) for k in (6, 13, 20)]), [P_(D - 5, 1.0, 2.2, pc=0x8b8f93)], suj=.5); duas_aguas(p, 0, L, -D, 0, 5.2, 1.9, .3, 0x857a72, 'fibro', 0x8b7a72, 1, 0x6a5c56)
    fx(p, am, 0, L, .02, .33, 0, .05); cs = [0x355a8c, 0xc9b49a, 0x7a4a3c, 0xd98a92, 0x2b3f66, 0xb7c3cc, 0x6b4a72, 0xd8c7a8]; n = 14
    for i in range(n): fx(p, cs[i * 5 % 8], L * i / n + .02, L * (i + 1) / n - .02, 2.55, 3.25, 0, .06)
    fx(p, 0xe8c860, .15, .36, .3, 2.5, 0, .05); Q = [(x0, z0), (x1, z1), (x1 + .1, 0), (x0 - .1, 0)]; tampa(p, Q, 3.5, 'reboco', 0xd9d6cc, -1); tampa(p, Q, 5.55, 'zinco', 0x9fa2a3)
    for i, (a, c) in enumerate(((Q[0], Q[1]), (Q[1], Q[2]), (Q[3], Q[0]))):
        with lado_(p, a, c):
            W = math.dist(a, c); fx(p, am, 0, W, 3.42, 5.6, -.12, 0, mt='reboco'); fx(p, 0xb5722e, -.02, W + .02, 5.6, 5.66, -.14, .03)
            if i == 0: texto(p, 'CAMA - MESA - BANHO', 2.5, 4.05, .42, .01, VM, larg=4.2); texto(p, 'PONTÃO', W * .56, 4.62, .7, .02, VM, larg=3.2, grosso=.03); texto(p, 'DAS FÁBRICAS', W * .56, 3.98, .42, .01, AZ, larg=3.2, grosso=.02); texto(p, 'Confecções em geral', W - 1.75, 3.85, .32, .01, AZ, larg=2.9, deita=.2)
    p.mat('zinco', 0x8a8d8f) # treliça aparente debaixo da marquise
    for x in (x1 * .55 + x0 * .45, x1 - .5):
        zf = z0 + (z1 - z0) * (x - x0) / (x1 - x0) - .15
        if zf > 1: p.tubo([(x, 3.38, 0), (x, 3.38, zf)], .03, 5); p.tubo([(x, 2.85, 0), (x, 3.3, zf)], .03, 5); [p.tubo([(x, 2.85 + .45 * k / 3, zf * k / 3), (x, 3.38, zf * (k + .5) / 3)], .02, 4) for k in range(3)]
    solido(p, 0, L, -D, 0, -1, 5.2)
def outdoor(p): # painel de propaganda sobre poste preto, visto dos dois lados; o anúncio não dá para ler
    p.mat('liso', 0x1d1e20); p.tubo([(0, -.6, 0), (0, 6.2, 0)], .2, 12); fx(p, 0x9a958a, -.5, .5, -.4, .35, -.5, .5, mt='concreto')
    with p.em(mv(0, 0, 0, -.55)):
        p.mat('liso', 0x26282a); [p.tubo([(-2.6, y, z), (2.6, y, z)], .05, 5) for y in (6.1, 8.5) for z in (-.25, .25)]; [p.tubo([(x, 6.0, -.25), (x, 8.7, .25)], .03, 4) for x in (-2.4, -.8, .8, 2.4)]
        for s in (0, math.pi):
            with p.em(mv(0, 0, 0, s)): fx(p, 0xd99a3a, -2.7, 2.7, 5.9, 8.7, .3, .36); recado(p, -2.1, 1.7, 7.4, 8.3, .365, 0x3a2a22, 2); recado(p, -2.1, .6, 6.3, 6.9, .365, 0xf0e8d8, 1); [p.tubo([(x, 8.7, .36), (x, 9.0, .9)], .02, 4) for x in (-1.9, 0, 1.9)]
    solido(p, -.25, .25, -.25, .25, -1, 6)
def lanche(p): # lanchonete aberta: telhado grande de quatro águas quase na mão, pilares de tijolinho e de madeira, bancos corridos e geladeiras
    L, D = p.L, p.D; te = 0x6f6764; tj = 0xb99a7c; md = 0x7d4a30; y = 2.75; F = 7.2; tapete(p, 0, L, -F, -.1, 'ladrilho', 0xa49a8e, .1, 5); p.mat('concreto', 0x9d978c); p.cx(-.05, L + .05, -.9, .1, -F, -.1, 0, 'bc')
    corpo(p, .3, L - .3, -D + 1, -F, y, tj, [P_(1.2, 1.6, 2.2, pc=0x3a2f2b), dict(t='o', x=4.4, y=1.0, w=4.0, h=1.25, d=.8, fc=0x3c3530), P_(L - 4.4, .9, 2.1, pc=0xd9d5ca)], lados([J(1.5, 1.1, 1.2, .9, n=2)]), lados([J(1.5, 1.1, 1.2, .9, n=2)]), mat='tijolo', suj=.3)
    quatro_aguas(p, .6, L - .6, -D + 1, -.6, y + .05, 2.5, .6, te, 'fibro', 0x7a5a44); fx(p, 0x5f4030, .2, L - .2, y - .32, y - .1, -.45, -.25, mt='madeira')
    for i, x in enumerate(np.linspace(.45, L - .45, 5)): m = 'tijolo' if i in (0, 3, 4) else 'madeira'; fx(p, tj if m == 'tijolo' else 0x9a6a44, x - .16, x + .16, 0, y - .1, -.5, -.2, mt=m); solido(p, x - .16, x + .16, -.5, -.2, -1, y)
    for x in (.45, L - .45): fx(p, tj, x - .16, x + .16, 0, y - .1, -F / 2 - .15, -F / 2 + .15, mt='tijolo'); fx(p, 0x5f4030, x - .08, x + .08, y - .32, y - .1, -F, -.3, mt='madeira')
    def mesa(): p.mat('madeira', md); p.cx(-1.1, 1.1, .82, .88, -.4, .4); [p.cx(-1.1, 1.1, .5, .55, z - .14, z + .14) for z in (-.75, .75)]; [p.cx(x - .05, x + .05, .1, .82, -.7, .7, 0, 'b') for x in (-.85, .85)]
    for x, z in ((2.2, -1.7), (5.2, -1.7), (8.2, -1.7), (2.2, -4.2), (5.2, -4.2), (8.2, -4.2)): p.peca(('mesa',), x, 0, z, mesa); solido(p, x - 1.1, x + 1.1, z - .85, z + .85, -1, .9)
    for i, c in enumerate((VM, VM, 0x24479a, VM)): x = L - 3.6 + i * .78; fx(p, c, x, x + .7, .1, 1.95, -.95 - (.5 if i > 1 else 0), -.3 - (.5 if i > 1 else 0)); fx(p, 0xe6e2da, x + .08, x + .62, 1.6, 1.85, -.3 - (.5 if i > 1 else 0), -.29 - (.5 if i > 1 else 0))
    solido(p, L - 3.6, L - .5, -1.5, -.3, -1, 2)
    for i in range(5): fx(p, [0x2c6b45, 0xd8b63a, 0x2c6b45, 0xd8b63a, 0x2a4f96][i], .8 + i * 1.75, 2.35 + i * 1.75, y - .72, y - .34, -.36, -.34)
    solido(p, 0, L, -D + 1, -F, -1, 3)
def anexolanche(p): # puxado de telha marrom atrás da lanchonete (só a aérea mostra)
    L, D = p.L, p.D; c = 0xcdbfa6; corpo(p, 0, L, -D, 0, 2.5, c, [], [P_(1.4, .9), J(3.2, 1.1, 1.2, .9, n=2, fino=1)], []); telha(p, (-.3, 3.1, .1), (L + .3, 3.1, .1), (L + .3, 2.5, -D - .4), (-.3, 2.5, -D - .4), 0x84746a) if 0 else duas_aguas(p, 0, L, -D, 0, 2.5, 1.1, .35, 0x877268, parede_=c); solido(p, 0, L, -D, 0, -1, 2.6)
def fundocinza(p): # casa de fundos de telha escura (sem referência de fachada)
    L, D = p.L, p.D; c = 0xcfcabd; corpo(p, 0, L, -D, 0, 2.8, c, [J(1.3, 1, 1.4, 1.1, n=2, fino=1), P_(4.3)], lados([J(2.4, 1, 1.4, 1.1, n=2)]), lados([J(2.4, 1, 1.4, 1.1, n=2)])); duas_aguas(p, 0, L, -D, 0, 2.8, 1.3, .5, 0x6f6a66, 'fibro', c, 0); solido(p, 0, L, -D, 0, -1, 2.9)
# ---------- quarteirão da farmácia ----------
def gold(p): # lanchonete térrea da esquina: caixa de placas cinza-claras, vidro preto adesivado e porta de vidro à direita
    L, D = p.L, p.D; c = 0xd4d5d5; w = L * .575; Q = [(0, 0), (L, 0), (L, -8.3), (0, -5.0)]
    prisma(p, Q, p.low, 3.1, c, {0: [dict(t='h', x=.35, y=.95, w=w - .35, h=1.85, d=.1), V_(w + .3, .05, 2.6, 2.75, n=2, pf=1, cq=0xc9cbcb, ramo=2)], 3: [J(.8, 1.1, 1.6, 1.3, n=2, cq=PR, fino=1)]}, teto=None)
    p.mat('liso', 0x141416); p.quad((.35, .95, -.09), (w, .95, -.09), (w, 2.8, -.09), (.35, 2.8, -.09)); p.mat('liso', 0xc9a24a); p.disco(2.75, 1.95, -.08, .78, 26, .7); p.mat('liso', 0xe0bd62); [p.cx(2.75 + a * .17 - .13, 2.75 + a * .17 + .13, 2.12 + b_ * .15 - .11, 2.12 + b_ * .15 + .11, -.085, -.07, 0, 't') for a in (-1, 1) for b_ in (0, 2)]
    recado(p, 3.75, w - .35, 2.2, 2.6, -.085, 0xd9a83a, 2); recado(p, 3.95, w - .6, 1.4, 1.75, -.085, 0xd8d6cc, 2); r = np.random.default_rng(3)
    for i in range(20): a = i < 15; x = .45 + float(r.uniform(0, .85)) if a else w - .75 + float(r.uniform(0, .5)); y = 1.0 + float(r.uniform(0, 1.6)) if a else [1.05, 1.15, 1.9, 2.5, 2.55][i - 15]; fx(p, [0xa8322a, 0xc77a2e, 0x4d8a3a, 0xc9a24a, 0x7a2a22][i % 5], x, x + .19, y, y + .15, -.085, -.075)
    for a, b in zip(Q[-1:] + Q[:1], Q[:2]):
        with lado_(p, a, b): W = math.dist(a, b); fx(p, 0x2b2d30, 0, W + .06, 3.02, 3.1, -.1, .1); p.mat('alu', 0xb9bdc0); p.cx(-.06, W + .1, 3.1, 3.95, -.12, .1, 0, 't'); ripas(p, 0, W, 3.1, 3.95, .1, 1.55, 0x8b8f92)
    tampa(p, Q, 3.55, 'concreto', 0x5a5c5e); fx(p, 0xb9bab8, L - .75, L - .02, -.3, .95, 0, .85, mt='concreto'); [solido(p, L * i / 4, L * (i + 1) / 4, -5 - 3.3 * i / 4, 0, -1, 3.9) for i in range(4)]
def bege(p): # três pisos bege: térreo recuado, dois de cima salientes, beiral em ziguezague, faixas de vidro à direita e a torre clara da escada
    L, D = p.L, p.D; c, k = 0xcfc5b6, 0xb8ae9f; T = L - 2.45; g = 4.1; H = 10.3; z = .75
    corpo(p, 0, T, -D, 0, g, c, [V_(1.0, .06, 1.9, 2.9, n=2, pf=1, cq=0xd9dbda, ramo=2), J(5.0, .9, .7, 1.9, n=1, cq=PR), J(6.9, .75, 1.35, 2.0, n=2, cq=PR)], [], [], suj=.4)
    fx(p, 0x2f7fc0, 1.08, 1.9, .5, 2.2, -.24, -.23); fx(p, 0x24304a, 1.0, 2.9, 2.96, 3.35, 0, .05); recado(p, 1.2, 2.7, 3.02, 3.3, .055, 0xe9e9e6, 1); [fx(p, 0xe4e1da, x, x + .5, .55, 2.85, 0, .05) for x in (6.3, 8.35)]
    with p.em(mv(0, 0, 0)): corpo(p, 0, T, -D, z, H, c, [J(3.6, g + 1.0, .85, 1.1, n=1, cq=0xd9dbda), J(3.6, g + 4.1, .85, 1.1, n=1, cq=0xd9dbda), *[J(T - 3.3, y, 3.1, 1.55, n=2, cq=PR, ps=0) for y in (g + .85, g + 3.95)]], [], [J(q, y, w, 1.15, n=2, cq=PR) for y in (g + .9, g + 4.0) for q, w in ((1.2, 1.1), (5.0, 2.0))], y0=g, suj=.4)
    fx(p, 0xdcd9d2, T - 3.35, T - .15, g + .82, g + .88, z, z + .12); fx(p, 0xdcd9d2, T - 3.35, T - .15, g + 3.9, g + 3.98, z, z + .12); p.mat('reboco', k); p.quad((0, g, 0), (T, g, 0), (T, g, z), (0, g, z), None); tampa(p, [(0, z), (T, z), (T, 0), (0, 0)], g, 'reboco', k, -1)
    Z = [(-.05, 11.7), (T * .42, 10.3), (T * .62, 11.2), (T + .05, 10.1)]; p.mat('reboco', c); poli(p, [(0, H - .3), (T, H - .3)] + [(x, y) for x, y in Z[::-1]], z + .005); poli_ = [(x, y) for x, y in Z]
    for (xa, ya), (xb, yb) in zip(poli_, poli_[1:]): # testeira grossa do beiral seguindo o ziguezague
        p.mat('reboco', k); A = [(xa, ya - .05), (xb, yb - .05), (xb, yb + .3), (xa, ya + .3)]; poli(p, A, z + .5); p.quad((xa, ya - .05, z), (xb, yb - .05, z), (xb, yb - .05, z + .5), (xa, ya - .05, z + .5)); telha(p, (xa, ya + .3, z + .5), (xb, yb + .3, z + .5), (xb, 10.4, -D), (xa, 10.4, -D), 0x8d8a86, 'concreto')
    p.mat('reboco', c); [p._p([(x, H - .02, -D), (x, H - .02, z), (x, y + .3, z)], [(s, 0, 0)] * 3, [(-D, 0), (z, 0), (z, y - H)], [(0, 1, 2) if s < 0 else (0, 2, 1)]) for x, y, s in ((0, 11.7, -1), (T, 10.1, 1))]
    t = 0xc3c4c2; corpo(p, T, L, -5.5, .35, 11.3, t, [P_(.75, 1.05, 2.35, pc=0x3a3f44), J(1.55, 9.6, .65, .55, n=1, cq=PR)], [J(3, 9.4, .9, .6, n=1, cq=PR)], [], suj=.4); fx(p, 0xe6e6e3, T + .2, T + .7, 0, 2.95, .35, .8); fx(p, 0xe6e6e3, T + 1.85, L - .02, 0, 2.95, .35, .8); fx(p, 0xe6e6e3, T + .2, L - .02, 2.6, 2.95, .35, .8); ripas(p, T, L, 3, 11.3, .35, .8, 0xaeb0ae); [fx(p, 0xaeb0ae, T, L, y, y + .03, .35, .37) for y in np.arange(4, 11, 1.2)]; laje(p, T, L, -5.5, .35, 11.25); arandela(p, T + .3, 10.0, .35)
    for x in (.5, 3.4): fx(p, 0xe9e7e0, x, x + .5, 0, .42, .35, .85); planta(p, 'azaleia', x + .25, .6, .7)
    solido(p, 0, L, -D, .1, -1, 10)
def ala(p): # ala de dois pisos: laje grossa entre os andares, três panos de vidro espelhado em cima
    L, D = p.L, p.D; c, k = 0xd0c8bb, 0x8d857a; g = 3.75; H = 6.75
    corpo(p, 0, L, -D, 0, H, c, [J(3.6, .55, 1.9, 2.1, n=2, cq=PR), dict(t='h', x=7.2, y=.6, w=1.5, h=1.95, d=.06), J(7.9, g + 1.45, .75, .55, n=1, cq=0xd9dbda), J(9.2, g + 1.0, 1.35, 1.15, n=2, cq=PR)], [J(4, y, 1.4, 1.1, n=2, cq=PR, fino=1) for y in (1, g + 1)], [], suj=.4)
    fx(p, 0xe4e1da, 3.6, 5.5, 1.55, 1.68, -.12, .03); p.mat('liso', 0xb3b2ac); p.quad((7.2, .6, -.05), (8.7, .6, -.05), (8.7, 2.55, -.05), (7.2, 2.55, -.05)); r = np.random.default_rng(8); p.mat('liso', 0x85847e)
    for i in range(14): x, y, w = 7.3 + float(r.uniform(0, 1.0)), .75 + i * .125, float(r.uniform(.15, .4)); p.cx(x, x + w, y, y + .05, -.05, -.04, 0, 'tb')
    fx(p, k, -.02, L + .35, g - .15, g + .4, -.2, .75, mt='reboco', t=''); fx(p, 0xdad7cf, -.02, L + .5, H, H + .38, -D - .3, .95, mt='reboco', t=''); w = 6.4
    fx(p, c, 0, .2, g + .4, H, 0, .5, mt='reboco'); fx(p, c, w + .2, w + .4, g + .4, H, 0, .5, mt='reboco'); p.mat('vitrine', 0xffffff, 2, w, 2.3)
    for i in range(3):
        a = .2 + w * i / 3; q = w / 3
        for y, h, s in ((g + .4, 1.0, 9), (g + 1.45, 1.55, 11)): p.mat('vidro', 0xdfe9f2, 41 + (i * 3 + s) * 13 + .5, q, h); p.quad((a, y, .45), (a + q, y, .45), (a + q, y + h, .45), (a, y + h, .45), [(0, 0), (q, 0), (q, h), (0, h)])
        fx(p, PR, a - .03, a + .04, g + .4, H, .44, .5)
    fx(p, PR, .2, w + .2, g + 1.38, g + 1.46, .44, .5); fx(p, PR, .2, w + .2, H - .06, H, .44, .5); fx(p, PR, w + .15, w + .21, g + .4, H, .44, .5); laje(p, -.02, L + .5, -D - .3, .95, H + .385, 0x9b9a96); solido(p, 0, L, -D, 0, -1, 7); caixadagua(p, L * .6, H + .4, -D * .6)
def coberta(p): # cobertura preta de chapa entre a ala e a casa, com pórtico e letreiro dourado que não dá para ler
    L, D = p.L, p.D; k = 0x202225; tapete(p, 0, L, -D, .4, 'ladrilho', 0x8c8880, .06, 4.5)
    for x in (0, L - .32): fx(p, k, x, x + .32, 0, 3.0, -.4, 0); fx(p, 0x8b7443, x + .05, x + .27, .7, 2.2, 0, .02); recado(p, x + .08, x + .24, .9, 2.0, .025, 0x3a3226, 5); solido(p, x, x + .32, -.4, 0, -1, 3)
    fx(p, k, 0, L, 2.6, 3.7, -.35, .05, t=''); p.mat('liso', 0xc9a03e); p.disco(L / 2, 3.22, .06, .36, 18, .24); recado(p, L / 2 - .7, L / 2 + .7, 2.72, 2.98, .06, 0xc9a03e, 1); [fx(p, 0xc9a03e, x, x + .3, 3.0, 3.3, .05, .065) for x in (.35, L - .65)]
    telha(p, (0, 3.35, -.3), (L, 3.35, -.3), (L, 3.6, -D), (0, 3.6, -D), 0x6f7274, 'fibro'); fx(p, k, .02, .12, .9, 3.3, -D, -.4); fx(p, 0x9b9b97, -.02, .16, -.6, .9, -D, -.3, mt='concreto'); fx(p, 0x9b9b97, 0, L, -.6, 3.3, -D, -D + .15, mt='concreto'); solido(p, -.05, .16, -D, 0, -1, 3.3); solido(p, 0, L, -D, -D + .15, -1, 3.3)
def casacinza(p): # casinha de oitão cinza-azulada com painel marrom e janelinha recuada, telha de barro
    L, D = p.L, p.D; c, m = 0xb9bdc9, 0x6b4334; corpo(p, 0, L, -D, 0, 2.75, c, [dict(t='o', x=2.05, y=.45, w=1.55, h=1.95, d=.35, fc=c, vs=[J(2.15, .5, .95, 1.75, n=2, cq=0xe4e4e2, ps=0)]), dict(t='l', x=4.75, y=1.15, w=1.25, h=1.1, cq=0xe4e4e4)], lados([J(4, 1, 1.3, 1.1, n=2), J(9, 1, 1.3, 1.1, n=2)]), lados([J(D - 2.6, 1.2, 1.1, .9, n=1), J(4, 1.2, 1.1, .9, n=2)]), suj=.6)
    duas_aguas(p, 0, L, -D, 0, 2.75, 1.65, .5, 0x93776a, parede_=c, beira=0xdad8d2, bf=.7); p.mat('madeira', m); h = lambda x: 2.75 + 1.65 * x / (L / 2) - .08
    for i in range(7): x, X = .02 + i * .28, .02 + (i + 1) * .28 - .015; p._p([(x, 0, .05), (X, 0, .05), (X, h(X), .05), (x, h(x), .05)], [(0, 0, 1)] * 4, [(x, 0), (X, 0), (X, h(X)), (x, h(x))], [(0, 1, 2), (0, 2, 3)])
    with p.lado('e'): fx(p, m, D - 1.9, D + .05, 0, 2.6, 0, .05, mt='madeira')
    fx(p, 0xc9c4b8, 2.05, 6.4, -1, .06, 0, 1.4, mt='concreto'); solido(p, 0, L, -D, 0, -1, 3)
def balaustre(p, x0, x1, h=.95, c=0xd9d8d2): # muro baixo de elementos vazados brancos entre duas réguas
    n = max(1, round((x1 - x0) / 2.1)); w = (x1 - x0) / n
    def f(): fx(p, c, 0, w, -.5, .16, -.12, 0, mt='concreto'); fx(p, c, 0, w, h - .1, h, -.14, .02, mt='concreto'); fx(p, c, 0, .16, .16, h + .06, -.15, .03, mt='concreto'); m = 7; e = (w - .16) / m; [(p.mat('concreto', 0xd0cec6), p.tubo([(.16 + e * (i + .5), y, -.06) for y in (.16, .34, .52, h - .1)], [.05, .1, .045, .09], 6)) for i in range(m)]
    for i in range(n): p.peca(('bal', round(w, 3), h, c), x0 + i * w, 0, 0, f)
    fx(p, c, x1 - .16, x1, -.5, h + .06, -.15, .03, mt='concreto'); solido(p, x0, x1, -.15, 0, -1, h)
def frentecasa(p): # muro de balaústres brancos, placa vermelha e preta na ponta, quintal de asfalto e portãozinho
    L = p.L; q = 2.6; balaustre(p, q, L - 3.4); balaustre(p, L - 3.4, L); tapete(p, 0, 8.4, -2.2, -.2, 'concreto', 0xb0aa9d, .05); tapete(p, 0, 3, -.2, .3, 'concreto', 0xb0aa9d, .12); planta(p, 'ligustro', L - 1.0, -.9, .42); planta(p, 'azaleia', L - 2.2, -.9, 1.2); planta(p, 'azaleia', 3.4, -.8, .8); fx(p, 0x4a5157, 1.0, 1.7, 0, .95, -1.5, -.9)
    for x, r, c in ((.35, .5, VM), (1.95, -.35, 0x26292c)):
        with p.em(mv(x, 0, -.55, r)): fx(p, c, 0, 1.65, .45, 2.75, -.05, 0); [fx(p, 0x8a8d8e, a, a + .06, -.4, .5, -.05, 0) for a in (.1, 1.45)]; solido(p, 0, 1.65, -.1, .05, -1, 2.7)
def farmacia(p): # dois pisos claros: sacada corrida, platibanda saliente em degraus e o letreiro azul por cima da porta; caixa branca alta à esquerda
    L, D = p.L, p.D; c = 0xddd8cb; w_ = 0xe4e2db; g = 3.55; H = 7.6; X = L - 6.3
    corpo(p, 0, L, -D, 0, g, c, [V_(.35, .1, 3.5, 2.6, n=3, cq=0xc9cac6, ramo=2), dict(t='o', x=5.6, y=.02, w=3.3, h=2.75, d=1.1, fc=c, vs=[V_(5.9, .05, 2.7, 2.4, n=3, pf=1, cq=PR, ramo=0)])], lados([J(4, 1.2, 1.4, 1, n=2)]), [], suj=.5)
    cs = [0xb9bab6, 0xcfd0cc, 0xa3a5a2, 0xdadad6, 0x90938f]; r = np.random.default_rng(4)
    for i in range(11): x, y = .5 + float(r.uniform(0, 2.6)), .3 + float(r.uniform(0, 1.8)); fx(p, cs[i % 5], x, x + float(r.uniform(.3, .7)), y, y + float(r.uniform(.2, .5)), -.28, -.27) # painel impresso do vidro
    fx(p, w_, 4.3, 5.35, 0, g, 0, .28, mt='reboco'); fx(p, 0xb3262b, 5.62, 6.25, .05, 2.3, -.5, .05); fx(p, AZ, 8.2, 8.88, .05, 2.4, -.5, .05); fx(p, 0xe9e9e6, 5.7, 6.17, 1.5, 2.1, .05, .06); recado(p, 4.5, 5.15, 1.3, 2.3, .285, 0x5a6c8c, 3)
    corpo(p, 0, L, -D, -1.5, H, c, [J(2.4, g + 1.7, 2.4, .9, n=4, cq=PR), P_(.7, .9, 2.15, pc=0x4a3a30) | dict(y=g + .02), J(7.4, g + 1.2, 1.4, 1.0, n=2, cq=PR)], lados([J(4, g + 1.2, 1.4, 1, n=2)]), [], y0=g, suj=.4)
    fx(p, w_, 0, L, g - .35, g + 1.05, -.15, .55, mt='reboco', t=''); p.mat('concreto', 0xa9a59a); p.quad((0, g + .1, -.1), (L, g + .1, -.1), (L, g + .1, -1.5), (0, g + .1, -1.5)); fx(p, w_, 0, .2, g, H, -1.5, .4, mt='reboco')
    fx(p, w_, 0, X + .3, H - 1.1, H + .35, -1.5, .95, mt='reboco', t=''); fx(p, w_, X + .3, L + .15, H - 1.25, H + .05, -1.5, .6, mt='reboco', t=''); laje(p, 0, L, -D, -1.4, H - .3); platibanda(p, 0, L, -D, -1.4, H - .35, .5, c)
    fx(p, AZ, X, L + .1, g - .1, g + 1.75, .5, 1.05); fx(p, 0xe6e5df, X + .35, X + 1.75, g - .05, g + 1.7, 1.05, 1.09); p.mat('liso', 0xc9b978); p.disco(X + 1.05, g + .95, 1.1, .45, 16, .3); p.mat('liso', 0x7a8f5a); p.disco(X + 1.15, g + .8, 1.105, .2, 10); texto(p, 'FARMÁCIA & MANIPULAÇÃO', X + 4.05, g + .98, .33, 1.06, 0xe4c98a, larg=4.2, grosso=.01); texto(p, 'Santa Terezinha', X + 4.05, g + .35, .34, 1.06, 0xeceae2, larg=2.7)
    with p.lado('e'): # empena com a faixa azul e a porta de serviço
        fx(p, AZ, D - 7.2, D - .1, g - .15, g + .75, 0, .12); fx(p, 0xe8cf3a, D - 6.75, D - 6.6, g + .05, g + .6, .12, .14); fx(p, 0xe8cf3a, D - 6.95, D - 6.4, g + .25, g + .4, .12, .145); texto(p, 'FARMÁCIA SANTA TEREZINHA', D - 3.2, g + .1, .36, .125, 0xeceae2, larg=5.6); fx(p, 0xc4c6c4, D - 1.9, D - .15, 0, 2.7, 0, .05, mt='enrolar'); fx(p, 0x3a3d40, D - 2.3, D - 2.05, .5, 2.6, 0, .05)
    b = 0xe4e3de # caixa branca que avança para o quintal, com o vão aberto embaixo
    corpo(p, -4.5, 0, -14.5, -7, 7.3, b, [J(1.7, 5.2, 1.5, .85, n=3, cq=0x8d9092)], [], lados([J(3, 5.0, 1.2, .9, n=2)]), y0=g - .3, suj=.4); corpo(p, -4.5, -.0, -14.5, -9.4, g - .3, 0xb9b8b3, [J(2.2, 1.6, 1.1, .7, n=2, cq=PR)], suj=.4); fx(p, b, -4.5, -4.2, -1.5, g - .3, -9.4, -7, mt='reboco', t='c'); laje(p, -4.5, 0, -14.5, -7, 7.25); tampa(p, [(-4.5, -7), (0, -7), (0, -9.4), (-4.5, -9.4)], g - .3, 'reboco', 0xc9c8c2, -1); grade_(p, -4.1, -.1, 0, 1.1, 0xd9dadb, -6.9, .16)
    for x in (4.15, 5.45): vaso(p, x, .55, 0x4a4a48, .5, 'azaleia')
    solido(p, 0, L, -D, -.0, -1, H); solido(p, -4.5, 0, -14.5, -7, -1, 7)
def azulnova(p): # loja baixa: lateral branca com moldura azul-marinho e janela escura; frente de pedra cinza com vitrine e letreiro escuro
    L, D = p.L, p.D; c, n = 0xd6d4cd, 0x1f2f5c; pd = 0xb9b6ae
    corpo(p, 0, L, -D, 0, 4.1, c, [V_(.5, .75, 2.1, 1.95, n=2, cq=PR, ramo=1), V_(3.5, .05, 1.7, 2.65, n=2, pf=1, cq=PR, ramo=0)], lados([J(4, 1.4, 1.3, .9, n=2)]), [dict(t='h', x=D - 3.9, y=1.15, w=2.9, h=1.5, d=.12)], mat='reboco', suj=.3)
    [fx(p, pd, *q, 0, .06, mt='pedra') for q in ((0, .5, -1, 2.9), (2.6, 3.5, -1, 2.9), (5.2, L, -1, 2.9), (.5, 2.6, -1, .75))]; fx(p, 0xe4e2dc, .5, 2.6, 1.55, 1.68, -.2, .02)
    fx(p, 0xb9b6ad, -.02, L + .05, 2.9, 3.15, 0, .75, mt='concreto', t=''); fx(p, 0xd6d3ca, 0, L, 3.15, 4.15, .02, .12, mt='reboco'); fx(p, 0x2a3040, 2.0, L - .05, 3.3, 4.05, .12, .2); recado(p, 2.5, L - .5, 3.45, 3.9, .205, 0xc3c7cc, 2); split(p, L - .45, 2.0, .06)
    with p.lado('e'):
        fx(p, n, 0, .28, 0, 4.2, 0, .14); fx(p, n, D - .5, D + .02, 0, 4.2, 0, .14); fx(p, n, 0, D, 3.45, 4.2, 0, .14); p.mat('vitrine', 0xffffff, 4, 2.9, 1.5); p.quad((D - 3.9, 1.15, -.1), (D - 1, 1.15, -.1), (D - 1, 2.65, -.1), (D - 3.9, 2.65, -.1), [(0, 0), (2.9, 0), (2.9, 1.5), (0, 1.5)])
        for q in ((D - 4.0, D - .9, 1.03, 1.15), (D - 4.0, D - .9, 2.65, 2.77), (D - 4.0, D - 3.88, 1.03, 2.77), (D - 1.02, D - .9, 1.03, 2.77)): fx(p, n, *q, 0, .06)
        [fx(p, 0xc9ced6, D - 5.0 + i * 1.15, D - 4.45 + i * 1.15, 3.65, 3.98, .14, .15) for i in range(4)]; fx(p, 0x2b2d30, .75, 1.0, 2.35, 2.75, 0, .1); fx(p, 0x7a3a32, .28, D - .5, 0, .16, 0, .04)
    platibanda(p, 0, L, -D, 0, 3.75, .45, c); laje(p, 0, L, -D, 0, 3.8); solido(p, 0, L, -D, 0, -1, 4)
def bandeira(p): # bandeira de vento verde-limão e roxa e a floreira de concreto da entrada
    p.mat('liso', 0x9fc53a); k = [(0, .75), (.62, .75), (.68, 2.2), (.5, 3.0), (.12, 3.3), (0, 3.1)]; poli(p, k, .01); poli(p, [(-x, y) for x, y in k][::-1], .01) if 0 else None
    with p.em(mv(0, 0, 0, math.pi)): p.mat('liso', 0x9fc53a); poli(p, [(-x, y) for x, y in k][::-1], .01)
    fx(p, 0x4a3a78, 0, .62, .6, .8, -.02, .02); p.mat('liso', 0x2b2d2f); p.tubo([(0, 0, 0), (0, 3.25, 0)], .02, 5); p.cx(-.3, .3, 0, .08, -.3, .3); fx(p, 0x4a5530, .2, .42, 1.1, 2.6, .012, .02)
def quero(p): # loja de esquina verde-água de dois pisos: marquise marrom, vidros cobertos de cartazes, testeira amarela e verde
    L, D = p.L, p.D; v, t, m = 0x93cfb8, 0x3a9c8a, 0x5c3a34; g = 3.9; H = 7.3; xs = [0, 3.75, 7.15, 10.7, 13.5, L]
    corpo(p, 0, L, -D, 0, H, v, [], [J(k, y, 1.6, 1.1, n=2, cq=0xd9dbda, fino=1) for k in (4, 10, 16) for y in (1.2, g + 1.3)], [], suj=.4)
    with p.lado('e'): p.mat('reboco', 0xd3d3d0); p.quad((0, -1.7, .02), (D - .3, -1.7, .02), (D - .3, H, .02), (0, H, .02))
    fx(p, t, 0, L, 0, .55, 0, .06, mt='reboco'); fx(p, v, 0, L, 7.2, H, 0, .1)
    for x in xs[:-1]: fx(p, 0x86c4ab, max(0, x - .2) if x else 0, x + .25, 0, H, 0, .16, mt='reboco')
    O = [0x2b7a3c, 0xc7472e, 0x2b2d30, 0x3f9a4a, 0xd9722e]; cartaz(p, .55, 3.4, 0.7, 3.25, .01, 4, 4, O[:4]); cartaz(p, 4.1, 6.8, 0.7, 3.25, .01, 5, 4, [0xe3dfe0, 0xc9405a, 0xdadfe6, 0x5a7fb0]); cartaz(p, 7.5, 8.9, 0.7, 3.25, .01, 3, 4, [0xc9a23a, 0x2b2d30, 0x7a3a2a, 0x3f7a3f]); cartaz(p, 11.05, 13.2, 0.7, 3.25, .01, 4, 4, [0xd9722e, 0x3a3230, 0xb8923a, 0x8a4a3a])
    with p.em(mv(0, 0, .02)): vitrine_(p, dict(n=2, pf=1, cq=0xb9bbb9, ramo=1), 9.0, .06, 0, 1.45, 2.65)
    fx(p, 0xe0cf3a, 8.7, 10.5, 3.0, 3.42, .0, .1); fx(p, 0x2f3a3c, 14.4, 15.3, .9, 2.0, .0, .04); fx(p, m, -.1, L + .1, g, g + .75, 0, 1.25, t=''); ripas(p, -.1, L + .1, g, g + .75, 1.25, 1.36, 0x4d2f2a)
    cartaz(p, .5, 3.4, g + 1.5, g + 2.75, .01, 1, 1, [0xe3c65a], 0xd9b93a); recado(p, .75, 1.85, g + 1.8, g + 2.5, .06, 0x5a5a52, 3); recado(p, 2.0, 3.2, g + 1.8, g + 2.5, .06, 0xb8402c, 3); cartaz(p, 4.1, 6.8, g + 1.5, g + 2.75, .01, 2, 2, [0xc9402e, 0x3a4a78, 0x2b2d30]); cartaz(p, 7.5, 8.95, g + 1.5, g + 2.75, .01, 1, 1, [0x2b3346]); cartaz(p, 8.95, 10.4, g + 1.5, g + 2.75, .01, 1, 1, [0x8fae3a]); cartaz(p, 11.05, 13.2, g + 1.5, g + 2.75, .01, 2, 2, [0xc94a42, 0xa8322e]); cartaz(p, 13.9, 15.9, g + 1.5, g + 2.75, .01, 1, 1, [0xd0524a])
    am, vd = 0xdda62e, 0x1f7360; y = H + .1; p.mat('reboco', v); tampa(p, [(0, 1.2), (L, 1.2), (L, 0), (0, 0)], y, 'reboco', 0xb5d9ca, -1)
    fx(p, am, -.1, L * .37, y, y + 1.65, 0, 1.2, t=''); fx(p, am, L * .7, L + .1, y, y + 1.65, 0, 1.2, t=''); C = np.linspace(L * .37, L * .7, 9); q = [(x, y - .32 * math.sin(math.pi * i / 8)) for i, x in enumerate(C)] + [(L * .7, y + 1.75), (L * .37, y + 1.75)]; p.mat('liso', vd); poli(p, q, 1.3); fx(p, vd, L * .37, L * .7, y, y + 1.75, 0, 1.29); texto(p, 'QUERO-QUERO', L * .535, y + .55, .78, 1.31, 0xeceeea, larg=4.7, grosso=.03); fx(p, 0x5a5c50, -.14, L + .14, y + 1.65, y + 1.72, 0, 1.25)
    with p.lado('d'): fx(p, am, 0, 5, y, y + 1.65, 0, .1); fx(p, m, 0, 3, g, g + .75, 0, .1)
    telha(p, (0, H + .3, 0), (L * .5, H + 1.1, 0), (L * .5, H + 1.1, -D), (0, H + .3, -D), 0xb3b0a8, 'fibro'); telha(p, (L * .5, H + 1.1, 0), (L, H + .3, 0), (L, H + .3, -D), (L * .5, H + 1.1, -D), 0xaca9a1, 'fibro'); p.mat('reboco', 0xc9cac6); p._p([(L, H, -D), (0, H, -D), (0, H + .3, -D), (L / 2, H + 1.1, -D), (L, H + .3, -D)], [(0, 0, -1)] * 5, [(0, 0), (L, 0), (L, .3), (L / 2, 1.1), (0, .3)], [(0, 1, 2), (0, 2, 3), (0, 3, 4)])
    [(p.mat('reboco', v), p.cx(*q, 0, 'b')) for q in ((L - 4.4, L - .6, H, H + 3.0, -8, -4),)]; p.mat('reboco', 0xc9cac6); [p.cx(x, x + .04, H - .02, H + .34, -D, 0, 0, 'b') for x in (0, L - .04)]; solido(p, 0, L, -D, 0, -1, 9)
# ---------- posto ----------
def cobertura_posto(p): # cobertura amarela do posto sobre seis pilares, duas ilhas de bombas
    L, D = p.L, p.D; am = 0xdf9f34; fx(p, am, 0, L, 5.0, 5.95, -D, 0, t='bc'); fx(p, 0x274a9a, -.01, L + .01, 5.0, 5.16, -D - .01, .01, t='bc'); tampa(p, [(0, 0), (L, 0), (L, -D), (0, -D)], 5.02, 'liso', 0xe4e2da, -1); tampa(p, [(0, 0), (L, 0), (L, -D), (0, -D)], 5.8, 'zinco', 0xa9acad)
    for z in (-3.2, -D + 3.2):
        for x in (2.6, L / 2, L - 2.6): fx(p, 0xdcdad4, x - .2, x + .2, -.5, 5.0, z - .2, z + .2, t='bc'); fx(p, am, x - .21, x + .21, .2, 1.2, z - .21, z + .21, t='bc'); solido(p, x - .22, x + .22, z - .22, z + .22, -1, 5)
        fx(p, 0xc9c6bc, 1.6, L - 1.6, -.3, .16, z - .6, z + .6, mt='concreto')
        for x in (L * .3, L * .7):
            def bomba(): fx(p, 0xe4e3df, -.5, .5, .16, 1.75, -.3, .3, t='b'); fx(p, am, -.52, .52, 1.75, 2.15, -.32, .32, t='b'); [(fx(p, 0x24282c, -.32, .32, 1.15, 1.55, s * .3 - .01, s * .3 + .01), fx(p, 0x274a9a, -.5, .5, .2, .5, s * .3 - .012, s * .3 + .012)) for s in (-1, 1)]; p.mat('borracha', 0x1b1c1e); [p.tubo([(s * .5, 1.3, .1), (s * .72, .7, .12), (s * .56, .6, .1), (s * .52, 1.2, .16)], .02, 5) for s in (-1, 1)]
            p.peca(('bomba',), x, 0, z, bomba); solido(p, x - .55, x + .55, z - .35, z + .35, -1, 2)
        [embutida(p, x, 5.0, z + 1.3, .2) for x in (4, 8.6, 13.2)]
def lojaposto(p): # loja baixa do posto, branca, vidro na frente (o Street View só mostra a cobertura; frente discreta)
    L, D = p.L, p.D; b = 0xdfe0dd; corpo(p, 0, L, -D, 0, 3.9, b, [V_(1, .06, 5.4, 2.6, n=4, pf=2, cq=0xc9cbcb, ramo=2), P_(8, 1.0, 2.2, pc=0xcfd2d2), R_(10.4, 3.4, 3.0, pc=0xc9cccc)], lados([J(2, 1.6, 1.4, .8, n=2), J(6, 1.6, 1.4, .8, n=2)]), lados([J(3, 1.6, 1.4, .8, n=2)]), suj=.4); fx(p, 0xdf9f34, 0, L, 3.1, 3.85, 0, .1); fx(p, 0x274a9a, 0, L, 2.98, 3.1, 0, .11); platibanda(p, 0, L, -D, 0, 3.6, .5, b); laje(p, 0, L, -D, 0, 3.65); solido(p, 0, L, -D, 0, -1, 4)
def totem(p, t): # dentro do canteiro: totem do posto (amarelo em cima, azul embaixo, letra azul sem nome), moita redonda podada e arvoretas
    x, z = t((146.2, -269.8))
    with p.em(mv(x, 0, z, .12)): [fx(p, 0xdcdcd8, a, a + .16, -.3, 5.2, -.08, .08, t='b') for a in (-.62, .46)]; fx(p, 0xe0a236, -.72, .72, 6.0, 8.0, -.17, .17, t=''); fx(p, 0x2b4fa6, -.72, .72, 5.0, 6.0, -.17, .17, t=''); [fx(p, 0x2b4fa6, *q, -.18, .18) for q in ((-.15, .2, 6.35, 7.6), (-.3, .2, 7.3, 7.6), (-.3, .38, 6.35, 6.6))]; [fx(p, 0xdcdcd8, -.5, .5, y, y + .28, -.18, .18) for y in (5.2, 5.6)]; solido(p, -.7, .7, -.2, .2, -1, 8)
    x, z = t((140.4, -273.6)); bola(p, x, .75, z, .85, 0x46603a, 'grama', 12); [planta(p, *q) for q in (('ligustro', x + .7, z - 1.3, .3), ('ligustro', x - .5, z - 1.7, .36), ('ligustro', x + 2.4, z - 2.4, .28))]
    for q in ((150.5, -272.5), (149.4, -271.0), (143.6, -267.5)): a, b = t(q); planta(p, 'ligustro', a, b, .22)
def canto(p, t): # canteiro da esquina da XV: duas arvoretas e um arbusto baixo
    for q, s in (((94.6, -258.6), .34), ((96.8, -259.6), .28), ((89.6, -256.8), .18)): a, b = t(q); planta(p, 'ligustro', a, b, s, 1)
def ponta(p, t): a, b = t((113.4, -266.5)); planta(p, 'ligustro', a, b, .2)
# ---------- lugares ----------
O_PON = ((52.0, -237.3), (44.4, -229.3)); G, F_ = (110.0, -284.2), (116.2, -287.6)
P('becker', (18.8, -242.6), (34.5, -258.0), 15, becker); P('execute', (35.0, -258.3), (46.3, -270.7), 17, execute)
patio('patio becker', [(18.8, -242.6), (26.7, -250.3), (34.7, -258.1)], [(23.3, -238.1), (30.8, -246.0), (38.0, -254.5)], 0x8f8a80, 'ladrilho'); patio('patio execute', [(34.7, -258.1), (40.6, -264.5), (46.5, -270.9)], [(38.0, -254.5), (44.4, -261.1), (50.3, -267.2)], 0x9a9388, 'ladrilho')
P('pontao', *O_PON, 25, pontao); P('outdoor', (54.6, -239.6), (53.9, -238.9), 1, outdoor); patio('patio pontao', [O_PON[0], (48.2, -233.3), O_PON[1]], [(50.4, -239.0), (45.4, -236.1), (40.6, -233.2)], 0xbdb5a7, 'ladrilho', faixa=(.8, .95, 0xa8665a))
LA, LB = (67.7, -245.8), (57.7, -235.2); P('lanchonete', LA, LB, 13.5, lanche); P('anexo lanchonete', (76.4, -235.6), (69.4, -228.2), 6.5, anexolanche)
patio('patio lanchonete', [LA, (62.7, -240.5), LB], [(65.0, -248.2), (58.6, -244.6), (52.2, -240.8)], 0x8d8b84, 'concreto', (.1, .17)); P('fundo cinza', (50.6, -222.0), (43.6, -214.6), 7.5, fundocinza)
def xadrez(p): # quadros pintados do pátio da lanchonete, já gastos: amarelo e cinza-azulado (aérea)
    for i in range(6): tapete(p, i * 2.4, i * 2.4 + 2.3, -2.2, 0, 'concreto', [0xb3a878, 0x83888a][i % 2], .165, 2.4)
P('xadrez', (65.6, -247.2), (54.2, -237.8), 1, xadrez, cola=1)
P('gold', (75.1, -269.7), (83.6, -273.6), 7, gold); P('bege', (83.7, -274.6), (94.7, -278.4), 8.6, bege); P('ala', (94.9, -278.3), (102.9, -285.6), 12, ala); P('coberta', (105.0, -283.1), (108.8, -285.2), 9, coberta); P('casa cinza', G, F_, 13, casacinza)
P('frente casa', (109.7, -282.5), (124.4, -286.9), 2, frentecasa, cola=1); patio('quintal casa', [(112.0, -300.0), (118.0, -304.0)], [(116.6, -286.4), (125.2, -287.9)], 0x77756f, 'concreto', (.05, .05), 3.2)
FA, FB = (126.2, -288.5), (135.4, -292.9); P('farmacia', FA, FB, 15, farmacia); patio('patio farmacia', [FA, (130.8, -290.7), FB], [(126.6, -287.2), (130.3, -288.1), (134.4, -289.2)], 0x8b877e, 'ladrilho')
NA, NB = (143.0, -291.6), (147.6, -295.7); P('loja azul', NA, NB, 9.4, azulnova); P('bandeira', (140.0, -292.0), (140.6, -292.6), 1, bandeira); patio('entrada azul', [(131.0, -302.0), (136.6, -299.2)], [(134.6, -289.3), (142.8, -290.6)], 0xc3b79f, 'ladrilho', (.12, .185), 3); patio('patio azul', [NA, (145.3, -293.7), (151.6, -295.2)], [(142.8, -290.6), (147.0, -291.7), (151.6, -292.9)], 0x928d84, 'ladrilho')
QA, QB = (151.7, -295.2), (164.6, -305.0); P('quero-quero', QA, QB, 26, quero); patio('patio quero', [QA, (158.1, -300.1), QB], [(153.1, -293.2), (159.2, -297.0), (165.2, -304.2)], 0x8f887e, 'ladrilho', faixa=(.55, .8, 0xa8665a))
C1, C2 = (157.0, -250.0), (139.3, -246.6); P('cobertura do posto', C1, C2, 11.5, cobertura_posto); P('loja do posto', (158.4, -234.6), (143.9, -231.6), 10.5, lojaposto)
ilha('canteiro posto', [(152.5, -276.4), (138.6, -274.6), (137.7, -273.3), (138.6, -271.0), (142.8, -266.6), (152.5, -268.6)], totem); ilha('canteiro xv', [(99.4, -263.6), (92.0, -260.4), (84.4, -256.6), (84.0, -255.4), (86.4, -253.4), (97.6, -257.8), (100.0, -260.4)], canto); ilha('canteiro ponta', [(117.6, -269.6), (110.6, -267.4), (112.2, -264.0), (114.4, -265.2)], ponta)
patio('chao posto', [(101.0, -238.0), (136.0, -244.0), (168.0, -250.0)], [(104.0, -265.5), (134.0, -274.4), (166.0, -280.0)], 0x9a9184, 'concreto', (.1, .1), 2); patio('chao bombas', [(135.0, -230.6), (161.0, -235.6)], [(135.6, -243.8), (163.0, -249.0)], 0xa29d92, 'concreto', (.09, .09), 4)
