# Rua XV de Novembro entre a SC-108 (s=0) e a Rua Nicolau Gesing (s=142), pelo Street View de junho de 2025 (câmeras em s=22, 43, 53, 63, 72, 83, 103 e 113) e pela aérea.
# Lado 'd' = sudoeste, x local = s1 - s. Lado 'e' = nordeste (posto), x local = s - s0. A lanchonete da esquina e a cobertura do posto dão para a SC-108: são de q_padrejose.
from leve import *
R = Rua((70, -259), (178, -166)); TIRA = [[77.5, -213.8], [94.9, -209.1], [132.9, -219.9], [104.3, -198.1], [117.7, -190.3], [167.9, -216.2], [170.2, -225.9], [173.5, -229.5], [177.2, -229.8], [90.3, -252.6]]
AREIA, BEGE, MARROM = 0x968770, 0xddd0b8, 0x94897d
# ---------- peças que faltavam ----------
def lados(l): return [dict(cq=ALU) | v | dict(t='s') if v['t'] == 'j' else v for v in l]
def chao(p, x0, x1, pf, mt, c, passo=2.5, sd=None): # piso com perfil: pf = [(z, altura)...] da frente para o fundo, por cima da calçada do jogo e descendo até o terreno
    n = max(1, math.ceil((x1 - x0) / passo)); X = np.linspace(x0, x1, n + 1); P = [(x, y, z) for x in X for z, y in pf]; m = len(pf); F = []
    for i in range(n):
        for j in range(m - 1): a = i * m + j; b = a + m; F += [(a, b, b + 1), (a, b + 1, a + 1)]
    p.mat(mt, c, sd, x1 - x0, 99); p._p(P, [(0, 1, 0)] * len(P), [(x, -z) for x, _, z in P], F)
def capim(p, x0, x1, z0, z1, sem=1, k=.5, y=.09): # mancha de capim com a beira torta (de q_nicolau)
    g = np.random.default_rng(sem); deit = x1 - x0 > z1 - z0; a0, a1, b0, b1 = (x0, x1, z0, z1) if deit else (z0, z1, x0, x1); n = max(4, round((a1 - a0) / 2.2)); P = []
    for i in range(n + 1):
        t = i / n; m = (b0 + b1) / 2; q = (b1 - b0) / 2 * (1 if .01 < t < .99 else .25) * (1 if .2 < t < .8 else .82); a = a0 + (a1 - a0) * t
        for b in (m - q + float(g.uniform(-k, k)) * .8, m + float(g.uniform(-.3, .3)), m + q + float(g.uniform(-k, k)) * .8): P.append((a, y, b) if deit else (b, y, a))
    F = [f for i in range(n) for j in (0, 1) for f in ((i * 3 + j, i * 3 + j + 1, i * 3 + j + 4), (i * 3 + j, i * 3 + j + 4, i * 3 + j + 3))]; p.mat('grama', 0xffffff); V = np.array(P); F = [f if np.cross(V[f[1]] - V[f[0]], V[f[2]] - V[f[0]])[1] > 0 else (f[0], f[2], f[1]) for f in F]; p._p(P, [(0, 1, 0)] * len(P), [(x, -z) for x, _, z in P], F)
def giraz(q, f): a, b, c = (q[i] for i in f); return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
def trechos(C): # cada pano de uma planta quebrada: comprimento e lugar
    for (xa, za), (xb, zb) in zip(C, C[1:]): yield math.dist((xa, za), (xb, zb)), mv(xa, 0, za, math.atan2(-(zb - za), xb - xa))
def tampo(p, C, y, c, mt='concreto'): F = [f for f in orelhas(C)]; p.mat(mt, c); V = np.array([(x, y, z) for x, z in C]); F = [f if np.cross(V[f[1]] - V[f[0]], V[f[2]] - V[f[0]])[1] > 0 else (f[0], f[2], f[1]) for f in F]; p._p(V, [(0, 1, 0)] * len(V), [(x, -z) for x, z in C], F)
def sebe(p, x0, x1, h=1.4, z=-.9, passo=.8, cor=0x26301a): # cerca-viva (de q_auling)
    n = max(1, round((x1 - x0) / 2)); r = np.random.default_rng(int(x0 * 7 + 3)); p.mat('liso', cor)
    for i in range(n): a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n; p.cx(a + (.25 if i == 0 else 0), b - (.25 if i == n - 1 else 0), -.4, h * (.72 + .05 * float(r.random())), z - .2, z + .2, 0, 'b')
    m = max(1, round((x1 - x0 - h * .7) / passo))
    for i in range(m + 1): planta(p, 'sebe', x0 + h * .4 + (x1 - x0 - h * .8) * i / m, z + float(r.uniform(-.06, .06)), round(h * float(r.uniform(.94, 1.04)), 2))
    solido(p, x0, x1, z - .4, z + .4, -1, h)
def folhaven(p, x, y, w, h, z, c): # folha de veneziana de porta (casinha do gás)
    def f():
        p.mat('madeira', c); [p.cx(*q, 0, .05, 0, 't') for q in ((0, .06, 0, h), (w - .06, w, 0, h), (.06, w - .06, 0, .08), (.06, w - .06, h - .08, h))]; n = 14; g = (h - .16) / n
        for k in range(n): b = .08 + k * g; p.quad((.06, b, .045), (w - .06, b, .045), (w - .06, b + g * 1.2, .012), (.06, b + g * 1.2, .012))
        p.mat('borracha', 0x4a463c); p.quad((.06, .08, .006), (w - .06, .08, .006), (w - .06, h - .08, .006), (.06, h - .08, .006))
    p.peca(('fv', w, h, c), x, y, z, f)
def risca(p, x0, y0, x1, y1, z, l, c): # traço inclinado, para as marcas desenhadas por nós
    d = nz([x1 - x0, y1 - y0]) * l / 2; p.mat('liso', c); q = [(x0 + d[1], y0 - d[0], z), (x1 + d[1], y1 - d[0], z), (x1 - d[1], y1 + d[0], z), (x0 - d[1], y0 + d[0], z)]; p.quad(*q)
# ---------- lado sudoeste ----------
def cinza(p): # sobrado de cimento queimado com o tempo: janela de persiana, sacada funda com cortina, beirada em arco e porta de enrolar preta
    L, D = p.L, p.D; c, e = 0x98a1a7, 0x6c7379; y = 4.2
    corpo(p, 0, L, -D, -.75, 3.75, e, [dict(t='j', x=1.0, y=1.25, w=2.0, h=1.45, n=3, cq=0x2a2d2f, fino=1, psc=0x7d7f7d), R_(6.3, 2.2, 2.85, pc=0x2b2e30)], [], lados([J(5, 1.4, 1.4, 1.1, n=2, cq=ALU), J(12, 1.4, 1.4, 1.1, n=2, cq=ALU)]), mat='reboco', suj=1.)
    p.mat('liso', 0xe6e7e3); p.cx(3.95, 4.62, 1.2, 2.95, -.75, -.73, 0, 't'); p.mat('liso', 0xe2b834); p.cx(4.62, 5.3, 1.2, 2.95, -.75, -.73, 0, 't'); recado(p, 4.02, 4.55, 1.35, 2.85, -.73, 0x7f93b8, 6); recado(p, 4.68, 5.24, 1.9, 2.85, -.73, 0x2c4e8a, 5)
    p.mat('tijolo', 0xb0714e); p.cx(4.0, 5.3, 0, .38, -.7, -.3, 0, 'b'); [planta(p, 'vasocapim', x, -.5, .8) for x in (4.3, 4.95)]
    p.mat('casca', c, 3, 9, 4.3); p.cx(-.02, L + .02, 3.72, 4.25, -1.0, .32, 0, 'b'); p.mat('reboco', 0x85888a); p.quad((0, 3.72, -.75), (L, 3.72, -.75), (L, 3.72, .32), (0, 3.72, .32)); t = np.linspace(0, math.pi / 2, 6) # arcos da beirada
    for a, b in ((0, 5.55), (5.55, L)):
        for s, x in ((1, a), (-1, b)):
            r = .75; q = [(x, 3.74), (x, 3.74 - r)] + [(x + s * (r - r * math.cos(k)), 3.74 - r + r * math.sin(k)) for k in t[1:]]; F = orelhas(q); p.mat('casca', c, 3, 9, 4.3); F = [f if giraz(q, f) > 0 else (f[0], f[2], f[1]) for f in F]; p._p([(u, v, .3) for u, v in q], [(0, 0, 1)] * len(q), q, F)
            A = np.array([[(u, v, .3), (u, v, -.75)] for u, v in q[1:]]); p.fita(A, np.arange(len(A)) * .25, [0, 1], inv=s > 0)
    vs = [dict(t='j', x=1.35, y=y + 1.35, w=2.5, h=1.35, n=2, cq=0xdcdedd, fino=1, psc=0x8b8d8a), dict(t='o', x=6.05, y=y + .05, w=3.95, h=2.95, d=1.3, fc=0x8a8d8c, piso=0x7c7a74, vs=[J(6.75, y + .1, 2.3, 2.35, n=2, cq=0x9fa3a3, ps=0)])]
    with p.em(mv(0, 0, 0)): corpo(p, 0, L, -D, 0, 8.25, c, vs, lados([J(4, y + 1.2, 1.4, 1.2, n=2), J(10, y + 1.2, 1.4, 1.2, n=2)]), lados([J(5, y + 1.2, 1.4, 1.2, n=2), J(12, y + 1.2, 1.4, 1.2, n=2)]), y0=y, mat='casca', suj=1.)
    p.mat('enrolar', 0xe9e9e6, 1, 2.4, 1.1); p.quad((1.42, y + 1.62, -.06), (3.78, y + 1.62, -.06), (3.78, y + 2.66, -.06), (1.42, y + 2.66, -.06)); p.mat('liso', 0xcfd3d2); [p.cx(6.85 + i * .27, 6.85 + i * .27 + .24, y + .2, y + 2.35, -1.14, -1.1 + .02 * (i % 2), 0, 't') for i in range(5)] # persiana quase fechada e cortina
    p.mat('casca', c, 3, 9, 9.1); p.cx(0, 5.75, 8.25, 9.0, -9, 0, 0, 'b'); laje(p, 0, L, -D, 0, 8.26, 0x85857f); p.mat('casca', 0x8b8d8a, 3, 9, 8.8); p.cx(5.75, L, 8.25, 8.62, -.2, 0, 0, 'b'); p.cx(L - .2, L, 8.25, 8.62, -D, -.2, 0, 'b'); p.mat('concreto', 0x74746e); p.cx(-.04, 5.8, 9.0, 9.06, -9.05, .05, 0, ''); p.cx(5.75, L + .04, 8.62, 8.68, -.25, .05)
    p.cx(.8, 5.1, 7.32, 7.42, 0, .62); p.cx(5.75, L + 1.35, 7.25, 7.5, -1.4, 1.1); p.mat('concreto', 0x8d8b85); p.cx(6.05, 10.0, y + .05, y + .2, -.12, .0) # viseira fina e laje da sacada, manchadas
    p.mat('reboco', 0x7f8384); p.cx(L, L + 3.3, -1.4, 4.0, -D + 2, -6.2, 0, 'eb'); p.mat('enrolar', 0x8b8f91, 1, 2.5, 2.9); p.quad((L + .5, .02, -6.17), (L + 2.9, .02, -6.17), (L + 2.9, 2.8, -6.17), (L + .5, 2.8, -6.17)); telha(p, (L, 3.95, -5.7), (L + 3.6, 3.95, -5.7), (L + 3.6, 4.5, -D + 2), (L, 4.5, -D + 2), 0x5b5e5f, 'fibro')
    p.mat('liso', 0x1d1f20); p.quad((L - .95, .02, -.735), (L - .2, .02, -.735), (L - .2, 2.2, -.735), (L - .95, 2.2, -.735)); suporte(p, .4, 7.6, 0); solido(p, 0, L, -D, -.7, -1, 9); solido(p, L, L + 3.3, -D + 2, -6.2, -1, 4)
def brita(p): # estacionamento de brita cinza da frente do sobrado
    L = p.L; chao(p, 0, L, [(1.35, .205), (.25, .2), (-1.4, .15), (-3, .09), (-7, .07), (-12.5, .06)], 'concreto', 0x8c9196, 2, 11); r = np.random.default_rng(3)
    p.mat('concreto', 0x9ea3a7); [p.cx(x, x + .09, .08, .11 + .03 * (i % 3), z, z + .08, 0, 'b') for i, (x, z) in enumerate(zip(r.uniform(.2, L - .3, 40), r.uniform(-11.5, -1.5, 40)))]
def trilha(p): # entrada de terra que vai até os fundos, com a mureta branca do hidrômetro, a chapa ondulada e a árvore da esquina
    L = p.L; chao(p, 0, L, [(1.35, .205), (.25, .2), (-1.4, .15), (-3, .09), (-9, .07), (-34, .06)], 'concreto', 0xb29a74, 2.4, 5); capim(p, 5.4, 6.6, -9, -4, 4, .3, .1); capim(p, 4.6, 6.4, -20, -9, 5)
    with p.em(mv(L - 5.0, 0, -2.6, math.pi / 2)): mureta(p, 0, 2.2, 1.75, BR, e=.2, passo=1.2); mureta(p, 2.2, 3.4, 1.1, BR, e=.2)
    p.mat('liso', 0x6d6250); p.cx(L - 5.24, L - 5.2, .75, 1.35, -3.9, -3.4); p.mat('painel', 0x2d2a26, 1); p.cx(L - 4.99, L - 4.97, .85, 1.5, -3.8, -3.35); solido(p, L - 5.2, L - 5, -6, -2.6, -1, 1.7)
    p.mat('fibro', 0x7d8283); p.quad((L - 4.6, -.3, -7.4), (L - .9, -.3, -7.4), (L - .9, 1.5, -7.4), (L - 4.6, 1.5, -7.4)); p.quad((L - .9, -.3, -7.44), (L - 4.6, -.3, -7.44), (L - 4.6, 1.5, -7.44), (L - .9, 1.5, -7.44)); solido(p, L - 4.6, L - .9, -7.5, -7.35, -1, 1.5); planta(p, 'rua', L - 1.9, -6.2, .62); planta(p, 'azaleia', L - 3.4, -6.7, .9)
def cercaviva(p): sebe(p, 0, p.L, 1.75, -.35); mureta(p, 0, p.L, .55, 0x77808a, 'pedra', e=.14, z=-.85)
def rosecasa(p): # sobrado bege: porta e letreiro embaixo, sacada funda de colunas em cima, telhado de barro velho
    L, D = p.L, p.D; b = BEGE; y = 4.5
    corpo(p, 0, L, -D, -.15, 3.95, b, [V_(1.65, .3, 1.15, 2.45, n=1, cq=BR, ramo=3)], [], [], suj=.5); p.mat('reboco', 0xb7a48c); p.cx(4.5, L, -.6, 3.95, -.16, -.12, 0, 't'); p.mat('concreto', 0xa79d8d); p.cx(1.4, 3.1, -.6, .3, -.15, .5, 0, 'b'); p.cx(1.2, 3.3, -.6, .15, .5, .85, 0, 'b')
    p.mat('liso', 0xdedfdb); p.cx(2.9, 4.45, .75, 3.0, -.15, -.09, 0, 't'); texto(p, 'Rose', 3.68, 2.2, .42, -.09, 0x4b4a48, larg=1.05, deita=.35); texto(p, 'CABELEIREIRA', 3.68, 1.95, .1, -.09, 0x55534f, larg=1.05)
    for i in range(5): p.mat('liso', 0xeceeef); p.cx(4.55 + i * .19, 4.55 + i * .19 + .11, .75, 3.05, -.12, .02, 0, 'tb'); p.mat('liso', 0x8b98a5); p.cx(4.66 + i * .19, 4.74 + i * .19, .75, 3.05, -.12, -.08, 0, 'tb')
    p.mat('reboco', MARROM); p.cx(-.02, L + .02, 3.9, y, -.4, .12, 0, 't'); laje(p, 0, L, -2.4, 0, y + .01, 0xb29a80)
    corpo(p, 0, L, -D, -2.2, 7.15, b, [P_(1.75, .95, 2.2, pc=0xece9e2) | dict(y=y + .02), J(3.2, y + .85, 2.4, 1.45, n=4, cq=BR)], lados([J(4, y + 1, 1.3, 1.1, n=2, cq=BR), J(9, y + 1, 1.3, 1.1, n=2, cq=BR)]), lados([J(3, y + 1, 1.3, 1.1, n=2, cq=BR), J(8, y + 1, 1.3, 1.1, n=2, cq=BR)]), y0=3.9, suj=.4)
    p.mat('madeira', BR); [p.cx(3.25, 5.55, y + h, y + h + .035, -2.32, -2.27, 0, 't') for h in (1.3, 1.75)]
    for x in (.03, L - .36): p.mat('reboco', 0xc7b093); p.cx(x, x + .33, y, 6.85, -.36, -.03, 0, 'bc')
    p.mat('reboco', 0xe7dcc6); p.cx(0, L, 6.8, 7.15, -.4, 0); p.cx(0, .3, 6.8, 7.15, -2.2, -.4); p.cx(L - .3, L, 6.8, 7.15, -2.2, -.4); fx(p, BR, .36, L - .36, y + .72, y + .86, -.2, -.08); fx(p, BR, .36, L - .36, y + .3, y + .48, -.2, -.08); [fx(p, BR, x, x + .12, y, y + .86, -.22, -.06) for x in (1.9, 3.3, 4.7)]
    quatro_aguas(p, 0, L, -D, 0, 7.2, 1.25, .8, 0x84826e); arandela(p, 1.2, 2.5, -.15); solido(p, 0, L, -D, -.15, -1, 7)
def rosebloco(p): # salão térreo da frente: canto chanfrado com porta de vidro escuro e testeira marrom contornando
    C = [(.7, -9.5), (.7, -1.1), (1.05, -.25), (1.6, 0), (4.35, 0), (5.6, -1.3), (5.6, -5.2)]; b = 0xe6dfcd
    for i, (w, m) in enumerate(trechos(C)):
        vs = {4: [V_(.2, .3, w - .35, 2.7, n=1, cq=0x3a4144, ramo=3)], 5: [dict(t='j', x=.9, y=.95, w=2.5, h=2.0, n=5, cq=BR, fino=1)]}.get(i, [])
        with p.em(m):
            parede(p, 0, w, p.low, 3.7, b, vs, suj=.4)
            if i == 4: p.mat('zinco', 0xd2d4d5); p.cx(1.2, 1.24, 1.1, 1.75, -.26, -.2, 0, 't'); p.mat('concreto', 0xb3aa9b); p.cx(.1, w - .05, -.8, .28, 0, .28, 0, 'tb')
            if i == 5: p.mat('madeira', BR); [p.cx(.93, 3.37, h, h + .035, -.09, -.04, 0, 't') for h in (1.5, 2.0, 2.5)]
    p.mat('reboco', MARROM); p.corre([(-.05, 3.66), (.42, 3.66), (.42, 4.38), (.3, 4.42), (-.05, 4.42)], C, 1, 0); tampo(p, C, 4.4, 0x948b7e); p.mat('tijovidro', 0x9fb0ab); p.cx(1.62, 2.22, 1.25, 2.95, 0, .02, 0, 't'); p.mat('concreto', 0xd8d6cc); [p.cx(1.62, 2.22, h - .012, h + .012, .02, .028, 0, 't') for h in np.arange(1.25, 3, .2125)]; [p.cx(x - .012, x + .012, 1.25, 2.95, .02, .028, 0, 't') for x in (1.62, 1.82, 2.02, 2.22)]
    [arandela(p, x, 3.35, .02) for x in (3.3,)]; p.mat('pedra', 0xb8a68a); p.cx(-.12, .06, -.8, 1.75, -2.2, .1, 0, 'b'); p.mat('concreto', 0xa89c8a); p.quad((.06, .1, .05), (1.6, .1, .05), (1.6, .1, -2.2), (.06, .1, -2.2)); planta(p, 'ligustro', .8, -.35, .5); planta(p, 'sebe', .85, .0, 1.5); planta(p, 'azaleia', .4, -.5, .8); solido(p, .7, 4.4, -9.5, 0, -1, 4.4); solido(p, 4.4, 5.6, -9.5, -1.0, -1, 4.4)
def roseabrigo(p): # abrigo do carro com telhado de barro e pilar branco
    L, D = p.L, p.D; p.mat('reboco', 0xf0ede5); p.cx(L - .3, L, -1, 3.0, -.3, 0, 0, 'b'); p.cx(-.1, L, 2.75, 3.1, -.25, .02); p.mat('reboco', BEGE); p.cx(L - .16, L, -1, 3.1, -D, -3.2, 0, 'b'); p.cx(0, L, -1, 3.1, -D - .15, -D, 0, 'b'); p.mat('tijolo', 0xc0a27c); p.quad((L - .17, 0, -D), (L - .17, 0, -3.2), (L - .17, 3.1, -3.2), (L - .17, 3.1, -D))
    quatro_aguas(p, 0, L, -D, 0, 3.15, 1.15, .6, 0x84836c); laje(p, 0, L, -D, 0, .04, 0xa39a8c); solido(p, L - .3, L, -.3, 0, -1, 3); solido(p, L - .16, L, -D, -3.2, -1, 3); solido(p, 0, L, -D - .15, -D, -1, 3)
def rosejardim(p): # frente: portão de quadro branco, canteiro curvo com espelho d'água, entrada de bloquete, painel de madeira e jardim de agaves
    L = p.L; tapete(p, 0, 6.4, -4.4, 0, 'ladrilho', 0xa79b8b, .2, 2); tapete(p, 4.6, 8.2, -5.2, 0, 'ladrilho', 0x9c958a, .205, 2); tapete(p, 8.3, L - .2, -5, -.3, 'grama', 0xffffff, .2, 1.5); fx(p, BR, 8.2, 8.3, -.3, .32, -5, 0)
    x0, x1 = 1.5, 6.2; w = (x1 - x0) / 3 # portão de vidro: só o quadro, o vidro é transparente
    for a, b, c, d in ((x0, x1, .2, .28), (x0, x1, .72, .8), (x0, x1, 1.92, 2.0)): fx(p, BR, a, b, c, d, -.14, -.07)
    [fx(p, BR, x - .04, x + .04, .12, 2.0, -.15, -.06) for x in (x0, x0 + w * 1.35, x0 + w * 1.7, x1)]; p.mat('liso', BR); p.peca(('ripas',), x0, .28, -.12, lambda: (p.mat('liso', BR), [p.cx(x, x + .06, 0, .44, 0, .03, 0, 'tcb') for x in np.arange(.1, x1 - x0 - .05, .14)])); solido(p, x0, x1, -.2, 0, -1, 2)
    fx(p, BR, 1.0, 1.1, -.3, 2.05, -.15, -.05); fx(p, 0xdba32c, .85, 1.25, 1.65, 2.0, -.2, .08); p.mat('pedra', 0x7a5b49); C = [(1.9 + 3.9 * t, -1.6 + .75 * math.sin(math.pi * t)) for t in np.linspace(0, 1, 9)]; p.corre([(0, -.3), (0, .62), (-.22, .62), (-.22, .2)], C, 1, 0, lisocam=1); p.mat('concreto', 0x5b4a3c); p.fita(np.array([[(x, .5, z - .2), (x, .5, -3.6)] for x, z in C]), [x for x, _ in C], [0, 2]); p.mat('tijovidro', 0x22312f); p.quad((2.6, .53, -1.5), (4.5, .53, -1.5), (4.5, .53, -2.5), (2.6, .53, -2.5)); solido(p, 1.9, 5.8, -3.6, -.9, -1, .5)
    [planta(p, t, x, z, s) for t, x, z, s in (('azaleia', 1.0, -1.9, 1.0), ('hortensia', 5.0, -1.9, .8), ('azaleia', 5.4, -2.6, .7), ('vasocapim', 2.2, -2.9, .9), ('vasocapim', 9.0, -1.3, 1.4), ('vasocapim', 9.2, -2.7, 1.5), ('vasocapim', 8.9, -4.1, 1.2), ('bana', 9.3, -4.4, .5))]
    for i in range(9): p.mat('madeira', [0x61524a, 0x564840, 0x6b5c52][i % 3]); p.cx(8.15, L - .1, .1 + i * .245, .1 + i * .245 + .235, -.16 + .012 * (i % 2), -.02 - .012 * (i % 3), 0, '')
    fx(p, BR, 8.05, 8.15, -.3, 2.36, -.2, 0); fx(p, 0x4a3329, L - .1, L, -.3, 2.36, -.2, 0); solido(p, 8.05, L, -.2, 0, -1, 2.3)
    with p.em(mv(L - .05, 0, -.25, math.pi / 2)): mureta(p, 0, 4.6, .75, 0x77808a, 'pedra', e=.14); grade_(p, 0, 4.6, .82, 2.0, BR, -.07, .16, 'v', 1.55, .03)
    solido(p, L - .2, L, -4.9, -.25, -1, 2)
def silver(p): # prédio de tijolinho claro: garagem, casa do gás, loja envidraçada, faixa de veneziana e três pisos com caixa de vidro à direita
    L, D = p.L, p.D; t, b, F = 0xcfbfa8, 0xe4e3df, (5.95, 9.0, 12.05); T = 15.1; xb = 7.45; al = 0xd9dbdb; vi = lambda k, y, w=1.4, h=1.1: J(k, y + 1.1, w, h, n=2, cq=al)
    corpo(p, 0, L, -D, 0, F[0], t, [dict(t='h', x=.25, y=.02, w=3.1, h=3.25, d=.2), dict(t='j', x=3.65, y=3.0, w=3.5, h=.72, n=7, cq=PR, fino=1, ps=0), V_(7.9, .05, 5.45, 3.3, n=4, pf=2, cq=0xdfe0df, ramo=3), dict(t='o', x=13.7, y=.02, w=.95, h=3.3, d=2.6, fc=0xb79c7c, piso=0x9a6a50, vs=[V_(13.75, .04, .85, 2.4, n=1, cq=PR, ramo=3)]), dict(t='l', x=1.75, y=4.7, w=11.3, h=1.0, cq=0xc6c9cb)], [], [], mat='tijolo')
    p.mat('reboco', b); p.cx(-.03, L + .03, 4.18, 4.42, 0, .62, 0, 't'); p.mat('alu', 0xdfe0df); p.cx(7.9, 13.35, 2.5, 2.58, -.3, -.2, 0, 't')
    p.mat('liso', 0xd6d8dd); p.quad((.25, .02, -.17), (3.35, .02, -.17), (3.35, 3.27, -.17), (.25, 3.27, -.17)); p.mat('liso', 0xb4b7be); [p.quad((x, .1, -.165), (x + .012, .1, -.165), (x + .012, 3.2, -.165), (x, 3.2, -.165)) for x in np.arange(.4, 3.3, .145)]; p.mat('alu', 0xe0e1e3); [p.cx(*q, -.19, -.05, 0, 't') for q in ((.25, .33, .02, 3.27), (3.27, 3.35, .02, 3.27), (.33, 3.27, 3.19, 3.27))]
    # casa do gás e nicho da campainha
    p.mat('tijolo', t); p.cx(3.3, 5.35, -1, 2.95, 0, 1.75, 0, 'tb'); p.cx(5.35, 6.85, 2.7, 2.95, 0, 1.75, 0, 't'); p.cx(6.62, 6.85, -1, 2.7, 0, 1.55, 0, 'tb'); p.cx(5.35, 6.62, -1, 2.7, 0, .35, 0, 'tb'); [folhaven(p, x, .3, .72, 2.2, 1.75, 0xe6ddc0) for x in (3.6, 4.33)]; folhaven(p, 5.6, .5, .8, 1.9, .35, 0xe6ddc0); fx(p, BR, 4.0, 4.65, 2.6, 2.85, 1.75, 1.765, t='t'); recado(p, 4.05, 4.6, 2.63, 2.82, 1.765, 0x4b7a5a, 3); p.mat('concreto', 0xb0a896); p.cx(5.35, 6.62, -1, .1, .35, 1.7, 0, 'tb')
    # pisos de cima
    fr = [J(1.75, y + 1.0, 3.3, 1.3, n=3, cq=al, fino=1) for y in F]; corpo(p, 0, L, -D, 0, T, t, fr, lados([vi(k, y) for y in F for k in (1.3, 4.6)] + [J(9.3, y + 1.1, .75, 1.1, n=1, cq=al) for y in F] + [vi(k, y) for y in F for k in (14.0, 18)]), lados([vi(k, y) for y in F for k in (2, 5, 13.2)] + [vi(k, y, 1.8) for y in F for k in (8.2, 15.8)] + [J(18.9, y + 1.1, .55, 1.1, n=1, cq=al) for y in F]), lados([vi(k, y) for y in F for k in (2, 6, 11)]), y0=F[0], mat='tijolo')
    p.mat('reboco', b); p.cx(-.03, 0, F[0], T, -3.7, -2.4, 0, 'dt'); p.cx(-.03, 0, F[0], T, -11.6, -10.6, 0, 'dt'); p.cx(L, L + .03, F[0], T, -10.4, -9.0, 0, 'et')
    for i, y in enumerate((*F, T)): # sacadas da esquerda: laje e peitoril branco dobrado
        h = 1.0 if i < 3 else .85; p.mat('reboco', b); p.cx(.95, xb, y - .16, y + .04, 0, 3.75, 0, 't'); p.cx(.95, xb, y + .04, y + h, 3.6, 3.75, 0, 'b'); p.cx(.95, 1.1, y + .04, y + h, 0, 3.6, 0, 'b'); p.mat('zinco', 0xaab0b2); p.cx(.93, xb, y + h, y + h + .03, 3.58, 3.78, 0, 'b')
    vs = [q for y in F for q in (dict(t='j', x=.45, y=y + .62, w=6.4, h=.5, n=4, cq=al, fino=1, ps=0), dict(t='j', x=.45, y=y + 1.17, w=6.4, h=1.35, n=8, cq=al, fino=1, ps=0))]
    with p.em(mv(xb, 0, 4.05)): parede(p, 0, L - xb, F[0], T, b, vs, base=0, suj=.4)
    p.mat('reboco', b); p.quad((xb, F[0], 0), (L, F[0], 0), (L, F[0], 4.05), (xb, F[0], 4.05)); p.quad((xb, F[0], 0), (xb, F[0], 4.05), (xb, T, 4.05), (xb, T, 0)); p.quad((L, F[0], 4.05), (L, F[0], 3.3), (L, T, 3.3), (L, T, 4.05)); p.mat('tijolo', t); p.quad((L, F[0], 3.3), (L, F[0], 0), (L, T, 0), (L, T, 3.3)); p.mat('reboco', b); [p.cx(x, x + .25, F[0] - .3, F[0], 0, 3.4) for x in (2.2, 5.6, 8.3, 12.6)]
    platibanda(p, 0, L, -D, 0, T, .85, b, fora=1); platibanda(p, xb, L, 0, 4.05, T, .85, b, fora=1); corpo(p, L - 4.2, L, -14.4, -8.4, T + 3.3, t, [], lados([J(.9, T + 1.4, .75, 1.0, n=1, cq=al)]), lados([J(2.5, T + 1.4, 1.2, 1, n=2, cq=al)]), y0=T, mat='tijolo'); platibanda(p, L - 4.2, L, -14.4, -8.4, T + 3.3, .4, b); p.mat('reboco', b); p.cx(L, L + .03, T, T + 3.3, -10.4, -9, 0, 'et')
    p.mat('reboco', BEGE); p.cx(L, L + .28, -1.4, 7.6, -13, -.5, 0, 'eb'); p.mat('zinco', 0xaab0b2); p.cx(L - .02, L + .32, 7.6, 7.64, -13, -.46)
    p.mat('liso', 0x23262c); p.cx(12.1, 14.55, 4.5, 5.75, .55, .75); [risca(p, *q, .765, .13, 0xe8623a) for q in ((12.42, 4.98, 12.58, 5.32), (12.58, 5.32, 12.68, 5.1), (12.68, 5.1, 12.8, 5.32), (12.8, 5.32, 12.98, 4.98))]; texto(p, 'magnus', 13.72, 4.98, .27, .75, 0xeff0f0, larg=1.3)
    fx(p, 0xe9eae7, 12.05, 12.98, .15, 2.45, -.22, -.2); texto(p, 'vita', 12.5, 1.85, .26, -.2, 0x3a3d3f, larg=.6); texto(p, 'magnus', 12.55, 1.15, .13, -.2, 0x2b2d30, larg=.62); [risca(p, 12.2, .75 - i * .12, 12.9, .9 - i * .12, -.19, .03, 0x3a5a52) for i in range(4)]; texto(p, 'Edifício', 9.2, 3.72, .26, .02, 0x6b655a, larg=1.5, deita=.4)
    p.mat('concreto', 0x9b8e80); p.cx(.15, 3.35, -1, .02, 0, 1.9, 0, 'b'); planta(p, 'vasorafis', 13.45, .5, 1.0); solido(p, 0, L, -D, 0, -1, 16); solido(p, 3.3, 6.85, 0, 1.7, -1, 2.9)
def vinicius(p): # casa branca de dois pisos com varanda corrida: portão, jornal, clínica e salão em cima
    L, D = p.L, p.D; b = 0xe7e6e1; g = 3.62; y = 4.35; az, la = 0x2a62ad, 0xe09a3e; x1 = 2.7
    corpo(p, 0, L, -D, 0, g, b, [R_(.3, 2.85, 2.55, pc=0xcfd2d4), dict(t='j', x=.7, y=2.98, w=1.75, h=.42, n=2, cq=PR, fino=1), dict(t='j', x=3.55, y=2.98, w=.85, h=.42, n=1, cq=PR, fino=1), dict(t='h', x=3.3, y=.05, w=1.15, h=2.5, d=.1), V_(5.65, .1, 2.95, 3.35, n=3, pf=2, cq=PR, ramo=3), V_(11.85, .1, 2.6, 3.35, n=2, cq=PR, ramo=3)], [], lados([J(6, 1.6, 1.0, .6, n=1), J(20, 1.6, 1.0, .6, n=1)]), suj=.5)
    def pt(): # porta branca de réguas inclinadas com o triângulo preto
        p.mat('madeira', 0xe3e3df); p.quad((0, 0, 0), (1.15, 0, 0), (1.15, 2.5, 0), (0, 2.5, 0)); p.mat('liso', 0xb9bab8)
        for k in np.arange(.12, 2.4, .12): risca(p, .06, min(2.45, k + .55) if k > 1.3 else max(.05, k - .0), 1.09, k if k > 1.3 else min(2.4, k + .5), .008, .018, 0xb4b5b3)
        p.mat('liso', 0x17181a); p._p([(1.12, 1.35, .014), (1.12, 1.85, .014), (.72, 1.6, .014)], [(0, 0, 1)] * 3, [(0, 0)] * 3, [(0, 1, 2)])
    with p.em(mv(3.3, .05, -.1)): pt()
    p.mat('liso', 0x1b1c1e); p.cx(2.72, 3.15, 2.2, 2.75, 0, .5); texto(p, 'VL', 2.93, 2.4, .2, .5, 0xc7a063, larg=.24); p.mat('borracha', 0x3b3a34); p.cx(4.68, 5.55, .62, 1.92, 0, .06, 0, 't'); [fx(p, 0x57554b, 4.72 + i * .275, 4.96 + i * .275, a, a + .56, .06, .1, t='t') for i in range(3) for a in (.66, 1.3)]; [fx(p, 0xcfcfc4, 4.78 + i * .275, 4.9 + i * .275, a, a + .1, .1, .108, t='t') for i in range(3) for a in (.74, 1.38)]
    # jornal: letreiro na bandeira e adesivo no vidro
    fx(p, 0xe9ebe9, 5.7, 8.55, 2.78, 3.4, -.2, -.12); texto(p, 'Repórter', 6.85, 2.98, .3, -.12, az, larg=1.2); fx(p, la, 7.5, 8.05, 2.93, 3.32, -.12, -.11, t='t'); texto(p, 'Sul', 7.77, 2.98, .3, -.11, 0xf2f0ea, larg=.42)
    fx(p, 0xdfe0dc, 5.72, 8.53, .2, 2.6, -.26, -.2, t='t'); texto(p, 'Repórter', 6.72, 1.5, .4, -.2, az, larg=1.75); fx(p, la, 7.7, 8.45, 1.42, 1.98, -.2, -.19, t='t'); texto(p, 'Sul', 8.07, 1.5, .4, -.19, 0xf2f0ea, larg=.58); risca(p, 6.7, 2.45, 7.4, 2.0, -.19, .12, 0x4a4d50); risca(p, 7.4, .3, 8.0, 1.2, -.19, .16, 0x3a3b3c); risca(p, 5.8, .9, 6.3, 1.1, -.19, .16, 0xe8c48a); risca(p, 6.6, .4, 7.1, .8, -.19, .14, 0xecd19c); [fx(p, 0x8f9496, x - .012, x + .012, .1, 2.7, -.2, -.17, t='t') for x in (6.63, 7.62)]
    # clínica: painel de ripa escura, placa, floreira e porta de vidro
    p.mat('madeira', 0x4d3f3b); p.cx(8.68, 11.8, -.6, 3.5, 0, .1, 0, 'tb'); p.mat('borracha', 0x231c1a); [p.cx(8.7, 11.78, a, a + .014, .1, .104, 0, 'tcb') for a in np.arange(.5, 2.0, .15)]; fx(p, 0x1d2025, 8.72, 11.76, 2.0, 3.38, .1, .15); texto(p, 'humanize', 10.55, 2.86, .29, .15, 0xeceeee, larg=1.95); texto(p, 'CLÍNICA DE DIAGNÓSTICO', 10.55, 2.64, .1, .15, 0x4f8fd0, larg=1.95); p.mat('liso', 0x3f86c8); p.disco(9.2, 2.83, .165, .24, 14); risca(p, 9.05, 2.72, 9.35, 2.93, .17, .06, 0xeceeee); recado(p, 9.3, 11.2, 2.12, 2.42, .15, 0xb9bcbe, 2)
    p.mat('madeira', 0x4e3029); p.cx(8.85, 12.1, -.6, .32, .1, .72, 0, 'b'); p.mat('concreto', 0x4a3a2c); p.quad((8.9, .33, .68), (12.05, .33, .68), (12.05, .33, .12), (8.9, .33, .12)); fx(p, 0xe3b54a, 9.5, 9.75, .85, .95, .3, .33); fx(p, 0x5aa9d8, 9.42, 9.8, .7, .8, .3, .33); fx(p, 0x6b4a34, 9.6, 9.63, .3, .9, .29, .3)
    [planta(p, 'sebe', x, .4, 1.0) for x in (10.05, 10.75, 11.4)]; [planta(p, 'sebe', x, .32, 1.35) for x in (10.35, 11.1)]; [planta(p, 'azaleia', x, .45, .38) for x in (9.2, 9.9, 11.8)]
    fx(p, 0x24282c, 11.9, 14.4, 2.75, 3.4, -.2, -.12); texto(p, 'humanize', 13.35, 2.97, .22, -.12, 0xb9bfc2, larg=1.25); p.mat('liso', 0x3f86c8); p.disco(12.5, 3.07, -.11, .14, 12); fx(p, 0xdfe6ea, 11.95, 14.4, 1.05, 1.22, -.2, -.19, t='t'); p.mat('reboco', b); p.cx(14.4, L, -.6, 1.25, 0, .75, 0, 'tb'); p.mat('concreto', 0xbdb6a8); p.cx(14.35, L + .03, 1.25, 1.31, 0, .8)
    # laje da varanda, vigas, guarda-corpo e letreiro
    p.mat('reboco', b); p.cx(-.3, L + .3, g, y, -.05, 1.5, 0, 'tb'); p.quad((-.3, g, -.05), (L + .3, g, -.05), (L + .3, g, 1.5), (-.3, g, 1.5)); [p.cx(x, x + .22, g - .28, g, 0, 1.2, 0, 't') for x in (3.0, 8.0, 11.9, 14.7)]; laje(p, -.3, L + .3, -.05, 1.5, y + .005, 0xa9a59c); laje(p, 0, L, -D, -.05, y + .005, 0xa9a59c); p.mat('reboco', b); [p.quad((x, g, u), (x, g, v), (x, y, v), (x, y, u)) for x, u, v in ((0, -D, 0), (L, 0, -D))]; p.quad((L, g, -D), (0, g, -D), (0, y, -D), (L, y, -D))
    grade_(p, .05, 3.55, y + .12, y + .98, 0xdededa, 1.38, .14, 'v', 1.9); grade_(p, 12.85, L + .22, y + .12, y + .98, 0xdededa, 1.38, .14, 'v', 1.3); fx(p, 0xc9cccd, 3.5, 12.9, y + .02, y + 1.12, 1.4, 1.5); p.mat('liso', 0x1f232b); p.cx(3.56, 12.84, y + .08, y + 1.06, 1.5, 1.53, 0, 't')
    q = 0xc9a56a; texto(p, 'V', 6.35, y + .42, .5, 1.53, q, larg=.52); texto(p, 'L', 6.62, y + .18, .56, 1.54, q, larg=.42); texto(p, 'VINICIUS LIMA', 8.62, y + .46, .4, 1.53, q, larg=3.3); texto(p, 'CREATIVE SALON', 8.55, y + .22, .14, 1.53, q, larg=2.0)
    with p.em(mv(.05, 0, -D + .2, -math.pi / 2)): grade_(p, 0, 21.4, y + .12, y + .98, 0xdededa, 0, .16, 'v', 2.15); grade_(p, 29.4, D + 1.15, y + .12, y + .98, 0xdededa, 0, .16, 'v', 1.2); fx(p, 0xc9cccd, 21.4, 29.4, y + .02, y + 1.12, -.02, .06); p.mat('liso', 0x1f232b); p.cx(21.46, 29.34, y + .08, y + 1.06, .06, .09, 0, 't'); texto(p, 'VINICIUS LIMA', 26, y + .46, .38, .09, q, larg=3.2); texto(p, 'CREATIVE SALON', 26, y + .22, .13, .09, q, larg=1.9); texto(p, 'VL', 23.8, y + .28, .52, .09, q, larg=.7)
    c = BR; corpo(p, x1, L, -21, -.3, 7.45, b, [dict(t='j', x=4.8, y=y + 1.15, w=2.9, h=1.4, n=4, cq=c, fino=1), J(9.15, y + 1.6, .42, .95, n=1, cq=PR, fino=1), J(10.35, y + 1.6, .42, .95, n=1, cq=PR, fino=1), dict(t='j', x=12.4, y=y + .06, w=2.6, h=2.5, n=4, cq=c, fino=1, ps=0)], lados([J(5, y + 1, 1.4, 1.1, n=2), J(12, y + 1, 1.4, 1.1, n=2)]), lados([J(3, y + 1, 1.5, 1.2, n=3, cq=c), J(9, y + 1, 1.5, 1.2, n=3, cq=c), J(15.6, y + .1, 1.0, 2.1, n=1, cq=c), J(17.8, y + 1, 1.5, 1.2, n=3, cq=c)]), y0=y, suj=.4)
    p.mat('liso', c); [p.cx(4.85, 7.65, h, h + .03, -.42, -.37, 0, 't') for h in (y + 1.6, y + 2.05)]; [p.cx(12.45, 14.95, h, h + .03, -.42, -.37, 0, 't') for h in (y + .8, y + 1.5)]; quatro_aguas(p, x1 - .9, L - .1, -21.5, 1.3, 7.55, 1.35, .6, 0xa58a78); p.mat('reboco', b); [p.cx(x, x + .16, 7.1, 7.4, -.3, 1.7, 0, 't') for x in (4.3, 8.4, 11.6, L - .16)]
    with p.lado('e', x1, L, -21, -.3): split(p, 6.6, y + 1.7, 0); split(p, 12.4, y + 1.7, 0)
    with p.lado('e'): split(p, 22.5, 2.0, 0)
    descida(p, L - .3, y, 7.4, .05, c=0xd9d3c2); suporte(p, .3, 3.2); solido(p, 0, L, -D, 0, -1, 4.3); solido(p, x1, L, -21, -.3, 4, 7.1); solido(p, -.3, L + .3, .05, 1.5, 3.6, 5.3); solido(p, 8.8, 12.1, 0, .72, -1, .4)
def passeio(p): # calçada larga de placas claras com a trilha vermelha corrida, remendos e tampas
    L = p.L; tapete(p, 0, L, -3.55, .0, 'ladrilho', 0xaaa294, .205, 2.2); tapete(p, 0, L, -2.1, -1.66, 'ladrilho', 0xa4584c, .212, 2.2); [tapete(p, a, b, z0, z1, 'concreto', c, .216, 1.2) for a, b, z0, z1, c in ((3.2, 5.4, -1.5, -.4, 0x6f5a49), (17.3, 18.4, -1.7, -.7, 0x74604f), (20.4, 21.3, -1.7, -.8, 0x7a6552), (24.2, 25.6, -1.5, -.4, 0x6b5a4c), (44.2, 45.4, -2.75, -2.3, 0x5b5148))]; tapete(p, 6.2, 9.4, -3.55, -2.2, 'concreto', 0x9c968a, .211, 1.6)
    with p.em(mv(41.2, 0, 0, 0)): tapete(p, 0, .45, -1.66, -.1, 'ladrilho', 0xa4584c, .212, 1.8)
    p.mat('concreto', 0x9a948a); p.quad((0, -.5, -3.55), (0, -.5, 0), (0, .205, 0), (0, .205, -3.55)); p.quad((L, -.5, 0), (L, -.5, -3.55), (L, .205, -3.55), (L, .205, 0))
def frenteprédio(p): tapete(p, 0, p.L, -1.95, .05, 'ladrilho', 0xaaa294, .2, 2.4)
def terrenao(p): # beira do terreno de terra, da guia até o chão que q_nicolau já fez: capim ralo e guia quebrada
    L = p.L; chao(p, 0, L, [(1.35, .205), (.2, .2), (-1.2, .1), (-2.5, .085)], 'concreto', AREIA, 4, 3); [capim(p, a, b, z, z + .5, i, .3, .215) for i, (a, b, z) in enumerate(((L - 5, L - 1.4, .9), (22, 27, 1.0), (28, 30.5, .4), (7, 11, 1.1), (14, 16, .8)))]; r = np.random.default_rng(8)
    for i in range(16): x = 20 + i * .62; w = float(r.uniform(.25, .5)); p.mat('concreto', [0x8f8878, 0xa09a8c, 0x7f7868][i % 3]); p.cx(x, x + w, .05, .24 + float(r.uniform(.02, .1)), 1.75 + float(r.uniform(-.12, .12)), 2.0, 0, 'b')
# ---------- lado nordeste: divisa do posto ----------
def ilhas(p): # faixa de paralelepípedo da frente do posto, com duas guias caiadas e canteiro de areia
    L = p.L; chao(p, 0, 12, [(1.4, .24), (-1.4, .22), (-2.6, .13)], 'concreto', AREIA, 2.4, 3); chao(p, 12, L, [(1.4, .24), (-1.4, .22), (-2.6, .13)], 'pastilha', 0x8d8a84, 2.4); chao(p, 0, L, [(-2.6, .13), (-5.5, .11), (-9.6, .1)], 'pastilha', 0x96918a, 2.4); chao(p, 0, L, [(-9.6, .1), (-15, .09)], 'pastilha', 0x8b877f, 3)
    n = 14
    for z, c in ((-2.75, 0xd6d4cc), (-9.7, 0xcfcdc4)):
        for i in range(n): a, b = L * i / n, L * (i + 1) / n; p.mat('concreto', c if i > 3 or z < -5 else 0xa9a498); p.cx(a, b, -.2, .24, z - .09, z + .09, 0, 'b' + ('' if i == 0 else 'e') + ('' if i == n - 1 else 'd'))
    p.mat('concreto', 0xcfcdc4); [p.cx(x - .09, x + .09, -.2, .24, z - 1.72, z, 0, 'b') for x in (L - .09,) for z in np.arange(-2.84, -9, -1.72)]
def acesso(p): [chao(p, a, b_, [(z, .24), (-1.4, .22), (-3.2, .13), (-6, .1)], 'concreto', 0x8a8780, 2.5, 14) for a, b_, z in ((0, 7.5, 1.4), (7.5, p.L, 1.95))]; chao(p, 0, p.L + 1, [(-6, .1), (-15, .09)], 'pastilha', 0x8b877f, 3)
def loja(p): # fundos brancos do posto: caixa lisa com rodapé cinza, portão de grade, portas e bloco mais alto atrás
    L, D = p.L, p.D; b = 0xe8e9e8; h = 5.0; d1 = 4.3
    corpo(p, 0, L, -d1, 0, h, b, [], [dict(t='j', x=1.9, y=2.35, w=1.6, h=.8, n=4, cq=PR, fino=1)], [dict(t='l', x=.35, y=.05, w=.85, h=2.35, cq=0xd9dcdc)], suj=.4)
    corpo(p, 0, L, -D, -d1, h + .85, b, [], [dict(t='l', x=.5, y=.35, w=.85, h=2.2, cq=0xd9dcdc)], [dict(t='h', x=.35, y=.05, w=3.7, h=3.9, d=.3), P_(5.5, .95, 2.3, pc=0xd3d6d6)], suj=.4)
    with p.lado('e'): p.mat('borracha', 0x33383a); p.quad((.35, .05, -.28), (4.05, .05, -.28), (4.05, 3.95, -.28), (.35, 3.95, -.28)); portao_(p, .35, 4.05, 3.95, 0x5a6062, 2, -.12, .16)
    p.mat('reboco', 0x8d9399); p.cx(-.03, L + .03, -1.4, .42, -D, .03, 0, 'tb'); p.mat('zinco', 0x8f9496); p.cx(-.05, L + .05, h, h + .07, -d1, .06); p.cx(-.05, L + .05, h + .85, h + .92, -D - .05, -d1 + .06); laje(p, 0, L, -d1, 0, h + .075)
    p.mat('zinco', 0x7d8386); [p.tubo([(L + .12, 2.6, z), (L + .12, h + 1.4, z)], .02, 5) for z in (-8.2, -8.65)]; [p.tubo([(L + .12, a, -8.2), (L + .12, a, -8.65)], .013, 4) for a in np.arange(2.8, h + 1.4, .32)]; [p.tubo([(x, h + .9, -D + 1), (x, h + 2.4, -D + 1)], .045, 6) for x in (.8, 1.05, 1.3)]; p.tubo([(3, h + .1, -2), (3, h + 1.7, -2)], .015, 4)
    p.mat('concreto', 0x9a958a); p.cx(L, L + 2.6, -1.4, .3, -D, -1.6, 0, 'eb'); p.cx(-1.5, 0, -1.4, .06, -D, .1, 0, 'db'); fx(p, 0xd9b52e, L + 1.6, L + 2.05, .3, 1.15, -6, -5.6); fx(p, 0x2b2d2e, L + 1.55, L + 2.1, 1.15, 1.25, -6.05, -5.55); solido(p, 0, L, -D, 0, -1, h)
def areal(p): # terra e capim entre a rua e os fundos do posto; depois de s=106 só a beira, o resto é de q_nicolau
    L = p.L; pf = [(1.95, .24), (-.5, .22), (-3.4, .09), (-10, .055), (-18, .05)]; k = 38.7; chao(p, 0, 22, pf, 'concreto', 0x94846a, 3.6, 3); chao(p, 22, k, pf + [(-25, .05), (-31, .05)], 'concreto', AREIA, 4, 3); chao(p, k, L, [(1.95, .24), (-.5, .22)], 'concreto', AREIA, 4, 3)
    capim(p, .3, 20, -1.9, .7, 3, .3, .25); capim(p, 24, 32, -1.6, .5, 5, .5, .25); capim(p, 33.5, 38, -.9, .5, 6, .4, .25); capim(p, 40, 49, -.2, .8, 7, .5, .25); capim(p, 52, 62, -.3, .9, 15, .55, .25); capim(p, 27, 37, -20.5, -18, 13, .7, .075); capim(p, 24.5, 29, -11, -9, 8, .6, .075); r = np.random.default_rng(6)
    for i in range(9): x, z, m = 29 + float(r.uniform(-1.6, 1.6)), -24.5 + float(r.uniform(-.8, .8)), float(r.uniform(.2, .5)); p.mat('concreto', [0x77695a, 0x8b8076, 0x9a6a50][i % 3]); p.cx(x, x + m * 1.3, 0, m, z, z + m, 0, 'b')
def salaobranco(p): # casa comprida branca com telhado de fibrocimento e a caixa branca da chaminé
    L, D = p.L, p.D; b = 0xe5e7ea; jn = 0x5c6266; corpo(p, 0, L, -D, 0, 2.75, b, [J(2.0, 1.45, 1.0, .75, n=2, cq=ALU, fino=1), J(5.2, 1.45, .85, .65, n=1, cq=jn, fino=1), J(6.35, 1.45, 1.35, .65, n=2, cq=jn, fino=1), J(9.7, 1.45, .65, .65, n=1, cq=jn, fino=1)], [], lados([J(4.5, 1.3, 1.2, .9, n=2)]), suj=.6)
    p.mat('reboco', 0x9aa0a4); p.cx(-.03, L + .03, -1.4, .28, -D - .03, .03, 0, 'b'); duas_aguas(p, 0, L, -D, 0, 2.75, 1.35, .75, 0x8c8a86, 'fibro', b, 0, 0x7a5c44); p.mat('reboco', b); p.cx(5.6, 8.2, 3.2, 5.5, -D / 2 - 1.1, -D / 2 + 1.1, 0, 'b'); p.mat('concreto', 0x9a9890); p.cx(5.5, 8.3, 5.5, 5.62, -D / 2 - 1.2, -D / 2 + 1.2)
    split(p, 1.1, 1.75, 0); 
    with p.lado('e'): split(p, D - 1.4, 1.75, 0)
    solido(p, 0, L, -D, 0, -1, 3)
def quintal(p): # muro alto claro e manchado do quintal vizinho, com palmeiras atrás
    L = p.L; mureta(p, 0, 5.2, 2.3, 0xd9d2c0, 'casca', z=-1.6); mureta(p, 5.2, L, 2.35, 0xdcd6c6, 'casca')
    with p.em(mv(5.3, 0, -1.6, -math.pi / 2)): mureta(p, 0, 1.6, 2.32, 0xcfc7b4, 'casca')
    solido(p, 0, 5.2, -1.8, -1.6, -1, 2.3); solido(p, 5.2, L, -.2, 0, -1, 2.3); [planta(p, 'jeriva', x, z, s, 1) for x, z, s in ((1.5, -4.4, .7), (3.6, -7, .8), (5.4, -4.2, .72))]; planta(p, 'azaleia', 5.9, .6, 1.0); tapete(p, 0, L, -9, -1.9, 'grama', 0xffffff, .04, 3)
P = R.poe
P('cinza', 'd', 35.3, 45.7, 18.6, 21, cinza); P('brita', 'd', 34.8, 44.4, 6.8, 13, brita, cola=1); P('trilha', 'd', 27.8, 34.8, 6.8, 34, trilha, cola=1)
P('rose casa', 'd', 48.6, 55.2, 13.4, 14.5, rosecasa); P('rose bloco', 'd', 54.6, 60.2, 9.1, 9.5, rosebloco); P('rose abrigo', 'd', 45.1, 48.6, 14.2, 8, roseabrigo); P('rose jardim', 'd', 45.0, 55.0, 9.15, 5, rosejardim, cola=1)
P('silver', 'd', 60.6, 75.4, 11.0, 22, silver); P('frente do silver', 'd', 60.6, 75.5, 9.0, 2, frenteprédio, cola=1); P('vinicius', 'd', 75.6, 90.8, 9.15, 26, vinicius); P('passeio', 'd', 44.6, 91.0, 5.45, 3.6, passeio, cola=1); P('terreno', 'd', 91.0, 137, 6.9, 2.5, terrenao, cola=1)
P('ilhas', 'e', 14, 47.5, 5.8, 15, ilhas, cola=1); P('acesso', 'e', 47.5, 67.5, 5.8, 15, acesso, cola=1); P('fundos do posto', 'e', 73.3, 80.3, 7.0, 11.4, loja); P('areal', 'e', 67.5, 136.5, 5.8, 31, areal, cola=1)
OBRAS = R.obras; q = lambda s, o: [round(float(v), 3) for v in R.A + R.d * s + R.n * o]
OBRAS.append(dict(nome='cerca viva', a=q(44.55, -9.7), b=q(44.55, -17.2), L=7.5, D=1.2, fn=cercaviva, cola=1))
OBRAS.append(dict(nome='salao branco', a=[164.2, -211.2], b=[176.67, -212.1], L=12.5, D=8.4, fn=salaobranco)); OBRAS.append(dict(nome='quintal', a=[177.0, -213.6], b=[183.35, -214.1], L=6.37, D=9, fn=quintal, cola=1))
