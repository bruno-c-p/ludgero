from district_highlights import *
from houses import tire, blocks
BG, CZ, VTV, VES, VAG = 0xcfc0a0, 0x9c9d99, 0x2f8f56, 0x2f5a48, 0xaecbbd
def nome(p, s, x, y, h, z, c, larg, g=.014):
    with near(): texto(p, s, x, y, h, z, c, larg=larg, grosso=g)
def polygon_(nome, a, b, D, W, fn, ex=None, **k):
    A, B = np.array(a, float), np.array(b, float); u = nz(B - A); v = np.array([-u[1], u[0]]); return on_ground(on_map(nome, a, b, D, lambda p: fn(p, [((np.array(q) - A) @ u, (np.array(q) - A) @ v) for q in W]), cola=1, **k))
def cica(p, x, z, s=1., v=0):
    v %= 3; s = min((.8, 1., 1.2), key=lambda q: abs(q - s))
    def f():
        p.mat('madeira', 0x5d4a38); p.tube([(0, -.2, 0), (0, .5 * s, 0)], .17 * s, 6, 0, 1); g = np.random.default_rng(v)
        for i in range(15):
            a = i * 2.4; r = 1.15 * s * float(g.uniform(.8, 1.08)); e = float(g.uniform(.5, 1.2)); C, S = math.cos(a), math.sin(a); p.mat('grama', (0x3d5a2e, 0x4a6a36, 0x33502a)[i % 3]); A = []
            for t, w in ((0, .03), (.4, .11), (.75, .09), (1, .01)): d = r * t; y = s * (.48 + .8 * e * math.sin(t * 1.9) - .5 * t * t); A.append([(C * d - S * w, y, S * d + C * w), (C * d + S * w, y - .02, S * d - C * w)])
            p.strip_of(np.array(A), [0, .3, .6, 1], [0, .2])
    p.piece(('cica7', s, v), x, 0, z, f)
def net_green(p, x0, x1, y0, y1, U=2.6):
    n, w, k = fits(x1 - x0, U)
    def f():
        p.mat('liso', 0x3f7a55); p.cx(-.035, .035, y0 - .1, y1, -.035, .035, 0, 'b'); [ruler(p, .035, U, y - .018, y + .018) for y in (y0 + .05, y1 - .03)]
        with near(): [wire_(p, x, y0 + .05, y1, .006) for x in np.linspace(0, U, 15)[1:-1]]; [ruler(p, .035, U, y - .006, y + .006) for y in np.linspace(y0 + .05, y1, 8)[1:-1]]
    [p.piece(('tvd7', y0, y1, U), x0 + i * w, 0, -.12, lambda: two_(f), thickness(k)) for i in range(n)]
def wall_park(p):
    L = p.L; blocks(p, 0, L, 2., 0x9b978c, -1.0, .3, 0, .95, .42); net_green(p, .05, L - .05, 2., 3.3); solidos(p, L, -.25, .02, 3.2); nome(p, 'ESCOLA', L * .62, .85, .55, .035, 0x77796f, 3.2, .008)
def park(p):
    m = 0x8a6440; q = 0x6b4a36; x, z = 5., -4.; ground_(p, [(0, 0), (p.L, 0), (p.L, -p.D), (0, -p.D)], 'casca', 0xb79a72, .1, 4)
    p.mat('madeira', m); [p.cx(x + i - .07, x + i + .07, -.6, 3.1, z + j - .07, z + j + .07, 0, 'b') for i in (-.8, .8) for j in (-.8, .8)]; p.cx(x - .9, x + .9, 1.3, 1.4, z - .9, z + .9); [p.cx(x - .86, x + .86, y, y + .1, z - s * .84 - .03, z - s * .84 + .03) for s in (-1, 1) for y in (1.7, 2.05)]
    two_slopes(p, x - .85, x + .85, z - .85, z + .85, 3.1, .7, .2, 0x8a5b45, 'telha', m, 1); solid(p, x - .85, x + .85, z - .85, z + .85, -.6, 1.35)
    p.mat('liso', 0xc9a13a); two_(lambda: p.quad((x + .9, 1.36, z + .35), (x + .9, 1.36, z - .35), (x + 3.2, .2, z - .35), (x + 3.2, .2, z + .35))); p.mat('madeira', q); [p.tube([(x - .85, 1.35, z + s), (x - 1.7, 0, z + s)], .04, 5) for s in (-.35, .35)]; [p.tube([(x - .85 - .85 * k, 1.35 - 1.35 * k, z - .35), (x - .85 - .85 * k, 1.35 - 1.35 * k, z + .35)], .03, 4) for k in (.2, .45, .7)]
    a, b = 10.6, -3.2; box_(p, (a, a + 2.2, b - 1.9, b, 1.7), 0xb0714f, dict(a=[dict(k='O', x=.3, y=0., w=.65, h=1.3), dict(k='O', x=1.25, y=.7, w=.6, h=.5)], d=[dict(k='O', x=.6, y=.7, w=.6, h=.5, r=1)]), 'tijolo', y0=-.6); two_slopes(p, a, a + 2.2, b - 1.9, b, 1.7, .75, .25, 0x9a6350, 'telha', 0xb0714f, 1); solid(p, a, a + 2.2, b - 1.9, b, -.6, 1.7)
    g = 8.2; p.mat('madeira', m); [p.tube([(g + s * 1.5, 0, -8.2 + o), (g + s * 1.5, 2.3, -7.5)], .06, 5) for s in (-1, 1) for o in (0, 1.4)]; p.tube([(g - 1.6, 2.3, -7.5), (g + 1.6, 2.3, -7.5)], .06, 5)
    for u in (-.7, .7): p.mat('zinco', 0x8b8e8c); [p.tube([(g + u + s, 2.3, -7.5), (g + u + s, .5, -7.5)], .013, 3) for s in (-.2, .2)]; p.mat('liso', 0x3f66a0); p.cx(g + u - .24, g + u + .24, .46, .52, -7.64, -7.36)
    plan(p, 'mata2', 2., -9., 1.)
def wall_entrance(p):
    L = p.L; t = 0xc4ab86; g0, g1 = L * .42, L * .42 + 2.4
    for a, b in ((0, g0), (g1, L)):
        muro(p, a, b, 1.9, t, 'tijolo', capa=0xb9ab90); n = max(1, round((b - a) / 1.6)); w = (b - a) / n
        for i in range(n):
            def v(): p.mat('enrolar', 0xe2e2dc, 1); qd(p, -.45, .45, .7, 1.6, .012); p.mat('liso', 0xe6e6e0); rim(p, -.5, .5, .65, 1.65, .07, .03)
            p.piece(('ven7',), a + (i + .5) * w, 0, 0, v)
    p.mat('tijolo', t); [(p.cx(x - .2, x + .2, -.6, 2.3, -.27, .06, 0, 'b'), solid(p, x - .2, x + .2, -.27, .06, -.8, 2.3)) for x in (g0 - .05, g1 + .05)]; gate2(p, g0 + .15, g1 - .15, 1.9, 0x3f7a55, 'x', -.1, 2, dd=1)
    ground_(p, [(g0, 0), (g1, 0), (g1, -2.2), (g0, -2.2)], 'ladrilho', 0xaaa498, .1, 3)
def masts(p):
    for x, k in ((.5, 0), (2.4, 1), (4.3, 2)):
        p.mat('zinco', 0xc4c7c8); p.tube([(x, -.6, 0), (x, 7, 0)], [.055, .035], 6, 0, 1); solid(p, x - .07, x + .07, -.07, .07, -1, 6); a, b, u, v = x + .05, x + 1.45, 5.8, 6.8; m, n = (a + b) / 2, (u + v) / 2
        def panel(c, q, e):
            for s in (1, -1): p.mat('liso', c); t = [(*i, s * (.009 + e)) for i in q]; p.quad(*(t if s > 0 else [t[1], t[0], t[3], t[2]]))
        r = lambda u, v: [(a, u), (b, u), (b, v), (a, v)]; los = lambda d: [(a + d, n), (m, u + d * .7), (b - d, n), (m, v - d * .7)]
        if k == 0: panel(0x2f8a4a, r(u, v), 0); panel(0xe5c23a, los(.13), .016); panel(0x2b4c96, [(m - .18, n - .18), (m + .18, n - .18), (m + .18, n + .18), (m - .18, n + .18)], .032)
        elif k == 1: panel(0xe4e4e0, r(u, v), 0); panel(0xb23a34, r(u, u + .33), .016); panel(0xb23a34, r(v - .33, v), .016); panel(0x3f8f55, los(.3), .032)
        else: panel(0xe4e4e0, r(u, v), 0)
def entrada(p):
    L, D = p.L, p.D; H = 3.5; m = L * .5; box_(p, (0, L, -D, 0, H), BG, dict(a=[dict(k='V', x=m - 1.1, y=.02, w=2.2, h=2.4, c=0xd4d6d6)] + [dict(k='c', x=x, y=1.1, w=1.7, h=1.2, c=0xd4d6d6, g=1) for x in (.7, L - 2.4)], d=[dict(k='c', x=2, y=1.1, w=1.6, h=1.2, r=1)], e=[dict(k='c', x=2, y=1.1, w=1.6, h=1.2, r=1)]), barra=(CZ, 1.)); platform(p, 0, L, -D, 0, H, 1.0, 0xdcd4c0, vig=.18, capa=0xb9b2a0, forro=1); solid(p, 0, L, -D, 0, p.low, H + ground_platform(1.))
    nome(p, 'DIVINA PROVIDÊNCIA', m, H + .22, .42, .05, 0x55585a, L * .82, .03); p.mat('reboco', 0xdcd4c0, 5); p.cx(m - 1.9, m + 1.9, 2.75, 2.95, 0, 1.3, 0, 't'); p.mat('concreto', 0xaba79c); p.cx(m - 1.7, m + 1.7, p.low, .02, 0, 1.3, 0, 'tb'); solid(p, m - 1.7, m + 1.7, 0, 1.3, p.low, .02)
    for i in range(12): y = .02 - (i + 1) * .165; p.cx(m - 1.2, m + 1.2, min(p.low, y - .8), y, 1.3 + i * .29, 1.3 + (i + 1) * .29, 0, 'tb'); solid(p, m - 1.2, m + 1.2, 1.3 + i * .29, 1.3 + (i + 1) * .29, p.low, y)
    p.mat('zinco', 0xaeb2b3); [p.tube([(m + s * 1.15, .9, 1.35), (m + s * 1.15, .9 - 12 * .165, 1.3 + 12 * .29)], .03, 5) for s in (-1, 1)]; [p.tube([(m + s * 1.15, y - .1, z), (m + s * 1.15, y + .9, z)], .025, 4) for s in (-1, 1) for z, y in ((1.35, 0), (3.0, -.98), (4.7, -1.95))]
def block5(p):
    L, D = p.L, p.D; H = 3.2; n = 9; e = L / n; f = [dict(k='c', x=e * i + .75, y=1.05, w=2.6, h=1.45, c=0xd4d6d6, g=1) for i in range(n) if i not in (2, 6)] + [dict(k='P', x=e * i + 1.5, y=.02, w=1.1, h=2.2, c=0x8f9698) for i in (2, 6)]
    box_(p, (0, L, -D, 0, H), BG, dict(a=f, d=[dict(k='c', x=3.5, y=1.1, w=1.8, h=1.2, r=1)], e=[dict(k='c', x=3.5, y=1.1, w=1.8, h=1.2, r=1)], f=[dict(k='c', x=e * i + 1, y=1.1, w=1.8, h=1.2, r=2) for i in range(n)]), barra=(CZ, 1.0)); two_slopes(p, 0, L, -D, 0, H, .95, .7, 0xc6c4ba, 'fibro', BG, 0, 0xdedbd2); solid(p, 0, L, -D, 0, p.low, H)
    p.mat('concreto', 0xaba79c); p.cx(0, L, p.low, .0, 0, 1.4, 0, 'tb'); solid(p, 0, L, 0, 1.4, p.low, .0); [air_conditioner(p, e * i + .32, 2.55, .02) for i in (1, 4, 5, 8)]; [downspout2(p, x, H - .1) for x in (.2, e * 4.5 + .4, L - .2)]
def backs(p):
    L, D = p.L, p.D; H = 3.3; J_ = lambda w, k, r: [dict(k='c', x=w * (i + .5) / k - 1., y=1.1, w=2., h=1.3, c=0xd4d6d6, g=1 if not r else 0, r=r) for i in range(k)]; box_(p, (0, L, -D, 0, H), BG, dict(a=J_(L, 3, 0), d=J_(D, 4, 1), e=J_(D, 4, 1), f=J_(L, 3, 2)), barra=(CZ, 1.)); two_slopes(p, 0, L, -D, 0, H, 1.5, .6, 0x9a9e9f, 'fibro', BG, 1, 0xdedbd2); solid(p, 0, L, -D, 0, p.low, H)
def wall_smooth(p): muro(p, 0, p.L, 1.8, 0xb3ab99, capa=0x9d978a)
def playset(p):
    V, A, R, W = 0xb2453d, 0xd2ab3a, 0x3f7a55, 0x3f66a0; x, z = 2.4, -1.8; p.mat('liso', W); [p.cx(x + a - .06, x + a + .06, -.6, 2.8, z + b - .06, z + b + .06, 0, 'b') for a in (-.7, .7) for b in (-.7, .7)]; p.mat('liso', A); p.cx(x - .75, x + .75, 1.15, 1.25, z - .75, z + .75); four_slopes(p, x - .7, x + .7, z - .7, z + .7, 2.8, .7, .2, V, 'fibro', V, calhas=0); solid(p, x - .75, x + .75, z - .75, z + .75, -.6, 1.2)
    p.mat('liso', R); two_(lambda: p.quad((x + .75, 1.2, z + .35), (x + .75, 1.2, z - .35), (x + 2.8, .2, z - .35), (x + 2.8, .2, z + .35))); g = 8.4; p.mat('liso', V); [p.tube([(g + s * 1.6, 0, z + o), (g + s * 1.6, 2.2, z)], .05, 5) for s in (-1, 1) for o in (-.7, .7)]; p.tube([(g - 1.6, 2.2, z), (g + 1.6, 2.2, z)], .05, 5)
    for u in (-.7, .7): p.mat('zinco', 0x8b8e8c); [p.tube([(g + u + s, 2.2, z), (g + u + s, .5, z)], .013, 3) for s in (-.2, .2)]; p.mat('liso', A); p.cx(g + u - .24, g + u + .24, .46, .52, z - .14, z + .14)
    for i, c in enumerate((A, W, V)): p.mat('liso', c); p.tube([(12 + i * 1.3, -.2, z + .3), (12 + i * 1.3, .55, z + .3)], .3, 8, 0, 1)
def wall_green(p):
    L = p.L; a, b = L - 31, L - 26; [muro(p, u, v, 2.2, 0xdcdbd4, capa=0xb5b3aa) for u, v in ((0, a), (b, L))]; p.mat('reboco', 0xdcdbd4, 5); [p.cx(x - .16, x + .16, -.6, 2.45, -.22, .05, 0, 'b') for x in (a, b)]; gate2(p, a + .14, b - .14, 2.2, VTV, 'c', -.08, 2, dd=1)
def trees(p, L_): [plan(p, t, x, z, s, 1) for t, x, z, s in L_]
def lawn_(p, Q, xs):
    ground_(p, Q, 'grama', 0x7f9a4c, .2, 2); L = p.L; muro(p, 0, L, 1.15, 0xa3a4a0, 'concreto', .2, capa=0x8f908b, y0=-.8)
    X = cuts(p, L)
    with near(): p.mat('concreto', 0x878883); [p.strip_of(np.array([[(x, y - .012, .012), (x, y + .012, .012)] for x in X]), X, [0, .02]) for y in (.2, .4, .6, .8, 1.)]
    [cica(p, x, z, (1., 1.2, .8)[i % 3], i) for i, (x, z) in enumerate(xs)]
def christ(p):
    with p.at(mv(p.L / 2, 0, -p.D / 2)): christ_(p)
def christ_(p):
    b = 0xe6e5df; vm = 0xb0372f; pl = 0xcfa684; p.mat('reboco', b, 5); p.cx(-.75, .75, p.low, .15, -.75, .75, 0, 'b'); p.cx(-.5, .5, .15, 1.25, -.5, .5, 0, 'b'); p.cx(-.6, .6, 1.25, 1.38, -.6, .6, 0, ''); solid(p, -.75, .75, -.75, .75, p.low, .15); solid(p, -.55, .55, -.55, .55, 0, 3.2)
    y = 1.38; p.mat('liso', b); p.tube([(0, y, 0), (0, y + .5, 0), (0, y + 1.05, 0), (0, y + 1.5, 0), (0, y + 1.62, 0)], [.33, .27, .22, .26, .09], 12, 0, 1)
    for s in (-1, 1): p.mat('liso', b); p.tube([(s * .16, y + 1.45, 0), (s * .55, y + 1.42, .03), (s * .88, y + 1.44, .1)], [.12, .11, .14], 8, 0, 1); p.mat('liso', pl); p.tube([(s * .86, y + 1.44, .1), (s * 1.06, y + 1.47, .14)], [.055, .035], 6, 0, 1)
    p.mat('liso', vm); p.tube([(-.2, y + 1.56, .05), (-.02, y + 1.2, .22), (.16, y + .8, .23), (.24, y + .25, .2)], [.1, .1, .11, .13], 7, 0, 1); p.tube([(.2, y + 1.55, -.05), (.17, y + .9, -.16), (.1, y + .12, -.2)], [.12, .17, .2], 8, 0, 1); p.tube([(-.2, y + 1.55, -.05), (-.17, y + .9, -.16), (-.1, y + .12, -.2)], [.12, .17, .2], 8, 0, 1)
    import houses; houses.ball(p, 0, y + 1.78, .02, .15, pl, 'liso', 10); houses.ball(p, 0, y + 1.82, -.05, .17, 0x5a3b28, 'liso', 10); p.mat('liso', 0x5a3b28); p.tube([(0, y + 1.7, .12), (0, y + 1.6, .1)], [.08, .03], 6, 0, 1)
def yard_cica(p, Q, xs):
    ground_(p, Q, 'ladrilho', 0xa19c92, .22, 2); [cica(p, x, z, (1.2, 1.)[i % 2], i) for i, (x, z) in enumerate(xs)]; [tire(p, x + 1.45, .1, z + .1, 0x3f8f4c) for x, z in xs[::2]]
def chapel(p):
    L, D = p.L, p.D; H = 4.1; b = 0xe7e5de; m = L / 2; md = 0x6f4a33; box_(p, (0, L, -D, 0, H), b, dict(a=[dict(k='P', x=m - .85, y=.02, w=1.7, h=2.15, c=md)], d=[dict(k='b', x=x, y=1.3, w=1., h=1.4, c=0xb4b8b9, r=1) for x in (1.6, D - 2.6)], e=[dict(k='b', x=x, y=1.3, w=1., h=1.4, c=0xb4b8b9, r=1) for x in (1.6, D - 2.6)], f=[]), suj=.5); four_slopes(p, 0, L, -D, 0, H + .16, 2.2, .55, 0xd8d6cc, 'fibro', calhas=0, forro=0xdedbd2); solid(p, 0, L, -D, 0, p.low, H)
    p.mat('liso', 0xe9e8e3); p.cx(m - .06, m + .06, H + 2.1, H + 3.5, -D / 2 - .06, -D / 2 + .06, 0, 'b'); p.cx(m - .42, m + .42, H + 2.85, H + 2.97, -D / 2 - .06, -D / 2 + .06, 0)
    T = np.linspace(0, math.pi, 11)
    for x in (1.35, L - 1.35):
        p.mat('tijovidro', 0x5f7f9a); p._p([(x, 2.2, .02)] + [(x + .5 * math.cos(t), 2.2 + .5 * math.sin(t), .02) for t in T], [(0, 0, 1)] * 12, [(0, 0)] * 12, [(0, i, i + 1) for i in range(1, 11)]); qd(p, x - .5, x + .5, 1.1, 2.2, .02); p.mat('reboco', 0xb9bcbd, 5); p.strip_of(np.array([[(x - q * math.cos(t), 2.2 + q * math.sin(t), .035) for q in (.5, .62)] for t in T]), T * .5, [0, .12]); [qd(p, x + s * .56 - .06, x + s * .56 + .06, 1.05, 2.2, .035) for s in (-1, 1)]; p.cx(x - .68, x + .68, .96, 1.07, 0, .09, 0, 't'); p.mat('liso', 0xe6e5df); qd(p, x - .02, x + .02, 1.1, 2.68, .03); qd(p, x - .5, x + .5, 1.6, 1.64, .03)
    def f(q, c, z): p.mat('liso', c); p._p([(m + a, y, z) for a, y in q], [(0, 0, 1)] * len(q), q, [(0, i, i + 1) for i in range(1, len(q) - 1)])
    ar = lambda x, y, r, n=14: [(x + r * math.cos(t), y + r * math.sin(t)) for t in np.linspace(0, 2 * math.pi, n + 1)[:-1]]
    f([(-1.25, 2.35), (1.25, 2.35), (1.25, 3.4), (.95, 3.78), (.4, 3.95), (-.4, 3.95), (-.95, 3.78), (-1.25, 3.4)], 0x8fb4d6, .02); f(ar(0, 3.55, .34), 0xe5cf7a, .036); f([(-.75, 2.37), (.75, 2.37), (.5, 3.0), (.24, 3.6), (.0, 3.76), (-.24, 3.6), (-.5, 3.0)], 0x2f5f9f, .052); f([(-.26, 2.37), (.26, 2.37), (.2, 3.1), (.1, 3.34), (-.1, 3.34), (-.2, 3.1)], 0xe6e4dc, .068); f(ar(0, 3.5, .15, 10), 0xd9b295, .068); f([(-.13, 2.98), (.13, 2.98), (.05, 3.22), (-.05, 3.22)], 0xd9b295, .084)
    p.mat('concreto', 0xb5b1a6); [p.cx(m - 1.5 - i * .3, m + 1.5 + i * .3, p.low, .0 - i * .16, 0, .7 + i * .32, 0, 'tb') for i in range(3)]; solid(p, m - 1.5, m + 1.5, 0, .7, p.low, 0)
def churchyard(p): ground_(p, [(0, 0), (p.L, 0), (p.L, -4.5), (0, -4.5)], 'ladrilho', 0xa19c92, .1, 4); [cica(p, x, -1.2, 1., i) for i, x in enumerate((1.4, p.L - 1.4))]; ground_(p, [(0, -4.5), (p.L, -4.5), (p.L, -9.), (0, -9.)], 'grama', 0x7f9a4c, .1, 4)
def bar(p, l, c):
    W, D = c['w'], c['d']; H = 3.0; e = 0x4a4d50; J_ = [dict(k='c', x=2 + i * 4, y=1.2, w=1.4, h=1., r=1) for i in range(2)]; box_(p, (0, W, -D, 0, H), e, dict(a=[dict(k='O', x=.6, y=.02, w=3.6, h=2.5, rc=0x35373a), dict(k='c', x=5.0, y=1., w=2.4, h=1.3, c=0xb4b8b9, g=1), ]), faces='a'); box_(p, (0, W, -D, 0, H), 0xb9b4a6, dict(d=J_, e=J_, f=J_[:1]), faces='def'); platform(p, 0, W, -D, 0, H, 1., e, capa=0x7f8385, forro=0); solid(p, 0, W, -D, 0, p.low, H + ground_platform(1.))
    p.mat('enrolar', 0x9aa0a2, 1, 3.6, .4); qd(p, .6, 4.2, 2.2, 2.52, -.03); p.mat('madeira', 0x7d5b41); p.cx(.9, 3.9, .02, 1.05, -.16, -.04, 0, 'b'); p.mat('liso', 0x2a4f9c); p.cx(.35, W - .35, 2.85, 3.75, 0, .14, 0, 't'); nome(p, 'MM BAR E LANCHES', W / 2, 3.1, .42, .145, 0xe3bd35, W - 1.7); p.mat('liso', 0x26282a); p.cx(.3, W - .3, 2.8, 2.86, 0, .16, 0, 't')
def hall_com(p, l, c):
    L, D = c['w'], c['d']; H = 3.0; F = 7.4; n = 6; e = L / n; B_ = lambda w, k, y, r: [dict(k='b', x=w * (i + (q + .5) / 2) / k - .62, y=y, w=1.1, h=.6, c=0xc9cccc, r=r) for i in range(k) for q in (0, 1)]
    f = [v for i, v in enumerate(B_(L, n, 2.05, 0)) if i not in (4, 5)] + [dict(k='A', x=e * 2 + e / 2 - 1., y=.02, w=2., h=2.3, c=0x3f6f5a)]
    box_(p, (0, L, -F, 0, H), VAG, dict(a=f, d=B_(F, 1, 2.05, 1), e=B_(F, 1, 2.05, 1)), faces='ade', barra=(VES, .8)); two_slopes(p, 0, L, -F, 0, H, 1.05, .6, 0x857c74, 'fibro', VAG, 0, 0xdedbd2); solid(p, 0, L, -F, 0, p.low, H)
    p.mat('reboco', VES, 5); [p.cx(x - .18, x + .18, p.low, H - .02, 0, .2, 0, 'tb') for x in [min(max(e * i, .18), L - .18) for i in range(n + 1)]]; p.cx(0, L, H - .28, H - .04, 0, .09, 0, 't')
    p.mat('concreto', 0xa9a59b); m = e * 2.5; [p.cx(m - 1.4 - i * .3, m + 1.4 + i * .3, p.low, -i * .16, .0, .8 + i * .32, 0, 'tb') for i in range(3)]; solid(p, m - 1.4, m + 1.4, 0, .8, p.low, 0)
    with p.lado('d', 0, L, -D, -F): W = D - F; nave(p, W, L, 3.7, 1.7, VAG, 'reboco', vs=dict(d=[], e=[], a=awnings(W, 5, (2.4,), 1.4, .7), f=awnings(W, 5, (2.4,), 1.4, .7)), pil=(VES, 5., .36), ceiling=0x8f8982, edging=0xb9b7af, b=.4, n=10)
def shelter_field(p):
    L, D = p.L, p.D; b = 0xdfded8; h = 2.3
    with p.lado('e', 0, L, -D, 0): par(p, D, p.low, h, b)
    p.mat('reboco', b, 5); p.cx(L - .15, L, p.low, h, -D, 0, 0, 'tb'); p.cx(0, L, p.low, h, -D, -D + .14, 0, 'tb'); solid(p, L - .15, L, -D, 0, p.low, h); solid(p, 0, L, -D, -D + .14, p.low, h); n = 5
    for z in np.linspace(-.12, -D + .2, n): p.mat('madeira', 0x6b5644); p.cx(.05, .19, p.low, h + .55, z - .07, z + .07, 0, 'bt'); solid(p, .05, .19, z - .07, z + .07, p.low, h)
    half(p, 0, L, -D, 0, h, .6, .35, 0xa9aba7, 'fibro', b, 2, 0)
    with near(): p.mat('fibro', 0x85847e); p.quad((-.3, h + .5, -D - .3), (L + .3, h - .1, -D - .3), (L + .3, h - .1, .3), (-.3, h + .5, .3))
    p.mat('casca', 0xa8855f); p.cx(0, L - .15, p.low, .03, -D + .14, 0, 0, 'b'); solid(p, 0, L, -D, 0, p.low, .03); p.mat('madeira', 0x7d5b41); p.cx(L - .65, L - .25, .42, .48, -D + .8, -.8); [p.cx(L - .6, L - .3, .03, .42, z - .06, z + .06, 0, 'b') for z in np.linspace(-D + 1.2, -1.2, 4)]
def terra(p): ground_(p, [(0, 0), (p.L, 0), (p.L, -p.D), (0, -p.D)], 'casca', 0xb08c66, .08, 4)
def network_tall(p, L, h=6., z=0):
    U = 4.; n, w, k = fits(L, U)
    def f():
        p.mat('liso', 0x2e3134); p.cx(-.06, .06, -.6, h + .1, -.06, .06, 0, 'b'); p.mat('liso', 0x6f7a74); [ruler(p, .06, U, y - .015, y + .015) for y in (.1, h)]
        with near(): [wire_(p, x, .1, h, .007) for x in np.linspace(0, U, 15)[1:-1]]; [ruler(p, .06, U, y - .007, y + .007) for y in np.linspace(.1, h, 22)[1:-1]]
    [p.piece(('rede7', h), i * w, 0, z, lambda: two_(f), thickness(k)) for i in range(n)]; p.mat('liso', 0x2e3134); p.cx(L - .06, L + .06, -.6, h + .1, z - .06, z + .06, 0, 'b'); solidos(p, L, z - .05, z + .05, h)
def field(p):
    L, D = p.L, p.D; ground_(p, [(0, 0), (L, 0), (L, -D), (0, -D)], 'grama', 0x86964f, .08, 4); x0, x1, z0, z1 = 2.2, L - 2.2, -D + 1.8, -1.8; zc = (z0 + z1) / 2; cal = 0xdedfd6; R = lambda a, b, c, d, m='liso', k=cal, y=.125: ground_(p, [(a, d), (b, d), (b, c), (a, c)], m, k, y, 4)
    [R(a, b, zc - 2.8, zc + 2.8, 'casca', 0xb79468, .1) for a, b in ((x0 + .1, x0 + 4.2), (x1 - 4.2, x1 - .1))]; R(L / 2 - 2.2, L / 2 + 2.2, zc - 2, zc + 2, 'casca', 0xb79468, .1); [R(x0, x1, z - .05, z + .05) for z in (z0, z1)]; [R(x - .05, x + .05, z0, z1) for x in (x0, L / 2, x1)]
    with near(): p.mat('liso', cal); t = np.linspace(0, 2 * math.pi, 25); p.strip_of(np.array([[(L / 2 + r * math.cos(a), .13, zc - r * math.sin(a)) for r in (2.55, 2.45)] for a in t[::-1]]), t, [0, .1])
    for x, s in ((x0, 1), (x1, -1)):
        def g():
            p.mat('liso', 0xe6e6e2); [p.tube([(0, -.3, z), (0, 2.1, z)], .05, 6, 0, 1) for z in (-2, 2)]; p.tube([(0, 2.1, -2.05), (0, 2.1, 2.05)], .05, 6, 0, 1); p.mat('zinco', 0xc9cbc8); [p.tube([(0, 2.1, z), (-1.1, 0, z)], .025, 4) for z in (-2, 2)]
            with near(): p.mat('liso', 0xd3d5d1); [p.tube([(0, 2.1, z), (-1.1, .05, z)], .008, 3) for z in np.linspace(-2, 2, 15)[1:-1]]; [p.tube([(-1.1 * (1 - y / 2.1), y, -2), (-1.1 * (1 - y / 2.1), y, 2)], .008, 3) for y in np.linspace(.1, 2, 8)]
        p.piece(('trave7',), x, .05, zc, g, mv(0, 0, 0, 0 if s > 0 else math.pi)); [solid(p, x - .06, x + .06, zc + q - .06, zc + q + .06, -1, 2.1) for q in (-2, 2)]
    network_tall(p, L, z=-.15)
    with p.at(mv(0, 0, -D + .15)): network_tall(p, L)
    with p.at(mv(.15, 0, -D + .2, -math.pi / 2)): network_tall(p, D - .4)
    with p.at(mv(L - .15, 0, -D + .2, -math.pi / 2)): network_tall(p, D - 3.4)
