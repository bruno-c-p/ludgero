from district_pieces import *
from district_highlights import on_map, on_ground, nave
from houses import ground_mat, plan, solid, four_slopes, two_slopes, slab
PT, CC, GX = 0x23262a, 0xb4b7b8, 0x3a3d40
def nome(p, s, x, y, h, z, c, larg):
    with near(): texto(p, s, x, y, h, z, c, larg=larg, grosso=.012)
def sheet(p, x0, x1, y0, y1, z, c, direction=1, passo=0): q = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]; p.mat('enrolar', c, passo, x1 - x0, y1 - y0); p.quad(*[(*t, z) for t in q], [(t[1], t[0]) if direction else t for t in q])
def skin(p, x0, x1, y0, y1, n, m=1, c=PT, z=.03, sd=138.5):
    p.mat('vidro', 0xffffff, sd, x1 - x0, y1 - y0); p.quad((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)); p.mat('alu', c); rim(p, x0, x1, y0, y1, .07, z + .04)
    with near(): [qd(p, x - .03, x + .03, y0 + .07, y1 - .07, z + .035) for x in np.linspace(x0, x1, n + 1)[1:-1]]; [qd(p, x0 + .07, x1 - .07, y - .03, y + .03, z + .033) for y in np.linspace(y0, y1, m + 1)[1:-1]]
def jan(L, n, y, w, h, k='c', c=0xd4d6d6, r=1, x0=0): return [dict(k=k, x=x0 + (i + .5) * L / n - w / 2, y=y, w=w, h=h, c=c, r=r) for i in range(n)]
def planter(p, x, y, z, w=1.2, flower=0xb4524e):
    p.mat('reboco', 0x8a5b45, 3); p.cx(x - w / 2, x + w / 2, y, y + .24, z - .12, z + .12, 0)
    with p.at(mv(x, y + .2, z)): [bush(p, q, 0, .6, flower if i % 2 else None, i) for i, q in enumerate((-w * .28, w * .28))]
def balcony_c(p, x0, x1, y, f, r=.8, c=0xc9cac6, g=PT, e=.5, tall=.95):
    A = [(x0, 0)] + [(x0 + r - r * math.cos(t), f - r + r * math.sin(t)) for t in np.linspace(0, math.pi / 2, 6)] + [(x1 - r + r * math.sin(t), f - r + r * math.cos(t)) for t in np.linspace(0, math.pi / 2, 6)] + [(x1, 0)]; V = np.concatenate([[0], np.cumsum([math.dist(a, b) for a, b in zip(A, A[1:])])]); n = len(A); F = [(0, i + 1, i) for i in range(1, n - 1)]
    p.mat('reboco', c, 5); p.strip_of(np.array([[(x, y - e, z), (x, y, z)] for x, z in A]), V, [0, e]); P = lambda q: [(x, q, z) for x, z in A]
    with near(): p.mat('ladrilho', 0xa79f90); p._p(P(y), [(0, 1, 0)] * n, A, [t[::-1] for t in F])
    p.mat('caiado', 0xc9c8c2); p._p(P(y - e), [(0, -1, 0)] * n, A, F); p.mat('liso', g)
    for h in (.08, tall):
        for a, b in zip(A[1:-1], A[2:]):
            if math.dist(a, b) > .05: p.tube([(a[0], y + h, a[1] - .05), (b[0], y + h, b[1] - .05)], .028 if h > .5 else .016, 4)
    railing2(p, x0 + r, x1 - r, y + .05, y + tall, g, 'v', f - .05, 2., 1)
    with near(), two(): [wire_(p, x, y + .05, y + tall, .013, z - .05) for x, z in A[1:6] + A[8:-1]]
    solid(p, x0, x1, 0, f, y - e, y); solid(p, x0 + r * .5, x1 - r * .5, f - .1, f, y, y + tall)
def olive(p):
    L, D = p.L, p.D; c = 0xb7b9b7; h1, h2, H = 3.75, 6.95, 10.1; az = 0x2f4260; w = L / 6; m = L / 2
    G = lambda a: [dict(k='W', x=a + i * w + .35, y=.05, w=w - .7, h=2.65, c=0xc9cccc, rc=0xc9aaa0) for i in range(6)]; U = [dict(k=k, x=x, y=y + (.05 if k == 'X' else 1.), w=1.6 if k == 'X' else 1.4, h=2.15 if k == 'X' else 1.2, c=0xd4d6d6) for y in (h1, h2) for x, k in ((1.6, 'X'), (4.6, 'c'), (7.4, 'X'), (10.4, 'c'), (m + 3.2, 'c'), (m + 6., 'X'), (m + 9.0, 'c'), (m + 11.8, 'X'))]
    lat = lambda n, r=1: [v for y in (h1 + 1, h2 + 1) for v in jan(D, n, y, 1.4, 1.2, r=r)]
    box_(p, (0, L, -D, 0, h1), 0xc7a69c, dict(a=G(0), e=[dict(k='W', x=x, y=.05, w=4.6, h=2.65, c=0xc9cccc, rc=0xc9aaa0) for x in (.9, 7.4)]), 'pastilha'); box_(p, (0, L, -D, 0, H), c, dict(a=U, d=lat(3), e=lat(3), f=[v for y in (h1 + 1, h2 + 1) for v in jan(L, 6, y, 1.4, 1.2, r=2)]), y0=h1)
    for a, b in ((.0, m - 1.5), (m + 1.5, L)):
        for y in (h1, h2): balcony_c(p, a, b, y, 1.05, .8, 0xc3c4c0, e=.55 if y == h1 else .3); [planter(p, a + (b - a) * k, y + .5, 1.17) for k in (.22, .5, .78)]
    p.mat('pastilha', az); p.cx(m - 1.5, m + 1.5, 3.2, H + 1.7, 0, .62, 0, 't'); p.cx(m - 1.5, m + 1.5, H, H + 1.7, -.3, .0, 0, 'fb'); [(p.mat('vidro', 0xffffff, 41.5, 1.2, 1.4), qd(p, m - .6, m + .6, y + .8, y + 2.2, .64), p.mat('alu', 0xd4d6d6), rim(p, m - .6, m + .6, y + .8, y + 2.2, .06, .67)) for y in (h1, h2)]
    with near(): p.mat('pastilha', 0xc7a69c); p.cx(m - 1.5, m - 1.1, 0, 3.2, .0, .5, 0, 'tbc'); p.cx(m + 1.1, m + 1.5, 0, 3.2, 0, .5, 0, 'tbc')
    for a, b in ((0, m - 1.5), (m + 1.5, L)):
        X = np.linspace(a, b, 11); Y = [H + .45 + 1.0 * math.sin(math.pi * (x - a) / (b - a)) for x in X]
        for z, inverse, k in ((.02, 0, c), (-.18, 1, 0xa5a7a5)): p.mat('reboco', k, 5); p.strip_of(np.array([[(x, H - .1, z), (x, y, z)] for x, y in zip(X, Y)]), X, [0, 1], inverse=inverse)
        p.mat('reboco', az, 5); p.strip_of(np.array([[(x, y, .06), (x, y + .02, -.2)] for x, y in zip(X, Y)]), X, [0, .3]); p.strip_of(np.array([[(x, y - .16, .06), (x, y + .01, .06)] for x, y in zip(X, Y)]), X, [0, .17])
    four_slopes(p, .1, L - .1, -D + .1, -.35, H + .16, 2., .0, 0xa8765e, calhas=0, forro=0xc9cac6)
    p.mat('liso', 0xe6e5e0); p.cx(1.0, 10.1, 3.12, 3.82, 1.0, 1.14, 0, 't'); p.cx(m + 2.6, m + 8.2, 3.12, 3.82, 1.0, 1.14, 0, 't'); nome(p, 'Oliveira', 2.85, 3.3, .38, 1.14, 0x1d1f21, 2.9); nome(p, 'Móveis & Estofados', 7.2, 3.32, .3, 1.14, 0x2f6b45, 5.2); nome(p, 'ODONTOLOGIA', m + 5.4, 3.33, .28, 1.14, 0x2f6b45, 4.4)
    solid(p, 0, L, -D, 0, -1.2, H)
def olive_floor(p): ground_mat(p, 0, p.L, -p.D, 0, 'ladrilho', 0xcdcbc4, .05, 3)
def parkings(p):
    L = p.L; ground_mat(p, .2, L, -11, 0, 'ladrilho', 0x99958c, .15, 4); p.mat('liso', 0xd9d8d0); [ground_mat(p, x - .05, x + .05, -9.6, -4.6, 'liso', 0xd2d1c9, .165, 5) for x in np.linspace(1.4, L - .6, 4)]
def odonto(p):
    L, D = p.L, p.D; c = 0xc4c6c5; h1, H = 3.4, 6.9; rp = 0x85888a; vm = 0xa8332e; F = [dict(k='W', x=.7, y=.05, w=4.4, h=2.7, c=GX), dict(k='W', ramo=3, x=7.2, y=.05, w=5.2, h=2.45, c=GX)]
    U = [dict(k=k, x=x, y=h1 + .1, w=2.0, h=2.2, c=GX) for x, k in ((1.2, 'X'), (4.6, 'X'), (9.6, 'X'), (12.4, 'X'))]; J_ = lambda n: [v for y in (1.2, h1 + 1.2) for v in jan(D, n, y, 1.4, 1.1)]
    box_(p, (0, L, -D, 0, H), c, dict(a=F + U, d=J_(4), e=J_(4), f=jan(L, 4, h1 + 1.2, 1.4, 1.1, r=2)), suj=.6); solid(p, 0, L, -D, 0, -1.2, H + .3)
    sheet(p, 7.0 + .0, 9.0, h1 + .1, H, .05, rp); sheet(p, 13.2, L, .02, h1, .05, rp); sheet(p, 5.4, 6.7, .02, h1, .05, rp)
    p.mat('liso', vm); p.cx(6.75, 7.1, 0, 3.15, 0, .42, 0, 'tb'); p.cx(12.5, 12.85, 0, 3.15, 0, .42, 0, 'tb'); p.cx(6.75, 12.85, 2.6, 3.15, 0, .42, 0, 't')
    p.mat('reboco', 0xd6d7d4, 5); p.cx(0, L, h1 - .22, h1 + .1, 0, 1.3, 0, 't'); solid(p, 0, L, 0, 1.3, h1 - .2, h1 + .1); railing2(p, .05, L - .05, h1 + .15, h1 + 1.1, 0xb9bcbd, 'w', 1.22, 1.9, 1); solid(p, 0, L, 1.18, 1.26, h1, h1 + 1.1); [planter(p, x, h1 + .1, 1.02, 1.6, None) for x in (2.2, 5.6, 9, 12.6)]
    p.mat('reboco', 0xd6d7d4, 5); p.cx(-.0, L + .0, H, H + .22, -D, .7, 0, ''); platform(p, 0, L, -D, -.02, H + .2, .8, c, capa=0x8f9294, forro=0)
    p.mat('liso', 0xe6e5e0); p.cx(7.3, 12.3, 2.66, 3.08, .42, .47, 0, 't'); nome(p, 'Odonto', 8.55, 2.77, .24, .47, 0x1d1f21, 1.8); nome(p, 'Excellence', 10.95, 2.77, .24, .47, vm, 2.4)
def odonto_yard(p):
    L = p.L; ground_mat(p, 0, L, -2.6, 0, 'ladrilho', 0x96928a, .15, 4); [ground_mat(p, x - .06, x + .06, -2.5, -.1, 'liso', 0xcfae3f, .165, 4) for x in np.linspace(.6, 14.6, 5)]; gate2(p, L - .95, L - .05, 2.2, 0x55595c, 'v', -2.7, 1)
def biovita(p, l, c):
    W, D = c['w'], c['d']; H = 5.6; g = 0xb0b3b3; box_(p, (0, W, -D, 0, H), g, dict(a=[], d=jan(D, 5, 1.4, 1.6, 1.1), e=jan(D, 5, 1.4, 1.6, 1.1), f=jan(W, 2, 1.4, 1.6, 1.1, r=2)), suj=.5); platform(p, 0, W, -D, 0, H, .9, g, capa=0x7f8385, forro=0); solid(p, 0, W, -D, 0, -1.2, H + ground_platform(.9))
    skin(p, .8, W - 2.7, .55, 3.7, 5, 2); skin(p, W - 2.5, W - .7, .02, 3.7, 2, 1, sd=235.5); p.mat('reboco', 0x8b8f91, 5); p.cx(.5, .8, 0, 6.5, 0, .35, 0, 'tb'); p.cx(W - .7, W - .4, 0, 6.5, 0, .35, 0, 'tb'); p.cx(.5, W - .4, 3.7, 3.95, 0, .9, 0, 't')
    p.mat('liso', 0xe8e7e3); p.cx(1.2, W - 1.1, 4.3, 5.9, 0, .14, 0, 't'); m = W / 2; nome(p, 'Biovita', m, 5.05, .62, .14, 0xb2332f, 3.9); nome(p, 'LABORATÓRIO', m, 4.55, .28, .14, 0x6d7173, 4.0)
    p.mat('reboco', 0x8b8f91, 3); p.cx(.8, W - 2.7, -.6, .5, 0, .75, 0, 'tb'); solid(p, .8, W - 2.7, 0, .75, -1, .5)
    with p.at(mv(0, .46, 0)): [bush(p, x, .4, .8, None, i) for i, x in enumerate(np.linspace(1.3, W - 3.3, 7))]
def rancho(p, l, c):
    W, D = c['w'], c['d']; H = 3.0; k = 0x8d8880; J_ = lambda n: [dict(k='O', x=(i + .5) * D / n - .6, y=1.3, w=1.2, h=1., rc=0x6b6660) for i in range(n)]; box_(p, (0, W, -D, 0, H), k, dict(a=[dict(k='O', x=W / 2 + .9, y=1.35, w=1.1, h=1., rc=0x6b6660)], d=J_(3), e=J_(3)), 'tabua', suj=1.5); two_slopes(p, 0, W, -D, 0, H, 2., .8, 0x86614f, 'telha', k, 1, 0x5b5148); solid(p, 0, W, -D, 0, -1.2, H)
    for z in (0, -D): q = [(0, H, z), (W, H, z), (W / 2, H + 1.95, z)]; s = 1 if not z else -1; p.mat('enrolar', esc(k, .94), 1); p._p([(a, b, z + .015 * s) for a, b, z in q], [(0, 0, s)] * 3, [(b, a) for a, b, _ in q], [(0, 1, 2) if s > 0 else (0, 2, 1)])
    x0, x1 = W / 2 - 2.7, W / 2 + .3; sheet(p, x0, x1, .02, 2.6, .05, 0x77716a, 1, 1); p.mat('madeira', 0x625a50); rim(p, x0, x1, .02, 2.6, .12, .08); qd(p, (x0 + x1) / 2 - .05, (x0 + x1) / 2 + .05, .1, 2.5, .08); [qd(p, x0 + .1, x1 - .1, y, y + .12, .075) for y in (.5, 1.9)]; [p.cx(x - .09, x + .09, -.9, H, -.02, .09, 0, 'tb') for x in (.1, W - .1)]
def sign_tourism(p):
    L = p.L; r = np.random.default_rng(5); ground_mat(p, 0, L, -p.D, 0, 'grama', 0x8b9a5e, .1, 5); [grass(p, float(x), -float(z), 1.2, i) for i, (x, z) in enumerate(zip(r.uniform(.5, L - .5, 34), r.uniform(.3, 7, 34)))]
    x = 9.; p.mat('zinco', 0x9a9d9e); [p.tube([(x + a, -.5, -.7), (x + a, 3.1, -.7)], .045, 6) for a in (-1.2, 1.2)]; p.mat('liso', 0x5b3a2a); p.cx(x - 1.7, x + 1.7, 1.75, 3.15, -.64, -.6, 0); p.mat('liso', 0xdddcd4); rim(p, x - 1.66, x + 1.66, 1.79, 3.11, .035, -.59); qd(p, x - 1.6, x + 1.6, 2.44, 2.46, -.59)
    for t, y, h, w in (('Rota Caminhos e Sabores', 2.68, .2, 2.9), ('Restaurante Pesca e Lazer', 2.18, .17, 2.8), ('Beira Rio  1,3 km', 1.9, .17, 2.0)): nome(p, t, x, y, h, -.595, 0xe6e5df, w)
    solid(p, x - 1.3, x + 1.3, -.75, -.6, -.5, 3.1)
def merge(p, w, y0, y1, c, z=.012):
    with near(): p.mat('concreto', c); [qd(p, 0, w, y - .012, y + .012, z) for y in np.arange(y0, y1, .4)]
def shed_blue(p):
    L, D = p.L, p.D; H = 6.6; g = 0xa3a5a3; az = 0x34588a; B_ = lambda n, w, r=1: jan(w, n, 4.6, 2.4, .9, 'b', 0xb4b8b9, r)
    for q in 'adef':
        with p.lado(q): w = L if q in 'af' else D; par(p, w, p.low, H, g, [] if q == 'a' else B_(4, w, 1 if q != 'f' else 2), 'concreto'); merge(p, w, .2, H, 0x8b8d8b)
    two_slopes(p, .1, L - .1, -D + .1, -.1, H, 1.3, .1, 0xc2c7c9, 'fibro', g, 1, az); solid(p, 0, L, -D, 0, -1.2, H)
    for q, w in (('a', L), ('d', D), ('e', D)):
        with p.lado(q): sheet(p, -.14, w + .14, H - .5, H + 1.4, .14, az); p.mat('liso', esc(az, .8)); p.cx(-.12, w + .12, H - .56, H - .46, 0, .16, 0, 't'); q == 'a' or (p.mat('liso', esc(az, .7)), p.quad((w + .12, H - .5, .1), (-.12, H - .5, .1), (-.12, H + 1.4, .1), (w + .12, H + 1.4, .1)))
    p.mat('liso', esc(az, .7)); p.quad((L + .12, H - .5, .1), (-.12, H - .5, .1), (-.12, H + 1.4, .1), (L + .12, H + 1.4, .1))
    m = L / 2; sheet(p, m - 3, m + 3, .02, 4.6, .06, 0x3f669b); p.mat('liso', esc(az, .85)); rim(p, m - 3, m + 3, .02, 4.6, .12, .1); qd(p, m - .05, m + .05, .1, 4.5, .1); p.mat('liso', az); p.cx(m - 4.2, m + 4.2, 4.9, 5.15, 0, 2.2, 0, 't')
    with p.at(mv(2.2, 0, 0)): p.mat('liso', 0x3f669b); qd(p, 0, .95, .02, 2.15, .04)
    [frame(p, dict(k='c', x=x, y=1.3, w=1.8, h=1.2, r=1)) for x in (3.9, L - 5)]
def post_transformer(p):
    p.mat('concreto', 0xb3aea3); p.tube([(0, -.6, 0), (0, 9.5, 0)], [.17, .1], 6, 0, 1); p.mat('madeira', 0x6b5a48); p.cx(-.95, .95, 9.0, 9.12, .08, .18); p.mat('zinco', 0x8f9596); p.tube([(0, 6.6, .42), (0, 7.6, .42)], .3, 10, 0, 1); [p.tube([(x, 7.6, .42), (x, 7.85, .42)], .045, 5, 0, 1) for x in (-.15, 0, .15)]; p.cx(-.06, .06, 7.0, 7.1, .1, .3); solid(p, -.16, .16, -.16, .16, -1, 9)
def shed_brick(p):
    L, D = p.L, p.D; H = 6.8; t = 0xb9714f; g = 0x9ea2a3; n = 6; e = L / n
    for q in 'adef':
        with p.lado(q):
            w = L if q in 'af' else D; k = n if q in 'af' else 4; par(p, w, p.low, H, t, [v for i, v in enumerate(jan(w, k, 4.7, 2.2, .9, 'b', 0xb4b8b9, 2 if q == 'f' else 1)) if not (q == 'a' and i >= n - 2) and not (q == 'd')], 'tijolo')
            for i in range(k + 1): x = min(max(w * i / k, .2), w - .2); p.mat('reboco', g, 5); p.cx(x - .2, x + .2, p.low, H, 0, .14, 0, 'tb')
            sheet(p, -.18, w + .18, H - .3, H + 1.2, .18, 0x9da2a4); p.mat('liso', 0x7f8486); p.cx(-.1, w + .1, H - .36, H - .28, 0, .2, 0, 't'); p.quad((w + .1, H, .15), (-.1, H, .15), (-.1, H + 1.2, .15), (w + .1, H + 1.2, .15))
    [skin(p, e * i + .5, e * (i + 1) - .5, .4, 5.8, 2, 4) for i in (n - 2, n - 1)]
    with p.lado('d'): [skin(p, D / 4 * i + .5, D / 4 * (i + 1) - .5, .4, 5.8, 2, 4) for i in (0, 1)]
    sheet(p, e + .5, 2 * e - .5, .02, 4.2, .05, 0x8f9596); two_slopes(p, .1, L - .1, -D + .1, -.1, H, 1.0, 0, 0xb4babc, 'fibro', t, 0, g); solid(p, 0, L, -D, 0, -1.3, H)
def arcade(p, L, n, top, ys, c, ca, z=0, e=.3, t=.42):
    w = L / n; r = (w - t) / 2
    for i in range(n):
        m = w * (i + .5); T = np.linspace(0, math.pi, 13); A = [(m - r * math.cos(a), ys + r * math.sin(a)) for a in T]; X = [q[0] for q in A]
        for zz, inverse in ((z, 0), (z - e, 1)): p.mat('reboco', c, 5); p.strip_of(np.array([[(x, y, zz), (x, top, zz)] for x, y in A]), X, [0, 1], inverse=inverse)
        p.mat('reboco', esc(c, .9), 5); p.strip_of(np.array([[(x, y, z - e), (x, y, z)] for x, y in A]), T * r, [0, e])
        with near(): p.mat('reboco', ca, 5); k = (r + .17) / r; p.strip_of(np.array([[(m - r * math.cos(a), ys + r * math.sin(a), z + .025), (m - r * k * math.cos(a), ys + r * k * math.sin(a), z + .025)] for a in T]), T * r, [0, .17])
    for i in range(n + 1): a, b = max(0, w * i - t / 2), min(L, w * i + t / 2); p.mat('reboco', c, 5); p.cx(a, b, p.low, ys if 0 < i < n else top, z - e, z, 0, 'bc' if i in (0, n) else 'b'); p.mat('reboco', ca, 5); p.cx(a - .03, b + .03, ys - .14, ys, z - e - .03, z + .03, 0, ''); solid(p, a, b, z - e, z, -1.2, top)
def chapel(p, l, c):
    W, D = c['w'], c['d']; b = 0xe6e4de; g = 0x9b9e9f; tl = 0xa06e58; H = 3.6; a, t = 9.2, 11.6; md = 0x6b4630; hj = lambda n, x0=0: [dict(k='b', x=x0 + i * 3. + 1.2, y=1.2, w=1., h=1.5, c=0xb4b8b9, r=1) for i in range(n)]
    box_(p, (0, a, -D, 0, H), b, dict(a=[dict(k='P', x=a / 2 - .9, y=.02, w=1.8, h=2.5, c=md, rc=g)], e=hj(5), f=[], d=[]), suj=.6); two_slopes(p, 0, a, -D, 0, H, 2.35, .5, tl, 'telha', b, 1, 0xdedbd2); solid(p, 0, a, -D, 0, -1.4, H)
    T = np.linspace(0, math.pi, 13); m = a / 2; p.mat('reboco', g, 5); p.strip_of(np.array([[(m - q * math.cos(s), 2.5 + q * math.sin(s) * .95, .03) for q in (.92, 1.12)] for s in T]), T, [0, .2]); [qd(p, m + s * 1.02 - .1, m + s * 1.02 + .1, 0, 2.5, .03) for s in (-1, 1)]; p.mat('tijovidro', 0x5f7f8f); p._p([(m, 2.52, .02)] + [(m + .92 * math.cos(s), 2.52 + .87 * math.sin(s), .02) for s in T], [(0, 0, 1)] * 14, [(0, 0)] * 14, [(0, i, i + 1) for i in range(1, 13)])
    p.mat('liso', 0x7a5a3a); p.cx(m - .06, m + .06, 4.2, 5.2, 0, .06, 0, 't'); p.cx(m - .32, m + .32, 4.78, 4.9, 0, .06, 0, 't')
    p.mat('concreto', 0xa9a59b); [p.cx(m - 1.6 - i * .3, m + 1.6 + i * .3, -.9, .0 - i * .16, 0, .5 + i * .32, 0, 'tb') for i in range(3)]
    z0 = -2.6; box_(p, (a, t, z0, -.2, 5.6), b, dict(a=[dict(k='b', x=.8, y=1.6, w=.8, h=1.6, c=0xb4b8b9, r=1)]))
    with p.at(mv(a, 0, -.2)): p.mat('reboco', g, 5); p.cx(-.1, 2.5, 5.55, 5.72, -2.5, .1, 0, ''); p.mat('reboco', b, 5); [p.cx(x, x + .42, 5.7, 7.4, z - .42, z, 0, 'bc') for x in (0, 1.98) for z in (0, -1.98)]; p.cx(0, 2.4, 7.0, 7.45, -2.4, 0, 0, ''); p.mat('zinco', 0x9c7b3f); p.tube([(1.2, 6.95, -1.2), (1.2, 6.75, -1.2), (1.2, 6.45, -1.2), (1.2, 6.15, -1.2)], [.08, .24, .3, .42], 10, 0, 1); four_slopes(p, 0, 2.4, -2.4, 0, 7.55, 1.3, .15, tl, calhas=0, forro=0xdedbd2); p.mat('liso', 0x55595c); p.cx(1.17, 1.23, 8.8, 9.7, -1.23, -1.17); p.cx(.95, 1.45, 9.25, 9.31, -1.23, -1.17)
    solid(p, a, t, z0, -.2, -1.4, 7.4); w = W - t; zv = -3.4
    box_(p, (t, W, -D + 2, zv, 3.44), b, dict(a=[dict(k='P', x=.8, y=.02, w=1.2, h=2.2, c=md)] + [dict(k='c', x=x, y=1., w=1.6, h=1.2) for x in (3.2, 6.6)], d=[v for v in jan(D - 2 + zv, 3, 1.1, 1.5, 1.1)], f=jan(w, 3, 1.1, 1.5, 1.1, r=2)), suj=.6); solid(p, t, W, -D + 2, zv, -1.4, 3.4)
    with p.at(mv(t, 0, -.4)): arcade(p, w, 4, 3.4, 1.75, b, g)
    with p.at(mv(W, 0, -.7, math.pi / 2)): arcade(p, -.7 - zv, 1, 3.4, 1.75, b, g)
    with near(): p.mat('ladrilho', 0xa98673); p.quad((t, .03, -.4), (W, .03, -.4), (W, .03, zv), (t, .03, zv)); p.mat('caiado', 0xd2d0c8); p.quad((t, 3.38, zv), (W, 3.38, zv), (W, 3.38, -.4), (t, 3.38, -.4))
    p.mat('concreto', 0x9d998f); p.cx(t, W, p.low, .02, zv, -.4, 0, 'btc'); two_slopes(p, t, W, -D + 2, -.4, 3.42, 1.9, .5, tl, 'telha', b, 0, 0xdedbd2)
def rodrigues(p, l, c):
    W, D = c['w'], c['d']; g = 0xa3a5a3
    if c is not l.casas[0]: box_(p, (0, W, -D, 0, 2.9), g, dict(a=[], d=[], e=[]), 'concreto'); half(p, 0, W, -D, 0, 2.9, .5, .15, 0xb4babc, 'fibro', g, 1); solid(p, 0, W, -D, 0, -1.4, 2.9); return
    H = 3.6; k = 0x9a7452; x0 = W / 2 - 2.6; par(p, W, p.low, H, k, [dict(k='O', x=x0, y=.02, w=5.2, h=2.9, rc=0x5b4636), dict(k='c', x=1.2, y=1., w=2., h=1.2, c=0xb4b8b9), dict(k='c', x=W - 3.2, y=1., w=2., h=1.2, c=0xb4b8b9)], 'tabua')
    for q in 'def':
        with p.lado(q, 0, W, -D, 0): w = W if q == 'f' else D; par(p, w, p.low, H, g, jan(w, 3 if q == 'f' else 5, 2.4, 1.8, .7, 'b', 0xb4b8b9, 1 if q != 'f' else 2), 'concreto'); merge(p, w, .2, H, 0x8b8d8b)
    two_slopes(p, 0, W, -D, 0, H, 1.5, .5, 0xc2c7c9, 'fibro', g, 1, 0x8f9496); q = [(0, H), (W, H), (W / 2, H + 1.45)]; p.mat('enrolar', esc(k, .95), 1); p._p([(*t, .02) for t in q], [(0, 0, 1)] * 3, [(b, a) for a, b in q], [(0, 1, 2)])
    p.mat('liso', 0x1d1e21); p.cx(W / 2 - 4.6, W / 2 + 4.6, 3.0, 4.02, .02, .14, 0, 't'); nome(p, 'RODRIGUES', W / 2, 3.52, .38, .14, 0xe8e7e3, 5.0); nome(p, 'Casa & Construção', W / 2, 3.12, .26, .14, 0xe8e7e3, 4.8)
    sheet(p, x0 - 2.5, x0 - .05, .05, 2.95, .1, 0x8a6a4c, 1, 1); solid(p, 0, W, -D, 0, -1.4, H)
    [(p.mat('madeira', 0xa9825a), p.cx(x, x + 1.2, 0, .12 + .5, .5, 1.6, 0, 'b')) for x in (W - 3.4,)]; p.mat('concreto', 0x9c9f9d); p.cx(.8, 2.2, 0, .8, .4, 1.5, 0, 'b'); solid(p, W - 3.4, W - 2.2, .5, 1.6, -.5, .62); solid(p, .8, 2.2, .4, 1.5, -.5, .8)
def steps(p, xc, w, f=1.4, n=6):
    p.mat('concreto', 0xa9a79f)
    for i in range(n): z = f + .3 * i; p.cx(xc - w / 2, xc + w / 2, p.low, .02 - .17 * i, 0 if not i else z - .3, z, 0, 'b'); solid(p, xc - w / 2, xc + w / 2, 0 if not i else z - .3, z, -1.6, .02 - .17 * i)
def ubs(p):
    x0, x1, z0, z1, H = 0, 26, -18.5, 0, 3.9; b, az, m = 0xe9e8e3, 0x2c5f9e, 13
    fr = [v for v in jan(26, 7, 1.1, 1.8, 1.2, 'm', 0xc9cccc, 0) if abs(v['x'] + .9 - 13) > 3] + [dict(k='W', ramo=3, x=10.1, y=.9, w=1.5, h=1.55, c=0x8f9496), dict(k='V', x=11.9, y=.02, w=2.2, h=2.5, c=0x8f9496), dict(k='W', ramo=3, x=14.4, y=.9, w=1.5, h=1.55, c=0x8f9496)]
    la = lambda r: jan(18.5, 5, 1.1, 1.6, 1.2, 'm', 0xc9cccc, r); box_(p, (x0, x1, z0, z1, H), b, dict(a=fr, d=la(1), e=la(1), f=jan(26, 6, 1.5, 1.4, .8, 'm', 0xc9cccc, 2)), barra=(0xb9bec4, .9), suj=.2); platform(p, x0, x1, z0, z1, H, .9, b, capa=az, forro=0); solid(p, x0, x1, z0, z1, -1.6, H + ground_platform(.9))
    p.mat('reboco', az, 5); p.cx(m - 3.2, m + 3.2, 2.9, 3.25, z1, z1 + 2.6, 0, 't'); [(p.cx(x, x + .25, p.low, 2.9, z1 + 2.2, z1 + 2.45, 0, 'bc'), solid(p, x, x + .25, z1 + 2.2, z1 + 2.45, -1, 2.9)) for x in (m - 3, m + 2.75)]
    p.mat('liso', az); p.cx(m - 5, m + 5, 3.85, 4.65, z1 + .02, z1 + .1, 0, 'b'); nome(p, 'UBS Encosta do Sol', m, 4.05, .42, z1 + .11, 0xf1f1ee, 8.4); steps(p, m, 5.2, 2.1)
def yard_ubs(p): ground_mat(p, 0, p.L, -p.D, 0, 'concreto', 0x918f88, .06, 3)
def solids_(p, x0, x1, z, h=2.3):
    with p.at(mv(x0, 0, z)): solidos(p, x1 - x0, -.1, .04, h)
def school(p):
    b, bg = 0xe6e4dc, 0xc3b08e; H = 4.0; n = [0]
    def wing(x0, x1, z0, z1, h=H, m=3.1, fr='adef'):
        fa = lambda w, r=0: jan(w, max(1, round(w / m)), 1.45, min(2.6, m - .4), 1.3, 'm', 0xc9cccc, r); box_(p, (x0, x1, z0, z1, h), b, {q: fa(x1 - x0 if q in 'af' else z1 - z0, 0 if q == 'a' else 1 if q != 'f' else 2) for q in fr}, barra=(bg, 1.05), suj=.7); platform(p, x0, x1, z0, z1, h, .9, b, capa=bg, forro=0); solid(p, x0, x1, z0, z1, -1.6, h + ground_platform(.9))
    wing(0, 22.4, -16, 0); wing(26.4, 43.4, -16, 0, fr='aef'); wing(43.45, 55.4, -27, -8.4, fr='aef'); wing(55.45, 67.2, -39, -21.3, fr='aef'); wing(67.25, 92.6, -46, -35)
    box_(p, (22.45, 26.35, -14, .6, 4.9), 0xc3b08e, dict(a=[dict(k='W', ramo=3, x=.5, y=.05, w=2.9, h=2.6, c=0x8f9496)]), faces='ade'); platform(p, 22.45, 26.35, -14, .6, 4.9, .5, bg, forro=0); solid(p, 22.45, 26.35, -14, .6, -1.6, 4.9); p.mat('reboco', b, 5); p.cx(21.8, 27, 2.95, 3.2, .6, 2.6, 0, 't'); [(p.cx(x, x + .25, p.low, 2.95, 2.2, 2.45, 0, 'bc'), solid(p, x, x + .25, 2.2, 2.45, -1, 2.9)) for x in (22, 26.55)]
    x0, x1, z0, z1, h = 6, 40, -44, -20, 6.4; az = 0x2f4664
    box_(p, (x0, x1, z0, z1, h), b, dict(d=[], e=[], a=jan(x1 - x0, 7, 4.7, 3.2, .9, 'b', 0xb4b8b9, 1), f=jan(x1 - x0, 7, 4.7, 3.2, .9, 'b', 0xb4b8b9, 2)), barra=(bg, 1.6), suj=.8); two_slopes(p, x0, x1, z0, z1, h, 2.9, .6, az, 'fibro', b, 0, 0x2a3646); solid(p, x0, x1, z0, z1, -1.6, h); slab_v(p, 14, 32, -20, -16, 3.0)
def slab_v(p, x0, x1, z0, z1, y): p.mat('reboco', 0xc9c8c2, 5); p.cx(x0, x1, y, y + .16, z0, z1, 0, 'tf')
def walls_school(p):
    L, D = p.L, p.D; bg = 0xc2b191; h = 1.8; ground_mat(p, 0, L, -9.5, -.2, 'grama', 0x7f8f4c, .1, 5); gx = 24.2; ground_mat(p, gx, gx + 4.6, -9.8, 0, 'ladrilho', 0xa5a096, .14, 4); fim = L - 9.
    segs = [(0, gx), (gx + 4.6, fim)]
    for a, b in segs:
        muro(p, a, b, h, bg, capa=0xa9997a)
        with p.at(mv(a, 0, 0)):
            X = cuts(p, b - a)
            with near(): p.mat('concreto', 0x9d8d6f); [p.strip_of(np.array([[(x, y - .01, .012), (x, y + .01, .012)] for x in X]), X, [0, .02]) for y in np.arange(.2, h, .4)]
        def v(): p.mat('borracha', 0x3a352c); qd(p, 0, 1.6, 0, .6, .013); p.mat('concreto', bg); [qd(p, x - .03, x + .03, 0, .6, .03) for x in np.linspace(0, 1.6, 9)]; [qd(p, 0, 1.6, y - .03, y + .03, .028) for y in (0, .2, .4, .6)]
        for x in np.arange(a + 1.6, b - 2, 4.8): p.piece(('vzd',), float(x), .95, 0, v)
    gate2(p, gx, gx + 4.6, 1.9, 0x4f6f5c, 'v', -.07, 2); railing2(p, fim, L, .05, 2.1, 0x3f7a55, 't', -.05, 2.2, 1)
    with p.at(mv(fim, 0, -.05)): solidos(p, L - fim, -.05, .05, 2.1)
    x = 49.3; z = -5.2
    ground = (x - 5, x + 6, -9, -1.6); ground_mat(p, *ground, 'concreto', 0xcdb88e, .13, 4); V, A, R, W = 0xb2453d, 0xd2ab3a, 0x3f7a55, 0x3f66a0
    p.mat('liso', W); [p.cx(x + a - .06, x + a + .06, -.3, 2.9, z + b - .06, z + b + .06, 0, 'b') for a in (-.8, .8) for b in (-.8, .8)]; p.mat('liso', A); p.cx(x - .85, x + .85, 1.25, 1.35, z - .85, z + .85); p.mat('liso', V); four_slopes(p, x - .8, x + .8, z - .8, z + .8, 2.9, .8, .2, V, 'fibro', V, calhas=0)
    p.mat('liso', R); two_(lambda: p.quad((x + .8, 1.32, z + .4), (x + .8, 1.32, z - .4), (x + 3.1, .25, z - .4), (x + 3.1, .25, z + .4))); [p.tube([(x + .8, 1.55, z + s), (x + 3.1, .45, z + s)], .05, 5) for s in (-.42, .42)]; p.mat('liso', V); [p.tube([(x - .85, 1.3, z + s), (x - 1.7, 0, z + s)], .04, 5) for s in (-.35, .35)]; [p.tube([(x - .85 - .85 * k, 1.3 - 1.3 * k, z - .35), (x - .85 - .85 * k, 1.3 - 1.3 * k, z + .35)], .03, 5) for k in (.2, .4, .6, .8)]
    g = x - 3.6; p.mat('liso', A); [p.tube([(g, 0, q - .7), (g, 2.3, q), (g, 0, q + .7)], .05, 5) for q in (-8, -4.6)]; p.tube([(g, 2.3, -8), (g, 2.3, -4.6)], .05, 5)
    for q in (-7.1, -5.6): p.mat('zinco', 0x8b8e8c); [p.tube([(g, 2.3, q + s), (g, .55, q + s)], .014, 3) for s in (-.2, .2)]; p.mat('liso', W); p.cx(g - .13, g + .13, .5, .56, q - .24, q + .24)
    solid(p, x - .85, x + .85, z - .85, z + .85, -.5, 1.3); p.mat('liso', R); p.tube([(x + 3.6, .0, -7), (x + 3.6, 1.6, -7)], .05, 5); p.tube([(x + 5.3, .0, -7), (x + 5.3, 1.6, -7)], .05, 5); p.mat('liso', V); p.tube([(x + 3.6, 1.6, -7), (x + 5.3, 1.6, -7)], .05, 5)
VE, VD = 0x2f5a44, 0x4f7a60
def shed_green(p):
    L, D = p.L, p.D; b = 0xe3e2dc; H = 7.2
    for q in 'adef':
        w = L if q in 'af' else D
        with p.lado(q):
            par(p, w, p.low, H, b, [dict(k='G', x=9.8, y=.02, w=2.4, h=2.6, c=VD, pt=2)] if q == 'a' else jan(w, max(1, round(w / 5)), 4.4, 2.2, .9, 'b', 0xb4b8b9, 1 if q != 'f' else 2)[2 * (q == 'd'):], barra=(VE, 1.1), suj=.6)
            p.mat('reboco', VE, 5); [qd(p, 0, w, y - .16, y + .16, .02) for y in (3.45, 6.75)]; sheet(p, -.1, w + .1, H - .1, H + 1.8, .1, VE); p.mat('liso', esc(VE, .8)); p.cx(-.08, w + .08, H - .16, H - .08, 0, .12, 0, 't')
            with near(): p.quad((w, H, .06), (0, H, .06), (0, H + 1.8, .06), (w, H + 1.8, .06))
    skin(p, 1.2, 8.6, 4.0, 6.2, 5, 2, 0x8f9496, .04, 41.5); skin(p, 13.2, L - 1.2, 4.0, 6.2, 6, 2, 0x8f9496, .04, 41.5); [frame(p, dict(k='c', x=x, y=1.3, w=1.8, h=1.2, r=1)) for x in (3, 6, 15.4, 19)]
    with p.lado('d'): skin(p, 1, 9.6, 4.0, 6.2, 6, 2, 0x8f9496, .04, 41.5)
    p.mat('reboco', VE, 5); p.cx(9.2, 12.8, 2.85, 3.1, 0, 1.3, 0, 't'); p.mat('fibro', 0xb4babc); p.quad((.05, H + .5, -.05), (L - .05, H + .5, -.05), (L - .05, H + .5, -D + .05), (.05, H + .5, -D + .05)); solid(p, 0, L, -D, 0, -1.3, H + .5)
def coil(p, x, z, y=0, c=0xd6d6d0):
    def f(): p.mat('madeira', 0xa9825a); p.cx(-.6, .6, 0, .14, -.6, .6, 0, 'b'); p.mat('liso', c); p.tube([(0, .14, 0), (0, 1.2, 0)], .52, 10, 0, 1); p.mat('liso', 0x6b5a48); p.tube([(0, 1.2, 0), (0, 1.215, 0)], .1, 6, 0, 1)
    p.piece(('bob', c), x, y, z, f)
def green_arch(p, l, c, aberto):
    W, D = c['w'], c['d']; H = 5.5; f = 2.5; b = 0xe3e2dc; m = W / 2; g = 0x9da2a3
    def frente(w, topo):
        X = np.linspace(.0, w, 15); p.mat('reboco', VE, 5); p.strip_of(np.array([[(x, H - .1, .05), (x, max(H, topo(x) - .02), .05)] for x in X]), X, [0, 1]); p.cx(0, w, H - .3, H - .05, 0, .12, 0, 't')
        if aberto: p.mat('borracha', 0x1f2121); qd(p, m - 3.6, m + 3.6, .02, 4.6, .02); p.mat('liso', VE); rim(p, m - 3.6, m + 3.6, .02, 4.6, .16, .08); p.mat('concreto', 0x8f8b82); p.cx(m - 3.6, m + 3.6, 0, .03, 0, .9, 0, 'b'); [frame(p, dict(k='b', x=x, y=2.6, w=1.8, h=.8, c=0xb4b8b9, r=1)) for x in (1., w - 2.8)]
        else:
            sheet(p, m - 2.4, m + 2.4, .02, 4.2, .04, g); p.mat('liso', 0x7f8486); rim(p, m - 2.4, m + 2.4, .02, 4.2, .12, .09); qd(p, m - .04, m + .04, .1, 4.1, .09); p.mat('liso', 0xd2d2cc); p.cx(m - .7, m + .7, 4.4, 5.5, 0, .75, 0, 't'); p.mat('borracha', 0x3a3d40); [qd(p, m - .6, m + .6, y, y + .07, .76) for y in np.arange(4.5, 5.4, .14)]
            p.mat('borracha', 0x232526); qd(p, w - 4.3, w - 1.2, .9, 4.0, .03); p.mat('liso', VE); rim(p, w - 4.3, w - 1.2, .9, 4.0, .12, .08); p.mat('borracha', 0x1c1d1f); p.cx(w - 4.4, w - 1.1, .55, .9, 0, .3, 0, 't'); frame(p, dict(k='A', x=1.2, y=.02, w=.9, h=2.1, c=0x9da2a3))
    B_ = awnings_(D); nave(p, W, D, H, f, b, 'reboco', vs=dict(d=B_, e=B_), vig=None, ceiling=0xb4babc, edging=VE, extra=dict(a=frente))
    if aberto: [coil(p, m + x, z, y, k) for x, z, y, k in ((-2.7, .75, 0, 0xd6d6d0), (-1.4, .8, 0, 0xc9b48a), (2.6, .75, 0, 0xd6d6d0), (-2.7, .75, 1.22, 0xd6d6d0), (2.6, .75, 1.22, 0xc9b48a))]; solid(p, m - 3.3, m - .8, .1, 1.4, -1, 1.2); solid(p, m + 2, m + 3.2, .1, 1.4, -1, 1.2)
def awnings_(D): return jan(D, 5, 3.9, 3., .9, 'b', 0xb4b8b9, 1)
def motorcycle(p, x, z, c):
    def f():
        for a in (-.62, .62): p.mat('borracha', 0x1c1d1f); p.tube([(a, .3, -.05), (a, .3, .05)], .3, 10, 0, 1); p.mat('zinco', 0xa9acae); p.tube([(a, .3, -.06), (a, .3, .06)], .13, 6, 0, 1)
        p.mat('zinco', 0x5b5f61); p.cx(-.25, .25, .25, .6, -.13, .13); p.mat('liso', c); p.cx(-.1, .38, .62, .88, -.13, .13); p.mat('borracha', 0x232526); p.cx(-.75, -.05, .72, .82, -.13, .13); p.mat('zinco', 0x8b8e8c); [p.tube([(.62, .3, s), (.38, 1.02, s)], .025, 4) for s in (-.09, .09)]; p.tube([(.36, 1.02, -.34), (.36, 1.02, .34)], .02, 4)
    p.piece(('moto', c), x, .12, z, f, mv(0, 0, 0, math.pi / 2)); solid(p, x - .15, x + .15, z - .8, z + .8, -.5, 1)
def yard_shed(p):
    L = p.L; ground_mat(p, 0, L, -11., 0, 'concreto', 0x9c988e, .15, 4)
    x, xm, b = 16.25, 17.0, 0xe2e2dc
    with p.at(mv(0, .12, 0)):
        p.mat('liso', b); p.cx(x - 1.15, x + 1.15, .95, 3.4, -10.6, -5.6, 0); p.cx(x - 1.05, x + 1.05, .5, 2.4, -5.3, -3.6, 0); p.mat('vidro', 0xffffff, 41.5, 1.8, .8); qd(p, x - .92, x + .92, 1.45, 2.2, -3.585); p.mat('liso', 0x26282a); p.cx(x - .9, x + .9, .55, .95, -10.5, -3.7, 0); p.cx(x - 1.05, x + 1.05, .4, .65, -3.6, -3.5, 0)
        for q in (-9.4, -4.5):
            for s in (-1, 1): p.mat('borracha', 0x1c1d1f); p.tube([(x + s * .75, .45, q), (x + s * 1.08, .45, q)], .45, 10, 0, 1)
    solid(p, x - 1.15, x + 1.15, -10.6, -5.6, -.5, 3.5); solid(p, x - 1.05, x + 1.05, -5.6, -3.6, -.5, 2.5); [motorcycle(p, xm + i * .95, -8.6, c) for i, c in enumerate((0x8c2f2b, 0x2a2d30, 0x34588a))]
def food(p, x0, x1, y0, y1, z, n=9):
    p.mat('liso', 0x4a2a20); p.cx(x0, x1, y0, y1, z - .1, z, 0, 't'); w = (x1 - x0) / n; C = (0xb4693a, 0x8a3a2c, 0xc99a4a, 0x5f7a3c, 0x9a4a32, 0xd2b06a); T = np.linspace(0, 2 * math.pi, 9)[:-1]; m = (y0 + y1) / 2
    with near():
        for i in range(n):
            x = x0 + w * (i + .5); p.mat('liso', C[i % 6]); qd(p, x - w / 2 + .02, x + w / 2 - .02, y0 + .04, y1 - .04, z + .008)
            for r, c, k in ((.36, 0xddd9cf, .016), (.24, C[(i + 2) % 6], .024), (.1, C[(i + 4) % 6], .032)): p.mat('liso', c); r *= (y1 - y0); p._p([(x + r * 1.15 * math.cos(t), m + r * math.sin(t), z + k) for t in T], [(0, 0, 1)] * 8, [(0, 0)] * 8, [(0, i_, i_ + 1) for i_ in range(1, 7)])
def burrow(p, l, c):
    W, D = c['w'], c['d']; a = 4.3; H = 3.5; k = 0xbfae90; w = W - a; F = [dict(k='P', x=.7, y=.02, w=1., h=2.2, c=0x6b4630)] + [dict(k='c', x=x, y=1., w=1.35, h=1.2, c=0x26282a, mo=2, moc=0x26282a) for x in (2.35, 4.35, 6.35)]
    with p.at(mv(a, 0, 0)):
        par(p, w, p.low, H, k, F, 'pedra'); p.mat('concreto', 0x9d8d70)
        with near(): [qd(p, x0, x1, y - .008, y + .008, .008) for y in np.arange(.1, H, .16) for x0, x1 in ((0, .55),) + (((1.85, 2.1),) if y < 2.3 else ()) + (((w - .5, w),) if y < 2.3 else ()) + (((1.85, w - .5),) if y < .75 else ()) + (((.55, w - .5),) if 2.45 < y else ())]
        q = [(-.3, 2.42, 1.35), (w + .3, 2.42, 1.35), (w + .3, 2.72, .05), (-.3, 2.72, .05)]; telha(p, *q, 0x9a9891, 'fibro'); p.mat('fibro', 0x7b7972); p.quad(*[(x, y - .07, z) for x, y, z in q[::-1]]); p.mat('madeira', 0x5b4636); p.cx(-.3, w + .3, 2.32, 2.42, 1.27, 1.33); [p.tube([(x, 1.9, .02), (x, 2.4, 1.2)], .03, 4) for x in (.2, w / 2, w - .2)]
        food(p, .0, w, 2.95, 3.95, .16, 8); p.mat('liso', 0x1d1e21); p.cx(w - .75, w - .1, 2.85, 4.5, .1, .24, 0, ''); [nome(p, t, w - .425, y, .26, .24, 0xe8e7e3, x_) for t, y, x_ in (('TOCA', 3.98, .5), ('DO', 3.55, .28), ('URSO', 3.12, .5))]
        for x in (.35, 2.0):
            p.mat('liso', 0xe2e1da); p.tube([(x, -.1, .55), (x, .5, .55)], [.17, .26], 8); p.mat('liso', 0x5b4636); p.tube([(x, .44, .55), (x, .46, .55)], .24, 8, 0, 1); [ball(p, k_, .24, .4, .45 + j * .22, x + (j - 1) * .08, .55, j) for j, k_ in enumerate((0x6f7a34, 0xb5762f, 0x9c4632))]; solid(p, x - .2, x + .2, .35, .75, -.5, .9)
        for x, s in ((-.12, 1), (w + .12, -1)):
            with p.at(mv(x, 0, .5, .5 * s)): p.mat('liso', 0x1d1e21); p.cx(-.05, .05, 0, 2.2, -.05, .05, 0, 'b'); p.cx(-.4, .4, 1.1, 2.2, .05, .1, 0); p.mat('liso', 0xe8e7e3); qd(p, -.3, .3, 1.75, 1.8, .106); qd(p, -.22, .22, 1.5, 1.54, .106); qd(p, -.26, .26, 1.3, 1.34, .106)
    b = 0xd2c6ac; box_(p, (a, W, -D, 0, H), b, dict(d=jan(D, 4, 1.2, 1.4, 1.1), f=jan(w, 2, 1.2, 1.4, 1.1, r=2)), faces='dfe'); box_(p, (0, a, -D, -8, 3.2), b, dict(a=[dict(k='G', x=.6, y=.02, w=2.6, h=2.3, c=0x9da2a3, pt=1)], e=jan(D - 8, 2, 1.2, 1.4, 1.1)), faces='aef')
    two_slopes(p, a, W, -D, 0, H, .8, .15, 0x8b8982, 'fibro', b, 1, 0x7b7972); half(p, 0, a, -D, -8, 3.2, .5, .1, 0x8b8982, 'fibro', b, 1); solid(p, a, W, -D, 0, -1.6, H); solid(p, 0, a, -D, -8, -1.6, 3.2)
def grocery(p, l, c):
    W, D = c['w'], c['d']; b = 0xdad7ce; h1, H = 3.5, 6.6; F = [dict(k='W', ramo=0, x=.8, y=.05, w=3.6, h=2.6, c=0xc9cccc), dict(k='W', ramo=0, x=5.0, y=.05, w=2.6, h=2.6, c=0xc9cccc), dict(k='A', x=W - 1.6, y=.02, w=.9, h=2.1, c=0xb9bcbc)]; U = [dict(k='X', x=x, y=h1 + .1, w=1.9, h=2.15, c=GX) for x in (2.6, W - 4.5)] + [dict(k='c', x=x, y=h1 + 1.1, w=1.2, h=1.1, c=GX) for x in (5.6, W - 6.6)]
    L_ = lambda n: [v for y in (1.2, h1 + 1.1) for v in jan(D, n, y, 1.4, 1.1)]; box_(p, (0, W, -D, 0, H), b, dict(a=F + U, d=L_(2), e=L_(2), f=jan(W, 4, h1 + 1.1, 1.4, 1.1, r=2)), suj=1.5); platform(p, 0, W, -D, 0, H, .9, b, capa=0x9b988e, forro=0); solid(p, 0, W, -D, 0, -1.5, H + ground_platform(.9))
    for x in (2.6, W - 4.5): p.mat('reboco', 0xc9c6bc, 5); p.cx(x - .7, x + 2.6, h1 - .1, h1 + .1, 0, 1.15, 0, 't'); solid(p, x - .7, x + 2.6, 0, 1.15, h1 - .1, h1 + .1); p.mat('tijovidro', 0x3f4a4c); two_(lambda: ruler(p, x - .66, x + 2.56, h1 + .15, h1 + 1.1, 1.08)); [p.quad((x + q, h1 + .15, 0), (x + q, h1 + .15, 1.08), (x + q, h1 + 1.1, 1.08), (x + q, h1 + 1.1, 0)) if q < 0 else p.quad((x + q, h1 + .15, 1.08), (x + q, h1 + .15, 0), (x + q, h1 + 1.1, 0), (x + q, h1 + 1.1, 1.08)) for q in (-.68, 2.58)]; p.mat('alu', 0xb9bcbd); p.cx(x - .7, x + 2.6, h1 + 1.1, h1 + 1.15, 1.04, 1.12); solid(p, x - .7, x + 2.6, 1.04, 1.12, h1, h1 + 1.1)
    x0, x1 = 8.1, W - 2.1; p.mat('liso', 0xe6e2d2); p.cx(x0, x1, .5, 2.95, 0, .08, 0, 't'); m = (x0 + x1) / 2; s = min(1., (x1 - x0) / 6)
    nome(p, 'Hortifruti e Mercearia', m, 2.42, .28, .08, 0x3f7a45, (x1 - x0) * .84); nome(p, 'DOIS IRMÃOS', m, 1.72, .5, .08, 0xb2332f, (x1 - x0) * .84); T = np.linspace(0, 2 * math.pi, 10)[:-1]
    def fruit(x, y, r, k, z=.095): p.mat('liso', k); p._p([(x + r * math.cos(t), y + r * math.sin(t), z) for t in T], [(0, 0, 1)] * 9, [(0, 0)] * 9, [(0, i, i + 1) for i in range(1, 8)])
    with near(): [fruit(x0 + .35 + i * .42, .85 + (i % 3) * .12, .2 - (i % 2) * .04, (0xb2332f, 0xcf8a34, 0x6f8f3c, 0xd2b03f, 0x6b3a5c)[i % 5], .09 + i % 2 * .008) for i in range(int((x1 - x0 - .5) / .42))]; [fruit(a + i * .4, .5 + (i % 3) * .1, .18, (0xcf8a34, 0xb2332f, 0x6f8f3c, 0xd2b03f)[i % 4], -.115 + i % 2 * .008) for a, n in ((1.1, 8), (5.3, 5)) for i in range(n)]
    for x, k in ((8.6, 0xcf8a34), (9.8, 0xb2332f), (11.0, 0x6f8f3c)): p.mat('madeira', 0xa9825a); p.cx(x, x + 1., .3, .62, .35, 1.0, 0, 'b'); [ball(p, k, .14, .2, .56, x + a, z, j) for j, (a, z) in enumerate(((.2, .5), (.5, .55), (.8, .5), (.35, .8), (.65, .8)))]; p.mat('madeira', 0x7d6d5a); p.cx(x + .1, x + .9, -.2, .3, .45, .9, 0, 'b'); solid(p, x, x + 1, .35, 1., -.5, .7)
