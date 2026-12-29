import q_fuchter; from q_fuchter import *
REMOVED = [[274.1, 206.5], [295.3, 216.2], [309.7, 217.5], [352.9, 226.8], [339.0, 225.3], [357.1, 243.8], [425.5, 250.2], [447.4, 254.3], [453.6, 243.2], [440.1, 240.8], [427.1, 238.1], [411.2, 236.9], [381.8, 230.7], [367.8, 228.3]]
WORKS = q_fuchter.WORKS; WORKS.clear()
def flips(p, x, dir=1): return flipped(p, x, 0, 0) if dir else flipped(p, x, 0, -19, 0)
def cap_(p, x0, x1, y0, y1, z, c, mt='reboco'): p.mat(mt, c); p.cx(x0, x1, y0, y1, z - .02, z + .025, 0, 'tb')
def arch_opening(p, x0, x1, y1, r, c, z=0): corner_at(p, x0, x1, y1, r, r * .8, c, .2, z)
def door_arch(p, x, w, h, c, vd=0x3a2a20): arched_window(p, x, .02, w, h, w / 2, c, vd)
def glazed(p, x0, x1, base, h, c, cp, passo=2.):
    n = max(1, round((x1 - x0) / passo)); w = (x1 - x0) / n; low_wall(p, x0, x1, base, c, e=.16); p.mat('tijovidro', 0x7fae9c); [p.cx(x0 + i * w + .17, x0 + (i + 1) * w - .17, base + .1, h - .08, -.09, -.075) for i in range(n)]; p.mat('reboco', cp); [p.cx(x0 + i * w - .13, x0 + i * w + .13, -.5, h, -.21, .04, 0, 'b') for i in range(n + 1)]; solid(p, x0, x1, -.2, .03, -1, h)
def bushes(p, L_): [plan(p, t, x, z, s, 1) for t, x, z, s in L_]
def organ(p):
    L, D = p.L, p.D; c = 0xdcd4c6; bg = 0xa8917a; oc = 0xb3936a; H = 6.7; y = 3.3; w = 6.0
    tr = Je(1.1, .02, 2.2, 2.5, n=2, ps=0); cd = Je(4.7, .02, 2.8, 2.5, n=3, ps=0); rec = dict(t='o', x=9.7, y=.02, w=3.8, h=2.6, d=1.4, piso=0xa9a093, pm='ladrilho', vs=[P_(10.7, 1.7, 2.3, pc=0xe2dfd6)]); base_ = dict(t='b', x=15.0, y=1.1, w=2.2, h=1.1); vit = Je(18.8, .5, 3.9, 2.1, n=3); pe = Je(25.2, .02, 2.9, 2.55, n=2, ps=0)
    tall = [Jv(3.6, y + .06, 2.4, 2.2, ps=0), Jv(9.9, y + .06, 2.4, 2.2, ps=0)] + [Jv(x, y + .95, 1.3, 1.25, ps=0) for x in (.9, 7.4, 14.2, 17.3, 20.2)]
    parede(p, 0, L, p.low, H, c, [tr, cd, rec, base_, vit, pe] + tall, suj=.35); [aberta(p, v['x'], v['y'], 1.3, 1.25, VD, .01) for v in tall[2:]]
    with p.lado('e', 0, L, -D, 0): parede(p, 0, D, p.low, H, c, [Jv(2.5, 1, 1.4, 1.1), Jv(8, 1, 1.4, 1.1), Jv(2.5, y + .95, 1.4, 1.2), Jv(8, y + .95, 1.4, 1.2)], suj=.35)
    with p.at(mv(L - w, 0, -D, math.pi)): parede(p, 0, L - w, p.low, H, c, [Jv(x, h_, 1.4, 1.1) for x in (2, 7, 12, 18) for h_ in (1, y + .95)], suj=.35)
    W = math.hypot(w, D); vs = [Je(1.3, .02, 2.4, 2.55, n=2, ps=0), Jv(6, 1.0, 1.4, 1.2), Jv(10.5, 1.0, 1.4, 1.2), Jv(6, y + .95, 1.3, 1.25, ps=0), Jv(10.5, y + .95, 1.3, 1.25, ps=0)]
    with p.at(mv(L, 0, 0, math.atan2(D, -w))): parede(p, 0, W, p.low, H, c, vs, suj=.35); cap_(p, 0, W, 5.95, H - .15, 0, bg); [aberta(p, x, y + .95, 1.3, 1.25, VD, .01) for x in (6, 10.5)]
    cap_(p, 0, L, 5.95, H - .15, 0, bg); p.mat('reboco', oc); p.cx(-.02, 14.0, 2.92, 3.08, 0, .75, 0, 't')
    for x0 in (2.8, 9.1):
        C = [(x0, 0), (x0 + .7, 1.25), (x0 + 3.3, 1.25), (x0 + 4.0, 0)]; volume(p, C, y - .15, y + .95, oc); p.mat('liso', 0xd8d6ce)
        for (xa, za), (xb, zb) in zip(C, C[1:]):
            d = math.dist((xa, za), (xb, zb))
            with p.at(mv(xa, 0, za, math.atan2(za - zb, xb - xa))): fence_panel(p, 0, d, y + .95, 5.9, 0xc9c7bf, -.05, .3)
    B_ = 1.1; k = D / W; m = w / W; ea = lambda z: L + (B_ + m * z) / k; Zf, Zb, zm = B_, -D - B_, -D / 2; h = D / 2 + B_; A, B = (-B_ + h, H + 2.9, zm), (ea(zm) - h / k, H + 2.9, zm); q = [(-B_, H, Zf), (ea(Zf), H, Zf), (ea(Zb), H, Zb), (-B_, H, Zb)]; t = 0x7a5548
    [telha(p, *u, t) for u in ((q[0], q[1], B, A), (q[1], q[2], B, B), (q[2], q[3], A, B), (q[3], q[0], A, A))]; [ridge(p, a, b, t) for a, b in ((q[0], A), (q[1], B), (q[2], B), (q[3], A), (A, B))]
    C = [(u[0], u[2]) for u in (q[3], q[0], q[1], q[2])]; p.mat('madeira', 0xb99468); flat(p, C, H - .16, 0); p.mat('madeira', 0x6b4a36); running(p, C, H - .17, H - .01); gutter(p, -B_, ea(Zf), H - .01, Zf, 0x6b4a36)
    with p.at(mv(10.3, 0, -3.6)): fx(p, c, 0, 3.4, H + .3, H + 3.5, -3.4, 0, mt='reboco', t='b'); four_slopes(p, 0, 3.4, -3.4, 0, H + 3.5, 1.2, .55, t, forro=0xb99468, calhas=0); [closed(p, x, H + 2.1, .8, .9, VD, .01) for x in (.6, 2.0)]
    sign(p, 22.0, 28.8, 3.35, 5.4, .1, 0x1c6b4c, 0xe2e1da); poli(p, [(27.0, 4.9), (27.0, 4.2), (27.55, 3.7), (28.1, 4.2), (28.1, 4.9)], .125, 'liso', 0xe6e4dc); poli(p, [(27.12, 4.8), (27.12, 4.25), (27.55, 3.85), (27.98, 4.25), (27.98, 4.8)], .132, 'liso', 0x9c3a2c); poli(p, [(27.12, 4.8), (27.12, 4.45), (27.98, 4.45), (27.98, 4.8)], .139, 'liso', 0xd2b04a)
    note(p, 22.6, 26.5, 4.0, 5.0, .125, 0xe6e4dc, 3); [floodlight(p, x, 5.45, .06) for x in (23, 25.4, 27.8)]
    fx(p, 0xe3e2dc, 4.4, 7.8, 2.56, 2.9, .0, .09); texto(p, 'CIDASC', 5.55, 2.63, .23, .095, 0x24282a); note(p, 6.45, 7.7, 2.62, 2.84, .095, 0x50565a, 2); p.mat('liso', 0x3f8a4e); p.disc(4.65, 2.73, .097, .09, 10); p.mat('liso', 0xd6812e); p.disc(4.84, 2.73, .099, .07, 10)
    p.mat('liso', 0x2e3336); p.quad((19.1, .8, -.11), (22.4, .8, -.11), (22.4, 2.3, -.11), (19.1, 2.3, -.11)); note(p, 19.5, 21.9, 1.2, 2.0, -.105, 0xb9b6aa, 2)
    [split(p, x, 5.2, 0) for x in (8.1, 13.6)]; [plan(p, 'vasobuxo', x, -.5, 1.) for x in (10.15, 13.05)]
    for i in range(7): z = -D * (i + .5) / 7; solid(p, 0, L + w * z / D - .4, z - 1, z + 1, -1.5, H)
    solid(p, 0, 9.7, -.4, 0, -1.5, H); solid(p, 13.5, L, -.4, 0, -1.5, H); [steps(p, *q) for q in ((1.0, 3.4), (4.6, 7.6), (9.7, 13.5), (25, 28.2))]
def front_org(p):
    L = p.L; ground_mat(p, 0, L + 4, -2.6, .1, 'ladrilho', 0xaaa49a, .05, 3); ground_mat(p, L, L + 3, -7, -2.6, 'ladrilho', 0xaaa49a, .05, 3); ground_mat(p, L - 2, L + .8, -15, -7, 'ladrilho', 0xaaa49a, .04, 3)
    for a, b in ((8.0, 9.6), (13.6, 17.4)): pipe_(p, BC, [(x, .05, -.5) for x in np.linspace(a, b, max(2, round((b - a) / 1.6) + 1))]); solid(p, a, b, -.55, -.45, -1, 1)
def house3d(p):
    L, D = p.L, p.D; c = 0xa3a29e; main_body(p, 0, L, -D, 0, 2.75, c, [Je(1.2, 1, 1.6, 1.1), P_(5, .9, 2.1, pc=0xb7b9b8), Je(7.4, 1, 1.6, 1.1)], sides([Jv(2, 1, 1.4, 1)]), sides([Jv(2, 1, 1.4, 1)]), [], suj=.6); two_slopes(p, 0, L, -D, 0, 2.75, 1.0, .5, 0x4a4b4d, 'fibro', c, 0, 0x3c3c3c); solid(p, 0, L, -D, 0, -1, 2.75)
def wall3d(p):
    L = p.L; c = 0x9b9a95; g = 0xb9bcbc; low_wall(p, 0, L - 5.2, 2.0, c, 'concreto', e=.17); solid(p, 0, L - 5.2, -.2, .02, -1, 2); p.mat('concreto', c); [p.cx(x, x + .25, -.6, 2.55, -.35, .03, 0, 'b') for x in (L - 5.2, L - 1.45, L - .25)]; p.cx(L - 5.3, L + .02, 2.5, 2.72, -.5, .15)
    with p.at(mv(L - 4.95, 0, -.12)): p.mat('enrolar', g, 1, 3.5, 2.5); p.quad((0, .04, 0), (3.5, .04, 0), (3.5, 2.5, 0), (0, 2.5, 0)); p.quad((3.5, .04, -.02), (0, .04, -.02), (0, 2.5, -.02), (3.5, 2.5, -.02))
    gate_(p, L - 1.2, L - .25, 2.45, g, 1, -.12, .1, 1); solid(p, L - 5.2, L, -.3, .02, -1, 2.6); ground_lot(p, [(0, L - 5.3, -5, -.2)], [(L - 5.3, L, -5, 0, 'concreto', 0xa29d93)]); bushes(p, (('arb', 1.5, -2.4, .7), ('bana', 4, -3, .7)))
def house4d(p):
    L, D = p.L, p.D; c = 0xcbb29c; H = 2.85; h = 1.5; main_body(p, 0, L, -D, 0, H, c, [dict(t='o', x=.5, y=.02, w=4.4, h=2.45, d=1.8, piso=0x9a7f6c, pm='ladrilho', vs=[P_(1.2, .95, 2.1, pc=0x6e4a33), Jv(2.7, .9, 1.5, 1.2)]), Jv(5.9, 1.5, .8, .6), Jv(7.7, .9, 2.0, 1.25, n=4, ps=0)], sides([Jv(3, 1, 1.5, 1.1), Jv(9, 1, 1.4, 1.1)]), sides([Jv(3, 1, 1.4, 1.1), Jv(9, 1, .8, .7)]), [], suj=.7)
    arch_opening(p, .5, 4.9, 2.47, 1.5, c, .004); closed(p, 7.7, .9, 2.0, 1.25, 0x7a5236, .01); two_slopes(p, 0, L, -D, 0, H, h, .65, 0x7c5546, wall_of=c, edging=0x6a4634, bf=.75); cap_(p, 0, .5, -.5, .55, 0, 0xe0dcd2); cap_(p, 4.9, L, -.5, .55, 0, 0xe0dcd2); solid_wall(p, 0, L, D, H, [(.5, 4.9, 1.8)]); steps(p, 1.4, 3.8)
def front4d(p):
    L = p.L; g = 0xcdbf9f; s = 0xc49e86; m = 0xb5a994
    def panel(x0, x1): fenced(p, x0, x1, 1.25, .5, g, m); n = max(1, round((x1 - x0) / 2.4)); p.mat('reboco', s); [(p.cx(x - .15, x + .15, -.5, 1.4, -.25, .05, 0, 'b'), p.cx(x - .19, x + .19, 1.4, 1.47, -.29, .09)) for x in np.linspace(x0, x1, n + 1)]
    panel(.1, 4.6); portao(p, 4.8, 5.8, 1.25, g); panel(6.0, L - 3.6); portao(p, L - 3.4, L - .2, 1.25, g, 2)
    with flips(p, 0, 0): panel(.1, 18.7)
    ground_lot(p, [(0, L - 3.5, -4.9, -.2), (0, 3.2, -19, -4.9)], [(L - 3.5, L, -4.9, 0, 'concreto', 0xa39b8e), (4.8, 5.9, -4.9, 0, 'ladrilho', 0xa38d7a)]); bushes(p, (('jeriva', 1.5, -1.8, .8), ('jeriva', 1.3, -5.6, .72), ('jeriva', 3.2, -2.9, .66), ('palm', 8.3, -2.3, .42), ('azaleia', 9.8, -1.2, .9), ('ligustro', 1.6, -13, .7)))
def house5d(p):
    L, D = p.L, p.D; c = 0xdcdfe0; a = 0x8795a2; H = 2.85; fs = [Jv(.9, .9, 1.4, 1.25, ps=0), Jv(3.6, .9, 1.4, 1.25, ps=0), dict(t='o', x=6.2, y=.02, w=3.3, h=2.45, d=1.3, piso=0x9b9690, pm='ladrilho', vs=[P_(7.2, .95, 2.1, pc=0x8b8f92)])]
    main_body(p, 0, L, -D, 0, H, c, fs, sides([Jv(3, 1, 1.4, 1.1), Jv(9, 1, 1.4, 1.1)]), sides([Jv(3, 1, 1.4, 1.1), Jv(9, 1, .8, .7)]), [], suj=.45); [cap_(p, *q, 0, a) for q in ((.3, .9, .55, 2.5), (2.3, 3.6, .55, 2.5), (5.0, 5.6, .55, 2.5), (.9, 2.3, .55, .9), (3.6, 5.0, .55, .9), (.9, 2.3, 2.15, 2.5), (3.6, 5.0, 2.15, 2.5))]; [closed(p, x, .9, 1.4, 1.25, VD, .02) for x in (.9, 3.6)]
    four_slopes(p, 0, L, -D, 0, H, 2.0, .7, 0xb9a78d, forro=0xe2e1db); guard_rail(p, 8.4, 9.5, BC, .95); solid_wall(p, 0, L, D, H, [(6.2, 9.5, 1.3)]); steps(p, 6.5, 8.3)
def front5d(p):
    L = p.L; b = 0xb3c4cd; fenced(p, 0, 6.7, 1.2, .4, cb=b, mt='reboco', capa=b); portao(p, 6.8, 7.8, 1.2, BC); fenced(p, 7.9, L, 1.2, .4, cb=b, mt='reboco', capa=b)
    with flips(p, L): fenced(p, .02, 13, 1.2, .4, cb=b, mt='reboco', capa=b); portao(p, 13.1, 16.2, 1.2, BC, 2); fenced(p, 16.3, 21, 1.2, .4, cb=b, mt='reboco', capa=b)
    ground_lot(p, [(0, L, -4.8, -.2), (L - 3, L, -13, -4.8)], [(L - 3, L, -17, -13, 'concreto', 0xa29d93), (6.8, 7.8, -4.9, 0, 'ladrilho', 0xa7a29a)]); cica(p, 2.4, -1.8, 1., 4); cica(p, 10.6, -1.9, .9, 5); plan(p, 'ligustro', 12.6, -1.9, .5, 1); flowers(p, 12.6, 1.75, -1.9, 1.15, .95, 190, (0xc24a86, 0xd265a0, 0xa93a74), 4, .1); bushes(p, (('azaleia', 4.8, -1.2, .9), ('hortensia', .9, -1.1, .9), ('extremosa', L - 1.5, -8, .7)))
def house6d(p):
    L, D = p.L, p.D; c = 0xe2e0d9; b = 0xcdb598; g = L - 3.7; H = 2.85; h = 1.65; fs = [Jv(.9, .9, 1.4, 1.25, ps=0), Jv(3.5, .9, 1.4, 1.25, ps=0), Je(6.2, .7, 1.7, 1.45)]
    main_body(p, 0, g, -D, 0, H, c, fs, sides([Jv(3, 1, 1.4, 1.1), P_(8, .9, 2.1)]), sides([Jv(3, 1, 1.4, 1.1), Jv(9, 1, 1.4, 1.1)]), [], suj=.45); [closed(p, x, .9, 1.4, 1.25, VD, .01) for x in (.9, 3.5)]; two_slopes(p, 0, L, -D, 0, H, h, .65, 0x775547, wall_of=b, edging=0x5f4334, bf=.75); gable_wall_(p, 0, L, H, h, b); cap_(p, 0, L, H - .28, H + .02, -.0, b)
    p.mat('concreto', 0xa39d92); p.cx(g, L, -1.7, -.03, -D, 0, 0, 'b'); p.mat('madeira', 0xc9c1b2); p.quad((g, H - .03, -D), (L, H - .03, -D), (L, H - .03, 0), (g, H - .03, 0)); [pillar(p, L - .13, z, H, c, .14) for z in (-.15, -4.8, -9.6, -D + .15)]; fx(p, c, g, L, -1, H, -D, -D + .15, mt='reboco'); solid(p, g, L, -D, -D + .2, -1, H); solid_wall(p, 0, g, D, H)
def front6d(p):
    L = p.L; c = 0xe0dfd9; low_wall(p, 0, 2.6, 1.9, 0xd8d5cc, e=.17); solid(p, 0, 2.6, -.2, .02, -1, 1.9); glazed(p, 2.75, 9.6, .5, 1.45, c, 0xd3cfc4); p.mat('liso', 0x5b4032); portao(p, 9.85, 10.85, 1.5, 0x5b4032); portao(p, 11.0, L - .15, 1.6, 0x5b4032, 1, passo=.09); box_(p, 3.6)
    ground_lot(p, [(0, 10.9, -4.2, -.2)], [(10.9, L, -4.3, 0, 'concreto', 0xa39d92), (9.8, 10.9, -4.2, 0, 'ladrilho', 0xa7a29a)]); bushes(p, (('palm', 6.0, -2.2, .5), ('azaleia', 4.1, -1.3, .9), ('buxinho', 8.6, -1.2, .9), ('azaleia', 7.6, -3.2, .8), ('hortensia', 2.2, -2.7, .9)))
def house7d(p):
    L, D = p.L, p.D; c = 0xe3e1da; H = 2.8; h = 1.45; main_body(p, 0, L, -D, 0, H, c, [P_(1.0, .95, 2.15, pc=0xdedcd4), Jv(2.8, .9, 1.5, 1.25), P_(5.0, .95, 2.15, pc=0xdedcd4), dict(t='o', x=6.7, y=.02, w=4.0, h=2.45, d=2.2, piso=0x9a8576, pm='ladrilho', vs=[P_(7.3, .9, 2.1, pc=0xdedcd4), Jv(8.7, .9, 1.5, 1.2)])], sides([Jv(4, 1, 1.4, 1.1), Jv(9, 1, 1.4, 1.1)]), sides([Jv(3, 1, 1.4, 1.1), Jv(9, 1, .8, .7)]), [], suj=.45)
    two_slopes(p, 0, L, -D, 0, H, h, .65, 0x8d5a42, wall_of=c, edging=0xdedbd2, bf=.75); p.mat('tijolo', 0x7c6052); p.cx(L / 2 - 1.5, L / 2 + 1.5, H + .12, H + .8, -.02, .05, 0, 't'); pillar(p, L - .15, -.15, 2.5, c, .15); solid_wall(p, 0, L, D, H, [(6.7, 10.7, 2.2)]); steps(p, .8, 2.2); steps(p, 4.8, 6.2); steps(p, 7.0, 10.0)
def front7d(p):
    L = p.L; m = 0x66544a; fx(p, m, 0, 2.7, -1, 2.35, -4.2, 0, mt='reboco', t='b'); fx(p, 0xcfccc2, -.05, 2.8, 2.35, 2.47, -4.3, .08, mt='reboco'); solid(p, 0, 2.7, -4.2, 0, -1, 2.4); fenced(p, 2.8, 5.2, 1.5, .4, cb=m, mt='reboco'); portao(p, 5.3, 6.3, 1.5, BC); fenced(p, 6.4, L - 3.5, 1.5, .4, cb=m, mt='reboco'); portao(p, L - 3.4, L - .1, 1.5, BC, 2)
    ground_lot(p, [(2.8, L - 3.5, -5.2, -.2)], [(L - 3.5, L, -5.2, 0, 'ladrilho', 0xa39c91), (5.3, 6.3, -5.2, 0, 'ladrilho', 0xa39c91)]); [garbage(p, x, .5) for x in (4.2, 8.0)]; bushes(p, (('azaleia', 3.9, -1.4, .9), ('hortensia', 7.4, -1.3, 1.), ('buxinho', 8.6, -1.4, 1.), ('extremosa', 7.6, -3.2, .5)))
def house8d(p):
    L, D = p.L, p.D; c = 0xe5e3dd; m = 0x7a5644; H = 2.9; h = 1.5; fs = [dict(t='o', x=.35, y=.02, w=5.1, h=2.55, d=1.7, piso=0xa49a8e, pm='ladrilho', fc=m, fm='madeira', vs=[Je(1.2, .6, .6, 1.6, n=1), Je(2.5, .6, .6, 1.6, n=1), P_(4.0, .95, 2.15, pc=0xdedcd4)]), Jv(6.1, .9, 1.5, 1.25, ps=0), Jv(8.6, .9, 1.5, 1.25, ps=0)]
    main_body(p, 0, L, -D, 0, H, c, fs, sides([Jv(3, 1, 1.4, 1.1), Jv(9, 1, 1.4, 1.1)]), sides([Jv(3, 1, 1.4, 1.1), Jv(8.5, 1, 1.4, 1.1)]), [], suj=.4); [closed(p, x, .9, 1.5, 1.25, VD, .01) for x in (6.1, 8.6)]; two_slopes(p, 0, L, -D, 0, H, h, .75, 0x5d534e, wall_of=c, edging=0xe0ded7, bf=.8); cap_(p, 0, .35, -1.2, 2.57, 0, m, 'madeira'); solid_wall(p, 0, L, D, H, [(.35, 5.45, 1.7)]); steps(p, 3.3, 5.4)
def front8d(p):
    L = p.L; q = 0xd2cfc5; fenced(p, .1, 4.4, 1.05, .35, cb=q); portao(p, 4.5, 5.5, 1.05, BC); fenced(p, 5.6, L, 1.05, .35, cb=q)
    with flips(p, 0, 0): fenced(p, 0, 5.5, 1.05, .35, cb=q); portao(p, 5.6, 8.7, 1.05, BC, 2); fenced(p, 8.8, 18.9, 1.05, .35, cb=q)
    ground_lot(p, [(0, L, -4.7, -.2)], [(4.5, 5.6, -4.8, -.1, 'ladrilho', 0xa7a29a), (0, 1.9, -14, -9, 'concreto', 0xa29d93)]); plan(p, 'vasobuxo', 6.6, -3.3, 1.1); p.mat('liso', 0x9c2f28); p.tube([(8.6, 0, -2.4), (8.6, .55, -2.4)], [.2, .34], 10, 0, 1); plan(p, 'vasocapim', 8.6, -2.4, .01); leaves_(p, 8.6, -2.4, .5, 9, .6, .5, .3, 3, .1); bushes(p, (('azaleia', 2.2, -1.2, .8), ('palm', 11.6, -2.2, .4), ('buxinho', 10.2, -1.2, .8))); sign_ped(p, .5, -.4)
def house9d(p):
    L, D = p.L, p.D; c = 0xd2d1cb; H = 2.8; main_body(p, 0, L, -D, 0, H, c, [Jv(.9, .9, 1.5, 1.2), dict(t='o', x=3.4, y=.02, w=5.6, h=2.4, d=2.0, piso=0x8f7f72, pm='ladrilho', vs=[P_(5.8, .95, 2.1, pc=0x3b2c24), Jv(7.2, .9, 1.4, 1.2)])], sides([Jv(3, 1, 1.4, 1.1), Jv(9, 1, 1.4, 1.1)]), sides([Jv(3, 1, 1.4, 1.1)]), [], suj=.8); two_slopes(p, 0, L, -D, 0, H, 1.6, .65, 0x6c5a50, wall_of=c, edging=0x5b4a3e, bf=.7); [pillar(p, x, -.14, 2.42, c, .13) for x in (3.5, 6.2, 8.9)]; bench(p, 3.7, -1.7); solid_wall(p, 0, L, D, H, [(3.4, 9.0, 2.0)]); steps(p, 5.2, 7.0)
def front9d(p):
    L = p.L; m = 0xa8a294; f = 0x7b4a33
    def wire(x0, x1):
        low_wall(p, x0, x1, .4, m, 'concreto', e=.15); p.mat('caiado', 0xc9c5ba); n = max(1, round((x1 - x0) / 2.2)); [p.cx(x - .05, x + .05, -.4, 1.3, -.13, -.03, 0, 'b') for x in np.linspace(x0 + .06, x1 - .06, n + 1)]; p.mat('zinco', 0x7e8180); [p.cx(x0, x1, y - .008, y + .008, -.085, -.07, 0, 'ed') for y in (.6, .8, 1.0, 1.2)]; solid(p, x0, x1, -.16, .01, -1, 1.25)
    wire(0, 9.4); portao(p, 9.5, 10.4, 1.3, f); wire(10.5, L)
    with flips(p, L): wire(.02, 20)
    ground_lot(p, [(0, L, -6.6, -.2), (L - 5.5, L, -20, -6.6)], [(9.5, 10.4, -6.6, 0, 'concreto', 0x9b958a)]); r = np.random.default_rng(12)
    for i in range(15): x, z = [(4.6, -2.0), (6.0, -3.4), (7.4, -1.9), (8.4, -3.7), (11.6, -1.8), (12.4, -3.6), (13.6, -2.2), (14.8, -3.9), (16.0, -1.9), (16.4, -4.8), (15.2, -6.6), (13.6, -5.2), (16.6, -8.2), (15.6, -10.5), (5.0, -4.6)][i]; plan(p, 'jeriva', x, z, round(float(r.uniform(.78, .98)), 2), 1)
    tufts(p, .5, 9, -4.5, -.6, 14, 4, (.6, 1.1), ('tufo', 'azaleia', 'vasocapim')); tufts(p, 11, L - .4, -9, -.6, 16, 5, (.7, 1.2), ('tufo', 'touceira', 'azaleia'))
    for i in range(150): x, y, z = float(r.uniform(.05, 3.6)), float(r.uniform(.3, 1.55)), float(r.uniform(-.02, .1)); t = float(r.uniform(.08, .15)); p.mat('grama', (0x4e7034, 0x5f843f, 0x44632e)[i % 3]); p.quad((x - t, y, z), (x, y - t, z + .03), (x + t, y, z), (x, y + t, z - .03)); p.quad((x - t, y, z - .24), (x, y + t, z - .24), (x + t, y, z - .24), (x, y - t, z - .24))
def house10d(p):
    L, D = p.L, p.D; g = L - 3.4; c = 0xe4e2dc; H = 2.85; main_body(p, 0, g, -D, 0, H, c, [Je(6.2, .9, 1.4, 1.2), P_(4.7, .95, 2.15, pc=0x3a2d26)], sides([Jv(3, 1, 1.4, 1.1), P_(8, .9, 2.1)]), sides([Jv(3, 1, 1.4, 1.1), Jv(7, 1, 1.4, 1.1)]), [], suj=.4); [arched_window(p, x, .75, 1.15, 1.6, .55, BC, None, .4) for x in (.8, 2.6)]
    four_slopes(p, 0, L, -D, 0, H, 2.0, .7, 0x7a5a4a, forro=0xe2e0d8); p.mat('concreto', 0xa39d92); p.cx(g, L, -1.7, -.03, -D, 0, 0, 'b'); [pillar(p, L - .14, z, H - .1, c, .14) for z in (-.15, -D / 2, -D + .15)]; fx(p, c, g, L, -1, H, -D, -D + .15, mt='reboco'); solid(p, g, L, -D, -D + .2, -1, H); solid(p, 0, g, -D, 0, -1.5, H); steps(p, 4.4, 5.9)
def front10d(p):
    L = p.L; k = 0x8f9190
    def onda(x0, x1):
        x = np.linspace(x0, x1, max(3, round((x1 - x0) / .3)) + 1); y = .42 + .13 * np.sin((x - x0) * 2 * math.pi / 2.2); p.mat('reboco', k); A = lambda z: np.array([[(u, -.5, z), (u, v, z)] for u, v in zip(x, y)]); p.strip_of(A(0), x, [0, 1]); p.strip_of(A(-.16), x, [0, 1], inverse=1); p.strip_of(np.array([[(u, v, 0), (u, v, -.16)] for u, v in zip(x, y)]), x, [0, .16]); fence_panel(p, x0, x1, .3, 1.3, BC, -.075, .13); solid(p, x0, x1, -.17, .02, -1, 1.3)
    onda(0, 6.1); portao(p, 6.2, 7.2, 1.3, BC); onda(7.3, L - 3.8); portao(p, L - 3.7, L - .1, 1.3, BC, 2); ground_lot(p, [(0, L - 3.8, -4.9, -.2)], [(L - 3.8, L, -5, 0, 'pedra', 0x9a958b), (6.2, 7.2, -5, 0, 'pedra', 0x9a958b)]); bushes(p, (('palm', 2.2, -1.9, 1.2), ('palm', 4.6, -2.1, 1.1), ('azaleia', 1.0, -1.2, .8), ('buxinho', 5.5, -1.3, .8), ('hortensia', 8.6, -1.3, .9)))
def house11d(p):
    L, D = p.L, p.D; c = 0xe3e1da; m = 0x80543a; H = 2.9; h = 1.75; v = 6.2
    with p.at(mv(0, 0, 0)): main_body(p, 0, L, -D, 0, H, c, [dict(t='o', x=.5, y=.02, w=v, h=2.55, d=1.9, piso=0x97806c, pm='ladrilho', vs=[]), Jv(7.7, .9, 1.9, 1.25, n=3, ps=0)], sides([Jv(4, 1, 1.4, 1.1), Jv(10, 1, 1.4, 1.1)]), sides([Jv(4, 1, 1.4, 1.1), Jv(10, 1, .8, .7)]), [], suj=.45)
    with p.at(mv(0, 0, -1.88)): door_arch(p, 4.4, 1.1, 2.35, m, 0x6e452e); arched_window(p, 1.5, .85, 1.8, 1.45, .6, m, None, .45)
    cap_(p, 6.95, 7.5, -.6, H - .1, 0, m, 'madeira'); cap_(p, 9.8, L - .1, -.6, H - .1, 0, m, 'madeira'); cap_(p, 7.5, 9.8, -.6, .85, 0, m, 'madeira'); [pillar(p, x, -.14, 2.57, m, .1, 'madeira') for x in (.62, 3.6, 6.6)]
    two_slopes(p, 0, L, -D, 0, H, h, .8, 0x74564a, wall_of=c, edging=0x6a4530, bf=1.); p.mat('madeira', 0xb58a5e); xm = L / 2; t = lambda x: h * (1 - abs(x - xm) / xm) - .14
    for s in (1, -1):
        for k in np.arange(-L, L, .55):
            q = [x for x in np.linspace(.3, L - .3, 90) if .02 < (x - k) * s * .8 < t(x)]
            if len(q) > 3: p.cor = hx(0xb58a5e if s > 0 else 0x9c7148); pole(p, (q[0], H + (q[0] - k) * s * .8), (q[-1], H + (q[-1] - k) * s * .8), .05, .07 + .02 * s, .02)
    p.mat('madeira', m); p.cx(0, L, H - .08, H + .06, 0, .1, 0, 't'); solid_wall(p, 0, L, D, H, [(.5, .5 + v, 1.9)]); steps(p, 4.0, 6.0)
def front11d(p):
    L = p.L; m = lambda a, b: (railing_(p, a, b, .1, 1.6, BC, -.07, .15, 'h', 2.2), solid(p, a, b, -.13, 0, -1, 1.6)); low_wall(p, 0, 8.6, .1, 0xc9c6bc, 'concreto', e=.16); m(0, 5.4); m(5.5, 6.5); m(6.6, 8.6); m(8.8, L - .1)
    ground_lot(p, [(0, 8.7, -4.1, -.2)], [(8.7, L, -4.2, 0, 'ladrilho', 0xa39a8d), (5.4, 6.6, -4.2, 0, 'ladrilho', 0xa39a8d)]); bushes(p, (('azaleia', 1.2, -1.4, 1.), ('palm', 3.0, -2.0, .5), ('hortensia', 4.6, -1.3, .9), ('buxinho', 7.6, -1.6, 1.)))
def house12d(p):
    L, D = p.L, p.D; q = 3.4; c = 0xe2e0d9; m = 0x4e3425; H = 2.85; h = 1.7
    with p.at(mv(q, 0, 0)):
        w = L - q; main_body(p, 0, w, -D, 0, H, c, [dict(t='o', x=1.0, y=.02, w=5.6, h=2.5, d=1.8, piso=0x97806c, pm='ladrilho', vs=[P_(2.0, .95, 2.1, pc=m), dict(t='p', x=4.0, y=.9, w=1.5, h=1.2, pc=m, n=2)]), Jv(7.7, .9, 1.6, 1.25)], sides([Jv(4, 1, 1.4, 1.1), Jv(9, 1, 1.4, 1.1)]), [], [], suj=.5); two_slopes(p, 0, w, -D, 0, H, h, .65, 0x7f5a48, wall_of=c, edging=0x5f4334, bf=.8); [pillar(p, x, -.14, 2.52, c, .13) for x in (1.1, 6.5)]
        p.mat('madeira', 0x8a6648); p.cx(3.1, 3.6, .4, .46, -1.5, -1.0); p.cx(3.1, 3.6, .46, .95, -1.55, -1.5); [p.cx(3.1 + a, 3.14 + a, .02, .4, z, z + .04, 0, 'bc') for a in (0, .46) for z in (-1.5, -1.04)]; solid_wall(p, 0, w, D, H, [(1.0, 6.6, 1.8)]); steps(p, 1.6, 3.4)
    telha(p, (-.2, 2.15, -D + 2), (-.2, 2.15, -3), (q - .02, 2.6, -3), (q - .02, 2.6, -D + 2), 0xa9acab, 'fibro'); p.mat('zinco', 0x8f9291); p.quad((-.2, 2.1, -3), (-.2, 2.1, -D + 2), (q - .02, 2.55, -D + 2), (q - .02, 2.55, -3)); [pillar(p, .1, z, 2.15, 0x6b4a34, .07, 'madeira') for z in (-3.2, -7, -D + 2.2)]
def front12d(p):
    L = p.L; b = 0xcac7bd; fenced(p, .1, 6.2, 1.2, .3, cb=b); portao(p, 6.3, 7.3, 1.2, BC); fenced(p, 7.4, L - 1.0, 1.2, .3, cb=b); fx(p, 0xd6d4cc, L - .95, L - .05, -.5, 1.7, -.35, 0, mt='reboco', t='b'); meters(p, L - .72, .95, 1); solid(p, L - .95, L, -.35, 0, -1, 1.7)
    with flips(p, 0, 0): fenced(p, 0, 9, 1.2, .3, cb=b); portao(p, 9.1, 12.1, 1.2, BC, 2); fenced(p, 12.2, 18.9, 1.2, .3, cb=b)
    ground_lot(p, [(0, L, -4.8, -.2), (0, 5, -19, -4.8)], [(6.3, 7.3, -4.9, 0, 'ladrilho', 0xa39a8d)]); [ground_mat(p, 1.0, 4.8, z - .35, z + .35, 'concreto', 0x6b4d38, .13, 2) for z in (-2.0, -3.2, -4.4)]
    r = np.random.default_rng(6); [leaves_(p, 1.4 + i * .52, z, .12, 6, .24, .2, .08, i + 3, .13, (0x6f9a48, 0x5d8a40, 0x86ab58)) for z in (-2.0, -3.2, -4.4) for i in range(7)]; papaya(p, 1.5, -5.9, 2.9, 3); bushes(p, (('bana', 1.9, -16.4, .7), ('azaleia', 9.4, -1.3, .9), ('hortensia', 11.2, -1.5, 1.), ('arb', 13.6, -2.4, .6), ('extremosa', 2.2, -.9, .45)))
put('d1 passeio', 'd', 14.6, 44, 6.7, 14, front_org, cola=1); put('d1 predio', 'd', 14.6, 44, 9.2, 14, organ)
put('d3 muro', 'd', 44.5, 57.5, 6.8, 6, wall3d, cola=1); put('d3 casa', 'd', 46.3, 57.0, 12, 9, house3d)
put('d4 frente', 'd', 57.8, 72.8, 6.6, 19, front4d, cola=1); put('d4 casa', 'd', 58.6, 69.4, 11.8, 14.5, house4d)
put('d5 frente', 'd', 87.3, 101.4, 7.3, 21, front5d, cola=1); put('d5 casa', 'd', 90.2, 100.4, 12.4, 15, house5d)
put('d6 frente', 'd', 101.6, 116.9, 7.2, 5, front6d, cola=1); put('d6 casa', 'd', 101.9, 114.4, 11.8, 15, house6d)
put('d7 frente', 'd', 117.2, 130.3, 7.5, 6, front7d, cola=1); put('d7 casa', 'd', 118.0, 129.2, 13.0, 13, house7d)
put('d8 frente', 'd', 130.6, 143.9, 7.3, 19, front8d, cola=1); put('d8 casa', 'd', 131.4, 142.0, 12.3, 14, house8d)
put('d9 frente', 'd', 159.0, 176.0, 6.5, 20, front9d, cola=1); put('d9 casa', 'd', 164.6, 175.2, 13.4, 13.5, house9d)
put('d10 frente', 'd', 176.4, 190.4, 6.9, 5, front10d, cola=1); put('d10 casa', 'd', 177.3, 188.9, 12.1, 12, house10d)
put('d11 frente', 'd', 190.7, 204.1, 6.5, 5, front11d, cola=1); put('d11 casa', 'd', 191.7, 202.7, 11, 14, house11d)
put('d12 frente', 'd', 204.4, 221.4, 6.8, 19, front12d, cola=1); put('d12 casa', 'd', 205.0, 218.2, 11.9, 14, house12d)
put('fundo d11', 'd', 193, 207.5, 26.5, 8, simple(0xd6cdbd, 2.8, 1.5, 0xa9684a, 0, [Jv(3, 1, 1.4, 1)]))
