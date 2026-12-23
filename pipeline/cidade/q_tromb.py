# Avenida Monsenhor Frederico Trombock entre a rotatória da Dona Gertrudes e a Walter Buss, pela ficha tromb.json (Street View de junho de 2025, de frente), pela captura 169 e pela aérea.
# s em metros a partir da rotatória; lado 'e' = norte, x cresce com s; lado 'd' = sul, x = s1 - s; o = distância do eixo desenhado. No jogo a calçada sul acaba em 9,5 e a norte em 5 a 6,8.
from leve import *
R = Rua((230, 100), (346, 123)); TIRA = [[249.7, 80.1], [245, 129.6], [273.2, 80.6], [274.5, 89.7], [303.6, 87.5], [301.3, 102.4], [329.6, 107.5], [262, 138.6], [296.2, 141.5], [321.7, 140.2]]
J = lambda x, y, w, h, **k: dict(t='j', x=x, y=y, w=1.5 if 1.35 < w < 1.65 else 1.75 if 1.65 < w < 1.9 else w, h=1.2 if 1.05 < h < 1.3 else h, **{'fino': 1, **k}) # esquadria simples, medidas de prateleira
W1 = 0xe4e4e0
MT['verniz'] = 35; vd = lambda p, c=0xa3b3b6: p.mat('verniz', c) # vidro de guarda-corpo: liso e brilhante, sem cortina atrás
VN = lambda x, y, w, h, c=W1: dict(t='l', x=x, y=y, w=w, h=h, cq=c)
def jv(x, y, w, h, f=.27, n=2, c=W1): return [VN(x, y, w * f, h, c), J(x + w * f, y, w * (1 - 2 * f), h, n=n, cq=c), VN(x + w * (1 - f), y, w * f, h, c)]
def tres(p, x0, x1, z0, z1, y0, y1, c, d=(), e=(), t=()):
    for q, v, w in (('d', d, z1 - z0), ('e', e, z1 - z0), ('f', t, x1 - x0)):
        with p.lado(q, x0, x1, z0, z1): parede(p, 0, w, y0, y1, c, v)
def chapa(p, P, z0, z1): # contorno em pé (x, y), anti-horário, com espessura
    F = orelhas(P); G = [(a, c, b) for a, b, c in F]; p._p([(x, y, z1) for x, y in P], [(0, 0, 1)] * len(P), P, F); p._p([(x, y, z0) for x, y in P], [(0, 0, -1)] * len(P), P, G)
    for (a, b), (c, d) in zip(P, P[1:] + P[:1]): p.quad((a, b, z1), (a, b, z0), (c, d, z0), (c, d, z1))
def tuboes(p, pts, c, r=.025, n=5): p.mat('liso', c); p.tubo(pts, r, n)
def dupla(p, *P, n=None): # folha fina vista dos dois lados com a mesma luz
    a, b, c, d = (np.array(v, float) for v in P); m = nz(np.cross(b - a, d - a)) if n is None else nz(n); w, h = np.linalg.norm(b - a), np.linalg.norm(d - a); U = [(0, 0), (w, 0), (w, h), (0, h)]; g = nz(np.cross(b - a, d - a)) * .015; p._p([v + g for v in (a, b, c, d)], [m] * 4, U, [(0, 1, 2), (0, 2, 3)]); p._p([v - g for v in (a, b, c, d)], [m] * 4, U, [(0, 2, 1), (0, 3, 2)]) # afastadas: o shader pinta o avesso de preto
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
def sebe(p, x0, x1, h=1.4, z=-.9, passo=.8, cor=0x26301a): # cerca-viva (de q_auling.py): miolo fechado e folhagem do jogo por fora
    n = max(1, round((x1 - x0) / 2)); r = np.random.default_rng(int(x0 * 7 + 3)); p.mat('liso', cor)
    for i in range(n): a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n; p.cx(a + (.25 if i == 0 else 0), b - (.25 if i == n - 1 else 0), -.4, h * (.72 + .05 * float(r.random())), z - .2, z + .2, 0, 'b')
    m = max(1, round((x1 - x0 - h * .7) / passo))
    for i in range(m + 1): planta(p, 'sebe', x0 + h * .4 + (x1 - x0 - h * .8) * i / m, z + float(r.uniform(-.06, .06)), round(h * float(r.uniform(.94, 1.04)), 2))
    solido(p, x0, x1, z - .4, z + .4, -1, h)
# ---------- meio da avenida ----------
def canteiro_av(p): # canteiro de grama com guia de concreto, postes escuros de pé caiado e arvoretas podadas
    L = p.L; hw = lambda x: .84 - (x / L) * .40; X = np.linspace(0, L, 21); pf = lambda x: hw(x) * min(1, .35 + min(x, L - x) * .9)
    for s in (1, -1):
        A = [np.array([(x, y, s * (pf(x) - o)) for y, o in ((-.05, 0), (.14, .015), (.155, .03), (.155, .13))]) for x in X]
        for i in range(len(X) - 1): p.mat('concreto', 0x8b877d if i % 7 else 0xa09b90, 3); p.fita(np.array(A[i:i + 2]), X[i:i + 2], [0, .19, .21, .31], lisoj=0, inv=s < 0)
    p.mat('grama', 0xffffff); G = np.array([[(x, .15 + (.05 if k == 1 else 0), (1 - k) * (pf(x) - .12)) for k in (0, 1, 2)] for x in X]); p.fita(G, X, [0, .6, 1.2])
    for x in (0, L): s = 1 if x else -1; w = pf(x); p.mat('concreto', 0x8b877d); p.quad(*(((x, -.05, w), (x, -.05, -w), (x, .155, -w), (x, .155, w)) if s > 0 else ((x, -.05, -w), (x, -.05, w), (x, .155, w), (x, .155, -w))))
    ps = [2.6, 31, 56, 79.5] # x corre de leste para oeste: postes em s 98, 70, 45 e 21,5
    def poste():
        p.mat('concreto', 0x55504a); p.tubo([(0, 1.9, 0), (0, 9.4, 0)], (.155, .10), 10, 0, 1); p.mat('caiado', 0xdedbd2); p.tubo([(0, -.2, 0), (0, 1.95, 0)], (.172, .158), 10); p.mat('madeira', 0x4f453b); p.cx(-.05, .05, 8.9, 9.02, -1.05, 1.05); p.cx(-.05, .05, 8.1, 8.2, -.8, .8); p.mat('liso', 0x7c4a2e); [p.tubo([(0, 9.02, z), (0, 9.16, z)], .035, 6, 0, 1) for z in (-.95, -.4, .4, .95)]
        p.mat('zinco', 0x8a8f92)
        for s in (-1, 1): p.tubo([(0, 7.3, 0), (0, 7.8, s * .8), (0, 7.95, s * 1.7)], .03, 6); p.cx(-.13, .13, 7.92, 8.03, *sorted((s * 1.6, s * 2.2))); p.mat('luz', 0xffd9a0); p.quad((-.1, 7.915, max(s * 1.7, s * 2.15)), (-.1, 7.915, min(s * 1.7, s * 2.15)), (.1, 7.915, min(s * 1.7, s * 2.15)), (.1, 7.915, max(s * 1.7, s * 2.15))); p.mat('zinco', 0x8a8f92)
    for x in ps: p.peca(('poste',), x, 0, 0, poste); solido(p, x - .13, x + .13, -.13, .13, -1, 9)
    fx(p, 0x6f5a4b, 81.6, 81.95, -.2, 1.25, -.17, .17, mt='concreto', t='b'); solido(p, 81.6, 81.95, -.17, .17, -1, 1.25) # toco de pedra marrom
    for a in (-.5, 0, .5): p.mat('zinco', 0x7f8486); p.tubo([(79.5 + .32 * math.cos(a * 4), 5.7, .32 * math.sin(a * 4)), (79.5 + .32 * math.cos(a * 4), 6.5, .32 * math.sin(a * 4))], .17, 8, 0, 1) # transformadores
    p.mat('borracha', 0x1a1b1c)
    for a, b in zip(ps, ps[1:]):
        for z, y, f in ((-.95, 9.14, .5), (-.4, 9.14, .45), (.4, 9.14, .5), (.95, 9.14, .55), (.12, 6.6, .8), (-.12, 6.3, .9)): p.tubo([(a + (b - a) * t, y - f * 4 * t * (1 - t), z) for t in np.linspace(0, 1, 7)], .014 if y > 7 else .022, 3)
    for x, h in ((14, .5), (43.5, .45), (67.5, .4)): arvoreta(p, x, 2.0 + h)
def arvoreta(p, x, h): # arvorezinha podada em bola: tronco fino e copa cerrada, folha virada para fora
    p.mat('madeira', 0x5d4a3a); p.tubo([(x, -.1, 0), (x + .04, h * .3, .03), (x, h * .6, 0)], .04, 6); solido(p, x - .08, x + .08, -.08, .08, -1, 2)
    def f():
        q = np.random.default_rng(8); p.mat('grama', 0x7f9148); A = np.array([[(.9 * math.sin(a) * math.cos(b), -.94 * math.cos(a), -.9 * math.sin(a) * math.sin(b)) for a in np.linspace(0, math.pi, 7)] for b in np.linspace(0, 2 * math.pi, 11)]); p.fita(A, np.arange(11) * .3, np.arange(7) * .3)
        for k in range(100):
            v = nz(q.normal(size=3)); c = v * [1, 1.06, 1] * float(q.uniform(.84, .97)); w = nz(v + .28 * nz(q.normal(size=3))); t = nz(np.cross(w, q.normal(size=3))); u = np.cross(w, t); s = float(q.uniform(.09, .16)); p.mat('grama', [0xb3c65c, 0x9fb552, 0xc4d068, 0x86a044][k % 4]); p._p([c - t * s, c + u * -s * .6, c + t * s, c + u * s * .6], [nz(v + [0, .35, 0])] * 4, [(0, 0), (.2, 0), (.2, .2), (0, .2)], [(0, 1, 2), (0, 2, 3)])
    M = np.eye(4); M[:3, :3] *= h * .27; p.peca(('copa',), x, h * .72, 0, f, M)
# ---------- lado sul ----------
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
def varandas(p): # prédio de esquina de três andares com varanda corrida em volta, telha de barro e a torre lisa da caixa d'água
    L, D = p.L, p.D; c = 0xe8e8e3; e = 0x53585c; k = 0x2b2e31; y1, y2, H = 3.5, 6.55, 9.4; m = 1.6
    j = lambda x, y=1.0, w=1.5, h=1.2: J(x, y, w, h, n=2, cq=k)
    corpo(p, 0, L, -D, 0, y1, c, [j(1.0, 1.3), j(5.0, 1.5, .9, .8), P_(6.4, .9, 2.2, pc=0x3a3d40), j(8.6, 1.5, .9, .8), P_(12.4, .95, 2.2, pc=0x6a5648), j(16.2, 1.2, 1.7, 1.3)], [j(2.5), j(6.5), j(10)], [j(2.5), j(7), j(10.6)], [j(3), j(9), j(14)])
    for y, h in ((y1, y2 - y1), (y2, H - y2)):
        with p.em(mv(0, y, 0)): corpo(p, m, L - m, -D, -m, h, c, [P_(1.0, .9, 2.15, pc=0x3a3d40), j(3.6), j(6.6), P_(9.0, .9, 2.15, pc=0x3a3d40), j(11.8)], [j(2.5), P_(6.4, .9, 2.15, pc=0x3a3d40), j(9.2)], [j(2.2), P_(5.4, .9, 2.15, pc=0x3a3d40), j(8.6)], [j(3), j(8), j(12)], y0=0)
    def volta(fn): # frente e os dois lados
        fn(L)
        for q in 'de':
            with p.lado(q): fn(D)
    for y in (y1, y2, H): fx(p, c, 0, L, y - .16, y + .02, -D, 0, mt='reboco')
    volta(lambda w: fx(p, e, -.03, w + .03, y2 - .2, y2 + .75, -.02, .05, mt='reboco', t='')); volta(lambda w: fx(p, e, 0, w, y1 - .2, y1 - .05, 0, .04, mt='reboco', t='t')); volta(lambda w: fx(p, c, 0, w, y1, y1 + .16, -.14, 0, mt='reboco', t='b'))
    def grd(w):
        with p.em(mv(0, y1, 0)): grade_(p, .12, w - .12, .2, 1.0, k, -.07, .13, 'v', 2.4)
    volta(grd); xs = (.14, 4.1, 9.4, 14.0, L - .14)
    for y, h in ((y1, y2 - .18), (y2, H - .16)):
        for x in xs: fx(p, 0xeeeeea, x - .14, x + .14, y, h, -.3, -.02, mt='reboco', t='bc')
        for x in (.14, L - .14): [fx(p, 0xeeeeea, x - .14, x + .14, y, h, z - .14, z + .14, mt='reboco', t='bc') for z in (-5, -9.6, -D + .14)]
    # ponta esquerda de cima fechada com vidro
    p.mat('alu', 0xd6d8d8); [p.cx(x - .03, x + .03, y2 + .75, H - .16, -.12, -.06, 0, 'bc') for x in np.linspace(.3, 3.94, 5)]; p.mat('vidro', 0xffffff, 60.5, 3.6, 1.8); p.quad((.28, y2 + .75, -.09), (3.96, y2 + .75, -.09), (3.96, H - .18, -.09), (.28, H - .18, -.09))
    for i, q in enumerate((0xc9d3dc, 0x9a4a48, 0xe4e0d2, 0x4f6f9a, 0xd8c6a0)): x = 9.9 + i * .62; p.mat('liso', q); dupla(p, (x, y1 + 1.15, -.6), (x + .5, y1 + 1.15, -.6), (x + .5, y1 + 1.95, -.6), (x, y1 + 1.95, -.6)) # roupa no varal
    tuboes(p, [(9.6, y1 + 1.96, -.6), (13.8, y1 + 1.96, -.6)], 0x9a9da0, .008, 3); quatro_aguas(p, 0, L, -D, 0, H + .02, 1.25, .5, 0x94705f, forro=0xeceae3, calhas=0); fx(p, c, 10.3, 13.2, H, 15.4, -8.0, -5.2, mt='reboco', t='b'); fx(p, 0xc6c6c1, 10.24, 13.26, 15.4, 15.5, -8.06, -5.14, mt='concreto')
    solido(p, 0, L, -D, 0, -1, y1); solido(p, m, L - m, -D, -m, y1, H); solido(p, 0, L, -.1, .05, y1, y1 + 1); solido(p, 0, L, -.1, .05, y2, y2 + .75); solido(p, 0, L, -D, 0, H - .1, H + .5)
def frentevarandas(p): # cerca-viva aparada com bolas de arbusto, armário branco dos medidores e o acesso
    L = p.L; tapete(p, 0, L, -5.3, .1, 'concreto', 0xb3ab9c, .04); tapete(p, .2, 11.2, -4.2, -.1, 'grama', 0xffffff, .07); tapete(p, 14.4, 23.6, -4.2, -.1, 'grama', 0xffffff, .07); tapete(p, 19.6, L, -18, -5.3, 'concreto', 0xb3ab9c, .04, 4)
    sebe(p, .2, 11.2, 1.2, -.7, .95); sebe(p, 14.4, 22.4, 1.2, -.7, .95); fx(p, 0xe9e8e3, 12.0, 13.1, -.5, 1.55, -1.0, -.5, mt='reboco', t='b'); medidor(p, 12.15, .55, -.5, 2); solido(p, 12.0, 13.1, -1.0, -.4, -1, 1.55)
    for x, z in ((2.0, -2.2), (7.0, -2.4), (10.4, -2.0), (15.6, -2.2), (22.8, -2.0), (23.4, -4.6)): planta(p, 'arb', x, z, 1.12, 1)
    with p.lado('d', z0=-17): sebe(p, 5.2, 15.5, 1.2, -.7, 1.0)
    planta(p, 'mata2', L - 1.8, -13, .62, 1); planta(p, 'rua', L - 2.6, -16.5, .8, 1)
MM = 0xa88b7d
def biovita(p): # prédio comercial moderno: andar de cima saliente com faixa marrom-rosada, varanda de vidro, passagem coberta de carro na ponta esquerda
    L, D = p.L, p.D; c = 0xb6b9bc; b = 0xe2dfd6; k = 0x2a2d30; a = 3.0; m = 8.4; y1 = 3.5; H = 8.0
    parede(p, a, m, p.low, y1, b, [V_(3.35, .05, 1.35, 2.45, n=1, cq=k, ramo=1), V_(4.95, .05, 3.25, 2.45, n=2, cq=k, ramo=1)]); parede(p, m, L, p.low, y1, c, [V_(14.45, .05, 1.75, 2.5, n=1, cq=k, ramo=1)], z=.5); p.mat('reboco', c); p.quad((m, p.low, 0), (m, p.low, .5), (m, y1, .5), (m, y1, 0))
    with p.lado('d', a, L, -D, .5): # lateral lisa com o painel preto
        parede(p, 0, D + .5, p.low, H, c); fx(p, 0x1b1c1e, 1.6, 8.6, .9, 5.9, 0, .07, t='t'); texto(p, 'REABILITAR', 5.1, 3.9, .75, .07, 0xe6e4e0, larg=5.2); texto(p, 'SAÚDE CENTER', 5.1, 2.9, .5, .07, 0xc9574d, larg=4.4)
    with p.lado('e', a, L, -D, 0): parede(p, 0, D, p.low, y1, c, [J(5, 1.2, 1.5, 1.2, n=2, cq=k)])
    with p.lado('f', a, L, -D, 0): parede(p, 0, L - a, p.low, y1, c, [P_(3), J(7, 1.2, 1.5, 1.2, n=2, cq=k)])
    with p.lado('f'): parede(p, 0, L, y1, H, c, [J(q, y1 + 1.4, 1.5, 1.2, n=2, cq=k) for q in (3, 8, 12)], base=0)
    with p.lado('e'): parede(p, 0, D, y1, H, c, [J(q, y1 + 1.4, 1.5, 1.2, n=2, cq=k) for q in (4, 9)], base=0)
    p.mat('reboco', 0xcfccc4); p.quad((0, y1, -D), (a, y1, -D), (a, y1, 0), (0, y1, 0)); p.mat('tijolo', 0xb07a60); p.cx(0, .5, -.6, y1, -.5, .85, 0, 'b'); fx(p, 0xe6e4e0, .1, .4, 1.4, 2.3, .85, .88, t='t'); [fx(p, c, 0, .3, -.6, y1, z - .15, z + .15, mt='reboco', t='b') for z in (-5, -10, -D + .2)]
    # frente de cima
    parede(p, 0, 3.6, y1, H, b, [J(.4, 4.85, 2.9, 1.0, n=4, cq=k)], z=.35, base=0); parede(p, 3.6, m, y1, H, b, [V_(3.9, 4.3, 4.2, 2.75, n=4, cq=k, ramo=1)], z=-1.7, base=0); parede(p, m, L, y1, H, 0xc6c9cb, [J(8.65, 4.75, 7.5, 2.35, n=5, cq=k, ps=0)], z=.1, base=0)
    p.mat('reboco', b); p.quad((3.6, y1, .35), (3.6, y1, -1.7), (3.6, H, -1.7), (3.6, H, .35)); p.quad((m, y1, -1.7), (m, y1, .1), (m, H, .1), (m, H, -1.7)); p.quad((L, y1, .1), (L, y1, .0), (L, H, .0), (L, H, .1))
    p.mat('reboco', b); p.quad((0, y1, 0), (0, y1, .35), (0, H, .35), (0, H, 0)); p.quad((0, H, .35), (3.6, H, .35), (3.6, H, -.2), (0, H, -.2))
    def faixa_(x0, x1, y0, yy, z0, z1): # régua marrom-rosada com juntas
        fx(p, MM, x0, x1, y0, yy, z0, z1, mt='madeira', t=''); n = max(1, round((yy - y0) / .22)); p.mat('liso', 0x7a5746); [p.quad((x0, y0 + (yy - y0) * i / n - .007, z1 + .004), (x1, y0 + (yy - y0) * i / n - .007, z1 + .004), (x1, y0 + (yy - y0) * i / n + .007, z1 + .004), (x0, y0 + (yy - y0) * i / n + .007, z1 + .004)) for i in range(1, n)]
    faixa_(-.05, m, 3.45, 4.7, 0, 1.0); faixa_(m, L + .05, 3.3, 4.4, 0, 1.45); faixa_(3.6, m, 7.25, 8.05, -.6, .9); faixa_(m, L + .05, 7.15, 8.15, 0, 1.2); fx(p, 0xb9c0c2, m, L, 4.4, 4.46, 0, 1.4, mt='concreto', t='b')
    p.mat('ladrilho', 0xb9b3a8); p.quad((3.6, 4.3, 0), (m, 4.3, 0), (m, 4.3, -1.7), (3.6, 4.3, -1.7))
    for x0, x1, y0, z in ((3.7, m - .05, 4.72, .85), (m + .1, 12.2, 4.46, 1.3), (12.2, L - .1, 4.46, 1.3)): vd(p); dupla(p, (x0, y0, z), (x1, y0, z), (x1, y0 + .75, z), (x0, y0 + .75, z)); tuboes(p, [(x0, y0 + .77, z), (x1, y0 + .77, z)], 0xc9cbca, .022)
    r = np.random.default_rng(4); x = .05 # painel de chapa de madeira recortada
    while x < 3.4: w = float(r.uniform(.22, .42)); y0, yy = float(r.uniform(5.7, 6.0)), float(r.uniform(8.0, 8.4)); fx(p, (0xb58455, 0xc49262, 0xa8764a)[int(r.integers(0, 3))], x, min(x + w, 3.55), y0, yy, .8, .85, mt='madeira'); x += w + .07
    for y in (6.3, 7.7): fx(p, 0x8a6240, 0, 3.6, y, y + .08, .7, .8, mt='madeira')
    fx(p, 0xd8443c, 9.7, 13.9, .2, 2.55, .5, .56, t='t'); fx(p, 0xe8e5e0, 9.0, 9.7, .2, 2.55, .5, .56, t='t'); texto(p, 'BIOVITA', 11.8, 1.5, .55, .56, 0xf0eeea, larg=3.2); texto(p, 'LABORATÓRIO', 11.8, 1.05, .26, .56, 0xf0eeea, larg=2.6)
    fx(p, 0x33452a, 5.0, 6.6, .3, 2.5, .02, .1, mt='borracha', t='t'); [planta(p, 'sebe', x, .2, 2.2) for x in (5.5, 6.1)]; planta(p, 'vasorafis', 7.3, .5, 1.5); fx(p, 0x8d8a83, 4.9, 8.2, -.3, .18, .06, .75, mt='concreto', t='tb')
    laje(p, 0, L, -D, .35, H - .15); solido(p, 0, .5, -.5, .85, -1, y1); [solido(p, 0, .3, z - .15, z + .15, -1, y1) for z in (-5, -10, -D + .2)]; solido(p, a, m, -D, 0, -1, y1); solido(p, m, L, -D, .5, -1, y1); solido(p, 0, L, -D, .4, y1, H); solido(p, 0, L, .4, 1.0, 3.4, 4.6); solido(p, 4.9, 8.2, 0, .75, -1, .18)
def patiobiovita(p): L = p.L; tapete(p, 0, L, -4.4, .1, 'ladrilho', 0xb5afa3, .05); tapete(p, .2, 3.2, -4.4, .1, 'concreto', 0x9d978c, .08); tapete(p, .5, 3.0, -20, -4.4, 'concreto', 0x8f8a80, .05, 4)
def vagaspalmeiras(p): # estacionamento aberto de cimento com palmeirinhas em ilhas de grama
    L = p.L; tapete(p, 0, L, -20, .1, 'concreto', 0xb0a692, .035, 4); p.mat('liso', 0xdcdad2); [p.quad((x - .04, .055, -11.5), (x + .04, .055, -11.5), (x + .04, .055, -6.8), (x - .04, .055, -6.8)) for x in (1.6, 4.1, 6.6, 9.1)]
    for x, z, s in ((1.6, -3.2, .44), (4.6, -3.0, .48), (7.4, -3.4, .46), (9.4, -4.6, .42)): tapete(p, x - .75, x + .75, z - .75, z + .75, 'grama', 0xffffff, .1, 1.5); planta(p, 'palm', x, z, s, 1); planta(p, 'tufo', x + .4, z + .4, 1); planta(p, 'buxinho', x - .35, z + .3, .7)
    tapete(p, .1, 1.7, -2.2, -.5, 'grama', 0xffffff, .1, 1.7); mureta(p, .1, L - .1, 1.8, 0xd9d5ca, z=-19.6); solido(p, 0, L, -19.8, -19.6, -1, 1.8)
def casagaragem(p): # casa térrea clara: telha cinza à esquerda, garagem de telha de barro mais à frente na direita
    L, D = p.L, p.D; c = 0xe6e1d4; cz = 0xa8a7a3; a = 8.7; zg = 1.6; lt = lados([J(q, 1, 1.5, 1.2, n=2, cq=W1) for q in (3, 8, 12)])
    corpo(p, 0, a, -D, 0, 2.95, c, [J(1.0, .9, 2.0, 1.3, n=2, cq=W1), J(4.2, .05, 1.9, 2.2, n=2, cq=W1, ps=0), P_(7.1, 1.0, 2.2, pc=0xe6e4de)], [], lt, lados([J(q, 1, 1.5, 1.2, n=2, cq=W1) for q in (2, 5.5)]))
    duas_aguas(p, 0, a, -D, 0, 2.95, 1.9, .65, 0x9a9994, 'fibro', c, 0, 0xe9e6dc); corpo(p, a, L, -9, zg, 3.1, c, [], lt[:1], [], [J(2, 1, 1.5, 1.2, n=2, cq=W1)])
    with p.em(mv(0, 0, .03)): parede(p, a, L, p.low, 3.1, cz, [dict(t='r', x=a + .5, y=.02, w=4.0, h=2.5, pc=0xeeeeea, passo=.2)], z=zg, mat='casca')
    duas_aguas(p, a, L, -9, zg + .03, 3.1, 1.5, .6, 0xa4664f, 'telha', c, 1, 0xe9e6dc); aba(p, 6.4, a - .02, 0, 1.7, 2.6, 2.92, 0xa4664f); fx(p, 0xe9e6dc, 6.5, 6.7, -.6, 2.5, 1.35, 1.55, mt='reboco', t='b'); fx(p, 0xb9ab98, 6.4, a, -.6, .04, 0, 1.7, mt='ladrilho', t='b'); split(p, 3.4, 2.0, 0)
    solido(p, 0, a, -D, 0, -1, 3.2); solido(p, a, L, -9, zg + .03, -1, 3.4); solido(p, 6.5, 6.7, 1.35, 1.55, -1, 2.6); solido(p, 6.4, a, 0, 1.7, -1, .04)
def cercagaragem(p): # pilares de tijolinho e grade branca, jerivá alta no meio do jardim, dois vasos cinza na entrada
    L = p.L; t = 0xc08f78; w = 0xeeeeea; tapete(p, 0, 8.8, -3.4, -.15, 'grama', 0xffffff, .06); tapete(p, 6.6, 7.9, -3.4, .05, 'ladrilho', 0xb9ab98, .09); tapete(p, 8.9, L, -2.0, .1, 'concreto', 0xaaa498, .06)
    xs = (.2, 3.3, 6.4, 8.1, 9.0)
    for x in xs: p.mat('tijolo', t); p.cx(x - .19, x + .19, -.5, 1.65, -.38, 0, 0, 'b'); p.mat('concreto', 0xcfc4b4); p.cx(x - .23, x + .23, 1.65, 1.72, -.42, .04); solido(p, x - .19, x + .19, -.38, 0, -1, 1.7)
    for a, b in ((.4, 3.1), (3.5, 6.2), (8.3, 8.8)): mureta(p, a, b, .4, t, 'tijolo', z=-.1, passo=3); grade_(p, a, b, .45, 1.5, w, -.18, .12, 'v', 2.8, .018); solido(p, a, b, -.3, -.05, -1, 1.5)
    portao_(p, 6.6, 7.9, 1.5, w, 1, -.18, .12); solido(p, 6.6, 7.9, -.25, -.1, -1, 1.5); planta(p, 'jeriva', 4.8, -1.9, 1.05, 1); planta(p, 'vasocapim', 6.3, -2.6, 1.3); planta(p, 'vasocapim', 8.2, -2.6, 1.3); canteiro(p, .6, 6, -1.4, -.7, 6, 23, 0); planta(p, 'arb', 1.4, -2.2, .8, 1); planta(p, 'buxinho', 3.4, -2.6, 1.4)
def azul(p): # prédio branco de esquina com pastilha azul: friso ondulado sobre as lojas, quatro sacadas por andar, platibanda alta de cantos chanfrados
    L, D = p.L, p.D; b = 0xe7e7ea; az = 0x5f80c6; k = 0x3b3e42; y1, fh = 4.0, 2.95; H = y1 + 2 * fh; q4 = (.35, 4.15, 8.35, 12.15); w = 2.9
    corpo(p, 0, L, -D, 0, y1, b, [V_(.6, .05, 3.6, 2.6, n=3, cq=0xc9cbca, ramo=2), V_(4.8, .05, 3.9, 2.6, n=3, cq=k, ramo=2), V_(9.4, .05, 1.5, 2.5, n=1, cq=k, ramo=1), P_(13.9, .9, 2.2, pc=0x3b3f45)], [], lados([J(3, 1.8, 1.5, .7, n=2, cq=W1), J(8, 1.8, 1.5, .7, n=2, cq=W1)]), [P_(3), J(7, 1, 1.5, 1.2, n=2)])
    p.mat('liso', 0xd5d7d4); [p.cx(.7 + i * 1.18, 1.75 + i * 1.18, .3, 2.45, -.29 + .02, -.25, 0, 't') for i in range(3)]; p.mat('liso', k); [p.cx(x - .012, x + .012, .1, 2.5, -.03, 0, 0, 'b') for x in np.arange(9.5, 10.9, .14)] # painéis claros da vitrine e grade da porta
    C = [(x, 3.42 + .2 * math.sin(x * 2 * math.pi / 3.85)) for x in np.linspace(0, L, 29)]; p.mat('pastilha', az); chapa(p, [*C, (L, 4.12), (0, 4.12)], 0, .28)
    fx(p, 0x17181a, 11.4, 13.5, 1.25, 2.5, 0, .05, t='t'); texto(p, 'TORRES & NUNES', 12.45, 2.0, .2, .05, 0xc9a860, larg=1.7); texto(p, 'ADVOCACIA', 12.45, 1.6, .15, .05, 0xe4e2dc, larg=1.1)
    with p.em(mv(0, y1, 0)):
        ny = (0, fh); parede(p, 0, L, 0, 2 * fh, b, [v for y in ny for v in [J(x + .35, y + .1, 1.9, 2.15, n=2, cq=k, ps=0) for x in q4] + [J(x, y + 1.35, .5, .6, n=1, cq=0xdadcdc) for x in (3.45, 7.45, 11.45)]], base=0)
        tres(p, 0, L, -D, 0, 0, 2 * fh, b, [], [J(q, y + 1.0, 1.5, 1.2, n=2, cq=W1) for y in ny for q in (4.5, 9.5)], [J(q, y + 1, 1.5, 1.2, n=2, cq=W1) for y in ny for q in (2, 6.5, 11)])
        def sac(): # sacada: laje, faixa de pastilha azul, vidro e corrimão
            p.mat('reboco', b); p.cx(0, w, -.15, .03, 0, 1.25, 0, 't'); p.mat('pastilha', az); p.cx(-.03, w + .03, -.2, .5, 1.15, 1.28); [p.cx(x, x + .1, -.2, .5, 0, 1.15, 0, 'tf') for x in (-.03, w - .07)]; vd(p); G = [(0, .05), (0, 1.22), (w, 1.22), (w, .05)]
            for (a, z0), (c, z1) in zip(G, G[1:]): dupla(p, (a, .5, z0), (c, .5, z1), (c, .98, z1), (a, .98, z0))
            p.mat('alu', 0xd0d3d4); p.tubo([(a, 1.02, z) for a, z in G], .028, 5); [p.tubo([(x, .5, 1.22), (x, 1.02, 1.22)], .018, 4) for x in (0, w / 2, w)]
        for y in ny: [p.peca(('sac',), x, y, 0, sac) for x in q4]; [split(p, x + 2.55, y + .1, .1) for x in q4[::2]]
        h = 2 * fh; p.mat('pastilha', az); chapa(p, [(-.12, h - .3), (L + .12, h - .3), (L + .12, h + .9), (L - .7, h + 1.7), (.7, h + 1.7), (-.12, h + .9)], -.25, .14)
        for q in 'de':
            with p.lado(q): u, v = (D - 2.6, D + .1) if q == 'e' else (-.1, 2.6); p.mat('pastilha', az); chapa(p, [(u, h - .3), (v, h - .3), (v, h + 1.2), (u, h + 1.2)], -.2, .12); u, v = (0, 2.4) if q == 'e' else (D - 2.4, D); p.mat('pastilha', az); chapa(p, [(u, h - .3), (v, h - .3), (v, h + 1.1), (u, h + 1.1)], -.2, .12); p.mat('reboco', b); chapa(p, [(2.4, h), (D - 2.4, h), (D - 2.4, h + 1.0), (2.4, h + 1.0)], -.18, 0)
        with p.lado('f'): p.mat('reboco', b); chapa(p, [(0, h), (L, h), (L, h + 1), (0, h + 1)], -.18, 0)
        laje(p, 0, L, -D, 0, h + .02)
        with p.em(mv(0, h, 0)): corpo(p, 2.2, L - .6, -11.6, -3.4, 1.7, 0xe2e1dd, [J(2, .5, 1.5, 1.0, n=2), J(7, .5, 1.5, 1.0, n=2)], [], [], [J(2, .5, 1.5, 1.0, n=2)], y0=0); duas_aguas(p, 2.2, L - .6, -11.6, -3.4, 1.7, 1.25, .5, 0x8f827a, 'telha', 0xe2e1dd, 0, 0x2f3033) # corpo do terraço (captura 169)
    solido(p, 0, L, -D, 0, -1, H + 1); [solido(p, x, x + w, 0, 1.28, y1 + y - .2, y1 + y + 1) for x in q4 for y in (0, fh)]
def calcadaazul(p): # calçada elevada com rampa e corrimão, mureta dos medidores
    L = p.L; h = .3; z0 = -3.35; p.mat('ladrilho', 0xaaa59a)
    n = 5
    for i in range(n): a, b = L * i / n, L * (i + 1) / n; p.cx(a, b, -.5, h, z0, -1.5, 0, 'bt' + ('' if i == 0 else 'e') + ('' if i == n - 1 else 'd'))
    solido(p, 0, L, z0, -1.5, -1, h); tapete(p, 0, L, -1.5, .1, 'ladrilho', 0xaaa59a, .05); p.mat('concreto', 0xb7b2a6)
    for x in (5.4, 12.2): p.quad((x, .06, -.35), (x + 1.4, .06, -.35), (x + 1.4, h + .005, -1.5), (x, h + .005, -1.5)); p.mat('concreto', 0x9d988d); p._p([(x, .0, -1.5), (x, .0, -.35), (x, h, -1.5)], [(-1, 0, 0)] * 3, [(0, 0), (1, 0), (0, 1)], [(0, 1, 2)]); p._p([(x + 1.4, .0, -1.5), (x + 1.4, .0, -.35), (x + 1.4, h, -1.5)], [(1, 0, 0)] * 3, [(0, 0), (1, 0), (0, 1)], [(0, 2, 1)]); p.mat('concreto', 0xb7b2a6); [solido(p, x, x + 1.4, -1.5, -1.5 + 1.15 * f, -1, h * (1 - f)) for f in (.35, .7)]
    for y in (.95, .6): tuboes(p, [(5.3, y - .2, -.4), (5.3, y + h - .1, -1.6), (5.3, y + h - .1, -3.1)], 0xc9cbca, .025)
    [tuboes(p, [(5.3, 0, z), (5.3, .75 + (h if z < -1 else 0) + .1, z)], 0xc9cbca, .022) for z in (-.45, -1.7, -3.0)]; solido(p, 5.25, 5.35, -3.1, -.4, -1, 1.1)
    fx(p, 0xe4e3df, 14.2, 15.3, -.4, 1.5, -1.3, -.95, mt='reboco', t='b'); medidor(p, 14.35, .6, -.95, 2); solido(p, 14.2, 15.3, -1.3, -.85, -1, 1.5)
# ---------- lado norte ----------
def hastes(p, x0, x1, z0, z1, n, sem=1, s=(.8, 1.3)): # touceiras de haste seca com semente na ponta
    r = np.random.default_rng(sem)
    def f():
        q = np.random.default_rng(3)
        for i in range(9): x, z = q.uniform(-.35, .35, 2); h = float(q.uniform(.9, 1.7)); a, b = q.uniform(-.25, .25, 2); p.mat('liso', (0xb39a68, 0x9d8656, 0xc2ab7a)[i % 3]); c, d = (.012, 0) if i % 2 else (0, .012); P = [(x - c, -.05, z - d), (x + c, -.05, z + d), (x + a + c, h, z + b + d), (x + a - c, h, z + b - d)]; dupla(p, *P, n=(0, .8, .6)); m = 3.2; P = [(x + a * .85 - c * m, h * .85, z + b * .85 - d * m), (x + a * .85 + c * m, h * .85, z + b * .85 + d * m), (x + a * 1.1 + c, h * 1.12, z + b * 1.1 + d), (x + a * 1.1 - c, h * 1.12, z + b * 1.1 - d)]; dupla(p, *P, n=(0, .8, .6))
    for i in range(n): k = float(r.uniform(*s)); M = mv(0, 0, 0, float(r.uniform(0, 6.3))); M[:3, :3] *= k; p.peca(('has',), float(r.uniform(x0, x1)), 0, float(r.uniform(z0, z1)), f, M)
def mato(p, x0, x1, z0, z1, n, sem=1, s=(1.6, 2.6)): r = np.random.default_rng(sem); [planta(p, ('tufo', 'tufo', 'touceira')[i % 3], float(r.uniform(x0, x1)), float(r.uniform(z0, z1)), round(float(r.uniform(*s)) * (.55 if i % 3 == 2 else 1), 2)) for i in range(n)]
def murogradil(p, L): mureta(p, 0, L, .4, 0x77736b, capa=0x86827a); grade_(p, 0, L, .45, 1.4, 0x8d9294, -.07, .15, 'v', 2.4, .009); solido(p, 0, L, -.2, 0, -1, 1.4)
def capinzal(p): # terreno grande vazio: mureta escura com gradil fino cinza, capim alto, haste seca e jerivá
    L = p.L; murogradil(p, L); tapete(p, 0, L, -26, -.2, 'grama', 0xffffff, .03, 4); mato(p, .4, L - .4, -9, -.6, 60, 3); mato(p, .4, L - .4, -25, -9, 34, 5, (2, 3)); hastes(p, .4, L - .4, -14, -.7, 46, 6); planta(p, 'jeriva', 15.6, -2.2, 1.0, 1); planta(p, 'ligustro', 8, -22, .7, 1)
    with p.lado('d', z0=-26): mureta(p, .2, 26, 2.0, 0xcdc9bd, capa=0x9d998f, passo=3)
    solido(p, L - .2, L, -26, 0, -1, 2)
def quinacapim(p): L = p.L; murogradil(p, L); mato(p, .4, L - .3, -5, -.6, 30, 8); hastes(p, .4, L - .3, -7, -.7, 18, 9); planta(p, 'jeriva', 4.6, -2.6, .95, 1); planta(p, 'arb', 2.6, -1.4, .8, 1); planta(p, 'azaleia', 3.4, -1.2, 1.2); dracena(p, 1.7, -1.5)
def fundocapim(p): # resto do terreno até o fundo, onde a aérea antiga mostrava uma casa que já não existe
    L = p.L; tapete(p, 0, L, -20, 0, 'grama', 0xffffff, .03, 4); mato(p, .4, L - .4, -19, -.4, 26, 11, (2, 3)); hastes(p, .4, L - .4, -12, -.4, 16, 12)
def dracena(p, x, z): # dracena vermelha: três hastes com tufo de folhas
    def f():
        for i, (a, b, h) in enumerate(((0, 0, 1.5), (.25, .1, 1.1), (-.2, .15, .8))):
            p.mat('madeira', 0x7a6552); p.tubo([(a * .4, -.1, b), (a, h, b)], .025, 4); p.mat('liso', (0x8a2f3a, 0x9c3a42, 0x7a2a36)[i])
            for k in range(14): t = k * 2.4; e = .3 + .08 * k; c, s = math.cos(t), math.sin(t); r = .5 * math.cos(e); P = [(a - s * .035, h, b - c * .035), (a + s * .035, h, b + c * .035), (a + c * r, h + .5 * math.sin(e), b - s * r)]; [p._p(Q, [(c * .3, .9, -s * .3)] * 3, [(0, 0)] * 3, [T]) for Q, T in ((P, (0, 1, 2)), (P, (0, 2, 1)))]
    p.peca(('dra',), x, 0, z, f)
def torreagua(p): # caixa d'água azul em torre de ferro, no fundo do terreno
    for x in (.2, 1.8):
        for z in (-.2, -1.8): p.mat('zinco', 0x6f7274); p.cx(x - .05, x + .05, -.6, 5.2, z - .05, z + .05, 0, 'b')
    for y in (1.6, 3.4, 5.1): [fx(p, 0x6f7274, *q, mt='zinco') for q in ((.15, 1.85, y, y + .08, -.24, -.16), (.15, 1.85, y, y + .08, -1.84, -1.76), (.16, .24, y, y + .08, -1.8, -.2), (1.76, 1.84, y, y + .08, -1.8, -.2))]
    for a, b in (((.2, 1.6, -.2), (1.8, 3.4, -.2)), ((1.8, 3.4, -.2), (.2, 5.1, -.2)), ((.2, 1.6, -1.8), (.2, 3.4, -.2)), ((1.8, 3.4, -.2), (1.8, 5.1, -1.8))): p.mat('zinco', 0x6f7274); p.tubo([a, b], .02, 4)
    fx(p, 0x8a7a66, 0, 2, 5.18, 5.28, -2, 0, mt='madeira'); caixadagua(p, 1, 5.28, -1, .95, 1.5); solido(p, .1, 1.9, -1.9, -.1, -1, 6.8)
def casafundo(p): # casa térrea branca no fundo do lote: garagem aberta, alpendre de grade trabalhada e janela branca
    L, D = p.L, p.D; c = 0xe2e1dd; w = 0xeeeeea
    corpo(p, 0, L, -D, 0, 2.95, c, [dict(t='o', x=.3, y=.0, w=3.2, h=2.4, d=4.6, fc=0x8f8a82, piso=0x8a857b), dict(t='o', x=3.9, y=.0, w=4.4, h=2.45, d=1.6, fc=c, piso=0xa39a8c, vs=[P_(5.5, .95, 2.15, pc=0xe9e8e4)]), J(9.0, .95, 1.75, 1.25, n=2, cq=W1)], lados([J(2.4, 1, 1.5, 1.2, n=2, cq=W1)]), lados([J(2, 1, 1.5, 1.2, n=2, cq=W1)]), lados([J(q, 1, 1.5, 1.2, n=2, cq=W1) for q in (2, 7)])); duas_aguas(p, 0, L, -D, 0, 2.95, 1.6, .65, 0xb08d78, 'telha', c, 0, 0xe4e0d4)
    grade_(p, 3.95, 5.3, .05, 1.0, w, -.05, .13, 'v', 1.4); grade_(p, 6.7, 8.25, .05, 1.0, w, -.05, .13, 'v', 1.6)
    for x in (4.4, 4.9, 7.1, 7.6): tuboes(p, [(x + .14 * math.cos(t), .62 + .14 * math.sin(t), -.03) for t in np.linspace(0, 2 * math.pi, 9)], w, .012, 3)
    tuboes(p, [(5.35, 0, -.05), (5.35, 2.42, -.05)], w, .04, 6); tuboes(p, [(6.65, 0, -.05), (6.65, 2.42, -.05)], w, .04, 6); tuboes(p, [(5.35 + 1.3 * t, 1.95 + .42 * math.sin(math.pi * t), -.05) for t in np.linspace(0, 1, 9)], w, .02, 4)
    solido(p, 0, .3, -D, 0, -1, 3.2); solido(p, .3, 3.5, -D, -4.6, -1, 3.2); solido(p, 3.5, 3.9, -D, 0, -1, 3.2); solido(p, 3.9, 8.3, -D, -1.6, -1, 3.2); solido(p, 8.3, L, -D, 0, -1, 3.2); solido(p, 3.95, 5.35, -.1, 0, -1, 1); solido(p, 6.65, 8.3, -.1, 0, -1, 1)
def galpaofundo(p): L, D = p.L, p.D; c = 0xc9c5ba; corpo(p, 0, L, -D, 0, 3.2, c, [], lados([J(2, 1.6, 1.4, .8, n=2, cq=W1)]), lados([J(2, 1.6, 1.4, .8, n=2, cq=W1)])); duas_aguas(p, 0, L, -D, 0, 3.2, 1.2, .4, 0xa09f99, 'fibro', c, 0, 0x55443a); solido(p, 0, L, -D, 0, -1, 3.4)
def fundocasa(p): # gramado grande, entrada de brita, mureta escura com tela e muros laterais brancos manchados
    L = p.L; g0, g1 = 5.6, 9.2; tapete(p, .1, L, -17.2, -.15, 'grama', 0xffffff, .04, 4); tapete(p, g0, g1, -17.2, .1, 'concreto', 0xa39d92, .07, 3)
    def tela(w):
        def f():
            p.mat('zinco', 0x868b8c); p.cx(-.025, .025, -.2, 1.5, -.1, -.05, 0, 'b')
            for y in np.arange(.5, 1.5, .16): p.quad((0, y - .005, -.075), (w, y - .005, -.075), (w, y + .005, -.075), (0, y + .005, -.075)); p.quad((w, y - .005, -.075), (0, y - .005, -.075), (0, y + .005, -.075), (w, y + .005, -.075))
            for x in np.arange(.16, w, .16): p.quad((x - .004, .45, -.075), (x + .004, .45, -.075), (x + .004, 1.46, -.075), (x - .004, 1.46, -.075)); p.quad((x + .004, .45, -.075), (x - .004, .45, -.075), (x - .004, 1.46, -.075), (x + .004, 1.46, -.075))
            p.cx(0, w, 1.45, 1.49, -.095, -.055)
        return f
    for a, b in ((.2, g0), (g1, L - .1)):
        mureta(p, a, b, .4, 0x6f6b64, capa=0x7d7971); n = round((b - a) / 2.5); [p.peca(('tel', round((b - a) / n, 3)), a + (b - a) * i / n, 0, 0, tela((b - a) / n)) for i in range(n)]; fx(p, 0x868b8c, b - .05, b, -.2, 1.5, -.1, -.05, mt='zinco', t='b'); solido(p, a, b, -.2, 0, -1, 1.5)
    for q, m in (('e', 1), ('d', 0)):
        with p.lado(q, z0=-23): mureta(p, .1, 22.8, 2.0, 0xd3d0c8, capa=0x8f8b82, passo=3.2, z=0)
    solido(p, 0, .2, -23, 0, -1, 2); solido(p, L - .2, L, -23, 0, -1, 2); planta(p, 'platano', 4.2, -3.2, .5, 1); planta(p, 'tuia', L - 3.4, -17.0, .8, 1); planta(p, 'tuia', L - 1.8, -17.6, .72, 1); planta(p, 'hortensia', 10.6, -15.6, 1.2); planta(p, 'azaleia', 13.4, -16.2, 1.1); canteiro(p, 10, L - 1, -1.3, -.6, 6, 31, 0)
def lixeira(p): # lixeira de madeira na calçada
    fx(p, 0x7d5c42, .05, .12, -.3, 1.0, -.45, -.38, mt='madeira', t='b'); fx(p, 0x7d5c42, 1.0, 1.07, -.3, 1.0, -.45, -.38, mt='madeira', t='b'); [fx(p, 0x8f6b4c, 0, 1.12, .7 + i * .16, .82 + i * .16, z, z + .03, mt='madeira') for i in range(3) for z in (-.68, -.18)]; fx(p, 0x8f6b4c, 0, 1.12, .66, .7, -.68, -.15, mt='madeira'); solido(p, 0, 1.12, -.68, -.15, -1, 1.2)
def matinha(p): # resto do lote arborizado ao lado da casa de empena (aérea)
    L = p.L; mureta(p, 0, L, .4, 0x9a9488); solido(p, 0, L, -.2, 0, -1, .5); tapete(p, 0, L, -22, -.2, 'grama', 0xffffff, .03, 4); [planta(p, 'azaleia' if i % 2 else 'buxinho', .5 + i * .8, -.8, 1.1) for i in range(5)]; [planta(p, t, x, z, s, 1) for t, x, z, s in (('mata2', 2.6, -7, .8), ('ligustro', 3.6, -3.6, .85), ('bana', 1.4, -11, .9), ('mata2', 2.8, -17, .8))]
def chamine(p): # casa branca de empena larga virada para a rua e telha escura, com a caixa de tijolo no alto (ficha e captura 169)
    L, D = p.L, p.D; c = 0xe5e3dd; corpo(p, 0, L, -D, 0, 3.1, c, [dict(t='l', x=.9, y=.9, w=1.9, h=1.3, cq=0x6d4a34), dict(t='o', x=3.6, y=.02, w=4.6, h=2.45, d=1.6, fc=c, piso=0x9c6a52, vs=[P_(4.3, 1.0, pc=0x6b452e), J(6.0, .9, 1.6, 1.2, n=2, cq=0x6d4a34)]), dict(t='l', x=9.6, y=.9, w=1.9, h=1.3, cq=0x6d4a34)], [J(2.5, .95, 1.5, 1.2, n=2), J(7.4, .95, 1.5, 1.2, n=2)], [J(2.5, .95, 1.5, 1.2, n=2), J(7.4, .95, 1.5, 1.2, n=2)], [J(3, .95, 1.5, 1.2, n=2), P_(7)])
    duas_aguas(p, 0, L, -D, 0, 3.1, 2.1, .8, 0x6f5a50, 'telha', c, 1, 0x4a372b); x0, x1, z0, z1 = L / 2 - 1.5, L / 2 + 1.5, -D / 2 - 1.5, -D / 2 + 1.0; tijolinho(p, x0, x1, 4.2, 6.55, z0, z1, 0x9c6646, 'b'); p.mat('concreto', 0x4c4640); p.cx(x0 - .12, x1 + .12, 6.55, 6.7, z0 - .12, z1 + .12, 0, ''); solido(p, 0, L, -D, 0, -1, 3.4)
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
def matagal(p): # terreno vazio: capim, haste seca e touceira de cana encostada na divisa direita; muro branco à esquerda, de bloco escuro à direita
    L = p.L; tapete(p, 0, L, -15.8, -.05, 'grama', 0xffffff, .03, 3); tapete(p, L * .3, L * .62, -5, .0, 'concreto', 0x94694c, .045, 2); milho(p, L - 3.6, L - .5, -8, -1.4, 18, 4, (1.15, 1.5)); mato(p, .5, L - 3.6, -14, -.7, 46, 21, (1.3, 2.3)); hastes(p, .5, L - 3.4, -13, -.6, 40, 22)
    with p.lado('e', z0=-16): mureta(p, 0, 15.6, 1.9, 0xdad7cf, capa=0x9d998f, passo=3.2)
    with p.lado('d', z0=-16): mureta(p, .4, 16, 1.9, 0x7f7b74, 'concreto', capa=0x6f6b64, passo=3.2)
    solido(p, 0, .2, -16, 0, -1, 1.9); solido(p, L - .2, L, -16, -.4, -1, 1.9); planta(p, 'bana', 2.2, -12.6, .8, 1)
def verde(p): # casa verde-clara de esquina, 0,8 m acima da rua: faixas verde-escuras, duas janelas brancas quadriculadas e a varanda recuada
    L, D = p.L, p.D; c = 0xb6cda2; f = 0x5f7a4e; y = .8; p.mat('reboco', f); p.cx(-.04, L + .04, -1.8, y, -D - .04, .04, 0, 'b'); w = W1; quad = lambda x: dict(t='i', x=x, y=.95, w=2.1, h=1.3, n=4, mh=2, mv=0, cq=w)
    with p.em(mv(0, y, 0)):
        corpo(p, 0, L, -D, 0, 3.0, c, [quad(.95), quad(4.2), dict(t='o', x=7.2, y=.0, w=L - 7.5, h=2.5, d=2.4, fc=c, piso=0xb9a894, vs=[P_(8.0, 1.0, 2.2, pc=0xe9e8e4), J(9.6, .9, 1.5, 1.2, n=2, cq=w)])], [J(3.4, 1, 1.5, 1.2, n=2, cq=w), J(8, 1, 1.5, 1.2, n=2, cq=w)], [J(2.0, 1.3, .75, .95, n=1, cq=0x3a3f42), J(5.4, .95, .9, 1.4, n=1, cq=w), J(9.4, 1.3, .75, .95, n=1, cq=0x3a3f42)], [P_(3), J(7, 1, 1.5, 1.2, n=2, cq=w)], y0=0)
        p.mat('vidro', 0xffffff, 33.5, 1, 1); p.quad((8.25, .9, -2.33), (8.75, .9, -2.33), (8.75, 1.95, -2.33), (8.25, 1.95, -2.33)); quatro_aguas(p, 0, L, -D, 0, 3.05, 1.8, .65, 0x7d5849, forro=0xe6e2d8, calhas=0)
        for q, u in (('a', L), ('d', D), ('e', D)):
            with p.lado(q): fx(p, f, -.02, u + .02, 2.62, 2.86, 0, .03, mt='reboco', t='t'); [fx(p, f, *v, 0, 2.62, 0, .035, mt='reboco', t='tb') for v in ((-.02, .28), (u - .28, u + .02))]
        fx(p, f, 6.95, 7.2, 0, 2.62, 0, .035, mt='reboco', t='tb')
        for x in (.95, 4.2): fx(p, f, x - .1, x + 2.2, .78, .88, 0, .06, mt='reboco', t='t')
        grade_(p, 8.95, L - .32, .05, .95, w, -.08, .13)
        with p.lado('e'): split(p, 3.7, 1.75, 0, 1, 1); split(p, 8.2, 1.75, 0, 1, 1)
        p.mat('concreto', 0xb5ab9b); [p.cx(7.3, 8.8, -1.6, -.02 - i * .2, .0, .32 + i * .3, 0, 'bt') for i in range(4)]
    [solido(p, 7.3, 8.8, i * .3 + .02, .32 + i * .3, -1, y - .02 - i * .2) for i in range(4)]; solido(p, 0, 7.2, -D, 0, -1, 4); solido(p, 7.2, L, -D, -2.4, -1, 4); solido(p, L - .3, L, -2.4, 0, -1, 4); solido(p, 7.2, L, -2.5, 0, -1, y); solido(p, 8.95, L - .3, -.1, 0, y, y + .95)
def muroverde(p): # muro de blocos claros com rejunte verde, pilares verdes e grade branca com a curva verde; palmeiras altas na esquina
    L = p.L; h = 1.1; c = 0xdadccb; f = 0x5f7a4e; w = 0xeeeeea; g0, g1 = 7.2, 8.6
    def pano(a, b):
        mureta(p, a, b, h, c, capa=0xc9ccba); n = max(1, round((b - a) / 2.2)); W = (b - a) / n
        def j(): # rejunte verde
            p.mat('liso', 0x7f9a6c); [p.quad((0, y - .012, .006), (W, y - .012, .006), (W, y + .012, .006), (0, y + .012, .006)) for y in (.22, .44, .66, .88)]
            for r in range(5): [p.quad((x - .012, r * .22, .006), (x + .012, r * .22, .006), (x + .012, r * .22 + .22, .006), (x - .012, r * .22 + .22, .006)) for x in np.arange(.22 * (r % 2) + .2, W, .44)]
        for i in range(n): p.peca(('rej', round(W, 3)), a + i * W, 0, 0, j)
        grade_(p, a, b, h + .08, h + 1.15, w, -.07, .12, 'v', W, .016)
        for i in range(n): u, v = a + i * W, a + (i + 1) * W; tuboes(p, [(u + (v - u) * t, h + .35 + .55 * math.sin(math.pi * t), -.04) for t in np.linspace(0, 1, 9)], f, .025, 5); pil(u)
        pil(b); solido(p, a, b, -.2, .02, -1, 2.2)
    def pil(x): p.mat('reboco', f); p.cx(x - .15, x + .15, -.5, h + 1.25, -.26, .05, 0, 'b'); p.mat('concreto', 0xd3d5c6); p.cx(x - .2, x + .2, h + 1.25, h + 1.33, -.31, .1)
    pano(.15, g0 - .15); pano(g1 + .15, L - .2); portao_(p, g0 + .05, g1 - .05, h + 1.05, w, 1, -.07, .12); solido(p, g0, g1, -.12, 0, -1, 2.1)
    with p.lado('d', z0=-15):
        mureta(p, .1, 15, h, c, capa=0xc9ccba); grade_(p, .1, 15, h + .08, h + 1.15, w, -.07, .13, 'v', 2.5, .016)
        for x in (5, 10, 15): pil(x)
    solido(p, L - .2, L, -15, 0, -1, 2.2); tapete(p, .1, L - .2, -5.0, -.16, 'grama', 0xffffff, .06); tapete(p, L - 4, L - .2, -15, -5, 'grama', 0xffffff, .05, 4); tapete(p, g0 + .1, g1 - .1, -5, .0, 'ladrilho', 0xb5ab9b, .09)
    for t, x, z, s in (('palm', 2.6, -2.3, .5), ('palm', 5.6, -2.3, .5), ('jeriva', 14.6, -2.2, 1.05), ('jeriva', 15.4, -3.4, 1.1), ('jeriva', 14.0, -3.6, .98), ('jeriva', 15.2, -1.4, 1.0), ('jeriva', 14.4, -4.8, 1.08), ('tuia', 11.8, -2.4, .62)): planta(p, t, x, z, s, 1)
    canteiro(p, .6, 6.6, -1.3, -.7, 6, 19, 0); planta(p, 'buxinho', 10.2, -1.2, 1.3)
P = R.poe
torto('canteiro', 'd', 14, 101, 2.6, 1.35, 1, canteiro_av, cola=1)
P('varandas', 'd', 14.6, 33.3, 15.2, 13, varandas); P('frente varandas', 'd', 8.6, 33.7, 9.75, 17, frentevarandas, cola=1); P('biovita', 'd', 34.0, 50.5, 13.9, 15, biovita); P('patio biovita', 'd', 33.8, 50.6, 9.75, 4, patiobiovita, cola=1); P('vagas palmeiras', 'd', 50.7, 60.9, 9.75, 20, vagaspalmeiras, cola=1)
P('casa pedra', 'd', 66.6, 80.2, 13.9, 13, casapedra); P('jardim pedra', 'd', 61.2, 81.2, 9.75, 24, jardimpedra, cola=1)
P('casa garagem', 'd', 82.0, 95.7, 13.4, 14, casagaragem); P('cerca garagem', 'd', 81.7, 95.9, 9.75, 4, cercagaragem, cola=1); P('azul', 'd', 96.2, 111.6, 13.1, 14, azul); P('calcada azul', 'd', 96.1, 111.6, 9.75, 4, calcadaazul, cola=1)
torto('quina capim', 'e', 1.2, 11.2, 13.9, 5.9, 5, quinacapim, cola=1); P('capinzal', 'e', 11.4, 30.0, 5.4, 26, capinzal, cola=1); P('fundo capim', 'e', 0.5, 11.2, 14.4, 20, fundocapim, cola=1); P('torre agua', 'e', 24.0, 26.0, 40.0, 2, torreagua)
P('fundo casa', 'e', 30.2, 52.0, 5.35, 23, fundocasa, cola=1); P('casa fundo', 'e', 35.7, 47.4, 22.6, 7, casafundo); P('galpao fundo', 'e', 34.0, 48.4, 30.2, 4, galpaofundo); P('lixeira', 'e', 31.0, 32.2, 4.75, .7, lixeira, cola=1); P('matinha', 'e', 52.4, 57.2, 6.05, 20, matinha, cola=1)
P('chamine', 'e', 64.0, 77.0, 11.2, 11, chamine); P('cerca chamine', 'e', 57.6, 81.6, 6.3, 18, cercachamine, cola=1); P('casinha fundos', 'e', 64.4, 76.0, 24.4, 5, casinhafundos)
P('matagal', 'e', 81.8, 94.4, 6.75, 16, matagal, cola=1); P('verde', 'e', 95.6, 107.4, 12.2, 11.5, verde); P('muro verde', 'e', 94.8, 111.4, 7.2, 15, muroverde, cola=1)
torto('calcada norte', 'e', 26, 57, 3.05, 3.6, 2, lambda p: tapete(p, 0, p.L, -2.15, -.05, 'concreto', 0xa39d92, .183, 3), cola=1)
OBRAS = R.obras
