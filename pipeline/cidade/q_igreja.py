from lightweight import *
from q_fuchter import arched_window, pipe_, pipe, cica, poli, flat, corner_at, cross_mark, telha, ridge, esc, blob_, leaves_
REMOVED = [[-141.1, -42.4], [-125.0, -32.9], [-116.7, -25.7], [-116.6, -19.0], [-103.0, -8.5], [-82.1, 3.0], [-44.6, 35.9], [-14.3, 82.5]]
CU = Street((-135, -64), (-92, -25)); IG = Street((-92, -25), (-6, 64)); MT['verniz'] = 35; GL, BQ, LD = 0xa3b3b6, 0xa59d8d, 0xa7a49c
wall_of = parede
def parede(p, x0, x1, y0, y1, cor, vs=(), z=0, **o):
    wall_of(p, x0, x1, y0, y1, cor, [v for v in vs if v['t'] != 's'], z, **o)
    for i, v in enumerate(v for v in vs if v['t'] == 's'):
        w, h, n, c, k = v['w'], v['h'], v['n'], v['cq'], i % 3
        def g():
            p.mat('alu', c); [p.cx(*u, 0, .04, 0, 't') for u in ((0, .045, 0, h), (w - .045, w, 0, h), (.045, w - .045, h - .045, h), (.045, w - .045, 0, .045))]; [p.cx(w * j / n - .022, w * j / n + .022, .045, h - .045, 0, .035, 0, 'tcb') for j in range(1, n)]
            p.mat('concreto', STONE); p.cx(-.05, w + .05, -.05, 0, 0, .07, 0, 't'); p.mat('vidro', 0xffffff, 41 + k * 97 + .5, w, h); p.quad((.02, .02, .012), (w - .02, .02, .012), (w - .02, h - .02, .012), (.02, h - .02, .012))
        p.piece(('jr', round(w, 2), h, n, c, k), v['x'], v['y'], z, g)
def vase(p, x, z, h=.8, c=0x6b4532):
    def f(): p.mat('liso', c); p.tube([(0, 0, 0), (0, h * .5, 0), (0, h, 0)], [h * .28, h * .42, h * .36], 10, 0, 1)
    p.piece(('vaso', h, c), x, 0, z, f); p.piece(('fvaso',), x, h - .05, z, lambda: leaves_(p, 0, 0, 0, 13, .55, .6, .25, 3, .12)); solid(p, x - .3, x + .3, z - .3, z + .3, -1, h)
def glass_g(p, x0, x1, y, z, h=1.0, passo=1.2, c=GL):
    w = x1 - x0; p.mat('verniz', c); p.quad((x0, y + .05, z), (x1, y + .05, z), (x1, y + h - .05, z), (x0, y + h - .05, z)); p.quad((x1, y + .05, z - .018), (x0, y + .05, z - .018), (x0, y + h - .05, z - .018), (x1, y + h - .05, z - .018)); p.mat('alu', 0xe6e6e3); p.cx(x0, x1, y + h - .05, y + h, z - .045, z + .025)
    [p.cx(x - .025, x + .025, y, y + h - .05, z - .04, z + .02, 0, 'bc') for x in np.linspace(x0 + .025, x1 - .025, max(1, round(w / passo)) + 1)]
def balcony_v(p, x0, x1, y, b, c, h=1.0):
    p.mat('reboco', c); p.cx(x0, x1, y - .22, y + .02, 0, b, 0, 't'); glass_g(p, x0, x1, y + .02, b - .04, h)
    for x, s in ((x0 + .03, -1), (x1 - .03, 1)):
        with p.at(mv(x, 0, b if s > 0 else 0, s * math.pi / 2)): glass_g(p, 0, b, y + .02, 0, h, 2)
def edges(p, C, fn):
    for i, (a, b) in enumerate(zip(C, C[1:] + C[:1])):
        with p.at(mv(a[0], 0, a[1], math.atan2(-(b[1] - a[1]), b[0] - a[0]))): fn(i, math.dist(a, b))
def slatted(p, x0, x1, y0, y1, z, c, passo=.13): fx(p, esc(c, .55), x0, x1, y0, y1, z, z + .02, mt='madeira', t='t'); p.mat('madeira', c); [p.cx(x + .02, x + passo - .02, y0, y1, z + .02, z + .055, 0, 'tcb') for x in np.arange(x0, x1 - passo + .01, passo)]
def clamp(p, xs, y0, y1, z, c, e=.012): p.mat('liso', c); [p.cx(x - e, x + e, y0, y1, z, z + .024, 0, 'tcb') for x in xs]
def piso(p, x0, x1, z0, z1, mt='ladrilho', c=LD, y=.05): ground_mat(p, x0, x1, z0, z1, mt, c, y, 3)
def branco(p):
    L, D = p.L, p.D; F, H, b, bg = -15.6, 9.6, 0xdedcd8, 0xc9bda8
    parede(p, 0, L, p.low, 3.3, bg, [V_(.7, .1, 4.6, 2.7, n=3, pf=1, cq=PR, ramo=0), V_(6.0, .1, 4.6, 2.7, n=3, cq=PR, ramo=1), P_(11.3, 1.1, 2.4, pc=0x3b3f42), R_(12.8, 1.8, 2.5, pc=0xd8d8d4)], suj=.5); clamp(p, [*np.arange(.8, 5.25, .16), *np.arange(6.1, 10.6, .16)], .12, 2.8, .01, 0x25282b)
    [fx(p, 0x25282b, a, a + 4.6, y, y + .035, .0, .035, t='t') for a in (.7, 6.0) for y in (.12, 1.45, 2.76)]
    up = [J(x, y, w, h_, n=n, cq=0xe3e4e2, ps=0, fino=1) for y in (3.62, 6.72) for x, w, h_, n in ((1.0, 2.6, 2.15, 3), (9.4, 2.6, 2.15, 3))] + [J(5.7, y + .85, 1.6, 1.2, n=2, cq=0xe3e4e2, fino=1) for y in (3.62, 6.72)] + [J(13.1, y + .85, 1.2, 1.2, n=2, cq=0xe3e4e2, fino=1) for y in (3.62, 6.72)]
    parede(p, 0, L, 3.3, H, b, up, base=0, suj=.5); [balcony_v(p, a, a + 4.2, y, 1.15, 0xe2e1dd) for a in (.25, 8.6) for y in (3.6, 6.7)]; [slatted(p, a, a + 4.2, y, y + .75, .0, 0x6b4f45) for a in (.25, 8.6) for y in (5.75,)]; slatted(p, 4.5, 8.55, 5.75, 6.5, 0, 0x6b4f45); fx(p, 0xeceae5, 5.0, 8.1, 5.84, 6.42, .05, .1, t='t'); texto(p, 'JVETEC', 6.75, 6.0, .3, .1, 0x5a3038, larg=1.9)
    with p.lado('e', z0=F): parede(p, 0, -F, p.low, H, b, sides([J(x, y, .8, .6, n=1, cq=CI) for y in (2.0, 5.2, 8.2) for x in (2.2, 5.4, 11.6)] + [J(7.7, y, 2.2, 2.1, n=2, cq=0xe3e4e2) for y in (3.62, 6.72)]), suj=.7); [balcony_v(p, 7.2, 10.6, y, .95, 0xe2e1dd) for y in (3.6, 6.7)]; split(p, 13.2, 5.2, 0)
    with p.lado('d', z0=F): parede(p, 0, -F, p.low, H, b, sides([J(x, y, 2.0, 2.1, n=2, cq=0xe3e4e2) for y in (3.62, 6.72) for x in (1.6, 6.6, 11.6)] + [J(3.4, 1.4, 1.6, 1.1, n=2, cq=CI), J(9.4, 1.4, 1.6, 1.1, n=2, cq=CI)]), suj=.6); [balcony_v(p, .3, 14.9, y, 1.1, 0xe2e1dd) for y in (3.6, 6.7)]
    with p.lado('f', z0=F): parede(p, 0, L, 5.2, H, b, sides([J(x, 6.8, 1.4, 1.2, n=2, cq=CI) for x in (2, 6.6, 11)]), base=0)
    parapet(p, 0, L, F, 0, H, .75, b); water_tank(p, 10.4, H, -9.2); bracket(p, 14.6, 5.4)
    main_body(p, 0, L, -D, F, 5.2, 0xd3cfc4, [], sides([J(3, 3.4, 1.6, 1.1, n=2, cq=CI), J(8, 3.4, 1.6, 1.1, n=2, cq=CI)]), sides([J(4, 3.4, 1.6, 1.1, n=2, cq=CI)]), sides([J(x, y, 1.6, 1.1, n=2, cq=CI) for x in (2, 6.6, 11) for y in (3.4, .9)]), suj=.8); parapet(p, 0, L, -D, F, 5.2, .35, 0xd3cfc4, slab=0xa79f86)
    solid(p, 0, L, F, 0, -6, H + .7); solid(p, 0, L, -D, F, -7, 5.5)
def passage(p):
    L = p.L; piso(p, 0, L, -30, 1.15, 'caiado', 0xa58f70, .06)
    for x in (2.0, 3.7): piso(p, x, x + .45, -24, 1.1, 'caiado', 0x927c5f, .075)
    for x, z, s in ((.5, -3, .8), (.4, -7.6, .9), (.6, -14, 1.1), (5.9, -5.0, .8), (5.8, -16, 1.1), (5.7, -22, 1.2), (.6, -21, 1.2)): plan(p, 'tufo', x, z, s, 1)
    plan(p, 'mata2', 3.4, -31.5, .7, 1); plan(p, 'bana', .9, -27, .8, 1)
def boticario(p):
    L, D = p.L, p.D; H, b, md = 7.0, 0xdadbd9, 0x7a5232; tj = 0xdeddd8
    parede(p, 0, 8.4, p.low, 3.5, tj, [J(.7, .75, 2.5, 2.0, n=2, cq=BR, ps=0, fino=1), P_(4.0, 1.15, 2.4, pc=0xe6e6e2), J(5.7, .75, 2.1, 2.0, n=2, cq=BR, ps=0, fino=1)], suj=.3)
    p.mat('liso', 0xc6c5bf); [p.cx(a, c, y, y + .012, 0, .006, 0, 'tdecb') for y in np.arange(.12, 3.45, .16) for a, c in (((0, 8.4),) if y > 2.8 else ((0, .68), (3.25, 3.95), (5.2, 5.65), (7.85, 8.4)) if y > .72 else ((0, 3.95), (5.2, 8.4)))]
    parede(p, 8.4, 16.8, p.low, 3.5, 0x5fa58b, [V_(8.9, .1, 7.4, 2.45, n=5, pf=2, cq=0x39705c, ramo=2)], suj=.2); parede(p, 16.8, L, p.low, 3.5, 0x4f3a2a, [V_(17.4, .1, 7.0, 2.45, n=4, pf=2, cq=md, ramo=1)], suj=.2)
    fx(p, 0x5fa58b, 8.5, 16.7, 2.62, 3.42, 0, .14, t='t'); texto(p, 'oBoticário', 12.6, 2.84, .36, .15, 0xf2f3ef); fx(p, md, 16.9, L - .08, .02, .34, 0, .1, mt='madeira', t='t'); [fx(p, md, x, x + .4, .02, 2.62, 0, .13, mt='madeira', t='t') for x in (16.92, L - .5)]; fx(p, md, 16.9, L - .08, 2.58, 3.45, 0, .1, mt='madeira', t='t'); fx(p, 0x17181a, 17.6, L - .8, 2.7, 3.36, .1, .15, t='t'); texto(p, 'Jéssica Modas', 20.9, 2.9, .34, .16, 0xf2f1ec, deita=.3)
    sa = lambda x: dict(t='o', x=x, y=3.9, w=6.6, h=2.55, d=1.5, fc=0xd1d1ce, piso=0xb4aea2, vs=[J(x + .8, 3.92, 2.6, 2.1, n=3, cq=BR, ps=0, fino=1), J(x + 4.3, 4.75, 1.5, 1.2, n=2, cq=BR, fino=1)])
    parede(p, 0, L, 3.5, H, b, [sa(9.3), sa(17.4), J(2.6, 4.7, 2.6, 1.3, n=3, cq=BR, fino=1)], base=0, suj=.5)
    for x in (9.3, 17.4): corner_at(p, x, x + 6.6, 6.45, 3.3, .85, b, 1.5); p.mat('reboco', 0xe2e2df); p.cx(x - .12, x + 6.72, 3.62, 3.9, 0, .28, 0, 't'); fx(p, 0xd5d6d3, x, x + 6.6, 4.82, 4.9, -.04, .06, t='t'); clamp(p, np.arange(x + .15, x + 6.6, .15), 3.9, 4.82, 0, 0xd5d6d3)
    fx(p, 0xe2e2df, 0, L, 3.5, 3.62, 0, .12, mt='reboco', t='t'); parapet(p, 0, L, -D, 0, H, 1.05, b)
    for q in 'def':
        with p.lado(q): w = L if q == 'f' else D; parede(p, 0, w, p.low, H, 0xd3d3cf, sides([J(x, y, 1.5, 1.1, n=2, cq=CI) for y in (1.5, 4.7) for x in np.arange(2.2, w - 2.5, 4.4)]), suj=.9)
    split(p, 7.2, 4.5, 0); water_tank(p, 6.2, H, -9); solid(p, 0, L, -D, 0, -6, H + 1)
    p.mat('concreto', 0xa3a19a); A = [(6.6, -.17), (9.8, 0), (22.8, 0), (24.8, -.17)]
    for (a, y), (c, z) in zip(A, A[1:]): p.quad((a, y, 1.7), (c, z, 1.7), (c, z, 0), (a, y, 0)); p.quad((a, -.6, 1.7), (c, -.6, 1.7), (c, z, 1.7), (a, y, 1.7))
    for q in ([(6.8, -.17, 1.62), (8.3, -.09, 1.62), (9.8, 0, 1.62), (11.4, 0, 1.62)], [(13.6, 0, 1.62), (15.2, 0, 1.62), (16.8, 0, 1.62), (18.3, 0, 1.62)], [(20.5, 0, 1.62), (22.8, 0, 1.62), (24.7, -.17, 1.62)]): pipe_(p, 0x3a3e42, q, .024, .92); solid(p, q[0][0], q[-1][0], 1.56, 1.68, -1, .95)
def annex_c(p):
    L, D = p.L, p.D; main_body(p, 0, L, -D, 0, 5.4, 0xcfccc3, [], sides([J(3, 3, 1.6, 1.1, n=2, cq=CI)]), sides([J(4, 3, 1.6, 1.1, n=2, cq=CI)]), sides([J(x, y, 1.6, 1.1, n=2, cq=CI) for x in (2, 7.4) for y in (.9, 3.6)])); telha(p, (0, 5.4, -D - .3), (0, 5.4, 0), (L, 6.1, 0), (L, 6.1, -D - .3), 0xa9aaa4, 'fibro'); telha(p, (L, 5.3, .0), (L, 5.3, -D - .3), (0, 5.36, -D - .3), (0, 5.36, 0), 0xa9aaa4, 'fibro'); solid(p, 0, L, -D, 0, -7, 5.6)
def opening57(p):
    L, D = p.L, p.D; parede(p, 0, L, p.low, 3.0, 0xd2cfc6, [R_(1.0, L - 2, 2.5, pc=0xb4b8b9)], suj=.8); p.mat('reboco', 0xc9c6bd); p.cx(0, L, 3.0, 3.12, -.2, .05); main_body(p, .02, L - .02, -D, -.2, 3.0, 0xc9c6bd, suj=.7); telha(p, (0, 3.02, -D), (0, 3.02, -.1), (L, 3.3, -.1), (L, 3.3, -D), 0x8d9293, 'fibro'); solid(p, 0, L, -D, 0, -6, 3.1)
def front_cu(p): piso(p, 0, 6.2, -2.0, .1, c=LD); piso(p, 6.2, 31.2, -2.2, .1, c=LD); piso(p, 31.2, 37.6, -1.3, .1, 'caiado', 0xa58f70); piso(p, 37.6, 53, -1.25, .1, c=LD)
def lottery(p):
    L, D = p.L, p.D; AZ, b, H = 0x1f56a5, 0xdcdedb, 6.9; C = [(0, 0), (9, -.45), (15.5, -3.5), (L, -3.95), (L, -D), (0, -D)]; topo = lambda x: 8.3 - .055 * (L - x)
    def f(i, w):
        t = []
        if i == 0: t = [R_(.9, 4.2, 2.6, pc=0xdfe0de), dict(t='v', x=5.8, y=.04, w=2.3, h=2.6, n=2, pf=1, cq=0x2a2d30, ramo=3)]
        if i == 1: t = [V_(.5, .1, w - 1.0, 2.45, n=4, pf=2, cq=AZ, ramo=3)]
        if i == 2: t = [V_(.35, .75, w - .8, 1.8, n=2, cq=AZ, ramo=3)]
        if i < 3:
            n = max(2, round(w / 1.2)); parede(p, 0, w, p.low, 3.3, AZ if i else b, t, mat='reboco' if i else 'pastilha', suj=.2); parede(p, 0, w, 3.3, H, b, ([J(.6, 3.95, 3.0, 2.2, n=3, cq=0xe2e3e1, ps=0, fino=1), J(5.6, 4.75, 2.2, 1.2, n=2, cq=0xe2e3e1, fino=1)] if i == 0 else [J(.5, 4.7, 2.2, 1.2, n=2, cq=0xe2e3e1, fino=1)] if i == 2 else []), mat='pastilha', base=0, suj=.3)
        else: parede(p, 0, w, p.low, H, 0xd6d8d4, sides([J(3.0, 4.6, 1.5, 1.2, n=2, cq=CI), J(8.6, 4.6, 1.5, 1.2, n=2, cq=CI), J(6.0, 5.2, .7, .6, n=1, cq=CI), J(11.6, 5.2, .7, .6, n=1, cq=CI)] if i == 5 else [J(x, y, 1.5, 1.2, n=2, cq=CI) for x in np.arange(2.4, w - 2, 4.4) for y in (1.3, 4.6)]), suj=.7)
        a, q = C[i][0], C[(i + 1) % 6][0]; p.mat('pastilha' if i < 3 else 'reboco', b); p.quad((0, H, 0), (w, H, 0), (w, topo(q), 0), (0, topo(a), 0)); p.quad((w, H, -.16), (0, H, -.16), (0, topo(a), -.16), (w, topo(q), -.16)); p.mat('zinco', 0xb4b8b9); p.quad((0, topo(a), .02), (w, topo(q), .02), (w, topo(q), -.18), (0, topo(a), -.18))
        if i == 0:
            balcony_v(p, .3, 4.9, 3.75, 1.0, 0xe0e1de); [fx(p, 0xe2e3e1, x, x + .86, 2.84, 3.2, 0, .03, mt='alu', t='t') for x in np.arange(.5, 8.0, .95)]; p.mat('tijovidro', 0x59666b); [p.quad((x + .05, 2.88, .032), (x + .81, 2.88, .032), (x + .81, 3.16, .032), (x + .05, 3.16, .032)) for x in np.arange(.5, 8.0, .95)]
        if i == 1:
            fx(p, AZ, .1, w - .1, 2.62, 3.5, 0, .2, t='t'); fx(p, 0xe9a13b, .1, w - .1, 2.62, 2.68, .2, .21, t='t'); texto(p, 'BOA SORTE LOTERIAS', w / 2, 2.9, .4, .2, 0xf1f2ef, larg=5.6); fx(p, 0xe4e4e0, 5.0, 6.7, .38, .46, .12, .5); [fx(p, 0xe4e4e0, x, x + .07, -.3, .38, .16, .46) for x in (5.1, 6.53)]; solid(p, 5.0, 6.7, .1, .5, -1, .46)
            a, q, d = 1.2, 6.0, .75; p.mat('pastilha', b); p.cx(a, q, 3.75, 4.05, 0, d, 0, 't'); p.cx(a, q, 6.15, 6.4, 0, d, 0, 't'); p.mat('vidro', 0xffffff, 123.5, 1.2, 2.1); [p.quad((x, 4.05, d - .05), (x + 1.2, 4.05, d - .05), (x + 1.2, 6.15, d - .05), (x, 6.15, d - .05)) for x in np.arange(a, q - .1, 1.2)]
            p.quad((a + .04, 4.05, 0), (a + .04, 4.05, d - .05), (a + .04, 6.15, d - .05), (a + .04, 6.15, 0)); p.quad((q - .04, 4.05, d - .05), (q - .04, 4.05, 0), (q - .04, 6.15, 0), (q - .04, 6.15, d - .05)); fx(p, 0xe2e3e1, a, q, 5.35, 5.4, d - .05, d, mt='alu', t='t'); [fx(p, 0xe2e3e1, x - .03, x + .03, 4.05, 6.15, d - .07, d + .01, mt='alu', t='cb') for x in np.linspace(a + .03, q - .03, 5)]
        if i == 2: fx(p, AZ, .0, w, 2.62, 3.5, 0, .12, t='t'); note(p, .5, w - .5, 2.8, 3.35, .12, 0xe8eaec, 2)
        if i < 3: solid(p, 0, w, -.35, 0, -6, 7.4)
    edges(p, C, f); p.mat('concreto', 0xa3a096); flat(p, C, H); telha(p, (.2, 7.0, -D + .4), (.2, 7.0, -7), (L - .2, 7.45, -7), (L - .2, 7.45, -D + .4), 0x9d9d93, 'fibro')
    solid(p, 0, 9, -D, -.5, -6, 7.4); solid(p, 9, L, -D, -3.95, -6, 7.4); bracket(p, 8.6, 6.2, -.4); meter(p, 5.25, 1.3, -.2)
def front_lot(p):
    L = p.L; piso(p, 0, 9.4, -1.9, .3); piso(p, 9.4, 13.4, -3.6, -.4); piso(p, 13.4, L, -4.2, -2.6); piso(p, 0, 9.0, .3, .8, 'concreto', 0xb8b2a4); p.mat('concreto', 0xc9a63c); n = 6
    for i in range(n): p.cx(9.0 * i / n, 9.0 * (i + 1) / n, -.2, .13, .78, .9, 0, 'bed')
def slats(p, x0, x1):
    c = 0xcdc3ab; n = round((x1 - x0) / 2); w = (x1 - x0) / n
    def f():
        p.mat('concreto', c); [p.cx(x + .02, x + .15, .06, 1.38 + .13 * math.cos((x + .08) * math.pi * 2 / w), -.02, .02, 0, 'b') for x in np.arange(0, w - .1, w / 11)]; p.mat('concreto', esc(c, .86)); [p.cx(0, w, y, y + .09, -.06, -.02, 0, 'ed') for y in (.28, 1.05)]; p.cx(0, w, -.4, .1, -.07, .05, 0, 'b'); p.cx(-.06, .06, 0, 1.3, -.11, -.02, 0, 'b')
    for i in range(n): p.piece(('ond', round(w, 3)), x0 + i * w, 0, 0, f)
def fence_c(p):
    L = p.L; slats(p, .15, L); solid(p, 0, L, -.12, .06, -1, 1.45); piso(p, 0, L, 0, .75, 'concreto', 0xaaa595, .04)
    with p.lado('e', z0=-5.4): low_wall(p, 0, 5.4, 1.5, 0xe2e1dc, e=.14); solid(p, 0, 5.4, -.14, 0, -1, 1.5)
    ground_mat(p, .2, L - .1, -20, -.15, 'grama', 0xffffff, .05, 4); piso(p, 11.6, 13, -2.5, -.12, 'ladrilho', 0xa79a86, .07); flowerbed(p, 1, 9, -1.6, -.7, 7, 3, 0); flowerbed(p, 14, 26.5, -1.5, -.8, 8, 5, 0, ('azaleia', 'vasocapim', 'hortensia')); flowerbed(p, 1, 8.5, -9, -6, 6, 8, .5)
    plan(p, 'palm', 3.6, -1.7, .95, 1); plan(p, 'palm', 5.0, -3.6, 1.05, 1); plan(p, 'jeriva', 2.4, -7.2, .85, 1); plan(p, 'figueira', 4.6, -13.5, .9, 1); plan(p, 'arb', 14, -19.5, 1.0, 1); plan(p, 'mata2', 24.5, -19, .8, 1); [cica(p, x, z, k, 2) for x, z, k in ((7.6, -2.6, .9), (10.4, -1.5, .7), (26.3, -2.6, .85))]
def house_c2(p):
    L, D = p.L, p.D; b, mr, tl, tj = 0xd8d1b4, 0x4d3526, 0xc4aa88, 0x9c6a4c; H = 2.75; jm = lambda x, w=1.5, y=1.0, h=1.15: J(x, y, w, h, n=2, cq=mr, fino=1)
    main_body(p, 0, L, -D, 0, H, b, [jm(1.2), jm(4.0, 1.9), P_(7.0, 1.0, 2.15, pc=mr), jm(9.0), jm(11.6)], [jm(2.2), jm(6.0)], [jm(1.4, 2.0), jm(6.4, 1.2)], [jm(3), jm(8)], suj=.5)
    for q, w in (('a', L), ('d', D), ('e', D)):
        with p.lado(q): p.mat('tijolo', 0xb98a6e); [p.cx(u, v, p.low, .7, 0, .05, 0, 't') for u, v in (((0, 6.95), (8.05, L)) if q == 'a' else ((0, w),))]; p.mat('madeira', mr); [p.cx(x, x + .16, 0, H, 0, .09, 0, 't') for x in (0, w * .27, w * .56, w - .16) if not (q == 'a' and 6.8 < x < 8)]; p.cx(0, w, H - .18, H, 0, .09, 0, 't')
    two_slopes(p, 0, L, -D, 0, H, 1.75, .85, tl, wall_of=b, frente=0, edging=mr)
    for x in (0, L): p.mat('madeira', mr); p.cx(x - .06, x + .06, H, H + 1.6, -D / 2 - .08, -D / 2 + .08, 0, 'b')
    p.mat('tijolo', 0xc9805c); p.cx(9.4, 10.3, H + .6, H + 2.9, -6.4, -5.6, 0, 'b'); p.mat('concreto', 0x8f8a80); p.cx(9.3, 10.4, H + 2.9, H + 3.0, -6.5, -5.5)
    with p.at(mv(L, 0, -1.6)): main_body(p, 0, 2.8, -5.2, 0, 2.35, 0xb98a6a, [jm(.6)], [jm(1.6)], [], mat='tijolo'); telha(p, (0, 2.35, .5), (3.3, 2.35, .5), (3.3, 3.1, -2.6), (0, 3.1, -2.6), tl); telha(p, (3.3, 2.35, -5.7), (0, 2.35, -5.7), (0, 3.1, -2.6), (3.3, 3.1, -2.6), tl); ridge(p, (0, 3.12, -2.6), (3.3, 3.12, -2.6), tl); p.mat('tijolo', 0xb98a6a); p._p([(2.8, 2.3, -5.2), (2.8, 2.3, 0), (2.8, 3.02, -2.6)], [(1, 0, 0)] * 3, [(0, 0), (5.2, 0), (2.6, .7)], [(1, 0, 2)]); solid(p, 0, 2.8, -5.2, 0, -2, 2.4)
    with p.at(mv(-3.2, 0, -5.2)): main_body(p, 0, 3.2, -4.6, 0, 2.2, b, [jm(.8)], [], [jm(1.2)], [], suj=.5); telha(p, (-.5, 2.2, .5), (3.2, 2.2, .5), (3.2, 2.75, -4.7), (-.5, 2.75, -4.7), tl); fx(p, mr, -.5, 3.2, 2.06, 2.2, -4.7, .5, mt='madeira'); solid(p, 0, 3.2, -4.6, 0, -2, 2.3)
    solid(p, 0, L, -D, 0, -4, H + .4)
def hall(p):
    L, D = p.L, p.D; b, pe, H = 0xe2e1dd, 0xb3aea5, 3.5; ba = lambda x: dict(t='b', x=x, y=1.35, w=.6, h=1.45, n=7, cq=0xc9cccb)
    fr = [ba(4.0), ba(5.0), ba(14.6), ba(15.6)]; la = [ba(2.0), ba(3.0), P_(6.0, 1.7, 2.3, pc=0xd9d9d5, n=2), ba(10.0), ba(11.0)]
    main_body(p, 0, L, -D, 0, H, b, fr, la, [ba(2.4), ba(3.4), ba(9.6), ba(10.6)], [J(x, 1.4, 1.6, 1.1, n=2, cq=CI, fino=1) for x in (3, 9, 15)], suj=.6)
    for q, w in (('a', L), ('d', D), ('e', D)):
        with p.lado(q): p.mat('granito', pe); [p.cx(u, v, p.low, 1.0, 0, .06, 0, 't') for u, v in (((0, 5.95), (7.75, w)) if q == 'd' else ((0, w),))]
    two_slopes(p, 0, L, -D, 0, H, 1.75, 1.0, 0xb3b7b7, 'fibro', b, 0, 0xd9d9d5); fx(p, 0xdcdcd8, -1.0, L + 1, 3.12, 3.32, .98, 1.02, mt='liso')
    solid(p, 0, L, -D, 0, -4, H + .6)
def front_sal(p):
    L = p.L; piso(p, 0, L, -3.4, .75, 'ladrilho', BQ, .03); piso(p, 0, 2.2, -16, -3.4, 'ladrilho', BQ, .03); piso(p, 22.6, L, -14, -3.4, 'ladrilho', BQ, .03)
    a, z = 22.55, -4.6; gate_(p, a, L - .1, 1.45, 0xdcdedc, 2, z, .13); solid(p, a, L - .1, z - .06, z + .06, -1, 1.45); fx(p, 0xe9ebe8, a + .2, a + 1.7, .9, 1.75, z + .03, z + .06); note(p, a + .35, a + 1.5, 1.45, 1.68, z + .06, 0x6f9a72, 1); fx(p, 0x6fa0b4, a + .55, a + 1.3, 1.05, 1.4, z + .06, z + .066, t='t')
    p.mat('caiado', 0xdedcd5); p.cx(20.6, 25.6, -.3, .2, -2.65, -2.45, 0, 'b'); solid(p, 20.6, 25.6, -2.65, -2.45, -1, .2)
def bamboo_grove(p):
    def f():
        g = np.random.default_rng(4)
        for i in range(14): a, q, e, hh = float(g.uniform(0, 6.28)), float(g.uniform(0, .6)), float(g.uniform(.5, 2.0)), float(g.uniform(5.5, 8.5)); c, s = math.cos(a), math.sin(a); pipe(p, 0x8b9a4c, [(q * c, -.4, q * s), ((q + e * .3) * c, hh * .6, (q + e * .3) * s), ((q + e) * c, hh, (q + e) * s)], .045, 4)
        for i in range(260):
            y = float(g.uniform(2.0, 8.4)); q = .5 + .26 * y; a, t, e = float(g.uniform(0, 6.28)), float(g.uniform(0, 6.28)), float(g.uniform(.6, 1.2)); o = np.array([q * math.cos(a) * float(g.uniform(.3, 1)), y, q * math.sin(a) * float(g.uniform(.3, 1))]); u, v = np.array([math.cos(t), -.35, math.sin(t)]) * e * .5, np.array([-math.sin(t), .3, math.cos(t)]) * e * .15; p.mat('grama', (0x7f9a45, 0x93ab55, 0x6a8639, 0xa5b562)[i % 4]); p.quad(o - u, o - v, o + u, o + v); p.quad(o - v, o - u, o + v, o + u)
    for x, z in ((1.5, -1.5), (4.6, -2.6)): p.piece(('bambu',), x, 0, z, f, mv(0, 0, 0, x)); solid(p, x - .6, x + .6, z - .6, z + .6, -2, 14)
def grotto(p):
    L, D = p.L, p.D; tj, b, H = 0xc27a58, 0xe0dfdb, 4.3; e = .55; floor_ = lambda *q: (p.mat('ladrilho', 0xb3a794), p.cx(*q, 0, 'b')); floor_(-.3, L + .3, -1.6, .06, -D - .3, .3)
    for x in (0, L - e):
        for z in (-e, -D): p.mat('tijolo', tj); p.cx(x, x + e, 0, 2.0, z, z + e, 0, 'bc'); p.mat('concreto', 0xc9c4b8); p.cx(x - .06, x + e + .06, 2.0, 2.14, z - .06, z + e + .06); solid(p, x, x + e, z, z + e, -1, 4)
    def face(w):
        n = 12; r = (w - 2 * e) / 2; m = w / 2; k = 1.75 / r; q = [(m - r * math.cos(t), 2.14 + r * k * math.sin(t)) for t in np.linspace(0, math.pi, n + 1)]; f = lambda g: [(m - (r + g) * math.cos(t), 2.14 + (r * k + g) * math.sin(t)) for t in np.linspace(0, math.pi, n + 1)]; g = f(.32)
        for z, s in ((0, 1), (-e, -1)):
            for (a, c, d, h) in zip(q, q[1:], g[1:], g): p.mat('tijolo', tj); l = [(*v, z + .03 * s) for v in (a, c, d, h)]; p.quad(*(l if s > 0 else l[::-1]))
            for a, c in zip(q, q[1:]): p.mat('reboco', b); l = [(a[0], a[1], z), (c[0], c[1], z), (c[0], H, z), (a[0], H, z)]; p.quad(*(l if s > 0 else l[::-1]))
            for u, v in ((0, e), (w - e, w)): l = [(u, 2.14, z), (v, 2.14, z), (v, H, z), (u, H, z)]; p.quad(*(l if s > 0 else l[::-1]))
        p.mat('tijolo', tj); A = np.array([[(*v, .03), (*v, -e - .03)] for v in q]); p.strip_of(A, np.arange(n + 1) * .5, [0, e], inverse=1); p.mat('reboco', 0xe6e5e1); p.cx(-.08, w + .08, H - .02, H + .14, -.3, .1, 0, 'b')
    for q in 'adef':
        with p.lado(q): face(L if q in 'af' else D)
    n = 7; t = np.linspace(0, math.pi / 2, n); 
    for inverse, k, y0 in ((0, 1, H + .12), (1, .97, H + .02)):
        A = np.array([[(L / 2 + sx * L / 2 * k * math.cos(a), y0 + 1.75 * k * math.sin(a), -D / 2 + sz * D / 2 * k * math.cos(a)) for a in t] for sx, sz in ((-1, 1), (0, 1.0), (1, 1), (1.0, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1))]); p.mat('caiado', 0xe2e1dd if not inverse else 0xcfd6da); p.strip_of(A, np.arange(9) * 2., t * 2.4, inverse=inverse)
    def pin(): p.mat('caiado', 0xe2e1dd); p.cx(-.17, .17, 0, .3, -.17, .17, 0, 'b'); p.tube([(0, .3, 0), (0, 1.0, 0)], [.15, .03], 6); cz()
    def cz(y=1.0, k=1.): p.mat('liso', 0xe6e6e2); p.cx(-.022 * k, .022 * k, y, y + .42 * k, -.022, .022, 0, 'b'); p.cx(-.13 * k, .13 * k, y + .22 * k, y + .27 * k, -.022, .022)
    for x in (.2, L - .2):
        for z in (-.2, -D + .2): p.piece(('pin',), x, H + .12, z, pin)
    with p.at(mv(L / 2, H + 1.8, -D / 2)): cz(0, 1.6)
    r = np.random.default_rng(6)
    for i in range(34):
        u = float(r.uniform(-1, 1)); k = float(r.uniform(0, 1)); x, y, z = L / 2 + u * 2.7, k * 2.5 * (1 - .55 * abs(u)), -D + 1.3 + (1 - k) * 1.0 + float(r.uniform(-.2, .2)); q = float(r.uniform(.38, .7)); c = (0x8d877c, 0x9d978a, 0x7a756c, 0xa8a091)[i % 4]
        def pd(v=i % 4):
            g = np.random.default_rng(v); a, d = np.linspace(0, 2 * math.pi, 7), np.linspace(.05, math.pi - .05, 5); m = g.uniform(.75, 1.15, (7, 5)); m[-1] = m[0]; p.mat('pedra', c); p.strip_of(np.array([[(math.sin(w) * math.cos(o) * m[a_, j], math.cos(w) * .8 * m[a_, j], -math.sin(w) * math.sin(o) * m[a_, j]) for j, w in enumerate(d)] for a_, o in enumerate(a)]), a, d, 0, 0, inverse=1)
        p.piece(('roc', i % 4), x, y, z, pd, mv(0, 0, 0, i) @ np.diag([q, q, q, 1.]))
    p.mat('granito', 0xb1aca1); p.cx(L / 2 - 1.1, L / 2 + 1.1, .85, 1.0, -D + 2.7, -D + 3.5); p.mat('pedra', 0x9d978a); p.cx(L / 2 - .7, L / 2 + .7, .06, .85, -D + 2.8, -D + 3.4, 0, 'bc'); solid(p, L / 2 - 2.9, L / 2 + 2.9, -D + .5, -D + 3.5, -1, 2.4)
    for i in range(22): x, z = L / 2 + float(r.uniform(-1, 1)), -D + float(r.uniform(2.8, 3.4)); p.mat('liso', (0xd9d6d0, 0xc9788a, 0xd8b24a, 0xb8434a)[i % 4]); p.cx(x - .05, x + .05, 1.12, 1.22, z - .05, z + .05); p.mat('grama', 0x5c7f3c); p.cx(x - .012, x + .012, 1.0, 1.12, z - .012, z + .012, 0, 'bc')
    [vase(p, x, z) for x, z in ((-.9, .5), (L + .9, .5), (1.3, -1.6), (L - 1.3, -1.6))]
def galpao(p):
    L, D = p.L, p.D; b, vm, vd, H, n = 0xdacfb8, 0xb5414a, 0x4f7a50, 3.9, 5; e = L / n
    def cover_f():
        p.mat('liso', 0x3a3631); p.quad((0, 0, .004), (1.5, 0, .004), (1.5, .5, .004), (0, .5, .004)); p.mat('concreto', 0xc9bda5); [p.cx(x - .02, x + .02, 0, .5, 0, .05, 0, 'tcb') for x in np.linspace(.02, 1.48, 7)]; [p.cx(0, 1.5, y - .02, y + .02, 0, .045, 0, 'ted') for y in (.02, .25, .48)]
    vs = [J(e * i + e / 2 - .55, 1.35, 1.1, .8, n=2, cq=0x8d8f8c, fino=1, grade=0x6b6e6c) for i in range(2, n)] + [P_(e * 1 + 1.6, 1.8, 2.3, pc=0x6b4a38, n=2), J(e / 2 - .55, 1.35, 1.1, .8, n=2, cq=0x8d8f8c, fino=1, grade=0x6b6e6c)]
    fd = lambda w: sides([J(x, 2.2, 1.6, .8, n=2, cq=CI) for x in np.arange(2.2, w - 2, 5)])
    main_body(p, 0, L, -D, 0, H, b, vs, fd(D), fd(D), fd(L), suj=.9); [p.piece(('cob',), e * i + e / 2 - .75, 2.75, 0, cover_f) for i in range(n)]
    for q, w in (('a', L), ('d', D), ('e', D), ('f', L)):
        with p.lado(q):
            p.mat('reboco', vd); [p.cx(u, v, p.low, .55, 0, .035, 0, 't') for u, v in (((0, e + 1.55), (e + 3.45, w)) if q == 'a' else ((0, w),))]; m = max(2, round(w / 5)); p.mat('reboco', vm); [p.cx(x - .2, x + .2, p.low, H, 0, .16, 0, 't') for x in np.linspace(.2, w - .2, m + 1)]
    k = 10; c = [(1.0 - (D + 2) * i / k, H - .12 + 1.75 * math.sin(math.pi * i / k) ** .85) for i in range(k + 1)]
    for (z, y), (w, h) in zip(c, c[1:]): telha(p, (-.6, y, z), (L + .6, y, z), (L + .6, h, w), (-.6, h, w), 0xc3c8c8, 'fibro'); p.mat('zinco', 0xa7abab); p.quad((L + .6, y - .06, z), (-.6, y - .06, z), (-.6, h - .06, w), (L + .6, h - .06, w))
    p.mat('liso', vm); p.cx(-.62, L + .62, H - .3, H - .06, .98, 1.04); p.cx(-.62, L + .62, H - .3, H - .06, -D - 1.04, -D - .98)
    for x in (-.6, L + .6): [p.quad(*(q if t else q[::-1])) for (z, y), (w, h) in zip(c, c[1:]) for u, t in ((x, x > 0), (x - .03 * (1 if x > 0 else -1), x < 0)) for q in [[(u, y - .24, z), (u, h - .24, w), (u, h, w), (u, y, z)]]]
    p.mat('reboco', b)
    for x, s in ((0, -1), (L, 1)):
        P = [(x, H, .0), *[(x, min(h, 9), z) for z, h in c[1:-1] if -D < z < 0], (x, H, -D)]; F = [(0, i + 1, i) if s < 0 else (0, i, i + 1) for i in range(1, len(P) - 1)]; p._p(P, [(s, 0, 0)] * len(P), [(z, y) for _, y, z in P], [f[::-1] for f in F])
    telha(p, (-.3, 2.75, 2.6), (2 * e + .3, 2.75, 2.6), (2 * e + .3, 3.1, .05), (-.3, 3.1, .05), 0xb4b9b9, 'fibro'); p.mat('zinco', 0x9a9fa0); p.quad((2 * e + .3, 2.69, 2.6), (-.3, 2.69, 2.6), (-.3, 3.04, .05), (2 * e + .3, 3.04, .05)); p.mat('liso', vm); p.cx(-.3, 2 * e + .3, 2.6, 2.74, 2.56, 2.62)
    for x in (0, e, 2 * e): p.mat('liso', vm); p.cx(x - .05, x + .05, -.6, 2.7, 2.4, 2.5, 0, 'b'); solid(p, x - .06, x + .06, 2.38, 2.5, -1, 2.6)
    p.mat('concreto', 0xa49f94); R = [(.2, -.15), (4.6, .02), (9.6, .02)]
    for (a, y), (q, h) in zip(R, R[1:]): p.quad((a, y, 1.7), (q, h, 1.7), (q, h, 0), (a, y, 0)); p.quad((a, -.7, 1.7), (q, -.7, 1.7), (q, h, 1.7), (a, y, 1.7))
    p.quad((9.6, -.7, 1.7), (9.6, -.7, 0), (9.6, .02, 0), (9.6, .02, 1.7)); pipe_(p, vm, [(.3, -.15, 1.62), (1.8, -.09, 1.62), (3.2, -.03, 1.62), (4.6, .02, 1.62), (6.0, .02, 1.62)], .026, .95); solid(p, .3, 6.0, 1.56, 1.68, -1, .95)
    solid(p, 0, L, -D, 0, -5, H + 1)
def front_shed(p):
    L = p.L; piso(p, 0, L, -5.4, .1, 'ladrilho', BQ, .03); r = np.random.default_rng(8)
    for i, (x, z, a, d, h, c) in enumerate(((14.2, -3.6, 1.2, 1.0, 1.0, 0xa9674a), (15.6, -3.7, 1.2, 1.0, .75, 0xb0714f), (17.2, -3.5, 1.1, 1.0, .85, 0x9d9a92))): p.mat('tijolo' if i < 2 else 'bloco', c); p.cx(x, x + a, 0, h, z, z + d, 0, 'b'); solid(p, x, x + a, z, z + d, -1, h)
    A = np.array([[(20.2 + math.cos(a) * 1.4 * (1 - q) * m, .02 + .75 * q ** .8, -3.2 - math.sin(a) * 1.0 * (1 - q) * m) for q in np.linspace(0, 1, 5)] for a, m in zip(np.linspace(0, 2 * math.pi, 13), [*(r.uniform(.85, 1.15, 12)), 1.0])]); A[-1] = A[0]; p.mat('caiado', 0xbfa77d, 7); p.strip_of(A, np.arange(13) * .6, np.arange(5) * .4); solid(p, 19.2, 21.2, -4.0, -2.5, -1, .5)
    p.mat('madeira', 0x9a8058); [p.cx(12.2 + .17 * (i % 4), 12.35 + .17 * (i % 4), .03 + .06 * (i // 4), .08 + .06 * (i // 4), -4.6, -1.9) for i in range(12)]
def tile_long(p):
    L, D = p.L, p.D; main_body(p, 0, L, -D, 0, 3.0, 0xd9d6cc, jan(np.arange(2, L - 2, 4.6), 1.1, 1.6, 1.1), [J(3, 1.1, 1.4, 1.1, n=2, cq=CI, fino=1)], [J(3, 1.1, 1.4, 1.1, n=2, cq=CI, fino=1)], jan(np.arange(3, L - 2, 4.6), 1.1, 1.6, 1.1)); two_slopes(p, 0, L, -D, 0, 3.0, 1.7, .6, 0xa5694c, wall_of=0xd9d6cc, frente=0); solid(p, 0, L, -D, 0, -5, 3.4)
def site_school(p):
    p.mat('zinco', 0x9aa0a2); n = 4; w = p.L / n
    for i in range(n): p.mat('enrolar', (0xa9afb0, 0x9ba2a4)[i % 2], 1, 2.0, w); [p.quad(*q) for q in (((i * w, -.4, .012 * (i % 2)), (i * w + w, -.4, .012 * (i % 2)), (i * w + w, 2.0, .012 * (i % 2)), (i * w, 2.0, .012 * (i % 2))), ((i * w + w, -.4, -.03), (i * w, -.4, -.03), (i * w, 2.0, -.03), (i * w + w, 2.0, -.03)))]
    solid(p, 0, p.L, -.05, .03, -1, 2.0)
    for i in range(2):
        for j in range(6): p.mat('telha', 0xa5694c, 5); p.cx(.5 + i * 1.0, 1.35 + i * 1.0, .03 + j * .1, .11 + j * .1, .5, 1.0, 0, 'b' if j else '')
    solid(p, .5, 2.35, .5, 1.0, -1, .63)
def lamp_post(p): p.mat('concreto', 0xa8a59d); p.tube([(0, -.8, 0), (0, 9.2, 0)], [.17, .1], 4); solid(p, -.14, .14, -.14, .14, -1, 9)
P = CU.put
P('branco', 'd', 4.6, 19.6, 6.9, 27, branco, low=-6.5); P('passagem', 'd', 19.6, 26, 6.9, 1, passage, cola=1); P('boticario', 'd', 26, 51, 7.6, 14.5, boticario, low=-5); P('anexo c', 'd', 39, 51, 22.1, 9, annex_c, low=-3); P('vao', 'd', 51, 56.2, 7.7, 16, opening57, low=-5); P('frente curta', 'd', 4.4, 57.4, 5.65, 1, front_cu, cola=1)
P = IG.put
P('loteria', 'd', -1, 18, 3.4, 20.6, lottery, low=-6); P('frente loteria', 'd', -1, 18, 3.4, 1, front_lot, cola=1)
P('cerca', 'd', 19, 47.5, 2.9, 1, fence_c, cola=1); P('casa do jardim', 'd', 24.5, 38.5, 6.2, 9.6, house_c2, low=-3); P('poste', 'd', 47.8, 48.8, 2.5, .1, lamp_post, cola=1)
P('salao', 'd', 51.5, 71.8, 4.0, 13.5, hall, low=-3); P('frente salao', 'd', 47.6, 74, .9, 1, front_sal, cola=1); P('bambuzal', 'd', 46, 52, 18, 1, bamboo_grove, cola=1)
P('gruta', 'd', 74.6, 82.6, 6.0, 7, grotto, low=-3); P('piso gruta', 'd', 74, 92, .9, 1, lambda p: (piso(p, 0, 18, -5, .6, 'ladrilho', BQ, .03), piso(p, 0, 8.6, -14, -5, 'ladrilho', BQ, .03)), cola=1)
P('galpao', 'd', 91, 116, 6.8, 15.5, galpao, low=-4.5); P('frente galpao', 'd', 92, 117, 1.6, 1, front_shed, cola=1); P('telha longa', 'd', 119.5, 145, 14.2, 7.5, tile_long, low=-4)
E_ = np.array([-16, 14.3]) / math.hypot(16, 14.3); q = lambda t, z: [round(float(v), 3) for v in np.array([8, 62.2]) + E_ * t + np.array([-E_[1], E_[0]]) * z]; OE = [dict(nome='obra da escola', a=q(21.7, -.3), b=q(24.6, -.3), L=2.9, D=1, fn=site_school, cola=1)]
WORKS = CU.obras + IG.obras + OE
