from q_hobold import *
from q_phillippi import vd, double, small_roof
from q_nicolau import solar_panel, poli, strokes, slatted as sheet_
from q_junhonw import leaves_, boxwood, pipe, closing, ground_
R = Street((226, -222), (361, -107)); P = R.put; WORKS = R.obras
PR, BR = 0x23262a, 0xe8e6e0; BC = 0xe4e4e0; VDR = 0x2a3238
O_ = lambda x, y, w, h, d, vs=(), **k: dict(t='o', x=x, y=y, w=w, h=h, d=d, vs=list(vs), **k)
VJ = lambda x, y, w, h, n=2, cq=0: J(x, y, w, h, n=n, cq=cq, ps=0)
S = lambda xs, y, w, h, n=2, c=0xd4d6d6: [dict(t='s', x=x, y=y, w=w, h=h, n=n, cq=c) for x in xs]
def panes(p, x0, x1, y0, y1, z=-.07, c=0xc9cdcd, post=1.4):
    n = max(1, round((x1 - x0) / post)); w = (x1 - x0) / n
    def f(): p.mat('alu', c); p.cx(-.02, .02, y0 - .03, y1, -.02, .02, 0, 'b'); p.cx(.02, w - .02, y1 - .04, y1, -.015, .015, 0, 'ed'); vd(p, 0x9fb1b3); double(p, (.03, y0 + .03, 0), (w - .03, y0 + .03, 0), (w - .03, y1 - .05, 0), (.03, y1 - .05, 0))
    for i in range(n): p.piece(('vg', round(w, 3), y0, y1, c), x0 + i * w, 0, z, f)
    p.mat('alu', c); p.cx(x1 - .02, x1 + .02, y0 - .03, y1, z - .02, z + .02, 0, 'b'); solid(p, x0, x1, z - .08, z + .06, -1, y1)
def bloco(p, c, x0, x1, h, z0=-.35, z1=0, mt='reboco'): fx(p, c, x0, x1, -.6, h, z0, z1, mt=mt, t='b'); solid(p, x0, x1, z0, z1, -1, h)
def pillar(p, c, x, z, y, r=.1, mt='reboco', y0=-.5): fx(p, c, x - r, x + r, y0, y, z - r, z + r, mt=mt, t='bc'); solid(p, x - r, x + r, z - r, z + r, -1, y)
def pinecone(p, x, z, h):
    def f(): fx(p, 0xe2e0da, -.14, .14, -.5, h, -.14, .14, mt='reboco', t='b'); fx(p, 0xd8d5cd, -.18, .18, h, h + .05, -.18, .18, mt='reboco'); p.tube([(0, h + .05, 0), (0, h + .12, 0), (0, h + .2, 0), (0, h + .32, 0), (0, h + .4, 0)], [.05, .1, .13, .08, .01], 7)
    p.piece(('pinha', h), x, 0, z, f); solid(p, x - .15, x + .15, z - .15, z + .15, -1, h)
def areca(p, x, z, h=2.6, skip_list=1):
    def f():
        g = np.random.default_rng(skip_list)
        for i in range(7):
            a = i * 2.4; r = .12 + .28 * float(g.random()); q = h * float(g.uniform(.3, .62)); cx, cz = r * math.cos(a), r * math.sin(a); pipe(p, 0x8d8a4e, [(cx, -.1, cz), (cx * 1.7, q, cz * 1.7)], .035, 4, 'madeira')
            leaves_(p, cx * 1.7, cz * 1.7, q, 5, h * .42, h * .36, h * .2, skip_list * 9 + i, .34, (0x5d7a38, 0x6f8c45, 0x4d6a30))
    p.piece(('areca', h, skip_list), x, 0, z, f, mv(0, 0, 0, x * 2.3)); solid(p, x - .3, x + .3, z - .3, z + .3, -1, 1.5)
def agave(p, x, z, k=1.): p.piece(('agave',), x, 0, z, lambda: leaves_(p, 0, 0, .05, 17, .95, .95, .1, 4, .3, (0x7f9a82, 0x8fa88e, 0x6f8a74)), mv(0, 0, 0, x) @ np.diag([k, k, k, 1.]))
def slats(p, x0, x1, y0, y1, z, c, passo=.11, w=.055, e=.04):
    n = max(2, round((x1 - x0) / passo)); q = (x1 - x0) / n; p.piece(('ripa', round(x1 - x0, 2), y0, y1, c), x0, 0, z, lambda: (p.mat('liso', c), [p.cx(i * q, i * q + w, y0, y1, 0, e, 0, 'tb') for i in range(n)]))
def joints(p, x0, x1, y0, y1, z=.012, c=0x6f695f):
    n, m = max(1, round((x1 - x0) / 2)), max(1, round((y1 - y0) / .8)); w, h = (x1 - x0) / n, (y1 - y0) / m
    def f():
        p.mat('concreto', c); r = .009
        for j in range(4): y = .2 * j; p.quad((0, y, 0), (2, y, 0), (2, y + 2 * r, 0), (0, y + 2 * r, 0)); [p.quad((x - r, y, 0), (x + r, y, 0), (x + r, y + .2, 0), (x - r, y + .2, 0)) for x in np.arange(5) * .4 + .1 + .2 * (j % 2)]
    [p.piece(('junta', c), x0 + i * w, y0 + j * h, z, f, np.diag([w / 2, h / .8, 1, 1.])) for i in range(n) for j in range(m)]
def lines(p, L_, w=.05, y=.085, c=0xd9d8d0):
    p.mat('liso', c)
    for a, b in L_:
        a, b = np.array(a, float), np.array(b, float); d = nz(b - a); n = np.array([-d[1], d[0]]) * w; m = max(1, round(np.linalg.norm(b - a) / 2))
        for i in range(m): u, v = a + (b - a) * i / m, a + (b - a) * (i + 1) / m; q = [(k[0], y, k[1]) for k in (u + n, v + n, v - n, u - n)]; p.quad(*(q if np.cross(np.array(q[1]) - q[0], np.array(q[3]) - q[0])[1] > 0 else q[::-1]))
def heap(p, x0, x1, z0, z1, H, c, tel, h, fr=1, b=.55, f=(), d=(), e=(), t=(), bei=0x5a3d2c, mat='reboco', bf=None, y0=None): main_body(p, x0, x1, z0, z1, H, c, f, d, e, t, mat=mat, suj=.5, y0=y0); two_slopes(p, x0, x1, z0, z1, H, h, b, tel, wall_of=c, frente=fr, edging=bei, bf=bf)
def half(p, x0, x1, z0, z1, ya, yb, cor, mt='fibro', b=.35, c=0xe2e0da):
    k = (yb - ya) / (x1 - x0); X0, X1, Z0, Z1 = x0 - b, x1 + b, z0 - b, z1 + b; A, B = ya - k * b, yb + k * b; q = [(X0, A, Z1), (X1, B, Z1), (X1, B, Z0), (X0, A, Z0)]; telha(p, *(q if k == 0 else [q[3], q[0], q[1], q[2]] if k > 0 else [q[1], q[2], q[3], q[0]]), cor, mt)
    p.mat('madeira', c); g = np.array([0, -.16, 0]); u = [np.array(v) for v in q]; p.quad(u[3] + g, u[2] + g, u[1] + g, u[0] + g); [p.quad(u[i] + g, u[(i + 1) % 4] + g, u[(i + 1) % 4] - [0, .01, 0], u[i] - [0, .01, 0]) for i in range(4)]
def wedge(p, x0, x1, z0, z1, y, ya, yb, c, mat='reboco'):
    p.mat(mat, c, 7, 9, 99); q = [(x0, y), (x1, y), (x1, yb), (x0, ya)]
    for z, s in ((z1, 1), (z0, -1)): P_ = [(a, b, z) for a, b in q]; p.quad(*(P_ if s > 0 else P_[::-1]))
    ya > y + .01 and p.quad((x0, y, z0), (x0, y, z1), (x0, ya, z1), (x0, ya, z0)); yb > y + .01 and p.quad((x1, y, z1), (x1, y, z0), (x1, yb, z0), (x1, yb, z1))
def grama(p, x0, x1, z0, z1): ground_mat(p, x0, x1, z0, z1, 'grama', 0xffffff, .05, 3)
def brita(p, x0, x1, z0, z1, c=0xa8a298): ground_mat(p, x0, x1, z0, z1, 'concreto', c, .035, 3)
def loose(p, L_): [plan(p, t, x, z, s, 1) for t, x, z, s in L_]
def woods_(p, L_): loose(p, L_); [ground_mat(p, x - .6, x + .6, z - .6, z + .6, 'grama', 0xffffff, .05, 3) for _, x, z, _s in L_]
def art(p, L_): [plan(p, t, x, z, s) for t, x, z, s in L_]
MC, CV, BG = 0x4a2b2b, 0xd9cfb6, 0xb8a78f
def wall1(p):
    L = p.L; bloco(p, MC, 0, 4, 1.7); bloco(p, MC, 11, 13.2, 1.7); bloco(p, MC, 27.4, L, 1.7, -.2); fx(p, 0x3c2323, 27.4, L, 1.7, 1.74, -.24, .04, mt='reboco')
    for a, b in ((4, 11), (13.2, 21.4)): low_wall(p, a, b, .9, BG, 'blocos', capa=0xcabfa9); panes(p, a + .05, b - .05, .95, 1.6); solid(p, a, b, -.2, 0, -1, 1)
    bloco(p, MC, 21.4, 21.8, 1.9, -.4); ground_mat(p, 21.8, 27.4, -8.6, 0, 'ladrilho', 0xb3a695, .04); grama(p, 13.2, 21.4, -7, -.2); grama(p, 27.6, L, -7, -.25)
    loose(p, (('palm', 15.4, -2.4, .42), ('extremosa', 30.5, -2.8, .7))); [boxwood(p, x, -.95, r) for x, r in ((13.9, .42), (16.8, .36), (18.2, .45), (19.8, .38), (29, .5), (32.6, .42), (34, .5))]
def house1(p):
    L, D = p.L, p.D; H = 3.0; tl = 0x8a5846; bm = 0x5a3826
    w1 = [J(11.6, .95, 1.5, 1.25, cq=CV), J(14.3, .95, .9, 1.25, n=1, cq=CV)]; main_body(p, 0, L, -D, 0, H, BR, [J(1.1, .95, 1.5, 1.25, cq=CV), P_(10.15, .9, pc=0x8a6a48), *w1], S((3, 7), 1, 1.4, 1.1, c=CV), S((2.5, 7), 1, 1.4, 1.1, c=CV), S((3, 8, 12), 1, 1.3, 1.1), suj=.4); two_slopes(p, 0, L, -D, 0, H, 2.0, .7, tl, wall_of=BR, frente=0, edging=bm)
    heap(p, 4.0, 9.8, -4.5, 2.2, H, BR, tl, 1.75, 1, .6, [R_(4.4 - 4, 5.0, 2.5, pc=0xe4e4e0)], bei=bm); aberta(p, 1.1, .95, 1.5, 1.25, CV); aberta(p, 11.6, .95, 1.5, 1.25, CV)
    with p.at(mv(0, 0, 2.2)): fx(p, bm, 6.55, 7.25, 3.55, 4.05, 0, .04, mt='madeira', t='t')
    heap(p, 11.2, L + .1, -4, .02, H, BR, tl, 1.5, 1, .55, bei=bm, bf=1.5); [fx(p, bm, x - .08, x + .08, 0, H - .1, 1.2, 1.36, mt='madeira', t='bc') for x in (11.3, L)]; fx(p, 0xb5a390, 9.8, L + .2, -1.2, .06, 0, 1.6, mt='ladrilho', t='tb')
    solid(p, 0, L, -D, 0, -1, 4.2); solid(p, 4, 9.8, 0, 2.2, -1, 3.6)
def wing1(p):
    L, D = p.L, p.D; H = 3.0; tl = 0x8a5846; bm = 0x5a3826
    main_body(p, 0, L, -D, 0, H, BR, [O_(1.0, .02, 6.2, 2.5, 2.0, [P_(1.5, 1.0, pc=0x8a6a48), J(3.4, .9, 2.4, 1.4, n=3, cq=CV)], fc=BR, piso=0xb5a390), J(9.9, .95, 1.6, 1.25, cq=CV)], S((3, 7), 1, 1.4, 1.1), S((3, 7.5), 1, 1.4, 1.1, c=CV), suj=.4); two_slopes(p, 0, L, -D, 0, H, 2.1, .7, tl, wall_of=BR, frente=0, edging=bm); aberta(p, 9.9, .95, 1.6, 1.25, CV)
    heap(p, 8.2, 13.4, -5, .7, H, BR, tl, 1.7, 1, .6, [J(1.7, .95, 1.6, 1.25, cq=CV)], bei=bm); aberta(p, 9.9, .95, 1.6, 1.25, CV, .7); [fx(p, bm, x - .08, x + .08, 0, 2.52, -.2, -.04, mt='madeira', t='bc') for x in (3.0, 5.2)]; solid(p, 0, L, -D, 0, -1, 4)
def house2(p):
    L, D = p.L, p.D; H = 3.1; c = 0xe6dfcd; w = W = 0xe6e6e2
    main_body(p, 0, L, -D, 0, H, c, [J(1.5, .95, 1.4, 1.2, cq=w), P_(4.45, 1.6, 2.2, pc=w), J(7.6, .95, 1.4, 1.2, cq=w)], S((3, 8), 1, 1.4, 1.1), S((3, 8), 1, 1.4, 1.1), S((3, 7), 1, 1.3, 1.1), suj=.4); four_slopes(p, 0, L, -D, 0, H, 1.35, .6, 0xb9bbb8, 'fibro', 0xe4e2dc)
    [aberta(p, x, .95, 1.4, 1.2, w) for x in (1.5, 7.6)]; [fx(p, 0xc79c78, *q, mt='tijolo', t='b') for q in ((3.7, 4.3, -1, 2.5, 0, 1.15), (6.2, 6.8, -1, 2.5, 0, 1.15))]; fx(p, 0xc79c78, 3.7, 6.8, 2.5, 3.35, .62, 1.15, mt='tijolo'); fx(p, 0xd8cfbd, 3.55, 6.95, 3.35, 3.45, .5, 1.3, mt='reboco'); fx(p, 0xb7ab98, 3.6, 6.9, -1, .08, 0, 1.5, mt='concreto', t='tb'); solid(p, 0, L, -D, 0, -1, 4)
def wall2(p):
    L = p.L
    for a, b in ((0, 3.2), (6.2, L)): low_wall(p, a, b, .3, 0xdad7cf); grade(p, a, b, 1.35, BC, -.07, .33, .13); solid(p, a, b, -.16, 0, -1, 1.35)
    [pinecone(p, x, -.07, 1.45) for x in (.1, 3.2, 6.2, 8.2, L - .1)]; portao(p, 3.35, 6.05, 1.3, BC, 2); brita(p, 3.3, 6.1, -6.9, 0, 0xa79c8c); grama(p, 0, 3.3, -6.9, -.2); grama(p, 6.1, L, -6.9, -.2); loose(p, (('mata2', 1.2, -4.2, .48),)); areca(p, 8.4, -2.0, 2.9, 1); areca(p, 9.4, -3.6, 2.4, 2); boxwood(p, 7.2, -1.1, .4); art(p, (('azaleia', 2.2, -1.2, .8),))
RS = 0xc79da0
def house3(p):
    L, D = p.L, p.D; y = .3; H = 2.95; X = 11.2; tl = 0x514842; br = 0xe6e2dc; w = 0xe8e4de
    with p.at(mv(0, 0, 0)): feet(p, X, D, y)
    main_body(p, X, L, -D + 1.5, -3.2, 2.7, RS, [P_(1.0, .95, pc=w), J(3.0, 1.1, 1.6, 1.1, cq=w)], S((3,), 1, 1.3, 1.1), suj=.4)
    a = [J(1.5, .8, 1.5, 1.3, cq=w), J(4.9, .75, 1.5, 1.2, n=2, cq=w), J(8.1, .8, 1.5, 1.3, cq=w)]
    with p.at(mv(0, y, 0)):
        planks(p, 0, X, -D, 0, H, RS, a, S((3, 8), 1, 1.3, 1.1), S((3, 8), 1, 1.3, 1.1), S((3, 7), 1, 1.3, 1.1)); two_slopes(p, 0, X, -D, 0, H, 2.2, .7, tl, wall_of=RS, edging=0xd9d2c8, bf=.9); gable(p, 0, X, H, 2.2, RS); eaves(p, 0, X, H, 2.2, .92, .7, br); fx(p, br, 0, X, H - .05, H + .05, 0, .035, t='t')
        t = np.linspace(0, math.pi, 11); r = .75; cx, cy = 5.65, 1.95; p.mat('vidro', 0xffffff, 41.5, 1.5, .75); q = [(cx + r * math.cos(k), cy + r * math.sin(k)) for k in t]; p._p([(a_, b_, .012) for a_, b_ in q], [(0, 0, 1)] * 11, [(a_ - cx + r, b_ - cy) for a_, b_ in q], [(0, i, i + 1) for i in range(1, 10)]); p.mat('liso', w); p.tube([(a_, b_, .02) for a_, b_ in q], .05, 5); fx(p, w, cx - .02, cx + .02, cy, cy + r, .012, .04, t='t'); fx(p, w, cx - r, cx + r, cy - .06, cy + .03, 0, .05, t='t')
        [aberta(p, x, .8, 1.5, 1.3, w) for x in (1.5, 8.1)]
    half(p, X + .1, L, -D + 1.5, .2, 3.35, 2.75, tl, 'fibro', .3, 0xcfc4ba); [pillar(p, w, x, .1, 2.8, .09, 'liso') for x in (X + .5, 13.9, L - .1)]; fx(p, 0xb3a392, X, L, -1, .05, -3.2, .3, mt='ladrilho', t='tb'); railing_(p, X + .6, 13.8, .1, .85, w, .1, .13, 'v', 1.6); solid(p, X + .5, 13.9, .05, .15, -1, .9)
    solid(p, 0, X, -D, 0, -1, 4); solid(p, X, L, -D + 1.5, -3.2, -1, 3)
def wall3(p):
    L = p.L; grade(p, 0, 12.6, 1.2, BC, -.07, .1); solid(p, 0, 12.6, -.12, -.02, -1, 1.2); low_wall(p, 0, 12.6, .12, 0xb8b2a6); portao(p, 12.7, L - .1, 1.2, BC, 2); brita(p, 12.6, L, -7.9, 0); grama(p, 0, 12.6, -7.9, -.18)
    n = 4; p.mat('liso', 0x2b3620); [p.cx(.2 + i * 1.7, .2 + (i + 1) * 1.7, -.3, 1.05 + .06 * (i % 2), -.95, -.55, 0, 'b') for i in range(n)]; [plan(p, 'sebe', .6 + i * .85, -.75, 1.35) for i in range(8)]; solid(p, .1, 7, -1.1, -.4, -1, 1.3)
    areca(p, 1.6, -2.4, 3.0, 1); areca(p, 4.6, -2.7, 2.6, 2); art(p, (('hortensia', 9.2, -1.2, .9), ('azaleia', 11, -1.3, .8)))
def royal_palms(p): woods_(p, (('palm', 2, -3, 1.35), ('palm', 9.5, -4.2, 1.25), ('mata2', 14, -2, .6)))
def house4(p):
    L, D = p.L, p.D; w = 0xe0e1df; main_body(p, 0, L, -D, 0, 3.3, BR, [VJ(.5, .05, 1.9, 2.4, 2, PR), dict(t='o', x=3.2, y=.02, w=4.3, h=2.6, d=4.2, fc=0xd6d4ce, piso=0x9c978d)], S((3, 7), 1.1, 1.5, 1.0), S((3, 7), 1.1, 1.5, 1.0), S((2, 5), 1, 1.4, 1), suj=.4)
    main_body(p, 0, L, -D, -1.1, 6.7, BR, [J(.6, 4.45, 1.5, 1.3, cq=w), J(3.6, 3.5, 1.7, 2.25, n=2, cq=w, ps=0), J(6.6, 4.45, 1.5, 1.3, cq=w)], S((3, 7), 4.4, 1.5, 1.1), S((3, 7), 4.4, 1.5, 1.1), S((2, 5), 4.4, 1.4, 1.1), y0=3.3, suj=.4)
    fx(p, 0xe4e3df, -.1, L + .1, 3.15, 3.42, -1.1, .75, mt='reboco'); fx(p, 0xe4e3df, -.75, L + .75, 6.65, 6.87, -D - .6, .75, mt='reboco'); fx(p, 0xe4e3df, -.1, L + .1, 6.87, 7.15, -D, 0, mt='reboco', t='b'); fx(p, 0x9da1a3, .1, L - .1, 7.15, 7.17, -D + .2, -.2, mt='concreto', t='tbedf')
    railing_(p, 0, L, 3.55, 4.4, 0xe9e9e6, .65, .12, 'v', 2.2)
    for x, r in ((.0, math.pi / 2), (L, math.pi / 2)):
        with p.at(mv(x, 0, .65, r)): railing_(p, 0, 1.7, 3.55, 4.4, 0xe9e9e6, 0, .12, 'v', 1.7)
    for x in (2.75, 7.75): fx(p, 0xdedcd6, x, x + .3, -.5, 3.15, .3, .6, mt='reboco', t='bc'); solid(p, x, x + .3, .3, .6, -1, 3)
    solid(p, 0, 3.2, -D, 0, -1, 7); solid(p, 3.2, 7.5, -D, -4.2, -1, 7); solid(p, 7.5, L, -D, 0, -1, 7); solid(p, 3.2, 7.5, -4.2, 0, 3.1, 7)
def wall4(p):
    L = p.L; [(low_wall(p, a, b, .8, 0xe2e0da), solid(p, a, b, -.16, 0, -1, .85)) for a, b in ((0, 3), (7.3, L))]
    for x in (2.95, 7.05): bloco(p, 0xe4e3de, x, x + .35, 2.6, -.4, .0)
    fx(p, 0xe4e3de, 2.8, 7.55, 2.6, 2.85, -.6, .1, mt='reboco'); portao(p, 3.32, 7.03, 2.2, BC, 2); brita(p, 0, L, -6.4, -.1, 0xb5b0a7); art(p, (('vasocapim', .8, -5.6, 1.1), ('buxinho', 1.0, -1.0, 1.0), ('buxinho', 8.6, -1.0, .9)))
CB = 0x8b8378
def galpao(p):
    L, D = p.L, p.D; H = 7.1; h = 1.8; bs = lambda x, y, w, k: dict(t='b', x=x, y=y, w=w, h=k, n=4, cq=0x5b6166)
    f = [dict(t='r', x=3.2, y=.02, w=8.8, h=5.4, pc=0xb4b9bb, passo=.3), bs(13.4, 1.5, 1.9, 1.1), dict(t='p', x=16.1, y=.02, w=1.0, h=2.2, pc=0x6d7376), bs(13.4, 4.7, 1.9, .9), bs(15.9, 4.7, 1.9, .9), bs(.7, 4.7, 1.8, .9)]
    main_body(p, 0, L, -D, 0, H, CB, f, [], [], S((3, 9, 14), 4.4, 2.2, .9, 3), mat='concreto', suj=.5); two_slopes(p, 0, L, -D, 0, H, h, .45, 0x8f9393, 'fibro', wall_of=CB, edging=0x2b2c2d, bf=.6); main_body(p, 0, L, -D, -D + .3, H, CB, y0=H - .1)
    for q in 'ed':
        with p.lado(q, 0, L): sheet_(p, D, 2.2, H, .03, 0xa3a8a9)
    for a, b, u, v in ((.5, 3.15, .1, 4.6), (12.4, 13.3, .1, 7), (13.4, 15.9, 2.7, 4.6), (4.2, 11.8, 5.5, 7.0), (17.4, 18.3, .1, 4.6), (.5, 3.1, 5.7, 7), (13.4, 18, 5.7, 7)): joints(p, a, b, u, v)
    [fx(p, 0xb9b3a8, x, x + .42, -.8, H + k, 0, .1, mt='concreto', t='tb') for x, k in ((0, 0), (2.7, .35), (12.1, .95), (L - .42, 0))]; fx(p, 0xb9b3a8, 0, L, H - .15, H + .12, 0, .08, mt='concreto', t='t'); p.mat('alu', 0x8f9496); p.cx(3.25, 11.95, 2.68, 2.78, -.16, -.08, 0, 't'); p.cx(7.55, 7.65, .1, 5.4, -.16, -.08, 0, 't')
    fx(p, 0x7a5236, 12.7, 18.2, 2.72, 2.92, 0, 1.5, mt='madeira', t='t'); [fx(p, 0x5d3d28, x, x + .1, 2.6, 2.72, 0, 1.45, mt='madeira', t='t') for x in (12.9, 14.6, 16.3, 18.0)]; [p.tube([(x + .05, 3.9, .02), (x + .05, 2.92, 1.3)], .015, 4) for x in (12.9, 18.0)]
    g = np.random.default_rng(5)
    for i in range(9): y = .5 + i * .75; r = float(g.uniform(.45, .7)); cx = L - .35 + float(g.uniform(-.15, .15)); poli_ = [(cx + r * u * math.cos(a), y + r * 1.15 * u * math.sin(a)) for n, a in enumerate(np.linspace(0, 2 * math.pi, 15)[:-1]) for u in [float(g.uniform(.95, 1.1)) if n % 2 else float(g.uniform(.6, .8))]]; p.mat('grama', (0x9fb873, 0x86a55a, 0xb0c07e)[i % 3]); poli(p, poli_, .13 + .012 * i)
    solid(p, 0, L, -D, 0, -1, 8)
SL, TJ, PB = 0xc9ab96, 0xa4694c, 0xe2dfd8; FH = 2.95
def tower(p):
    L, D = p.L, p.D; y1 = 3.5; N = 8; H = y1 + N * FH; a0, a1 = 6.2, 10.3; ys = [y1 + i * FH for i in range(N)]
    main_body(p, 0, L, -D, 0, y1, PB, [dict(t='r', x=.9, y=.02, w=4.4, h=2.7, pc=0xe2e3e2, passo=.25), VJ(11.3, .75, 2.2, 2.4, 2, PR)], S((3, 8), 1, 1.6, 1), S((3, 8), 1, 1.6, 1), S((3, 8), 1, 1.6, 1), mat='pastilha', suj=.3)
    vs = [v for y in ys for v in S((1.1, 11.5), y + .1, 3.7, 2.3, 3, PR) + S((7.45,), y + 1.0, 1.6, 1.15, 2)]; sd = [v for y in ys for v in S((2.2, 9.6), y + 1.0, 1.4, 1.1, 2) + S((6.4,), y + 1.4, .7, .7, 1)]
    main_body(p, 0, L, -D, 0, H, PB, [v for v in vs if v['w'] != 1.6], sd, sd, [v for y in ys for v in S((1.6, 6.2, 9, 13.4), y + 1.0, 1.4, 1.1, 2)], y0=y1, mat='pastilha', suj=.3)
    fx(p, SL, a0, a1, y1 - .1, H + 1.3, 0, .3, mt='pastilha', t='tb')
    with p.at(mv(0, 0, .3)): main_body(p, a0, a1, -.05, 0, H, SL, [v | dict(x=v['x'] - a0) for v in vs if v['w'] == 1.6], y0=H - .02, mat='pastilha')
    for x0, x1 in ((-.04, .42), (L - .42, L + .04)): fx(p, TJ, x0, x1, -1, H + .9, -.45, .05, mt='tijolo', t='b')
    for x in (a0 - .34, a1): fx(p, TJ, x, x + .34, y1, H + .9, 0, .16, mt='tijolo', t='tb')
    u = np.linspace(0, 1, 15); onda = lambda s: [(.45 + 5.35 * k, (.72 + .42 * math.sin(2 * math.pi * k + s)) * min(1, 7 * k + .05, 7 * (1 - k) + .05)) for k in u]
    for x, s in ((0, -.5), (a1 - .1, math.pi - .5 + 1)):
        C = onda(s)
        def f():
            closing(p, C, -.18, .12, 0xe4e1da, 'reboco', .1); ground_(p, C, 0, .1, 0xb7ab98); ground_(p, C, 0, -.18, 0xdedad2, 0); p.mat('verniz', VDR); I = [(a, b * .96) for a, b in C]; A = np.array([[(a, y, b - .03) for y in (.14, 1.05)] for a, b in I]); p.strip_of(A, np.arange(15) * .4, [0, .9]); p.strip_of(A - [0, 0, .02], np.arange(15) * .4, [0, .9], inverse=1); p.mat('alu', 0x3a4046); p.handrail_run([(-.05, 1.05), (.02, 1.05), (.02, 1.1), (-.05, 1.1)], C, 0, 0)
        for y in ys: p.piece(('onda', s), x, y, 0, f)
        p.mat('reboco', 0xe4e1da); closing(p, C, H - .15, H + .1, 0xe4e1da, 'reboco', .1); ground_(p, C, 0, H + .08, 0xb0aca2); ground_(p, C, 0, H - .15, 0xdedad2, 0)
    parapet(p, 0, L, -D, 0, H - .05, .9, PB); fx(p, PB, 5, 11.5, H, H + 2.9, -10, -5, mt='pastilha', t='b'); fx(p, 0xaaa79f, 4.9, 11.6, H + 2.9, H + 3, -10.1, -4.9, mt='concreto', t='b')
    p.mat('pedra', 0xae8064); p.cx(5.5, 10.9, -1, 3.3, 0, .1, 0, 'tb'); p.cx(13.7, L - .42, -1, 3.3, 0, .1, 0, 'tb'); fx(p, 0xe2dfd8, .42, L - .42, 3.3, 3.55, 0, .35, mt='reboco', t='t')
    fx(p, 0x2a2624, 6.2, 10.2, 2.2, 3.05, .1, .16, t='t'); texto(p, 'Residencial', 8.2, 2.5, .36, .16, 0xe9e7e0, larg=2.9, deita=.12)
    p.mat('granito', 0xb9ad9c); [p.tube([(12.4, -1.4, .1), (12.4, .18 * (4 - i), .1)], 1.5 + .38 * i, 18, 0, 1) for i in range(4)]; p.mat('zinco', 0xc9cbcb); [p.tube([(12.4 + s * 1.35, .7, .9), (12.4 + s * 1.35, 1.6, .9), (12.4 + s * 1.6, 1.05, 2.1), (12.4 + s * 1.6, .1, 2.1)], .025, 5) for s in (1, -1)]
    [solid(p, 12.4 - r, 12.4 + r, 0, r * .75, -1, .18 * (4 - i)) for i, r in enumerate((1.5, 1.88, 2.26, 2.64))]; solid(p, 0, L, -D, 0, -1, H)
def post4(p, x, z):
    c = 0x1d1f22; fx(p, 0x8f8a80, x - .22, x + .22, -.3, .18, z - .22, z + .22, mt='concreto', t='b'); pipe(p, c, [(x, .15, z), (x, .7, z), (x, .78, z), (x, 3.2, z)], [.12, .09, .055, .045], 8)
    for a in range(4): q, s = math.cos(a * math.pi / 2 + .4), math.sin(a * math.pi / 2 + .4); pipe(p, c, [(x, 2.75, z), (x + q * .28, 2.6, z + s * .28), (x + q * .5, 2.85, z + s * .5)], .022, 5); ball(p, x + q * .5, 3.0, z + s * .5, .17, 0xf0eee6, n=10)
    pipe(p, c, [(x, 3.2, z), (x, 3.45, z)], [.05, .01], 6); solid(p, x - .15, x + .15, z - .15, z + .15, -1, 3)
def yard6(p):
    L = p.L; ground_mat(p, 0, L, -8.9, .05, 'ladrilho', 0xc9c4b8, .04, 3); post4(p, 7, -1.1)
    for a, b, z0, z1 in ((7.8, 11.8, -7.2, -6.0), (5.9, 8.0, -1.8, -.4), (16.0, L - .2, -8.0, -5.4)):
        for q in ((a, b, z0, z0 + .16), (a, b, z1 - .16, z1), (a, a + .16, z0, z1), (b - .16, b, z0, z1)): fx(p, TJ, q[0], q[1], -.4, .5, q[2], q[3], mt='tijolo', t='b')
        ground_mat(p, a + .1, b - .1, z0 + .1, z1 - .1, 'concreto', 0x5a4838, .4); solid(p, a, b, z0, z1, -1, .5); [p.piece(('bx6',), x, .35, (z0 + z1) / 2, lambda: boxwood(p, 0, 0, .42)) for x in np.arange(a + .5, b - .3, .85) if abs(x - 7) > .5]
def annex7(p):
    L, D = p.L, p.D; heap(p, 0, L, -D, 0, 2.8, 0xdcd5c8, 0x54473f, 1.35, 0, .5, [J(.8, 1, 1.4, 1.1), P_(3.4, .9, pc=0x6d4a34)], S((3,), 1, 1.3, 1), S((3,), 1, 1.3, 1)); solid(p, 0, L, -D, 0, -1, 3.6)
def wall7(p):
    L = p.L; [bloco(p, TJ, x, x + .5, 2.1, -.5, 0, 'tijolo') for x in (0, 5.2, L - .5)]; [fx(p, 0xcfc4b2, x - .06, x + .56, 2.1, 2.18, -.56, .06, mt='concreto') for x in (0, 5.2, L - .5)]; portao(p, .55, 5.15, 1.9, BC, 2); low_wall(p, 5.7, L - .5, 1.2, TJ, 'tijolo'); solid(p, 5.7, L - .5, -.2, 0, -1, 1.2); ground_mat(p, 0, L, -8, 0, 'concreto', 0xa39b8e, .04); art(p, (('azaleia', 6.1, -1.4, .7),))
def shed8(p):
    L, D = p.L, p.D; H = 7.9; gx = 4.4; f = [dict(t='r', x=gx, y=.02, w=5.5, h=6.0, pc=0xa4a9ab, passo=.28), dict(t='b', x=11.2, y=1.7, w=2.2, h=1.2, n=5, cq=0x4f7a5c)]
    main_body(p, 0, L, -D, 0, H, 0xcdb68a, f, [], [], [], mat='tijolo', suj=.5); z = 0xb2b7b7; sheet_(p, gx, 4, H, .05, z); sheet_(p, L - gx - 5.5, 4, H, .05, z, gx + 5.5); sheet_(p, 5.5, 6.05, H, .05, z, gx)
    for q in 'edf':
        with p.lado(q, 0, L): sheet_(p, D if q != 'f' else L, 3.2, H, .04, 0xa6abab)
    p.mat('zinco', 0x8f9596); [p.cx(*q, 0, .1, 0, 't') for q in ((-.05, gx, 3.93, 4.03), (gx + 5.5, L + .05, 3.93, 4.03), (-.05, L + .05, H, H + .1), (gx - .12, gx, 0, 6.1), (gx + 5.5, gx + 5.62, 0, 6.1))]; slab(p, 0, L, -D, 0, H - .3, 0xa9adad); [fx(p, 0xa6abab, *q, mt='zinco', t='b') for q in ((0, .08, H - .35, H + .05, -D, 0), (L - .08, L, H - .35, H + .05, -D, 0), (0, L, H - .35, H + .05, -D, -D + .08))]
    p.mat('alu', 0x6f7577); [p.cx(*q, -.17, -.1, 0, 't') for q in ((gx + 3.5, gx + 3.56, .1, 2.2), (gx + 4.44, gx + 4.5, .1, 2.2), (gx + 3.5, gx + 4.5, 2.2, 2.26), (gx + .1, gx + 5.4, 3.0, 3.1))]; fx(p, 0x2a2c2e, gx + 3.62, gx + 3.7, 1.0, 1.15, -.13, -.08, t='t'); solid(p, 0, L, -D, 0, -1, 8)
def front8(p): ground_mat(p, 0, p.L, -1.55, .1, 'concreto', 0xa8a195, .17, 3)
def store9(p):
    L, D = p.L, p.D; c = 0xe5dbc4; w = 0xe9e8e3; main_body(p, 0, L, -D, 0, 3.15, c, [R_(1.0, 5.4, 2.5, pc=0xe4e4e0), P_(7.6, 1.0, pc=0x6b4a34), VJ(9.9, .25, 7.2, 2.3, 4, PR)], S((3, 7), 1.1, 1.5, 1.1), S((3, 7), 1.1, 1.5, 1.1), S((3, 8, 13), 1, 1.4, 1), suj=.5)
    main_body(p, 0, L, -D, -1.6, 6.1, c, [J(1.2, 4.1, 1.7, 1.25, cq=w), P_(4.6, 1.0, 2.2, pc=0x7a5238) | dict(y=3.3), J(7.4, 4.1, 1.7, 1.25, cq=w), J(11, 3.32, 1.9, 2.15, cq=w, ps=0), J(14.7, 4.1, 1.7, 1.25, cq=w)], S((3, 7), 4.1, 1.5, 1.1), S((3, 7), 4.1, 1.5, 1.1), S((3, 8, 13), 4.1, 1.4, 1.1), y0=3.15, suj=.5)
    fx(p, 0xe2ddd0, -.05, L + .05, 3.0, 3.3, -1.6, .15, mt='reboco'); [fx(p, w, x - .11, x + .11, 3.3, 6.0, -.12, .1, mt='reboco', t='bc') for x in np.linspace(.12, L - .12, 5)]; fx(p, w, 0, L, 5.85, 6.1, -.14, .12, mt='reboco')
    X = np.linspace(.12, L - .12, 5); [slats(p, a + .13, b - .1, 3.45, 4.25, -.03, w, .16, .1, .03) for a, b in zip(X, X[1:])]; [fx(p, w, .2, L - .2, y, y + .05, -.06, -.02, t='t') for y in (3.45, 4.2)]
    four_slopes(p, 0, L, -D, 0, 6.12, 1.6, .6, 0x7b5446, forro=0xe6e2d8); fx(p, 0x33373b, 10.2, 16.8, 2.62, 2.95, 0, .08, t='t'); note(p, 11.4, 15.6, 2.68, 2.9, .08, n=1); solid(p, 0, L, -D, 0, -1, 7)
def front9(p):
    L = p.L; ground_mat(p, 0, L, -8.8, 0, 'concreto', 0xa7a094, .04, 3); [bloco(p, 0xe4e2dc, x, x + .3, 1.4, -.3, 0) for x in (0, 7.4, 9.0)]; low_wall(p, 9.3, 12.5, .5, 0xe0dcd2); solid(p, 9.3, 12.5, -.15, 0, -1, .5); portao(p, 7.72, 8.98, 1.2, BC); art(p, (('buxinho', 9.9, -.9, 1.), ('azaleia', 11.2, -.9, .8), ('vasocapim', 9.2, -8.3, 1.1))); motorcycle(p, 5.0, -2.2, .4)
def motorcycle(p, x, z, r):
    with p.at(mv(x, 0, z, r)):
        for a in (-.65, .65): p.mat('borracha', 0x17181a); p.tube([(a, .31, -.05), (a, .31, .05)], .3, 12, 0, 1); p.mat('zinco', 0xa9adaf); [p.disc(a, .31, .055, .17, 8)]
        p.mat('alu', 0x8a2622); p.cx(-.15, .35, .62, .84, -.12, .12); p.mat('borracha', 0x222426); p.cx(-.75, -.1, .7, .8, -.13, .13); p.cx(-.2, .25, .28, .6, -.13, .13); p.mat('zinco', 0x9da1a3); p.tube([(.65, .31, .07), (.42, .98, .04)], .025, 5); p.tube([(.4, 1.0, -.33), (.42, .98, 0), (.4, 1.0, .33)], .018, 5); p.tube([(-.1, .3, .16), (-.8, .36, .17)], .04, 6); p.mat('luz', 0xe9ebea); p.cx(.46, .56, .78, .92, -.08, .08); solid(p, -.9, .9, -.3, .3, -1, 1)
CH = 0x4b5157
def mybox(p):
    L, D = p.L, p.D; H = 7.0; d = D - .4; main_body(p, 0, L, -D, 0, H, 0xa7a59f, [O_(x, .05, 4.6, 3.3, d, fc=0x2b2f31, piso=0x4f8a4c) for x in (.5, 5.7)], mat='concreto', suj=.4)
    sheet_(p, L, 3.55, H, .05, CH); fx(p, 0x33383c, -.03, L + .03, 3.45, 3.57, 0, .12, mt='alu', t='t'); fx(p, 0x33383c, -.03, L + .03, H, H + .07, -D, .1, mt='alu', t='b')
    for x in (.5, 5.7):
        fx(p, 0xa9adaf, x + .03, x + 4.57, 2.9, 3.33, -.4, -.05, mt='zinco', t='c'); p.mat('zinco', 0x8f9496); [p.cx(a, a + .07, .06, 2.9, -.3, -.2, 0, 'bc') for a in (x + .02, x + 4.51)]; p.mat('liso', 0x17191b); p.cx(x + .5, x + 4.1, 1.95, 2.0, -d + .02, -d + .1, 0, 't'); [p.cx(x + k, x + k + .06, .07, 2.4, -d + .02, -d + .1, 0, 't') for k in (.6, 1.8, 3.0, 4.0)]; [p.tube([(x + k, .32, -d + .16), (x + k, .32, -d + .24)], .26, 12, 0, 1) for k in (1.2, 2.4, 3.5)]
        solid(p, x, x + 4.6, -D, -d, -1, 7)
    for dx, dy, z, c in ((.06, -.06, .06, 0x15171a), (0, 0, .09, 0xeceeed)): texto(p, 'MYBOX', L / 2 + dx, 4.75 + dy, .85, z, c, larg=4.3, grosso=.03); [texto(p, k, L / 2 + s * 2.85 + dx, 4.75 + dy, .85, z, c, larg=.75, grosso=.03) for k, s in (('>', -1), ('<', 1))]
    solid(p, 0, .5, -D, 0, -1, 7); solid(p, 5.1, 5.7, -D, 0, -1, 7); solid(p, 10.3, L, -D, 0, -1, 7); solid(p, 0, L, -D, 0, 3.4, 7)
def churchyard(p):
    L = p.L; ground_mat(p, 10.9, L, -3.3, .1, 'ladrilho', 0xaaa59b, .17, 3); ground_mat(p, 0, 10.9, -2.2, .1, 'concreto', 0xb1ada4, .17, 3); p.mat('ladrilho', 0x9c4f44)
    for i in range(9): x = 18.6 + i * 1.6; p.quad((x - .55, .18, -1.6), (x, .18, -1.05), (x + .55, .18, -1.6), (x, .18, -2.15), [(0, 0), (.8, 0), (.8, .8), (0, .8)])
def bike_rack(p):
    p.mat('liso', 0x1c1d1f)
    for i in range(6): x = .3 + i * .55; p.tube([(x, -.1, 0), (x, .72, 0), (x, .8, -.1), (x, .8, -.5), (x, .72, -.6), (x, -.1, -.6)], .022, 5)
    fx(p, 0x1c1d1f, .2, 3.2, .2, .24, -.02, .02); fx(p, 0x1c1d1f, .2, 3.2, .2, .24, -.62, -.58); solid(p, .2, 3.2, -.65, .05, -1, .8)
def house4d(p):
    L, D = p.L, p.D; heap(p, 0, L, -D, 0, 2.95, BR, 0x86503f, 1.8, 0, .5, [J(1.4, 1, 1.4, 1.2, cq=0xcfd2d2), J(6.6, .95, 1.5, 1.25, cq=0x8f9496), P_(9.5, .95, pc=0x7c8287)], S((3,), 1, 1.4, 1.1), S((3,), 1, 1.4, 1.1), S((3, 8), 1, 1.3, 1)); aberta(p, 6.6, .95, 1.5, 1.25, 0x8f9496); fx(p, 0xb5aea2, 5.4, L, -1, .06, 0, 1.0, mt='concreto', t='tb'); solid(p, 0, L, -D, 0, -1, 4)
def front4d(p):
    L = p.L; brita(p, 2.9, L, -8.3, 0, 0xb3ada2); grama(p, 0, 2.9, -7.2, 0); fx(p, 0xb8b2a6, 2.85, 2.95, -.2, .1, -7.2, 0, mt='concreto', t='b'); art(p, (('vasoflor', 1.2, -7.6, 1.1), ('vasobuxo', 2.2, -7.6, 1.0), ('vasocapim', .5, -7.6, 1.1), ('azaleia', .7, -3.5, .8)))
def studio(p):
    L, D = p.L, p.D; H = 3.5; mr = 0x4a3024; main_body(p, 0, L, -D, 0, H, BR, [VJ(.9, .05, 2.6, 2.3, 2, 0xd8dad9), P_(4.4, 1.0, 2.3, pc=0x7c6049), J(8.3, 1.2, .9, .9, n=1, cq=0xd8dad9)], S((2,), 1.6, 1.2, .6), S((2,), 1.6, 1.2, .6), suj=.3); parapet(p, 0, L, -D, 0, H - .1, .45, BR); slats(p, 5.8, 8.0, .1, 2.6, .0, 0xe9e8e4, .12, .07, .05)
    texto(p, 'BEAUTY STUDIO', L / 2, 3.32, .36, .03, mr, larg=4.3, grosso=.02)
    for x in np.linspace(.15, L - .15, 13): fx(p, 0xe6e5e0, x - .035, x + .035, 2.72, 2.9, .02 if not 5.6 < x < 8.3 else .9, 2.5, t='')
    for z in (.95, 2.3): fx(p, 0xe6e5e0, -.05, L + .05, 2.56, 2.72, z - .05, z + .05)
    [pillar(p, 0xe6e5e0, x, 2.3, 2.56, .07, 'liso', -.8) for x in (.1, 3.4, 6.6, L - .1)]; ground_mat(p, 0, L, 0, 3.0, 'ladrilho', 0xcac5ba, .03); solid(p, 0, L, -D, 0, -1, 4)
def glass5(p):
    L = p.L; low_wall(p, 0, 3.6, .2, 0xe6e4df); low_wall(p, 5.2, L, .2, 0xe6e4df)
    for a, b in ((0, 3.6), (5.2, L)): panes(p, a + .06, b - .06, .24, 1.75, c=0xe9e9e6, post=1.2); fx(p, 0xe9e9e6, a, b, 1.72, 1.82, -.12, -.02)
    [bloco(p, 0xe9e9e6, x, x + .12, 1.82, -.13, -.01, 'liso') for x in (0, 3.5, 5.2, L - .12)]; ground_mat(p, 0, L, -2.9, 0, 'ladrilho', 0xcac5ba, .035); [ground_mat(p, a, b, -1.0, -.2, 'concreto', 0x5a4838, .09) for a, b in ((.1, 3.5), (5.3, L - .1))]; [boxwood(p, x, -.6, .33) for x in (*np.arange(.5, 3.4, .72), *np.arange(5.7, L - .3, .72))]
PM = 0x9c7b5e
def house6(p):
    L, D = p.L, p.D; H = 2.9; c = 0xdcdcd9; tl = 0x505357; w = 0x3a3e42
    main_body(p, 0, L, -D, 0, H, c, [J(1.0, .6, 3.6, 1.75, n=4, cq=w), O_(8.6, .03, 4.4, 2.5, 2.4, [J(8.9, .06, 2.4, 2.15, n=3, cq=w, ps=0), P_(11.7, 1.0, 2.2, pc=0x6b442c)], fc=c, piso=0xbdb6a9)], S((3, 8, 13), 1, 1.6, 1.1, c=w), S((3, 8, 13), 1, 1.6, 1.1, c=w), S((3, 8), 1, 1.4, 1), suj=.35)
    wedge(p, 0, 5.8, -D, 0, H, H + .05, 4.6, c); half(p, 0, 5.8, -D, 0, H + .1, 4.65, tl); wedge(p, 8.3, L, -D, 0, H, 4.2, H + .05, c); half(p, 8.3, L, -D, 0, 4.25, H + .1, tl)
    fx(p, 0x544942, 5.75, 8.35, -.6, 5.5, -8, .3, mt='reboco', t='b'); fx(p, 0x3c3f42, 5.6, 8.5, 5.5, 5.6, -8.15, .45, mt='alu'); fx(p, tl, 5.8, 8.3, 3.9, 4.0, -D, -8, mt='fibro'); main_body(p, 5.8, 8.3, -D, -8, 3.95, c, y0=2.9); fx(p, PM, 5.05, 5.7, .1, 2.8, 0, .06, mt='madeira', t='t'); solid(p, 0, 8.6, -D, 0, -1, 5); solid(p, 8.6, L, -D, -2.4, -1, 4); solid(p, 13, L, -2.4, 0, -1, 4); solid(p, 5.7, 8.4, 0, .3, -1, 5)
def wall6(p):
    L = p.L; pt = 0x1f2123; low_wall(p, 0, 8.4, .75, PM, 'madeira', capa=0x84674e, passo=2.1); [fx(p, 0x7d5436, x - .006, x + .006, 0, .75, 0, .004, t='tb') for x in np.arange(1.2, 8.4, 1.2)]; slats(p, .05, 8.35, .8, 1.75, -.1, pt, .12, .05, .03); [fx(p, pt, 0, 8.4, y, y + .04, -.12, -.09) for y in (.85, 1.68)]; [bloco(p, PM, x, x + .3, 1.85, -.25, .02, 'madeira') for x in (8.4, L - .3)]
    slats(p, 8.75, L - .35, .1, 1.75, -.1, pt, .12, .05, .03); [fx(p, pt, 8.72, L - .32, y, y + .05, -.13, -.09) for y in (.1, 1.0, 1.7)]; solid(p, 0, L, -.16, 0, -1, 1.8); grama(p, 0, 8.4, -5.3, -.2); ground_mat(p, 8.4, L, -5.4, 0, 'ladrilho', 0xb9b3a7, .04); art(p, (('buxinho', 1.2, -1.0, 1.1), ('buxinho', 3.0, -1.0, 1.0), ('buxinho', 4.8, -1.0, 1.1), ('vasorafis', 7.6, -4.6, 1.2))); loose(p, (('extremosa', 6.6, -2.4, .7),))
def plot7(p):
    L = p.L; grade(p, 0, 6, 1.2, BC, -.07, .12); grade(p, 12, L, 1.2, BC, -.07, .12); portao(p, 6.05, 11.95, 1.2, BC, 2); solid(p, 0, 6, -.12, -.02, -1, 1.2); solid(p, 12, L, -.12, -.02, -1, 1.2); ground_mat(p, 0, L, -25, -.15, 'grama', 0xffffff, .05, 4); [ground_mat(p, x, x + .7, -18, -.1, 'concreto', 0xa59c88, .075, 3) for x in (7.6, 9.6)]
    loose(p, (('jeriva', 13, -2.2, 1.22), ('mata2', 14.6, -15, .55), ('extremosa', 2.2, -13, .9))); art(p, (('touceira', 1, -6, .8), ('touceira', 14.8, -8, .9), ('hortensia', 4.6, -1.2, .8)))
AZ = 0x1c2a55
def fitness(p):
    L, D = p.L, p.D; c = 0xe4e3df; cz = 0xc3c5c5; w = 0xe6e6e3; f = [VJ(1.2, .05, 3.6, 2.5, 3, 0xc9cccc), VJ(6.2, .05, 3.6, 2.5, 3, 0xc9cccc), P_(11.2, 1.0, 2.3, pc=0xd8d8d4)]
    main_body(p, 0, L, -D, 0, 3.2, c, f, S((3, 8), 1.2, 1.6, 1.0), S((3, 8), 1.2, 1.6, 1.0), S((3, 8), 1, 1.4, 1), suj=.35); main_body(p, 0, L, -D, 0, 6.1, c, [J(2.0, 3.75, 2.3, 2.2, n=2, cq=0x3f4448), J(9.0, 4.4, 1.7, 1.35, cq=w)], S((3, 8), 4.3, 1.6, 1.1), S((3, 8), 4.3, 1.6, 1.1), S((3, 8), 4.3, 1.4, 1.1), y0=3.2, suj=.35); aberta(p, 9.0, 4.4, 1.7, 1.35, w)
    wedge(p, 0, L, -D, 0, 6.1, 8.35, 6.15, c); half(p, 0, L, -D, 0, 8.4, 6.2, 0x8f9496, 'fibro', .45, 0xe4e2dc); fx(p, cz, 5.5, 5.95, 3.64, 7.2, 0, .3, mt='reboco', t='tb')
    for a, b, y in ((0, 1.18, 0), (4.82, 6.18, 0), (9.82, 11.18, 0), (12.22, L, 0), (0, L, 2.58)): fx(p, PM, a, b, -.6 if not y else y, 3.2 if y else 2.58, 0, .05, mt='madeira', t='tb')
    p.mat('liso', 0x7d5436); [p.quad((a, y, .053), (b, y, .053), (b, y + .012, .053), (a, y + .012, .053)) for y in (.6, 1.2, 1.8, 2.4) for a, b in ((0, 1.18), (4.82, 6.18), (9.82, 11.18), (12.22, L))]
    [fx(p, AZ, *q, -.06, -.045, t='t') for q in ((1.3, 2.35, .1, 1.25), (3.65, 4.75, .1, 2.5), (6.3, 7.35, .1, 2.5), (8.65, 9.75, .1, 1.25))]; [note(p, a, a + .85, y, y + .7, -.042, 0xd98aa5, 2) for a, y in ((3.75, 1.2), (6.4, 1.2))]
    fx(p, AZ, 4.0, 11.6, 2.7, 3.62, .05, .16, t='t'); texto(p, 'ESPAÇO', 5.0, 3.0, .34, .16, 0xf0efec, larg=1.5, grosso=.02); texto(p, 'FUNCIONAL', 7.35, 3.24, .2, .16, 0xf0efec, larg=1.5); texto(p, 'JUMP', 9.35, 3.24, .2, .16, 0xe58fb0, larg=.75); texto(p, 'PILATES SOLO', 7.6, 2.86, .2, .16, 0xe58fb0, larg=2.0); texto(p, 'YOGA', 9.6, 2.86, .2, .16, 0xf0efec, larg=.8)
    fx(p, 0x8b6a86, 10.4, 11.5, 2.76, 3.56, .16, .17, t='t'); solid(p, 0, L, -D, 0, -1, 7)
def front8d(p):
    L = p.L; ground_mat(p, 0, L, -4.2, .05, 'ladrilho', 0xbdb7ab, .05, 3); fx(p, 0xb7b1a5, 10.2, 13.1, -.3, .26, -3.0, -1.2, mt='concreto', t='b'); ground_mat(p, 10.3, 13.0, -2.9, -1.3, 'concreto', 0x6a5644, .28); [p.piece(('ag2', i), x, .25, z, lambda: agave(p, 0, 0, .8 + .12 * i)) for i, (x, z) in enumerate(((10.9, -2.1), (12.3, -2.0)))]; solid(p, 10.2, 13.1, -3, -1.2, -1, .3)
def small_house9(p):
    L, D = p.L, p.D; c = 0xd9d9d5; w = 0xe6e6e2; heap(p, 0, L, -D, 0, 2.75, c, 0x6f5a4c, 1.75, 1, .55, [J(1.3, .9, 1.5, 1.2, cq=w), O_(5.2, .02, 3.8, 2.3, 1.5, [P_(5.6, .9, pc=0xb7b2a6), J(7.0, .9, 1.4, 1.1, cq=w)], fc=c, piso=0xa4553f)], S((2.5, 7), 1, 1.3, 1.1), S((2.5, 7), 1, 1.3, 1.1), S((2, 6), 1, 1.2, 1)); closed(p, 1.3, .9, 1.5, 1.2, w, .0); fx(p, 0xe2e0da, 7.0, 7.16, 0, 2.32, -.17, -.01, mt='reboco', t='bc'); fx(p, 0x5b4636, 4.0, 5.4, 3.35, 3.75, 0, .03, mt='madeira', t='t'); solid(p, 0, L, -D, 0, -1, 3.8)
def wall9(p):
    L = p.L; low_wall(p, 0, 6.0, .7, 0xa09a8e, 'casca', capa=0x8f897e); low_wall(p, 7.2, L, .7, 0xa09a8e, 'casca', capa=0x8f897e); portao(p, 6.03, 7.17, .95, 0xb9bcbc); solid(p, 0, 6, -.16, 0, -1, .75); solid(p, 7.2, L, -.16, 0, -1, .75); ground_mat(p, 0, L, -8, -.17, 'grama', 0xffffff, .05, 3); ground_mat(p, 6.0, 7.2, -8, 0, 'concreto', 0xa69d8f, .08, 3)
    areca(p, 2.3, -1.6, 4.4, 3); areca(p, 3.9, -2.3, 3.8, 1); areca(p, 1.1, -3.2, 3.6, 2); art(p, (('hortensia', 9.2, -1.1, .9), ('azaleia', 11, -1.2, .8), ('samambaia', 12.6, -1.2, .9))); g = np.random.default_rng(8)
    for i in range(26): x, z, a, k = float(g.uniform(.3, 6)), float(g.uniform(.15, 1.9)), float(g.uniform(0, 6)), float(g.uniform(.12, .32)); q, s = math.cos(a), math.sin(a); p.mat('madeira', (0x8f7448, 0x9f8656, 0x78603c)[i % 3]); p.quad((x - q * k, .2, z + s * k), (x + s * .035, .2, z + q * .035), (x + q * k, .2, z - s * k), (x - s * .035, .2, z - q * .035))
def house10(p):
    L, D = p.L, p.D; H = 2.95; h = 1.7; main_body(p, 0, L, -D, 0, H, BR, [J(1.2, .95, 1.9, 1.25, n=3, cq=0x43484c), P_(4.4, 1.0, pc=0x6b4630), J(6.9, .95, 1.9, 1.25, n=3, cq=0x43484c)], S((3, 7), 1, 1.4, 1.1), S((3, 7), 1, 1.4, 1.1), S((2, 6), 1, 1.3, 1), suj=.4); two_slopes(p, 0, L, -D, 0, H, h, .6, 0x5a5d60, 'fibro', wall_of=BR, edging=0xd8d6d0); fx(p, 0x4c4f52, L / 2 - .15, L / 2 + .15, H + h - .03, H + h + .05, -D - .6, .6, mt='fibro')
    a = math.atan2(h, L / 2)
    for s in (1, -1):
        with p.at(mv(L / 2, H + h + .08, 0) @ turn(-a * s)): solar_panel(p, *((.8, 4.8) if s > 0 else (-4.8, -.8)), 0, -7.6 if s > 0 else -5.2, -1.6, 4, 3 if s > 0 else 2)
    fx(p, 0xe2e0da, 3.7, 6.1, 2.6, 2.75, 0, 1.6, mt='reboco', t='t'); [pillar(p, 0xe2e0da, x, 1.45, 2.6, .08) for x in (3.8, 6.0)]; fx(p, 0xb5aca0, 3.6, 6.2, -1, .06, 0, 1.8, mt='ladrilho', t='tb'); solid(p, 0, L, -D, 0, -1, 4)
def wall10(p):
    L = p.L; low_wall(p, 0, L - 3.4, .28, 0xdcd9d1); grade(p, 0, L - 3.4, 1.3, BC, -.07, .3); solid(p, 0, L - 3.4, -.16, 0, -1, 1.3); portao(p, L - 3.35, L - .05, 1.3, BC, 2); ground_mat(p, 0, L - 3.4, -6.3, -.2, 'grama', 0xffffff, .05, 3); ground_mat(p, L - 3.4, L, -18, 0, 'concreto', 0xa9a196, .04, 3); ground_mat(p, 5.6, 6.8, -6.3, -.2, 'ladrilho', 0xb3a99a, .08, 3); art(p, (('azaleia', 2.2, -1.1, .9), ('hortensia', 4.2, -1.1, .9), ('buxinho', 7.8, -1.0, 1.0))); loose(p, (('ligustro', 1.6, -3.6, .6),))
VE = 0x71917b
def verde(p):
    L, D = p.L, p.D; w = 0xe6e6e2; heap(p, 0, L, -D, 0, 2.9, VE, 0x7f4f40, 1.25, 1, .4, [J(.6, .95, 1.5, 1.2, cq=w), P_(3.0, .95, 2.2, pc=w)], S((2.5, 7), 1, 1.3, 1.1), S((2.5, 7), 1, 1.3, 1.1), bei=0xe2e0da); small_roof(p, 2.7, 4.3, 0, .8, 2.45, 2.7, 0x7f4f40); solid(p, 0, L, -D, 0, -1, 3.6)
def sign10(p):
    L = p.L; ground_mat(p, 0, L, -4, 0, 'ladrilho', 0xb9b2a6, .04); low_wall(p, 3.4, L, .45, VE); solid(p, 3.4, L, -.16, 0, -1, .5); x = 1.3; p.mat('zinco', 0x9a9fa1); [p.tube([(x + k, -.4, -.35), (x + k, 3.5, -.35)], .04, 6) for k in (-.8, .8)]; fx(p, 0xe9ebec, x - 1.15, x + 1.15, 2.1, 3.6, -.42, -.28); fx(p, 0x2456a0, x - 1.15, x + 1.15, 3.2, 3.6, -.28, -.27, t='t'); fx(p, 0x2456a0, x - 1.15, x + 1.15, 2.1, 2.2, -.28, -.27, t='t')
    texto(p, 'ProCont', x, 2.72, .32, -.28, 0x1d3c7c, larg=1.75, grosso=.025); texto(p, 'Soluções Contábeis', x, 2.4, .15, -.28, 0x1d3c7c, larg=1.8); solid(p, x - .85, x + .85, -.42, -.28, -1, 3.6); art(p, (('buxinho', 4.5, -1, .9), ('vasobuxo', 3.6, -3.4, 1.)))
MD = 0x5d3325
def madeira(p):
    L, D = p.L, p.D; y = .35; X = 3.2; H = 2.9; w = L - X; f = [dict(t='j', x=1.4, y=.03, w=1.3, h=2.15, n=2, cq=0x7a4630, fino=1, ps=0), dict(t='j', x=5.1, y=.03, w=1.3, h=2.15, n=2, cq=0x7a4630, fino=1, ps=0), J(8.6, .9, 1.4, 1.25, cq=0x7a4630)]
    fx(p, 0x8d877b, X + .1, L - .1, -1.4, y, -D + .1, -.1, mt='concreto', t='cb')
    with p.at(mv(X, y, 0)):
        planks(p, 0, w, -D, 0, H, MD, f, S((2, 6), .9, 1.3, 1.2, c=0x7a4630), [dict(t='p', x=D - 3.2, y=.02, w=1.0, h=2.15, pc=0x7a4630), *S((2.5,), .9, 1.3, 1.2, c=0x7a4630)], S((2, 7), .9, 1.3, 1.1)); two_slopes(p, 0, w, -D, 0, H, 2.1, .65, 0xa7967a, wall_of=MD, edging=0x4a2a1e, bf=1.0); gable(p, 0, w, H, 2.1, MD, diag=0); eaves(p, 0, w, H, 2.1, 1.02, .65, 0x6d4230); [aberta(p, v['x'], v['y'], v['w'], v['h'], 0x7d4a33) for v in f]
    telha(p, (-.35, 2.5, .4), (-.35, 2.5, -D), (X - .5, 3.05, -D), (X - .5, 3.05, .4), 0xa7967a) if 0 else half(p, 0, X - .45, -D, .1, 2.55, 3.05, 0xa39a88, 'fibro', .25, 0x6d4230); [pillar(p, 0x6d4230, .12, z, 2.45, .07, 'madeira') for z in (-.1, -3.6, -7.2, -D + .2)]; fx(p, 0xa09789, 0, X, -1.2, .12, -D, .3, mt='ladrilho', t='b'); fx(p, 0xa09789, X, L, -1.2, .1, 0, 1.0, mt='ladrilho', t='tb'); fx(p, 0xa09789, X, L, -1.2, .24, 0, .5, mt='ladrilho', t='tb'); fx(p, 0x4a4540, 1.0, 1.2, .5, .56, -6, -4.2, mt='madeira')
    solid(p, X, L, -D, 0, -1, 4)
CC = 0x5b5e61
def wall11(p):
    L = p.L; g = 0x9a9ea0; portao(p, .3, 5.7, 1.6, g, 2); low_wall(p, 6.0, L, .5, CC); X = np.linspace(6.0, L - .15, 5); [bloco(p, CC, x - .15, x + .15, 1.7, -.24, .06) for x in (.15, *X)]
    for a, b in zip(X, X[1:]): railing_(p, a + .15, b - .15, .58, 1.5, g, -.08, .12, 'v', 2.3)
    solid(p, 6, L, -.16, 0, -1, 1.6); ground_mat(p, 0, 6, -6.5, 0, 'ladrilho', 0xa8a094, .04, 3); ground_mat(p, 6, L, -6.5, -.2, 'grama', 0xffffff, .05, 3); p.mat('zinco', 0x7d8385); p.tube([(9.5, -.2, 1.55), (9.5, 1.1, 1.55)], .035, 5); fx(p, 0x7d8385, 9.0, 10.0, .9, .94, 1.3, 1.8); [fx(p, 0x7d8385, *q) for q in ((9, 10, 1.25, 1.29, 1.3, 1.33), (9, 10, 1.25, 1.29, 1.77, 1.8), (9, 9.03, .94, 1.29, 1.3, 1.8), (9.97, 10, .94, 1.29, 1.3, 1.8))]; [fx(p, 0x7d8385, x, x + .02, .94, 1.25, z, z + .02) for x in np.arange(9.1, 10, .12) for z in (1.3, 1.78)]; solid(p, 9, 10, 1.3, 1.8, -1, 1.3)
    art(p, (('hortensia', 7.4, -1.1, .9), ('azaleia', 9.6, -1.1, .9), ('hortrosa', 11.8, -1.1, .9), ('samambaia', 14, -1.2, 1.0)))
def house12(p):
    L, D = p.L, p.D; heap(p, 0, L, -D, 0, 2.95, BR, 0xb0634a, 1.85, 1, .6, [J(1.4, .95, 1.6, 1.25), P_(4.6, 1.0, pc=0x7a4d34), J(8.2, .95, 1.6, 1.25)], S((3, 7), 1, 1.4, 1.1), S((3, 7), 1, 1.4, 1.1), S((2, 7), 1, 1.3, 1)); solid(p, 0, L, -D, 0, -1, 4)
def wall12(p): L = p.L; c = 0xcfd0cc; low_wall(p, 0, L - 3.4, .35, 0xd2cfc6); grade(p, 0, L - 3.4, 1.3, c, -.07, .38); solid(p, 0, L - 3.4, -.16, 0, -1, 1.3); portao(p, L - 3.35, L - .05, 1.3, c, 2); ground_mat(p, 0, L - 3.4, -7, -.2, 'grama', 0xffffff, .05, 3); ground_mat(p, L - 3.4, L, -7, 0, 'concreto', 0xa9a196, .04, 3); art(p, (('azaleia', 3, -1.2, .9), ('buxinho', 6.5, -1.1, 1.0)))
def fundo(H, h, c, tel, fr=0, mt='telha', y2=0):
    def f(p):
        L, D = p.L, p.D; v = lambda w: [k for k in np.arange(1.6, w - 1.8, 3.6)]; a = lambda w: S(v(w), 1, 1.4, 1.1) + (S(v(w), 4.1, 1.4, 1.1) if H > 5 else []); main_body(p, 0, L, -D, 0, H, c, a(L), a(D), a(D), a(L), suj=.5)
        two_slopes(p, 0, L, -D, 0, H, h, .5, tel, mt, wall_of=c, frente=fr, edging=0x6a5546) if h > 0 else parapet(p, 0, L, -D, 0, H - .1, .4, c); solid(p, 0, L, -D, 0, -1, H)
    return f
VA = 0xa3c6bd
def predio(p):
    L, D = p.L, p.D; N = 9; fh = 2.9; H = N * fh + .4; ys = [.4 + i * fh for i in range(N)]
    a = lambda xs: [v for y in ys for v in S(xs, y + 1.0, 1.5, 1.15)]; main_body(p, 0, L, -D, 0, H, 0xe2e3e0, a((1.2, L - 2.7)), a((2, 8.4, 14.6)), a((2, 8.4, 14.6)), a((2, 7.6, 13)), suj=.3)
    fx(p, VA, 5.1, 11.9, .3, H + .8, 0, .3, mt='reboco', t='tb'); [p.piece(('sac',), 0, y, 0, lambda: (fx(p, 0xe4e4e1, 5.6, 11.4, -.1, .95, .3, 1.35, mt='reboco', t='t'), fx(p, VDR, 5.9, 11.1, .95, 2.5, .3, .34, mt='tijovidro', t='t'))) for y in ys[1:]]
    for q, w in (('d', D), ('e', D)):
        with p.lado(q, 0, L): [fx(p, VA, x, x + 1.4, .3, H + .8, 0, .05, mt='reboco', t='tb') for x in (5.4, 12.0)]
    parapet(p, 0, L, -D, 0, H - .05, .85, 0xe2e3e0); fx(p, VA, 5, 12, H, H + 2.7, -13, -7, mt='reboco', t='b'); solid(p, 0, L, -D, 0, -1, H)
def grove(L_): return lambda p: woods_(p, L_)
def sidewalk(cor, mt='ladrilho', trilha=0, amarelo=(), sarj=None):
    def f(p):
        L = p.L; ground_mat(p, 0, L, -2.25, -.14, mt, cor, .178, 3); trilha and ground_mat(p, 0, L, -1.35, -.95, 'ladrilho', 0x9c4f44, .195, 3)
        def curb(a, b, mt, c, y, z):
            ground_mat(p, a, b, -.15, z, mt, c, y, 3); X = np.linspace(a, b, max(1, math.ceil((b - a) / 3)) + 1); p.mat(mt, c); [p.quad((u, -.15, z), (v, -.15, z), (v, y, z), (u, y, z)) for u, v in zip(X, X[1:])]
        curb(0, L, 'reboco', 0xe2e0d8, .19, .025); [curb(a, b, 'liso', 0xd3a83a, .2, .035) for a, b in amarelo]
        if sarj: a, b = sarj; X = np.linspace(a, b, math.ceil((b - a) / 1.5) + 1); p.mat('concreto', 0x8d887e); [p.quad((u, .03, .42), (v, .03, .42), (v, .1, .02), (u, .1, .02)) for u, v in zip(X, X[1:])]
    return f
def parkings(p):
    L = p.L; lines(p, [((x, -.05), (x + 2.6, 2.6)) for x in np.arange(0, L - 2.5, 3.0)])
def yellow(p): L = p.L; lines(p, [((0, 1.7), (L, 1.7)), ((0, 0), (0, 1.7)), ((L, 0), (L, 1.7)), *[((x, .05), (x + 1.2, 1.65)) for x in np.arange(.4, L - 1.3, 1.6)]], .05, .085, 0xd3a83a)
G = 4.75; M = 7.05
def C_(n, l, a, b, *q, **k): P('calcada ' + n, l, a, b, G, 2.3, sidewalk(*q, **k), cola=1)
C_('e1', 'e', 11.5, 48, 0xa3a19b, trilha=1, amarelo=((0, 3.5), (22.3, 27.3))); C_('e2', 'e', 48, 100, 0xaaa59a, 'concreto', amarelo=((3, 6), (24.8, 29), (33, 37), (44, 52))); C_('e3', 'e', 100, 107, 0xaaa59a, 'concreto'); C_('e4', 'e', 107, 127, 0xc9c4b8, amarelo=((3, 9),)); C_('e5', 'e', 127, 171, 0xa8a398, 'concreto', 1, amarelo=((.5, 5.5), (11, 17.4), (24, 30), (40.5, 44)))
C_('d1', 'd', 12, 40, 0xa19e97, trilha=1, amarelo=((24.5, 28),)); C_('d2', 'd', 40, 75, 0xc3beb3, sarj=(0, 35)); C_('d3', 'd', 75, 171, 0xa19e97, trilha=1, amarelo=((0, 3.5), (15, 21), (36.8, 40), (84, 90)))
P('vagas', 'e', 100, 130, G, 1, parkings, cola=1); P('zebrado', 'd', 36, 46, G, 1, yellow, cola=1)
P('e1 muro', 'e', 12, 47.6, M, 7, wall1, cola=1); P('e1 casa', 'e', 29.7, 45.6, 15.8, 11.6, house1)
ALA = 1
if ALA: P('e1 ala', 'e', 14.6, 29.4, 15.8, 12, wing1)
P('e2 casa', 'e', 47.8, 58.2, 14.2, 13, house2); P('e2 muro', 'e', 47.8, 58.7, M, 7, wall2, cola=1); P('e3 casa', 'e', 60, 77, 15.0, 12.4, house3); P('e3 muro', 'e', 58.9, 77.2, M, 8, wall3, cola=1); P('imperiais', 'e', 60, 76, 28.5, 4, royal_palms, cola=1)
P('e4 casa', 'e', 78, 86.7, 13.6, 10.6, house4); P('e4 muro', 'e', 77.6, 88.2, M, 6.4, wall4, cola=1); P('e5', 'e', 89, 107.6, 8.0, 22.5, galpao); P('e5 frente', 'e', 88.4, 108.9, 8.05, 1.1, lambda p: ground_mat(p, 0, p.L, 0, 1.1, 'concreto', 0xa9a49a, .16, 3), cola=1)
P('e6 torre', 'e', 110.2, 126.8, 16, 15, tower); P('e6 patio', 'e', 109, 127, M, 9, yard6, cola=1); P('e7 anexo', 'e', 127.6, 133.4, 15.2, 8.5, annex7); P('e7 muro', 'e', 127.1, 134, M, 8, wall7, cola=1); P('e8', 'e', 134.3, 148.7, 8.6, 15.8, shed8); P('e8 frente', 'e', 134.1, 149, 8.6, 1.6, lambda p: ground_mat(p, 0, p.L, 0, 1.6, 'concreto', 0xa8a195, .16, 3), cola=1)
P('e9 casa', 'e', 150.4, 168.2, 9, 10.6, store9); P('e9 frente', 'e', 149.4, 168.4, M, 9, front9, cola=1)
P('d3 academia', 'd', 35.4, 46.2, 8.8, 1.43, mybox); P('d1 adro', 'd', 12.6, 46.2, M, 3.3, churchyard, cola=1); P('d3 bicicletas', 'd', 38, 41.4, 5.05, .6, bike_rack, cola=1)
P('d4 casa', 'd', 46.9, 58.3, 15.5, 9.4, house4d); P('d4 frente', 'd', 46.6, 52.9, M, 8.3, front4d, cola=1); P('d5', 'd', 53, 62.8, 10.1, 4.5, studio); P('d5 vidro', 'd', 53, 62.8, M, 3, glass5, cola=1); P('d6 casa', 'd', 63.3, 76.7, 12.5, 17.5, house6); P('d6 muro', 'd', 63, 77, M, 5.4, wall6, cola=1)
P('d7', 'd', 77.1, 93, M, 25, plot7, cola=1); P('d7 fundo', 'd', 78.6, 87.4, 28, 9, fundo(2.9, 1.6, 0xddd6c8, 0x8a5545)); P('d8', 'd', 93.3, 106.5, 11.2, 13, fitness); P('d8 frente', 'd', 93.1, 106.9, M, 4.2, front8d, cola=1)
P('d9 casa', 'd', 108, 117.4, 15.2, 11.6, small_house9); P('d9 muro', 'd', 107, 120.9, M, 8, wall9, cola=1); P('d10 casa', 'd', 122.4, 132.4, 13.5, 12, house10); P('d10 muro', 'd', 121, 134.2, M, 6.4, wall10, cola=1); P('d10 verde', 'd', 134.7, 139.5, 11.2, 11.5, verde); P('d10 placa', 'd', 134.3, 140, M, 4, sign10, cola=1)
P('d11 casa', 'd', 141, 155.6, 13.7, 10.2, madeira); P('d11 muro', 'd', 140.1, 156, M, 6.6, wall11, cola=1); P('d12 casa', 'd', 157.2, 168.8, 14.4, 10.8, house12); P('d12 muro', 'd', 156.1, 170.2, M, 7, wall12, cola=1)
P('fundo e2', 'e', 45.6, 59, 33, 10.5, fundo(5.9, 1.9, 0xddd3c2, 0x7f4c3e)); P('predio fundo', 'e', 71, 88, 35, 20, predio); P('fundo e7', 'e', 128, 135, 26, 8, fundo(2.9, 1.5, 0xd8d0c0, 0x86503f)); P('fundo e8', 'e', 139, 151.6, 25.8, 7.8, fundo(3.0, 1.7, 0xddd6c8, 0x8a5342))
P('fundo d4', 'd', 46.6, 58.4, 27.4, 10.5, fundo(4.6, .9, 0xcfccc4, 0xb7b9b4, 0, 'fibro')); P('fundo d6', 'd', 60.4, 72, 33.5, 7.5, fundo(2.9, 1.4, 0xd5cec0, 0x6d5648)); P('fundo d8', 'd', 88.6, 106.2, 27.6, 7.8, fundo(3.0, 1.6, 0xdad0bf, 0x8f5a48)); P('arvores d9', 'd', 107, 140, 29, 9, grove((('mata2', 3, -2, .75), ('ligustro', 9, -4, 1.0), ('mata2', 15, -1, .7), ('jeriva', 20, -5, 1.0), ('mata2', 27, -3, .8))), cola=1); P('arvores e6', 'e', 110, 126, 34, 6, grove((('mata2', 3, -3, .8), ('mata2', 11, -4, .9))), cola=1)
REMOVED = [[278.4, -201.8], [288.8, -192.9], [270.3, -215.6], [263.1, -205.3], [257.5, -225.5], [290.6, -217.4], [316.9, -206.2], [296.7, -181.0], [309.1, -174.8], [320.8, -162.3], [334.0, -148.8], [343.2, -162.2], [351.2, -131.7], [355.3, -150.2], [339.5, -175.5], [243.2, -163.6], [250.6, -149.9], [255.7, -135.0], [254.2, -173.0], [263.1, -161.0], [266.5, -131.4], [277.3, -132.7], [281.3, -120.4], [288.2, -118.1], [289.3, -143.9], [262.2, -176.6], [298.1, -134.8], [310.6, -124.2], [325.8, -114.0], [306.2, -112.7], [334.8, -102.8]]
SIDE_D = [o for o in WORKS if o['nome'].startswith(('calcada d', 'zebrado', 'fundo d', 'arvores d')) or o['nome'][0] == 'd']
WORKS = [o for o in WORKS if o not in SIDE_D]
_e = lambda t: (t[0] - 226) * 115 - (t[1] + 222) * 135 > 0
REMOVED_D = [t for t in REMOVED if not _e(t)]; REMOVED = [t for t in REMOVED if _e(t)]
