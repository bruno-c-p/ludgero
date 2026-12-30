from lightweight import *
R = Street((60, -269), (158, -370))
REMOVED = [[60.3, -293.6], [47.2, -299.0], [84.2, -317.6], [99.6, -338.8], [109.8, -330.8], [109.6, -342.4], [102.3, -350.0], [111.3, -355.2], [117.3, -348.6], [123.5, -356.0], [127.9, -365.2], [137.7, -370.2], [99.0, -358.6], [119.4, -379.0], [107.2, -305.0], [113.4, -310.4], [119.9, -315.9], [126.2, -322.3], [133.9, -332.5], [143.5, -339.8], [150.0, -347.4], [157.0, -353.5], [166.1, -343.2], [174.4, -339.4]]
VI, BC, TV = 0x43292c, 0xe4e4e0, 0x8a7064
TB = 'liso'
esc = lambda c, k: sum(min(255, int((c >> s & 255) * k)) << s for s in (16, 8, 0))
def clay(c): l = lambda v: ((v / 255 + .055) / 1.055) ** 2.4; g = lambda v: round(255 * (1.055 * min(1, v) ** (1 / 2.4) - .055)); a, b, d = (l(c >> s & 255) for s in (16, 8, 0)); return g(a * .7) << 16 | g(b * 2.5) << 8 | g(d * 4.6)
_tile, _ridge = houses.telha, houses.ridge
def telha(p, a, b, c, d, cor=0xffffff, mt='telha'): _tile(p, a, b, c, d, clay(cor) if mt == 'telha' else cor, mt)
def ridge(p, a, b, cor=0xffffff): _ridge(p, a, b, clay(cor))
houses.telha, houses.ridge = telha, ridge
def pole(p, a, b, w, z, t=.08):
    d = math.dist(a, b)
    with p.at(mv(a[0], a[1], z) @ turn(math.atan2(b[1] - a[1], b[0] - a[0]))): p.cx(0, d, -w / 2, w / 2, -t, 0)
def grooves(p, x0, x1, y0, y1, c, vs=(), z=0, passo=.21):
    p.mat(TB, esc(c, .66))
    for x in np.arange(x0 + passo * .7, x1 - .05, passo):
        y = y0
        for v in sorted((v for v in vs if v['x'] - .03 < x < v['x'] + v['w'] + .03), key=lambda v: v['y']):
            if v['y'] - y > .05: p.quad((x - .011, y, z + .006), (x + .011, y, z + .006), (x + .011, v['y'], z + .006), (x - .011, v['y'], z + .006))
            y = v['y'] + v['h']
        if y1 - y > .05: p.quad((x - .011, y, z + .006), (x + .011, y, z + .006), (x + .011, y1, z + .006), (x - .011, y1, z + .006))
def gable(p, x0, x1, y, h, c, z=.01, diag=0, passo=.21):
    xm, w = (x0 + x1) / 2, (x1 - x0) / 2; h -= .06; p.mat(TB, c); p._p([(x0, y, z), (x1, y, z), (xm, y + h, z)], [(0, 0, 1)] * 3, [(x0, y), (x1, y), (xm, y + h)], [(0, 1, 2)]); p.mat(TB, esc(c, .66)); z += .006
    if not diag:
        for x in np.arange(x0 + .3, x1 - .2, passo): t = h * (1 - abs(x - xm) / w); p.quad((x - .011, y, z), (x + .011, y, z), (x + .011, y + t, z), (x - .011, y + t, z))
        return
    for q in np.arange(.2, w - .1, passo * 1.35):
        a = -max(0, (q - h) / (1 - h / w)); A, B = (a, y + q + a), (-q, y); g = .014
        for s in (1, -1): P = [(xm + s * A[0], A[1] + g, z), (xm + s * B[0] - s * g, B[1], z), (xm + s * B[0] + s * g, B[1], z), (xm + s * A[0], A[1] - g, z)]; p.quad(*(P if s > 0 else P[::-1]))
def leaf_v(p, x, y, w, h, c, z=.0):
    def f():
        p.mat(TB, c); l = .055; [p.cx(*q, 0, .04, 0, 't') for q in ((0, l, 0, h), (w - l, w, 0, h), (l, w - l, 0, l), (l, w - l, h - l, h), (l, w - l, h * .5 - .03, h * .5 + .03))]; p.mat(TB, esc(c, .84)); p.quad((l, l, .008), (w - l, l, .008), (w - l, h - l, .008), (l, h - l, .008)); p.mat(TB, c); n = max(6, round(h / .1)); g = (h - 2 * l) / n
        [p.quad((l, l + k * g, .03), (w - l, l + k * g, .03), (w - l, l + (k + .8) * g, .012), (l, l + (k + .8) * g, .012)) for k in range(n)]
    p.piece(('fv', round(w, 2), round(h, 2), c), x, y, z, f)
def rim(p, x, y, w, h, c, m=.07, z=0): p.mat(TB, c); [p.cx(*q, z, z + .035, 0, 't') for q in ((x - m, x, y - m, y + h + m), (x + w, x + w + m, y - m, y + h + m), (x, x + w, y - m, y), (x, x + w, y + h, y + h + m))]
def closed(p, x, y, w, h, c, z=0): leaf_v(p, x, y, w / 2, h, c, z + .005); leaf_v(p, x + w / 2, y, w / 2, h, c, z + .005); rim(p, x, y, w, h, esc(c, .85), .06, z)
def aberta(p, x, y, w, h, c, z=0, c2=None): f = w * .52; leaf_v(p, x - f - .03, y, f, h, c, z + .01); leaf_v(p, x + w + .03, y, f, h, c2 or c, z + .01); rim(p, x, y, w, h, c, .05, z)
def antenna(p, x, y, z, r=.45):
    n = 13; t = np.linspace(0, 2 * math.pi, n); f = [(0, 0), (.6, .04), (1, .12)]; A = np.array([[(x + math.cos(a) * r * q * 1.15, y + math.sin(a) * r * q * .85, z + .26 + d) for q, d in f] for a in t]); p.mat('liso', 0xb9bcbb); p.strip_of(A, t * r, [0, r * .5, r], inverse=1); p.strip_of(A - [0, 0, .012], t * r, [0, r * .5, r])
    p.mat('zinco', 0x8e9395); p.tube([(x, y - .35, z), (x, y - .1, z + .26)], .022, 5); p.tube([(x, y - .35, z + .32), (x, y - .05, z + .62)], .012, 4)
def feet(p, L, D, y, c=0xb0aa9e, n=4):
    p.mat('borracha', 0x211e1b); p.cx(.25, L - .25, -1.6, y, -D + .25, -.3, 0, 'cb'); p.mat('concreto', c); [p.cx(x - .16, x + .16, -1.6, y, z - .16, z + .16, 0, 'cb') for x in np.linspace(.18, L - .18, n) for z in (-.17, -D / 2, -D + .17)]
def planks(p, x0, x1, z0, z1, h, c, f=(), d=(), e=(), t=()):
    main_body(p, x0, x1, z0, z1, h, c, f, d, e, t, y0=0, mat=TB, suj=.5); w, D = x1 - x0, z1 - z0
    with p.at(mv(x0, 0, z1)): grooves(p, 0, w, 0, h, c, f)
    for q, l in (('d', d), ('e', e)):
        with p.lado(q, x0, x1, z0, z1): grooves(p, 0, D, 0, h, c, l)
def eaves(p, x0, x1, y, h, z, b, c, w=.17):
    xm = (x0 + x1) / 2; k = h / ((x1 - x0) / 2); p.mat(TB, c); pole(p, (x0 - b, y - k * b - .09), (xm, y + h - .09), w, z, .05); pole(p, (xm, y + h - .09), (x1 + b, y - k * b - .09), w, z, .05)
def grade(p, x0, x1, h=1.35, c=BC, z=0, y0=.2, passo=.125, post=2.4):
    n = max(1, round((x1 - x0) / post)); w = (x1 - x0) / n
    def f():
        p.mat('liso', c); p.cx(-.035, .035, -.3, h + .06, -.035, .035, 0, 'b'); [p.cx(.035, w - .035, q - .022, q + .022, -.016, .016, 0, 'ed') for q in (y0 + .1, h - .14)]; m = max(2, round(w / passo))
        [p.tube([(q, y0, 0), (q, h, 0)], .017, 3) for q in np.linspace(0, w, m + 1)[1:-1]]
    for i in range(n): p.piece(('gb', round(w, 3), h, c, y0), x0 + i * w, 0, z, f)
    p.mat('liso', c); p.cx(x1 - .035, x1 + .035, -.3, h + .06, z - .035, z + .035, 0, 'b')
def fence(p, x0, x1, h=1.45, c=BC, base=.3, cb=0xb3afa5):
    low_wall(p, x0, x1, base, cb, 'casca', e=.14, passo=2.5); grade(p, x0, x1, h, c, -.07, base + .02); solid(p, x0, x1, -.16, .02, -1, h)
def portao(p, x0, x1, h=1.45, c=BC, leaves=1):
    w = (x1 - x0) / leaves
    def f(): p.mat('liso', c); [p.cx(*q, -.02, .02, 0, '') for q in ((.02, .07, .08, h), (w - .07, w - .02, .08, h), (.07, w - .07, .08, .13), (.07, w - .07, h - .2, h - .15))]; [p.tube([(q, .1, 0), (q, h + .03, 0)], .016, 3) for q in np.linspace(.07, w - .07, max(3, round(w / .13)) + 1)[1:-1]]
    for i in range(leaves): p.piece(('gp', round(w, 3), h, c), x0 + i * w, 0, -.07, f)
    solid(p, x0, x1, -.12, -.02, -1, h)
def slatted(p, x0, x1, h, c, base, cb, n=3, post=2.6):
    low_wall(p, x0, x1, base, cb, e=.15, passo=2.5); k = max(1, round((x1 - x0) / post)); w = (x1 - x0) / k
    def f(): p.mat('liso', c); p.cx(-.05, .05, base, h, -.05, .05, 0, 'b'); [p.cx(.05, w - .05, y - .04, y + .04, -.015, .015, 0, 'ed') for y in np.linspace(base + .22, h - .06, n)]
    for i in range(k): p.piece(('rp', round(w, 3), h, base, c, n), x0 + i * w, 0, -.07, f)
    p.mat('liso', c); p.cx(x1 - .05, x1 + .05, base, h, -.12, -.02, 0, 'b'); solid(p, x0, x1, -.16, .02, -1, h)
def canvas(p, x, z, rx, rz, h, c, skip_list=1):
    g = np.random.default_rng(skip_list); n, m = 13, 6; f = np.linspace(0, 2 * math.pi, n); t = np.linspace(0, 1, m); k = g.uniform(.82, 1.12, (n, m)); k[-1] = k[0]; A = np.array([[(x + math.cos(a) * rx * k[i, j] * (1 - q ** 2.4), h * q * (.9 + .1 * k[i, j]) - .05, z - math.sin(a) * rz * k[i, j] * (1 - q ** 2.4)) for j, q in enumerate(t)] for i, a in enumerate(f)]); p.mat('liso', c); p.strip_of(A, f, t, smooth_i=0, smooth_j=0); solid(p, x - rx * .8, x + rx * .8, z - rz * .8, z + rz * .8, -1, h * .8)
def truss(p, x0, x1, y, h, z, c=0xe9e7e0):
    xm = (x0 + x1) / 2; k = h / ((x1 - x0) / 2); p.mat(TB, c); pole(p, (x0, y), (x1, y), .15, z, .1); pole(p, (xm, y), (xm, y + h - .1), .13, z + .01, .1)
    for s in (-1, 1): e = (x1 - x0) * .24; pole(p, (xm, y + .12), (xm + s * e, y + (h - k * e) - .12), .1, z, .08); pole(p, (xm, y + h - .12), (xm + s * ((x1 - x0) / 2 + .5), y - k * .5 - .12), .2, z + .03, .06)
def pipe(p, x, y, z): p.mat('liso', 0xe0ded6); p.tube([(x, -.2, z), (x, y, z)], .04, 6)
def simple(c, h, incline, tel, fr, fs, ls=(), mt='telha', b=.5):
    def f(p): L, D = p.L, p.D; main_body(p, 0, L, -D, 0, h, c, fs, *[[v | dict(t='s', cq=0xd4d2ca) for v in ls]] * 2, suj=.7); two_slopes(p, 0, L, -D, 0, h, incline, b, tel, mt, c, fr, 0x5a4a3e); solid(p, 0, L, -D, 0, -1, h)
    return f
def small_shed(p):
    L, D = p.L, p.D; c = 0xc6cad0; main_body(p, 0, L, -D, 0, 3.05, c, [dict(t='h', x=.62, y=.02, w=L - 1.12, h=2.35, d=.14)], suj=.7); p.mat('reboco', c); p.cx(-.04, L + .04, 3.0, 3.42, -.16, .03, 0, 'b'); p.cx(L * .27, L * .76, 3.42, 3.66, -.16, .03, 0, 'b')
    n = 11; w = (L - 1.12) / n
    for i in range(n): p.mat('madeira', [0x7f7e78, 0x6f6e69, 0x8a8881, 0x777570][i * 5 % 4]); p.cx(.62 + i * w + .006, .62 + (i + 1) * w - .006, .03, 2.34 - .03 * (i % 3 == 1), -.14, -.1, 0, 'tb')
    telha(p, (-.45, 2.95, -D - .4), (-.45, 2.95, -.2), (L / 2, 3.5 - .1, -.2), (L / 2, 3.4, -D - .4), TV); telha(p, (L + .45, 2.95, -.2), (L + .45, 2.95, -D - .4), (L / 2, 3.4, -D - .4), (L / 2, 3.4, -.2), TV); solid(p, 0, L, -D, 0, -1, 3.4)
def creme(jx, open_, px, pc, tel, ex):
    def f(p):
        L, D = p.L, p.D; c = 0xe0d6bd; y = .12; p.mat('concreto', 0xa79f92); p.cx(-.1, L + .1, -1.6, y, -D, .5, 0, 'b')
        with p.at(mv(0, y, 0)):
            w = 1.05 if open_ else 1.35; m = 0x8a6540; fs = [J(jx, .95, w, 1.15, n=2, cq=0xd8d6cc, fino=1)] if open_ else []
            main_body(p, 0, L, -D, 0, 2.55, c, [*fs, P_(px, .85, 2.05, pc=pc)], [J(1.4, 1, 1.2, 1.1, n=2, fino=1), J(4.5, 1, 1.2, 1.1, n=2, fino=1)], [J(2.5, 1, 1.2, 1.1, n=2, fino=1)], y0=0, suj=.8)
            if open_: aberta(p, jx, .95, w, 1.15, 0x86633f, 0, None); leaf_v(p, jx - .58, .95, .55, 1.15, 0x9aa39a, .03)
            else: closed(p, jx, .95, w, 1.15, m)
            two_slopes(p, 0, L, -D, 0, 2.55, 1.3, .55, tel, wall_of=c, edging=0x8a8478, bf=.6); eaves(p, 0, L, 2.55, 1.3, .62, .55, 0xa39c8e, .13); ex(p)
        solid(p, 0, L, -D, 0, -1, 3)
    return f
def azul(p):
    L, D = p.L, p.D; c, o = 0x93aebd, 0x77492f; y = .25; x0 = 2.9; H = 2.5; vs = [P_(x0 + 1.55, .9, 2.05, pc=o)]
    with p.at(mv(x0, 0, 0)): feet(p, L - x0, D, y)
    with p.at(mv(0, y, 0)):
        planks(p, x0, L, -D, 0, H, c, [v | dict(x=v['x'] - x0) for v in vs], [J(3, 1, 1.0, 1.0, n=2, fino=1)], [J(3, 1, .9, .9, n=2, fino=1), J(5.5, 1, .9, .9, n=2, fino=1)])
        for x, w in ((x0 + .35, .75), (x0 + 3.45, .85)): closed(p, x, .95, w, 1.0, o)
        two_slopes(p, x0, L, -D, 0, H, 1.35, .5, TV, wall_of=o, edging=0x6d4630, bf=.65); gable(p, x0, L, H, 1.35, o); p.mat('madeira', c); p.cx(x0, L, H - .08, H + .06, 0, .04, 0, 't'); eaves(p, x0, L, H, 1.35, .67, .5, 0x6d4630, .14)
    telha(p, (-.1, 2.55, .3), (x0 + .1, 2.8, .3), (x0 + .1, 2.8, -D), (-.1, 2.55, -D), 0x9a948a, 'fibro'); p.mat('madeira', c); pole(p, (-.1, 2.45), (x0, 2.7), .3, .33, .05); p.mat('madeira', 0x7a6048); [p.cx(.02, .16, -.6, 2.5, z - .07, z + .07, 0, 'b') for z in (.1, -3.6, -7.2)]
    p.mat('concreto', 0xa09a8d); p.quad((0, .03, .4), (x0, .03, .4), (x0, .03, -D), (0, .03, -D)); solid(p, x0, L, -D, 0, -1, 3); [solid(p, .02, .16, z - .07, z + .07, -1, 2.5) for z in (.1, -3.6, -7.2)]
def lilas(p):
    L, D = p.L, p.D; c, r = 0xcac7d2, 0x55466c; y = .28; H = 2.45; feet(p, L, D, y, 0xc9c6bf, 5)
    with p.at(mv(0, y, 0)):
        planks(p, 0, L, -2.5, 0, H, c, (), [J(.8, 1, .9, 1.0, n=2, fino=1)]); planks(p, 1.9, L, -D, -2.5, H, 0xb3a9c6, (), [J(1.6, 1, 1.0, 1.0, n=2, fino=1)], [P_(3.6, .85, 2.0, pc=r), J(1.2, .95, 1.1, 1.05, n=2, cq=r, fino=1)])
        for x in (1.15, 4.65): closed(p, x, .85, 1.05, 1.15, 0xd3d1d3)
        p.mat('madeira', 0x8a7a70); p.cx(0, 1.9, -.08, 0, -D, -2.5, 0, ''); p.mat('madeira', r)
        for z in (-4.6, -6.9, -D + .1): p.cx(.02, .14, 0, H - .05, z - .06, z + .06, 0, 'bc')
        p.cx(.05, .11, .55, .62, -D + .1, -4.6, 0, ''); p.cx(.05, .11, .85, .92, -D + .1, -4.6, 0, ''); p.cx(1.35, 1.85, .3, .38, -6.6, -4.9, 0, ''); p.cx(1.8, 1.86, .38, .85, -6.6, -4.9, 0, '')
        two_slopes(p, 0, L, -D, 0, H, 1.3, .55, 0x856456, wall_of=c, edging=r, bf=.55); gable(p, 0, L, H, 1.3, c); p.mat('madeira', esc(c, .8)); p.cx(0, L, H - .03, H + .03, 0, .03, 0, 't'); eaves(p, 0, L, H, 1.3, .57, .55, 0x8f84a4, .15)
    pipe(p, -.02, 2.7, -.5); solid(p, 0, L, -2.5, 0, -1, 3); solid(p, 1.9, L, -D, -2.5, -1, 3); solid(p, 0, 1.9, -D, -2.5, -1, y)
def cream_wine(p):
    L, D = p.L, p.D; c = 0xddd0b2; y = .35; H = 2.65; feet(p, L, D, y, 0xb9ae9a, 5); js = [J(x, .95, .95, 1.4, n=3, cq=0xd9d2c4, fino=1) for x in (1.25, L - 2.2)]
    with p.at(mv(0, y, 0)):
        planks(p, 0, L, -D, 0, H, c, js, [J(3.2, 1, .8, 1.1, n=2, fino=1)], [J(3.2, 1, .8, 1.1, n=2, fino=1)])
        for v in js: aberta(p, v['x'], v['y'], v['w'], v['h'], VI); p.mat('madeira', VI); p.cx(v['x'], v['x'] + v['w'], 1.58, 1.66, -.1, .03, 0, 't')
        for q in 'de':
            with p.lado(q): aberta(p, 3.2, 1, .8, 1.1, VI)
        two_slopes(p, 0, L, -D, 0, H, 1.55, .75, 0x8f7466, wall_of=c, edging=VI, bf=.8); gable(p, 0, L, H, 1.55, c); p.mat('madeira', esc(c, .86)); p.cx(0, L, H - .04, H + .04, 0, .045, 0, 't'); eaves(p, 0, L, H, 1.55, .82, .75, VI, .24)
        antenna(p, L / 2 + .3, 2.35, 0, .55); antenna(p, L - .15, 1.9, -.1, .4); sconce(p, L - .45, 2.3)
    solid(p, 0, L, -D, 0, -1, 3)
def house498(p):
    L, D = p.L, p.D; c = 0xd9cba6; y = .4; H = 2.6; x0 = 2.8; W = L - x0; xb = x0 + 3.45; p.mat('concreto', 0xb3aa98); p.cx(x0, L, -1.6, y - .12, -D, 0, 0, 'b'); p.mat('borracha', 0x3a332b); p.cx(xb + .1, L - .1, .2, y - .02, -.02, .004, 0, 't')
    with p.at(mv(0, y, 0)):
        planks(p, x0, L, -D, -1.25, H, c, [J(.42, .95, .7, 1.15, n=1, cq=0x3b2526, fino=1), P_(2.0, .92, 2.08, pc=VI)], [J(3, 1, 1.0, 1.1, n=2, fino=1)], [J(4, 1, 1.0, 1.1, n=2, fino=1)])
        with p.at(mv(0, 0, -1.25)): leaf_v(p, x0 + .04, .95, .36, 1.15, VI, .01); leaf_v(p, x0 + 1.15, .95, .36, 1.15, VI, .01); rim(p, x0 + .42, .95, .7, 1.15, VI, .04)
        p.mat('madeira', c); p.cx(xb, L, 0, H, -1.3, 0, 0, 'tc'); p.cx(x0, xb, H - .28, H, -.1, 0, 0, 't'); p.quad((x0, H - .1, -1.25), (xb, H - .1, -1.25), (xb, H - .1, 0), (x0, H - .1, 0)); p.cx(x0, x0 + .1, 0, H, -.1, 0, 0, 'b'); grooves(p, xb, L, 0, H, c, [dict(x=xb + 1.15, y=.9, w=1.25, h=1.5)]); closed(p, xb + 1.15, .92, 1.25, 1.45, VI)
        with p.at(mv(xb, 0, -1.25, -math.pi / 2)): grooves(p, 0, 1.2, 0, H - .1, c)
        two_slopes(p, x0, L, -D, 0, H, 1.6, .8, 0x866f62, wall_of=c, edging=VI, bf=.85); gable(p, x0, L, H, 1.6, c, diag=1); p.mat('madeira', esc(c, .85)); p.cx(x0, L, H - .03, H + .05, 0, .04, 0, 't'); eaves(p, x0, L, H, 1.6, .87, .8, VI, .2); p.mat('madeira', VI); [p.cx(x - .05, x + .05, h_ - .1, h_ + .04, 0, .8, 0, 't') for x, h_ in ((x0 + W * .22, H + .55), (x0 + W * .78, H + .55), (x0 + W / 2, H + 1.38))]
    for i, (a, b, q) in enumerate(((-1.25, 0, y), (0, .32, y - .14), (.32, .64, y - .28))): p.mat('concreto', 0x8f4a3c); p.quad((x0, q + .004, b), (xb, q + .004, b), (xb, q + .004, a), (x0, q + .004, a)); p.mat('reboco', 0xd0c09a if i != 1 else 0xc2b79f); p.cx(x0, xb, -.6, q, a, b, 0, 'tcb')
    texto(p, '498', xb + .55, y + 1.36, .14, 0, 0x23262a); fx(p, 0xe6e4de, xb + .35, xb + .75, y + .9, y + 1.14, 0, .015, t='t'); p.mat('alu', 0xa3a7a8); p.cx(xb + .95, xb + 1.3, y + .02, y + .3, .02, .16, 0, '')
    telha(p, (-.35, 2.35, .3), (x0 + .05, 3.25, .3), (x0 + .05, 3.25, -7), (-.35, 2.35, -7), 0x9c9488, 'fibro'); p.mat('madeira', c); p._p([(-.3, 2.2, .32), (x0, 2.55, .32), (x0, 3.2, .32), (-.3, 2.32, .32)], [(0, 0, 1)] * 4, [(0, 0), (3.1, .3), (3.1, 1), (0, .1)], [(0, 1, 2), (0, 2, 3)]); p._p([(-.3, 2.2, .3), (x0, 2.55, .3), (x0, 3.2, .3), (-.3, 2.32, .3)], [(0, 0, -1)] * 4, [(0, 0), (3.1, .3), (3.1, 1), (0, .1)], [(0, 2, 1), (0, 3, 2)]); [p.cx(.0, .16, -.6, 2.35, z - .08, z + .08, 0, 'b') for z in (.15, -3.4, -6.8)]
    p.mat('concreto', 0x9c968b); p.quad((-.2, .03, .9), (x0, .03, .9), (x0, .03, -7), (-.2, .03, -7)); solid(p, x0, L, -D, -1.25, -1, 3.2); solid(p, xb, L, -1.3, 0, -1, 3.2); solid(p, x0, xb, -1.25, 0, -1, y); [solid(p, 0, .16, z - .08, z + .08, -1, 2.3) for z in (.15, -3.4, -6.8)]
def white(p):
    L, D = p.L, p.D; c = 0xdfe0df; y = .35; H = 2.5; W = L - 1.6; xb = 2.8; feet(p, W, D, y, 0xc3c0b8, 5); b = 0x5f4236
    with p.at(mv(0, y, 0)):
        planks(p, 0, W, -D, -.75, H, c, [P_(1.85, .95, 2.1, pc=VI)], [J(2, 1, 1.0, 1.0, n=2, fino=1)], [J(5, 1, 1.0, 1.0, n=2, fino=1)]); p.mat('madeira', c); p.cx(xb, W, 0, H, -.8, 0, 0, 'tc'); p.cx(0, xb, H - .12, H, -.1, 0, 0, 't'); p.cx(0, .1, 0, H, -.1, 0, 0, 'b'); p.cx(0, xb, -.1, 0, -.75, .05, 0, ''); grooves(p, xb, W, 0, H, c); p.quad((0, H - .05, -.75), (xb, H - .05, -.75), (xb, H - .05, 0), (0, H - .05, 0)); closed(p, 3.95, .9, 1.35, 1.35, VI)
        two_slopes(p, 0, W, -D, 0, H, 1.45, .6, 0x74655c, wall_of=c, edging=b, bf=.7); gable(p, 0, W, H, 1.45, c); p.mat('madeira', esc(c, .82)); p.cx(0, W, H - .03, H + .03, 0, .035, 0, 't'); p.cx(W / 2 - .03, W / 2 + .03, H, H + 1.3, .012, .03, 0, 't'); eaves(p, 0, W, H, 1.45, .72, .6, b, .17)
        with p.lado('e', 0, W): split(p, 1.9, 1.95, 0)
    pipe(p, .06, 2.9, .06); p.mat('concreto', 0xb5b1a8); p.cx(1.7, 3.0, -.6, .28, 0, .4, 0, 'b'); telha(p, (W - .2, 2.7, .1), (L + .1, 2.35, .1), (L + .1, 2.35, -7), (W - .2, 2.7, -7), 0x8b857b, 'fibro'); p.mat('madeira', 0x6b4a38); pole(p, (W, 2.58), (L + .1, 2.25), .13, .12, .05); [p.cx(L - .14, L, -.6, 2.35, z - .07, z + .07, 0, 'b') for z in (0, -3.4, -6.8)]
    solid(p, 0, W, -D, 0, -1, 3.2); [solid(p, L - .14, L, z - .07, z + .07, -1, 2.3) for z in (0, -3.4, -6.8)]
def corner_wine(p):
    L, D = p.L, p.D; c = 0xe2e0da; o = 0x4a2c2b; m = 0x5e4034; y = .55; H = 2.55; xb = 3.75; p.mat('concreto', 0xa9a395); p.cx(-.05, L + .05, -1.6, y, -D, .05, 0, 'b')
    with p.at(mv(0, y, 0)):
        main_body(p, 0, L, -D, -1.3, H, c, [P_(xb + .15, .85, 2.1, pc=o), J(xb + 1.35, .5, .48, 1.45, n=1, cq=0x3c2c28, fino=1), J(xb + 2.2, .5, .48, 1.45, n=1, cq=0x3c2c28, fino=1)], [J(2, 1, 1.3, 1.1, n=2, cq=m, fino=1), J(5.5, 1, 1.3, 1.1, n=2, cq=m, fino=1)], [J(2, 1, 1.3, 1.1, n=2, cq=m, fino=1), J(5.5, 1, 1.3, 1.1, n=2, cq=m, fino=1)], y0=0, suj=.7)
        with p.at(mv(0, 0, 0)): parede(p, 0, xb, 0, H, c, (), suj=.7, base=0)
        p.mat('reboco', c); p.quad((xb, 0, 0), (xb, 0, -1.3), (xb, H, -1.3), (xb, H, 0)); p.quad((0, 0, -1.3), (0, 0, 0), (0, H, 0), (0, H, -1.3)); p.cx(xb, L, H - .22, H, -.14, 0, 0, 't'); p.quad((xb, H - .1, -1.3), (L, H - .1, -1.3), (L, H - .1, 0), (xb, H - .1, 0)); [p.cx(x, x + .16, 0, H - .2, -.16, 0, 0, 'bc') for x in (L - .16, L - 1.0)]
        with p.at(mv(0, 0, -1.3)):
            for x in (xb + 1.35, xb + 2.2): p.mat('vidro', 0xffffff, 41.5, .5, .5); t = np.linspace(0, math.pi, 7); p._p([(x + .24, 1.95, .012)] + [(x + .24 + .24 * math.cos(a), 1.95 + .24 * math.sin(a), .012) for a in t], [(0, 0, 1)] * 8, [(.2, 0)] * 8, [(0, i, i + 1) for i in range(1, 7)])
        closed(p, .9, .85, 1.95, 1.3, m); p.mat('madeira', esc(m, .7)); p.cx(1.36, 1.4, .9, 2.1, .045, .05, 0, 't')
        two_slopes(p, 0, L, -D, 0, H, 1.6, .75, 0x7d6257, wall_of=o, edging=o, bf=.8); gable(p, 0, L, H, 1.6, o); p.mat('madeira', 0xd9d6ce); p.cx(0, L, H - .05, H + .06, 0, .05, 0, 't'); eaves(p, 0, L, H, 1.6, .82, .75, 0x452726, .19)
    p.mat('concreto', 0xb1ab9d); [p.cx(xb + .1, xb + 1.3, -.6, y * k, a, b, 0, 'b') for k, a, b in ((.67, .05, .36), (.33, .36, .68))]; p.cx(xb + 1.6, L - 1.2, -.3, .95, .05, .5, 0, 'b'); p.mat('borracha', 0x2a2723); p.disc(xb + 2.0, .3, .505, .3, 12); solid(p, 0, L, -D, -1.3, -1, 3.3); solid(p, 0, xb, -1.3, 0, -1, 3.3); solid(p, xb, L, -1.3, 0, -1, y); solid(p, xb + 1.6, L - 1.2, 0, .5, -1, .95)
def yard_gravel(p):
    L = p.L; ground_mat(p, 0, L, -5.5, .0, 'concreto', 0x9b8a7e, .04, 3); p.mat('concreto', 0xb5b0a4)
    for i in range(5): x = L * i / 4; p.cx(x - .05, x + .05, -.5, 1.15, -.13, -.03, 0, 'b')
    p.mat('zinco', 0x8d8f8c); [p.tube([(L * i / 4, y, -.02), (L * (i + 1) / 4, y, -.02)], .007, 3) for i in range(4) for y in (.45, .75, 1.05)]; low_wall(p, 0, L, .16, 0xa8a398, 'concreto', e=.12, passo=2.4); solid(p, 0, L, -.12, .02, -1, 1.1); plan(p, 'tufo', 1.2, -.6, .8); plan(p, 'tufo', L - 1, -1.4, .7)
def wall_old(p):
    L = p.L; c = 0xa8a398; T_ = ((0, 4.6), (5.4, 11.3), (12.1, L)); ground_mat(p, 0, L, -2.4, -.1, 'concreto', 0x9d958a, .04, 3)
    for a, b in T_: low_wall(p, a, b, 1.3, c, 'casca', e=.15, passo=2.4, capa=0x8d8a82); solid(p, a, b, -.17, .02, -1, 1.3)
    p.mat('tijolo', 0xa8674e); p.cx(13.0, 14.1, .35, .72, 0, .006, 0, 't'); p.mat('concreto', 0xb1aca0); [p.cx(a, b, -.3, .12, -1.6, .2, 0, 'b') for a, b in ((4.7, 5.3), (11.4, 12.0))]
def front_blue(p):
    L = p.L; ground_mat(p, 0, L, -2.2, .0, 'concreto', 0x9b9588, .04, 3); low_wall(p, 4.2, L, .85, 0xc9c5b8, 'casca', e=.14); solid(p, 4.2, L, -.15, .02, -1, .85); p.mat('madeira', 0x3d302a); [p.cx(3.15 + i * .15, 3.24 + i * .15, .25, 1.2, -.1, -.06, 0, 'b') for i in range(7)]; [p.cx(3.1, 4.2, y, y + .08, -.12, -.1, 0, '') for y in (.42, .98)]; p.mat('concreto', 0xb5afa2); p.cx(3.0, 3.12, -.4, 1.1, -.14, -.02, 0, 'b'); solid(p, 3.0, 4.2, -.14, -.02, -1, 1.2)
    p.mat('zinco', 0x8d8f8c); p.tube([(.05, 1.12, -.06), (3.05, 1.12, -.06)], .015, 4); p.mat('liso', 0x7e2c34); p.cx(.25, 2.75, .12, 1.14, -.075, -.045, 0, ''); p.mat('liso', 0xb9ad93); p.cx(.45, 2.55, .32, 1.0, -.045, -.041, 0, 't'); p.mat('liso', 0x8a3f45); [p.disc(x, y, -.038, r, 9) for x, y, r in ((1.6, .7, .2), (1.95, .55, .15), (1.3, .52, .13), (2.05, .82, .12))]; solid(p, 0, 3.0, -.1, -.02, -1, 1.1)
def yard_canvases(p):
    L = p.L; ground_mat(p, 0, L, -14, 0, 'concreto', 0x948b7c, .03, 3); canvas(p, 1.7, -2.2, 1.15, .8, .95, 0xc9a02c, 3); canvas(p, 1.9, -7.6, 1.0, .8, .9, 0x2a5f9e, 5); canvas(p, L - .8, -3.6, .6, .55, .7, 0x2f66a4, 8); plan(p, 'ligustro', .5, -9.5, .7); plan(p, 'vasorafis', 1.2, -11.6, 1.0)
    telha(p, (.3, 2.3, -9.8), (L + .3, 2.3, -9.8), (L + .3, 2.7, -14), (.3, 2.7, -14), 0x8b8377, 'fibro'); p.mat('madeira', 0x6a5a4c); [p.cx(x - .06, x + .06, -.4, 2.3, z - .06, z + .06, 0, 'b') for x in (.5, L) for z in (-9.9, -13.8)]; [solid(p, x - .06, x + .06, z - .06, z + .06, -1, 2.3) for x in (.5, L) for z in (-9.9, -13.8)]
def fence_lilac(p):
    L = p.L; fence(p, 0, 9.0); portao(p, 9.1, 13.0); fence(p, 13.1, L); ground_mat(p, 0, 9, -2, -.15, 'concreto', 0x958c7d, .03, 3); ground_mat(p, 13, L, -2, -.15, 'concreto', 0x958c7d, .03, 3); plan(p, 'tufo', 8.6, .25, 1.1); plan(p, 'azaleia', 7.9, -.6, .55)
    for i in range(6): p.mat('madeira', 0xb9763c); p.cx(13.4 + i * .24, 13.52 + i * .24, .2, 1.45, -.24, -.2, 0, 'b')
    p.mat('madeira', 0xb9763c); [p.cx(13.35, 14.8, y, y + .09, -.27, -.24, 0, '') for y in (.4, 1.2)]
def fence498(p):
    L = p.L; cb = 0xc3c8cc; ground_mat(p, 0, L, -2.4, -.15, 'concreto', 0xa39f97, .035, 3); fence(p, 0, 7.2, 1.5, 0xc9c8c0, .42, cb); portao(p, 7.3, 11.0, 1.5, 0xc9c8c0); fence(p, 11.1, L, 1.5, 0xc9c8c0, .42, cb)
    p.mat('zinco', 0x8d9294); p.tube([(L - 1.4, .15, -.9), (L - .3, .6, -.9)], .02, 4)
def fence_corner(p):
    L = p.L; c = 0xc4bda9; ground_mat(p, 0, L, -2.6, -.15, 'concreto', 0xa89c86, .035, 3); fence(p, 0, 6.2, 1.35, c, .2, 0xb5afa0); portao(p, 6.3, 7.4, 1.35, c); fence(p, 7.5, L, 1.35, c, .2, 0xb5afa0)
def side_corner(p):
    L = p.L; fence(p, 0, L, 1.3, 0xc4bda9, .35, 0xc2beb2); ground_mat(p, 0, L, -4.2, -.15, 'concreto', 0x9e8e72, .035, 3); plan(p, 'azaleia', L - 3, -2.6, .6); plan(p, 'ligustro', 1.6, -2.4, .6)
def building3(p):
    L = p.L; Z = -17.0; c = 0xe3dbc6; b = 0xb08566; nv = 0x1f2c52; m = 0x8a5a38; H = 11.4; g1, g2 = 5.15, 8.4
    tj = [dict(t='o', x=11.3, y=.02, w=1.05, h=2.75, d=1.6, fc=0x8f8b84, rc=0xc9c7c0, piso=0x9a968e), dict(t='r', x=16.9, y=.35, w=1.75, h=2.6, pc=0x6b7060)]; bs = [dict(t='b', x=x, y=3.55, w=w, h=.75, cq=0xb7ab92 if i != 2 else 0x4a4a48) for i, (x, w) in enumerate(((2.6, 1.2), (7.0, 1.2), (10.7, 1.5), (14.0, 1.3), (18.4, 1.3)))]
    jx = [2.0, 6.4, 13.9, 19.0]; fr = [J(x, y, 1.6, 1.35, n=2, cq=m, fino=1) for x in jx for y in (6.35, 9.45)] + [J(17.3, y, .55, 1.35, n=1, cq=m, fino=1) for y in (6.35, 9.45)]
    parede(p, 0, L, p.low, 3.1, 0xe6e7e4, tj, mat='ladrilho', suj=.4, topo=0); parede(p, 0, L, 3.1, H, c, bs + fr, base=0, suj=.9)
    def solid_wall(a, b_, y, h):
        for u, v in ((0, 11.3), (12.35, 16.9), (18.65, L)):
            if min(v, b_) > max(u, a): p.quad((max(u, a), y, .008), (min(v, b_), y, .008), (min(v, b_), y + h, .008), (max(u, a), y + h, .008))
    p.mat('liso', nv); solid_wall(0, L, 2.68, .14); solid_wall(0, L, .16, .12); q = .15
    for i in range(int(L / q)): x = i * q; solid_wall(x, x + q, .78 + q * (i % 2), q)
    p.mat('ladrilho', 0xb9a78a); solid_wall(0, L, -.4, .55)
    for i, x in enumerate((11.35,)):
        p.mat('granito', 0x7e7b75); [p.cx(x, x + .95, .02, .2 + k * .19, -.75 - k * .24, -.5 - k * .24, 0, 'tb') for k in range(5)]
    p.mat('concreto', 0xb3a68f); p.cx(16.8, 19.0, -.6, .3, 0, .75, 0, 'b'); texto(p, '30', 10.75, 2.1, .2, .01, 0x4a3a2c)
    for q_, W in (('e', -Z), ('d', -Z)):
        with p.lado(q_, 0, L, Z, 0):
            parede(p, 0, W, p.low, H, 0xe3dcc9 if q_ == 'd' else c, [J(x, y, 1.5, 1.3, n=2, cq=m, fino=1) for x in (2.2, 6.0, 9.6, 13.6) for y in (6.35, 9.45)] + [J(x, 3.6, 1.1, .8, n=2, cq=0x5b5148, fino=1) for x in (3.6, 11.4)], suj=.8)
            for y in (g1, g2): fx(p, b, 0, W, y, y + .38, 0, .09, mt='reboco', t='t')
            split(p, 5.0, 6.1, 0); split(p, 12.2, 6.1, 0); split(p, 8.8, 9.3, 0)
    with p.lado('f', 0, L, Z, 0): parede(p, 0, L, p.low, H, c, [J(x, y, 1.5, 1.3, n=2, cq=m, fino=1) for x in (2, 7, 12.4, 17.4) for y in (6.35, 9.45)])
    for y in (g1, g2): fx(p, b, -.09, L + .09, y, y + .38, 0, .1 if y == g2 else .75, mt='reboco', t='t')
    p.mat('reboco', esc(b, .9)); [p.cx(x - .09, x + .09, g1 - .28, g1, 0, .72, 0, 'tc') for x in np.linspace(.3, L - .3, 8)]
    for z1 in (0, -8.5): two_slopes(p, 0, L, z1 - 8.5, z1, H, 1.75, .8, 0x927063, wall_of=0xe3dcc9, frente=0, edging=0x3f3129)
    for x in (4.75, 12.7): p.piece(('arc',), x, 7.05, 0, lambda: (p.mat('reboco', 0xc5baa2), p.cx(-.45, .45, -.08, .02, 0, .5, 0, 't'), p.mat('alu', 0xb5b3a9), p.cx(-.4, .4, .02, .5, -.05, .42, 0, 'tb'), p.mat('borracha', 0x5b5b57), [p.cx(-.34, .1, y, y + .025, .42, .428, 0, 't') for y in np.arange(.08, .46, .055)]))
    p.mat('borracha', 0x3a3836); p.tube([(9.0, 10.6, .02), (9.05, 8.2, .11), (8.9, 5.6, .11), (12, 5.5, .12)], .014, 3); bracket(p, 12.6, 4.75, .02); meter(p, 12.9, 3.6, 0, 1); solid(p, 0, L, Z, -1.6, -1, H); solid(p, 0, 11.3, -1.6, 0, -1, H); solid(p, 12.35, L, -1.6, 0, -1, H); solid(p, 11.3, 12.35, -1.6, -.45, -1, .5)
def backs3(p):
    L, D = p.L, p.D; main_body(p, 0, L, -D, 0, 6.2, 0xd8cfb8, (), [J(3, y, 1.4, 1.2, n=2, fino=1) for y in (1.2, 4)], [J(3, y, 1.4, 1.2, n=2, fino=1) for y in (1.2, 4)], [J(3, 4, 1.4, 1.2, n=2, fino=1), R_(5.4, 3, 2.5)]); two_slopes(p, 0, L, -D, 0, 6.2, 1.5, .6, 0xa07664, wall_of=0xd8cfb8, edging=0x4a382e); solid(p, 0, L, -D, 0, -1, 6.4)
def shelter(p): L, D = p.L, p.D; main_body(p, 0, L, -D, 0, 2.7, 0xcac4b4, [R_(x, 3.2, 2.3, pc=0x9aa0a2) for x in (1, 5, 9, 13)], suj=.8); telha(p, (-.3, 2.75, .5), (L + .3, 2.75, .5), (L + .3, 3.35, -D - .3), (-.3, 3.35, -D - .3), 0xdad8d0, 'fibro'); p.mat('reboco', 0xcac4b4); p.cx(0, L, 2.6, 3.2, -D, -D + .15, 0, 'b'); solid(p, 0, L, -D, 0, -1, 3)
def walkway3(p): L = p.L; ground_mat(p, 0, L, -3.5, 0, 'ladrilho', 0xb3a288, .185, 3)
def garden_pillar(p):
    L = p.L; c = 0xa39e93; ground_mat(p, 0, L, -13, -.2, 'concreto', 0x9e978a, .035, 3); low_wall(p, 0, L, .35, c, 'casca', e=.16)
    for i in range(7): x = L * i / 6; p.mat('concreto', c); p.cx(x - .1, x + .1, -.4, 1.35, -.2, 0, 0, 'b'); i < 6 and [p.cx(x + .1, x + L / 6 - .1, y, y + .12, -.14, -.07, 0, 'ed') for y in (.62, 1.02)]
    [plan(p, t, x, z, s) for t, x, z, s in (('ligustro', 1.5, -1.3, .5), ('ligustro', 4.4, -1.5, .55), ('ligustro', 9.4, -1.3, .5), ('azaleia', 3, -1.0, .9), ('azaleia', 7.2, -1.1, 1.0), ('hortensia', 10.6, -1.0, .9))]; plan(p, 'jeriva', 11.4, -4.2, .62, 1); solid(p, 0, L, -.2, 0, -1, 1.3)
def garage_pink(p):
    L, D = p.L, p.D; c = 0xd0ab95; k = 0x26272a; H = 2.85; dx = L * .34; w = 1.35
    main_body(p, 0, L, -D, 0, H, c, [dict(t='h', x=dx, y=.12, w=w, h=2.1, d=.16)], [dict(t='h', x=1.2, y=1.1, w=.5, h=1.5, d=.12)], [J(2.4, 1.2, 1.1, .9, n=2, cq=PR, fino=1)]); p.mat('vidro', 0xffffff, 141.5, w, 2.1); p.quad((dx, .12, -.13), (dx + w, .12, -.13), (dx + w, 2.22, -.13), (dx, 2.22, -.13), [(0, 0), (w, 0), (w, 2.1), (0, 2.1)])
    p.mat('liso', k); [p.cx(x - .02, x + .02, .12, 2.22, -.1, -.06, 0, 'tb') for x in np.linspace(dx + .03, dx + w - .03, 7)]; p.cx(dx + w / 2 - .07, dx + w / 2 + .07, .12, 2.22, -.11, -.04, 0, 'tb'); [p.cx(dx, dx + w, y, y + .06, -.1, -.05, 0, 't') for y in (.14, .5, 1.45, 2.14)]
    with p.lado('d'): p.mat('borracha', 0x202428); p.quad((1.2, 1.1, -.11), (1.7, 1.1, -.11), (1.7, 2.6, -.11), (1.2, 2.6, -.11))
    fx(p, 0xb8937c, 0, L, 1.4, 1.47, 0, .012, mt='reboco', t='t'); two_slopes(p, 0, L, -D, 0, H, .72, .55, 0x9a9890, 'fibro', c, edging=k, bf=.6); eaves(p, 0, L, H, .72, .62, .55, k, .2); solid(p, 0, L, -D, 0, -1, 3)
def house_tiles(p):
    L, D = p.L, p.D; c = 0xcfc6b6; main_body(p, 0, L, -D, -2.6, 2.7, c, [J(1.0, .9, 1.5, 1.2, n=2, fino=1), P_(3.4, pc=0x6a4a35), J(5.4, .9, 1.7, 1.2, n=2, fino=1), J(8.6, .9, 1.5, 1.2, n=2, fino=1)], [J(1.5, 1, 1.3, 1.1, n=2, fino=1)], [J(1.5, 1, 1.3, 1.1, n=2, fino=1)]); p.mat('concreto', 0xa39a8c); p.cx(-.1, L + .1, -1, .06, -2.6, .1, 0, 'b'); p.mat('reboco', 0xe0dacd); [p.cx(x, x + .2, 0, 2.55, -.25, -.05, 0, 'b') for x in np.linspace(0, L - .2, 5)]
    p.cx(0, L, 2.45, 2.7, -.26, -.04, 0, ''); p.quad((0, 2.68, -2.6), (L, 2.68, -2.6), (L, 2.68, 0), (0, 2.68, 0)); two_slopes(p, 0, L, -D, 0, 2.72, 1.7, .55, 0x9c7563, wall_of=c, frente=0, edging=0x6b4b3a); p.mat('reboco', 0xb9ab96); p.cx(1.2, 1.9, 3.2, 5.2, -5.4, -4.7, 0, 'b'); solid(p, 0, L, -D, -2.6, -1, 3); [solid(p, x, x + .2, -.25, -.05, -1, 2.6) for x in np.linspace(0, L - .2, 5)]
def yard_tiles(p):
    L = p.L; cb = 0xdcdcd8; ground_mat(p, 0, L, -12, -.15, 'concreto', 0xa79b8d, .035, 3); p.mat('liso', BC); p.cx(.1, 5.3, .1, .55, -.1, -.05, 0, ''); [p.cx(.1, 5.3, y - .04, y + .04, -.1, -.05, 0, '') for y in (.8, 1.1, 1.36)]; [p.cx(x - .05, x + .05, -.2, 1.42, -.13, -.03, 0, 'b') for x in (.05, 5.35)]; solid(p, 0, 5.4, -.13, -.02, -1, 1.4)
    slatted(p, 5.5, L, 1.35, BC, .5, cb, 2, 2.7); ground_mat(p, 6.5, L - .4, -6.8, -.9, 'grama', 0xffffff, .06, 3); plan(p, 'palm', L - 4.4, -2.7, .62, 1); plan(p, 'azaleia', L - 1.4, -1.6, .6); canvas(p, L - 4.4, -2.7, .55, .5, .3, 0xb9b2a4, 2)
def side_tiles(p): L = p.L; slatted(p, 0, L, 1.35, BC, .5, 0xdcdcd8, 2, 2.7); plan(p, 'azaleia', 4, -1.2, .8); plan(p, 'ligustro', 9, -1.4, .6)
def tile_red(p):
    simple(0xd3c8b4, 2.8, 1.5, 0xa27462, 1, [J(1, 1, 1.4, 1.1, n=2, fino=1), P_(3.4)], [J(3, 1, 1.3, 1.1, n=2), J(7, 1, 1.3, 1.1, n=2)])(p)
def house_gray(p):
    L, D = p.L, p.D; c = 0xbfc0be; m = 5.6; H = 2.8; main_body(p, 0, m, -D, -2.6, H, 0x9b9c9b, [J(.7, .3, 2.2, 1.9, n=3, cq=PR, fino=1), P_(3.6, 1.0, 2.1, pc=0x4a3a30)], (), [J(3, 1, 1.5, 1.1, n=2, fino=1), J(7, 1, 1.5, 1.1, n=2, fino=1)]); main_body(p, m, L, -D, 0, H, c, [J(1.2, 1.0, 1.0, 1.1, n=2, fino=1)], [J(2.5, 1, 1.4, 1.1, n=2, fino=1), J(7, 1, 1.4, 1.1, n=2, fino=1)])
    p.mat('concreto', 0xa9a59b); p.cx(-.1, m, -1, .08, -2.6, .1, 0, 'b'); p.mat('madeira', 0x8a5a38); [p.cx(x, x + .16, .05, H, -.2, -.04, 0, 'bc') for x in (.05, 2.9)]; p.mat('reboco', 0xdad8cf); p.quad((0, H, -2.6), (m, H, -2.6), (m, H, 0), (0, H, 0)); four_slopes(p, 0, L, -D, 0, H + .04, 1.55, .6, 0xcfc8b4, 'fibro', 0xe4e0d4); solid(p, 0, m, -D, -2.6, -1, 3); solid(p, m, L, -D, 0, -1, 3); [solid(p, x, x + .16, -.2, -.04, -1, 2.8) for x in (.05, 2.9)]
def yard_gray(p):
    L = p.L; cb = 0x9fa3a4; ground_mat(p, 0, L, -7, -.15, 'concreto', 0xa7a297, .035, 3); gate_(p, .1, 4.3, 1.4, BC, 1, -.08, .11); solid(p, 0, 4.4, -.12, -.02, -1, 1.4); low_wall(p, 4.4, L, .35, cb, e=.14); railing_(p, 4.4, L, .4, 1.5, BC, -.07, .1, 'q', 2.4); solid(p, 4.4, L, -.16, .02, -1, 1.5); plan(p, 'azaleia', L - 2.6, -1.1, .8); plan(p, 'azaleia', L - 1.4, -1.2, .7); plan(p, 'jeriva', 1.4, -1.8, .78, 1)
    for i, (x, z, w, h, c) in enumerate(((3.1, -4.6, .9, .8, 0xa85d78), (4.3, -5.0, .6, .5, 0x4a86b4), (5.2, -4.4, .5, .55, 0xd0a530))): p.mat('liso', c); p.cx(x, x + w, .03, h, z - .5, z, 0, 'b'); solid(p, x, x + w, z - .5, z, -1, h)
def side_gray(p): L = p.L; low_wall(p, 0, L, .35, 0x9fa3a4, e=.14); railing_(p, 0, L, .4, 1.5, BC, -.07, .1, 'q', 2.4); solid(p, 0, L, -.16, .02, -1, 1.5)
def entrada(p): L = p.L; ground_mat(p, 0, L, -16, 0, 'ladrilho', 0x8f7566, .04, 3)
def big_truss(c, c2, tel, fs, extra):
    def f(p):
        L, D = p.L, p.D; H = 2.65; main_body(p, 0, L, -D, -1.5, H, c, fs, [J(2, 1, 1.3, 1.1, n=2, fino=1), J(6, 1, 1.3, 1.1, n=2, fino=1)], [J(2, 1, 1.3, 1.1, n=2, fino=1), J(6, 1, 1.3, 1.1, n=2, fino=1)], suj=.6); p.mat('concreto', 0xb3a593); p.cx(-.1, L + .1, -1, .1, -1.5, .15, 0, 'b')
        with p.at(mv(0, 0, -1.5)): p.mat('reboco', c2); p._p([(0, H, 0), (L, H, 0), (L / 2, H + 1.6, 0)], [(0, 0, 1)] * 3, [(0, 0), (L, 0), (L / 2, 1.6)], [(0, 1, 2)])
        two_slopes_open(p, L, D, H, 1.65, .7, tel); truss(p, 0, L, H, 1.65, .55); p.mat('reboco', 0xeae7de); [p.cx(x, x + .18, .1, H, .33, .51, 0, 'bc') for x in (.02, L - .2, L * .5 - .09)]; [solid(p, x, x + .18, .33, .51, -1, 2.6) for x in (.02, L - .2, L * .5 - .09)]; solid(p, 0, L, -D, -1.5, -1, 3); extra(p)
    return f
def two_slopes_open(p, L, D, y, h, b, tel):
    yb = y - h * b / (L / 2); z0, z1 = -D - .5, .6; R_ = [((-b, yb, z0), (-b, yb, z1), (L / 2, y + h, z1), (L / 2, y + h, z0)), ((L + b, yb, z1), (L + b, yb, z0), (L / 2, y + h, z0), (L / 2, y + h, z1))]
    for a, b_, c, d in R_: telha(p, a, b_, c, d, tel); g = np.array([0, -.12, 0]); a, b_, c, d = map(np.array, (a, b_, c, d)); p.mat('madeira', 0xe2dfd6); p.quad(b_ + g, a + g, d + g, c + g); p.quad(a + g, b_ + g, b_, a)
    ridge(p, (L / 2, y + h, z0), (L / 2, y + h, z1), tel); p.mat('reboco', 0xd9cf9a); p._p([(0, y, -D), (L, y, -D), (L / 2, y + h - .05, -D)], [(0, 0, -1)] * 3, [(0, 0), (L, 0), (L / 2, h)], [(0, 2, 1)])
def garden_yellow(p):
    L = p.L; fence(p, 0, L, 1.35, 0xdfe0de, .22, 0x8d8a80); ground_mat(p, 0, L, -4.6, -.15, 'grama', 0xffffff, .05, 3); plan(p, 'azaleia', .8, -1.0, 1.0)
    [plan(p, t, x, z, s) for t, x, z, s in (('azaleia', 3.6, -.9, 1.4), ('bana', 4.6, -1.7, .62), ('vasorafis', 5.5, -1.1, 1.9), ('ligustro', 6.6, -1.5, .46), ('azaleia', 7.6, -.8, 1.5), ('extremosa', 8.4, -1.9, .4))]; plan(p, 'azaleia', 7.4, -.3, .7)
def moderna(p):
    L, D = p.L, p.D; c = 0xe2e2df; g = 0xa3a7a9; H = 3.1; main_body(p, 0, L * .55, -D, 0, H, c, [J(1.2, .9, 1.8, 1.2, n=2, cq=PR, fino=1)], (), [J(3, 1, 1.4, 1.1, n=2, cq=PR, fino=1), J(8, 1, 1.4, 1.1, n=2, cq=PR, fino=1)], suj=.6); main_body(p, L * .55, L, -D, -1.4, H, c, [P_(.4, 1.0, 2.2, pc=0x51555a), J(1.9, 1, 1.4, 1.2, n=2, cq=PR, fino=1)], [J(3, 1, 1.4, 1.1, n=2, cq=PR, fino=1), J(8, 1, 1.4, 1.1, n=2, cq=PR, fino=1)], suj=.6)
    p.mat('reboco', g); p.cx(L * .55, L + .35, 2.55, 3.35, -1.5, .4, 0, ''); p.cx(L - .1, L + .35, -.8, 2.55, -.2, .4, 0, 'bc'); parapet(p, 0, L * .55, -D, 0, H - .1, .5, c, outside=0); p.mat('reboco', c); p.cx(0, L * .55, H, H + .4, -.15, .01, 0, 'b'); p.cx(.6, 3.6, H, 5.6, -5.2, -2.4, 0, 'b'); p.mat('reboco', g); p.cx(.4, 3.8, 5.3, 5.75, -5.4, -2.2, 0, ''); telha(p, (L * .3, H + .05, -2), (L + .2, H + .05, -2), (L + .2, H + 1.1, -D / 2 - 1), (L * .3, H + 1.1, -D / 2 - 1), 0x6f6660, 'fibro'); telha(p, (L + .2, H + .05, -D), (L * .3, H + .05, -D), (L * .3, H + 1.1, -D / 2 - 1), (L + .2, H + 1.1, -D / 2 - 1), 0x6f6660, 'fibro')
    solid(p, 0, L * .55, -D, 0, -1, 3.5); solid(p, L * .55, L, -D, -1.4, -1, 3.5); solid(p, L - .1, L + .35, -.2, .4, -1, 3); solid(p, .4, 3.8, -5.4, -2.2, 3, 5.7)
def front_modern(p): L = p.L; fence(p, 0, 4.6, 1.35, 0xdfe0de, .22, 0x8d8a80); portao(p, 4.7, L, 1.35, 0xdfe0de, 2); ground_mat(p, 0, L, -5, -.15, 'concreto', 0xb3afa6, .035, 3); plan(p, 'azaleia', 1.4, -1.2, 1.2); plan(p, 'hortensia', 2.8, -1.0, 1.0); plan(p, 'ligustro', .8, -3, .42)
def front_green(p):
    L = p.L; ground_mat(p, 0, L, -4.6, -.1, 'concreto', 0xb1ada4, .04, 3); slatted(p, 0, 4.3, 1.25, BC, .35, 0xd5d6d2, 3, 2.1); gate_(p, 4.4, L, 1.2, BC, 1, -.08, .5); solid(p, 4.4, L, -.12, -.02, -1, 1.2); low_wall(p, L, L + .12, 1.1, 0xdadad6, e=5.4, z=-.1); solid(p, L, L + .12, -5.5, -.1, -1, 1.1); [plan(p, 'azaleia', x, -.9, .6) for x in (1, 2.4)]
def shelter_green(p): L, D = p.L, p.D; telha(p, (-.1, 2.75, .3), (L + .2, 2.35, .3), (L + .2, 2.35, -D), (-.1, 2.75, -D), 0x8e8074, 'fibro'); p.mat('madeira', 0xe6e4dc); pole(p, (-.1, 2.62), (L + .2, 2.24), .18, .33, .05); [p.cx(L - .14, L, -.6, 2.35, z - .07, z + .07, 0, 'b') for z in (.15, -4, -D + .2)]; [solid(p, L - .14, L, z - .07, z + .07, -1, 2.3) for z in (.15, -4, -D + .2)]
def house_blue(p):
    L, D = p.L, p.D; c = 0x9fb4cd; pl = 0xb4c3d8; H = 2.75; zf = -6.2; main_body(p, 0, L, -D, zf, H, c, [J(.8, .9, 1.5, 1.2, n=2, cq=0x3a4048, fino=1), P_(3.0, .9, pc=0xd6dade), J(5.1, .9, 1.0, 1.2, n=1, fino=1), J(6.8, .9, 1.0, 1.2, n=1, fino=1)], [J(3, 1, 1.3, 1.1, n=2, fino=1)], [J(3, 1, 1.3, 1.1, n=2, fino=1)], suj=.6)
    two_slopes(p, 0, L, -D, zf, H, 1.7, .6, 0xa67a66, wall_of=c, frente=0, edging=0xe0ddd4); W = 5.4; p.mat('reboco', pl); X = (.0, W - .28); Z = (-.3, -3.4); [p.cx(x, x + .28, -.6, 2.6, z - .14, z + .14, 0, 'bc') for x in X for z in Z]; p.mat('reboco', 0xe6e4dc); p.cx(-.1, W + .1, 2.5, 2.68, zf - .3, 0, 0, ''); four_slopes(p, 0, W, zf - .4, 0, 2.72, 1.05, .35, 0xa67a66, 'telha', 0xe6e4dc)
    with p.at(mv(W - 2.1, 0, .32)): p.mat('madeira', 0xb9cbe0); p._p([(0, 2.72, 0), (2.3, 2.72, 0), (1.15, 3.35, 0)], [(0, 0, 1)] * 3, [(0, 0), (2.3, 0), (1.15, .6)], [(0, 1, 2)]); p.mat('madeira', 0xeceae3); pole(p, (-.2, 2.66), (1.15, 3.42), .13, .05, .06); pole(p, (1.15, 3.42), (2.5, 2.66), .13, .05, .06); [telha(p, *q, 0xa67a66) for q in (((-.2, 2.7, -1.2), (-.2, 2.7, .05), (1.15, 3.46, .05), (1.15, 3.46, -1.2)), ((2.5, 2.7, .05), (2.5, 2.7, -1.2), (1.15, 3.46, -1.2), (1.15, 3.46, .05)))]
    p.mat('reboco', pl); p.cx(W, L, -.6, .5, zf + 1.5, zf + 1.62, 0, 'b'); [p.cx(x, x + .14, .5, 2.7, zf + 1.48, zf + 1.62, 0, 'b') for x in (W + 1.6, L - .14)]; telha(p, (W, 2.7, zf + 1.9), (L + .5, 2.7, zf + 1.9), (L + .5, 3.15, zf + .3), (W, 3.15, zf + .3), 0xa67a66); p.mat('concreto', 0xab9f8e); p.quad((0, .04, .4), (L, .04, .4), (L, .04, zf), (0, .04, zf))
    solid(p, 0, L, -D, zf, -1, 3); [solid(p, x, x + .28, z - .14, z + .14, -1, 2.6) for x in X for z in Z]; solid(p, W, L, zf + 1.5, zf + 1.62, -1, .5)
def front_blue_e(p): L = p.L; gate_(p, .1, 5.0, 1.25, 0xdcdcd8, 2, -.08, .3); solid(p, .1, 5.0, -.12, -.02, -1, 1.2); slatted(p, 5.1, L, 1.15, 0xdcdcd8, .3, 0xb9bfc6, 2); ground_mat(p, 0, L, -2.4, -.1, 'concreto', 0xa89a86, .035, 3); [plan(p, t, L - .5, z, s) for t, z, s in (('azaleia', -1.0, .9), ('ligustro', -3.2, .55), ('hortensia', -2.2, .9))]
def white_wine(p):
    L, D = p.L, p.D; c = 0xd9d5ca; o = 0x5e302a; H = 2.7; xb = 3.7; y = .3; p.mat('concreto', 0xa59f93); p.cx(-.05, L + .05, -1.2, y, -D, .3, 0, 'b')
    with p.at(mv(0, y, 0)):
        parede(p, 0, xb, 0, H, c, (), base=0, suj=.7); closed(p, .85, .85, 2.0, 1.35, 0x5a3026); main_body(p, 0, L, -D, -1.2, H, c, [P_(xb + .5, .95, 2.15, pc=0x5a2e26), J(xb + 1.9, .95, .5, 1.25, n=1, cq=0x2e2624, fino=1), J(xb + 2.85, .95, .5, 1.25, n=1, cq=0x2e2624, fino=1)], [J(2.6, 1, 1.4, 1.1, n=2, cq=0x5a3026, fino=1), J(8, 1, 1.4, 1.1, n=2, cq=0x5a3026, fino=1)], [J(2.6, 1, 1.4, 1.1, n=2, cq=0x5a3026, fino=1), J(8, 1, 1.4, 1.1, n=2, cq=0x5a3026, fino=1)], y0=0, suj=.7)
        p.mat('reboco', c); p.quad((xb, 0, 0), (xb, 0, -1.2), (xb, H, -1.2), (xb, H, 0)); p.quad((0, 0, -1.2), (0, 0, 0), (0, H, 0), (0, H, -1.2)); p.quad((xb, H - .06, -1.2), (L, H - .06, -1.2), (L, H - .06, 0), (xb, H - .06, 0)); p.cx(L - .16, L, 0, H, -.16, 0, 0, 'bc'); two_slopes(p, 0, L, -D, 0, H, 1.65, .65, 0x6f5a50, wall_of=o, edging=o, bf=.6); gable(p, 0, L, H, 1.65, o); p.mat('reboco', 0xe6e3da); p.cx(-.05, L + .05, H - .22, H, 0, .1, 0, 't'); eaves(p, 0, L, H, 1.65, .62, .65, 0x4f2823, .17)
    p.mat('zinco', 0x8e9395); p.tube([(6.4, 4, -2.5), (6.4, 6.2, -2.5)], .025, 5); [p.tube([(6.4 - w, h, -2.5), (6.4 + w, h, -2.5)], .012, 3) for w, h in ((.7, 6.1), (.5, 5.85))]; solid(p, 0, L, -D, -1.2, -1, 3.3); solid(p, 0, xb, -1.2, 0, -1, 3.3); solid(p, xb, L, -1.2, .3, -1, y)
def garden_tree(p):
    L = p.L; c = 0xc6c6bf; fence(p, 0, 4.6, 1.35, c, .3, 0x9a968c); portao(p, 4.7, 5.8, 1.35, c); fence(p, 5.9, L, 1.35, c, .3, 0x9a968c); ground_mat(p, 0, L, -2.9, -.15, 'concreto', 0x9b978d, .035, 3); plan(p, 'figueira', 1.4, -1.7, .23, 1); plan(p, 'ligustro', .6, -1.0, .8); plan(p, 'ligustro', L - .6, -2.0, 1.0); plan(p, 'ligustro', L + .7, .3, .62)
def side_tree(p): L = p.L; fence(p, 0, L, 1.15, 0xc6c6bf, .3, 0x9a968c); ground_mat(p, 0, L, -2.6, -.15, 'grama', 0xffffff, .05, 3); plan(p, 'ligustro', 3, -1.3, .8); plan(p, 'azaleia', 6, -1, 1.1); plan(p, 'ligustro', 10, -1.4, .7)
def walkway(cor, bands=(), tactile=(), mt='concreto'):
    def f(p):
        L = p.L; ground_mat(p, 0, L, -p.D, -.1, mt, cor, .185, 2.5); [ground_mat(p, a, b, -p.D, -.1, 'concreto', c, .19, 2.5) for a, b, c in bands]; [ground_mat(p, a, b, -z1, -z0, 'ladrilho', 0x9c5346, .2, 2.5) for a, b, z0, z1 in tactile]
    return f
P = R.put
P('galpaozinho', 'd', 51.7, 55.0, 5.9, 4.4, small_shed); P('creme 1', 'd', 55.7, 62.0, 7.6, 7, creme(1.55, 1, 3.4, 0x6f4232, 0x857a70, lambda p: antenna(p, 6.1, 2.0, 0, .4)), alt=-0.1)
P('creme 2', 'd', 63.4, 69.8, 7.5, 7, creme(1.15, 0, 3.4, 0x5c3f2c, 0x8c8278, lambda p: (split(p, 2.4, 2.25, 0), antenna(p, .5, 1.6, 0, .32))), alt=-0.1); P('azul', 'd', 71.6, 80.7, 7.3, 9, azul, alt=-0.3)
P('lilas', 'd', 81.3, 88.4, 7.4, 9, lilas, alt=-0.3); P('creme vinho', 'd', 93.1, 100.9, 7.2, 8.6, cream_wine, alt=-0.25); P('casa 498', 'd', 104.8, 114.6, 7.6, 9.4, house498, alt=-0.25); P('branca', 'd', 114.8, 122.6, 7.4, 8.6, white, alt=-0.4)
P('esquina vinho', 'd', 124.8, 132.0, 8.0, 10, corner_wine, alt=-0.15)
P('patio brita', 'd', 42.2, 51.6, 5.75, 6, yard_gravel, cola=1); P('muro velho', 'd', 55.2, 70.8, 5.75, 3, wall_old, cola=1); P('frente azul', 'd', 71.4, 80.8, 5.75, 3, front_blue, cola=1); P('cerca lilas', 'd', 80.9, 101.9, 5.75, 3, fence_lilac, cola=1); P('patio lonas', 'd', 88.6, 92.9, 6.0, 14, yard_canvases, cola=1)
P('cerca 498', 'd', 102.0, 123.6, 5.75, 3, fence498, cola=1); P('cerca esquina', 'd', 123.7, 133.6, 5.75, 3, fence_corner, cola=1)
P('predio 3', 'e', 9.8, 31.4, 7.2, 17, building3); P('fundos 3', 'e', 22.0, 31.4, 24.6, 7, backs3); P('telheiro', 'e', 5.4, 21.0, 27.8, 4.8, shelter); P('passeio 3', 'e', 9.8, 31.4, 3.7, 4, walkway3, cola=1)
P('jardim pilar', 'e', 32.0, 45.8, 4.6, 13, garden_pillar, cola=1); P('garagem rosa', 'e', 46.4, 51.0, 5.0, 6.4, garage_pink); P('telha vermelha', 'e', 34.8, 41.0, 20.6, 12, tile_red); P('casa telhas', 'e', 50.6, 63.0, 17.4, 10, house_tiles); P('patio telhas', 'e', 51.4, 64.0, 4.6, 12, yard_tiles, cola=1)
P('casa cinza', 'e', 73.6, 82.6, 12.6, 14.5, house_gray); P('patio cinza', 'e', 73.2, 82.6, 5.7, 7, yard_gray, cola=1); P('entrada', 'e', 82.8, 84.4, 5.7, 16, entrada, cola=1)
am = [J(1.2, .1, .9, 2.0, n=2, cq=0xdcdcd6, ps=0, fino=1), P_(3.0, .95, 2.1, pc=0xd9d6ca), J(5.0, .9, 1.4, 1.2, n=2, cq=0xe0ded6, fino=1)]
P('amarela', 'e', 84.8, 92.3, 9.4, 11, big_truss(0xd9c883, 0xd2c078, 0x84695c, am, lambda p: sconce(p, 4.4, 1.95, -1.5))); P('jardim amarelo', 'e', 84.5, 93.2, 5.7, 5, garden_yellow, cola=1)
P('moderna', 'e', 93.4, 101.0, 10.4, 11.5, moderna); P('frente moderna', 'e', 93.3, 101.4, 5.7, 5, front_modern, cola=1)
vd = [J(.9, .95, 1.5, 1.15, n=2, cq=0xd9d9d3, fino=1), P_(4.6, .9, 2.1, pc=0xe0e0da)]
P('verde', 'e', 102.0, 108.4, 10.2, 11, big_truss(0x86b83a, 0x86b83a, 0x7b6a5f, vd, lambda p: None)); P('abrigo verde', 'e', 108.5, 111.0, 9.9, 9, shelter_green); P('frente verde', 'e', 101.6, 111.2, 5.7, 5, front_green, cola=1)
P('casa azul', 'e', 111.9, 120.6, 7.4, 16.5, house_blue); P('frente azul e', 'e', 111.5, 121.0, 5.7, 3, front_blue_e, cola=1); P('branca vinho', 'e', 122.6, 130.8, 8.8, 13.5, white_wine); P('jardim arvore', 'e', 121.2, 132.2, 5.7, 4, garden_tree, cola=1)
P('fundo 1', 'e', 84.6, 90.6, 23.6, 4.6, simple(0xcfc6b4, 2.6, .9, 0x8b857c, 0, [J(1, 1, 1.4, 1, n=2, fino=1), P_(3.4)], mt='fibro', b=.35)); P('fundo 2', 'e', 94, 101, 22.6, 3.6, simple(0xc9c3b6, 2.6, .7, 0x6f6963, 0, [J(1, 1, 1.4, 1, n=2, fino=1), P_(4)], mt='fibro', b=.35))
P('fundo 3', 'e', 86, 98.4, 29.6, 8.6, simple(0xd2c9b8, 3.2, 1.5, 0x8a786c, 0, [J(2, 1, 1.5, 1.1, n=2, fino=1), R_(5, 3, 2.4), J(9.4, 1, 1.5, 1.1, n=2, fino=1)], [J(3, 1, 1.4, 1.1, n=2)])); P('fundo 4', 'e', 113.6, 128.4, 28.2, 11, simple(0xcdc8bb, 3.8, 1.5, 0xbab3a4, 0, [J(2, 1, 1.6, 1.1, n=2, fino=1), J(6, 1, 1.6, 1.1, n=2, fino=1), J(10.6, 1, 1.6, 1.1, n=2, fino=1)], [J(4, 1, 1.5, 1.1, n=2)], mt='fibro'))
def street2(nome, a, b, D, fn, **k):
    q = lambda v: [round(float(t), 3) for t in R.A + R.d * v[0] + R.n * v[1]]; R.obras.append(dict(nome=nome, a=q(a), b=q(b), L=math.dist(a, b), D=D, fn=fn, **k))
street2('lado esquina', (133.7, -16.6), (133.7, -5.9), 4, side_corner, cola=1); street2('lado telhas', (64.1, 4.7), (64.1, 16.6), 2, side_tiles, cola=1); street2('lado cinza', (73.1, 16.0), (73.1, 5.8), 2, side_gray, cola=1); street2('lado arvore', (132.3, 5.8), (132.3, 22), 3, side_tree, cola=1)
street2('transversal 1', (131.6, -27.6), (131.6, -21.4), 9.6, simple(0xd9cda8, 2.8, 1.4, 0xb3a080, 1, [J(.8, .95, 1.5, 1.15, n=2, fino=1), P_(3.6, pc=0x6a4a35)], [J(2, 1, 1.3, 1.1, n=2), J(6, 1, 1.3, 1.1, n=2)])); street2('transversal 2', (132.6, -35.6), (132.6, -29.8), 6.6, simple(0xc8bfae, 2.7, 1.2, 0x85786e, 1, [J(.7, .95, 1.4, 1.1, n=2, fino=1), P_(3.5, pc=0x4f5a50)], [J(2, 1, 1.3, 1.1, n=2)]))
P('passeio e1', 'e', 31.4, 64.0, 3.0, 1.6, None, cola=1); P('passeio e2', 'e', 73.2, 101.5, 3.7, 1.95, None, cola=1); P('passeio e3', 'e', 101.5, 133, 4.1, 1.55, None, cola=1); P('passeio d1', 'd', 42, 101.5, 4.6, 1.15, None, cola=1); P('passeio d2', 'd', 101.5, 134, 4.3, 1.45, None, cola=1)
WORKS = R.obras; F = {o['nome']: o for o in WORKS}
F['passeio e1']['fn'] = walkway(0x928e85, ((20, 25.6, 0xa29d92),)); F['passeio e2']['fn'] = walkway(0x969086, ((9.6, 11.4, 0x8a7a6d),), ((2.0, 9.4, .75, 1.2), (3.6, 4.0, .1, 1.9), (9.0, 9.4, .1, 1.9), (11.4, 28, .75, 1.2))); F['passeio e3']['fn'] = walkway(0x8d887e, ((0, 9.6, 0xb0ada6),), mt='ladrilho'); F['passeio d1']['fn'] = walkway(0x8f8576, ((0, 9, 0x978a7c), (34, 41, 0x9a9284))); F['passeio d2']['fn'] = walkway(0xa3a8ab)
