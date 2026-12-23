# Avenida Monsenhor Frederico Trombock entre a rotatória da Dona Gertrudes e a Walter Buss, pelo Street View de junho de 2025 (captura 169) e a vista aérea.
# s em metros a partir da rotatória; lado 'e' = norte, 'd' = sul; o = distância do eixo desenhado. No jogo a calçada sul acaba em 9,5 e a norte em 5 a 6,8.
from casas import *
R = Rua((230, 100), (346, 123)); TIRA = [[249.7, 80.1], [245, 129.6], [273.2, 80.6], [274.5, 89.7], [303.6, 87.5], [301.3, 102.4], [329.6, 107.5], [262, 138.6], [296.2, 141.5], [321.7, 140.2]]
PR = 0x23262a
J = lambda x, y, w, h, **k: dict(t='j', x=x, y=y, w=1.5 if 1.35 < w < 1.65 else 1.75 if 1.65 < w < 1.9 else w, h=1.2 if 1.05 < h < 1.3 else h, **{'fino': 1, **k}) # esquadria simples, medidas de prateleira
P_ = lambda x, w=.9, h=2.15, **k: dict(t='p', x=x, y=.02, w=w, h=h, **k) if 'al' in k else dict(t='r', x=x, y=.02, w=w, h=h, passo=.15, d=.14, **{'pc': 0x7d5a40, **k}) # sem almofada = porta de tábuas
def torto(nome, lado, s0, s1, o0, o1, D, fn, **k): # obra com a frente enviesada: o0 em s0, o1 em s1
    s = 1 if lado == 'e' else -1; q = lambda t, o: [round(float(v), 3) for v in R.A + R.d * t + R.n * o * s]; a, b = (q(s0, o0), q(s1, o1)) if s > 0 else (q(s1, o1), q(s0, o0)); R.obras.append(dict(nome=nome, a=a, b=b, L=math.hypot(s1 - s0, o1 - o0), D=D, fn=fn, **k))
def tijolinho(p, x0, x1, y0, y1, z0, z1, c, tira=''): p.mat('tijolo', c); p.cx(x0, x1, y0, y1, z0, z1, 0, tira)
def pedras(p, x0, x1, y0, y1, z, sem=3, n=.49, c=(0xbda183, 0xd2c0a4, 0xae9074, 0xdccfb8, 0xa3917c, 0xc7ab8a)): # revestimento de pedra irregular: placas de contorno torto com junta funda
    r = np.random.default_rng(sem); p.mat('concreto', 0x8a7866); p.quad((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)); nx, ny = max(2, round((x1 - x0) / n)), max(2, round((y1 - y0) / (n * .8))); g = np.zeros((nx + 1, ny + 1, 2))
    for i in range(nx + 1):
        for j in range(ny + 1): g[i, j] = (x0 + (x1 - x0) * i / nx + (r.uniform(-.14, .14) if 0 < i < nx else 0), y0 + (y1 - y0) * j / ny + (r.uniform(-.11, .11) if 0 < j < ny else 0))
    for i in range(nx):
        for j in range(ny):
            q = np.array([g[i, j], g[i + 1, j], g[i + 1, j + 1], g[i, j + 1]]); m = q.mean(0); a = m + (q - m) * .985; b = m + (q - m) * .86; d = z + float(r.uniform(.025, .05)); p.mat('pedra' if r.random() < .4 else 'granito', c[int(r.integers(0, len(c)))], float(r.integers(0, 90))); p.quad(*((u, v, d) for u, v in b)); [p.quad((*a[k], z + .004), (*a[(k + 1) % 4], z + .004), (*b[(k + 1) % 4], d), (*b[k], d)) for k in range(4)]
def aba(p, x0, x1, z0, z1, y0, y1, cor, beira=0xe4ded2): # água única de telha que desce para a rua, com testeira e forro
    telha(p, (x0, y0, z1), (x1, y0, z1), (x1, y1, z0), (x0, y1, z0), cor); p.mat('madeira', beira); g = np.array([0, -.15, 0]); a, b, c, d = (np.array(v, float) for v in ((x0, y0, z1), (x1, y0, z1), (x1, y1, z0), (x0, y1, z0))); p.quad(b + g, a + g, d + g, c + g)
    for u, v in ((a, b), (b, c), (d, a)): p.quad(u + g, v + g, v - [0, .02, 0], u - [0, .02, 0])
def moirao(p, x0, x1, z=0, passo=2.4): # cerca de moirão de concreto com quatro fios de arame
    n = max(1, round((x1 - x0) / passo)); w = (x1 - x0) / n
    def f(): p.mat('concreto', 0x9d978a); p.cx(-.05, .05, -.4, 1.45, -.05, .05, 0, 'b')
    def g():
        p.mat('zinco', 0x85898a)
        for y in (.35, .7, 1.05, 1.35): p.tubo([(0, y, .055), (w / 2, y - .015, .055), (w, y, .055)], .006, 4)
    for i in range(n + 1): p.peca(('moi',), x0 + i * w, 0, z, f)
    for i in range(n): p.peca(('ara', round(w, 3)), x0 + i * w, 0, z, g)
    solido(p, x0, x1, z - .1, z + .1, -1, 1.4)
def milho(p, x0, x1, z0, z1, n, sem=4, alt=(.85, 1.2)): # roça de milho: pé com folhas em arco e pendão, em leiras; duas variações
    r = np.random.default_rng(sem); vr = [0xa9c25e, 0xa3ab56]
    def f(v):
        def g():
            q = np.random.default_rng(40 + v); p.mat('grama', vr[v])
            for t in range(3):
                bx, bz, H = float(q.uniform(-.5, .5)), float(q.uniform(-.3, .3)), float(q.uniform(1.7, 2.3)); p.tubo([(bx, -.1, bz), (bx + .03, H, bz)], .022, 3)
                for k in range(5):
                    a = k * 2.5 + t; y = H * (.18 + .16 * k); l = float(q.uniform(.5, .75)); c, s = math.cos(a), math.sin(a); C = [(bx, y, bz), (bx + c * l * .45, y + .30, bz + s * l * .45), (bx + c * l, y + .02, bz + s * l)]; W_ = [.03, .055, .006]; A = np.array([[(x - s * w, yy, z + c * w), (x + s * w, yy, z - c * w)] for (x, yy, z), w in zip(C, W_)]); Q = A.reshape(-1, 3); T_ = [(0, 1, 3), (0, 3, 2), (2, 3, 5), (2, 5, 4)]; N_ = [nz([c * .6, .7, s * .6])] * 6; U_ = [(0, 0), (0, .1), (.4, 0), (.4, .1), (.8, 0), (.8, .1)]; p._p(Q, N_, U_, T_); p._p(Q, N_, U_, [(a_, c_, b_) for a_, b_, c_ in T_]) # os dois lados acesos, senão a folha fica preta
                p.mat('grama', 0xc9b57c); [p.quad((bx - .02 + e, H, bz), (bx + .02 + e, H, bz), (bx + .02 + e * 4, H + .3, bz), (bx - .02 + e * 4, H + .3, bz)) for e in (-.03, .03)]; p.mat('grama', vr[v])
        return g
    m = max(1, round((z1 - z0) / 1.0)); c = max(1, n // m)
    for j in range(m):
        for i in range(c): s = float(r.uniform(*alt)); M = mv(0, 0, 0, float(r.uniform(0, 6.3))); M[:3, :3] *= s; v = int(r.integers(0, 2)); p.peca(('mi', v), x0 + (x1 - x0) * (i + .5 + float(r.uniform(-.3, .3))) / c, 0, z1 - (j + .5) * (z1 - z0) / m, f(v), M)
# ---------- meio da avenida ----------
def canteiro_av(p): # canteiro de grama com guia de concreto, postes escuros de pé caiado e arvoretas podadas
    L = p.L; hw = lambda x: .84 - (x / L) * .40; X = np.linspace(0, L, 21); pf = lambda x: hw(x) * min(1, .35 + min(x, L - x) * .9)
    for s in (1, -1):
        A = [np.array([(x, y, s * (pf(x) - o)) for y, o in ((-.05, 0), (.14, .015), (.155, .03), (.155, .13))]) for x in X]
        for i in range(len(X) - 1): p.mat('concreto', 0x8b877d if i % 7 else 0xa09b90, 3); p.fita(np.array(A[i:i + 2]), X[i:i + 2], [0, .19, .21, .31], lisoj=0, inv=s < 0)
    p.mat('grama', 0xffffff); G = np.array([[(x, .15 + (.05 if k == 1 else 0), (1 - k) * (pf(x) - .12)) for k in (0, 1, 2)] for x in X]); p.fita(G, X, [0, .6, 1.2])
    for x in (0, L): s = 1 if x else -1; w = pf(x); p.mat('concreto', 0x8b877d); p.quad(*(((x, -.05, w), (x, -.05, -w), (x, .155, -w), (x, .155, w)) if s > 0 else ((x, -.05, -w), (x, -.05, w), (x, .155, w), (x, .155, -w))))
    ps = [2.6, 31, 66] # x corre de leste para oeste: postes em s 98, 70 e 35
    def poste():
        p.mat('concreto', 0x55504a); p.tubo([(0, 1.9, 0), (0, 9.4, 0)], (.155, .10), 10, 0, 1); p.mat('caiado', 0xdedbd2); p.tubo([(0, -.2, 0), (0, 1.95, 0)], (.172, .158), 10); p.mat('madeira', 0x4f453b); p.cx(-.05, .05, 8.9, 9.02, -1.05, 1.05); p.cx(-.05, .05, 8.1, 8.2, -.8, .8); p.mat('liso', 0x7c4a2e); [p.tubo([(0, 9.02, z), (0, 9.16, z)], .035, 6, 0, 1) for z in (-.95, -.4, .4, .95)]
        p.mat('zinco', 0x8a8f92)
        for s in (-1, 1): p.tubo([(0, 7.3, 0), (0, 7.8, s * .8), (0, 7.95, s * 1.7)], .03, 6); p.cx(-.13, .13, 7.92, 8.03, *sorted((s * 1.6, s * 2.2))); p.mat('luz', 0xffd9a0); p.quad((-.1, 7.915, max(s * 1.7, s * 2.15)), (-.1, 7.915, min(s * 1.7, s * 2.15)), (.1, 7.915, min(s * 1.7, s * 2.15)), (.1, 7.915, max(s * 1.7, s * 2.15))); p.mat('zinco', 0x8a8f92)
    for x in ps: p.peca(('poste',), x, 0, 0, poste); solido(p, x - .13, x + .13, -.13, .13, -1, 9)
    p.mat('borracha', 0x1a1b1c)
    for a, b in zip(ps, ps[1:]):
        for z, y, f in ((-.95, 9.14, .5), (-.4, 9.14, .45), (.4, 9.14, .5), (.95, 9.14, .55), (.12, 6.6, .8), (-.12, 6.3, .9)): p.tubo([(a + (b - a) * t, y - f * 4 * t * (1 - t), z) for t in np.linspace(0, 1, 7)], .014 if y > 7 else .022, 3)
    for x, h in ((14, .5), (49, .45), (80.5, .4)): arvoreta(p, x, 2.0 + h)
def arvoreta(p, x, h): # arvorezinha podada em bola: tronco fino e copa cerrada, folha virada para fora
    p.mat('madeira', 0x5d4a3a); p.tubo([(x, -.1, 0), (x + .04, h * .3, .03), (x, h * .6, 0)], .04, 6); solido(p, x - .08, x + .08, -.08, .08, -1, 2)
    def f():
        q = np.random.default_rng(8); p.mat('grama', 0x7f9148); A = np.array([[(.9 * math.sin(a) * math.cos(b), -.94 * math.cos(a), -.9 * math.sin(a) * math.sin(b)) for a in np.linspace(0, math.pi, 7)] for b in np.linspace(0, 2 * math.pi, 11)]); p.fita(A, np.arange(11) * .3, np.arange(7) * .3)
        for k in range(100):
            v = nz(q.normal(size=3)); c = v * [1, 1.06, 1] * float(q.uniform(.84, .97)); w = nz(v + .28 * nz(q.normal(size=3))); t = nz(np.cross(w, q.normal(size=3))); u = np.cross(w, t); s = float(q.uniform(.09, .16)); p.mat('grama', [0xb3c65c, 0x9fb552, 0xc4d068, 0x86a044][k % 4]); p._p([c - t * s, c + u * -s * .6, c + t * s, c + u * s * .6], [nz(v + [0, .35, 0])] * 4, [(0, 0), (.2, 0), (.2, .2), (0, .2)], [(0, 1, 2), (0, 2, 3)])
    M = np.eye(4); M[:3, :3] *= h * .27; p.peca(('copa',), x, h * .72, 0, f, M)
# ---------- lado sul ----------
def vermelha(p): # casa térrea de telhado vermelho-escuro com varanda clara na frente (telhado pela aérea)
    L, D = p.L, p.D; c = 0xe6dfd0; b = 0xdcd8ce; p.mat('concreto', 0xa39a8c); p.cx(-.3, L + .3, -1.6, .32, -D, .5)
    with p.em(mv(0, .32, 0)):
        corpo(p, 0, L, -D, -2.4, 2.9, c, [J(1.2, .95, 1.7, 1.2, n=2), J(4.6, .95, 1.7, 1.2, n=2), P_(8.0, 1.0, pc=0x6b452f), J(10.6, .95, 2.2, 1.2, n=3), J(14.2, .95, 1.4, 1.2, n=2)], [J(3.4, 1, 1.4, 1.1, n=2), J(8, 1, 1.4, 1.1, n=2)], [J(2.4, 1, 1.4, 1.1, n=2), J(7, 1.5, .7, .6, n=1)], [J(4, 1, 1.2, 1.1, n=2), P_(9), J(12, 1, 1.2, 1.1, n=2)], y0=0)
        quatro_aguas(p, 0, L, -D, -2.0, 2.95, 1.9, .5, 0x7d443c, calhas=0); p.mat('reboco', b); p.cx(-.5, L + .5, 2.62, 2.92, -2.4, .45, .01, '')
        for x in np.linspace(.15, L - .15, 6): p.mat('reboco', 0xeceae3); p.cx(x - .12, x + .12, 0, 2.62, -.02, .22, .01, 'b')
        for a, b_ in ((.3, 7.2), (9.6, L - .3)): grade_(p, a, b_, .08, .85, 0xdedcd4, .1, .13)
        split(p, 13.6, 1.7, -2.4, 1, 1)
    solido(p, 0, L, -D, 0, -1, 3.4)
def frentevermelha(p): # muro baixo com gradil claro, gramado e caminho até a varanda
    L = p.L; c = 0xe2dccd; mureta(p, 0, 8.6, .6, c); grade_(p, 0, 8.6, .66, 1.45, 0xe9e6dc, -.07, .13, 'v', 2.15); portao_(p, 8.7, 9.9, 1.45, 0xe9e6dc, 1, -.07, .13); mureta(p, 10, L - 4.2, .6, c); grade_(p, 10, L - 4.2, .66, 1.45, 0xe9e6dc, -.07, .13, 'v', 2.15); portao_(p, L - 4.1, L - .2, 1.5, 0xe9e6dc, 2, -.07, .13); solido(p, 0, L - 4.2, -.2, 0, -1, 1.4); solido(p, L - 4.1, L - .2, -.12, 0, -1, 1.4)
    with p.em(mv(L - .05, 0, 0, math.pi / 2)): mureta(p, 0, 16, .6, c); grade_(p, 0, 16, .66, 1.45, 0xe9e6dc, -.07, .13, 'v', 2.0)
    solido(p, L - .2, L, -16, 0, -1, 1.4); tapete(p, 0, 8.7, -3.6, -.15, 'grama', 0xffffff, .05); tapete(p, 9.9, L - 4.2, -3.6, -.15, 'grama', 0xffffff, .05); tapete(p, 8.7, 9.9, -3.7, .1, 'ladrilho', 0xb09f8d, .06); tapete(p, L - 4.1, L - .1, -15, .1, 'concreto', 0x9b9488, .035); canteiro(p, .6, 8.2, -3.2, -2.5, 7, 21); canteiro(p, 10.2, L - 4.6, -3.2, -2.4, 4, 5); planta(p, 'palm', 6.2, -1.6, .5, 1)
def galpao(p): # galpão de oficina fechado, chapa de fibrocimento, sem letreiro
    L, D = p.L, p.D; c = 0xd9d3c4; corpo(p, 0, L, -D, 0, 4.4, c, [R_(1.4, 4.2, 3.6, pc=0x7f8a90, passo=.3), dict(t='b', x=7.0, y=2.4, w=2.0, h=.9, n=4), P_(10.6, .95, 2.15, pc=0x6e777c)], [dict(t='b', x=k, y=2.6, w=2.0, h=.9, n=4) for k in (3, 8, 13)], [dict(t='b', x=k, y=2.6, w=2.0, h=.9, n=4) for k in (3, 8, 13)]); p.mat('reboco', 0xb3a994); p.cx(-.03, L + .03, -1, .5, 0, .03, 0, 't'); duas_aguas(p, 0, L, -D, 0, 4.4, 1.5, .35, 0xaeb0ae, 'fibro', c, beira=0x6d6e6c); medidor(p, 9.5, 1.2); eletroduto(p, 9.7, 1.75, 4.2); suporte(p, 9.7, 4.0); solido(p, 0, L, -D, 0, -1, 4.6)
def patiogalpao(p): L = p.L; tapete(p, 0, L, -8, .1, 'concreto', 0x9c9385, .035, 3); mureta(p, 0, 6.0, 1.1, 0xc9c2b2); solido(p, 0, 6, -.2, 0, -1, 1.1); planta(p, 'ligustro', 2.2, -2.2, .6, 1); planta(p, 'azaleia', 4.6, -1.0, 1.0)
def baldio(p): # terreno com cerca de moirão, capim e árvores no fundo
    L = p.L; moirao(p, 0, L - 3.6); tapete(p, L - 3.4, L - .6, -20, .1, 'concreto', 0xa3957c, .02, 4)
    for t, x, z, s in (('mata2', 4.5, -14, .8), ('mata2', 9.5, -17, .7), ('ligustro', 2.4, -8, .9), ('bana', 7, -11, 1.0), ('bana', 8.2, -11.8, .9), ('extremosa', 6, -5.6, .7)): planta(p, t, x, z, s, 1)
    for i in range(13): planta(p, 'tufo', .5 + i * .78, -.3 - .3 * (i * 7 % 3), 1.1 + .2 * (i % 3))
    for i in range(9): planta(p, 'touceira', 1 + i * 1.1, -3 - (i * 5 % 4), .8)
def casapedra(p): # a casa 1194: ala branca à esquerda, torre de pedra com laje inclinada, varanda de telha com pilar de pedra e porta larga (captura 169)
    L, D = p.L, p.D; b = 0xeae6da; mr = 0x8c5c42; y = .55; te = 0x93776b; p.mat('concreto', 0xb0a898); p.cx(-.1, L + .1, -1.6, y, -D, -.0); wa = 5.5 # x cresce para oeste: 0 = divisa leste
    with p.em(mv(0, y, 0)):
        with p.em(mv(0, 0, 0)): parede(p, 0, wa, 0, 3.0, b, [dict(t='l', x=2.6, y=.85, w=2.2, h=1.35, cq=mr)], z=-.6)
        with p.em(mv(wa, 0, -2.4)): parede(p, 0, L - wa, 0, 3.0, b, [J(.45, .8, .5, 1.3, n=1, cq=0x7b5a42), P_(1.5, 1.75, 2.2, pc=mr), J(5.4, .9, 1.3, 1.2, n=2, cq=0x7b5a42)])
        with p.em(mv(wa, 0, -.6, math.pi / 2)): parede(p, 0, 1.8, 0, 3.0, b)
        with p.lado('d', z1=-2.4): parede(p, 0, D - 2.4, 0, 3.0, b, [J(1.6, .95, 1.5, 1.2, n=2, cq=mr), J(5.4, 1.4, .8, .7, n=1, cq=mr), J(8.6, .95, 1.5, 1.2, n=2, cq=mr)])
        with p.lado('e', z1=-.6): parede(p, 0, D - .6, 0, 3.0, b, [J(3, .95, 1.5, 1.2, n=2, cq=mr), J(8, .95, 1.5, 1.2, n=2, cq=mr)])
        with p.lado('f'): parede(p, 0, L, 0, 3.0, b, [J(2, .95, 1.5, 1.2, n=2, cq=mr), P_(5.5), J(8.6, .95, 1.5, 1.2, n=2, cq=mr)])
        duas_aguas(p, 0, L, -D, -.6, 3.0, 2.2, .7, te, 'telha', b, 0, 0xcfc4b2) # cumeeira paralela à rua
        with p.em(mv(0, 0, 0)): # varanda: telhado mais baixo na frente, pilar de pedra, piso claro
            aba(p, wa + .15, L + .7, -2.4, .9, 2.55, 3.15, te); pedras(p, wa + 2.6, wa + 3.8, 0, 2.6, .28, 5, .44); p.mat('concreto', 0xa58a6e); p.cx(wa + 2.6, wa + 3.8, 0, 2.6, -.35, .28, 0, 'fb')
            p.mat('reboco', b); p.cx(L - .3, L, 0, 2.55, .35, .65, .01, 'b'); p.mat('ladrilho', 0xcbb49a); p.quad((wa, .012, .9), (L + .1, .012, .9), (L + .1, .012, -2.4), (wa, .012, -2.4)); arandela(p, wa + 3.6, 1.7, -2.4)
        tx, tw = 3.2, 2.5 # torre
        pedras(p, tx, tx + tw, 3.1, 5.9, -2.95, 7, .49); p.mat('reboco', 0xdcd9d2); Z0, Z1 = -9.0, -3.0; f = lambda z: 5.9 + (Z1 - z) * .2
        for x, s in ((tx, -1), (tx + tw, 1)): q = [(x, 2.6, Z0), (x, 2.6, Z1), (x, f(Z1), Z1), (x, f(Z0), Z0)]; p.quad(*(q if s < 0 else [q[1], q[0], q[3], q[2]]))
        p.quad((tx + tw, 2.6, Z0), (tx, 2.6, Z0), (tx, f(Z0), Z0), (tx + tw, f(Z0), Z0)); p.mat('concreto', 0x8d8375); a, b2 = Z1 + .25, Z0 - .25; X0, X1 = tx - .2, tx + tw + .2; ya, yb = f(Z1) - .02, f(Z0) + .03; h = .34
        p.quad((X0, ya, a), (X1, ya, a), (X1, ya + h, a), (X0, ya + h, a)); p.quad((X0, ya + h, a), (X1, ya + h, a), (X1, yb + h, b2), (X0, yb + h, b2)); p.quad((X1, ya, a), (X0, ya, a), (X0, yb, b2), (X1, yb, b2)); p.quad((X1, yb, b2), (X0, yb, b2), (X0, yb + h, b2), (X1, yb + h, b2)); p.quad((X1, ya, a), (X1, yb, b2), (X1, yb + h, b2), (X1, ya + h, a)); p.quad((X0, yb, b2), (X0, ya, a), (X0, ya + h, a), (X0, yb + h, b2))
    p.mat('concreto', 0xc4b8a4); [p.cx(wa + .5, wa + 2.5, -1.2, y - .02 - i * .18, .9 + i * .32, 1.22 + i * .32, 0, 'b') for i in range(3)]; p.mat('concreto', 0xb0a898); p.cx(wa, L + .1, -1.6, y, 0, .9); solido(p, 0, L, -D, -.6, -1, 5.5); 
def jardimpedra(p): # grade preta de barra chata sobre mureta branca, portão de correr aberto na frente dela, jardim de terra e pedras em degraus, entrada de concreto claro
    L = p.L; pt = 0x1f2123; a, g0, g1 = 0, 9.2, 14.6; mureta(p, 0, g0 + 4.9, .32, 0xe4e0d4, passo=1.6); grade_(p, .1, g0 + .2, .36, 1.72, pt, -.07, .125, 'v', 2.25, .017); solido(p, 0, g0 + 4.9, -.2, .12, -1, 1.7)
    with p.em(mv(0, 0, .12)): portao_(p, g0, g1, 1.85, pt, 2, 0, .135)
    p.mat('reboco', 0xe9e5d9); p.cx(-.55, -.02, -.5, 2.25, -.35, .05, .012, 'b'); p.mat('borracha', 0x2c2e30); p.cx(-.4, -.16, 1.45, 1.75, .05, .07, 0, 't')
    tapete(p, g1, L, -24, .15, 'concreto', 0xc3beb2, .035); tapete(p, 0, 9.6, -4.4, -.15, 'concreto', 0x7a5d48, .06, 2); tapete(p, 9.6, g1, -4.4, -.15, 'concreto', 0x8a6f58, .055, 2); p.mat('concreto', 0x9d9484); p.cx(9.2, g1 - .1, -.4, .5, -2.5, -2.3); p.cx(g1 - .22, g1, -.4, .42, -4.4, -.2); p.cx(1, 9, -.4, .4, -3.2, -3.0)
    r = np.random.default_rng(3)
    for i in range(16): x, z, s = float(r.uniform(.6, 14)), float(r.uniform(-2.2, -.6)), float(r.uniform(.12, .3)); M = mv(0, 0, 0, i * 1.7); M[:3, :3] = M[:3, :3] @ np.diag([s, s * .8, s * .75]); p.peca(('pedrao', i % 3), x, .05 + s * .3, z, lambda: bola(p, 0, 0, 0, 1, [0x8f8678, 0x7d756a, 0xa3978a][i % 3], 'pedra', 7), M)
    canteiro(p, 1, 9, -4.2, -3.4, 5, 8, 0, ('samambaia', 'buxinho', 'azaleia', 'samambaia')); canteiro(p, 2, 14, -2.0, -.7, 7, 14, 0, ('samambaia', 'vasocapim', 'buxinho', 'samambaia')); planta(p, 'vasocapim', 9.8, -1.6, 1.2); planta(p, 'vasobuxo', 13.6, -3.6, 1.2)
    for x, z, s in ((1.9, -2.6, .95), (3.0, -1.7, .7), (.9, -3.3, .8)): planta(p, 'ligustro', x, z, s, 1)
    planta(p, 'jeriva', -.0 + 1.1, -3.9, .72, 1); planta(p, 'vasorafis', g1 - .7, -2.0, 1.2); planta(p, 'buxinho', 11.6, -3.4, 1.0)
def rosada(p): # frente no alinhamento: porta de madeira, tijolinho rosado, vão com grade preta e portão branco de garagem (captura 169)
    L, D = p.L, p.D; t = 0xccb4a8; h = 2.75; pb = 0xeceae5
    # x: 0 = divisa com o prédio azul
    parede(p, 0, L, p.low, h, t, [P_(1.0, 1.15, 2.25, pc=0x8a5a38), dict(t='o', x=6.2, y=.35, w=2.6, h=2.0, d=1.6, fc=0xd9cfc2, piso=0xa39a8c), dict(t='r', x=10.6, y=.02, w=4.6, h=2.5, pc=pb, passo=.22, deitado=1)], mat='tijolo'); g = 0x2b2d2f
    with p.em(mv(6.2, .35, -.08)): p.mat('liso', g); [p.cx(x - .012, x + .012, 0, 2.0, -.012, .012, 0, 'bc') for x in np.arange(.15, 2.55, .16)]; [p.cx(0, 2.6, y, y + .035, -.018, .018, 0, 'ed') for y in (.05, .95, 1.92)]
    p.mat('reboco', 0xe6ddd0)
    for x in (-.0, 9.55, 15.25): p.cx(x, x + .42, -1, h + .1, 0, .1, .01, 't')
    p.mat('concreto', 0xb7ad9e); p.cx(-.0, L, h, h + .14, -.3, .12, .01, ''); planta(p, 'vasorafis', 7.4, -.75, .8)
    for q in 'de':
        with p.lado(q): parede(p, 0, D, p.low, h, 0xd8cec0)
    with p.lado('f'): parede(p, 0, L, p.low, h, 0xd8cec0, [P_(3), J(6, 1, 1.6, 1.1, n=2)])
    laje(p, 0, L, -D, 0, h); p.mat('concreto', 0x9d968a); p.cx(0, L, h, h + .02, -D, 0, 0, 'b')
    with p.em(mv(0, h, 0)): # corpo recuado com beiral de laje e floreira: aparece por cima da grade, atrás das árvores
        corpo(p, .6, L - 3.2, -D + .3, -4.6, 2.7, 0xe2d8c4, [J(1.2, .9, 1.8, 1.2, n=3), P_(4.4, .9, pc=0x7d5337), J(7.2, .9, 1.8, 1.2, n=3)], [J(3, .9, 1.4, 1.1, n=2)], [J(3, .9, 1.4, 1.1, n=2)], [J(3, .9, 1.4, 1.1, n=2), J(8, .9, 1.4, 1.1, n=2)], y0=0); p.mat('concreto', 0xaaa294); p.cx(.1, L - 2.7, 2.7, 2.9, -D, -4.0, .01, ''); telha(p, (.1, 2.92, -4.0), (L - 2.7, 2.92, -4.0), (L - 2.7, 3.12, -D), (.1, 3.12, -D), 0xa3a19b, 'fibro'); grade_(p, .3, L - .3, .1, .9, 0xe4e0d6, -.3, .14)
    solido(p, 0, L, -D, 0, -1, 5.4)
def azul(p): # prédio branco e azul: térreo comercial, dois andares de sacada com testeira azul nas pontas, platibanda e um telhado de duas águas em cima (captura 169)
    L, D = p.L, p.D; b, cz, az, lj = 0xe9e9e6, 0xa6b3cb, 0x2c4596, 0x8fa6d8; y1, fh = 4.0, 2.95; H = y1 + 2 * fh
    corpo(p, 0, L, -D, 0, y1, 0xe6e4de, [V_(.7, .05, 3.0, 2.7, n=2, pf=1, cq=0x3b3e42, ramo=2), V_(4.6, .05, 3.9, 2.7, n=3, cq=0x3b3e42, ramo=2), P_(9.2, 1.0, 2.2, pc=0x3b3f45), V_(10.9, .05, 1.7, 2.7, n=1, cq=0x3b3e42, ramo=1)], [J(3, 1.8, 1.4, .7, n=2), J(8, 1.8, 1.4, .7, n=2)], [], [P_(3), J(7, 1, 1.4, 1.1, n=2)])
    p.mat('liso', 0x2b2e33); p.cx(9.0, 12.7, 2.95, 3.4, 0, .1, .006, 't'); p.mat('liso', 0xdcdcd8); p.cx(4.7, 8.4, 2.98, 3.5, 0, .1, .006, 't') # letreiros sem nome: não dá para ler
    with p.em(mv(0, y1, 0)):
        ny = [0, fh]; W1 = L
        parede(p, 0, L, 0, 2 * fh, b, [J(x, y + (.12 if w > 2 else 1.0), w, (2.2 if w > 2 else 1.1), n=n, cq=0xdadcdc, ps=0) for y in ny for x, w, n in ((1.0, 2.2, 3), (4.2, 1.4, 2), (7.6, 2.2, 3), (10.8, 1.4, 2))], z=-1.3, base=0)
        for s, q in (('d', 0), ('e', 1)):
            with p.lado(s): W = D; parede(p, 0, W, 0, 2 * fh + 1.0, cz if s == 'd' else b, [J(k, y + 1.0, 1.2, 1.1, n=2, cq=0xdadcdc) for y in ny for k in (4.5, 9.5)] if s == 'e' else [], base=0) 
        with p.lado('f'): parede(p, 0, L, 0, 2 * fh + 1, b, [J(k, y + 1, 1.3, 1.1, n=2, fino=1) for y in ny for k in (2, 6, 10)], base=0)
        for i in range(3): # testeiras: lilás-claras com ponta azul-escura, em leve curva para fora
            y = i * fh; h = .98 if i < 2 else 1.35; y0 = y - .22 if i < 2 else y - .35; C = [(0, 0), (1.15, .12)] + [(1.15 + (L - 2.3) * t, .12 + .55 * math.sin(math.pi * t) ** .6) for t in np.linspace(.1, .9, 5)] + [(L - 1.15, .12), (L, 0)]
            for k in range(len(C) - 1): p.mat('reboco', az if k in (0, len(C) - 2) else (lj if i < 2 else 0xdfe2ea), 4); p.corre([(-.12, y0), (0, y0), (0, y0 + h), (-.12, y0 + h)], C[k:k + 2], 0, 0)
            A = np.array([[(x, y + .02, z - .05), (x, y + .02, -1.3)] for x, z in C]); p.mat('ladrilho', 0xb9b2a6); p.fita(A, [x for x, _ in C], [0, 1]); p.mat('reboco', 0xe2ddd2); B = A * [1, 0, 1] + [0, y0 + .01, 0]; p.fita(B, [x for x, _ in C], [0, 1], inv=1)
            if i < 2: p.mat('alu', 0xd5d8da); p.tubo([(x, y0 + h + .16, z - .06) for x, z in C], .022, 4)
        for x in (L / 2,): p.mat('reboco', b); p.cx(x - .1, x + .1, 0, 2 * fh, -1.3, .5)
        for x0, x1 in ((0, .16), (L - .16, L)): p.mat('reboco', b); p.cx(x0, x1, 0, 2 * fh, -1.3, -.12)
        h = 2 * fh; laje(p, 0, L, -D, -1.0, h + .02); p.mat('reboco', cz); p.quad((L - .16, h, 0), (L - .16, h, -D), (L - .16, h + 1, -D), (L - .16, h + 1, 0)); p.mat('zinco', 0xaeb2b3); [p.cx(x - .1, x + .1, h + 1.0, h + 1.05, -D, 0) for x in (.08, L - .08)]
        with p.em(mv(0, h, 0)): # corpo do terraço com oitão para o lado, como aparece da avenida
            corpo(p, 1.2, L - .3, -11.2, -3.4, 1.7, 0xe4e2dc, [J(2, .5, 1.6, 1.0, n=2), J(6, .5, 1.6, 1.0, n=2)], [], [], [J(2, .5, 1.6, 1.0, n=2)], y0=0); duas_aguas(p, 1.2, L - .3, -11.2, -3.4, 1.7, 1.25, .5, 0x9c8f86, 'fibro', 0xe4e2dc, 0, 0x2f3033)
        p.mat('reboco', az); p.cx(L - .02, L + .1, h - .3, h + 1.02, -D + .2, -D + 3.2, .01, '')
        caixadagua(p, 3, h, -D + 1.6); split(p, 3.7, .2, -1.3, 1, 1); split(p, 10.2, fh + .2, -1.3, 1, 1)
    medidor(p, 9.0 - .35, 1.1, 0, 1); laje(p, 0, L, -1.3, 0, y1 - .01); solido(p, 0, L, -D, 0, -1, 12)
# ---------- lado norte ----------
def marrom(p): # casa comprida de telha marrom com varanda (telhado pela aérea)
    L, D = p.L, p.D; c = 0xe3d6b8; p.mat('concreto', 0xa09686); p.cx(-.2, L + .2, -1.6, .35, -D, .2); a = 14.6
    with p.em(mv(0, .35, 0)):
        corpo(p, 0, a, -D, 0, 2.9, c, [J(1.2, .95, 1.6, 1.2, n=2, cq=0x7a5638), dict(t='o', x=4.2, y=0, w=6.0, h=2.4, d=2.0, fc=c, piso=0x9c6a52, vs=[P_(5.2, 1.0, pc=0x6b452e), J(7.4, .9, 1.7, 1.2, n=2, cq=0x7a5638)]), J(11.6, .95, 1.6, 1.2, n=2, cq=0x7a5638)], [], [J(2.5, .95, 1.4, 1.1, n=2, cq=0x7a5638), J(7.5, .95, 1.4, 1.1, n=2, cq=0x7a5638)], [J(3, .95, 1.4, 1.1, n=2), J(9, .95, 1.4, 1.1, n=2)], y0=0); duas_aguas(p, 0, a, -D, 0, 2.95, 2.5, .75, 0x84675a, 'telha', c, 0, 0x4a372b)
        for x in (4.3, 7.1, 10.0): p.mat('madeira', 0x5f412c); p.cx(x - .07, x + .07, 0, 2.4, -.16, -.02)
        grade_(p, 4.4, 7.0, .05, .8, 0x6b4a33, -.09, .14); corpo(p, a + .9, L, -D + 1.5, -1.8, 2.6, 0xd9ccb2, [R_(a + 1.3 - a - .9, 3.4, 2.3, pc=0x8d9296, passo=.3)], [J(4, 1.2, 1.2, .8, n=2)], y0=0); duas_aguas(p, a + .9, L, -D + 1.5, -1.8, 2.6, 1.5, .45, 0x8c6d5f, 'fibro', 0xd9ccb2, 0, 0x4a372b)
    solido(p, 0, L, -D, 0, -1, 3.4)
def jardimmarrom(p): # quintal arborizado na esquina da rotatória, cerca-viva e grade
    L = p.L; mureta(p, 0, L - 4.4, .5, 0xb9ad98); grade_(p, 0, L - 4.4, .55, 1.4, 0x3a4a3e, -.07, .13, 'v', 2.3); portao_(p, L - 4.3, L - .4, 1.5, 0x3a4a3e, 2, -.07, .13); solido(p, 0, L - .4, -.2, 0, -1, 1.4); tapete(p, L - 4.3, L - .4, -13, .1, 'concreto', 0x9d9484, .035)
    for i in range(int((L - 5) / .8)): planta(p, ('buxinho', 'samambaia', 'azaleia', 'buxinho', 'hortensia')[i % 5], .5 + i * .8, -.75, .95 + .1 * (i % 3))
    for t, x, z, s in (('mata2', 3.4, -5.4, .75), ('ligustro', 6.6, -3.2, .9), ('mata2', 11.4, -6.6, .62), ('extremosa', 9.2, -3.4, .8), ('jeriva', 1.6, -8, .7), ('bana', 13.8, -8.6, .9)): planta(p, t, x, z, s, 1)
def quinarotatoria(p): L = p.L; mureta(p, 0, L, .5, 0xb9ad98); grade_(p, 0, L, .55, 1.4, 0x3a4a3e, -.07, .13, 'v', 2.3); solido(p, 0, L, -.2, 0, -1, 1.4); planta(p, 'mata2', 3, -4.4, .7, 1); planta(p, 'ligustro', 7, -2.4, .8, 1); [planta(p, ('buxinho', 'samambaia', 'azaleia')[i % 3], .6 + i * .85, -.8, 1.0 + .12 * (i % 2)) for i in range(int(L / .85))]
def laranja(p): # casa de telha mais nova, laranja queimada, oitão para o lado e edícula atrás (telhado pela aérea)
    L, D = p.L, p.D; c = 0xdfe0d2; corpo(p, 0, L, -D, 0, 3.0, c, [J(1.0, .9, 1.8, 1.25, n=3), P_(4.0, .95, pc=0xe4e2da), J(5.6, .08, 2.0, 2.2, n=2, cq=0xe0e0dc, ps=0), J(8.4, .9, 1.5, 1.25, n=2)], [J(2.5, 1, 1.4, 1.1, n=2), J(8, 1, 1.4, 1.1, n=2)], [J(3, 1, 1.4, 1.1, n=2), J(8, 1.5, .7, .6, n=1)], [P_(3), J(6, 1, 1.4, 1.1, n=2)]); duas_aguas(p, 0, L, -D, 0, 3.0, 2.3, .65, 0xb07a5c, 'telha', c, 0, 0xd8d2c4); aba(p, 3.4, 8.1, -.1, 1.7, 2.45, 2.9, 0xb07a5c)
    for x in (3.6, 7.9): p.mat('reboco', 0xeeece4); p.cx(x - .1, x + .1, -.8, 2.35, 1.35, 1.55, .01, 'b')
    p.mat('ladrilho', 0xb6a28e); p.cx(3.3, 8.2, -1.0, .06, 0, 1.75); split(p, 7.9, 1.9, 0, 1, 1); solido(p, 0, L, -D, 0, -1, 3.2)
def edicula(p): L, D = p.L, p.D; c = 0xd3cbb8; corpo(p, 0, L, -D, 0, 2.6, c, [R_(1, 3.4, 2.2, pc=0x9a958c, passo=.3), P_(6.2), J(8.6, 1.1, 1.4, 1, n=2), J(12.2, 1.1, 1.4, 1, n=2)], [], []); duas_aguas(p, 0, L, -D, 0, 2.6, 1.3, .5, 0x937264, 'fibro', c, 0, 0x55443a); solido(p, 0, L, -D, 0, -1, 2.8)
def murolaranja(p): # muro baixo claro com réguas brancas e portão da entrada de carro
    L = p.L; portao_(p, .2, 4.3, 1.5, 0xe9e8e2, 2, -.07, .13); mureta(p, 4.4, L - 1.4, .55, 0xdcdccf); grade_(p, 4.4, L - 1.4, .6, 1.35, 0xeeece6, -.07, .17, 'h', 2.2); portao_(p, L - 1.35, L - .2, 1.4, 0xe9e8e2, 1, -.07, .13); solido(p, 0, L - .2, -.2, 0, -1, 1.3); tapete(p, .1, 4.4, -21, .1, 'concreto', 0xa09889, .035); tapete(p, 4.4, L, -7.4, -.15, 'grama', 0xffffff, .05); canteiro(p, 5, L - 1.8, -1.3, -.6, 9, 31, .15); planta(p, 'palm', 6.6, -4.2, .5, 1); planta(p, 'ligustro', 14.6, -4.6, .7, 1)
def arvores(p): # lote arborizado e entrada de terra (aérea): cerca-viva na frente
    L = p.L; mureta(p, 0, 7.2, .4, 0xa39c8e); solido(p, 0, 7.2, -.2, 0, -1, .5)
    for i in range(9): planta(p, 'ligustro' if i % 3 == 1 else 'azaleia', .4 + i * .82, -.8, .42 if i % 3 == 1 else 1.15)
    for t, x, z, s in (('mata2', 2.6, -7, .85), ('mata2', 5.4, -13, .9), ('platano', 1.8, -15, .7), ('ligustro', 6.2, -5, .85), ('bana', 3.6, -10, 1.), ('mata2', 2.4, -21, .8)): planta(p, t, x, z, s, 1)
    tapete(p, 7.4, L, -20, .1, 'concreto', 0xa08e72, .02, 3)
def chamine(p): # casa de telha marrom antiga atrás das palmeiras, com a caixa de tijolo no alto do telhado (captura 169)
    L, D = p.L, p.D; c = 0xe4dcc8; corpo(p, 0, L, -D, 0, 3.1, c, [dict(t='l', x=.9, y=.9, w=1.9, h=1.3, cq=0x6d4a34), dict(t='o', x=3.6, y=.02, w=4.6, h=2.45, d=1.6, fc=c, piso=0x9c6a52, vs=[P_(4.3, 1.0, pc=0x6b452e), J(6.0, .9, 1.6, 1.2, n=2, cq=0x6d4a34)]), dict(t='l', x=9.6, y=.9, w=1.9, h=1.3, cq=0x6d4a34)], [J(2.5, .95, 1.5, 1.2, n=2), J(7.4, .95, 1.5, 1.2, n=2)], [J(2.5, .95, 1.5, 1.2, n=2), J(7.4, .95, 1.5, 1.2, n=2)], [J(3, .95, 1.5, 1.2, n=2), P_(7)])
    duas_aguas(p, 0, L, -D, 0, 3.1, 2.3, .8, 0x7f6458, 'telha', c, 0, 0x4a372b); x0, x1, z0, z1 = L - 5.4, L - 2.2, -D / 2 - 1.5, -D / 2 + 1.0; tijolinho(p, x0, x1, 4.2, 6.55, z0, z1, 0x9c6646, 'b'); p.mat('concreto', 0x4c4640); p.cx(x0 - .12, x1 + .12, 6.55, 6.7, z0 - .12, z1 + .12, 0, ''); solido(p, 0, L, -D, 0, -1, 3.4)
def cercachamine(p): # postes brancos com tela de réguas finas, palmeiras no jardim; no fim o quadro branco do medidor e o portãozinho
    L = p.L; e = L - 2.2; w = 0xeceeef; mureta(p, 4.4, e, .16, 0xd6d4cc)
    n = 6; q = (e - 4.4) / n
    def f():
        p.mat('liso', w); [p.cx(.05, q, y, y + .022, -.012, .012, 0, 'edt') for y in np.arange(.26, 1.5, .115)]; p.cx(.05, q, 1.5, 1.55, -.02, .02, 0, 'ed'); [p.cx(x - .008, x + .008, .2, 1.5, -.02, -.005, 0, 'tbc') for x in (q / 3, 2 * q / 3)]
    def g(): p.mat('reboco', w); p.cx(-.06, .06, -.4, 1.62, -.06, .06, 0, 'b')
    for i in range(n): p.peca(('tela',), 4.4 + i * q, 0, -.08, f)
    for i in range(n + 1): p.peca(('mour',), 4.4 + i * q, 0, -.08, g)
    portao_(p, .3, 4.3, 1.55, w, 2, -.08, .13); p.mat('reboco', 0xe4e6ea); p.cx(e + .05, e + 1.15, -.5, 1.7, -.4, 0, .012, 'b'); p.mat('borracha', 0x3a3d40); p.cx(e + .72, e + .92, 1.15, 1.35, 0, .012, 0, 't'); p.mat('liso', 0x9fb6c4); p.cx(e - .1, e + .05, 0, 1.6, -.2, -.02); portao_(p, e + 1.15, L, 1.65, 0xdfe1e4, 1, -.1, .13, 1); solido(p, 0, L, -.3, 0, -1, 1.6)
    tapete(p, .2, 4.4, -18, .1, 'concreto', 0xa3937a, .03, 3); tapete(p, 4.4, L, -4.2, -.2, 'grama', 0xffffff, .05); 
    for t, x, z, s in (('palm', 13.4, -1.5, .42), ('palm', 18.6, -1.6, .44), ('palm', 7.4, -2.4, .5), ('ligustro', 16.2, -3.0, .6), ('ligustro', 20.6, -3.2, .75), ('mata2', 22.6, -6.6, .5), ('extremosa', 10.4, -2.6, .5)): planta(p, t, x, z, s, 1)
    canteiro(p, 5, 20.4, -3.8, -2.6, 9, 6, .1); canteiro(p, 5, L - 2.6, -1.0, -.5, 8, 17, 0, ('azaleia', 'samambaia', 'vasocapim'))
def casinhafundos(p): L, D = p.L, p.D; c = 0xddd0bb; corpo(p, 0, L, -D, 0, 2.5, c, [P_(1.2), J(3.4, 1, 1.5, 1.1, n=2), J(8, 1, 1.5, 1.1, n=2)], [J(2, 1, 1.0, 1.0, n=2)], [J(2, 1, 1.0, 1.0, n=2)]); telha(p, (-.4, 2.5, .5), (L + .4, 2.5, .5), (L + .4, 3.3, -D - .3), (-.4, 3.3, -D - .3), 0xa8a59e, 'fibro'); p.mat('reboco', c); [p.quad(*q) for q in (((L, 2.5, 0), (L, 2.5, -D), (L, 3.22, -D), (L, 2.6, 0)), ((0, 2.5, -D), (0, 2.5, 0), (0, 2.6, 0), (0, 3.22, -D)))]; p.quad((L, 2.5, -D), (0, 2.5, -D), (0, 3.22, -D), (L, 3.22, -D)); solido(p, 0, L, -D, 0, -1, 2.6)
def roca(p): # terreno plantado de milho, com capim alto na beira da calçada (captura 169)
    L = p.L; tapete(p, 0, L, -1.4, -.05, 'grama', 0xffffff, .03, 2); tapete(p, L * .45, L, -1.6, .0, 'concreto', 0x94694c, .045, 2); milho(p, .4, L - .4, -13, -1.7, 66); milho(p, .3, L - .3, -2.4, -1.2, 10, 9, (.6, .85))
    for i in range(16): planta(p, 'tufo', .3 + i * L / 16, -.45 - .35 * (i * 5 % 3), 1.1 + .25 * (i % 3))
    for x, z, s in ((1.2, -5, .62), (2.6, -9, .7), (6.6, -13.8, .75)): planta(p, 'bana', x, z, s, 1)
def verde(p): # casa verde-clara elevada, telhado de quatro águas marrom, ar-condicionado e janelas altas na lateral (captura 169)
    L, D = p.L, p.D; c = 0xd3dfc6; y = .55; p.mat('concreto', 0x8f8b80); p.cx(-.02, L + .02, -1.8, y, -D - .02, .02, 0, 'b'); by = 0x5b4a3e
    with p.em(mv(0, y, 0)):
        corpo(p, 0, L, -D, 0, 3.1, c, [J(1.2, .95, 1.8, 1.25, n=3, cq=0xe4e4e0), P_(4.6, 1.0, pc=0x6d4a34), J(6.8, .95, 1.6, 1.25, n=2, cq=0xe4e4e0), J(9.6, .95, 1.4, 1.25, n=2, cq=0xe4e4e0)], [J(2.4, 1, 1.5, 1.2, n=2), J(7.4, 1, 1.5, 1.2, n=2)], [J(2.0, 1.3, .75, .95, n=1, cq=0x3a3f42), J(5.4, .95, .9, 1.4, n=1, cq=0x5b5a50), J(9.4, 1.3, .75, .95, n=1, cq=0x3a3f42)], [P_(3), J(7, 1, 1.4, 1.1, n=2)], y0=0); quatro_aguas(p, 0, L, -D, 0, 3.15, 1.75, .6, 0x885346, forro=0xe2ddd0, calhas=0)
        with p.lado('e'): split(p, 3.7, 1.75, 0, 1, 1); split(p, 8.2, 1.75, 0, 1, 1)
        p.mat('concreto', 0xa79e90); [p.cx(4.3, 5.9, -1.4, -.02 - i * .18, .02 + i * .3, .32 + i * .3, 0, 'b') for i in range(3)]
    solido(p, 0, L, -D, 0, -1, 3.7)
def muroverde(p): # muro verde-claro em faixas com gradil branco em cima, palmeiras e folhagem na esquina (captura 169)
    L = p.L; h = .95; c = 0xbccbab; mureta(p, 0, L, h, c, capa=0xd7dccc)
    for y in (.2, .45, .7): p.mat('reboco', 0xaabb98); p.cx(.05, L - .05, y - .012, y + .012, -.01, .014, 0, 'tbed')
    p.mat('casca', 0x7d6f60); p.cx(-.3, .12, -.6, 1.75, -.32, .06, 0, 'b'); grade_(p, .15, 5.0, h + .06, h + .95, 0xeceeee, -.07, .11, 'v', 2.4, .02); portao_(p, 5.05, 6.2, h + .9, 0xeceeee, 1, -.02, .12); grade_(p, 6.25, L, h + .06, h + .95, 0xeceeee, -.07, .11, 'v', 2.4, .02); solido(p, 0, L, -.2, .02, -1, 1.8)
    tapete(p, 0, L, -2.4, -.16, 'grama', 0xffffff, .06); canteiro(p, 1, 12, -1.5, -.7, 8, 19, 0)
    for t, x, z, s in (('jeriva', 14.4, -2.2, .62), ('jeriva', 15.6, -3.8, .7), ('mata2', 13.8, -5.2, .5), ('palm', 15.4, -1.4, .5), ('bana', 14.6, -7.2, .8)): planta(p, t, x, z, s, 1)
P = R.poe
torto('canteiro', 'd', 14, 101, 2.6, 1.35, 1, canteiro_av, cola=1)
P('vermelha', 'd', 13.6, 30.4, 14.2, 13, vermelha); P('frente vermelha', 'd', 11.6, 31.6, 9.75, 15, frentevermelha, cola=1)
P('galpao', 'd', 33, 46, 17.8, 18, galpao); P('patio galpao', 'd', 32, 46.6, 9.75, 8, patiogalpao, cola=1); P('baldio', 'd', 47, 60.4, 9.85, 20, baldio, cola=1)
P('casa pedra', 'd', 66.6, 80.2, 13.9, 13, casapedra); P('jardim pedra', 'd', 61.2, 81.2, 9.75, 24, jardimpedra, cola=1)
P('rosada', 'd', 82.0, 98.2, 9.75, 13, rosada); P('azul', 'd', 98.3, 111.6, 9.95, 14, azul)
torto('quina rotatoria', 'e', 1.2, 11.2, 13.9, 5.9, 5, quinarotatoria, cola=1); P('jardim marrom', 'e', 11.4, 30.0, 5.4, 12, jardimmarrom, cola=1); P('marrom', 'e', 5.0, 25.4, 18.2, 12.4, marrom)
P('muro laranja', 'e', 30.4, 47.8, 5.35, 20, murolaranja, cola=1); P('laranja', 'e', 36.2, 46.8, 13.6, 11.6, laranja); P('edicula', 'e', 31.2, 46.8, 27.2, 6, edicula); P('arvores', 'e', 48.0, 57.4, 6.05, 20, arvores, cola=1)
P('chamine', 'e', 64.0, 77.0, 11.2, 11, chamine); P('cerca chamine', 'e', 57.6, 81.6, 6.3, 18, cercachamine, cola=1); P('casinha fundos', 'e', 64.4, 76.0, 24.4, 5, casinhafundos)
P('roca', 'e', 81.8, 94.4, 6.75, 16, roca, cola=1); P('verde', 'e', 95.4, 107.4, 9.9, 12, verde); P('muro verde', 'e', 94.8, 111.4, 7.2, 8, muroverde, cola=1)
torto('calcada norte', 'e', 26, 57, 3.05, 3.6, 2, lambda p: tapete(p, 0, p.L, -2.15, -.05, 'concreto', 0xa39d92, .183, 3), cola=1)
OBRAS = R.obras
