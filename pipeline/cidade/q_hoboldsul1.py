# Rua Henrique Hobold, trecho sul: da Lino Philippi até s 205, pela ficha henrique_hobold_sul.json (Street View de junho de 2025) e a aérea do Estado. Casinhas de madeira de um lado, beira do rio do outro.
# s corre pelo eixo da ficha. No lote, x = s1 - s (da esquerda de quem olha), z = 0 na cerca, negativo para o fundo.
from q_hobold import *
from q_hobold import _telha
A1, B1, C1 = np.array([-19, 229.]), np.array([90, 328.5]), np.array([160, 397.]); S1, S2 = 12.38, 159.97
R2 = Rua(A1 - nz(B1 - A1) * S1, B1); R3 = Rua(B1 - nz(C1 - B1) * S2, C1); O0 = 4.9; OBRAS = R2.obras; R3.obras = OBRAS
TIRA = [[-37.3, 247.8], [-45.9, 256.8], [100.3, 381.5], [106.7, 374.2], [-28.9, 234.5], [-24.7, 246.0], [-26.8, 259.0], [-29.2, 267.2], [-22.6, 275.8], [-1.2, 296.1], [-11.3, 291.9], [-14.3, 283.7], [-15.7, 270.8], [.8, 267.6], [-.2, 283.2], [16.3, 280.3], [9.9, 273.4], [11.2, 307.4], [17.1, 297.3], [38.4, 299.2], [-6.1, 258.6], [-17.0, 249.7], [78.2, 365.1], [83.6, 370.4], [91.3, 362.1], [85.8, 357.2], [96.2, 347.1], [101.3, 351.9], [80.2, 330.8], [63.1, 318.6], [71.2, 325.2], [54.5, 347.4], [58.3, 340.3], [64.0, 334.9], [49.5, 333.1], [32.0, 323.6], [40.3, 330.2], [50.5, 313.7], [27.8, 308.6], [21.4, 317.0], [67.4, 364.8], [108.6, 360.7], [103.1, 367.2], [98.3, 371.6], [92.5, 376.1], [114.2, 368.6]]
W_ = 0xe4e2dc; CZ = 0xb1aca2; MD = 0x6b4a34; EB = 0x4a3a30
def frente(nome, s0, s1, fn, D=16): (R2 if s1 < 160 else R3).poe('f ' + nome, 'd', s0, s1, O0, D, fn, cola=1)
def casa(nome, s0, s1, o, D, fn, **k): (R2 if s1 < 160 else R3).poe(nome, 'd', s0, s1, o, D, fn, **k)
# ---------- peças ----------
def meia(p, xa, ya, xb, yb, z0, z1, c, mt='telha', b=0x8a8378, bd=.13): # pano de uma água: alto em xa, beiral em xb
    a, b_, c_, d = ((xb, yb, z1), (xb, yb, z0), (xa, ya, z0), (xa, ya, z1)) if xb > xa else ((xb, yb, z0), (xb, yb, z1), (xa, ya, z1), (xa, ya, z0)); telha(p, a, b_, c_, d, c, mt); p.mat('madeira', b); q = [(v[0], v[1] - .08, v[2]) for v in (a, b_, c_, d)]; p.quad(*q[::-1])
    l, r = sorted(((xa, ya), (xb, yb))); 
    for z, s in ((z1 + .012, 1), (z0 - .012, 0)): Q = [(l[0], l[1] - bd, z), (r[0], r[1] - bd, z), (r[0], r[1] + .02, z), (l[0], l[1] + .02, z)]; p.quad(*(Q if s else Q[::-1]))
def forro(p, x0, x1, z0, z1, y, c=0xd8d4c8): p.mat('madeira', c); p.quad((x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1))
def base(p, x0, x1, z0, z1, y, c=CZ): p.mat('concreto', c); p.cx(x0, x1, -1.6, y, z0, z1, 0, 'b')
def sulcoh(p, x0, x1, y0, y1, c, vs=(), z=0, passo=.2): # junta das tábuas deitadas
    p.mat(TB, esc(c, .68))
    for y in np.arange(y0 + passo, y1 - .03, passo):
        x = x0
        for v in sorted((v for v in vs if v['y'] - .02 < y < v['y'] + v['h'] + .02), key=lambda v: v['x']) + [dict(x=x1, w=0)]:
            if v['x'] - x > .05: p.quad((x, y - .01, z + .006), (v['x'], y - .01, z + .006), (v['x'], y + .01, z + .006), (x, y + .01, z + .006))
            x = v['x'] + v['w']
def lanca(p, x0, x1, y0, y1, c, z=-.07, passo=.15): # gradil de lanças (de q_auling.py)
    n = max(1, round((x1 - x0) / 1.2)); w = (x1 - x0) / n
    def f(): p.mat('liso', c); [p.cx(0, w, q - .018, q + .018, -.012, .012, 0, 'ed') for q in (y0 + .1, y1 - .16)]; [(p.tubo([(q, y0, 0), (q, y1 - .02, 0), (q, y1 + .09, 0)], [.011, .011, .001], 3), p.cx(q - .024, q + .024, y1 - .035, y1 - .005, -.012, .012, 0, 'tb')) for q in np.linspace(0, w, max(2, round(w / passo)) + 1)[:-1] + w / max(2, round(w / passo)) / 2]
    for i in range(n): p.peca(('lan', round(w, 2), y0, y1, c), x0 + i * w, 0, z, f); p.mat('liso', c); i % 2 or p.cx(x0 + i * w - .03, x0 + i * w + .03, y0 - .3, y1 + .06, z - .03, z + .03, 0, 'b')
    p.mat('liso', c); p.cx(x1 - .03, x1 + .03, y0 - .3, y1 + .06, z - .03, z + .03, 0, 'b')
def gradil(p, x0, x1, h, c, bs=.3, cb=CZ, mt='casca'): mureta(p, x0, x1, bs, cb, mt, e=.15, passo=2.5); lanca(p, x0, x1, bs + .04, h, c); solido(p, x0, x1, -.16, .02, -1, h)
def pilar(p, x, h, c, w=.34, mt='reboco', z=-.07): p.mat(mt, c); p.cx(x - w / 2, x + w / 2, -.5, h, z - w / 2, z + w / 2, 0, 'b'); p.mat('concreto', 0xb8b3a8); p.cx(x - w / 2 - .03, x + w / 2 + .03, h, h + .05, z - w / 2 - .03, z + w / 2 + .03, 0, 'b'); solido(p, x - w / 2, x + w / 2, z - w / 2, z + w / 2, -1, h)
def muro(p, x0, x1, h, c, mt='casca', capa=None, e=.15): mureta(p, x0, x1, h, c, mt, e=e, capa=capa, passo=2.5); solido(p, x0, x1, -e, .02, -1, h)
def divisa(p, x, z1, h=1.5, c=0xb5afa4, mt='casca', z0=-.2): # muro da divisa, da cerca para o fundo
    with p.em(mv(x, 0, z0, math.pi / 2)): mureta(p, 0, z1, h, c, mt, e=.14, passo=3)
    solido(p, x - .16, x + .02, z0 - z1, z0, -1, h)
def arrimo(p, x0, x1, h, c=0x968a82): # pedra rosada em fiadas desiguais (de q_teofana2.py)
    n = max(1, round((x1 - x0) / 3.2)); W = (x1 - x0) / n
    def f(v):
        def g():
            r = np.random.default_rng(v + 5); p.mat('concreto', 0x5d5550); p.quad((0, -.3, 0), (W, -.3, 0), (W, h, 0), (0, h, 0)); y = -.24
            while y < h - .05:
                Y = min(h, y + float(r.uniform(.26, .36))); Y = h if h - Y < .14 else Y; X = [0]
                while X[-1] < W: e = X[-1] + float(r.uniform(.5, .95)); X.append(e if W - e > .3 else W)
                for a, b in zip(X, X[1:]): d = float(r.uniform(.03, .08)); m = .025; p.mat('concreto', esc(c, float(r.uniform(.84, 1.14))), float(r.integers(0, 90))); A = [(a + .006, y + .005), (b - .006, y + .005), (b - .006, Y - .005), (a + .006, Y - .005)]; F = [(a + m + float(r.uniform(0, .03)), y + m), (b - m, y + m + float(r.uniform(0, .03))), (b - m - float(r.uniform(0, .03)), Y - m), (a + m, Y - m)]; p.quad(*((u, w, d) for u, w in F)); [p.quad((*A[i], .003), (*A[(i + 1) % 4], .003), (*F[(i + 1) % 4], d), (*F[i], d)) for i in range(4)]
                y = Y
        return g
    for i in range(n): p.peca(('arr', round(W, 2), h, i % 2), x0 + i * W, 0, -.05, f(i % 2))
    p.mat('concreto', c); p.cx(x0, x1, h, h + .04, -.3, .03, 0, 'b'); p.cx(x0, x1, -.4, h, -.3, -.06, 0, 'cb'); solido(p, x0, x1, -.3, .03, -1, h)
def pedras(p, x0, x1, y0, y1, z, sem=3, n=.58, c=(0xa39684, 0xb0a492, 0x92877a, 0xb8ab96, 0x9b8f80)): # pedra irregular de junta funda (de q_tromb.py)
    r = np.random.default_rng(sem); p.mat('concreto', 0x7d7468); p.quad((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)); nx, ny = max(1, round((x1 - x0) / n)), max(1, round((y1 - y0) / (n * .8))); g = np.zeros((nx + 1, ny + 1, 2))
    for i in range(nx + 1):
        for j in range(ny + 1): g[i, j] = (x0 + (x1 - x0) * i / nx + (r.uniform(-.13, .13) if 0 < i < nx else 0), y0 + (y1 - y0) * j / ny + (r.uniform(-.09, .09) if 0 < j < ny else 0))
    for i in range(nx):
        for j in range(ny): q = np.array([g[i, j], g[i + 1, j], g[i + 1, j + 1], g[i, j + 1]]); m = q.mean(0); b = m + (q - m) * .9; d = z + .03; p.mat('granito', c[int(r.integers(0, len(c)))], float(r.integers(0, 90))); p.quad(*((u, v, d) for u, v in b)); [p.quad((*q[k], z + .004), (*q[(k + 1) % 4], z + .004), (*b[(k + 1) % 4], d), (*b[k], d)) for k in range(4)]
def folhas_(p, y, n, r, alto, queda, sem=1, larg=.17, c=(0x3d5a2e, 0x4a6a36, 0x33502a)): # coroa de folhas em arco (de q_teofana2.py)
    g = np.random.default_rng(sem)
    for i in range(n):
        a = i * 2.4 + float(g.uniform(-.2, .2)); k = float(g.uniform(.75, 1.08)); e = float(g.uniform(.5, 1.25)); C, S = math.cos(a), math.sin(a); p.mat('grama', c[i % 3]); A = []
        for t, w in ((0, .25), (.35, 1), (.7, .85), (1, .08)): d = r * k * t; h = y + alto * k * e * math.sin(t * 1.9) / .95 - queda * t * t; w *= larg / 2; A.append([(C * d - S * w, h, S * d + C * w), (C * d + S * w, h - w * .3, S * d - C * w)])
        p.fita(np.array(A), [0, .3, .6, 1], [0, .2]); p.fita(np.array(A) - [0, .015, 0], [0, .3, .6, 1], [0, .2], inv=1)
def cica(p, x, z, k=1.): p.peca(('cica',), x, 0, z, lambda: (p.mat('madeira', 0x5d4a38), p.tubo([(0, -.1, 0), (0, .4, 0)], .15, 6, 0, 1), folhas_(p, .38, 17, 1.2, .8, .55)), mv(0, 0, 0, x * 3) @ np.diag([k, k, k, 1.]))
def drac(p, x, z, k=1., c=0x5d7a40): p.peca(('drac', c), x, 0, z, lambda: (p.mat('madeira', 0x7d705e), p.tubo([(0, -.2, 0), (.04, 1.0, 0)], .04, 5), folhas_(p, 1.0, 14, .6, .35, .4, 4, .09, (c, esc(c, 1.15), esc(c, .85)))), mv(0, 0, 0, x * 2) @ np.diag([k, k, k, 1.]))
def embauba(p, x, z, h, sem=1): # tronco claro e fino, galhos em candelabro e folhas em roda
    g = np.random.default_rng(sem); p.mat('liso', 0xa9a598); p.tubo([(x, -2.5, z), (x + .15, h * .5, z), (x + .1, h, z)], [.15, .12, .07], 6); T = [(x + .1, h, z)]
    for i in range(4): a = i * 1.6 + float(g.uniform(0, .5)); b = h * (.62 + .08 * i); e = (x + math.cos(a) * 1.5, b + 1.3, z + math.sin(a) * 1.5); p.tubo([(x + .13, b, z), (x + math.cos(a) * 1.1, b + .5, z + math.sin(a) * 1.1), e], [.06, .05, .035], 4); T.append(e)
    for j, t in enumerate(T):
        def f():
            for i in range(9):
                a = i * 2 * math.pi / 9; u = .78 if i % 2 else .6; C, S = math.cos(a), math.sin(a); p.mat('grama', [0x6f8a55, 0x5c7a48, 0x7f9864][i % 3]); m = (C * u, .1 - .16 * (i % 2), S * u); P = [m] + [(m[0] + .42 * r * math.cos(a + t_), m[1] - .05 * (r < .7) - .28 * r * math.cos(t_), m[2] + .42 * r * math.sin(a + t_)) for t_, r in zip(np.linspace(0, 2 * math.pi, 15)[:-1], (1, .55) * 7)]; F = [(0, 1 + k, 1 + (k + 1) % 14) for k in range(14)]; uv = [(q[0], q[2]) for q in P]; p._p(P, [(0, 1, 0)] * 15, uv, [t_[::-1] for t_ in F]); p._p([(q[0], q[1] - .025, q[2]) for q in P], [(0, 1, 0)] * 15, uv, F); p.quad((0, .02, .01), (0, .02, -.01), (m[0], m[1], -.01), (m[0], m[1], .01))
        p.peca(('emb',), *t, f, mv(0, 0, 0, j * 1.3))
def pedrao(p, x, z, r, k=0, y=.02): # pedra solta (de q_wessler.py)
    def f(): g = np.random.default_rng(k); n, m = 7, 4; q = g.uniform(.72, 1.15, (n + 1, m)); q[-1] = q[0]; p.mat('granito', [0x7d7a72, 0x6d6a64, 0x8c877c][k], 5); p.fita(np.array([[(q[i, j] * math.cos(a) * w, y_, -q[i, j] * math.sin(a) * w) for j, (w, y_) in enumerate(((.95, -.5), (1, .15), (.62, .5), (.02, .6)))] for i, a in enumerate(np.linspace(0, 2 * math.pi, n + 1))]), np.arange(n + 1), np.arange(m), lisoi=0, lisoj=0)
    p.peca(('pedrao', k), x, y, z, f, mv(0, 0, 0, x * 2.1) @ np.diag([r, r, r, 1.]))
def mancha(p, x0, x1, z0, z1, mt, c, y, sem=1): # chão de beira torta
    g = np.random.default_rng(sem); n = max(2, round((x1 - x0) / 2.4)); m = max(2, round((z1 - z0) / 2.0)); A = np.zeros((n + 1, m + 1, 3))
    for i in range(n + 1):
        for j in range(m + 1): e = (.45 if i in (0, n) or j in (0, m) else 0); A[i, j] = (x0 + (x1 - x0) * i / n + float(g.uniform(-e, e)), y, z1 + (z0 - z1) * j / m + float(g.uniform(-e, e)))
    P = A.reshape(-1, 3); p.mat(mt, c); p._p(P, [(0, 1, 0)] * len(P), [(q[0], -q[2]) for q in P], [t for i in range(n) for j in range(m) for a in (i * (m + 1) + j,) for t in ((a, a + m + 1, a + m + 2), (a, a + m + 2, a + 1))])
def mato(p, x0, x1, z0, z1, n, sem=1, s=(.5, 1.)): g = np.random.default_rng(sem); [planta(p, 'tufo', float(g.uniform(x0, x1)), float(g.uniform(z0, z1)), round(float(g.uniform(*s)), 2)) for _ in range(n)]
def prato(p, x, y, z): antenao(p, x, y, z, .7, .6, .75)
def arcoj(p, x, y, w, h, c, z=0): # janela em arco: moldura grossa, vidro em cima da verga e venezianas ou vidro embaixo
    n = 11; t = np.linspace(0, math.pi, n); r = w / 2; P = [(x + r - r * math.cos(a), y + h + r * .8 * math.sin(a)) for a in t]; Q = [(x + r - (r + .13) * math.cos(a), y + h + (r + .13) * .84 * math.sin(a)) for a in t]
    p.mat('vidro', 0xffffff, 41.5, w, h); p._p([(x + r, y + h, z + .015)] + [(a, b, z + .015) for a, b in P], [(0, 0, 1)] * (n + 1), [(r, 0)] + [(a - x, b - y - h) for a, b in P], [(0, i + 1, i) for i in range(1, n)])
    p.mat('reboco', c); A = np.array([[(*b, z), (*b, z + .06), (*a, z + .06), (*a, z)] for a, b in zip(P, Q)]); p.fita(A, np.linspace(0, 3, n), [0, .06, .19, .25], lisoj=0, inv=0); [p.cx(a, b, y - .08, y + h, z, z + .06, 0, 't') for a, b in ((x - .13, x), (x + w, x + w + .13))]; p.cx(x - .18, x + w + .18, y - .16, y - .06, z, z + .1, 0, 't'); p.mat(TB, esc(c, .9)); p.cx(x, x + w, y + h - .03, y + h + .03, z, z + .04, 0, 't'); p.cx(x + r - .025, x + r + .025, y + h, y + h + r * .78, z, z + .035, 0, 'tb')
def varal(p, x0, x1, y, z, cs, sem=1):
    g = np.random.default_rng(sem); p.mat('zinco', 0xb9bbbd); p.tubo([(x0, y, z), (x1, y, z)], .006, 3); x = x0 + .2
    for c in cs: w = float(g.uniform(.35, .6)); h = float(g.uniform(.45, .8)); p.mat('liso', c); p.quad((x, y - h, z + .01), (x + w, y - h, z + .01), (x + w, y, z + .01), (x, y, z + .01)); p.quad((x + w, y - h, z - .01), (x, y - h, z - .01), (x, y, z - .01), (x + w, y, z - .01)); x += w + .12
def corrimao(p, x0, x1, z, h, c, passo=.16): p.mat(TB, c); [p.cx(x0, x1, y - .03, y + .03, z - .025, z + .025) for y in (.14, h)]; [p.cx(x - .014, x + .014, .16, h - .03, z - .012, z + .012, 0, 'bc') for x in np.arange(x0 + passo, x1 - .04, passo)]
def alvenaria(p, x0, x1, z0, z1, H, h, c, f, d=(), e=(), y=.15, tel=0x8a7264, emp=None, bei=W_, b=.6, bf=.7, mt='telha', fr=1, suj=.6, t=None): # casa de reboco de oitão (fr=1) ou de cumeeira paralela à rua
    base(p, x0 - .15, x1 + .15, z0 - .1, z1 + .35, y); p.M = p.M @ mv(0, y, 0); L = [P_(4, .85, pc=MD)] if t is None else t
    corpo(p, x0, x1, z0, z1, H, c, f, lados(list(d)), lados(list(e)), lados(L), y0=0, suj=suj); duas_aguas(p, x0, x1, z0, z1, H, h, b, tel, mt, parede_=emp or c, frente=fr, beira=bei, bf=bf); fr and beiral(p, x0, x1, H, h, z1 + bf + .02, b, bei, .2); solido(p, x0, x1, z0, z1, -1, H)
JL = [J(2.0, 1.0, 1.1, 1.05), J(6.0, 1.0, 1.1, 1.05)]
# ---------- d1: casa de madeira creme da esquina ----------
def creme(p): # garagem aberta na esquerda, veneziana branca, varanda funda na direita
    L, D = p.L, p.D; g = 3.5; v = 3.7; c = 0xcfc8ae; y = .3; H = 2.6; base(p, g, L, -D, .05, y, 0xa59f94); base(p, 0, g, -D + 2, .4, .06)
    with p.em(mv(0, y, 0)):
        tabuas(p, g, L, -D, -3.0, H, c, [J(L - v - g + .4, 1, 1.0, 1.05), P_(L - g - 1.4, .85, pc=0x7a5a40)], JL[:1], JL[:1], []); tabuas(p, g, L - v, -3.0, 0, H, c, [])
        fechada(p, g + 1.6, .95, 1.6, 1.15, W_); duas_aguas(p, g, L, -D, 0, H, 1.55, .6, 0x877466, parede_=c, beira=W_, bf=.7); frontao(p, g, L, H, 1.55, c); beiral(p, g, L, H, 1.55, .72, .6, W_, .22); fx(p, W_, g, L, H - .06, H + .05, 0, .04, t='t')
        forro(p, L - v, L, -3, 0, H - .02); [poste_v(p, x, -.12, H - .02, W_, .06) for x in (L - .1, L - 1.9)]; corrimao(p, L - 1.8, L - .1, -.12, .8, W_)
    meia(p, g - .05, 2.75, -.3, 2.3, -D + 2, .3, 0x877466, b=W_); [poste_v(p, .1, z, 2.3, W_) for z in (0, -3, -D + 2.3)]; fx(p, W_, 0, g, 2.2, 2.34, -.06, .06)
    p.mat(TB, esc(c, .9)); p.cx(.05, g, 0, 2.3, -D + 2.0, -D + 2.1, 0, 'b'); solido(p, g, L - v, -3, 0, -1, 3); solido(p, g, L, -D, -3, -1, 3); solido(p, L - v, L, -3, 0, -1, y); solido(p, .05, g, -D + 2, -D + 2.1, -1, 2.3)
def f1(p): # x = 22 - s: mureta de pedra bruta com gradil preto, dois pilares e portão
    L = p.L; BK = 0x24262a
    for a, b in ((.1, 2.8), (7.2, L)): arrimo(p, a, b, .55); lanca(p, a, b, .6, 1.35, BK, -.14, .13); solido(p, a, b, -.2, 0, -1, 1.3)
    [pilar(p, x, 1.6, 0x968a82, .4, 'casca') for x in (3.0, 7.0)]; portao(p, 3.2, 6.8, 1.35, BK, 2)
    tapete(p, 2.4, 6.9, -5, -.1, 'concreto', 0xa8a297, .05); tapete(p, 7.0, L - .2, -3.4, -.3, 'grama', 0xffffff, .05); planta(p, 'palm', L - 2.4, -1.7, .4, 1); [drac(p, x, z, k) for x, z, k in ((8.4, -1.6, 1.2), (9.3, -2.2, .9), (11.4, -1.3, 1.0))]; [planta(p, *q) for q in (('azaleia', 12.6, -2.4, .9), ('tufo', 10.4, -1.2, .8), ('buxinho', 7.8, -2.6, .8), ('ligustro', 14.8, -12, .9, 1))]
    with p.em(mv(L, 0, 0, math.pi / 2)): arrimo(p, .1, 11, .55); lanca(p, .1, 11, .6, 1.35, BK, -.14, .13)
    solido(p, L - .3, L + .03, -11, 0, -1, 1.35); divisa(p, .16, 14, 1.4)
# ---------- d2: casa clara de telha laranja ----------
def clara(p):
    L, D = p.L, p.D; c = 0xd6d6d2; alvenaria(p, 0, L, -D, 0, 2.7, 1.5, c, [J(1.2, 1, 1.6, 1.15), P_(4.1, .9, pc=W_), J(6.3, 1, 1.3, 1.15)], JL, JL, .15, 0xb06a44); p.mat('liso', W_); [p.tubo([(x, 1.0, .03), (x, 2.15, .03)], .008, 3) for x in np.arange(6.4, 7.6, .13)]; telha(p, (3.4, 2.35, 1.3), (5.8, 2.35, 1.3), (5.8, 2.6, 0), (3.4, 2.6, 0), 0xb06a44); [poste_v(p, x, 1.15, 2.35, W_, .05) for x in (3.6, 5.6)]
def f2(p): # x = 34 - s: bloco cinza-chumbo com a caixa do medidor, portão e gradil brancos de lanças
    L = p.L; gradil(p, .05, 4.4, 1.3, W_, .35, 0x6b6d72, 'reboco'); p.mat('reboco', 0x4a4d55); p.cx(4.5, 6.9, -.5, 1.75, -.35, 0, 0, 'b'); solido(p, 4.5, 6.9, -.35, 0, -1, 1.75); medidor(p, 5.9, .8); p.mat('alu', 0xb9bbbb); p.cx(4.9, 5.3, 1.0, 1.25, 0, .02, 0, 't'); portao(p, 7.0, 10.6, 1.4, W_, 2); gradil(p, 10.7, L - .1, 1.3, W_, .35, 0x6b6d72, 'reboco')
    tapete(p, 7.0, 10.6, -4.3, -.1, 'concreto', 0xada79c, .05); tapete(p, .2, 6.6, -3.8, -.4, 'grama', 0xffffff, .04); divisa(p, .16, 16, 1.3, 0xc9c5ba); [planta(p, *q) for q in (('azaleia', 1.0, -1.2, 1.0), ('hortensia', 2.6, -1.4, .9), ('vasocapim', 6.2, -3.4, .9), ('ligustro', L - .8, -15, .8, 1))]
# ---------- d3 e d4: as duas casas azuis de tábua ----------
def azul3(p): # tábua deitada azul-acinzentada, janela branca, varandinha
    L, D = p.L, p.D; c = 0x6f8fa8; y = .3; H = 2.6; f = [J(1.0, 1.0, 1.3, 1.1, cq=W_), P_(3.5, .85, pc=W_)]; pes(p, L, D, y)
    with p.em(mv(0, y, 0)):
        corpo(p, 0, L, -D, 0, H, c, f, JL, JL, [P_(2, pc=W_)], y0=0, mat=TB, suj=.4); sulcoh(p, 0, L, 0, H, c, f); aro(p, 1.0, 1.0, 1.3, 1.1, W_, .08); aro(p, 3.5, .04, .85, 2.13, W_, .06)
        for q, l in (('d', JL), ('e', JL)):
            with p.lado(q, 0, L, -D, 0): sulcoh(p, 0, D, 0, H, c, l)
        duas_aguas(p, 0, L, -D, 0, H, 1.45, .55, 0xa9663f, parede_=c, beira=W_, bf=.6); beiral(p, 0, L, H, 1.45, .62, .55, W_)
        p.mat(TB, esc(c, .68)); [p.quad((L / 2 - k, H + .2 * i, .01), (L / 2 + k, H + .2 * i, .01), (L / 2 + k, H + .2 * i + .02, .01), (L / 2 - k, H + .2 * i + .02, .01)) for i in range(1, 7) for k in ((1 - .2 * i / 1.4) * L / 2 - .04,) if k > .1]
    degraus(p, 3.3, 4.6, y, 1); solido(p, 0, L, -D, 0, -1, 3)
def f3(p): L = p.L; gradil(p, .05, 5.6, 1.2, W_, .3); portao(p, 5.7, 6.9, 1.2, W_); tapete(p, .1, 4.6, -4.4, -.2, 'grama', 0xffffff, .04); tapete(p, 4.8, L, -4.6, -.1, 'concreto', 0xb2aca1, .05); [planta(p, *q) for q in (('azaleia', 1.2, -1.2, .8), ('hortensia', 3.0, -3.6, .8), ('ligustro', .6, -17, .9, 1))]
def azul4(p): # frontão com beiral branco largo, duas venezianas brancas, garagem na direita sob a mesma água
    L, D = p.L, p.D; W = 7.4; c = 0xa9c0d2; y = .3; H = 2.6; casinha(p, H, 1.5, c, [], [J(2, 1, 1.1, 1.05)], JL, y, 0, W, .75, 0x8d7465, bei=W_, bf=.8); beiral(p, 0, W, H, 1.5, .85, .75, W_, .3)
    [fechada(p, x, .95, 1.35, 1.15, W_) for x in (1.2, 4.7)]; solido(p, 0, W, -D, 0, -1, 3)
    meia(p, W + .1, 2.42, L + .25, 1.98, -8, .5, 0x8d7465, b=W_, bd=.2); [poste_v(p, L, z, 2.0, W_, .07) for z in (.2, -3.8, -7.7)]; p.mat(TB, esc(c, .92)); p.cx(W, L, -.6, 2.2, -8.0, -7.9, 0, 'b'); solido(p, W, L, -8, -7.9, -1, 2)
def f4(p): # cipreste fino no meio do gramado, piso de losangos rosados na garagem
    L = p.L; gradil(p, .05, 5.6, 1.2, W_, .32); portao(p, 5.7, 6.7, 1.2, W_); gradil(p, 6.8, 8.4, 1.2, W_, .32); portao(p, 8.5, 12.0, 1.2, W_, 2); gradil(p, 12.1, L, 1.2, W_, .32)
    tapete(p, .1, 8.2, -3.6, -.2, 'grama', 0xffffff, .04); tapete(p, 8.3, 12.1, -11, -.1, 'concreto', 0xb09088, .05); p.mat('concreto', 0x8f6a62); w = .62
    for i in range(6):
        for j in range(6): x, z = 8.62 + i * w, -.5 - j * w; p.quad((x - w * .42, .065, z), (x, .065, z + w * .42), (x + w * .42, .065, z), (x, .065, z - w * .42))
    planta(p, 'tuia', 4.4, -1.8, 1.0, 1); [planta(p, *q) for q in (('buxinho', 1.0, -3.0, .7), ('azaleia', 7.4, -3.0, .7), ('ligustro', .7, -16, .8, 1))]
# ---------- d5: casa branca de frontão ----------
def branca5(p): # veneziana bege, varanda recuada na direita com porta de madeira
    L, D = p.L, p.D; c = 0xe2e0da; v = 3.4; y = .18; H = 2.7; base(p, -.1, L + .1, -D, .3, y)
    with p.em(mv(0, y, 0)):
        corpo(p, 0, L, -D, -2.2, H, c, [P_(L - v + .5, .9, pc=0x6f4a30), J(L - 1.6, 1.1, .8, .9)], lados(JL[1:]), lados(JL[1:]), lados(JL[:1]), y0=0, suj=.5); corpo(p, 0, L - v, -2.2, 0, H, c, [], y0=0, suj=.5); fechada(p, 1.7, .95, 1.6, 1.15, 0xc9b896)
        duas_aguas(p, 0, L, -D, 0, H, 1.6, .65, 0x7d6a5e, parede_=c, beira=W_, bf=.7); beiral(p, 0, L, H, 1.6, .72, .65, W_, .22); forro(p, L - v, L, -2.2, 0, H - .02); p.mat('reboco', c); p.cx(L - .28, L, 0, H, -.28, 0, 0, 'b'); p.cx(L - v, L, H - .24, H, -.14, 0, 0, '')
    solido(p, 0, L, -D, -2.2, -1, 3); solido(p, 0, L - v, -2.2, 0, -1, 3); solido(p, L - .28, L, -.28, 0, -1, 3)
def f5(p): L = p.L; muro(p, .05, 7.4, 1.0, 0x9e998e); portao(p, 7.5, 8.6, 1.1, 0xb9bbbb); muro(p, 8.7, L, 1.0, 0x9e998e); tapete(p, .2, L, -4.6, -.2, 'grama', 0xffffff, .04); tapete(p, 7.5, 8.7, -4.6, -.1, 'concreto', 0xaaa498, .06); [planta(p, *q) for q in (('buxinho', 2.0, -1.0, .8), ('hortensia', 4.8, -3.8, .9), ('extremosa', 10.6, -2.0, .5, 1), ('touceira', .8, -3.6, .8))]; mato(p, .4, L - .4, -2, -.5, 5, 4, (.4, .7))
# ---------- d6: casa amarela estreita ----------
def amarela(p): # garagem coberta do lado direito
    L, D = p.L, p.D; W = L; c = 0xd9a53a; alvenaria(p, 0, W, -D, 0, 2.7, 1.3, c, [J(.8, 1, 1.4, 1.15, cq=W_), P_(3.0, .85, pc=0x7a5034)], JL, JL, .16, 0x5d4c44, bei=0x4a3a30, b=.45); p.mat('reboco', W_); [p.cx(*q, 0, .04, 0, 't') for q in ((.7, .8, .9, 2.25), (2.2, 2.3, .9, 2.25), (.7, 2.3, 2.15, 2.25))]
def f6(p): L = p.L; c = 0x9a9d9f; muro(p, .05, 2.6, .3, 0xa29d92); grade_(p, .05, 2.6, .35, 1.25, c, -.07, .13, 'v', 2.4); solido(p, .05, 2.6, -.1, 0, -1, 1.2); portao(p, 2.7, L - .1, 1.25, c, 1); tapete(p, .1, L, -5, -.1, 'concreto', 0xa7a196, .04); planta(p, 'vasocapim', 1.0, -1.0, .9); planta(p, 'azaleia', .8, -3.6, .9)
# ---------- d7: casa cinza-esverdeada, telha laranja, garagem de parede quadriculada ----------
def atelie(p):
    L, D = p.L, p.D; W = 7.8; c = 0xb9c2c0; alvenaria(p, 0, W, -D, 0, 2.7, 1.5, c, [], [J(1.4, 1, .9, .9)], JL, .18, 0xb06a44, b=.65); [fechada(p, x, .95, 1.4, 1.15, W_) for x in (1.2, 5.0)]; p.mat('liso', 0xd9a0b0); p.cx(3.3, 4.3, 1.5, 2.1, 0, .03, 0, 't'); recado(p, 3.38, 4.22, 1.58, 2.02, .032, 0x2a2628, 3)
    meia(p, W + .1, 2.5, L + .3, 2.1, -7, .5, 0xb06a44, b=W_, bd=.18); [poste_v(p, L + .05, z, 2.1, W_, .07) for z in (.2, -6.7)]; k = .3; n, m = round((L - W) / k), 7; k = (L - W) / n; p.mat('reboco', 0xd9d8d2); p.cx(W, L, -.6, 2.25, -7.0, -6.85, 0, 'b')
    p.mat('liso', 0x54605e); [p.quad((W + i * k, j * k, -6.84), (W + (i + 1) * k, j * k, -6.84), (W + (i + 1) * k, (j + 1) * k, -6.84), (W + i * k, (j + 1) * k, -6.84)) for i in range(n) for j in range(m) if (i + j) % 2]; solido(p, W, L, -7, -6.85, -1, 2.2)
def f7(p): # x = 85 - s: gradil cinza de 1 m, gramado com duas palmeirinhas, muro lateral branco com telhinha
    L = p.L; c = 0xa3a6a8; muro(p, .1, 8.4, .3, 0xb9b5aa); grade_(p, .1, 8.4, .35, 1.0, c, -.07, .13, 'v', 2.1); solido(p, .1, 8.4, -.1, 0, -1, 1); portao(p, 8.6, 12.2, 1.05, c, 2); muro(p, 12.3, L, 1.0, 0xb9b5aa)
    tapete(p, .1, 8.4, -3.6, -.2, 'grama', 0xffffff, .04); tapete(p, 8.5, 12.3, -11, -.1, 'concreto', 0xaea89d, .05); planta(p, 'palm', 2.4, -1.7, .38, 1); planta(p, 'palm', 6.6, -1.9, .33, 1); planta(p, 'azaleia', 4.4, -3.0, .7)
    divisa(p, .16, 15, 1.8, 0xdedcd4, 'caiado')
    with p.em(mv(.09, 0, -.2, math.pi / 2)):
        for i in range(5): telha(p, (i * 3, 1.82, .16), (i * 3 + 3, 1.82, .16), (i * 3 + 3, 1.98, 0), (i * 3, 1.98, 0), 0xa06a48); telha(p, (i * 3 + 3, 1.82, -.16), (i * 3, 1.82, -.16), (i * 3, 1.98, 0), (i * 3 + 3, 1.98, 0), 0xa06a48)
# ---------- d8: casa salmão recuada, terra na frente ----------
def salmao(p): L, D = p.L, p.D; c = 0xd8b49c; base(p, -.2, L + .2, -D - .1, .6, .15); p.M = p.M @ mv(0, .15, 0); corpo(p, 0, L, -D, 0, 2.7, c, [J(1.4, 1, 1.5, 1.15, cq=W_), P_(4.6, .9, pc=W_), J(7.0, 1, 1.5, 1.15, cq=W_)], lados(JL), lados(JL), lados(JL), y0=0, suj=.6); quatro_aguas(p, 0, L, -D, 0, 2.7, 1.5, .65, 0xb0887a, forro=W_); solido(p, 0, L, -D, 0, -1, 2.8)
def f8(p): L = p.L; mancha(p, .6, L - .6, -11, -.3, 'concreto', 0x94765a, .04, 3); mancha(p, 5.4, 8.6, -11.6, .1, 'concreto', 0xa08466, .06, 4); [planta(p, *q) for q in (('ligustro', 1.6, -5.2, 1.2, 1), ('mata2', 12.4, -8.4, .62, 1), ('ligustro', 11.6, -3.4, .9, 1), ('extremosa', 2.4, -9.8, .8, 1), ('touceira', 13.0, -5.6, .9), ('arb', .9, -8, .6))]; mato(p, .3, L - .3, -1.4, -.3, 7, 8, (.4, .8)); mato(p, .3, 3, -10, -2, 6, 9)
# ---------- d9: casa creme de frontão escuro ----------
def escuro(p): # veneziana marrom, varanda no canto direito, garagem na direita com cobogós verdes, parabólica
    L, D = p.L, p.D; W = 8.0; v = 2.8; c = 0xddd8c4; E_ = 0x3a2a23; y = .3; H = 2.75; pes(p, W, D, y); p.mat('concreto', 0xaaa498); p.cx(W - v, W, -1.4, y, -2.6, .1, 0, 'b')
    with p.em(mv(0, y, 0)):
        tabuas(p, 0, W, -D, -2.6, H, c, [P_(W - v + .9, .85, pc=0x5a3c2a)], [J(2.4, 1, 1.1, 1.05)], JL, []); tabuas(p, 0, W - v, -2.6, 0, H, c, []); fechada(p, 1.7, .95, 1.6, 1.2, 0x6b4430)
        duas_aguas(p, 0, W, -D, 0, H, 1.75, .7, 0x7d6456, parede_=E_, beira=0x4a352b, bf=.75); frontao(p, 0, W, H, 1.75, E_); beiral(p, 0, W, H, 1.75, .77, .7, 0x5a4234, .22); forro(p, W - v, W, -2.6, 0, H - .02); fx(p, E_, 0, W, H - .12, H + .04, 0, .05, t='t'); poste_v(p, W - .1, -.12, H - .02, 0x5a4234, .07); corrimao(p, W - v + 1.0, W - .1, -.12, .8, 0x5a4234); prato(p, 1.6, H + .9, -4)
    meia(p, W + .1, 2.6, L + .25, 2.15, -7.5, .4, 0x7d6456, b=0x5a4234, bd=.18); [poste_v(p, L, z, 2.15, 0x5a4234, .07) for z in (.2, -7.2)]; p.mat('reboco', 0xd6d2c2); p.cx(W, L, -.6, .9, -7.5, -7.35, 0, 'b'); n = 9; k = (L - W) / n; g = 0x5f9a68
    def f(): p.mat('liso', g); [p.cx(*q, -.05, .05, 0, '') for q in ((0, .045, 0, k), (k - .045, k, 0, k), (.045, k - .045, 0, .045), (.045, k - .045, k - .045, k), (k / 2 - .02, k / 2 + .02, .045, k - .045))]
    [p.peca(('cbg',), W + i * k, .9 + j * k, -7.42, f) for i in range(n) for j in range(3)]; solido(p, W, L, -7.5, -7.35, -1, 2.2); solido(p, 0, W, -D, -2.6, -1, 3.2); solido(p, 0, W - v, -2.6, 0, -1, 3.2); solido(p, W - v, W, -2.6, .1, -1, y)
def f9(p): # x = 113 - s
    L = p.L; gradil(p, .05, 7.0, 1.2, W_, .32, 0xb9b4a8); portao(p, 7.1, 8.2, 1.2, W_); gradil(p, 8.3, 9.9, 1.2, W_, .32, 0xb9b4a8); portao(p, 10.0, L - .1, 1.2, W_, 2); tapete(p, .1, 9.8, -3.9, -.2, 'grama', 0xffffff, .04); tapete(p, 9.9, L, -12, -.1, 'concreto', 0xa8a297, .05); tapete(p, 7.1, 8.2, -4, -.1, 'concreto', 0xb2aca1, .06); cica(p, 4.6, -1.9, 1.15); [planta(p, *q) for q in (('buxinho', 1.4, -3.0, .8), ('azaleia', 2.2, -1.1, .8), ('hortensia', 6.4, -3.2, .8))]; divisa(p, .16, 14, 1.2, 0xbab5aa)
# ---------- d10 e d11: casa comprida bege e a baixa ao lado ----------
def comprida(p): L, D = p.L, p.D; c = 0xcdb48f; alvenaria(p, 0, L, -D, 0, 2.65, 1.35, c, [J(1.0, 1, 1.4, 1.1, cq=MD), P_(3.4, .85, pc=MD), J(5.2, 1, 1.4, 1.1, cq=MD), J(7.8, 1, 1.2, 1.1, cq=MD)], JL[:1], JL[:1], .14, 0x5f4f47, fr=0, bei=0x5a4638, suj=1.1); [aro(p, x, 1, w, 1.1, MD, .07) for x, w in ((1.0, 1.4), (5.2, 1.4), (7.8, 1.2))]
def f10(p): L = p.L; mancha(p, .4, L - .4, -3.2, -.2, 'concreto', 0x947a60, .04, 5); mato(p, .4, L - .4, -2.8, -.4, 9, 6, (.35, .7)); planta(p, 'arb', L - 1.0, -2.2, .6); planta(p, 'azaleia', 1.2, -2.6, .8); planta(p, 'mata2', 11.6, -15, .7, 1)
def baixa(p): # garagem coberta na frente, pilar branco
    L, D = p.L, p.D; c = 0xc4b294; g = 3.4; base(p, 0, L, -D, .1, .1); corpo(p, 0, L, -D, -g, 2.5, c, [dict(t='p', x=.6, y=.12, w=.85, h=2.1, pc=0x6a5442), J(2.2, 1, 1.5, 1.0)], lados(JL[:1]), lados(JL[:1]), lados(JL[:1]), suj=1.4)
    duas_aguas(p, 0, L, -D, 0, 2.5, 1.15, .4, 0x7a6254, parede_=c, beira=0x6a5442, bf=.35); forro(p, 0, L, -g, 0, 2.48, 0xb9ad98); p.mat('reboco', W_); [p.cx(x, x + .26, 0, 2.5, -.3, -.04, 0, 'b') for x in (0, L - .26)]; p.mat('reboco', c); p.cx(0, L, 2.24, 2.5, -.2, -.06); solido(p, 0, L, -D, -g, -1, 2.6); [solido(p, x, x + .26, -.3, -.04, -1, 2.5) for x in (0, L - .26)]
def f11(p): L = p.L; tapete(p, .5, L - .5, -3.1, -.1, 'concreto', 0xa49d91, .05); mancha(p, 0, 1.2, -3, -.3, 'concreto', 0x8f755c, .04); mato(p, .1, .6, -3, -.4, 4, 3, (.4, .7)); planta(p, 'vasorafis', L - .5, -2.6, .9)
# ---------- d12: casa verde atrás das laranjeiras ----------
def verde(p): c = 0xa4cc9d; casinha(p, 2.6, 1.5, c, [P_(4.6, .85, pc=0xd6d4cc)], JL[:1], JL[:1], .35, 0, p.L, .6, 0x86705f, emp=0xc9bfa6, bei=0xd9d5c8); fechada(p, 1.3, .95, 1.5, 1.15, W_); solido(p, 0, p.L, -p.D, 0, -1, 3)
def f12(p): # x = 141 - s: muro velho de blocos caiado e descascado
    L = p.L; g = np.random.default_rng(6); k = L - 1.6; muro(p, .05, k, 1.0, 0xd3d0c6, 'caiado', 0xa39e92); portao(p, k + .1, L - .1, 1.1, 0x8a6a4c)
    for i in range(15): # descascados: o bloco cinza aparece em retângulos de fiada
        x = float(g.uniform(.2, k - .7)); y = .02 + .2 * int(g.integers(0, 5)); w = .39 * int(g.integers(1, 3)); p.mat('concreto', [0x8f8a7f, 0x9c968a, 0x837d72][i % 3], i * 5.); p.quad((x, y, .008), (min(k, x + w), y, .008), (min(k, x + w), y + .185, .008), (x, y + .185, .008))
    laranjeira(p, 2.2, -1.75, 1.2, 1); laranjeira(p, 5.4, -1.9, 1.1, 2); mancha(p, .3, L, -3.2, -.3, 'grama', 0xffffff, .04, 2); mato(p, .4, k, -3, -.4, 7, 5); planta(p, 'arb', .7, -5, .6); planta(p, 'ligustro', .8, -14, .9, 1)
# ---------- d13: casa de pedra com janela em arco ----------
MO = 0xc9963a
def pedra(p):
    L, D = p.L, p.D; c = 0xcfbf9f; H = 2.75; f = [J(1.3, .95, 1.5, 1.0, cq=MO), dict(t='p', x=4.3, y=.02, w=.95, h=2.15, pc=MO), J(6.0, 1.0, 1.0, 1.1, cq=MO)]; alvenaria(p, 0, L, -D, 0, H, 1.45, c, f, JL, JL, .15, 0x7a6052, bei=0x5a4030, b=.6)
    [pedras(p, *q, .005, i + 2) for i, q in enumerate(((0, 1.15, 0, H), (2.95, 4.28, 0, H), (1.15, 2.95, 0, .78), (1.15, 2.95, 2.62, H)))]; p.mat('reboco', c); arcoj(p, 1.3, .95, 1.5, 1.0, MO, .03); aro(p, 6.0, 1.0, 1.0, 1.1, MO, .09); aro(p, 4.3, .04, .95, 2.13, MO, .07)
def cercam(p, x0, x1, y0, y1, c=MD, z=-.07, passo=.17, bico=1): # cerquinha de tábuas com ponta
    n = max(1, round((x1 - x0) / 2)); w = (x1 - x0) / n; m = round(w / passo); k = w / m
    def f():
        p.mat('madeira', c); [p.cx(0, w, y, y + .06, -.045, -.015, 0, 'ed') for y in (y0 + .1, y1 - .24)]
        for i in range(m): a, b = i * k + .02, (i + 1) * k - .02; p.cx(a, b, y0, y1 - .08, -.012, .012, 0, 'bc'); P = [(a, y1 - .08), (b, y1 - .08), ((a + b) / 2, y1 + .02)]; [p._p([(*q, z_) for q in P], [(0, 0, s)] * 3, P, [(0, 1, 2) if s > 0 else (0, 2, 1)]) for z_, s in ((.012, 1), (-.012, -1))]
    for i in range(n): p.peca(('crm', round(w, 2), y0, y1, c), x0 + i * w, 0, z, f)
    solido(p, x0, x1, z - .04, z + .04, -1, y1)
def f13(p): L = p.L; k = 3.3; c = 0x8d98a3; muro(p, .05, k, .75, c, 'reboco'); cercam(p, .05, k, .8, 1.35); portao(p, k + .1, k + 1.2, 1.3, MD); muro(p, k + 1.3, L, .75, c, 'reboco'); cercam(p, k + 1.3, L, .8, 1.35); tapete(p, .2, L, -3.1, -.2, 'concreto', 0xaaa296, .04); tapete(p, .3, k - .2, -2.6, -.3, 'grama', 0xffffff, .06); [planta(p, *q) for q in (('azaleia', 1.4, -1.2, .9), ('vasocapim', 6.0, -2.6, .9), ('vasorafis', 8.8, -2.6, .9))]
# ---------- d14: casinha creme da esquina da Orleans (vista só de lado; estreitada para caber antes da esquina do jogo) ----------
def esquina(p): L, D = p.L, p.D; alvenaria(p, 0, L, -D, 0, 2.55, .95, 0xddd2b4, [J(.5, 1, 1.1, 1.05), P_(2.25, .85, pc=0x7a5a40)], [J(1.5, 1, 1.2, 1.05), J(5.5, 1, 1.2, 1.05)], [], .14, 0xb06a44, b=.35, bf=.5, bei=0x6a5442)
def f14(p): L = p.L; cercam(p, .05, 1.9, .05, 1.0, 0x8a6e52); cercam(p, 2.9, L, .05, 1.0, 0x8a6e52); tapete(p, 0, L, -2.2, -.1, 'concreto', 0xa49d90, .04); planta(p, 'azaleia', .8, -1.0, .8)
def l14(p): L = p.L; cercam(p, 0, L, .05, 1.0, 0x8a6e52); mato(p, .4, L - .4, -.4, -.15, 5, 7, (.4, .7))
# ---------- d15: casinha geminada lilás com o outdoor ----------
def lilas15(p): L, D = p.L, p.D; c = 0xcfc3cf; alvenaria(p, 0, L, -D, 0, 2.6, 1.35, c, [dict(t='b', x=1.2, y=1.5, w=.9, h=.6, cq=0xc9cbcb), P_(3.1, .85, pc=0x8a6a50), P_(5.0, .85, pc=0x8a6a50), dict(t='b', x=6.7, y=1.5, w=.9, h=.6, cq=0xc9cbcb)], JL, JL, .12, 0x7a6254, b=.45, bf=.5, bei=0x6a5644, suj=1.1)
def f15(p): # x = 176 - s: mureta de 0,5 m e o outdoor preto de 5 x 3 m; o nome do provedor não foi lido na ficha
    L = p.L; muro(p, .05, 3.0, .5, 0xa09a8f); muro(p, 5.0, L - .1, .5, 0xa09a8f); tapete(p, .1, L - .2, -1.7, -.1, 'concreto', 0xaaa397, .04); a, b = 2.3, 7.3; z = -.55; p.mat('zinco', 0x6f7476); [p.cx(x - .06, x + .06, -.6, 4.9, z - .2, z - .08, 0, 'b') for x in (a + .5, b - .5)]; [p.cx(a, b, y, y + .08, z - .1, z - .04) for y in (2.2, 3.5, 4.8)]; p.mat('liso', 0x17181a); p.cx(a, b, 2.0, 5.0, z - .04, z + .04, 0, '')
    p.mat('liso', 0xe2b62c); p.cx(a + .4, b - 1.3, 3.85, 4.5, z + .04, z + .052, 0, 't'); p.cx(a + .4, a + 1.5, 2.35, 2.5, z + .04, z + .052, 0, 't'); recado(p, a + .4, b - .5, 2.65, 3.6, z + .042, 0xe4e2dc, 3); p.mat('liso', 0x17181a); [p.cx(a + .6 + i * .62, a + 1.0 + i * .62, 4.02, 4.33, z + .05, z + .056, 0, 't') for i in range(5)]
    [solido(p, x - .08, x + .08, z - .22, z, -1, 5) for x in (a + .5, b - .5)]; mato(p, 1, L - 1, -1.2, -.4, 4, 2, (.3, .5))
# ---------- d16: casinha de aluguel ----------
def aluguel(p): # oitão simples de beiral de madeira, janela e porta de madeira marrom com postigo de grade
    L, D = p.L, p.D; c = 0xd5d2c5; alvenaria(p, 0, L, -D, 0, 2.65, 1.45, c, [J(1.6, 1, 1.2, 1.1, cq=MD), P_(3.7, .85, pc=0x6f4c34), P_(5.4, .85, pc=0x6f4c34), J(7.2, 1, 1.2, 1.1, cq=MD)], JL, JL, .12, 0x7d6658, b=.5, bf=.6, bei=0x7a5a40, suj=1.5); [aro(p, x, 1, 1.2, 1.1, MD, .06) for x in (1.6, 7.2)]
    for x in (3.7, 5.4): p.mat('borracha', 0x1f1d1c); p.quad((x + .28, 1.35, -.09), (x + .58, 1.35, -.09), (x + .58, 1.85, -.09), (x + .28, 1.85, -.09)); p.mat('liso', 0xb9b6ac); [p.cx(x + .28 + k * .075 - .006, x + .28 + k * .075 + .006, 1.35, 1.85, -.085, -.07, 0, 't') for k in range(1, 4)]
def f16(p): # mureta quebrada de cimento
    L = p.L; H_ = (.5, .5, .32, .5, .18, .5, .42, .5); X = np.linspace(1.0, L - 1.0, 9)
    for i, h in enumerate(H_):
        if i != 3: muro(p, X[i], X[i + 1], h, 0xa29c90)
    p.mat('concreto', 0x8f897d); [p.cx(x, x + .3, -.1, .14, -.5, -.25) for x in (X[2] + .3, X[4] + .5, X[4] + .95)]; tapete(p, .4, L - .3, -1.7, -.2, 'concreto', 0xa69f93, .04); mato(p, .6, L - .6, -1, -.3, 6, 7, (.3, .55))
def corredor(p): tapete(p, .1, p.L - .1, -37, 0, 'concreto', 0x9f988b, .04, passo=4); mato(p, .2, .5, -30, -2, 6, 1, (.3, .5)); mato(p, 3.4, 3.8, -30, -2, 6, 2, (.3, .5))
def fileira(cs): # casinhas iguais, uma por porta, viradas para o corredor (aérea: dois telhados compridos)
    def f(p):
        L, D = p.L, p.D; n = len(cs); w = L / n; base(p, 0, L, -D, .3, .1, 0xa69f93)
        for i, c in enumerate(cs):
            with p.em(mv(i * w, 0, 0)): corpo(p, 0, w, -D, 0, 2.6, c, [J(.8, 1.05, 1.1, 1.0, cq=MD), P_(2.7, .82, pc=0x6f4c34) | dict(y=.12)], suj=1.2)
        duas_aguas(p, 0, L, -D, 0, 2.6, 1.3, .45, 0x7d6658, parede_=cs[0], frente=0, beira=0x7a5a40); solido(p, 0, L, -D, 0, -1, 2.7)
    return f
# ---------- d17: casa azul-viva ----------
def azulviva(p): # janela branca de grade, ar-condicionado, tábua em pé
    c = 0x4f93cf; js = [J(1.4, 1, 1.5, 1.15, cq=W_), P_(5.0, .85, pc=0xd9d7d0), J(7.0, 1, 1.2, 1.15, cq=W_)]; casinha(p, 2.6, 1.5, c, js, JL, JL, .35, 0, p.L, .65, 0x7a6052, bei=0xdad8d0); [aro(p, x, 1, w, 1.15, W_, .07) for x, w in ((1.4, 1.5), (7.0, 1.2))]; p.mat('liso', W_)
    for x, w in ((1.4, 1.5), (7.0, 1.2)): [p.tubo([(q, 1.0, .03), (q, 2.15, .03)], .008, 3) for q in np.arange(x + .13, x + w, .13)]; [p.cx(x, x + w, y, y + .025, .02, .035, 0, 't') for y in (1.3, 1.85)]
    split(p, 3.9, 1.9, 0); degraus(p, 4.8, 6.1, .35, 2); solido(p, 0, p.L, -p.D, 0, -1, 3)
def f17(p): L = p.L; c = 0x9c968b; muro(p, .05, 5.0, 1.2, c); portao(p, 5.1, 6.3, 1.25, 0xb9bbbb); muro(p, 6.4, L - .1, 1.2, c); tapete(p, .2, L, -3, -.2, 'grama', 0xffffff, .04); tapete(p, 5.1, 6.4, -3, -.1, 'concreto', 0xa8a195, .06); [planta(p, *q) for q in (('arb', 1.2, -2.0, .6), ('azaleia', 9.2, -1.6, .9), ('bana', 10.8, -8, .6))]; divisa(p, L, 15, 1.4, c); divisa(p, .16, 15, 1.3, c)
def proibido(p): # placa de proibido estacionar, perto do meio-fio
    def anel(r0, r1, c, z): p.mat('liso', c); p.disco(0, 2.3, z, r1, 18, r0)
    p.mat('zinco', 0x9a9da0); p.tubo([(0, -.4, -.03), (0, 2.55, -.03)], .028, 6); anel(0, .25, 0xe6e4de, .0); anel(.2, .25, 0xb0262a, .006); p.mat('zinco', 0x9a9da0); A = np.linspace(0, 2 * math.pi, 15); p._p([(.25 * math.cos(a), 2.3 + .25 * math.sin(a), -.01) for a in A], [(0, 0, -1)] * 15, [(0, 0)] * 15, [(0, i + 1, i) for i in range(1, 14)])
    p.mat('liso', 0x1c1d1f); [p.cx(*q, .004, .008, 0, 't') for q in ((-.075, -.04, 2.17, 2.43), (-.04, .05, 2.39, 2.43), (-.04, .05, 2.28, 2.32), (.045, .08, 2.29, 2.42))]
    with p.em(mv(0, 2.3, .012) @ giro(math.pi * .75)): p.mat('liso', 0xb0262a); p.cx(-.21, .21, -.022, .022, 0, .004, 0, 't')
    solido(p, -.04, .04, -.07, .01, -1, 2.5)
def pedestre(p): p.mat('zinco', 0x9a9da0); p.tubo([(0, -.4, -.03), (0, 2.6, -.03)], .028, 6); r = .32; p.mat('liso', 0xd9a92c); P = [(0, 2.35 - r), (r, 2.35), (0, 2.35 + r), (-r, 2.35)]; p.quad(*((*q, .0) for q in P)); p.mat('zinco', 0x9a9da0); p.quad(*((*q, -.012) for q in P[::-1])); p.mat('liso', 0x1c1d1f); p.disco(0, 2.49, .005, .03, 8); [pau(p, a, b, .03, .008, .004) for a, b in (((0, 2.46), (0, 2.3)), ((0, 2.31), (-.07, 2.18)), ((0, 2.31), (.07, 2.19)), ((0, 2.42), (.08, 2.34)), ((0, 2.42), (-.08, 2.35)))]; solido(p, -.04, .04, -.07, .01, -1, 2.6)
# ---------- fundos: planta e telhado da aérea, sem referência de parede ----------
def fundo(c, tel, H=2.6, h=1.3, fr=1, mt='telha'):
    def f(p): L, D = p.L, p.D; js = [J(L * .18, 1, 1.2, 1.05), P_(L * .6, .85, pc=0x7a6350)]; corpo(p, 0, L, -D, 0, H, c, js, [], [], [], suj=.9); duas_aguas(p, 0, L, -D, 0, H, h, .5, tel, mt, parede_=c, frente=fr, beira=0x6a5644, bf=.5); solido(p, 0, L, -D, 0, -1, H)
    return f
def quintal(sem, n=6, arv=(('ligustro', .2, -3, 1.0), ('mata2', .7, -6, .7))): # quintais entre as duas fileiras
    def f(p): mancha(p, p.L * .2, p.L * .55, -p.D * .8, -p.D * .2, 'grama', 0xd9c8a4, .04, sem); [planta(p, t, x * p.L, z, s, 1) for t, x, z, s in arv]; mato(p, .5, p.L - .5, -p.D, 0, n, sem)
    return f
# ---------- a beira do rio ----------
CALC = "171717 171717 171717 171717 171717 221820 191717 171723 273544 212130 341917 402017 221717 172217 183028 171724 342617 342618 192845 425875 304866 172139 191817 171719 171731 212942 172030 171720 171717 171717 322119 363722 212618 171717 171717 171726 182741 172334 171720 171717 171717 301917 433223 291717 171717 171719 172221 193436 171717 171717 171722 171717 301817 453020 382117 241717 171828 181821 193225 203238 191818 181827 172636 231717 252817 172718 171717 171732 182034 322318 473728 382921 222130 293847 172434 212117 243223 171726 213856 375474 182947 211920 221917 182228 273440 233340 172029 171717 171725 173239 303654 171742 171727 171717 172631 334246 405060 405060 405060 405060 271733 432348 342845 303545 303545 202917 363431 524046 391730 241717 171821 293017 464530 535141 383526 171725 211830 332620 493829 464021 302517 172618 231717 393117 554635 413223 251828 223344 221727 422420 472219 301717 172617 193021 281817 433419 393021 222131 293949 193041 251825 442119 291717 171717 171721 171717 171717 171717 171717 171717 171717 171717 171717 171717 171717 171717 171717 171717 171717 171717 171717 171721 171717 171717 171717 171717 171729 171727 171717 171717 171717 262617 434330 272717 171717 171717 171717 171724 202032 171717 171717 171717 212117 383825 333317 171717 171717 171717 242434 313151 171722 171717 171717 171717 333320 393923 212117 171717 171717 232328".split() # altura da calçada do jogo sobre o terreno, em cm, de metro em metro desde s 6, a .3, .9 e 1.5 m do meio-fio (medida no jogo)
def leito(p, L, s0): # grama por cima da calçada do jogo, que na rua real não existe: encosta que desce para o rio; e o meio-fio caiado
    n = max(1, round(L)); hs = [[int(q[k:k + 2]) / 100 for k in (0, 2, 4)] for i in range(n + 1) for q in (CALC[min(199, max(0, round(s0 + L * i / n) - 6))],)]; P = []
    for i, (a, b, c) in enumerate(hs): a, b, c = max(.2, a) + .07, b + .07, c + .08; P += [(L * i / n, y, z) for z, y in ((-.15, a), (-.9, b), (-1.5, c), (-1.9, c), (-2.9, .06))]
    p.mat('grama', 0xe6dcc2); p._p(P, [(0, 1, 0)] * len(P), [(q[0], -q[2]) for q in P], [t for i in range(n) for j in range(4) for a in (i * 5 + j,) for t in ((a, a + 5, a + 6), (a, a + 6, a + 1))])
    p.mat('caiado', 0xdfddd5); p.fita(np.array([[(L * i / n, y, z) for z, y in ((.01, .05), (.01, h), (-.17, h))] for i, q in enumerate(hs) for h in (max(.2, q[0]) + .09,)]), np.linspace(0, L, n + 1), [0, .2, .38], lisoj=0)
COM = {1: 6, 2: 30, 3: 50, 4: 68, 5: 94, 6: 121, 7: 167.5, 8: 188} # s em que começa cada trecho
def margem(sem, plantas=(), extra=None, brita=0): # meio-fio caiado, grama no lugar da calçada e o barranco; z = 0 no meio-fio, negativo para o rio
    def f(p):
        L = p.L; g = np.random.default_rng(sem); leito(p, L, COM[sem]); mancha(p, 0, L, -4.6, -2.3, 'grama', 0xffffff, .12, sem)
        if brita: [mancha(p, *q, 'concreto', 0xa49a88, .48 if q[3] > -2.4 else .14, sem) for q in brita]
        for i in range(round(L / 1.6)): planta(p, 'tufo', float(g.uniform(.3, L - .3)), -float(g.uniform(2.0, 7.5)), round(float(g.uniform(.5, 1.1)), 2))
        for t, x, z, s in plantas: planta(p, t, x, z, s, 1) # x = s - começo do trecho
        extra and extra(p)
    return f
def cicas(p): [cica(p, x, -3.0 - .3 * (i % 2), k) for i, (x, k) in enumerate(((3.5, 1.0), (6.2, .85), (9, 1.1), (11.6, .9), (14.4, 1.0), (17.4, .8), (20.2, 1.0)))]
def seixos(p): g = np.random.default_rng(5); [pedrao(p, float(g.uniform(1, p.L - 1)), -float(g.uniform(9, 19)), float(g.uniform(.35, 1.2)), i % 3) for i in range(24)]; [pedrao(p, float(g.uniform(1, p.L - 1)), -float(g.uniform(3, 5)), float(g.uniform(.18, .3)), i % 3, .1) for i in range(6)]
def emb(k, h): # obra à parte, sem cola: senão a copa se inclina junto com o barranco
    def f(p): embauba(p, 1.5, -1.5, h, k); solido(p, 1.35, 1.65, -1.65, -1.35, -1, 4)
    return f
# ---------- lugar de cada coisa ----------
for nome, a, b, fn, D in (('d1', 5.5, 22, f1, 12), ('d2', 22, 34, f2, 16), ('d3', 34, 41, f3, 17), ('d4', 41, 54, f4, 16), ('d5', 54, 66, f5, 14), ('d6', 66, 72, f6, 12), ('d7', 72, 85, f7, 15), ('d8', 85, 99, f8, 12), ('d9', 99, 113, f9, 14), ('d10', 113, 126, f10, 15), ('d11', 126, 132, f11, 8), ('d12', 132, 141, f12, 14), ('d13', 141, 150.4, f13, 12), ('d14', 150.4, 154.5, f14, 10), ('d15', 166.5, 176, f15, 12), ('corredor', 176, 180, corredor, 37), ('d16', 180, 193.8, f16, 12), ('d17', 194, 205.6, f17, 15)): frente(nome, a, b, fn, D)
casa('casa creme', 6.4, 19.4, 9.0, 9.5, creme); casa('casa clara', 23.6, 32.6, 9.3, 11, clara); casa('casa azul3', 34.8, 40.2, 9.6, 11, azul3); casa('casa azul4', 42.0, 53.2, 8.8, 11, azul4, alt=-.15); casa('casa branca5', 56, 65, 9.6, 11, branca5); casa('casa amarela', 66.9, 71.4, 10, 12, amarela); casa('casa atelie', 72.7, 84.1, 8.8, 12, atelie)
casa('casa salmao', 87, 97, 17.2, 9, salmao); casa('casa frontao escuro', 99.6, 111.2, 9.2, 11, escuro); casa('casa comprida', 114.6, 124.8, 8.4, 8, comprida); casa('casa baixa', 126.6, 131.4, 8.2, 10, baixa); casa('casa verde', 133.4, 139.9, 8.9, 9.5, verde, alt=-.15); casa('casa de pedra', 142, 149.7, 8.2, 10.5, pedra); casa('casa da esquina', 150.9, 154.2, 7.3, 9, esquina)
casa('casa lilas', 167.1, 175.5, 6.9, 13, lilas15); casa('casa aluguel', 180.8, 190.8, 6.9, 12, aluguel); casa('casa azul viva', 195, 204.6, 8.2, 10, azulviva, alt=-.15)
pt = lambda s, o: [round(float(v), 3) for v in R3.A + R3.d * s - R3.n * o]
for nome, a, b, D, cs in (('fileira1', (175.2, 42), (175.2, 21.5), 7.6, (0xd5d2c5, 0xd9d0b8, 0xcfd0cb, 0xd5d2c5)), ('fileira2', (181, 20.5), (181, 41), 7.6, (0xd5d2c5, 0xcfc9c0, 0xd9d3c2, 0xd2d2cc))): OBRAS.append(dict(nome=nome, a=pt(*a), b=pt(*b), L=20.5, D=D, fn=fileira(cs)))
R2.poe('l14', 'd', 145.4, 154.5, 16.3, 1, l14, cola=1); OBRAS[-1].update(a=[round(float(v), 3) for v in R2.A + R2.d * 154.5 - R2.n * 16.2], b=[round(float(v), 3) for v in R2.A + R2.d * 154.5 - R2.n * 4.95], L=11.25) # cerca do lado da Orleans, virada para ela
OBRAS[-1].update(a=OBRAS[-1]['b'], b=OBRAS[-1]['a']) if 0 else None
VT, MR, OR = 0x86705f, 0x8a5a48, 0xb06a44
for i, (a, b, o, D, fn) in enumerate(((23.6, 29.2, 25.2, 4.6, fundo(0xcfccc4, 0xa8a49c, 2.4, .7, 0, 'fibro')), (27.4, 33.8, 32, 7.4, fundo(0xd9d2c0, 0x9a7a5c)), (37.2, 45.4, 33, 8.5, fundo(0xd2d6d2, 0xa07a5c, 2.7, 1.5)), (37.4, 48.6, 24.6, 5.2, fundo(0xd8cbb2, MR, 2.6, 1.1, 0)), (49, 56.4, 33.6, 7.4, fundo(0xc9d2d6, 0x9a8468)), (58.4, 66.6, 26, 6, fundo(0xd6d4cc, 0xa8a49c, 2.6, .8, 0, 'fibro')), (65, 76.4, 34.6, 5.6, fundo(0xd2c8b4, 0x9a8a7c, 2.6, 1.2, 0)), (80.6, 94, 34.8, 5.6, fundo(0xd9d4c8, MR, 2.6, 1.3, 0)), (96.6, 106.6, 35.2, 5.4, fundo(0xcfd2cc, MR, 2.6, 1.2, 0)), (110, 117.6, 31.6, 7.6, fundo(0xdad3bf, 0xa4785a)), (120.4, 128, 30.4, 8.6, fundo(0xd6d2c8, OR)), (130.4, 135.8, 26, 8.4, fundo(0xdfd8c6, 0xc07040)), (140.4, 149.4, 19.6, 6.2, fundo(0xd3cfc4, MR, 2.6, 1.3, 0)), (140, 149.2, 27.6, 6.0, fundo(0xd9cdb6, VT, 2.6, 1.3, 0)), (142.2, 150.6, 35.2, 5.8, fundo(0xc9cfd0, OR, 2.6, 1.2, 0)))): casa(f'fundo{i}', a, b, o, D, fn)
for i, (a, b, o, D, fn) in enumerate(((6.6, 16.8, 21, 9, fundo(0xd3cab8, VT, 2.6, 1.7)), (6.2, 16.4, 33.6, 9.2, fundo(0xcdd0ca, 0x9a7a5c, 2.7, 1.5, 0)))): casa(f'fundol{i}', a, b, o, D, fn)
for i, (a, b, o, D, fn) in enumerate(((192.4, 198.4, 21, 6, fundo(0xd6d0c0, MR, 2.6, 1.2)), (200, 205.2, 19.4, 4.4, fundo(0xcbbfae, VT, 2.5, 1.0, 0)), (200.4, 206.4, 24.8, 7.6, fundo(0xdad2c0, OR, 2.6, 1.2)), (191.6, 199.4, 29.6, 6.4, fundo(0xcfd3d3, MR, 2.6, 1.2, 0)))): casa(f'fundoc{i}', a, b, o, D, fn)
for i, (a, b, o, D, fn) in enumerate(((22.5, 36, 21.2, 3.5, quintal(1)), (56, 80, 21.5, 11, quintal(2, 8, (('mata2', .1, -2, .7), ('ligustro', .5, -9, .9), ('mata2', .9, -5, .8), ('bana', .72, -9.5, .7)))), (98, 118, 21.4, 9, quintal(3, 9, (('mata2', .15, -4, .85), ('ligustro', .3, -8, 1.1), ('mata2', .62, -3, .75), ('ligustro', .85, -6, 1.0)))), (113, 130, 19, 8, quintal(4, 6, (('ligustro', .5, -6, .9), ('bana', .2, -4, .7)))))): R2.poe(f'quintal{i}', 'd', a, b, o, D, fn, cola=1)
R3.poe('proibido', 'd', 199, 199.4, 3.6, 1, proibido, cola=1); R2.poe('pedestre', 'd', 11, 11.4, 3.6, 1, pedestre, cola=1)
M = [(6, 30, margem(1, [('rua', 6, -6.6, .7), ('figueira', 21, -6.4, .5), ('ligustro', 14, -6, .9), ('mata2', 12, -11, .7)], cicas)), (30, 50, margem(2, [('arb', 3, -4, .6), ('arb', 14, -5, .5), ('touceira', 8, -6, .8)], seixos, [(1.5, 8, -4, -1.2), (11, 18, -4.4, -1.6)])), (50, 68, margem(3, [('arb', 4, -4.5, .6), ('touceira', 11, -5.5, .9), ('arb', 16, -4, .7)], seixos, [(3, 12, -4.2, -1.3)])), (68, 94, margem(4, [('mata2', 3, -7, .9), ('bana', 8, -4.6, .9), ('mata2', 11, -8.5, 1.0), ('bana', 14.5, -5, .8), ('mata2', 17, -6.4, .85), ('ligustro', 23, -5, 1.2), ('mata2', 24, -10, 1.0)])), (94, 121, margem(5, [('mata2', 3, -8, 1.0), ('bana', 7, -4.8, .9), ('mata2', 10, -7, .9), ('ligustro', 14, -4.6, 1.2), ('mata2', 20, -7.6, 1.0), ('bana', 23.5, -5, .8)])), (121, 152.5, margem(6, [('ligustro', 5, -5.4, 1.1), ('mata2', 12, -8, .8), ('touceira', 18, -4.4, 1.0), ('ligustro', 25, -6, 1.0)])), (167.5, 188, margem(7, [('mata2', 4, -8, .8), ('ligustro', 10, -5, 1.0), ('touceira', 15, -4.6, 1.0)])), (188, 205, margem(8, [('arb', 4, -5, .7), ('arb', 10, -6, .6), ('azaleia', 13, -4.4, 1.2)]))]
for i, (a, b, fn) in enumerate(M): (R2 if b < 160 else R3).poe(f'rio{i}', 'e', a, b, 3.12, 20, fn, cola=1)
for k, (s, o, h) in enumerate(((74, 9.5, 9.5), (86.5, 10.7, 8.4), (103, 10.1, 9.0))): R2.poe(f'embauba{k}', 'e', s - 1.5, s + 1.5, o - 1.5, 3, emb(k + 1, h))
for o in OBRAS: o['fn'] = (lambda f: f if f.__code__.co_argcount == 1 else f)(o['fn'])
