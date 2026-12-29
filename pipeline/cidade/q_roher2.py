from q_roher import *
import q_roher
R = Street((-58, -145), (-135, -64)); REMOVED = [[-98.6, -142.5], [-106.1, -126.5], [-121.5, -108.2], [-131.4, -94.8], [-143.8, -89.7]]
VD = 0x6f9080; VJ = 0x7fa386; BB = 0xe6e6e3
def edplast(p):
    L, D = p.L, p.D; z = -2.8; bg = 0xcfb99a; pr = 0xd8c9aa; mr = 0x5a4a43; T = 4.4; H = 8.5; a0 = 1.25; w = [J(k, 5.6, 1.4, 1.1) for k in (4, 10, 16)]
    main_body(p, .4, L, -D, z, T, 0xd3d0ca, [P_(.75, 1.7, 2.6, pc=0x1f2124), V_(2.5, .3, 2.8, 2.65, n=4, cq=0x3c3e41, ramo=3), V_(6.25, .3, 2.25, 2.65, n=3, pf=1, cq=0x3c3e41, ramo=3), V_(9.6, .3, 2.65, 2.65, n=4, cq=0x3c3e41, ramo=3)], (), (), [PF(3)]); main_body(p, .9, L - .1, -D, z - 1.4, H - .4, pr, [J(1.9, T + .5, 2.0, 1.75, n=2, cq=0xdfe0dd), J(9.6, T + .5, 1.5, 1.75, n=2, cq=0xdfe0dd)], sides(w), sides(w), sides(w[:2]), y0=T)
    p.mat('ladrilho', 0xc9c6bf); [p.cx(x, X, p.low, 3.1, z, z + .06, 0, 'tb') for x, X in ((5.75, 6.6), (8.95, 9.95), (12.7, L))]; p.mat('liso', 0x9a9c9e)
    def barra(): p.mat('liso', 0x8b8e90); p.cx(-.008, .008, .3, 2.95, 0, .016, 0, 'tbc')
    for a, b in ((2.95, 5.7), (6.7, 8.9), (10.05, 12.6)): [p.piece(('br',), x, 0, z - .16, barra) for x in np.arange(a + .1, b, .16)]; p.mat('liso', 0x8b8e90); p.cx(a, b, 1.5, 1.54, z - .17, z - .13, 0, 't'); p.mat('liso', 0x26282a); p.cx(a, b, 2.55, 2.95, z - .13, z - .1, 0, 't'); note(p, a + .1, b - .1, 2.65, 2.85, z - .1, 0xb9bcbd, 1)
    p.mat('concreto', 0xb3aea4); p.cx(2.6, L, -.8, .28, z, z + .5, 0, 'tb'); solid(p, 2.6, L, z, z + .5, -1, .28)
    p.mat('painel', 0x323437, 1); p.cx(0, L, 3.0, 4.42, -.22, 0, 0, ''); p.mat('concreto', 0x9b978f); p.quad((0, 3.05, z), (L, 3.05, z), (L, 3.05, -.2), (0, 3.05, -.2)); p.quad((0, 4.3, -.2), (L, 4.3, -.2), (L, 4.3, z - 1.4), (0, 4.3, z - 1.4)); cl = 0xe4e5e6
    texto(p, 'CASA DAS', 2.05, 3.82, .3, 0, cl, 'ital', larg=1.9); texto(p, 'EMBALAGENS', 2.05, 3.32, .32, 0, cl, 'ital', larg=2.75); p.mat('liso', 0xdadcdd); p.disc(4.75, 3.71, .012, .6, 24, .5); p.mat('liso', 0xb8324a); p.disc(4.75, 3.71, .013, .44, 20, .13); p.mat('liso', 0x2a2c2f); p.cx(4.71, 4.79, 3.3, 4.12, .013, .018, 0, 't')
    texto(p, 'EDPLAST', 7.25, 3.72, .46, 0, cl, 'gorda', larg=3.2); texto(p, 'DESCARTÁVEIS', 7.25, 3.33, .27, 0, cl, 'fina', larg=3.2); note(p, 9.4, 12.3, 3.3, 4.2, 0, 0xb9bcbd, 3)
    for a, b in ((a0, 5.7), (9.15, L - .05)): p.mat('reboco', bg); p.cx(a, b, 7.0, H, z - 1.4, z + .35, 0, 't'); p.mat('zinco', 0x8f8f8c); p.cx(a - .03, b + .03, H, H + .05, z - 1.4, z + .38, 0, 'b')
    p.mat('reboco', bg); p.cx(L - .05, L + .5, 6.6, 8.2, -9, z - .4, 0, 'e'); p.mat('reboco', mr); p.cx(5.7, 9.15, T, H - .1, z - 1.0, z - .5, 0, 't')
    def fin(): p.mat('reboco', mr); p.cx(-.09, .09, T, H - .02, -.5, .3, 0, 'tb')
    for x in np.linspace(5.8, 9.05, 8): p.piece(('ale',), x, 0, z, fin)
    p.mat('vidro', 0xffffff, 44.5, .3, 2); [p.quad((x + .1, T + .2, z - .49), (x + .36, T + .2, z - .49), (x + .36, 6.7, z - .49), (x + .1, 6.7, z - .49)) for x in np.linspace(5.8, 9.05, 8)[:-1]]
    for x in (.5, .85, 1.15): p.piece(('ale',), x, 0, z - .3, fin)
    guard_rail(p, a0, 5.65, T, .75, z + .2, 0x3a3532, 2); guard_rail(p, 9.2, L - .1, T, .75, z + .2, 0x3a3532, 2); split(p, 2.7, 6.1, z - 1.35); split(p, 9.75, 6.2, z - 1.35); reflector(p, (2.2, 5.4, 11), 4.42, -.2)
    p.mat('concreto', 0x9b978f); p.quad((.9, H - .4, z - 1.4), (L - .1, H - .4, z - 1.4), (L - .1, H - .4, -D), (.9, H - .4, -D)); solid(p, .4, L, -D, z, -1, H); solid(p, 0, L, z, 0, 3.0, 4.42); solid(p, a0, L, z, z + .35, 7, H)
def pharmacy(p):
    L, D = p.L, p.D; z = -3.8; T = 4.3; H = 6.55; q = [O_(a, T + .05, b - a, 1.6, 1.3, [J(a + .5, T + .1, b - a - 1.0, 1.35, n=4, cq=0xdfe0dd, ps=0)], fc=0xdcdcd8) for a, b in ((1.05, 3.7), (3.95, 7.0), (7.3, 10.3))]; w = [J(k, 5.0, 1.4, 1.05) for k in (4, 9, 14)]
    main_body(p, .35, L, -D, z, T, BB, [P_(.3, .95, 2.3, pc=0xe2e2de), V_(2.55, .3, 1.95, 2.35, n=2, cq=PR, ramo=0), V_(6.95, .06, 1.95, 2.6, n=2, pf=1, cq=PR, ramo=0), V_(11.75, .06, 2.2, 2.7, n=2, pf=1, cq=0x2a2624, ramo=2)], (), (), [PF(3), PF(11)]); main_body(p, .5, L, -D, z, H, BB, [{**v, 'x': v['x'] - .5, 'vs': [{**u, 'x': u['x'] - .5} for u in v['vs']]} for v in q] + [J(11.3, 5.15, 2.2, 1.1, n=4, cq=0xc9ccca)], sides(w), sides(w), sides(w), y0=T)
    p.mat('reboco', 0xe0e0dc); p.cx(-.5, L + .4, H, 7.15, -D - .4, z + 1.0, 0, ''); p.mat('concreto', 0xa3a098); p.cx(-.55, L + .45, 7.15, 7.23, -D - .45, z + 1.05, 0, 'b'); water_tank(p, 8, 7.2, -14); split(p, 14.4, 5.2, z)
    for a, b in ((1.05, 3.7), (3.95, 7.0), (7.3, 10.3)):
        p.mat('reboco', BB); r = .28; t = np.linspace(0, math.pi / 2, 4); Y = T + 1.65
        for x, s in ((a, 1), (b, -1)): c = [(x + s * r * (1 - math.cos(k)), Y - r * (1 - math.sin(k)), z + .004) for k in t]; [p.quad((x, Y, z + .004), *((c[i], c[i + 1]) if s > 0 else (c[i + 1], c[i])), (x, Y, z + .004)) if 0 else p._p([(x, Y, z + .004), c[i], c[i + 1]], [(0, 0, 1)] * 3, [(0, 0)] * 3, [(0, 1, 2) if s > 0 else (0, 2, 1)]) for i in range(3)]
    p.mat('reboco', 0xdadad6); p.cx(0, L, 2.85, 3.0, z, -.1, 0, ''); p.mat('concreto', 0x9b978f); p.quad((0, T, -.2), (L, T, -.2), (L, T, z), (0, T, z))
    for a, b, k, y in ((0, 1.72, 0x26272a, 2.95), (1.74, 9.46, 0xe3e5e6, 2.95), (9.46, 9.98, 0xb8303c, 2.95), (9.98, 10.4, 0xe3e5e6, 2.95), (10.42, L + .02, 0xdb6a24, 2.9)): p.mat('painel', k, 1); p.cx(a, b, y, T + .08, -.22, 0 if k != 0xdb6a24 else .06, 0, '')
    p.mat('liso', 0x57534c); p.quad((.72, 3.75, .012), (.78, 3.75, .012), (.88, 4.1, .012), (.84, 4.1, .012)); p.quad((.98, 3.75, .012), (1.04, 3.75, .012), (.92, 4.1, .012), (.88, 4.1, .012)); note(p, .3, 1.45, 3.15, 3.65, 0, 0x4c4943, 2)
    p.mat('liso', 0xb03a3c); [p.cx(5.05 + a, 5.05 + b, 3.64 + c, 3.64 + d, 0, .02, 0, 't') for a, b, c, d in ((-.09, .09, -.24, .24), (-.24, -.09, -.09, .09), (.09, .24, -.09, .09))]; p.mat('liso', 0xe3e5e6); p.disc(5.05, 3.64, .025, .07, 8); texto(p, 'AC Farma', 6.45, 3.5, .33, 0, 0x2b7f80, 'gorda', larg=2.0); p.mat('liso', 0xe8dcdc); p.cx(9.55, 9.9, 3.98, 4.05, 0, .01, 0, 't')
    texto(p, 'BODEGA VIEIRA', 13.95, 3.62, .4, .06, 0x2b2422, 'reta', larg=3.7); texto(p, 'CONVENIÊNCIA 24 H', 13.95, 3.3, .17, .06, 0x2b2422, 'fina', larg=1.9); p.mat('liso', 0xe8dccf); p.disc(11.35, 3.64, .072, .47, 18, .41); texto(p, 'B', 11.35, 3.36, .55, .062, 0x2b3550, 'ital')
    zz = z; tl = 0x2d6f72; p.mat('liso', tl); p.cx(1.7, 9.4, 2.62, 2.84, zz, zz + .06, 0, 't'); p.cx(1.7, 2.85, 1.6, 2.62, zz, zz + .04, 0, 't'); p.cx(9.2, 9.42, 1.6, 2.62, zz, zz + .04, 0, 't'); poster(p, 2.15, 2.75, 1.7, 2.55, zz + .04, 0xb83a34, ((.15, .85, .2, .7, 0xd9c9b9),)); poster(p, 4.9, 7.25, .1, 2.62, zz, 0xd3a78c, ((.05, .5, .5, .85, 0xc07a62), (.4, .85, .58, .9, 0xb56a55), (.5, .95, .1, .3, 0xb03c34), (.1, .5, .3, .38, 0xefe3d6)))
    p.mat('liso', 0xb8303c); p.cx(9.42, 10.02, .06, 2.85, zz, zz + .12, 0, 't'); p.mat('liso', 0xe8dcdc); p.disc(9.72, 2.45, zz + .13, .16, 10, .08); p.cx(7.0, 7.12, .02, 2.1, zz + 2.3, zz + 2.45, 0, 'b'); p.mat('liso', 0xb8303c); p.cx(6.98, 7.14, .02, 2.05, zz + 2.28, zz + 2.3, 0, 't')
    for x in (5.5, 9.0): p.mat('liso', 0xdfe2e4); p.quad((x - .28, .02, zz + 2.2), (x + .28, .02, zz + 2.2), (x + .28, 1.0, zz + 2.0), (x - .28, 1.0, zz + 2.0)); p.quad((x + .28, .02, zz + 1.8), (x - .28, .02, zz + 1.8), (x - .28, 1.0, zz + 2.0), (x + .28, 1.0, zz + 2.0)); texto(p, 'E', x, .5, .2, zz + 2.115, 0x8a3038, 'gorda'); solid(p, x - .28, x + .28, zz + 1.8, zz + 2.2, -1, 1)
    p.mat('painel', 0xcf6426, 1); [p.cx(a, b, .05, 2.85, zz, zz + .06, 0, 't') for a, b in ((10.45, 12.05), (14.4, L - .02))]; p.cx(12.05, 14.4, 2.72, 2.85, zz, zz + .06, 0, 't'); p.mat('liso', 0x9c4718); [p.cx(a, b, y, y + .015, zz + .06, zz + .065, 0, 'tb') for a, b in ((10.5, 12), (14.45, L - .05)) for y in np.arange(.3, 2.8, .25)]
    r = np.random.default_rng(4); cs = (0x1f1e20, 0x2a2426, 0x1f1e20, 0x3a2a24, 0x6b2420, 0x24303a)
    for a, b in ((10.6, 11.95), (14.55, L - .1)):
        for x in np.arange(a, b - .15, .24):
            for y in np.arange(.5, 2.5, .4):
                if r.random() < .72: w, h = float(r.uniform(.12, .2)), float(r.uniform(.18, .32)); p.mat('liso', cs[int(r.integers(0, 6))]); p.cx(float(x), float(x) + w, y, y + h, zz + .07, zz + .1, 0, 't')
    reflector(p, (.8,), T + .08, -.2); bracket(p, L - .3, 6.3, z); solid(p, .35, L, -D, z, -1, 7.2); solid(p, 0, L, z, 0, 2.85, T); solid(p, -.5, L + .4, z, z + 1, H, 7.2)
def garagem(p):
    L, D = p.L, p.D; z = -4.6; c = 0xdcdcd8; p.mat('reboco', c); p.cx(-.05, L - .02, 2.9, 3.55, z, 0, 0, ''); p.mat('zinco', 0x8f9294); p.cx(-.08, L, 3.55, 3.59, z, .03, 0, 'b'); p.mat('liso', 0xc9cbc9); [p.cx(x - .05, x + .05, -.8, 2.9, -.5, -.4, 0, 'bc') for x in (.25, 1.0)]
    main_body(p, 0, L, -D, z, 3.55, BB, [V_(1.35, .06, 2.3, 2.35, n=3, pf=1, cq=0x1c1d20, ramo=0)], (), (), [PF(1.5)]); slab(p, 0, L, -D, z, 3.56); t = np.linspace(0, 1, 6); A = [(1.15 - 1.15 * k ** 1.8, 2.9 * k) for k in t]
    p.mat('reboco', BB); [p.quad((.12, a, z), (.12, a, z + 2.6 * (.3 + .7 * u ** 1.6)), (.12, b, z + 2.6 * (.3 + .7 * v ** 1.6)), (.12, b, z)) or p.quad((0, a, z + 2.6 * (.3 + .7 * u ** 1.6)), (0, a, z), (0, b, z), (0, b, z + 2.6 * (.3 + .7 * v ** 1.6))) or p.quad((0, a, z + 2.6 * (.3 + .7 * u ** 1.6)), (.12, a, z + 2.6 * (.3 + .7 * u ** 1.6)), (.12, b, z + 2.6 * (.3 + .7 * v ** 1.6)), (0, b, z + 2.6 * (.3 + .7 * v ** 1.6))) for (_, a), (_, b), u, v in zip(A, A[1:], t, t[1:])]
    balusters(p, .1, L, 3.56, .7, z - .2, 0x3a3836, .2)
    with p.lado('e', .08, L, -D, z): balusters(p, .1, D + z - .1, 3.56, .7, -.1, 0x3a3836, .22)
    solid(p, 0, L, -D, z, -1, 3.6); solid(p, 0, .12, z, z + 1.6, -1, 2.9); solid(p, 0, L, z, 0, 2.9, 3.56); [solid(p, x - .05, x + .05, -.5, -.4, -1, 2.9) for x in (.25, 1.0)]
def yard_store2(p):
    L = p.L; ground_mat(p, 0, L - 12.9, -7.2, 0, 'ladrilho', 0x8f8b84, .185, 3); ground_mat(p, L - 12.9, L, -6.4, 0, 'ladrilho', 0x7f7a72, .185, 3); p.mat('liso', 0xd3d1c8); [p.cx(L - k, L - k + .1, .188, .198, -4.8, -.2, 0, 'b') for k in (3.1, 6.2, 9.3)]
    with p.at(mv(.2, 0, 0, math.pi / 2)): low_wall(p, .5, 2.7, 1.15, 0xe2e1da, e=.14)
    p.mat('liso', 0x2b2c30); p.cx(-.2, .35, .55, 1.15, -4.9, -2.9, 0, ''); [p.cx(x - .03, x + .03, -.3, .55, z - .03, z + .03, 0, 'bc') for x in (-.1, .25) for z in (-4.8, -3.0)]; p.cx(-.24, -.16, 1.15, 1.5, -4.9, -2.9, 0, 'b'); p.mat('liso', 0x2a62a0); p.tube([(1.0, .15, -1.0), (1.0, 1.0, -1.0)], .29, 10, 0, 1); solid(p, .05, .25, -2.7, -.5, -1, 1.2); solid(p, -.25, .35, -4.9, -2.9, -1, 1.5); solid(p, .72, 1.28, -1.28, -.72, -1, 1)
def gate_white(p):
    L = p.L; ground_mat(p, 0, L, -4.4, 0, 'ladrilho', 0x958f84, .185, 3); ground_mat(p, 0, L, -24, -4.4, 'concreto', 0xa29d93, .1, 3); z = -4.6; b = 0xe6e6e3; p.mat('reboco', b); p.cx(3.75, 4.05, -.5, 1.95, z - .15, z + .15, 0, 'b'); p.mat('concreto', 0xb7b3aa); p.cx(4.05, L, -.5, .32, z - .08, z + .08, 0, 'b'); railing_(p, 4.05, L - .02, .35, 1.85, b, z, .11, 'v', 2.2, .02); gate_(p, .05, 3.75, 1.85, b, 2, z, .11); p.mat('liso', 0x26272a); [p.cx(x, x + .2, 1.1, 1.38, z + .03, z + .045, 0, 't') for x in (2.1, 6.2)]
    solid(p, 0, L, z - .1, z + .1, -1, 1.95); [plan(p, t, x, -22.5, s, 1) for t, x, s in (('jeriva', 1.5, .5), ('palm', 3.4, .5), ('ligustro', 5.4, .5), ('ligustro', 6.6, .45))]
def vverde(p, x, y, w, h, z, c=VJ):
    def f():
        p.mat('madeira', c); [p.cx(*q, 0, .06, 0, 't') for q in ((0, .06, 0, h), (w - .06, w, 0, h), (.06, w - .06, 0, .06), (.06, w - .06, h - .06, h), (.06, w - .06, h * .74, h * .74 + .05))]; e = (w - .12) / 4
        for i in range(4): a = .06 + i * e; p.cx(a, a + .035, .06, h - .06, 0, .05, 0, 'tbc'); [p.quad((a + .035, k, .045), (a + e, k, .045), (a + e, k + .075, .012), (a + .035, k + .075, .012)) for k in np.arange(.07, h * .74 - .05, .085)]
    p.piece(('vv', w, h, c), x, y, z, f); vidro(p, x + .05, x + w - .05, y + h * .74, y + h - .05, z + .01, w, h, 53.5)
def townhouse_green(p):
    L, D = p.L, p.D; H = 6.75; y1, y2 = 1.5, 4.5; h0 = [(1.7, y1, 1.45, 1.35), (4.1, y1, 1.45, 1.35), (6.95, y1, 1.45, 1.35), (7.15, y2 + .1, 1.4, 1.4)]; ar = ((1.3, 2.35), (3.8, 2.35)); w = [v for k in (3, 6.5, 10, 13.5) for v in (J(k, 1.5, 1.3, 1.3, cq=VJ), J(k, 4.6, 1.3, 1.3, cq=VJ))]
    main_body(p, 0, L, -D, 0, H, BB, [dict(t='h', x=a, y=b, w=c, h=d, d=.2) for a, b, c, d in h0] + [O_(a, 4.35, c, 1.6, .32, [J(a + .04, 4.42, c - .08, 1.5, n=4, cq=0x5f7a72, ps=0)], fc=0xbfc4be) for a, c in ar], sides(w), sides(w[2:]), sides(w[:4]))
    for a, b, c, d in h0: vverde(p, a, b, c, d, -.18, VJ if b < 3 else 0x5b7f76); p.mat('liso', VD); p.cx(a - .05, a + c + .05, b - .06, b, -.2, .05, 0, 't')
    for a, c in ar:
        t = np.linspace(0, 1, 9); C = [(a + c * k, 5.95 - .42 * (2 * k - 1) ** 2) for k in t]; p.mat('reboco', BB); [p.quad((x0, q0, .003), (x1, q1, .003), (x1, 5.96, .003), (x0, 5.96, .003)) for (x0, q0), (x1, q1) in zip(C, C[1:])]; [p.quad((x1, q1, .003), (x0, q0, .003), (x0, q0, -.3), (x1, q1, -.3)) for (x0, q0), (x1, q1) in zip(C, C[1:])]; p.mat('liso', 0x6d8078); [p.cx(a, a + c, y, y + .02, -.1, -.08, 0, 'tb') for y in np.arange(4.6, 5.7, .2)]
    p.mat('liso', VD); [p.cx(*q, 0, .07, 0, 't') for q in ((-.02, L + .02, 2.98, 3.08), (-.02, L + .02, 1.24, 1.34), (6.2, L + .02, 4.3, 4.4), (-.02, 1.0, 4.35, 4.42), (-.02, 6.25, 6.22, 6.31), (6.16, 6.25, 6.0, 6.31), (6.16, L + .02, 5.96, 6.05), (-.02, L + .02, .0, .1))]; p.cx(1.0, 6.2, 4.12, 4.36, 0, .16, 0, 't')
    with p.lado('d'): p.mat('liso', VD); [p.cx(0, D, y, y + .1, 0, .06, 0, 't') for y in (2.98, 1.24, 4.3)]
    p.mat('liso', 0x9f9795); p.cx(0, L, .1, 1.24, 0, .03, 0, 't'); p.mat('liso', 0x857d7b); [p.cx(x, x + .015, .1, 1.24, .03, .034, 0, 'tb') for x in np.arange(.55, L, .55)]
    with p.lado('d'): p.mat('liso', 0x9f9795); p.cx(0, D, .1, 1.24, 0, .03, 0, 't')
    four_slopes(p, 0, L, -D, 0, 6.95, 1.75, .95, 0x6f6962, 'fibro', 0x5c7a6c, 0); p.mat('reboco', BB); p.cx(-.02, L + .02, H - .02, 6.8, -D, .02, 0, 'cb'); p.mat('reboco', 0xe0e0dc); p.cx(L, L + 1.3, 2.75, 2.88, -5.2, -3.4, 0, 'e'); bracket(p, .4, 6.4, 0); p.mat('liso', 0x2b2c2e); p.cx(5.9, 6.12, 2.3, 2.4, 0, .02, 0, 't'); solid(p, 0, L, -D, 0, -1, 7.5)
def annex(p):
    L, D = p.L, p.D; e = 4.35; c = 0xdedfdd
    main_body(p, 0, e, -D, 0, 3.6, c, [V_(.9, .05, 2.5, 2.4, n=4, pf=2, cq=0x232528, ramo=0)], (), (), [PF(1.5)]); parapet(p, 0, e, -D, 0, 3.55, .12, c, 0x9b9890, 0x5e6062); p.mat('concreto', 0x55534f); p.cx(-.02, e + .02, 2.62, 2.74, 0, .7, 0, 't'); p.mat('liso', 0x2f3133)
    def b(): p.mat('liso', 0x2f3133); p.cx(-.008, .008, .06, 1.35, 0, .016, 0, 'tbc')
    [p.piece(('gp',), x, 0, -.2, b) for x in np.arange(1.0, 3.4, .13)]; p.mat('liso', 0x2f3133); p.cx(.92, 3.38, 1.33, 1.38, -.21, -.17, 0, 't'); poster(p, 1.5, 2.2, 2.1, 2.55, .3, 0xc9ccd0, ((.1, .9, .2, .7, 0x3d4c66),))
    p.mat('reboco', c); p.cx(e, 5.05, p.low, 1.75, -.16, 0, 0, 'b'); p.mat('liso', 0x9f9795); p.cx(e, 5.05, 0, 1.05, 0, .025, 0, 't'); railing_(p, e, L - .04, 1.78, 2.6, 0xe6e6e3, -.08, .1, 'v', 1.6, .012); gate_(p, 5.07, L - .04, 1.76, 0xe6e6e3, 1, -.08, .1); p.mat('concreto', 0x9b968c); p.quad((e, .02, 0), (L, .02, 0), (L, .02, -D), (e, .02, -D)); solid(p, 0, e, -D, 0, -1, 3.7); solid(p, e, L, -.16, 0, -1, 2.6); solid(p, 0, e, 0, .7, 2.6, 2.75)
def fashions(p):
    L, D = p.L, p.D; H = 6.75; F = 4.15; az = 0x5d7285; cz = 0x8b98a3; w = [J(k, 4.9, 1.0, 1.35, cq=0x3f5a60) for k in (3, 7, 11, 15)]
    main_body(p, 0, L, -D, 0, 3.0, 0xd9dad7, [V_(.55, .05, 5.55, 2.6, n=6, pf=3, cq=0x2a2c2f, ramo=1), V_(7.6, .05, 2.05, 2.75, n=2, pf=1, cq=0x1e2022, ramo=1)], (), (), [PF(3), PF(8)]); main_body(p, 0, L, -D, 0, H, 0xe1e2e0, [O_(.55, F + .02, 4.75, 1.72, 1.5, [J(1.35, F + .15, 1.1, 1.4, n=2, cq=0xe3e4e1, ps=0), J(3.6, F + .06, .8, 1.5, n=1, cq=0x2f3b46, ps=0)], fc=cz, rc=cz, piso=cz), J(7.35, 4.6, 1.3, 1.35, n=2, cq=0xe3e4e1, mold=0x55585c)], sides(w), sides(w), sides(w), y0=3.0)
    p.mat('liso', az); [p.cx(x - .09, x + .09, F, F + 1.74, -.2, -.02, 0, 'bc') for x in (.65, 2.35, 4.05)]; p.cx(.3, 5.6, F - .14, F + .06, 0, .22, 0, 't')
    p.mat('reboco', 0xdcddda); p.cx(0, 4.95, H, 7.75, -.2, 0, 0, 'b'); p.cx(4.95, L, H, 7.55, -.2, 0, 0, 'b'); p.mat('liso', 0x4b5350); [p.cx(*q, -.22, .06, 0, '') for q in ((0, 5.0, 7.75, 7.81), (4.95, L, 7.55, 7.61), (0, L, H - .05, H + .05))]
    with p.at(mv(0, 0, -.15)): four_slopes(p, .1, L - .1, -D, -.6, 6.35, 1.9, .6, 0x6b5f56, 'fibro', 0x55504b, 0)
    p.mat('painel', 0x2c2d2f, 1); p.cx(.75, 6.3, 2.85, 3.98, 0, .5, 0, 't'); texto(p, 'Loja moda', 3.6, 3.3, .56, .5, 0xe9e9e7, 'gorda', larg=4.7); texto(p, 'Moda masculina, feminina, perfumaria', 3.5, 3.0, .14, .5, 0xb3b3b0, 'fina', larg=4.6, deita=.3)
    with p.lado('e', .75, 1.4, 0, .5): texto(p, 'Loja', .25, 3.5, .14, 0, 0xb3b3b0, larg=.35); texto(p, 'moda', .25, 3.25, .14, 0, 0xb3b3b0, larg=.4)
    for a, b in ((.6, 1.5), (3.4, 4.35)): poster(p, a, b, .1, 2.5, -.12, 0xd9d9d6, ((0, 1, 0, .24, 0x1f2022), (.3, .7, .72, .95, 0x4c4a48), (.2, .8, .3, .62, 0x77797a))); texto(p, 'MODA', (a + b) / 2, .28, .22, -.093, 0xe9e9e7, 'gorda', larg=b - a - .2)
    p.mat('liso', 0x1f2022); p.cx(5.1, 5.4, .1, 2.5, -.12, -.09, 0, 't'); p.mat('reboco', 0xe6e6e2); p.cx(6.1, 6.45, 0, 2.85, 0, .06, 0, 'tb')
    p.mat('tijolo', 0xa98a68); [p.cx(a, b, p.low, 2.8, 0, .07, 0, 'tb') for a, b in ((6.75, 7.5), (9.75, 10.35))]; p.mat('painel', 0x4a3a36, 1); p.cx(6.55, 10.0, 2.82, 4.3, 0, .85, 0, 't'); p.mat('painel', 0x26272a, 1); p.cx(10.0, 10.12, 2.82, 4.3, 0, .85, 0, 't'); rs = 0xcfa894; p.mat('liso', rs); [p.cx(*q, .85, .86, 0, 't') for q in ((6.65, 9.9, 4.2, 4.22), (6.65, 9.9, 2.9, 2.92), (6.65, 6.67, 2.92, 4.2), (9.88, 9.9, 2.92, 4.2))]
    texto(p, 'Toque', 8.75, 3.62, .34, .85, rs, 'serif', larg=1.25); texto(p, 'DE CARÍCIA', 8.75, 3.22, .27, .85, rs, 'serif', larg=1.75); p.disc(7.45, 3.85, .865, .14, 8, .08); p.tube([(7.45, 3.7, .86), (7.42, 3.15, .86)], .012, 3); [p.quad((7.43, 3.4, .862), (7.43 + s * .16, 3.5, .862), (7.43 + s * .2, 3.44, .862), (7.43 + s * .05, 3.36, .862)) or p.quad((7.43 + s * .05, 3.36, .862), (7.43 + s * .2, 3.44, .862), (7.43 + s * .16, 3.5, .862), (7.43, 3.4, .862)) for s in (-1, 1)]
    p.mat('liso', 0x9d6a62); p.disc(7.1, 2.2, .09, .22, 14); reflector(p, (7.6, 9), 4.3, .1); p.mat('concreto', 0x5a5a57); p.cx(.4, L, 2.74, 2.82, 0, .75, 0, 't'); vase(p, 6.95, .4, 'azaleia', .6, 0x3a2a2c, .2, .6)
    def bal(): ball(p, 0, 0, 0, .13, 0xb8303a, n=6)
    r = np.random.default_rng(2); [p.piece(('balao',), 9.72 + float(r.uniform(-.13, .13)) + .12 * math.sin(i * .35), .2 + i * .085, .3 + float(r.uniform(-.1, .1)), bal) for i in range(24)]
    split(p, 4.75, 5.05, -1.45); bracket(p, L - .3, 6.4, 0); [downspout(p, .1, -.1, 6.3, .06)]; solid(p, 0, L, -D, 0, -1, 7.8); solid(p, .3, L, 0, .85, 2.74, 4.3); solid(p, 9.5, 9.95, .1, .5, -1, 2.3)
def pizzeria(p):
    L, D = p.L, p.D; k = 0x1d1e20; X = [0, 1.75, 3.95, 5.9, 8.9, 11.9, L]; Z = [-D, -7.2, -3.6, 0]
    p.mat('liso', 0x7b766d); p.cx(0, L, p.low, .04, -D, 0, 0, 'b'); p.mat('enrolar', k, 1, 9, 2); p.cx(0, L, p.low, 1.12, -.12, 0, 0, 'b'); p.cx(0, .12, p.low, 1.12, -D, -.12, 0, 'b'); p.mat('liso', k); p.cx(0, L, 1.1, 1.2, -.14, .03, 0, ''); p.cx(-.03, .14, 1.1, 1.2, -D, -.14, 0, ''); p.cx(0, L, 2.42, 2.55, -.12, 0, 0, ''); p.cx(0, .12, 2.42, 2.55, -D, -.12, 0, '')
    [p.cx(max(0, x - .05), min(L, x + .05), 1.2, 2.45, -.12, -.02, 0, 'bc') for x in X]; [p.cx(.02, .12, 1.2, 2.45, z - .05, z + .05, 0, 'bc') for z in Z[1:-1]]
    for i, (a, b) in enumerate(zip(X, X[1:])): vidro(p, a + .05, b - .05, 1.2, 2.42, -.07, 9, 9, clean(91.5 + i * 7))
    with p.lado('e'): [vidro(p, D + a, D + b, 1.2, 2.42, -.07, 9, 9, clean(41.5 + i * 7)) for i, (a, b) in enumerate(zip(Z, Z[1:]))]
    p.mat('reboco', 0x3a3b3d); p.cx(L - .12, L, p.low, 2.5, -D, 0, 0, 'b'); p.mat('reboco', 0x8d5b45); p.quad((.1, 0, -D + .05), (L, 0, -D + .05), (L, 2.6, -D + .05), (.1, 2.6, -D + .05)); y, Y, b = 2.5, 3.5, .35
    telha(p, (-b, y, b), (L + .1, y, b), (L - 1.6, Y, -4), (1.9, Y, -4), 0x4e5053, 'zinco'); telha(p, (-b, y, -D), (-b, y, b), (1.9, Y, -4), (1.9, Y, -D), 0x4e5053, 'zinco'); telha(p, (L + .1, y, b), (L + .1, y, -D), (L - 1.6, Y, -D), (L - 1.6, Y, -4), 0x4e5053, 'zinco'); telha(p, (1.9, Y, -4), (L - 1.6, Y, -4), (L - 1.6, Y + .1, -D), (1.9, Y + .1, -D), 0x4e5053, 'zinco'); p.mat('liso', 0x3a3c3f)
    for i in range(1, 38): x = -b + (L + .1 + b) * i / 38; u = (x + b) / (L + .1 + b); q = min(1, (x + b) / (1.9 + b), (L + .1 - x) / 1.7); p.quad((x - .025, y + .03, b), (x + .025, y + .03, b), (x + .025, y + (Y - y) * q + .03, b - (4 + b) * q), (x - .025, y + (Y - y) * q + .03, b - (4 + b) * q))
    p.mat('painel', 0x1b1c1e, 1); p.cx(.9, 4.65, .1, 1.08, .0, .07, 0, 't')
    with p.at(mv(.75, 0, 0)): texto(p, 'Pizzaria', 2.4, .38, .48, .07, 0xd9d9d6, 'serif', larg=2.5); p.mat('liso', 0xd9d9d6); p.disc(.62, .78, .08, .19, 10); p.disc(.45, .72, .081, .1, 8); p.disc(.8, .72, .081, .1, 8); p.cx(.48, .77, .5, .66, .07, .082, 0, 't'); p.mat('liso', 0xc24a2c); texto(p, 'Vila', .62, .2, .2, .07, 0xc24a2c, 'serif', deita=.2)
    p.mat('liso', 0x18191b); p.cx(5.17, 5.49, p.low, 2.7, .3, .62, 0, 'b'); p.cx(5.15, 5.51, 2.6, 5.35, -.15, 1.3, 0, '')
    for q in 'ed':
        with p.lado(q, 5.15, 5.51, -.15, 1.3): p.mat('liso', 0xd9d9d6); p.disc(.72, 4.75, .02, .2, 10); p.disc(.55, 4.68, .021, .11, 8); p.disc(.9, 4.68, .021, .11, 8); p.cx(.58, .87, 4.42, 4.6, 0, .02, 0, 't'); p.mat('liso', 0xd9732c); p.disc(.72, 4.5, .018, .36, 14, .3); texto(p, 'Vila', .72, 3.72, .42, 0, 0xd2502c, 'serif', deita=.2, larg=.8); texto(p, 'Delivery', .75, 3.2, .16, 0, 0xd2702c, 'reta'); p.mat('liso', 0xd2502c); p.cx(.3, 1.2, 2.88, 2.94, 0, .012, 0, 't')
    main_body(p, 1.2, L - 1, -D - 9, -D, 3.1, 0xcdb79a, (), sides([J(3, 1.2, 1.3, 1)]), sides([J(3, 1.2, 1.3, 1)]), sides([J(3, 1.2, 1.4, 1), J(8, 1.2, 1.4, 1)])); [two_slopes(p, a, b, -D - 9, -D + .3, 3.1, 1.25, .35, 0x9b6a52, 'telha', 0xcdb79a, 1, 0x3a2a20) for a, b in ((1.4, 7.2), (7.6, L - 1.2))]
    solid(p, 0, L, -D, 0, -1, 2.55); [solid(p, 2.2 * k - .1, L - 1.7 * k, -D, -4 * k, 2.4, 2.5 + k) for k in (.3, .6, .9)]; solid(p, 1.2, L - 1, -D - 9, -D, -1, 4); solid(p, 5.15, 5.51, .3, .62, -1, 2.6); solid(p, 5.15, 5.51, -.15, 1.3, 2.6, 5.35)
def corridor_back(p): L = p.L; ground_mat(p, 0, L, -18, 0, 'concreto', 0x97928a, .19, 3); gate_(p, .02, L - .02, 1.9, 0x2e3033, 1, -.5, .1); solid(p, 0, L, -.6, -.4, -1, 1.9)
P = R.put
P('edplast', 'd', 20.3, 33.1, 10.6, 23, edplast); P('farmacia', 'd', 33.2, 49.3, 10.6, 20, pharmacy); P('garagem', 'd', 49.35, 53.3, 10.4, 17, garagem); P('patio lojas 2', 'd', 20.2, 53.5, 7.7, 7.3, yard_store2, cola=1)
P('portao branco', 'd', 53.55, 61.6, 7.7, 24, gate_white, cola=1); P('sobrado verde', 'd', 61.7, 71.8, 7.75, 18, townhouse_green); P('anexo', 'd', 71.9, 77.85, 7.75, 12, annex); P('modas', 'd', 77.9, 88.5, 7.75, 18, fashions); P('corredor', 'd', 88.55, 89.7, 7.75, 18, corridor_back, cola=1); P('pizzaria', 'd', 89.75, 104.5, 8.2, 10, pizzeria)
P('calcada', 'd', 53.5, 105.2, 5.6, 2.2, None, cola=1)
WORKS = R.obras; F = {o['nome']: o for o in WORKS}; F['calcada']['fn'] = piso(0x8d8880, 2.15, ((16.7, 33.3, 0x9a978f), (.4, 15, 0x857f77)))
