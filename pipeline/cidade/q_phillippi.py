# Rua Cônego Bernardo Phillippi entre a 12 de Junho e a Reinaldo Bruning, pelas fichas phillippi.json e phillippi2.json (Street View de junho de 2025, de frente) e pela aérea do Estado.
# Dois trechos: R1 até a Antônio Phillippi (Praça da Família no lado 'd'), R2 dali até a Reinaldo Bruning. Lado 'e' = noroeste, x cresce com s; lado 'd', x = s1 - s. Pista 9,5 m e 9,2 m; calçada 2 m.
from leve import *
R1 = Rua((-60, -276), (-10, -331)); R2 = Rua((-10, -331), (33, -384))
TIRA = [[-66.2, -299.1], [-56.3, -309.5], [-47.4, -322.2], [-31.5, -278.9], [-14.5, -306.0], [-1.8, -302.5], [24.2, -329.1], [-17.6, -360.8], [-9.2, -372.8], [1.1, -382.5], [28.8, -359.6]]
J = lambda x, y, w, h, **k: dict(dict(t='j', x=x, y=y, w=w, h=h, fino=1), **k)
W1 = 0xe4e4e0
MT['verniz'] = 35; vd = lambda p, c=0xa3b3b6: p.mat('verniz', c) # vidro de guarda-corpo: liso e brilhante, sem cortina atrás
def dupla(p, *P, n=None): # folha fina vista dos dois lados com a mesma luz
    a, b, c, d = (np.array(v, float) for v in P); m = nz(np.cross(b - a, d - a)) if n is None else nz(n); w, h = np.linalg.norm(b - a), np.linalg.norm(d - a); U = [(0, 0), (w, 0), (w, h), (0, h)]; g = nz(np.cross(b - a, d - a)) * .015; p._p([v + g for v in (a, b, c, d)], [m] * 4, U, [(0, 1, 2), (0, 2, 3)]); p._p([v - g for v in (a, b, c, d)], [m] * 4, U, [(0, 2, 1), (0, 3, 2)]) # afastadas: o shader pinta o avesso de preto
def bloco_(p, x0, x1, h, c, e=.15, passo=2.6): # muro de bloco de cimento sem reboco: junta escura riscada nas duas faces
    mureta(p, x0, x1, h, c, 'concreto', e=e, capa=0x7d7a73, passo=passo); n = max(1, round((x1 - x0) / passo)); W = (x1 - x0) / n; m = round(h / .2)
    def f():
        p.mat('liso', 0x6f6c66); [p.quad((0, y - .008, .005), (W, y - .008, .005), (W, y + .008, .005), (0, y + .008, .005)) for y in np.arange(1, m) * h / m]
        for r in range(m): [p.quad((x - .008, r * h / m, .005), (x + .008, r * h / m, .005), (x + .008, (r + 1) * h / m, .005), (x - .008, (r + 1) * h / m, .005)) for x in np.arange(.2 + .2 * (r % 2), W, .4)]
    for i in range(n): p.peca(('blq', round(W, 3), h), x0 + i * W, 0, 0, f)
VN = lambda x, y, w, h, c=W1: dict(t='l', x=x, y=y, w=w, h=h, cq=c) # folha de veneziana
def jv(x, y, w, h, f=.27, n=2, c=W1): return [VN(x, y, w * f, h, c), J(x + w * f, y, w * (1 - 2 * f), h, n=n, cq=c), VN(x + w * (1 - f), y, w * f, h, c)] # janela larga com veneziana dos dois lados
def tres(p, x0, x1, z0, z1, y0, y1, c, d=(), e=(), t=()): # laterais e fundos, sem a frente
    for q, v, w in (('d', d, z1 - z0), ('e', e, z1 - z0), ('f', t, x1 - x0)):
        with p.lado(q, x0, x1, z0, z1): parede(p, 0, w, y0, y1, c, [u | dict(t='j') if u['t'] == 's' else u for u in v])
def chapa(p, P, z0, z1): # contorno em pé (x, y), anti-horário, com espessura
    F = orelhas(P); G = [(a, c, b) for a, b, c in F]; p._p([(x, y, z1) for x, y in P], [(0, 0, 1)] * len(P), P, F); p._p([(x, y, z0) for x, y in P], [(0, 0, -1)] * len(P), P, G)
    for (a, b), (c, d) in zip(P, P[1:] + P[:1]): p.quad((a, b, z1), (a, b, z0), (c, d, z0), (c, d, z1))
def grade_(p, x0, x1, y0, y1, c, z=0, passo=.12, tipo='v', post=2., vara=.012): # grade leve: varão de quatro faces sem tampa
    n = max(1, round((x1 - x0) / post)); w = (x1 - x0) / n
    def f():
        p.mat('liso', c); p.cx(-.025, .025, y0 - .05, y1 + .03, -.025, .025, 0, 'b'); [p.cx(.025, w - .025, q - .018, q + .018, -.014, .014, 0, 'edb') for q in (y0 + .06, y1 - .06)]
        for q in np.linspace(0, w, max(2, round(w / passo)) + 1)[1:-1]: p.tubo([(q, y0 + .02, 0), (q, y1 + .04, 0)], vara * 1.25, 3)
    for i in range(n): p.peca(('grl', round(w, 3), y0, y1, c, passo), x0 + i * w, 0, z, f)
    p.mat('liso', c); p.cx(x1 - .025, x1 + .025, y0 - .05, y1 + .03, z - .025, z + .025, 0, 'b')
def portao_(p, x0, x1, h, c, folhas=2, z=0, passo=.11):
    w = (x1 - x0) / folhas
    def f():
        p.mat('liso', c); [p.cx(*q, -.02, .02, 0, '') for q in ((.02, .07, .06, h), (w - .07, w - .02, .06, h), (.07, w - .07, .06, .11), (.07, w - .07, h - .05, h), (.07, w - .07, h * .52, h * .52 + .04))]
        for q in np.arange(.07 + passo, w - .08, passo): p.tubo([(q, .1, 0), (q, h, 0)], .012, 3)
    for i in range(folhas): p.peca(('ptl', round(w, 3), h, c), x0 + i * w, 0, z, f)
def copa(p, x, y, z, r, cor=0x4b5f38, sem=1, n=17, m=11): p.peca(('copa', y, r, cor, n), x, 0, z, lambda: copa_(p, 0, y, 0, r, cor, sem, n, m), mv(0, 0, 0, sem * 1.3))
def copa_(p, x, y, z, r, cor, sem, n, m): # árvore podada em bola: massa de gomos irregulares sobre tronco
    g = np.random.default_rng(sem); a = g.random((n, m)) * .22 + .86; a[-1] = a[0]; t = np.linspace(.02, math.pi - .02, m); f = np.linspace(0, 2 * math.pi, n); a[:, 0] = a[:, -1] = .95
    A = np.array([[(x + r * a[i, j] * math.sin(q) * math.cos(b), y - r * a[i, j] * math.cos(q), z - r * a[i, j] * math.sin(q) * math.sin(b)) for j, q in enumerate(t)] for i, b in enumerate(f)]); p.mat('grama', cor); p.fita(A, f * r, t * r); p.mat('madeira', 0x6a5847); p.tubo([(x, -.4, z), (x + .04, y - r * .7, z)], .07, 7)
def alambrado(p, pts, h, c=0x5f6d62): # tela de quadra: postes, travessas e arame aberto
    for (xa, za), (xb, zb) in zip(pts, pts[1:]):
        W = math.dist((xa, za), (xb, zb)); n = max(1, round(W / 3)); w = W / n
        def f():
            p.mat('zinco', c); p.cx(-.03, .03, -.3, h, -.03, .03, 0, 'b'); [p.cx(0, w, y - .018, y + .018, -.018, .018, 0, 'ed') for y in (.12, h - .04)]
            for q in np.arange(.3, w, .3): p.quad((q - .006, .1, .0), (q + .006, .1, .0), (q + .006, h, .0), (q - .006, h, .0)); p.quad((q + .006, .1, .0), (q - .006, .1, .0), (q - .006, h, .0), (q + .006, h, .0))
            for y in np.arange(.5, h - .1, .4): p.quad((0, y - .006, 0), (w, y - .006, 0), (w, y + .006, 0), (0, y + .006, 0)); p.quad((w, y - .006, 0), (0, y - .006, 0), (0, y + .006, 0), (w, y + .006, 0))
        r = math.atan2(-(zb - za), xb - xa); c_, s_ = math.cos(r), math.sin(r); M = np.array([[c_, 0, s_, 0], [0, 1, 0, 0], [-s_, 0, c_, 0], [0, 0, 0, 1.]])
        for i in range(n): p.peca(('alam', round(w, 3), h), xa + (xb - xa) * i / n, 0, za + (zb - za) * i / n, f, M)
def banco(p, x, z, r=0): # banco de concreto da praça
    def f(): p.mat('concreto', 0xb7b2a6); p.cx(-.8, .8, .4, .48, -.22, .22, 0, ''); [p.cx(q - .08, q + .08, -.2, .4, -.17, .17, 0, 'bc') for q in (-.55, .55)]
    p.peca(('banco',), x, 0, z, f, mv(0, 0, 0, r))
def parquinho(p): # torre com telhadinho, escorregador, tubo, escalada e balanço; cores da vista aérea
    def torre(x, z, h, c):
        p.mat('liso', 0x6e4a34); [p.cx(x + i - .06, x + i + .06, -.3, h + 1.5, z + j - .06, z + j + .06, 0, 'bc') for i in (-.7, .7) for j in (-.7, .7)]; p.mat('liso', 0xc7b9a0); p.cx(x - .8, x + .8, h - .08, h, z - .8, z + .8); p.mat('liso', c); q = [(x - .95, h + 1.5, z + .95), (x + .95, h + 1.5, z + .95), (x + .95, h + 1.5, z - .95), (x - .95, h + 1.5, z - .95)]
        for i in range(4): a, b = np.array(q[i]), np.array(q[(i + 1) % 4]); t = np.array((x, h + 2.5, z)); n = nz(np.cross(b - a, t - a)); p._p([a, b, t], [n] * 3, [(0, 0), (1, 0), (.5, 1)], [(0, 1, 2)]); p._p([a, b, t], [-n] * 3, [(0, 0), (1, 0), (.5, 1)], [(0, 2, 1)])
        p.mat('liso', 0xe0a83a); [p.cx(*w, 0, '') for w in ((x - .7, x + .7, h + .1, h + .75, z - .73, z - .68), (x - .73, x - .68, h + .1, h + .75, z - .7, z + .7))]
    def escorrega(x, z, h, w, c, s): # calha reta com saída plana, desce para s*x
        t = [(0, h), (.3, h), (h * 1.35, .42), (h * 1.35 + .6, .3)]; pf = [(-w / 2, .28), (-w / 2, 0), (w / 2, 0), (w / 2, .28)]; A = np.array([[(x + s * a, y + dy, z + dz) for dz, dy in pf] for a, y in t]); p.mat('liso', c); p.fita(A, [0, 1, 3, 4], [0, .3, .9, 1.2], lisoi=0, lisoj=0); p.fita(A - [0, .02, 0], [0, 1, 3, 4], [0, .3, .9, 1.2], lisoi=0, lisoj=0, inv=1)
    torre(3.0, -2.6, 1.4, 0xc9473a); torre(6.4, -3.8, 1.8, 0x3f6fc0); escorrega(2.3, -2.6, 1.4, .6, 0xc9473a, -1); escorrega(7.1, -3.8, 1.8, .6, 0x7d56a6, 1); p.mat('liso', 0x3f6fc0); p.tubo([(3.7, 1.9, -2.6), (4.7, 2.1, -3.2), (5.7, 2.3, -3.8)], .42, 10); p.mat('liso', 0x4c77b8); p.tubo([(3.0, 1.4, -1.9), (3.0, .5, -.8)], .04, 5); [p.tubo([(2.5, 1.4 - i * .28, -1.9 + i * .3), (3.5, 1.4 - i * .28, -1.9 + i * .3)], .03, 5) for i in range(5)]
    p.mat('liso', 0xc9553f) # balanço
    for x in (11.0, 14.4): p.tubo([(x, -.2, -3.2), (x, 2.3, -2.4), (x, -.2, -1.6)], .045, 6)
    p.tubo([(11, 2.3, -2.4), (14.4, 2.3, -2.4)], .045, 6)
    for x in (11.9, 13.4): p.mat('zinco', 0x9a9da0); [p.tubo([(q, 2.3, -2.4), (q, .55, -2.4)], .009, 3) for q in (x - .2, x + .2)]; p.mat('borracha', 0x2b4f8a); p.cx(x - .25, x + .25, .5, .55, -2.53, -2.27)
    p.mat('liso', 0xe6e2da); p.tubo([(12.6, .02, -7), (12.6, .4, -7)], 1.1, 16, 0, 1); p.mat('liso', 0x8a6fa8); p.tubo([(12.6, .4, -7), (12.6, .46, -7)], .9, 16, 0, 1) # gira-gira
    for q in ((2.2, 3.8, -3.4, -1.8), (5.6, 7.2, -4.6, -3), (11.5, 13.7, -8.1, -5.9)): solido(p, *q, -1, 2)
def tuboes(p, pts, c, r=.025, n=5): p.mat('liso', c); p.tubo(pts, r, n)
def telhadinho(p, x0, x1, z0, z1, y0, y1, cor, c=0xe4e0d6): # água pequena sobre porta ou janela, com testeira
    telha(p, (x0, y0, z1), (x1, y0, z1), (x1, y1, z0), (x0, y1, z0), cor); p.mat('madeira', c); g = np.array([0, -.12, 0]); a, b, e, d = (np.array(v, float) for v in ((x0, y0, z1), (x1, y0, z1), (x1, y1, z0), (x0, y1, z0))); p.quad(b + g, a + g, d + g, e + g); [p.quad(u + g, v + g, v, u) for u, v in ((a, b), (b, e), (d, a))]
def cobogo(p, x, y, w, h, z, c=0xe9e9e4): # parede vazada branca: quadros com cruz, fundo na sombra
    p.mat('liso', 0x3b423c); p.quad((x, y, z - .12), (x + w, y, z - .12), (x + w, y + h, z - .12), (x, y + h, z - .12)); n, m = round(w / .3), round(h / .3); a, b = w / n, h / m
    def f(): p.mat('concreto', c); [p.cx(*q, -.12, .02, 0, 't') for q in ((0, a, 0, .05), (0, .05, .05, b))]; p.quad((.05, .05, .0), (.1, .05, .0), (a, b - .05, .0), (a - .05, b, .0)); p.quad((a - .05, .05, .0), (a, .05, .0), (.1, b, .0), (.05, b - .05, .0))
    for i in range(n):
        for j in range(m): p.peca(('cbg',), x + i * a, y + j * b, z, f)
    p.mat('concreto', c); p.cx(x - .06, x + w + .06, y + h, y + h + .08, z - .14, z + .03, 0, 't'); p.cx(x + w, x + w + .07, y, y + h, z - .14, z + .03, 0, 't')
def rampinha(p, x0, x1, z0, z1, y0, y1, mt, c, n=3): # talude ou rampa: z1 na frente (y0), z0 atrás (y1), com degraus de colisão
    m = max(1, round((x1 - x0) / 3)); X = np.linspace(x0, x1, m + 1); p.mat(mt, c); [p.quad((a, y0, z1), (b, y0, z1), (b, y1, z0), (a, y1, z0)) for a, b in zip(X, X[1:])]
    for i in range(n): solido(p, x0, x1, z1 + (z0 - z1) * (i + .5) / n, z0, -1, y0 + (y1 - y0) * (i + .5) / n)
# ---------- trecho 1, lado noroeste ----------
def maximiano(p): # esquina com a 12 de Junho: loja de pedra cinza, sacada corrida de mureta em degraus e moradia salmão
    L, D = p.L, p.D; r, f, g = 0xd9c0b2, 0xd8c8be, 0x94928d; a = 8.7; y1 = 3.95; k = 0xeeeeea; H = 6.8
    parede(p, 0, a, p.low, y1, g, [V_(.75, .05, 3.15, 2.3, n=4, pf=2, cq=0x4a4d50, ramo=1), V_(4.65, .05, 3.15, 2.3, n=2, pf=1, cq=0xd9dad8, ramo=0)], mat='granito'); parede(p, a, L, p.low, y1, r, [dict(t='r', x=a + .05, y=.05, w=.9, h=2.3, pc=k), dict(t='j', x=a + .05, y=2.75, w=.85, h=.6, n=3, cq=k, fino=1, ps=0), dict(t='r', x=10.3, y=.02, w=4.35, h=2.4, pc=0xd9dad8, passo=.2)])
    for x in (.75, 4.65): # bandeira de vidro em cima da vitrine
        p.mat('alu', k); p.cx(x, x + 3.15, 2.92, 3.4, 0, .05, 0, 't'); p.mat('vidro', 0xffffff, 60.5, 3, .4); [p.quad((x + .06 + i * .775, 3.0, .055), (x + .765 + i * .775, 3.0, .055), (x + .765 + i * .775, 3.32, .055), (x + .06 + i * .775, 3.32, .055)) for i in range(4)]
    p.mat('liso', 0xe2dfd4); [p.cx(4.72 + i * .19, 4.86 + i * .19, .1, 2.28, -.26, -.24, 0, 't') for i in range(16)] # persiana clara
    p.mat('liso', 0x7b7974); [p.quad((0, y - .006, .006), (a, y - .006, .006), (a, y + .006, .006), (0, y + .006, .006)) for y in (2.5, 2.86, 3.46)]
    texto(p, 'MAXIMIANO', 2.55, 2.58, .2, .03, 0xe3e3e0, larg=2.1); p.mat('liso', 0xc9ae72); [chapa(p, [(.95, 2.72 - q), (1.12, 2.6 - q), (1.29, 2.72 - q), (1.29, 2.78 - q), (1.12, 2.67 - q), (.95, 2.78 - q)], .0, .03) for q in (0, .1)]
    fx(p, 0x7d7c79, a + .95, 10.3, .02, 2.5, 0, .05, mt='granito', t='t'); fx(p, 0x7d7c79, 14.65, L, .02, 2.5, 0, .05, mt='granito', t='t'); fx(p, 0x7d7c79, 10.3, 14.65, 2.42, 2.55, 0, .05, mt='granito', t='t'); fx(p, 0x1f2022, .1, a, 3.72, 3.93, 0, .7, t='t'); split(p, 7.1, 2.85, 0)
    lj = [J(q, 1.1, 1.5, 1.2, n=2, cq=k) for q in (4, 9)]; tres(p, 0, L, -D, 0, p.low, y1, r, lj, [J(9.8, .9, 2.2, 1.6, n=3, cq=0x4a4d50), J(3, 1.1, 1.5, 1.2, n=2, cq=k)], lj)
    # sacada: laje com frisos e mureta em degraus
    for y, z in ((3.95, .8), (4.2, .9), (4.55, .95)): fx(p, f if y > 4.5 or y < 4 else r, -.1, L + .1, y, y + (.25 if y < 4 else .35 if y < 4.5 else .2), -.1, z, mt='reboco')
    p.mat('reboco', f); m = 4.75
    for P in ([(-.1, m), (2.0, m), (1.5, 5.0), (.7, 5.35), (-.1, 5.35)], [(3.4, m), (5.2, m), (4.75, 5.3), (3.95, 5.3)], [(7.0, m), (8.9, m), (8.9, 5.35), (8.0, 5.35)], [(11.4, m), (12.1, m), (11.5, 5.0), (11.4, 5.0)], [(13.6, m), (L + .1, m), (L + .1, 5.35), (14.6, 5.35)]): chapa(p, P, .72, .92)
    for x0, x1 in ((.6, 8.2), (11.5, 14.7)): p.mat('alu', 0xe4e5e4); p.tubo([(x0, 5.3, .82), (x1, 5.3, .82)], .03, 6)
    for x in (-.1, L - .1): fx(p, f, x, x + .2, m, 5.3, -.1, .75, mt='reboco')
    with p.em(mv(0, y1, 0)): # andar de cima: parede recuada nas pontas, volume do meio na frente
        h = H - y1; parede(p, 0, 8.8, 0, h, r, [*jv(.95, .75, 2.95, 1.35), *jv(5.0, .75, 2.95, 1.35)], z=-.55, base=0); parede(p, 11.4, L, 0, h, r, jv(11.8, .75, 2.5, 1.35), z=-.55, base=0)
        parede(p, 8.8, 11.4, 0, h + .55, r, [J(9.25, 1.3, .5, 1.25, n=1, cq=0x55504c), J(10.45, 1.3, .5, 1.25, n=1, cq=0x55504c)], z=.12, base=0); p.mat('reboco', r)
        for x, s in ((8.8, -1), (11.4, 1)): p.quad(*([(x, 0, -.55), (x, 0, .12), (x, h + .5, .12), (x, h + .5, -.55)] if s < 0 else [(x, 0, .12), (x, 0, -.55), (x, h + .5, -.55), (x, h + .5, .12)]))
        tres(p, 0, L, -D, -.55, 0, h, r, [J(q, .95, 1.5, 1.2, n=2, cq=k) for q in (3, 8.5)], [*jv(8.6, .85, 2.4, 1.3), J(3, .95, 1.5, 1.2, n=2, cq=k)], [J(q, .95, 1.5, 1.2, n=2, cq=k) for q in (3, 9)])
    # platibanda grossa em dois pedaços, com a telha do meio entre eles e a empena curva atrás
    for x0, x1, yy in ((-.15, 8.75, 8.5), (11.45, L + .15, 8.4)): fx(p, r, x0, x1, H, yy, -D - .1, .75, mt='reboco'); fx(p, 0x7a6054, x0 - .06, x1 + .06, yy, yy + .07, -D - .16, .82, mt='zinco')
    fx(p, r, 8.7, 11.5, H, 8.3, -D, -1.2, mt='reboco'); telhadinho(p, 8.6, 11.55, -1.2, .45, 7.35, 7.8, 0xa9705a)
    p.mat('reboco', 0xd9b9a2); C = [(7.6 + 5.2 * t, 8.4 + 1.35 * math.sin(math.pi * (.12 + .76 * t))) for t in np.linspace(1, 0, 9)]; chapa(p, [(7.6, 8.3), (12.8, 8.3), *C], -8.2, -7.9)
    p.mat('zinco', 0x7b5444); [p.quad((a_, b_, -7.7), (c_, d_, -7.7), (c_, d_, -12.5), (a_, b_, -12.5)) for (c_, d_), (a_, b_) in zip([(x, y + .05) for x, y in C], [(x, y + .05) for x, y in C][1:])]
    def par(): p.mat('zinco', 0x9a9c9a); p.tubo([(0, 0, 0), (0, .9, 0)], .035, 6); A = np.array([[(q * .7 * math.cos(b), 1.0 + q * .5 + .28 * q * q, q * .7 * math.sin(b) + .1) for q in (0, .5, 1)] for b in np.linspace(0, 2 * math.pi, 13)]); p.fita(A, range(13), [0, .4, .8]); p.fita(A, range(13), [0, .4, .8], inv=1)
    p.peca(('par',), 3, 8.5, -5, par); suporte(p, 9.95, 6.9, .14); medidor(p, 9.72, 1.0, .06, 1); solido(p, 0, L, -D, 0, -1, 8.5); solido(p, -.1, L + .1, 0, .95, 3.9, 5.3)
def patiomaximiano(p): # recuo todo de paralelepípedo, vagas riscadas e correntinha na lateral da esquina
    L = p.L; tapete(p, 0, L, -4.8, -.05, 'ladrilho', 0x8d8a84, .05); p.mat('liso', 0xdcdad2); [p.quad((x - .04, .07, -.4), (x + .04, .07, -.4), (x + .04 + .5, .07, -4.4), (x - .04 + .5, .07, -4.4)) for x in (3.2, 6.6, 9.8)]
    for i in range(3): z = -.5 - 1.9 * i; p.mat('zinco', 0x8a8d90); p.tubo([(.12, -.3, z), (.12, .85, z)], .04, 6, 0, 1); solido(p, .06, .18, z - .06, z + .06, -1, .85)
    for i in range(2): z = -.5 - 1.9 * i; tuboes(p, [(.12, .8, z), (.12, .55, z - .95), (.12, .8, z - 1.9)], 0x6d7073, .013, 4)
def sobradoamarelo(p): # sobrado bege amarelado em dois corpos: sacada à esquerda, corpo mais alto da garagem à direita
    L, D = p.L, p.D; c = 0xd4cfb0; b = 0xeceae2; k = 0x2e3134; a = 8.1; zg = .6
    lt = [J(q, 1.0, 1.4, 1.1, n=2, cq=W1) for q in (3, 8)]
    parede(p, 0, a, p.low, 3.1, c, [VN(1.0, 1.0, .75, 1.15), J(1.75, 1.0, .75, 1.15, n=1, cq=W1), dict(t='j', x=3.8, y=2.45, w=1.0, h=.42, n=2, cq=k, fino=1), VN(5.3, .75, .65, 1.65), J(5.95, .75, .65, 1.65, n=1, cq=W1), P_(7.05, .85, 2.2, pc=0xe9e8e3)])
    tres(p, 0, a, -D, 0, p.low, 3.1, c, (), lt, [J(3, 1, 1.4, 1.1, n=2, cq=W1)])
    with p.em(mv(0, 3.1, 0)):
        parede(p, 0, 4.0, 0, 3.0, c, [J(.6, 1.6, .5, .5, n=1, cq=k), J(2.5, .95, .7, 1.2, n=1, cq=k)], z=-.3, base=0); parede(p, 4.0, a, 0, 3.0, c, [J(4.6, .15, 2.7, 2.2, n=3, cq=k, ps=0)], z=-1.2, base=0); p.mat('reboco', c); p.quad((4.0, 0, -.3), (4.0, 0, -1.2), (4.0, 3.0, -1.2), (4.0, 3.0, -.3))
        tres(p, 0, a, -D, -.3, 0, 3.0, c, (), lt, [J(3, .95, 1.4, 1.1, n=2, cq=W1)])
    fx(p, b, -.35, a, 3.0, 3.18, -.3, 1.05, mt='reboco', t=''); p.mat('reboco', c); chapa(p, [(2.4, 3.18), (a, 3.18), (a, 3.95), (3.3, 3.95), (2.9, 3.6), (2.4, 3.5)], .85, 1.03); tuboes(p, [(3.3, 4.12, .94), (a, 4.12, .94)], 0xe9e9e6, .028, 6); [tuboes(p, [(x, 3.9, .94), (x, 4.12, .94)], 0xe9e9e6, .02, 5) for x in (3.4, 5.0, 6.6, 7.95)]
    fx(p, b, 3.0, a, 6.1, 6.35, -1.3, 1.1, mt='reboco'); fx(p, b, -.35, 3.0, 5.95, 6.1, -.4, .3, mt='reboco'); p.mat('reboco', c); chapa(p, [(-.1, 6.05), (3.6, 6.05), (3.6, 7.35)], -.5, -.3); telha(p, (-.5, 5.98, -D - .3), (-.5, 5.98, -.1), (3.7, 7.45, -.1), (3.7, 7.45, -D - .3), 0x9a9994, 'fibro')
    telha(p, (3.7, 7.4, -D - .3), (3.7, 7.45, -1.1), (a, 6.4, -1.1), (a, 6.4, -D - .3), 0x9a9994, 'fibro'); p.mat('reboco', c); chapa(p, [(3.6, 6.1), (a, 6.1), (a, 6.35), (3.6, 7.38)], -1.35, -1.15); p.mat('reboco', c); p.quad((3.6, 6.05, -.3), (3.6, 6.05, -1.3), (3.6, 7.35, -1.3), (3.6, 7.35, -.3))
    p.mat('reboco', c); p.quad((a, 5.9, -D), (0, 5.9, -D), (0, 6.05, -D), (a, 6.35, -D)); chapa(p, [(0, 6.05), (a, 6.05), (a, 6.35), (3.6, 7.35)], -D, -D + .15)
    parede(p, a, L, p.low, 7.7, c, [dict(t='r', x=8.75, y=.02, w=4.0, h=2.7, pc=0xeeeeec, passo=.2), J(10.1, 4.9, .75, 1.15, n=1, cq=k), J(11.8, 4.9, .75, 1.15, n=1, cq=k)], z=zg); tres(p, a, L, -D, zg, p.low, 7.7, c, [J(4, 1.0, 1.4, 1.1, n=2, cq=W1), J(4, 4.6, 1.4, 1.1, n=2, cq=W1), J(9, 4.6, 1.4, 1.1, n=2, cq=W1)], (), [J(2, 4.6, 1.4, 1.1, n=2, cq=W1)])
    p.mat('reboco', c); chapa(p, [(a, 7.7), (L, 7.7), (L, 8.35), (11.6, 8.5), (a, 9.3)], zg - .18, zg); p.mat('reboco', b)
    for (x0, y0), (x1, y1) in (((a - .1, 9.3), (11.6, 8.5)), ((11.6, 8.5), (L + .1, 8.35))): p.quad((x0, y0, zg + .1), (x1, y1, zg + .1), (x1, y1 + .16, zg + .1), (x0, y0 + .16, zg + .1)); p.quad((x0, y0 + .16, zg + .1), (x1, y1 + .16, zg + .1), (x1, y1 + .16, zg - .3), (x0, y0 + .16, zg - .3)); p.quad((x0, y0, zg - .3), (x1, y1, zg - .3), (x1, y1, zg + .1), (x0, y0, zg + .1))
    telha(p, (L + .1, 7.75, zg - .2), (L + .1, 7.75, -D), (a, 8.7, -D), (a, 8.7, zg - .2), 0x9a9994, 'fibro'); p.mat('reboco', c); p.quad((a, 6.0, -D), (a, 6.0, zg - .1), (a, 8.65, zg - .1), (a, 8.65, -D)); chapa(p, [(a, 7.7), (L, 7.7), (a, 8.65)], -D, -D + .15)
    p.mat('liso', 0xbdb898)
    for x0, x1, z, ys in ((a, L, zg, (3.2, 4.5, 6.4)), (0, a, 0, (.5,))): [p.quad((x0, y - .015, z + .008), (x1, y - .015, z + .008), (x1, y + .015, z + .008), (x0, y + .015, z + .008)) for y in ys]
    arandela(p, 6.85, 2.3); suporte(p, a + .3, 6.0, zg); solido(p, 0, a, -D, 0, -1, 7); solido(p, a, L, -D, zg, -1, 8.5); solido(p, 0, a, 0, 1.05, 2.9, 4)
def jardimamarelo(p): # mureta bege com grade branca de ripa até a garagem, pedrisco, arbusto podado e a árvore redonda na divisa
    L = p.L; c = 0xc9c3a6; w = 0xeeeeea; g = 8.6; mureta(p, 1.3, g, .5, c, capa=0xd9d5c2); grade_(p, 1.3, g, .55, 1.35, w, -.07, .13, 'v', 1.85, .018); solido(p, 1.3, g, -.2, 0, -1, 1.35)
    with p.em(mv(g, 0, 0, math.pi / 2)): mureta(p, 0, 4.9, .5, c, capa=0xd9d5c2); grade_(p, 0, 4.9, .55, 1.35, w, -.07, .13, 'v', 2.0, .018)
    solido(p, g - .2, g, -4.9, 0, -1, 1.35); fx(p, c, 0, 1.25, -.5, 1.35, -.4, 0, mt='reboco', t='b'); solido(p, 0, 1.25, -.4, 0, -1, 1.35); medidor(p, .2, .65, 0, 2)
    tapete(p, 0, g, -5.6, -.2, 'concreto', 0xb8b3a4, .04); tapete(p, 1.5, 6.4, -4.2, -.6, 'grama', 0xffffff, .07); tapete(p, g, L, -5.4, -.02, 'ladrilho', 0x8d8a84, .05)
    planta(p, 'buxinho', 3.6, -2.2, 1.9); planta(p, 'arb', 5.6, -2.6, .75, 1); planta(p, 'buxinho', 2.3, -1.2, 1.4); planta(p, 'buxinho', 4.6, -1.0, 1.0); planta(p, 'vasobuxo', 7.4, -4.6, 1.3); canteiro(p, 1.6, 6, -4, -3.2, 4, 12, 0)
    tapete(p, 12.9, L, -4.6, -.6, 'grama', 0xffffff, .08); planta(p, 'ligustro', 13.9, -2.3, .88, 1); solido(p, 13.75, 14.05, -2.45, -2.15, -1, 3)
def casaverde(p): # casa térrea verde-clara de empena larga: varanda de carro, janela de veneziana, alpendre e parede vazada branca
    L, D = p.L, p.D; y = .2; c = 0xa8c0a5; b = 0xeceae4; e = 9.0; p.mat('concreto', 0xa39d92); p.cx(-.1, L + .1, -1.5, y, -D, .1)
    with p.em(mv(0, y, 0)):
        corpo(p, 0, L, -D, 0, 2.95, c, [dict(t='o', x=.25, y=.0, w=3.3, h=2.45, d=5.2, fc=c, piso=0xa8a39a, vs=[P_(1.3, .9, 2.1, pc=0xe4e2dc)]), *jv(4.3, .9, 2.0, 1.25), dict(t='o', x=6.9, y=.0, w=5.3, h=2.45, d=1.5, fc=c, piso=0x9d9489, vs=[P_(7.4, .95, 2.15, pc=0xe9e8e4)])], lados([J(q, 1, 1.4, 1.1, n=2, cq=W1) for q in (3, 7.5, 11.5)]), lados([J(q, 1, 1.4, 1.1, n=2, cq=W1) for q in (3, 8)]), lados([J(q, 1, 1.4, 1.1, n=2, cq=W1) for q in (3, 8.5)]), y0=0)
        p.mat('vidro', 0xffffff, 33.5, 1, 1); p.quad((7.6, 1.0, -1.435), (8.15, 1.0, -1.435), (8.15, 1.95, -1.435), (7.6, 1.95, -1.435)); cobogo(p, e, .0, 3.15, 2.4, -.03)
        duas_aguas(p, 0, L, -D, 0, 2.95, 1.75, .7, 0x9c7a68, 'telha', c, 1, b, .75); fx(p, b, 6.7, 8.9, 2.45, 2.62, 0, 1.0, mt='reboco', t='t'); p.mat('liso', 0x7f9d7e); p.disco(L / 2, 3.7, .012, .2, 12); arandela(p, 6.6, 1.9)
    solido(p, 0, .25, -D, 0, -1, 3.2); solido(p, 3.55, 6.9, -D, 0, -1, 3.2); solido(p, 6.9, L, -D, -1.5, -1, 3.2); solido(p, .25, 3.55, -D, -5.2, -1, 3.2); solido(p, e, L, -.2, .05, -1, 3.2); solido(p, 0, L, -5.3, .1, -1.5, y)
def jardimverde(p): # mureta cinza-azulada com grade branca de ripa, portão de correr, palmeirinha cheia e o arco no caminho
    L = p.L; c = 0x7d8790; w = 0xefefec; portao_(p, .2, 4.2, 1.6, w, 2, -.07, .13); solido(p, .2, 4.2, -.14, 0, -1, 1.6)
    for a, b in ((4.3, 7.5), (8.9, L)): mureta(p, a, b, .7, c, capa=0xe2e3e1); grade_(p, a, b, .75, 1.55, w, -.07, .13, 'v', 1.8, .018); solido(p, a, b, -.2, 0, -1, 1.55)
    portao_(p, 7.55, 8.85, 1.55, w, 1, -.07, .13); solido(p, 7.55, 8.85, -.14, 0, -1, 1.55); tapete(p, .1, 4.25, -7.3, .0, 'concreto', 0xa09a90, .05); tapete(p, 4.3, L, -7.2, -.2, 'grama', 0xffffff, .05); tapete(p, 7.6, 8.8, -7.2, 0, 'ladrilho', 0xb3aca0, .08)
    for x in (7.5, 8.9): tuboes(p, [(x, -.2, -2.6), (x, 1.7, -2.6)], w, .025, 5); solido(p, x - .05, x + .05, -2.65, -2.55, -1, 1.7)
    for dz in (-.0, -.5): tuboes(p, [(8.2 + .7 * math.cos(t), 1.7 + .7 * math.sin(t), -2.6 + dz) for t in np.linspace(0, math.pi, 9)], w, .025, 5)
    planta(p, 'palm', 6.0, -2.2, .5, 1); planta(p, 'azaleia', 7.2, -2.8, 1.1); planta(p, 'hortensia', 9.4, -2.8, 1.1); canteiro(p, 9.6, L - .5, -1.3, -.6, 5, 33, 0); planta(p, 'buxinho', 10.6, -4.6, 1.5); planta(p, 'extremosa', 12.6, -3.2, .6, 1)
def terreno(p): # lote arborizado da esquina: muro de bloco sem reboco com fios em cima e duas árvores grandes escuras
    L = p.L; c = 0x9a978f; h = 1.6; bloco_(p, 0, L, h, c); solido(p, 0, L, -.2, 0, -1, h); tapete(p, 0, L, -26, -.2, 'grama', 0xffffff, .03, 4)
    with p.lado('d', z0=-26): bloco_(p, .1, 9, h, c); bloco_(p, 12, 26, h, c); portao_(p, 9.05, 11.95, 1.7, 0x7a4a35, 2, -.07, .15)
    solido(p, L - .2, L, -26, 0, -1, h)
    def moi(): p.mat('zinco', 0x7f8284); p.tubo([(0, h - .1, -.07), (0, h + .5, -.07)], .02, 4)
    for x in np.linspace(.2, L - .2, 7): p.peca(('moi',), x, 0, 0, moi)
    for y in (.18, .33, .47): tuboes(p, [(.2, h + y, -.07), (L - .2, h + y, -.07)], 0x7f8284, .006, 3)
    for t, x, z, s in (('mata2', 4.2, -5.2, 1.0), ('mata2', 11.4, -5.6, .98), ('mata2', 7.8, -12, .95), ('ligustro', 1.6, -9, .9), ('mata2', 12.4, -17, .9), ('mata2', 4.2, -20, .85), ('bana', 9.4, -18, .9), ('touceira', 2.0, -1.6, 1.0), ('touceira', 7.6, -1.2, .9), ('arb', 14.2, -1.8, .6), ('arb', 9.2, -1.6, .55)): planta(p, t, x, z, s, 1)
# ---------- trecho 1, lado sudeste: Praça da Família ----------
S = lambda s: 67 - s
Z = lambda o: 6.75 - o
def telapreta(p, x0, z0, x1, z1, h): # tela alta da quadra: poste quadrado de concreto e malha preta aberta
    W = math.dist((x0, z0), (x1, z1)); n = max(1, round(W / 4.6)); w = W / n; r = math.atan2(-(z1 - z0), x1 - x0); K = '#%.2f' % w
    def post(): p.mat('concreto', 0xb3aea3); p.cx(-.09, .09, -.4, h + .1, -.09, .09, 0, 'b')
    def f():
        p.mat('liso', 0x26282a); [p.cx(.09, w - .09, y - .02, y + .02, -.02, .02, 0, 'ed') for y in (.2, h / 2, h - .05)]
        for q in np.arange(.4, w, .42): [p.quad((q - s * .01, .2, 0), (q + s * .01, .2, 0), (q + s * .01, h, 0), (q - s * .01, h, 0)) for s in (1, -1)]
        for y in np.arange(.65, h - .1, .45): [p.quad((w / 2 - s * w / 2, y - .009, 0), (w / 2 + s * w / 2, y - .009, 0), (w / 2 + s * w / 2, y + .009, 0), (w / 2 - s * w / 2, y + .009, 0)) for s in (1, -1)]
    for i in range(n + 1): p.peca(('pqd', h), x0 + (x1 - x0) * i / n, 0, z0 + (z1 - z0) * i / n, post, mv(0, 0, 0, r))
    for i in range(n): p.peca(('tpr', K, h), x0 + (x1 - x0) * i / n, 0, z0 + (z1 - z0) * i / n, f, mv(0, 0, 0, r))
def praca(p): # gramado em talude, mata fechada na frente da quadra de tela preta, moita de flor roxa e o poste dos refletores
    L = p.L; pv, gr = 0x8d887f, 0xffffff; T = lambda s0, s1, o0, o1, mt, c, y, k=3.: tapete(p, S(s1), S(s0), Z(o1), Z(o0), mt, c, y, k)
    T(5.6, 67, 20.6, 36, 'ladrilho', pv, .03, 4); T(5.6, 34.6, 6.95, 11.0, 'grama', gr, .07); T(7.6, 14.6, 11, 35, 'grama', gr, .07); T(34.6, 38.8, 6.75, 20.6, 'ladrilho', pv, .04); T(65.6, 67, 6.75, 20.6, 'grama', gr, .05)
    p.mat('concreto', 0xb9b4a8)
    for a, b in ((5.6, 34.6), (38.8, 67)): p.cx(S(b), S(a), -.3, .15, Z(6.85) - .06, Z(6.85) + .06, 0, 'b')
    T(16, 33.4, 11.6, 35.4, 'concreto', 0xcbb88b, .09); h = 7.0
    telapreta(p, S(33.6), Z(11.4), S(15.8), Z(11.4), h); telapreta(p, S(15.8), Z(11.4), S(15.8), Z(35.6), h); telapreta(p, S(15.8), Z(35.6), S(33.6), Z(35.6), h); telapreta(p, S(33.6), Z(35.6), S(33.6), Z(14.4), h)
    for a, b, c, d in ((15.7, 33.7, 11.3, 11.5), (15.7, 33.7, 35.5, 35.7), (15.7, 15.9, 11.4, 35.6), (33.5, 33.7, 14.4, 35.6)): solido(p, S(b), S(a), Z(d), Z(c), -1, h)
    p.mat('zinco', 0xd9dbd8)
    for o in (13.2, 33.8): p.tubo([(S(26.7), -.2, Z(o)), (S(26.7), 2.1, Z(o)), (S(22.7), 2.1, Z(o)), (S(22.7), -.2, Z(o))], .05, 7, .08)
    T(38.4, 54.4, 22.0, 35.6, 'borracha', 0x4f8f86, .09); rampinha(p, S(65.6), S(38.8), Z(10.4), Z(6.95), .1, .4, 'grama', gr)
    # poste quadrado de concreto com cruzeta e dois refletores
    x, z = S(53), Z(9.6); fx(p, 0xb7b2a6, x - .14, x + .14, -.3, 9.2, z - .14, z + .14, mt='concreto', t='b'); fx(p, 0x8d8a82, x - 1.1, x + 1.1, 8.9, 9.05, z - .06, z + .06, mt='concreto'); solido(p, x - .14, x + .14, z - .14, z + .14, -1, 9)
    for q in (-.95, .95): fx(p, 0x55585a, x + q - .24, x + q + .24, 9.05, 9.5, z - .1, z + .16, mt='alu', t='b'); p.mat('luz', 0xfff0d0); p.quad((x + q - .2, 9.1, z + .17), (x + q + .2, 9.1, z + .17), (x + q + .2, 9.45, z + .17), (x + q - .2, 9.45, z + .17))
    for t, s, o, k in (('mata2', 8.4, 9.4, .74), ('rua', 11.2, 8.8, .9), ('mata2', 14.2, 9.6, .8), ('ligustro', 17.0, 8.6, 1.2), ('mata2', 20.0, 9.4, .72), ('rua', 22.6, 8.6, .95), ('ligustro', 25.2, 9.0, 1.2), ('ligustro', 9.8, 13.4, 1.1), ('mata2', 11, 19, .7), ('jeriva', 11, 25, .8), ('ligustro', 10.6, 31, 1.0), ('extremosa', 27.6, 8.8, .8), ('extremosa', 30.2, 9.2, .75), ('extremosa', 32.8, 8.8, .8), ('hortensia', 26.6, 7.9, 1.6), ('hortensia', 29.0, 7.8, 1.8), ('hortensia', 31.4, 7.9, 1.7), ('hortensia', 33.6, 8.0, 1.5), ('hortensia', 34.0, 9.6, 1.7), ('ligustro', 36.4, 30, .55), ('azaleia', 66, 24, 1.2), ('azaleia', 66, 28, 1.1)): planta(p, t, S(s), Z(o), k, 1)
    for s, o, k in ((41.6, 8.8, 1.5), (45.6, 8.8, 1.9), (49.0, 8.6, 2.5), (50.2, 9.2, 2.1), (56.6, 8.8, 2.0), (61.0, 8.8, 1.6)): planta(p, 'hortensia', S(s), Z(o), k, 1) # moitas de flor roxa no talude
    planta(p, 'touceira', S(64.6), Z(8.4), 1.5, 1)
    for s, c in ((43.4, 0x3f74b8), (58.6, 0xd9b03a), (63, 0x3f74b8)): x, z = S(s), Z(7.9); fx(p, 0x7a5a40, x - .03, x + .03, -.1, .75, z - .03, z, mt='madeira'); fx(p, c, x - .28, x + .28, .5, .85, z, z + .03, mt='madeira'); recado(p, x - .24, x + .24, .55, .8, z + .032)
    for s, o, r in ((36.0, 19, 1.57), (36.0, 27, 1.57), (47, 21.6, 0)): banco(p, S(s), Z(o), r)
def pergolado(p): # entrada da praça: pergolado de madeira de pés coloridos e corrimão amarelo em rampa
    L, D = p.L, p.D; m = 0x8a6242; h = 2.9; cs = (0xe0b53a, 0x4f9a57, 0xc9473a)
    for i in range(3):
        z = -.3 - i * 2.2
        for x in (.2, L - .2): fx(p, cs[i], x - .08, x + .08, -.4, 1.1, z - .08, z + .08, mt='liso', t='b'); fx(p, m, x - .08, x + .08, 1.1, h, z - .08, z + .08, mt='madeira', t='b'); solido(p, x - .1, x + .1, z - .1, z + .1, -1, h)
    for x in (.2, L - .2): fx(p, m, x - .05, x + .05, h, h + .18, -D, .3, mt='madeira', t='')
    for z in np.arange(-D + .1, .3, .55): fx(p, 0x96704e, -.25, L + .25, h + .18, h + .3, z - .04, z + .04, mt='madeira', t='')
    for x in (.2, L - .2):
        for y in (.55, .95): tuboes(p, [(x, y, .6), (x, y, -4.7)], 0xe0b53a, .028, 6)
        [tuboes(p, [(x, -.2, z), (x, .95, z)], 0xe0b53a, .028, 6) for z in (.6, -1.4, -3.6)]; solido(p, x - .05, x + .05, -4.7, .6, -1, .95)
def skate(p): # pista de skate: laje um degrau acima, quarto de cano em cada ponta, caixote e pirâmide no meio
    L, D = p.L, p.D; c = 0xacaaa3; h = .4; am = 0xe0b53a; p.mat('concreto', c); p.cx(0, L, -.7, h, -D, 0, 0, 'b'); solido(p, 0, L, -D, 0, -1, h); p.mat('liso', 0x2b2c2d); p.cx(0, L, h - .14, h - .02, 0, .012, 0, 't'); R, H = 2.5, 1.6; n = 7; T = math.acos(1 - H / R); X = R * math.sin(T)
    for s in (0, 1):
        q = lambda x: x if s else L - x # s=1: rampa em x=0
        C = [(1.0 + X - R * math.sin(t), h + R * (1 - math.cos(t))) for t in np.linspace(0, T, n)]; z0, z1 = -D + .6, -.7; A = np.array([[(q(x), y, z) for z in (z1, z0)] for x, y in C]); p.mat('concreto', c); p.fita(A, np.arange(n) * .4, [0, z1 - z0], inv=s)
        p.quad(*((q(x), h + H, z) for x, z in (((0, z1), (1, z1), (1, z0), (0, z0)) if s else ((1, z1), (0, z1), (0, z0), (1, z0))))); P = [(0, h - .02), (1.0 + X, h - .02)] + C[1:] + [(0, h + H)]; P = [(q(x), y) for x, y in P]; P = P if s else P[::-1]; p.mat('concreto', 0x7f8182); chapa_(p, P, z0, z1); p.quad(*((q(0), y, z) for y, z in (((h, z0), (h, z1), (h + H, z1), (h + H, z0)) if s else ((h, z1), (h, z0), (h + H, z0), (h + H, z1)))))
        tuboes(p, [(q(1.0), h + H + .01, z1), (q(1.0), h + H + .01, z0)], am, .035, 6)
        for y in (.55, 1.0): tuboes(p, [(q(1.0), h + H + y, z1), (q(.06), h + H + y, z1), (q(.06), h + H + y, z0), (q(1.0), h + H + y, z0)], am, .028, 5)
        for x, z in ((.06, z1), (.06, (z0 + z1) / 2), (.06, z0), (1.0, z1), (1.0, z0)): tuboes(p, [(q(x), h + H, z), (q(x), h + H + 1.0, z)], am, .028, 5)
        for i in range(n - 1): a, b = sorted((q(0), q((C[i][0] + C[i + 1][0]) / 2))); solido(p, a, b, z0, z1, -1, C[i][1] * .5 + C[i + 1][1] * .5)
        a, b = sorted((q(0), q(1.0))); solido(p, a, b, z0, z1, -1, h + H)
    fx(p, c, 7.2, 10.4, h, h + .5, -3.4, -2.2, mt='concreto', t='b'); [fx(p, 0x2b2c2d, 7.17, 10.43, h + .44, h + .52, z - .03, z + .03) for z in (-3.4, -2.2)]; solido(p, 7.2, 10.4, -3.4, -2.2, -1, h + .5)
    x0, x1, z0, z1, k, y = 12.4, 17.4, -7.2, -2.6, 1.5, h + .75; B, U = [(x0, z1), (x1, z1), (x1, z0), (x0, z0)], [(x0 + k, z1 - k), (x1 - k, z1 - k), (x1 - k, z0 + k), (x0 + k, z0 + k)]; p.mat('concreto', 0xb8b6ae)
    for i in range(4): j = (i + 1) % 4; p.quad((B[i][0], h, B[i][1]), (B[j][0], h, B[j][1]), (U[j][0], y, U[j][1]), (U[i][0], y, U[i][1]))
    p.quad(*((a, y, b) for a, b in U)); [solido(p, x0 + k * f, x1 - k * f, z0 + k * f, z1 - k * f, -1, h + .75 * f) for f in (.2, .5, .8, 1)]
def chapa_(p, P, z0, z1): # só as duas faces do contorno
    F = orelhas(P); p._p([(x, y, z1) for x, y in P], [(0, 0, 1)] * len(P), P, F); p._p([(x, y, z0) for x, y in P], [(0, 0, -1)] * len(P), P, [(a, c, b) for a, b, c in F])
def quiosque(p): # quiosque quadrado de telha de barro fechado com lona preta
    L, D = p.L, p.D; y = .15; h = 2.6; p.mat('concreto', 0xb0a99b); p.cx(-.2, L + .2, -.6, y, -D - .2, .2, 0, 'b'); solido(p, -.2, L + .2, -D - .2, .2, -1, y); quatro_aguas(p, 0, L, -D, 0, h, 1.7, .8, 0x9a7766, forro=0x6f523e, calhas=0); q = 0x25272a
    for x in (0, L):
        for z in (0, -D): fx(p, 0x7a5a40, x - .09, x + .09, y, h, z - .09, z + .09, mt='madeira', t='bc'); solido(p, x - .1, x + .1, z - .1, z + .1, -1, h)
    for x0, x1, z0, z1 in ((.09, L - .09, -.02, .02), (-.02, .02, -D + .09, -.09), (L - .02, L + .02, -D + .09, -.09)): fx(p, q, x0, x1, y + .05, h - .1, z0, z1, t=''); solido(p, x0, x1, z0, z1, -1, h)
    p.mat('liso', 0x3a3d40); [p.quad((x - .015, y + .1, .024), (x + .015, y + .1, .024), (x + .015, h - .15, .024), (x - .015, h - .15, .024)) for x in np.arange(.9, L, .9)]
def casinha(p): # casinha amarela de telha vermelha do parquinho e o brinquedo de plástico roxo
    p.mat('liso', 0xe3b93c); chapa(p, [(0, 0), (.45, 0), (.45, 1.1), (1.05, 1.1), (1.05, 0), (1.7, 0), (1.7, 1.3), (.85, 1.95), (0, 1.3)], -1.4, 0); p.mat('liso', 0xc23f34); [p.quad(*q) for q in (((-.15, 1.2, .12), (.85, 2.0, .12), (.85, 2.0, -1.52), (-.15, 1.2, -1.52)), ((.85, 2.0, .12), (1.85, 1.2, .12), (1.85, 1.2, -1.52), (.85, 2.0, -1.52)))]; [p.quad(*q[::-1]) for q in (((-.15, 1.18, .12), (.85, 1.98, .12), (.85, 1.98, -1.52), (-.15, 1.18, -1.52)), ((.85, 1.98, .12), (1.85, 1.18, .12), (1.85, 1.18, -1.52), (.85, 1.98, -1.52)))]; solido(p, 0, 1.7, -1.4, 0, -1, 1.9)
    p.mat('liso', 0x7d56a6); p.tubo([(3.2, .5, .2), (3.2, .5, -1.8)], .5, 12); p.tubo([(3.2, .5, -1.8), (3.2, .5, .2)], .46, 12); solido(p, 2.7, 3.7, -1.8, .2, -1, 1)
# ---------- trecho 2, lado noroeste ----------
def casamoderna(p): # casa branca de laje reta: volume térreo comprido à esquerda e sobrado com pé-direito duplo de vidro sobre a entrada
    L, D = p.L, p.D; c = 0xdadade; g = 0xa3a3aa; mr = 0x4a3a2e; a, b = 7.2, 18.6; H = 7.3; b_ = b - a
    ja = lambda *q: lados([J(x, 1, 1.6, 1.1, n=2, cq=PR) for x in q])
    corpo(p, 0, a, -D, -3.4, 3.0, c, [J(.6, .9, 3.6, 1.5, n=3, cq=PR)], [], [J(D - 3.4 - 4.2, .9, 3.9, 1.5, n=3, cq=PR), *ja(2, 6)], ja(2)); fx(p, 0xd2d2d6, -.35, a, 3.0, 3.35, -D - .3, -2.9, mt='reboco', t='d')
    parede(p, a + 2.4, b, p.low, 3.1, c, [dict(t='r', x=11.5, y=.02, w=6.0, h=2.65, pc=mr, passo=.12)]); parede(p, a, a + 2.4, p.low, 3.1, c, [dict(t='p', x=a + .55, y=.02, w=1.3, h=2.5, pc=0x6b3e26)], z=-1.5)
    parede(p, a + 2.4, b, 3.1, H, c, [dict(t='l', x=11.35, y=4.6, w=2.5, h=1.1, cq=0x6a5444), J(15.2, 4.55, 1.15, 1.2, n=1, cq=PR)], base=0); parede(p, a, a + 2.4, 3.1, H, c, [J(a + .25, 3.35, 1.95, 3.3, n=2, cq=PR, ps=0)], z=-1.0, base=0)
    p.mat('reboco', c); p.quad((a + 2.4, p.low, -1.5), (a + 2.4, p.low, 0), (a + 2.4, H, 0), (a + 2.4, H, -1.5)); fx(p, c, a, a + 2.4, 3.0, 3.12, -1.5, -.9, mt='reboco', t='t'); fx(p, c, a - .02, a + .22, -.6, H, -1.6, .0, mt='reboco', t='b')
    tres(p, a, b, -D, -1.5, p.low, H, c, [*ja(2.5, 8), *lados([J(q, 4.4, 1.6, 1.2, n=2, cq=PR) for q in (2.5, 8)])], lados([J(q, 4.4, 1.6, 1.2, n=2, cq=PR) for q in (3, 9)]), lados([J(q, y, 1.6, 1.2, n=2, cq=PR) for q in (2, 7) for y in (1, 4.4)])); p.mat('reboco', c); p.quad((b, p.low, 0), (b, p.low, -1.5), (b, H, -1.5), (b, H, 0))
    fx(p, 0xcfcfd3, a - .5, b + .9, H, H + .6, -D - .3, .9, mt='reboco'); fx(p, 0x8f9195, a - .52, b + .92, H + .6, H + .66, -D - .32, .92, mt='zinco', t='b'); fx(p, 0xd2d2d6, 9.2, 13.4, H + .6, H + 1.7, -9, -4.5, mt='reboco', t='b')
    fx(p, 0x202224, a + .1, a + .45, H + .6, H + 2.0, -2.2, -1.85, mt='zinco', t='b'); fx(p, g, b, L, -.6, 2.3, -8, -1.2, mt='reboco', t='b'); arandela(p, 11.2, 2.2); fx(p, 0xc9c7c0, a + .2, a + 2.4, -.6, .02, -1.5, .1, mt='granito', t='b')
    solido(p, 0, a, -D, -3.4, -1, 3.3); solido(p, a, a + 2.4, -D, -1.5, -1, 7.9); solido(p, a + 2.4, b, -D, 0, -1, 7.9); solido(p, b, L, -8, -1.2, -1, 2.3); solido(p, a + .2, a + 2.4, -1.5, .1, -1, .02)
def bromelia(p, x, z, s=1): 
    def f():
        for i in range(12): a = i * 2.4; c, q = math.cos(a), math.sin(a); r = .34 if i % 2 else .24; p.mat('grama', 0x6f8f45 if i > 5 else 0xc23a2c); y = .3 if i > 5 else .48; dupla(p, (-q * .05, 0, -c * .05), (q * .05, 0, c * .05), (c * r + q * .02, y, -q * r + c * .02), (c * r - q * .02, y, -q * r - c * .02), n=(c * .3, .9, -q * .3))
    M = np.eye(4); M[:3, :3] *= s; p.peca(('bro',), x, .0, z, f, M)
def frentemoderna(p): # muro cinza alto, portão de madeira, floreira de bromélias, pórtico da entrada e rampa de pedra
    L = p.L; g = 0xa3a3aa; w = 0xd8d8dc; h = 2.2; mureta(p, 0, 4.1, h, g, capa=0x8d8d94); mureta(p, 7.3, 7.6, h, g, capa=0x8d8d94, e=.3); solido(p, 0, 4.1, -.2, 0, -1, h); solido(p, 7.3, 7.6, -.3, 0, -1, h)
    p.mat('madeira', 0x6a4c3a); n = 11 # portão de tábuas deitadas
    for i in range(n): p.cx(4.12, 7.28, .06 + i * .19, .06 + i * .19 + .175, -.12, -.06, 0, '')
    fx(p, 0x4a2a1a, 5.66, 5.74, .04, 2.16, -.06, -.04, t='t'); solido(p, 4.1, 7.3, -.15, 0, -1, h)
    mureta(p, 7.6, 9.2, .85, w, e=1.1, capa=0xc6c6ca); fx(p, 0x5a4636, 7.7, 9.1, .8, .92, -1.0, -.1, mt='concreto'); p.mat('liso', 0x1f2123); [p.cx(x - .012, x + .012, .9, 2.2, -1.16, -1.14, 0, 'b') for x in np.arange(7.66, 9.2, .1)]; p.cx(7.6, 9.2, 2.17, 2.22, -1.17, -1.13); solido(p, 7.6, 9.2, -1.2, 0, -1, 2.1)
    with p.em(mv(0, .9, 0)): [bromelia(p, x, z, k) for x, z, k in ((7.95, -.35, 1.1), (8.4, -.6, 1.25), (8.85, -.35, 1.1), (8.15, -.8, 1.0), (8.7, -.82, 1.0))]
    fx(p, w, 9.2, 10.4, -.5, 2.05, -.3, 0, mt='reboco', t='b'); solido(p, 9.2, 10.4, -.3, 0, -1, 2.05); fx(p, 0x2b2d30, 10.0, 10.18, 1.3, 1.55, 0, .02, t='t') # interfone
    for x in (9.2, 12.0): fx(p, w, x, x + .24, -.5, 2.6, -.28, -.02, mt='reboco', t='b'); solido(p, x, x + .24, -.28, 0, -1, 2.6)
    fx(p, w, 9.0, 12.4, 2.6, 2.85, -6.2, .02, mt='reboco'); p.mat('concreto', 0xcfccc4); [p.cx(10.5, 11.95, -.4, .06 + i * .09, -6.7, -.9 - i * .7, 0, 'b') for i in range(2)]; solido(p, 10.5, 11.95, -6.7, -1.6, -1, .15); solido(p, 10.5, 11.95, -1.6, -.9, -1, .06)
    tapete(p, 12.3, 19.3, -6.7, 0, 'ladrilho', 0x86868a, .05, 2.4); tapete(p, 0, 4.1, -9.8, -.2, 'grama', 0xffffff, .05); tapete(p, 4.1, 7.5, -9.8, 0, 'ladrilho', 0x86868a, .05); tapete(p, 7.6, 10.4, -8, -1.2, 'grama', 0xffffff, .05); planta(p, 'vasocapim', 8.6, -5.2, 1.3); planta(p, 'buxinho', 9.6, -2.4, 1.2)
    fx(p, 0xe0dfdc, 19.4, 21.9, -.5, 1.95, -3.6, -3.25, mt='reboco', t='b'); solido(p, 19.4, 21.9, -3.6, -3.25, -1, 1.95); medidor(p, 20.2, .95, -3.25, 1); fx(p, 0x3a3d40, 21.3, 21.55, .7, 1.0, -3.25, -3.23, t='t'); p.mat('liso', 0x1f2123); p.cx(19.36, 19.42, -.3, 1.9, -3.3, -3.24, 0, 'b'); vd(p, 0x7f9a92); dupla(p, (19.4, .1, -6.6), (19.4, .1, -3.6), (19.4, 1.5, -3.6), (19.4, 1.5, -6.6)); tuboes(p, [(19.4, 1.52, -6.6), (19.4, 1.52, -3.6)], 0x1f2123); solido(p, 19.35, 19.45, -6.6, -3.6, -1, 1.5)
    with p.lado('e', z0=-24): mureta(p, 0, 23.8, h, g, capa=0x8d8d94, passo=2.6)
    solido(p, 0, .2, -24, 0, -1, h); tapete(p, .2, 1.6, -24, -9.8, 'grama', 0xffffff, .05, 4); [planta(p, 'buxinho', .9, z, 1.3) for z in (-3, -6)]; planta(p, 'palm', 2.6, -4.4, .5, 1)
def marphil(p): # Residencial Marphil: térreo e nove andares; sacadas curvas no lado bege, faixa de vidro azul no meio, lado liso claro com uma janela por andar
    L, D = p.L, p.D; c, c2 = 0xd3c0a0, 0xd5d3cf; b = 0xeceae4; k = 0xf0f0ee; y1 = 3.7; fh = 3.05; N = 9; H = y1 + N * fh; a, v0, v1 = 5.5, 5.5, 7.1; ly = [y1 + i * fh for i in range(N)]
    parede(p, 0, a, p.low, y1, c, [V_(1.0, .05, 3.0, 2.5, n=3, pf=2, cq=0x3a3d40, ramo=1)]); parede(p, v1, L, p.low, y1, c2, [dict(t='r', x=7.5, y=.02, w=4.3, h=2.6, pc=0xeeeeec, passo=.2)]); parede(p, v0, v1, p.low, y1, c2, [P_(v0 + .3, .95, 2.3, pc=0x4a4d50)])
    parede(p, 0, a, y1, H, c, [v for y in ly for v in (J(.75, y + .1, 3.4, 2.25, n=4, cq=k, ps=0), J(4.45, y + 1.2, .6, .8, n=1, cq=k))], base=0); parede(p, v1, L, y1, H, c2, [J(8.7, y + 1.0, 1.8, 1.25, n=2, cq=k) for y in ly], base=0)
    fx(p, 0x7b8a97, v0, v1, y1, H, -.2, -.12, mt='alu', t='tb'); fx(p, c2, v0 - .05, v0 + .05, y1, H, -.2, .05, mt='reboco', t='tb'); fx(p, c2, v1 - .05, v1 + .05, y1, H, -.2, .05, mt='reboco', t='tb')
    def vz(): vd(p, 0x8497a8); [p.quad((.06, y + .04, 0), (v1 - v0 - .06, y + .04, 0), (v1 - v0 - .06, y + 1.48, 0), (.06, y + 1.48, 0)) for y in (0, fh / 2)]
    for y in ly: p.peca(('vz',), v0, y, -.11, vz)
    tres(p, 0, L, -D, 0, p.low, y1, c2)
    def jl(w, h): return lambda: (p.mat('alu', k), p.quad((-.06, -.06, .015), (w + .06, -.06, .015), (w + .06, h + .06, .015), (-.06, h + .06, .015)), p.mat('vidro', 0xffffff, 137.5, w, h), p.quad((0, 0, .02), (w, 0, .02), (w, h, .02), (0, h, .02)), p.mat('alu', k), p.quad((w / 2 - .03, 0, .025), (w / 2 + .03, 0, .025), (w / 2 + .03, h, .025), (w / 2 - .03, h, .025)), p.mat('concreto', PEDRA), p.cx(-.08, w + .08, -.1, -.05, 0, .08, 0, 'tb')) # janela rasa dos lados do prédio
    for q, w, xs in (('d', D, (2.6, 6.2, 9.8, 13.4, 16.8)), ('e', D, (2.6, 6.2, 9.8, 13.4, 16.8)), ('f', L, (2, 5.4, 9))):
        with p.lado(q):
            parede(p, 0, w, y1, H, c2, base=0)
            for i, x in enumerate(xs): W_, h_ = (1.5, 1.2) if i % 2 or q == 'f' else (.8, .75); [p.peca(('jl', W_), x, y + 1, 0, jl(W_, h_)) for y in ly]
    for y in range(N): # faixa bege fina em cada laje do lado claro
        fx(p, 0xc2b8a6, v1 + .05, L, y1 + y * fh - .04, y1 + y * fh + .03, 0, .025, t='t')
    def sac():
        p.mat('reboco', b); faixa(p, .15, 5.2, 1.45, [(0, -.16), (0, .55), (-.1, .55)], .25, .6, 12, 0); C = arco(.22, 5.13, 1.4, .6, 7, .25); p.mat('alu', 0xc9cbca); p.tubo([(x, 1.05, z) for x, z in C], .028, 5); p.tubo([(x, .8, z) for x, z in C], .014, 4); [p.tubo([(x, .5, z), (x, 1.05, z)], .02, 4) for x, z in C[::2]]
    for y in ly: p.peca(('sac',), 0, y, 0, sac)
    p.mat('reboco', b); faixa(p, .15, 5.2, 1.45, [(0, H - .16), (0, H + .3), (-.1, H + .3)], .25, .6, 12); platibanda(p, 0, L, -D, 0, H, 1.0, c2); fx(p, c2, 4, 8.6, H, H + 3, -13, -7, mt='reboco', t='b'); fx(p, 0xaeb2b3, 3.9, 8.7, H + 3, H + 3.1, -13.1, -6.9, mt='zinco')
    # pórtico bege da entrada, com o nome
    for x in (.0, 4.5): fx(p, c, x, x + .45, -.6, 2.75, 2.3, 2.75, mt='reboco', t='b'); solido(p, x, x + .45, 2.3, 2.75, -1, 3)
    fx(p, c, -.1, 5.05, 2.75, 3.65, 0, 2.8, mt='reboco', t='t'); fx(p, 0xb9a684, -.14, 5.09, 3.65, 3.72, 0, 2.84, mt='reboco', t='t'); texto(p, 'Res. Marphil', 2.45, 3.02, .36, 2.8, 0x7d766a, 'alu', larg=2.7, deita=.25); p.mat('concreto', 0xe2dfd8); p.cx(.45, 4.5, -.6, .02, 0, 2.75, 0, 'b'); solido(p, 0, 5, 0, 2.75, -1, .02)
    solido(p, 0, L, -D, 0, -1, H); solido(p, 0, 5.4, 0, 1.6, y1 - .2, H)
def patiomarphil(p): # escada larga branca, ciprestes pontudos, capim, rampa de ladrilho cinza e muretinha de pastilha bege
    L = p.L; tapete(p, 0, L, -7.4, .0, 'concreto', 0xb5b1a8, .05); tapete(p, 7.0, 12.4, -7.4, .02, 'ladrilho', 0x85868a, .08); p.mat('concreto', 0xe6e4de); p.cx(1.9, 4.6, -.4, .13, -4.8, -3.2, 0, 'b'); solido(p, 1.9, 4.6, -4.8, -3.2, -1, .13)
    for a, b, z0, z1 in ((.1, 1.75, -4.6, -.4), (4.8, 6.6, -4.6, -.6)): mureta(p, a, b, .4, 0xd8ccb4, z=z1, e=z1 - z0, capa=0x6b5a48); solido(p, a, b, z0, z1, -1, .45)
    fx(p, 0xcdbb98, 12.5, 13.6, -.4, 1.15, -1.6, -.5, mt='ladrilho', t='b'); fx(p, 0xe2dfd8, 12.45, 13.65, 1.15, 1.22, -1.65, -.45, mt='concreto'); solido(p, 12.5, 13.6, -1.6, -.5, -1, 1.2)
    for x, z, s in ((.9, -1.4, .74), (.95, -3.2, .7), (5.7, -1.7, .72)): planta(p, 'tuia', x, z, s, 1)
    for x, z in ((5.3, -3.2), (6.1, -3.6), (5.5, -4.2), (.5, -2.3), (1.4, -4.2)): planta(p, 'touceira', x, z, 1.15, 1)
def casaclara(p): # casa térrea de esquina: empena larga, uma janela de veneziana e a varanda de carro de três vãos
    L, D = p.L, p.D; c = 0xd7d8da; b = 0xecebe8; a = 4.7; j = lambda *q: lados([J(x, 1.0, 1.5, 1.2, n=2, cq=W1) for x in q])
    corpo(p, 0, L, -D, 0, 2.95, c, [*jv(1.1, .9, 2.4, 1.3), dict(t='o', x=a, y=.02, w=L - a - .3, h=2.45, d=4.6, fc=c, piso=0xb0aca4, vs=[P_(a + 1.0, .95, 2.15, pc=0xe9e8e4), *jv(a + 3.6, .9, 2.2, 1.25)])], j(6.5, 11, 15), j(3, 9, 15), j(3, 9))
    for x in np.linspace(a + .12, L - .42, 4)[0:]: fx(p, b, x - .13, x + .13, .02, 2.47, -.3, -.03, mt='reboco', t='bc'); solido(p, x - .13, x + .13, -.3, 0, -1, 2.5)
    duas_aguas(p, 0, L, -D, 0, 2.95, 1.85, .8, 0x9d9c98, 'fibro', c, 1, b, 1.0); p.mat('liso', 0x9b9c9b); [p.cx(L / 2 - .5, L / 2 + .5, y, y + .04, 0, .02, 0, 't') for y in (3.6, 3.7, 3.8, 3.9)]; suporte(p, 4.3, 2.8); medidor(p, .35, 1.0)
    solido(p, 0, a, -D, 0, -1, 3.2); solido(p, a, L, -D, -4.6, -1, 3.2); solido(p, L - .3, L, -4.6, 0, -1, 3.2); solido(p, a, L, -4.7, 0, -1.5, .02)
def cercaclara(p): # mureta cinza com grade branca de tubo dando a volta na esquina, árvore redonda, pedras e palmeirinha
    L = p.L; m = 0xa7a9a8; g = 0xeeefec; tapete(p, 0, L, -5.0, -.2, 'grama', 0xffffff, .06)
    for a, b in ((.05, 6.6), (14.9, L)): mureta(p, a, b, .7, m, capa=0xc9cac8); grade_(p, a, b, .75, 1.6, g, -.07, .13, 'v', 1.9, .02); solido(p, a, b, -.2, 0, -1, 1.6)
    for a, b in ((6.7, 10.7), (10.8, 14.8)): portao_(p, a, b, 1.6, g, 2, -.07, .13); solido(p, a, b, -.15, 0, -1, 1.6)
    tapete(p, 6.7, 14.8, -5.4, .0, 'concreto', 0xb9b5ab, .09); planta(p, 'ligustro', 4.6, -2.2, .74, 1); solido(p, 4.45, 4.75, -2.35, -2.05, -1, 3); [planta(p, 'buxinho', x, -.9, 1.0) for x in (1.0, 2.4)]; planta(p, 'palm', 17.6, -2.2, .5, 1); planta(p, 'palm', 17.0, -2.6, .42, 1)
    for i, (x, z, s) in enumerate(((15.6, -1.0, .3), (16.3, -1.5, .22), (16.0, -2.4, .34), (1.6, -2.2, .26), (2.6, -2.8, .3), (3.2, -1.2, .2))): M = mv(0, 0, 0, i * 1.7); M[:3, :3] = M[:3, :3] @ np.diag([s, s * .7, s * .8]); p.peca(('pdr', i % 2), x, .06 + s * .25, z, lambda: bola(p, 0, 0, 0, 1, [0x8f8a80, 0xa39e92][i % 2], 'pedra', 7), M)
    with p.lado('d', z0=-29): mureta(p, .1, 29, .7, m, capa=0xc9cac8, passo=3); grade_(p, .1, 29, .75, 1.6, g, -.07, .13, 'v', 2.4, .02)
    solido(p, L - .2, L, -29, 0, -1, 1.6); tapete(p, L - 4.4, L - .2, -28.5, -5.0, 'grama', 0xffffff, .05, 4); planta(p, 'extremosa', L - 2.4, -11, .8, 1); planta(p, 'ligustro', L - 2.4, -18, .8, 1); planta(p, 'extremosa', L - 2.4, -25, .7, 1)
# ---------- trecho 2, lado sudeste ----------
MR = 0x74675f
def murocamara(p): # x = 41,3 - s. Muro marrom fechado até s 30; dali desce em degraus com vidro e hastes pretas; portão de ferro; gramado aberto na esquina
    L = p.L; cp = 0x4c3c33; q = [(0, 11.3, 2.0), (11.3, 14.6, 1.6), (14.6, 17.9, 1.25), (17.9, 21.2, .9), (21.2, 24.3, .6)]
    for a, b, h in q: mureta(p, a, b, h, MR, capa=cp, passo=2.7)
    fx(p, 0xc9b59a, 0, .3, -.5, 2.2, -.26, .04, mt='reboco', t='b')
    for a, b, h in q[1:]:
        n = 3; w = (b - a) / n
        for i in range(n): vd(p); u, v = a + i * w + .05, a + (i + 1) * w - .05; dupla(p, (u, h + .08, -.08), (v, h + .08, -.08), (v, 2.05, -.08), (u, 2.05, -.08))
        p.mat('liso', 0x1d1f20); [p.cx(x - .02, x + .02, h, 2.15, -.1, -.06, 0, 'b') for x in np.arange(a + .02, b, w / 2)]; p.cx(a, b, 2.05, 2.09, -.1, -.06)
    solido(p, 0, 24.3, -.2, 0, -1, 2.1); portao_(p, 24.4, 28.6, 2.0, 0x3d2c24, 2, -.08, .12); solido(p, 24.3, 28.7, -.16, 0, -1, 2); fx(p, MR, 28.7, 29.0, -.5, 2.15, -.3, 0, mt='reboco', t='b'); solido(p, 28.7, 29.0, -.3, 0, -1, 2.1)
def patiocamara(p): # pátio atrás do muro, jerivás caindo por cima dele e o gramado da esquina com palmeirinhas
    L = p.L; tapete(p, .3, 12.6, -39, -2.6, 'concreto', 0xb8b1a1, .05, 4); tapete(p, 12.6, 28.6, -5.6, -2.6, 'concreto', 0xb8b1a1, .05, 4); tapete(p, .3, 24.3, -2.6, -.2, 'grama', 0xffffff, .05); tapete(p, 24.3, 28.6, -2.6, .0, 'concreto', 0xb8b1a1, .05); tapete(p, 28.6, L, -39, .0, 'grama', 0xffffff, .05, 4)
    for x, z, s in ((5.6, -1.3, .78), (13.2, -1.6, .7), (15.6, -1.3, .78), (18.8, -1.6, .72), (22.0, -1.4, .68)): planta(p, 'jeriva', x, z, s, 1)
    for x, z, s in ((30.4, -1.8, .46), (32.4, -4.6, .5), (31.0, -8.6, .44), (32.6, -13, .5)): planta(p, 'palm', x, z, s, 1)
    planta(p, 'azaleia', 31.6, -2.8, 1.1); planta(p, 'azaleia', 32.6, -9.6, 1.2); mureta(p, 28.8, 31.4, 2.6, 0x9c7059, 'tijolo', z=-26, e=.3, capa=0xcfc7b8); solido(p, 28.8, 31.4, -26.3, -26, -1, 2.6)
    for i in range(3): z = -17 - 1.6 * i; p.mat('zinco', 0xd6d8d8); p.tubo([(32.2, -.3, z), (32.2, 7.2, z)], .045, 6, 0, 1); solido(p, 32.1, 32.3, z - .1, z + .1, -1, 7)
def camara(p): # Câmara de Vereadores: prédio térreo comprido, branco de cantos marrons, platibanda reta com beiral marrom; a frente é para a Rua Antônio
    L, D = p.L, p.D; c = 0xe6e4e0; h = 4.2; k = 0x2d2f31; jg = lambda xs: [J(q, 1.3, 2.2, 1.4, n=3, cq=k, grade=0x2d2f31) for q in xs]
    corpo(p, 0, L, -D, 0, h, c, [dict(t='r', x=1.0, y=.02, w=3.0, h=2.6, pc=0xb59a5e, passo=.2), *jg((5.6, 10.0, 14.4))], [*lados([J(q, 1.2, 2.4, 1.6, n=3, cq=k) for q in (2.5, 7, 18.5, 23)]), V_(12, .05, 4.2, 2.7, n=4, pf=2, cq=0x3a3d40, ramo=1)], lados([J(q, 1.5, 2.4, 1.3, n=3, cq=k) for q in np.arange(3, D - 3, 5.4)]), lados([J(3, 1.5, 2.6, 1.3, n=3, cq=k)]))
    for x in (-.03, L - .6): fx(p, MR, x, x + .63, -.8, h, -.6, .05, mt='reboco', t='b'); fx(p, MR, x, x + .63, -.8, h, -D - .04, -D + .6, mt='reboco', t='b')
    fx(p, MR, -.45, L + .45, h - .1, h + .16, -D - .45, .45, mt='reboco', t=''); platibanda(p, 0, L, -D, 0, h + .1, .85, c)
    with p.lado('d'): # frente da Rua Antônio: marquise e letreiro numa parede de tijolinho
        fx(p, 0x9c7059, 10.8, 17.4, h - 1.1, h + .1, 0, .12, mt='tijolo', t='t'); texto(p, 'CÂMARA DE VEREADORES', 14.1, h - .72, .36, .12, 0xe9e7e0, larg=5.6); fx(p, MR, 10.6, 17.6, 2.85, 3.05, 0, 1.6, mt='reboco', t='t')
    p.mat('concreto', 0x9b9890); z = -D * .55; telha(p, (.3, h + .12, -.4), (L - .3, h + .12, -.4), (L - .3, h + .5, z), (.3, h + .5, z), 0x8a8884, 'fibro'); telha(p, (L - .3, h + .12, -D + .4), (.3, h + .12, -D + .4), (.3, h + .5, z), (L - .3, h + .5, z), 0x8a8884, 'fibro'); split(p, 13.2, 3.0, 0); solido(p, 0, L, -D, 0, -1, 5)
def sobradotijolinho(p): # sobrado de esquina: painéis de tijolinho amarelado, empena de telha, chaminé larga e a garagem de telhado próprio à direita
    L, D = p.L, p.D; c = 0xe9e7e2; t = 0xc6a88a; te = 0xa88a74; b = 0xe6dac4; a, g0, g1 = 4.6, 8.0, L; zb = -1.0; y1 = 4.3
    tij = lambda *q, tr='t': (p.mat('tijolo', t), p.cx(*q, 0, tr))
    j = lambda *q, y=1.0: [J(x, y, 1.4, 1.2, n=2, cq=W1) for x in q]
    parede(p, 0, a, p.low, 7.3, c, [J(.95, .95, 2.2, 1.3, n=3, cq=W1), VN(1.75, 4.75, .35, 1.3), J(2.1, 4.75, .65, 1.3, n=1, cq=PR), VN(2.75, 4.75, .35, 1.3)], z=zb); parede(p, a, g0, p.low, y1, c, [P_(a + .5, 1.1, 2.3, pc=0x6a4a35)]); p.mat('reboco', c); p.quad((a, p.low, zb), (a, p.low, 0), (a, y1, 0), (a, y1, zb))
    for q in ((.55, .93, -.5, 3.4), (3.17, 3.6, -.5, 3.4), (.93, 3.17, -.5, .88), (.93, 3.17, 2.3, 3.4)): tij(*q, zb, zb + .1)
    tij(.7, 3.8, 3.95, 4.55, zb, zb + .55); fx(p, 0xe0d6c4, .66, 3.84, 4.55, 4.61, zb, zb + .6, mt='concreto', t='t')
    parede(p, a, g0, y1, 7.9, t, [dict(t='b', x=5.75, y=6.35, w=1.1, h=.6, n=3, cq=W1)], z=.12, mat='tijolo', base=0); fx(p, c, a - .05, g0 + .05, y1 - .12, y1 + .1, -.5, .16, mt='reboco', t='t')
    p.mat('tijolo', t); p.quad((a, y1, -2.4), (a, y1, .12), (a, 7.9, .12), (a, 7.9, -2.4)); p.quad((g0, y1, .12), (g0, y1, -2.4), (g0, 7.9, -2.4), (g0, 7.9, .12)); p._p([(a, 7.9, .12), (g0, 7.9, .12), ((a + g0) / 2, 9.35, .12)], [(0, 0, 1)] * 3, [(a, 7.9), (g0, 7.9), ((a + g0) / 2, 9.35)], [(0, 1, 2)])
    duas_aguas(p, a, g0, -5.6, .1, 7.9, 1.5, .85, te, 'telha', t, 1, b, .95)
    tres(p, 0, g0, -D, zb, p.low, 7.3, c, lados(j(7, y=1.0) + j(6, 9, y=4.6)), lados(j(2, 6) + j(2, 6, y=4.6)), lados(j(2, 5) + j(2, 5, y=4.6))); quatro_aguas(p, 0, g0, -D, zb, 7.3, 1.75, .85, te, forro=b, calhas=0)
    tij(.5, 1.75, 5.5, 9.9, -3.6, -2.8, tr='b'); fx(p, 0xb58d66, .4, 1.85, 9.9, 10.02, -3.7, -2.7, mt='concreto', t=''); fx(p, 0x3a332e, .6, 1.65, 10.02, 10.2, -3.5, -2.9, t='b')
    corpo(p, g0, g1, -9, .0, 3.2, c, [dict(t='r', x=.4, y=.02, w=5.4, h=2.5, pc=0xf0f0ec, passo=.22, deitado=1)], lados(j(3, 6)), [], lados(j(2))); quatro_aguas(p, g0 + .2, g1, -9, 0, 3.25, 1.9, .7, te, forro=b, calhas=0); telhadinho(p, a - .1, g0 + .1, 0, 1.2, 3.3, 3.85, te, b)
    fx(p, t, a + .1, a + .5, -.6, 3.25, .8, 1.15, mt='tijolo', t='b'); solido(p, a + .1, a + .5, .8, 1.15, -1, 3.2); arandela(p, 7.5, 2.1); suporte(p, .5, 6.6, zb); solido(p, 0, a, -D, zb, -1, 8.5); solido(p, a, g0, -D, .12, -1, 8.5); solido(p, g0, g1, -9, 0, -1, 4.5)
def edicula(p): # puxado de telha nos fundos, com mesa no terraço (só pela aérea)
    L, D = p.L, p.D; c = 0xe9e4d8; corpo(p, 0, L, -D, 0, 2.7, c, [], [], [], [J(1.2, 1, 1.4, 1.1, n=2), J(4.4, 1, 1.4, 1.1, n=2)]); quatro_aguas(p, 0, L, -D, 0, 2.75, 1.2, .5, 0xa88a74); solido(p, 0, L, -D, 0, -1, 3)
def agave(p, x, z, s=1): # agave azul: folhas grossas de ponta
    def f():
        p.mat('grama', 0x8fb0ae)
        for i in range(16): a = i * 2.4; e = .35 + .06 * (i % 8); c, q = math.cos(a), math.sin(a); r = .62 * math.cos(e * 1.6); y = .75 * math.sin(e * 1.6) + .05; m = (c * r * .5, y * .42, -q * r * .5); P = [(-q * .05, .0, -c * .05), (q * .05, .0, c * .05), (m[0] + q * .09, m[1], m[2] + c * .09), (c * r, y, -q * r), (m[0] - q * .09, m[1], m[2] - c * .09)]; p._p(P, [(c * .3, .9, -q * .3)] * 5, [(0, 0)] * 5, [(0, 1, 2), (0, 2, 4), (4, 2, 3)]); p._p(P, [(c * .3, .9, -q * .3)] * 5, [(0, 0)] * 5, [(0, 2, 1), (0, 4, 2), (4, 3, 2)])
    M = np.eye(4); M[:3, :3] *= s; p.peca(('agv',), x, .06, z, f, M)
def cercatijolinho(p): # x = 57,4 - s. Pilares de tijolinho e grade branca virando a esquina, painel da campainha e a entrada de pedra marrom
    L = p.L; t = 0xc6a88a; w = 0xecece8; tapete(p, 8.3, L, -6.4, .05, 'ladrilho', 0x9a8274, .06); tapete(p, .2, 8.2, -6.4, -.2, 'grama', 0xffffff, .06); tapete(p, 5.0, 7.0, -6.4, 0, 'ladrilho', 0x9a8274, .09); tapete(p, .2, 3.4, -31, -6.4, 'grama', 0xffffff, .07, 4); tapete(p, 3.4, L, -31, -23, 'grama', 0xffffff, .05, 4)
    def pil(x, z=0, h=2.0): p.mat('tijolo', t); p.cx(x - .2, x + .2, -.5, h, z - .38, z + .02, 0, 'b'); p.mat('concreto', 0xd9ccb4); p.cx(x - .25, x + .25, h, h + .08, z - .43, z + .07); solido(p, x - .2, x + .2, z - .38, z + .02, -1, h)
    def pano(a, b): mureta(p, a, b, .4, 0xe2ddd2, z=-.1, passo=2.5); grade_(p, a, b, .45, 1.65, w, -.18, .11, 'v', 2.4, .018); solido(p, a, b, -.3, -.05, -1, 1.7)
    K = [(.15 + 1.6 * (1 - math.cos(u)), -1.75 + 1.6 * math.sin(u)) for u in np.linspace(0, math.pi / 2, 6)] # curva da esquina
    for (xa, za), (xb, zb) in zip(K, K[1:]):
        r = math.atan2(-(zb - za), xb - xa); W = math.dist((xa, za), (xb, zb))
        with p.em(mv(xa, 0, za, r)): mureta(p, 0, W, .4, 0xe2ddd2, passo=2.5); grade_(p, 0, W, .45, 1.65, w, -.08, .11, 'v', 2.4, .018); solido(p, 0, W, -.15, 0, -1, 1.7)
    for x in (2.0, 5.0, 7.1): pil(x)
    pano(2.2, 4.8); portao_(p, 5.25, 6.85, 1.7, w, 1, -.18, .11); solido(p, 5.2, 6.9, -.25, -.1, -1, 1.7); fx(p, t, 7.3, 8.3, -.5, 2.1, -.4, .02, mt='tijolo', t='b'); fx(p, 0xe6e2d8, 7.2, 8.4, -.4, .4, -.45, .06, mt='reboco', t='b'); fx(p, 0xd9ccb4, 7.25, 8.35, 2.1, 2.2, -.45, .07, mt='concreto'); fx(p, 0xe2e0da, 7.6, 8.0, 1.45, 1.7, .02, .04, t='t'); fx(p, 0x3a3d40, 7.62, 7.98, .9, 1.25, .02, .04, t='t'); solido(p, 7.2, 8.4, -.45, .05, -1, 2.2)
    with p.lado('e', z0=-31):
        n = 9; W = 29.0
        for i in range(n): a, b = W * i / n + .2, W * (i + 1) / n - .2; mureta(p, a, b, .4, 0xe2ddd2, z=-.1, passo=3); grade_(p, a, b, .45, 1.65, w, -.18, .13, 'v', 2.9, .018); x = W * i / n; p.mat('tijolo', t); p.cx(x - .2, x + .2, -.5, 2.0, -.38, 0, 0, 'b'); p.mat('concreto', 0xd9ccb4); p.cx(x - .25, x + .25, 2.0, 2.08, -.43, .05)
    solido(p, 0, .35, -31, -1.8, -1, 1.9)
    for x, z in ((2.6, -2.0), (4.2, -3.4), (1.4, -5.2), (7.6, -2.6)): planta(p, 'tuia', x, z, .5, 1)
    agave(p, 3.6, -1.6, 1.2); planta(p, 'buxinho', 1.8, -9, 1.6); planta(p, 'extremosa', 1.9, -13, .6, 1); planta(p, 'buxinho', 1.8, -18, 1.8); planta(p, 'ligustro', 9, -28, .9, 1); planta(p, 'mata2', 14, -29, .6, 1)
P = R1.poe
P('maximiano', 'e', 6.3, 21.5, 11.6, 13.5, maximiano); P('patio maximiano', 'e', 6.4, 21.6, 6.75, 5, patiomaximiano, cola=1); P('sobrado amarelo', 'e', 22.0, 36.8, 12.6, 12.5, sobradoamarelo); P('jardim amarelo', 'e', 21.7, 37.1, 6.8, 5, jardimamarelo, cola=1)
P('casa verde', 'e', 38.2, 50.8, 14.2, 14, casaverde); P('jardim verde', 'e', 37.3, 51.3, 6.8, 7, jardimverde, cola=1); P('terreno', 'e', 51.8, 67, 6.8, 26, terreno, cola=1)
P('praca', 'd', 0, 67, 6.75, 29, praca, cola=1); P('pergolado', 'd', 35.1, 38.3, 7.6, 5, pergolado, cola=1); P('skate', 'd', 39.6, 65.4, 10.4, 10, skate); P('parquinho', 'd', 39, 55, 22.6, 12, parquinho, cola=1); P('casinha', 'd', 47.6, 52.4, 32.0, 2, casinha, cola=1); P('quiosque', 'd', 56.0, 62.4, 22.4, 6.4, quiosque)
P = R2.poe
P('casa moderna', 'e', 8.0, 27.6, 13.8, 14, casamoderna); P('frente moderna', 'e', 7.0, 29.0, 6.75, 7, frentemoderna, cola=1); P('marphil', 'e', 29.2, 41.4, 14.3, 19, marphil); P('patio marphil', 'e', 29.0, 42.6, 6.7, 7, patiomarphil, cola=1)
P('casa clara', 'e', 43.0, 57.2, 12.0, 19, casaclara); P('cerca clara', 'e', 42.8, 61.6, 6.7, 5, cercaclara, cola=1)
P('muro camara', 'd', 7.0, 41.3, 6.5, 1, murocamara, cola=1); P('patio camara', 'd', 7.0, 41.3, 6.5, 30, patiocamara, cola=1); P('camara', 'd', 9.6, 28.2, 12.4, 29, camara)
P('sobrado tijolinho', 'd', 41.2, 55.6, 12.6, 11, sobradotijolinho); P('edicula', 'd', 43, 51.5, 25.4, 4, edicula); P('cerca tijolinho', 'd', 41.4, 57.4, 6.5, 24, cercatijolinho, cola=1)
OBRAS = R1.obras + R2.obras
