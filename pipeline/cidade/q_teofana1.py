from lightweight import *
R = Street((-273, 83), (-72, 270)); P = R.put
REMOVED = [[-228.7, 98.2], [-218.1, 110.5], [-170.7, 133.2], [-165.2, 156.8], [-255.3, 122.1], [-260.6, 127.8], [-266.2, 137.2], [-267.2, 151.7], [-240.8, 135.6], [-231.7, 143.7], [-246.5, 155.3], [-224.8, 158.6], [-207.1, 163.6], [-218.3, 176.5], [-194.9, 191.6]]
BJ, VD, VC, MD = 0xe3d3a8, 0x1f4f36, 0x34705a, 0x6b4a30
wall_of_l, text_l = parede, texto
def texto(p, s, x, y, h, z, c, larg=None, **k):
    if h > .5: return text_l(p, s, x, y, h, z, c, larg=larg, **k)
    q = h / .6; k['grosso'] = k.get('grosso', 0) / q
    with p.at(mv(x, y, z) @ np.diag([q, q, 1., 1.])): text_l(p, s, 0, 0, .6, .012, c, larg=larg and larg / q, e=.012, **k)
def parede(p, x0, x1, y0, y1, cor, vs=(), z=0, **k):
    wall_of_l(p, x0, x1, y0, y1, cor, [v for v in vs if v['t'] != 's'], z, **k)
    for i, v in enumerate(v for v in vs if v['t'] == 's'):
        w, h, n, c, u = v['w'], v['h'], v['n'], v['cq'], i % 3
        def g():
            p.mat('alu', c); [p.cx(*q, 0, .04, 0, 't') for q in ((0, .045, 0, h), (w - .045, w, 0, h), (.045, w - .045, h - .045, h), (.045, w - .045, 0, .045))]; [p.cx(w * j / n - .022, w * j / n + .022, .045, h - .045, 0, .035, 0, 'tcb') for j in range(1, n)]; p.mat('concreto', STONE); p.cx(-.05, w + .05, -.05, 0, 0, .07, 0, 't'); p.mat('vidro', 0xffffff, 41 + u * 97 + .5, w, h); p.quad((.02, .02, .012), (w - .02, .02, .012), (w - .02, h - .02, .012), (.02, h - .02, .012), [(0, 0), (w, 0), (w, h), (0, h)])
        p.piece(('jr', round(w, 2), h, n, c, u), v['x'], v['y'], z, g)
def poli(p, Q, z=0, s=1): F = ears(Q); p._p([(x, y, z) for x, y in Q], [(0, 0, s)] * len(Q), Q, F if s > 0 else [(a, c, b) for a, b, c in F])
def net(p, x0, x1, y0, y1, z=0, passo=2.6, c=0x17191b, m=.2):
    n = max(1, round((x1 - x0) / passo)); w = (x1 - x0) / n; h = y1 - y0
    def f():
        p.mat('liso', c); p.cx(-.03, .03, -.1, h + .02, -.03, .03, 0, 'b'); [p.cx(.03, w - .03, y, y + .04, -.02, .02, 0, 'ed') for y in (0, h - .04)]
        for i in range(1, round((w + h) / m)):
            a = i * m; q = (min(a, w), max(0, a - w)), (max(0, a - h), min(a, h))
            for u, v in ((q[0][1], q[1][1]), (h - q[0][1], h - q[1][1])): p.tube([(q[0][0], u, 0), (q[1][0], v, 0)], .005, 3)
    for i in range(n): p.piece(('tela', round(w, 2), round(h, 2), c), x0 + i * w, y0, z, f)
    p.mat('liso', c); p.cx(x1 - .03, x1 + .03, y0 - .1, y1 + .02, z - .03, z + .03, 0, 'b')
def barrier(p, x0, x1, z0, z1, h, passo=4.):
    n = max(1, round((x1 - x0) / passo)); [solid(p, x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n, z0, z1, -1, h) for i in range(n)]
def bar_back(p, x0, x1, z0, z1, h, passo=4.): n = max(1, round((z1 - z0) / passo)); [solid(p, x0, x1, z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n, -1, h) for i in range(n)]
def handrail(p, pts, c=0xeeeeea, h=.9):
    p.mat('liso', c); [p.tube([(x, y + k, z) for x, y, z in pts], .024, 5) for k in (h, h * .5)]
    for (x0, y0, z0), (x1, y1, z1) in zip(pts, pts[1:]):
        n = max(1, round(math.dist((x0, z0), (x1, z1)) / 1.3)); [p.tube([(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n - .05, z0 + (z1 - z0) * i / n), (x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n + h, z0 + (z1 - z0) * i / n)], .022, 5) for i in range(n + 1)]
def ramp(p, x0, x1, y0, y1, z0, z1, c=0xb2ada2):
    p.mat('concreto', c); lo = -.5; p.quad((x0, y0, z1), (x1, y1, z1), (x1, y1, z0), (x0, y0, z0)); p.quad((x0, lo, z1), (x1, lo, z1), (x1, y1, z1), (x0, y0, z1)); p.quad((x1, lo, z0), (x0, lo, z0), (x0, y0, z0), (x1, y1, z0)); p.quad((x1, lo, z1), (x1, lo, z0), (x1, y1, z0), (x1, y1, z1)); p.quad((x0, lo, z0), (x0, lo, z1), (x0, y0, z1), (x0, y0, z0)); n = 5
    for i in range(n): solid(p, x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n, z0, z1, -1, y0 + (y1 - y0) * (i + .5) / n)
def fundo(vs, c=0xc9cccb): return sides([J(x, y, w, h, n=2, cq=c, fino=1) for x, y, w, h in vs])
def bush(p, x, y, z, s, k):
    c = (0x6f8a55, 0x86a068, 0x5d7a4a)[k % 3]
    def f():
        g = np.random.default_rng(k % 3 + 2)
        for i in range(17):
            a, l, h = i * 2.4, float(g.uniform(.22, .4)), float(g.uniform(.35, .75)); u, v = math.cos(a), math.sin(a); w = .035; p.mat('grama', shade(c, float(g.uniform(.8, 1.15)))); A = np.array([[(q * l * u - w * e * v * b, h * (1.6 * q - .75 * q * q) , q * l * v + w * e * u * b) for e in (-1, 1)] for q, b in ((.05, .7), (.45, 1), (.85, .8), (1.15, .1))]); p.strip_of(A, [0, .2, .4, .6], [0, .1]); p.strip_of(A, [0, .2, .4, .6], [0, .1], inverse=1)
    p.piece(('moi', k % 3), x, y, z, f, mv(ry=k * 1.1) @ np.diag([s, s, s, 1.]))
def cypress(p, x, z, h, r):
    n, m = 12, 10; g = np.random.default_rng(7); f = np.linspace(0, 2 * math.pi, n); t = np.linspace(0, 1, m); a = g.random((n, m)) * .35 + .8; a[-1] = a[0]; k = lambda q: r * (math.sin(min(1, q * 3.2 + .25) * 1.57) * (1 - q ** 2.2) + .03)
    def q(): p.mat('grama', 0x5a6a48); p.strip_of(np.array([[(math.cos(b) * k(u) * a[i, j], .25 + u * h, -math.sin(b) * k(u) * a[i, j]) for j, u in enumerate(t)] for i, b in enumerate(f)]), f, t * h, smooth_i=0, smooth_j=0); p.mat('madeira', 0x5a4636); p.tube([(0, -.4, 0), (0, .8, 0)], .09, 6)
    p.piece(('cip', h, r), x, 0, z, q); solid(p, x - .25, x + .25, z - .25, z + .25, -1, h)
def flag(p, x, z, c1, c2):
    def f():
        t = np.linspace(0, 1, 8); e = lambda q: -1.65 * max(0, q - .45) ** 1.6; Y = .35 + t * 2.6; W = [.62 * (1 if q < .75 else 1 - ((q - .75) / .25) ** 2 * .7) for q in t]
        for inverse in (0, 1):
            A = np.array([[(e(q) + k * w, y, .004 * (1 - inverse * 2)) for k in (0, .26, 1)] for q, y, w in zip(t, Y, W)]); [(p.mat('liso', c), p.strip_of(A[:, k:k + 2], Y, [0, .4], inverse=1 - inverse)) for k, c in ((0, c1), (1, c2))]
        p.mat('liso', 0xc4c6c8); p.tube([(e(q), y, 0) for q, y in zip(t, Y)] , .014, 4); p.tube([(0, 0, 0), (0, .4, 0)], .014, 4); p.mat('concreto', 0x8a8780); p.tube([(0, 0, 0), (0, .09, 0)], .24, 10, 0, 1)
    p.piece(('band', c1, c2), x, 0, z, f)
def post_office(p):
    L, D = p.L, p.D; y = .4; H_ = 3.75; am = 0xd58a2a; gr = 0xdcdcd8
    main_body(p, 0, L, -D, 0, H_, BJ, [V_(.35, y + .5, 2.1, 1.8, n=2, cq=gr, ramo=0), V_(2.95, y, 1.6, 2.3, n=2, pf=1, cq=gr, ramo=0), R_(5.1, 2.2, 2.55, pc=0xd9dad8)], [], fundo([(3, 1.6, 1.4, 1), (8, 1.6, 1.4, 1)]), fundo([(2, 1.6, 1.4, 1)]), suj=.6)
    def g(): p.mat('liso', 0xe9e9e5); [p.cx(k - .008, k + .008, 0, 1.8, 0, .02, 0, 'tbc') for k in np.arange(.08, 2.1, .13)]; [p.cx(0, 2.1, k, k + .03, .0, .025, 0, 't') for k in (.05, .88, 1.7)]
    p.piece(('grv',), .35, y + .5, .01, g); p.mat('liso', 0xc9cac6); [p.cx(2.98 + i * .055, 2.995 + i * .055, y, y + 2.28, -.12 - .05 * (i % 2), -.09 - .05 * (i % 2), 0, 'tbc') for i in range(9)]
    for a, b in ((0, .3), (2.5, 2.9), (4.6, 5.05)): fx(p, am, a, b, -.5, 2.8, 0, .05, t='tb')
    fx(p, am, 0, L, 2.8, 3.42, 0, .14, t='t'); fx(p, 0xefeee8, 2.35, 5.15, 2.86, 3.36, .14, .18, t='t'); texto(p, 'CORREIOS', 3.75, 2.98, .29, .18, 0x1d3f86, larg=2.2, grosso=.008); fx(p, 0xe0b02c, 2.6, 4.9, 2.9, 2.935, .18, .19, t='t'); fx(p, 0xdedbd2, -.05, L + .05, 3.5, 3.72, 0, .9, mt='reboco')
    slab(p, 0, L, -D, 0, H_, 0xa7a196); railing_(p, 3.4, L - .05, H_ + .05, H_ + 1.0, 0x2a2c2f, -.08, .13, 'v', 2.6, .009)
    with p.lado('d'): railing_(p, .1, D - .1, H_ + .05, H_ + 1.0, 0x2a2c2f, -.08, .13, 'v', 2.6, .009)
    fx(p, 0xb2ada2, 2.75, 4.75, -.5, y, 0, 1.45, mt='concreto'); solid(p, 2.75, 4.75, 0, 1.45, -1, y); ramp(p, .1, 2.75, .0, y, .1, 1.35); handrail(p, [(.15, .02, 1.33), (2.75, y, 1.33), (4.7, y, 1.38), (4.7, y, .1)]); solid(p, .1, 4.75, 1.34, 1.42, -1, 1.4); solid(p, 4.68, 4.75, .1, 1.4, -1, 1.4)
    fx(p, am, 5.95, 6.1, -.6, 3.0, 1.2, 1.35, t='b'); fx(p, 0xf0efea, 5.35, 5.95, 2.35, 2.95, 1.24, 1.31); fx(p, 0x24539a, 5.5, 5.8, 2.6, 2.7, 1.31, 1.32, t='t'); fx(p, 0xe0b02c, 5.5, 5.8, 2.48, 2.56, 1.31, 1.32, t='t'); solid(p, 5.95, 6.1, 1.2, 1.35, -1, 3); solid(p, 0, L, -D, 0, -1, H_)
def garage_side(p):
    L, D = p.L, p.D; b = 0xdddcd8; y0, y1 = 3.9, 2.95; parede(p, 0, L, p.low, 2.75, b, [dict(t='h', x=.25, y=.02, w=L - .5, h=2.35, d=.22)], suj=.5); p.mat('reboco', b); poli(p, [(0, 2.75), (L, 2.75), (L, y1), (0, y0)]); fx(p, 0xeceae6, .1, L - .1, 2.37, 2.55, 0, .06, t='t')
    p.mat('liso', 0x17181a); p.quad((.25, 0, -.2), (L - .25, 0, -.2), (L - .25, 2.37, -.2), (.25, 2.37, -.2)); p.mat('liso', 0x26282b); [p.cx(x, x + .03, .05, 2.33, -.2, -.17, 0, 'tbc') for x in np.arange(.5, L - .3, .3)]
    for q, h in (('e', y0), ('d', y1)):
        with p.lado(q): parede(p, 0, D, p.low, h, 0xc9c8c3, suj=1.)
    telha(p, (-.15, y0 + .12, .2), (L + .15, y1 + .06, .2), (L + .15, y1 + .06, -D), (-.15, y0 + .12, -D), 0x6d6762, 'fibro'); p.mat('liso', 0x35383a)
    with p.at(mv(0, y0, 0) @ turn(math.atan2(y1 - y0, L))): p.cx(-.15, math.hypot(L, y0 - y1) + .1, -.06, .12, .1, .2, 0, '')
    solid(p, 0, L, -D, 0, -1, y1)
def front_garage2(p):
    L = p.L; ground_mat(p, 0, L, -5.6, .1, 'ladrilho', 0x8f887c, .1, 3); c = 0x2c5f9c
    def tam(): p.mat('liso', c); p.tube([(0, 0, 0), (0, .88, 0)], .28, 12, 0, 1); p.mat('liso', shade(c, .75)); [p.tube([(0, y, 0), (0, y + .04, 0)], .295, 12, 0, 1) for y in (.28, .58)]
    for x, z in ((L - .35, -1.5), (L - .4, -2.4), (L - .45, -3.6)): p.piece(('tam',), x, .1, z, tam); solid(p, x - .28, x + .28, z - .28, z + .28, 0, 1)
    fx(p, 0xe2e0da, L + .02, L + .16, -.6, 1.55, -.35, -.2, mt='caiado'); solid(p, L + .02, L + .16, -.35, -.2, -1, 1.5)
def parking_lot(p):
    L = p.L; ground_mat(p, 0, L, -23, 0, 'concreto', 0x9c968b, .03, 4)
    low_wall(p, 0, L, .35, 0xa3a099, 'concreto'); net(p, 4.4, L - .05, .4, 1.95, -.07); barrier(p, 0, L, -.16, 0, 2)
    [cypress(p, x, z, h, w) for x, z, h, w in ((.9, -1.2, 3.7, .95), (2.3, -1.4, 4.3, 1.05), (3.6, -1.1, 3.3, .95))]; [plan(p, 'ligustro', x, -1.5, .6) for x in (1.6, 3.0)]; ground_mat(p, .1, 4.3, -2.6, -.2, 'grama', 0xffffff, .06, 2)
    for x, xa, s, za in ((-6.0, -2.2, 1, -13.5), (L - .1, L - 4.6, -1, -1.6)):
        y0, y1 = 2.35, 3.05; A, B = ((x, y1, za), (x, y1, -21.5)), ((xa, y0, za), (xa, y0, -21.5)); q = (B[0], B[1], A[1], A[0]) if s > 0 else (B[1], B[0], A[0], A[1]); telha(p, *q, 0x655c57); p.mat('madeira', 0x5c4a3b); g = np.array([0, -.1, 0]); q = [np.array(v) + g for v in q]; p.quad(q[3], q[2], q[1], q[0])
        def pe(): p.mat('reboco', BR); p.cx(-.09, .09, -.6, 2.25, -.09, .09, 0, 'bc')
        n = round((za + 21.5) / 3.9); e = (za + 21.3) / n
        for i in range(n + 1): z = za - .1 - i * e; p.piece(('pe',), xa - s * .3, 0, z, pe); p.mat('madeira', 0x6b5645); p.tube([(xa, y0 - .07, z), (x, y1 - .07, z)], .06, 4); solid(p, xa - s * .3 - .1, xa - s * .3 + .1, z - .1, z + .1, -1, 2.3)
        p.mat('casca', 0xb3b0aa); a, b = (x, x + .12) if s > 0 else (x - .12, x); [p.cx(a, b, -.6, 3.0, -21.5 + i * e, -21.5 + (i + 1) * e, 0, 'b') for i in range(n)]; bar_back(p, a, b, -21.5, za, 3)
    ground_mat(p, -6.2, 0, -23, -13.2, 'concreto', 0x9c968b, .03, 4); low_wall(p, -6.2, L, 2.5, 0x9b9994, 'casca', z=-22.6, e=.16); barrier(p, -6.2, L, -22.8, -22.6, 2.5)
def small_shed(p):
    L, D = p.L, p.D; c = 0xd6d2d6; a, b = 2.85, 3.7
    p.mat('reboco', c, 23, L, 9)
    for z, s in ((0, 1), (-D, -1)): poli(p, [(0, p.low), (L, p.low), (L, b), (0, a)], z, s)
    with p.lado('e'): parede(p, 0, D, p.low, a, c, fundo([(4, 1.5, 1.2, .8), (12, 1.5, 1.2, .8)]))
    with p.lado('d'): parede(p, 0, D, p.low, b, c, [P_(5.2, 1.0, 2.1, pc=0x6f6a63)] + fundo([(9, 1.9, 1.4, .9), (15, 1.9, 1.4, .9)]))
    telha(p, (-.12, a + .06, .1), (L + .12, b + .1, .1), (L + .12, b + .1, -D - .15), (-.12, a + .06, -D - .15), 0xbdb9b0, 'fibro'); p.mat('zinco', 0xa3a6a7); w = math.hypot(L, b - a)
    with p.at(mv(0, a, 0) @ turn(math.atan2(b - a, L))): p.cx(-.12, w + .12, -.08, .12, 0, .1)
    solid(p, 0, L, -D, 0, -1, a)
def lane_(p):
    L = p.L; ground_mat(p, 0, L, -33, 0, 'concreto', 0x9d8a6d, .05, 4); ground_mat(p, L - 1.4, L, -30, -.4, 'grama', 0xffffff, .075, 5); [plan(p, 'tufo', x, z, s) for x, z, s in ((.35, -2, .9), (.3, -7, .8), (L - 1.5, -4, 1.), (L - 1.6, -11, .8), (.4, -15, .9))]
def lawn_(p):
    L = p.L
    def pal(): p.mat('caiado', 0xdddbd3); p.cx(-.06, .06, -.5, 1.2, -.06, .06, 0, 'b')
    def fence(l):
        n = round(l / 2.3); w = l / n; [p.piece(('pal',), i * w, 0, 0, pal) for i in range(n + 1)]
        def wire_(): p.mat('zinco', 0x8f9290); [p.tube([(0, y, .06), (w, y, .06)], .006, 3) for y in (.35, .7, 1.05)]
        for i in range(n): p.piece(('fio', round(w, 2)), i * w, 0, 0, wire_)
    fence(L); barrier(p, 0, L, -.08, .08, 1.2)
    with p.at(mv(L, 0, 0, math.pi / 2)): fence(20.7); barrier(p, 0, 20.7, -.08, .08, 1.2)
    ground_mat(p, -.0, L, -.9, .3, 'grama', 0xf0ead8, .05, 4)
    for t, x, z, s in (('mata2', 3, -29, 1.0), ('figueira', 9, -31, .85), ('mata2', 15, -29.5, 1.05), ('mata2', 20.5, -32, 1.1), ('ligustro', 25, -28.5, 1.1), ('mata2', 28, -31, .9), ('bana', 32, -29, 1.0), ('bana', 30.4, -27.6, .9), ('mata2', 11.5, -35, 1.1), ('ligustro', 1, -25, .9)): plan(p, t, x, z, s, 1)
    for i, x in enumerate(np.arange(1.5, L - 1, 2.9)): plan(p, 'tufo', x, -.25 - .5 * (i % 3), .7 + .15 * (i % 4))
FH, YT = 3.05, 4.4
def tower(p):
    L, D = p.L, p.D; cz, mr, pt, am = 0xa7a6a6, 0x8d7568, 0x1c1d1f, 0xe0a92a; N = 8; H = YT + N * FH; yp = .8
    ap = [YT + i * FH for i in range(N)]
    parede(p, 0, L, p.low, YT, 0xdedcd7, [V_(.35, .6, 3.0, 2.4, n=2, cq=PR, ramo=2), V_(3.85, yp, 2.75, 2.2, n=2, pf=1, cq=PR, ramo=2), V_(7.05, .6, 2.9, 2.4, n=2, cq=PR, ramo=2)], suj=.4)
    x0, x1 = .1, 7.7
    parede(p, 0, L, YT, H, 0xa3a19e, [J(x0 + .9, y + .1, 5.6, 2.3, n=4, cq=PR, ps=0, fino=1) for y in ap], base=0, suj=.4)
    C = arch(x0, x1, 1.75, .62, 9)
    def bay_at():
        W = x1 - x0; p.mat('reboco', mr, 3); p.handrail_run([(-.12, -.22), (0, -.22), (0, .88), (-.12, .88)], C, 0, 0, lisocam=1); p.mat('reboco', 0xdedbd5, 3); p.handrail_run([(-.1, 2.5), (.06, 2.5), (.06, 2.83), (-.1, 2.83)], C, 0, 0, lisocam=1)
        for y, inverse in ((-.22, 1), (.0, 0), (2.5, 1), (2.83, 0)): p.strip_of(np.array([[(x, y, z), (x, y, 0)] for x, z in C]), [x for x, _ in C], [0, 1], inverse=inverse)
        for i, ((xa, za), (xb, zb)) in enumerate(zip(C, C[1:])):
            w = math.dist((xa, za), (xb, zb))
            with p.at(mv(xa, .88, za, math.atan2(-(zb - za), xb - xa))): vidro(p, 0, w, 0, 1.62, -.03, W, 1.62, 57.5, i * .85); p.mat('alu', 0x8f9496); p.cx(-.02, .02, 0, 1.62, -.05, .0, 0, 'tbc')
    for y in ap: p.piece(('saca',), 0, y, 0, bay_at)
    for q, W, cp in (('e', D, 0xd6d4cf), ('d', D, 0xd3d1cd), ('f', L, 0xd0cec9)):
        with p.lado(q):
            xs = [2.2, 6.4, 12.2, 16.6] if q != 'f' else [1.6, 6.6]; vs = [J(x, y + 1.0, 1.5 if i % 2 == 0 else .8, 1.15 if i % 2 == 0 else .7, n=2, cq=PR, fino=1) for i, x in enumerate(xs) for y in ap]; parede(p, 0, W, p.low, H, cp, sides(vs) + ([V_(W - 4.6, .75, 3.9, 2.15, n=3, cq=PR, ramo=2)] if q == 'e' else []), suj=.5); m = W * .5
            fx(p, cz, m - .9, m + .9, YT, H, 0, .1, mt='reboco', t='t'); fx(p, mr, m - .35, m + .35, YT, H, .1, .16, mt='reboco', t='t')
    slab(p, 0, L, -D, 0, H, 0x9b9890); parapet(p, 0, L, -D, 0, H, .9, 0xdcdad5); fx(p, 0xd3d1cd, 3.2, 7.6, H, H + 2.9, -13, -8, mt='reboco'); fx(p, 0xa3a6a7, 3.05, 7.75, H + 2.9, H + 2.98, -13.15, -7.85, mt='zinco')
    def forehead(a, b, z):
        fx(p, pt, a, b, 3.12, 4.32, 0, z, t='t'); p.mat('liso', 0x2b2d30); [p.cx(x, x + .05, 3.2, 4.24, z, z + .02, 0, 'tbc') for x in np.arange(a + .15, b - .1, .2)]; [fx(p, am, a, b, y, y + .08, 0, z + .05, t='t') for y in (3.08, 4.28)]
    forehead(-.28, L, .26); fx(p, 0x24405c, .75, 1.75, 3.18, 4.26, .26, .3, t='t'); fx(p, am, .98, 1.52, 3.4, 3.72, .3, .315, t='t'); p.mat('liso', am); p.disc(1.25, 3.9, .315, .15, 12, .06); texto(p, 'THE BEST', 3.65, 3.5, .46, .29, 0xeeeeea, larg=2.8, grosso=.02); texto(p, 'açaí', 6.05, 3.5, .5, .29, 0xeeeeea, larg=1.35, deita=.35); fx(p, 0xc9c8c4, -.35, L + .3, 2.96, 3.08, 0, 1.15, mt='reboco')
    fx(p, am, -.3, -.22, 3.08, 4.36, .22, .32); fx(p, am, L - .08, L, 3.08, 4.36, .22, .32)
    with p.lado('e'): forehead(D - 5.4, D + .26, .26); fx(p, am, D - 5.48, D - 5.4, 3.08, 4.36, 0, .32); fx(p, pt, D - 4.6, D - .5, 3.28, 4.16, .26, .3, t='t'); texto(p, 'THE BEST AÇAÍ', D - 2.5, 3.55, .34, .3, 0xeeeeea, larg=3.5, grosso=.01)
    for i in range(5): y = yp - i * .16; fx(p, 0xa9a59c, 3.75, 6.7, -.5, y, -.0 if i == 0 else i * .28 - .28, (i + 1) * .28, mt='granito', t='t'); solid(p, 3.75, 6.7, 0, (i + 1) * .28, -1, y)
    for x in (3.8, 6.65): p.mat('liso', 0xc7c9ca); p.tube([(x, yp + .9, .1), (x, 1.05, 1.36)], .022, 5); [p.tube([(x, a, z), (x, b, z)], .02, 5) for a, b, z in ((yp, yp + .9, .1), (.1, 1.05, 1.36))]
    for a, b in ((.2, 3.55), (6.9, L - .1)): p.mat('grama', 0x9ab088); p.cx(a, b, -.5, .62, .1, .85); [plan(p, 'azaleia' if i % 3 == 2 else 'buxinho', a + .35 + i * .55, .5, .95) for i in range(6 if a > 1 else 6) if a + .35 + i * .55 < b]; solid(p, a, b, 0, .9, -1, .9)
    solid(p, 0, L, -D, 0, -4, H)
def front_tower(p): L = p.L; ground_mat(p, -.3, L + 1.8, 0, 1.85, 'ladrilho', 0xa39d93, .17, 3); ground_mat(p, L, L + 1.8, -20, 0, 'concreto', 0x8f8a80, .1, 4); [flag(p, x, 1.45, a, b) for x, a, b in ((.6, 0x222326, 0xd9a22a), (3.5, 0xd9a22a, 0x222326), (8.6, 0x5a2d62, 0xe6e4de))]
def wall_yard(p):
    L = p.L; a, b = 15.8, 19.8; c = 0xdedcd5; ground_mat(p, 0, L, -20, -.2, 'concreto', 0x9f998d, .04, 4); ground_mat(p, .2, 6.5, -11, -.25, 'grama', 0xffffff, .07, 3)
    low_wall(p, 0, a, 1.8, c); low_wall(p, b, L, 1.8, c); barrier(p, 0, a, -.15, 0, 2); barrier(p, b, L, -.15, 0, 2); gate_(p, a, b, 2.05, 0x8c9092, 2, -.08, .12, 1); solid(p, a, b, -.14, 0, -1, 2)
    for x, s in ((0, -1), (L, 1)):
        with p.at(mv(x, 0, -20 if s < 0 else 0, -math.pi / 2 if s < 0 else math.pi / 2)):
            low_wall(p, 0, 20, 1.9, 0xc9c6be, 'casca'); barrier(p, 0, 20, -.15, 0, 1.9)
    x0, x1, z0, z1 = 9.0, 20.6, -18.6, -12.6; telha(p, (x0, 2.7, z1), (x1, 2.7, z1), (x1, 3.6, z0), (x0, 3.6, z0), 0x655a54); p.mat('madeira', 0x57483b); p.quad((x0, 3.5, z0), (x1, 3.5, z0), (x1, 2.6, z1), (x0, 2.6, z1))
    for i in range(4): x = x0 + .3 + i * 3.66; fx(p, 0xd9d6ce, x - .1, x + .1, -.6, 2.62, z1 - .4, z1 - .2, mt='reboco', t='bc'); solid(p, x - .1, x + .1, z1 - .4, z1 - .2, -1, 2.6)
    low_wall(p, x0, x1, 3.45, 0xcfccc4, 'casca', z=z0 + .3); barrier(p, x0, x1, z0 + .1, z0 + .35, 3)
    [plan(p, t, x, z, s) for t, x, z, s in (('ligustro', 1.5, -1.6, .8), ('azaleia', 3.0, -1.3, 1.7), ('extremosa', 4.4, -1.8, .75), ('azaleia', 5.6, -1.2, 1.5), ('ligustro', 3.4, -5, .9))]
def house_back(tel, c, h=3.0, incline=1.9):
    def f(p):
        L, D = p.L, p.D; m = 0x6a4a36; w = lambda W: sides([J(k, 1, 1.5, 1.15, n=2, cq=m, fino=1) for k in np.arange(1.4, W - 1.6, 4)]); main_body(p, 0, L, -D, 0, h, c, [J(1.2, 1, 1.6, 1.15, n=2, cq=m, fino=1), P_(4, .95, pc=m)] + ([J(6.6, 1, 1.6, 1.15, n=2, cq=m, fino=1)] if L > 9 else []), w(D), w(D), w(L)); four_slopes(p, 0, L, -D, 0, h + .05, incline, .6, tel); solid(p, 0, L, -D, 0, -1, h)
    return f
def becker(p):
    L, D = p.L, p.D; k = 0x1f2022; H = 4.75; zf = 1.0; a, b, y0, y1 = 2.2, 10.35, .7, 3.6
    parede(p, 0, L, p.low, H, 0x232426, [J(10.5, .05, 1.0, 2.75, n=1, cq=0x101112, ps=0, fino=1)], suj=.2)
    main_body(p, 0, L, -D, -.02, H - .3, 0xc3c4c4, [], *[fundo([(x, 1.8, 1.4, 1) for x in q]) for q in ((3, 8, 13), (3, 8, 13), (2, 7))])
    F = [(1.15, -.6), (1.4, -.6), (.42, H - .42), (L - .42, H - .42), (L - .75, -.6), (L - .5, -.6), (L, H + .05), (0, H + .05)]; p.mat('liso', k); poli(p, F, zf)
    for i in range(len(F)): (xa, ya), (xb, yb) = F[i], F[(i + 1) % len(F)]; p.quad((xa, ya, 0), (xb, yb, 0), (xb, yb, zf), (xa, ya, zf))
    fx(p, 0xa9a9a7, .1, 1.0, -.6, 2.0, 0, .22, mt='reboco', t='t'); fx(p, k, a + .3, b - .3, -.6, y0 + .1, 0, .3, t='t'); fx(p, 0xe2e0dc, a, b, y0, y1, .3, .62, mt='liso')
    g = np.random.default_rng(6)
    for x, y, n, w in ((2.25, 3.35, 6, .13), (2.3, 2.75, 4, .1), (5.9, 3.55, 4, .09), (6.2, 2.75, 5, .12), (3.3, 2.5, 5, .035), (8.0, 3.45, 5, .05), (4.6, 3.5, 6, .03), (7.6, 2.1, 5, .03), (2.6, 1.6, 6, .035), (9.4, 2.9, 3, .05)):
        q = [(x, y)]
        for _ in range(n): q.append((min(b - .05, q[-1][0] + float(g.uniform(.22, .5))), max(y0 + .05, q[-1][1] - float(g.uniform(.03, .32)))))
        p.mat('liso', 0x8f8a84 if w > .08 else 0xb5b2ad); [p.quad((u, v - w * e0, .625), (s, h - w * e1, .625), (s, h + .01, .625), (u, v + .01, .625)) for m, ((u, v), (s, h)) in enumerate(zip(q, q[1:])) if s > u + .02 for e0, e1 in [(1 - m / n, 1 - (m + 1) / n)]]
    p.mat('liso', 0xd9a92a); poli(p, [(7.62, 1.5), (8.05, 1.5), (8.0, .98), (7.86, .86)], .628); texto(p, 'Becker', 8.75, 1.0, .5, .63, 0x1c1c1e, larg=1.95, deita=.2, grosso=.02); fx(p, 0xd9a92a, 7.9, 9.7, .92, .96, .62, .635, t='t')
    fx(p, 0x3d3229, 2.0, 10.3, -.5, -.02, .1, 1.35)
    [bush(p, 2.35 + i * .36, -.02, .95 - .38 * (i % 2), (.85, .6, 1.0, .7, .55)[i % 5], i) for i in range(22)]; solid(p, 1.0, 10.4, 0, .75, -1, y1); solid(p, 0, 1.2, 0, zf, -1, H); solid(p, L - .75, L, 0, zf, -1, H)
    slab(p, 0, L, -D, 0, H - .3); parapet(p, 0, L, -D, 0, H - .3, .3, 0xa9a9a7); telha(p, (.4, H - .2, -.5), (L * .5, H - .2, -.5), (L * .5, H - .2, -D + .5), (.4, H - .2, -D + .5), 0xc3c2bb, 'fibro'); solid(p, 0, L, -D, 0, -1, H)
def bianco(p):
    L, D = p.L, p.D; b = 0xe2dfd8; md = 0x83492f; X0, X1 = 2.4, 8.95
    main_body(p, 0, L, -D, 0, 4.0, b, [J(1.35, .08, 1.45, 2.65, n=2, cq=0x6b5a4c, ps=0, fino=1), V_(5.55, .12, 3.15, 2.5, n=3, pf=2, cq=0x3a2a22, ramo=1)], *[fundo([(x, 1.4, 1.4, 1.1) for x in q]) for q in ((3, 9), (3, 9, 14), (2, 6))], suj=.45)
    p.mat('reboco', b, 9); p.cx(0, L, 4.0, 4.15, -.2, 0, 0, 'b'); p.cx(X0, X1, 4.15, 4.9, -.2, 0, 0, 'b'); [fx(p, 0xb9b5ab, u, v, y, y + .05, -.23, .04, mt='concreto') for u, v, y in ((-.03, X0, 4.15), (X0 - .03, X1 + .03, 4.9), (X1, L + .03, 4.15))]
    p.mat('madeira', md); [p.cx(*q, 0, .07, 0, 't') for q in ((5.38, 5.55, 0, 2.8), (8.7, 8.87, 0, 2.8), (5.55, 8.7, 2.62, 2.8))]; [sconce(p, x, 2.2) for x in (4.6, 9.45)]
    fx(p, 0xe9e8e4, -.9, 2.75, 2.95, 3.95, .1, .62); fx(p, 0x26386e, -.9, 1.0, 2.78, 2.96, .1, .64); fx(p, 0xe9e8e4, -.85, -.72, -.6, 2.8, .3, .43, t='b'); solid(p, -.85, -.72, .3, .43, -1, 3); p.mat('liso', 0xc79a3a)
    with p.at(mv(.05, 3.45, .625) @ np.diag([2.0, 1., 1., 1.])): p.disc(0, 0, 0, .36, 20, .31)
    texto(p, 'BIANCO', .05, 3.36, .2, .62, 0xc79a3a, larg=.95, grosso=.008); texto(p, 'DESPACHANTE', 1.9, 3.4, .17, .62, 0x2456a0, larg=1.45, grosso=.004); fx(p, 0x2456a0, 1.25, 2.55, 3.26, 3.29, .62, .63, t='t')
    texto(p, 'ILUMINE', 7.2, 4.5, .27, 0, 0x5a3a2c, larg=1.6, grosso=.008); texto(p, 'AMOR', 7.2, 4.15, .27, 0, 0x5a3a2c, larg=1.2, grosso=.008)
    x0, x1 = 3.0, L + .35; g = np.random.default_rng(3); p.mat('madeira', 0x5e4630); [p.tube([(x, 2.95, .02), (x, 2.72, 1.05)], .035, 5) for x in (3.2, 5.0, 9.0, L - .1)]
    for ya, za, yb, zb, c in ((3.1, .72, 2.6, 1.22, 0x9a8250), (3.36, .4, 2.86, .94, 0xa98f5a), (3.62, .04, 3.1, .64, 0xb49a63)):
        n = 46; w = (x1 - x0) / n
        for i in range(n): d = float(g.uniform(-.1, .06)); p.mat('madeira', shade(c, float(g.uniform(.82, 1.12)))); x = x0 + i * w; p.quad((x + w * .1, yb + d, zb), (x + w * .95, yb + d * .6, zb), (x + w, ya, za), (x, ya, za))
    p.mat('madeira', 0x75603a); p.quad((x0, 3.5, .02), (x1, 3.5, .02), (x1, 2.65, 1.12), (x0, 2.65, 1.12)); p.mat('madeira', 0x8f7a4c); [p.quad(*(q if s else q[::-1])) for x in (x0 + .02, x1 - .02) for s in (0, 1) for q in [((x, 2.68, 1.15), (x, 2.75, .02), (x, 3.6, .02), (x, 3.55, .1))]]
    fx(p, 0x8a4a34, 9.15, 10.35, 4.2, 4.42, -.18, .1); g = np.random.default_rng(8)
    for i in range(34): u = float(g.uniform(9.15, 10.35)); h = float(g.uniform(.15, .75)) * (.5 + .7 * (u - 9.15)); p.mat('grama', [0x7d9a60, 0x93ae72, 0x6d8a54][i % 3]); z = .12 + float(g.uniform(0, .08)); p.quad((u, 4.45 - h, z + .05), (u + .13, 4.4 - h, z + .03), (u + .1, 4.6, z), (u - .04, 4.58, z))
    fx(p, 0x9c4f38, 9.0, 10.0, -.3, .24, .45, .8); [plan(p, 'touceira' if i % 2 else 'samambaia', 9.2 + i * .3, .62, 1.2) for i in range(3)]; solid(p, 9.0, 10.0, .4, .85, -1, .8)
    fx(p, 0xb2ada2, 1.1, 3.1, -.5, .06, 0, 1.2, mt='concreto'); handrail(p, [(3.25, -.12, 1.15), (4.7, -.12, 1.15)]); solid(p, 3.2, 4.75, 1.1, 1.2, -1, .8)
    slab(p, 0, L, -D, 0, 4.0); telha(p, (.3, 4.05, -.4), (L * .48, 4.5, -.4), (L * .48, 4.5, -D + .3), (.3, 4.05, -D + .3), 0x8a6d5c); telha(p, (L * .48, 4.5, -.4), (L - .3, 4.05, -.4), (L - .3, 4.05, -D + .3), (L * .48, 4.5, -D + .3), 0xa9a69e, 'fibro'); solid(p, 0, L, -D, 0, -1, 4.)
def shade(c, k): return sum(min(255, int((c >> s & 255) * k)) << s for s in (16, 8, 0))
def ramp_e(p, x0, x1, y0, y1, z0, z1):
    with p.at(mv(x1 + x0, 0, z0 + z1, math.pi)): ramp(p, x0, x1, y1, y0, z0, z1)
AZ, NV = 0x34609a, 0x1c2f5c
def wizard(p):
    L, D = p.L, p.D; b = 0xe6e5e1; F0, F1 = 1.4, L - .6
    main_body(p, 0, L, -D, 0, 3.2, b, [J(3.0, .9, 2.0, 1.3, n=3, cq=0xe2e2de, fino=1), dict(t='o', x=5.8, y=.02, w=3.6, h=2.75, d=1.6, fc=b, piso=0xa89a88, vs=[J(6.1, .05, 2.0, 2.4, n=2, cq=PR, ps=0, fino=1), P_(8.3, .85, 2.15, pc=0xdcdcd8)]), P_(10.4, .9, 2.15, pc=0xdcdcd8)], *[fundo([(x, 1, 1.5, 1.2) for x in q]) for q in ((3, 8, 12.5), (3, 8, 12.5), (2, 8))])
    for x, w in ((F0, 1.2), (F1 - 1.3, 1.2)): fx(p, NV, x, x + w, -.5, 3.05, -.02, .16, t='tb')
    four_slopes(p, 0, L, -D, -.7, 3.25, 1.5, .5, 0x7d6257, calhas=0); fx(p, 0xeceae6, F0 - .1, F1, 3.05, 4.5, .1, .5); fx(p, 0xb42a34, F0 - .1, F1, 2.98, 3.06, .08, .54)
    p.mat('liso', 0xb42a34); p.disc(5.0, 3.95, .52, .34, 20); p.mat('liso', 0xeceae6); p.disc(5.08, 4.0, .53, .15, 12, .09); texto(p, 'WIZARD', 7.35, 3.8, .52, .5, NV, larg=3.6, grosso=.02); texto(p, 'by Pearson', 6.75, 3.5, .2, .5, NV, larg=1.5); texto(p, 'VOCÊ BILÍNGUE', 7.4, 3.16, .12, .5, 0xb42a34, larg=1.5); texto(p, 'ADULTS · TEENS · KIDS', 11.2, 3.16, .12, .5, 0xb42a34, larg=2.0)
    solid(p, 0, L, -D, -1.6, -1, 3.2); solid(p, 0, 5.8, -1.6, .15, -1, 3.2); solid(p, 9.4, L, -1.6, .15, -1, 3.2)
def front_wizard(p):
    L = p.L; H = 1.6; cl = 0xdad9d4; ground_mat(p, 0, L, -5.2, .1, 'ladrilho', 0xa8a299, .06, 3); [ground_mat(p, a, b, -4.8, -.3, 'grama', 0xffffff, .09, 2) for a, b in ((.2, 7.6), (10.6, L - .2))]
    def panel(a, b): low_wall(p, a, b, H, AZ, capa=0x2a5488)
    for a, b in ((0, 5.0), (7.6, 8.8), (10.1, 11.2), (13.7, L)): panel(a, b); barrier(p, a, b, -.15, 0, 1.7, 2.5)
    for a, b in ((5.0, 7.6), (11.2, 13.7)):
        low_wall(p, a, b, .45, AZ, capa=cl); barrier(p, a, b, -.15, 0, 1.7, 2.5); [fx(p, cl, x, x + .14, -.4, H + .05, -.17, .03) for x in (a, b - .14)]; fx(p, 0xb9bcbc, a + .14, b - .14, H - .04, H, -.1, -.06); fx(p, 0xb9bcbc, (a + b) / 2 - .02, (a + b) / 2 + .02, .5, H, -.1, -.06)
        p.mat('tijovidro', 0xc9d6d8); [p.cx(u, u + .03, .5, H - .05, -.085, -.075, 0, '') for u in (a + .3, b - .4)]
    for x in (1.55, 8.66, 10.1): fx(p, cl, x, x + .14, -.5, H + .12, -.17, .03)
    fx(p, 0x7a7f86, .5, 1.25, .75, 1.5, 0, .05, t='t'); fx(p, 0xcfcfca, 1.8, 2.3, .95, 1.45, 0, .06, t='t')
    def box_c(): p.mat('liso', 0xdcdcd8); p.cx(0, .32, 0, .3, 0, .07, 0, 't'); p.mat('borracha', 0x2a2c2e); p.cx(.05, .27, .2, .225, .07, .074, 0, 't')
    for i in range(4): p.piece(('cxc',), 2.0 + i * .5, .42, 0, box_c)
    with p.at(mv(8.15, 0, -.8, -math.pi / 2)):
        p.mat('liso', NV); p.tube([(-.9, -.4, 0), (-.2, 3.3, 0)], .09, 8); A = [(-1.3, 3.0), (1.5, 3.45), (1.5, 5.1), (-1.3, 4.85)]; B = [(-1.3, 3.0), (1.5, 3.45), (1.5, 4.0)]
        for z, s in ((.1, 1), (-.1, -1)): p.mat('liso', NV); poli(p, A, z, s); p.mat('liso', 0xb42a34); poli(p, B, z + s * .004, s)
        p.mat('liso', NV); [p.quad((xa, ya, -.1), (xb, yb, -.1), (xb, yb, .1), (xa, ya, .1)) for (xa, ya), (xb, yb) in zip(A, A[1:] + A[:1])]
        for s in (0, 1):
            with p.at(mv(0, 0, 0, math.pi * s) @ (turn(.09 * (1 - 2 * s)))): texto(p, 'WIZARD', .1, 4.22, .42, .1, 0xeceae6, larg=2.0, grosso=.015); texto(p, 'by Pearson', -.35, 3.98, .15, .1, 0xeceae6, larg=.95)
    solid(p, 8.0, 8.3, -1.9, -1.4, -1, 3)
    [plan(p, 'jeriva', x, z, s, 1) for x, z, s in ((1.0, -1.3, .42), (1.7, -1.9, .5), (2.4, -1.2, .4))]; [plan(p, 'touceira', x, z, 1.5) for x, z in ((1.2, -1.1), (2.0, -1.4))]; [cypress(p, x, z, h, .6) for x, z, h in ((L - .8, -1.6, 3.6), (L - 1.0, -3.2, 3.9))]; plan(p, 'azaleia', L - 1.9, -1.4, 1.2)
def tattoo(p):
    L, D = p.L, p.D; sl, az, vm = 0xc0967a, 0xd3c9ab, 0xa3363b; Y = 3.0; H = 6.15; W = 15.0
    parede(p, 0, L, p.low, 2.45, az, [V_(.4, .05, 3.0, 2.35, n=2, pf=1, cq=0x2a2526, ramo=2), dict(t='h', x=9.45, y=.02, w=1.9, h=2.25, d=.12), dict(t='o', x=13.0, y=.02, w=1.9, h=2.3, d=1.6, fc=0xb5ab9c, piso=0x8f8578), dict(t='b', x=7.0, y=1.9, w=.75, h=.4, n=3)], mat='ladrilho', suj=.7)
    p.mat('liso', 0xc4b083); vz = ((0, 5.6, 0, 3), (9.2, 11.5, 0, 2.5), (12.85, 15.0, 0, 2.5), (6.85, 7.9, 1.8, 2.5))
    def los(): p.mat('liso', 0xbfae84); [p.quad((x, -.075, .004), (x + .035, 0, .004), (x, .075, .004), (x - .035, 0, .004)) for x in (0, .15, .3, .45)]
    for j in range(8):
        for i in range(int(L / .6)):
            x, y = i * .6 + .08, .2 + j * .29
            if x > 5.5 and x < L - .5 and not any(a - .5 < x < b and c - .08 < y < d for a, b, c, d in vz): p.piece(('los',), x, y, 0, los)
    fx(p, vm, 3.5, 5.6, -.5, 2.5, 0, .06, t='t'); fx(p, shade(vm, .8), 3.6, 5.5, 1.2, 1.22, .06, .065, t='t'); fx(p, vm, .0, .35, -.5, 2.5, 0, .06, t='t'); fx(p, vm, 0, 5.6, 2.42, 2.9, 0, .1, t='t'); texto(p, 'TATTOO', 2.6, 2.5, .34, .1, 0x18181a, larg=2.4, grosso=.02)
    p.mat('reboco', sl); p.cx(5.6, L, 2.42, Y - .12, 0, .06, 0, 't'); fx(p, 0x8f8a80, -.1, L + .05, Y - .12, Y, 0, .55, mt='casca')
    e = 1.9 / 4; p.mat('vidro', 0xffffff, 33.5, 1.9, 2.25); p.quad((9.45, .02, -.1), (11.35, .02, -.1), (11.35, 2.27, -.1), (9.45, 2.27, -.1), [(0, 0), (1.9, 0), (1.9, 2.25), (0, 2.25)]); p.mat('alu', 0xe6e6e2); [p.cx(9.45 + i * e - (.03 if i else 0), 9.45 + i * e + (.03 if i < 4 else 0), .02, 2.27, -.1, -.03, 0, 'tbc') for i in range(5)]; [p.cx(9.45, 11.35, y, y + h, -.1, -.035, 0, 't') for y, h in ((.02, .3), (1.05, .07), (2.2, .07))]
    p.mat('liso', 0x3a3c3e); [p.cx(13.05 + i * .11, 13.065 + i * .11, .05, 2.25, -.1, -.08, 0, 'tbc') for i in range(9)]; [p.cx(13.03, 13.96, y, y + .025, -.1, -.075, 0, 't') for y in np.arange(.1, 2.3, .36)]; fx(p, 0xdedbd2, L - 1.05, L - .85, -.5, 2.42, 0, .08, mt='reboco', t='tb')
    va = [dict(t='o', x=a, y=Y + .15, w=b - a, h=2.45, d=1.2, fc=0xc9b9a2, piso=0xa49a8c, vs=[J(a + .9, Y + .2, 1.9, 2.0, n=2, cq=BR, ps=0, fino=1)]) for a, b in ((8.35, 11.5), (11.95, W - .15))]
    parede(p, 0, L, Y, H, sl, [J(x, Y + 1.15, 1.6, 1.15, n=4, cq=0xe6e6e2, fino=1) for x in (.7, 2.75, 5.85)] + [dict(t='b', x=x, y=Y + .02, w=1.7, h=.42, n=3, cq=0x55585a) for x in (.7, 2.75, 5.85)] + va, base=0, suj=.8); p.mat('reboco', 0xb5925c); p.quad((5.85, Y + .5, .004), (7.55, Y + .5, .004), (7.55, Y + 1.1, .004), (5.85, Y + 1.1, .004))
    for a, b in ((8.1, 11.75), (11.75, W)):
        u = [(a, a + .4), ((a + b) / 2 - .16, (a + b) / 2 + .16), (b - .4, b)]; p.mat('casca', 0xd9d6cd, 4); [p.cx(x, X, Y + .15, Y + 1.42, .0, .14, 0, 'tb') for x, X in u]; p.cx(a, b, Y + .1, Y + .45, .002, .13, 0, 't'); fx(p, 0x5a5148, a, b, Y + 1.42, Y + 1.47, -.02, .16)
        for x, X in ((a + .4, (a + b) / 2 - .16), ((a + b) / 2 + .16, b - .4)): p.tp, p.cor = (14, .7, X - x, 1), hx(0x7aa2c8); p.quad((x, Y + .45, .06), (X, Y + .45, .06), (X, Y + 1.42, .06), (x, Y + 1.42, .06)); p.quad((X, Y + .45, .05), (x, Y + .45, .05), (x, Y + 1.42, .05), (X, Y + 1.42, .05))
    split(p, 8.85, Y + 1.85, -1.18); split(p, 14.3, Y + 1.85, -1.18)
    with p.lado('e'): parede(p, 0, D, p.low, Y, az, sides([J(2, 1.1, 1.6, 1.2, n=2, cq=BR), J(9, 1.1, 1.6, 1.2, n=2, cq=BR)]) + [R_(4.6, 3.0, 2.6, pc=0xb9bab6)], mat='ladrilho', suj=.9); parede(p, 0, D, Y, H, sl, sides([J(x, Y + 1.1, 1.6, 1.2, n=4, cq=BR) for x in (1.8, 5.8, 9.8)]), base=0); fx(p, 0x8f8a80, 0, D + .5, Y - .12, Y, 0, .55, mt='casca')
    with p.lado('d'): parede(p, 0, D, p.low, H, 0xd6d2c8, sides([J(x, y, 1.0, 1.0, n=2, cq=BR) for x in (3, 9) for y in (1.1, Y + 1.1)]), suj=.9)
    with p.lado('f'): parede(p, 0, L, p.low, H, 0xc9b8a4, sides([J(x, y, 1.4, 1.1, n=2, cq=BR) for x in (2, 7, 12) for y in (1.1, Y + 1.1)]), suj=.9)
    p.mat('reboco', 0xd3d0c7); parapet(p, 0, L, -D, 0, H, 1.05, 0xd3d0c7, flashing=0x6b665e); water_tank(p, 9, H, -9)
    p.mat('liso', 0x2c2a2a)
    for x, y in ((3.6, Y + .5), (4.6, Y + .62)): p.tube([(x + u, y + v, .012) for u, v in ((0, 0), (.12, .4), (.22, .05), (.34, .45), (.42, .1), (.62, .32), (.5, .16), (.8, .1), (.92, .4))], .014, 3)
    p.mat('borracha', 0x26282a); p.tube([(4.9, Y + 2.3, .03), (4.95, Y + 1.0, .03), (5.3, Y + .5, .03), (5.1, Y + .35, .03)], .012, 4); p.tube([(11.8, H + .9, .05), (11.85, Y + 2.2, .05), (11.8, Y + 1.5, .05)], .015, 4)
    p.mat('liso', 0xb9b8b2)
    with p.at(mv(L - .1, Y + .75, .15, .5)): p.disc(0, 0, .1, .33, 14); p.disc(.05, .75, .06, .28, 14)
    solid(p, 0, 13.0, -D, 0, -1, H); solid(p, 13.0, L, -D, -1.6, -1, H); solid(p, 14.9, L, -1.6, 0, -1, H); solid(p, 13.0, 14.0, -.12, -.05, -1, 2.2)
def materials_yard(p):
    L = p.L; Z = -5.6; D = p.D; a, b = 2.0, 13.3; bc = 0xdedcd8; h = 5.0
    with p.at(mv(0, 0, Z)):
        main_body(p, a, b, -D, 0, h, bc, [J(a + 4.5, 3.75, 2.0, 1.1, n=2, cq=0xb59a6c, mold=0xc9b48a)], [P_(5, 1.0, 2.2, pc=VD), R_(9.5, 3.0, 2.9, pc=0xb4b8b8)] + fundo([(16, 1.8, 1.6, 1)]), fundo([(4, 1.8, 1.6, 1), (11, 1.8, 1.6, 1), (18, 1.8, 1.6, 1)]), fundo([(3, 1.8, 1.6, 1)]), suj=.6)
        x = a + 4.2; fx(p, 0x2c2e31, x, x + 2.8, 1.25, 2.95, 0, .05, t='t'); fx(p, 0x4a4f56, x + .1, x + 2.7, 1.7, 2.87, .05, .056, t='t'); fx(p, 0xc4c8cc, x + .1, x + 2.7, 1.33, 1.68, .05, .056, t='t'); [(p.mat('liso', c), p.disc(x + u, v, .06 + .002 * i, r, 12)) for i, (u, v, r, c) in enumerate(((.8, 2.3, .42, 0xc9ccd0), (1.45, 2.15, .38, 0x23272b), (2.0, 2.35, .36, 0x9ab07a), (1.2, 2.5, .22, 0xe2e2de)))]
        x = a + 8.35; fx(p, 0x7f8f94, x, x + 2.2, 0, 2.75, 0, .05, t='t'); fx(p, 0x5c6b70, x + 1.08, x + 1.12, .05, 2.7, .05, .055, t='t'); fx(p, 0x5c6b70, x, x + 2.2, 1.35, 1.4, .05, .056, t='t'); fx(p, 0x2c2e31, x + .95, x + 1.25, 1.2, 1.28, .05, .09, t='t'); fx(p, 0xc3a8b4, a + 1.6, a + 2.1, 2.5, 2.8, 0, .02, t='t')
        for x in (a, a + 3.65, a + 7.5, b - .3): fx(p, VD, x, x + .3, -1, h, 0, .3, t='tb')
        with p.lado('d', a, b, -D, 0): [fx(p, VD, x, x + .35, -1, h - .1, 0, .12, t='tb') for x in (0, 8, 14, D - .35)]
        two_slopes(p, a, b, -D, 0, h + .05, 1.4, .5, 0x74574c, wall_of=bc, edging=0x4b4038); solid(p, a, b, -D, 0, -1, h)
    y0, y1 = 4.15, 5.85; xl, xr = .7, 15.4; q = 1.5
    def sheet(l):
        n = max(1, round(l / .8)); e = l / n
        def f(c):
            def g(): p.mat('alu', c); p.strip_of(np.array([[(s, u, z) for u in (y0, y1)] for s, z in [(i * e / 2 + k * e / 2, v) for i in range(2) for k, v in ((0, 0), (.08, .05), (.16, 0))] + [(e, 0)]]), [i * e / 6 for i in range(7)], [0, y1 - y0], smooth_i=0); p.quad((e, y0, -.01), (0, y0, -.01), (0, y1, -.01), (e, y1, -.01))
            return g
        for i in range(n): k = (i * 7 + int(l)) % 3; p.piece(('chp', round(e, 2), k), i * e, 0, 0, f((VC, shade(VC, .92), shade(VC, 1.07))[k]))
        fx(p, VD, 0, l, y1, y1 + .07, -.08, .08); fx(p, VD, 0, l, y0 - .06, y0, -.08, .08)
    for (xa, za), (xb, zb) in zip(C := [(xl, Z + .4), (xl, 0), (xr - q, 0), (xr, -q), (xr, -19)], C[1:]):
        with p.at(mv(xa, 0, za, math.atan2(-(zb - za), xb - xa))): sheet(math.dist((xa, za), (xb, zb)))
    for y, inverse in ((y0 + .55, 1), (y1 - .5, 0)):
        p.mat('zinco' if inverse else 'fibro', 0xa9aca8 if inverse else 0xc6c5be, 3); T = [(xl, 0), (xr - q, 0), (xr, -q), (xr, Z + .3), (xl, Z + .3)]; E = ears(T); k = 1 if not inverse else -1; p._p([(x, y, z) for x, z in T], [(0, k, 0)] * 5, T, [(i, m, j) if k > 0 else (i, j, m) for i, j, m in E]); S = [(b, y, Z + .3), (xr, y, Z + .3), (xr, y, -19), (b, y, -19)]; p.quad(*(S if k > 0 else S[::-1]))
    def tes():
        l = -Z - .5; p.mat('liso', VD); [p.cx(-.04, .04, y, y + .08, -l, 0) for y in (4.1, 4.6)]; k = 6; [p.tube([(0, 4.14 if i % 2 else 4.64, -l * i / k), (0, 4.64 if i % 2 else 4.14, -l * (i + 1) / k)], .025, 4) for i in range(k)]; p.tube([(0, 3.3, -l), (0, 4.1, -l + 1.3)], .035, 4)
    for x in (xl + .2, a + 3.8, a + 7.65, b - .15): p.piece(('tes',), x, 0, -.12, tes)
    def tl(): p.mat('liso', VD); [p.cx(0, xr - b, y, y + .08, -.04, .04) for y in (4.1, 4.6)]; [p.tube([((xr - b) * i / 3, 4.14 if i % 2 else 4.64, 0), ((xr - b) * (i + 1) / 3, 4.64 if i % 2 else 4.14, 0)], .025, 4) for i in range(3)]
    for z in (Z, Z - 4.4, Z - 8.8, Z - 13.2): p.piece(('tl',), b, 0, z, tl)
def yard_materials(p):
    L = p.L; ground_mat(p, 0, L + 1.2, -7.2, 1.0, 'ladrilho', 0x8a847a, .1, 3); ground_mat(p, 13.3, L + 1.2, -30, -7.2, 'ladrilho', 0x8a847a, .1, 4); ground_mat(p, 0, 2.3, -30, -7.2, 'concreto', 0x99948a, .06, 4); [ground_mat(p, x, x + .09, -6.8, -2.2, 'liso', 0xcfcdc6, .115, 5) for x in (2.6, 5.2, 7.8, 10.4, 13)]
def ground(cor, z=-20, y=.05, mt='concreto'): return lambda p: ground_mat(p, 0, p.L, z, 0, mt, cor, y, 4)
P('correios', 'e', 31.0, 38.8, 8.5, 13, post_office, low=-3); P('frente correios', 'e', 30.8, 39, 8.4, 2, lambda p: ground_mat(p, 0, p.L, 0, 1.9, 'ladrilho', 0xa59f95, .17, 3), cola=1)
P('garagem', 'e', 39.0, 45.5, 12.2, 7.5, garage_side, low=-3); P('frente garagem', 'e', 39.0, 45.5, 6.8, 6, front_garage2, cola=1); P('estacionamento', 'e', 45.7, 57.0, 6.85, 23, parking_lot, cola=1); P('galpaozinho', 'e', 57.2, 63.4, 7.0, 21, small_shed, low=-3); 
P('viela', 'e', 63.5, 72.0, 6.8, 33, lane_, cola=1); P('gramado', 'e', 72.2, 110.6, 7.1, 30, lawn_, cola=1)
P('torre', 'e', 122.6, 132.8, 10.0, 20, tower, low=-4); P('frente torre', 'e', 122.6, 132.8, 10.0, 20, front_tower, cola=1)
P('muro patio', 'd', 33.2, 54.8, 6.8, 20, wall_yard, cola=1); P('casa do fundo', 'd', 43.2, 57.0, 30.2, 16.5, house_back(0xa5705a, 0xd9cfba)); P('becker', 'd', 55.4, 67.4, 8.7, 17, becker); P('frente becker', 'd', 55, 67.6, 8.8, 2, lambda p: ground_mat(p, 0, p.L, 0, 2.3, 'ladrilho', 0xa8a298, .17, 3), cola=1); P('frente bianco', 'd', 67.6, 79.5, 8.4, 2, lambda p: (ground_mat(p, 0, p.L, 0, 1.95, 'concreto', 0x6d6c6b, .17, 3), ground_mat(p, p.L - 1.3, p.L, -14, 0, 'concreto', 0x6d6c6b, .1, 4)), cola=1)
P('bianco', 'd', 68.9, 79.4, 8.3, 17, bianco); P('viela asfalto', 'd', 79.5, 81.3, 6.6, 30, lambda p: (ground_mat(p, 0, p.L, -30, 0, 'concreto', 0x55565a, .06, 4), [plan(p, 'ligustro', p.L - .3, z, .7) for z in (-5, -8, -11.5)]), cola=1); P('wizard', 'd', 81.6, 95.5, 13.2, 16.5, wizard); P('frente wizard', 'd', 81.4, 95.6, 7.7, 5.5, front_wizard, cola=1); P('frente wizard calcada', 'd', 81.4, 111, 7.7, 1.2, lambda p: ground_mat(p, 0, p.L, 0, 1.3, 'concreto', 0x99958c, .172, 3), cola=1)
P('tattoo', 'd', 95.8, 111.0, 7.7, 13.5, tattoo); P('casa da jose eing', 'd', 95.8, 104.2, 27.6, 8.6, house_back(0xb0785c, 0xd8cdb6, 3.0, 1.6)); P('materiais', 'd', 122.6, 139.0, 6.7, 23, materials_yard); P('patio materiais', 'd', 123.2, 139.0, 5.0, 30, yard_materials, cola=1)
WORKS = R.obras; eixo = lambda s: np.interp(s, [0, 14, 106, 118, 132], [.1, -.4, .4, 1.2, 1.9])
def sidewalk(nome, lado, s0, s1, cor, mt='ladrilho', verm=0, larg=1.5, y=.178):
    k = 1 if lado == 'e' else -1; q = lambda s: [round(float(v), 3) for v in R.A + R.d * s + R.n * (eixo(s) + k * 4.95)]; a, b = (q(s0), q(s1)) if k > 0 else (q(s1), q(s0))
    WORKS.append(dict(nome=nome, a=a, b=b, L=s1 - s0, D=2, cola=1, fn=lambda p: (ground_mat(p, 0, p.L, -larg, -.18, mt, cor, y, 3), ground_mat(p, 0, p.L, -larg * .62, -larg * .62 + .4, 'ladrilho', 0x9c4f44, y + .015, 3) if verm else None)))
sidewalk('calcada e1', 'e', 39, 64, 0x9b958b, verm=1); sidewalk('calcada e2', 'e', 73, 105.5, 0x9a886c, 'concreto'); sidewalk('calcada d1', 'd', 30, 54.8, 0x6f6c69); sidewalk('calcada d2', 'd', 55, 68.2, 0xa39c91); sidewalk('calcada d3', 'd', 70, 105.5, 0x99958c, 'concreto')
