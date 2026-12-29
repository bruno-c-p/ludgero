from q_padrejose2 import *
from q_padrejose2 import put as _put
from q_anawessler import panes, boxwood, bloco, half, wedge
from q_teofana2 import cica, leaves_
WORKS = []; COMUM = 1
REMOVED = [[214.3, -240.8], [279.4, -225.9], [268.4, -236.1], [285.7, -245.5], [130.9, -52.6], [115.8, -59.4]]
class Segment:
    def __init__(t, A, B, e, d): t.A, t.B = np.array(A, float), np.array(B, float); t.d = nz(t.B - t.A); t.n = np.array([t.d[1], -t.d[0]]); t.e, t.k = e, d
    def w(t, l, s, r): o = t.e[0] + t.e[1] * s + r if l == 'e' else -(t.k[0] + t.k[1] * s + r); return [round(float(v), 3) for v in t.A + t.d * s + t.n * o]
    def put(t, nome, l, s0, s1, r, D, fn, **k): a, b = t.w(l, s0, r), t.w(l, s1, r); a, b = (a, b) if l == 'e' else (b, a); WORKS.append(dict(nome=nome, a=a, b=b, L=math.dist(a, b), D=D, fn=fn, **k))
PR_ = Segment((79, -40), (131, -108), (14.4, -.0674), (5.0, .0731)); NO = Segment((231, -218), (289, -297), (11.5, -.0494), (5.3, .0737))
def jj(xs, y, w, h, n=2, c=0xd4d6d6, **k): return [J(x, y, w, h, n=n, cq=c, **k) for x in xs]
def verde(p, x0, x1, y0, y1, z, passo=1.2):
    n = max(1, round((x1 - x0) / passo)); m = max(1, round((y1 - y0) / passo)); W, H = (x1 - x0) / n, (y1 - y0) / m; fx(p, 0x1d2a18, x0, x1, y0, y1, z, z + .04, t='t')
    def f(v):
        def g():
            r = np.random.default_rng(v)
            for i in range(26):
                a, b, k = r.uniform(.08, W - .08), r.uniform(.08, H - .08), r.uniform(.12, .24); u, w = r.uniform(-.6, .6, 2); e = float(r.uniform(.03, .16)); p.mat(TB, (0x3f6a2c, 0x5a8438, 0x2f5426, 0x74963f, 0x4a7a3a)[int(r.integers(0, 5))]); p.quad((a - k, b - k * u, e), (a + k * w, b - k, e + .05), (a + k, b + k * u, e + .02), (a - k * w, b + k, e + .07))
        return g
    for i in range(n):
        for j in range(m): v = (i * 2 + j) % 3; p.piece(('ver', round(W, 2), round(H, 2), v), x0 + i * W, y0 + j * H, z + .04, f(v))
def fluted(p, x0, x1, y0, y1, z, c, passo=.22):
    n = max(1, round((x1 - x0) / (passo * 8))); W = (x1 - x0) / n; q = W / 8
    for i in range(n): p.piece(('can', round(W, 3), round(y1 - y0, 3), c), x0 + i * W, y0, z, lambda: (p.mat('alu', c), p.strip_of(np.array([[(q * t, y, .05 if t % 2 else .0) for y in (0, y1 - y0)] for t in range(9)]), np.arange(9) * q, [0, y1 - y0], smooth_i=0)))
def spears(p, x0, x1, y0, y1, c, z=0, passo=.13):
    n = max(1, round((x1 - x0) / 1.8)); W = (x1 - x0) / n; m = round(W / passo)
    def f():
        p.mat(TB, c); [p.cx(0, W, y - .018, y + .018, -.014, .014, 0, 'ed') for y in (y0 + .1, y1 - .22)]; p.cx(-.025, .025, y0 - .06, y1 + .02, -.025, .025, 0, 'b')
        for i in range(1, m): x = W * i / m; p.cx(x - .009, x + .009, y0, y1 - .1, -.009, .009, 0, 'bct'); p.quad((x - .022, y1 - .1, .0), (x + .022, y1 - .1, .0), (x, y1, .0), (x, y1, 0)); p.quad((x + .022, y1 - .1, -.018), (x - .022, y1 - .1, -.018), (x, y1, -.018), (x, y1, -.018))
    for i in range(n): p.piece(('lan', round(W, 3), y0, y1, c), x0 + i * W, 0, z, f)
    fx(p, c, x1 - .025, x1 + .025, y0 - .06, y1 + .02, z - .025, z + .025, t='b'); solid(p, x0, x1, z - .06, z + .06, -1, y1)
def fillet(p, x0, x1, h, c, z=0, e=.22):
    n = max(1, round((x1 - x0) / 2)); X = np.linspace(x0, x1, n + 1)
    for i, (a, b) in enumerate(zip(X, X[1:])): p.mat('pedra', c, 2); p.cx(a, b, -.6, h, z - e, z, 0, 'bc' + ('' if i == 0 else 'e') + ('' if i == n - 1 else 'd')); fx(p, 0xc9c2b4, a, b, h, h + .05, z - e - .03, z + .03, mt='concreto', t='b')
    solid(p, x0, x1, z - e, z, -1, h)
def drum(p, x, z, c=0x2a5fa8): p.mat(TB, c); p.tube([(x, 0, z), (x, .88, z)], .29, 14, 0, 1); [p.tube([(x, y - .02, z), (x, y + .02, z)], .305, 14, 0, 1) for y in (.3, .6)]; solid(p, x - .28, x + .28, z - .28, z + .28, -.5, .9)
def band_tread(p, x0, x1, z0, z1, c=0xa39f99, y=.06, mt='ladrilho'): ground_mat(p, x0, x1, z0, z1, mt, c, y, 3)
def T_(p, l): [plan(p, t, x, z, k, *r) for t, x, z, k, *r in l]
GF, CZ_ = 0x2f3338, 0x3a3c40
def gate_e1(p):
    L = p.L; band_tread(p, 0, L, -5.6, 1.2, 0xb0aca2, .07); fx(p, 0x6f7888, .0, .22, -.6, 2.5, -.25, 0, mt='reboco', t='b')
    p.mat('enrolar', 0xe6e6e2, 1, 3, 2.3); p.quad((.22, .04, -.1), (3.2, .04, -.1), (3.2, 2.35, -.1), (.22, 2.35, -.1)); fx(p, 0xd8d8d3, .22, 3.2, 2.35, 2.5, -.2, -.02); [fx(p, 0xd8d8d3, x - .03, x + .03, .04, 2.35, -.1, -.06, t='t') for x in (.26, 1.71, 3.16)]
    p.mat('pedra', 0xcfc1a8, 2); p.cx(3.2, 3.75, -.6, 2.75, -.45, .1, 0, 'b'); p.cx(4.85, L, -.6, 2.75, -.45, .1, 0, 'b')
    espelho(p, 0x6d7f86, 1, 2.2); p.quad((3.75, .05, -.2), (4.85, .05, -.2), (4.85, 2.4, -.2), (3.75, 2.4, -.2)); [fx(p, 0xe8e8e4, *q, -.2, -.14, t='t') for q in ((3.75, 3.81, .05, 2.45), (4.79, 4.85, .05, 2.45), (3.81, 4.79, 2.4, 2.45), (4.27, 4.33, .05, 2.4))]
    fx(p, 0xe2e1dc, 3.0, L + .1, 2.75, 2.93, -1.6, .75, mt='reboco'); sconce(p, 3.48, 1.9, .1)
    telha(p, (0, 2.62, -.3), (3.1, 2.62, -.3), (3.1, 2.85, -5.4), (0, 2.85, -5.4), 0xcfd2d2, 'fibro'); [fx(p, 0xd9d9d4, x - .05, x + .05, -.4, 2.6, z - .05, z + .05, t='bc') for x in (.15, 2.95) for z in (-2.8, -5.2)]
    solid(p, 0, L, -.4, .0, -1, 2.6)
PR_.put('portao e1', 'e', 28.0, 33.4, 1.15, 5.6, gate_e1, cola=1)
CR, PB = 0xe0d9cb, 0xc2b49c
def house_e2(p):
    L, D = p.L, p.D; H = 3.0; g = 3.9
    f = [P_(6.3, 1.3, 2.3, pc=0x5a3a28, n=2)] + [J(x + .3, .95, 1.4, 1.3, n=2, cq=0xe9e8e2) for x in (8.6, 11.5)]
    main_body(p, g, L, -D, 0, H, CR, [dict(v, x=v['x'] - g) for v in f], jj((2.4, 6.5, 11), 1.0, 1.4, 1.2, c=0xe9e8e2, fino=1), [], jj((2, 6.5), 1.1, 1.3, 1.1, c=0xe9e8e2, fino=1), suj=.4)
    main_body(p, 0, g, -D, -6.0, H, CR, [P_(1.4, .9, pc=0xd9d6cc)], [], [J(3, 1.2, 1.2, 1.0)], suj=.4); slab(p, 0, g, -6, .3, .03, 0xb1aa9d)
    [fx(p, CR, x, x + .3, -1, H, -.3, 0, mt='reboco', t='b') for x in (0, )]; fx(p, CR, 0, g, 2.62, H, -.3, 0, mt='reboco', t='d'); fx(p, 0xeceae4, 0, g, H - .04, H, -6, -.3, mt='reboco', t='c')
    for x in (8.6, 11.5):
        a = np.linspace(0, math.pi, 9); closed(p, x, .95, 2.0, 1.3, 0xe9e8e2, .02) if x > 11 else (leaf_v(p, x, .95, .32, 1.3, 0xe9e8e2, .02), leaf_v(p, x + 1.68, .95, .32, 1.3, 0xe9e8e2, .02)); p.mat(TB, 0xe9e8e2); poli(p, [(x + 1 + 1.0 * math.cos(t), 2.25 + .38 * math.sin(t)) for t in a], .05); p.mat('reboco', PB)
        for t, u in zip(a, a[1:]): c, s, d, e = math.cos(t), math.sin(t), math.cos(u), math.sin(u); p.quad((x + 1 + 1.14 * c, 2.25 + .52 * s, .07), (x + 1 + 1.14 * d, 2.25 + .52 * e, .07), (x + 1 + d, 2.25 + .38 * e, .07), (x + 1 + c, 2.25 + .38 * s, .07))
        fx(p, 0xb9b2a4, x - .12, x + 2.12, .84, .93, 0, .1, mt='concreto', t='t')
    for x in (5.1, 8.05): fx(p, PB, x, x + .42, -1, 3.0, .95, 1.4, mt='reboco', t='b'); solid(p, x, x + .42, .95, 1.4, -1, 3)
    p.mat('reboco', PB); fx(p, PB, 5.0, 8.57, 2.75, 3.35, -.1, 1.45, mt='reboco'); slab(p, 4.9, 8.7, 0, 1.6, .03, 0xb9ad9a); fx(p, 0xa89f90, 4.9, 8.7, -1, .03, 0, 1.6, mt='concreto', t='tbc'); fx(p, 0xa89f90, 5.4, 8.2, -1, -.12, 1.6, 1.95, mt='concreto', t='tb')
    c = 0xa9664a; four_slopes(p, 0, L, -D, 0, H + .05, 2.5, .65, c); two_slopes(p, 5.05, 8.52, -4.2, 1.35, 3.36, 1.05, .35, c, wall_of=PB, edging=0xe2ded4)
    split(p, L - 1.0, 2.35, 0); solid(p, 0, g, -D, -6, -1, H); solid(p, g, L, -D, 0, -1, H + 1)
PR_.put('casa e2', 'e', 33.9, 48.6, 4.7, 14.4, house_e2)
def front_e2(p):
    L = p.L; P0 = 0x1c1d1f; a, b = 4.4, 6.6
    gate_(p, .1, a, 1.8, P0, 1, -.08, .12); solid(p, .1, a, -.12, 0, -1, 1.8); fx(p, 0xbfae92, a, a + .3, -.6, 1.95, -.3, .02, mt='pedra', t='b'); fillet(p, a + .3, b, .8, 0xc4b498); railing_(p, a + .3, b, .85, 1.8, P0, -.11, .12, 'v', 2.2)
    gate_(p, b + .05, b + 1.15, 1.8, P0, 1, -.08, .12); solid(p, b, b + 1.2, -.12, 0, -1, 1.8); fillet(p, b + 1.2, L, .8, 0xc4b498); n = L - b - 1.2; railing_(p, b + 1.2, L, .85, 1.8, P0, -.11, .12, 'v', 2.2)
    band_tread(p, 0, a + .2, -4.4, 0, 0xaca69b, .07); band_tread(p, b - .1, b + 1.3, -3.2, 0, 0xaca69b, .08); ground_mat(p, a + .3, b - .1, -4.4, -.2, 'grama', 0xffffff, .05, 3); ground_mat(p, b + 1.3, L, -4.4, -.2, 'grama', 0xffffff, .05, 3)
    T_(p, (('jeriva', 11.9, -2.4, .55, 1), ('azaleia', 5.4, -1.2, 1.2), ('hortensia', 8.8, -1.0, 1.1), ('vasocapim', 14.2, -1.6, 1.0))); [boxwood(p, x, -1.1, r) for x, r in ((9.9, .4), (10.8, .32), (13.2, .45), (5.0, .34))]; meter(p, a + .15, 1.2, .03, 1)
PR_.put('frente e2', 'e', 33.5, 50.0, 0, 5, front_e2, cola=1)
BM, TE = 0xe2e0da, 0x54453f
def house_e3(p):
    L, D = p.L, p.D; h = 3.05; H = 6.1; pt = 0x26282b
    main_body(p, 0, L, -D, 0, h, BM, [J(1.1, .85, 2.2, 1.45, n=3, cq=pt), dict(t='o', x=4.6, y=.02, w=L - 5.4, h=2.6, d=2.6, fc=0xd9d6cf, piso=0xa69c8e, vs=[P_(5.4, 1.0, 2.2, pc=0x4a3226), J(7.4, .7, 2.6, 1.6, n=3, cq=pt)])], jj((3, 8.5), 1.0, 1.5, 1.2, c=pt, fino=1), jj((3, 8.5), 1.0, 1.5, 1.2, c=pt, fino=1), jj((2, 7), 1.1, 1.3, 1.1, c=pt, fino=1), suj=.3)
    for x in (4.6, 4.6 + (L - 5.4) / 2, L - .8): fx(p, 0xf0efea, x - .14, x + .14, 0, 2.62, -.32, -.02, mt='reboco', t='b')
    p.mat('luz', 0xf4efdf); ball(p, 6.4, 2.3, -1.2, .15, 0xf4f0e4, n=8); fx(p, pt, 6.39, 6.41, 2.42, 2.62, -1.21, -1.19)
    u, v = .9, L - .9; w = v - u
    with p.at(mv(0, h, 0)):
        main_body(p, u, v, -D + .9, -.9, H - h, BM, [dict(t='o', x=.8, y=.35, w=3.4, h=2.3, d=1.4, fc=0xd9d6cf, vs=[J(1.4, .4, 2.2, 2.05, n=2, cq=pt, ps=0)]), J(6.6, 1.0, 1.7, 1.35, n=2, cq=pt)], jj((2.4, 7.5), 1.0, 1.4, 1.2, c=pt, fino=1), jj((2.4, 7.5), 1.0, 1.4, 1.2, c=pt, fino=1), jj((2.5, 7), 1.0, 1.3, 1.1, c=pt, fino=1), y0=0, suj=.3)
        for x in (u + 6.6 - .52, u + 8.3 + .02): leaf_v(p, x, 1.0, .5, 1.35, 0x222426, -.88)
        guard_rail(p, u + .8, u + 4.2, .36, -.93, pt, .95, .12)
    X0, X1, Z0, Z1 = -.95, L + .95, -D - .95, .95; y0, y1 = h + .02, h + .62; q = [(X0, y0, Z1), (X1, y0, Z1), (X1, y0, Z0), (X0, y0, Z0)]; i_ = [(u, y1, -.9), (v, y1, -.9), (v, y1, -D + .9), (u, y1, -D + .9)]
    for k in range(4): telha(p, q[k], q[(k + 1) % 4], i_[(k + 1) % 4], i_[k], 0x54453f); ridge(p, q[k], i_[k], 0x54453f)
    fascia(p, X0, X1, Z0, Z1, y0, 0xe9e6df); gutter(p, X0, X1, y0 - .01, Z1); four_slopes(p, u, v, -D + .9, -.9, H + .03, 2.0, .95, TE); split(p, L - .4, h - .9, .0) if 0 else None
    solid(p, 0, L, -D, -2.6, -1, h + .6); solid(p, 0, 4.6, -2.6, 0, -1, h + .6); solid(p, u, v, -D + .9, -.9, h, H + 1); slab(p, 4.4, L, -.05, 1.3, .03, 0xa69c8e); fx(p, 0x968c80, 4.4, L, -1, .03, 0, 1.3, mt='concreto', t='tbc')
PR_.put('casa e3', 'e', 51.2, 62.4, 5.0, 12.6, house_e3)
def front_e3(p):
    L = p.L; P0 = 0x1c1d1f; a, b = 5.6, 6.8
    for u, v in ((0, a), (b, 10.2)): low_wall(p, u, v, .9, 0x7d5a47, 'tijolo', e=.18); railing_(p, u, v, .95, 1.75, P0, -.09, .12, 'v', 2); solid(p, u, v, -.18, 0, -1, 1.7)
    gate_(p, a + .04, b - .04, 1.75, P0, 1, -.08, .12); gate_(p, 10.25, L, 1.75, P0, 2, -.08, .12); solid(p, a, b, -.12, 0, -1, 1.7); solid(p, 10.2, L, -.12, 0, -1, 1.7)
    ground_mat(p, 0, a, -4.8, -.2, 'grama', 0xffffff, .05, 3); band_tread(p, a, b, -3.8, 0, 0xa39788, .07); ground_mat(p, b, 10.2, -3.8, -.2, 'grama', 0xffffff, .05, 3); band_tread(p, 10.2, L, -17, 0, 0xa9a49a, .07)
    [boxwood(p, x, -1.0, r) for x, r in ((.8, .5), (2.1, .42), (3.4, .52), (4.7, .4), (7.7, .5), (9.1, .44))]; T_(p, (('vasocapim', 1.4, -3.2, 1.1), ('hortensia', 3.0, -3.4, 1.2), ('azaleia', 8.4, -2.6, 1.0)))
PR_.put('frente e3', 'e', 50.2, 64.0, 0, 6, front_e3, cola=1)
def building_e4(p):
    L, D = p.L, p.D; H = 8.2; g = 2.8; c = 0xdedfdf; m = 9.2; vq = 0x1d1f21
    main_body(p, 0, L, -D, -.0, H, c, [dict(t='g' if 0 else 'r', x=1.0, y=.02, w=m - 2.0, h=2.75, pc=CZ_), V_(m + .5, .06, L - m - .9, 2.75, n=3, pf=2, cq=vq, ramo=2)], [V_(.5, .06, 3.6, 2.75, n=2, cq=vq, ramo=2), J(8, 5, 1.6, .7, n=2, cq=vq), J(11, 5, 1.6, .7, n=2, cq=vq)], sides(jj((3, 8), 5, 1.4, .8, c=vq)), sides(jj((3, 9), 5, 1.4, .9, c=vq)), suj=.2)
    for x in (.05, m - .9): p.mat('pedra', 0xa79c8b, 4); p.cx(x, x + .85, -1, g + .02, 0, .35, 0, 'bt'); solid(p, x, x + .85, 0, .35, -1, g)
    fx(p, 0xcdbfa6, -.05, m + .05, g + .02, g + .32, 0, .85, mt='reboco', t='t')
    y0, y1 = 3.5, 7.7; [fx(p, CZ_, *q, 0, .5, mt='reboco', t='t') for q in ((.2, .62, y0, y1), (m - .62, m - .2, y0, y1), (.62, m - .62, y0, y0 + .32), (.62, m - .62, y1 - .36, y1))]; verde(p, .62, m - .62, y0 + .32, y1 - .36, .02)
    fx(p, 0xb9b2a5, m + .02, m + .42, -1, H - .7, -.05, .4, mt='pedra', t='b'); fx(p, vq, m + .42, L + .3, 2.95, 3.25, 0, 1.3); fx(p, vq, L, L + .3, 2.95, 3.25, -4.6, 0)
    slat(p, m + .55, L - .12, 3.6, 5.0, .02, 0x7a4a30, .2, .06, .12); texto(p, 'COOPERATIVA', (m + L) / 2 + .2, 5.65, .5, .05, 0xc99a34, larg=L - m - 1.0)
    with p.lado('d'): slat(p, 4.6, D - 1, 3.6, 7.2, .02, 0x7a4a30, .24, .06, .13)
    parapet(p, 0, L, -D, 0, H - .05, .4, c); water_tank(p, 4, H + .05, -8); slab(p, m, L, 0, 1.0, .03, 0xa39f99); solid(p, 0, L, -D, 0, -1, H)
PR_.put('predio e4', 'e', 64.6, 79.9, 1.0, 13.5, building_e4)
def floor_e4(p): L = p.L; band_tread(p, 0, L, -1.1, .05, 0xa39f99, .1); T_(p, (('buxinho', 9.7, -.35, 1.1), ('azaleia', .4, -13.8, .03)))
PR_.put('piso e4', 'e', 64.4, 80.2, 0, 2, floor_e4, cola=1)
RS, MR = 0xcdc4be, 0x4c4440
def wall_d2(p):
    L = p.L; H = 2.4; V = (8.2, 12.3, 13.1, 15.1); N_ = ((.9, 3.1), (4.3, 6.6))
    parede(p, 0, V[0], -.7, H, RS, [dict(t='h', x=a, y=.55, w=b - a, h=1.45, d=.5) if 0 else dict(t='o', x=a, y=.5, w=b - a, h=1.5, d=.55, fc=0x8a8078, vs=[]) for a, b in N_], suj=.7); parede(p, V[1], V[2], -.7, H, RS, suj=.7); parede(p, V[3], L, -.7, H, RS, suj=.7)
    p.mat('reboco', RS); [p.quad((b, -.7, -.62), (a, -.7, -.62), (a, H, -.62), (b, H, -.62)) for a, b in ((0, V[0]), (V[1], V[2]), (V[3], L))]; [p.quad((x, -.7, -.62 if s < 0 else 0), (x, -.7, 0 if s < 0 else -.62), (x, H, 0 if s < 0 else -.62), (x, H, -.62 if s < 0 else 0)) for x, s in ((0, -1), (L, 1), (V[0], 1), (V[1], -1), (V[2], 1), (V[3], -1))]
    fx(p, 0xb7aea6, -.04, V[0] - .2, H, H + .07, -.66, .05, mt='concreto', t='b'); fx(p, 0xb7aea6, V[3] + .2, L + .04, H, H + .07, -.66, .05, mt='concreto', t='b'); fx(p, 0xc9b9a0, V[0] - .2, V[3] + .2, H, H + .24, -.95, .6, mt='reboco')
    for a, b, k in ((V[0], V[1], 1), (V[2], V[3], 1)): fx(p, esc(MR, .7), a, b, .04, H, -.2, -.14, t='t'); [fx(p, MR, a, b, y, y + .1, -.14, -.11, t='t') for y in np.arange(.1, H - .1, .145)]; fx(p, 0xb9bbbd, (b - .2) if k else a, (b - .17) if k else a, .95, 1.25, -.11, -.06, t='t')
    for a, b in N_: fx(p, 0x26321c, a + .05, b - .05, .55, 1.75, -.5, -.18); [plan(p, 'buxinho', x, -.3, 1.0) for x in np.arange(a + .4, b, .5)] if 0 else None; verde(p, a + .05, b - .05, .55, 1.95, -.2, .72)
    solid(p, 0, L, -.62, 0, -1, H)
PR_.put('muro d2', 'd', 25.9, 42.2, 0, 1, wall_d2, cola=1)
def backyard_d2(p):
    L = p.L; ground_mat(p, 1.6, L, -19, -.7, 'grama', 0xffffff, .05, 3); band_tread(p, 8.4, 12.2, -9, -.6, 0xa9a298, .08, 'concreto'); T_(p, (('ligustro', 14.6, -12, 1.0, 1), ('mata2', 12.6, -17.6, .5, 1), ('extremosa', 5.6, -3.2, .8, 1), ('ligustro', 1.8, -2.8, .7, 1), ('azaleia', 7.4, -2.4, 1.3), ('hortensia', 3.6, -2.0, 1.2), ('touceira', 14.8, -5.6, 1.2)))
PR_.put('quintal d2', 'd', 26.2, 42.2, 0, 19, backyard_d2, cola=1)
def casad2(p):
    L, D = p.L, p.D; c = 0xcac5bf; H0, H1 = 6.4, 5.5; main_body(p, 0, L, -D, 0, H1, c, [J(.7, 3.7, 1.5, 1.1, n=2, cq=0x4a4d50), J(3.2, 3.9, .9, .8, n=1, cq=0x4a4d50), P_(3.4, .9, pc=0x5a4436), J(.8, 1.0, 1.6, 1.1, n=2, cq=0x4a4d50)], sides(jj((3, 8), 3.8, 1.4, 1.0, c=0x4a4d50)), sides(jj((3, 8), 3.8, 1.4, 1.0, c=0x4a4d50)), [], suj=1.1)
    wedge(p, 0, L, -D, 0, H1, H1, H0, c); half(p, 0, L, -D, 0, H1 + .03, H0 + .03, 0x5f6264, 'fibro', .4, 0x8f8a82); solid(p, 0, L, -D, 0, -1, H0)
PR_.put('casa d2', 'd', 35.7, 41.0, 4.9, 12.4, casad2)
def back_d2(p):
    L, D = p.L, p.D; main_body(p, 0, L, -D, 0, 2.9, 0xd2cdc3, sides(jj((1.5, 5), 1.0, 1.4, 1.1)), sides(jj((3, 8), 1.0, 1.4, 1.1)), sides(jj((3, 8), 1.0, 1.4, 1.1)), [], suj=.6); two_slopes(p, 0, L, -D, 0, 2.9, 1.0, .5, 0x7f8283, 'fibro', 0xd2cdc3, 1); solid(p, 0, L, -D, 0, -1, 3)
PR_.put('fundo d2', 'd', 37.0, 44.0, 19.6, 11.5, back_d2)
CD, TB3 = 0xd8d2c5, 0xc4a184
def casad3(p):
    L, D = p.L, p.D; m = 9.0; h = 3.0; H = 6.2; br = 0x6a4630; cq = 0x5a4434
    main_body(p, 0, m, -D, -2.8, h, CD, [J(1.0, .75, 2.6, 1.6, n=4, cq=cq), P_(4.6, 1.5, 2.25, pc=br, n=2), J(6.8, .9, 1.5, 1.3, n=2, cq=cq)], [], jj((2.5, 6.5), 1.0, 1.5, 1.2, c=cq, fino=1), jj((1.5, 5.5), 1.0, 1.4, 1.1, c=cq, fino=1), suj=.4); slab(p, 0, m, -2.8, .1, .03, 0xb59f88); fx(p, 0xa5917c, 0, m, -1, .03, 0, .1, mt='concreto', t='tbc')
    for x in (.18, 2.95, 5.9, m - .2): fx(p, 0xe6e2d8, x - .15, x + .15, 0, h, -.3, 0, mt='reboco', t='b'); solid(p, x - .15, x + .15, -.3, 0, -1, h)
    fx(p, CD, 0, m, h - .32, h, -.3, 0, mt='reboco'); [chair(p, x, -1.7, r) for x, r in ((1.5, .3), (2.5, -.4), (6.8, .5), (7.8, -.2))]
    main_body(p, m, L, -D, -.6, h, CD, [J(.8, .95, 1.5, 1.3, n=2, cq=cq), P_(3.3, 1.1, 2.3, pc=br), J(5.0, 1.0, 1.3, 1.2, n=2, cq=cq)], jj((3, 8), 1.0, 1.5, 1.2, c=cq, fino=1), [], jj((2, 5), 1.0, 1.3, 1.1, c=cq, fino=1), suj=.4)
    with p.at(mv(0, h, 0)):
        w = L - m; main_body(p, m, L, -D, -4.6, H - h, CD, [P_(1.0, 1.6, 2.2, pc=br, n=2), J(4.2, .9, 1.7, 1.3, n=2, cq=cq)], jj((2, 6), 1.0, 1.4, 1.2, c=cq, fino=1), jj((2, 6), 1.0, 1.4, 1.2, c=cq, fino=1), jj((2, 5), 1.0, 1.3, 1.1, c=cq, fino=1), y0=0, suj=.4)
        slab(p, m, L, -4.6, -.6, .02, 0xb59f88); fx(p, 0xe2ded3, m - .06, L + .06, -.14, .12, -4.6, -.45, mt='reboco', t='c')
        for x in (m + .16, (m + L) / 2, L - .16): fx(p, 0xe6e2d8, x - .14, x + .14, 0, H - h, -.9, -.62, mt='reboco', t='b')
        guard_rail(p, m + .1, L - .1, .1, -.62, 0x5a3a26, .95, .13)
        for s_ in (m + .05, L - .05):
            with p.at(mv(s_, 0, -.7, math.pi / 2)): guard_rail(p, 0, 3.8, .1, 0, 0x5a3a26, .95, .13)
        fx(p, CD, m, L, H - h - .25, H - h, -.95, -.6, mt='reboco')
    four_slopes(p, 0, m + .3, -D, 0, h + .04, 1.7, .6, TB3); four_slopes(p, m, L, -D, -.6, H + .03, 1.7, .65, TB3); solid(p, 0, m, -D, -2.8, -1, h + .8); solid(p, m, L, -D, -.6, -1, h); solid(p, m, L, -D, -4.6, h, H + .8)
def chair(p, x, z, r, c=0xe6e5e0):
    def f(): p.mat(TB, c); [p.cx(a - .018, a + .018, 0, .4, b - .018, b + .018, 0, 'bc') for a in (-.22, .22) for b in (-.2, .2)]; p.cx(-.25, .25, .4, .44, -.23, .24); p.cx(-.24, .24, .44, .86, -.25, -.22); [p.cx(a - .02, a + .02, .44, .64, -.22, .22) for a in (-.24, .24)]
    p.piece(('cad',), x, .04, z, f, mv(0, 0, 0, r))
PR_.put('casa d3', 'd', 42.9, 58.8, 3.0, 13.4, casad3)
def front_d3(p):
    L = p.L; MB, GM = 0xb5ad9b, 0x4a3426; a, b, c, d = 5.2, 6.4, 11.8, 15.6
    def tre(u, v):
        low_wall(p, u, v, 1.0, MB, e=.18); spears(p, u, v, 1.06, 2.0, GM, -.09); n = max(1, round((v - u) / 1.3)); w = (v - u) / n; p.mat(TB, 0xe6e4dd); [p.quad((u + w * i + .12, .12, .006), (u + w * i + .42, .12, .006), (u + w * i + 1.02, .92, .006), (u + w * i + .72, .92, .006)) for i in range(n)]
    tre(0, a); tre(b, c); tre(d, L)
    for u, v, k in ((a, b, 1), (c, d, 2)):
        for x in (u, v): fx(p, MB, x - .14, x + .14, -.6, 2.1, -.22, .03, mt='reboco', t='b')
        gate_(p, u + .16, v - .16, 1.95, GM, k, -.09, .13); solid(p, u, v, -.2, .0, -1, 2)
    ground_mat(p, 0, a, -2.8, -.2, 'grama', 0xffffff, .05, 3); band_tread(p, a, b, -3, 0, 0xb0a596, .08); ground_mat(p, b, c, -2.9, -.2, 'grama', 0xffffff, .05, 3); band_tread(p, c, L, -3.5, 0, 0xb0a596, .08, 'concreto')
    plan(p, 'ligustro', 2.4, -1.5, 1.15, 1); solid(p, 2.2, 2.6, -1.7, -1.3, -1, 3); cica(p, 8.0, -1.4, 1.0, 2); T_(p, (('azaleia', 4.4, -1.2, 1.1), ('hortensia', 9.6, -1.3, 1.2), ('vasocapim', 6.9, -2.2, .9))); boxwood(p, 10.8, -1.2, .42)
PR_.put('frente d3', 'd', 42.7, 59.2, 0, 4, front_d3, cola=1)
def wall_d4(p):
    L = p.L; a, b = 12.4, 13.8; F_ = 0x6f4a38
    for u, v in ((0, a), (b, L)): low_wall(p, u, v, .8, 0x9a9284, 'pedra', e=.24, capa=0x8d877c); railing_(p, u, v, .85, 1.25, F_, -.12, .22, 'v', 2.2, .01); solid(p, u, v, -.24, 0, -1, 1.2)
    p.mat('concreto', 0x9d978c); [p.cx(a, b, -.4, .12 + .12 * i, -.35 - .3 * i, -.05 - .3 * i if i == 0 else -.05 - .3 * i, 0, 'b') for i in range(2)]; [fx(p, 0x9a9284, x - .16, x + .16, -.5, 1.0, -.3, .03, mt='pedra', t='b') for x in (a, b)]
    drum(p, 15.6, .75); T_(p, (('tufo', 4, -.8, .8), ('tufo', 9, -.7, .6), ('touceira', 17.5, -1.2, .7), ('tufo', 11, -.9, .7)))
PR_.put('mureta d4', 'd', 61.0, 80.2, .1, 2, wall_d4, cola=1)
LI = 0x8f8a98
def sport(p):
    L, D = p.L, p.D; g, H = 3.7, 8.0; n = 3; e = .5; w = (L - e) / n
    main_body(p, 0, L, -D, 0, H - .1, LI, [V_(e + w * i + .05, .08, w - e - .1, g - .55, n=3, pf=2 if i == 1 else 0, cq=0x17191b, ramo=1) for i in range(3)], [], [V_(D - 4.6, .08, 4.0, g - .55, n=3, cq=0x17191b, ramo=1)] + [J(x, 5.9, 1.3, .7, n=2, cq=0x202326) for x in (2, 5, 8)] + [J(x, 1.9, 1.3, .7, n=2, cq=0x202326) for x in (3, 7)], sides(jj((3, 9), 5.6, 1.4, .8, c=0x202326)), suj=.25)
    for i in range(n + 1): x = w * i; fluted(p, x, x + e, -.1, H, .3, GF); p.mat('alu', GF); [p.quad(*((x + k, -.6, a), (x + k, -.6, b), (x + k, H, b), (x + k, H, a))) for k, a, b in ((0, 0, .3), (e, .3, 0))]; solid(p, x, x + e, 0, .32, -1, g)
    for i in range(n): fluted(p, e + w * i, w * (i + 1), g - .4, g + .15, .24, GF); fx(p, GF, e + w * i, w * (i + 1), g - .44, g - .4, 0, .28)
    fluted(p, 0, L, H - .9, H + .35, .32, GF); fx(p, 0x3a3e43, -.03, L + .03, H + .35, H + .42, -.2, .42); parapet(p, 0, L, -D, -.05, H - .12, .5, GF)
    [fx(p, 0x9c97a5, e + w * i + .25, w * (i + 1) - .25, g + .5, H - 1.2, 0, .06, mt='reboco', t='t') for i in range(n)]
    y = (g + H - .7) / 2; texto(p, 'vital.', e / 2 + w * .5, y - .3, .95, .07, 0xf1f0ec, larg=2.6, grosso=.012); texto(p, 'SPORT', e / 2 + w * 1.5, y + .1, .5, .07, 0xc9a45a, larg=2.7); texto(p, 'LIFE', e / 2 + w * 1.5, y - .62, .5, .07, 0xc9a45a, larg=2.0)
    with p.lado('e'):
        c = D - 6.6; fx(p, GF, 0, D, H - .9, H + .35, 0, .06, mt='alu', t='t')
        for k in range(3):
            q = .95 * k; a = [(c - 3.6 + q * .0 + .0, 7.0 - q * .0)]; o = 1.0 * k
            for s_ in (-1, 1):
                x0, x1 = c + s_ * (3.4 - o), c + s_ * (.0 + .0); t = .42
                P4 = [(x0, 6.9), (x0 + s_ * -.0 + (.62 if s_ < 0 else -.62), 6.9), (c + (.31 if s_ > 0 else -.31) * 0 + s_ * .0, 1.55 + o * 1.55 + .95), (c, 1.55 + o * 1.55)]
                P4 = P4 if s_ > 0 and 0 else P4; ar = sum(u[0] * v[1] - v[0] * u[1] for u, v in zip(P4, P4[1:] + P4[:1])); P4 = P4 if ar > 0 else P4[::-1]; p.mat('alu', 0x17191b); poli(p, P4, .05 + .008 * k)
                p.mat('luz', 0xf2ede0); d0 = (.66 if s_ < 0 else -.66); L4 = [(x0 + d0, 6.88), (x0 + d0 * 1.12, 6.88), (c, 1.55 + o * 1.55 + 1.06), (c, 1.55 + o * 1.55 + .99)]; ar = sum(u[0] * v[1] - v[0] * u[1] for u, v in zip(L4, L4[1:] + L4[:1])); poli(p, L4 if ar > 0 else L4[::-1], .075)
    split(p, 3, H + .1, -9) if 0 else None; slab(p, 0, L, 0, .9, .04, 0xa39f99); solid(p, 0, L, -D, 0, -1.5, H)
NO.put('sport', 'd', 48.9, 62.9, 10.4, 20.5, sport, low=-1.6)
def yard_sport(p):
    L = p.L; band_tread(p, 0, L, -10.6, .1, 0xa3a09a, .09); band_tread(p, 0, 2.3, -31, -10.6, 0xa9a59c, .07, 'concreto'); low_wall(p, L - .15, L, 1.6, LI, e=10.4, z=-.1, capa=0x7f7a88); solid(p, L - .2, L, -10.5, -.1, -1, 1.6)
    for x, z in ((2.6, -9.2), (5.0, -.9), (7.3, -9.2), (9.6, -.9), (11.8, -9.2), (14.6, -.9)): p.piece(('vpa',), x, .08, z, lambda: (p.mat(TB, 0x1a1b1d), p.strip_of(np.array([[(k * a, y, k * b) for y, k in ((0, .2), (.95, .3))] for a, b in ((-1, 1), (1, 1), (1, -1), (-1, -1), (-1, 1))]), [0, .5, 1, 1.5, 2], [0, 1], smooth_i=0), fx(p, 0x4a3a2c, -.29, .29, .86, .9, -.29, .29, t='b'), leaves_(p, 0, 0, .9, 13, .62, .62, .05, 4, .2, (0x7f9a82, 0x8fa88e, 0x6f8a74)))); solid(p, x - .3, x + .3, z - .3, z + .3, -1, 1.1)
NO.put('patio sport', 'd', 48.2, 65.0, 0, 31, yard_sport, cola=1)
VL = 0xb0c884
def lemon_(p):
    L, D = p.L, p.D; h = 2.75; bq = 0xe6e5df
    main_body(p, 0, L, -D, -4.7, h, VL, [P_(1.0, .9, pc=0xe3e1da), J(3.9, .9, 1.7, 1.25, n=2, cq=0xe3e1da)], jj((1.5, 5), 1.0, 1.4, 1.1, c=0xe3e1da, fino=1), jj((1.5, 5), 1.0, 1.4, 1.1, c=0xe3e1da, fino=1), sides(jj((1.5, 4.5), 1.0, 1.2, 1.0)), suj=.4)
    main_body(p, 3.2, L, -4.8, -2.0, h, VL, [P_(.4, .9, pc=0x6a4a34), J(1.7, .9, 1.7, 1.25, n=2, cq=0xe3e1da)], [], [], [], suj=.4); slab(p, 0, L, -4.7, .1, .03, 0xb79f8c); fx(p, 0xa5917f, 0, L, -1, .03, 0, .1, mt='concreto', t='tbc')
    for x in (.16, 3.1, 5.1, L - .16): fx(p, bq, x - .12, x + .12, 0, h, -.26, -.02, mt='reboco', t='b'); solid(p, x - .12, x + .12, -.26, 0, -1, h)
    fx(p, bq, 0, L, h - .25, h + .02, -.26, 0, mt='reboco'); fx(p, bq, .05, L - .05, h - .03, h, -4.7, -.26, mt='reboco', t='c'); two_slopes(p, 0, L, -D, 0, h + .02, 1.55, .55, 0x9a5a45, wall_of=bq, edging=0xd9d6cc); [fx(p, 0x9a958a, L / 2 - .3, L / 2 + .3, h + .5 + .09 * i, h + .54 + .09 * i, 0, .03, t='t') for i in range(4)]
    solid(p, 0, L, -D, -4.7, -1, h + 1); solid(p, 3.2, L, -4.8, -2, -1, h + 1)
NO.put('limao', 'd', 39.5, 46.7, 6.6, 13.2, lemon_)
def front_lemon(p):
    L = p.L; B_ = 0xe4e3de; low_wall(p, 3.9, L, .35, 0xd5d2c9, e=.16); spears(p, 3.9, L, .4, 1.35, B_, -.08); gate_(p, .1, 3.85, 1.35, B_, 2, -.08, .13); solid(p, .1, 3.9, -.12, 0, -1, 1.3); low_wall(p, -.12, 0, 1.4, 0xcfccc3, e=6.4, z=-.1); solid(p, -.12, 0, -6.4, 0, -1, 1.4)
    band_tread(p, 0, 3.9, -6.6, .1, 0xaaa499, .07, 'concreto'); ground_mat(p, 3.9, L, -6.4, -.2, 'grama', 0xffffff, .05, 3); plan(p, 'ligustro', 5.9, -2.9, .85, 1); solid(p, 5.7, 6.1, -3.1, -2.7, -1, 2.5); T_(p, (('azaleia', 4.6, -1.0, 1.0), ('hortensia', 7.2, -1.2, 1.1), ('azaleia', 7.6, -5.0, 1.2)))
NO.put('frente limao', 'd', 39.3, 47.5, 0, 7, front_lemon, cola=1)
def carlos(p):
    L, D = p.L, p.D; c = 0xd8d8d6; g = 3.5; H = 7.0; md = 0x7a4f32; m_d2 = 0x5f3c26
    main_body(p, 0, L, -D, 0, H, c, [P_(.7, .95, 2.2, pc=0x6a4430), J(2.2, 1.35, .9, .8, n=1, cq=0x55585a), R_(4.2, L - 5.0, 2.95, pc=0xcdbf9f), dict(t='j', x=1.4, y=g + .1, w=2.0, h=2.2, n=2, cq=0x6a4632, ps=0), dict(t='j', x=6.6, y=g + .1, w=2.0, h=2.2, n=2, cq=0x6a4632, ps=0)], sides(jj((3, 8), 4.4, 1.4, 1.1)), sides(jj((3, 8), 4.4, 1.4, 1.1)), sides(jj((2, 6.5), 4.4, 1.4, 1.1)), suj=.7)
    fx(p, m_d2, -.05, L + .05, g - .28, g - .06, 0, 1.55, mt='madeira', t='t'); fx(p, md, -.08, L + .08, g - .06, g, 0, 1.6, mt='madeira', t='t'); [fx(p, m_d2, x - .07, x + .07, g - .5, g - .28, 0, 1.4, mt='madeira', t='tc') for x in np.linspace(.3, L - .3, 6)]
    for x in (.1, L * .34, L * .67, L - .1): fx(p, md, x - .08, x + .08, g, H - .1, 1.38, 1.54, mt='madeira', t='b')
    n = 3
    for i in range(n):
        a, b = (.18, L * .34 - .08, L * .34 + .08, L * .67 - .08, L * .67 + .08, L - .18)[2 * i:2 * i + 2]; [fx(p, md, a, b, y, y + .07, 1.42, 1.49, mt='madeira', t='ed') for y in (g + .12, g + .95)]; k = round((b - a) / .16); [p.piece(('bal', md), a + (b - a) * j / k, g + .19, 1.455, lambda: (p.mat('madeira', md), p.cx(-.025, .025, 0, .76, -.02, .02, 0, 'bct'))) for j in range(1, k)]
    for x in (.1, L - .1): fx(p, md, x - .03, x + .03, g + .95, g + 1.02, 0, 1.42, mt='madeira', t='t'); [fx(p, md, x - .02, x + .02, g + .1, g + .95, z - .025, z + .025, mt='madeira', t='bc') for z in np.arange(.2, 1.35, .17)]
    telha(p, (-.1, H - .1, 1.75), (L + .1, H - .1, 1.75), (L + .1, H + .2, 0), (-.1, H + .2, 0), 0x8d9091, 'fibro'); fx(p, m_d2, -.08, L + .08, H - .24, H - .1, 1.6, 1.72, mt='madeira')
    y0, y1 = H + .0, H + 1.55; fx(p, 0x131416, -.1, L + .1, y0, y1, 1.72, 1.84); [fx(p, 0x4a4d50, x - .03, x + .03, y0, y1 - .1, 1.0, 1.72, mt='zinco') for x in (.4, L / 2, L - .4)]
    texto(p, 'CARLOS', L * .32, y0 + .82, .5, 1.84, 0xf0efea, larg=3.4, grosso=.02); texto(p, 'Chapeação e Pintura', L * .32, y0 + .26, .36, 1.84, 0xf0efea, larg=4.6, deita=.15)
    X, Y = L * .8, y0 + .32; s_ = .74; p.mat(TB, 0xb4b9bd); poli(p, [(X + a * s_, Y + b * s_) for a, b in ((-2.0, .1), (2.0, .1), (2.05, .45), (1.75, .68), (1.0, .8), (.45, 1.2), (-.75, 1.22), (-1.4, .82), (-2.0, .66))], 1.845); p.mat(TB, 0x3a4148); poli(p, [(X + a * s_, Y + b * s_) for a, b in ((-1.15, .82), (.8, .82), (.36, 1.12), (-.7, 1.13))], 1.852); [(p.mat(TB, 0x0b0b0c), p.disc(X + a * s_, Y + .12 * s_, 1.856, .3 * s_, 14), p.mat(TB, 0x9da2a6), p.disc(X + a * s_, Y + .12 * s_, 1.862, .19 * s_, 12)) for a in (-1.2, 1.25)]
    two_slopes(p, 0, L, -D, 0, H, 1.1, .3, 0x7f8486, 'fibro', c, 1, bf=0); conduit(p, 3.6, 1.2, 3.1); meter(p, 3.6, 1.0, 0, 1); slab(p, 0, L, 0, 1.6, .04, 0xa09b91); solid(p, 0, L, -D, 0, -1.5, H + 1)
NO.put('carlos', 'd', 28.3, 38.8, 9.6, 12, carlos)
def yard_carlos(p):
    L = p.L; band_tread(p, 0, L, -9.8, .1, 0xa39e94, .08, 'concreto'); stain(p, 4, 9.6, -7.5, -1.2, 0x86817a, .1, 6, .9); drum(p, 3.0, -8.9)
    for x in (.75, 1.95): fx(p, 0x8f9496, x - .025, x + .025, -.3, 2.4, -2.02, -1.98, mt='zinco', t='b')
    fx(p, 0xc9452f, .75, 1.95, .5, 2.4, -2.0, -1.97); note(p, .85, 1.85, 1.1, 2.2, -1.97, 0xefece2, 4); fx(p, 0xc9452f, .75, 1.95, .5, 2.4, -2.05, -2.03); solid(p, .7, 2.0, -2.1, -1.9, -1, 2.4); T_(p, (('tufo', .4, -7, .6), ('tufo', .5, -4.4, .5)))
NO.put('patio carlos', 'd', 28.0, 39.2, 0, 10, yard_carlos, cola=1)
def back_lemon(p):
    L, D = p.L, p.D; c = 0xd6cfbf; main_body(p, 0, L, -D, 0, 2.8, c, sides(jj((1.2, 5.5), 1.0, 1.4, 1.1)), sides(jj((2, 5), 1.0, 1.3, 1.1)), sides(jj((2, 5), 1.0, 1.3, 1.1)), [], suj=.6); four_slopes(p, 0, L, -D, 0, 2.85, 1.6, .55, 0xa5644a); solid(p, 0, L, -D, 0, -1.5, 3)
NO.put('fundo limao', 'd', 36.0, 45.0, 23.6, 7.6, back_lemon)
MV, PG = 0x6c4644, 0xb8a78f
def wall_d5(p):
    L = p.L; a, b = 5.6, 7.6; c, d = 17.6, 19.6
    for u, v in ((.1, a), (b, c), (d, L)): low_wall(p, u, v, 1.0, PG, 'blocos', capa=0xcabfa9); panes(p, u + .05, v - .05, 1.05, 1.75); solid(p, u, v, -.2, 0, -1, 1.7)
    bloco(p, MV, a, b, 2.1, .0); fx(p, 0x5c3a38, a - .04, b + .04, 2.1, 2.16, -.3, .06, mt='reboco')
    for x in (c, d - .4): fx(p, 0xcdbfa8, x, x + .4, -.6, 2.6, -.5, .02, mt='reboco', t='b'); solid(p, x, x + .4, -.5, 0, -1, 2.6)
    fx(p, 0xcdbfa8, c - .1, d + .1, 2.6, 2.95, -.8, .2, mt='reboco'); fx(p, 0x5a3a28, c + .4, d - .4, .06, 2.3, -.3, -.24, mt='madeira'); solid(p, c, d, -.35, -.2, -1, 2.3)
    [boxwood(p, x, -.8, r) for x, r in ((1.0, .4), (2.4, .34), (4.4, .42), (9.0, .4), (11.6, .36), (14.0, .44))]; T_(p, (('jeriva', 16.2, -1.7, .85, 1), ('azaleia', 3.4, -1.0, 1.0), ('hortensia', 10.2, -1.0, 1.1), ('vasocapim', 12.8, -1.1, .9), ('azaleia', 15.0, -1.2, 1.1), ('hortensia', 20.8, -1.6, 1.2)))
NO.put('muro d5', 'd', 5.6, 27.4, .1, 2, wall_d5, cola=1)
def rancho(p):
    L, D = p.L, p.D; telha(p, (-.3, 2.35, .4), (L + .3, 2.35, .4), (L + .3, 2.9, -D - .3), (-.3, 2.9, -D - .3), 0x8f908b, 'fibro'); p.mat('madeira', 0x6a5a48); q = [(-.3, 2.3, .4), (L + .3, 2.3, .4), (L + .3, 2.85, -D - .3), (-.3, 2.85, -D - .3)]; p.quad(*q[::-1])
    for x in np.linspace(.15, L - .15, 4):
        for z, h in ((.1, 2.32), (-D, 2.85)): p.mat('madeira', 0x7d6a54); p.tube([(x, -.6, z), (x + .03, h, z)], .075, 6); solid(p, x - .1, x + .1, z - .1, z + .1, -1, 2)
    fx(p, 0x75614c, 0, L, 2.2, 2.3, .06, .14, mt='madeira'); p.mat('zinco', 0x8a857b); p.quad((0, .1, -D + .08), (L, .1, -D + .08), (L, 2.7, -D + .08), (0, 2.7, -D + .08)); p.quad((L, .1, -D + .04), (0, .1, -D + .04), (0, 2.7, -D + .04), (L, 2.7, -D + .04))
    def pn():
        A = np.array([[((.5 + .0 * i) * r_ * math.cos(t), y, -.5 * r_ * math.sin(t)) for r_, y in ((.62, .04), (.97, 0), (1, .14), (.97, .28), (.62, .24))] for t in np.linspace(0, 2 * math.pi, 13) for i in (0,)]); p.mat('borracha', 0x1f2022); p.strip_of(A, np.arange(13) * .2, np.arange(5) * .1); p.mat('borracha', 0x0e0f10); p.strip_of(A[:, [4, 0]], np.arange(13) * .2, [0, .2])
    r = np.random.default_rng(7)
    for i, (x, z, k) in enumerate(((.8, -.9, 5), (2.0, -1.0, 6), (3.2, -.8, 4), (4.5, -1.1, 6), (5.7, -.9, 5), (7.0, -1.0, 3), (8.2, -.9, 5), (1.4, -2.3, 7), (2.7, -2.4, 6), (4.0, -2.3, 7), (6.3, -2.4, 6), (7.6, -2.3, 7), (-1.2, .2, 3), (9.9, -.6, 4))):
        [p.piece(('pnc',), x + float(r.uniform(-.05, .05)), .02 + .285 * j, z + float(r.uniform(-.05, .05)), pn) for j in range(k)]; solid(p, x - .48, x + .48, z - .48, z + .48, -1, .285 * k)
NO.put('rancho', 'e', 4.0, 13.0, 13.4, 5, rancho)
def container(p):
    L, D = p.L, p.D; c = 0x43474b; H = 2.6; p.mat('alu', c)
    for q, w in (('a', L), ('d', D), ('f', L), ('e', D)):
        with p.lado(q): fluted(p, .08, w - .08, .15, H - .1, -.06, c, .14)
    [fx(p, 0x35383c, *q) for q in ((0, L, .0, .15, -.1, 0), (0, L, H - .1, H, -.1, 0), (0, L, 0, .15, -D, -D + .1), (0, L, H - .1, H, -D, -D + .1), (0, .1, 0, H, -.1, 0), (L - .1, L, 0, H, -.1, 0), (0, .1, 0, H, -D, -D + .1), (L - .1, L, 0, H, -D, -D + .1), (0, .1, H - .1, H, -D, 0), (L - .1, L, H - .1, H, -D, 0))]; slab(p, 0, L, -D, 0, H - .02, 0x4a4e52); solid(p, 0, L, -D, 0, -1, H)
WORKS.append(dict(nome='conteiner', a=[round(float(v), 3) for v in NO.A + NO.d * 24.6 + NO.n * 18.2], b=[round(float(v), 3) for v in NO.A + NO.d * 20.4 + NO.n * 22.7], L=6.16, D=2.44, fn=container))
def plot_e2(p):
    L = p.L; r = np.random.default_rng(3); ground_mat(p, .5, L - .8, -2.1, -.1, 'casca', 0xa5957c, .2, 2.5, 4) if 0 else None
    for i, (a, b, z0, z1, c) in enumerate(((1, 12, -9, -2, 0xa89a72), (10, 24, -7.5, -1.5, 0x9f9468), (3, 15, -12.8, -7, 0xa3946c), (15, 25, -13, -6.5, 0xab9c76), (22, 28.5, -4.6, -1, 0xa29468))): stain(p, a, b, z0, z1, c, .05 + .006 * i, i + 2, 1.4)
    T_(p, [('jeriva', 2.6 + 5.1 * i, -1.8, k, 1) for i, k in enumerate((.76, .82, .72, .84, .78, .74))] + [('bana', 1.4, -8.2, 1.0, 1), ('bana', 2.8, -10.4, .85, 1), ('bana', .4, -11.4, .9, 1)]); [plan(p, 'tufo', float(r.uniform(1, 26)), float(r.uniform(-12.5, -.8)), round(float(r.uniform(.5, 1.1)), 2)) for _ in range(34)]
NO.put('terreno e2', 'e', 2.0, 31.0, 0, 13, plot_e2, cola=1)
def walkway_e(p): L = p.L; ground_mat(p, 0, L, .12, 1.75, 'casca', 0xa5957c, .2, 2.5, 4); stain(p, 1, L * .5, .2, 1.0, 0x8a8a5e, .21, 2, .6); stain(p, L * .55, L - 1, .15, .9, 0x93906a, .21, 5, .6); [plan(p, 'tufo', x, .3, .5) for x in np.arange(2, L, 5.3)]
NO.put('passeio e', 'e', 3.0, 65.0, 0, 1, walkway_e, cola=1)
