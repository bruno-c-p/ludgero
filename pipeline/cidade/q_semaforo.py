from q_roher import *
import q_roher
REMOVED = [[-61, -180.6], [-87.9, -153.4], [-58.2, -128.1], [-33.5, -150.5], [-26.4, -159.1]]
WORKS = []; V2 = lambda *a: np.array(a, float)
LT = dict(so=((-57.6, -144.9), (.775, .632), (-.632, .775), 5.4), se=((-57.6, -144.9), (-.696, .718), (.718, .696), 7.5), ow=((-57.6, -144.9), (-.696, .718), (-.718, -.696), 7.4), on=((-65, -150.8), (-.735, -.678), (-.678, .735), 5.4),
    ns=((-52.1, -151), (-.749, -.662), (.662, -.749), 5.4), nn=((-52.1, -151), (.705, -.709), (-.709, -.705), 7.9), ln=((-52.1, -151), (.705, -.709), (.709, .705), 7.9), ls=((-45.5, -144.8), (.773, .634), (.634, -.773), 5.3))
def lt(k, t, o=0): P, d, n, f = LT[k]; return V2(*P) + V2(*d) * t + V2(*n) * (f + o)
def edge_corner(a, b, oa=0, ob=0):
    P, d = lt(a, 0, oa), V2(*LT[a][1]); Q, e = lt(b, 0, ob), V2(*LT[b][1]); return P + d * np.linalg.solve(np.stack([d, -e], 1), Q - P)[0]
def P(nome, a, b, D, fn, **k): r = lambda v: [round(float(x), 3) for x in v]; WORKS.append(dict(nome=nome, a=r(a), b=r(b), L=float(np.linalg.norm(V2(*b) - V2(*a))), D=D, fn=fn, **k)); return WORKS[-1]
def loc(o, w): d = nz(V2(*o['b']) - V2(*o['a'])); q = V2(*w) - V2(*o['a']); return float(q @ d), float(-q[0] * d[1] + q[1] * d[0])
def cut(Q, a, c):
    R_ = []
    for p, q in zip(Q, Q[1:] + Q[:1]):
        f, g = a @ p - c, a @ q - c
        if f <= 0: R_.append(p)
        if f * g < 0: R_.append(p + (q - p) * f / (f - g))
    return R_
def ground(p, Q, mt, c, y=.185, passo=2.5, sd=None):
    Q = [V2(*q) for q in Q]; ar = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(Q, Q[1:] + Q[:1])); Q = Q if ar > 0 else Q[::-1]; lo, hi = np.min(Q, 0), np.max(Q, 0); p.mat(mt, c, sd, 9, 99)
    for i in range(math.ceil((hi[0] - lo[0]) / passo)):
        for j in range(math.ceil((hi[1] - lo[1]) / passo)):
            x, z = lo[0] + i * passo, lo[1] + j * passo; K = Q
            for a, k in ((V2(-1, 0), -x), (V2(1, 0), x + passo), (V2(0, -1), -z), (V2(0, 1), z + passo)): K = cut(K, a, k) if len(K) > 2 else []
            if len(K) > 2: K = K[::-1]; p._p([(u, y, v) for u, v in K], [(0, 1, 0)] * len(K), [(u, -v) for u, v in K], [(0, t, t + 1) for t in range(1, len(K) - 1)])
def stripe(p, l, c=0xc9a63a, e=.05, y=.222):
    for a, b in l: a, b = V2(*a), V2(*b); d = nz(b - a); n = V2(-d[1], d[0]) * e; p.mat('liso', c); m = max(1, round(np.linalg.norm(b - a) / 2.5)); [p.quad(*((q[0], y, q[1]) for q in (a + (b - a) * i / m + n, a + (b - a) * (i + 1) / m + n, a + (b - a) * (i + 1) / m - n, a + (b - a) * i / m - n))) for i in range(m)]
def slats(p, x0, x1, y0, y1, z, c, n=5):
    h = (y1 - y0) / n; [fx(p, c, x0, x1, y0 + i * h + .05, y0 + (i + .62) * h, z, z + .07, t='t') for i in range(n)]
BG, BA, AZ, VM = 0xdcdad6, 0x8e9094, 0x192872, 0xb52a30
def brand_SJ(p, x, y, z, k=1.):
    for a, b, r, c in ((-.2, .2, .2, 0x7fae3a), (.12, .24, .17, 0x3a8fc0), (-.02, -.12, .15, 0xd9702c)): p.mat('liso', c); p.disc(x + a * k, y + .34 * k + b * k, z + .012 + r * .02, r * k, 12)
    texto(p, 'FARMÁCIAS', x + 1.72 * k, y + .55 * k, .26 * k, z, 0xc04038, 'reta', larg=1.9 * k); texto(p, 'São João', x + 1.66 * k, y, .46 * k, z, 0x24409e, 'ital', larg=2.4 * k)
def saojoao(p):
    L, D = p.L, p.D; H = 10.7; W = 0xe9e8e4
    main_body(p, 0, L, -D, 0, H, BG, [J(.7, 2.15, .6, .5, n=1), J(1.9, 2.15, .6, .5, n=1), V_(L - 3.7, .06, 2.9, 2.55, n=4, pf=2, cq=0xb9bcbe, ramo=0), J(.4, 4.7, .7, .6, n=1), J(1.5, 4.6, 1.9, 1.2, n=2), J(.4, 8.0, .7, .6, n=1), J(1.5, 7.9, 2.1, 1.15, n=3), J(6.1, 8.0, .9, .7, n=1), J(7.8, 7.75, 4.6, 1.35, n=5), V_(L - 5.4, 7.25, 4.6, 1.95, n=3, cq=0x2c3336, ramo=0)],
        [V_(.8, .06, 3.4, 2.55, n=4, pf=2, cq=0xb9bcbe, ramo=0), V_(4.9, 1.6, 5.0, 1.2, n=3, cq=0x55595c, ramo=0), V_(.8, 7.25, 3.4, 1.95, n=2, cq=0x2c3336, ramo=0), J(5.0, 7.7, 5.1, 1.35, n=5), J(13.0, 7.9, .55, .5, n=1)], sides([J(3, 4.7, 1.4, 1.1, n=2), J(9, 4.7, 1.4, 1.1, n=2), J(3, 8, 1.4, 1.1, n=2), J(9, 8, 1.4, 1.1, n=2)]), sides([J(k, y, 1.4, 1.1, n=2) for k in (3, 8, 13) for y in (4.7, 8)]), suj=.5)
    parapet(p, 0, L, -D, 0, H - .5, .5, BG, outside=0); p.mat('reboco', BG); p.cx(1.2, 5.4, H - .5, H + 1.9, -D + 1, -D + 5, 0, 'b')
    def face(w, a, box, pil, fim):
        X = lambda u, v: (w - v, w - u) if w else (u, v)
        fx(p, BA, *X(a, fim), p.low, .95, 0, .035, t='tb', mt='reboco'); fx(p, AZ, *X(pil, pil + .85), p.low, 6.55, 0, .5, t='tb')
        for y0, y1, z in ((2.95, 3.28, .42), (4.05, 4.3, .34), (5.05, 5.3, .34)): fx(p, W, *X(box, pil), y0, y1, 0, z, t='t', mt='reboco')
        fx(p, AZ, *X(box + .15, pil - .1), 1.0, 1.05, .0, .05, t='t'); fx(p, AZ, *X(box + .15, pil - .1), 1.09, 1.13, .0, .05, t='t')
    face(L, 4.0, 6.6, L - 4.85, L); fx(p, 0xe6e8ea, 4.98, L - 6.8, 1.15, 2.85, 0, .03, t='t'); note(p, 6, 8.2, 1.9, 2.4, .03, 0xcfd5d8, 2)
    with p.lado('d'):
        face(0, 4.6, 5.0, 9.95, D); fx(p, 0xe6e8ea, 4.95, 9.9, 1.15, 1.6, 0, .03, t='t'); fx(p, 0xe6e8ea, 11.0, D - .1, 1.15, 2.85, 0, .03, t='t'); [fx(p, AZ, 11.0, D - .1, y, y + .045, 0, .05, t='t') for y in (1.0, 1.09)]
        fx(p, W, 10.8, D + .1, 3.0, 3.35, 0, 1.15, t='t', mt='reboco'); r = np.random.default_rng(2)
        for x in np.arange(5.1, 8.7, .2): h = float(r.uniform(.12, .42)); fx(p, (0xd9cf7a, 0xe8e6dc, 0x3f5f8a, 0xc9b24a, 0x9fb7c4)[int(r.integers(0, 5))], x, x + .15, 1.62, 1.62 + h, -.26, -.12, t='tb')
        fx(p, 0xe9e9e8, D + .02, D + .16, 3.5, 8.3, .05, 1.2); [fx(p, 0x55595c, D - .06, D + .02, y, y + .06, .3, .36) for y in (4.2, 7.4)]
        for ry, x in ((-math.pi / 2, D + .02), (math.pi / 2, D + .16)):
            with p.at(mv(x, 0, .05 if ry < 0 else 1.2, ry)):
                fx(p, VM, 0, 1.15, 3.5, 3.62, 0, .012, t='t'); p.mat('liso', 0xc02a2e); p._p([(.2, 3.78, .012), (.95, 3.78, .012), (.2, 4.55, .012), (.95, 4.55, .012)], [(0, 0, 1)] * 4, [(0, 0), (1, 0), (0, 1), (1, 1)], [(0, 1, 2), (1, 3, 2)]); p.disc(.575, 5.15, .012, .4, 20, .31); texto(p, 'E', .575, 4.96, .38, 0, 0x26282b, 'gorda')
                with p.at(mv(.72, 7.0, 0) @ turn(math.pi / 2)): texto(p, 'São João', 0, 0, .36, 0, 0x24409e, 'ital', larg=1.95)
    fx(p, VM, L - 4.0, L + .02, 2.72, 2.95, 0, .06); fx(p, AZ, L - 4.0, L + .02, 2.62, 2.72, 0, .07); fx(p, 0x7a3a6a, L - 4.0, L - 3.85, 0, 2.62, 0, .06)
    with p.lado('d'): fx(p, VM, -.02, 4.6, 2.72, 2.95, 0, .06); fx(p, AZ, -.02, 4.6, 2.62, 2.72, 0, .07); fx(p, VM, 4.4, 4.5, 0, 2.62, 0, .07); fx(p, AZ, 4.5, 4.58, 0, 2.62, 0, .07); [fx(p, 0x3a3c40, x, x + 1.2, .0, .03, .3, .95, t='b') for x in (1.9,)]
    fx(p, 0x3a3c40, L - 2.9, L - 1.7, 0, .03, .3, .95, t='b')
    K = L + 1; p.mat('reboco', W); p.cx(L - 6.6, K, 2.95, 5.15, 0, 1, 0, 't'); p.cx(L, K, 2.95, 5.15, -5, 0, 0, 'fe'); p.cx(L - 6.68, K + .08, 5.15, 5.38, 0, 1.08, 0, 't'); p.cx(L, K + .08, 5.15, 5.38, -5.08, 0, 0, 'fe')
    fx(p, 0xf0f0ee, L - 5.4, L - .55, 3.45, 4.85, 1, 1.03, t='t'); brand_SJ(p, L - 4.95, 3.72, 1.03, 1.42); slats(p, L - 6.5, L - 5.55, 3.4, 4.9, 1, W); slats(p, L - .45, K, 3.4, 4.9, 1, W)
    with p.lado('d', 0, K, -5, 1): fx(p, 0xf0f0ee, 1.45, 5.05, 3.45, 4.85, 0, .03, t='t'); brand_SJ(p, 1.85, 3.76, .03, 1.12); slats(p, 0, 1.35, 3.4, 4.9, 0, W); slats(p, 5.15, 5.95, 3.4, 4.9, 0, W); fx(p, 0xe9e9e8, 1.0, 2.75, 5.38, 6.5, -.32, -.24); texto(p, '1100', 1.88, 5.78, .52, -.24, 0x24409e, 'ital', larg=1.4); fx(p, 0xc04038, 1.3, 2.4, 5.62, 5.67, -.24, -.23, t='t')
    p.mat('liso', AZ); p.cx(3.9, L + 2, 6.55, 7.18, 0, 2, 0, 't'); p.cx(L, L + 2, 6.55, 7.18, -11.3, 0, 0, 'fe'); p.mat('zinco', 0x23346f); p.cx(3.88, L + 2.02, 7.18, 7.21, 0, 2.02, 0, 'b'); p.cx(L, L + 2.02, 7.18, 7.21, -11.32, 0, 0, 'b')
    def focus(): fx(p, 0xc9ccce, -.13, .13, 0, .09, -.1, .06, t='b'); p.mat('luz', 0xeaf0ff); p.quad((-.11, .02, .065), (.11, .02, .065), (.11, .08, .065), (-.11, .08, .065))
    for x in (5.4, 8.6, 11.8, 15, 18.4, 21): p.piece(('foco',), x, 7.21, 1.9, focus)
    with p.lado('d', 0, L + 2): [p.piece(('foco',), x, 7.21, -.1, focus) for x in (2.6, 5.4, 8.2, 10.8)]
    T = L + 1.25; p.mat('reboco', 0xeae0da); p.cx(L - 5.9, T, 9.3, 10.85, 0, 1.25, 0, 't'); p.cx(L, T, 9.3, 10.85, -4.9, 0, 0, 'fe')
    def molding(w):
        for q in ((0, w, 9.3, 9.37), (0, w, 10.78, 10.85), (0, .07, 9.37, 10.78), (w - .07, w, 9.37, 10.78)): fx(p, 0xbb3a44, *q, 0, .03, t='t')
        texto(p, 'Desejo', w * .56, 10.0, .52, 0, 0xb5343c, 'serif', larg=2.5); texto(p, 'BOUTIQUE', w * .56, 9.6, .22, 0, 0x5a4a4c, 'fina', larg=1.9)
    with p.at(mv(L - 5.9, 0, 1.25)): molding(7.15)
    with p.lado('d', 0, T, -4.9, 1.25): molding(6.15)
    for x in (L - 5, L - 1.5, L + .9): p.mat('liso', 0x6a3a3c); p.tube([(x, 10.8, 1.0), (x, 11.2, 1.9)], .015, 4); fx(p, 0x33363a, x - .1, x + .1, 11.15, 11.24, 1.85, 2.05)
    fx(p, 0xe2e0da, -.3, 3.95, 3.35, 3.85, -.1, 1.25, mt='reboco'); fx(p, 0xeceae5, -.35, 4.0, 3.85, 3.92, -.1, 1.3, mt='reboco'); fx(p, 0x3a3c3e, 2.45, 3.85, .5, 1.95, 0, .1, t='t')
    def clock(): p.mat('tijovidro', 0x9aa6aa); p.cx(0, .2, 0, .26, 0, .02, 0, 't'); fx(p, 0xc9a63a, .02, .18, .29, .33, 0, .015, t='t')
    [p.piece(('rel',), 2.53 + i * .26, .57 + k * .45, .1, clock) for i in range(5) for k in range(3)]; fx(p, 0xa32a24, 1.75, 2.15, .85, 1.25, 0, .16, t='t'); p.mat('liso', 0xd8d6d0); p.tube([(3.95, 3.92, .06), (3.95, 9.6, .06)], .05, 5); split(p, 5.6, 8.9, 0) if 0 else None; bracket(p, 3.2, 6.6)
    solid(p, 0, L, -D, 0, -1, H); solid(p, L - 6.6, K, 0, 1, 2.95, 5.3); solid(p, L, K, -5, 0, 2.95, 5.3); solid(p, 3.9, L + 2, 0, 2, 6.55, 7.2); solid(p, L, L + 2, -11.3, 0, 6.55, 7.2); solid(p, -.3, 3.95, 0, 1.25, 3.35, 3.9); solid(p, L, L + 1.2, -D - .16, -D - .02, 3.5, 8.3)
GR = 0x2b2d31
def loja(p):
    L, D = p.L, p.D; W = 0xe2e2df; T = 4.3; M = 2.9
    tall = [dict(t='h', x=k, y=3.05, w=.95, h=.62, d=.14) for k in np.arange(3.6, D - 1.5, 3.9)]
    main_body(p, 0, L, -D, 0, T, W, [V_(.55, .1, 1.5, 2.6, n=1, cq=0x3c3f43, ramo=0), V_(2.4, .1, 1.3, 2.6, n=1, cq=0x3c3f43, ramo=0), O_(4.15, .02, 4.7, 2.75, 2.6, [V_(4.5, .06, 1.5, 2.4, n=1, cq=PR, ramo=0), V_(6.2, .06, 2.4, 2.4, n=2, pf=1, cq=PR, ramo=0)], fc=GR, rc=GR, piso=0x77757a), V_(9.5, .95, 2.7, 1.7, n=2, cq=0x3c3f43, ramo=3)], tall, (), sides([J(3, 1.5, 1.4, 1, n=2), J(8, 1.5, 1.4, 1, n=2)]), suj=.5)
    p.mat('reboco', GR); [p.cx(a, b, p.low, 2.95, 0, .07, 0, 'tb') for a, b in ((3.72, 4.15), (8.85, 9.5), (12.2, L))]; p.cx(9.5, 12.2, p.low, .95, 0, .07, 0, 'tb'); p.cx(9.5, 12.2, 2.65, 2.95, 0, .07, 0, 't'); p.cx(4.15, 8.85, 2.77, 2.95, 0, .07, 0, 't')
    def lam(): p.mat('liso', 0xc3c5c4); p.cx(0, 2.5, 0, .035, 0, .05, 0, 't')
    [p.piece(('lam',), 9.6, y, -.28, lam) for y in np.arange(1.45, 2.58, .075)]
    p.mat('reboco', 0xd6d7d6); p.cx(-.25, L + .1, M, M + 1.05, .02, 2.9, 0, ''); p.mat('zinco', 0xa6a9aa); p.cx(-.28, L + .13, M + 1.05, M + 1.1, .02, 2.93, 0, 'b'); p.mat('painel', 0x24272b, 1); p.cx(3.6, L - .15, M + 1.1, 6.15, -.3, .1, 0, 'b'); p.mat('reboco', W); p.cx(L - .15, L + .02, M + 1.1, 6.35, -.55, .16, 0, 'b'); p.mat('liso', 0x3a3d42); [p.cx(x, x + .02, M + 1.15, 6.12, .1, .108, 0, 'tb') for x in np.arange(5.2, L - 1, 1.6)]
    for x in (.1, 3.6, L - .15): p.mat('liso', 0xdedfdd); p.cx(x - .09, x + .09, -.6, M, 2.45, 2.63, 0, 'bc'); solid(p, x - .09, x + .09, 2.45, 2.63, -1, M)
    two_slopes(p, 0, L, -D, -.55, T, 1.25, .3, 0x5f5a55, 'fibro', W, 1, 0x8f9294, .02); p.mat('liso', 0x3c4044); p.tube([(L - .4, 5.3, -1.2), (L - .4, 6.6, -1.2)], .025, 5)
    with p.at(mv(L - .4, 6.8, -1.2, .6)): p.mat('liso', 0x4a4e52); A = np.array([[(math.cos(a) * .45 * q, math.sin(a) * .36 * q, d) for q, d in ((0, 0), (.55, .04), (1, .13))] for a in np.linspace(0, 2 * math.pi, 13)]); p.strip_of(A, np.linspace(0, 2, 13), [0, .2, .45], inverse=1, smooth_j=1); p.strip_of(A - [0, 0, .012], np.linspace(0, 2, 13), [0, .2, .45], smooth_j=1)
    with p.lado('d'):
        fx(p, 0x6d7276, 0, D, p.low, .36, 0, .035, t='tb', mt='reboco'); gutter(p, -.3, D + .3, T - .08, .3, 0xb9bbbb)
        def venez():
            p.mat('borracha', 0x23282b); p.quad((0, 0, .005), (.95, 0, .005), (.95, .62, .005), (0, .62, .005)); p.mat('liso', 0xcfd3d2)
            for q in ((0, .04, 0, .62), (.91, .95, 0, .62), (.04, .91, 0, .04), (.04, .91, .58, .62)): p.cx(*q, 0, .06, 0, 't')
            p.mat('tijovidro', 0xaab4b4)
            for i in range(4): y = .05 + i * .135; p.quad((.04, y, .055), (.91, y, .055), (.91, y + .11, .02), (.04, y + .11, .02))
        for v in tall: p.piece(('venz',), v['x'], v['y'], -.14, venez); fx(p, 0xd2d2ce, v['x'] - .05, v['x'] + 1.0, v['y'] - .06, v['y'], 0, .05, t='t')
        for x in (6.6, 14.4): split(p, x, 2.15, 0)
        for x in (.12, 12.6, D - .3): p.mat('liso', 0xd6d8d6); p.tube([(x, T - .15, .32), (x, T - .45, .07), (x, .15, .07)], .045, 5)
        meter(p, D - 2.4, 1.1, 0, 3); conduit(p, D - 1.8, 1.65, 3.9); bracket(p, D - 1.8, 3.9)
    fx(p, 0x5a5c60, 9.6, 9.66, .0, .8, .35, .9); fx(p, 0x5a5c60, 12.0, 12.06, .0, .8, .35, .9)
    for i in range(4): fx(p, 0xe4e4e0, 9.45, 12.2, .42, .46, .42 + i * .13, .52 + i * .13); fx(p, 0xe4e4e0, 9.45, 12.2, .52 + i * .12, .6 + i * .12, .34, .38) if i < 3 else None
    def cart():
        r = 0xa8242a; [fx(p, r, *q) for q in ((0, .5, .42, .46, 0, .8), (0, .04, .46, .9, 0, .8), (.46, .5, .46, .9, 0, .8), (.04, .46, .46, .9, 0, .04), (.04, .46, .46, .82, .76, .8), (.04, .46, .95, 1.0, -.12, -.07))]; p.mat('liso', 0x4a4d50); [p.cx(x, x + .03, .1, .42, z, z + .03, 0, 'bc') for x in (.04, .43) for z in (.06, .7)]; [p.cx(x - .02, x + .05, 0, .12, z - .04, z + .08, 0, 'b') for x in (.04, .43) for z in (.06, .7)]
    for x, z in ((4.3, .75), (4.95, .9), (4.35, -.35)): p.piece(('car',), x, .02, z, cart)
    solid(p, 4.25, 5.5, -.4, 1.8, -1, 1); solid(p, 9.45, 12.2, .3, .95, -1, .85); solid(p, 0, 4.15, -D, 0, -1, T + .6); solid(p, 8.85, L, -D, 0, -1, T + .6); solid(p, 4.15, 8.85, -D, -2.6, -1, T + .6); solid(p, -.25, L + .1, 0, 2.9, M, M + 1.1); solid(p, 3.6, L, -.4, .1, M + 1, 6.2)
def yard_west(p):
    o = p.o; q = lambda w: loc(o, w); ow = lambda t, k=0: q(lt('ow', t, k)); on = lambda t, k=0: q(lt('on', t, k)); BL = 0x8b867c; L = p.L; K = edge_corner('ow', 'on'); k0 = q(K); kc = q(edge_corner('ow', 'on', -1.75, -1.7)); f0 = (-.05, 0); f1 = (L, 0)
    s0 = 20.4; ground(p, [f0, f1, k0, ow(s0)], 'ladrilho', BL, .212); ground(p, [ow(s0), k0, kc, ow(s0, -1.75)], 'ladrilho', 0x86817a, .212); m = q(lt('on', 30.5, .0)); ground(p, [f1, (L, -p.D2), m, k0], 'ladrilho', BL, .212); ground(p, [k0, m, q(lt('on', 30.5, -1.7)), kc], 'ladrilho', 0x86817a, .212)
    for x in (3.0, 5.6, 8.2, 10.8): stripe(p, [((x, 3.4), (x + 1.4, 6.6))])
    stripe(p, [((L + .7, -2.0 - i * 3.1), (L + 1.9, .4 - i * 3.1)) for i in range(8)])
    x, z = q(K); x -= 1.5; z -= 1.3; y = .17; p.mat('liso', 0x9a9da0); p.tube([(x, -.3, z), (x, 5.35, z)], .05, 7)
    with p.at(mv(x, 0, z, .62)):
        fx(p, 0x4e2a2c, -1.2, 1.2, 3.62, 5.3, .06, .16); fx(p, 0xd9d6d0, .75, 1.2, 4.55, 5.3, .16, .17, t='t'); p.mat('liso', 0xc9a9a0); p.disc(.72, 4.8, .175, .3, 16); p.mat('liso', 0xd8d0c4); p.disc(.72, 4.8, .18, .22, 14); texto(p, "LIKO'S", -.4, 4.72, .36, .16, 0xc8465a, 'gorda', larg=1.35); note(p, -1.05, .3, 4.32, 4.6, .16, 0xe3ddd6, 1); note(p, -.7, .5, 3.95, 4.25, .16, 0xe3ddd6, 2); p.mat('liso', 0xe6e2da); p.cx(.3, .8, 3.8, 3.86, .16, .172, 0, 't'); p._p([(.8, 3.7, .172), (1.05, 3.83, .172), (.8, 3.96, .172)], [(0, 0, 1)] * 3, [(0, 0)] * 3, [(0, 1, 2)])
        fx(p, 0x24489e, -.72, .72, 2.62, 3.5, .06, .13); texto(p, 'VISTORIA', 0, 3.14, .24, .13, 0xe8eaee, 'gorda', larg=1.2); texto(p, 'VEICULAR', 0, 2.84, .24, .13, 0xe8eaee, 'gorda', larg=1.2); note(p, -.5, .5, 2.68, 2.8, .13, 0xe8eaee, 1)
    solid(p, x - .08, x + .08, z - .08, z + .08, -1, 5.3)
    ground(p, [(x - 1.1, z - .5), (x + 1.0, z - .5), (x + 1.2, z + .5), (x - .6, z + .6)], 'grama', 0xffffff, .225); [plan(p, 'tufo', x + a, z + b, k) for a, b, k in ((-.7, .1, 1.1), (-.3, .35, .9), (.25, .3, 1.2), (.7, .1, 1.0), (.9, -.2, .8))]
    fx(p, 0xd9d8d2, x + .22, x + .82, y, y + .42, z - .3, z + .2, mt='reboco'); r = np.random.default_rng(8)
    for i in range(22):
        a, b = x + .3 + float(r.uniform(0, .44)), z - .24 + float(r.uniform(0, .36)); h = float(r.uniform(.5, .95)); t = float(r.uniform(-.14, .14)); u = float(r.uniform(-.1, .1)); w = .035; p.mat('liso', (0x5f7434, 0x8c8f45, 0x4c6230)[i % 3]); [p.quad(*(V if s > 0 else V[::-1])) for V in ([(a - w, y + .4, b), (a + w, y + .4, b + .02), (a + t + .012, y + .4 + h, b + u), (a + t - .012, y + .4 + h, b + u)],) for s in (1, -1)]
    solid(p, x + .22, x + .82, z - .3, z + .2, -1, 1.1); lx = x - 1.5; [fx(p, 0xe0e0dc, lx + a, lx + a + .04, 0, 1.25, z + .2, z + .26) for a in (0, .46)]; fx(p, 0xc9d2dc, lx + .04, lx + .46, .98, 1.22, z + .21, z + .25); fx(p, 0x2b2b2e, lx + .08, lx + .42, .35, .9, z + .08, z + .38); solid(p, lx, lx + .5, z + .05, z + .4, -1, 1.25)
    x, z = ow(17.4, .75); fx(p, 0xd9d8d2, x - .3, x + .3, .1, .55, z - .3, z + .3, mt='reboco'); [plan(p, 'arb', x + a, z + b, k) for a, b, k in ((0, 0, 1.12),)]; [plan(p, 'tufo', x + a, z + b, .9) for a, b in ((-.7, .2), (.6, .3), (.1, .55))]; solid(p, x - .3, x + .3, z - .3, z + .3, -1, 1.8)
RO, CRM, VZ = 0xd9a79b, 0xe6d9bf, 0xc9ae6e
closed = lambda x, y, w, h, c: dict(t='l', x=x, y=y, w=w, h=h, cq=c)
def frisos(p, a, b, y1=2.8): [fx(p, 0xe9d8cf, a, b, y, y + .04, 0, .02, t='t') for y in (.75, 1.35, 1.95)]
def pink_pillar(p, x, z=0):
    def f():
        p.mat('reboco', RO); p.cx(-.2, .2, -.6, 1.82, -.2, .2, 0, 'bc'); [fx(p, 0xeee6e0, -.215, .215, y, y + .045, -.215, .215) for y in (.62, 1.05, 1.48)]; fx(p, 0xeee6e0, -.26, .26, 1.82, 1.92, -.26, .26, mt='reboco')
    p.piece(('pir',), x, 0, z, f)
def railing_white(p, x0, x1):
    w = x1 - x0; n = max(1, round(w / .15))
    def f():
        p.mat('reboco', RO); p.cx(0, w, -.6, .4, -.08, .08, 0, 'bed'); fx(p, 0xeee6e0, 0, w, .4, .44, -.1, .1, t='bed'); b = 0xe9e9e6; [fx(p, b, 0, w, y, y + .045, -.02, .02, t='ed') for y in (.52, 1.05, 1.56)]; p.mat('liso', b)
        for i in range(1, n): x = w * i / n; h = 1.62 + .12 * math.sin(math.pi * i / n); p.cx(x - .011, x + .011, .44, h, -.011, .011, 0, 'b'); p.cx(x - .022, x + .022, h, h + .05, -.02, .02, 0, 'b')
    p.piece(('grb', round(w, 2)), x0, 0, 0, f)
def fence_pink(p, N=None, xs=None):
    L = p.L; xs = xs or list(np.linspace(0, L, max(1, round(L / 2.95)) + 1)); [pink_pillar(p, x) for x in xs]; [railing_white(p, a + .2, b - .2) for a, b in zip(xs, xs[1:])]; solid(p, xs[0] - .2, xs[-1] + .2, -.2, .2, -1, 1.85)
def house_pink(p):
    L, D = p.L, p.D; T = 3.05; ma = 0x55504c; ty = [J(2.6 + k * 4.2, .95, 1.6, 1.25, n=2, cq=VZ) for k in range(4)]; a = 11.8; x2 = L; zb = -8.0; tv = dict(t='h', y=.85, w=.62, h=1.55, d=.12)
    main_body(p, 0, a, -D, 0, T, RO, [R_(.7, 3.1, 2.45, pc=0xe9e9e6), dict(tv, x=7.0), dict(tv, x=9.3)], [P_(3.0, 1.0, 2.15, pc=VZ), closed(4.9, .95, 1.7, 1.25, VZ), closed(1.0, .95, 1.3, 1.25, VZ)], sides(ty), sides([J(2, 1, 1.5, 1.2, n=2), J(7, 1, 1.5, 1.2, n=2)]), suj=.4)
    for x in (7.0, 9.3):
        def tj():
            p.mat('tijovidro', 0xa9c2bd); p.quad((0, 0, 0), (.62, 0, 0), (.62, 1.55, 0), (0, 1.55, 0)); p.mat('liso', 0xd9dcd6); [p.cx(.0, .62, y, y + .018, 0, .012, 0, 'ted') for y in np.arange(.19, 1.5, .194)]; [p.cx(k, k + .018, 0, 1.55, 0, .012, 0, 'tbc') for k in (.2, .4)]
        p.piece(('tj',), x, .85, -.11, tj); [fx(p, 0xeee6e0, *q, 0, .05, t='t') for q in ((x - .09, x, .76, 2.49), (x + .62, x + .71, .76, 2.49), (x, x + .62, .76, .85), (x, x + .62, 2.4, 2.49))]
    frisos(p, 3.95, 6.7); frisos(p, 7.85, 9.1); frisos(p, 10.15, a); fx(p, 0xeee6e0, 0, a, T - .12, T, 0, .05, t='t'); fx(p, 0xb98478, 0, .66, p.low, .3, 0, .03, t='tb', mt='reboco'); fx(p, 0xb98478, 3.9, a, p.low, .3, 0, .03, t='tb', mt='reboco')
    vz = 2.4; main_body(p, a, x2, -D, zb, T, CRM, [P_(1.0, 1.0, 2.15, pc=VZ), closed(2.7, .95, 2.2, 1.25, VZ), closed(6.0, .95, 1.4, 1.25, VZ)], [closed(1.6, .95, 1.8, 1.25, VZ), P_(5.0, 1.0, 2.15, pc=VZ), closed(7.6, .95, 1.8, 1.25, VZ), closed(11.0, .95, 1.4, 1.25, VZ)], (), sides([J(3, 1, 1.5, 1.2, n=2)]), suj=.4)
    with p.lado('d', a, x2, -D, zb): fx(p, RO, 0, D + zb, p.low, .8, 0, .03, t='tb', mt='reboco'); fx(p, 0xeee6e0, 0, D + zb, .8, .86, 0, .045, t='t')
    p.mat('concreto', 0xb9a595); p.cx(a, x2 + .1, -.8, .1, zb, zb + vz + .2, 0, 'b')
    for x in (a + 2.4, a + 5.2, x2 - .15): fx(p, RO, x - .15, x + .15, -.4, T - .2, zb + vz - .15, zb + vz + .15, mt='reboco', t='b'); fx(p, 0xeee6e0, x - .19, x + .19, T - .38, T - .2, zb + vz - .19, zb + vz + .19); solid(p, x - .15, x + .15, zb + vz - .15, zb + vz + .15, -1, T)
    fx(p, CRM, a, x2, T - .22, T, zb + vz - .12, zb + vz + .12, mt='reboco')
    four_slopes(p, 0, a, -D, 0, T + .02, 1.75, .6, ma); four_slopes(p, a - 5.4, x2, -D + 1.2, zb + vz, T + .03, 1.6, .6, ma)
    split(p, 5.4, 2.0, 0) if 0 else None; meter(p, 4.4, 1.2, 0, 1); solid(p, 0, a, -D, 0, -1, 3.2); solid(p, a, x2, -D, zb, -1, 3.2)
def portico(p):
    L = p.L; RB = 0xeee6e0
    for x in (.22, L - .22): fx(p, RO, x - .22, x + .22, -.6, 2.35, -.35, .1, mt='reboco', t='b'); [fx(p, RB, x - .235, x + .235, y, y + .045, -.36, .115) for y in (.62, 1.05, 1.48, 1.91)]; solid(p, x - .22, x + .22, -.35, .1, -1, 2.4)
    fx(p, RO, -.05, L + .05, 2.35, 2.75, -.7, .2, mt='reboco'); fx(p, RB, -.12, L + .12, 2.75, 2.85, -.78, .28, mt='reboco'); fx(p, RB, -.07, L + .07, 2.35, 2.41, -.72, .22); gate_(p, .46, L - .46, 2.1, 0xe9e9e6, 1, -.1, .12); solid(p, .44, L - .44, -.15, -.05, -1, 2.1)
def garden_pink(p):
    o = p.o; q = lambda w: loc(o, w); C1, C2 = q(NC1), q(NC2); a, x2, zb = 11.85, 18.4, -5.4; n = lambda t, k=0: q(lt('nn', t, k)); w = lambda t, k=0: q(lt('ns', t, k)); CE = 0xc6a792
    ground(p, [(a, -.05), C1, C2, (x2 + 2, zb), (a, zb)], 'grama', 0xffffff, .16); ground(p, [(x2, zb), C2, n(NT), (x2, -NB)], 'grama', 0xffffff, .16); ground(p, [(a, .0), (14.0, .0), (14.0, zb), (a, zb)], 'ladrilho', 0xb9a08e, .19)
    e = .1; ground(p, [w(SN, e), w(SN, -1.75), q(edge_corner('ns', 'nn', -1.75, -1.95)), q(edge_corner('ns', 'nn', 0, 0)), C1], 'ladrilho', CE, .212); ground(p, [q(edge_corner('ns', 'nn', 0, 0)), q(edge_corner('ns', 'nn', -1.75, -1.95)), n(NT, -1.95), n(NT, e), C2], 'ladrilho', CE, .212); ground(p, [C1, C2, q(edge_corner('ns', 'nn', 0, 0))], 'ladrilho', CE, .214)
    m = (V2(*C1) + V2(*C2) + V2(*q(edge_corner('ns', 'nn'))) * 1.1) / 3.1; plan(p, 'palm', float(m[0]), float(m[1]), .52, 1); ground(p, [(m[0] - .5, m[1] - .5), (m[0] + .5, m[1] - .5), (m[0] + .5, m[1] + .5), (m[0] - .5, m[1] + .5)], 'casca', 0x7d6a52, .225)
    for t, x, z, s in (('azaleia', 15.0, -4.6, .8), ('buxinho', 16.6, -4.6, 1.3), ('azaleia', 18.6, -5.2, .9), ('hortensia', 19.4, -8.5, .9), ('buxinho', 19.5, -11.5, 1.3), ('azaleia', 19.3, -15.0, 1.0), ('extremosa', 21.6, -10.4, .62), ('buxinho', 14.6, -1.2, 1.1), ('vasorafis', 14.8, zb + .8, 1.1)): plan(p, t, x, z, s)
    plan(p, 'ligustro', 20.6, -19.5, .62, 1); plan(p, 'arb', 19.8, -22.5, 1.2)
BL, FX, SJ = 0xe4e2dc, 0xe9e9e8, 0xc3bfb2
def leaf_green(p, x, y, z, r):
    t = np.linspace(.5, 4.6, 12); A = np.array([[(x + math.cos(a) * r * k, y + math.sin(a) * r * k * 1.1, z + .014) for k in (1., 1. - .5 * math.sin((a - .5) / 4.1 * math.pi))] for a in t]); p.mat('liso', 0x4f9a35); p.strip_of(A, t * r, [0, .2]); p.mat('liso', 0x86b84a); p.disc(x + r * .35, y + r * .55, z + .014, r * .26, 10)
def nutri(p, x, y, h, z): leaf_green(p, x, y + h * .45, z, h * .85); texto(p, 'nutriaves', x + h * 4.0, y + h * .1, h, z, 0x34383a, 'ital', larg=h * 4.7); note(p, x + h * 1.5, x + h * 5.2, y - h * .42, y - h * .16, z, 0xa9adad, 1)
def mcassab(p, x, y, h, z): texto(p, 'MCASSAB', x, y, h, z, 0x4a4e50, 'reta', larg=h * 4.6); p.mat('liso', 0x4f9a35); [p.disc(x + h * (2.75 + a), y + h * (.35 + b), z + .014, h * .33, 8) for a, b in ((0, 0), (.5, .1), (.25, .5))]
def clinic(p, x0, x1, y0, y1, z, nome=1):
    fx(p, 0xc3dbe6, x0, x1, y0, y1, z, z + .03, t='t'); w = x1 - x0; fx(p, 0x3f8fc0, x0, x0 + min(.4, w * .12), y0, y1, z + .03, z + .036, t='t'); fx(p, 0x5aa3cc, x1 - .22, x1, y0, y1, z + .03, z + .036, t='t'); fx(p, 0x4a93c2, x0, x1, y0, y0 + .12, z + .03, z + .038, t='t'); m = (x0 + x1) / 2 + .1
    if nome: texto(p, 'CLINIDENT', m, y1 - .42, .24, z + .03, 0x24588e, 'gorda', larg=min(1.7, w * .6)); texto(p, 'CLÍNICA ODONTOLÓGICA', m, y1 - .6, .1, z + .03, 0x24588e, 'fina', larg=min(1.6, w * .6)); note(p, x0 + .5, x1 - .35, y0 + .25, y1 - .7, z + .03, 0x4a7fae, 3)
    else: note(p, x0 + w * .16, x1 - .3, y0 + .3, y1 - .15, z + .03, 0x86aec6, 3)
def nutri_birds(p):
    L, D = p.L, p.D; T, F0, F1, H, Y = 3.1, 3.05, 4.2, 6.55, 7.75; CQ = 0x24272a; door2 = dict(n=2, pf=1, cq=CQ, ramo=2); jn = lambda x, y, w, h, n=2: J(x, y, w, h, n=n, cq=0xb9bdbf)
    main_body(p, 0, L, -D, 0, H, BL, [V_(3.6, .1, 2.2, 2.5, **door2), V_(7.6, .1, 1.9, 2.5, **door2), P_(10.7, .95, 2.4, pc=0xdcdcd8), jn(10.4, 4.75, 1.3, 1.2)], (), [J(1.1, .08, .85, 2.3, n=1, cq=0x3a78a8, ps=0), V_(4.3, .1, 2.7, 2.5, n=3, pf=2, cq=CQ, ramo=2), V_(7.8, .8, 3.0, 1.8, n=3, cq=CQ, ramo=2), V_(11.9, .1, 2.7, 2.5, n=3, pf=2, cq=CQ, ramo=2), jn(1.8, 4.7, 1.8, 1.3), jn(5.7, 5.2, 1.0, .75), jn(8.7, 4.65, 1.9, 1.45)], sides([J(3, 4.7, 1.4, 1.1, n=2), J(8, 4.7, 1.4, 1.1, n=2)]), suj=.3)
    def baseboard(w, opening):
        X = [0] + [v for a, b in opening for v in (a, b)] + [w]
        for a, b in zip(X[::2], X[1::2]): fx(p, 0xd9dbd6, a, b, p.low, .95, 0, .03, t='tb', mt='ladrilho'); fx(p, 0xe2e1db, a, b, .95, F0, 0, .02, t='tb', mt='reboco')
    baseboard(L, ((3.6, 5.8), (7.6, 9.5), (10.7, 11.65)))
    with p.lado('e'): baseboard(D, ((1.1, 1.95), (4.3, 7.0), (7.8, 10.8), (11.9, 14.6))); fx(p, 0xd9dbd6, 7.8, 10.8, p.low, .74, 0, .03, t='tb', mt='ladrilho')
    e = .5; p.mat('liso', FX); p.cx(-e, L + .15, F0, F1, 0, e, 0, 't'); p.cx(-e, 0, F0, F1, -D - .2, 0, 0, 'fd'); p.mat('zinco', 0xa9adad); [p.cx(-e - .02, L + .17, y, y + .04, 0, e + .02, 0, 't') or p.cx(-e - .02, 0, y, y + .04, -D - .22, 0, 0, 'fd') for y in (F0 - .02, F1 - .02)]
    nutri(p, 3.35, 3.5, .6, e); mcassab(p, 8.5, 3.45, .34, e); note(p, 10.95, 11.9, 3.3, 3.8, e, 0x9da2a2, 3); leaf_green(p, .95, 3.86, e, .3); texto(p, 'nutriaves', .95, 3.27, .2, e, 0x34383a, 'ital', larg=1.8); fx(p, 0xb4b8b8, 2.42, 2.44, F0, F1, e, e + .01, t='t')
    with p.lado('e', -e, L, -D - .2, e): nutri(p, 8.9, 3.5, .62, 0); mcassab(p, 5.0, 3.45, .38, 0); note(p, .5, 1.6, 3.35, 3.8, 0, 0x9da2a2, 3); note(p, 2.0, 2.9, 3.35, 3.8, 0, 0x9da2a2, 3)
    clinic(p, .35, 3.25, 4.45, 6.3, 0); clinic(p, 3.5, 6.9, 4.45, 6.2, 0, 0); clinic(p, 7.2, 10.0, 4.45, 6.1, 0, 0); [fx(p, (0xb8c99a, 0xc9a68a, 0xd9c2ae)[i], 7.45 + i * .8, 8.1 + i * .8, 5.35, 5.95, .036, .04, t='t') for i in range(3)]
    with p.lado('e'): clinic(p, D - 1.9, D - .25, 4.4, 6.4, 0, 0)
    b = 1.0; p.mat('casca', SJ, 5, 9, 9); p.cx(-b, L + .25, H, Y, -D - .3, b, 0, 'tbc'); p.mat('reboco', 0xb7b3a8); p.quad((-b, H, -D - .3), (L + .25, H, -D - .3), (L + .25, H, b), (-b, H, b)); p.mat('concreto', 0x9b9890); p.cx(-b - .04, L + .29, Y, Y + .06, .8, b + .04, 0, 'b'); p.cx(-b - .04, -b + .2, Y, Y + .06, -D - .3, .8, 0, 'b')
    p.mat('concreto', 0x8f8b82); p.quad((-b + .2, Y - .7, .8), (L + .25, Y - .7, .8), (L + .25, Y - .7, -D - .3), (-b + .2, Y - .7, -D - .3)); p.mat('reboco', SJ); p.quad((L + .25, Y - .7, .8), (-b + .2, Y - .7, .8), (-b + .2, Y, .8), (L + .25, Y, .8)); p.quad((-b + .2, Y - .7, .8), (-b + .2, Y - .7, -D - .3), (-b + .2, Y, -D - .3), (-b + .2, Y, .8))
    def ribs_(): fx(p, 0xb0aca0, -.03, .03, H + .05, Y, 0, .03, t='tb', mt='concreto')
    [p.piece(('nerv',), x, 0, b, ribs_) for x in np.arange(5.4, L + .2, .72)]; fx(p, 0xb4c8ce, -b, 4.9, H + .06, Y - .04, b, b + .035, t='t'); fx(p, 0x4a93c2, -b, -b + .5, H + .06, Y - .04, b + .035, b + .04, t='t'); fx(p, 0x5aa3cc, 4.4, 4.9, H + .06, Y - .04, b + .035, b + .04, t='t'); note(p, .4, 3.6, H + .3, Y - .3, b + .035, 0x8fb4c6, 2)
    with p.lado('e', -b, L, -D - .3, b): w = D + 1.3; fx(p, 0xc0cccb, .5, w, H + .06, Y - .04, 0, .035, t='t'); fx(p, 0x4a93c2, w - .55, w, H + .06, Y - .04, .035, .04, t='t'); fx(p, 0x86b6cf, .5, 1.0, H + .06, Y - .04, .035, .04, t='t'); note(p, 2.6, 9.4, H + .3, Y - .3, .035, 0x9dbac6, 2); note(p, 11, 17, H + .3, Y - .3, .035, 0x9dbac6, 2)
    def stem(): p.mat('liso', 0x55585a); p.tube([(0, Y, .7), (0, Y + .75, 1.0), (0, Y + .85, 1.7)], .02, 4); fx(p, 0x33363a, -.14, .14, Y + .78, Y + .92, 1.6, 1.85)
    [p.piece(('has',), x, 0, 0, stem) for x in (.6, 4.3, 8.0, 11.6)]
    telha(p, (1.5, Y - .3, -1.6), (L, Y - .3, -1.6), (L, Y + .9, -D / 2), (1.5, Y + .9, -D / 2), 0x6f6d6a, 'fibro'); telha(p, (L, Y - .3, -D), (1.5, Y - .3, -D), (1.5, Y + .9, -D / 2), (L, Y + .9, -D / 2), 0x6f6d6a, 'fibro'); p.mat('reboco', SJ); p._p([(1.5, Y - .7, -D), (1.5, Y - .7, -1.6), (1.5, Y + .85, -D / 2)], [(-1, 0, 0)] * 3, [(0, 0), (D, 0), (D / 2, 1.5)], [(0, 1, 2)])
    meter(p, 1.5, 1.55, .025, 2); p.mat('liso', 0xc3c5c2); p.tube([(L - .12, H, .1), (L - .12, .1, .1)], .05, 5)
    with p.lado('e'): p.mat('liso', 0xb9bbb8); p.tube([(.2, H, .1), (.2, .1, .1)], .05, 5); split(p, 4.6, 4.75, 0); bracket(p, 11.6, 6.2)
    solid(p, 0, L, -D, 0, -1, Y); solid(p, -e, L + .1, 0, e, F0, F1); solid(p, -e, 0, -D, 0, F0, F1); solid(p, -b, L + .2, 0, b, H, Y); solid(p, -b, 0, -D, 0, H, Y)
def passage(p):
    L = p.L; ground_mat(p, 0, L, -14, 0, 'concreto', 0x99948a, .185, 2.5); [fx(p, 0xdedcd5, x, x + .2, -.5, 2.2, -.9, -.7, mt='reboco', t='b') for x in (0, L - .2)]; gate_(p, .22, L - .22, 2.0, 0xdedfdc, 2, -.8, .12, 1); low_wall(p, 0, L, 2.2, 0xd2cfc6, z=-13.8); solid(p, 0, L, -.95, -.65, -1, 2.2); solid(p, 0, L, -14, -13.7, -1, 2.2)
def trailer(p):
    L, D = p.L, p.D; k = 0x1d1e20; fx(p, k, 0, L, .42, 2.7, -D, 0, t=''); fx(p, 0x2b2d30, -.04, L + .04, 2.7, 2.78, -D - .04, .04); p.mat('luz', 0xffdca0); p.quad((.7, 1.3, .012), (L - .7, 1.3, .012), (L - .7, 2.2, .012), (.7, 2.2, .012)); fx(p, 0x26201c, 1.3, 1.36, 1.3, 2.2, .012, .03, t='t'); fx(p, 0x8f6a42, .6, L - .6, 1.2, 1.28, 0, .42)
    fx(p, k, .5, L - .5, 2.78, 3.4, -.3, -.22); texto(p, 'LANCHES VIKINGS', L / 2, 2.98, .24, -.22, 0xe6e6e2, 'gorda', larg=3.4); telha(p, (-.2, 2.35, 2.7), (L + .2, 2.35, 2.7), (L + .2, 2.72, .02), (-.2, 2.72, .02), 0xb9b7ae, 'fibro'); p.mat('zinco', 0x8d9194)
    for x in (-.1, L / 2, L + .1): p.tube([(x, -.5, 2.6), (x, 2.36, 2.6)], .03, 5); solid(p, x - .05, x + .05, 2.55, 2.65, -1, 2.3)
    p.mat('borracha', 0x17181a); [p.tube([(x, .3, z - .1), (x, .3, z + .1)], .3, 10, 0, 1) for x in (1.5, 2.2) for z in (-.15, -D + .15)]; solid(p, 0, L, -D, .4, -1, 2.8)
def band_lot(k1, k2):
    def f(p):
        for Q in p.Q: ground(p, [loc(p.o, w) for w in Q], 'ladrilho', 0x9c9a95, .186)
    return f
def with_(o, **k):
    f = o['fn']; o['fn'] = lambda p: ([setattr(p, a, b) for a, b in dict(o=o, **k).items()], f(p))[-1]
d = V2(-.775, -.632); n = V2(.632, -.775); K = edge_corner('so', 'se', .5, .15); Ls = 19.8; o = P('farmacia', K - d * Ls, K, 13.9, saojoao)
b1 = K - n * 13.9; with_(P('piso sul', K - d * Ls, K, 14, band_lot(0, 0), cola=1), Q=[[K - d * 16.4, K, edge_corner('so', 'se', -.05, -.05), lt('so', 23.3, -.05)], [K, b1, lt('se', 19.0, -.05), edge_corner('so', 'se', -.05, -.05)]])
n = V2(.745, .667); d = V2(.667, -.745); K = edge_corner('ow', 'on', 7.3, .75); Lo = 13.2; P('loja', K - d * Lo, K, 24.4, loja); with_(P('patio oeste', K - d * Lo, K, 10, yard_west, cola=1), D2=24.4)
d = V2(.749, .662); n = V2(-.662, .749); C0 = lt('ns', 0); sN = lambda s: C0 + d * ((V2(-55, -148) - C0) @ d + 0) - d * s
A = sN(32.2); NC1 = sN(10.0); NC2 = edge_corner('ns', 'nn') + V2(.705, -.709) * 2.6; SN = 34.6; NT = 26.2; NB = 22; P('casa rosa', A, A + d * 18.4, 21.5, house_pink); with_(P('jardim rosa', A, A + d * 18.4, 20, garden_pink, cola=1)); P('portico', A + d * 11.85, A + d * 14.0, 1, portico, cola=1)
P('grade tromb', A + d * 14.2, NC1, 1, fence_pink, cola=1); P('grade quina', NC1, NC2, 1, lambda p: (railing_white(p, .2, p.L - .2), solid(p, 0, p.L, -.1, .1, -1, 1.8)), cola=1); P('grade bruning', NC2, NC2 + V2(.705, -.709) * 17.9, 1, fence_pink, cola=1)
d = V2(.742, .670); n = V2(-.670, .742); K = edge_corner('ls', 'ln', .6, 1.0); Le, De = 12.15, 18.4; P('agropecuaria', K, K + d * Le, De, nutri_birds); q = K - n * De; with_(P('piso leste', K, K + d * Le, 14, band_lot(0, 0), cola=1), Q=[[K, K + d * Le, lt('ls', 10.9, -.05), edge_corner('ls', 'ln', -.05, -.05)], [K, edge_corner('ls', 'ln', -.05, -.05), lt('ln', 24.6, -.05), q]])
u = V2(.705, -.709); g = q + u * .12; P('passagem', lt('ln', 28.4, .1), lt('ln', 24.75, .1), 14, passage, cola=1)
