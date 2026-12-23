# Avenida Monsenhor Frederico Trombock entre a Nicolau Gesing e a Germano Niehues (s 174 a 335), pela ficha tromb_centro.json, por cinco vistas do Street View de junho de 2025 e pela aérea.
# Quase tudo aqui já é feito à mão em centro.js (torre, casarão, creche, pizzaria, salão, seminário): esta quadra só põe o que faltava entre eles.
# s em metros a partir do semáforo; lado 'e' = nordeste, 'd' = sudoeste, onde x cresce quando s diminui (x = s1 - s).
from leve import *
R = Rua((-55, -148), (200, 64)); TIRA = [[135.6, 118.3], [146.4, 115.3], [147.4, 129.3], [101.3, 87.4]]
CO, CO2, VD = 0x9d968a, 0x8b8478, 0x3f7f4c
def poli(p, Q, z, c, mt='liso', dois=0): # chapa recortada de contorno qualquer
    F = orelhas(Q); p.mat(mt, c); p._p([(x, y, z) for x, y in Q], [(0, 0, 1)] * len(Q), Q, F)
    if dois: p._p([(x, y, z - .02) for x, y in Q], [(0, 0, -1)] * len(Q), Q, [f[::-1] for f in F])
def pano(p, A, e=.012): # tecido visto dos dois lados: duas faces afastadas, cada uma com a sua luz
    A = np.asarray(A, float)
    for a, b in zip(A, A[1:]):
        P = [a[0], b[0], b[1], a[1]]; n = nz(np.cross(P[1] - P[0], P[3] - P[0])); n = n if n[2] > 0 else -n; F = [(0, 1, 2), (0, 2, 3)] if np.cross(P[1] - P[0], P[3] - P[0])[2] > 0 else [(0, 2, 1), (0, 3, 2)]; p._p([v + n * e for v in P], [n] * 4, [(0, 0)] * 4, F); p._p([v - n * e for v in P], [-n] * 4, [(0, 0)] * 4, [f[::-1] for f in F])
def oval(x, y, a, b, n=12): return [(x + a * math.cos(t), y + b * math.sin(t)) for t in np.linspace(0, 2 * math.pi, n + 1)[:-1]]
def mancha(p, C, mt, c, y, sem=1): # chão de beira torta: C = [(z, x0, x1)...]
    g = np.random.default_rng(sem); A = np.array([[(a + float(g.uniform(-.5, .5)), y, z), ((a + b) / 2, y, z), (b + float(g.uniform(-.5, .5)), y, z)] for z, a, b in C]); P = A.reshape(-1, 3); F = []
    for i in range(len(C) - 1):
        for j in (0, 1): k = i * 3 + j; F += [(k, k + 1, k + 4), (k, k + 4, k + 3)]
    F = [f if np.cross(P[f[1]] - P[f[0]], P[f[2]] - P[f[0]])[1] > 0 else (f[0], f[2], f[1]) for f in F]; p.mat(mt, c); p._p(P, [(0, 1, 0)] * len(P), [(x, -z) for x, _, z in P], F)
def malha_(p, x0, w, y0, y1, z, m=.27): # tela de arame cruzado
    h = y1 - y0; p.mat('zinco', 0x83887f)
    for i in range(1, round((w + h) / m)):
        a = i * m; q = (min(a, w), max(0, a - w)), (max(0, a - h), min(a, h))
        for f in (lambda v: y0 + v, lambda v: y1 - v): A, B = np.array([x0 + q[0][0], f(q[0][1]), z]), np.array([x0 + q[1][0], f(q[1][1]), z]); e = np.array([0, .0055, 0]); p.quad(A - e, B - e, B + e, A + e); p.quad(B - e, A - e, A + e, B + e)
# ---------- lado do salão ----------
def cimento(p): # calçada de cimento gasto, mais funda que a da rua, até a cerca; na entrada de carro desce para o pátio
    L = p.L; n = 26; X = np.linspace(0, L, n + 1); g = np.random.default_rng(2)
    for i in range(n):
        s = 334.9 - (X[i] + X[i + 1]) / 2; b = [.03 if 270 < 334.9 - x < 288.7 else .15 for x in X[i:i + 2]]; p.mat('concreto', [0xa39c8f, 0x9b9487, 0xa8a194][int(g.integers(0, 3))], 5); p.quad((X[i] + .012, .15, .55), (X[i + 1] - .012, .15, .55), (X[i + 1] - .012, b[1], -2.2), (X[i] + .012, b[0], -2.2), [(X[i], 0), (X[i + 1], 0), (X[i + 1], 2.2), (X[i], 2.2)])
def cerca(p): # tela em palanques de concreto de ponta inclinada para dentro, sobre mureta manchada
    L = p.L; n = round(L / 2.47); w = L / n; mureta(p, 0, L, .36, 0x8f887b, 'concreto', .14, 0, None, -.5, 2.47)
    def f(v):
        def g():
            p.mat('concreto', [0x8f897d, 0x9a9488, 0x857f73][v]); a = .055; P = [(0, -.4), (0, 1.86), (-.34, 2.3)]
            p.cx(-a, a, .3, 1.86, -a, a, 0, 'bc'); q = lambda y, z: [(-a, y, z + a), (a, y, z + a), (a, y, z - a), (-a, y, z - a)]; A, B = q(1.86, 0), q(2.28, -.3); [p.quad(A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i]) for i in range(4)]; p.quad(*B)
        return g
    def t(): malha_(p, 0, w, .42, 1.78, .02); p.mat('zinco', 0x777c78); [p.cx(0, w, y - .006, y + .006, *((.012, .026) if y < 1.9 else (-.16, -.148)), 0, 'ed') for y in (.42, 1.1, 1.78, 2.05)]
    for i in range(n + 1): p.peca(('pal', i * 7 % 3), i * w, 0, -.07, f(i * 7 % 3))
    for i in range(n): p.peca(('tel',), i * w, 0, -.03, t)
    solido(p, 0, L, -.2, .05, -1, 1.9)
    for i in range(24): x = .4 + i * L / 24.3; planta(p, 'tufo', x, .12 if i % 4 == 0 else -.4 - .2 * (i % 3), .7 + .2 * (i % 3))
def casinha(p): # caixa caiada dos medidores, frente fechada por folhas de zinco, poste baixo no canto
    L, D = p.L, p.D; b = 0xdedcd4; h = 2.2; p.mat('caiado', b, 3, L, h); p.cx(0, L, -.5, h, -D, 0, 0, 'b'); p.mat('concreto', 0x55524c); p.cx(-.08, L + .08, h, h + .07, -D - .08, .1, 0, '')
    a, e = .12, L - .55; n = 40; x = np.linspace(a, e, n + 1); A = np.array([[(u, y, .035 + (.022 if i % 2 else 0)) for y in (1.0, 2.14)] for i, u in enumerate(x)]); p.mat('zinco', 0x8c969b); p.fita(A, x, [0, 1.14], lisoi=0)
    p.mat('zinco', 0x5d666a); [p.cx(a + (e - a) * k / 4 - .012, a + (e - a) * k / 4 + .012, .98, 2.16, .03, .07, 0, 't') for k in range(5)]; p.mat('borracha', 0x4a2f22); p.cx((a + e) / 2 - .03, (a + e) / 2 + .03, .86, 1.04, .05, .075, 0, 't')
    p.mat('concreto', 0xc4c0b4); p.cx(L - .36, L - .14, -.4, 1.98, .0, .16, 0, 'bt'); p.mat('borracha', 0x3a3832); p.cx(L - .32, L - .18, 1.35, 1.8, .16, .168, 0, 't'); p.mat('madeira', 0x6b5140); [p.cx(L - .42, L - .08, y, y + .06, .13, .2, 0, 't') for y in (.95, 1.25)]
    solido(p, 0, L, -D, .1, -1, h)
def portaotela(p): # portão de correr de cano branco e tela, aberto, encostado no pano fixo; trilho no chão
    L = p.L; w = 0xd7d7d0; h = 1.72; xs = [6.8, 8.35, 10.2, 12.0, 13.8, 15.6, L - .1]; p.mat('zinco', 0x6d5344); p.cx(0, L, .0, .05, -.05, .03, 0, 'b')
    p.mat('liso', w); [p.tubo([(x, .12, 0), (x, h, 0)], .03, 5) for x in xs]; p.tubo([(xs[0], h, 0), (xs[-1], h, 0)], .034, 5); p.mat('liso', 0x9c6f56); p.tubo([(xs[0], .13, 0), (xs[-1], .13, 0)], .034, 5); p.mat('liso', w); p.tubo([(xs[0], h - .03, 0), (xs[1], .16, 0)], .022, 5); p.tubo([(xs[0], .9, 0), (xs[1], .9, 0)], .02, 4)
    for a, b in zip(xs, xs[1:]): malha_(p, a, b - a, .16, h - .03, -.01)
    p.mat('borracha', 0x7a3b28); [p.tubo([(x, .06, -.025), (x, .06, .025)], .06, 8, 0, 1) for x in (xs[1], xs[3], xs[5])]
    for x in (8.6, 11.6, 14.6):
        p.mat('concreto', CO2); p.cx(x - .09, x + .09, -.4, 1.8, -.36, -.16, 0, 'b'); q = lambda y, z: [(x - .07, y, z + .07), (x + .07, y, z + .07), (x + .07, y, z - .07), (x - .07, y, z - .07)]; A, B = q(1.8, -.26), q(2.2, -.55); [p.quad(A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i]) for i in range(4)]; p.quad(*B)
    p.mat('caiado', 0xdedcd4); p.cx(L - .06, L + .22, -.4, 1.35, -1.6, .02, 0, 'b'); solido(p, xs[0] - .05, L + .2, -.4, .06, -1, 1.8)
def patioterra(p): # terra batida clara que entra pelo portão e se abre até a caixa d'água
    X = lambda s: p.L - (s - 272); mancha(p, [(-z, X(a), X(b)) for z, a, b in ((0, 288.6, 276), (3, 289.6, 276.4), (7, 291, 276), (12, 292.6, 277), (17, 295, 278), (22, 298, 278), (27, 303, 279), (32, 308, 280), (37, 311, 281), (42, 313, 282), (47, 312, 284), (52, 316, 288), (55, 311, 294))], 'concreto', 0xae9c80, .028, 4)
    for i, (z, a, b, l) in enumerate(((3, 300, 306, 3), (9, 312, 321, 4), (16, 306, 313, 3), (24, 318, 328, 4), (31, 322, 330, 3))): mancha(p, [(-z - l * k / 4, X(b) + (2 if k in (0, 4) else 0), X(a) - (2 if k in (0, 4) else 0)) for k in range(5)], 'concreto', [0x8a8259, 0x90875f, 0x857e58][i % 3], .02, 20 + i)
    r = np.random.default_rng(6)
    for i in range(26): s, z = float(r.uniform(291, 330)), float(r.uniform(1, 22)); planta(p, 'tufo', X(s), -z, round(float(r.uniform(.7, 1.2)), 2))
def torreagua(p): # caixa d'água de concreto sobre quatro pilares com duas cintas
    L = p.L; c, c2 = 0xa8967c, 0x94836a; a = .13; k = [a, L - a]
    p.mat('concreto', c); [p.cx(x - a, x + a, -1.6, 8.6, z - a, z + a, 0, 'bc') for x in k for z in (-a, -L + a)]
    for y in (3.05, 6.05):
        for z in (-a, -L + a): p.mat('concreto', c); p.cx(2 * a, L - 2 * a, y, y + .3, z - .09, z + .09, 0, 'ed'); p.cx(*((-0, 0) if 0 else (a - .09, a + .09)), y, y + .3, -L + 2 * a, -2 * a, 0, 'ft') if z == -a else p.cx(L - a - .09, L - a + .09, y, y + .3, -L + 2 * a, -2 * a, 0, 'ft')
    p.mat('concreto', c2); p.cx(-.04, L + .04, 8.45, 8.72, -L - .04, .04, 0, ''); p.mat('concreto', c, 4, L, 11); p.cx(-.02, L + .02, 8.72, 10.9, -L - .02, .02, 0, 'b'); p.mat('concreto', 0x7f705a); p.cx(-.09, L + .09, 10.9, 11.0, -L - .09, .09, 0, '')
    p.mat('zinco', 0x7d7f7c); p.tubo([(L / 2, -1, -L / 2), (L / 2, 8.5, -L / 2)], .05, 6); [p.cx(L - .5, L - .2, y, y + .025, -.02, .01, 0, 't') for y in np.arange(.6, 10.8, .4)]
    [solido(p, x - a, x + a, z - a, z + a, -1, 8.6) for x in k for z in (-a, -L + a)]; solido(p, L / 2 - .07, L / 2 + .07, -L / 2 - .07, -L / 2 + .07, -1, 8.5)
def galpao(p): # galpão aberto de telha cinza no fundo do terreno: pilares claros, cercado de madeira, bloco branco fechado na ponta esquerda
    L, D = p.L, p.D; ci = 0x8f8f8a; b = 0xdfddd4; pi = 0xc9c3b5; m = -D / 2; x1 = 11.0; ye, yr = 2.75, 4.5; p.mat('concreto', 0x9c9484); p.cx(3, L, -1.8, .06, -D, .2, 0, 'b')
    for x0, xa, zf, y, dy in ((3.2, x1, -.6, ye + .1, .12), (x1 - .2, 21.6, 1.0, ye - .2, 0), (21.6, L + .4, 0, ye, 0)): # três panos de telhado, com emendas em altura diferente
        for q in (((x0, y, zf), (xa, y, zf), (xa, yr + dy, m), (x0, yr + dy, m)), ((xa, ye + dy, -D - .3), (x0, ye + dy, -D - .3), (x0, yr + dy, m), (xa, yr + dy, m))):
            telha(p, *q, ci if dy else 0x86857f, 'fibro'); p.mat('madeira', 0x5c5248); g = np.array([0, -.08, 0]); A = [np.array(v) + g for v in q]; p.quad(A[1], A[0], A[3], A[2])
    p.mat('liso', pi); r = .11
    for x, z in [(x, .75) for x in (11.1, 14.6, 18.1, 21.5)] + [(x, -.25) for x in (24.7, 27.9, 31.1, L)] + [(x, -.85) for x in (3.3, 8.2)]: p.cx(x - r, x + r, -1.6, ye - .22, z - r, z + r, 0, 'bc'); solido(p, x - r, x + r, z - r, z + r, -1, 2.6)
    for x in (11.1, 14.6, 18.1, 21.5, 24.7, 27.9, 31.1, L): p.cx(x - r, x + r, -1.6, ye - .1, -D + .1, -D + .1 + 2 * r, 0, 'bc'); p.cx(x - r, x + r, -1.6, yr - .15, m - r, m + r, 0, 'bc'); solido(p, x - r, x + r, -D + .1, -D + .3, -1, 2.6); solido(p, x - r, x + r, m - r, m + r, -1, 2.6)
    # cercado de tábuas entre os pilares e baias de madeira atrás
    p.mat('madeira', 0x6a5644); xs = [11.1, 14.6, 18.1, 21.5]; ys = [24.7, 27.9, 31.1, L]
    for l, z in ((xs, .75), ([21.5] + ys, -.3), ([11.1, 14.6, 18.1, 21.5, 24.7, 27.9, 31.1, L], -D + .2)):
        for a, c in zip(l, l[1:]): [p.cx(a + r, c - r, y, y + .13, z - .025, z + .025, 0, 'ed') for y in (.45, .85, 1.25)]; p.cx((a + c) / 2 - .05, (a + c) / 2 + .05, -.3, 1.45, z - .05, z + .05, 0, 'b')
        solido(p, l[0], l[-1], z - .06, z + .06, -1, 1.4)
    p.mat('madeira', 0x54463a); [p.cx(x - .03, x + .03, .1, 1.7, m, -1.4, 0, 'b') for x in (16.3, 22.9, 29.5)]; p.mat('madeira', 0x7d6350); p.cx(24.8, 27.8, .1, 2.3, m - .04, m + .04, 0, 'b')
    p.mat('madeira', 0x6f5a49); p._p([(L + .3, -1, -.1), (L + .3, -1, -D + .1), (L + .3, ye - .1, -D + .1), (L + .3, yr - .12, m), (L + .3, ye - .1, -.1)], [(1, 0, 0)] * 5, [(0, 0), (D, 0), (D, 3), (D / 2, 4.6), (0, 3)], [(0, 1, 2), (0, 2, 3), (0, 3, 4)]); p._p([(L + .24, -1, -.1), (L + .24, -1, -D + .1), (L + .24, ye - .1, -D + .1), (L + .24, yr - .12, m), (L + .24, ye - .1, -.1)], [(-1, 0, 0)] * 5, [(0, 0), (D, 0), (D, 3), (D / 2, 4.6), (0, 3)], [(0, 2, 1), (0, 3, 2), (0, 4, 3)]); solido(p, L + .2, L + .32, -D, 0, -1, 4)
    # bloco branco da esquerda, com painel marrom, e o puxado baixo
    corpo(p, 3.2, 8.3, -D + .2, -2.6, ye + .25, b, [], [], [], []); p.mat('madeira', 0x553a32); p.cx(4.3, 7.6, .85, 2.0, -2.6, -2.55, 0, 't'); p.mat('madeira', 0x8a5a48); [p.cx(x - .03, x + .03, .85, 2.0, -2.55, -2.53, 0, 't') for x in (4.3, 5.4, 6.5, 7.6)]
    for x, s in ((3.2, -1), (8.3, 1)): p.mat('reboco', b); q = [(x, ye + .2, -D + .2), (x, ye + .2, -1.2), (x, yr, m)]; p._p(q, [(s, 0, 0)] * 3, [(0, 0), (9, 0), (5, 2)], [(0, 1, 2) if s < 0 else (0, 2, 1)])
    solido(p, 3.2, 8.3, -D, -2.6, -1, 4); corpo(p, 0, 3.2, -D + 2, -1.6, 2.35, b); telha(p, (-.25, 2.38, -1.3), (3.2, 2.62, -1.3), (3.2, 2.62, -D + 1.7), (-.25, 2.38, -D + 1.7), 0xa3a19b, 'fibro'); solido(p, 0, 3.2, -D + 2, -1.6, -1, 2.5)
def mastro(p): # canteiro de grama com o mastro verde da festa: braços com figuras recortadas, placa verde e placa de madeira, bandeirola e luminária no alto
    L = p.L; mancha(p, [(-z, .4, L - .4) for z in (.1, 1.7, 3.3, 4.9, 6.2)], 'grama', 0xffffff, .13, 3); g = VD; x0, z0 = 5.4, -1.5
    p.mat('caiado', 0xd9d6cc); p.cx(.1, L - .1, -.3, .12, -.08, .06, 0, 'b')
    with p.em(mv(x0, 0, z0)):
        p.mat('concreto', 0xa39a8c); p.tubo([(0, -.3, 0), (0, .16, 0)], .3, 8, 0, 1); p.mat('liso', g); p.tubo([(0, .1, 0), (0, 3.6, 0), (0, 9.0, 0)], [.17, .15, .11], 10, 0, 1); q = .17
        p.mat('liso', 0x2f7340); p.cx(-.95, .85, 3.28, 3.82, q, q + .05, 0, 't'); p.mat('liso', 0xe6e4dc); p.cx(-.97, .87, 3.82, 3.86, q - .01, q + .07, 0, 't'); recado(p, -.82, -.1, 3.4, 3.72, q + .05, 0xe6e4dc, 2); recado(p, .15, .74, 3.38, 3.74, q + .05, 0xe6e4dc, 3); p.mat('liso', 0x2f7340); p.quad((.85, 3.28, q - .01), (-.95, 3.28, q - .01), (-.95, 3.82, q - .01), (.85, 3.82, q - .01))
        r = np.random.default_rng(3); poli(p, [(.1 + (.5 + float(r.uniform(-.05, .04))) * math.cos(t), 2.88 + (.36 + float(r.uniform(-.04, .03))) * math.sin(t)) for t in np.linspace(0, 6.28, 13)[:-1]], q + .03, 0xc9ab78, 'madeira', 1); recado(p, -.2, .42, 2.76, 3.02, q + .035, 0x6a4a2e, 2)
        B, VM, LR, PT = 0xe9e7df, 0xb23a30, 0xc77138, 0x26282a
        for y, e in ((4.72, .85), (5.78, .8), (6.78, .8), (7.92, .55)): p.mat('madeira', 0x8d5a44); p.quad((-e, y - .03, q - .02), (e, y - .11, q - .02), (e, y - .03, q - .02), (-e, y + .05, q - .02)); p.quad((e, y - .11, q - .05), (-e, y - .03, q - .05), (-e, y + .05, q - .05), (e, y - .03, q - .05)); p.mat('liso', B); [p.quad((k - .035, y - .06 - k * .05, q), (k + .035, y - .06 - k * .05, q), (k + .035, y + .02 - k * .05, q), (k - .035, y + .02 - k * .05, q)) for k in np.linspace(-e + .06, e - .06, 6)]
        F = lambda Q, c, d=0: poli(p, Q, q + .012 * d, c, 'liso', 1 if d == 0 else 0)
        def boneco(x, y, h, c1, c2): # par de festa recortado em chapa branca, com roupa colorida
            F([(x - .19, y), (x + .19, y), (x + .16, y + h * .45), (x + .2, y + h * .62), (x + .1, y + h * .78), (x + .1, y + h * .97), (x, y + h), (x - .1, y + h * .97), (x - .1, y + h * .78), (x - .2, y + h * .62), (x - .16, y + h * .45)], B); F([(x - .12, y + h * .1), (x + .12, y + h * .1), (x + .08, y + h * .48), (x - .08, y + h * .48)], c1, 1); F([(x - .1, y + h * .5), (x + .1, y + h * .5), (x + .08, y + h * .72), (x - .08, y + h * .72)], c2, 1); F(oval(x, y + h * .85, .06, .07, 7), 0xd9a884, 1); F([(x - .1, y + h * .9), (x + .1, y + h * .9), (x + .05, y + h * .98), (x - .05, y + h * .98)], c1, 1)
        boneco(-.42, 3.86, .92, 0x4a4d50, VM); F([(.42, 3.86), (.82, 3.86), (.82, 4.45), (.72, 4.45), (.72, 4.62), (.42, 4.62)], B); F([(.47, 4.2), (.78, 4.2), (.78, 4.3), (.47, 4.3)], LR, 1); F([(.47, 4.45), (.68, 4.45), (.68, 4.53), (.47, 4.53)], VM, 1); F([(.56, 3.9), (.68, 3.9), (.68, 4.15), (.56, 4.15)], LR, 1)
        F(oval(-.55, 5.17, .29, .37), B); F([(-.79, 5.25), (-.31, 5.25), (-.37, 5.42), (-.55, 5.5), (-.73, 5.42)], PT, 1); F([(-.8, 5.07), (-.3, 5.07), (-.3, 5.25), (-.8, 5.25)], VM, 1); F([(-.79, 5.07), (-.31, 5.07), (-.38, 4.9), (-.55, 4.83), (-.72, 4.9)], 0xd6b04a, 1) # escudos da Alemanha e do Brasil
        F(oval(-.1, 5.12, .27, .35), B, 1.5); F(oval(-.1, 5.12, .23, .31), 0x2f7d46, 2.5); F([(-.27, 5.12), (-.1, 4.93), (.07, 5.12), (-.1, 5.31)], 0xdcc04a, 3.5); F(oval(-.1, 5.12, .07, .08, 8), 0x2f4a86, 4.5)
        F([(.32, 4.78), (.95, 4.66), (1.0, 4.76), (.88, 4.86), (.86, 5.3), (.72, 5.42), (.5, 5.36), (.44, 4.95), (.33, 4.9)], B); F([(.38, 4.82), (.93, 4.71), (.95, 4.77), (.8, 4.86), (.79, 5.26), (.7, 5.34), (.56, 5.3), (.5, 4.94), (.39, 4.88)], 0x2c6b3e, 1); F([(.5, 4.95), (.8, 4.88), (.8, 4.96), (.51, 5.03)], 0xb98a3c, 2)
        F([(-.68, 5.86), (-.3, 5.8), (-.12, 6.05), (-.1, 6.45), (-.3, 6.62), (-.55, 6.58), (-.7, 6.35)], B); F([(-.58, 5.95), (-.32, 5.9), (-.24, 6.35), (-.55, 6.35)], 0xdcb765, 1); F([(-.6, 6.36), (-.2, 6.36), (-.3, 6.54), (-.5, 6.52)], 0xf0ede4, 2); F(oval(.6, 6.14, .27, .42), B); F(oval(.6, 6.14, .22, .36), LR, 1); [F([(.6 - u, y), (.6 + u, y), (.6 + u, y + .035), (.6 - u, y + .035)], 0x7a3f22, 2) for y, u in ((5.93, .16), (6.12, .2), (6.31, .16))]; F(oval(.6, 6.1, .05, .06, 7), 0x5a2e1a, 3)
        boneco(-.42, 6.86, .84, 0x3f6f9c, 0xd9d2c0); boneco(.48, 6.76, .88, 0x2f7d46, B); boneco(-.33, 7.95, .92, VM, 0x3a3c40); boneco(.4, 7.86, 1.0, 0x8a4a3a, 0xd6c9a8)
        F([(-.5, 8.95), (.62, 8.72), (.62, 9.1), (.5, 9.12), (.48, 9.55), (.38, 9.3), (.3, 9.2), (.08, 9.68), (-.2, 9.42), (-.5, 9.42)], B); [F(oval(x, 9.07, .05, .1, 6), 0x6d767c, 1) for x in (-.33, -.1, .13)]; F([(-.5, 9.34), (.06, 9.58), (.3, 9.16), (.27, 9.12), (.05, 9.5), (-.5, 9.27)], 0xb7a48c, 1) # a igrejinha do alto
        p.mat('zinco', 0xb9bcba); p.tubo([(-.5, 8.95, .1), (-1.1, 9.75, .1)], .018, 5); p.tubo([(.05, 9.2, .05), (.52, 10.9, .05)], .02, 5); p.mat('liso', 0x5a5f62); p.cx(.45, .82, 10.86, 10.95, -.02, .12); p.mat('luz', 0xffe6bc); p.quad((.5, 10.855, -.01), (.78, 10.855, -.01), (.78, 10.855, .11), (.5, 10.855, .11))
        p.mat('liso', 0x3c9455); pano(p, [[(-1.1, 9.78, .1), (-.86, 9.42, .1)], [(-1.24, 9.4, .14), (-1.12, 9.2, .14)], [(-1.4, 9.1, .1), (-1.34, 9.02, .1)]])
    solido(p, x0 - .17, x0 + .17, z0 - .17, z0 + .17, -1, 9); p.mat('liso', 0x2f6b45); p.tubo([(6.4, .1, -.75), (6.4, .8, -.75)], [.23, .27], 10); p.mat('borracha', 0x2a2c2d); p.tubo([(6.4, .78, -.75), (6.4, .87, -.75)], .29, 10, 0, 1); solido(p, 6.15, 6.65, -1, -.5, -1, .9)
    planta(p, 'palm', 1.5, -3.3, .82, 1); planta(p, 'palm', 2.0, -2.8, .48, 1)
# ---------- lado da torre ----------
def clinica(p): # clínica térrea recuada: sala à esquerda, pano mais alto no meio com painel branco entre dois vãos, sala de telhado próprio à direita
    L, D = p.L, p.D; c = 0xd6dfd6; c2 = 0xc9d3cb; te = 0x8a6a5c; ag = 0x79b3a6; zf = -3.1; x0, xa, xm, xb = .6, 3.4, 7.0, 7.05
    def cortina(x, y, w, h, z, n=2): # vidraça com cortina verde-água fechada
        p.mat('liso', ag); p.quad((x, y, z + .015), (x + w, y, z + .015), (x + w, y + h, z + .015), (x, y + h, z + .015)); p.mat('liso', 0x679f93); [p.cx(x + w * k / 9 - .012, x + w * k / 9 + .012, y, y + h, z + .015, z + .022, 0, 'tbc') for k in range(1, 9)]
        p.mat('alu', 0xdfe4e0); [p.cx(*q, z, z + .06, 0, 't') for q in ((x, x + .05, y, y + h), (x + w - .05, x + w, y, y + h), (x, x + w, y, y + .05), (x, x + w, y + h - .05, y + h), *((x + w * k / n - .02, x + w * k / n + .02, y, y + h) for k in range(1, n)))]
    with p.em(mv(0, 0, zf)): parede(p, x0, xa, p.low, 2.75, c, [dict(t='h', x=1.35, y=.85, w=1.45, h=1.35, d=.14)]); cortina(1.35, .85, 1.45, 1.35, -.14); peitoril_(p, 1.35, 2.8, .85, 0, .14, PEDRA)
    with p.em(mv(0, 0, zf + .25)): # pano do meio, saliente
        parede(p, xa, xm, p.low, 3.35, c, [V_(xa + .12, .05, .62, 2.35, n=1, cq=0x31453f, ramo=1), V_(xm - .62, .05, .5, 2.35, n=1, cq=0x31453f, ramo=1)]); p.mat('liso', 0xe6e8e3); p.cx(xa + .86, xm - .75, .5, 2.6, 0, .05, 0, 't'); recado(p, xa + 1.05, xm - 1.0, 1.35, 2.2, .055, 0xc3cbc6, 3); p.mat('liso', 0x2f8c7c); p.cx(xm - 1.1, xm - .3, 2.68, 2.9, 0, .05, 0, 't')
        p.mat('concreto', 0x9ba29d); p.cx(xa + 1.0, xm - .95, -.4, .42, 0, .36, 0, 'bt'); [planta(p, 'samambaia', xa + 1.3 + k * .45, zf + .42, .5) for k in range(3)]; arandela(p, xa + .8, 2.5, 0)
        for x, s in ((xa, -1), (xm, 1)): p.mat('reboco', c2); p.quad(*[(x, p.low, 0), (x, p.low, -.3), (x, 3.35, -.3), (x, 3.35, 0)][::s])
    with p.lado('e', x0, L, -D, zf): parede(p, 0, D + zf, p.low, 2.75, c2, [J(3, 1.2, 1.2, 1.0, n=2)])
    with p.lado('d', x0, L - .1, -D, 0): parede(p, 0, D, p.low, 2.5, c2, [])
    with p.lado('f', x0, L - .1, -D, 0): parede(p, 0, L - .1 - x0, p.low, 2.75, c2, [P_(1.5), J(4, 1.1, 1.4, 1.1, n=2)])
    with p.lado('e', xb, L - .1, zf, 0): parede(p, 0, -zf, p.low, 2.5, c)
    parede(p, xb, L - .1, p.low, 2.35, c, [dict(t='h', x=xb + .55, y=.3, w=1.15, h=1.75, d=.12)]); cortina(xb + .55, .3, 1.15, 1.75, -.12); peitoril_(p, xb + .55, xb + 1.7, .3, 0, .12, PEDRA)
    # telhados: duas águas grandes atrás, aba à esquerda, água própria da sala da direita
    zr = (zf - D) / 2 - .4; bf = 0xe0dfd6
    def agua(a, b, q, d): telha(p, a, b, q, d, te); g = np.array([0, -.1, 0]); A = [np.array(v, float) + g for v in (a, b, q, d)]; p.mat('madeira', bf); p.quad(A[1], A[0], A[3], A[2])
    agua((x0 - .45, 2.72, zf + .55), (xa, 2.72, zf + .55), (xa, 4.35, zr), (x0 - .45, 4.35, zr)); agua((xa - .1, 3.32, zf + .7), (L, 3.32, zf + .7), (L, 4.42, zr), (xa - .1, 4.42, zr)); agua((L, 2.72, -D - .4), (x0 - .45, 2.72, -D - .4), (x0 - .45, 4.35, zr), (L, 4.35, zr)); cumeeira_(p, (x0 - .45, 4.38, zr), (xa - .1, 4.38, zr), te); cumeeira_(p, (xa - .1, 4.44, zr), (L, 4.44, zr), te)
    p.mat('reboco', c2); [p.quad(*q) for q in (((xa - .08, 2.7, zf + .3), (xa - .08, 3.3, zf + .3), (xa - .08, 4.4, zr), (xa - .08, 3.5, zr))[::-1], )]; [p._p([(x, 2.45, zf + .2), (x, 2.45, -D), (x, 4.3, zr), (x, 3.3, zf + .2)], [(s, 0, 0)] * 4, [(0, 0), (9, 0), (5, 2), (0, 1)], [(0, 1, 2), (0, 2, 3)] if s > 0 else [(0, 2, 1), (0, 3, 2)]) for x, s in ((x0, -1), (L - .1, 1))]
    agua((xb - .35, 2.42, .5), (L, 2.42, .5), (L, 3.28, zf + .5), (xb - .35, 3.28, zf + .5)); p.mat('reboco', c); [p._p([(x, 2.3, 0), (x, 2.3, zf), (x, 3.2, zf + .3)], [(s, 0, 0)] * 3, [(0, 0), (3, 0), (3, 1)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((xb, -1), (L - .1, 1))]
    calha_(p, xb - .35, L, 2.42, .5, 0xd9d9d3); p.mat('concreto', 0xb9b3a6); p.cx(x0, xb, -.6, .02, zf, zf + 1.3, 0, 'b'); solido(p, x0, L - .1, -D, zf + .25, -1, 3.4); solido(p, xb, L - .1, zf, 0, -1, 2.6)
def patioclinica(p): # pátio de ladrilho claro, muretinha com corrente dos dois lados da entrada, quadro de medidor à esquerda, tambor azul na divisa
    L = p.L; tapete(p, .1, L - .2, -11.3, .35, 'ladrilho', 0xc4beb0, .175, 2.4)
    for a, b in ((1.3, 3.6), (7.4, L - .3)): mureta(p, a, b, .3, 0x8d867a, 'concreto', .16, 0, passo=1.2); solido(p, a, b, -.18, .02, -1, .9)
    p.mat('zinco', 0x55595b); xs = (1.4, 3.5, 7.5, L - .4)
    for x in xs: p.cx(x - .025, x + .025, .2, .95, -.105, -.055, 0, 'b')
    for a, b in ((1.4, 3.5), (7.5, L - .4)): p.tubo([(a + (b - a) * t, .88 - .22 * 4 * t * (1 - t), -.08) for t in np.linspace(0, 1, 6)], .014, 4)
    p.mat('caiado', 0xdcdcd5); p.cx(.1, 1.2, -.4, 1.75, -.3, 0, 0, 'b'); p.mat('concreto', 0x8f8a80); p.cx(.04, 1.26, 1.75, 1.82, -.36, .06, 0, ''); medidor(p, .28, .95, 0, 1); p.mat('zinco', 0x6f7476); p.cx(.72, 1.1, .5, 1.5, 0, .02, 0, 't'); solido(p, .1, 1.2, -.3, 0, -1, 1.8)
    p.mat('liso', 0x2456a0); p.tubo([(L - .75, .15, .1 - .75), (L - .75, 1.0, .1 - .75)], .28, 12, 0, 1); p.mat('liso', 0x1c437e); [p.tubo([(L - .75, y, -.65), (L - .75, y + .04, -.65)], .295, 12) for y in (.4, .7)]; solido(p, L - 1.05, L - .45, -.95, -.35, -1, 1)
    canteiro(p, .3, 1.2, -6.5, -1.2, 6, 9, .5, ('ligustro', 'samambaia', 'buxinho')); p.mat('liso', 0x2f5f9e); p.cx(5.2, 5.9, .18, .185, -4.6, -3.9, 0, 'b'); p.mat('liso', 0x4a5054); p.cx(8.6, 8.65, .1, 1.9, -7.9, -7.85, 0, 'b'); p.mat('liso', 0x2f62a8); p.cx(8.42, 8.83, 1.45, 1.95, -7.85, -7.83, 0, ''); recado(p, 8.48, 8.77, 1.55, 1.85, -7.83, 0xe6e6e2, 2)
def creche(p): # o que a frente da creche tem e o prédio feito à mão não trazia: quatro mastros com bandeira, bancos coloridos, telheiro de zinco na entrada e a placa de travessia
    for i, (x, cs) in enumerate(((10.2, (0x2f7d46, 0xdcc04a, 0x2f4a86)), (11.0, (0xb23a30, 0xe6e4dc, 0x3f8a52)), (11.8, (0x3c62a8, 0xe6e4dc, 0x3c62a8)), (12.6, (0xe6e4dc, 0xc9b24a, 0xe6e4dc)))):
        def f(): p.mat('concreto', 0xb0aba0); p.cx(-.13, .13, -.3, .3, -.13, .13, 0, 'b'); p.mat('zinco', 0xc6c9c9); p.tubo([(0, .2, 0), (0, 5.9, 0)], [.035, .022], 6, 0, 1); p.mat('liso', 0xd8c46a); p.cx(-.03, .03, 5.88, 5.98, -.03, .03, 0, 'b')
        p.peca(('mas',), x, 0, -1.2, f); solido(p, x - .13, x + .13, -1.33, -1.07, -1, 5.5); q = np.linspace(0, 1, 6) # pano caído, em dobras
        for a, b, c in ((0, .34, cs[0]), (.34, .67, cs[1]), (.67, 1, cs[2])):
            A = np.array([[(x + .03 + .52 * t, 5.75 - (.18 + .55 * t) * t - v * .72, -1.2 + .07 * math.sin(t * 9 + i)) for v in (b, a)] for t in q]); p.mat('liso', c); pano(p, A)
    for x, c in ((5.0, 0xc9a63a), (13.3 - .6, 0x3f74ae)):
        with p.em(mv(x, 0, -2.95)): p.mat('madeira', c); [p.cx(0, 1.5, .42, .46, z, z + .1, 0) for z in (.0, .13, .26)]; p.cx(0, 1.5, .62, .8, -.05, -.02, 0); p.mat('liso', 0x3a3d40); [p.cx(k, k + .05, .0, .42 if z else .8, z - .03, z + .02, 0, 'b') for k in (.12, 1.33) for z in (0, .3)]; solido(p, 0, 1.5, -.05, .36, -1, .8)
    telha(p, (.7, 2.5, -1.95), (3.9, 2.5, -1.95), (3.9, 2.8, -3.4), (.7, 2.8, -3.4), 0xb3b9bb, 'zinco'); p.mat('zinco', 0x8f9496); p.quad((3.9, 2.42, -1.95), (.7, 2.42, -1.95), (.7, 2.72, -3.4), (3.9, 2.72, -3.4)); [(p.cx(x - .035, x + .035, -.3, 2.45, -2.07, -2.0, 0, 'b'), solido(p, x - .05, x + .05, -2.1, -1.98, -1, 2.4)) for x in (.8, 3.8)]
    z = 3.7; x = 11.4; p.mat('zinco', 0x9a9fa0); p.tubo([(x, -.1, z), (x, 2.75, z)], .03, 6); s = .34; y = 2.55; p.mat('liso', 0xd9a91e); D_ = [(x, y - s * 1.3), (x + s * 1.3, y), (x, y + s * 1.3), (x - s * 1.3, y)]
    with p.em(mv(x, 0, z, -math.pi / 2)): Q = [(0, y - .44), (.44, y), (0, y + .44), (-.44, y)]; poli(p, Q, .05, 0x26282a, 'liso', 1); poli(p, [(a * .93, y + (b - y) * .93) for a, b in Q], .055, 0xd9a91e); [(poli(p, oval(k, y + .13, .04, .045, 7), .06, 0x26282a), poli(p, [(k - .08, y - .18), (k - .02, y - .18), (k, y - .06), (k + .03, y - .18), (k + .09, y - .18), (k + .05, y + .07), (k - .05, y + .07)], .06, 0x26282a)) for k in (-.1, .11)]
    solido(p, x - .05, x + .05, z - .05, z + .05, -1, 2.7)
R.poe('cimento', 'd', 271.2, 334.9, 15.75, 2.2, cimento, cola=1); R.poe('cerca', 'd', 293.9, 334.9, 17.85, 1, cerca, cola=1); R.poe('casinha', 'd', 288.7, 293.8, 17.2, 1.35, casinha); R.poe('portaotela', 'd', 271.0, 288.6, 16.35, 1.6, portaotela, cola=1)
R.poe('patioterra', 'd', 272, 332, 17.9, 60, patioterra, cola=1); R.poe('torreagua', 'd', 299.2, 302.8, 55.1, 3.6, torreagua); R.poe('galpao', 'd', 305.5, 339.4, 76, 13.2, galpao); R.poe('mastro', 'd', 205.9, 213.3, 19.7, 6.4, mastro, cola=1)
R.poe('clinica', 'e', 305.7, 315.2, 12.4, 11.6, clinica); R.poe('patioclinica', 'e', 305.6, 315.3, 4.2, 11.3, patioclinica, cola=1); R.poe('creche', 'e', 276.3, 290.7, 6.3, 3.4, creche, cola=1)
OBRAS = R.obras
