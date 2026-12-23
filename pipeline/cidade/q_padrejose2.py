# Rua Padre José, da Jorge Lacerda até a Germano Niehues, lado norte ('e'), pela ficha padrejose_final (Street View de 06 e 09/2025) e pela aérea do Estado. O lado sul está em q_padrejose2b.py.
# Lugares em (s, o): s ao longo da reta A-B, o = metros para fora dela (norte positivo). A pista foge da reta: o meio dela é meio(s). A profundidade dos prédios afastados vem da aérea, que é mais curta que o recuo da ficha.
from leve import *
from q_hobold import telha, cumeeira, sulcos, frontao, folha_v, aro, aberta, fechada, antena, antenao, pes, tabuas, beiral, degraus, poste_v, casinha, esc, meiaagua
from q_wessler import carro, espelho, plano
from q_phillippi import bloco_, copa
from q_trombc1 import mancha, tela_
from q_tromb import sebe
R = Rua((167, -287), (423, -304)); OBRAS = []; V2 = lambda *a: np.array(a, float)
TIRA = [[205.0, -308.6], [247.1, -313.3], [236.6, -322.2], [257.3, -307.6], [252.9, -322.5], [268.7, -314.4], [274.0, -335.4], [289.3, -319.2], [338.1, -325.9], [352.0, -317.6], [355.3, -344.4], [390.7, -348.5], [426.1, -350.8]]
J = lambda x, y, w, h, **k: dict(dict(t='j', x=x, y=y, w=w, h=h, n=2, cq=0xd4d6d6, fino=1), **k)
W1, TB = 0xe4e3de, 'liso'
def meio(s): return float(np.interp(s, (0, 13.4, 66.4, 79.5, 96.5, 113.3, 142.4, 204.7, 256.8, 284), (.1, -.7, -.2, .8, 1.8, 2.1, 2.1, 1.5, .4, .5)))
def mundo(s, o): return R.A + R.d * s + R.n * o
def poe(L_, nome, a, b, D, fn, **k): # a = ponta esquerda de quem olha a fachada, b = direita, em (s, o)
    q = lambda v: [round(float(t), 3) for t in mundo(*v)]; L_.append(dict(nome=nome, a=q(a), b=q(b), L=math.dist(a, b), D=D, fn=fn, **k))
def N(nome, a, b, D, fn, **k): poe(OBRAS, nome, a, b, D, fn, **k)
def loc(a, b): # (s, o) -> (x, z) da obra posta em a, b
    A, B = mundo(*a), mundo(*b); d = nz(B - A); return lambda s, o: (float((mundo(s, o) - A) @ d), float((mundo(s, o) - A) @ V2(-d[1], d[0])))
def corta(Q, a, c):
    r = []
    for p, q in zip(Q, Q[1:] + Q[:1]):
        f, g = a @ p - c, a @ q - c
        if f <= 0: r.append(p)
        if f * g < 0: r.append(p + (q - p) * f / (f - g))
    return r
def chao(p, Q, mt, c, y=.1, passo=3., sd=None): # piso de contorno convexo que acompanha o chão (de q_semaforo.py)
    Q = [V2(*q) for q in Q]; ar = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(Q, Q[1:] + Q[:1])); Q = Q if ar > 0 else Q[::-1]; lo, hi = np.min(Q, 0), np.max(Q, 0); p.mat(mt, c, sd, 9, 99)
    for i in range(math.ceil((hi[0] - lo[0]) / passo)):
        for j in range(math.ceil((hi[1] - lo[1]) / passo)):
            x, z = lo[0] + i * passo, lo[1] + j * passo; K = Q
            for a, k in ((V2(-1, 0), -x), (V2(1, 0), x + passo), (V2(0, -1), -z), (V2(0, 1), z + passo)): K = corta(K, a, k) if len(K) > 2 else []
            if len(K) > 2: K = K[::-1]; p._p([(u, y, v) for u, v in K], [(0, 1, 0)] * len(K), [(u, -v) for u, v in K], [(0, t, t + 1) for t in range(1, len(K) - 1)])
def beira(p, lado, s0, s1, o0, o1, mt, c, y, passo=2.5, sd=None): # faixa ao longo da pista, entre o0 e o1 metros do meio dela; a obra vai de (s0, 0) a (s1, 0)
    n = max(1, round((s1 - s0) / passo)); S = np.linspace(s0, s1, n + 1); k = 1 if lado == 'e' else -1; A = np.array([[((s - s0) if k > 0 else (s1 - s), y, -k * (meio(s) + k * o)) for o in (o0, o1)] for s in S]); p.mat(mt, c, sd, 9, 99); g = np.cross(A[1, 0] - A[0, 0], A[0, 1] - A[0, 0])[1]; p.fita(A, S - s0, [0, o1 - o0], inv=0 if g > 0 else 1)
def tipo(p, x, y, w, h, z, c): p.mat(TB, c); p.quad((x, y, z), (x + w, y, z), (x + w, y + h, z), (x, y + h, z))
def poli(p, Q, z, n=1): F = orelhas(Q); F = F if n > 0 else [f[::-1] for f in F]; p._p([(x, y, z) for x, y in Q], [(0, 0, n)] * len(Q), Q, F)
def ripa(p, x0, x1, y0, y1, z, c, passo=.12, e=.03, w=.06, fundo=None): # ripado em pé: uma peça por metro e meio
    n = max(1, round((x1 - x0) / 1.5)); W = (x1 - x0) / n; m = max(2, round(W / passo))
    p.peca(('rip', round(W, 3), y0, y1, c, passo), 0, 0, 0, lambda: None) if 0 else None
    for i in range(n): p.peca(('rip', round(W, 3), round(y1 - y0, 3), c, passo), x0 + i * W, y0, z, lambda: (p.mat(TB, c), [p.cx(W * j / m, W * j / m + w, 0, y1 - y0, 0, e, 0, 'cb') for j in range(m)]))
def guarda(p, x0, x1, y, z, c, h=1.0, passo=.13, dx=0): # guarda-corpo de ferro fino
    n = max(1, round((x1 - x0) / 1.6)); W = (x1 - x0) / n; m = max(2, round(W / passo))
    for i in range(n): p.peca(('gua', round(W, 3), h, c, passo), x0 + i * W, y, z, lambda: (p.mat(TB, c), p.cx(0, W, h - .05, h, -.03, .03, 0, 'ed'), p.cx(0, W, .08, .12, -.02, .02, 0, 'ed'), p.cx(-.025, .025, 0, h, -.025, .025, 0, 'bc'), [p.cx(W * j / m - .009, W * j / m + .009, .12, h - .05, -.009, .009, 0, 'bct') for j in range(1, m)]))
def mourao(p, L, h=1.15, c=0x7d7366, passo=2.2): # cerca de mourão e arame
    n = max(1, round(L / passo)); w = L / n; [p.peca(('mou', c, i % 2), i * w, 0, -.1, lambda i=i: (p.mat('madeira', c), p.tubo([(0, -.4, 0), (.03 * (i % 2), h, .02)], [.07, .055], 6, 0, 1))) for i in range(n + 1)]
    p.peca(('ara', round(w, 3)), 0, 0, -.1, lambda: None) if 0 else None
    for i in range(n): p.peca(('ara', round(w, 3)), i * w, 0, -.1, lambda: (p.mat('zinco', 0x8b8f8d), [p.cx(0, w, y - .005, y + .005, -.005, .005, 0, 'edt') for y in (.35, .65, .95)]))
    solido(p, 0, L, -.18, -.02, -1, h)
def moto(p, x, z, r, c): # moto de entrega com caixa preta atrás
    def f():
        p.mat('borracha', 0x151617); [p.tubo([(a, .3, -.05), (a, .3, .05)], .3, 12, 0, 1) for a in (-.62, .64)]; p.mat('alu', 0x9da1a3); [(p.disco(a, .3, .055, .13, 8)) for a in (-.62, .64)]
        p.mat('alu', c); p.cx(-.1, .34, .72, .92, -.13, .13); p.cx(-.75, -.2, .66, .76, -.1, .1); p.mat('borracha', 0x1a1b1d); p.cx(-.6, -.05, .78, .86, -.13, .13); p.cx(-.2, .22, .28, .66, -.14, .14); p.tubo([(.64, .3, 0), (.42, 1.0, 0)], .045, 5); p.tubo([(.4, 1.02, -.34), (.4, 1.02, .34)], .02, 4); p.cx(-.95, -.48, .9, 1.38, -.24, .24); p.mat('luz', 0xe9ebea); p.cx(.5, .56, .8, .95, -.08, .08)
    p.peca(('moto', c), x, .06, z, f, mv(0, 0, 0, r)); solido(p, x - .5, x + .5, z - .8, z + .8, 0, 1.1)
def carros(p, l, y=.06): [carro(p, x, z, r, c, i, y) for i, (x, z, r, c) in enumerate(l)]
BRA, PRA, PRE, VER, AZU = 0xe2e3e2, 0x9a9ea2, 0x2a2d31, 0x8a2622, 0x34486a
# ---------- calçadas ----------
def terra1(p): beira(p, 'e', 8.5, 59, 5.3, 7.05, 'casca', 0xa5957c, .2, sd=4); mancha(p, 6, 46, -6.9, -6.2, 0x8a8a5e, .21, 2, .8)
N('terra1', (8.5, 0), (59, 0), 8, terra1, cola=1)
def terra2(p): beira(p, 'e', 80, 113, 5.3, 7.1, 'casca', 0xa5957c, .2, sd=9)
N('terra2', (80, 0), (113, 0), 8, terra2, cola=1)
def terra3(p): beira(p, 'e', 150.5, 189, 5.3, 7.6, 'casca', 0xa3937a, .2, sd=6)
N('terra3', (150.5, 0), (189, 0), 8, terra3, cola=1)
# ---------- e1: horta com muro de bloco escurecido ----------
E1 = ((9.5, 7.1), (30, 7.1))
def horta(p):
    L = p.L; bloco_(p, 0, L, 1.1, 0x716d65); solido(p, 0, L, -.16, .02, -1, 1.1); q = loc(*E1); T = lambda t, s, o, k, so=0: planta(p, t, *q(s, o), k, so)
    chao(p, [q(11, 7.4), q(30, 7.4), q(30, 23), q(23.5, 23)], 'grama', 0xffffff, .05); r = np.random.default_rng(4)
    for i in range(4): # leiras de verdura na terra
        o = 9 + 2.1 * i; a, b = 12.5 + 2.1 * i, 22.5 + .4 * i; (x0, z0), (x1, z1) = q(a, o - .45), q(b, o + .45); tapete(p, x0, x1, z1, z0, 'casca', 0x6f5a45, .09, 3); [T(('samambaia', 'tufo', 'buxinho')[int(r.integers(0, 3))], s + float(r.uniform(-.2, .2)), o, round(float(r.uniform(.4, .8)), 2)) for s in np.arange(a + .4, b, 1.25)]
    T('figueira', 26.3, 15.5, .8, 1); T('ligustro', 27.8, 9.6, .85, 1); T('bana', 28.6, 21.4, .9); T('ligustro', 23.5, 19.6, .8, 1); [T('azaleia', s, o, k) for s, o, k in ((11.4, 8.4, 1.2), (24.6, 8.4, 1.5), (29, 12.2, 1.4), (20.2, 17.6, 1.3))]; [T('touceira', s, o, 1.7) for s, o in ((25.2, 11.4), (29.2, 18), (25.6, 21.8))]
    for x, c in ((5.5, 0xd9d4c6), (11.5, 0xc9b64a)): # dois cavaletes de propaganda encostados no muro
        for s in (1, -1):
            with p.em(mv(x, 0, .42 + s * .2) @ np.array([[1, 0, 0, 0], [0, math.cos(.2), -math.sin(.2) * s, 0], [0, math.sin(.2) * s, math.cos(.2), 0], [0, 0, 0, 1.]]) @ mv(0, 0, 0, 0 if s > 0 else math.pi)): fx(p, 0x6d4a34, -.35, .35, .1, 1.05, -.02, .0, mt='madeira'); tipo(p, -.3, .28, .6, .72, .01, c); recado(p, -.24, .24, .4, .9, .015, 0x7a3a2e, 3)
        solido(p, x - .35, x + .35, .1, .8, 0, 1)
N('horta', *E1, 14, horta, cola=1)
# ---------- e2: restaurante ----------
LI, CG, MR = 0xd3d1d8, 0x7d7f84, 0x5a3b34
def sabores(p): # dois andares: varanda aberta embaixo, corpo central cinza saliente, aba larga
    L, D = p.L, p.D; g, H = 3.3, 7.1; a, b = 10.2, 17.0; X = 19.6
    jan_ = [J(x, g + 1.05, 1.3, 1.25) for x in (.9, 3.2, 5.6, 7.9)] + [J(18.2, g + 1.05, 1.2, 1.25)]
    corpo(p, 0, X, -D, 0, H, LI, [v for v in jan_ if v['x'] + v['w'] < X], lados([J(2, g + 1, 1.3, 1.1)]), lados([J(3, g + 1, 1.3, 1.1), J(6.5, 1.2, 1.3, 1.1)]), y0=g, suj=.4); corpo(p, X, L, -4, 0, H, LI, [J(2.6, g + 1.05, 1.4, 1.25)], lados([J(1.2, g + 1.05, 1.3, 1.2)]), y0=g, suj=.4)
    corpo(p, 0, X, -D, -2.6, g, 0xcfc9c4, [V_(1.0, .06, 3.2, 2.4, n=3, pf=1, cq=0x5a4438, ramo=2), P_(6.2, 1.1, 2.2, pc=0x5a3b34), V_(9.0, .8, 3.6, 1.7, n=3, cq=0x5a4438, ramo=2), P_(14.6, 1.6, 2.3, pc=0x5a3b34)], lados([J(2, 1.2, 1.3, 1.1)]), lados([J(3, 1.2, 1.3, 1.1)]), suj=.5); corpo(p, X, L, -4, -2.6, g, 0xcfc9c4, [J(1.5, 1, 2.4, 1.2, n=3)], suj=.5)
    p.mat('reboco', 0xb5b2b0); p.quad((0, g, -2.6), (L, g, -2.6), (L, g, 0), (0, g, 0)); fx(p, MR, 0, X, -.1, 1.0, -2.6, -2.54, mt='reboco'); laje(p, 0, L, -2.6, .1, .05, 0xa7a29a)
    # corpo do meio
    fx(p, CG, a, b, g - .05, H + .15, 0, .9, mt='reboco', t='t'); fx(p, 0x5e6065, a + .9, b - .9, g + .75, g + 2.65, .9, .93); w = (b - a - 2.1) / 3
    for i in range(3): p.mat('vidro', 0xffffff, 41 + i * 97 + .5, w, 1.75); x = a + 1.0 + i * (w + .05); p.quad((x, g + .83, .945), (x + w, g + .83, .945), (x + w, g + 2.57, .945), (x, g + 2.57, .945), [(0, 0), (w, 0), (w, 1.7), (0, 1.7)]); fx(p, W1, x - .04, x, g + .8, g + 2.6, .93, .98)
    fx(p, CG, -.5, X + .1, H, H + .42, -D - .3, .75, mt='reboco', t=''); fx(p, CG, a - .3, b + .3, H + .15, H + .62, -1, 1.5, mt='reboco', t=''); fx(p, CG, X + .1, L + .5, H, H + .42, -4.4, .75, mt='reboco', t=''); laje(p, -.4, X, -D - .2, .6, H + .43, 0x77777a)
    # varanda: telhado de chapa com letreiro, pilares e cerca de madeira escura
    telha(p, (-.2, 2.75, 3.0), (L - .4, 2.75, 3.0), (L - .4, 3.2, 0), (-.2, 3.2, 0), 0xa9adae, 'fibro'); p.mat('zinco', 0x8f9395); p.quad((-.2, 3.1, 0), (L - .4, 3.1, 0), (L - .4, 2.68, 3.0), (-.2, 2.68, 3.0)); fx(p, 0x4a3027, -.2, L - .4, 2.55, 2.78, 2.9, 3.02, mt='madeira'); laje(p, 0, L - .5, 0, 3, .06, 0xa39d95)
    def pano(): p.mat('madeira', 0x3d2a22); [p.cx(.06, 2.9, y, y + .12, -.02, .02, 0, 'ed') for y in (.18, .38, .58, .78)]; p.cx(.0, 3.0, .95, 1.02, -.06, .06)
    X_ = [.1, 3.1, 6.1, 9.1, 13.1, 16.1, 19.1, 22.1, L - .6]
    for i, x in enumerate(X_):
        fx(p, 0xd9d6d0, x - .09, x + .09, -1, 2.6, 2.75, 2.93, mt='reboco', t='bc'); solido(p, x - .1, x + .1, 2.7, 2.95, -1, 2.6)
        if i in (0, 1, 2, 4, 5, 6): p.peca(('pcer',), x, 0, 2.84, pano); solido(p, x, x + 3, 2.75, 2.92, -1, 1)
    q0, q1 = 3.6, 15.4; fx(p, 0x57382a, q0, q1, 2.75, 4.05, 3.02, 3.12, mt='madeira'); fx(p, 0x17171a, q0 + 8.7, q1 - .15, 2.85, 3.95, 3.12, 3.14); texto(p, 'Sabores da Paty', q0 + 4.3, 3.35, .52, 3.12, 0xe8862a, larg=6.6, deita=.3, grosso=.015); texto(p, 'RESTAURANTE E LANCHONETE', q0 + 4.3, 2.93, .22, 3.12, 0xe9dfcf, larg=6.2)
    for x, c, r in ((q0 + 9.6, 0xc07a34, .34), (q0 + 10.4, 0xa85a28, .28), (q0 + 11.05, 0x5f8f3a, .3), (q0 + 10.05, 0xb8342a, .16)): p.mat(TB, c); p.disco(x, 3.38 + (.1 if r < .2 else 0), 3.15 + r * .02, r, 12)
    antenao(p, 3.0, H + .43, -3.5, .8, .5, .5); antenao(p, 17.6, H + .43, -5.2, .7, -.4, .5)
    solido(p, 0, X, -D, -2.6, -1, H); solido(p, X, L, -4, -2.6, -1, H)
E2 = ((30.8, 13.2), (56.6, 13.4))
N('sabores', *E2, 10.6, sabores)
def patiosabores(p): # ladrilho cinza com vagas amarelas, motos, carros e a churrasqueira de chapa
    q = loc((31, 7), (60, 7)); chao(p, [q(30.4, 6.7), q(60.2, 6.7), q(57.2, 10), q(57.2, 13), q(30.4, 13)], 'ladrilho', 0xa09c97, .16)
    p.mat(TB, 0xcdaa38)
    for s in (33.2, 38.4, 43.6, 48.8): x, z = q(s, 0)[0], 0; p.quad((x - .05, .185, .1), (x + .05, .185, .1), (x + .05, .185, -2.4), (x - .05, .185, -2.4))
    fx(p, 0xcdaa38, q(33.2, 0)[0], q(48.8, 0)[0], .1, .182, -2.45, -2.37)
    carros(p, [(*q(35.8, 8.2), 0, BRA), (*q(41.1, 8.3), math.pi, PRE), (*q(46.3, 8.2), .02, PRA)], .18); [moto(p, *q(50.4 + 1.1 * i, 8.4), math.pi / 2 + .12 * (i % 2), 0xa82a24) for i in range(4)]
    x, z = q(57.0, 11.0); fx(p, 0x3a3d3f, x - .5, x + .5, .85, 1.25, z - .3, z + .3); fx(p, 0x55585a, x - .52, x + .52, 1.5, 1.56, z - .32, z + .32); [fx(p, 0x3a3d3f, x + a - .02, x + a + .02, 0, 1.5, z + b - .02, z + b + .02) for a in (-.46, .46) for b in (-.26, .26)]; p.mat('zinco', 0x5c6062); p.tubo([(x + .3, 1.56, z), (x + .3, 2.4, z)], .06, 6); solido(p, x - .5, x + .5, z - .3, z + .3, 0, 1.5)
    planta(p, 'vasorafis', *q(31.2, 12.4), .8); planta(p, 'vasorafis', *q(55.6, 9.6), .8)
N('patiosabores', (31, 7), (60, 7), 8, patiosabores, cola=1)
# ---------- e3: quiosque de madeira preta em deck alto ----------
def quiosque(p):
    L, D = p.L, p.D; k, k2 = 0x33302e, 0x4a423c; h = 1.15; F = 2.9
    def frente(x0, x1, z, r=0): # saia do deck em ripa deitada
        n = max(1, round((x1 - x0) / 2.5)); w = (x1 - x0) / n
        for i in range(n): p.peca(('saia', round(w, 3)), x0 + i * w, 0, z, lambda: (p.mat('madeira', k), [p.cx(0, w, y, y + .13, -.03, .02, 0, 'edt') for y in np.arange(-.75, h - .1, .16)]))
    p.mat('borracha', 0x171514); p.cx(.1, L - .1, -1.4, h - .1, -D + .1, F - .1, 0, 'cb'); p.mat('madeira', k2); p.cx(0, L, h - .08, h, -D, F, 0, 'b'); [p.quad((0, h + .004, z), (L, h + .004, z), (L, h + .004, z - .015), (0, h + .004, z - .015)) for z in ()]
    frente(0, L, F + .02)
    with p.lado('d', 0, L, -D, F): frente(0, D + F, .02)
    with p.lado('e', 0, L, -D, F): frente(0, D + F, .02)
    def guard(x0, x1, z):
        n = max(1, round((x1 - x0) / 1.7)); w = (x1 - x0) / n; [p.peca(('gk', round(w, 3)), x0 + i * w, h, z, lambda: (p.mat('madeira', k), p.cx(0, .09, 0, 1.0, -.045, .045, 0, 'b'), p.cx(.09, w, .92, 1.0, -.06, .06, 0, 'ed'), [p.cx(.09, w, y, y + .07, -.02, .02, 0, 'ed') for y in (.18, .42, .66)])) for i in range(n)]; fx(p, k, x1 - .09, x1, h, h + 1, z - .045, z + .045, mt='madeira')
    guard(0, L - 2.0, F - .06)
    with p.lado('d', 0, L, -D, F): guard(0, D * .5 + F, -.06)
    with p.lado('e', 0, L, -D, F): guard(D * .4, D + F, -.06)
    for i in range(6): fx(p, k2, L - 1.95, L - .1, -1, h - .19 * (i + 1), F + .02 + .28 * i, F + .3 + .28 * i, mt='madeira') # escada
    corpo(p, .5, L - .5, -D + .4, -2.4, h + 2.5, k, [V_(.6, h + .95, 3.6, 1.25, n=3, cq=0x1d1b1a, ramo=2), P_(5.2, 1.1, 2.1, pc=0x5b4636) | dict(y=h + .02)], [J(1, h + 1, 1.2, 1.0, cq=0x5b4636)], [J(1, h + 1, 1.2, 1.0, cq=0x5b4636)], y0=h, mat='madeira', suj=.3); fx(p, k2, 1.0, 4.9, h + .84, h + .93, -2.4, -2.0, mt='madeira')
    for x in (.35, L / 3, L * 2 / 3, L - .35): fx(p, k, x - .08, x + .08, h, h + 2.45, -.16, 0, mt='madeira')
    fx(p, k, .2, L - .2, h + 2.35, h + 2.5, -.18, .02, mt='madeira'); duas_aguas(p, .3, L - .3, -D + .3, 0, h + 2.5, 1.25, .45, 0x745647, parede_=k, frente=0)
    def sol_(c): # guarda-sol
        p.mat('madeira', 0x8a6a4a); p.tubo([(0, 0, 0), (0, 2.45, 0)], .025, 5); a = np.linspace(0, 2 * math.pi, 9); A = np.array([[(1.25 * k_ * math.cos(t), y, -1.25 * k_ * math.sin(t)) for k_, y in ((1, 1.95), (0.02, 2.5))] for t in a]); p.mat(TB, c); p.fita(A, a, [0, 1.3], lisoi=0); p.fita(A - [0, .02, 0], a, [0, 1.3], lisoi=0, inv=1)
    def mesa(): p.mat('madeira', 0x5e4838); p.cx(-.38, .38, .7, .74, -.38, .38); p.cx(-.04, .04, 0, .7, -.04, .04, 0, 'bc'); [p.cx(a - .2, a + .2, .42, .46, b - .2, b + .2) for a, b in ((-.75, 0), (.75, 0))]; [p.cx(a + e - .02, a + e + .02, 0, .42, b - .02, b + .02, 0, 'bc') for a in (-.75, .75) for e in (-.16, .16) for b in (-.16, .16)]; [p.cx(a * 1.24 - .02, a * 1.24 + .02, .42, .9, -.2, .2, 0, 'b') for a in (-.75, .75)]
    for i, x in enumerate((1.5, 4.0, 6.5)): p.peca(('sol', i % 2), x, h, 1.35, lambda i=i: sol_(0xcfc0a2 if i % 2 == 0 else 0x232325)); p.peca(('mes',), x, h, 1.35, mesa)
    solido(p, 0, L - 2, -D, F, -1, h + 1); solido(p, L - 2, L, -D, F, -1, h)
N('quiosque', (76.2, 14.2), (85.4, 14.2), 6.4, quiosque)
def casinhabranca(p): # casinha branca de telha de barro atrás do quiosque
    L, D = p.L, p.D; c = 0xe2dfd6; corpo(p, 0, L, -D, 0, 2.8, c, [J(1.1, 1, 1.4, 1.1), P_(4.0, pc=0x6a4a38), J(6.2, 1, 1.4, 1.1)], lados([J(2, 1, 1.3, 1.1), J(6, 1, 1.3, 1.1)]), lados([J(2, 1, 1.3, 1.1)]), suj=.5); quatro_aguas(p, 0, L, -D, 0, 2.8, 1.7, .55, 0x9a604a); solido(p, 0, L, -D, 0, -1, 2.9)
N('casinhabranca', (66.0, 30.6), (71.8, 24.6), 8.6, casinhabranca)
def telhadobranco(p): # sem referência de fachada: galpãozinho de telha clara que a aérea mostra
    L, D = p.L, p.D; c = 0xcac6bc; corpo(p, 0, L, -D, 0, 3.4, c, [J(2, 1.6, 1.4, .8), J(7.5, 1.6, 1.4, .8)], [J(2, 1.6, 1.4, .8), J(6, 1.6, 1.4, .8)], suj=.6); duas_aguas(p, 0, L, -D, 0, 3.4, 1.1, .4, 0xd3d3cf, 'fibro', c, 0); solido(p, 0, L, -D, 0, -1, 3.5)
N('telhadobranco', (88.6, 23.0), (96.4, 30.8), 10.5, telhadobranco)
# ---------- e4: casa de madeira verde-limão ----------
def limao(p):
    L, D = p.L, p.D; v, b = 0xa9ad2c, 0x6e4a48; y = .3; F = 1.9
    fx(p, b, -.08, L + .08, -1.6, y, -D - .05, F, mt='reboco', t='b'); p.M = p.M @ mv(0, y, 0); H = 2.65; f = [J(1.05, .95, 1.7, 1.15, n=2, cq=W1), dict(t='h', x=L / 2 - .5, y=.02, w=1.0, h=2.15, d=.06), J(L - 2.75, .95, 1.7, 1.15, n=2, cq=W1)]; tabuas(p, 0, L, -D, 0, H, v, f, [J(1.5, .95, 1.3, 1.1), J(5, .95, 1.3, 1.1)], [J(1.5, .95, 1.3, 1.1), J(5, .95, 1.3, 1.1)])
    for w in (f[0], f[2]): aro(p, w['x'], w['y'], w['w'], w['h'], W1, .1); [fx(p, W1, x - .012, x + .012, w['y'], w['y'] + w['h'], .0, .03, t='bct') for x in np.linspace(w['x'], w['x'] + w['w'], 8)[1:-1]]; [fx(p, W1, w['x'], w['x'] + w['w'], w['y'] + w['h'] * k - .012, w['y'] + w['h'] * k + .012, .0, .03, t='edt') for k in (.33, .66)]
    fx(p, b, 0, L, 0, .45, 0, .03, mt=TB)
    x = L / 2; aro(p, x - .5, .1, 1.0, 2.07, W1, .1); tipo(p, x - .5, .02, 1.0, 2.15, -.05, W1); a = np.linspace(0, math.pi, 9); espelho(p, 0x3a4650, 1, 1); poli(p, [(x + .3, 1.2), *[(x + .3 * math.cos(t), 1.62 + .3 * math.sin(t)) for t in a], (x - .3, 1.2)], -.035); fx(p, 0xb9bbbd, x + .36, x + .4, .95, 1.1, -.04, .02)
    for q in (.12, L * .33, L * .67, L - .12): poste_v(p, q, F - .15, 2.32, W1, .075); solido(p, q - .08, q + .08, F - .23, F - .07, -1, 2.3)
    fx(p, W1, 0, L, 2.2, 2.36, F - .22, F - .08); [guarda(p, u, w, 0, F - .15, W1, .85, .15) for u, w in ((.2, L * .33 - .08), (L * .67 + .08, L - .2))]; solido(p, .1, L * .33, F - .2, F - .1, -1, 1); solido(p, L * .67, L - .1, F - .2, F - .1, -1, 1)
    t = 0x80604f; telha(p, (-.35, 2.38, F + .3), (L + .35, 2.38, F + .3), (L + .35, 2.95, -.2), (-.35, 2.95, -.2), t); p.mat('madeira', 0xd8d2c4); p.quad((-.35, 2.86, -.2), (L + .35, 2.86, -.2), (L + .35, 2.28, F + .3), (-.35, 2.28, F + .3)); fx(p, W1, -.35, L + .35, 2.24, 2.38, F + .26, F + .31)
    duas_aguas(p, 0, L, -D * .62, .1, H + .35, 1.15, .4, t, parede_=v, frente=0, beira=W1); duas_aguas(p, .5, L - .5, -D, -D * .52, H + .1, .85, .35, 0x745444, parede_=v, frente=0, beira=W1); fx(p, v, 0, L, H, H + .4, -D * .62, .05, t='cb')
    antenao(p, L - 1.6, H + 1.0, -D * .72, .6, .3, .9); antena(p, .7, 2.0, .0, .4); solido(p, 0, L, -D, 0, -1, 3); solido(p, 0, L, 0, F, -1, .3)
N('limao', (87.0, 12.4), (96.3, 12.0), 8.4, limao)
def jardimlimao(p): # jardim de terra com rampa de cimento em língua, palmeirinhas e vasos altos cinza
    q = loc((87, 8.6), (97, 8.6)); chao(p, [q(86.6, 8.1), q(97.2, 8.8), q(97.2, 12.4), q(86.6, 12.8)], 'casca', 0x8f7a62, .1, sd=5); x, z = q(91.7, 8.5); p.mat('concreto', 0xb2ada2); A = np.array([[(x + s * w, y, -zz) for s in (-1, 1)] for zz, w, y in ((-.3, 1.5, .2), (.4, 1.15, .22), (1.0, .85, .3), (1.55, .8, .42))]); p.fita(A, [0, .7, 1.3, 1.9], [0, 2.2], inv=0 if np.cross(A[1, 0] - A[0, 0], A[0, 1] - A[0, 0])[1] > 0 else 1)
    for s in (90.2, 93.3): x, z = q(s, 9.7); p.peca(('vc',), x, .05, z, lambda: (p.mat('concreto', 0x8f9294), p.cx(-.2, .2, 0, .8, -.2, .2, 0, 'b'))); planta(p, 'buxinho', x, z, .5); solido(p, x - .2, x + .2, z - .2, z + .2, 0, .8)
    [planta(p, 'palm', *q(s, o), .3, 1) for s, o in ((88.2, 9.5), (95.7, 9.8))]; [planta(p, t, *q(s, o), k) for t, s, o, k in (('azaleia', 89.2, 9.6, .7), ('samambaia', 94.4, 9.6, .8), ('tufo', 87.3, 9.0, .9), ('hortensia', 96.5, 9.8, .7))]
N('jardimlimao', (87, 8.6), (97, 8.6), 5, jardimlimao, cola=1)
# ---------- e5: sobrado bege ----------
CR = 0xd9c9bb
def sobrado(p):
    L, D = p.L, p.D; y = .9; g = y + 2.95; H = g + 2.75; T = 0x8c6c5c; X = L - 3.3
    corpo(p, 0, X, -D, 0, H, CR, [V_(1.0, y + .02, 1.9, 2.3, n=2, pf=1, cq=W1, ramo=0, d=.2), J(4.6, y + 1.0, 1.6, 1.15, cq=W1), dict(t='l', x=1.1, y=g + 1.0, w=1.6, h=1.15, cq=W1), J(4.6, g + .9, 1.9, 1.3, n=3, cq=W1)], [], lados([J(2.5, y + 1, 1.3, 1.1), J(7, g + 1, 1.3, 1.1), J(11, y + 1, 1.3, 1.1)]), suj=.4)
    p.mat(TB, 0x5b83b5); [p.quad((1.08 + i * .3, y + .1, -.185), (1.32 + i * .3, y + .1, -.185), (1.32 + i * .3, y + 2.2, -.185), (1.08 + i * .3, y + 2.2, -.185)) for i in range(6)] # cortina azul
    corpo(p, X, L, -D, -.6, g + .1, CR, [R_(.35, 2.6, 2.5, pc=W1) | dict(y=.02)], lados([J(3, y + 1, 1.3, 1.1), J(8, y + 1, 1.3, 1.1)]), suj=.4); corpo(p, X, L, -D, -.6, g + .95, CR, [], [], y0=g, suj=.3)
    q = 3.2 # varanda fechada de vidro escuro na lateral direita
    for i in range(3): espelho(p, 0x38424a, 1, 1); w = (L - X) / 3; x = X + i * w; p.quad((x + .03, g + .95, -.65), (x + w - .03, g + .95, -.65), (x + w - .03, H - .1, -.65), (x + .03, H - .1, -.65)); fx(p, W1, x - .03, x + .03, g + .95, H - .1, -.7, -.6)
    with p.lado('d', X, L, -D, -.6):
        for i in range(5): espelho(p, 0x38424a, 1, 1); p.quad((i * 1.2 + .03, g + .95, -.05), (i * 1.2 + 1.17, g + .95, -.05), (i * 1.2 + 1.17, H - .1, -.05), (i * 1.2 + .03, H - .1, -.05)); fx(p, W1, i * 1.2 - .03, i * 1.2 + .03, g + .95, H - .1, -.08, 0)
        parede(p, 6, D - .6, g + .9, H, CR)
    fx(p, CR, X, L, H - .12, H, -D, -.6, mt='reboco', t='t'); quatro_aguas(p, 0, L, -D, 0, H, 1.75, .55, T, forro=0xd8d2c6)
    telha(p, (-.4, g - .35, .9), (X + .2, g - .35, .9), (X + .2, g + .1, 0), (-.4, g + .1, 0), T) # nível de baixo do telhado, por cima da porta
    p.mat('madeira', 0xcfc8ba); p.quad((-.4, g, .02), (X + .2, g, .02), (X + .2, g - .45, .9), (-.4, g - .45, .9)); fx(p, 0xa06a50, L * .42, L * .42 + 2.0, H + 1.0, H + 2.5, -D * .5 - 1, -D * .5 + 1, mt='tijolo'); quatro_aguas(p, L * .42, L * .42 + 2, -D * .5 - 1, -D * .5 + 1, H + 2.5, .55, .2, T, calhas=0)
    p.mat('concreto', W1); [p.cx(.75, 3.15, -1.2, y - .15 * (i + 1), .28 * i, .28 * (i + 1), 0, 'bt') for i in range(6)]; fx(p, W1, .65, 3.25, y - .1, y + .02, -.1, .1, mt='concreto'); [fx(p, CR, x, x + .15, -1, y + .25, 0, 1.7, mt='reboco') for x in (.55, 3.2)]
    x = 7.2; p.mat('liso', 0x2c5c9a); p.tubo([(4.4, .0, .5), (4.4, .9, .5)], .29, 12, 0, 1); solido(p, 4.1, 4.7, .2, .8, -1, .9); solido(p, 0, X, -D, 0, -1, H); solido(p, X, L, -D, -.6, -1, H); split(p, 5.4, g + .1, 0)
N('sobrado', (98.2, 13.2), (109.4, 12.4), 14.5, sobrado)
def murosobrado(p): # pilares marrons com faixa bege; grade e portão brancos na metade direita
    L = p.L; m, b = 0x6b4238, 0xcdb9a2; q = L * .48
    chao(p, [(0, 0), (L, 0), (L, -3.4), (0, -4.0)], 'ladrilho', 0xb0a79a, .1); mureta(p, 0, 1.0, 1.25, m, capa=b); mureta(p, 3.2, q, 1.25, m, capa=b); [fx(p, b, u, w, .75, .92, 0, .02) for u, w in ((0, 1.0), (3.2, q))]
    for x in (0, 1.0, 2.95, q, L * .74, L - .32): fx(p, m, x, x + .32, -.5, 1.65, -.24, .08, mt='reboco', t='b'); fx(p, b, x - .01, x + .33, 1.05, 1.28, -.25, .09); fx(p, b, x - .04, x + .36, 1.65, 1.72, -.28, .12, mt='concreto'); solido(p, x, x + .32, -.24, .08, -1, 1.7)
    grade_(p, q + .32, L * .74, .1, 1.5, W1, -.08, .13); portao_(p, L * .74 + .32, L - .32, 1.5, W1, 1, -.08, .13); solido(p, 3.2, L, -.2, 0, -1, 1.5); solido(p, 0, 1.0, -.2, 0, -1, 1.3); planta(p, 'azaleia', 5, -1.3, .9); planta(p, 'vasorafis', .6, -1.2, .8)
N('murosobrado', (98.0, 9.4), (109.6, 9.4), 5, murosobrado, cola=1)
def anexo(p): # telhado de barro mais baixo entre o sobrado e a loja (só pela aérea)
    L, D = p.L, p.D; c = 0xcfc3b4; corpo(p, 0, L, -D, 0, 3.2, c, [P_(1.0), J(2.8, 1, 1.4, 1.1)], suj=.5); duas_aguas(p, 0, L, -D, 0, 3.2, 1.1, .3, 0x94705e, parede_=c, frente=0); solido(p, 0, L, -D, 0, -1, 3.3)
N('anexo', (110.3, 21.5), (115.3, 20.5), 10, anexo)
def telhaescura(p): # sem referência: casa de telha escura no fundo, no contorno da aérea
    L, D = p.L, p.D; c = 0xc9c3b6; corpo(p, 0, L, -D, 0, 2.9, c, [J(1.4, 1, 1.4, 1.1), P_(4.6), J(7.5, 1, 1.4, 1.1)], lados([J(2, 1, 1.3, 1.1), J(7, 1, 1.3, 1.1)]), lados([J(2, 1, 1.3, 1.1), J(7, 1, 1.3, 1.1)])); quatro_aguas(p, 0, L, -D, 0, 2.9, 1.8, .55, 0x5f5a56, 'fibro'); solido(p, 0, L, -D, 0, -1, 3)
N('telhaescura', (101.8, 39.0), (111.0, 33.0), 11.5, telhaescura)
# ---------- e6: Arauto Jeans ----------
AR, AL, NV = 0xaab0bb, 0x82868f, 0x14285a
def arauto(p): # três andares: loja no térreo, corpo central mais alto, sacadas nas pontas
    L, D = p.L, p.D; g = 3.9; h = 3.0; H = g + 2 * h; a, b = 7.6, 15.6; T = H + 1.5
    vit = [V_(x0, .5, x1 - x0, 2.35, n=n, cq=0xd9dbda, ramo=1) for x0, x1, n in ((.6, 4.4, 3), (4.8, 8.6, 3), (12.6, 16.8, 3), (17.2, L - .5, 3))] + [V_(9.2, .06, 2.8, 2.8, n=2, pf=1, cq=0xd9dbda, ramo=1)]
    lad = [J(x, g + i * h + 1.0, 1.4, 1.15) for i in (0, 1) for x in (9.2, 12.6)]
    corpo(p, 0, L, -D, 0, g, 0x9fa5b0, vit, lados([J(9, 1.4, 1.6, 1.0), J(12.5, 1.4, 1.6, 1.0)]), [], suj=.3); fx(p, W1, .1, 8.9, -.1, .5, 0, .05); fx(p, W1, 12.3, L - .1, -.1, .5, 0, .05)
    corpo(p, 0, a, -D, 0, H, AR, [J(1.0, g + i * h + .1, 2.4, 2.2, n=2, cq=W1, ps=0) for i in (0, 1)] + [J(4.6, g + i * h + 1.0, 1.5, 1.15) for i in (0, 1)], [], lados([J(x, g + i * h + 1.0, 1.4, 1.15) for i in (0, 1) for x in (3, 8, 12)]), y0=g, suj=.3)
    corpo(p, b, L, -D, 0, H, AR, [J(2.6, g + i * h + .1, 2.4, 2.2, n=2, cq=W1, ps=0) for i in (0, 1)], [J(3.2, g + i * h + .1, 2.2, 2.2, n=2, cq=W1, ps=0) for i in (0, 1)] + [J(8.4, g + i * h + .1, 2.2, 2.2, n=2, cq=W1, ps=0) for i in (0, 1)] + lad[2:3] * 0, [], y0=g, suj=.3)
    with p.lado('d', b, L, -D, 0): # lado leste cinza-escuro: duas colunas de sacadas
        for i in (0, 1):
            for x in (2.6, 7.8): y = g + i * h; fx(p, AL, x, x + 3.4, y - .12, y + .05, 0, 1.15, mt='reboco'); guarda(p, x + .05, x + 3.35, y + .05, 1.08, W1, .95, .14)
            fx(p, AL, 0, D, g + i * h - .25, g + i * h - .12, 0, .06, mt='reboco')
        [fx(p, AL, x, x + w, g, H, 0, .03, mt='reboco') for x, w in ((0, 2.4), (6.3, 1.3), (11.4, D - 11.4))]
    corpo(p, a, b, -D, .55, T, AR, [dict(t='l', x=x, y=g + i * h + .95, w=1.7, h=1.25, cq=W1) for i in (0, 1) for x in (1.2, 5.1)], [], [], y0=g, suj=.3); p.mat('reboco', AR); p.quad((a, g, 0), (b, g, 0), (b, g, .55), (a, g, .55)); [fx(p, AL, x, x + .35, g, T, .55, .62, mt='reboco') for x in (a, b - .35)]; fx(p, AL, a - .06, b + .06, T, T + .14, -D * .6, .68, mt='concreto', t='b'); laje(p, a, b, -D, .5, T - .02)
    for i in (0, 1): # sacadas da frente; as da esquerda fechadas de vidro
        y = g + i * h
        for x0, x1, fe in ((.4, 4.2, 1), (b + 1.8, L - .2, 0)):
            fx(p, AL, x0, x1, y - .14, y + .05, 0, 1.2, mt='reboco'); guarda(p, x0 + .05, x1 - .05, y + .05, 1.12, W1, .98, .13); [guarda_l(p, x, y, W1) for x in (x0 + .05, x1 - .05)]
            if fe: espelho(p, 0x5b6b74, 1, 1); w = (x1 - x0 - .1) / 3; [p.quad((x0 + .07 + w * j, y + 1.05, 1.1), (x0 + .03 + w * (j + 1), y + 1.05, 1.1), (x0 + .03 + w * (j + 1), y + h - .2, 1.1), (x0 + .07 + w * j, y + h - .2, 1.1)) for j in range(3)]; p.quad((x0 + .06, y + 1.05, 0), (x0 + .06, y + 1.05, 1.1), (x0 + .06, y + h - .2, 1.1), (x0 + .06, y + h - .2, 0)); p.quad((x1 - .06, y + 1.05, 1.1), (x1 - .06, y + 1.05, 0), (x1 - .06, y + h - .2, 0), (x1 - .06, y + h - .2, 1.1)); fx(p, W1, x0, x1, y + h - .22, y + h - .14, 0, 1.2); [fx(p, W1, x0 + .02 + w * j, x0 + .08 + w * j, y + 1.0, y + h - .2, 1.08, 1.14) for j in range(4)]
    for u, w in ((0, a), (b, L)): platibanda(p, u, w, -D, 0, H, .6, AR)
    # letreiro em degradê do azul-marinho para o preto
    n = 8; X0, X1 = .3, L - .3
    for i in range(n): k = abs((i + .5) / n - .5) * 2; c = sum(int((NV >> s & 255) * (1 - k) + (0x0c0e14 >> s & 255) * k) << s for s in (16, 8, 0)); fx(p, c, X0 + (X1 - X0) * i / n, X0 + (X1 - X0) * (i + 1) / n, 3.0, 4.05, 0, .72, t='t' if 0 < i < n - 1 else '')
    texto(p, 'ARAUTO JEANS', L / 2 + .7, 3.26, .56, .73, 0xf0f1f2, larg=6.6, grosso=.012); p.mat(TB, 0xf0f1f2); p.disco(L / 2 - 3.5, 3.53, .735, .37, 20, .31); texto(p, 'A', L / 2 - 3.5, 3.35, .36, .735, 0xf0f1f2)
    antenao(p, 3.2, H + .1, -6, 1.1, .4, 1.4); laje(p, 0, L, 0, 1.2, .05, 0xa5a19a); caixadagua(p, L * .55, T, -D * .6); solido(p, 0, L, -D, 0, -1, T)
def guarda_l(p, x, y, c): fx(p, c, x - .02, x + .02, y + .98, y + 1.03, 0, 1.12); [fx(p, c, x - .01, x + .01, y + .1, y + .98, z - .01, z + .01, t='bc') for z in (.2, .4, .6, .8, .98)]
E6 = ((115.4, 16.3), (137.2, 12.6))
N('arauto', *E6, 17, arauto)
def patioarauto(p):
    q = loc((112, 9), (139, 9)); chao(p, [q(111.4, 7.8), q(139, 7.8), q(139, 12.2), q(115.6, 16.4), q(111.4, 20)], 'bloco' if 0 else 'ladrilho', 0xa29d96, .19); chao(p, [q(137.4, 12.4), q(139.6, 12.0), q(141.5, 29.0), q(140.6, 29.4)], 'casca', 0x8f8570, .1); x, z = q(118, 10.2) # totem preto inclinado no mastro
    p.mat(TB, 0x1a1c20); p.tubo([(x, -.5, z), (x, 5.0, z)], .09, 8, 0, 1); solido(p, x - .1, x + .1, z - .1, z + .1, -1, 5)
    with p.em(mv(x + .1, 3.9, z) @ giro(-.12)):
        for s in (0, math.pi):
            with p.em(mv(0, 0, 0, s)): fx(p, 0x111318, -1.25, 1.25, -.85, .85, 0, .1); p.mat(TB, 0xf0f1f2); p.disco(0, .3, .105, .34, 18, .28); texto(p, 'A', 0, .14, .32, .1, 0xf0f1f2); texto(p, 'ARAUTO JEANS', 0, -.45, .24, .1, 0xf0f1f2, larg=2.0)
    carros(p, [(*q(121.4, 11.9), .22, BRA), (*q(126.4, 10.8), .18, PRE), (*q(135.0, 10.3), math.pi + .05, VER)], .2); r = q(138.6, 14); s_ = q(140.4, 27)
    for i in range(7): x_, z_ = r[0] + (s_[0] - r[0]) * i / 6, r[1] + (s_[1] - r[1]) * i / 6; planta(p, 'buxinho', x_, z_, 1.5) # cerca-viva baixa do lado leste
N('patioarauto', (112, 9), (139, 9), 14, patioarauto, cola=1)
# ---------- e7: casinha amarela ----------
def amarela(p):
    L, D = p.L, p.D; m = 0x5e3a28; casinha(p, 2.6, 1.7, 0xe3d294, [J(1.0, .95, 1.3, 1.1, cq=m), P_(3.2, .9, 2.1, pc=m), J(5.6, .95, 1.3, 1.1, cq=m)], [J(2.0, .95, 1.3, 1.1, cq=m), J(6.0, .95, 1.3, 1.1, cq=m), P_(8.6, .85, 2.1, pc=m)], [J(2, .95, 1.3, 1.1, cq=m)], y=.3, tel=0x8b5f4c, bei=m, bf=.6)
    F = 1.8; fx(p, 0xa9a294, 2.4, L + .1, -1.6, 0, -.1, F, mt='concreto', t='b'); [poste_v(p, x, F - .15, 2.3, m, .07) for x in (2.6, L - .1)]; telha(p, (2.2, 2.2, F + .25), (L + .3, 2.2, F + .25), (L + .3, 2.62, 0), (2.2, 2.62, 0), 0x8b5f4c); fx(p, m, 2.2, L + .3, 2.05, 2.2, F + .1, F + .2, mt='madeira'); [solido(p, x - .08, x + .08, F - .23, F - .07, -1, 2.3) for x in (2.6, L - .1)]; solido(p, 0, L, -D, 0, -1, 3)
N('amarela', (163.4, 25.4), (169.8, 18.9), 11, amarela)
def fundoamarela(p): # sem referência: telhado de barro comprido ao lado, pela aérea
    L, D = p.L, p.D; c = 0xcdbfa4; corpo(p, 0, L, -D, 0, 2.7, c, [J(1.4, 1, 1.4, 1.1), P_(4.2)], lados([J(3, 1, 1.4, 1.1), J(9, 1, 1.4, 1.1)]), lados([J(3, 1, 1.4, 1.1), J(9, 1, 1.4, 1.1)])); duas_aguas(p, 0, L, -D, 0, 2.7, 1.5, .5, 0x8a5a47, parede_=c); solido(p, 0, L, -D, 0, -1, 2.8)
N('fundoamarela', (157.4, 31.9), (162.0, 27.2), 15, fundoamarela)
E7 = ((151, 9.6), (178, 9.6))
def frenteamarela(p): # cerca de mourão, grama e pomar; depois a cerca-viva e a touceira de palmeirinhas
    q = loc(*E7); mourao(p, 9.4); chao(p, [q(151, 9.8), q(177, 9.8), q(177, 13.5), q(168, 19), q(160, 26), q(154, 26)], 'grama', 0xffffff, .05); sebe(p, 10.2, 24.6, 1.0, -.5, .85); r = np.random.default_rng(11); T = lambda t, s, o, k, so=0: planta(p, t, *q(s, o), k, so)
    for i in range(13): T('jeriva' if i % 3 else 'palm', 162.6 + .95 * i + float(r.uniform(-.3, .3)), 11.3 + 3.4 * float(r.random()) * (1 - i / 22), round(float(r.uniform(.34, .52)) * (1 if i % 3 else .8), 2), 1)
    [T('samambaia', 162 + 1.5 * i, 11 + (i % 2) * 1.2, 1.2) for i in range(9)]; [T('ligustro', s, o, k, 1) for s, o, k in ((154.6, 14, .6), (158.6, 16.5, .55), (156.2, 21, .65))]; T('platano', 160.4, 20.5, .5, 1); [T('tufo', 151.8 + 1.1 * i, 10.6 + 5 * float(r.random()), 1.2) for i in range(8)]
N('frenteamarela', *E7, 14, frenteamarela, cola=1)
# ---------- e8: loja de proteção veicular e garagem ----------
def protecao(p): # caixa baixa e comprida; o letreiro preto ocupa a fachada toda
    L, D = p.L, p.D; k = 0x26282d; b = 0xe0dfda; w = (L - .7) / 5
    corpo(p, 0, L, -D, 0, 4.0, b, [V_(.35 + i * w + .12, .06 if i in (1, 3) else .55, w - .24, 2.35 if i in (1, 3) else 1.86, n=2, pf=1 if i in (1, 3) else 0, cq=W1, ramo=3) for i in range(5)], [], lados([J(1.6, 1.2, 1.6, 1.1)]), suj=.3); [fx(p, k, *q, .0, .5, 0, .03) for q in ((0, .35 + w), (.35 + 2 * w, .35 + 3 * w), (.35 + 4 * w, L))]
    fx(p, 0x17181b, -.05, L + .05, 2.65, 4.1, -.2, .28); 
    with p.lado('e', 0, L, -D, 0): fx(p, 0x17181b, D * .3, D + .28, 2.65, 4.1, 0, .06); fx(p, 0x2f9a4a, D * .3, D + .28, 2.72, 2.84, .06, .08); fx(p, 0xe07a24, D * .3, D + .28, 2.86, 2.94, .06, .08); fx(p, k, 0, D, 0, .5, 0, .03)
    fx(p, 0x2f9a4a, -.05, L + .05, 2.72, 2.84, .28, .3); fx(p, 0xe07a24, -.05, L + .05, 2.86, 2.94, .28, .3); poli_ = [(L * .56, 2.94), (L * .62, 2.94), (L * .66, 4.1), (L * .6, 4.1)]; p.mat(TB, 0x2f9a4a); poli(p, poli_, .29); p.mat(TB, 0xe07a24); poli(p, [(x + .85, y) for x, y in poli_], .29)
    texto(p, 'PROTEÇÃO VEICULAR', L * .3, 3.3, .42, .28, 0xf0f0ec, larg=L * .48, grosso=.01); texto(p, 'ASSOCIE-SE', L * .84, 3.56, .32, .28, 0xf0f0ec, larg=3.0); texto(p, 'AQUI!', L * .84, 3.08, .34, .28, 0xe8892e, larg=1.6); laje(p, 0, L, -D, -.2, 4.0, 0xb5b3ac); laje(p, 0, L, 0, 1.1, .06, 0xa9a49a); solido(p, 0, L, -D, 0, -1, 4)
N('protecao', (184.2, 9.8), (194.2, 19.8), 5.8, protecao)
def garagem(p): # garagem aberta de madeira, telhado baixo de chapa
    L, D = p.L, p.D; m = 0x6d5240; telha(p, (-.1, 2.7, .3), (L + .2, 2.7, .3), (L + .2, 3.2, -D), (-.1, 3.2, -D), 0xa6a49c, 'fibro'); p.mat('madeira', 0x5b4638); p.quad((-.1, 3.12, -D), (L + .2, 3.12, -D), (L + .2, 2.62, .3), (-.1, 2.62, .3)); [poste_v(p, x, z, 2.68 if z > -1 else 3.05, m, .08) for x in (.12, L / 2, L - .1) for z in (0, -D + .1)]; fx(p, m, 0, L, 2.5, 2.66, -.08, .08, mt='madeira'); [solido(p, x - .08, x + .08, -.08, .08, -1, 2.6) for x in (.12, L / 2, L - .1)]
    n = 24; p.mat('madeira', 0x7a5e4a); [p.cx(L * i / n + .02, L * (i + 1) / n, -.6, 3.0, -D - .05, -D, 0, 'cb') for i in range(n)]; solido(p, 0, L, -D - .1, -D, -1, 3); laje(p, 0, L, -D, .2, .06, 0x9b968c); carro(p, 2.0, -2.8, math.pi / 2, PRA, 1, .06)
N('garagem', (194.6, 20.2), (200.2, 25.8), 5.6, garagem)
def telhadovelho(p): # casa comprida de telha de barro atrás da loja, pela aérea
    L, D = p.L, p.D; c = 0xcabfa9; corpo(p, 0, L, -D, 0, 3.6, c, [], lados([J(2, 1.2, 1.4, 1.1)]), lados([J(2.6, 1.2, 1.4, 1.1)]), suj=.7); duas_aguas(p, 0, L, -D, 0, 3.6, 1.5, .4, 0x80594a, parede_=c, frente=0); solido(p, 0, L, -D, 0, -1, 3.7)
N('telhadovelho', (179.2, 14.7), (190.6, 26.1), 6.6, telhadovelho)
def casafundo(p): # sem referência: telha vermelha no fundo, pela aérea
    L, D = p.L, p.D; c = 0xd6cdb9; corpo(p, 0, L, -D, 0, 2.8, c, [J(1.4, 1, 1.4, 1.1), P_(4.6), J(7.6, 1, 1.4, 1.1)], lados([J(3, 1, 1.4, 1.1)]), lados([J(3, 1, 1.4, 1.1)])); quatro_aguas(p, 0, L, -D, 0, 2.8, 1.7, .5, 0x92604c); solido(p, 0, L, -D, 0, -1, 2.9)
N('casafundo', (185.2, 45.0), (192.8, 38.4), 9, casafundo)
# ---------- e9: painel de propaganda e quiosque ----------
def painel(p): # painel de 8 x 4 m em pé, verde-escuro e laranja; só as manchas do anúncio
    L = p.L; g = 0x12402f; b, t = 1.1, 5.1
    for x in (.6, L / 2, L - .6): fx(p, 0x6a5646, x - .09, x + .09, -.8, t - .1, -.3, -.12, mt='madeira', t='b'); solido(p, x - .1, x + .1, -.3, -.1, -1, 5)
    fx(p, g, 0, L, b, t, -.12, 0); p.mat(TB, 0xe0762a); poli(p, [(L * .62, b), (L, b), (L, t), (L * .8, t)], .01); p.mat(TB, 0xf0ede4); poli(p, [(L * .6, b), (L * .62, b), (L * .8, t), (L * .78, t)], .012); recado(p, .5, L * .56, 3.3, 4.6, .015, 0xf0ede4, 2); recado(p, .5, L * .44, 1.7, 2.8, .015, 0xe0762a, 2); p.mat(TB, 0xf0ede4); p.disco(L * .86, 2.6, .02, .75, 20, .5); p.disco(L * .86, 2.6, .02, .28, 14); fx(p, 0xb9bbb8, -.06, L + .06, t, t + .06, -.14, .03); fx(p, 0xb9bbb8, -.06, L + .06, b - .06, b, -.14, .03)
N('painel', (202.2, 16.2), (210.0, 16.8), .5, painel)
def quiosquebarro(p): # quiosque de telha de barro no fundo
    L, D = p.L, p.D; c = 0x6d5240; [poste_v(p, x, z, 2.5, c, .1) for x in (.2, L - .2) for z in (-.2, -D + .2)]; [solido(p, x - .1, x + .1, z - .1, z + .1, -1, 2.5) for x in (.2, L - .2) for z in (-.2, -D + .2)]; quatro_aguas(p, 0, L, -D, 0, 2.55, 1.5, .4, 0x8d5f4b, calhas=0); laje(p, -.2, L + .2, -D - .2, .2, .08, 0x9c958a); fx(p, 0xb08e74, .3, L - .3, 0, 1.0, -D + .1, -D + .3, mt='tijolo'); solido(p, .3, L - .3, -D + .1, -D + .3, -1, 1)
N('quiosquebarro', (203.6, 25.4), (208.4, 25.4), 4.6, quiosquebarro)
E9 = ((200, 9), (211, 9))
def terrenopainel(p):
    q = loc(*E9); chao(p, [q(196.6, 8.8), q(211, 8.8), q(211, 31), q(203, 31)], 'grama', 0xffffff, .05); chao(p, [q(195.2, 8.9), q(210.6, 8.9), q(210.6, 13), q(199, 13)], 'casca', 0x9d8d73, .09, sd=3); T = lambda t, s, o, k, so=0: planta(p, t, *q(s, o), k, so)
    T('figueira', 206.4, 34.5, .9, 1); T('figueira', 201.6, 32.5, .7, 1); T('ligustro', 210.0, 30.8, .8, 1); T('ligustro', 201.2, 20.4, .7, 1); [T('touceira', s, o, 1.8) for s, o in ((202.4, 18.6), (205, 19.2), (208.6, 19.4), (209.6, 23.5))]; [T('tufo', 201 + 1.2 * i, 14.6 + (i % 3) * .5, 1.2) for i in range(8)]
N('terrenopainel', *E9, 26, terrenopainel, cola=1)
# ---------- e10 e e11: lojas de acabamento ----------
LJ, AZC = 0xcf7a30, 0x1f4b8e
def lojona(p): # galpão comprido: vitrine contínua, faixa escura, chapa canelada prateada; pórtico cinza com painel laranja
    L, D = p.L, p.D; k = 0x3d4044; X = 45.; a, b = 15.0, 30.0; H = 6.4
    Q = [(0, 0), (L, 0), (L, -34), (19, -34), (0, -8)]; n = [0, 6, 10.4, 15.0]; vit = [V_(x + .12, .08, w - .24, 2.95, n=3, cq=0x55585b, ramo=r, d=.18) for x, w, r in ((0, 5, 3), (5, 5, 3), (10, 5, 3), (a + 1.2, 4.1, 3), (b - 5.3, 4.1, 3), (b, 5, 3), (b + 5, 5, 3), (b + 10, 5, 3), (X, 5, 3), (X + 5, 5, 3), (X + 10, 5, 3), (X + 15, 4.8, 3))] + [V_(a + 5.6, .06, 3.8, 3.0, n=4, pf=2, cq=0x55585b, ramo=3, d=.6)]
    for i, (u, w) in enumerate(zip(Q, Q[1:] + Q[:1])):
        with p.em(mv(u[0], 0, u[1], math.atan2(-(w[1] - u[1]), w[0] - u[0]))): parede(p, 0, math.dist(u, w), p.low, 5.9, 0xb4b5b4, vit if i == 0 else (), suj=.3)
    fx(p, k, 0, L, 3.05, 4.15, -.1, .18); [fx(p, 0xb4b5b4, x - .12, x + .12, 0, 3.05, 0, .12) for x in (0.12, 5, 10, 35, 40, 45, 50, 55, 60, L - .12)]
    def canel(x0, x1, c): # chapa canelada: uma peça por módulo de cinco metros
        m = max(1, round((x1 - x0) / 5)); w = (x1 - x0) / m
        for i in range(m): p.peca(('can', round(w, 3), c), x0 + i * w, 0, .1, lambda: (p.mat('alu', c), p.fita(np.array([[(w * (j + u) / 16, y, z) for y in (4.15, H)] for j in range(16) for u, z in ((0, 0), (.15, .07), (.5, .07), (.65, 0))] + [[(w, y, 0) for y in (4.15, H)]]), np.arange(65) * w / 65, [0, H - 4.15], lisoi=0)))
        fx(p, esc(c, .8), x0, x1, H - .02, H + .06, -.15, .2)
    canel(0, a, 0x9ea3aa); canel(b, X, 0x9ea3aa); canel(X, L, AZC)
    with p.lado('d', 0, L, -34, 0): fx(p, AZC, 34 - 12, 34.1, 4.15, H, 0, .08)
    P = 0xb9b7b3; fx(p, P, a, a + 1.2, -1, 7.3, -.3, 1.3, mt='reboco', t='b'); fx(p, P, b - 1.2, b, -1, 7.3, -.3, 1.3, mt='reboco', t='b'); fx(p, P, a + 1.2, b - 1.2, 3.2, 7.3, -.3, 1.3, mt='reboco', t=''); fx(p, LJ, a + 1.5, b - .4, 3.75, 6.9, 1.3, 1.4); solido(p, a, a + 1.2, 0, 1.3, -1, 7); solido(p, b - 1.2, b, 0, 1.3, -1, 7)
    x = (a + b) / 2 + 1.5; texto(p, 'TIGRE', x + .5, 4.95, 1.15, 1.4, 0x1d1a17, larg=5.8, grosso=.03); texto(p, 'ACABAMENTOS', x + .5, 4.2, .46, 1.4, 0x1d1a17, larg=5.8)
    p.mat(TB, 0x1d1a17) # símbolo: riscos de tigre em leque, desenho nosso
    for i, (u, h1, h2) in enumerate(((-.95, .9, 1.6), (-.6, .55, 2.05), (-.22, .3, 2.3), (.22, .3, 2.3), (.6, .55, 2.05), (.95, .9, 1.6))): s = 1 if u > 0 else -1; X_ = a + 3.0 + u; poli(p, [(X_ - .09, 4.1 + h1), (X_ + .09, 4.1 + h1), (X_ + .13 - s * .16, 4.1 + (h1 + h2) / 2), (X_ + .05, 4.1 + h2), (X_ - .05, 4.1 + h2), (X_ - .13 - s * .16, 4.1 + (h1 + h2) / 2)], 1.415)
    telha(p, (.1, 5.6, -.2), (L - .1, 5.6, -.2), (L - .1, 7.0, -17), (.1, 7.0, -17), 0xb3b5b2, 'fibro'); telha(p, (L - .1, 5.6, -34), (19, 5.6, -34), (13, 7.0, -17), (L - .1, 7.0, -17), 0xb3b5b2, 'fibro'); laje(p, 0, L, 0, 1.6, .05, 0xa9a69e)
    solido(p, 0, L, -8, 0, -1, 6); [solido(p, 19 * i / 5, L, -8 - 26 * i / 5, -8 - 26 * (i - 1) / 5, -1, 6) for i in range(1, 6)]
N('lojona', (211, 24.2), (276, 24.2), 34, lojona)
E10 = ((211, 8), (276, 8))
def patiolojona(p): # bloquete cinza com faixa vermelha e o canteiro de buxinhos
    q = loc(*E10); L = p.L; tapete(p, 0, L, -16.0, -.9, 'ladrilho', 0xa39f99, .15, 4); beira(p, 'e', 211, 276, 5.35, 9.2, 'ladrilho', 0xa39f99, .195) if 0 else None; r = np.random.default_rng(3)
    fx(p, 0xc9c5bb, *[q(244.6, 0)[0], q(248, 0)[0]], 0, .28, -6.4, -3.6, mt='concreto'); tapete(p, q(244.8, 0)[0], q(247.8, 0)[0], -6.2, -3.8, 'grama', 0x8a7a5a, .3, 3); [planta(p, 'buxinho', q(s, 0)[0], z, k) for s, z, k in ((245.4, -4.4, 1.1), (246.4, -5.4, 1.4), (247.3, -4.3, 1.1))]; solido(p, q(244.6, 0)[0], q(248, 0)[0], -6.4, -3.6, 0, .3)
    carros(p, [(*q(218.5, 20), math.pi / 2, BRA), (*q(221.6, 20.1), math.pi / 2, PRE), (*q(252, 19.8), math.pi / 2 + .04, PRA), (*q(263, 19.9), math.pi / 2, BRA), (*q(266, 20), math.pi / 2, AZU)], .17)
N('patiolojona', *E10, 18, patiolojona, cola=1)
def passeio(p): beira(p, 'e', 190, 276, 5.35, 8.7, 'ladrilho', 0xa7a39c, .2); beira(p, 'e', 190, 276, 6.3, 6.75, 'ladrilho', 0x9a4b40, .212)
N('passeio', (190, 0), (276, 0), 8, passeio, cola=1)
