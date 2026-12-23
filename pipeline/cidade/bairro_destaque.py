# Peças dos lugares de destaque do bairro (ginásio, posto, campo, piscina): usadas nos q_b_*.py junto com bairro.py
from bairro_pecas import *
from bairro import mundo
from casas import tapete, planta, solido, quatro_aguas, duas_aguas, laje
VM, AMA, VDE = 0xb53a30, 0xd9b135, 0x48624f
def no_mapa(nome, a, b, D, fn, cola=0, **k): # obra por dois pontos do mapa: a = esquerda e b = direita de quem olha a frente
    return dict(nome=nome, a=[round(float(v), 3) for v in a], b=[round(float(v), 3) for v in b], L=math.dist(a, b), D=D, fn=fn, cola=cola, fonte='ficha', **k)
def no_chao(o): # dá à obra a altura do terreno, para o muro comprido quebrar onde o chão pede; no fim junta os sólidos
    a, b, f = np.array(o['a']), np.array(o['b']), o['fn']; u = (b - a) / o['L']; H = lambda x, z: mundo().H(*(a + u * x + np.array([-u[1], u[0]]) * z))
    def g(p): p.chao = H; f(p); enxuga(p, H)
    return o | dict(fn=g)
def chao_(p, Q, mt, c, y=.12, passo=4.): # piso de contorno convexo que acompanha o terreno; Q em (x, z) da obra
    from shapely.geometry import Polygon, box
    G = Polygon(Q); x0, z0, x1, z1 = G.bounds; p.mat(mt, c)
    for x in np.arange(x0, x1, passo):
        for z in np.arange(z0, z1, passo):
            K = G.intersection(box(x, z, x + passo, z + passo))
            if K.geom_type != 'Polygon' or K.area < .01: continue
            K = list(K.exterior.coords)[:-1]; ar = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(K, K[1:] + K[:1])); K = K if ar < 0 else K[::-1]; p._p([(u, y, v) for u, v in K], [(0, 1, 0)] * len(K), [(u, -v) for u, v in K], [(0, t, t + 1) for t in range(1, len(K) - 1)])
def nave(p, W, D, h, f, cor, mat='tijolo', vs={}, pil=None, vig=None, teto=0xb4babc, beira=0xc9cccb, b=.6, n=14, faces='adef', extra={}): # prédio de teto em arco, cumeeira para o fundo; extra[face](w, y do arco)
    r = W / 2; R = (r * r + f * f) / (2 * f); ya = lambda x: h + math.sqrt(R * R - (x - r) ** 2) - (R - f)
    for q in faces:
        w = W if q in 'af' else D; topo = ya if q in 'af' else lambda x: h
        with p.lado(q, 0, W, -D, 0):
            par(p, w, p.low, h, cor, vs.get(q, ()), mat)
            if q in 'af': X = np.linspace(0, W, n + 1); p.mat(mat, cor); p.fita(np.array([[(x, h, 0), (x, max(h, ya(x)), 0)] for x in X]), X, [h, h + f])
            if pil:
                k = max(1, round(w / pil[1])); t = pil[2] / 2; p.mat('reboco', pil[0], 5)
                for i in range(k + 1): x = min(max(w * i / k, t), w - t); p.cx(x - t, x + t, p.low, max(h - .05, topo(x) - .12), 0, .16, 0, 'tb')
            if vig: p.mat('reboco', vig[0], 5); [p.cx(0, w, y - .16, y + .16, 0, .1, 0, 't') for y in vig[1]]
            if q in extra: extra[q](w, topo)
    X = np.linspace(-b, W + b, n + 3); Y = [ya(x) + .06 for x in X]; V = np.concatenate([[0], np.cumsum(np.hypot(np.diff(X), np.diff(Y)))]); A = np.array([[(x, y, z) for x, y in zip(X, Y)] for z in (-D - b, b)]); p.mat('fibro', teto); p.fita(A, [0, D + 2 * b], V)
    with perto(): p.mat('zinco', esc(teto, .7)); p.fita(A - [0, .08, 0], [0, D + 2 * b], V, inv=1)
    p.mat('liso', beira)
    for z, s in ((b + .02, 0), (b - .03, 1), (-D - b - .02, 1)): p.fita(np.array([[(x, y - .34, z), (x, y + .03, z)] for x, y in zip(X, Y)]), X, [0, .37], inv=s)
    for x in (-b, W + b): p.cx(x - .05, x + .05, Y[0] - .24, Y[0] + .03, -D - b, b, 0, '')
    solido(p, 0, W, -D, 0, -1, h); return ya
def bascs(w, passo, ys, lw, lh, c=0xb9bcbb, fora=()): # fileiras de basculantes entre os pilares
    k = max(1, round(w / passo)); return [dict(k='b', x=w * (i + .5) / k - lw / 2, y=y, w=lw, h=lh, c=c, r=1) for i in range(k) if i not in fora for y in ys]
def vazado(p, x0, x1, y0, topo, c=0x6b4a36, z=.05): # elemento vazado marrom embaixo do arco
    y1 = min(topo(x0), topo(x1)) - .55
    if y1 - y0 < .5: return
    p.mat('liso', 0x2a2320); qd(p, x0, x1, y0, y1, z); p.mat('concreto', c); [qd(p, x - .06, x + .06, y0, y1, z + .03) for x in np.linspace(x0 + .06, x1 - .06, max(2, round((x1 - x0) / .45)))]; [qd(p, x0, x1, y - .06, y + .06, z + .035) for y in np.linspace(y0 + .06, y1 - .06, max(2, round((y1 - y0) / .45)))]
def carro(p, x, z, r, c, y=.12): # carro parado, sem marca e sem placa (de q_joseeing.py, reduzido)
    def f():
        T = [(-2.0, .35), (-2.05, .75), (-1.85, .95), (-1.2, 1.0), (-.65, 1.42), (.75, 1.45), (1.35, 1.02), (1.95, .9), (2.05, .6), (2.0, .35)]; F = orelhas(T); p.mat('alu', c)
        for s in (1, -1): p._p([(a, b, .8 * s) for a, b in T], [(0, 0, s)] * len(T), T, [t if s > 0 else t[::-1] for t in F])
        for (a, b), (d, e) in zip(T, T[1:]): p.quad((a, b, -.8), (a, b, .8), (d, e, .8), (d, e, -.8))
        p.mat('vidro', 0xffffff, 41.5, 2, .5); q = [(-1.05, 1.02), (1.15, 1.02), (.68, 1.38), (-.6, 1.36)]
        for s in (1, -1): p.quad(*[(a, b, .815 * s) for a, b in (q if s > 0 else [q[1], q[0], q[3], q[2]])])
        p.quad((1.33, 1.06, .72), (1.33, 1.06, -.72), (.79, 1.44, -.68), (.79, 1.44, .68)); p.quad((-1.18, 1.04, -.72), (-1.18, 1.04, .72), (-.7, 1.42, .68), (-.7, 1.42, -.68))
        for s in (1, -1):
            for a in (-1.25, 1.25): p.mat('borracha', 0x1c1d1f); p.tubo([(a, .31, s * .6), (a, .31, s * .83)], .31, 10, 0, 1); p.mat('zinco', 0xa9acae); p.tubo([(a, .31, s * .8), (a, .31, s * .845)], .17, 8, 0, 1)
        p.mat('liso', 0x26282a); p.cx(2.0, 2.09, .33, .55, -.76, .76); p.cx(-2.11, -2.0, .33, .55, -.76, .76)
        for z_ in (-.6, .6): p.mat('liso', 0xdadcdb); p.cx(1.97, 2.05, .66, .82, z_ - .15, z_ + .15); p.mat('liso', 0x8c2f28); p.cx(-2.07, -1.95, .72, .9, z_ - .12, z_ + .12)
    p.peca(('carrod', c), x, y, z, f, mv(0, 0, 0, r)); a, b = (2.0, .85) if abs(math.cos(r)) > .7 else (.85, 2.0); solido(p, x - a, x + a, z - b, z + b, -1, 1.4)
def refletor(p, x, z, h=12, s=1): # poste de luz do campo, virado para o fundo (s = -1) ou para a rua
    p.mat('concreto', 0xb3aea3); p.tubo([(x, -.5, z), (x, h, z)], [.18, .11], 6, 0, 1); p.mat('zinco', 0x7f8587); p.cx(x - 1.1, x + 1.1, h - .3, h - .2, z - .05, z + .05); solido(p, x - .15, x + .15, z - .15, z + .15, -1, h)
    for q in (-.8, 0, .8): p.mat('zinco', 0x6d7274); p.cx(x + q - .25, x + q + .25, h - .18, h + .25, z - .12, z + .12); p.mat('luz', 0xe6e4da); Z = z + .125 * s; e = (x + q - .2 * s, x + q + .2 * s); p.quad((e[0], h - .13, Z), (e[1], h - .13, Z), (e[1], h + .2, Z), (e[0], h + .2, Z))
def gol(p): # trave oficial com rede; o campo fica para +z
    L = p.L; p.mat('liso', 0xe6e6e2); p.tubo([(0, -.3, 0), (0, 2.44, 0)], .06, 8, 0, 1); p.tubo([(L, -.3, 0), (L, 2.44, 0)], .06, 8, 0, 1); p.tubo([(-.06, 2.44, 0), (L + .06, 2.44, 0)], .06, 8, 0, 1); solido(p, -.1, .1, -.1, .1, -1, 2.4); solido(p, L - .1, L + .1, -.1, .1, -1, 2.4)
    p.mat('zinco', 0xc9cbc8); [p.tubo([(x, 2.44, -.0), (x, 2.3, -.8), (x, 0, -1.8)], .025, 4) for x in (0, L)]; p.mat('liso', 0xd3d5d1)
    with duas(), p.em(mv(0, 0, -1.8) @ np.array([[1, 0, 0, 0], [0, 1, 0, 0], [0, .43, 1, 0], [0, 0, 0, 1.]])): # rede inclinada
        [fio(p, x, 0, 2.3, .008) for x in np.linspace(0, L, 25)[1:-1]]; [regua(p, 0, L, y - .008, y + .008) for y in np.linspace(.05, 2.3, 8)]
def posto(p): # cobertura branca de faixas amarela e vermelha, três ilhas de bombas, loja de vidro atrás
    L, D = p.L, p.D; y = 4.7; c = 0xe6e5e0; zl = -10.4; T = y + .95
    p.mat('liso', c); p.cx(0, L, y, T, zl - 1, 0, 0, 'c'); p.mat('liso', AMA); p.cx(-.03, L + .03, y + .3, y + .62, zl - 1, .03, 0, 'tcb'); p.mat('liso', VM); p.cx(-.035, L + .035, y + .1, y + .3, zl - 1, .035, 0, 'tcb'); laje(p, 0, L, -D, 0, T - .04, 0xc9c4b2)
    texto(p, 'Shell', 3.2, y + .28, .42, .04, VM, larg=1.7, grosso=.014); texto(p, 'Shell', L - 3.2, y + .28, .42, .04, VM, larg=1.7, grosso=.014)
    with p.lado('e', 0, L, -D, 0): texto(p, 'Shell', D - 4, y + .28, .42, .04, VM, larg=1.7, grosso=.014)
    with perto(): [embutida(p, x, y, z, .16) for x in (4.4, 8.4, 12.5, 16.6, 20.6) for z in (-2.4, -7.2)]
    def bomba(): p.mat('liso', 0xe2e2dc); p.cx(-.33, .33, .15, 1.75, -.42, .42, 0, 'b'); p.mat('liso', VM); p.cx(-.34, .34, 1.45, 1.78, -.43, .43, 0, 'b'); p.mat('liso', AMA); p.cx(-.338, .338, .3, .5, -.428, .428, 0, 'cb'); p.mat('liso', 0x1f2428); [qd(p, -.3, .3, .95, 1.35, .425)]; p.cx(-.345, .345, .95, 1.32, -.3, .3, 0, 'cb'); p.mat('borracha', 0x1b1c1e); [p.tubo([(s * .36, 1.3, .2), (s * .52, .75, .25), (s * .38, .35, .2), (s * .36, 1.0, -.1)], .022, 4) for s in (1, -1)]
    for x in (4.4, L / 2, L - 4.4):
        p.mat('concreto', 0xb9b5aa); p.cx(x - .6, x + .6, -.8, .15, -8.2, -1.9, 0, 'b'); p.mat('liso', AMA); p.cx(x - .62, x + .62, -.02, .1, -8.22, -1.88, 0, 'bc'); p.mat('liso', c); p.cx(x - .19, x + .19, .1, y, -5.2, -4.85, 0, 'bc'); p.mat('liso', VM); p.cx(x - .2, x + .2, .1, 1.2, -5.21, -4.84, 0, 'bc'); solido(p, x - .2, x + .2, -5.2, -4.85, -1, y)
        for z in (-3.2, -6.9): p.peca(('bomba',), x, 0, z, bomba); solido(p, x - .33, x + .33, z - .42, z + .42, -1, 1.7)
    h = y # loja
    with p.em(mv(0, 0, zl)): par(p, L, p.low, h, c, [dict(k='W', x=x, y=.02, w=5.2, h=2.9, c=0x3a3d40) for x in (1.2, 7, 12.8)] + [dict(k='G', x=19.4, y=.02, w=3.6, h=3.0, c=0xb9bcbb, pt=1)]); p.mat('liso', VM); p.cx(0, L, 3.25, 3.65, 0, .08, 0, 't'); p.mat('liso', AMA); p.cx(0, L, 3.65, 3.8, 0, .07, 0, 't')
    for q in 'def':
        with p.lado(q, 0, L, -D, zl): par(p, L if q == 'f' else D + zl, p.low, T, c, [dict(k='b', x=2 + i * 4, y=2.6, w=1.2, h=.7, r=2) for i in range(5)] if q == 'f' else [])
    solido(p, 0, L, -D, zl, -1, T - .1)
def azulejo(p): # ponta do anexo do posto virada para a Luciano Bianco: azulejo branco, duas janelas escuras, platibanda cinza
    L = p.L; p.mat('ladrilho', 0xdededa); p.cx(0, L, -.6, 4.4, -.1, .02, 0, 'tb'); p.mat('reboco', 0x9a9d9f, 5); p.cx(-.06, L + .06, 4.3, 5.05, -.3, .08, 0, 'b')
    for x in (1.3, 4.9): p.mat('alu', 0x3a3d40); aro(p, x, x + 1.8, 1.2, 2.5, .06, .05); p.mat('vidro', 0xffffff, 41.5, 1.8, 1.3); qd(p, x + .05, x + 1.75, 1.25, 2.45, .035)
def ginasio(p): # frente para a Reinaldo Schlickmann (lado comprido) e ponta em arco para a Luciano Bianco
    L, D = p.L, p.D; V = VDE; H = 7.0; tj = 0xb0846a
    def leste(w, topo): # anexo verde, porta cinza com escadinha, vazados marrons
        k = 8; [vazado(p, w * i / k + .4, w * (i + 1) / k - .4, H + .35, topo) for i in range(1, k - 1)]
        p.mat('reboco', 0x7f9f84, 5); p.cx(1.2, 10.4, p.low, 3.0, 0, 3.2, 0, 'tb'); p.mat('concreto', 0xa9a59b); p.cx(1.0, 10.6, 3.0, 3.16, 0, 3.4, 0, 't'); solido(p, 1.2, 10.4, 0, 3.2, -1, 3.1)
        with p.em(mv(0, 0, 3.2)): [esquadria(p, dict(k='b', x=x, y=1.7, w=1.2, h=.7, r=1)) for x in (2, 4.6, 7.2)]; split(p, 9.2, 1.9, .02)
        p.mat('concreto', 0xa5a197); [p.cx(12.4, 14.6, -.8, .02 - i * .17, 0, 1.3 + i * .32, 0, 'tb') for i in range(3)]; p.mat('liso', 0x3c4044); qd(p, 12.8, 14.2, .02, 2.3, .03); p.mat('liso', 0x9da1a3); aro(p, 12.8, 14.2, .02, 2.3, .07, .05); qd(p, 13.47, 13.53, .1, 2.2, .05); [qd(p, a, a + .56, .12, 2.2, .045) for a in (12.89, 13.55)]
    def norte(w, topo): # face da Reinaldo: entrada com marquise verde larga na ponta esquerda de quem olha (perto da Luciano)
        p.mat('reboco', V, 5); p.cx(1.0, 9.4, 3.1, 3.55, 0, 1.5, 0, 't'); [p.cx(x, x + .3, p.low, 3.1, 1.1, 1.4, 0, 'cb') for x in (1.2, 8.9)]; p.mat('liso', 0x8f9496); [qd(p, x, x + 2.2, .02, 2.7, .035) for x in (2, 4.3, 6.6 - .01)]; p.mat('liso', 0x3c4044); [aro(p, x, x + 2.2, .02, 2.7, .06, .05) for x in (2, 4.3, 6.59)]; [solido(p, x, x + .3, 1.1, 1.4, -1, 3) for x in (1.2, 8.9)]
    with p.lado('d', 0, L, -D, 0): # aqui a frente é a ponta leste: x 0 = canto da Reinaldo
        nw = bascs(L, 4.5, (3.9, 5.6), 3.2, .9); nave(p, D, L, H, 3.1, tj, vs=dict(e=nw, a=bascs(D, 4.8, (4.3,), 3.2, 1.), f=bascs(D, 4.8, (4.3,), 3.2, 1.), d=()), pil=(V, 4.6, .42), vig=(V, (3.6, H - .16)), beira=0x4b7a5a, teto=0xb9beb9, extra=dict(a=leste))
        with p.lado('e', 0, D, -L, 0), p.em(mv(L, 0, 0) @ np.diag([1, 1, 1, 1.]) @ mv(-10.6, 0, 0)): norte(L, None)
def pavilhao(p): # tijolo com pilares cinza-claros, letreiro branco, marquise pequena
    L, D = p.L, p.D; c = 0xc3c3bd
    def frente(w, topo):
        p.mat('reboco', c, 5); p.cx(w / 2 - 2.2, w / 2 + 2.2, 3.0, 3.25, 0, 1.6, 0, 't'); p.mat('liso', 0x55595c); qd(p, w / 2 - 1.5, w / 2 + 1.5, .02, 2.8, .03); p.mat('liso', 0x9da1a3); aro(p, w / 2 - 1.5, w / 2 + 1.5, .02, 2.8, .08, .05); qd(p, w / 2 - .04, w / 2 + .04, .1, 2.7, .05)
        p.mat('liso', 0xe6e5df); p.cx(w / 2 - 4.2, w / 2 + 4.2, 6.35, 7.55, 0, .12, 0, 't'); texto(p, 'PAVILHÃO', w / 2, 6.65, .62, .125, 0x1f2224, larg=5.2, grosso=.015)
    B_ = bascs(D, 4.6, (3.6, 4.7), 3.4, .8); nave(p, L, D, 6.1, 2.7, 0xb0846a, vs=dict(a=bascs(L, 4.2, (3.7, 4.8), 2.8, .8), d=B_, f=bascs(L, 4.2, (3.7,), 2.8, .8)), pil=(c, 4.4, .4), vig=(c, (5.94,)), beira=0xb9bcbb, teto=0xb4babc, extra=dict(a=frente))
def galpaocego(p): # galpão cego de platibanda reta, com as duas faixas finas e o portão de chapa ondulada na esquerda
    L, D = p.L, p.D; H = 5.0; c = 0xd8d6cc
    caixa(p, (0, L, -D, 0, H), c, dict(a=[dict(k='G', x=.7, y=.02, w=5., h=4.9 - .3, c=0x9da2a3, pt=2)]), suj=1.6); plat(p, 0, L, -D, 0, H, 1.0, c, capa=0xa9a59b, forro=0)
    for y, k in ((1.42, 0x3f5f93), (1.62, 0xa8453b)):
        for a, b in ((0, .6), (5.8, L)): p.mat('liso', k); qd(p, a, b, y, y + .1, .02)
        with p.lado('d', 0, L, -D, 0): p.mat('liso', k); qd(p, 0, D, y, y + .1, .02)
    solido(p, 0, L, -D, 0, -1, H + chao_plat(1.0))
def silsize(p): # sobrado com loja no térreo; o letreiro da ficha é leitura incerta: vai só a placa vermelha
    L, D = p.L, p.D; c = 0xe4e2db; H = 6.2; caixa(p, (0, L, -D, 0, H), c, dict(a=[dict(k='W', x=.6, y=.02, w=5.2, h=2.7, c=0x26282a), dict(k='W', x=6.4, y=.02, w=5.2, h=2.7, c=0x26282a)], d=[], e=[]), suj=.8); plat(p, 0, L, -D, 0, H, 1.1, c, capa=0xa9a59b, forro=0); p.mat('liso', 0xa8342c); p.cx(.6, L - .6, 2.95, 3.5, 0, .14, 0, 't'); p.mat('tijovidro', 0x5f8f7f); qd(p, 1.2, L - 1.2, 4.1, 5.7, .03); p.mat('alu', 0x3a3d40); aro(p, 1.2, L - 1.2, 4.1, 5.7, .06, .05); [qd(p, x - .025, x + .025, 4.1, 5.7, .05) for x in np.linspace(1.2, L - 1.2, 8)[1:-1]]; solido(p, 0, L, -D, 0, -1, H + chao_plat(1.1))
def ferragens(p): # painel na largura toda: dois terços cinza-escuro, um terço amarelo
    L, D = p.L, p.D; H = 5.2; n = 5; w = (L - .5) / n; g = 0x45494c
    caixa(p, (0, L, -D, 0, H), 0xb5b4ae, dict(a=[dict(k='W', x=.45 + i * w, y=.02, w=w - .4, h=2.9, c=0x2a2c2e) for i in range(n)], d=[dict(k='b', x=3 + i * 4, y=2.8, w=2., h=.7, r=1) for i in range(3)], e=[dict(k='b', x=3 + i * 4, y=2.8, w=2., h=.7, r=1) for i in range(3)]), suj=1.); plat(p, 0, L, -D, 0, H, .7, 0xb5b4ae, forro=0); solido(p, 0, L, -D, 0, -1, H + .2)
    p.mat('reboco', 0x33363a, 5); [p.cx(max(0, .25 + i * w - .2), min(L, .25 + i * w + .2), p.low, 3.1, 0, .14, 0, 'tb') for i in range(n + 1)]; k = L * .66
    p.mat('painel', g); p.cx(-.05, k, 3.15, 6.05, 0, .28, 0, 't'); p.mat('painel', AMA); p.cx(k, L + .05, 3.15, 6.05, 0, .3, 0, 't'); texto(p, 'CASA DAS', k / 2, 4.95, .6, .29, 0xd9772e, larg=k * .5, grosso=.02); texto(p, 'FERRAGENS', k / 2, 3.75, .85, .29, 0x4c7fc0, larg=k * .8, grosso=.025); texto(p, 'vonder', (k + L) / 2, 4.3, .7, .31, 0x1f2224, larg=(L - k) * .72, grosso=.02)
def aquatico(p): # esquina: frente para a Luciano, lado direito (d) para a Reinaldo; torre da caixa d'água com o nome nas duas
    L, D = p.L, p.D; H = 3.3; c = 0xe2e1da; b = 0x8f9294; zf = -16.4; LT = 0xcfd9bd
    f = [dict(k='b', x=x, y=1.6, w=1.6, h=.9, c=0xb4b8b9) for x in (1.6, 5.0, 8.4)] + [dict(k='A', x=13.0, y=.02, w=1.8, h=2.3, c=0xe4e4e0)]
    caixa(p, (0, L, zf, 0, H), c, dict(a=f, d=[dict(k='b', x=1.8 + i * 2.6, y=2.25, w=1.2, h=.5, c=0xb4b8b9, r=1) for i in range(6)], e=[dict(k='c', x=2 + i * 4, y=1, w=1.8, h=1.2, r=1) for i in range(4)]), barra=(b, .9)); quatro_aguas(p, 0, L, zf, 0, H, 2.6, .7, 0x6b4d40, calhas=0); solido(p, 0, L, zf, 0, -1, H)
    caixa(p, (3, L, -D, zf, 2.9), c, dict(d=[dict(k='b', x=1.4 + i * 2.6, y=2.0, w=1.2, h=.5, c=0xb4b8b9, r=1) for i in range(5)]), barra=(b, .9), faces='def'); duas_aguas(p, 3, L, -D, zf, 2.95, 1.4, .5, 0x6b4d40, 'telha', c, 1); solido(p, 3, L, -D, zf, -1, 2.9)
    p.mat('reboco', c, 5); p.cx(12.2, L + .35, 2.55, 2.8, 0, 1.05, 0, 't'); p.cx(L + .05, L + .35, p.low, 2.55, .72, 1.0, 0, 'bc'); solido(p, L + .05, L + .35, .72, 1.0, -1, 2.6)
    x0, x1, z1, z0, y1 = L - 5.2, L - .5, -.9, -5.6, 7.6; caixa(p, (x0, x1, z0, z1, y1), LT, y0=3.); p.mat('reboco', 0x5f8a66, 5); p.cx(x0 - .15, x1 + .15, y1, y1 + .25, z0 - .15, z1 + .15, 0, ''); solido(p, x0, x1, z0, z1, H, y1)
    for q in 'ad':
        with p.lado(q, x0, x1, z0, z1): [texto(p, t, 2.35, y, .5, .02, 0x3f7a4c, larg=w, grosso=.015) for t, y, w in (('COMPLEXO', 6.7, 3.6), ('SOCIAL E', 5.85, 3.1), ('AQUÁTICO', 5.0, 3.6))]
def piscina(p): # muro verde-escuro com telhinha, pátio claro e a piscina que a aérea mostra
    L = p.L; muro(p, 0, L, 2.3, 0x3a5a45, capa=0x8a5b45)
    with p.em(mv(.12, 0, 0, math.pi / 2)): muro(p, .1, 25.5, 2.0, 0xc9c6bc)
    tapete(p, .1, L, -26, -.15, 'ladrilho', 0xcbbf9f, .1, 5); x0, x1, z0, z1 = 7.2, 31.6, -17.2, -5.4
    p.mat('ladrilho', 0xd9dad4); [p.cx(*q[:2], -.3, .26, *q[2:], 0, 'b') for q in ((x0 - .5, x1 + .5, z1, z1 + .5), (x0 - .5, x1 + .5, z0 - .5, z0), (x0 - .5, x0, z0, z1), (x1, x1 + .5, z0, z1))]; tapete(p, x0, x1, z0, z1, 'tijovidro', 0x3fa58f, .2, 6); [tapete(p, x0 + .5, x1 - .5, z - .07, z + .07, 'liso', 0x2c6f86, .212, 6) for z in np.linspace(z0, z1, 6)[1:-1]]; solido(p, x0 - .5, x1 + .5, z0 - .5, z1 + .5, -1, .22)
    p.mat('liso', 0xdfe0dc); [(p.cx(x0 - 1.1, x0 - .55, -.2, .6, z - .28, z + .28, 0, 'b')) for z in np.linspace(z0, z1, 7)[1:-1]]
    p.mat('zinco', 0xb9bcbb); [p.tubo([(x1 + .5, .2, z), (x1 + .4, 1.0, z), (x1 - .3, .9, z), (x1 - .35, .1, z)], .025, 5) for z in (-8.6, -9.2)]
    for x in (11, 19, 27): p.mat('liso', 0xe0e0da); [p.cx(x, x + 1.9, .34, .42, z, z + .65, 0) for z in (-3.6, -2.5)]
def arcotidao(p, l, c): # galpão grande de teto em arco: placas brancas, pilares e faixa de cima azuis, base cinza; as pontas em arco dão para as ruas de lado
    L, D = c['w'], c['d']; az = 0x41628f; w = 0xdcdcd6; H = 8.2
    def frente(w_, topo): p.mat('enrolar', 0xc4c8c8, 0, 6, 5); q = [(24, .02), (30, .02), (30, 5.2), (24, 5.2)]; p.quad(*[(*t, .04) for t in q], [(t[1], t[0]) for t in q])
    base = lambda w_, topo: (p.mat('reboco', 0x8f9292, 5), p.cx(0, w_, p.low, 1.1, 0, .06, 0, 'tb'))
    with p.lado('d', 0, L, -D, 0):
        B_ = bascs(L, 6.7, (4.9,), 3.6, 1.1, fora=(4,)); nave(p, D, L, H, 2.6, w, 'reboco', vs=dict(e=B_, d=B_), pil=(az, 6.7, .5), vig=(az, (H - .4, H - .1)), teto=0xc3cacc, beira=az, n=12, extra=dict(a=base, f=base, d=base, e=lambda w_, t: (base(w_, t), frente(w_, t))))
def estacionamento(p): # brita, grama na frente, cerca baixa de arame, carros
    L, D = p.L, p.D; tapete(p, 0, L, -D, -2.4, 'concreto', 0x8f8c84, .1, 4); tapete(p, 0, L, -2.4, 0, 'grama', 0x8b9a5e, .11, 4); n, w, k = cabe(L * .7, 2.6)
    def f(): p.mat('madeira', 0x7d6d5a); p.cx(-.055, .055, -.4, 1.1, -.055, .055, 0, 'b'); p.mat('zinco', 0x8b8e8c); dois(lambda: [regua(p, .05, 2.6, y - .008, y + .008) for y in (.35, .7, 1.02)])
    for i in range(n): p.peca(('cmd',), i * w, 0, -.1, f, esp(k))
    solido(p, 0, L * .7, -.16, -.04, -.6, 1.1); [carro(p, x, z, r, c) for x, z, r, c in ((2.6, -7, math.pi / 2, 0xb9bcbd), (5.6, -7.2, -math.pi / 2, 0x3a3f46), (8.6, -6.9, math.pi / 2, 0xe0e0dc), (14.2, -7, math.pi / 2, 0x8c2f2b), (3.4, -16, math.pi / 2, 0xe0e0dc), (9.6, -16.3, -math.pi / 2, 0x5b6f86), (12.6, -16, math.pi / 2, 0xb9bcbd))]
def renova(p, l, c): # loja grande: platibanda sobre colunas redondas, cilindro da entrada mais alto, lateral de tijolo aparente
    L, D = c['w'], c['d']; H = 6.6; g = 0x5d6164; r = 5.2; cx = 14.6; P = 1.6
    with p.em(mv(0, 0, 0)):
        J = [dict(k='c', x=x, y=4.5, w=2.2, h=1.2, c=0xd4d6d6) for x in np.arange(22, L - 2.4, 3.1)] + [dict(k='c', x=x, y=4.5, w=2.2, h=1.2, c=0xd4d6d6) for x in (1.2, 4.6)]; B_ = [dict(k='G', x=33, y=.02, w=4.2, h=3.2, c=0xe2e2dc, pt=2)] + [dict(k='W', x=x, y=.02, w=4., h=2.8, c=0xd8d9d6) for x in (22.4, 27.6, 38.6, 43.8)] + [dict(k='W', x=1.6, y=.02, w=5., h=2.8, c=0xd8d9d6)]
        par(p, L, p.low, H, g, J + B_)
    for q in 'def':
        with p.lado(q, 0, L, -D, 0): par(p, L if q == 'f' else D, p.low, H + (0 if q != 'f' else .0), 0xa58c7c, [dict(k='b', x=3 + i * 6, y=4.6, w=2., h=.7, r=1) for i in range(5)], 'tijolo')
    plat(p, 0, L, -D, 0, H, 1.4, g, capa=0x8f9294, forro=0); quatro_aguas(p, 2.2, L - 2.2, -D + 2.2, -2.2, H + .5, 3.4, .2, 0xc3bfae, 'fibro', calhas=0)
    p.mat('reboco', g, 5); p.cx(0, L, 3.5, 4.0, 0, P, 0, 't'); p.mat('reboco', 0xc9c8c2, 5) # marquise sobre as colunas
    for x in (1., 6.9, 22.2, 27, 32.2, 38, 43.2, L - .8): p.mat('reboco', 0xc9c8c2, 5); p.tubo([(x, p.low, P - .4), (x, 3.5, P - .4)], .22, 10); solido(p, x - .2, x + .2, P - .6, P - .2, -1, 3.5)
    a = np.linspace(0, math.pi, 13); y1 = 9.2; X = [(cx - r * math.cos(t), math.sin(t) * 3.4) for t in a]; U = a * 4.6 # cilindro
    p.mat('reboco', g, 5); [p.fita(np.array([[(x, y, z) for y in (y0, y2)] for x, z in X]), U, [y0, y2]) for y0, y2 in ((3.2, y1),)]; p.mat('reboco', 0xc9c8c2, 5); [p.tubo([(X[i][0], p.low, X[i][1] - .1), (X[i][0], 3.2, X[i][1] - .1)], .2, 8) for i in (2, 5, 7, 10)]; [solido(p, X[i][0] - .2, X[i][0] + .2, X[i][1] - .3, X[i][1] + .1, -1, 3.2) for i in (2, 5, 7, 10)]
    p.mat('vitrine', 0xffffff, 41, 6, 3); qd(p, cx - 3.4, cx + 3.4, .05, 3.0, .03); p.mat('alu', 0xd4d6d6); aro(p, cx - 3.4, cx + 3.4, .05, 3.0, .08, .06); [qd(p, x - .04, x + .04, .1, 2.95, .055) for x in (cx - 1.4, cx, cx + 1.4)]
    p.mat('caiado', 0xb1aea5); p._p([(cx, 3.2, 0)] + [(x, 3.2, z) for x, z in X], [(0, -1, 0)] * 14, [(0, 0)] * 14, [(0, i + 1, i + 2)[::1] for i in range(12)][::1]); p.mat('fibro', 0x9aa0a2); p._p([(cx, y1 - .02, 0)] + [(x, y1 - .02, z) for x, z in X], [(0, 1, 0)] * 14, [(0, 0)] * 14, [(0, i + 2, i + 1)[::-1] for i in range(12)]); p.mat('reboco', g, 5); p.quad((cx + r, H, -.1), (cx - r, H, -.1), (cx - r, y1, -.1), (cx + r, y1, -.1))
    p.mat('liso', AMA); p.cx(cx - 3.6, cx + 3.6, 6.7, 8.3, 3.2, 3.55, 0, ''); texto(p, 'RenovaKasa', cx, 7.1, .85, 3.56, 0xb52a26, larg=6.3, grosso=.02); solido(p, 0, L, -D, 0, -1, H + .9); solido(p, cx - r * .62, cx + r * .62, 0, 2.2, 3.2, y1 - .1)
def salao(p, l, c): # salão do Reino: duas águas, janela branca, rampa de corrimão branco, letreiro da ficha
    L, D = c['w'], c['d']; H = 3.3; k = 0xd2b9a6; b = 0xe6e6e2; caixa(p, (0, L, -D, 0, H), k, dict(a=[dict(k='c', x=1.4, y=1., w=2.2, h=1.2, c=b, mo=2), dict(k='A', x=L - 3.3, y=.02, w=1.7, h=2.2, c=b)], d=[dict(k='c', x=2 + i * 4, y=1, w=1.8, h=1.2, c=b, r=1) for i in range(int((D - 2) / 4))], e=[dict(k='c', x=2 + i * 4, y=1, w=1.8, h=1.2, c=b, r=1) for i in range(int((D - 2) / 4))]), suj=.5); duas_aguas(p, 0, L, -D, 0, H, L * .17, .6, 0x9a6350, 'telha', k, 1, 0xdedbd2); solido(p, 0, L, -D, 0, -1, H)
    [texto(p, t, L * .47, y, h, .02, 0x4a4d50, larg=w, grosso=.012) for t, y, h, w in (('Salão do Reino', 3.05, .34, L * .42), ('das Testemunhas de Jeová', 2.6, .28, L * .5))]; p.mat('liso', 0x3f6aa8); p.cx(4.2, 5.7, 1.35, 2.1, 0, .06, 0, 't'); texto(p, 'JW.ORG', 4.95, 1.6, .26, .065, 0xe8e8e4, larg=1.15, grosso=.01)
    p.mat('concreto', 0xa9a59b); x0, x1 = L - 3.5, L - 1.4; zr = 3.4; p._p([(x0, .02, 0), (x1, .02, 0), (x1, -.2, zr), (x0, -.2, zr)], [(0, 1, .06)] * 4, [(0, 0), (2, 0), (2, 3), (0, 3)], [(0, 3, 2), (0, 2, 1)]); [p.quad(*q) for q in (((x1, -.9, zr), (x1, -.9, 0), (x1, .02, 0), (x1, -.2, zr)), ((x0, -.9, 0), (x0, -.9, zr), (x0, -.2, zr), (x0, .02, 0)))]; p.mat('liso', b)
    for x in (x0, x1): p.tubo([(x, -.5, zr - .1), (x, .75, zr - .1), (x, .95, .15)], .03, 5); p.tubo([(x, .35, zr - .1), (x, .55, .1)], .022, 4); [p.tubo([(x, -.2, z), (x, .95 - z * .06, z)], .025, 4) for z in (.15, 1.7)]; solido(p, x - .05, x + .05, .1, zr, -.6, .9)
