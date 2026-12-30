import q_sc108 as base
from q_sc108 import *
WORKS = base.WORKS; WORKS.clear()
REMOVED = [[-444.0, 162.9], [-332.6, 162], [-326.4, 156.7], [-316.7, 175.3], [-340.7, 169], [-351.5, 178.4], [-339.6, 185], [-352.2, 115.6], [-368.6, 128.3], [-373.4, 151.9], [-370.9, 203.4], [-380.9, 216], [-412, 224.1], [-402.8, 174.5], [-408, 183.1], [-418.4, 189], [-438.5, 206.5]]
def steps(p, steps_, y0, c, flashing, e=.3):
    L = p.L; y = y0
    for m, t in steps_:
        fx(p, c, m, L - m, y, t, -e, 0, mt='reboco', t='bc'); y = t
    for (m, t), (n, _) in zip(steps_, steps_[1:] + [(L / 2, 0)]): [fx(p, flashing, a, b, t, t + .09, -e - .04, .05) for a, b in ((m - .03, n), (L - n, L - m + .03))]
def paneling(p, c, x0, x1, y0, y1, z=.05, passo=.4, c2=0x2a1c15):
    fx(p, c, x0, x1, y0, y1, 0, z, mt='madeira', t='t'); n = max(1, round((x1 - x0) / passo)); p.mat('liso', c2); [p.quad((x - .012, y0, z + .004), (x + .012, y0, z + .004), (x + .012, y1, z + .004), (x - .012, y1, z + .004)) for x in np.linspace(x0, x1, n + 1)[1:-1]]
def railing_opening(p, x0, x1, y0, y1, c, z=.04, passo=.16):
    p.mat('liso', c); [p.cx(x - .009, x + .009, y0, y1, z, z + .018, 0, 'tbc') for x in np.arange(x0 + passo / 2, x1, passo)]; [p.cx(x0, x1, y - .018, y + .018, z, z + .022, 0, 't') for y in (y0 + .05, (y0 + y1) / 2, y1 - .05)]
def ball_(p, x, z, r=.4, y=None):
    def f():
        n, m = 9, 6; g = np.random.default_rng(3); k = g.random((n, m)) * .12 + .94; k[-1] = k[0]; a = np.linspace(0, 2 * math.pi, n); t = np.linspace(.0, math.pi * .86, m); p.mat('grama', 0x5f7a45); p.strip_of(np.array([[(math.sin(q) * math.cos(b) * k[i, j], math.cos(q) * k[i, j], -math.sin(q) * math.sin(b) * k[i, j]) for j, q in enumerate(t[::-1])] for i, b in enumerate(a)]), a, t)
    m = np.eye(4) * r; m[3, 3] = 1; p.piece(('buxo',), x, r * .82 if y is None else y, z, f, m)
def vase_(p, x, z, r=.24, h=.6, c=0xe2e0da, y=.0): p.mat('concreto', c); p.tube([(x, y, z), (x, y + h, z)], [r * .72, r], 9, 0, 1)
def onda(p, x0, x1, y0, y1, z0, z1, c, amp=.35, n=18):
    X = np.linspace(x0, x1, n + 1); T = [y1 + amp * math.sin((x - x0) / (x1 - x0) * 2 * math.pi * 1.5 - .6) for x in X]; p.mat('reboco', c); U = X - x0
    p.strip_of(np.array([[(x, y0, z1), (x, t, z1)] for x, t in zip(X, T)]), U, [0, 1], smooth_i=0); p.strip_of(np.array([[(x, t, z1), (x, t, z0)] for x, t in zip(X, T)]), U, [0, z1 - z0]); p.strip_of(np.array([[(x, t, z0), (x, y0, z0)] for x, t in zip(X, T)]), U, [0, 1], smooth_i=0); p.quad((x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1))
    [p.quad((x, y0, a), (x, y0, b), (x, t, b), (x, t, a)) for x, a, b, t in ((x0, z0, z1, T[0]), (x1, z1, z0, T[-1]))]
def stripes(p, xs, z0, z1, c=0xc9a52e, y=.075): [ground_mat(p, x - .05, x + .05, z0, z1, 'liso', c, y, 3) for x in xs]
def becker(p):
    L, D = p.L, p.D; b = 0xe4e3df; r = 0xb0262b; main_body(p, 0, L, -D, 0, 7.6, b, [V_(.6, .05, 5.6, 2.8, n=4, pf=2, ramo=0), V_(7.2, .3, 3.4, 2.5, n=2, ramo=0)] + jan((9, 13, 17), 5.6, 1.8, .9), sides(jan(np.arange(3, D - 2, 5.5), 5.4, 1.8, .9)), sides(jan(np.arange(3, D - 2, 5.5), 5.4, 1.8, .9)), sides(jan((3, 9, 15), 5.4, 1.8, .9)), suj=.6)
    fx(p, r, -.05, 10.9, 3.1, 4.9, 0, .15, t='t'); fx(p, r, 6.3, 7.1, 0, 3.1, 0, .06, t='t'); parapet(p, 0, L, -D, 0, 7.5, .7, b); water_tank(p, 15, 7.5, -8); water_tank(p, 17, 7.5, -8); solid(p, 0, L, -D, 0, -2, 7.6)
def becker_front(p):
    L, D = p.L, p.D; r = 0xb0262b; w = 0xf0efec
    telha(p, (0, 4.15, -.1), (L, 4.15, -.1), (L, 4.45, -D), (0, 4.45, -D), 0xc9ccce, 'fibro'); p.mat('alu', 0xb9bdbf); p.quad((0, 4.02, -D), (L, 4.02, -D), (L, 4.02, -.1), (0, 4.02, -.1))
    fx(p, r, -.15, L + .15, 3.55, 5.1, -.12, .12); fx(p, r, -.15, .05, 3.55, 5.1, -D, -.12); fx(p, r, L - .05, L + .15, 3.55, 5.1, -D, -.12)
    texto(p, 'BECKER', 3.4, 3.95, .8, .12, w, larg=4.6, grosso=.03)
    with p.lado('e'): texto(p, 'BECKER', D - 3.2, 3.95, .75, .15, w, larg=4.2, grosso=.03)
    for x in (.15, 4.4): fx(p, 0xb01f26, x - .08, x + .08, -.6, 4.0, -.5, -.34, t='b'); solid(p, x - .1, x + .1, -.52, -.32, 0, 4)
    x0 = 6.4
    with p.at(mv(x0, 0, -.7)): main_body(p, 0, L - x0, -4.6, 0, 3.6, 0xdfddd8, [V_(.15, .5, L - x0 - .3, 2.5, n=3, ramo=0)], [V_(.2, .5, 4.0, 2.5, n=3, ramo=0)], [V_(.2, .05, 4.0, 2.9, n=3, pf=2, ramo=0)], suj=.4); fx(p, 0xe2b93a, .3, 1.35, .7, 2.0, .03, .05, t='t'); fx(p, r, 1.5, 2.6, .7, 2.0, .03, .05, t='t'); note(p, 1.65, 2.45, .9, 1.8, .05, w, 4); note(p, .42, 1.25, .9, 1.8, .05, 0xb3222a, 3)
    solid(p, x0, L, -5.3, -.7, 0, 3.6)
def totem_becker(p): fx(p, 0x1d1e21, 0, 1.7, -.3, 8, -.4, 0); fx(p, 0xb0262b, .1, 1.6, 5.9, 7.2, 0, .05, t='t'); texto(p, 'BECKER', .85, 6.35, .34, .05, 0xf0efec, larg=1.3, grosso=.02); note(p, .25, 1.45, 3.9, 5.3, 0, 0x8d8f92, 4); solid(p, 0, 1.7, -.4, 0, 0, 8)
def rosa(p):
    L, D = p.L, p.D; b = 0xcdbabb; md = 0x5b3220; h = 2.95; c = 2.9
    main_body(p, c, L, -D, 0, h, b, [J(1.0, .85, 1.75, 1.4, n=2, cq=md, psc=0x6b3b26), J(4.0, .85, 1.75, 1.4, n=2, cq=md, psc=0x6b3b26)], sides(jan((2, 6), 1, 1.4, 1.1, c=md)), sides(jan((2.2,), 1, 1.2, 1.1, c=md)), sides(jan((2,), 1, 1.4, 1.1, c=md)), suj=.6)
    four_slopes(p, c, L, -D, 0, h + .05, 2.0, .5, 0x9a6350); fx(p, 0xdccdca, -.1, c, h - .35, h + .05, -6.2, .35, mt='reboco', t='d'); fx(p, b, 0, c, -1.8, h - .35, -6.2, -6.05, mt='reboco'); fx(p, 0x3a2e2b, .9, 2.4, .1, 2.2, -6.05, -6.0, t='t')
    for z in (.2, -3): fx(p, b, .0, .22, -1.8, h - .35, z - .22, z, mt='reboco', t='bc')
    fx(p, 0xb7babc, c + 3.1, c + 3.17, .0, h, .0, .07)
    x, y, z = c + .35, h + 1.5, -.9; p.mat('liso', 0x9da1a3); p.tube([(x, h - .3, z), (x, y + .5, z)], .05, 6)
    with p.at(mv(x, y, z, -.5)):
        a = np.linspace(0, 2 * math.pi, 15); R = [0, .5, 1.0, 1.35]; g = lambda s: np.array([[(q * math.cos(t), .55 + q * math.sin(t) * .55 + q * q * .0, .25 * q * q + q * math.sin(t) * -.75) for q in R] for t in a]); p.mat('liso', 0x8f9598); p.strip_of(g(1), a, R); p.strip_of(g(1), a, R, inverse=1); p.mat('liso', 0x5a5e61); p.tube([(0, .55, 0), (0, 1.15, .95)], .025, 4)
    solid(p, c, L, -D, 0, -1, h); solid(p, 0, c, -6.2, -6.05, 0, 2.6)
def fence_pink2(p):
    L = p.L; c = 0xc2b182; ground_mat(p, 0, L, -p.D, -.2, 'concreto', 0xa39a90, .05, 3); low_wall(p, 3.2, L, .25, 0xcdbfa6); railing_(p, 3.2, L, .3, 1.5, c, -.07, .13, 'v', 2.3, .016); gate_(p, .05, 3.1, 1.5, c, 2, -.07, .13); solid(p, 0, L, -.2, 0, 0, 1.5); plan(p, 'jeriva', -.6, -1.4, .8, 1); plan(p, 'jeriva', 3.4, -1.1, .62, 1); plan(p, 'vasorafis', 9.0, -.75, .7)
def meurer(p):
    L, D = p.L, p.D; o = 0xb08d68; b = 0xdedcd7; pt = 0x2a2523
    main_body(p, 0, L, -D, 0, 3.1, b, [V_(1.35, .06, 2.6, 2.35, n=2, pf=1, cq=pt, ramo=2), V_(5.75, .06, 2.5, 2.35, n=2, pf=1, cq=pt, ramo=1)], suj=.4); fx(p, o, 0, L, 3.1, 6.0, -D, -.02, mt='reboco', t='bc')
    steps(p, [(0, 6.0), (.9, 6.6), (2.7, 7.2)], 3.1, o, 0x7a4a2c); telha(p, (-.25, 5.0, -D), (-.25, 5.0, -.3), (L / 2, 6.5, -.3), (L / 2, 6.5, -D), 0x7d7f80, 'fibro'); telha(p, (L + .05, 5.0, -.3), (L + .05, 5.0, -D), (L / 2, 6.5, -D), (L / 2, 6.5, -.3), 0x7d7f80, 'fibro'); p.mat('reboco', o); p._p([(L, 5.9, -D), (0, 5.9, -D), (L / 2, 6.5, -D)], [(0, 0, -1)] * 3, [(0, 0), (L, 0), (4, 1)], [(0, 1, 2)])
    railing_opening(p, 1.35, 3.95, .1, 2.35, 0xc9cbca, -.18, .17); railing_opening(p, 5.75, 8.25, .1, 2.35, 0x2b2b2d, -.18, .2); small_roof(p, 1.0, 4.9, 2.5, 0, .8, 0x9c8f7c, .22)
    fx(p, 0xe6e4df, -.1, 5.05, 2.85, 4.05, -.3, .38); fx(p, 0x3b3c3f, -.12, 5.07, 4.05, 4.1, -.3, .4); fx(p, 0x3a2620, 5.05, L + .02, 2.95, 4.0, -.1, .32)
    texto(p, 'MEURER', 2.5, 3.42, .43, .38, 0x4b4d50, larg=3.1); fx(p, 0x4b4d50, .9, 4.1, 3.32, 3.34, .38, .39, t='t'); texto(p, 'RELOJOARIA E ÓTICA', 2.5, 3.03, .2, .38, 0x4b4d50, larg=3.0); texto(p, 'Thais Modas', 7.0, 3.32, .38, .32, 0xe2d6bd, larg=2.5, deita=.3)
    for x in (5.4, 8.6): p.mat('liso', 0xb08a4a); p.disc(x, 3.48, .326, .2, 7, .1); p.disc(x, 3.48, .33, .06, 6)
    for i, c in enumerate('ÓTICA'): texto(p, c, .62, 2.12 - i * .4, .27, .0, 0x2f3033, grosso=.02)
    for x in (2.1, 3.7, 6.6): p.mat('liso', 0x26282a); p.tube([(x, 4.1, .1), (x, 4.35, .3), (x, 4.28, .55)], .02, 4); p.cx(x - .12, x + .12, 4.2, 4.32, .5, .64)
    fx(p, 0xe0dfda, 4.15, 5.3, .9, 2.4, 0, .04, t='t'); note(p, 4.3, 5.1, 1.7, 2.3, .04, 0x7d9c98, 3); p.mat('concreto', 0x4a2f28); p.tube([(5.35, -.1, .3), (5.35, .55, .3)], [.13, .2], 8, 0, 1); plan(p, 'samambaia', 5.35, .3, .5); solid(p, 0, L, -D, 0, -1, 6)
def sweet(p):
    L, D = p.L, p.D; b = 0xe3e4e4; am = 0xd39a1c; m = 0x5a3120; md = 0x745038; W = 7.6; al = 0xc4c7c8
    main_body(p, 0, W, -D, 0, 10.0, b, [P_(.75, .95, 2.5, pc=0x2b2d2e), V_(2.5, .95, 3.2, 1.6, n=2, cq=0x1f1c1b, ramo=0), J(3.2, 4.8, 1.9, 1.15, n=4, cq=al, fino=1), J(1.0, 7.8, 2.1, 1.0, n=4, cq=al, fino=1), J(4.7, 7.8, 1.9, 1.0, n=4, cq=al, fino=1)], sides(jan((3.4,), 8, 1.6, 1)), sides(jan((3, 7), 7.9, 1.6, 1.0)), sides(jan((1, 4.4), 5, 1.6, 1.0) + jan((1, 4.4), 8, 1.6, 1.0)), suj=.4)
    main_body(p, W, L, -D, 0, 6.6, b, [V_(.4, .95, 2.4, 1.6, n=2, cq=0x1f1c1b, ramo=0), V_(6.0, .05, 2.2, 2.5, n=2, pf=1, cq=0x1f1c1b, ramo=0), J(1.0, 4.75, 1.6, 1.15, n=2, cq=0xe3e4e2, fino=1), J(3.5, 4.75, 2.6, 1.15, n=4, cq=al, fino=1), J(7.0, 4.75, 1.2, 1.15, n=2, cq=0xe3e4e2, fino=1)], [V_(.5, .95, 3.6, 1.6, n=3, cq=0x1f1c1b, ramo=0), P_(8.6, .95, 2.2, pc=0x3b3d40)] + sides(jan((1.2, 4.6, 8), 4.75, 1.7, 1.15, 4)), [], sides(jan((2, 5.6), 4.8, 1.4, 1.1)), suj=.4)
    [fx(p, 0xd6d8d8, x + .05, x + 1.1 + q, 4.98, 5.86, -.13, -.1) for x, q in ((W + 1.0, .45), (W + 7, .05))]
    for x0, x1, y in ((-.35, W + .35, 10.0), (W - .3, L + .55, 6.6)): z1 = .75; fx(p, 0xa7abac, x0, x1, y, y + .2, -D - .3, z1, mt='reboco'); telha(p, (x0, y + .2, z1), (x1, y + .2, z1), (x1, y + .85, -D - .3), (x0, y + .85, -D - .3), 0x8f9394, 'fibro'); p.mat('reboco', b); [p._p([(x, y + .2, z1 - .1), (x, y + .2, -D - .28), (x, y + .84, -D - .28)], [(s, 0, 0)] * 3, [(0, 0), (D, 0), (D, 1)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((x0 + .02, -1), (x1 - .02, 1))]; p.quad((x1, y + .1, -D - .29), (x0, y + .1, -D - .29), (x0, y + .84, -D - .29), (x1, y + .84, -D - .29))
    [paneling(p, md, a, q, 0, 2.95) for a, q in ((0, .7), (1.75, 2.45), (5.75, W + .35), (W + 2.85, W + 5.95), (W + 8.25, L))]; [fx(p, 0xb0653f, a, q, 0, .95, 0, .07, mt='tijolo', t='t') for a, q in ((2.5, 5.7), (W + .4, W + 2.8))]
    fx(p, am, -.05, L + .5, 3.1, 4.15, 0, .5, t='t'); fx(p, m, -.1, L + .55, 4.15, 4.25, 0, .55); fx(p, m, -.1, L + .55, 3.0, 3.1, 0, .55); fx(p, m, -.1, .1, 3.0, 4.25, 0, .55); fx(p, am, L, L + .5, 3.1, 4.15, -7, 0, t='e'); fx(p, m, L, L + .55, 4.15, 4.25, -7.05, 0); fx(p, m, L, L + .55, 3.0, 3.1, -7.05, 0)
    texto(p, 'PANIFICADORA', L - 2.0, 3.5, .33, .5, 0xeeece6, larg=3.6); texto(p, 'Doce P', W + 4.4, 1.8, .55, .055, 0x120f0e, larg=2.3, grosso=.012)
    with p.lado('d'):
        [paneling(p, md, a, q, 0, 2.95) for a, q in ((0, .5), (4.1, 6.9))]; fx(p, 0xb0653f, .5, 4.1, 0, .95, 0, .07, mt='tijolo', t='t'); texto(p, 'CONFEITARIA', 3.4, 3.5, .33, .5, 0xeeece6, larg=3.4)
    solid(p, 0, W, -D, 0, -1, 10); solid(p, W, L, -D, 0, -1, 6.6)
def talisma(p):
    L, D = p.L, p.D; b = 0xc5b99f; w = 0xdedcd5; az = 0x1f3a8f; vd = 0x2e7d5b; H = 7.75; f = [V_(.8, .3, 4.5, 2.5, n=3, cq=0xd2d5d6, ramo=1), V_(6.0, .3, 3.5, 2.5, n=2, cq=0xd2d5d6, ramo=1), V_(10.9, .05, 3.9, 2.75, n=3, pf=2, cq=0xb9bcbd, ramo=2)]
    for y in (4.85,): f += [dict(t='o', x=x, y=y, w=3.7, h=2.55, d=1.2, fc=w, piso=0xa8a49b, vs=[J(x + q, y + .05, 2.1, 2.1, n=2, cq=PR, ps=0, fino=1)]) for x, q in ((.5, 1.0), (L - 4.2, .6))] + jan((4.75, 10.0), y + 1.15, .75, .8, 1, PR) + jan((7.2,), y + .9, 1.3, 1.1, 2, PR)
    lt = sides(jan(np.arange(2, D - 2, 4.4), 5.7, 1.4, 1.1)); main_body(p, 0, L, -D, 0, H, b, f, lt, lt, lt[:6], suj=.6); [fx(p, w, *q, 0, .03, mt='reboco', t='tb') for q in ((6.4, 7.2, 4.6, H + .1), (8.5, 9.3, 4.6, H + .1), (7.2, 8.5, 4.6, 5.7), (7.2, 8.5, 6.85, H + .1))]
    for x0, x1, h in ((0, 4.7, 1.1), (4.7, 6.4, .75), (6.4, 9.3, .45), (9.3, 10.9, .75), (10.9, L, 1.1)): z = .5 if h > 1 else .12 if h > .5 else 0; fx(p, b if h > .5 else w, x0, x1, H - (.75 if h > 1 else 0), H + h, -.25, z, mt='reboco')
    for x0, x1 in ((0, 4.7), (10.9, L)):
        for y in (4.85,): fx(p, b, x0, x1, y - .1, y + .75, 0, .5, mt='reboco', t='t'); p.mat('liso', w); p.tube([(x0 + .2, y + 1.02, .42), (x1 - .2, y + 1.02, .42)], .025, 5); [p.tube([(x, y + .7, .42), (x, y + 1.02, .42)], .018, 4) for x in np.linspace(x0 + .2, x1 - .2, 4)]
    fx(p, az, -.35, 9.9, 3.05, 4.75, 0, .75, t='t'); fx(p, vd, 9.9, L + .1, 3.05, 4.95, 0, .8, t='t'); fx(p, az, 0, .7, -.8, 3.05, 0, .1, t='tb'); fx(p, az, 5.35, 5.95, -.8, 3.05, 0, .1, t='tb')
    texto(p, 'TALISMÃ', 3.3, 3.5, .75, .75, 0xeceae4, larg=4.4, grosso=.02); p.mat('liso', 0xb9c0c8); p.disc(8.0, 3.9, .765, .56, 16, .42); p.disc(8.0, 3.9, .765, .26, 5); texto(p, 'Compre', 11.75, 3.75, .55, .8, 0xe8d24a, larg=2.3, grosso=.03); texto(p, 'Mais', 13.95, 3.75, .55, .8, 0xeceae4, larg=1.5, grosso=.03); fx(p, 0xd9dcd6, 10.7, 14.8, 3.45, 3.5, .8, .81, t='t')
    slab(p, 0, L, -D, 0, H + .02, 0x8d8b86); water_tank(p, 8, H, -9); p.mat('reboco', b); [p.cx(*q, H, H + .45, *r, 0, 'b') for q, r in (((0, .2), (-D, -.25)), ((L - .2, L), (-D, -.25)), ((.2, L - .2), (-D, -D + .2)))]; solid(p, 0, L, -D, 0, -1, H)
def size_(p):
    L, D = p.L, p.D; b = 0xdedbd6; r = 0xb3262a; main_body(p, 0, L, -D, 0, 4.6, b, [V_(.8, .7, 2.0, 1.9, n=1, cq=0xd2d5d6, ramo=2), V_(3.3, .1, 3.9, 2.6, n=3, pf=2, cq=0x3b3d40, ramo=2), V_(7.7, .05, 1.8, 2.6, n=2, pf=1, cq=0x3b3d40, ramo=2), V_(9.9, .3, 1.6, 2.4, n=1, cq=0xd2d5d6, ramo=2)], [], [], [], suj=.5)
    fx(p, r, -.15, L + .25, 3.0, 5.05, 0, .7, t='t'); slab(p, 0, L, -D, 0, 4.62, 0x8f8d88); telha(p, (0, 4.65, -.3), (L, 4.65, -.3), (L, 5.3, -D), (0, 5.3, -D), 0x8f9495, 'fibro'); p.mat('reboco', b); p.quad((L, 4.5, -D), (0, 4.5, -D), (0, 5.3, -D), (L, 5.3, -D)); [p._p([(x, 4.6, 0), (x, 4.6, -D), (x, 5.3, -D)], [(s, 0, 0)] * 3, [(0, 0), (D, 0), (D, 1)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((0, -1), (L, 1))]
    w = 0xf0eeea; p.mat('liso', w); [p.tube(q, .045, 4) for q in ([(3.5, 3.95, .73), (4.5, 4.6, .73), (5.5, 3.95, .73)], [(3.8, 3.95, .73), (3.8, 3.5, .73), (5.2, 3.5, .73), (5.2, 3.95, .73)])]; texto(p, 'SM', 4.5, 3.65, .32, .7, w, larg=.75, grosso=.02); texto(p, 'SIZE', 7.0, 3.85, .75, .7, w, larg=2.6, grosso=.03); texto(p, 'MATERIAIS DE CONSTRUÇÃO', 7.0, 3.5, .17, .7, w, larg=2.8)
    for x in (.35, 3.0, 7.45, 9.7): vase_(p, x, .45, .2, .5); ball_(p, x, .45, .26, .68); solid(p, x - .2, x + .2, .25, .65, 0, .7)
    p.mat('madeira', 0xa8262a); [p.cx(1.0, 2.6, y, y + .05, *z) for y, z in ((.42, (.35, .55)), (.42, (.58, .78)), (.66, (.27, .32)), (.8, (.27, .32)))]; [p.cx(x, x + .07, 0, .84 if z < .3 else .42, z, z + .06) for x in (1.05, 2.48) for z in (.26, .7)]; solid(p, 1.0, 2.6, .26, .78, 0, .8); solid(p, 0, L, -D, 0, -1, 4.6)
def yard_size(p):
    L, D = p.L, p.D; c = 0x3a3d40; ground_mat(p, .1, L, -D, 0, 'concreto', 0x9c968b, .05, 3); railing_(p, .1, L - .1, .12, 2.1, c, -.1, .13, 'v', 2.3, .013); solid(p, 0, L, -.2, 0, 0, 2.1); fx(p, 0x1b1b1d, 2.2, 6.2, 1.1, 1.8, -.05, -.02); texto(p, 'PROMOÇÃO', 4.2, 1.3, .32, -.02, 0xecebe6, larg=3.2, grosso=.02)
    for x, z, w, h, k in ((1.2, -3.6, 1.2, .9, 0xa8603f), (2.8, -4.2, 1.2, 1.2, 0xa8603f), (4.6, -3.8, 1.3, .8, 0xa9a59b), (6.4, -4.4, 1.2, 1.0, 0xb3aea2), (7.6, -3.4, .9, .6, 0xa8603f)): fx(p, k, x, x + w, .05, h, z - 1.0, z, mt='tijolo' if k == 0xa8603f else 'bloco', t='b'); solid(p, x, x + w, z - 1, z, 0, h)
    plan(p, 'jeriva', 1.2, -D - 1.2, .8, 1); plan(p, 'jeriva', 7.4, -D - 1.6, .9, 1)
def arcade(p, xs, y0, yt, r, c, z0=-.22, z1=0, n=10):
    p.mat('reboco', c)
    for a, b in zip(xs, xs[1:]):
        t = np.linspace(0, 1, n + 1); X = a + (b - a) * t; f = min(r, (b - a) * .3); Y = y0 + f * np.sqrt(np.maximum(0, 1 - (2 * t - 1) ** 2))
        p.strip_of(np.array([[(x, y, z1), (x, yt, z1)] for x, y in zip(X, Y)]), X, [0, 1], smooth_i=0); p.strip_of(np.array([[(x, yt, z0), (x, y, z0)] for x, y in zip(X, Y)]), X, [0, 1], smooth_i=0); p.strip_of(np.array([[(x, y, z0), (x, y, z1)] for x, y in zip(X, Y)]), X, [0, .2])
def arched_window(p, x, y, w, h, c, z):
    a = np.linspace(0, math.pi, 9); k = [(x + w / 2 + w / 2 * math.cos(t), y + h + .32 * math.sin(t), z + .012) for t in a]; p.mat('liso', 0x3a454c); p._p([(x + w / 2, y + h, z + .012)] + k, [(0, 0, 1)] * 10, [(0, 0)] * 10, [(0, i + 1, i + 2) for i in range(8)]); p.mat('alu', c); p.tube([(u, v, z + .03) for u, v, _ in k], .035, 4)
def philippi(p):
    L, D = p.L, p.D; b = 0xd8c69d; pm = 0x5f3527; vm = 0xc3282e; k = 0x24211f; ci = 0x625f6a; zr = -2.1; lb = 0x33211a; Y = 4.0; al = 0xcfcfca; s = L / 24.1; xs = [q * s for q in (.14, 1.6, 5.5, 9.6, 12.2, 16.3, 23.96)]
    main_body(p, 0, L, -D, 0, Y, b, [P_(1.3 * s, 1.5, 2.5, pc=0x1d1614), V_(3.4 * s, .85, 1.7, 1.65, n=2, cq=k, ramo=0), V_(5.9 * s, .05, 1.6, 2.5, n=2, pf=1, cq=k, ramo=0), V_(9.5 * s, .8, 1.9, 1.7, n=1, cq=al, ramo=0), V_(12 * s, .05, 3.8, 2.65, n=4, pf=2, cq=al, ramo=0), V_(18.2 * s, .1, 2.9, 2.6, n=2, pf=1, cq=0x3f3f44, ramo=3), P_(21.7 * s, 1.0, 2.4, pc=0x34343a)], [], [J(2.2, 1.2, 1.4, 1.3, n=2, cq=pm, fino=1), J(6.4, 1.2, 1.4, 1.3, n=2, cq=pm, fino=1)], sides(jan((3, 9, 15, 21), 1.2, 1.5, 1.1)), suj=.5)
    q = [(7.2, 1.3, 1.25, .95), (3.9, 1.3, 1.25, .95), (10.0, 1.5, 2.05, .05), (6.5 + .3, 1.6, 2.05, .05), (13.0, 1.8, 1.2, .95), (17.0, 1.6, 1.2, .95), (21.9, 1.2, 1.2, .95)]; q = [(x * s, w, h, y) for x, w, h, y in q if x != 7.2]
    with p.at(mv(0, 0, zr)):
        main_body(p, 0, L, -D - zr, 0, 7.9, b, [J(x, Y + y, w, h, n=2, cq=al, fino=1, ps=int(y > .5)) for x, w, h, y in q], [], sides(jan((2.4, 6.6, 10.4), 5.1, 1.4, 1.2, c=pm)), sides(jan((3, 9, 15, 21), 5.1, 1.5, 1.1)), y0=Y - .1, suj=.4); [arched_window(p, x, Y + y, w, h, al, 0) for x, w, h, y in q]
    arcade(p, xs, 5.95, 8.35, .85, b); fx(p, 0xb9a988, -.1, L + .1, 8.35, 8.45, -.4, .1); [fx(p, b, x - .02, x + .02, 5.95, 8.35, -.22, 0, mt='reboco') for x in (.02, L - .02)]
    for x in (0, L):
        with p.at(mv(x, 0, 0, math.pi / 2)): arcade(p, [0.02, -zr], 5.95, 8.35, .6, b, -.1, .1, 8)
    fx(p, 0xcfc2a6, 0, L, 8.3, 8.36, zr, 0, mt='reboco'); slab(p, 0, L, -D, zr, 7.92, 0x8a8781); [p.cx(*u, 7.9, 8.4, *v, 0, 'b') for u, v in (((0, .2), (-D, zr)), ((L - .2, L), (-D, zr)), ((.2, L - .2), (-D, -D + .2)), ((.2, L - .2), (zr - .2, zr)))]; water_tank(p, 9, 7.9, -9)
    for x in xs: fx(p, pm, x - .15, x + .15, Y, 6.0, -.26, .04, mt='reboco', t='bc')
    p.mat('liso', 0xe2e0da); [p.tube([(xs[0], y, -.1), (xs[-1], y, -.1)], .022, 5) for y in (4.55, 4.8, 5.05)]; [p.tube([(x, Y, -.1), (x, 5.05, -.1)], .02, 4) for x in np.arange(1, L - .5, 1.6)]; [p.tube([(x, y, -.1), (x, y, zr)], .022, 4) for x in (.12, L - .12) for y in (4.55, 4.8, 5.05)]
    [paneling(p, lb, a * s, e * s, 0, 3.0, .06, .5, 0x1b110d) for a, e in ((0, 1.25), (2.9, 3.35), (5.2, 5.85), (7.6, 9.4))]; fx(p, lb, 3.35 * s, 5.2 * s, 0, .85, 0, .06, mt='madeira', t='t')
    fx(p, vm, -.35, 8.7 * s, 3.0, 4.25, 0, .5, t='t'); fx(p, 0xe6e3dd, 4.2, 5.4, 3.05, 4.2, .5, .52, t='t'); fx(p, k, 8.7 * s, 16.4 * s, 2.85, 4.5, 0, .55, t='t'); fx(p, ci, 16.4 * s, L + .4, 3.0, 4.2, 0, .5, t='t')
    w = 0xf0ede7; texto(p, 'ESKIMÓ', 1.8, 3.62, .38, .5, w, larg=2.0, grosso=.03); texto(p, 'PICOLÉS & SORVETES', 1.8, 3.25, .2, .5, w, larg=3.0); texto(p, 'BUFFET DE SORVETES', 7.05, 3.68, .22, .5, w, larg=2.9); texto(p, 'E AÇAÍ', 7.05, 3.28, .22, .5, w, larg=1.1); p.mat('liso', vm); p.disc(4.8, 3.62, .525, .42, 12)
    x = 12.5 * s; a = np.linspace(0, 2 * math.pi, 23); p.mat('liso', 0x2f5a3c); p._p([(x, 3.68, .56)] + [(x + 2.9 * math.cos(t), 3.68 + .62 * math.sin(t), .56) for t in a], [(0, 0, 1)] * 24, [(0, 0)] * 24, [(0, i + 1, i + 2) for i in range(22)]); p.mat('liso', 0xb89a55); p.tube([(x + 2.9 * math.cos(t), 3.68 + .62 * math.sin(t), .56) for t in a], .025, 4); texto(p, 'PANIFICADORA', x, 3.88, .17, .56, 0xc9a95e, larg=2.2); texto(p, 'PHILIPPI', x, 3.4, .4, .565, 0xc9a95e, larg=3.4, grosso=.02); texto(p, 'POPA STUDIO', 20.0 * s, 3.42, .34, .5, 0xc4c5cb, larg=3.2)
    fx(p, 0xa39a8e, 16.4 * s, 18.1 * s, 0, 3.0, 0, .06, mt='pastilha', t='t'); small_roof(p, 18.1 * s, 23.4 * s, 2.72, 0, .7, 0x8f8f94, .2); fx(p, 0xd7d5cf, 18.3 * s, 21 * s, .25, 2.55, -.27, -.255, t='t'); fx(p, 0x3f3f44, 19.55 * s, 19.7 * s, .1, 2.6, -.26, -.2)
    for x in (12.0 * s - .3, 16.0 * s): vase_(p, x, .7, .26, .5, 0x34302d); ball_(p, x, .7, .36, .8); solid(p, x - .25, x + .25, .45, .95, 0, 1)
    for x in (21.6 * s, 23.2 * s): vase_(p, x, .7, .25, .85, 0xb9b2a6); plan(p, 'azaleia', x, .7, .9); ball_(p, x, .7, .52, 1.25); solid(p, x - .25, x + .25, .45, .95, 0, 1.4)
    p.mat('liso', 0xdedcd6); [p.cx(9.6 * s, 11.3 * s, .42, .47, z, z + .12) for z in (.35, .5, .65)]; [p.cx(x, x + .06, 0, .42, .37, .75) for x in (9.7 * s, 11.15 * s)]; solid(p, 9.6 * s, 11.3 * s, .35, .77, 0, .5)
    with p.lado('e'): fx(p, vm, D - 5.2, D - .3, 3.0, 4.2, 0, .3, t='t'); texto(p, 'ESKIMÓ', D - 2.7, 3.4, .42, .3, w, larg=2.6, grosso=.02); [fx(p, pm, x, x + .3, 0, Y, 0, .06, mt='reboco', t='t') for x in (.2, 5.2, 9.6)]
    solid(p, 0, L, -D, 0, -1, 7.9)
def lcl(p):
    L, D = p.L, p.D; b = 0xc6c4b2; w = 0xdedcd3; v = 0x7d2039; H = 11.4; ap = (5.0, 8.05); f = [V_(.5 + i * (L - .6) / 4, .15, (L - .6) / 4 - .5, 3.5, n=3, pf=1 if i in (1, 2) else 0, cq=0xb9b49c, ramo=3) for i in range(4)] + [J(x, y + .75, 2.1, 1.3, n=4, cq=0xe0e0db, fino=1) for y in ap for x in (1.6, 6.1, 10.3, 14.4)]
    lt = sides(jan(np.arange(3, D - 2, 5.6), 6.0, 1.5, 1.2) + jan(np.arange(3, D - 2, 5.6), 9.0, 1.5, 1.2)); main_body(p, 0, L, -D, 0, H, w, f, lt, lt, lt[:6], suj=.6)
    for i in range(5): x = i * (L - .6) / 4; fx(p, 0xb3ae97, x, x + .5, -1, 3.8, 0, .25, mt='reboco', t='tb')
    fx(p, v, -1.1, L + 1.1, 3.75, 6.2, 0, 2.9, t='t'); fx(p, 0xb9b7b0, -1.0, L + 1.0, 3.68, 3.75, 0, 2.8, mt='reboco', t='t'); fx(p, 0xb9b7b0, -1.1, L + 1.1, 6.2, 6.25, 0, 2.9); [fx(p, 0xe9e6dc, x - .5, x + .5, 3.64, 3.68, 1.2, 1.5, mt='luz') for x in (2.5, 7, 11.5, 16)]
    texto(p, 'LCL', L * .56, 4.85, .95, 2.9, 0xf0eeea, larg=3.4, grosso=.03); texto(p, 'MÓVEIS E ELETRO', L * .56, 4.4, .23, 2.9, 0xe2dfd9, larg=3.3)
    for y, h, z in ((7.75, 1.05, 1.5), (10.7, 1.0, 2.0)):
        onda(p, -.35, L + .35, y - .1, y + h, z - .16, z, b, .16 if y < 9 else .32); fx(p, b, -.35, L + .35, y - .28, y - .1, 0, z, mt='reboco', t='t'); [fx(p, b, x, x + .16, y - .1, y + h - .12, 0, z - .16, mt='reboco', t='tf') for x in (-.35, L + .19)]
    [fx(p, b, x - .17, x + .17, 6.2, 10.45, 1.0, 1.3, mt='reboco', t='bc') for x in (.1, L / 2, L - .1)]; parapet(p, 0, L, -D, 0, H - .1, .5, w); fx(p, 0xc4c2b6, 6, 10, H, H + 2.2, -16, -12, mt='reboco', t='b')
    for x in (-.75, L + .55): vase_(p, x, .5, .27, .6, 0x8c5a42); plan(p, 'vasorafis', x, .5, 1.3); solid(p, x - .25, x + .25, .25, .75, 0, .8)
    with p.lado('d'): fx(p, v, 2.4, 9.2, .5, 3.3, 0, .06, t='t'); texto(p, 'LCL', 5.8, 1.9, .8, .06, 0xf0eeea, larg=2.6, grosso=.04); note(p, 3.6, 8, .9, 1.5, .06, 0xd9c9cc, 2)
    solid(p, 0, L, -D, 0, -2, H)
def lcl2(p):
    L, D = p.L, p.D; b = 0xdedad3; cm = 0xb29070; v = 0x93203a; H = 13.4; ap = (7.0, 10.1); c0, c1 = 4.2, 11.6; f = [V_(x, .05, w, 2.9, n=3, pf=2, cq=0x4a4d50, ramo=3) for x, w in ((.6, 4.9), (6.1, 4.9), (11.6, 4.9))] + [V_(.6, 4.55, 15.9, 1.9, n=9, cq=0xc4c8ca, ramo=3)]
    for y in ap: f += [J(1.4, y + .95, 1.35, 1.2, n=2, cq=PR, fino=1), J(12.6, y + .95, 1.35, 1.2, n=2, cq=PR, fino=1), J(14.9, y + .95, 1.35, 1.2, n=2, cq=PR, fino=1), J(5.6, y + .02, 4.4, 2.2, n=4, cq=PR, ps=0, fino=1)]
    lt = sides(jan(np.arange(3, D - 2, 5.6), 8.0, 1.4, 1.2, c=PR) + jan(np.arange(3, D - 2, 5.6), 11.1, 1.4, 1.2, c=PR)); main_body(p, 0, L, -D, 0, H, b, f, lt, lt, lt[:6], suj=.6); [railing_opening(p, x, x + 4.9, .1, 2.9, 0x8f9496, -.24, .22) for x in (.6, 6.1, 11.6)]
    for y, h, g in ((ap[0] - .25, .5, 1), (ap[1] - .25, .5, 1), (H - .6, 1.7, 0)):
        truck_ = pieces.arch(c0, c1, 1.7, .6, 10); p.mat('reboco', cm); p.handrail_run([(0, y), (0, y + h)], truck_, 0, 0, lisocam=1); [p._p([(x, q, z) for x, z in truck_], [(0, s, 0)] * 11, truck_, [((0, i, i + 1) if s > 0 else (0, i + 1, i)) for i in range(1, 10)]) for q, s in ((y, -1), (y + (.25 if g else h), 1))]
        if g: p.mat('liso', 0x232426); [p.tube([(x, y + q, max(z - .06, .02)) for x, z in truck_], .022, 4) for q in (.72, .95, 1.18)]; [p.tube([(x, y + .5, max(z - .06, .02)), (x, y + 1.18, max(z - .06, .02))], .018, 4) for x, z in truck_[1:-1]]
    [fx(p, cm, x, x + .35, 6.6, H, 0, .16, mt='reboco', t='t') for x in (c0, c1 - .35)]; fx(p, v, -.1, L + .1, 3.1, 4.35, 0, 1.7, t='t'); fx(p, 0xb9b7b0, -.1, L + .1, 3.03, 3.1, 0, 1.7, mt='reboco', t='t'); texto(p, 'LCL', 2.6, 3.42, .65, 1.7, 0xf0eeea, larg=2.3, grosso=.05); texto(p, 'eletros    móveis    estofados', 10.6, 3.58, .27, 1.7, 0xe2dfd9, larg=7)
    [fx(p, c, x, x + 1.3, 4.75, 6.25, -.27, -.25, t='t') for x, c in ((.9, 0xa3243f), (4.5, 0xc9b9a0), (8.0, 0xa3243f), (13.4, 0xb9c4c9))]; parapet(p, 0, L, -D, 0, H - .1, .6, b); fx(p, 0xc9c5bd, 6, 10, H, H + 2.6, -14, -9.5, mt='reboco', t='b'); solid(p, 0, L, -D, 0, -2, H)
def totems(p): [(fx(p, 0x6f7376, x + w / 2 - .06, x + w / 2 + .06, -.5, 3.0, -.1, .02, t='b'), fx(p, c, x, x + w, 3.0, 3.0 + h, -.16, .08), solid(p, x + w / 2 - .1, x + w / 2 + .1, -.12, .05, 0, 3)) for x, w, h, c in ((0, 1.5, 1.7, 0x93203a), (2.4, 1.2, 1.5, 0x232426))]; texto(p, 'LCL', .75, 3.65, .5, .08, 0xf0eeea, larg=1.15, grosso=.03); note(p, 2.55, 3.45, 3.3, 4.2, .08, 0xb9bbbd, 3)
def mundial(p):
    L, D = p.L, p.D; b = 0xd7d8d9; g = 0xa9abae; w = 0xe3e3e1; az = 0x2b4aa0; al = 0xc4c8ca; H = 10.0; k = L / 18.8
    main_body(p, 0, L, -D, 0, H, g, [V_(.5, .4, 4.9 * k, 5.6, n=4, cq=al, ramo=1), V_(6.5 * k, .05, 2.6 * k, 3.7, n=2, pf=1, cq=0x2b2d30, ramo=1), V_(9.35 * k, .5, 3.9 * k, 3.25, n=3, cq=al, ramo=1), V_(13.5 * k, .05, 2.0 * k, 3.7, n=2, pf=1, cq=0x2b2d30, ramo=1), V_(16.2 * k, .4, 2.4 * k, 5.6, n=2, cq=al, ramo=1)], [J(6, 6.6, 2, 1, n=3, cq=al, fino=1)], [V_(D - 4.6, .4, 4.0, 5.6, n=3, cq=al, ramo=1), P_(D - 12, 1.2, 2.4, pc=0x4a4d50), R_(2, 3.4, 3.0, pc=0x9a9da0)], suj=.4)
    for x0, x1, y0, y1, z in ((-.15, 5.7, 6.1, 7.9, .7), (15.6, 18.95, 6.1, 7.9, .7), (5.7, 15.6, 5.5, 9.1, 1.2)): fx(p, w, x0 * k, x1 * k, y0, y1, 0, z, mt='reboco', t='t'); n = round((x1 - x0) / 1.5); [fx(p, 0xb3b5b7, a - .01, a + .01, y0, y1, z, z + .006, t='t') for a in np.linspace(x0 * k, x1 * k, n + 1)[1:-1]]; fx(p, 0xb3b5b7, x0 * k, x1 * k, (y0 + y1) / 2, (y0 + y1) / 2 + .02, z, z + .006, t='t')
    fx(p, w, -.15, 0, 6.1, 7.9, -5, .7, mt='reboco', t='d'); fx(p, 0xbfc1c3, 0, L, H - .05, H + .12, -.3, .1, mt='reboco'); [fx(p, 0xc4c6c8, a, a + .01, 7.95, H, 0, .006, t='t') for a in np.arange(1.6, L, 1.9)]
    fx(p, w, 4.6 * k, 17.0 * k, 4.4, 5.45, 0, 3.1, mt='reboco', t='t'); [fx(p, 0xefece2, x - .7, x + .7, 4.36, 4.4, 1.4, 1.7, mt='luz') for x in (7.5 * k, 11 * k, 14.4 * k)]; [fx(p, w, x * k, (x + .75) * k, -1.5, 4.4, 0, .5, mt='reboco', t='tbc') for x in (5.65, 15.45)]
    fx(p, 0xecebe8, 8.0 * k, 15.3 * k, 4.75, 7.6, 3.1, 3.2); fx(p, 0xb9bbbd, 8.1 * k, 15.2 * k, 5.45, 7.5, 2.9, 3.1); texto(p, 'MUNDIAL', 11.65 * k, 5.45, 1.05, 3.2, az, larg=6.4 * k, deita=.22, grosso=.05); texto(p, 'ESPORTES E CALÇADOS', 13.0 * k, 5.05, .2, 3.2, 0x6a6e73, larg=3.3)
    [(p.mat('liso', c), p._p([(x * k, y, 3.23) for x, y in q], [(0, 0, 1)] * len(q), [(0, 0)] * len(q), [(0, i, i + 1) for i in range(1, len(q) - 1)])) for c, q in ((az, ((9.9, 6.85), (12.3, 6.68), (13.0, 7.25), (10.4, 7.25))), (0x5f646b, ((9.6, 7.05), (9.9, 6.85), (10.2, 6.9), (10.4, 7.25))))]
    [fx(p, c, x * k, (x + 1.8) * k, 3.6, 5.7, -.27, -.25, t='t') for x, c in ((.5, 0xb9c6cc), (2.9, 0x8fa3b3), (16.6, 0xb3bcc0))]
    p.mat('grama', 0x5a7342); [p.cx(a * k, e * k, -.3, .42, .15, .65, .06) for a, e in ((-.1, 5.5), (16.3, 18.8))]; p.cx(-1.0, -.35, -.8, 2.3, -D + .5, -6.2, .1); parapet(p, 0, L, -D, 0, H - .1, .35, g); solid(p, 0, L, -D, 0, -2, H); solid(p, -1.0, -.35, -D + .5, -6.2, 0, 2.3)
def universal(p):
    L, D = p.L, p.D; b = 0xccced0; gr = 0xa8957c; w = 0xe3e3e0; md = 0x9a6440; O = 4.6; H = 8.0; f = [V_(.9, .05, 1.0, 2.45, n=1, cq=0x201c1a, ramo=0), V_(2.0, .05, 1.35, 2.45, n=2, pf=1, cq=0x201c1a, ramo=0), P_(3.45, 1.05, 2.5, pc=0xd5d6d3), J(5.75, .75, 2.2, 1.75, n=3, cq=w, fino=1), V_(9.25, .05, 2.25, 2.55, n=2, pf=1, cq=w, ramo=3), P_(12.65, .95, 2.45, pc=md)]
    f += [dict(t='o', x=.15, y=4.2, w=3.7, h=2.75, d=1.5, fc=0xb9b7ad, piso=0xa8a49b, vs=[J(1.2, 4.25, 2.0, 2.0, n=2, cq=w, ps=0, fino=1)]), V_(4.05, 4.4, 1.15, 2.4, n=2, cq=w, ramo=3), V_(10.4, 5.0, 3.3, 1.8, n=4, cq=w, ramo=3)]
    main_body(p, 0, L, -D, 0, H, b, f, sides(jan((5, 9.5, 14, 18.5), 5.1, 1.7, 1.3, c=w) + jan((9.5, 14), 1.2, 1.5, 1.2, c=w)) + [P_(4, .95, 2.4, pc=md)], [], sides(jan((2, 6, 10), 5.1, 1.5, 1.2, c=w)), suj=.8)
    for x0, x1 in ((O, 5.7), (8.0, 9.2), (11.55, 12.6), (13.62, L)): fx(p, gr, x0, x1, -.6, 3.2, 0, .035, mt='granito', t='tb')
    for x0, x1, y0, y1 in ((5.7, 8.0, -.6, .7), (5.7, 8.0, 2.55, 3.2), (9.2, 11.55, 2.65, 3.2), (12.6, 13.62, 2.5, 3.2)): fx(p, gr, x0, x1, y0, y1, 0, .035, mt='granito', t='t')
    fx(p, 0xc4bfae, 5.85, 7.9, .8, 2.45, -.12, -.11, t='t'); [fx(p, 0xd9d6c9, a, a + .3, .85, 2.4, -.11, -.1, t='t') for a in (6.0, 6.6, 7.2)]; fx(p, 0xd2d3d1, 6.0, 10.3, 5.0, 6.8, 0, .05, t='t'); [fx(p, 0xaeb0b0, 6.0, 10.3, y, y + .02, .05, .055, t='t') for y in np.arange(5.2, 6.8, .22)]
    for y, z in ((4.05, .16), (4.85, .1), (7.0, .14), (7.55, .1)): fx(p, 0xd9dadb, -.02 if y > 4.1 else 0, L + .1, y, y + .12, 0, z, mt='reboco', t='t')
    with p.lado('d'): [fx(p, 0xd9dadb, 0, D, y, y + .12, 0, .1, mt='reboco', t='t') for y in (4.05, 7.0, 7.55)]; fx(p, gr, 0, 3.9, -.6, 3.2, 0, .035, mt='granito', t='tb')
    x0, x1, r = 2.6, 9.5, .75; a = np.linspace(0, math.pi / 2, 6); pf = [(x0, H - .1)] + [(x0 + r - r * math.cos(t), H + .25 + r * math.sin(t)) for t in a] + [(x1 - r + r * math.sin(t), H + .25 + r * math.cos(t)) for t in a] + [(x1, H - .1)]
    p.mat('reboco', b); [p._p([(x, y, z) for x, y in pf], [(0, 0, s)] * len(pf), pf, [(0, i + 1, i) if s > 0 else (0, i, i + 1) for i in range(1, len(pf) - 1)]) for z, s in ((.02, 1), (-.35, -1))]; p.strip_of(np.array([[(x, y, .02), (x, y, -.35)] for x, y in pf]), np.arange(len(pf)) * .3, [0, .37]); fx(p, 0xd9dadb, x0 + .35, x1 - .35, H + .35, H + .45, .02, .1, mt='reboco', t='t')
    railing_(p, .15, 3.85, 4.25, 5.15, w, -.05, .14, 'v', 1.85); paneling(p, md, 0, .85, 0, 3.0, .08, .14, 0x5a2a12); paneling(p, md, 0, O - .1, 2.6, 3.9, .3, .16, 0x5a2a12); texto(p, 'OKA', 1.5, 3.0, .55, .3, 0xd2b066, larg=1.5, grosso=.015); texto(p, 'SUSHI', 3.2, 3.08, .32, .3, 0xd2b066, larg=1.2, grosso=.02)
    fx(p, w, O + .15, 11.75, 3.25, 5.0, 0, .3, t='t'); texto(p, 'U', 6.75, 3.65, 1.05, .3, 0x4a6078, larg=.8, grosso=.02); texto(p, 'NIVERSAL', 9.3, 3.65, .82, .3, 0x4a6078, larg=4.1, grosso=.01)
    x, y = 5.55, 4.2; t = np.linspace(0, 2 * math.pi, 21); c = [(x + .038 * 16 * math.sin(q) ** 3, y + .042 * (13 * math.cos(q) - 5 * math.cos(2 * q) - 2 * math.cos(3 * q) - math.cos(4 * q)), .315) for q in t]; p.mat('liso', 0xb52a2c); p._p([(x, y, .315)] + c, [(0, 0, 1)] * 22, [(0, 0)] * 22, [(0, i + 2, i + 1) for i in range(20)]); p.mat('liso', 0xecebe6); p._p([(x - .28, y + .1, .33), (x - .05, y - .15, .33), (x + .2, y, .33), (x + .32, y + .25, .33), (x + .02, y + .08, .33)], [(0, 0, 1)] * 5, [(0, 0)] * 5, [(0, 1, 4), (1, 2, 4), (2, 3, 4)])
    q = np.linspace(0, math.pi / 2, 8); T = [(9.0, .75), (L + .6, .75)] + [(L + .6 + .95 * math.sin(k), -.2 + .95 * math.cos(k)) for k in q] + [(L + 1.55, -4.2)]; p.mat('reboco', 0xb9ab90); p.handrail_run([(0, 3.1), (0, 3.28)], T, 0, 0, lisocam=1); o_ = [(L - .3, -.02)] + T; [p._p([(a, y, z) for a, z in [(L, 0)] + T + [(L, -4.2)]], [(0, s, 0)] * (len(T) + 2), [(0, 0)] * (len(T) + 2), [((0, i, i + 1) if s < 0 else (0, i + 1, i))[::-1] for i in range(1, len(T) + 1)]) for y, s in ((3.1, -1), (3.28, 1))]
    fx(p, 0xa89f94, 0, L + .3, -.9, .0, 0, 1.15, mt='concreto', t='tb'); [fx(p, 0x8f877d, -.0, L + .3, -.9, -.16 * i, 1.15 + .36 * (i - 1), 1.15 + .36 * i, mt='concreto', t='tb') for i in (1, 2)]; [solid(p, 0, L + .3, 0 if i == 0 else 1.15 + .36 * (i - 1), 1.15 + .36 * i, -1, -.16 * i) for i in range(3)]
    for i in range(6): p.mat('liso', 0x2f3032); X = np.linspace(L - 2.2, L + .25, 9); Z = .1 + i * .18 + .05 * np.sin((X - L) * 5); p.strip_of(np.array([[(x, .006, z + .08), (x, .006, z)] for x, z in zip(X, Z)]), X, [0, .1])
    vase_(p, 12.1, .4, .22, .55, 0x1f2022); plan(p, 'vasorafis', 12.1, .4, .8); fx(p, 0x9a948a, 5.0, 6.6, .0, .42, .55, .95, mt='granito', t='b'); solid(p, 5.0, 6.6, .55, .95, 0, .45)
    parapet(p, 0, L, -D, 0, H - .1, .45, b); water_tank(p, 6, H, -12); solid(p, 0, L, -D, 0, -2, H)
def passage(p): L, D = p.L, p.D; ground_mat(p, 0, L, -D, 0, 'ladrilho', 0x8f8c86, .06, 3); [low_wall(p, a, b, 2.6, 0xc4c0b6, z=-D + .2) for a, b in ((0, .5), (L - .5, L))]; p.mat('enrolar', 0x8f9496, 1, L - 1, 2.6); p.quad((.5, 0, -D + .1), (L - .5, 0, -D + .1), (L - .5, 2.6, -D + .1), (.5, 2.6, -D + .1)); fx(p, 0xb9b5aa, 0, L, 2.6, 3.0, -D, -D + .25, mt='reboco'); solid(p, 0, L, -D, -D + .25, 0, 3)
def pink(p):
    L, D = p.L, p.D; b = 0xcabcbc; bg = 0xb8a888; gv = lambda x: J(x, 1.35, 1.3, 1.2, n=2, cq=0x5a4a44, fino=1); main_body(p, 0, L, -D, 0, 4.0, b, [P_(.8, .95, 2.4, pc=bg), J(2.9, 1.2, 1.6, 1.35, n=2, cq=0x7a6a5c, fino=1), P_(5.9, 3.9, 3.0, pc=bg, n=4)], [gv(3), gv(8)], [gv(2 + i * 3.5) for i in range(5)], suj=1.3)
    two_slopes(p, 0, L, -D, -.3, 4.0, 2.3, .4, 0x6f5a50, 'telha', b, 1, 0x4a3a32, .0); steps(p, [(0, 4.7), (1.2, 5.5), (2.5, 6.3), (3.8, 7.0)], 4.0, b, 0x55514e); m = [(0, 4.7), (1.2, 5.5), (2.5, 6.3), (3.8, 7.0)]
    for (x, y), (n, _) in zip(m, m[1:] + [(L / 2, 0)]): [fx(p, 0x9d9391, a, c, y - .32, y, 0, .006, mt='reboco', t='t') for a, c in ((x, n), (L - n, L - x))]
    fx(p, 0xbfa5a8, 0, L, 3.95, 4.07, 0, .07, mt='reboco', t='t'); railing_opening(p, 2.9, 4.5, 1.2, 2.55, 0x4b4744, -.06, .15)
    with p.lado('e'): [railing_opening(p, 2 + i * 3.5, 3.3 + i * 3.5, 1.35, 2.55, 0x4b4744, -.06, .16) for i in range(5)]
    solid(p, 0, L, -D, 0, -1, 4)
def headquarters(p):
    L, D = p.L, p.D; am = 0xc4a20c; vd = 0x1f6b45; H = 6.0; main_body(p, 0, L, -D, 0, 4.6, 0xb9b28e, [], [], [], suj=.8); main_body(p, 0, L, -.4, .02, H, am, [J(.9, 1.7, 2.2, 1.0, n=3, cq=0x4b5257, fino=1), J(3.5, 1.7, 2.2, 1.0, n=3, cq=0x4b5257, fino=1), P_(6.8, 2.6, 2.6, pc=0x2a2826), J(L - 2.5, 1.6, 1.2, 1.2, n=2, cq=0x4b5257, fino=1)], suj=.6)
    with p.at(mv(0, 0, .02)):
        [fx(p, vd, x, x + .28, 0, H, 0, .05, t='t') for x in (0, 3.1, 6.2, 9.8, L - .28)]; [fx(p, vd, 0, L, y, y + .22, 0, .045, t='t') for y in (0, 3.3, H - .22)]; [railing_opening(p, x, x + 2.2, 1.7, 2.7, 0x55595c, -.08, .18) for x in (.9, 3.5)]
        texto(p, 'SOCIEDADE ESPORTIVA', L * .5, 4.75, .5, .05, vd, larg=8.6, grosso=.02); texto(p, 'RECREATIVA S. LUDGERO', L * .5, 4.0, .4, .05, vd, larg=7.6, grosso=.01); texto(p, 'SEDE', 8.1, 2.85, .3, .05, vd, larg=1.1)
    two_slopes(p, 0, L, -D, -.4, 4.6, 1.3, .3, 0xb9bcba, 'fibro', 0xb9b28e, 1, 0x77797a, -.1); solid(p, 0, L, -D, 0, -1, H)
def garden_headquarters(p):
    L, D = p.L, p.D; m = L * .52; ground_mat(p, 0, L, -D, 0, 'ladrilho', 0x8f8b85, .05, 3)
    for x0, x1, zf in ((1.6, m - .8, -2.2), (m + .8, L - .3, -1.0)): ground_mat(p, x0, x1, -D + 1.6, zf, 'grama', 0xffffff, .14, 2.5); [low_wall(p, x0, x1, .2, 0xc9c7c1, 'concreto', e=.16, z=z, capa=0xd6d4ce, y0=-.1) for z in (zf + .16, -D + 1.6)]
    for x, zf in ((1.6, -2.2), (m - .8, -2.2), (m + .8, -1.0), (L - .3, -1.0)):
        with p.at(mv(x, 0, zf, math.pi / 2)): low_wall(p, 0, D - 1.6 + zf, .2, 0xc9c7c1, 'concreto', e=.16, z=.08, capa=0xd6d4ce, y0=-.1)
    n = 6
    for i in range(n):
        z = -3.0 - i * (D - 6) / n; [(ball_(p, x, z, .5 - .02 * i, .5), solid(p, x - .4, x + .4, z - .4, z + .4, 0, .9)) for x in (m - 1.45, m + 1.45)]
    [ball_(p, x, -D + 2.3, .34, .4) for x in (2.6, 4.4, m + 3, m + 4.6)]; plan(p, 'tuia', m + 4.4, -3.2, .5); [plan(p, 'azaleia', x, z, .8) for x, z in ((3.4, -9), (4.2, -8.4), (m + 3.6, -8), (m + 4.3, -8.6))]
def ticket_booth(p):
    L, D = p.L, p.D; tj = 0x9c6a4e; vd = 0x1f6b45; H = 3.1; x0, x1 = L * .30, L * .52
    main_body(p, 0, x0, -D, 0, H, tj, [], [], [], mat='tijolo', suj=.3); main_body(p, x1, L, -D, 0, H, tj, [J(1.0, 1.15, .7, .8, n=1, cq=0x3b3d40, fino=1)], [J(1.4, 1.15, .7, .8, n=1, cq=0x3b3d40, fino=1)], [], mat='tijolo', suj=.3); fx(p, 0x2a2624, x0, x1, 0, H, -1.5, -1.4, t='t'); fx(p, tj, x0, x1, 2.5, H, -1.4, -.05, mt='tijolo', t='b')
    [fx(p, vd, a, a + .22, -.5, H, 0, .04, t='tb') for a in (0, x0 - .22, x1, L - .22)]; fx(p, 0xc9c7c0, -.7, L + .7, H, H + .22, -D - .4, 1.1, mt='concreto'); fx(p, 0xdedcd6, -.72, L + .72, H + .05, H + .17, 1.1, 1.12, t='t'); fx(p, 0xa49a8a, -.1, L + .1, -.4, .12, -.1, .12, mt='concreto')
    with p.at(mv(L / 2, H + .75, .55) @ turn(.07)): fx(p, 0xcfc7ae, -4.2, 4.2, -.4, .5, -.08, 0); fx(p, vd, -4.2, 4.2, .5, .56, -.1, .02); texto(p, 'ESTÁDIO REINALDÃO', 0, -.18, .46, 0, vd, larg=7.3, grosso=.02)
    [fx(p, 0x55595c, x - .04, x + .04, H + .2, H + .6, .3, .4) for x in (1, L / 2, L - 1)]; solid(p, 0, x0, -D, 0, -1, H); solid(p, x1, L, -D, 0, -1, H); solid(p, x0, x1, -1.6, -1.4, 0, H)
def wall_sign(p):
    L = p.L; n = max(1, round(L / 2.2)); w = L / n
    for i in range(n): p.mat('concreto', 0xc9c8c3); [p.cx(i * w + .07, (i + 1) * w, -.4 if j == 0 else j * .54 + .012, (j + 1) * .54, -.09, -.03, 0, '' if j == 3 else 'c') for j in range(4)]
    p.mat('concreto', 0xb9b8b2); [p.cx(max(0, i * w - .07), min(L, i * w + .07), -.4, 2.28, -.13, .01, 0, 'b') for i in range(n + 1)]; solid(p, 0, L, -.13, 0, -1, 2.2)
def floodlight(p): p.mat('concreto', 0xa3a29c); p.tube([(0, -.5, 0), (0, 14, 0)], [.2, .11], 8, 0, 1); p.mat('liso', 0x6f7478); p.cx(-1.1, 1.1, 13.4, 13.5, -.05, .05); p.cx(-1.1, 1.1, 14, 14.1, -.05, .05); [p.cx(x - .22, x + .22, y, y + .36, .05, .25) for x in (-.8, 0, .8) for y in (13.5, 14.1)]; solid(p, -.2, .2, -.2, .2, 0, 14)
R_AB = Street((-326, 135), (-436, 220)); g_ = lambda s, o: tuple(float(v) for v in R_AB.A + R_AB.d * s + R_AB.n * o)
F = Street(g_(62, 8.4), g_(104, 7.2)); G = Street(g_(104, 6.6), g_(139.5, 0)); F.obras = G.obras = WORKS
P('becker', (-318.9, 158.5), (-333.6, 174.1), 26, becker, .2, low=-2); C.put('becker cobertura', 'e', 6.2, 15.6, 13.3, 7.6, becker_front); C.put('patio becker', 'e', 5.8, 16.4, 6.9, 14.6, lambda p: (ground_mat(p, 0, p.L, -p.D, 0, 'ladrilho', 0x8f8c86, .055, 3), [low_wall(p, a, b, .16, 0xb3922a, 'concreto', e=.14, z=-.1, capa=0xb3922a, y0=-.1) for a, b in ((0, 2.6), (8.6, p.L))]), cola=1); C.put('totem becker', 'e', 6.4, 8.1, 7.6, .4, totem_becker, cola=1)
P('casa rosa', (-334.1, 154.8), (-339.8, 160.9), 11, rosa, .3, -1.6); P('cerca rosa', (-334.1, 154.8), (-339.8, 160.9), 5, fence_pink2, -1.0, -1.6, cola=1); P('meurer', (-341.4, 161.8), (-347.9, 167.8), 11.5, meurer, .3); P('doce', (-349.3, 168.7), (-361.3, 180.2), 11, sweet, .4); P('galpao fundo', (-335.5, 173.1), (-351.6, 188.9), 11, galpao(0xbcb5a6, 0x8b8f8e, 3.8, 1.3, [R_(3, 3.6, 3, pc=0x8b8f92), R_(12, 3.6, 3, pc=0x8b8f92)], jan((8.2, 17.5), 1.4, 2, .9)), .3)
C.put('calcada lojas', 'e', 28.0, 54.5, 6.9, 1.3, terra(0x9c8a80, .17, 'ladrilho'), cola=1)
P('talisma', (-372.1, 190.3), (-383.7, 200.4), 17, talisma, 4.6); P('size', (-384.1, 203.3), (-393, 211), 20, size_, 1.6); F.put('recuo lojas', 'e', 7.2, 37.6, 7.3, 6.2, lambda p: (ground_mat(p, 0, p.L, -p.D, 0, 'ladrilho', 0x928e87, .06, 3), stripes(p, np.arange(16.5, 30, 2.6), -5.6, -1.2)), cola=1)
P('portao size', g_(99.9, 21.4), g_(109.2, 20.6), 8.4, yard_size, cola=1); P('fundo size', g_(99.7, 31), g_(107.8, 30.3), 6.5, galpao(0xc4c0b6, 0x8b8f8e, 2.9, .9, [R_(1, 2.8, 2.4, pc=0x8b8f92), P_(5, .9, pc=0x5a5048)])); P('philippi', (-405.7, 211.3), (-426.3, 223.9), 14.5, philippi, .3)
C.put('recuo oeste', 'd', -5, 55.2, 6.9, 6.9, lambda p: (ground_mat(p, 0, p.L, -p.D, 0, 'ladrilho', 0x8c8984, .06, 3), stripes(p, [1.6, 4.2, 6.8, 9.4, 12, 14.6, 17.2, 39.5, 42.1, 44.7, 47.3, 49.9], -5.4, -.6)), cola=1)
P('lcl', (-346.1, 134.8), (-333.1, 122.1), 36, lcl, .3, low=-2); P('lcl alto', (-362.4, 147.3), (-350, 135.4), 36, lcl2, .9, low=-2); P('totens lcl', g_(33.4, -2.0), g_(29.0, -2.6), .3, totems, cola=1); P('mundial', (-373.8, 165.3), (-360, 152.5), 22, mundial, 1.9, low=-2)
F.put('frente igreja', 'd', 9.8, 42, 6.9, 2.6, terra(0x94897f, .06, 'ladrilho'), cola=1); G.put('bloquete', 'd', 0, 12, 6.9, 3.2, lambda p: (ground_mat(p, 0, p.L, -p.D, 0, 'ladrilho', 0x8f8b85, .06, 3), plan(p, 'samambaia', p.L - 4, -1.6, 1.7)), cola=1); G.put('bloquete estadio', 'd', 12, 35, 6.9, 4.4, terra(0x8f8b85, .055, 'ladrilho'), cola=1); P('universal', (-398.8, 190), (-389.3, 183.1), 29, universal, .1, -2.2, alt=.32); P('passagem', g_(103.2, -1.4), g_(94.3, -.4), 27, passage, 0, .3, cola=1); P('rosado', (-420.5, 200.3), (-410, 196.9), 19.5, pink, .4)
P('sede', g_(126.3, -25.3), g_(111.5, -19.3), 55, headquarters); P('jardim sede', g_(127.2, -8.6), g_(115.5, -5.4), 14.8, garden_headquarters, cola=1); P('bilheteria', (-441.6, 209.6), (-434.2, 207.6), 4.2, ticket_booth, .3); P('muro lado', g_(128.6, -12.5), g_(126.2, -25.2), .2, wall_sign, cola=1); P('muro campo', g_(139.6, -13.6), g_(137.1, -12.7), .2, wall_sign, cola=1); P('refletor', g_(131, -32), g_(130, -32), .3, floodlight, cola=1)
