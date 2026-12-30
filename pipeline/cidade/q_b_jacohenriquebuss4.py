from district import *
from highlight5_pieces import *
AV, JH, ES = reta((746, 33), (771, -96)), reta((755.7, 34.7), (853, 51.8)), reta((770, -30), (860, -14))
def wing(p):
    L, D = p.L, p.D; H = 3.5; X = [x for x in np.arange(2, L - 3, 4.05) if not 38.2 < x < 51]
    J = [dict(k='c', x=round(float(x), 2), y=1.15, w=2.3, h=1.15, c=0xd9dad6) for x in X]; tall_f = lambda w: [dict(k='m', x=x, y=1., w=.7, h=1.9, c=0xd9dad6) for x in np.arange(1.6, w - 1.5, 2.2)]
    box_(p, (0, L, -D, 0, H), CRE, dict(a=J + [dict(k='V', x=43.4, y=.02, w=3.2, h=2.5, c=0xd9dad6), dict(k='c', x=39.4, y=1.15, w=1.8, h=1.15, c=0xd9dad6), dict(k='c', x=48.6, y=1.15, w=1.8, h=1.15, c=0xd9dad6)], d=tall_f(D), e=tall_f(D), f=[dict(k='c', x=x, y=1.15, w=2.3, h=1.15, c=0xd9dad6, r=2) for x in np.arange(3, 60, 5.4)]), suj=.6, barra=(BGE, 1.6))
    for z in (0, -D / 2): two_slopes(p, 0, L, z - D / 2, z, H, 1.75, .55, 0x8d5c49, 'telha', CRE, 0, 0xcfc6ae)
    [canopy2(p, float(x) - .1, 2.5, 2.5, 0x8d9295) for x in X]; [air_conditioner(p, float(x) + 1.15, 2.72, .0) for x in X]; solid(p, 0, L, -D, 0, -1, H)
    p.mat('reboco', 0xe8e7e2, 5); z0, z1 = .75, 1.2
    p.cx(40, 50, 3.15, 5.0, z0, z1, 0, ''); [(p.cx(x, x + .7, p.low, 3.15, z0, z1, 0, 'cb'), solid(p, x, x + .7, z0, z1, -1, 5)) for x in (40, 49.3)]; nome(p, 'C.E. PROF. HENRIQUE BUSS', 45, 3.85, .52, z1 + .01, 0x9a968c, 8.9, .05)
    p.mat('concreto', 0xaaa69b); p.cx(41, 49, -.7, .0, 0, 1.6, 0, 'tb')
def bloco(p):
    L, D = p.L, p.D; H = 6.1; b = lambda w, m: [dict(k='b', x=w * (i + .5) / m - 1., y=4.7, w=2., h=.7, c=0xb9bcbb) for i in range(m)]
    box_(p, (0, L, -D, 0, H), CRE, dict(a=b(L, 5) + [dict(k='A', x=L / 2 - 1., y=.02, w=2., h=2.5, c=0x8d9295)], d=b(D, 4), e=b(D, 4), f=[]), suj=.6, barra=(BGE, 1.2))
    for q, w, m in (('a', L, 5), ('d', D, 4), ('e', D, 4)):
        with p.lado(q): p.mat('reboco', 0xd6cbad, 5); [p.cx(x - .2, x + .2, p.low, H + .1, 0, .16, 0, 'tb') for x in np.linspace(.2, w - .2, m + 1)]
    platform(p, 0, L, -D, 0, H, .9, CRE, vig=.2, capa=0xb5ab90); four_slopes(p, .9, L - .9, -D + .9, -.9, H + .5, 2.5, .3, 0xb0714f, calhas=0); solid(p, 0, L, -D, 0, -1, H + .4)
    p.mat('concreto', 0xaaa69b); p.cx(L / 2 - 1.6, L / 2 + 1.6, -.7, .0, 0, 1.1, 0, 'tb')
def annex(p): L, D = p.L, p.D; box_(p, (0, L, -D, 0, 3.2), CRE, dict(a=[dict(k='c', x=1.4, y=1.1, w=2, h=1.1), dict(k='A', x=5, y=.02, w=1, h=2.2), dict(k='c', x=7.4, y=1.1, w=2, h=1.1)], d=[dict(k='c', x=x, y=1.1, w=2, h=1.1, r=1) for x in (2, 7, 12)]), suj=.6); two_slopes(p, 0, L, -D, 0, 3.2, 2., .6, 0x8d5c49, 'telha', CRE, 1, 0xcfc6ae); solid(p, 0, L, -D, 0, -1, 3.2)
def front_av(p):
    L = p.L; piso(p, .2, L - 1, -4.3, 0, 'concreto', 0x8f8d87, .12, passo=6); parkings(p, 1.4, 41., -4.2, -.1, 14); parkings(p, 52., L - 6.4, -4.2, -.1, 9)
    dx = (41 - 1.4) / 14; a = 1.4 + dx * 12; [ground_(p, [(a + i * dx + .1, -.1), (a + (i + 1) * dx - .1, -.1), (a + (i + 1) * dx + 1.1, -4.2), (a + i * dx + 1.3, -4.2)], 'liso', 0x3a67a8, .13, 9) for i in (0, 1)]
    for q in ((.2, 41.4), (50.6, L)): piso(p, *q, -6.4, -4.3, 'grama', 0x8b9a5e, .1, passo=7)
    piso(p, 41.4, 50.6, -6.4, -4.3, 'ladrilho', 0xa39c90, .15)
    with p.at(mv(0, 0, -4.35)): net_v(p, .2, 41.4); net_v(p, 50.6, L)
    covered(p, 43.8, 48.2, -5.1, -.1); [flag(p, 51.6 + i * 1.75, -5.3, i) for i in range(4)]; [plan(p, 'vasobuxo', x, -5.1, 1.) for x in (42.4, 49.6)]
    x = 34.6; p.mat('reboco', 0xc9b48c, 5); p.cx(x, x + 1.8, -.4, 2.5, -6.3, -4.6, 0, 'b'); p.mat('concreto', 0xb9b4a8); p.cx(x - .2, x + 2, 2.5, 2.65, -6.4, -4.4); solid(p, x, x + 1.8, -6.3, -4.6, -1, 2.6); p.mat('vidro', 0xffffff, 41.5, 1.2, .9); qd(p, x + .3, x + 1.5, 1.1, 2., -4.58)
    [plan(p, t, x, -5.4, s, 1) for t, x, s in (('ligustro', 9, .5), ('extremosa', 24, .5), ('ligustro', 63, .5), ('extremosa', 79, .5))]; [bush(p, x, -5.5, .9, None, i) for i, x in enumerate((3, 14, 19, 30, 60, 68, 74, 84))]
def front_jh(p):
    L = p.L; m = 37.1; piso(p, 0, L, -6.2, 0, 'grama', 0x8b9a5e, .1, passo=7); piso(p, m - 1.7, m + 1.7, -6.2, .02, 'concreto', 0xaaa69b, .15); net_v(p, 0, m - 1.7); net_v(p, m + 1.7, L)
    p.mat('liso', VTE); [p.cx(x - .06, x + .06, -.3, 2.4, -.12, .0, 0, 'b') for x in (m - 1.7, m + 1.7)]
    for s in (-1, 1):
        with p.at(mv(m + s * 1.6, 0, -.1, math.pi / 2)): railing2(p, .05, 1.55, .15, 2., VTE, 'v', 0, U=1.5, dd=1)
    covered(p, m - 1.4, m + 1.4, -5.3, -.2, 2.8); [bench5(p, m + s * 2.9, -5.2) for s in (-1, 1)]; [vase(p, m + s * 4.4, -5.2, 1) for s in (-1, 1)]
    plan(p, 'jeriva', 3.4, -3, .6, 1); plan(p, 'touceira', 9.5, -4.6, .8); [bush(p, x, -4.9, .9, None, i) for i, x in enumerate((14, 18.5, 23, 27.5, 45, 48.5))]
def park(p):
    L = p.L; piso(p, 0, L, -24, 0, 'concreto', 0xc4ad80, .12, passo=6); piso(p, 0, L, -40, -24, 'grama', 0xa09a66, .1, passo=7); net_v(p, 0, L)
    with p.at(mv(L, 0, 0, math.pi / 2)): net_v(p, 0, 38)
    plan(p, 'mata2', 4, -5.5, .9, 1); plan(p, 'rua', L - 3, -22, .9, 1); plan(p, 'rua', L - 3, -31, .9, 1)
    with p.at(mv(3.4, .1, -8.5)): toys(p)
    x0, x1, z0, z1 = 26.2, 34.4, -13, -6
    p.mat('concreto', 0xb3aea3); p.cx(x0 - .3, x1 + .3, -.4, .2, z0 - .3, z1 + .3, 0, 'b'); four_slopes(p, x0, x1, z0, z1, 2.7, 1.7, .6, 0xa06e58, calhas=0)
    for x in (x0 + .15, (x0 + x1) / 2, x1 - .15):
        for z in (z0 + .15, z1 - .15): p.mat('liso', AMA); p.cx(x - .11, x + .11, .1, 2.7, z - .11, z + .11, 0, 'bc'); solid(p, x - .12, x + .12, z - .12, z + .12, -1, 2.7)
    [bench5(p, x, -9.5) for x in (28.4, 32.2)]; [bench5(p, x, -1.4) for x in (12, 20)]
def yard(p): piso(p, 0, p.L, -p.D, -1, 'concreto', 0x9b978d, .12, passo=7)
def court(p):
    W, D = p.L, p.D; k = lambda w, n: [dict(k='b', x=w * (i + .5) / n - 1.7, y=3.9, w=3.4, h=1.1, c=0xb9bcbb, r=1) for i in range(n)]
    nave(p, W, D, 5.9, 4.0, 0x98463c, 'reboco', vs=dict(d=k(D, 9), e=k(D, 9), f=k(W, 5), a=k(W, 5)[:2] + k(W, 5)[3:] + [dict(k='G', x=W / 2 - 2, y=.02, w=4, h=3.4, c=0x3f68a0, pt=2)]), pil=(0xc9a93a, 5.6, .4), vig=(AMA, (5.75,)), ceiling=0x4a74a8, edging=0xd9b135, n=16, extra=dict(a=lambda w, t: [pierced(p, w * i / 8 + .3, w * (i + 1) / 8 - .3, 6.2, t, 0xd9b135) for i in range(1, 7)]))
B = District(__name__, ficha='jaco_henrique_buss', limits=(438, 548), seed=478, skip_list=['fundos d251', 'casa e23', 'frente e23', 'casa e24', 'frente e24', 'frente e25'])
REMOVED, WORKS = B.build()
REMOVED += [[round(v, 1) for v in world_().b[i][3]] for i in (7777, 7810, 7811, 7831, 7832)]
WORKS += [on_map('escola ala', AV(93.5, -12.6), AV(9.8, -12.6), 19.4, wing, alt=-.15), on_map('escola bloco', JH(26.3, 12.3), JH(48.8, 12.3), 17.8, bloco, alt=-.3), on_map('escola anexo', ES(23, 12.6), ES(34, 12.6), 17, annex)]
WORKS += [on_ground(on_map(n, a, b, D, f, 1)) for n, a, b, D, f in (('escola frente', AV(94.5, -6.05), AV(6.3, -6.05), 6.4, front_av), ('escola lado', JH(.4, 5.9), JH(50.5, 5.9), 6.2, front_jh), ('parquinho', JH(50.5, 5.9), JH(88, 5.9), 40, park), ('escola pátio', JH(27, 31), JH(56, 31), 46, yard))]
WORKS.append(on_map('quadra coberta', ES(86, -3.3), ES(86, 28.7), 50.5, court))
