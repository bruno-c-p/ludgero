from houses import *
R = Street((9.8, -214.1), (128.5, -111.1)); REMOVED = [[38.7, -221], [45.6, -198.6], [60.4, -190.1], [78.5, -174], [99.1, -166.9], [125.8, -131.9], [15.3, -192.9], [6.1, -196.6], [34.4, -165.6], [77.3, -124.9], [88.2, -117], [56, -147.5]]
PR, BR = 0x23262a, 0xf1efe9
def kiosk(p):
    L = p.L; cover(p, 0, L, -5, 0, 3.0, 0x8fa3b0, 0x5a3b28, 4, .1); p.mat('liso', 0x1f6fc4)
    for i in range(6): p.mat('liso', [0x1b5fb4, 0x2a7fd0, 0x4f9fe0, 0x7dbbe9, 0x3f92da, 0x1f6fc4][i]); p.cx(L * i / 6, L * (i + 1) / 6, 2.62, 3.55, .0, .1, 0, 'ed' if 0 < i < 5 else '')
    p.mat('liso', 0x1b5fb4); p.cx(-.08, .02, 2.62, 3.55, -5, .1); p.cx(L - .02, L + .08, 2.62, 3.55, -5, .1); p.mat('painel', 0x1d3fa8, 1); p.cx(L - 2.6, L - .1, .5, 2.6, -1.5, -1.42)
    p.mat('madeira', 0x7a4b2c); p.cx(L - 4.6, L + .1, .02, .22, -1.4, .6); p.cx(L - 4.4, L, .22, .62, -.9, -.5); p.cx(L - 4.4, L, .62, 1.0, -1.0, -.92)
    for i in range(12): p.mat('madeira', [0x7a4b2c, 0x6d4226, 0x85562f][i % 3]); p.cx(L - 4.6 + i * .392, L - 4.6 + i * .392 + .37, .22, .235, -1.38, .62, 0, 'b')
    ball(p, 2.7, 4.7, -2.2, 1.12, 0x1c4c94, n=18); p.mat('liso', 0x3f92da); p.tube([(2.7, 3.4, -2.2), (2.7, 3.7, -2.2)], .6, 12)
def yard(p): ground_mat(p, 0, p.L, -7, 0, 'concreto', 0x9b958a, .02); ground_mat(p, 12.5, 16.5, -7, 0, 'concreto', 0xb0a893, .035); plan(p, 'bana', 10.4, -6.4, .8)
def wall_white(p):
    L = p.L; low_wall(p, 0, 4.2, 1.35, 0xb9b8b6, 'casca', z=-1.0); low_wall(p, 4.2, L - 1.6, 1.55, 0x7fcabb, 'casca', z=-.3); ground_mat(p, 0, L - 1.6, -.3, .55, 'grama', 0xffffff, .05); p.mat('concreto', 0x8f897f)
    for i in range(7): p.cx(L - 1.5, L - .2, -.3, .2 + i * .2, -.4 - (i + 1) * .32, -.4 - i * .32)
    low_wall(p, L - .2, L, 1.5, 0x7fcabb, 'casca', e=2.6, z=-.2); plan(p, 'ligustro', 5.4, -1.6, .42); plan(p, 'vasocapim', 2.4, -1.8, 1.2)
def house_white(p):
    L, D = p.L, p.D; y = 1.45; p.mat('reboco', 0xb9b4a8); p.cx(-.3, L + .3, -1.5, y, -D, .3, 0, 'b'); slab(p, -.3, L + .3, -2.4, .3, y + .005, 0xa88f7c)
    with p.at(mv(0, y, 0)):
        main_body(p, 0, L, -D, -2.2, 3.0, 0xe9e7ea, [J(1, .9, 1.5, 1.2, n=2, cq=0xe9e9e6), P_(3.6, .9, pc=0x6b4a33), J(5.6, .9, 1.5, 1.2, n=2, cq=0xe9e9e6), J(8.6, .9, 1.8, 1.2, n=2, cq=0xe9e9e6)], [J(1.2, .9, 1.4, 1.1, n=2)], [J(1.4, .9, 1.4, 1.1, n=2)], y0=0)
        for x in np.linspace(.2, L - .2, 6): p.mat('reboco', 0xf2f1ee); p.cx(x - .11, x + .11, 0, 2.86, -.12, .1, .01, 'b')
        p.mat('reboco', 0xf2f1ee); p.cx(.0, L, 2.74, 3.0, -.14, .12); four_slopes(p, 0, L, -D, 0, 3.05, 1.35, .55, 0x756860); railing_(p, .3, L - .3, .1, .85, 0xe9e9e6, 0, .13)
    solid(p, 0, L, -D, 0, -1, 4.2)
def pizzeria(p):
    L, D = p.L, p.D; az, am = 0x747b86, 0xd9a92a
    main_body(p, 0, L, -D, 0, 3.55, az, [V_(.5, .04, 2.5, 2.55, n=2, pf=1, cq=PR, ramo=2), V_(3.9, .9, 2.2, 1.7, n=2, cq=PR, ramo=2), V_(7.0, .04, 2.4, 2.55, n=2, pf=1, cq=PR, ramo=2)]); p.mat('liso', am)
    for x in (3.05, 6.2): p.cx(x, x + .75, -.4, 2.7, 0, .09, .008, 't')
    p.mat('liso', 0x1b2430); p.cx(-.05, L - .3, 2.72, 3.72, 0, .62, .01, 't'); p.mat('zinco', 0x59606a); p.cx(-.08, L - .27, 3.72, 3.76, 0, .66); texto(p, 'PIZZARIA', L * .46, 3.12, .36, .62, 0xf0b92c, larg=3.2); texto(p, 'DALU', L * .46 - 2.6, 3.12, .36, .62, 0xf4efe2, larg=1.3)
    b = 0xe7e6e2; cz = 0xa9a69f
    with p.at(mv(0, 3.55, 0)):
        main_body(p, 0, L - .5, -D, -1.3, 6.1, b, [J(1.0, .95, 1.5, 1.15, n=2), J(4.2, .95, .8, .8, n=1), J(8.2, .9, 2.0, 1.25, n=3), P_(6.3, .85, pc=0xd8d6d0), J(1.0, 3.9, 1.0, .9, n=1), J(4.4, 3.9, 2.0, 1.2, n=3), J(8.6, 3.9, 2.0, 1.2, n=3)], [J(3, .95, 1.2, 1.1, n=2), J(7, .95, 1.2, 1.1, n=2), J(3, 3.95, 1.2, 1.1, n=2), J(7, 3.95, 1.2, 1.1, n=2)], [J(4, 3.95, 1.2, 1.1, n=2)], y0=0)
        for y, h in ((2.75, 1.25), (5.55, 1.35)):
            t = np.linspace(0, math.pi / 2, 6); C = [(-.1, 0), (L - 1.6, 0)] + [(L - 1.6 + 1.5 * math.sin(a), -1.5 + 1.5 * math.cos(a)) for a in t[1:]]; p.mat('casca', 0xc7c5bd, 5, 9, y + h); p.handrail_run([(-.12, y), (0, y), (0, y + h), (-.12, y + h)], C, 1, 0); A = np.array([[(x, y + .02, z - .05), (x - .02, y + .02, -1.3)] for x, z in C]); p.mat('concreto', 0x8f8b82); p.strip_of(A, [x for x, _ in C], [0, 1]); p.strip_of(A - [0, .02, 0], [x for x, _ in C], [0, 1], inverse=1)
        slab(p, 0, L - .5, -D, -1.3, 6.1)
    split(p, 10.8, 4.0, -1.3); split(p, 2.9, 4.1, -1.3); bracket(p, .5, 6.3, 0); water_tank(p, 4, 9.7, -7); meter(p, 9.8, 1.2, 0, 2); conduit(p, 10.2, 1.75, 2.7); solid(p, 0, L, -D, 0, -1, 9.7)
def alley(p):
    L = p.L; p.mat('tijolo', 0xb08a74); p.cx(0, .16, -.5, 2.55, -.2, 0); p.cx(L - .16, L, -.5, 2.55, -.2, 0); p.mat('concreto', 0xb39f8c); p.cx(-.05, L + .05, 2.5, 2.72, -.3, .1); gate_(p, .18, L - .18, 2.35, 0xeeeeea, 2, -.1, .13); p.mat('concreto', 0x99948a); p.quad((0, .02, 0), (L, .02, 0), (L, .02, -12), (0, .02, -12)); solid(p, 0, L, -.3, 0, -1, 2.5)
def ocher(p):
    L, D = p.L, p.D; a, o, s = 0xd8d0bb, 0xb0a47f, 0xd8a48c; B = [(.35, 4.9), (9.3, L - .3)]
    main_body(p, 0, L, -D, 0, 3.5, a, [P_(.75, .95, 2.35, pc=0x5e3724), R_(1.95, 4.6, 2.95, pc=0x5d646c), V_(9.0, .05, L - 9.4, 2.75, n=5, pf=3, cq=PR, ramo=3)], suj=.8)
    p.mat('liso', 0xf0efec); p.cx(10.6, L - .2, 2.95, 3.95, 0, .16, .008, 't'); p.mat('liso', 0xb93a34); p.cx(10.7, 12.0, 3.1, 3.8, .16, .175, 0, 't'); p.cx(12.2, L - .4, 3.1, 3.18, .16, .17, 0, 't')
    vs = [dict(t='o', x=x0, y=y, w=x1 - x0, h=2.55, d=1.3, fc=s if y < 5 else a, piso=0xb9a58c, vs=[J(x0 + .5, y + .02, 2.4, 2.15, n=3, cq=PR, ps=0)]) for x0, x1 in B for y in (3.75, 6.7)] + [J(5.9, y, 1.15, 1.15, n=2, cq=PR) for y in (4.6, 7.6)]
    with p.at(I4): parede(p, 0, L, 3.5, 10.1, a, vs, base=0, suj=.8)
    for q, x0, x1 in (('d', 0, 0), ('e', 0, 0), ('f', 0, 0)):
        with p.lado(q): W = D if q != 'f' else L; parede(p, 0, W, 3.5, 10.1, a, [J(k, y, 1.2, 1.1, n=2, cq=PR) for k in np.arange(2.5, W - 2, 4) for y in (4.6, 7.6)], base=0)
    for x0, x1 in B:
        w = x1 - x0
        for y in (3.5, 6.5, 9.35):
            C = [(x0 - .15, 0), (x0 - .15, .55), (x0 + .5, .95), (x1 - .5, .95), (x1 + .15, .55), (x1 + .15, 0)]; h = .42 if y < 9 else 1.0; p.mat('reboco', o, 4, w, y + h); p.handrail_run([(-.1, y), (0, y), (0, y + h), (-.1, y + h)], C, 0, 0); A = np.array([[(x, y + h - .12, z), (x, y + h - .12, -.05)] for x, z in C]); p.mat('concreto', 0xb7ab90); p.strip_of(A, [x for x, _ in C], [0, 1]); p.mat('reboco', 0xe4dcc6); p.strip_of(A * [1, 0, 1] + [0, y, 0], [x for x, _ in C], [0, 1], inverse=1)
        C = [(x0 - .1, .02), (x0 - .1, .5), (x0 + .5, .88), (x1 - .5, .88), (x1 + .1, .5), (x1 + .1, .02)]
        for (xa, za), (xb, zb) in zip(C, C[1:]):
            W = math.dist((xa, za), (xb, zb)); r = math.atan2(-(zb - za), xb - xa)
            with p.at(mv(xa, 0, za, r)):
                railing_(p, 0, W, 3.95, 4.85, 0x2b2d30, 0, .13, 'v', 9); n = max(1, round(W / 1.15))
                for i in range(n): J_ = dict(n=1, cq=0x3c4146, fino=1); window(p, J_, i * W / n, 6.92, 0, W / n, 2.43)
    slab(p, 0, L, -D, 0, 10.0); parapet(p, 0, L, -D, 0, 9.9, .5, a, outside=1); water_tank(p, 7, 10, -9); split(p, 7.9, 5.9, 0); bracket(p, 5.4, 6.4); meter(p, .15, 1.3, 0, 1); solid(p, 0, L, -D, 0, -1, 10)
def wall_low(p):
    L = p.L; low_wall(p, 0, 9.3, .75, 0xeceae4); railing_(p, 0, 9.3, .82, 1.65, 0xf3f3f0, -.07, .3, 'h', 2.3); gate_(p, 9.35, 10.5, 1.6, 0xf3f3f0, 1, -.07, .14); low_wall(p, 10.55, L, .75, 0xeceae4); railing_(p, 10.55, L, .82, 1.65, 0xf3f3f0, -.07, .3, 'h', 2.3); solid(p, 0, L, -.2, 0, -1, 1.6)
    ground_mat(p, 0, L, -8, -.2, 'concreto', 0xb0a895, .02); plan(p, 'ligustro', 6.4, -3.6, 1.05, 1); flowerbed(p, 9, 19, -5.8, -3.4, 8, 7); plan(p, 'ligustro', 20.6, -4.2, .7); plan(p, 'extremosa', 15.8, -2.8, .7, 1); plan(p, 'vasorafis', 13.2, -4.4, 1.3)
def cover_cars(p): cover(p, 0, p.L, -5, 0, 2.7, 0xc2c6c8, 0x8d9296, 4, .3)
def small_house(p):
    L, D = p.L, p.D; main_body(p, 0, L, -D, 0, 2.95, 0xe6dcc9, [P_(1.3, .9, pc=0x7a4b2e), dict(t='j', x=4.2, y=.95, w=2.1, h=1.35, n=3, cq=0xd8d2c4), J(7.6, 1.2, 1.0, .9, n=2)], [J(2, 1, 1.4, 1.1, n=2), J(6, 1, 1.4, 1.1, n=2)], [J(2, 1, 1.4, 1.1, n=2), J(6, 1, 1.4, 1.1, n=2)]); two_slopes(p, 0, L, -D, 0, 2.95, 1.75, .6, 0x8f7f74, wall_of=0xe6dcc9); solid(p, 0, L, -D, 0, -1, 3)
def tower12(p):
    L, D = p.L, p.D; b, m, c = 0xcfc3b0, 0x54382c, 0xbcb0a2; y1 = 6.6; fh = 2.95; N = 7; H = y1 + N * fh
    main_body(p, 0, L, -D, 0, y1, 0xc6bbaa, [dict(t='r', x=1.0, y=.02, w=4.2, h=3.1, pc=0x4e2f22, passo=.3), dict(t='o', x=6.0, y=.02, w=5.0, h=3.2, d=2.2, fc=0xb8aea0, vs=[V_(7.4, .04, 2.2, 2.5, n=2, pf=1, cq=PR, ramo=0)]), dict(t='j', x=7.0, y=4.3, w=5.6, h=1.05, n=5, cq=0xd4d6d6, fino=1)], [], [], mat='pastilha', suj=.6)
    p.mat('pedra', m); p.cx(-.05, L + .05, 3.3, 3.75, 0, .12, .01, 't'); p.mat('pedra', 0x5d4030); p.cx(5.3, 5.9, -1, 3.3, 0, .1, .01, 't'); p.cx(11.1, L, -1, 3.3, 0, .1, .01, 't')
    with p.at(mv(0, y1, 0)):
        z = -2.4; w = 5.2; ly = [i * fh for i in range(N)]
        vs = [dict(t='o', x=.9, y=y + .12, w=3.1, h=2.45, d=1.1, fc=0x5a463b, vs=[J(1.3, y + .16, 2.2, 2.1, n=2, cq=PR, ps=0, fino=1)]) for y in ly]
        with p.at(mv(0, 0, z)): parede(p, 0, w, 0, N * fh, m, vs, mat='pastilha', base=0)
        for y in ly: p.mat('reboco', 0x2f2a28); p.cx(.7, 4.2, y - .05, y + .95, z, z + .9, .01, 't')
        with p.at(mv(w, 0, -.6)): parede(p, 0, L - w, 0, N * fh, b, [J(7.6, y + 1.0, 1.0, 1.0, n=2, cq=0xd4d6d6, fino=1) for y in ly], mat='pastilha', base=0)
        for y in ly:
            p.mat('pastilha', c); p.cx(w + .3, w + 7.0, y - .12, y + .95, -.6, 1.0, .01, 't'); p.mat('reboco', 0xddd5c8); p.cx(w + .3, w + 7.0, y + 2.68, y + 2.84, -.6, 1.0, 0, 't')
            for i in range(5): window(p, dict(n=1, cq=0xcfd2d2, fino=1), w + .35 + i * 1.32, y + .95, .9, 1.32, 1.73)
            for s, x in ((1, w + 6.98), (-1, w + .32)):
                with p.at(mv(x, 0, .9 if s > 0 else -.6, s * math.pi / 2)): window(p, dict(n=1, cq=0xcfd2d2, fino=1), 0, y + .95, 0, 1.45, 1.73)
        for q in 'de':
            with p.lado(q, z1=-.6 if q == 'd' else z): 
                W = D - (.6 if q == 'd' else -z); parede(p, 0, W, 0, N * fh, b if q == 'd' else 0xc9c6c1, [J(k, y + 1.0, 1.3 if i % 3 else .7, 1.05 if i % 3 else .7, n=2 if i % 3 else 1, cq=0xd4d6d6, fino=1) for i, k in enumerate(np.arange(2, W - 2, 3.3)) for y in ly], mat='pastilha', base=0)
                p.mat('pastilha', m); p.cx(W * .52, W * .52 + 1.0, 0, N * fh, 0, .16, 0, 't')
        with p.lado('f'): parede(p, 0, L, 0, N * fh, b, [J(k, y + 1.0, 1.3, 1.05, n=2, fino=1) for k in (1.5, 5, 9, 12) for y in ly], base=0)
        with p.at(mv(w, 0, z)): p.mat('pastilha', b); p.quad((0, 0, 0), (0, 0, 1.8), (0, N * fh, 1.8), (0, N * fh, 0))
        h = N * fh; parapet(p, 0, L, -D, -.6, h, .9, b); p.mat('reboco', b); p.cx(4, 10, h, h + 3, -14, -8); p.mat('zinco', 0xaeb2b3); p.cx(3.9, 10.1, h + 3, h + 3.06, -14.1, -7.9)
    slab(p, 0, L, -3, 0, y1); solid(p, 0, L, -D, 0, -1, H)
def wall_brick(p):
    L = p.L; low_wall(p, 0, L, 2.2, 0x4a3128, 'pedra', capa=0xd9d2c4); p.mat('liso', 0xd8ccb2); [p.cx(x, x + .16, y, y + .16, 0, .012, 0, 't') for x, y in ((.5, 1.7), (1.5, .7), (2.4, 1.6), (.9, .35))]; solid(p, 0, L, -.2, 0, -1, 2.2)
def plot(p):
    L = p.L; ground_mat(p, 0, L, -26, 0, 'concreto', 0xa79a80, .015, 4); ground_mat(p, 7, L - 1, -9, -.9, 'grama', 0xffffff, .04, 3)
    for i in range(int(L / .68)): tire(p, .4 + i * .68, .03, -1.3 + .12 * math.sin(i * 2.1), [0x4a4744, 0xb8b2a4, 0x3a3836, 0x8c4a3a, 0x55524e, 0x6c6a40][i * 7 % 6])
    p.mat('liso', 0x8a8d8e); [p.tube([(x, -.4, -4), (x, 3.4, -4)], .04, 6) for x in (10.4, 14.2)]; p.mat('liso', 0x86c232); p.cx(9.9, 11.3, 1.7, 3.5, -3.98, -3.92); p.mat('liso', 0xd7dbe2); p.cx(11.3, 14.7, 1.7, 3.5, -3.98, -3.92); p.mat('liso', 0x8f97a6); [p.cx(11.6, 14.2 - .4 * (i % 3), 3.2 - i * .16, 3.26 - i * .16, -3.92, -3.915, 0, 't') for i in range(7)]
def parkings(p):
    L = p.L; cs = [0x2f7a6a, 0xc9cbca, 0x3a3c42, 0xf0f0ed, 0x38393d, 0x21493f, 0x1f4d43]; w = L / 7; cover(p, 0, L, -5.4, -.1, 2.85, 0xaeb4b8, 0x24272b, 8, .2)
    for i, c in enumerate(cs):
        a = i * w; p.mat('liso', c); p.cx(a + .02, a + w - .02, 2.5, 3.42, -.1, 0, .006, ''); d = 0xe9e9e4 if c < 0x800000 else 0x4a4a4c; p.mat('liso', [d, 0xe58a2c, 0xe5b43c, 0xd9702c, d, 0xe5b43c, d][i]); q = [.5, .3, .6, .4, .55, .45, .5][i]; p.cx(a + w * (.5 - q / 2), a + w * (.5 + q / 2), 2.98, 3.1, 0, .012, 0, 't'); p.mat('liso', d); p.cx(a + w * .3, a + w * .7, 2.74, 2.79, 0, .01, 0, 't')
    ground_mat(p, 0, L, -9, .9, 'concreto', 0x8d897f, .03); p.mat('liso', 0xe6e6e0)
    for i in range(9): x = 1.2 + i * 2.55; p.cx(x - .05, x + .05, .045, .055, -5.4, -.6)
    for x in np.arange(2, L, 3.1): plan(p, 'vasocapim', x, .35, .9)
def fence_beige(p):
    L = p.L; bg = 0xd9c9ae; low_wall(p, 0, 13.4, .95, 0x8b8580, 'blocos', capa=0xcabfa9); railing_(p, 0, 13.4, 1.0, 1.95, bg, -.07, .11, 'v', 2.7, .016); gate_(p, 13.6, 18.4, 1.95, bg, 2, -.07, .11); low_wall(p, 18.6, L, .75, 0x8b8580, 'blocos', capa=0xcabfa9); railing_(p, 18.6, L, .8, 1.95, bg, -.07, .11, 'v', 2.7, .016); solid(p, 0, L, -.2, 0, -1, 1.9)
    ground_mat(p, 0, 13.4, -6, -.2, 'concreto', 0xd8d3c6, .3); ground_mat(p, 13.4, 18.6, -14, -.1, 'concreto', 0x9a9186, .03); ground_mat(p, 18.6, L, -10, -.2, 'grama', 0xffffff, .05)
    plan(p, 'jeriva', 15.0 - 3.6, -4.6, .62, 1); plan(p, 'palm', 21.4, -4.5, .55, 1); plan(p, 'azaleia', 6.0, -3.0, .9); plan(p, 'ligustro', 9.4, -3.6, .55); plan(p, 'mata2', 27, -11, .8, 1); plan(p, 'ligustro', 24.6, -8, 1.1, 1); plan(p, 'mata2', 13.2, -12, .6, 1); flowerbed(p, 19, 28.6, -1.5, -.6, 7, 3); flowerbed(p, 1, 5, -2.2, -.8, 3, 5)
def oitao(p):
    L, D = p.L, p.D; y = .45; c = 0xe9ddca; mr = 0x4f3527; p.mat('concreto', 0xb5aa98); p.cx(-.2, L + .2, -1.4, y, -D, .4)
    with p.at(mv(0, y, 0)):
        main_body(p, 0, L, -D, 0, 2.95, c, [dict(t='l', x=.95, y=.85, w=2.75, h=1.45, cq=mr), dict(t='o', x=5.0, y=.0, w=L - 5.3, h=2.4, d=1.7, fc=c, piso=0x9a5a44, vs=[P_(6.1, 1.0, 2.1, pc=mr), J(7.6, .9, 1.2, 1.2, n=2, cq=mr)])], [J(2.5, 1, 1.4, 1.2, n=2, cq=mr), J(7, 1, 1.4, 1.2, n=2, cq=mr)], [J(2.5, 1, 1.4, 1.2, n=2, cq=mr), J(7, 1, 1.4, 1.2, n=2, cq=mr)], y0=0); two_slopes(p, 0, L, -D, 0, 2.95, 1.75, .85, 0x8c6f62, wall_of=c, edging=mr); sconce(p, 4.4, 1.9)
    solid(p, 0, L, -D, 0, -1, 3.3)
def moderna(p):
    L, D = p.L, p.D; c = 0xdde0e4; main_body(p, 0, L, -D, 0, 3.5, c, [dict(t='l', x=1.0, y=.9, w=2.4, h=1.5, cq=0xe9e9e8), J(5.0, .9, 1.8, 1.4, n=2, cq=0x35393d), P_(8.2, 1.2, 2.4, pc=0x6a4a35)], [J(2, 1.6, 1.4, .6, n=2)], [J(2, 1.6, 1.4, .6, n=2)]); parapet(p, 0, L, -D, 0, 3.4, .45, c); p.mat('reboco', 0xb9c0c8); p.cx(5.6, 9.4, 3.4, 5.1, -D + .4, -D + 3.2); p.mat('reboco', 0xf0f0ee); p.cx(-.25, L + .25, 3.32, 3.5, -.3, .5, .01, ''); [sconce(p, x, 2.2) for x in (.5, 4.2, 7.4)]; solid(p, 0, L, -D, 0, -1, 3.9)
def wall_modern2(p): L = p.L; low_wall(p, 0, 5.2, .8, 0xe6e6e4); railing_(p, 0, 5.2, .86, 1.8, 0xe0d8c8, -.07, .14, 'v', 2.6); gate_(p, 5.3, 9.6, 1.85, 0xe0d8c8, 2, -.07, .14); low_wall(p, 9.7, L, .8, 0xe6e6e4); ground_mat(p, 0, 5.2, -1.5, -.2, 'grama', 0xffffff, .05); plan(p, 'vasorafis', 2.2, -.9, 1.2)
def wall_cream(p):
    L = p.L; low_wall(p, 0, 17.6, 1.9, 0xe9dfc8, z=0); low_wall(p, 0, 17.6, .5, 0x7d7468, 'pedra', e=.05, z=.05); low_wall(p, 17.6, L, .7, 0xe9dfc8); railing_(p, 17.6, L, .75, 1.8, 0xf1f1ee, -.07, .14, 'v', 2.4); solid(p, 0, L, -.2, 0, -1, 1.9)
    ground_mat(p, 0, L, -8, -.2, 'grama', 0xffffff, .04, 3)
    for t, x, z, s in (('figueira', 14.6, -5.6, .62), ('ligustro', 5.6, -2.2, 1.1), ('mata2', 11.6, -6.6, .7), ('bana', 13, -2.4, .95), ('ligustro', 17.4, -3.4, .9), ('mata2', 27, -7, .7), ('bana', 9.6, -2.4, 1.0), ('bana', 7.9, -3.4, .9), ('bana', 11.2, -3.0, .85), ('mata2', 20, -9, .8), ('platano', 3.2, -7, .8), ('ligustro', 24, -4.5, .8)): plan(p, t, x, z, s, 1)
def cypresses(p):
    for x, h, r in ((.8, 9.5, .75), (2.6, 8.4, .68)):
        rg = np.random.default_rng(int(h * 10)); n, m = 15, 13; f = np.linspace(0, 2 * math.pi, n); t = np.linspace(0, 1, m); a = rg.random((n, m)) * .35 + .8; a[-1] = a[0]; A = np.array([[(x + math.cos(b) * r * a[i, j] * (math.sin(min(1, q * 3.2 + .25) * 1.57) * (1 - q ** 2.2) + .03), .3 + q * h, -.8 - math.sin(b) * r * a[i, j] * (math.sin(min(1, q * 3.2 + .25) * 1.57) * (1 - q ** 2.2) + .03)) for j, q in enumerate(t)] for i, b in enumerate(f)]); p.mat('grama', 0x5a6a48); p.strip_of(A, f, t * h, smooth_i=0, smooth_j=0); p.mat('madeira', 0x5a4636); p.tube([(x, -.4, -.8), (x, .8, -.8)], .1, 7)
def sobrado(p):
    L, D = p.L, p.D; b = 0xf0efec; cz = 0x8f9499; main_body(p, 0, L, -D, 0, 3.0, b, [R_(.5, 3.6, 2.4, pc=0x8b8f93), V_(5.2, .05, 3.4, 2.4, n=3, cq=PR, ramo=0), P_(9.2, 1.0, 2.3, pc=0x4a3528)], [J(3, 1, 1.6, 1.2, n=2, cq=PR)], [J(3, 1, 1.6, 1.2, n=2, cq=PR)])
    with p.at(mv(0, 3.0, 0)): main_body(p, 0, L, -D, -1.2, 3.0, b, [J(1.2, .1, 2.6, 2.2, n=3, cq=PR, ps=0), J(5.4, .9, 1.6, 1.2, n=2, cq=PR), J(8.2, .1, 2.0, 2.2, n=2, cq=PR, ps=0)], [J(2, .9, .9, 1.6, n=1, cq=PR), J(6, .9, 1.6, 1.2, n=2, cq=PR)], [J(2, .9, .9, 1.6, n=1, cq=PR), J(6, .9, 1.6, 1.2, n=2, cq=PR)], y0=0)
    p.mat('reboco', b); p.cx(-.4, L + .4, 2.9, 3.12, -1.3, 1.6, .012, ''); p.cx(-.1, L * .62, 3.12, 3.95, 1.35, 1.5, .01, 'b'); p.cx(-.1, .05, 3.12, 3.95, -1.2, 1.35); p.mat('reboco', cz); p.cx(L * .62, L * .62 + .3, 0, 6.0, -1.2, .5); p.mat('reboco', b); p.cx(-.8, L + .8, 6.0, 6.18, -D - .5, .5, .012, ''); telha(p, (-.7, 6.2, .4), (L + .7, 6.2, .4), (L + .7, 6.9, -D), (-.7, 6.9, -D), 0x9aa0a4, 'fibro')
    p.cx(-.3, L - 2, 2.75, 2.95, 1.5, 6.2, .012, '')
    for x in (.2, 4.6, L - 2.5): p.mat('reboco', b); p.cx(x - .17, x + .17, -.6, 2.75, 5.7, 6.04, .01, 'b')
    p.mat('concreto', 0x9d978b); p.quad((-.3, .03, 6.4), (L - 2, .03, 6.4), (L - 2, .03, 0), (-.3, .03, 0)); solid(p, 0, L, -D, 0, -1, 6)
def jardim(p):
    L = p.L; railing_(p, 0, 8.2, .3, 1.15, 0xeeeeec, 0, .3, 'h', 2.05); low_wall(p, 0, 8.2, .25, 0xd9d5ca); p.mat('reboco', 0xeceae4); p.cx(11.6, 12.0, -.4, 1.5, -.3, .1); ground_mat(p, 0, 8.2, -7.6, -.2, 'grama', 0xffffff, .05, 3); [ground_mat(p, a, b, -13, .1, 'ladrilho', 0xd8c2ac, .05) for a, b in ((8.4, 9.3), (10.3, 11.2))]; ground_mat(p, 9.3, 10.3, -13, .1, 'concreto', 0x8a7f70, .045); ground_mat(p, 12.2, L, -7.6, .1, 'concreto', 0x9d978b, .03); railing_(p, 12.2, 15.4, .1, 2.1, 0x2b2e31, -2, .13, 'v', 1.6)
    flowerbed(p, .5, 8, -1.6, -.5, 8, 11); flowerbed(p, .5, 8, -4.6, -2.2, 6, 12, .8); flowerbed(p, 12.1, 15.6, -5.6, -3.2, 3, 13, .7)
def yellow(p):
    L, D = p.L, p.D; c = 0xeedfae; mr = 0x7a3a24; main_body(p, 0, L - 3.2, -D, 0, 2.9, c, [dict(t='l', x=1.0, y=.85, w=2.0, h=1.4, cq=mr), P_(4.2, 1.1, 2.15, pc=mr), J(5.6, .4, .45, 1.75, n=1, cq=mr), J(6.4, .4, .45, 1.75, n=1, cq=mr)], [J(6, 1, 1.3, 1.1, n=2, cq=mr)], [J(3, 1, 1.4, 1.1, n=2, cq=mr), J(8, 1, 1.4, 1.1, n=2, cq=mr)]); four_slopes(p, 0, L - 3.2, -D, 1.0, 2.95, 1.6, .55, 0x9a7768)
    for x in (.0, 3.6, L - 3.4): p.mat('reboco', 0xf4ecd0); p.cx(x, x + .22, -.4, 2.8, .85, 1.07, .01, 'b')
    p.mat('reboco', c); p.cx(L - .2, L, -.6, 2.5, -7, 0); four_slopes(p, L - 3.2, L, -7, -.2, 2.6, .8, .35, 0x9a7768); p.mat('concreto', 0xa8876e); p.cx(-.2, L - 3.0, -.6, .1, 0, 1.3); solid(p, 0, L, -D, 0, -1, 3)
def sidewalk(red, cor, larg, bands=()):
    def f(p):
        L = p.L; ground_mat(p, 0, L, -larg, -.16, 'ladrilho', cor, .178, 3)
        if red: ground_mat(p, 0, L, -larg * .6, -larg * .6 + .42, 'ladrilho', 0x9c4f44, .203, 3)
        for a, b, c in bands: ground_mat(p, a, b, -larg, -.16, 'concreto', c, .183, 2)
    return f
P = R.put
P('quiosque', 'e', 6, 13, 9.0, 6, kiosk); P('patio', 'e', 3, 19.4, 7.1, 7, yard, cola=1); P('muro branco', 'e', 19.4, 30.2, 7.3, 3, wall_white, cola=1); P('casa branca', 'e', 18.5, 29.8, 12.2, 7, house_white)
P('pizzaria', 'e', 30.8, 43.7, 8.2, 11.5, pizzeria); P('beco', 'e', 43.8, 46.2, 8.6, 12, alley); P('ocre', 'e', 46.3, 61.6, 8.2, 15.4, ocher); P('cobertura carros', 'e', 62.4, 68, 13, 5, cover_cars)
P('muro baixo', 'e', 62.2, 85.0, 7.2, 1, wall_low, cola=1); P('casinha', 'e', 74, 83.6, 14.5, 9, small_house); P('torre', 'e', 88, 106, 7.4, 31, tower12); P('muro tijolo', 'e', 85.0, 88.4, 7.05, 1, wall_brick, cola=1); P('terreno', 'e', 106.6, 130.6, 7.2, 26, plot, cola=1); 
P('vagas', 'd', 4, 27.5, 8.0, 9, parkings); P('cerca bege', 'd', 29, 58.4, 6.9, 14, fence_beige, cola=1); P('oitao', 'd', 45.8, 55.4, 13.4, 14, oitao); P('muro moderna', 'd', 58.6, 71.4, 6.9, 2, wall_modern2, cola=1); P('moderna', 'd', 59.2, 70.8, 8.8, 7, moderna)
P('muro creme', 'd', 71.6, 101, 6.9, 8, wall_cream, cola=1); P('ciprestes', 'd', 98.6, 102.2, 7.8, 2, cypresses, cola=1); P('brasao', 'd', 72.8, 84.2, 13.6, 13, lambda p: (main_body(p, 0, p.L, -13, 0, 5.8, 0xe8dcc0, [J(1.2, 3.8, 1.6, 1.2, n=2), J(4.8, 3.8, 1.6, 1.2, n=2), J(8.2, 3.8, 1.6, 1.2, n=2), V_(1, .1, 3, 2.3, n=3, ramo=0), P_(5.2), J(8, 1, 1.8, 1.2, n=2)], [J(4, y, 1.4, 1.1, n=2) for y in (1, 3.9)], [J(4, y, 1.4, 1.1, n=2) for y in (1, 3.9)]), four_slopes(p, 0, p.L, -13, 0, 5.85, 2.0, .7, 0x84675b), solid(p, 0, p.L, -13, 0, -1, 6)))
P('sobrado', 'd', 104, 115, 15.3, 13, sobrado); P('jardim', 'd', 103, 129, 6.9, 14, jardim, cola=1); P('amarela', 'd', 116.6, 129, 15.3, 12, yellow)
P('calcada ne', 'e', 28, 150, 4.84, 2.2, None, cola=1); P('calcada so', 'd', 6, 134, 4.84, 1.7, None, cola=1)
WORKS = R.obras; WORKS[-2]['fn'] = sidewalk(0, 0x8f887e, 2.2, ((2, 9, 0xa39c90), (58, 77, 0x9d968a))); WORKS[-1]['fn'] = sidewalk(0, 0x857e74, 1.7, ((6, 12, 0xaaa59b), (60, 71, 0x8f8a80)))
P('frente lojas', 'e', 30.8, 61.6, 8.25, 1.3, lambda p: ground_mat(p, 0, p.L, -.1, 1.25, 'ladrilho', 0x9f978b, .19, 3), cola=1)
