import gzip, os
from lightweight import *
from q_quinzel import L_, E_, O_, main_body, parede, pil, beam, boundary, railing_posts, foliage, grass, wheel, sidewalk, darks
from q_hobold import grooves, gable, leaf_v, rim, closed, aberta, planks, eaves, orange_tree, dracaena_, esc, telha, turn as _g, pole
from q_wessler import espelho, big_stone, flat
from q_auling import foliage as nuvem, hedge
from q_nicolau import bau
MT['verniz'] = 35; WORKS = []; Y = .15; GB = 0xe0e2df
REMOVED = [[311.7, -84.7], [321.0, -94.9], [303.7, -96.8], [306.2, -112.7], [355.3, -150.2], [363.7, -156.5], [375.1, -146.5], [375.6, -166.9], [366.3, -138.5], [337.9, -57.3], [349.9, -68.1], [357.5, -59.8], [366.4, -79.0], [372.5, -84.7], [378.9, -99.3], [398.7, -117.7], [412.6, -139.7], [415.9, -125.2]]
K = [((312.7, -49.9), (361.3, -106.6), 0.), ((361.3, -106.6), (400.2, -159.7), 74.68), ((405, -176.6), (422.5, -295.8), 158.27)]
_h = np.frombuffer(gzip.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../game/data/height.bin')).read(), np.uint8).astype(int); _e = _h[:2049 ** 2] | _h[2049 ** 2:] << 8; HG = np.cumsum(np.cumsum(np.where(_e & 1, -(_e >> 1) - 1, _e >> 1).reshape(2049, 2049), 1), 0) / 50
def H(x, z): u, v = (x + 4296) / 4, (z + 3196) / 4; i, j = int(u), int(v); a, b = u - i, v - j; h = lambda m, n: HG[j + n, i + m]; return h(0, 0) + (h(1, 0) - h(0, 0)) * a + (h(0, 1) - h(0, 0)) * b if a + b < 1 else h(1, 1) + (h(0, 1) - h(1, 1)) * (1 - a) + (h(1, 0) - h(1, 1)) * (1 - b)
def W(k, s, o): A, B, s0 = K[k]; A, B = np.array(A), np.array(B); d = nz(B - A); return A + d * (s - s0) + np.array([d[1], -d[0]]) * o
def put(nome, a, b, D, fn, cola=0, sobe=.25, **q):
    L = float(np.linalg.norm(b - a)); d = (b - a) / L; w = lambda u, v: H(*(a + d * u + np.array([-d[1], d[0]]) * v))
    if not cola: c = [w(u, v) for u, v in ((0, 0), (L, 0), (0, -D), (L, -D), (L / 2, 0))]; y0 = max(w(L / 2, 0) + .19, min(c) + .7 * (max(c) - min(c)) + .12); q['alt'] = round(w(L / 2, 0) + sobe - y0, 2)
    r = lambda v: [round(float(x), 3) for x in v]; WORKS.append(dict(nome=nome, a=r(a), b=r(b), L=L, D=D, fn=fn, cola=cola, **q))
def P(nome, k, lado, s0, s1, o, D, fn, cola=0, **q): q['k'] = k; put(nome, *((W(k, s0, o), W(k, s1, o)) if lado == 'e' else (W(k, s1, -o), W(k, s0, -o))), D, fn, cola, **q)
def Q(nome, k, a, b, D, fn, cola=0, **q): q['k'] = k; put(nome, W(k, *a), W(k, *b), D, fn, cola, **q)
jl = lambda xs, y=1, w=1.4, h=1.1: sides(jan(xs, y, w, h))
def F_(p, L, D, h=3, x0=0): solid(p, x0, L, -D, 0, -1, h)
def vo(p, x0, x1, z0, z1, y=.03, c=0xb0a99d): p.mat('concreto', c); p.cx(x0, x1, -.9, y, z0, z1, 0, 'b')
def simple(c, tel, H=2.9, h=1.4, mt='telha', edging=.5):
    def f(p): L, D = p.L, p.D; main_body(p, 0, L, -D, 0, H, c, jan((1.2, L - 2.8), 1, 1.4, 1.1), jl((1.5,)), jl((1.5,)), jl((1.5,))); four_slopes(p, 0, L, -D, 0, H + .05, h, edging, tel, mt); F_(p, L, D)
    return f
def slats(p, x0, x1, y0, y1, c, z=-.07, passo=.17, r=.032, ponta=0, post=2.4):
    n = max(1, round((x1 - x0) / post)); w = (x1 - x0) / n
    def f():
        p.mat('liso', c); p.cx(-.035, .035, y0 - .05, y1 + .03, -.035, .035, 0, 'b'); [p.cx(.035, w - .035, q - .025, q + .025, -.02, .02, 0, 'ed') for q in (y0 + .12, y1 - .18)]
        for x in np.linspace(0, w, max(2, round(w / passo)) + 1)[1:-1]:
            p.cx(x - r, x + r, y0 + .02, y1 - (.05 if ponta else 0), .02, .034, 0, 'tb' + ('c' if ponta else ''))
            if ponta: p._p([(x - r, y1 - .05, .034), (x + r, y1 - .05, .034), (x, y1 + .06, .034)], [(0, 0, 1)] * 3, [(0, 0)] * 3, [(0, 1, 2), (0, 2, 1)])
    for i in range(n): p.piece(('rip', round(w, 3), y0, y1, c, passo, r, ponta), x0 + i * w, 0, z, f)
    p.mat('liso', c); p.cx(x1 - .035, x1 + .035, y0 - .05, y1 + .03, z - .035, z + .035, 0, 'b'); solid(p, x0, x1, z - .08, z + .08, -1, y1)
def base(p, x0, x1, h, c, mt='reboco', capa=None): low_wall(p, x0, x1, h, c, mt, .15, capa=capa); solid(p, x0, x1, -.16, 0, -1, h)
def handrail_run(p, x0, x1, h, c, leaves=1, solid_wall=0, passo=.14): gate_(p, x0, x1, h, c, leaves, -.12, passo, solid_wall, y0=.22); solid(p, x0, x1, -.17, -.05, -1, h)
def net(p, x0, x1, y0, y1, c, z=-.07, post=2.5, cp=None, passo=.16):
    n = max(1, round((x1 - x0) / post)); w = (x1 - x0) / n
    def f():
        p.mat('concreto' if cp else 'liso', cp or c); p.cx(-.05, .05, y0 - .5, y1 + .1, -.05, .05, 0, 'b'); p.mat('liso', c); g = .005
        for x in np.arange(passo, w, passo): p.quad((x - g, y0, .0), (x + g, y0, 0), (x + g, y1, 0), (x - g, y1, 0)); p.quad((x + g, y0, 0), (x - g, y0, 0), (x - g, y1, 0), (x + g, y1, 0))
        for y in np.arange(y0 + .02, y1 + .02, passo): p.quad((0, y - g, .002), (w, y - g, .002), (w, y + g, .002), (0, y + g, .002)); p.quad((w, y - g, .002), (0, y - g, .002), (0, y + g, .002), (w, y + g, .002))
    for i in range(n): p.piece(('tela', round(w, 3), y0, y1, c, cp), x0 + i * w, 0, z, f)
    p.mat('concreto' if cp else 'liso', cp or c); p.cx(x1 - .05, x1 + .05, y0 - .5, y1 + .1, z - .05, z + .05, 0, 'b'); solid(p, x0, x1, z - .08, z + .08, -1, y1)
def edge_line(p, A, B):
    return p.at(mv(A[0], 0, A[1], math.atan2(-(B[1] - A[1]), B[0] - A[0]))), math.dist(A, B)
def top_(p, C, y, mt='concreto', c=0x9b9890, above=1): p.mat(mt, c); flat(p, C, y, above)
def sheet(p, x0, x1, z0, z1, y0, y1, c=0x7b8186, e=.1):
    telha(p, (x0, y0, z1), (x1, y0, z1), (x1, y1, z0), (x0, y1, z0), c, 'fibro'); p.mat('fibro', esc(c, .75)); p.quad((x1, y0 - e, z1), (x0, y0 - e, z1), (x0, y1 - e, z0), (x1, y1 - e, z0)); p.mat('liso', esc(c, .8)); p.quad((x0, y0 - e, z1), (x1, y0 - e, z1), (x1, y0, z1), (x0, y0, z1)); p.quad((x0, y0 - e, z0), (x0, y0 - e, z1), (x0, y0, z1), (x0, y0, z0)) if y0 == y1 else [p.quad(*(q if x == x1 else q[::-1])) for x in (x0, x1) for q in ([(x, y0 - e, z1), (x, y1 - e, z0), (x, y1, z0), (x, y0, z1)],)]
def sides_body(p, x0, x1, z0, z1, y0, y1, c, mt='reboco'): p.mat(mt, c); p.cx(x0, x1, y0, y1, z0, z1, 0, 'b')
def tall_palm(p, x, z, h, skip_list=1, c=0x8d8478):
    plan(p, 'jeriva', x, z, h, 1)
def truck(p, x, z, c=0xe2e3e0, head_=0xd9dbd9):
    def f():
        p.mat('alu', c); p.cx(-1.2, 1.2, 1.0, 3.45, -7.5, -1.75, 0, ''); p.mat('liso', head_); p.cx(-1.1, 1.1, .62, 1.55, -1.6, 0, 0, 'b'); p.cx(-1.05, 1.05, 1.55, 2.5, -1.6, -.2, 0, 'b'); p.mat('tijovidro', 0x1f272b); p.cx(-.95, .95, 1.6, 2.3, -.2, -.17, 0, 't'); [p.cx(*sorted((s * 1.05, s * 1.065)), 1.6, 2.25, -1.2, -.35) for s in (1, -1)]
        p.mat('borracha', 0x232425); p.cx(-.5, .5, .6, 1.0, -7.3, -1.6, 0, ''); p.cx(-1.08, 1.08, .42, .68, -.12, .06); p.cx(-.6, .6, .8, 1.3, 0, .02); p.mat('luz', 0xe8e8e2); [p.cx(a, a + .3, .8, 1.0, 0, .03, 0, 't') for a in (-1.0, .7)]
        for s in (1, -1):
            for q in (-.8, -5.4):
                with p.at(mv(s * 1.12, .46, q, math.pi / 2 * s)): p.mat('borracha', 0x18191a); p.tube([(0, 0, -.26), (0, 0, 0)], .46, 10, 0, 1); p.mat('zinco', 0xa2a5a7); p.disc(0, 0, .01, .2, 8)
    p.piece(('cam', c, head_), x, .06, z, f); solid(p, x - 1.2, x + 1.2, z - 7.5, z, -1, 3.4)
def house2(p):
    L, D = p.L, p.D; c = 0xdad3c2; main_body(p, 0, L, -D, 0, 2.9, c, [O_(3.9, 2.6, 2.45, 1.5, 0xc9c1af, [E_(4.4, .03, 1.6, 2.25, 2)]), J(1.0, .95, 1.8, 1.25, n=2, cq=0xe3e2dc, fino=1, grade=PR), J(7.7, .95, 2.0, 1.25, n=2, cq=0xe3e2dc, fino=1, grade=PR)], jl((2, 7, 12)), jl((2, 7, 12)), jl((2, 7)))
    four_slopes(p, 0, L, -D, 0, 2.95, 1.35, .7, 0x74594a, forro=0xe3dfd3); vo(p, 3.6, 6.8, 0, .9); F_(p, L, D); p.mat('liso', 0x8c7c6c); p.cx(7.0, 7.25, 1.7, 2.0, 0, .09, 0, 't')
def front2(p):
    L = p.L; m = 0x4a3a32
    for a, b in ((0, 4.6), (6.2, 9.2)): base(p, a, b, .16, 0xa59d90, 'concreto'); railing_posts(p, a, b, .2, 1.1, m, passo=.13)
    handrail_run(p, 4.65, 6.15, 1.12, m, passo=.13); handrail_run(p, 9.25, L - .1, 1.12, m, 2, passo=.13); ground_mat(p, 0, L, -6.6, -.1, 'grama', 0xffffff, Y, 2.5); ground_mat(p, 4.7, 6.1, -6.6, 0, 'ladrilho', 0xa79b8c, Y + .03, 2.5); ground_mat(p, 10.6, L - .1, -24, 0, 'concreto', 0xaaa397, Y + .03, 3)
    [plan(p, 'buxinho', x, z, s) for x, z, s in ((1.0, -1.1, 1.3), (2.6, -1.2, 1.5), (4.0, -1.1, 1.2), (7.2, -1.2, 1.5), (8.7, -1.3, 1.2), (3.2, -4.9, 1.0))]; plan(p, 'azaleia', 1.4, -5.4, 1.0); plan(p, 'arb', 8.4, -4.7, .55); boundary(p, L, 0, -26, 1.5, 0xc9c1b2)
AZ, AE = 0x9ab2c2, 0x2f4a68
def house3(p):
    L, D = p.L, p.D; js = [J(x, .9, 1.9, 1.3, n=2, cq=0xe6e7e4, fino=1, grade=0xdfe1de) for x in (4.6, 8.4)]
    main_body(p, 0, L, -D, 0, 2.95, AZ, [O_(.5, 3.2, 2.5, 1.7, 0x8fa7b7, [P_(1.5, 1.0, 2.15, pc=0xe2e2de)]), *js], jl((2, 6.5, 11)), jl((2, 6.5, 11)), jl((2, 7)))
    p.mat('reboco', AE); [p.cx(a, a + .32, -.5, 2.62, -.1, .55, 0, 'b') for a in (.16, 3.72)]; p.cx(.16, 4.04, 2.62, 2.95, -.1, .6); fx(p, 0xe4e6e4, 4.4, L - .1, .72, .8, 0, .05, mt='reboco', t='t')
    four_slopes(p, 0, L, -D, 0, 3.0, 1.7, .7, 0x8a6352); vo(p, .3, 3.9, 0, .7); F_(p, L, D); [solid(p, a, a + .32, 0, .55, -1, 2.6) for a in (.16, 3.72)]
def front3(p):
    L = p.L
    for a, b in ((0, 1.6), (4.8, L)): base(p, a, b, .3, 0x93918c, 'concreto'); railing_posts(p, a, b, .34, 1.28, PR, passo=.12, vara=.009)
    handrail_run(p, 1.65, 4.75, 1.28, PR, 2, passo=.12); ground_mat(p, 0, L, -9, -.1, 'grama', 0xffffff, Y, 2.5); ground_mat(p, 1.6, 4.8, -9, 0, 'ladrilho', 0xa3998d, Y + .03, 2.5); boundary(p, L, 0, -24, 1.3, 0xb9bcbd)
    [plan(p, 'buxinho', x, z, s) for x, z, s in ((6.0, -1.4, 1.7), (9.0, -1.6, 1.9), (12.2, -1.4, 1.6))]; [plan(p, t, x, z, s) for t, x, z, s in (('hortrosa', 7.5, -1.3, 1.1), ('azaleia', 10.6, -1.2, 1.2), ('hortensia', 13.8, -1.3, 1.1), ('azaleia', 5.4, -5.4, 1.1), ('hortensia', 8.6, -7.6, .9), ('azaleia', 11.6, -7.6, 1.0), ('samambaia', .7, -3.2, 1.1))]; plan(p, 'extremosa', 13.0, -5.2, .5, 1)
MU = 0x70757f
def front4(p):
    L = p.L; hs = [1.35, 1.3, 1.3, 1.22, 1.12, 1.0, .9]; n = len(hs); g = 3.6
    for i, h in enumerate(hs): a, b = g + (L - g) * i / n, g + (L - g) * (i + 1) / n; low_wall(p, a, b, h, MU, capa=0x8b9097, passo=3)
    solid(p, g, L, -.16, 0, -1, 1.1); handrail_run(p, .1, g - .05, 1.35, 0xc9cccc, 1, 1); ground_mat(p, 0, L - .1, -2, -.12, 'concreto', 0xa19a8e, Y, 3); ground_mat(p, 4, L - .5, -1.95, -.2, 'grama', 0xffffff, Y + .03, 2.5); foliage(p, 5, L - 1, -1.6, -.8, 5, 9, ('buxinho', 'azaleia', 'vasocapim'), (.7, 1.0))
def front5(p):
    L = p.L; c = 0x9b9892; base(p, 0, 10.6, .85, c, capa=0x85827c); base(p, 14.0, L, .85, c, capa=0x85827c); p.mat('casca', 0x6e6b66); [p.quad((x, .02, .008), (x + w, .02, .008), (x + w * .7, h, .008), (x + w * .2, h * .8, .008)) for x, w, h in ((1, 2.2, .4), (4.4, 1.6, .55), (7.6, 2.6, .35), (14.8, 1.4, .5))]
    handrail_run(p, 10.7, 13.9, 1.1, 0xdfe1de, 1); ground_mat(p, .1, L, -7.6, -.1, 'grama', 0xffffff, Y, 2.5); ground_mat(p, 10.6, 14, -7.6, 0, 'concreto', 0xa8a196, Y + .03, 2.5); plan(p, 'palm', 5.0, -3.4, .95, 1); plan(p, 'jeriva', 2.6, -4.6, .75, 1)
    for x, z, h, s in ((1.6, -1.6, 1.8, 2), (3.4, -1.4, 2.2, 3), (6.9, -1.7, 1.9, 4)): dracaena_(p, x, z, h, s, 0x6f8a3e)
    dracaena_(p, .8, -.8, 1.5, 5, 0x9a3436); dracaena_(p, 1.3, -2.6, 1.3, 6, 0x9a3436); dracaena_(p, 8.6, -1.5, 1.2, 7, 0x8a3a3c); [plan(p, t, x, z, s) for t, x, z, s in (('samambaia', 2.4, -2.4, 1.2), ('touceira', 4.4, -4.8, 1.2), ('azaleia', 9.6, -1.4, 1.0), ('azaleia', 15.4, -1.4, 1.1))]
def house6(p):
    L, D = p.L, p.D; c = 0xc2b3a5; main_body(p, 0, L, -D, 0, 2.95, c, [L_(1.3, .95, 2.2, 1.25, 0xe3e4e1), J(6.2, .95, 2.2, 1.25, n=2, cq=0xe6e7e4, fino=1, grade=0xe0e2df)], jl((2, 6, 10)), jl((2, 6, 10)), jl((2, 7)))
    fx(p, 0xe2ddd4, 0, L, 2.72, 2.95, 0, .05, mt='reboco', t='t'); four_slopes(p, 0, L, -D, 0, 3.0, 1.75, .6, 0x94604c); F_(p, L, D)
    with p.lado('e'): split(p, 5.0, 2.1, 0)
def front6(p):
    L = p.L; g = (8.4, 9.6)
    for a, b in ((0, g[0]), (g[1], L)):
        low_wall(p, a, b, .42, 0xc7c1b4, 'ladrilho', capa=0xdfe0dc); n = max(1, round((b - a) / 1.3)); w = (b - a) / n
        def f(): p.mat('alu', 0xeceeec); [p.cx(*q, -.02, .02, 0, 'b') for q in ((0, .05, .46, 1.36), (.05, w, .46, .5), (.05, w, 1.32, 1.36))]
        for i in range(n): p.piece(('vd', round(w, 3)), a + i * w, 0, -.07, f); guard_rail(p, a + i * w + .05, a + (i + 1) * w, .5, 1.32, -.06)
        solid(p, a, b, -.16, 0, -1, 1.36)
    handrail_run(p, g[0], g[1], 1.36, 0xe8eae8, 1); ground_mat(p, 0, L, -20, 0, 'ladrilho', 0xb0a596, Y, 3); [plan(p, 'vasorafis', x, -.75, s) for x, s in ((.9, .8), (2.6, .7), (4.3, .85), (6.1, .75), (10.9, .8))]
def guard_rail(p, a, b, y0, y1, z, c=0x93a4a9): p.mat('verniz', c); p.quad((a, y0, z), (b, y0, z), (b, y1, z), (a, y1, z)); p.quad((b, y0, z - .015), (a, y0, z - .015), (a, y1, z - .015), (b, y1, z - .015))
RO = 0xb89f98
def house7(p):
    L, D = p.L, p.D; H = 2.6; xv = 7.0; m = 0x5e4030; v = [P_(4.9, .85, 2.1, pc=m)]
    with p.at(mv(0, .3, 0)):
        planks(p, 0, xv, -D, 0, H, RO, v, [P_(1.2, .85, 2.1, pc=m), J(4, 1, 1.2, 1.1, n=2, cq=m, fino=1), J(8, 1, 1.2, 1.1, n=2, cq=m, fino=1)], [J(3, 1, 1.2, 1.1, n=2, cq=m, fino=1), J(8, 1, 1.2, 1.1, n=2, cq=m, fino=1)], [J(2, 1, 1.2, 1.1, n=2, cq=m, fino=1)])
        t = np.linspace(0, math.pi, 13); x, y, w, h = 2.45, .85, .95, 1.0; A = [(x - w, y), (x + w, y)] + [(x + w * math.cos(a), y + h + .55 * math.sin(a)) for a in t]; B = [(x + (a - x) * .86, y + .1 + (b - y) * .9) for a, b in A]; q = lambda Z, z: p._p([(a, b, z) for a, b in Z], [(0, 0, 1)] * len(Z), Z, ears(Z)); p.mat('madeira', m); q(A, .02); p.mat('vidro', 0xffffff, 41.5, 2 * w, 1.6); q(B, .03); p.mat('madeira', m); p.cx(x - .04, x + .04, y + .05, y + h + .48, .03, .05, 0, 't'); p.cx(x - w * .86, x + w * .86, y + h - .03, y + h + .03, .03, .05, 0, 't')
        t1, t2 = 0xa59580, 0x9c8c78; two_slopes(p, 0, xv, -D, 0, H, 1.5, .55, t1, wall_of=RO, edging=0x8a786a); gable(p, 0, xv, H, 1.5, esc(RO, 1.06)); eaves(p, 0, xv, H, 1.5, .57, .55, 0xcfc3ba)
        telha(p, (L + .4, 2.0, .3), (L + .4, 2.0, -D + 2), (xv, 2.5, -D + 2), (xv, 2.5, .3), t2); p.mat('madeira', 0x8a786a); p.quad((xv, 2.42, .3), (xv, 2.42, -D + 2), (L + .4, 1.92, -D + 2), (L + .4, 1.92, .3)); p.quad((xv, 2.36, .31), (L + .4, 1.86, .31), (L + .4, 2.0, .31), (xv, 2.5, .31))
        p.mat('concreto', 0xa99c90); p.cx(xv, L + .1, -1, 0, -D + 2, .1, 0, 'b')
        for z in (0, -3.6, -7.2, -D + 2.1): p.mat('madeira', 0xc9bdb4); p.cx(L - .1, L + .02, 0, 1.98, z - .06, z + .06, 0, 'bc'); solid(p, L - .1, L + .02, z - .06, z + .06, -1, 2)
        p.mat('madeira', 0xc9bdb4); [p.cx(L - .06, L - .02, y, y + .07, -7.2, 0) for y in (.4, .85)]
    p.mat('concreto', 0xa99c90); p.cx(-.1, xv + .1, -1.4, .3, -D - .1, .12, 0, 'b'); [p.cx(4.7, 6.0, -.9, .2 - i * .12, .12 + i * .3, .42 + i * .3, 0, 'bt') for i in range(2)]; solid(p, 0, xv, -D, 0, -1, 3)
def front7(p):
    L = p.L; p.mat('pedra', 0xb5a68e); p.cx(0, .5, -.4, 1.7, -.5, 0, 0, 'b'); g = np.random.default_rng(3); [fx(p, esc(0xb5a68e, float(g.uniform(.82, 1.15))), 0, .5, y, y + .075, 0, .012 + .012 * (i % 3), mt='pedra', t='tb') for i, y in enumerate(np.arange(.05, 1.6, .09))]; solid(p, 0, .5, -.5, 0, -1, 1.7)
    base(p, .5, 11.0, .2, 0xb0a99c, 'concreto'); slats(p, .5, 11.0, .24, 1.3, GB, passo=.16); handrail_run(p, 11.1, 14.6, 1.3, GB, 1, passo=.16); base(p, 14.7, L, .2, 0xb0a99c, 'concreto'); slats(p, 14.7, L, .24, 1.3, GB, passo=.16)
    ground_mat(p, 0, L, -14, -.1, 'grama', 0xffffff, Y, 3); ground_mat(p, 11.1, 14.6, -24, 0, 'concreto', 0xa59a8c, Y + .03, 3); q = (3.0, -4.6); plan(p, 'ligustro', *q, 1.35, 1); r = np.random.default_rng(8); B = [(q[0] + float(r.uniform(-2.0, 2.0)), 3.4 + float(r.uniform(-.7, 1.5)), q[1] + float(r.uniform(-1.8, 1.8)), .75) for _ in range(15)]; nuvem(p, B, 900, 5, (0x6f3f96, 0x8650a8, 0x5d3585), (.11, .2))
    with p.at(mv(L, 0, 0, math.pi / 2)): low_wall(p, 0, 28, 1.9, 0x9c9a94, 'concreto', .15); solid(p, 0, 28, -.15, 0, -1, 1.9)
    with p.at(mv(L - .16, 0, -14, -math.pi / 2)): nuvem(p, [(x, 1.1 + .5 * math.sin(x * 1.7), .0, .5) for x in np.arange(.4, 13.6, .55)], 420, 4, (0x46602f, 0x557038, 0x3a5228), (.07, .13))
    foliage(p, 1, 10, -2.2, -1, 5, 6, ('azaleia', 'samambaia', 'hortensia'), (.8, 1.2)); plan(p, 'touceira', 16.2, -5.5, 1.2); plan(p, 'arb', 9.4, -7.8, .7)
def house8(p): L, D = p.L, p.D; c = 0xb7bbc0; main_body(p, 0, L, -D, 0, 2.95, c, [P_(1.2, 1.0, 2.15, pc=0xdcdcd8), J(3.6, .95, 1.8, 1.2, n=2, cq=0xe0e1de, fino=1), J(7.0, .95, 1.8, 1.2, n=2, cq=0xe0e1de, fino=1)], jl((2, 6, 11)), jl((2, 6, 11)), jl((2, 6))); four_slopes(p, 0, L, -D, 0, 3.0, 1.55, .65, 0x5b5e61, 'fibro', 0xdadbd9); p.mat('zinco', 0x7b7f81); F_(p, L, D)
MC, TC = 0xa2a6ad, 0xa1968c
def big_wall(p, L, empties=()):
    n = max(1, round(L / 2.9)); w = L / n; low_wall(p, 0, L, 2.05, MC, capa=0x8d9198, passo=3); solid(p, 0, L, -.16, 0, -1, 2.1)
    def f(): p.mat('tijolo', TC, 3, w, 1.4); p.quad((.5, .5, .012), (w - .5, .5, .012), (w - .5, 1.65, .012), (.5, 1.65, .012)); p.mat('reboco', 0xb9bdc3); [p.cx(*q, 0, .04, 0, 't') for q in ((.42, .5, .42, 1.73), (w - .5, w - .42, .42, 1.73), (.5, w - .5, .42, .5), (.5, w - .5, 1.65, 1.73))]
    [p.piece(('qd', round(w, 2)), i * w, 0, 0, f) for i in range(n) if i not in empties]
def front8(p):
    L = p.L; q = 4.2; handrail_run(p, .1, 3.6, 2.0, 0xb9bec2, 1, 1)
    with p.at(mv(3.7, 0, 0)): big_wall(p, L - 3.7 - q)
    base(p, L - q, L, .6, MC, capa=0x8d9198); n = 3; w = q / n
    for i in range(n): a = L - q + i * w; guard_rail(p, a + .04, a + w, .65, 1.75, -.06); p.mat('alu', 0xc3c7c9); p.cx(a, a + .04, .6, 1.8, -.09, -.05, 0, 'b')
    p.mat('alu', 0xc3c7c9); p.cx(L - q, L, 1.75, 1.8, -.09, -.05); solid(p, L - q, L, -.16, 0, -1, 1.8); ground_mat(p, 0, L, -8.6, -.1, 'ladrilho', 0x9d9a94, Y, 3); ground_mat(p, 4, L, -4, -.2, 'grama', 0xffffff, Y + .03, 2.5); foliage(p, L - q, L - .4, -1.5, -.7, 5, 12, ('azaleia', 'buxinho', 'touceira'), (1.1, 1.6)); [plan(p, 'arb', x, -2.8, s) for x, s in ((L - 1.6, .7), (L - 4.6, .8), (6.4, .7))]
def side8(p): L = p.L; q = 4; base(p, 0, q, .6, MC, capa=0x8d9198); guard_rail(p, .04, q, .65, 1.75, -.06); p.mat('alu', 0xc3c7c9); p.cx(0, q, 1.75, 1.8, -.09, -.05); solid(p, 0, q, -.16, 0, -1, 1.8); p.M = p.M @ mv(q, 0, 0); big_wall(p, L - q)
def yard9(p):
    L = p.L; from q_semaforo import ground; ground(p, [(0, 0), (L, 0), (L, -41), (25.5, -41), (2, -2.6)], 'concreto', 0x94816a, .16, 3, 3); r = np.random.default_rng(4)
    ground(p, [(0, .0), (9, 0), (15, -11), (24, -36), (20, -32), (1.6, -2.4)], 'grama', 0xffffff, .19, 2.5); ground(p, [(9, 0), (16, 0), (17, -6), (13, -7)], 'grama', 0xe6dcc2, .185, 2.5)
    [big_stone(p, x, z, s, i % 3) for i, (x, z, s) in enumerate(((2.4, -.8, .42), (3.8, -.5, .33), (5.2, -.9, .5), (6.6, -.5, .36), (8.4, -.8, .44), (10.2, -.5, .34), (3.6, -3.4, .4), (5.4, -5.8, .46), (7.6, -8.4, .38)))]
    [plan(p, 'tufo', float(4 + r.random() * 12), -float(.8 + r.random() * 3.4) - i * .35, round(float(r.uniform(.8, 1.5)), 2)) for i in range(16)]; plan(p, 'touceira', 9, -6, 1.2); plan(p, 'arb', 14, -13, .6)
def front10(p):
    L = p.L; base(p, .6, 17.4, .5, 0x9d978c, 'concreto'); net(p, .6, 17.4, .55, 1.65, 0x8d9290, cp=0xb0aa9e); az = 0x3f629a
    for i in range(2):
        a = 17.6 + i * 3.0; w = 2.95; p.mat('liso', az); [p.tube(q, .03, 5) for q in ([(a, .22, -.1), (a, 1.95, -.1)], [(a + w, .22, -.1), (a + w, 1.95, -.1)], [(a, .25, -.1), (a + w, .25, -.1)], [(a, 1.92, -.1), (a + w, 1.92, -.1)], [(a, .25, -.1), (a + w, 1.92, -.1)])]; g = .005
        for x in np.arange(a + .15, a + w, .15): p.quad((x - g, .25, -.1), (x + g, .25, -.1), (x + g, 1.92, -.1), (x - g, 1.92, -.1)); p.quad((x + g, .25, -.1), (x - g, .25, -.1), (x - g, 1.92, -.1), (x + g, 1.92, -.1))
    solid(p, 17.5, 23.6, -.16, -.04, -1, 1.95); low_wall(p, 23.9, L, 2.2, 0x99968f, 'concreto'); solid(p, 23.9, L, -.16, 0, -1, 2.2); ground_mat(p, 0, L, -34, -.1, 'concreto', 0x9a876f, .16, 4, 3); r = np.random.default_rng(6)
    p.mat('madeira', 0x6f5f4c); [p.tube([(1.2, -.1, -1.4), (1.2 + math.cos(a) * k * .5, .9, -1.4 + math.sin(a) * k * .5), (1.2 + math.cos(a) * k, 1.5 + k * .5, -1.4 + math.sin(a) * k)], .014, 3) for a, k in ((i * 1.05, float(r.uniform(.4, 1.0))) for i in range(18))]; [plan(p, 'tufo', float(x), -.7, round(float(r.uniform(.6, 1.1)), 2)) for x in np.arange(2.5, 17, 1.9)]
def shed10(p):
    L, D = p.L, p.D; az = 0x3c5c8f; y0, y1 = 6.0, 5.0; sheet(p, -.4, L + .4, -D, .9, y0, y1, 0x8f9496, .12); w = 0xdcdad4; n = 6
    with p.at(mv(0, 0, -D + .3)): parede(p, 0, L, p.low, y1 - .15, w, mat='concreto')
    for x, q in ((0, 'e'), (L, 'd')):
        p.mat('reboco', w); s = -1 if q == 'e' else 1; f = [(x, 2.2, -.2), (x, 2.2, -D), (x, y1 - .1, -D), (x, y0 - .1, -.2)]; p.quad(*(f[::-1] if s < 0 else f)); f = [(x - s * .14, *u[1:]) for u in f]; p.quad(*(f if s < 0 else f[::-1])); p.cx(x - .07, x + .07, -1, 2.2, -D, -7, 0, 'b'); solid(p, x - .1, x + .1, -D, -7, -1, 5)
    p.mat('liso', az); [(p.cx(x - .13, x + .13, -.8, y0 - .1, -.3, 0, 0, 'b'), solid(p, x - .15, x + .15, -.32, 0, -1, 5)) for x in np.linspace(.15, L - .15, n)]; p.cx(0, L, y0 - .55, y0 - .12, -.24, -.06); [p.cx(x - .08, x + .08, 5.0, 5.3, -D + .3, -.3) for x in np.linspace(.15, L - .15, n)]
    p.mat('concreto', 0x8f8a80); p.quad((0, .04, .8), (L, .04, .8), (L, .04, -D + .3), (0, .04, -D + .3)); [truck(p, x, z, c) for x, z, c in ((3.2, -1.6, 0xe2e3e0), (8.0, -2.2, 0xdcddd9), (12.6, -1.4, 0xe2e3e0), (17.4, -2.6, 0xe2e3e0), (22.4, -1.8, 0xdcddd9))]; solid(p, 0, L, -D, -D + .3, -1, 5)
def building11(p):
    L, D = p.L, p.D; c = 0xb0b4b8; cl = 0xc9ccce; y1, y2, H = 3.1, 5.9, 9.4; esq = 0x24282b; w = L / 3
    with p.at(mv(0, 0, -5.5)): parede(p, 0, L, p.low, y1, 0x8d9092, [E_(9, .05, 1.0, 2.1)])
    p.mat('reboco', 0x9a9da0); p.quad((0, y1 - .02, -5.5), (L, y1 - .02, -5.5), (L, y1 - .02, 0), (0, y1 - .02, 0)); p.mat('concreto', 0x8a8782); p.quad((0, .03, 0), (L, .03, 0), (L, .03, -5.5), (0, .03, -5.5))
    for q, t in (('e', [E_(8, 6.9, 2.2, 1.4, 2, esq), E_(14, 6.9, 2.2, 1.4, 2, esq), E_(8, 3.9, 2.2, .9, 2, esq)]), ('d', [E_(3, .3, 5, 2.6, 4, esq), E_(10, .3, 5, 2.6, 4, esq), E_(3, 6.6, 3.4, 2.1, 3, esq), E_(11, 6.6, 3.4, 2.1, 3, esq), E_(4, 3.8, 9, 1.1, 7, esq)])):
        with p.lado(q): parede(p, 0, D, p.low, H, c, t, suj=.4)
    with p.lado('f'): parede(p, 0, L, p.low, H, c, [E_(x, y, 2, 1.2, 2, esq) for x in (3, 9, 14) for y in (3.9, 6.9)], suj=.4)
    for i in range(4): x = min(L - .2, max(.2, i * w)); p.mat('reboco', cl); p.cx(x - .2, x + .2, p.low, y1, -.45, 0, 0, 'bc'); solid(p, x - .2, x + .2, -.45, 0, -2, y1)
    for i in range(3):
        a, b = i * w + .2, (i + 1) * w - .2
        if i != 1: railing_(p, a, b, .06, 2.2, 0x3a3d40, -.2, .13, 'v', (b - a) / 2, .011); solid(p, a, b, -.25, -.15, -1, 2.2)
    parede(p, 0, L, y1, y2, c, [E_(i * w + .5, y1 + 1.0, w - 1.0, 1.0, 6, esq) for i in range(3)], base=0, suj=.4); parede(p, 0, L, y2, H, c, [E_(i * w + .9, y2 + .15, w - 1.8, 2.35, 3, esq) for i in range(3)], base=0, suj=.4)
    for i in range(3):
        a, b = i * w + .35, (i + 1) * w - .35; z = (1.5, 1.0) if i % 2 else (1.0, 1.5)
        for y in (y2 - .08, H - .55):
            C = [(a, 0), (a, z[0]), (b, z[1]), (b, 0)]; top_(p, C, y + .2, 'reboco', cl); top_(p, C, y, 'reboco', cl, 0)
            for A, B in zip(C, C[1:]):
                q, l = edge_line(p, A, B)
                with q: p.mat('reboco', cl); p.quad((0, y, 0), (l, y, 0), (l, y + .2, 0), (0, y + .2, 0))
        s = i % 2; x = b if s else a; p.mat('reboco', cl); p.cx(x - .1, x + .1, y2, H - .5, 0, z[1] if s else z[0], 0, 'bct'); q, l = edge_line(p, (a, z[0] - .06), (b, z[1] - .06))
        with q: railing_(p, .05, l - .05, y2 + .16, y2 + 1.15, PR, 0, .11, 'v', l / 3, .009)
    parapet(p, 0, L, -D, 0, H - .05, .75, cl); solid(p, 0, L, -D, -5.5, -2, H); solid(p, 0, L, -5.5, 0, y1 - .1, H)
def front11(p):
    L = p.L; hs = (.35, .55, .75, .95, 1.15, 1.3); g = 19.4; n = len(hs)
    for i, h in enumerate(hs): a, b = g + (L - g) * i / n, g + (L - g) * (i + 1) / n; low_wall(p, a, b, h, 0xa9adb1, capa=0x8f9397); p.mat('concreto', 0x7a6a56); p.quad((a, h - .06, -.15), (b, h - .06, -.15), (b, h - .06, -1.5), (a, h - .06, -1.5)); p.mat('reboco', 0xa9adb1); p.quad((b, -.5, -1.5), (a, -.5, -1.5), (a, h, -1.5), (b, h, -1.5)); plan(p, 'buxinho', (a + b) / 2, -.8, 1.35, 1); solid(p, a, b, -1.5, 0, -1, h)
    ground_mat(p, 0, g, -5, 0, 'concreto', 0x9b978f, Y, 3); ground_mat(p, g, L, -12, -1.4, 'ladrilho', 0xa19d96, Y, 3)
def totem(p):
    p.mat('liso', 0x1f3f8f); p.cx(-.75, .75, -.5, 5.0, -.18, .18, 0, 'b'); p.mat('liso', 0xdfe2e4); p.cx(-.8, .8, -.5, .35, -.23, .23, 0, 'b'); texto(p, 'EDIBA', 0, 3.9, .42, .18, 0xf0f1ee, larg=1.25, grosso=.01)
    with p.at(mv(0, 0, 0, math.pi)): texto(p, 'EDIBA', 0, 3.9, .42, .18, 0xf0f1ee, larg=1.25, grosso=.01)
    solid(p, -.8, .8, -.23, .23, -1, 5)
def sun_poly(p, V, y0, y1, passo=1.5):
    zs = [v[1] for v in V]; z = min(zs)
    while z < max(zs) - .05:
        m = min(z + passo, max(zs)); c = (z + m) / 2; xs = sorted(a[0] + (b[0] - a[0]) * (c - a[1]) / (b[1] - a[1]) for a, b in zip(V, V[1:] + V[:1]) if (a[1] - c) * (b[1] - c) < 0); solid(p, xs[0], xs[-1], z, m, y0, y1) if len(xs) > 1 else 0; z = m
def water_x(p, x0, x1, z0, z1, ya, yb, c=0x7b8186, b=.35, e=.12):
    k = (yb - ya) / (x1 - x0); X0, X1, Z0, Z1 = x0 - b, x1 + b, z0 - b, z1 + b; A, B = ya - k * b, yb + k * b; telha(p, (X1, B, Z1), (X1, B, Z0), (X0, A, Z0), (X0, A, Z1), c, 'fibro'); p.mat('liso', esc(c, .8)); p.quad((X0, A - e, Z1), (X1, B - e, Z1), (X1, B, Z1), (X0, A, Z1)); p.quad((X1, B - e, Z1), (X1, B - e, Z0), (X1, B, Z0), (X1, B, Z1)); p.quad((X0, A - e, Z0), (X0, A - e, Z1), (X0, A, Z1), (X0, A, Z0)); p.mat('fibro', esc(c, .7)); p.quad((X0, A - e, Z0), (X1, B - e, Z0), (X1, B - e, Z1), (X0, A - e, Z1))
def oitao(p, x0, x1, ya, yb, c, mt='reboco', z=0):
    y = min(ya, yb); p.mat(mt, c); V = [(x0, y, z), (x1, y, z), (x1, yb, z) if yb > ya else (x0, ya, z)]; p._p(V, [(0, 0, 1)] * 3, [v[:2] for v in V], [(0, 1, 2)])
CP = 0xb9bdc2
def building1(p):
    V = [(0, 0), (9.6, 0), (11.3, -3.0), (3, -17.4), (-7.3, -11.2)]; H = 12.2; fh = 3.05; T = (13, 0); bc = 0xe2e3e1; pl = 0x9ea3a9
    F = [([2.0, 6.3], [L_(1.4, 1.5, 1.5, .7), L_(4.2, 1.5, 1.5, .7), L_(7.0, 1.5, 1.5, .7)]), ([.9], [E_(.6, .1, 2.1, 2.4, 2)]), ([1.4, 5.4, 9.6, 13.2], [R_(1.0, 3.2, 2.5, pc=0xd9dbda), P_(6.0, 1.2, 2.2, pc=0x5b4030), R_(9.2, 3.2, 2.5, pc=0xd9dbda)]), ([2, 6, 10], []), ([2.4, 8.6], [])]
    for i, (A, B) in enumerate(zip(V, V[1:] + V[:1])):
        q, l = edge_line(p, A, B); xs, tr = F[i]; w = 1.4 if i != 1 else 1.7
        with q:
            parede(p, 0, l, p.low, H, CP, tr + [J(x, fh * n + 1.0, w, 1.15, n=2, cq=bc, fino=1, ps=0) if i != 1 else E_(x, fh * n + .1, w, 2.2, 2) for x in xs for n in (1, 2, 3)], suj=.3)
            [fx(p, bc, x - .06, x + w + .06, fh * n + 2.15, fh * n + 2.42, 0, .05, t='t') for x in xs for n in (1, 2, 3) if i != 1]; fx(p, pl, 0, l, 2.86, 3.05, 0, .04, mt='reboco', t='t'); fx(p, pl, -.05, l + .05, H - .02, H + .75, -.18, .06, mt='reboco')
    top_(p, V, H, 'concreto', 0x8f9294); C = [(9.6, 0), T, (11.3, -3.0)]
    for n in (1, 2, 3, 4):
        y = fh * n; top_(p, C, y + .06, 'reboco', bc); top_(p, C, y - .18, 'madeira', 0x8a5a38, 0)
        for A, B in zip(C, C[1:]):
            q, l = edge_line(p, A, B)
            with q:
                p.mat('reboco', bc); p.quad((0, y - .18, 0), (l, y - .18, 0), (l, y + .06, 0), (0, y + .06, 0))
                if n < 4: guard_rail(p, .05, l - .05, y + .12, y + 1.05, -.03); p.mat('alu', 0xc4c7c8); p.cx(0, l, y + 1.05, y + 1.1, -.07, -.01)
    p.mat('concreto', 0xa39f99); top_(p, C, .2, 'ladrilho', 0xa39f99); pil(p, 12.0, -.45, fh * 4 - .1, CP, .16); solid(p, 11.8, 12.2, -.7, -.25, -1, 3); sun_poly(p, V, -2, H)
def p_e1(p):
    L = p.L; ground_mat(p, 0, L, -.5, 0, 'ladrilho', 0xa09c95, Y + .03, 2); p.mat('liso', 0xc9a52c)
    for x in (13.3, 14.4, 15.5): p.tube([(x, -.3, .55), (x, 1.0, .55)], .06, 7, 0, 1); solid(p, x - .08, x + .08, .47, .63, -1, 1)
def stone2(p): L = p.L; low_wall(p, 0, L, 1.75, 0xb8a98f, 'pedra', .18, capa=0xcac0ae); solid(p, 0, L, -.18, 0, -1, 1.75)
def diamond(p, x, y, w, h, c=0xdfe0dc):
    def f():
        p.mat('liso', c); [p.cx(*q, .05, .075, 0, 't') for q in ((0, w, 0, .03), (0, w, h - .03, h), (0, .03, 0, h), (w - .03, w, 0, h))]; k = .34
        for a in np.arange(-h, w, k):
            for s in (1, -1):
                t0, t1 = max(0, -a), min(h, w - a)
                if t1 - t0 > .08: q = lambda t, d: ((a + t if s > 0 else w - a - t) + d, t, .068); g = .012; p.quad(q(t0, -g), q(t0, g), q(t1, g), q(t1, -g))
    p.piece(('los', w, h), x, y, 0, f)
def house2d(p):
    L, D = p.L, p.D; c = 0xded7c8; main_body(p, 0, L, -D, 0, 2.95, c, [J(1.1, .95, 2.0, 1.25, n=2, cq=0xe3e2dc, fino=1), P_(4.5, 1.0, pc=0xddd9cf), J(6.9, .95, 1.8, 1.25, n=2, cq=0xe3e2dc, fino=1)], jl((1.5, 6, 9.4)), jl((1.5, 6, 9.4)), jl((2, 6))); diamond(p, 1.1, .95, 2.0, 1.25); diamond(p, 6.9, .95, 1.8, 1.25)
    four_slopes(p, 0, L, -D, 0, 3.0, 1.9, .65, 0xa8553c, forro=0xe6e1d5); vo(p, 4.2, 5.8, 0, 1.0); F_(p, L, D)
def front2d(p):
    L = p.L; base(p, 0, 9.4, .25, 0xd6d1c5); slats(p, 0, 9.4, .29, 1.3, GB); handrail_run(p, 9.5, 13.0, 1.3, GB, 1, passo=.16); base(p, 13.1, L, .25, 0xd6d1c5); slats(p, 13.1, L, .29, 1.3, GB)
    from q_semaforo import ground; ground(p, [(0, 0), (9.4, 0), (4.5, -8), (-5, -8)], 'grama', 0xffffff, Y, 2.5); ground(p, [(9.4, 0), (L, 0), (9.4, -9), (4.4, -8)], 'ladrilho', 0xa79d90, Y + .02, 2.5); [plan(p, t, x, z, s) for t, x, z, s in (('buxinho', 1.5, -.9, 1.1), ('azaleia', 3.4, -1.0, 1.2), ('hortensia', 5.4, -.9, 1.0), ('azaleia', 7.4, -.9, 1.1), ('arb', 1.0, -4.0, .6), ('bana', 13.6, -2.0, .8))]
def three(p):
    L, D = p.L, p.D; c = 0xdcdbd6; f = [J(x, y, 1.5, 1.1, n=2, cq=0xdfe0dc, fino=1) for x in (1.6, 6.2, 11.0) for y in (1.0, 4.0, 7.0)]; g = [J(x, y, 1.4, 1.1, n=2, cq=0xdfe0dc, fino=1) for x in (1.5, 5.6) for y in (1.0, 4.0, 7.0)]; main_body(p, 0, L, -D, 0, 9.1, c, f, sides(g), sides(g), sides(f)); parapet(p, 0, L, -D, 0, 9.05, .8, 0x8f9498); solid(p, 0, L, -D, 0, -2, 9)
def house3d(p):
    L, D = p.L, p.D; c = 0xc3bcae; main_body(p, 0, L, -D, 0, 2.75, c, [J(.8, 1.0, 1.5, 1.1, n=2, cq=0xdddcd6, fino=1), P_(3.5, .85, 2.05, pc=0x7a5a44), J(5.6, 1.0, 1.5, 1.1, n=2, cq=0xdddcd6, fino=1)], jl((1.5, 6)), jl((1.5, 6)), jl((3,)), suj=.7)
    four_slopes(p, 0, L, -D, 0, 2.8, 1.3, .5, 0x84898c, 'fibro', 0xcfc9bd); telha(p, (2.8, 2.3, 1.5), (5.2, 2.3, 1.5), (5.2, 2.72, .3), (2.8, 2.72, .3), 0x84898c, 'fibro'); vo(p, 2.8, 5.2, 0, 1.6); [(pil(p, x, 1.4, 2.28, 0xd8d3c7, .06), solid(p, x - .06, x + .06, 1.34, 1.46, -1, 2.2)) for x in (2.95, 5.05)]; F_(p, L, D)
def front3d(p):
    L = p.L; from q_semaforo import ground; m = 0xdcdad3; g = (7.0, 8.2)
    for a, b in ((0, g[0]), (g[1], L)): base(p, a, b, .3, m); slats(p, a, b, .34, 1.35, GB, ponta=1)
    handrail_run(p, *g, 1.35, GB, 1, passo=.15); ground(p, [(0, -.1), (L, -.1), (2.6, -17.5), (-8, -14.5), (-9.5, -13)], 'grama', 0xffffff, Y, 3); r = np.random.default_rng(2); p.mat('pedra', 0xa79e90)
    for i in range(12): t = i / 11; x, z = 7.6 - 8.4 * t + float(r.uniform(-.15, .15)), -.7 - 11.3 * t; w = .34 + .1 * float(r.random()); ground(p, [(x - w, z - .3), (x + w * .7, z - .36), (x + w, z + .1), (x + .1, z + .34), (x - w * .9, z + .24)], 'pedra', 0xa79e90, Y + .035, 2)
    [dracaena_(p, x, z, h, s, 0x5d7a3c) for x, z, h, s in ((1.0, -1.6, 3.2, 3), (1.5, -2.1, 2.5, 4), (.5, -2.3, 2.8, 5), (1.2, -1.2, 1.9, 8))]; [plan(p, t, x, z, s) for t, x, z, s in (('azaleia', 3.4, -.9, 1.0), ('hortensia', 10.6, -1.0, 1.1), ('samambaia', 5.4, -.9, 1.0), ('ligustro', 5.6, -9.0, .8))]
def shed4(p):
    L, D = p.L, p.D; w = 0xdad9d4; c = 0x676e76; main_body(p, 0, L, -D, 0, 4.0, w, [P_(7.4, 1.0, pc=0xc9cccc), J(1.4, 2.3, 1.8, .8, n=2, cq=0xb9bdc0, fino=1)], jl((3, 9), 2.4, 1.6, .8), jl((3, 9), 2.4, 1.6, .8), [], suj=.7)
    with p.at(mv(0, 0, .06)): p.mat('enrolar', c, 1, L, 1.7); p.quad((-.06, 3.7, 0), (L + .06, 3.7, 0), (L + .06, 5.4, 0), (-.06, 5.4, 0))
    p.mat('enrolar', c, 1, D, 1.7); p.quad((L + .06, 3.7, .06), (L + .06, 3.7, -D), (L + .06, 5.4, -D), (L + .06, 5.4, .06)); p.quad((-.06, 3.7, -D), (-.06, 3.7, .06), (-.06, 5.4, .06), (-.06, 5.4, -D)); p.mat('fibro', 0x8a8f92); p.quad((L, 3.7, .0), (-0, 3.7, .0), (0, 5.4, .0), (L, 5.4, .0)); p.quad((0, 4.6, 0), (L, 4.6, 0), (L, 4.0, -D), (0, 4.0, -D)); p.mat('alu', 0x8d9297); p.cx(-.09, L + .09, 5.4, 5.46, -.04, .09); [p.cx(*sorted((x, x + s)), 5.4, 5.46, -D, -.04) for x, s in ((-.09, .13), (L + .09, -.13))]; p.quad((L, 3.7, -D), (0, 3.7, -D), (0, 5.0, -D), (L, 5.0, -D)); F_(p, L, D, 5)
def parking4(p):
    from q_semaforo import ground; ground(p, [(0, 0), (14.8, 0), (9.5, -8), (4, -18), (1.2, -16), (8, -5.5), (0, -1.5)][:2] + [(11.2, -5.6), (1.7, -.9)], 'concreto', 0xa09a90, Y, 3); ground(p, [(11.4, -4), (13.0, -2.6), (4.0, -17.4), (3.4, -17.0)], 'concreto', 0xa09a90, Y, 3)
    for i in range(3): x = 10.6 + i * 1.5; ground(p, [(x, -.4), (x + .14, -.4), (x - .9, -3.2 + i * .3), (x - 1.04, -3.2 + i * .3)], 'liso', 0xc4a53a, Y + .02, 3)
def wall5(p):
    L = p.L; low_wall(p, 0, L, 2.9, 0xd0cec6, capa=0xa9a59c, passo=3); solid(p, 0, L, -.15, 0, -1, 2.9); r = np.random.default_rng(5)
    for s, o in ((1, .008), (-1, -.158)):
        for i in range(9): x, y, w, h = float(r.uniform(.6, L - 2.4)), float(r.uniform(0, 1.7)), float(r.uniform(.5, 1.6)), float(r.uniform(.3, .9)); p.mat('concreto', (0x9b9488, 0x8d7f70)[i % 2]); V = [(x, y), (x + w * .8, y - .1), (x + w, y + h * .6), (x + w * .5, y + h), (x + w * .1, y + h * .7)]; V = [(a, b, o) for a, b in V]; p._p(V, [(0, 0, s)] * 5, [v[:2] for v in V], [(0, t, t + 1) if s > 0 else (0, t + 1, t) for t in range(1, 4)])
def heap(p, x, z, r, h, c, skip_list=1):
    g = np.random.default_rng(skip_list); n, m = 10, 4; q = g.uniform(.8, 1.2, (n + 1, m)); q[-1] = q[0]; p.mat('concreto', c); p.strip_of(np.array([[(x + q[i, j] * r * w * math.cos(a), y * h * (.85 + .15 * q[i, j]), z - q[i, j] * r * w * math.sin(a)) for j, (w, y) in enumerate(((1, -.4), (.66, .5), (.33, .88), (.02, 1)))] for i, a in enumerate(np.linspace(0, 2 * math.pi, n + 1))]), np.arange(n + 1) * .6, np.arange(m) * .6, smooth_i=0, smooth_j=0)
    for i in range(12):
        a, k = float(g.uniform(0, 6.3)), float(g.uniform(.5, 1.15)); s = .1 + .1 * float(g.random()); y = max(.06, h * (1 - k) * 1.1)
        with p.at(mv(x + math.cos(a) * k * r, y, z + math.sin(a) * k * r, a * 2)): p.mat('tijolo' if i % 3 else 'concreto', 0xa86a4c if i % 3 else 0xb5afa5); p.cx(-s * 1.4, s * 1.4, -.05, s, -s * .7, s * .7, 0, 'b')
    solid(p, x - r * .6, x + r * .6, z - r * .6, z + r * .6, -1, h * .7)
def plot5(p):
    from q_semaforo import ground; ground(p, [(1.6, 0), (20.2, 0), (11.4, -25), (-9.5, -25)], 'concreto', 0x8d745a, Y, 3); [heap(p, *q) for q in ((15.0, -5.2, 1.9, 1.0, 0x86694e, 1), (10.4, -8.6, 2.3, 1.2, 0x9b9185, 2), (5.6, -5.4, 1.5, .7, 0x8b7258, 3), (13.4, -14.4, 2.0, .9, 0x9b9185, 4), (4.6, -14.2, 1.7, .8, 0x86694e, 6))]
    [plan(p, 'tufo', x, z, s) for x, z, s in ((18.6, -.8, 1.2), (17.4, -1.2, .9), (12.6, -.7, .8), (8.0, -1.0, 1.1), (3.0, -.9, 1.2), (2.2, -4.0, 1.3), (16.2, -10.4, 1.3), (14.8, -17.6, 1.2), (.4, -9.5, 1.2))]; p.mat('madeira', 0x7f6a52); [p.tube([(a, .25, b), (c, .35 + i * .05, d)], .05, 4) for i, (a, b, c, d) in enumerate(((7.6, -10.8, 11.4, -11.6), (8.0, -11.6, 11.0, -10.6), (12.0, -6.2, 14.2, -8.0)))]
def ruin5(p):
    L, D = p.L, p.D; t = 0x977866; w = 0xd3cfc5; e = .16
    def panel(x0, x1, y0, y1, z0, z1, c, mt): p.mat(mt, c); p.cx(x0, x1, y0, y1, z0, z1, 0, 'b')
    for q in ((0, 2.2, -1, 2.7, w), (2.2, 3.2, 2.15, 2.7, w), (3.2, 5.4, -1, 2.7, t), (5.4, 6.8, -1, .9, t), (5.4, 6.8, 2.1, 2.7, t), (6.8, L, -1, 2.3, t)): panel(*q[:4], -e, 0, q[4], 'tijolo' if q[4] == t else 'reboco')
    panel(0, e, -1, 2.7, -D, -e, t, 'tijolo'); panel(L - e, L, -1, 1.6, -D * .6, -e, t, 'tijolo'); panel(L - e, L, -1, 2.7, -D, -D * .6, w, 'reboco'); panel(e, L - e, -1, 2.7, -D, -D + e, w, 'reboco'); panel(4.6, 4.6 + e, -1, 2.7, -D + e, -e, w, 'reboco'); p.mat('concreto', 0x918a7e); p.quad((0, .1, 0), (L, .1, 0), (L, .1, -D), (0, .1, -D)); p.mat('madeira', 0x7a5f47); zm = -D / 2; yc = 4.1
    [p.tube([(x, yc, zm), (x, 2.72, z)], .05, 4) for x in np.arange(.4, L - .8, .95) for z in (.35, -D - .3)]; [p.cx(.1, L - .9 - k, y - .06, y + .06, z - .05, z + .05) for y, z, k in ((yc, zm, 0), (3.42, zm / 2, .9), (3.42, zm * 1.5, 0))]; p.cx(4.5, 4.7, 2.7, yc, zm - .06, zm + .06, 0, 'b'); solid(p, 0, 2.2, -e, 0, -1, 3); solid(p, 3.2, L, -e, 0, -1, 3); solid(p, 0, e, -D, 0, -1, 3); solid(p, L - e, L, -D, 0, -1, 3); solid(p, 0, L, -D, -D + e, -1, 3); solid(p, 4.6, 4.8, -D, 0, -1, 3)
TJ, PC = 0x97796a, 0x6c7279
def bricks(p, x0, x1, y0, y1, vs=(), n=3):
    parede(p, x0, x1, y0, y1, TJ, vs, mat='tijolo', suj=.5, base=0); p.mat('reboco', PC); [p.cx(x - .14, x + .14, y0, y1, 0, .06, 0, 'tb') for x in np.linspace(x0 + .14, x1 - .14, n + 1)]
def nave1(p):
    L, D = p.L, p.D; ya, yb = 6.4, 5.0; bricks(p, 0, L, p.low, yb, [E_(.9, 1.4, 1.7, 1.0, 4), E_(3.7, 1.4, 1.7, 1.0, 4), E_(6.5, 1.4, 1.7, 1.0, 4)]); oitao(p, 0, L, ya, yb, TJ, 'tijolo'); fx(p, PC, 0, L, 3.6, 3.85, 0, .06, mt='reboco', t='t')
    with p.lado('d'): bricks(p, 0, D, p.low, yb, [E_(x, 2.6, 2.0, .9, 5) for x in (2.6, 7.2)], 8)
    with p.lado('e'): bricks(p, 0, D, p.low, yb, [E_(x, 2.8, 2.2, .9, 5) for x in (5, 14, 23, 30)], 8); p.mat('tijolo', TJ); p.quad((0, yb, 0), (D, yb, 0), (D, ya, 0), (0, ya, 0))
    with p.lado('f'): parede(p, 0, L, p.low, yb, TJ, mat='tijolo', base=0)
    p.mat('tijolo', TJ); p._p([(L, yb, -D), (0, yb, -D), (0, ya, -D)], [(0, 0, -1)] * 3, [(0, 0), (L, 0), (L, 1.4)], [(0, 1, 2)]); water_x(p, 0, L, -D, 0, ya, yb); solid(p, 0, L, -D, 0, -2, 6)
def nave2(p):
    L, D = p.L, p.D; ya, yb = 5.3, 6.5; y = min(ya, yb); pt = dict(t='r', x=1.0, y=.02, w=4.0, h=3.6, pc=0x868c91, d=.12); bricks(p, 0, L, p.low, y, [pt, E_(6.2, 1.5, 2.0, 1.1, 4)], 2); oitao(p, 0, L, ya, yb, TJ, 'tijolo'); p.mat('liso', 0xc9c8c1); p.cx(1.3, 4.7, 3.95, 4.75, 0, .07, 0, 't'); note(p, 1.5, 4.5, 4.05, 4.65, .072, 0xb3b7ba, 2)
    with p.lado('d'): bricks(p, 0, D, p.low, y, [E_(x, 2.6, 2.2, 1.0, 5) for x in (3, 9.5, 16)], 6); p.mat('tijolo', TJ); p.quad((0, y, 0), (D, y, 0), (D, yb, 0), (0, yb, 0))
    for q, W_ in (('e', D), ('f', L)):
        with p.lado(q): parede(p, 0, W_, p.low, y, TJ, mat='tijolo', base=0)
    p.mat('tijolo', TJ); p._p([(L, y, -D), (0, y, -D), (L, yb, -D)], [(0, 0, -1)] * 3, [(0, 0), (L, 0), (0, 1.2)], [(0, 1, 2)]); water_x(p, 0, L, -D, 0, ya, yb, 0x868b8e); solid(p, 0, L, -D, 0, -2, 6)
def yard6(p):
    from q_semaforo import ground; ground(p, [(0, 0), (12.8, 0), (11.4, -3), (6.4, -13.2), (-1.6, -9.4)], 'concreto', 0xa49a8b, Y, 3); p.mat('liso', 0x7d5a45); [p.cx(7.9 - k * .1, 8.2 - k * .1, .1 + (k % 3) * .14, .2 + (k % 3) * .14, -7.6 - k * .1, -3.2) for k in range(6)]; solid(p, 7.3, 8.3, -8.2, -3.2, -1, .6)
def wall7(p):
    L = p.L; c = 0x6a6f77; low_wall(p, 0, 18.8, 2.0, c, 'concreto', capa=0x868b91, passo=3); solid(p, 0, 18.8, -.15, 0, -1, 2); [(p.mat('reboco', 0x8b9096), p.cx(x - .2, x + .2, -.6, 2.35, -.35, .02, 0, 'b'), solid(p, x - .2, x + .2, -.35, .02, -1, 2.3)) for x in (19.0, L - .2)]
    handrail_run(p, 19.2, L - .4, 2.25, 0xb9bdbf, 2, 1); p.mat('liso', 0xd9dad6); p.cx(.6, 2.4, 1.05, 1.85, .0, .05, 0, 't'); note(p, .7, 2.3, 1.12, 1.78, .052, 0x3a5a94, 3); ground_mat(p, 19.2, L - .4, -8, -.1, 'concreto', 0x9c9080, Y, 3); ground_mat(p, 1, 19, -4.6, -.2, 'concreto', 0x93836e, Y, 4)
def wall7a(p): L = p.L; low_wall(p, 0, L, 2.0, 0x6a6f77, 'concreto', capa=0x868b91, passo=3); solid(p, 0, L, -.15, 0, -1, 2)
def shelter(p):
    L, D = p.L, p.D; sheet(p, -.3, L + .3, -D, .5, 3.3, 4.2, 0x858a8d)
    with p.at(mv(0, 0, -D + .2)): bricks(p, 0, L, p.low, 4.05, (), 4)
    [(p.mat('liso', 0x6a7076), p.cx(x - .07, x + .07, -.8, 3.2, -.2, -.06, 0, 'b'), solid(p, x - .08, x + .08, -.2, -.05, -1, 3)) for x in np.linspace(.1, L - .1, 4)]; p.mat('concreto', 0x8f887c); p.quad((0, .05, .4), (L, .05, .4), (L, .05, -D + .2), (0, .05, -D + .2)); a = 0xc7a02a; p.mat('liso', a); p.cx(2.0, 4.2, .35, 1.1, -3.0, -1.4, 0, 'b'); p.cx(2.2, 3.2, 1.1, 2.1, -2.8, -1.6, 0, 'b'); p.tube([(4.0, 1.0, -2.2), (5.2, 2.1, -2.2), (6.2, .7, -2.2)], .11, 5, 0, 1); p.cx(6.0, 6.5, .2, .75, -2.6, -1.8); p.mat('tijovidro', 0x20272a); p.cx(2.3, 3.1, 1.35, 2.0, -1.6, -1.58, 0, 't'); [wheel(p, x, -1.25, .42, .3, a) for x in (2.4, 3.9)]
    p.mat('liso', 0x59656b); p.cx(8.6, 10.6, .05, 1.0, -3.2, -2.2, 0, 'b'); p.cx(8.8, 9.3, 1.0, 1.7, -3.0, -2.4, 0, 'b'); solid(p, 1.9, 6.6, -3.1, -.8, -1, 2); solid(p, 8.6, 10.6, -3.2, -2.2, -1, 1.7); solid(p, 0, L, -D, -D + .2, -1, 4)
def barn(p):
    L, D = p.L, p.D; bricks(p, 0, L, p.low, 3.6, [R_(1.4, 3.4, 2.9, pc=0x8c9296), E_(6.4, 1.6, 1.8, 1.0, 4)], 3)
    for q, w in (('d', D), ('e', D), ('f', L)):
        with p.lado(q): bricks(p, 0, w, p.low, 3.6, [E_(w / 2 - 1, 1.9, 2, .9, 4)], 3)
    two_slopes(p, 0, L, -D, 0, 3.6, 1.2, .4, 0x7f8487, 'fibro', TJ, 0, 0x5c6165); solid(p, 0, L, -D, 0, -2, 4)
def post7(p):
    p.mat('concreto', 0xa7a49d); p.cx(-.14, .14, -.6, 8.2, -.14, .14, 0, 'b'); p.mat('madeira', 0x6d5a48); p.cx(-.9, .9, 7.6, 7.72, .14, .24); p.mat('zinco', 0x9da2a5); p.tube([(0, 5.6, .5), (0, 6.6, .5)], .3, 9, 0, 1); p.cx(-.05, .05, 5.9, 6.0, .1, .3); p.mat('liso', 0x7c4a35); [p.cx(x - .04, x + .04, 7.72, 7.92, .15, .23) for x in (-.8, 0, .8)]; solid(p, -.15, .15, -.15, .15, -1, 8)
CD, FD = 0xd5cbbd, 0xb8a68f; TD = 0xc9b59c
def house8d(p):
    L, D = p.L, p.D; a, b = 7.6, 14.6; q = 0xe5e5e1
    main_body(p, 0, a, -D, -1.2, 3.9, CD, [J(.8, 1.0, 1.5, 1.4, n=2, cq=q, fino=1), dict(t='p', x=3.5, y=.02, w=1.5, h=2.8, pc=0x6b4630, n=1), E_(5.6, .4, .9, 2.4, 1)], [], [J(2, 1, 1.6, 1.2, n=2, cq=q, fino=1), J(7, 1, 1.6, 1.2, n=2, cq=q, fino=1)], jl((2,)), suj=.4)
    main_body(p, a, b, -D, -3.2, 6.1, CD, [E_(a + .7, .1, 3.0, 2.3, 3), P_(a + 4.6, 1.0, pc=0x6b4630), E_(a + 1.6, 3.3, 3.6, 2.2, 3)], [], [J(3, 4.4, 1.6, 1.1, n=2, cq=q, fino=1)], jl((2.4,), 4.2), suj=.4)
    main_body(p, b, L, -D, 0, 6.1, CD, [R_(b + 1.0, 5.2, 2.5, pc=0xe0e0dc), J(b + 2.4, 3.9, 2.4, 1.3, n=3, cq=q, fino=1)], [J(2.4, 4.0, 1.6, 1.2, n=2, cq=q, fino=1), J(7.4, 4.0, 1.6, 1.2, n=2, cq=q, fino=1), J(4, .9, 1.8, 1.2, n=2, cq=q, fino=1)], [], jl((2.4,), 4.2), suj=.4)
    fx(p, FD, b, L + .05, 3.0, 3.25, 0, .06, mt='reboco', t='t'); fx(p, FD, b + .9, b + 6.3, 2.52, 2.62, 0, .05, mt='reboco', t='t')
    p.mat('reboco', FD); p.cx(a, b, 2.72, 3.0, -3.2, -.5); y = 3.0; guard_rail(p, a + .05, b, y + .05, y + 1.0, -.54); p.mat('alu', 0xc9cccc); p.cx(a, b, y + 1.0, y + 1.05, -.6, -.5); [pil(p, x, -.7, 2.72, CD, .14) for x in (a + .2, (a + b) / 2)]; [solid(p, x - .14, x + .14, -.84, -.56, -1, 2.7) for x in (a + .2, (a + b) / 2)]
    p.mat('madeira', 0xb9ab98); [p.cx(x - .05, x + .05, 2.72, 2.92, -.6, 1.6) for x in np.arange(a + .3, b - .1, .62)]; p.cx(a + .1, b, 2.56, 2.72, 1.3, 1.46); [(pil(p, x, 1.38, 2.56, CD, .13), solid(p, x - .13, x + .13, 1.25, 1.51, -1, 2.6)) for x in (a + .25, b - .2)]
    p.mat('ladrilho', 0xa59c8f); p.cx(-.0, b, -1.2, .02, -3.2, 1.7, 0, 'b'); [p.cx(3.0, 5.6, -1.2, -.1 - i * .15, 1.7 + i * .32, 2.02 + i * .32, 0, 'bt') for i in range(3)]
    four_slopes(p, 0, a - .3, -D, -1.2, 3.95, 1.35, .6, TD, forro=0xe3ddd1); two_slopes(p, b, L, -D, 0, 6.1, 2.0, .6, TD, wall_of=CD, edging=0xd9d2c5); two_slopes(p, a, b + .1, -D, -3.2, 6.1, 1.5, .5, TD, wall_of=CD, frente=0, edging=0xd9d2c5)
    p.mat('madeira', 0x9c8263); xm = (b + L) / 2
    for x in np.arange(b + 1.7, L - 1.6, .2): t = 1.9 * (1 - abs(x - xm) / ((L - b) / 2)); p.cx(x - .05, x + .05, 6.0, 6.0 + max(.2, t), 0, .05, 0, 'tb')
    p.mat('reboco', CD); p.cx(9.4, 11.4, 6.4, 8.5, -7.2, -6.0, 0, 'b'); p.mat('madeira', 0x9c8263); [p.cx(9.42 + i * .22, 9.54 + i * .22, 7.1, 8.4, -6.0, -5.96, 0, 't') for i in range(9)]; fx(p, 0xd9d2c5, 9.3, 11.5, 8.5, 8.62, -7.3, -5.9); solid(p, 0, a, -D, -1.2, -1, 5); solid(p, a, b, -D, -3.2, -1, 7); solid(p, b, L, -D, 0, -1, 7)
def front8d(p):
    L = p.L; c = 0xb59f91; g = (17.0, 22.6)
    for a, b in ((0, 4.4), (6.0, g[0]), (g[1], L)): low_wall(p, a, b, 1.3, c, passo=4); [fx(p, esc(c, .84), a, b, y, y + .16, 0, .012, mt='reboco', t='tb') for y in (.2, .55, .9)]; solid(p, a, b, -.15, 0, -1, 2.0); slats(p, a, b, 1.36, 2.0, GB, passo=.18) if b - a > 1.5 else 0
    handrail_run(p, 4.45, 5.95, 2.0, GB, 1, passo=.14); handrail_run(p, *g, 2.0, GB, 1, 0, .14); ground_mat(p, 0, 16.9, -2.2, -.1, 'grama', 0xffffff, Y, 2.5); ground_mat(p, *g, -2.6, 0, 'ladrilho', 0xaaa195, Y + .03, 2.5); ground_mat(p, 4.4, 6, -2.4, 0, 'ladrilho', 0xaaa195, Y + .03, 2.5); hedge(p, 6.6, 11.6, 2.2, -1.5); hedge(p, 12.6, 16.6, 2.2, -1.5); plan(p, 'palm', 2.0, -1.9, .85, 1); plan(p, 'jeriva', L - .9, -1.5, .75, 1)
def side8d(p): L = p.L; c = 0xb59f91; low_wall(p, 0, L, 1.6, c, passo=4); [fx(p, esc(c, .84), 0, L, y, y + .16, 0, .012, mt='reboco', t='tb') for y in (.2, .55, .9, 1.25)]; solid(p, 0, L, -.15, 0, -1, 1.7)
def vacant_lot(p):
    L = p.L; ground_mat(p, 0, L, -26, -.05, 'grama', 0xe8dfc4, Y, 3.5); grass(p, .6, L - .6, -4.4, -.4, 3, .8, .22); grass(p, 1, L - 1, -12, -6, 5, .9, .22); r = np.random.default_rng(7); [plan(p, 'tufo', float(r.uniform(.6, L - .6)), -float(r.uniform(.6, 13)), round(float(r.uniform(.9, 1.7)), 2)) for _ in range(26)]; [plan(p, t, x, z, s) for t, x, z, s in (('arb', 3.2, -6.0, .8), ('arb', 9.6, -9.6, .9), ('touceira', 6.6, -4.4, 1.3), ('mata2', 5.6, -18.0, .6), ('bana', 10.6, -15.0, .9))]
def house9d(p):
    L, D = p.L, p.D; g = 4.4; H = 2.7; c = 0xbfc1c4; w = 0xdfe0de; y = .35; W_ = L - g; f = [P_(1.0, .85, 2.1, pc=w), dict(t='j', x=3.0, y=.95, w=1.5, h=1.15, n=2, cq=w, fino=1), P_(6.0, .85, 2.1, pc=w)]
    p.mat('concreto', 0x9a958c); p.cx(g - .1, L + .1, -1.4, y, -D - .1, .9, 0, 'b')
    with p.at(mv(g, y, 0)):
        planks(p, 0, W_, -D, 0, H, c, f, [J(2, 1, 1.3, 1.1, n=2, cq=w, fino=1), J(8, 1, 1.3, 1.1, n=2, cq=w, fino=1)], [J(8, 1, 1.3, 1.1, n=2, cq=w, fino=1)], [J(3, 1, 1.3, 1.1, n=2, cq=w, fino=1)]); aberta(p, 3.0, .95, 1.5, 1.15, w)
        two_slopes(p, 0, W_, -D, 0, H, 1.7, .5, 0x8b8f92, 'fibro', wall_of=c, edging=0xd9dad8, bf=1.1); gable(p, 0, W_, H, 1.7, esc(c, 1.05)); eaves(p, 0, W_, H, 1.7, 1.12, .5, 0xdcdddb)
        [(p.mat('madeira', w), p.cx(x - .05, x + .05, 0, H - .1, .74, .84, 0, 'b')) for x in (.1, W_ - .1)]
    water_x(p, .2, g - .1, -8.5, 0, 2.35, 2.85, 0x8b8f92, .15); [(p.mat('madeira', w), p.cx(x - .05, x + .05, -.7, 2.3, z - .05, z + .05, 0, 'b'), solid(p, x - .06, x + .06, z - .06, z + .06, -1, 2.3)) for x in (.3,) for z in (-.1, -4.2, -8.3)]; p.mat('concreto', 0xa09a90); p.cx(0, g - .1, -1.2, .04, -8.5, .3, 0, 'b'); solid(p, g, L, -D, 0, -1, 4)
def front9d(p):
    L = p.L; m = 0xb08a80
    for a, b in ((0, 1.6), (6.1, L)): low_wall(p, a, b, .4, m, 'pedra', capa=0xc6bdb4); [fx(p, esc(m, k), a, b, y, y + .06, 0, .015, mt='pedra', t='tb') for y, k in ((.05, .85), (.17, 1.1), (.29, .92))]; solid(p, a, b, -.15, 0, -1, .4); slats(p, a, b, .46, 1.4, GB, ponta=1, passo=.15)
    handrail_run(p, 1.65, 6.05, 1.4, GB, 1, passo=.14); ground_mat(p, 6.1, L, -4.0, -.1, 'grama', 0xffffff, Y, 2.5); ground_mat(p, 1.4, 6.1, -3.8, 0, 'concreto', 0xa39c91, Y + .03, 2.5); orange_tree(p, L - 1.4, -2.3, 1.15, 5); r = np.random.default_rng(3); nuvem(p, [(6.6 + float(r.uniform(-.5, 1.1)), 1.5 + float(r.uniform(-.5, .5)), -.5 + float(r.uniform(-.3, .25)), .42) for _ in range(9)], 330, 5, (0xc2477f, 0xd2659a, 0x4c6b34), (.05, .1)); plan(p, 'arb', 6.9, -.9, .55); [plan(p, t, x, -1.0, s) for t, x, s in (('azaleia', 9.0, .9), ('hortensia', 10.6, .9))]
def house10(p):
    L, D = p.L, p.D; g = 3.7; H = 2.65; c = 0xdad9d3; m = 0x5e3c2a; W_ = L - g; y = .3; p.mat('concreto', 0x98928a); p.cx(g - .08, L + .08, -1.4, y, -D - .08, .5, 0, 'b')
    with p.at(mv(g, y, 0)): planks(p, 0, W_, -D, 0, H, c, [P_(1.3, .9, 2.1, pc=m), J(4.4, .95, 1.6, 1.15, n=2, cq=m, fino=1)], [J(x, 1, 1.3, 1.1, n=2, cq=m, fino=1) for x in (2, 8)], [], [J(3, 1, 1.3, 1.1, n=2, cq=m, fino=1)]); aberta(p, 4.4, .95, 1.6, 1.15, m)
    two_slopes(p, 0, L, -D, 0, H + y, 2.0, .55, 0x8f5f49, wall_of=c, edging=0x5e4434, bf=.9); gable(p, 0, L, H + y, 2.0, c); eaves(p, 0, L, H + y, 2.0, .92, .55, 0xcfcdc5); p.mat('madeira', c); p.cx(0, .1, -1, H + y, -D, 0, 0, 'b'); p.cx(0, g, -1, H + y, -7.1, -7.0, 0, 'b'); p.cx(0, g, 2.35, H + y, -.06, 0, 0, ''); p.mat('concreto', 0x9d978d); p.cx(.1, g, -1, .04, -7, .3, 0, 'b'); solid(p, 0, .1, -D, 0, -1, 3); solid(p, 0, g, -D, -7, -1, 3); solid(p, g, L, -D, 0, -1, 4)
def front10d(p):
    L = p.L; c = 0x5f6265
    for a, b in ((0, .7), (4.6, 7.6), (8.8, L)): low_wall(p, a, b, 1.2, c, 'concreto', capa=0x85888a); solid(p, a, b, -.15, 0, -1, 1.2)
    handrail_run(p, .75, 4.55, 1.25, 0x7b7e80, 2, passo=.13); handrail_run(p, 7.65, 8.75, 1.2, 0x7b7e80, 1, passo=.13); ground_mat(p, 0, L, -4, -.1, 'concreto', 0x9f988c, Y, 3); ground_mat(p, 9, L - .2, -3.6, -.2, 'grama', 0xffffff, Y + .03, 2.5); [plan(p, t, x, z, s) for t, x, z, s in (('azaleia', 10.0, -1.0, 1.0), ('samambaia', 11.8, -1.1, 1.1), ('arb', 13.2, -1.6, .6))]
def house11(p):
    L, D = p.L, p.D; t = 0x937263; cz = 0x9a9b98; H = 2.95; xv = 9.4
    for q, u in (('e', D), ('f', L)):
        with p.lado(q): parede(p, 0, u, p.low, H, t, jl((2, 7)), mat='tijolo', suj=.4, base=0) if 0 else parede(p, 0, u, p.low, H, t, [J(x, 1, 1.4, 1.1, n=2, cq=0x5e3c2a, fino=1) for x in (2, 7)], mat='tijolo', suj=.4, base=0)
    parede(p, 0, xv, p.low, H, t, [E_(.9, .3, 4.2, 2.3, 4), J(6.4, .95, 1.9, 1.25, n=2, cq=0x5e3c2a, fino=1)], mat='tijolo', suj=.4, base=0)
    with p.at(mv(0, 0, -3.4)): parede(p, xv, L, p.low, H, t, [P_(xv + .6, .9, pc=0x5e3c2a), J(xv + 2.0, .95, 1.3, 1.2, n=2, cq=0x5e3c2a, fino=1)], mat='tijolo', suj=.4, base=0)
    with p.at(mv(xv, 0, 0, math.pi / 2)): parede(p, 0, 3.4, p.low, H, t, mat='tijolo', suj=.4, base=0)
    with p.lado('d'): parede(p, 3.4, D, p.low, H, t, [J(6, 1, 1.4, 1.1, n=2, cq=0x5e3c2a, fino=1)], mat='tijolo', suj=.4, base=0)
    fx(p, cz, 0, xv + .02, 2.65, H, 0, .05, mt='concreto', t='t'); fx(p, cz, 0, xv + .02, -.4, .22, 0, .05, mt='concreto', t='tb'); p.mat('concreto', 0xa9a8a3)
    for i in range(6): x = .95 + i * .82; p.cx(x - .05, x + .05, .1, 2.65, .05, .75, 0, 'bc')
    p.cx(.7, 5.3, 2.6, 2.72, .05, .8); p.cx(.7, 5.3, -.5, .12, .05, .8, 0, 'b'); pil(p, L - .15, -.15, H, cz, .12); beam(p, xv, L, 2.65, H, -.25, -.05, cz); p.mat('ladrilho', 0xa08a7c); p.cx(xv, L, -1, .04, -3.4, .1, 0, 'b'); p.mat('madeira', 0xd5d0c4); p.quad((xv, H, -3.4), (L, H, -3.4), (L, H, 0), (xv, H, 0))
    two_slopes(p, 0, L, -D, 0, H + .02, 1.7, .7, 0x6f5143, wall_of=t, frente=0, edging=0x4a382e); solid(p, 0, xv, -D, 0, -1, 4); solid(p, xv, L, -D, -3.4, -1, 4); solid(p, L - .3, L, -.3, 0, -1, 3); solid(p, .7, 5.3, 0, .8, -1, 2.7)
def front11d(p):
    L = p.L; v = 0x2f4a38; g = (12.6, 15.8); 
    for a, b in ((0, g[0]), (g[1], L)): base(p, a, b, .4, 0x5a5b5a, 'concreto'); net(p, a, b, .46, 1.7, v, passo=.12)
    handrail_run(p, *g, 1.7, v, 1, passo=.12); ground_mat(p, 0, L, -5.4, -.1, 'grama', 0xffffff, Y, 2.5); ground_mat(p, *g, -5.4, 0, 'concreto', 0x9f988c, Y + .03, 2.5); orange_tree(p, 11.2, -2.6, 1.3, 9); r = np.random.default_rng(12); [plan(p, 'tufo', float(r.uniform(.4, 5)), -float(r.uniform(.5, 3.4)), round(float(r.uniform(1.2, 1.9)), 2)) for _ in range(9)]; [plan(p, 'hortrosa', x, z, s) for x, z, s in ((1.4, -.8, 1.1), (3.4, -.8, 1.0), (5.6, -1.2, 1.1))]; plan(p, 'touceira', 8.2, -1.6, 1.0)
def container(p):
    L, D = p.L, p.D; c = 0x9da1a6; g = 0x33373c; y0, y1 = 2.7, 5.35; n = 5
    def onda(w, h): p.mat('enrolar', c, 1, w, h); p.quad((0, 0, 0), (w, 0, 0), (w, h, 0), (0, h, 0))
    for q, u in (('a', L), ('d', D), ('e', D), ('f', L)):
        with p.lado(q):
            with p.at(mv(0, y0, 0)): onda(u, y1 - y0)
            fx(p, g, 0, u, y1 - .75, y1 + .12, 0, .06, t='t'); fx(p, g, 0, u, y0 - .22, y0 + .05, 0, .05, t='t')
    p.mat('liso', 0x6d7276); p.quad((0, y0 - .2, -D), (L, y0 - .2, -D), (L, y0 - .2, 0), (0, y0 - .2, 0)); telha(p, (-.1, y1 + .1, .1), (L + .1, y1 + .1, .1), (L + .1, y1 + .3, -D - .1), (-.1, y1 + .3, -D - .1), 0x9a9fa2, 'fibro')
    def panel(w): p.mat('alu', PR); p.cx(0, w, 0, 1.62, 0, .04, 0, 't'); p.mat('reboco', 0xd9d8d2); [p.cx(.08 + k * (w - .1) / 3, k * (w - .1) / 3 + (w - .1) / 3, .06, 1.56, .04, .05, 0, 't') for k in range(3)]
    for x, w in ((.8, 3.2), (5.2, 4.2), (11.2, 3.6)): p.piece(('pn', w), x, y0 + .2, 0, lambda: panel(w)); vidro(p, x + .06, x + w - .06, y0 + .26, y0 + 1.76, .07, w, 1.6, 41.5)
    with p.lado('e'): p.piece(('pn', 3.2), 2, y0 + .2, 0, lambda: panel(3.2)); vidro(p, 2.06, 5.14, y0 + .26, y0 + 1.76, .07, 3.2, 1.6, 41.5)
    texto(p, 'CONSCIENCIA', L / 2 + .5, y1 - .5, .42, .06, 0xeceeec); note(p, L / 2 - .9, L / 2 + 1.9, y1 - .68, y1 - .56, .06, 0xb9bdbd, 1); p.mat('liso', 0x4f9a4a); p.disc(L / 2 - 2.5, y1 - .3, .075, .24, 12); p.mat('liso', g); p.disc(L / 2 - 2.44, y1 - .26, .08, .12, 10)
    p.mat('liso', 0x55595d); [(p.cx(x - .12, x + .12, -.9, y0 - .2, z - .12, z + .12, 0, 'bc'), solid(p, x - .13, x + .13, z - .13, z + .13, -1, 2.6)) for x in np.linspace(.3, L - .3, n) for z in (-.4, -D + .4)]
    p.mat('concreto', 0x9c968b); p.cx(-.2, L + .2, -1, .03, -D - .2, .3, 0, 'b'); solid(p, 0, L, -D, 0, y0 - .3, y1)
    p.mat('zinco', 0x8b9094); m = 7; [p.cx(L + .1, L + 1.2, y0 - .1 - (i + 1) * .38, y0 - .02 - (i + 1) * .38, -5.2 + i * .42, -4.8 + i * .42) for i in range(m)]; solid(p, L + .1, L + 1.2, -5.2, -2.2, -1, 2.6)
def front12(p):
    from q_semaforo import ground; L = p.L; hedge(p, 11.4, 20.2, 2.1, -.7); hedge(p, 24.6, L - .2, 2.1, -.7); ground_mat(p, 10.6, L, -5.6, -.05, 'concreto', 0xa29b90, Y, 3); ground_mat(p, 11, 20.4, -1.5, -.05, 'grama', 0xffffff, Y + .03, 3); ground(p, [(.6, -.4), (10.5, -.2), (10.5, -11)], 'grama', 0xffffff, Y + .02, 3); plan(p, 'ligustro', 7.6, -3.4, .8, 1); [plan(p, 'buxinho', x, z, s) for x, z, s in ((9.4, -1.2, 1.0), (9.5, -8.0, 1.1))]
CI1, CI2, LD = 0x8f8a81, 0x867d71, 0x86837d
P('calc e a', 0, 'e', 21, 67, 4.95, 2.0, sidewalk(2.0, 'concreto', CI1, verm=0), cola=1); P('calc e b', 1, 'e', 84, 139.5, 4.95, 2.0, sidewalk(2.0, 'ladrilho', LD), cola=1); P('calc e c', 2, 'e', 173, 277, 4.95, 2.0, sidewalk(2.0, 'concreto', CI2), cola=1)
P('calc d a', 0, 'd', 13, 74.5, 4.95, 2.0, sidewalk(2.0, 'ladrilho', LD), cola=1); P('calc d b', 1, 'd', 75, 141, 4.95, 2.0, sidewalk(2.0, 'concreto', CI2), cola=1); P('calc d c', 2, 'd', 163.5, 276.6, 4.95, 2.0, sidewalk(2.0, 'concreto', CI1), cola=1)
P('casa 2', 0, 'e', 22.2, 32.4, 14.5, 14, house2); P('frente 2', 0, 'e', 21, 34.8, 6.95, 26, front2, cola=1); P('fundo 2', 0, 'e', 23.5, 35, 35.2, 4.4, simple(0xcfc6b6, 0x7e5a49, h=.9)); P('casa 3', 0, 'e', 35.8, 48.4, 13.5, 14, house3); P('frente 3', 0, 'e', 34.9, 50.2, 6.95, 24, front3, cola=1); P('frente 4', 0, 'e', 50.3, 66.5, 6.95, 4, front4, cola=1)
P('frente 5', 1, 'e', 82.2, 97.3, 6.95, 8, front5, cola=1); P('casa 6', 1, 'e', 98.5, 109.1, 9.6, 13.6, house6); P('frente 6', 1, 'e', 97.4, 109.9, 6.95, 20, front6, cola=1); P('casa 7', 1, 'e', 111.4, 121.8, 20.5, 13, house7); P('frente 7', 1, 'e', 110, 128.2, 6.95, 24, front7, cola=1); P('casa 8', 1, 'e', 128.9, 138.6, 15.5, 15, house8); P('frente 8', 1, 'e', 128.4, 140.8, 7.0, 9, front8, cola=1); Q('lado 8', 1, (140.8, 7.0), (141.4, 30), 1, side8, cola=1)
P('patio 9', 2, 'e', 169, 216, 6.95, 41, yard9, cola=1); P('frente 10', 2, 'e', 216, 248, 6.95, 34, front10, cola=1); P('galpao 10', 2, 'e', 217, 247.4, 36.5, 24, shed10); P('predio 11', 2, 'e', 248.8, 268.4, 11.5, 22, building11, low=-2.4); P('frente 11', 2, 'e', 248.2, 278, 6.95, 12, front11, cola=1); P('totem', 2, 'e', 275.6, 277.2, 9.4, .4, totem)
Q('predio d1', 0, (26, -7.35), (13, -7.35), 17.4, building1, low=-2.6); P('pe d1', 0, 'd', 11.2, 27.2, 6.95, 1, p_e1, cola=1); Q('pedra d2', 0, (27.4, -7.0), (34.2, -18.2), .2, stone2, cola=1); Q('casa d2', 0, (41.2, -9.4), (32.7, -14.7), 11.4, house2d); P('frente d2', 0, 'd', 27.6, 43.2, 6.95, 9, front2d, cola=1); Q('tres pisos', 0, (46.5, -22), (34, -29.6), 8, three)
Q('casa d3', 0, (60.3, -17.4), (53.5, -21.6), 9.6, house3d); P('frente d3', 0, 'd', 43.4, 56, 6.95, 18, front3d, cola=1); Q('galpao d4', 0, (69.3, -8.2), (60.4, -12.8), 14.6, shed4); P('vaga d4', 0, 'd', 56.2, 71, 6.95, 18, parking4, cola=1); Q('muro d5', 0, (71.2, -7.1), (80.4, -31.4), .2, wall5, cola=1)
P('terreno d5', 1, 'd', 72.9, 93, 6.95, 25, plot5, cola=1); Q('ruina d5', 1, (93.4, -25.6), (84.9, -30), 8, ruin5, sobe=.2); Q('nave 1', 1, (100.9, -9.2), (92.9, -13.3), 34, nave1, low=-3.5); Q('nave 2', 1, (114.1, -15.6), (106.2, -19.65), 26, nave2, low=-3.5); P('patio d6', 1, 'd', 100, 113, 6.95, 13, yard6, cola=1)
P('muro d7', 1, 'd', 112.6, 141, 7.2, 5, wall7, cola=1); Q('muro av', 1, (151, -26), (141.2, -7.3), .2, wall7a, cola=1); P('telheiro', 1, 'd', 122, 135, 13, 4.6, shelter); P('barracao', 1, 'd', 124.6, 135.4, 21.5, 8.6, barn); P('poste d7', 1, 'd', 118, 119, 8.2, .3, post7)
P('casa d8', 2, 'd', 164.8, 187, 9.6, 12.4, house8d, sobe=.5, low=-2.6); P('frente d8', 2, 'd', 163, 188.4, 6.95, 3, front8d, cola=1); Q('lado d8', 2, (163, -22.6), (163, -7.1), .2, side8d, cola=1); P('baldio', 2, 'd', 188.7, 202, 6.95, 26, vacant_lot, cola=1)
P('casa d9', 2, 'd', 203.6, 216, 10.9, 12.6, house9d); P('frente d9', 2, 'd', 202.4, 217, 6.95, 4, front9d, cola=1); P('casa d10', 2, 'd', 218.4, 230.6, 11, 13, house10); P('frente d10', 2, 'd', 217.2, 231.6, 6.95, 4, front10d, cola=1); P('casa d11', 2, 'd', 233.4, 247, 12.6, 11.4, house11); P('frente d11', 2, 'd', 231.8, 249, 6.95, 6, front11d, cola=1)
P('conteiner', 2, 'd', 252, 268.4, 12.6, 7.6, container); P('frente d12', 2, 'd', 249.2, 277, 6.95, 11, front12, cola=1)
LB = [o for o in WORKS if o['k'] == 2]; WORKS = [o for o in WORKS if o['k'] != 2]
