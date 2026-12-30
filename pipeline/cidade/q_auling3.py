from lightweight import *
from q_auling import jv, foliage, spear, main_body, P_, legs
from q_hobold import grooves, pole, closed, aberta, dracaena_, cica, telha, esc
R = Street((-314, -214), (-453, -328))
REMOVED = [[-357.1, -226.9], [-383.0, -246.9], [-375.1, -237.8], [-398.7, -246.7], [-401.0, -261.9], [-450.4, -306.4], [-445.6, -291.2], [-435.6, -286.3], [-429.5, -275.1], [-344.4, -214.8]]
GB, TB, BG, VB = 0xe6e6e2, 'liso', 0xc4a48c, 0xe4e2da
def oitao(p, x0, x1, xm, z0, z1, y, h, cor, c, b=.5, bf=.6, edging=0x4a3426, y1=None):
    y1 = y if y1 is None else y1; a, d = (h / (xm - x0)), (y + h - y1) / (x1 - xm); Z0, Z1 = z0 - b, z1 + bf; X0, X1 = x0 - b, x1 + b; Y0, Y1 = y - a * b, y1 - d * b; T = y + h
    for r in (((X0, Y0, Z0), (X0, Y0, Z1), (xm, T, Z1), (xm, T, Z0)), ((X1, Y1, Z1), (X1, Y1, Z0), (xm, T, Z0), (xm, T, Z1))):
        telha(p, *r, cor); p.mat('madeira', edging); g = np.array([0, -.13, 0]); q, s, t, u = (np.array(v) for v in r); p.quad(s + g, q + g, u + g, t + g); [p.quad(i + g, j + g, j, i) for i, j in ((q, s), (s, t), (u, q))]
    houses.ridge(p, (xm, T, Z0), (xm, T, Z1), cor); p.mat('reboco', c, 7, x1 - x0, T)
    for z, s in ((z1, 1), (z0, -1)): P = [(x0, min(y, y1), z), (x1, min(y, y1), z), (x1, y1, z), (xm, T - .05, z), (x0, y, z)]; F = [(0, 1, 2), (0, 2, 3), (0, 3, 4)]; p._p(P, [(0, 0, s)] * 5, [q[:2] for q in P], F if s > 0 else [(i, k, j) for i, j, k in F])
def gable_end(p, x0, x1, xm, y, h, c, z=.02, passo=.22):
    h -= .1; p.mat(TB, c); p._p([(x0, y, z), (x1, y, z), (xm, y + h, z)], [(0, 0, 1)] * 3, [(x0, y), (x1, y), (xm, y + h)], [(0, 1, 2)]); p.cx(x0, x1, y - .07, y + .07, 0, z + .03, 0, 't'); p.mat(TB, esc(c, .7))
    for x in np.arange(x0 + .3, x1 - .2, passo): t = h * ((x - x0) / (xm - x0) if x < xm else (x1 - x) / (x1 - xm)); p.quad((x - .011, y, z + .006), (x + .011, y, z + .006), (x + .011, y + t, z + .006), (x - .011, y + t, z + .006))
def frente(p, x0, x1, hm, cm, h, cg=GB, mt='reboco', passo=.14, capa=None, grd=spear):
    low_wall(p, x0, x1, hm, cm, mt, capa=capa, passo=2.6); grd(p, x0, x1, hm + .06, h, cg, -.08, passo); solid(p, x0, x1, -.2, .02, -1, h)
def smooth_(p, x0, x1, y0, y1, c, z=0, passo=.14): railing_(p, x0, x1, y0, y1, c, z, passo, 'v', 2.4)
def handrail_run_(p, x0, x1, h, c=GB, z=-.14): gate_(p, x0, x1, h, c, 1, z, .15); solid(p, x0, x1, z - .05, z + .05, -1, h)
def boundary(p, x, z0, z1, h, c, mt='reboco'):
    with p.at(mv(x, 0, z0, -math.pi / 2)): low_wall(p, 0, z1 - z0, h, c, mt, e=.14, z=.07, passo=3); solid(p, 0, z1 - z0, -.07, .07, -1, h)
def chair(p, x, y, z, c, r=0):
    def f(): p.mat(TB, c); p.cx(-.24, .24, .36, .42, -.24, .24); p.cx(-.24, .24, .42, .9, -.26, -.2); [p.cx(a - .025, a + .025, 0, .6, b - .025, b + .025, 0, 'b') for a in (-.24, .24) for b in (-.22, .22)]; [p.cx(a - .03, a + .03, .58, .62, -.24, .26) for a in (-.24, .24)]
    p.piece(('cade', c), x, y, z, f, mv(0, 0, 0, r))
def flowers(p, x0, x1, z, skip_list, c=(0xb32a30, 0xc84a40), n=60): g = np.random.default_rng(skip_list); foliage(p, [(float(g.uniform(x0, x1)), .32, z + float(g.uniform(-.25, .25)), .3) for _ in range(max(3, round((x1 - x0) * 1.6)))], n, skip_list, c, (.045, .08))
def seedlings(p, L, so=0): [plan(p, t, x, z, s, so) for t, x, z, s in L]
def pillar(p, x0, x1, z0, z1, y, c, y0=-.5, mt='reboco'): p.mat(mt, c); p.cx(x0, x1, y0, y, z0, z1, 0, 'b'); solid(p, x0, x1, z0, z1, -1, y)
def stones(p, x0, x1, h, z, c=(0x9c8a6d, 0xa89a82, 0x8a8278, 0xb0a084, 0x7f7565, 0x958a78)):
    n = max(1, round((x1 - x0) / 2.6)); W = (x1 - x0) / n
    def f(v):
        def g():
            r = np.random.default_rng(v + 4); p.mat('concreto', 0x6a5f50); p.quad((0, -.5, 0), (W, -.5, 0), (W, h, 0), (0, h, 0)); nx, ny = 6, 3; G = np.array([[(W * i / nx + (r.uniform(-.12, .12) if 0 < i < nx else 0), h * j / ny + (r.uniform(-.08, .08) if 0 < j < ny else 0)) for j in range(ny + 1)] for i in range(nx + 1)])
            for i in range(nx):
                for j in range(ny): q = np.array([G[i, j], G[i + 1, j], G[i + 1, j + 1], G[i, j + 1]]); m = q.mean(0); a = m + (q - m) * .985; b = m + (q - m) * .84; d = float(r.uniform(.025, .05)); p.mat('granito', c[int(r.integers(0, 6))], float(r.integers(0, 90))); p.quad(*((u, w, d) for u, w in b)); [p.quad((*a[k], .004), (*a[(k + 1) % 4], .004), (*b[(k + 1) % 4], d), (*b[k], d)) for k in range(4)]
        return g
    for i in range(n): p.piece(('pdr', round(W, 2), h, i % 3), x0 + i * W, 0, z, f(i % 3))
    p.mat('concreto', 0x8d8474); [p.cx(x0 + i * W, x0 + (i + 1) * W, -.5, h + .04, z - .2, z - .004, 0, 'bf') for i in range(n)]
def house_e2(p):
    L, D = p.L, p.D; c = 0xecebe8; y = .12; legs(p, L, D, y, 0xb4afa4, .15)
    with p.at(mv(0, y, 0)):
        main_body(p, 0, L, -D, 0, 2.95, c, [dict(t='o', x=.9, y=.02, w=5.3, h=2.45, d=1.9, fc=c, piso=0xa3806c, vs=[J(.5, .95, 1.5, 1.15, n=2, cq=VB, fino=1), P_(3.0, .95, 2.12, pc=0xe2e0d8)]), *jv(8.0, .95, 2.2, 1.2, VB)], [J(k, 1, 1.4, 1.1, n=2) for k in (3, 8)], [J(k, 1, 1.4, 1.1, n=2) for k in (4, 9)], [J(3, 1, 1.4, 1.1, n=2), J(8, 1, 1.4, 1.1, n=2)], y0=0, suj=.35)
        four_slopes(p, 0, L, -D, 0, 3.0, 2.0, .75, BG, forro=0xeceae3); x, w, z = 6.3, 2.5, -5.2
        main_body(p, x, x + w, z - w, z, 5.75, c, [J(.3 + k * .68, 4.95, .5, .5, n=1, cq=0x8a8d8e, fino=1, ps=0) for k in range(3)], (), (), (), y0=3.0, suj=.2); four_slopes(p, x, x + w, z - w, z, 5.78, .85, .4, BG, forro=0xeceae3, calhas=0)
        chair(p, 2.0, .02, -1.2, 0x3a322c, .2); chair(p, 3.1, .02, -1.3, 0x3a322c, -.2); pillar(p, 3.45, 3.65, -.22, -.02, 2.47, c, 0)
    plan(p, 'vasoflor', 6.8, .45, .9); solid(p, 0, L, -D, -1.9, -1, 3.2); solid(p, 0, .9, -1.9, 0, -1, 3.2); solid(p, 6.2, L, -1.9, 0, -1, 3.2)
def front_e2(p):
    L = p.L; a = 4.3; handrail_run_(p, .1, a - .1, 1.6); [pillar(p, x - .11, x + .11, -.24, .02, 1.72, 0xe9e8e4) for x in (.0, a, L)]; frente(p, a + .11, L - .11, .4, 0xe7e5e0, 1.6)
    ground_mat(p, .1, a, -13, 0, 'concreto', 0xb0aaa0, .04, 3); ground_mat(p, a, L, -4.3, -.2, 'grama', 0xffffff, .05, 3); ground_mat(p, 7.0, 8.4, -4.3, -.1, 'ladrilho', 0xb7aa9a, .07, 3); flowers(p, 5.0, 6.8, -.8, 3); flowers(p, 9, 13, -.8, 4)
    seedlings(p, (('azaleia', 5.2, -1.2, 1.0), ('buxinho', 9.4, -1.2, 1.3), ('azaleia', 11.2, -1.4, 1.1), ('hortensia', 13, -1.3, 1.0), ('vasoflor', 14.6, -3.4, .9), ('samambaia', 17.6, -2.2, 1.2))); plan(p, 'palm', 16.4, -2.0, .42, 1); boundary(p, L - .1, -16, -.3, 1.5, 0xdcdad3)
def garage2(p):
    L, D = p.L, p.D; c = 0xe8e7e3; main_body(p, 0, L, -D, 0, 2.7, c, [R_(.4, L - .8, 2.3, pc=0xe4e4e0)]); four_slopes(p, 0, L, -D, 0, 2.75, .9, .4, BG, calhas=0); solid(p, 0, L, -D, 0, -1, 2.8)
def outbuilding(cor, c, h=2.7, front_=0):
    def f(p): L, D = p.L, p.D; main_body(p, 0, L, -D, 0, h, c, [J(.8, 1, 1.4, 1.1, n=2), P_(L / 2 - .2, .9, 2.1, pc=0x6b4a38), J(L - 2.2, 1, 1.4, 1.1, n=2)] if L > 6.4 else [P_(.6, .9, 2.1, pc=0x6b4a38), J(L - 2.0, 1, 1.4, 1.1, n=2)]); two_slopes(p, 0, L, -D, 0, h, 1.3, .5, cor, wall_of=c, frente=front_); solid(p, 0, L, -D, 0, -1, h)
    return f
def house_e3(p):
    L, D = p.L, p.D; c = 0xe9e7e1; y = .1; k = 3.5; legs(p, L, D, y, 0xaaa498, .12)
    with p.at(mv(0, y, 0)):
        main_body(p, 0, L, -D, 0, 2.8, c, [dict(t='o', x=.25, y=.02, w=k - .25, h=2.4, d=2.2, fc=c, piso=0x9b7663, vs=[P_(1.0, .95, 2.12, pc=0x8f7156)])], [J(4, 1, 1.4, 1.1, n=2), J(9, 1, 1.4, 1.1, n=2)], [J(5, 1, 1.4, 1.1, n=2), J(10, 1, 1.4, 1.1, n=2)], [J(4, 1, 1.4, 1.1, n=2)], y0=0, suj=.4)
        closed(p, 4.3, .9, 1.7, 1.2, VB, .01); closed(p, 7.6, .9, 1.7, 1.2, VB, .01); [pieces.sill(p, x, x + 1.7, .84, 0, 0, 0xcfcbc2) for x in (4.3, 7.6)]; four_slopes(p, 0, L, -D, 0, 2.85, 1.45, .7, 0xbca08a, forro=0xe8e5dc)
    solid(p, 0, L, -D, -2.2, -1, 3); solid(p, k, L, -2.2, 0, -1, 3)
def front_e3(p):
    L = p.L; frente(p, .1, 3.0, .45, 0xc9bba2, 1.45); handrail_run_(p, 3.05, 6.0, 1.45); frente(p, 6.05, L, .45, 0xc9bba2, 1.45); ground_mat(p, 0, L, -3.0, -.2, 'grama', 0xf4f6e2, .05, 3); ground_mat(p, 3.0, 6.0, -5, -.05, 'concreto', 0xaea697, .07, 3)
    dracaena_(p, 1.0, -1.3, 3.2, 3, 0x6f8a3e); dracaena_(p, 1.4, -1.7, 2.6, 4, 0x63803a); dracaena_(p, .7, -1.9, 3.6, 5, 0x789246); seedlings(p, (('azaleia', 7.4, -1.1, 1.0), ('buxinho', 9.4, -1.1, 1.2), ('hortrosa', 11.4, -1.2, 1.0), ('samambaia', 2.2, -1.2, 1.1)))
def house_e4f(p):
    L, D = p.L, p.D; c = 0xe8e6e1; main_body(p, 0, L, -D, 0, 2.8, c, [J(.7, .95, 1.6, 1.15, n=2, cq=VB, fino=1), dict(t='o', x=3.0, y=.02, w=4.6, h=2.4, d=1.5, fc=c, piso=0x9f7a67, vs=[V_(1.2, .04, 1.9, 2.15, n=2, cq=GB, pf=1)])], [J(3, 1, 1.4, 1.1, n=2)], [J(3, 1, 1.4, 1.1, n=2)], suj=.5); two_slopes(p, 0, L, -D, 0, 2.8, 1.5, .6, 0x8a6a58, wall_of=c, frente=0); solid(p, 0, L, -D, -1.5, -1, 3); solid(p, 0, 3, -1.5, 0, -1, 3); solid(p, 7.6, L, -1.5, 0, -1, 3)
def pink_f(p):
    L, D = p.L, p.D; c = 0xe6d3d6; y = .12; xm = 4.2; legs(p, L, D, y, 0xb0a69c, .15)
    with p.at(mv(0, y, 0)):
        main_body(p, 0, L, -D, 0, 2.8, c, [dict(t='o', x=.25, y=.02, w=3.3, h=2.4, d=1.5, fc=c, piso=0xa07a68, vs=[P_(1.1, 1.0, 2.12, pc=0xe4e2da)]), *jv(4.6, .95, 1.9, 1.15, VB), J(7.5, .95, 1.4, 1.15, n=2, cq=VB, fino=1)], [J(4, 1, 1.4, 1.1, n=2), J(10, 1, 1.4, 1.1, n=2)], [J(5, 1, 1.4, 1.1, n=2), J(11, 1, 1.4, 1.1, n=2)], [J(4, 1, 1.4, 1.1, n=2)], y0=0, suj=.35); oitao(p, 0, L, xm, -D, 0, 2.8, 2.0, 0x9a6e55, c, .55, .6, 0xdedbd2); gable_end(p, 0, L, xm, 2.82, 1.95, 0xe9e8e4)
    solid(p, 0, L, -D, -1.5, -1, 3.2); solid(p, 3.55, L, -1.5, 0, -1, 3.2)
def front_e4(p):
    L = p.L; handrail_run_(p, 1.0, 5.0, 1.55); [pillar(p, x - .12, x + .12, -.24, .02, 1.65, 0xc8bca4) for x in (.88, 5.12)]
    for a, b in ((0, .76), (5.24, 12.4), (13.7, L)): low_wall(p, a, b, .5, 0xbfae90, 'blocos') if b - a > 1 else low_wall(p, a, b, .5, 0xbfae90, 'concreto'); spear(p, a, b, .56, 1.45, GB, -.1, .15); solid(p, a, b, -.2, .02, -1, 1.45)
    gate_(p, 12.4, 13.7, 1.4, GB, 1, -.1, .13); solid(p, 12.4, 13.7, -.15, -.05, -1, 1.4); ground_mat(p, .1, 10.2, -17.5, -.05, 'casca', 0xb4aa98, .05, 3, 2); ground_mat(p, 10.2, L, -4.0, -.2, 'grama', 0xffffff, .06, 3); ground_mat(p, 12.4, 13.7, -4, 0, 'ladrilho', 0xb7a99a, .08, 3)
    seedlings(p, (('ligustro', 11.4, -2.2, 1.05), ('ligustro', 16.4, -2.1, 1.1), ('palm', 9.4, -2.6, .38), ('ligustro', .9, -15.0, .8)), 1); seedlings(p, (('azaleia', 6.4, -1.0, 1.0), ('samambaia', 8.2, -1.2, 1.3), ('azaleia', 18.8, -1.1, 1.0), ('hortensia', 14.6, -1.0, .9), ('buxinho', 7.4, -1.2, 1.1)))
def house_e5(p):
    L, D = p.L, p.D; c = 0xead9d6; y = .12; xm = 7.6; pn = 0x574539; legs(p, L, D, y, 0xb0a69c, .12)
    with p.at(mv(0, y, 0)):
        main_body(p, 0, L, -D, 0, 2.75, c, [dict(t='o', x=.25, y=.02, w=3.7, h=2.4, d=5.5, fc=c, piso=0xa8a094, vs=[P_(1.3, .95, 2.1, pc=pn)]), J(5.35, .9, 1.7, 1.25, n=2, cq=GB, fino=1), J(8.75, .9, 1.7, 1.25, n=2, cq=GB, fino=1)], [J(4, 1, 1.4, 1.1, n=2), J(10, 1, 1.4, 1.1, n=2)], [J(8, 1, 1.4, 1.1, n=2)], [J(4, 1, 1.4, 1.1, n=2), J(8, 1, 1.4, 1.1, n=2)], y0=0, suj=.35)
        for a, b in ((4.45, 5.3), (7.1, 8.7), (10.5, 11.3)): fx(p, pn, a, b, .9, 2.15, 0, .05, t='t'); p.mat(TB, esc(pn, .6)); [p.quad((x - .01, .9, .053), (x + .01, .9, .053), (x + .01, 2.15, .053), (x - .01, 2.15, .053)) for x in np.arange(a + .2, b - .1, .2)]
        r = np.random.default_rng(3); p.mat('granito', 0x4a433e); p.cx(L - 1.35, L + .05, -.1, 2.75, -.3, .06, 0, 'tb')
        def splinter():
            for j in range(6):
                x = 0
                while x < 1.3: e = min(1.36 - x, float(r.uniform(.25, .5))); p.mat('granito', (0x5d544c, 0x453d38, 0x6b6158)[int(r.integers(0, 3))], float(r.integers(0, 40))); p.cx(x + .01, x + e - .01, j * .22 + .01, j * .22 + .21, 0, float(r.uniform(.02, .05)), 0, 'tb'); x += e
        [p.piece(('lsc',), L - 1.33, .03 + 1.33 * i, .06, splinter) for i in range(2)]
        oitao(p, 0, L, xm, -D, 0, 2.75, 2.15, 0xb87048, c, .55, .8, 0x5a3a28)
        fx(p, 0x5a3a28, xm - .3, xm + .3, 3.75, 4.15, 0, .03, t='t')
    solid(p, 0, L, -D, -5.5, -1, 3.1); solid(p, 3.95, L, -5.5, 0, -1, 3.1); solid(p, 0, .25, -5.5, 0, -1, 3.1)
def front_e5(p):
    L = p.L; frente(p, 4.7, L, .6, 0xc9a99c, 1.4, mt='blocos', grd=smooth_); handrail_run_(p, .2, 4.6, 1.4); [pillar(p, x - .12, x + .12, -.24, .02, 1.5, 0xc9a99c, mt='concreto') for x in (.1, 4.65)]; ground_mat(p, .2, 4.7, -8, 0, 'concreto', 0xb3aaa0, .04, 3); ground_mat(p, 4.7, L, -2.6, -.2, 'grama', 0xffffff, .05, 3)
    for i, (x, z, h) in enumerate(((7.0, -1.3, 2.0), (7.4, -1.6, 1.6), (12.2, -1.3, 2.1), (12.7, -1.5, 1.6))): dracaena_(p, x, z, h, i + 1, 0x8a3036)
    seedlings(p, (('azaleia', 5.8, -1.1, .9), ('hortensia', 9.6, -1.2, 1.0), ('buxinho', 10.8, -1.1, 1.1), ('azaleia', 14.2, -1.2, 1.1))); boundary(p, L - .02, -16, -.3, 1.7, 0xd9c6c0)
def sack_store(p):
    L, D = p.L, p.D; c = 0xe6d6d4; H = 5.3; main_body(p, 0, L, -D, 0, H, c, [R_(L / 2 - 2, 4, 4.0, pc=0x9a9da0)], (), (), (), suj=.6); q = 1.75
    p.mat('reboco', c, 7, L, 8); p._p([(-.1, H, .04), (L + .1, H, .04), (L / 2, H + q + .35, .04), (-.1, H + .3, .04), (L + .1, H + .3, .04)], [(0, 0, 1)] * 5, [(0, 0), (L, 0), (L / 2, q), (0, .3), (L, .3)], [(0, 1, 4), (0, 4, 2), (0, 2, 3)]); p._p([(-.1, H, -.12), (L + .1, H, -.12), (L / 2, H + q + .35, -.12), (-.1, H + .3, -.12), (L + .1, H + .3, -.12)], [(0, 0, -1)] * 5, [(0, 0), (L, 0), (L / 2, q), (0, .3), (L, .3)], [(0, 4, 1), (0, 2, 4), (0, 3, 2)])
    for a, b in (((-.12, H + .3), (L / 2, H + q + .37)), ((L / 2, H + q + .37), (L + .12, H + .3))): pole_(p, a, b)
    for s in (0, 1): X = (-.3, L / 2) if not s else (L + .3, L / 2); P = [(X[0], H - .1, -D - .3), (X[0], H - .1, -.05), (X[1], H + q, -.05), (X[1], H + q, -D - .3)]; telha(p, *(P if not s else [P[1], P[0], P[3], P[2]]), 0x9b9890, 'fibro')
    p.mat('reboco', c); p._p([(0, H, -D), (L, H, -D), (L / 2, H + q, -D)], [(0, 0, -1)] * 3, [(0, 0), (L, 0), (L / 2, q)], [(0, 2, 1)])
    texto(p, 'Baschirotto', L / 2, H + .12, .72, .05, 0x4f8fc4, larg=5.6); texto(p, 'Sacarias', L / 2, H - .62, .5, .02, 0xb8322f, larg=3.2); solid(p, 0, L, -D, 0, -1, H + 1)
def pole_(p, a, b): p.mat('zinco', 0xb9b3ae); d = math.dist(a, b); m = mv(a[0], a[1], 0) @ turn(math.atan2(b[1] - a[1], b[0] - a[0])); p.M, M = p.M @ m, p.M; p.cx(0, d, -.02, .07, -.16, .09); p.M = M
def front_e6(p):
    L = p.L; ground_mat(p, 0, L, -13, 0, 'concreto', 0xaca79d, .04, 3, 3); x = 5.9; p.mat(TB, 0x2f5fa6); p.tube([(x, -.4, -.35), (x, 3.5, -.35)], .06, 8, 0, 1); p.mat('alu', 0xc3c7ca); p.cx(x - .62, x + .62, 2.35, 3.45, -.42, -.28); solid(p, x - .08, x + .08, -.43, -.27, -1, 3.5)
    for z, r in ((-.28, 0), (-.42, math.pi)):
        with p.at(mv(x, 0, z, r)): texto(p, 'Baschirotto', 0, 2.98, .17, 0, 0x1d1f22, larg=1.0); texto(p, 'Sacarias', 0, 2.68, .15, 0, 0x1d1f22, larg=.75); fx(p, 0x2f5fa6, -.5, .5, 2.5, 2.54, 0, .008, t='t')
def house_e7(p):
    L, D = p.L, p.D; c = 0xe8e8ea; y = .35; legs(p, L, D, y, 0xa9a79a, .05); vs = [V_(2.6, .04, .45, 2.1, n=1, cq=GB), P_(3.1, .9, 2.12, pc=0xe3e3e0), V_(4.05, .04, .45, 2.1, n=1, cq=GB), J(.6, .95, 1.4, 1.1, n=2, cq=GB, fino=1)]
    with p.at(mv(0, y, 0)):
        l = [J(k, .95, 1.3, 1.1, n=2) for k in (3, 8)]; main_body(p, 0, L, -D, 0, 2.7, c, vs, l, l, [J(4, 1, 1.4, 1.1, n=2)], y0=0, mat=TB, suj=.3); q = [*vs, dict(x=6.0, y=.95, w=1.3, h=1.1)]; grooves(p, 0, L, 0, 2.7, c, q)
        for u in 'de':
            with p.lado(u, 0, L, -D, 0): grooves(p, 0, D, 0, 2.7, c, l, passo=.3)
        closed(p, 6.0, .95, 1.3, 1.1, VB, .01); four_slopes(p, 0, L, -D, 0, 2.75, 1.7, .75, 0xcdb49e, forro=0xeae8e2)
    p.mat('concreto', 0xa9a79a); p.cx(2.4, 4.7, -.6, .24, 0, .9, 0, 'bt'); p.cx(2.6, 4.5, -.6, .12, .9, 1.25, 0, 'bt'); solid(p, 0, L, -D, 0, -1, 3.2); solid(p, 2.4, 4.7, 0, .9, -1, .24)
def front_e7(p):
    L = p.L; low_wall(p, 0, L, .55, 0xaaa88c, 'blocos'); n = round(L / 2.1); w = L / n
    def f(): p.mat(TB, GB); p.cx(-.03, .03, .5, 1.5, -.03, .03, 0, 'b'); [p.cx(.03, w - .03, q - .015, q + .015, -.012, .012, 0, 'ed') for q in (.68, 1.05)]; [p.cx(x - .011, x + .011, .6, 1.42 - .28 * math.sin(math.pi * x / w), -.011, .011, 0, 'b') for x in np.arange(.13, w - .06, .13)]; t = np.linspace(0, w, 9); p.strip_of(np.array([[(x, 1.40 - .28 * math.sin(math.pi * x / w), .014), (x, 1.44 - .28 * math.sin(math.pi * x / w), .014)] for x in t]), t, [0, .04]); p.strip_of(np.array([[(x, 1.40 - .28 * math.sin(math.pi * x / w), -.014), (x, 1.44 - .28 * math.sin(math.pi * x / w), -.014)] for x in t]), t, [0, .04], inverse=1)
    [p.piece(('ond',), i * w, 0, -.1, f) for i in range(n)]; fx(p, GB, L - .05, L, .5, 1.5, -.13, -.07); solid(p, 0, L, -.2, .02, -1, 1.45); ground_mat(p, 0, L, -14, -.2, 'grama', 0xffffff, .05, 3); ground_mat(p, 6.7, 8.2, -2.5, -.1, 'concreto', 0xaaa693, .07, 3); boundary(p, .1, -14, -.3, 1.6, 0xd6d0c2)
    flowers(p, .8, 6.2, -.9, 11, n=130); flowers(p, 8.6, 14.2, -.9, 12, n=130); seedlings(p, [('azaleia', x, -1.0, .8) for x in (1.4, 3.0, 4.6, 9.2, 10.8, 12.6)] + [('samambaia', 5.8, -1.4, 1.0), ('hortrosa', 14, -1.4, 1.0)]); seedlings(p, (('ligustro', 1.6, -5.5, .8), ('jeriva', 14.0, -6, .7)), 1)
def pierced(p, x0, x1, h, c):
    n = round((x1 - x0) / 2.0); w = (x1 - x0) / n; m = 8; e = w / m
    def f(): p.mat('caiado', c); p.cx(0, w, -.4, .1, -.12, 0, 0, 'bed'); p.cx(0, w, h - .05, h, -.13, .01, 0, 'ed'); p.cx(0, w, h / 2 + .01, h / 2 + .05, -.11, -.01, 0, 'ed'); [p.cx(i * e, i * e + .05, .1, h - .05, -.11, -.01, 0, 'bc') for i in range(m)]
    [p.piece(('vz', round(w, 2)), x0 + i * w, 0, 0, f) for i in range(n)]; p.mat('caiado', c); p.cx(x1 - .06, x1 + .02, -.4, h, -.13, .01, 0, 'b'); solid(p, x0, x1, -.12, 0, -1, h)
def parking_lot_e8(p):
    L = p.L; pierced(p, 0, 13.6, .5, 0xe6e4de); ground_mat(p, 0, L, -20, .0, 'casca', 0xb0a694, .045, 3, 4); ground_mat(p, 0, L, -26, -20, 'grama', 0xffffff, .04, 4)
    seedlings(p, (('mata', 2.4, -21.5, 1.1), ('mata2', 8, -22.5, 1.1), ('mata', 13.6, -21.8, 1.15), ('figueira', 17.0, -16.6, .8), ('ligustro', 17.2, -11.2, 1.3), ('jeriva', .8, -9.0, .95), ('mata2', 5.4, -26, 1.1), ('mata', 11.2, -27, 1.1)), 1)
def house_e9(p):
    L, D = p.L, p.D; c = 0xe3ddcf; y = .45; t = 0x6e4a3a; m = 0x63392f; legs(p, L, D, y, 0x9a8c74, .1)
    with p.at(mv(0, y, 0)):
        l = [J(k, .95, 1.4, 1.15, n=2, cq=m) for k in (3, 8, 13)]; main_body(p, 0, L, -D, 0, 2.9, c, [dict(t='o', x=.5, y=.02, w=3.6, h=2.45, d=1.8, fc=c, piso=0x8f6552, vs=[P_(1.3, 1.0, 2.15, pc=m)]), J(5.6, .85, 2.1, 1.35, n=3, cq=m, fino=1), J(9.0, .85, 1.6, 1.35, n=2, cq=m, fino=1)], l, l, [J(4, 1, 1.4, 1.1, n=2, cq=m)], y0=0, suj=.4)
        def edge_corner(): p.mat('granito', 0x55483f); [p.cx(-.03, .3 if j % 2 else .42, j * .29 + .01, j * .29 + .28, -.3, .03, 0, 'tb') for j in range(10)]
        p.piece(('qui',), 0, 0, 0, edge_corner); fx(p, 0x55483f, L - .34, L + .03, 0, 2.9, -.3, .03, mt='granito'); four_slopes(p, 0, L, -D, 0, 2.95, 2.1, .8, t, forro=0xded8ca)
    p.mat('concreto', 0x9a8c74); p.cx(1.5, 3.6, -.6, .22, .1, .5, 0, 'bt'); solid(p, 0, L, -D, -1.8, -1, 3.4); solid(p, 0, .5, -1.8, 0, -1, 3.4); solid(p, 4.1, L, -1.8, 0, -1, 3.4)
def front_e9(p):
    L = p.L; a, b, c_ = 4.6, 10.2, 12.4
    for u, v in ((a, b), (c_, L)): stones(p, u, v, .9, 0); spear(p, u, v, .95, 1.55, GB, -.1, .15); solid(p, u, v, -.22, .05, -1, 1.55)
    [pillar(p, x - .16, x + .16, -.3, .06, 1.7, 0x9c8a6d, mt='granito') for x in (a, b, c_)]; gate_(p, b + .18, c_ - .18, 1.5, GB, 2, -.1, .13); solid(p, b, c_, -.15, -.05, -1, 1.5)
    ground_mat(p, .1, a, -17, 0, 'casca', 0xaaa08e, .04, 3); ground_mat(p, a, L, -2.6, -.2, 'grama', 0xf6f6e4, .05, 3); ground_mat(p, b + .2, c_ - .2, -2.6, 0, 'concreto', 0x9a8c74, .08, 3); p.mat(TB, 0x2a5fa8); p.tube([(a + 1.1, .02, -1.1), (a + 1.1, .92, -1.1)], .29, 12, 0, 1); [p.tube([(a + 1.1, y, -1.1), (a + 1.1, y + .04, -1.1)], .305, 12) for y in (.3, .62)]; solid(p, a + .8, a + 1.4, -1.4, -.8, -1, .95)
    seedlings(p, (('bana', 5.8, -5.0, 1.0), ('bana', 7.2, -7.2, 1.15), ('bana', 5.4, -9.4, 1.05), ('bana', .8, -4.6, .9), ('azaleia', 8.0, -1.3, 1.0), ('samambaia', 13.6, -1.2, 1.2), ('azaleia', 15.4, -1.2, 1.1), ('hortrosa', 17.8, -1.3, 1.0), ('arb', 19.6, -1.6, .8))); boundary(p, .0, -20, -.4, 1.0, 0xa09a8c, 'concreto')
def garage9(p): L, D = p.L, p.D; c = 0xd9d2c2; main_body(p, 0, L, -D, 0, 2.7, c, [R_(.6, 3.0, 2.3, pc=0xb9b6ae), P_(4.8, .9, 2.1, pc=0x63392f)]); four_slopes(p, 0, L, -D, 0, 2.72, .8, .4, 0x8f8a80, 'fibro', calhas=0); solid(p, 0, L, -D, 0, -1, 2.8)
def brita(p):
    L = p.L; g = np.random.default_rng(4); n = 13; t = np.linspace(0, 2 * math.pi, n); k = g.uniform(.85, 1.12, n); k[-1] = k[0]; F = [(0, .72), (.3, .56), (.65, .28), (1, .1)]; p.mat('casca', 0xa8a498, 2); p.strip_of(np.array([[(L / 2 + math.cos(a) * L / 2 * q * k[i] * .9, y, -.75 - math.sin(a) * .72 * q * k[i] * .9) for q, y in F] for i, a in enumerate(t)]), t, [0, .4, .9, 1.4], inverse=1); solid(p, .3, L - .3, -1.2, -.3, -1, .5)
def house_e10(p):
    L, D = p.L, p.D; c = 0xe2e0d8; y = .4; legs(p, L, D, y, 0x9a968a, .05); vs = [P_(.8, .9, 2.1, pc=0x8a7a66), J(2.8, .95, 1.4, 1.1, n=2, cq=VB, fino=1)]
    with p.at(mv(0, y, 0)): l = [J(k, .95, 1.3, 1.1, n=2) for k in (2, 6)]; main_body(p, 0, L, -D, 0, 2.6, c, vs, l, l, (), y0=0, mat=TB, suj=.6); grooves(p, 0, L, 0, 2.6, c, vs); two_slopes(p, 0, L, -D, 0, 2.6, 1.6, .6, 0x9a7a62, wall_of=c, edging=0xd9d6cc); gable_end(p, 0, L, L / 2, 2.6, 1.55, c, .01)
    solid(p, 0, L, -D, 0, -1, 3)
def shelter10(p): cover(p, 0, p.L, -p.D, 0, 2.5, 0xb09a5e, 0x6b5a48, 3, .5); [solid(p, x - .1, x + .1, -.2, 0, -1, 2.4) for x in (.12, p.L / 2, p.L - .12)]; solid(p, 0, p.L, -p.D, -p.D + .15, -1, 2.6); p.mat('madeira', 0x8b7a62); p.cx(0, p.L, -.5, 1.9, -p.D, -p.D + .1, 0, 'b')
def front_e10(p):
    L = p.L; g0, g1 = 6.0, 9.4; ce = 0x8f8b80
    def panel(w):
        def f():
            p.mat('concreto', ce, 5); p.cx(-.07, .07, -.5, 1.12, -.09, .05, 0, 'b')
            for j in range(3): p.mat('concreto', (0x99958a, 0x8a867b, 0x938f82)[j], 3 + j); p.cx(.07, w - .07, .02 + j * .33, .32 + j * .33, -.045, .0, 0, 'ed')
        return f
    for a, b in ((0, g0), (g1, L)): n = round((b - a) / 2.05); w = (b - a) / n; [p.piece(('plc', round(w, 2)), a + i * w, 0, -.06, panel(w)) for i in range(n)]; solid(p, a, b, -.15, .0, -1, 1.05); p.mat('concreto', ce, 5); p.cx(b - .07, b + .07, -.5, 1.14, -.15, -.01, 0, 'b')
    p.mat('madeira', 0x7a6650); [p.cx(x - .11, x + .11, -.5, 1.55, -.2, .02, 0, 'b') for x in (g0 + .15, g1 - .15)]; [p.cx(g0 + .3, g1 - .3, y, y + .11, -.12, -.08) for y in (.2, .5, .8, 1.1)]; [p.cx(x, x + .1, .15, 1.25, -.08, -.05) for x in (g0 + .3, (g0 + g1) / 2 - .05, g1 - .4)]; A, B = (g0 + .35, .22), (g1 - .35, 1.18); pole(p, A, B, .1, -.05, .03); solid(p, g0, g1, -.14, -.04, -1, 1.25)
    ground_mat(p, 0, L, -26, -.2, 'grama', 0xe6e4c8, .04, 4); ground_mat(p, g0 + .3, g1 - .3, -15, 0, 'concreto', 0x8a7763, .07, 3, 3); ground_mat(p, 17, 30, -21, -8, 'concreto', 0x9a8a70, .07, 3, 3)
    seedlings(p, (('figueira', 4.8, .55, .62), ('rua', 16.8, .6, 1.5), ('rua', 24.8, .6, 1.6), ('mata2', 2.2, -5.5, .95), ('ligustro', 13.2, -4.0, 1.2), ('mata2', 21.4, -4.6, .9), ('mata2', 33.4, -4.8, 1.0), ('mata', 35.6, -11, 1.1), ('mata', 15, -23.5, 1.1), ('mata2', 24, -25, 1.1), ('mata', 32.5, -24.5, 1.1), ('mata', 1.6, -21, 1.05), ('jeriva', 14.6, -9.0, .9)), 1)
    seedlings(p, (('azaleia', 11.4, -1.2, 1.1), ('samambaia', 14.8, -1.0, 1.3), ('touceira', 20, -1.2, .8), ('samambaia', 27.8, -1.2, 1.4), ('touceira', 31.6, -1.4, .8), ('hortensia', 3.0, -1.4, 1.1), ('samambaia', 35.8, -1.2, 1.3)))
    with p.at(mv(29.8, .06, -15.5)):
        V, A_, Z = 0xb5342c, 0xd9b02e, 0x2f62a8; p.mat(TB, Z); [p.tube([(x, -.3, z), (x, 2.3, 0)], .04, 6) for x in (0, 3.0) for z in (-.8, .8)]; p.tube([(0, 2.3, 0), (3.0, 2.3, 0)], .045, 6)
        for x in (.7, 1.9): p.mat('zinco', 0x8a8d90); [p.tube([(x + k, 2.3, 0), (x + k, .5, .1)], .01, 3) for k in (0, .42)]; fx(p, V, x - .02, x + .44, .46, .5, 0, .22)
        solid(p, -.1, 3.1, -.8, .8, -1, 1); p.mat(TB, V); [p.tube([(x, -.3, -2.2), (x, 2.0, -2.2)], .035, 5) for x in (4.0, 4.6)]; [p.cx(4.0, 4.6, y, y + .04, -2.23, -2.17) for y in np.arange(.25, 1.6, .28)]; p.mat(TB, A_); p.quad((4.02, .3, 1.0), (4.58, .3, 1.0), (4.58, 1.6, -1.9), (4.02, 1.6, -1.9)); p.quad((4.58, .28, 1.0), (4.02, .28, 1.0), (4.02, 1.58, -1.9), (4.58, 1.58, -1.9)); p.cx(4.0, 4.6, 1.56, 1.62, -2.2, -1.9); [p.quad(*((x + q, y, z) for y, z in (((.3, 1.0), (.3 + .16, 1.0), (1.76, -1.9), (1.6, -1.9)) if s else ((.3, 1.0), (1.6, -1.9), (1.76, -1.9), (.46, 1.0))))) for x in (4.02, 4.58) for s, q in ((0, .006), (1, -.006))]; [p.tube([(x, -.3, .2), (x, .6, .2)], .03, 5) for x in (4.1, 4.5)]; solid(p, 3.95, 4.65, -2.3, 1.0, -1, 1.6)
P = R.put
P('casa e2', 'e', 17.0, 28.6, 11.2, 14, house_e2, low=-3); P('frente e2', 'e', 12.6, 33.0, 6.6, 6, front_e2, cola=1); P('garagem e2', 'e', 12.9, 16.6, 20.0, 5, garage2, low=-3); P('fundos e2', 'e', 29.6, 37.6, 25.6, 5.5, outbuilding(0x7d5444, 0xd9d3c6), low=-4)
P('casa e3', 'e', 35.6, 46.0, 9.8, 14.5, house_e3, low=-3); P('frente e3', 'e', 33.0, 46.0, 6.6, 3, front_e3, cola=1)
P('casa e4', 'e', 47.2, 55.6, 24.0, 6, house_e4f, low=-4); P('rosada e4', 'e', 56.7, 66.3, 10.8, 14, pink_f, low=-3); P('frente e4', 'e', 46.0, 66.7, 6.7, 18, front_e4, cola=1)
P('casa e5', 'e', 67.6, 80.6, 10.4, 15.5, house_e5, low=-3); P('frente e5', 'e', 66.7, 81.4, 7.3, 8, front_e5, cola=1)
P('sacarias', 'e', 82.2, 90.6, 20.4, 9, sack_store, low=-5); P('frente e6', 'e', 81.6, 88.0, 7.5, 13, front_e6, cola=1)
P('casa e7', 'e', 92.0, 101.0, 10.4, 14, house_e7, low=-3); P('frente e7', 'e', 88.2, 103.1, 7.5, 14, front_e7, cola=1)
P('patio e8', 'e', 103.3, 121.3, 7.5, 26, parking_lot_e8, cola=1)
P('casa e9', 'e', 130.8, 142.0, 10.4, 15.5, house_e9, low=-3); P('frente e9', 'e', 121.6, 142.0, 7.5, 18, front_e9, cola=1); P('garagem e9', 'e', 122.2, 128.6, 24.6, 4.5, garage9, low=-4); P('brita e9', 'e', 127.4, 130.0, 7.45, 1, brita, cola=1)
P('casa e10', 'e', 146.6, 152.4, 19.0, 9, house_e10, low=-4); P('telheiro e10', 'e', 153.2, 157.6, 11.0, 5.5, shelter10); P('frente e10', 'e', 142.2, 180.0, 7.5, 26, front_e10, cola=1)
WORKS = R.obras
