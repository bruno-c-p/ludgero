from bairro import *
from dest5_pecas import *
def festas(p, l, c): # loja de festas: vitrine no meio e duas paredes curvas de ripas que abrem para a rua; o nome foi lido com pouca nitidez
    W, D = c['w'], c['d']; H = 3.5; m = 0x7a563c; caixa(p, (0, W, -D, 0, H), 0x8f7a66, dict(a=[dict(k='W', x=3.3, y=.02, w=W - 6.6, h=2.6, c=0x2c2f31)]), suj=.6); plat(p, 0, W, -D, 0, H, .5, 0x8f7a66, forro=0); solido(p, 0, W, -D, 0, -1, H + .1)
    p.mat('ladrilho', 0xd2ccc0); p.cx(.4, W - .4, -.9, .0, 0, 1.7, 0, 'tb')
    for s in (0, 1): # um quarto de elipse de cada lado
        X = [(3.2 * math.sin(t), 1.9 * math.cos(t)) for t in np.linspace(0, math.pi / 2, 9)]; X = X if not s else [(W - x, z) for x, z in X[::-1]]; U = np.concatenate([[0], np.cumsum([math.dist(a, b) for a, b in zip(X, X[1:])])])
        p.mat('madeira', 0x4d3526); p.fita(np.array([[(x, y, z) for y in (p.low, H + .55)] for x, z in X]), U, [0, H]); p.fita(np.array([[(x, H + .55, z), (x, H + .55, 0)] for x, z in X]), U, [0, 1.5])
        for i in range(24): # ripas em pé
            u = U[-1] * (i + .5) / 24; x, z = np.interp(u, U, [q[0] for q in X]), np.interp(u, U, [q[1] for q in X]); x2, z2 = np.interp(u + .02, U, [q[0] for q in X]), np.interp(u + .02, U, [q[1] for q in X]); a = round(math.atan2(-(z2 - z), x2 - x), 3) if u + .02 < U[-1] else 0
            with p.em(mv(x, 0, z, a)): p.mat('madeira', m if i % 3 else 0x8a6548); p.cx(-.055, .055, -.3, H + .6, 0, .05, 0, 'tb')
        q = (0, 1.7) if not s else (W - 1.7, W); solido(p, *q, 0, 1.7, -1, H + .5); q = (1.7, 3.1) if not s else (W - 3.1, W - 1.7); solido(p, *q, 0, .9, -1, H + .5)
    p.mat('madeira', m); p.cx(3.2, W - 3.2, 2.75, H + .55, 0, .14, 0, 't'); x = W / 2; a = np.linspace(0, 2 * math.pi, 25)[:-1]; P = [(x + 1.75 * math.cos(t), 3.38 + .56 * math.sin(t), .19) for t in a]; p.mat('liso', 0x2a2226); p._p(P, [(0, 0, 1)] * 24, [(q[0], q[1]) for q in P], [(0, i, i + 1) for i in range(1, 23)]); nome(p, 'Dary Festas', x, 3.22, .42, .2, 0xf0eee6, 2.3)
    for dx, dy, k in ((-1.45, 3.42, 0xd05a7a), (-1.32, 3.6, 0xe0b53a), (1.4, 3.45, 0x4a86c0), (1.28, 3.62, 0x5aa562)): p.mat('liso', k); p.disco(x + dx, dy, .2, .1, 10)
B = Bairro(__name__, ficha='jaco_henrique_buss', lim=(286, 438), semente=247, especiais={'e20': festas})
TIRA, OBRAS = B.faz()
