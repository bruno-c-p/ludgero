from lightweight import *
R = Street((-196, -118), (-314, -214))
REMOVED = [[-204.4, -149.3], [-209.2, -114.1], [-223.7, -172.7], [-222.8, -151.9], [-234.7, -164.8], [-217.6, -186.7], [-250.8, -192.7], [-236.2, -121.1], [-253.1, -133.9], [-258, -139.5], [-270, -198], [-315, -182.9], [-327.2, -203.9], [-306.1, -185.9], [-301.8, -180.1], [-291.1, -215], [-281.5, -205.2], [-281.5, -157.6], [-223.2, -109.3], [-212.9, -99.3]]
PAU, GB, ES = 0x5b3a28, 0xdfe0dc, 0x45484c
def sides(l): return [dict(cq=0xd6d8d8) | v | dict(t='s') if v['t'] == 'j' else v for v in l]
def P_(x, w=.9, h=2.15, **k): return dict(t='p', x=x, y=.02, w=w, h=h, al=k.pop('al', (1, 2)), n=k.pop('n', 1), **k)
def jv(x, y, w=1.7, h=1.02, c=0xe6e4dc, f=.29, **k):
    a = w * f; return [dict(t='h', x=x, y=y, w=w, h=h, d=.12, ven=(a, c))]
def ven(p, x, y, a, h, c):
    def f():
        p.mat('madeira', c); l = .04; [p.cx(*q, 0, .045, 0, 'tcb' if q[3] - q[2] > .5 else 'ted') for q in ((0, l, 0, h), (a - l, a, 0, h), (l, a - l, 0, l), (l, a - l, h - l, h))]; n = max(5, round(h / .085)); g = (h - 2 * l) / n
        [p.quad((l, l + k * g, .036), (a - l, l + k * g, .036), (a - l, l + (k + 1.1) * g, .008), (l, l + (k + 1.1) * g, .008)) for k in range(n)]
    p.piece(('vn', round(a, 3), h, c), x, y, 0, f)
_opening = pieces.opening
def opening(p, v, cor, z, mat, suj):
    _opening(p, {k: q for k, q in v.items() if k != 'ven'}, cor, z, mat, suj)
    if 'ven' in v: a, c = v['ven']; x, y, w, h = v['x'], v['y'], v['w'], v['h']; pieces.sill(p, x, x + w, y, z, .1, c); window(p, dict(n=2, cq=c, fino=1), x + a, y, z - .11, w - 2 * a, h); ven(p, x, y, a, h, c); ven(p, x + w - a, y, a, h, c)
pieces.opening = opening
def grade(p, w, h, c):
    p.mat('liso', c); [p.cx(k - .009, k + .009, .01, h - .01, .11, .125, 0, 'tcb') for k in np.linspace(0, w, round(w / .17) + 1)[1:-1]]; [p.cx(0, w, h * q - .012, h * q + .012, .11, .13, 0, 'ted') for q in (.05, .5, .95)]
pieces.grade = grade
main_body_l = main_body
def main_body(p, x0, x1, z0, z1, y1, cor, f=(), d=(), e=(), t=(), **k): main_body_l(p, x0, x1, z0, z1, y1, cor, sides(f) if p.nome[:5] in ('fundo', 'escon') else f, sides(d), sides(e), sides(t), **k)
def closed(x, y, w, h, c): return dict(t='l', x=x, y=y, w=w, h=h, cq=c, d=.07)
def hedge(p, x0, x1, h=1.4, z=-.9, passo=.8, cor=0x26301a):
    n = max(1, round((x1 - x0) / 2)); r = np.random.default_rng(int(x0 * 7 + 3)); p.mat('liso', cor)
    for i in range(n): a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n; p.cx(a + (.25 if i == 0 else 0), b - (.25 if i == n - 1 else 0), -.4, h * (.72 + .05 * float(r.random())), z - .2, z + .2, 0, 'b')
    m = max(1, round((x1 - x0 - h * .7) / passo))
    for i in range(m + 1): plan(p, 'sebe', x0 + h * .4 + (x1 - x0 - h * .8) * i / m, z + float(r.uniform(-.06, .06)), round(h * float(r.uniform(.94, 1.04)), 2))
    solid(p, x0, x1, z - .4, z + .4, -1, h)
def skirt(p, x, z, y0, y1, r=.24):
    g = np.random.default_rng(int(abs(x) * 10 + 1)); n = 15; t = np.linspace(0, 2 * math.pi, n); w = g.uniform(.0, .5, n); w[-1] = w[0]; k = g.uniform(.85, 1.2, n); k[-1] = k[0]
    A = np.array([[(x + math.cos(a) * q * k[i], y, z - math.sin(a) * q * k[i]) for q, y in ((r * .8, y0 + w[i] * .7), (r * 1.95, y0 + .25 + w[i]), (r * 2.1, y1 - .5), (r * 1.1, y1))] for i, a in enumerate(t)]); p.mat('madeira', 0x8a6a4c); p.strip_of(A, t, [0, .4, 1, 1.5], smooth_i=0, smooth_j=0)
    for i in range(11): a = i * 2.4; q = r * 1.75; c, s = math.cos(a), math.sin(a); y = y0 + .5 + float(g.uniform(-.3, .3)); L = float(g.uniform(.5, .95)); p.mat('madeira', [0x7a5c42, 0x9a7b58, 0x6a5039][i % 3]); p.quad((x + c * q - s * .07, y - L, z - s * q - c * .07), (x + c * q + s * .07, y - L, z - s * q + c * .07), (x + c * q * .9 + s * .05, y + .3, z - s * q * .9 + c * .05), (x + c * q * .9 - s * .05, y + .3, z - s * q * .9 - c * .05))
def antenna(p, x, y, z, r=.42):
    n = 13; t = np.linspace(0, 2 * math.pi, n); f = [(0, 0), (.55, .035), (1, .12)]; A = np.array([[(x + math.cos(a) * r * q * 1.25, y + math.sin(a) * r * q * .8, z + .22 + d) for q, d in f] for a in t]); p.mat('liso', 0xa9adad); p.strip_of(A, t * r, [0, r * .5, r], inverse=1, smooth_j=1); p.strip_of(A - [0, 0, .012], t * r, [0, r * .5, r], smooth_j=1)
    p.mat('zinco', 0x8e9395); p.tube([(x, y - .3, z), (x, y - .1, z + .2)], .02, 6); p.tube([(x, y - .3, z + .3), (x, y - .02, z + .55)], .012, 5)
def fence(p, x0, x1, z=-.1, h=1.28, c=0x474a42, base=0x8f897d):
    n = max(1, round((x1 - x0) / 2.35)); w = (x1 - x0) / n; low_wall(p, x0, x1, .24, base, 'concreto', e=.16, z=z + .08, passo=2.4)
    def f():
        p.mat('liso', c); p.cx(-.055, .055, .1, h + .02, -.055, .055, 0, 'b'); [p.cx(.05, w - .05, q - .02, q + .02, -.03, -.006, 0, 'ed') for q in (.42, h - .24)]
        [p.cx(q - .017, q + .017, .3, h + .06, -.006, .012, 0, 'b') for q in np.arange(.14, w - .08, .135)]
    for i in range(n): p.piece(('cerca', round(w, 3), h, c), x0 + i * w, 0, z, f)
    p.mat('liso', c); p.cx(x1 - .055, x1 + .055, .1, h + .02, z - .055, z + .055, 0, 'b'); solid(p, x0, x1, z - .1, z + .1, -1, h)
def legs(p, L, D, y, c=0xa79f90, overhang=.25): p.mat('concreto', c); p.cx(-overhang, L + overhang, -1.6, y, -D - overhang, overhang, 0, 'b')
def sides_closed(p, x0, x1, z0, z1, y, c): p.mat('reboco', c); p.cx(x0, x1, -.6, y, z0, z1, 0, 'b')
def spear(p, x0, x1, y0, y1, c=GB, z=-.07, passo=.16):
    railing_(p, x0, x1, y0, y1, c, z, passo, 'v', 2.4); n = max(1, round((x1 - x0) / 2.4)); w = (x1 - x0) / n
    def f(): p.mat('liso', c); [p.cx(q - .02, q + .02, y1 + .02, y1 + .1, -.012, .012, 0, 'b') for q in np.arange(passo, w - .04, passo * 2)]
    for i in range(n): p.piece(('lan', round(w, 3), y1, c, passo), x0 + i * w, 0, z, f)
def bollard(p, x0, x1, y0, y1, c, t, z=-.05):
    p.mat('tijolo', t); p.quad((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z))
def parking(p, xs, z0, z1, c, y=.05, w=.1, crooked=0):
    p.mat('liso', c)
    for x in xs:
        k = 3
        for i in range(k): a, b = z1 + (z0 - z1) * i / k, z1 + (z0 - z1) * (i + 1) / k; u, v = x + crooked * i / k, x + crooked * (i + 1) / k; p.quad((u, y, a), (u + w, y, a), (v + w, y, b), (v, y, b))
def column(p, x, z, y, r, c, y0=-.4): p.mat('reboco', c); p.tube([(x, y0, z), (x, y, z)], r, 12); solid(p, x - r, x + r, z - r, z + r, -1, y)
def awning(x, y, w, h, c): return dict(t='b', x=x, y=y, w=w, h=h, n=4, cq=c)
def bench_(p, x0, x1, z, c=0x6b4a30): p.mat('madeira', c); p.cx(x0, x1, .38, .44, z, z + .42, 0, ''); p.cx(x0, x1, .55, .9, z, z + .05, 0, ''); [p.cx(x, x + .06, 0, .38, z + .03, z + .39, 0, 'bc') for x in (x0 + .05, x1 - .11)]
def foliage(p, C, n, skip_list, cores, r=(.07, .13)):
    g = np.random.default_rng(skip_list)
    for c in cores:
        P, N, F = [], [], []; p.mat('liso', c)
        for _ in range(n // len(cores)):
            x, y, z, R_ = C[int(g.integers(0, len(C)))]; d = nz(g.normal(size=3)); o = np.array([x, y, z]) + d * R_ * float(g.uniform(.6, 1.05)); a = nz(np.cross(d, g.normal(size=3))); b = np.cross(d, a); s = float(g.uniform(*r)); k = len(P); P += [o - a * s, o + b * s * .6, o + a * s, o - b * s * .6]; u = nz(d + [0, .6, 0]); N += [u] * 4; F += [(k, k + 1, k + 2), (k, k + 2, k + 3), (k, k + 2, k + 1), (k, k + 3, k + 2)]
        p._p(P, N, np.array(P)[:, :2], F)
def pedra(p, x, z, r, h, c=0x77756e):
    g = np.random.default_rng(3); A = np.array([[(x + r * math.cos(b) * math.sin(a) * k, max(-.2, h * math.cos(a) * k), z - r * .8 * math.sin(b) * math.sin(a) * k) for a, k in zip(np.linspace(0, 1.7, 5), (1, 1, 1.05, 1, 1))] for b in np.linspace(0, 2 * math.pi, 10)]); A[1:-1, 1:] *= g.uniform(.93, 1.07, (8, 4, 1)); p.mat('concreto', c); p.strip_of(A, np.arange(10) * .4, np.arange(5) * .4, smooth_i=0, smooth_j=0, inverse=1); solid(p, x - r * .8, x + r * .8, z - r * .6, z + r * .6, -1, h)
def planks(p):
    L, D = p.L, p.D; y = .4; c = 0xdcdad2; m = 0xe8e6df; p.mat('concreto', 0x9a9386); p.cx(-.12, L + .12, -1.6, y, -D - .1, .12)
    with p.at(mv(0, y, 0)):
        main_body(p, 0, L, -D, 0, 2.75, c, [dict(t='o', x=.25, y=.02, w=2.5, h=2.4, d=1.3, fc=c, piso=0x9a6b56, vs=[P_(1.0, .9, 2.1, pc=0x5a4538)]), J(3.5, .9, 1.6, 1.15, n=2, cq=m, fino=1), *jv(6.0, .9, 1.7, 1.05, m)], [J(2, .9, 1.2, 1.05, n=2, cq=m, fino=1), J(6.5, .9, 1.2, 1.05, n=2, cq=m, fino=1)], [J(3, .9, 1.2, 1.05, n=2, cq=m, fino=1), J(7, .9, 1.2, 1.05, n=2, cq=m, fino=1)], y0=0, mat='madeira', suj=.4)
        p.mat('madeira', 0xe4e2da)
        for x in np.arange(.2, L, .4):
            if not(.2 < x < 2.8 or 3.45 < x < 5.15 or 5.95 < x < 7.75): p.cx(x - .022, x + .022, 0, 2.72, 0, .018, 0, 'tcb')
        with p.lado('d', 0, L, -D, 0): [p.cx(x - .022, x + .022, 0, 2.72, 0, .018, 0, 'tcb') for x in np.arange(.2, D, .4) if not(1.95 < x < 3.25 or 6.45 < x < 7.75)]
        four_slopes(p, 0, L, -D, 0, 2.8, 1.7, .95, 0x8a8c80, forro=0xebe7dd, calhas=0); gutter(p, -.95, L + .95, 2.79, .95, 0xe4e2dc)
        with p.lado('d', 0, L, -D, 0): gutter(p, -.95, D + .95, 2.79, .95, 0xe4e2dc); meter(p, .3, 1.2)
    p.mat('concreto', 0xa39b8c); p.cx(.4, 2.6, -.6, .2, 0, .5); solid(p, 0, L, -D, 0, -1, 3.2)
def hedge_house(p):
    L = p.L; p.mat('grama', 0x55623e); n = 6
    for i in range(n): a, b = L * i / n, L * (i + 1) / n; p.quad((a, .1, .42), (b, .1, .42), (b, .28, -.35), (a, .28, -.35)); p.quad((a, .28, -.35), (b, .28, -.35), (b, .22, -1.6), (a, .22, -1.6))
    hedge(p, 0, L, 1.3, -.95, .7)
    r = np.random.default_rng(8)
    for i in range(12): plan(p, ('samambaia', 'tufo', 'touceira')[i % 3], .4 + (L - .8) * i / 11, float(r.uniform(-.05, .25)), (.75, 1.5, .5)[i % 3])
def backyard(p):
    L = p.L; ground_mat(p, 1.9, 4.6, -12, 0, 'concreto', 0x8b7a68, .03, 3, 2); ground_mat(p, 4.6, L, -22, -.2, 'grama', 0xffffff, .05, 4); ground_mat(p, 0, 7, -12.4, -6.2, 'concreto', 0xa09585, .055, 3, 2); p.mat('liso', 0x222426); [p.cx(x - .05, x + .05, -.4, 1.6, -.5, -.4) for x in (2.05, 4.55)]
    with p.lado('e', 2.05, 4.5, -2.5, -.5): gate_(p, .75, 1.95, 1.45, 0x222426, 1, 0, .11)
    with p.lado('d', 2.05, 4.5, -2.5, -.5): gate_(p, .05, 1.25, 1.45, 0x222426, 1, 0, .11)
    p.mat('madeira', 0x7a6350); p.tube([(5.6, -.3, -2.6), (5.6, .55, -2.6)], .3, 10, 0, 1); solid(p, 5.35, 5.85, -2.85, -2.35, -1, .55)
    hedge(p, 4.75, 14.2, 1.5, -.98, 1.0); fence(p, 4.7, L - .1, -.12, 1.25, 0x33372f, 0x7b766a)
    skirt(p, 3.0, -4.2, 4.45, 6.1, .23); skirt(p, 7.6, -4.6, 3.9, 5.4, .21); p.mat('madeira', 0x8c6a50); p.tube([(3.0, -.3, -4.2), (3.0, .5, -4.2), (3.0, 1.1, -4.2)], [.42, .34, .25], 9)
    for t, x, z, s, q in (('rua', 1.35, .45, 1.8, 1), ('palm', 3.0, -4.2, .85, 1), ('palm', 7.6, -4.6, .75, 1), ('rua', 11.6, -2.4, 1.65, 1), ('rua', 21.0, -1.7, 1.55, 1), ('jeriva', 14.5, -8, .85, 1), ('platano', 5.5, -13.5, 1.05, 1), ('mata2', 12, -15.5, 1.0, 1), ('figueira', 18.5, -13.5, .85, 1), ('mata', 1, -21, 1.0, 1), ('mata2', 8, -23, 1.05, 1), ('mata', 15, -25, 1.05, 1), ('mata2', 21, -22, .95, 1), ('mata', 5, -31, 1.05, 1), ('mata', 13, -34, 1.1, 1), ('mata2', 20, -31, 1.0, 1), ('hortensia', 4.2, -5.6, 1.3, 0), ('azaleia', 5.8, -3.6, 1.2, 0), ('arb', 2.4, -6.6, .7, 0), ('samambaia', 3.4, -5.2, 1.2, 0), ('bana', 9.4, -10.6, .9, 0), ('extremosa', 17.0, -4.4, .8, 1), ('azaleia', 15.6, -1.4, 1.2, 0), ('azaleia', 17.4, -1.2, 1.1, 0), ('hortrosa', 19, -1.3, 1.2, 0)): plan(p, t, x, z, s, q)
def pillars(p):
    L, D = p.L, p.D; c = 0xe9e2d2; m = 0x5c3b2a; legs(p, L, D, .03); main_body(p, 0, L, -D, -2.0, 2.95, c, [J(1.0, .9, 1.8, 1.2, n=2, cq=m, fino=1), P_(4.0, 1.4, 2.15, pc=m, n=2), J(6.6, .9, 1.8, 1.2, n=2, cq=m, fino=1), J(10.2, .9, 1.8, 1.2, n=2, cq=m, fino=1)], [J(3, 1, 1.3, 1.1, n=2, fino=1)], [J(3, 1, 1.3, 1.1, n=2, fino=1)], [J(4, 1, 1.4, 1.1, n=2, fino=1)]); p.mat('reboco', 0xefeee9)
    for x in np.linspace(.15, L - .15, 6): p.cx(x - .12, x + .12, -.6, 2.75, -.16, .08, .01, 'b')
    p.cx(0, L, 2.7, 2.98, -.16, .08); four_slopes(p, 0, L, -D, 0, 3.0, 1.9, .7, 0x6c7a73); solid(p, 0, L, -D, -2, -1, 3.1); solid(p, 0, L, -.2, .1, 2, 3.1)
def front_pillars(p):
    L = p.L; ground_mat(p, 0, L, -4.1, -.15, 'grama', 0xffffff, .05, 3); ground_mat(p, 5.0, 8.2, -4.1, 0, 'concreto', 0xa89d8c, .06, 2.5); low_wall(p, 0, 4.9, .6, 0xe5e1d6); railing_(p, 0, 4.9, .64, 1.2, 0xe9e8e3, -.07, .13, 'v', 2.4); low_wall(p, 8.3, L, .6, 0xe5e1d6); railing_(p, 8.3, L, .64, 1.2, 0xe9e8e3, -.07, .13, 'v', 2.4); solid(p, 0, 4.9, -.2, 0, -1, 1.2); solid(p, 8.3, L, -.2, 0, -1, 1.2)
    flowerbed(p, .3, 4.6, -1.7, -.6, 5, 31, .2); flowerbed(p, 8.6, L - .4, -1.7, -.6, 5, 32, .2); plan(p, 'rua', 10.6, -1.5, 1.35, 1); plan(p, 'jeriva', 2.2, -2.6, .8, 1)
def edging(p):
    L = p.L; ground_mat(p, 0, L, -1.95, -.2, 'concreto', 0x8a7563, .19, 3, 3); r = np.random.default_rng(6)
    for i in range(9): a = L * i / 9 + float(r.uniform(0, 1.5)); ground_mat(p, a, a + float(r.uniform(1.4, 3.2)), -1.95, -1.25 + float(r.uniform(-.2, .3)), 'grama', 0xd6d8b4, .205, 2)
    for i in range(16): plan(p, 'tufo', float(r.uniform(.5, L - .5)), float(r.uniform(-1.9, -1.4)), float(r.uniform(.8, 1.4)))
def backsA(p): L, D = p.L, p.D; c = 0xd2cbbb; main_body(p, 0, L, -D, 0, 3.0, c, [J(k, 1, 1.4, 1.1, n=2, fino=1) for k in (1.5, 6, 10.5)], [*jv(1.6, 1, 1.7, 1.1, 0x8b8f90), P_(5.0, 1.0, 2.1, pc=0x74503a), J(8, 1, 1.6, 1.1, n=2, fino=1)], [J(4, 1, 1.4, 1.1, n=2, fino=1)], [J(k, 1, 1.4, 1.1, n=2, fino=1) for k in (2, 8)]); two_slopes(p, 0, L, -D, 0, 3.0, 1.9, .6, 0x56625f, wall_of=c, frente=0); solid(p, 0, L, -D, 0, -1, 3.1)
def backsB(p): L, D = p.L, p.D; c = 0xe0dccf; main_body(p, 0, L, -D, 0, 3.0, c, [J(k, 1, 1.4, 1.1, n=2, fino=1) for k in (1.2, 5.6)], [P_(1.2, 1.0, 2.1, pc=0x74503a), *jv(4.4, 1, 1.8, 1.1)], [J(4, 1, 1.4, 1.1, n=2, fino=1)]); four_slopes(p, 0, L, -D, 0, 3.05, 1.3, .55, 0xb5a78c, 'fibro'); solid(p, 0, L, -D, 0, -1, 3.1)
def wall_becker(p):
    L = p.L; low_wall(p, 0, L, 1.5, 0xd8d2c4); solid(p, 0, L, -.2, 0, -1, 1.5); ground_mat(p, 0, L, -4.2, -.2, 'grama', 0xffffff, .05, 3); flowerbed(p, 1, L - 1, -2.4, -.9, 8, 41, .5)
def backsC(p):
    L, D = p.L, p.D; c = 0xe6dcc6; main_body(p, 0, L, -D, 0, 3.0, c, [J(k, 1, 1.4, 1.1, n=2, fino=1) for k in (1.5, 5.6, 9.6)], [*jv(1.6, 1, 1.9, 1.1), P_(5.2, 1.0, 2.1, pc=PAU), *jv(8.6, 1, 1.9, 1.1)], [J(4, 1, 1.4, 1.1, n=2, fino=1), J(10, 1, 1.4, 1.1, n=2, fino=1)]); four_slopes(p, 0, L, -D, 0, 3.05, 2.1, .7, 0x7b867c); solid(p, 0, L, -D, 0, -1, 3.1)
def entranceA(p): L = p.L; ground_mat(p, 0, L, -28, 0, 'concreto', 0xa99f90, .035, 4); gate_(p, .08, L - .08, 1.45, 0x474a42, 2, -.12, .13)
def azul(p):
    L, D = p.L, p.D; y = .3; c = 0xcfdee1; m = 0xe6e4dc; p.mat('concreto', 0x9a958a); p.cx(-.2, L + .2, -1.6, y, -D - .2, .2)
    with p.at(mv(0, y, 0)):
        main_body(p, 0, L, -D, 0, 3.05, c, [*jv(1.75, 1.02, 1.75, 1.05, m), dict(t='o', x=5.2, y=.02, w=5.2, h=2.5, d=1.4, fc=c, piso=0x9a7564, vs=[P_(5.7, .95, 2.12, pc=0x46291e), J(7.6, 1.02, 1.6, 1.1, n=2, cq=m, fino=1, grade=0xdcdad2)])], [P_(1.6, .95, 2.12, pc=0x7b7f80), *jv(4.4, 1.02, 1.75, 1.05, m), J(9, 1.02, 1.3, 1.05, n=2, fino=1)], [J(3, 1.02, 1.3, 1.05, n=2, fino=1), J(8, 1.02, 1.3, 1.05, n=2, fino=1)], [J(4, 1, 1.4, 1.1, n=2, fino=1)], y0=0, suj=.35); four_slopes(p, 0, L, -D, 0, 3.1, 1.95, .8, 0x7e8b82, forro=0xd9dad4, calhas=0)
    p.mat('liso', 0x3a332c); p.cx(2.3, 3.2, .75, 1.0, .35, .8, .01, ''); p.cx(2.25, 3.25, 1.0, 1.05, .3, .85); [p.tube([(x, .0, z), (x, .75, z)], .02, 5) for x in (2.36, 3.14) for z in (.42, .74)]; solid(p, 0, L, -D, -1.4, -1, 3.4); solid(p, 0, 5.2, -1.4, 0, -1, 3.4); solid(p, 10.4, L, -1.4, 0, -1, 3.4)
def frontB(p):
    L = p.L; fence(p, 0, L); ground_mat(p, 0, L, -2.6, -.2, 'concreto', 0x9a917f, .03, 3, 5); ground_mat(p, 6.4, L, -1.7, -.2, 'grama', 0xe2e4c4, .05, 3); plan(p, 'touceira', 2.0, -1.7, 1.7); plan(p, 'touceira', 1.4, -2.3, 1.5); plan(p, 'samambaia', 5.4, -1.0, 1.0); plan(p, 'azaleia', 8.6, -1.0, .8); plan(p, 'hortensia', 10.2, -1.1, .9); plan(p, 'touceira', 6.8, -1.0, .6)
def boundary(p):
    L = p.L; low_wall(p, 0, L, .95, 0xb5a48a, e=.14); solid(p, 0, L, -.15, 0, -1, .95); [plan(p, 'palm', x, -.45, s, 1) for x, s in ((3.4, 1.05), (6.4, 1.15), (9.6, 1.1), (12.6, 1.2))]
def white(p):
    L, D = p.L, p.D; y = .3; c = BR; m = 0x74665a; p.mat('concreto', 0x9f998d); p.cx(-.2, L + .2, -1.6, y, -D - .2, .2)
    with p.at(mv(0, y, 0)):
        main_body(p, 0, L, -D, 0, 2.95, c, [J(1.0, .95, 1.7, 1.15, n=2, cq=m, fino=1), dict(t='o', x=3.6, y=.02, w=3.4, h=2.45, d=1.5, fc=c, piso=0x9b6b56, vs=[P_(4.4, 1.0, 2.12, pc=PAU)]), J(7.6, .95, 1.6, 1.15, n=2, cq=m, fino=1)], [J(7.5, 1.1, 1.2, 1.0, n=2, cq=m, fino=1), J(11, 1.1, 1.2, 1.0, n=2, cq=m, fino=1)], [*jv(1.6, 1, 1.8, 1.1), J(6, 1, 1.4, 1.1, n=2, fino=1), J(10, 1, 1.4, 1.1, n=2, fino=1)], [J(4, 1, 1.4, 1.1, n=2, fino=1)], y0=0, suj=.35); four_slopes(p, 0, L, -D, 0, 3.0, 2.0, .95, 0x84908a, forro=0xeceae3, calhas=0); four_slopes(p, 2.2, L - .1, -6.4, .6, 3.05, 1.35, .75, 0x84908a, forro=0xeceae3)
        with p.lado('d', 0, L, -D, 0): gutter(p, -.6, D, 2.98, .95, 0xe9e8e3); downspout(p, .55, .1, 2.9, .95); antenna(p, 2.3, 1.75, 0)
        split(p, 10.6, 1.75, 0, far=1)
    [plan(p, q, x, .35, 1.0) for q, x in (('vasorafis', 3.9), ('vasoflor', 5.7), ('vasocapim', 6.7))]; solid(p, 0, L, -D, -1.5, -1, 3.3); solid(p, 0, 3.6, -1.5, 0, -1, 3.3); solid(p, 7.0, L, -1.5, 0, -1, 3.3)
def frontC(p):
    L = p.L; a = L - 6.4; fence(p, a, L); low_wall(p, 3.6, a, 1.12, 0xdedcd5); solid(p, 3.6, a, -.2, 0, -1, 1.1); hedge(p, .2, 3.5, 1.15, -.75, .8); ground_mat(p, 0, L, -2.8, -.2, 'grama', 0xffffff, .05, 3); plan(p, 'tuia', L - 4.9, -.95, .66, 1); plan(p, 'samambaia', L - .4, -1.9, 1.5); plan(p, 'samambaia', L - 2.9, -1.4, 1.3); plan(p, 'azaleia', L - 3.7, -1.2, 1.0); plan(p, 'arb', 7.4, -1.1, .6); plan(p, 'azaleia', 5.2, -1.0, 1.1); plan(p, 'hortensia', 9, -1.2, 1.0)
def lateral(p):
    L = p.L; ground_mat(p, 0, 4.0, -15, -.2, 'grama', 0xffffff, .05, 3); plan(p, 'jeriva', 1.5, -9.5, .82, 1); plan(p, 'ligustro', 1.7, -4.4, .8, 1); plan(p, 'extremosa', 1.6, -13.4, .8, 1)
    with p.lado('e', 0, 4, -16, 0): low_wall(p, 0, 15.2, 1.12, 0xdedcd5)
    solid(p, 0, .2, -16, -.8, -1, 1.1)
RS, MT_ = 0xe9ccd0, 0xb7b9ba
def corner_e0(p):
    L, D = p.L, p.D; c = 0xe0dcd5; main_body(p, 0, L, -D, 0, 3.3, c, [J(1.0, 1.05, 1.9, 1.3, n=2, fino=1), P_(4.0, .95, 2.15, pc=0x7f8488), J(5.9, 1.05, 1.9, 1.3, n=2, cq=0xe6e6e2, fino=1)], sides([J(k, 1.3, 1.4, 1.0, n=2, cq=0xe0e0dc, fino=1) for k in (7, 12)]), sides([J(k, 1.3, 1.4, 1.0, n=2, cq=0xe0e0dc, fino=1) for k in (4, 11)]), suj=.6); parapet(p, 0, L, -D, 0, 3.3, .6, c); four_slopes(p, .6, L - .6, -D + .6, -2.2, 3.5, 1.3, .2, 0x8a7a6c, calhas=0); p.mat('madeira', 0x8b5a44); p.cx(L - 2.6, L + .12, 3.0, 3.3, 0, .35, 0, 't'); solid(p, 0, L, -D, 0, -1, 3.9)
def wall_e0(p):
    L = p.L; ground_mat(p, 0, L, -5.9, -.1, 'concreto', 0xb0a999, .04, 3); low_wall(p, 0, L - 3.4, 1.05, 0xe4e1da, capa=0xdad7cf); solid(p, 0, L - 3.4, -.2, 0, -1, 1.1); hedge(p, L - 3.3, L - .9, 1.7, -1.3, .7); hedge(p, L - 2.6, L - .8, 1.9, -2.6, .7); plan(p, 'azaleia', 1.6, -1.6, 1.0); plan(p, 'vasorafis', 3.6, -4.6, 1.2)
    with p.at(mv(0, 0, -5.4)): gate_(p, L - .5, L + 1.2, 1.7, GB, 1, 0, .1); solid(p, L - .5, L + 1.2, -.05, .05, -1, 1.7)
def rfcc(p):
    L, D = p.L, p.D; a, b = .85, L - .85; zt = -1.9; br = 0xe9e7e2; p.mat('ladrilho', 0xe6e4df); p.cx(a, b, -.6, .14, zt, -.05, 0, 'tb')
    p.mat('liso', 0xd9a7b4); [p.cx(8.7 + q, 8.86 + q, 1.0 + h, 1.16 + h, zt - .17, zt - .165, 0, 't') for q, h in ((.0, .0), (.35, .25), (.15, .6), (.5, .75))]
    main_body(p, 0, L, -D, zt, 6.9, RS, [J(5.3, .95, 2.3, 1.55, n=3, cq=0xc8caca, fino=1), J(8.6, .16, 1.05, 2.35, n=1, cq=0x5a3a3a, fino=1, ps=0, d=.2), J(9.95, .95, 2.75, 1.55, n=3, cq=0xc8caca, fino=1)], sides([J(k, y, 1.6, 1.2, n=2, cq=0xd6d8d8, fino=1) for k in (4, 9, 14) for y in (1.0, 4.6)]), sides([J(k, y, 1.6, 1.2, n=2, cq=0xd6d8d8, fino=1) for k in (3, 8, 13) for y in (1.0, 4.6)]), suj=.5)
    p.mat('reboco', RS); p.quad((a, 3.34, zt), (b, 3.34, zt), (b, 3.34, -.1), (a, 3.34, -.1)); p.quad((a, 3.2, -.1), (b, 3.2, -.1), (b, 3.2, zt), (a, 3.2, zt))
    for x0, x1, w0, w1 in ((4.3, 7.95, 5.35, 7.15), (8.1, b, 9.45, 12.25)):
        t = np.linspace(0, 1, 9); z = lambda x: -.95 + .72 * math.sin(math.pi * min(1, max(0, (x - x0) / (x1 - x0)))) ** .8
        for k, (y0, y1) in enumerate(((3.34, 4.75), (5.95, 6.9))): X = x0 + (x1 - x0) * t; A = np.array([[(x, y, z(x)) for y in (y0, y1)] for x in X]); p.mat('reboco', RS, 7, 9, 99); p.strip_of(A, X, [y0, y1], lm=1)
        for u, v in ((x0, w0), (w1, x1)): X = np.linspace(u, v, 4); A = np.array([[(x, y, z(x)) for y in (4.75, 5.95)] for x in X]); p.mat('reboco', RS, 7, 9, 99); p.strip_of(A, X, [4.75, 5.95], lm=1)
        zj = min(z(w0), z(w1)) - .06; X = np.linspace(w0, w1, 5); p.mat('concreto', 0x9c9a98)
        for y, inverse in ((4.75, 0), (5.95, 1)): A = np.array([[(x, y, z(x)), (x, y, zj)] for x in X]); p.strip_of(A, X, [0, .3], inverse=inverse)
        [p.quad((x, 4.75, q1), (x, 4.75, q2), (x, 5.95, q2), (x, 5.95, q1)) for x, q1, q2 in ((w0, z(w0), zj), (w1, zj, z(w1)))]; window(p, dict(n=2 if w1 - w0 < 2 else 3, cq=0x8d8f90, fino=1), w0, 4.75, zj - .02, w1 - w0, 1.2)
    column(p, 8.02, -.42, 6.9, .17, RS, 4.0); column(p, 8.1, -.35, 3.2, .24, RS); column(p, 4.45, -.45, 3.2, .17, RS); p.solidos.pop(-3)
    p.mat('liso', 0x8f7f84); p.quad((a, .14, -.5), (4.3, .14, -.5), (4.3, 6.9, -.5), (a, 6.9, -.5)); p.mat('reboco', RS); p.quad((4.3, .14, -.5), (4.3, .14, zt), (4.3, 6.9, zt), (4.3, 6.9, -.5))
    def rip(): p.mat('liso', br); [p.cx(0, 3.4, y, y + .085, 0, .05, 0, 'ted') for y in np.arange(.05, 1.5, .15)]
    [p.piece(('rip',), .87, y, -.46, rip) for y in (.14, 1.64, 4.0, 5.4)]; [fx(p, br, x, x + .07, .14, 6.9, -.46, -.36) for x in (.86, 4.22)]
    p.mat('alu', MT_); [p.cx(x, x + .85, -.8, 6.75, -1.5, 0, 0, 'b') for x in (0, L - .85)]; p.cx(0, L, 6.75, 7.5, -1.5, .06, 0, ''); p.cx(a, b, 3.16, 3.98, -.3, .03, 0, 't'); p.mat('liso', 0x8f9294)
    for x in np.arange(1.5, L, 1.5): p.cx(x - .008, x + .008, 6.76, 7.49, .06, .064, 0, 't'); (p.cx(x - .008, x + .008, 3.17, 3.97, .03, .034, 0, 't') if x > 4.3 and x < b else 0)
    for x in (0, L - .85): [p.cx(x, x + .85, y - .008, y + .008, 0, .004, 0, 't') for y in (1.5, 3.0, 4.5, 6.0)]
    w = L / 3; t = np.linspace(0, 1, 9)
    for i in range(3):
        X = (i + t) * w; Y = 7.5 + .52 * np.sin(math.pi * t) ** .8; A = np.array([[(x, y, -.2), (x, y, -D - .15)] for x, y in zip(X, Y)]); p.mat('zinco', 0x55585a); p.strip_of(A, X, [0, D]); p.mat('reboco', RS)
        for zf, inverse in ((-.22, 0), (-D, 1)): A = np.array([[(x, 6.9, zf), (x, y - .06, zf)] for x, y in zip(X, Y)]); p.strip_of(A, X, [0, .6], smooth_i=0, inverse=inverse)
        p.mat('liso', 0x3a3c3e); A = np.array([[(x, y - .07, -.18), (x, y, -.18)] for x, y in zip(X, Y)]); p.strip_of(A, X, [0, .07])
    p.mat('reboco', RS); [p.quad(*((x, y, z) for z, y in (((-1.5, 6.8), (-D, 6.8), (-D, 7.44), (-1.5, 7.44)) if s < 0 else ((-D, 6.8), (-1.5, 6.8), (-1.5, 7.44), (-D, 7.44))))) for x, s in ((0, -1), (L, 1)) for _ in (0,)]
    fx(p, 0xf0efec, .95, 4.05, 3.1, 4.02, .03, .1); az = 0x2c3f86; texto(p, 'Rede Feminina', 2.95, 3.66, .22, .1, az, larg=1.9); texto(p, 'de Combate ao Câncer', 2.95, 3.44, .12, .1, az, larg=1.9); texto(p, 'São Ludgero', 2.55, 3.24, .12, .1, az, larg=1.05); texto(p, 'RFCC', 1.42, 3.84, .11, .1, az, larg=.5)
    p.mat('liso', 0x3f63b5); p.quad((1.36, 3.2, .112), (1.46, 3.2, .112), (1.66, 3.78, .112), (1.55, 3.78, .112)); p.quad((1.36, 3.2, .112), (1.46, 3.2, .112), (1.27, 3.62, .112), (1.15, 3.62, .112)); p.mat('liso', 0xd98a9f); [p.disc(1.72 + .07 * math.cos(q), 3.37 + .07 * math.sin(q), .112, .055, 8) for q in np.arange(5) * 1.257]; p.mat('liso', 0xc9596f); p.disc(1.72, 3.37, .116, .035, 8)
    split(p, 5.2, 2.6, zt, far=1); p.mat('liso', 0xd0566c)
    p.mat('liso', 0xeeedea); [p.cx(x - .19, x + .19, .14, .52, zz - .19, zz + .19, 0, 'b') for x, zz in ((5.75, -.75), (10.4, -1.0), (11.3, -.9), (12.4, -.85))]; [plan(p, 'buxinho', x, zz, .8) for x, zz in ()]
    balls = [(x, .72, zz, .17) for x, zz in ((5.75, -.75), (10.4, -1.0), (11.3, -.9), (12.4, -.85))]; [ball(p, x, y, z_, r, 0x27401f, 'grama', 10) for x, y, z_, r in balls]
    solid(p, 0, L, -D, zt, -1, 7.5); solid(p, 0, 4.3, zt, 0, -1, 7.5); solid(p, L - .85, L, zt, 0, -1, 7.5); solid(p, a, b, zt, 0, -1, .14)
def yard_rfcc(p):
    L = p.L; ground_mat(p, 0, L, -4.9, .1, 'ladrilho', 0xbdb3a2, .05, 3); parking(p, (6.6, 9.4, 13.0, 16.4), -4.4, -.3, 0xd9b23c, .075, .11, -.7); p.mat('liso', 0x5b93bd); p.quad((10.6, .075, -1.9), (12.2, .075, -1.9), (12.2, .075, -3.2), (10.6, .075, -3.2))
    p.mat('liso', 0xe8ecee); [p.cx(*q, 0, 'bted' if 0 else 'b') for q in ((11.2, 11.3, .075, .082, -2.95, -2.3), (11.2, 11.65, .075, .082, -2.6, -2.5), (11.2, 11.6, .075, .082, -2.32, -2.22), (11.55, 11.65, .075, .082, -2.6, -2.15))]
    p.mat('reboco', 0x8f979c); p.handrail_run([(-.12, -.3), (0, -.3), (0, .42), (-.12, .42), (-.12, .1)], [(2.8, -3.7), (6.2, -3.7), (6.2, -4.6), (2.8, -4.6), (2.8, -3.7)], 0, 0); ground_mat(p, 2.9, 6.1, -4.5, -3.8, 'grama', 0x8a8a60, .34, 3); solid(p, 2.8, 6.2, -4.6, -3.7, -1, .45)
    g = np.random.default_rng(9)
    for i in range(9): plan(p, 'touceira', 3.1 + i * .36, -4.15 + float(g.uniform(-.18, .18)), float(g.uniform(1.15, 1.45)))
    p.mat('liso', 0x26282a); p.tube([(1.1, -.3, -.35), (1.1, 5.6, -.35)], .045, 6); solid(p, 1.05, 1.15, -.4, -.3, -1, 5)
    for x1, y1 in ((4.6, 3.75), (9.8, 3.75), (15.4, 3.75)):
        t = np.linspace(0, 1, 7); Q = [(1.1 + (x1 - 1.1) * k, 5.55 + (y1 - 5.55) * k - .8 * math.sin(math.pi * k), -.35 - 4.45 * k) for k in t]; p.mat('liso', 0x26282a); p.tube(Q, .008, 3)
        for k in np.linspace(.06, .94, round(math.dist(Q[0], Q[-1]) / .8)): x, y, z = (np.interp(k, t, [q[i] for q in Q]) for i in range(3)); p.piece(('lamp',), x, y, z, lambda: (p.mat('liso', 0x2c2e2f), p.cx(-.02, .02, -.1, 0, -.02, .02, 0, 'bc'), p.mat('vidro' if 0 else 'liso', 0xf3ead2), p.cx(-.03, .03, -.19, -.1, -.03, .03, 0, 'c')))
def house_white(p):
    L, D = p.L, p.D; c = 0xe8e6e1; t = 0x74685f; k = 6.4; main_body(p, 0, k, -D, 1.8, 3.0, c, [J(3.3, 1.05, 1.75, 1.15, n=2, cq=0xe4dcb8, fino=1)], [], sides([J(q, 1.0, 1.4, 1.1, n=2, cq=0xe6e6e2, fino=1) for q in (3, 8, 13)]), [J(2, 1, 1.4, 1.1, n=2, fino=1)], suj=.4)
    main_body(p, k, L, -D, -5.6, 3.0, c, [P_(1.0, .95, 2.12, pc=0xd8d6cf), J(4.2, 1.0, 1.7, 1.1, n=2, fino=1)], sides([J(q, 1.0, 1.4, 1.1, n=2, cq=0xe6e6e2, fino=1) for q in (2, 6)]), [], [J(3, 1, 1.4, 1.1, n=2, fino=1)], suj=.4)
    p.mat('concreto', 0xb9b5ab); p.cx(k, L, -.9, .03, -5.6, .2, 0, 'tb'); p.mat('reboco', c); p.cx(k, L, 2.5, 3.0, -.26, -.02, 0, ''); [p.cx(x, x + .26, -.6, 2.5, -.27, -.01, 0, 'bc') for x in (10.1, L - .27)]; p.cx(L - .16, L, -.6, 1.1, -5.6, -.27, 0, 'b'); p.quad((k, 2.98, -.05), (k, 2.98, -5.6), (L, 2.98, -5.6), (L, 2.98, -.05))
    four_slopes(p, 0, L, -D, .0, 3.05, 2.0, .7, t); four_slopes(p, 0, k, -7, 1.8, 3.08, 1.35, .7, t); solid(p, 0, k, -D, 1.8, -1, 3.2); solid(p, k, L, -D, -5.6, -1, 3.2); [solid(p, x, x + .26, -.27, 0, -1, 2.6) for x in (10.1, L - .27)]; solid(p, L - .16, L, -5.6, -.2, -1, 1.1)
def front_white(p):
    L = p.L; cz = 0x9d9b94; ground_mat(p, 0, 6.6, -6, -.16, 'grama', 0xffffff, .05, 3); ground_mat(p, 6.9, 14.6, -7.9, 0, 'concreto', 0xbab8b0, .04, 3); ground_mat(p, 14.6, L, -26, -.16, 'grama', 0xffffff, .05, 4)
    for a, b in ((0, 6.8), (14.7, L)): low_wall(p, a, b, .5, cz, 'concreto', capa=0x8d8b85); spear(p, a, b, .54, 1.5)
    gate_(p, 6.85, 9.2, 1.6, GB, 1, -.07, .16); gate_(p, 9.35, 14.6, 1.55, GB, 2, -.07, .16); p.mat('concreto', 0xc2c0b8); [p.cx(x - .1, x + .1, -.5, 1.68, -.2, .0, 0, 'b') for x in (6.75, 9.28, 14.65)]
    solid(p, 0, 6.8, -.2, 0, -1, 1.5); solid(p, 14.7, L, -.2, 0, -1, 1.5); solid(p, 6.8, 9.2, -.12, -.02, -1, 1.5)
    plan(p, 'arb', 1.8, -3.1, 1.5); plan(p, 'arb', 3.3, -3.4, 1.35); plan(p, 'azaleia', 5.6, -4.6, .7)
    with p.at(mv(17.6, 0, 0)):
        p.mat('reboco', 0xe6e4de); p.cx(-.22, .22, -.5, 1.55, -.24, .06, 0, 'b'); p.mat('liso', 0x4a4d4e); p.cx(-.14, .14, 1.0, 1.24, .06, .1, 0, 't'); telha(p, (-.36, 1.55, .24), (.36, 1.55, .24), (.36, 1.8, -.09), (-.36, 1.8, -.09), 0x96705c); telha(p, (.36, 1.55, -.42), (-.36, 1.55, -.42), (-.36, 1.8, -.09), (.36, 1.8, -.09), 0x96705c); p.mat('luz', 0xf4f0e4); p.cx(-.08, .08, 1.32, 1.46, .06, .16, 0, 't')
    for t, x, z, s, q in (('ligustro', 24.5, -8.3, .85, 1), ('ligustro', 20.2, -17, .9, 1), ('ligustro', 26.4, -15.5, 1.15, 1), ('bana', 17.2, -21, 1.0, 0), ('ligustro', 23.4, -22, 1.0, 1), ('hortrosa', 15.6, -5.2, .9, 0), ('azaleia', 27.4, -3.4, 1.1, 0)): plan(p, t, x, z, s, q)
    big_antenna(p, 16.6, 1.25, -9.2); solid(p, 16.5, 16.7, -9.3, -9.1, -1, 1.6)
def big_antenna(p, x, y, z, r=.8):
    n = 13; t = np.linspace(0, 2 * math.pi, n); F = [(.05, 0), (.55, .09), (1, .3)]; c, s = math.cos(.7), math.sin(.7); G = lambda u, v, d: (x + u, y + v * c + d * s, z - v * s + d * c); A = np.array([[G(r * q * math.cos(a), r * q * math.sin(a), d) for q, d in F] for a in t]); p.mat('alu', 0xb6babb); p.strip_of(A, t * r, [0, r * .5, r], inverse=1, smooth_j=1); p.strip_of(A, t * r, [0, r * .5, r], smooth_j=1); p.mat('zinco', 0x8e9395); p.tube([(x, -.4, z), (x, y, z)], .04, 6); p.tube([G(0, 0, 0), G(0, 0, .62)], .015, 5)
def backs_gray(p):
    L, D = p.L, p.D; c = 0xaeada8; main_body(p, 0, L, -D, 0, 5.8, c, [J(.8, 1.0, 1.6, 1.2, n=2, fino=1), P_(3.6, .95, 2.15, pc=PAU), J(.8, 3.9, 1.5, 1.2, n=2, fino=1), dict(P_(3.6, 1.3, 2.15, pc=0xd7d6d0), y=3.02)], [J(3, 3.9, 1.4, 1.1, n=2, fino=1)], [J(3, 3.9, 1.4, 1.1, n=2, fino=1)]); four_slopes(p, 0, L, -D, 0, 5.85, 1.6, .65, 0x75665d, calhas=0); p.mat('reboco', 0xc4c2bb); p.cx(2.8, L, 2.84, 3.0, 0, 1.3, 0, ''); [p.cx(x, x + .18, -.8, 2.84, 1.1, 1.28, 0, 'bc') for x in (2.85, L - .2)]
    with p.at(mv(0, 3.0, 1.28)): railing_(p, 2.8, L, .05, .95, GB, 0, .14, 'v', 2.2)
    solid(p, 0, L, -D, 0, -1, 6)
def backs_white(p):
    L, D = p.L, p.D; c = 0xe4e2dc; main_body(p, 0, L, -D, 0, 2.8, c, [J(.8, 1, 1.5, 1.1, n=2, cq=PAU, fino=1), P_(3.0, .9, 2.1, pc=PAU), J(4.6, 1, 1.5, 1.1, n=2, cq=PAU, fino=1)]); two_slopes(p, 0, L, -D, 0, 2.8, 1.3, .5, 0x86766a, wall_of=c, frente=0); solid(p, 0, L, -D, 0, -1, 3)
def pink_f(p):
    L, D = p.L, p.D; k = 4.55; b_ = 0xe5e2da; m = 0xa48d82; za = -2.1; legs(p, L, D, .1)
    with p.at(mv(0, .1, 0)):
        main_body(p, .9, k, -D, za, 2.95, b_, [J(.4, .8, 1.75, 1.45, n=3, cq=0xe0e0dc, fino=1, grade=0xe6e5e0), P_(2.5, .98, 2.15, pc=0x3d241c)], [], sides([J(q, 1, 1.4, 1.1, n=2, cq=0xe0e0dc, fino=1) for q in (3, 9)]), [J(1, 1, 1.4, 1.1, n=2, fino=1)], y0=0, suj=.4); main_body(p, k, L, -D, 0, 2.95, m, [J(1.25, .95, 1.9, 1.2, n=2, cq=0xe0e0dc, fino=1, grade=0xe0dfda)], sides([J(q, 1, 1.4, 1.1, n=2, cq=0xe0e0dc, fino=1) for q in (3, 9, 13)]), [], [J(1.4, 1, 1.4, 1.1, n=2, fino=1)], y0=0, suj=.3)
        p.mat('ladrilho', 0xa5735f); p.quad((0, .012, 0), (k, .012, 0), (k, .012, za), (0, .012, za)); p.mat('reboco', b_); p.cx(.05, .38, 0, 2.6, -.4, -.06, 0, 'bc'); p.cx(0, k, 2.6, 2.95, -.4, -.04, 0, ''); p.cx(.05, .38, 0, 2.6, za - .1, za + .2, 0, 'bct'); p.mat('madeira', 0xe6e2d8); p.quad((0, 2.94, 0), (0, 2.94, za), (k, 2.94, za), (k, 2.94, 0)); bench_(p, 1.45, 3.0, za + .05); four_slopes(p, 0, L, -D, 0, 3.0, 1.8, .7, 0x6a625c, forro=0xd9d5ca); solid(p, k, L, -D, 0, -1, 3.2); solid(p, 0, k, -D, za, -1, 3.2); solid(p, .05, .38, -.4, -.06, -1, 2.7)
        p.mat('concreto', 0x5f5a54); p.cx(L / 2 - .2, L / 2 + .2, 4.6, 5.3, -5.4, -5, 0, 'b')
def front_pink(p):
    L = p.L; a = 4.1; ground_mat(p, .3, a, -20, 0, 'ladrilho', 0xc9bfae, .04, 3); ground_mat(p, a, L, -4.9, -.16, 'grama', 0xe4e8cc, .05, 3); ground_mat(p, a + .4, a + 1.7, -4.9, -.1, 'ladrilho', 0xb9ab98, .07, 3); low_wall(p, a, L, .42, 0xb99584, capa=0xc4aa9a); railing_(p, a, L, .46, 1.25, 0xebeae6, -.07, .16, 'v', 2.6, .03); gate_(p, .15, a - .05, 1.3, 0xebeae6, 1, -.07, .15); solid(p, a, L, -.2, 0, -1, 1.25)
    p.mat('reboco', 0xb99584); [p.handrail_run([(-.1, -.2), (0, -.2), (0, .2), (-.1, .2), (-.1, .0)], [(u, -2.0), (v, -2.0), (v, -3.6), (u, -3.6), (u, -2.0)], 0, 0) for u, v in ((a + 2.0, a + 5.4), (a + 6.0, L - .4))]
    for x, s in ((a + 2.6, 1.5), (a + 3.7, 1.7), (a + 4.8, 1.4), (a + 6.6, 1.3), (a + 8.0, 1.6)): plan(p, 'buxinho', x, -2.8, s)
    plan(p, 'ligustro', .2, .9, 1.15, 1); plan(p, 'hortrosa', a + 9.3, -2.7, .9); plan(p, 'azaleia', L - 1.0, -4.3, 1.0)
def garden_palms(p):
    L = p.L; ground_mat(p, 0, L, -30, -.16, 'grama', 0xf0f4dc, .05, 4); ground_mat(p, 8.7, 12.3, -16, -.1, 'concreto', 0x9a8468, .075, 3, 4); a, b = 8.5, 12.5
    for x0, x1 in ((0, a), (b, L)):
        low_wall(p, x0, x1, .42, 0xdddad2, capa=0xcfccc3); n = max(1, round((x1 - x0) / 2.1)); w = (x1 - x0) / n
        def f():
            p.mat('madeira', 0x5a5146); p.cx(-.04, .04, .3, 1.62, -.04, .04, 0, 'b'); p.mat('liso', 0x3f6b4a)
            for y in (.5, .78, 1.06, 1.34, 1.54): [p.quad((u, y - .007, .02), (v, y - .007, .02), (v, y + .007, .02), (u, y + .007, .02)) for u, v in ((0, w), (w, 0))]
            for x in np.arange(.2, w, .2): [p.quad((x - s * .005, .46, .02), (x + s * .005, .46, .02), (x + s * .005, 1.55, .02), (x - s * .005, 1.55, .02)) for s in (1, -1)]
        [p.piece(('avd', round(w, 3)), x0 + i * w, 0, -.09, f) for i in range(n)]; solid(p, x0, x1, -.2, 0, -1, 1.55)
    fr = 0x7d4f36
    def g():
        p.mat('liso', fr); [p.cx(*q, -.025, .025, 0, '') for q in ((0, .05, .08, 1.7), (1.93, 1.98, .08, 1.7), (.05, 1.93, .08, .13), (.05, 1.93, 1.65, 1.7), (.05, 1.93, .86, .9))]
        for x in np.arange(.17, 1.9, .12): [p.quad((x - s * .005, .1, 0), (x + s * .005, .1, 0), (x + s * .005, 1.68, 0), (x - s * .005, 1.68, 0)) for s in (1, -1)]
        for y in np.arange(.2, 1.6, .12): [p.quad((u, y - .005, 0), (v, y - .005, 0), (v, y + .005, 0), (u, y + .005, 0)) for u, v in ((0, 1.95), (1.95, 0))]
    [p.piece(('pfe',), a + .02 + i * 1.98, 0, -.1, g) for i in (0, 1)]; p.mat('concreto', 0xa8a49a); [p.cx(x - .09, x + .09, -.5, 1.8, -.2, -.02, 0, 'b') for x in (a - .05, b + .05)]; solid(p, a, b, -.15, -.05, -1, 1.7); pedra(p, 10.6, -3.4, 1.25, 1.15)
    for t, x, z, s, q in (('palm', 1.5, -2.4, 1.12, 1), ('palm', 3.6, -4.6, 1.22, 1), ('palm', 5.4, -2.2, 1.16, 1), ('palm', 7.3, -5.4, 1.25, 1), ('jeriva', 14.6, -4.2, .95, 1), ('bana', 2.2, -8.5, 1.1, 0), ('bana', 5.6, -9.6, 1.25, 0), ('bana', 13.6, -9.4, 1.0, 0), ('ligustro', 15.4, -7.6, .95, 1), ('ligustro', 1.4, -13, .9, 1), ('ligustro', 8.2, -13.5, 1.15, 1), ('mata2', 14.6, -15.5, .8, 1), ('mata2', 2.6, -26, .95, 1), ('mata', 13.6, -28, .9, 1), ('mata2', 8, -31, 1.0, 1), ('azaleia', 6.5, -1.3, 1.1, 0), ('samambaia', 3.0, -1.4, 1.3, 0), ('hortensia', 13.6, -1.6, 1.1, 0), ('samambaia', 15.4, -1.2, 1.2, 0), ('arb', 8.0, -8.0, .8, 0), ('samambaia', 11.9, -4.3, 1.2, 0)): plan(p, t, x, z, s, q)
def hidden(p):
    L, D = p.L, p.D; c = 0xd9d3c4; main_body(p, 0, L, -D, 0, 2.8, c, [J(.8, 1, 1.5, 1.1, n=2, fino=1), P_(3.1, .9, 2.1, pc=PAU), J(4.8, 1, 1.5, 1.1, n=2, fino=1)]); four_slopes(p, 0, L, -D, 0, 2.85, 1.4, .6, 0x7c6e64, calhas=0); solid(p, 0, L, -D, 0, -1, 3)
def creme(p):
    L, D = p.L, p.D; c = 0xdfdac8; k = 2.7; za = -2.4; legs(p, L, D, .12, overhang=.15)
    with p.at(mv(0, .12, 0)):
        main_body(p, 0, L, -D, za, 2.9, c, [J(.7, 1, 1.3, 1.1, n=2, cq=0xe6e4dc, fino=1), J(3.5, .9, 1.8, 1.25, n=2, cq=0xe6e4dc, fino=1), P_(7.6, .95, 2.12, pc=0x8d9193)], sides([J(q, 1, 1.4, 1.1, n=2, cq=0xe6e4dc, fino=1) for q in (3, 8)]), sides([J(q, 1, 1.4, 1.1, n=2, cq=0xe6e4dc, fino=1) for q in (3, 8)]), [J(4, 1, 1.4, 1.1, n=2, fino=1)], y0=0, suj=.4); p.mat('ladrilho', 0xa67a64); p.quad((k, .012, 0), (L, .012, 0), (L, .012, za), (k, .012, za)); p.mat('reboco', 0xe6e3d9); [p.cx(x, x + .2, 0, 2.62, -.26, -.06, 0, 'bc') for x in (k, 6.3, L - .2)]; p.cx(k, L, 2.62, 2.92, -.26, -.06, 0, ''); [solid(p, x, x + .2, -.26, -.06, -1, 2.7) for x in (k, 6.3, L - .2)]; p.mat('madeira', 0xe3dfd3); p.quad((k, 2.9, 0), (k, 2.9, za), (L, 2.9, za), (L, 2.9, 0)); bench_(p, 5.6, 7.2, za + .06)
        four_slopes(p, 0, L, -D, za, 2.95, 1.7, .6, 0xa89684, forro=0xe8e5dc); telha(p, (k - .3, 2.93, .5), (L + .6, 2.93, .5), (L + .6, 3.35, za - .3), (k - .3, 3.35, za - .3), 0xa89684)
    solid(p, 0, L, -D, za, -1, 3.2)
BLO = 0xb5a88e
def front_cream(p):
    L = p.L; a, b, c_ = 4.2, 5.4, 7.5; [railing_(p, u, v, .82, 1.15, 0x4a4f49, -.1, .15, 'v', 2.4) for u, v in ((0, a), (b, c_), (12.2, L))]; gate_(p, a + .03, b - .03, 1.1, 0x4a4f49, 1, -.1, .12); gate_(p, c_ + .05, 12.15, 1.05, 0xb9b6ad, 2, -.1, .13); [solid(p, u, v, -.22, 0, -1, 1.1) for u, v in ((0, a), (b, c_), (12.2, L))]; solid(p, a, b, -.14, -.06, -1, 1.1)
    ground_mat(p, 0, c_, -4.3, -.2, 'grama', 0xe8ebd0, .05, 3); ground_mat(p, a + .1, b - .1, -4.3, 0, 'concreto', 0xa8a090, .075, 3); ground_mat(p, c_, 12.2, -9, 0, 'concreto', 0xb9b0a0, .045, 3)
    p.mat('madeira', 0x5f4b38); p.tube([(a - .2, -.3, -.55), (a - .1, 1.1, -.5), (a + .15, 2.0, -.45), (b - .2, 2.35, -.4)], [.07, .06, .05, .03], 6); p.tube([(a - .1, 1.1, -.5), (a - .9, 1.9, -.4), (a - 2.0, 2.2, -.3)], [.05, .04, .02], 5)
    C = [(a + .3, 2.25, -.45, .55), (b, 2.3, -.5, .5), (a - .6, 2.1, -.45, .6), (a - 1.6, 2.0, -.4, .6), (a - 2.4, 1.6, -.3, .5), (b + .7, 1.95, -.55, .45)]; foliage(p, C[1:5] + [(a - 2.6, 1.3, -.1, .4), (a - 2.0, 1.9, -.2, .6)], 260, 6, (0xb02a34, 0xc93d44, 0xd85560))
    for t, x, z, s in (('ligustro', 1.6, -.75, .42), ('ligustro', 3.7, -.6, .44), ('arb', .7, -1.9, .8), ('azaleia', 2.6, -1.4, 1.3), ('arb', 3.6, -2.0, .7), ('hortrosa', 6.2, -1.3, 1.2), ('azaleia', 7.0, -1.8, 1.3), ('hortensia', 1.8, -3.0, 1.0), ('ligustro', 6.6, -3.0, .5), ('samambaia', 12.6, -1.4, 1.3), ('arb', 13.4, -2.6, .8)): plan(p, t, x, z, s, t == 'ligustro')
    p.mat('madeira', 0x5d5146); p.tube([(13.7, -.6, -.6), (13.75, 6.6, -.6)], [.11, .08], 7, 0, 1); p.cx(13.2, 14.3, 6.1, 6.2, -.66, -.56, 0, ''); meter(p, 13.7, 1.35) if 0 else fx(p, 0x9da1a0, 13.55, 13.9, 1.3, 1.75, -.5, -.32); solid(p, 13.6, 13.86, -.72, -.48, -1, 6)
def wall_stone(p): [low_wall(p, a, b, .8, BLO, 'blocos') for a, b in ((0, 4.2), (5.4, 7.5), (12.2, 14.3), (14.3, 31.1))]
def vegetable_garden(p):
    L = p.L; spear(p, 0, L, .82, 1.35, 0x3f6048, -.1, .14); solid(p, 0, L, -.22, 0, -1, 1.35); ground_mat(p, 0, L, -24, -.2, 'grama', 0xf0f2d6, .05, 4)
    for i in range(5): x = 7.4 + i * 1.7; ground_mat(p, x, x + 1.05, -10.5, -3.6, 'concreto', 0x6b4f3a, .1, 2.5, 7); [plan(p, ('samambaia', 'vasocapim', 'tufo', 'touceira', 'samambaia')[i] if i != 1 else 'tufo', x + .52, -4.2 - 1.15 * j, (.55, 1.4, 1.6, .5, .6)[i]) for j in range(6)]
    p.mat('liso', 0x2f6b43); p.cx(3.7, 4.05, 1.35, 1.62, -.24, .1, 0, ''); p.cx(3.84, 3.91, .8, 1.35, -.12, -.05, 0, 'bc')
    for y, dx, dz in ((1.7, .22, .1), (2.3, -.2, .15), (2.8, .25, -.05), (3.2, -.1, .25), (3.7, .3, .1)):
        for k in range(5): q = k * 1.26 + y; c, s = math.cos(q), math.sin(q); p.mat('grama', (0x7f9a52, 0x68844a, 0x93a565)[k % 3]); P_0 = np.array([.6 + dx, y, .95 + dz]); w = np.array([-s, 0, c]) * .035; m = P_0 + [c * .16, .22, s * .16]; e = P_0 + [c * .34, .12, s * .34]; [p.quad(*q4) for q4 in ((P_0 - w, P_0 + w, m + w, m - w), (P_0 + w, P_0 - w, m - w, m + w))]; p._p([m - w, m + w, e], [(0, 1, 0)] * 3, [(0, 0)] * 3, [(0, 1, 2), (0, 2, 1)])
    for t, x, z, s, q in (('platano', .6, .95, .92, 1), ('extremosa', 13.0, 1.0, .85, 1), ('ligustro', 5.6, -2.2, .75, 1), ('bana', 15.6, -7.5, 1.05, 0), ('ligustro', 17.2, -3.2, .8, 1), ('ligustro', 16.2, -13, 1.15, 1), ('mata2', 3, -24, .9, 1), ('mata', 10, -26, .95, 1), ('mata2', 16, -24, .9, 1), ('mata', 4, -32, 1.0, 1), ('mata2', 13, -33, 1.0, 1), ('hortensia', 2.4, -1.4, 1.1, 0), ('azaleia', 9.4, -1.5, 1.0, 0), ('hortrosa', 14.4, -1.6, 1.1, 0)): plan(p, t, x, z, s, q)
def back_white(p):
    L, D = p.L, p.D; c = 0xe5e3dc; main_body(p, 0, L, -D, 0, 2.8, c, [J(.7, 1, 1.4, 1.1, n=2, fino=1), P_(2.7, .9, 2.1, pc=0x74503a), J(4.2, 1, 1.4, 1.1, n=2, fino=1)]); four_slopes(p, 0, L, -D, 0, 2.85, 1.2, .55, 0x8a7a6c, calhas=0); solid(p, 0, L, -D, 0, -1, 3)
def garage_back(p):
    main_body(p, 0, 7.6, -3.6, 0, 2.3, 0xc9c2b3, [J(1.5, 1, 1.2, .9, n=2, fino=1)]); telha(p, (-.3, 2.35, .1), (7.9, 2.35, .1), (7.9, 2.75, -3.9), (-.3, 2.75, -3.9), 0xb9bab4, 'fibro'); telha(p, (7.9, 2.35, -3.9), (-.3, 2.35, -3.9), (-.3, 2.75, -3.88), (7.9, 2.75, -3.88), 0xb9bab4, 'fibro')
    c = 0xcfc8b8; L = p.L; p.mat('madeira', c); p.cx(8.6, L, -1, 2.5, -5, -4.85, 0, 'b'); p.cx(8.6, 8.75, -1, 2.5, -4.85, .6, 0, 'b'); p.cx(L - .15, L, -1, 2.5, -4.85, .6, 0, 'b'); p.mat('concreto', 0x9a9385); p.cx(8.6, L, -1, .03, -4.85, .6, 0, 'b'); p.mat('madeira', 0x6a5a48); [p.cx(x, x + .16, 0, 2.5, .42, .58, 0, 'bc') for x in (12.4,)]; p.cx(8.6, L, 2.32, 2.5, .42, .58, 0, ''); two_slopes(p, 8.6, L, -5, .6, 2.5, 1.15, .5, 0x8f7a6a, wall_of=c, frente=0); solid(p, 0, 7.6, -3.6, 0, -1, 2.5); solid(p, 8.6, L, -5, -4.85, -1, 2.7); solid(p, 8.6, 8.75, -5, .6, -1, 2.7); solid(p, L - .15, L, -5, .6, -1, 2.7); solid(p, 12.4, 12.56, .42, .58, -1, 2.5)
BP = 0xdfe4e7
def gas_station(p):
    L, D = p.L, p.D; k, m, zr = 11.2, 21.7, -1.9; vd = 0x5d8a72; h = 4.2
    with p.at(mv(0, 0, zr)): parede(p, 0, k, p.low, h, BP, [awning(.6, 1.3, 1.3, 1.1, vd), awning(2.3, 1.3, 1.3, 1.1, vd), dict(t='h', x=4.1, y=.25, w=1.1, h=2.7, d=.3), V_(6.1, .3, 3.1, 2.45, n=3, pf=2, cq=0xe2e4e3, ramo=2), dict(t='h', x=9.6, y=.05, w=1.5, h=3.2, d=.3)], suj=.4)
    def hollow(w, hh, c=0x4a4f4c):
        p.mat('liso', 0x1c1f1e); p.quad((0, 0, -.29), (w, 0, -.29), (w, hh, -.29), (0, hh, -.29)); p.mat('concreto', c); n, r = round(w / .26), round(hh / .26); [p.cx(w * i / n - .022, w * i / n + .022, 0, hh, -.27, -.12, 0, 'tcb') for i in range(n + 1)]; [p.cx(0, w, hh * i / r - .022, hh * i / r + .022, -.27, -.125, 0, 'ted') for i in range(r + 1)]
    with p.at(mv(4.1, .25, zr)): hollow(1.1, 2.7)
    with p.at(mv(9.6, .05, zr)): hollow(1.5, 3.2)
    g = np.random.default_rng(2)
    for i in range(15):
        x, y, r = float(g.uniform(6.35, 8.95)), float(g.uniform(.75, 2.3)), float(g.uniform(.09, .24)); p.mat('liso', (0x3f9a72, 0x6fb893, 0x2f7f86, 0x9fcfb4)[i % 4]); p.disc(x, y, zr - .19, r, 9, r * (.0 if i % 3 else .6))
    main_body(p, k, m, -D, 0, h, BP, [dict(t='j', x=4.2, y=2.15, w=.55, h=.75, n=1, cq=0x3f4446, fino=1), dict(t='j', x=5.75, y=2.15, w=.55, h=.75, n=1, cq=0x3f4446, fino=1), ], [P_(4.0, 1.8, 2.3, pc=0xd4dadb, n=2), J(1.2, 1.1, 1.8, 1.2, n=2, fino=1), J(8, 1.1, 1.8, 1.2, n=2, fino=1), *sides([J(q, 1.1, 1.6, 1.2, n=2, fino=1) for q in (12, 16)])], [], sides([J(q, 1.2, 1.6, 1.1, n=2, fino=1) for q in (2, 6)]), suj=.12)
    with p.lado('e', 0, L, -D, zr): parede(p, 0, D + zr, p.low, h, BP, [], suj=.5)
    with p.lado('f', 0, k, -D, 0): parede(p, 0, k, p.low, h, BP, [J(q, 1.2, 1.6, 1.1, n=2, fino=1) for q in (2, 7)], suj=.5)
    p.mat('reboco', 0x9aa4a8); p.cx(k, m, -1.2, .35, 0, .03, 0, 't'); fx(p, 0xeceeee, k + 7.6, k + 9.0, .15, 1.95, .0, .035, t='t'); fx(p, 0xb4bbbe, k + 8.29, k + 8.31, .17, 1.93, .035, .038, t='t'); fx(p, 0x55595b, k + 8.4, k + 8.75, 1.35, 1.6, .035, .06, t='t'); split(p, k + 2.6, 2.5, 0, far=1); split(p, k + 7.1, 2.5, 0, far=1)
    fa = 0xe4e8ea; p.mat('reboco', fa); p.cx(k - .02, m, 3.55, h + .35, -.2, .16, 0, ''); p.cx(0, k, 3.55, h + .35, zr - .2, zr + .16, 0, ''); [p.cx(x, x + .18, h, h + .35, -D, zr, 0, 'b') for x in (0,)]; p.cx(0, m, h, h + .3, -D, -D + .18, 0, 'b'); p.cx(m - .18, m, h, h + .35, -D, 0, 0, 'b')
    for x0, x1, zz in ((.18, 5.6, zr - .2), (5.6, k, zr - .2), (k, 16.4, -.2), (16.4, m - .18, -.2)):
        r = np.random.default_rng(int(x0 * 3 + 2)); n = 4; sobe = x0 in (.18, k); ya, yb = (h + .02, h + .28) if sobe else (h + .28, h + .02)
        for i in range(n): za, zb = zz - (D + zz - .18) * i / n, zz - (D + zz - .18) * (i + 1) / n; p.mat('fibro', (0x9b9a94, 0x8c8b86, 0xa8a59b, 0x7f7f7b)[int(r.integers(0, 4))]); p.quad((x0, ya, za), (x1, yb, za), (x1, yb, zb), (x0, ya, zb), [(0, -za), (x1 - x0, -za), (x1 - x0, -zb), (0, -zb)])
    p.mat('concreto', 0xa9adae); p.cx(4.4, k - .05, 2.95, 3.12, zr, .75, 0, 't'); p.mat('zinco', 0xb4b9bb); [p.tube([(x, .1, .6), (x, 2.95, .6)], .04, 6) for x in (4.7,)]; solid(p, 4.62, 4.78, .52, .68, -1, 2.9)
    z = zr + .17; fx(p, 0xeceeee, 4.7, 10.7, 3.2, 4.5, zr + .16, z + .08); fx(p, 0x23386f, 6.0, 9.4, 3.2, 4.5, z + .08, z + .1); texto(p, 'FARMÁCIA', 7.7, 3.92, .32, z + .1, 0xe9ecee, larg=2.5); texto(p, 'MUNICIPAL', 7.7, 3.42, .32, z + .1, 0xe9ecee, larg=2.7)
    for x, c1, c2 in ((5.35, 0x3f7a4a, 0xd8b23f), (10.05, 0x2f5a9a, 0xb8433a)): p.mat('liso', c1); p.disc(x, 3.88, z + .082, .36, 14); p.mat('liso', 0xe9ecee); p.disc(x, 3.88, z + .086, .25, 12); p.mat('liso', c2); p.quad((x - .13, 3.74, z + .09), (x + .13, 3.74, z + .09), (x + .13, 4.02, z + .09), (x - .13, 4.02, z + .09))
    p.mat('concreto', 0xb3b1aa); p.cx(5.4, 9.5, -.8, .28, zr, -.1, 0, 'tb'); q = [(1.9, -.02), (5.4, .28)]; p.quad((1.9, -.02, -.1), (5.4, .28, -.1), (5.4, .28, zr), (1.9, -.02, zr)); p.quad((1.9, -.7, -.1), (5.4, -.7, -.1), (5.4, .28, -.1), (1.9, -.02, -.1)); p.mat('liso', 0xe9eaea)
    for y in (.5, .92): p.tube([(1.9, y - .02, -.16), (5.4, y + .28, -.16), (9.4, y + .28, -.16)], .022, 5)
    [p.tube([(x, (x - 1.9) * .086 if x < 5.4 else .28, -.16), (x, .92 + ((x - 1.9) * .086 if x < 5.4 else .28), -.16)], .02, 5) for x in (1.95, 3.7, 5.4, 6.9)]; solid(p, 1.9, 7.0, -.2, -.1, -1, 1.2); solid(p, 5.4, 9.5, zr, -.1, -1, .28)
    p.mat('reboco', fa); p.cx(m, L, 3.75, 4.35, -11.5, -.6, 0, ''); [(p.cx(x, x + .3, -.8, 3.75, z_, z_ + .3, 0, 'bc'), solid(p, x, x + .3, z_, z_ + .3, -1, 3.8)) for x in (L - .55,) for z_ in (-1.1, -6.2, -11.3)]; texto(p, 'UNIDADE BÁSICA DE SAÚDE', 0, 0, .1, 0, 0) if 0 else None
    solid(p, k, m, -D, 0, -1, 4.6); solid(p, 0, k, -D, zr, -1, 4.6)
def setback_gas_station(p):
    L = p.L; ground_mat(p, 0, 22, -4.0, .2, 'concreto', 0xa7a196, .2, 3); ground_mat(p, 22, L, -14, -.1, 'concreto', 0x9f998e, .19, 3); parking(p, np.arange(2.2, 21.8, 2.75), -1.95, .1, 0xd9b23c, .222)
    a, b = L - 5.0, L - .5; t = np.linspace(0, math.pi / 2, 7); C = [(a, -3.2), (a, -.35)] + [(b - 2.4 + 2.4 * math.sin(q), -2.75 + 2.4 * math.cos(q)) for q in t] + [(b, -5.2), (a, -5.2), (a, -3.2)]; p.mat('concreto', 0xc9c3b4); p.handrail_run([(-.12, -.2), (0, -.2), (0, .42), (-.12, .42), (-.12, .1)], C, 0, 0); p.mat('grama', 0xffffff); P = [((a + b) / 2, .3, -2.6)] + [(x, .3, z) for x, z in C]; p._p(P, [(0, 1, 0)] * len(P), [(q[0], q[2]) for q in P], [(0, i, i + 1) for i in range(1, len(P) - 1)]); solid(p, a, b, -5.2, -.4, -1, .42)
    plan(p, 'arb', (a + b) / 2, -2.5, 1.7); plan(p, 'azaleia', a + .8, -4.4, .9); plan(p, 'azaleia', b - .9, -4.2, .9)
TJ, TJ2, GC = 0x9c5f4b, 0x8a5342, 0xd3d4d0
BG = 0xc6bfa8
def small_townhouse(p):
    L, D = p.L, p.D; mr = 0x4b3125; main_body(p, 0, L, -D, 0, 5.3, BG, [J(.35, 1.0, 1.25, 1.1, n=2, cq=0x8d8d88, fino=1, grade=0x6a5a4c), J(2.6, 1.0, 1.3, 1.1, n=2, cq=0x8d8d88, fino=1, grade=0x6a5a4c), closed(.4, 3.65, 1.2, 1.1, mr), closed(2.6, 3.65, 1.25, 1.1, mr)], sides([J(2, 3.7, 1.3, 1.1, n=2, fino=1), J(6, 3.7, 1.3, 1.1, n=2, fino=1)]), sides([J(4, 3.7, 1.3, 1.1, n=2, fino=1)]), sides([J(1.4, 3.7, 1.3, 1.1, n=2, fino=1)]), suj=.7); p.mat('reboco', 0xb3ab93); p.cx(0, L, 2.86, 2.98, 0, .04, 0, 't'); two_slopes(p, 0, L, -D, 0, 5.3, .7, .45, 0x97938b, 'fibro', BG, frente=0, edging=0x6e6458); p.mat('concreto', 0xb8b6ad); p.cx(.1, 1.4, 5.6, 7.0, -3.4, -2.1, 0, 'b'); p.cx(.0, 1.5, 7.0, 7.1, -3.5, -2.0, 0, ''); solid(p, 0, L, -D, 0, -1, 6)
def shelters(p):
    L, D = p.L, p.D; c = 0xb9b19a; k = 5.0; p.mat('concreto', 0x98938a); p.cx(0, L, -1.2, .03, -D, 0, 0, 'b'); p.mat('reboco', c); p.cx(0, L, -.8, 2.9, -D, -D + .15, 0, 'b'); [p.cx(x, x + .15, -.8, 2.8, -D + .15, z, 0, 'b') for x, z in ((0, -.2), (k, -1.6), (L - .15, -.2))]
    p.mat('madeira', 0x6a5a48); [p.cx(x, x + .15, -.8, 2.55, -.35, -.2, 0, 'bc') for x in (2.4, k, 7.6)]; p.cx(0, L, 2.5, 2.66, -.36, -.2, 0, '')
    telha(p, (-.2, 2.66, .35), (k + .1, 2.66, .35), (k + .1, 3.3, -D - .2), (-.2, 3.3, -D - .2), 0x8f8a80, 'fibro'); telha(p, (k + .1, 2.6, .9), (L + .3, 2.6, .9), (L + .3, 3.2, -D - .2), (k + .1, 3.2, -D - .2), 0xa7a094, 'fibro'); telha(p, (6.6, 3.25, -3.6), (L + .2, 3.25, -3.6), (L + .2, 3.9, -D - 1), (6.6, 3.9, -D - 1), 0x96705c); p.mat('reboco', c); p.quad((6.6, 2.9, -3.65), (L, 2.9, -3.65), (L, 3.3, -3.65), (6.6, 3.3, -3.65))
    with p.at(mv(k + .15, .03, -3.4)): parede(p, 0, L - k - .3, 0, 2.8, 0xc2baa4, [P_(2.9, .95, 2.1, pc=0x7a5236)], base=0)
    for q, cc, mm in (((.5, 1.5, 0, .8, -5.2, -4.4), 0x7a6a55, 'madeira'), ((1.7, 2.3, 0, .55, -5.3, -4.6), 0x9a8a70, 'madeira'), ((5.5, 6.9, .7, .78, -3.2, -2.5), 0x6f553c, 'madeira'), ((5.55, 5.63, 0, .7, -3.15, -3.05), 0x6f553c, 'madeira'), ((6.8, 6.88, 0, .7, -3.15, -3.05), 0x6f553c, 'madeira'), ((5.9, 6.4, .78, 1.05, -3.1, -2.7), 0x5b7f96, 'liso'), ((9.3, 9.36, .9, 2.4, -1.3, -.6), 0xc9763a, 'liso')): p.mat(mm, cc); p.cx(*q, 0, 'b')
    solid(p, 0, L, -D, -D + .15, -1, 3); solid(p, k, L, -3.6, -3.4, -1, 3); [solid(p, x, x + .15, -D, z, -1, 3) for x, z in ((0, -.2), (k, -1.6), (L - .15, -.2))]; [solid(p, x, x + .15, -.35, -.2, -1, 2.6) for x in (2.4, 7.6)]; solid(p, .5, 2.3, -5.3, -4.4, -1, .8); solid(p, 5.5, 6.9, -3.2, -2.5, -1, .8)
def bege(p):
    L, D = p.L, p.D; c = 0xcac3ad; m = 0x3f2b22; k = 10.6; t = 0xa07a64
    main_body(p, 0, k, -D, 0, 3.05, c, [closed(.8, .95, 2.0, 1.25, m), closed(4.0, .95, 2.0, 1.25, m), closed(7.2, .95, 2.2, 1.25, m)], [], [closed(1.4, .95, 1.8, 1.25, m), closed(5.4, .95, 1.8, 1.25, m)], sides([J(2, 1, 1.4, 1.1, n=2, fino=1), J(6, 1, 1.4, 1.1, n=2, fino=1)]), suj=1.1); p.mat('casca', 0xa99c86, 5); p.quad((0, -.6, .012), (k, -.6, .012), (k, .55, .012), (0, .55, .012))
    with p.lado('e', 0, k, -D, 0): p.quad((0, -.6, .012), (D, -.6, .012), (D, .5, .012), (0, .5, .012))
    two_slopes(p, 0, 5.2, -D, 0, 3.05, 1.45, .5, t, wall_of=c, frente=0); two_slopes(p, 5.3, k, -D, 0, 3.35, 1.65, .5, t, wall_of=c, frente=0); p.mat('reboco', c); p.cx(5.3, k, 3.0, 3.36, -D, 0, 0, 'b'); meter(p, 10.0, 1.2)
    with p.at(mv(k, 0, -2.6)): parede(p, 0, L - k, p.low, 3.0, 0xd2cbb2, [P_(.35, .95, 2.12, pc=0x5a3a2a), J(1.7, 1.0, 1.1, 1.1, n=2, cq=0x4b3125, fino=1)], suj=.5)
    p.mat('concreto', 0xa09a8c); p.cx(k, L, -1.2, .1, -2.6, .2, 0, 'tb'); p.mat('reboco', c); [p.cx(x, x + .2, -.5, 2.35, -.1, .1, 0, 'bc') for x in (L - .2,)]; telha(p, (k - .1, 2.3, .55), (L + .35, 2.3, .55), (L + .35, 3.2, -2.7), (k - .1, 3.2, -2.7), t); p.mat('madeira', 0x6a4a38); p.cx(k, L + .2, 2.2, 2.34, -.06, .06, 0, ''); solid(p, 0, k, -D, 0, -1, 3.4); solid(p, k, L, -D, -2.6, -1, 3.2); solid(p, L - .2, L, -.1, .1, -1, 2.4)
def corner_brick(p, x0, x1, c=TJ2, g=GC, h=.62): low_wall(p, x0, x1, h, c, 'tijolo', capa=0x9c8578); railing_(p, x0, x1, h + .04, h + .72, g, -.07, .3, 'h', 2.2); solid(p, x0, x1, -.2, 0, -1, h + .7)
def front_beige(p):
    L = p.L; r = 2.2; corner_brick(p, r, 19.4); t = np.linspace(-math.pi / 2, 0, 6)
    Q = [(r - r * math.cos(a), -r - r * math.sin(a)) for a in t]; Q = [(r - r * math.sin(u), -r + r * math.cos(u)) for u in np.linspace(math.pi / 2, 0, 6)]
    for (xa, za), (xb, zb) in zip(Q, Q[1:]):
        with p.at(mv(xa, 0, za, math.atan2(-(zb - za), xb - xa))): w = math.dist((xa, za), (xb, zb)); low_wall(p, 0, w, .62, TJ2, 'tijolo', capa=0x9c8578); railing_(p, 0, w, .66, 1.34, GC, -.07, .3, 'h', 2.2)
        solid(p, min(xa, xb), max(xa, xb) + .05, min(za, zb) - .1, max(za, zb), -1, 1.3)
    with p.lado('e', 0, L, -10.6, -r): corner_brick(p, 0, 10.6 - r)
    low_wall(p, 21.8, 26.0, .62, 0x9b9992, 'concreto'); low_wall(p, 26.0, L, .62, TJ, 'tijolo', capa=0x9c8578); railing_(p, 21.8, L, .66, 1.3, 0xb4b7b6, -.07, .3, 'h', 2.2); solid(p, 21.8, L, -.2, 0, -1, 1.3); p.mat('liso', 0xb4b7b6); [p.cx(x - .06, x + .06, -.4, 1.5, -.13, -.01, 0, 'b') for x in (19.45, 21.75)]
    with p.lado('d', 0, 19.5, -10, -.1): railing_(p, .1, 2.3, .1, 1.35, 0xa9adac, 0, .12, 'v', 2.2)
    solid(p, 19.4, 19.55, -2.6, -.2, -1, 1.3); ground_mat(p, .3, 19.3, -3.6 if 0 else -1.8, -.16, 'concreto', 0xa39c8d, .04, 3); ground_mat(p, 19.4, L, -7.6, 0, 'concreto', 0x9a9283, .04, 3); ground_mat(p, .3, 11.4, -1.5, -.3, 'grama', 0xe6e8cc, .06, 3)
    plan(p, 'extremosa', 26.9, -1.7, 1.25, 1); plan(p, 'azaleia', 3.4, -1.0, .9); plan(p, 'vasorafis', 12.6, -1.3, 1.1); plan(p, 'vasocapim', 14.8, -1.2, 1.1); plan(p, 'azaleia', 17.4, -1.2, 1.0); plan(p, 'hortensia', 24.0, -1.0, .9); [plan(p, 'tufo', .4 + i * .9, .25, 1.2) for i in range(5)]
def cane_field(p):
    L = p.L; ground_mat(p, 0, L, -15.8, -.16, 'grama', 0xc9c79a, .05, 4); h = 1.5
    def muro(a, b, skip_list):
        low_wall(p, a, b, h, 0x4a4642, 'concreto', capa=0x57534e, passo=2.6); g = np.random.default_rng(skip_list); x = a + .4
        while x < b - .7:
            w = min(float(g.uniform(.35, 1.7)), b - x - .1); k = float(g.uniform(.12, .42)); yc = float(g.choice([.05, .3, .75, h - .2, h - .05])); N = 21; t = np.arange(N) * 2 * math.pi / N; R_ = g.uniform(.62, 1.15, N); X = x + w / 2 + w / 2 * np.cos(t) * R_; Y = np.clip(yc + k * np.sin(t) * R_, -.03, h - .01)
            for M_, e, c_, m_ in ((1.0, .012, 0x6e675f, 'concreto'), (.93, .018, (0xb09080, 0xa08272)[int(g.integers(0, 2))], 'tijolo')):
                q = [(x + w / 2, float(np.clip(yc, .05, h - .06)))] + [(float(x + w / 2 + (u - x - w / 2) * M_), float(yc + (v - yc) * M_)) for u, v in zip(X, Y)]; p.mat(m_, c_); p._p([(u, v, e) for u, v in q], [(0, 0, 1)] * (N + 1), q, [(0, r_ + 1, (r_ + 1) % N + 1) for r_ in range(N)])
            x += w * float(g.uniform(.7, 1.1)) + float(g.uniform(0, .45))
        solid(p, a, b, -.18, 0, -1, h)
    muro(0, L, 3)
    with p.lado('d', 0, L, -16, -.02): muro(0, 15.9, 8)
    r = np.random.default_rng(17)
    def cane(v):
        def f():
            q = np.random.default_rng(70 + v)
            for t in range(3):
                bx, bz, H = float(q.uniform(-.45, .45)), float(q.uniform(-.4, .4)), float(q.uniform(1.7, 2.4)); p.mat('liso', 0x8f8d55); dx = float(q.uniform(-.25, .25)); p.tube([(bx, -.1, bz), (bx + dx, H, bz)], .022, 3)
                for k in range(4):
                    a = k * 2.4 + t * 1.3; y = H * (.42 + .15 * k); l = float(q.uniform(.7, 1.1)); c, s = math.cos(a), math.sin(a); x = bx + dx * y / H; C = [(x, y, bz), (x + c * l * .5, y + .5, bz + s * l * .5), (x + c * l, y + .22, bz + s * l)]; W_ = [.014, .026, .003]; Q = np.array([[(X - s * w, Y, Z + c * w), (X + s * w, Y, Z - c * w)] for (X, Y, Z), w in zip(C, W_)]).reshape(-1, 3); T_ = [(0, 1, 3), (0, 3, 2), (2, 3, 5), (2, 5, 4)]; p.mat('grama', (0xe6f5b4, 0xcbe09a, 0xf2ecb0)[(k + t) % 3]); N_ = [nz([c * .25, 1, s * .25])] * 6; U_ = [(0, 0), (.06, 0), (0, .5), (.06, .5), (0, 1), (.06, 1)]; p._p(Q, N_, U_, T_); p._p(Q + np.array(N_[0]) * .018, N_, U_, [(a_, c_, b_) for a_, b_, c_ in T_])
        return f
    for j in range(4):
        for i in range(9): v = (i + j) % 3; M = mv(0, 0, 0, float(r.uniform(0, 6.3))); M[:3, :3] *= float(r.uniform(1.12, 1.38)); p.piece(('cana', v), .8 + (L - 1.6) * (i + .5 + float(r.uniform(-.25, .25))) / 9, 0, -.95 - j * 1.25 - float(r.uniform(0, .4)), cane(v), M)
    plan(p, 'pin', 6.2, -8.6, .85, 1)
    for t, x, z, s, q in (('mata2', 10.6, -10.5, .75, 1), ('ligustro', 11.4, -7.8, .95, 1), ('bana', 2.2, -9.8, 1.0, 0), ('mata2', 2.8, -13.6, .7, 1), ('platano', 10.8, -14.0, .8, 1), ('touceira', 1.0, -7.8, 1.6, 0), ('touceira', 4.2, -7.6, 1.7, 0), ('touceira', 8.6, -7.6, 1.6, 0), ('touceira', 12.2, -4.6, 1.8, 0)): plan(p, t, x, z, s, q)
def chumbo(p):
    L, D = p.L, p.D; c = 0xdedfde; m = 0xe8e8e5; t = 0x66564f; legs(p, L, D, .12); y = .12
    with p.at(mv(0, y, 0)):
        main_body(p, 0, L, -D, 0, 3.05, c, [J(.9, .95, 2.3, 1.3, n=3, cq=m, fino=1), dict(t='o', x=4.3, y=.02, w=4.6, h=2.6, d=1.8, fc=c, piso=0x9b8f80, vs=[J(5.5, .03, 2.2, 2.3, n=2, cq=m, fino=1, ps=0)]), J(9.9, .03, 1.7, 2.3, n=2, cq=m, fino=1, ps=0)], sides([J(q, 1, 1.4, 1.1, n=2, cq=m, fino=1) for q in (3, 8, 12)]), sides([J(q, 1, 1.4, 1.1, n=2, cq=m, fino=1) for q in (3, 8, 12)]), sides([J(q, 1, 1.4, 1.1, n=2, cq=m, fino=1) for q in (2, 8)]), y0=0, suj=.35); p.mat('reboco', 0xeceae6); p.cx(8.62, 8.86, 0, 2.6, -.26, -.02, 0, 'bc'); four_slopes(p, 0, L, -D, 0, 3.1, 2.3, .75, t, forro=0xe6e4de); four_slopes(p, .6, 8.8, -6.4, .5, 3.14, 1.55, .5, t, calhas=0); p.mat('reboco', c); p.cx(.6, 8.8, 2.75, 3.12, 0, .5, 0, 'b'); p.mat('tijolo', 0x8a6a58); p.cx(9.4, 10.1, 3.9, 5.5, -6.2, -5.5, 0, 'b'); p.mat('concreto', 0x55524e); p.cx(9.3, 10.2, 5.5, 5.62, -6.3, -5.4, 0, '')
    solid(p, 0, L, -D, -1.8, -1, 3.4); solid(p, 0, 4.3, -1.8, 0, -1, 3.4); solid(p, 8.9, L, -1.8, 0, -1, 3.4)
def front_lead(p):
    L = p.L; a, b, c_ = 11.6, 14.0, 17.8; low_wall(p, 0, a, .32, ES, capa=0x3b3e42); X = np.linspace(0, a, 4)
    for x in X: p.mat('reboco', ES); p.cx(x - .13, x + .13, -.5, 1.9, -.26, .02, 0, 'b')
    for u, v in zip(X, X[1:]): railing_(p, u + .15, v - .15, .4, 1.8, 0xe9e9e6, -.1, .15, 'v', 3.4, .02)
    p.mat('reboco', ES); [p.cx(x - .15, x + .15, -.5, 2.4, -.5, .02, 0, 'bc') for x in (a + .1, b, c_)]; p.mat('concreto', 0x3a3d40); p.cx(a - .3, c_ + .4, 2.4, 2.6, -.95, .3, 0, ''); gate_(p, a + .27, b - .17, 2.15, 0xe9e9e6, 1, -.2, .1)
    with p.at(mv(b + .17, .06, -.2)): p.mat('enrolar', 0xdfe0dd, 1, c_ - b - .34, 2.2); p.quad((0, 0, 0), (c_ - b - .34, 0, 0), (c_ - b - .34, 2.25, 0), (0, 2.25, 0)); p.quad((c_ - b - .34, 0, -.03), (0, 0, -.03), (0, 2.25, -.03), (c_ - b - .34, 2.25, -.03)); p.mat('liso', 0xe9e9e6); [p.cx(0, c_ - b - .34, y, y + .06, -.035, .03, 0, 'ed') for y in (0, .72, 1.45, 2.19)]
    solid(p, 0, c_ + .15, -.26, 0, -1, 1.9); ground_mat(p, 0, a, -3.9, -.2, 'grama', 0xf2f6e0, .05, 3); ground_mat(p, a, c_ - .1, -27 if 0 else -20, 0, 'concreto', 0xb3aa9b, .045, 4); ground_mat(p, 5.4, 8.0, -3.9, -1.4, 'ladrilho', 0xb8ae9f, .07, 3)
    for t, x, z, s, q in (('palm', 3.0, -2.6, .34, 1), ('samambaia', 6.6, -1.4, 1.9, 0), ('samambaia', 8.7, -2.2, 2.1, 0), ('vasocapim', 7.7, -3.6, 1.0, 0), ('azaleia', 9.9, -1.6, 1.0, 0), ('samambaia', 1.2, -1.5, 1.7, 0), ('buxinho', 10.6, -2.6, 1.6, 0), ('buxinho', 4.6, -2.8, 1.4, 0)): plan(p, t, x, z, s, q)
P = R.put
P('esquina e0', 'e', -4.6, 4.4, 13.0, 18, corner_e0); P('muro e0', 'e', -4.6, 5.0, 7.2, 6, wall_e0, cola=1); P('rfcc', 'e', 7.3, 22.3, 12.1, 19.5, rfcc); P('patio rfcc', 'e', 5.2, 23.0, 7.1, 5, yard_rfcc, cola=1)
P('casa branca', 'e', 25.0, 39.0, 15.0, 15.5, house_white); P('frente branca', 'e', 23.9, 53.1, 7.2, 26, front_white, cola=1); P('fundos cinza', 'e', 47.2, 53.6, 33.4, 7, backs_gray); P('fundos branca', 'e', 39.6, 46.4, 34.0, 6, backs_white)
P('rosada', 'e', 57.4, 66.6, 12.2, 17, pink_f); P('frente rosada', 'e', 53.2, 67.4, 7.2, 5, front_pink, cola=1); P('jardim palmeiras', 'e', 67.6, 84.0, 7.2, 30, garden_palms, cola=1); P('escondida', 'e', 72.6, 80.0, 28.0, 7, hidden)
P('creme', 'e', 84.6, 95.4, 13.2, 14, creme); P('frente creme', 'e', 84.1, 98.4, 7.2, 5, front_cream, cola=1); P('horta', 'e', 98.4, 115.2, 7.2, 24, vegetable_garden, cola=1); P('muro pedra', 'e', 84.1, 115.2, 7.2, 1, wall_stone, cola=1); P('fundo branco', 'e', 99.0, 105.4, 25.4, 6.5, back_white)
P('tabuas', 'e', 116.6, 125.4, 9.5, 10.6, planks); P('garagem fundo', 'e', 116.6, 133.0, 21.6, 5, garage_back); P('sebe casa', 'e', 115.2, 126.2, 7.35, 2, hedge_house, cola=1); P('quintal', 'e', 125.7, 148.6, 7.2, 22, backyard, cola=1)
P('pilares', 'e', 149.4, 162.4, 11.4, 10, pillars); P('frente pilares', 'e', 148.8, 163.0, 7.2, 4, front_pillars, cola=1); P('beira', 'e', 118, 148, 5.0, 2, edging, cola=1)
P('posto', 'd', 10.6, 38.2, 9.3, 22, gas_station); P('recuo posto', 'd', 7.2, 38.4, 7.1, 14, setback_gas_station, cola=1)
P('sobradinho', 'd', 49.7, 54.0, 11.6, 9, small_townhouse); P('telheiros', 'd', 38.8, 49.6, 12.6, 6, shelters); P('bege', 'd', 54.0, 67.4, 9.0, 9.4, bege); P('frente bege', 'd', 38.6, 67.9, 7.15, 10.6, front_beige, cola=1); P('fundos a', 'd', 49.0, 62.6, 21.6, 10.8, backsA); P('fundos b', 'd', 55.6, 64.4, 34.6, 10, backsB)
R.obras.append(dict(nome='muro becker', b=[round(float(v), 3) for v in R.A + R.d * 67.7 - R.n * 17.75], a=[round(float(v), 3) for v in R.A + R.d * 66.6 - R.n * 33.4], L=15.69, D=4, fn=wall_becker, cola=1))
P('canavial', 'd', 82.8, 95.9, 7.1, 16, cane_field, cola=1); P('fundos c', 'd', 84.4, 96.0, 23.6, 14, backsC); P('chumbo', 'd', 100.8, 113.2, 12.0, 14.6, chumbo); P('frente chumbo', 'd', 96.0, 113.8, 7.1, 20, front_lead, cola=1); P('entrada b', 'd', 113.9, 116.4, 7.1, 22, entranceA, cola=1)
P('azul', 'd', 116.6, 127.4, 9.6, 12, azul); P('frente b', 'd', 116.5, 128.7, 7.0, 3, frontB, cola=1); P('branca', 'd', 130.2, 141.2, 9.9, 14.5, white); P('frente c', 'd', 128.7, 144.0, 7.0, 3, frontC, cola=1)
R.obras.append(dict(nome='divisa', a=[round(float(v), 3) for v in R.A + R.d * 128.75 - R.n * 7.3], b=[round(float(v), 3) for v in R.A + R.d * 128.75 - R.n * 21], L=13.7, D=1, fn=boundary, cola=1))
P('lateral', 'd', 141.4, 144.0, 9.8, 15, lateral, cola=1)
WORKS = R.obras
