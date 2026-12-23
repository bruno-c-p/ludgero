# Rua Cônego Bernardo Phillippi entre a Padre Auling e a 12 de Junho, pelo Street View de junho de 2025 (um ponto a cada 10 m, dois lados) e a vista aérea.
# s em metros a partir da Padre Auling. Lado 'e' = noroeste, x cresce com s. Lado 'd' = sudeste, x = s1 - s. A Trombock cruza em s = 109 a 123.
from leve import *
R = Rua((-196, -118), (-60, -276)); P = R.poe
TIRA = [[-187.1, -160.0], [-179.0, -156.3], [-172.6, -167.6], [-152.5, -195.3], [-142.2, -203.9], [-142.4, -155.8], [-153.3, -145.8], [-151.4, -129.2], [-134.2, -171.0], [-124.9, -165.8], [-125.5, -181.1], [-99.6, -209.0], [-130.9, -241.7], [-114.3, -237.6], [-106.8, -250.7], [-98.7, -266.0], [-76.8, -231.9], [-79.2, -206.9]]
W_, CR, LJ, VD, AZ = 0xe6e5e1, 0xe9e2d3, 0xc68f55, 0x9fcabd, 0x1c50d8
# ---------- peças só desta quadra ----------
def lados(l): return [dict(cq=0xc9cccb, n=2) | v | dict(t='s') if v['t'] == 'j' else v for v in l]
def est(x, y=1): return np.diag([x, y, 1., 1.]) # estica uma peça comum até a medida do vão: poupa uma cópia por centímetro de diferença
def perto(v, l): return min(l, key=lambda q: abs(math.log(v / q)))
vaol = pecas.vao
def vaoe(p, v, cor, z, mat, suj): # janela de medida próxima vira a mesma peça, esticada
    if p.dentro or v['t'] != 'j' or v.get('mold'): return vaol(p, v, cor, z, mat, suj)
    n = v.get('n', 2); w, h = n * perto(v['w'] / n, (.45, .65, .95)), perto(v['h'], (.5, .8, 1.25, 2.05)); u = {k: a for k, a in v.items() if k not in 'xywh'}; p.nv = getattr(p, 'nv', 0) + 1
    p.peca(('vj', w, h, repr(u), cor, mat), v['x'], v['y'] - v['h'] / h, z, lambda: pecas_vao(p, u | dict(x=0, y=1., w=w, h=h), cor, 0, mat, suj), est(v['w'] / w, v['h'] / h))
import leve; pecas_vao = leve.vao_; pecas.vao = vaoe
def rente(p, v): # janela de lado e de fundo, chapada na parede
    n, c = v['n'], v['cq']; w, h = n * perto(v['w'] / n, (.5, .7)), perto(v['h'], (.6, 1.15))
    def g(): p.mat('alu', c); [p.cx(*u, 0, .04, 0, 't') for u in ((0, .045, 0, h), (w - .045, w, 0, h), (.045, w - .045, h - .045, h), (.045, w - .045, 0, .045))]; [p.cx(w * j / n - .022, w * j / n + .022, .045, h - .045, 0, .035, 0, 'tcb') for j in range(1, n)]; p.mat('concreto', PEDRA); p.cx(-.05, w + .05, -.05, 0, 0, .07, 0, 't'); p.mat('vidro', 0xffffff, 41 + n * 97 + .5, w, h); p.quad((.02, .02, .012), (w - .02, .02, .012), (w - .02, h - .02, .012), (.02, h - .02, .012), [(0, 0), (w, 0), (w, h), (0, h)])
    p.peca(('jr', w, h, n, c), v['x'], v['y'], v.get('z', 0), g, est(v['w'] / w, v['h'] / h))
corpol, paredel = corpo, parede
def corpo(p, x0, x1, z0, z1, y1, cor, f=(), d=(), e=(), t=(), **k):
    L = [f, d, e, t]; corpol(p, x0, x1, z0, z1, y1, cor, *[[v for v in l if v['t'] != 's'] for l in L], **k)
    for q, l in zip('fdea', L):
        if q == 'a': q = 'f'
        elif q == 'f': [rente(p, v | dict(z=z1)) for v in l if v['t'] == 's']; continue
        with p.lado(q, x0, x1, z0, z1): [rente(p, v) for v in l if v['t'] == 's']
def parede(p, x0, x1, y0, y1, cor, vs=(), z=0, **k): paredel(p, x0, x1, y0, y1, cor, [v for v in vs if v['t'] != 's'], z, **k); [rente(p, v | dict(z=z)) for v in vs if v['t'] == 's']
def cruz(a, b): return float(a[0] * b[1] - a[1] * b[0])
def alto(fn): # obra que segue o chão, erguida até o nível da calçada
    def f(p):
        with p.em(mv(0, .19, 0)): fn(p)
        for s in p.solidos: s[5] += .19
    return f
def vira(p, a, b): return p.em(mv(a[0], 0, a[1], math.atan2(-(b[1] - a[1]), b[0] - a[0]))), math.dist(a, b) # leva o eixo x de a até b, em planta
def face(p, pts, z, mt, c, s=1): # chapa de contorno qualquer em pé, virada para a rua
    F = [(i, j, k) if s > 0 else (i, k, j) for i, j, k in orelhas(pts)]; A = np.array(pts, float); F = [f if (cruz(A[f[1]] - A[f[0]], A[f[2]] - A[f[0]]) > 0) == (s > 0) else (f[0], f[2], f[1]) for f in F]; p.mat(mt, c, 5); p._p([(x, y, z) for x, y in pts], [(0, 0, s)] * len(pts), pts, F)
def barras(p, x0, x1, y0, y1, c, z=0, passo=.13, sobra=.0, mod=2.2): # gradil de barras chatas: um módulo só, esticado na largura e na altura
    n = max(1, round((x1 - x0) / mod)); w = (x1 - x0) / n; m, h = 2.2, 1.3; k = max(2, round(m / passo))
    def f(): p.mat('liso', c); p.cx(-.03, .03, -.1, h + .03, -.03, .03, 0, 'b'); [p.cx(.03, m - .03, q - .02, q + .02, -.02, .02, 0, 'ed') for q in (.08, h - .1)]; [p.cx(q - .012, q + .012, 0, h, -.01, .01, 0, 'bc') for q in np.linspace(0, m, k + 1)[1:-1]]
    for i in range(n): p.peca(('brr', c, k), x0 + i * w, y0, z, f, est(w / m, (y1 + sobra - y0) / h))
    p.mat('liso', c); p.cx(x1 - .03, x1 + .03, y0 - .1, y1 + sobra + .02, z - .03, z + .03, 0, 'b')
def balaustre(p, x0, x1, y, h, c, z=0, passo=.24): # guarda-corpo de balaústres torneados
    n = max(1, round((x1 - x0) / passo)); w = (x1 - x0) / n
    def f(): p.mat('caiado', c); p.tubo([(0, .08, 0), (0, h * .3, 0), (0, h * .62, 0), (0, h - .08, 0)], [.045, .075, .035, .05], 6)
    for i in range(n): p.peca(('bal', h, c), x0 + (i + .5) * w, y, z, f)
    p.mat('reboco', c); p.cx(x0, x1, y, y + .08, z - .09, z + .09, 0, 'b'); p.cx(x0, x1, y + h - .08, y + h, z - .1, z + .1, 0, '')
def folha_(p, x, y, w, h, c, z=.02): # folha de veneziana de madeira
    def f(): p.mat('madeira', c); [p.cx(*q, 0, .04, 0, 't') for q in ((0, .05, 0, h), (w - .05, w, 0, h), (.05, w - .05, 0, .06), (.05, w - .05, h - .06, h))]; n = max(4, round(h / .11)); g = (h - .12) / n; [p.quad((.05, .06 + k * g, .034), (w - .05, .06 + k * g, .034), (w - .05, .06 + (k + 1) * g, .006), (.05, .06 + (k + 1) * g, .006)) for k in range(n)]
    a, b, w, h = w, h, .5, 1.2; p.peca(('fv', c), x, y, z, f, est(a / w, b / h))
def janv(p, x, y, w, h, c, z=0, f=.27): folha_(p, x, y, w * f, h, c, z + .02); folha_(p, x + w * (1 - f), y, w * f, h, c, z + .02) # venezianas abertas por cima da janela
def ondulada(p, x0, x1, y0, y1, z, c, passo=.22, amp=.035): # chapa de nervuras em pé, em módulos de seis
    n = max(1, round((x1 - x0) / passo / 6)); w = (x1 - x0) / n; e = passo; q = [((i + a) * e, b) for i in range(6) for a, b in ((0, 0), (.3, amp), (.7, amp))] + [(6 * e, 0)]
    def f(): p.mat('liso', c); p.fita([[(x, y, k) for y in (0, 1)] for x, k in q], [x for x, _ in q], [0, 1], lisoi=0)
    for i in range(n): p.peca(('ond', c, passo, amp), x0 + i * w, y0, z, f, est(w / 6 / e, y1 - y0))
def calhetao(p, x0, x1, a, b, c, h=.13, passo=.5): # telha de onda grande com a borda recortada à mostra; a, b = (y, z) na frente e atrás
    n = max(1, round((x1 - x0) / passo / 4)); w = (x1 - x0) / n; q = [(i * passo / 2, h * (i % 2)) for i in range(9)]
    def f(): A = np.array([[(x, a[0] + k, a[1]), (x, b[0] + k, b[1])] for x, k in q]); p.mat('fibro', c); p.fita(A, [x for x, _ in q], [0, 6], lisoi=0); p.fita(A - [0, .03, 0], [x for x, _ in q], [0, 6], lisoi=0, inv=1); p.fita(np.array([[(x, a[0] + k - .05, a[1]), (x, a[0] + k, a[1])] for x, k in q]), [x for x, _ in q], [0, .05], lisoi=0)
    for i in range(n): p.peca(('cal',), x0 + i * w, 0, 0, f, est(w / 4 / passo))
def saca(p, C, y0, h, c, g=0, gc=VD): x, z = C[0]; Q = [(round(a - x, 3), round(b - z, 3)) for a, b in C]; W = Q[-1][0]; T = len(C) == 4; Q = [(0, 0), (1.1, 1.5), (3.73, 1.5), (4., 0)] if T else Q; E = est(W / 4 if T else 1, h); k = 't' if T else repr(Q); p.peca(('sac', k, c), x, y0, z, lambda: saca_(p, Q, 0, 1., c, .3, gc, 0), E); g and p.peca(('vds', k, g), x, y0 + h, z, lambda: saca_(p, Q, -1., 1., c, g, gc, 1), est(E[0, 0]))
def saca_(p, C, y0, h, c, g, gc, so): # sacada ou marquise por um caminho em planta: testeira grossa, forro e piso; g = altura do vidro em cima
    if not so: p.mat('reboco', c, 8, 99, y0 + h); p.corre([(-.12, y0), (0, y0), (0, y0 + h), (-.12, y0 + h)], C, 1, 0)
    for y, s in () if so else ((y0 + .01, -1), (y0 + (.3 if g else h - .03), 1)):
        V = [(x, y, z) for x, z in C]; F = orelhas(C); A = np.array(C); F = [f if (cruz(A[f[1]] - A[f[0]], A[f[2]] - A[f[0]]) < 0) == (s > 0) else (f[0], f[2], f[1]) for f in F]; p.mat('reboco' if s < 0 else 'concreto', c if s < 0 else 0xa9a59b); p._p(V, [(0, s, 0)] * len(V), C, F)
    if so:
        for a, b in zip(C, C[1:]):
            E, w = vira(p, a, b)
            with E:
                p.mat('tijovidro', gc); y = y0 + h; p.quad((0, y + .05, -.05), (w, y + .05, -.05), (w, y + g - .04, -.05), (0, y + g - .04, -.05)); p.quad((w, y + .05, -.06), (0, y + .05, -.06), (0, y + g - .04, -.06), (w, y + g - .04, -.06))
                p.mat('alu', 0xcfd4d2); p.cx(0, w, y + g - .04, y + g, -.08, -.03, 0, 'ed'); [p.cx(x - .02, x + .02, y, y + g - .04, -.075, -.035, 0, 'bc') for x in np.linspace(.02, w - .02, round(w / 1.3) + 1)[:-1] if w > .9]
def beiral(p, x0, x1, z0, z1, y, h, b, fc, forro_=None, cor=0x8d8f8c, topo=1): # laje de beiral larga: forro inclinado e testeira
    X0, X1, Z0, Z1 = x0 - b, x1 + b, z0 - b, z1 + b; p.mat('reboco', fc, 6, 99, y + h + .4); p.cx(X0, X1, y + .28, y + h, Z0, Z1, 0, 'cb'); p.mat('reboco', forro_ or fc, 6)
    A = [(X0, y + .28, Z1), (X1, y + .28, Z1), (X1, y + .28, Z0), (X0, y + .28, Z0)]; B = [(x0, y, z1), (x1, y, z1), (x1, y, z0), (x0, y, z0)]; [p.quad(B[i], B[(i + 1) % 4], A[(i + 1) % 4], A[i]) for i in range(4)]
    if topo: p.mat('fibro', cor); p.quad((X0, y + h - .06, Z1), (X1, y + h - .06, Z1), (X1, y + h - .06, Z0), (X0, y + h - .06, Z0))
def pedras(p, x0, x1, y0, y1, z, sem=3, n=.36, c=(0x8f6d48, 0x9c7850, 0x7c5d3e, 0xa88560, 0x856444)): # pedra irregular de junta funda, em placas de 1,3 m
    def f():
        r = np.random.default_rng(sem); W, h_ = 2.1, 1.26; p.mat('casca', 0x4b3a29); p.quad((0, 0, 0), (W, 0, 0), (W, h_, 0), (0, h_, 0)); m = 5; h = h_ / m; k = 6; X = np.linspace(0, W, k + 1); B = [float(v) for v in r.uniform(-.06, .06, k + 1)]
        G = np.array([[(x + (0 if i in (0, k) else float(r.uniform(-.11, .11))) , j * h + (B[i] if j in (0, m) and 0 < i < k else 0 if j in (0, m) else float(r.uniform(-.07, .07)))) for i, x in enumerate(X)] for j in range(m + 1)])
        for j in range(m):
            for i in range(k): q = np.array([G[j, i], G[j, i + 1], G[j + 1, i + 1], G[j + 1, i]]); o = q.mean(0); q = o + (q - o) * .94; d = float(r.uniform(.02, .05)); p.mat('casca', c[int(r.integers(0, len(c)))], int(r.integers(0, 90))); p.quad(*[(*v, d) for v in q])
    n = max(1, round((y1 - y0) / 1.26))
    for i in range(n): p.peca(('ped', c), x0, y0 + i * (y1 - y0) / n, z, f, est((x1 - x0) / 2.1, (y1 - y0) / n / 1.26))
def antenao(p, x, y, z, r=.85, gira=.6): # parabólica grande de tela com mastro
    n = 13; t = np.linspace(0, 2 * math.pi, n); F = [(.05, 0), (.55, .09), (1, .3)]
    with p.em(mv(x, y, z, gira) @ np.block([[np.array([[1, 0, 0], [0, math.cos(.7), -math.sin(.7)], [0, math.sin(.7), math.cos(.7)]]).T, np.zeros((3, 1))], [np.zeros((1, 3)), np.ones((1, 1))]])): A = np.array([[(r * q * math.cos(a), r * q * math.sin(a), d) for q, d in F] for a in t]); p.mat('alu', 0x8c8f8e); p.fita(A, t, [0, .5, 1], inv=1); p.fita(A - [0, 0, .015], t, [0, .5, 1]); p.tubo([(0, 0, 0), (0, 0, .75)], .015, 4)
def tela(p, x0, x1, h, c=0x4a4d48, z=0, mod=2.6): # cerca de arame com mourão fino de ferro
    n = max(1, round((x1 - x0) / mod)); w = (x1 - x0) / n
    def f():
        h = 1.2; p.mat('liso', c); p.cx(-.03, .03, -.3, h + .06, -.03, .03, 0, 'b'); p.mat('zinco', 0x8a8f8a)
        for y in np.linspace(.12, h, 7): p.quad((0, y - .004, 0), (w, y - .004, 0), (w, y + .004, 0), (0, y + .004, 0)); p.quad((w, y - .004, 0), (0, y - .004, 0), (0, y + .004, 0), (w, y + .004, 0))
        for x in np.linspace(0, w, 14)[1:-1]: p.quad((x - .004, .12, 0), (x + .004, .12, 0), (x + .004, h, 0), (x - .004, h, 0)); p.quad((x + .004, .12, 0), (x - .004, .12, 0), (x - .004, h, 0), (x + .004, h, 0))
    r, w = w, mod; [p.peca(('tela', mod), x0 + i * r, 0, z, f, est(r / mod, h / 1.2)) for i in range(n)]; H = h
    p.mat('liso', c); p.cx(x1 - .03, x1 + .03, -.3, h + .06, z - .03, z + .03, 0, 'b'); solido(p, x0, x1, z - .06, z + .06, -1, h)
def lona(p, x0, x1, y, z, d, c, arco_=0): # toldo com saia; arco_ = altura do meio
    t = np.linspace(0, 1, 9 if arco_ else 2); X = x0 + (x1 - x0) * t; a = arco_ * np.sin(math.pi * t) ** .8; p.mat('liso', c); A = np.array([[(x, y + .45 + k, z), (x, y + .12 + k, z + d), (x, y - .12, z + d + .01)] for x, k in zip(X, a)]); p.fita(A, X, [0, d, d + .3], inv=1, lisoj=0); p.fita(A - [0, .015, 0], X, [0, d, d + .3], inv=0, lisoj=0)
def pratos(p, x, z, t='vasorafis', s=.8): planta(p, t, x, z, s)
def moita(p, x0, x1, z, h=.85, e=.32, c=0x3f522a): # sebe podada em caixa, em módulos de 1,3 m
    k = max(1, round((x1 - x0) / 1.3)); w = (x1 - x0) / k
    def f():
        n = 4; r = np.random.default_rng(5); Q = [(-e, 0), (-e * 1.02, h * .5), (-e * .85, h * .93), (0, h), (e * .85, h * .93), (e * 1.02, h * .5), (e, 0)]; A = np.array([[(1.3 * i / n, y * float(r.uniform(.93, 1.05)), -q * float(r.uniform(.9, 1.1)) * (.93 if i in (0, n) else 1)) for q, y in Q] for i in range(n + 1)]); p.mat('grama', c); p.fita(A, np.linspace(0, 1.3, n + 1), np.arange(7) * .3, lisoi=0, lisoj=0)
        for i, s in ((0, -1), (n, 1)): B = A[i]; p._p(B, [(s, 0, 0)] * 7, B[:, 1:], [(0, k, k + 1) if s < 0 else (0, k + 1, k) for k in range(1, 6)])
    for i in range(k): p.peca(('sebe',), x0 + i * w, 0, z, f, est(w / 1.3))
    solido(p, x0, x1, z - e, z + e, -1, h)
def letra(p, t, x, y, h, z, c, w, g=0):
    with p.em(mv(x, y, z) @ est(1, h / .6)): texto(p, t, 0, 0, .6, 0, c, larg=w, grosso=g, e=0) # curva em mais pontos que a letra miúda do kit
def bolota(p, x, y, z, r, c=0x4c6a2c): # bola de buxo sobre canteiro alto
    def f():
        g = np.random.default_rng(4); a, b = np.linspace(0, 2 * math.pi, 9), np.linspace(.12, math.pi * .8, 6); k = g.uniform(.92, 1.08, (9, 6)); k[-1] = k[0]; p.mat('grama', c); p.fita(np.array([[(math.sin(v) * math.cos(u) * k[i, j], .75 + math.cos(v) * k[i, j], -math.sin(v) * math.sin(u) * k[i, j]) for j, v in enumerate(b)] for i, u in enumerate(a)]), a, b, inv=1)
    p.peca(('bola', c), x, y, z, f, np.diag([r, r, r, 1.]))
def nivel(p, y): return p.em(mv(0, y, 0))
# ================= lado sudeste (d) =================
def abrigo(p): # telheiro do plantão: calhetão, dois pilares, parede branca com faixa aberta em cima e o oitão liso à esquerda
    L = p.L; b = W_; parede(p, 0, L, p.low, 3.05, b, [P_(3.9, .8, 2.1, pc=0xdfe0dc), P_(6.6, .8, 2.1, pc=0xdfe0dc)], z=-4.4, suj=.5); fx(p, 0x3a3d3c, 0, L, 3.05, 3.6, -4.9, -4.5)
    p.mat('reboco', b, 3); p.cx(-.2, 0, -1.8, 4.0, -9.6, .1, 0, 'b'); [p.cx(x, x + .3, -1.2, 3.55, -.35, -.05, 0, 'bc') for x in (5.3, 9.6)]; fx(p, b, -.2, L, 3.5, 3.85, -.4, .05, mt='reboco'); fx(p, 0xb6bab9, -.25, L, 3.8, 3.93, .05, .2, mt='zinco')
    calhetao(p, -.3, L, (3.93, .35), (4.35, -5.2), 0x8f908b, .2, 1.0)
    p.mat('fibro', 0x9a9b96); p.quad((-.3, 4.35, -5.2), (L, 4.35, -5.2), (L, 4.0, -9.7), (-.3, 4.0, -9.7)); parede_ = [(0, -9.6), (L, -9.6)]
    with p.lado('f', 0, L, -9.6, 0): parede(p, 0, L, p.low, 4.0, b, suj=.5)
    p.mat('liso', 0x4f8fc0); p.cx(8.0, 9.7, .42, .47, -4.2, -3.75); p.cx(8.0, 9.7, .5, .85, -4.3, -4.25); fx(p, 0x8a8d8e, 8.1, 8.15, 0, .42, -4.2, -3.8); fx(p, 0x8a8d8e, 9.55, 9.6, 0, .42, -4.2, -3.8); fx(p, 0xe0b23a, 10.4, 10.75, 1.5, 1.9, -4.4, -4.37); fx(p, 0x2f3336, 5.95, 6.2, 1.8, 1.98, -4.4, -4.37)
    p.mat('zinco', 0x8f9493); p.tubo([(1.0, 4.0, -4.6), (1.0, 5.1, -4.6)], .03, 5); antenao(p, 1.0, 5.3, -4.6, .8, -.6); solido(p, -.2, 0, -9.6, .1, -1, 4); solido(p, 0, L, -9.6, -4.4, -1, 4); [solido(p, x, x + .3, -.35, -.05, -1, 3.5) for x in (5.3, 9.6)]
FE = 0x98a2aa
def cercaplantao(p): # gradil claro alto com vão da entrada, piso de bloquete até o fundo; x = 62,6 - s
    L = p.L; q = lambda s: 62.6 - s; tapete(p, 0, L, -5.2, .25, 'concreto', 0xb3ada0, .012, 3); tapete(p, q(47.9), q(37.8), -19, -5.2, 'concreto', 0xb3ada0, .012, 3); tapete(p, 2, 5.7, -13, -5.2, 'concreto', 0xb3ada0, .013, 3); tapete(p, q(37.8), L, -6.9, -5.2, 'concreto', 0xb3ada0, .012, 3)
    for a, b in ((62.5, 59.8), (57.5, 55.1), (54.1, 44.4), (40.4, 32.4), (28.1, 23.4)): p.mat('caiado', 0xb9b8b0); p.cx(q(a), q(b), -.4, .17, -.13, .13, 0, 'b'); barras(p, q(a) + .05, q(b) - .05, .28, 2.42, FE, 0, .135, .1, 2.3); solido(p, q(a), q(b), -.1, .1, -1, 2.4)
    for a, b in ((59.7, 57.6), (55.0, 54.2)): barras(p, q(a), q(b), .1, 2.35, FE, -.06, .135, .1, 2.4); solido(p, q(a), q(b), -.12, 0, -1, 2.4)
    fx(p, 0x8b7f70, q(32.4), q(28.1), .0, .035, -.05, .05, mt='zinco'); fx(p, 0x8b7f70, q(44.4), q(40.4), .0, .035, -.05, .05, mt='zinco')
    planta(p, 'palm', q(39.3), -2.8, .82, 1); planta(p, 'azaleia', q(39.8), -2.3, 1.1); planta(p, 'azaleia', q(38.7), -2.4, 1.0)
    for s, k, t in ((49.4, 1.0, 'buxinho'), (50.6, .8, 'azaleia'), (51.7, 1.1, 'buxinho'), (53.2, .95, 'buxinho'), (55.9, 1.3, 'hortensia')): planta(p, t, q(s), -1.6, k)
def cisa(p): # sobrado branco de telha ondulada à mostra, toldo azul em arco e porta de vidro; garagem de testeira de chapa à esquerda; x = 60,7 - s
    L, D = p.L, p.D; b = W_; x0 = 3.8; g = 0x8f9698
    corpo(p, x0, L, -D, 0, 6.15, b, [J(1.7, 4.35, 1.95, 1.25, n=4, cq=g, fino=1, ps=0), J(5.45, 4.35, 1.95, 1.25, n=4, cq=g, fino=1, ps=0), V_(1.55, .05, 2.4, 2.35, n=2, pf=1, cq=PR, ramo=0), J(4.6, 1.75, .45, .6, n=1, cq=PR, fino=1), J(5.6, 1.45, 1.9, 1.15, n=3, cq=g, fino=1)], lados([J(3, 4.4, 1.4, 1.1, n=2, cq=g), J(6.4, 4.4, 1.4, 1.1, n=2, cq=g)]), [], lados([J(2, 4.4, 1.4, 1.1, n=2, cq=g), J(5, 4.4, 1.4, 1.1, n=2, cq=g)]), suj=.4)
    [fx(p, 0x55595b, x0 + x, x0 + x + 1.95, 4.27, 4.33, 0, .06) for x in (1.7, 5.45)]; [fx(p, 0x7d8284, x0 + .3 + i * .62, x0 + .42 + i * .62, 5.83, 5.88, 0, .012, t='t') for i in range(13)]
    calhetao(p, x0 - .3, L + .75, (6.2, .75), (7.05, -D / 2), 0x7f817e); p.mat('fibro', 0x7f817e); p.quad((L + .75, 6.2, -D - .5), (x0 - .3, 6.2, -D - .5), (x0 - .3, 7.12, -D / 2), (L + .75, 7.12, -D / 2)); fx(p, 0x6d7072, x0 - .3, L + .75, 6.05, 6.2, .55, .7)
    for x, s in ((x0, -1), (L, 1)): p.mat('reboco', b, 4); p._p([(x, 6.15, 0), (x, 6.15, -D), (x, 7.03, -D / 2)], [(s, 0, 0)] * 3, [(0, 0), (D, 0), (D / 2, 1)], [(0, 1, 2) if s > 0 else (0, 2, 1)])
    lona(p, x0 - .1, L + 1.9, 2.98, 0, 2.2, 0x2a58b8); lona(p, x0 + 1.5, x0 + 5.0, 2.98, .05, 2.45, 0x2450b0, .55); p.mat('alu', 0xa3aab0); [p.tubo([(x, -.3, 2.2), (x, 2.95, 2.2)], .03, 5) for x in (x0 + 1.5, x0 + 5.0, L + 1.7)]
    fx(p, 0xc4c8c4, L - 1.35, L - .35, 3.75, 4.25, 0, .3, t='t'); p.mat('borracha', 0x3a3e40); p.disco(L - .62, 4.0, .305, .19, 10); fx(p, 0x2a58b8, L, L + .06, 2.9, 4.7, -1.2, .1); fx(p, 0x2a58b8, L, L + 1.0, 4.62, 4.7, -1.2, .1)
    for i in range(8): fx(p, 0xb9b5aa, L, L + 1.0, -.6, .2 + i * .19, -1.2 - (i + 1) * .3, -1.2 - i * .3, mt='concreto', t='e')
    p.mat('liso', 0xb9c8dc); p.disco(x0 + 2.75, 1.75, -.27, .33, 16, .24); p.disco(x0 + 2.75, 1.75, -.27, .16, 12); recado(p, x0 + 2.0, x0 + 3.5, .95, 1.25, -.28, 0xdfe3e8, 1)
    # garagem
    p.mat('reboco', b, 9); p.cx(.0, .28, -1.2, 3.1, -.1, .2, 0, 'bc'); p.cx(0, .15, -1.2, 3.1, -6.5, -.1, 0, 'b'); parede(p, 0, x0, p.low, 3.1, b, z=-6.5, suj=.4); ondulada(p, -.15, x0 - .05, 3.05, 3.85, .32, 0x9b9e9c, .16, .03); fx(p, 0x85888a, -.15, x0 - .05, 3.02, 3.84, -6.5, .3, mt='concreto', t='f')
    corpo(p, 1.3, x0, -D, -2.6, 6.0, b, [J(.5 + 1.3, 4.1, 1.6, 1.2, n=2, cq=0x3a4550)], [], lados([J(1.5, 4.5, 1.2, 1.0, n=2, cq=g)]), [], y0=3.8, suj=.4); lona(p, 1.35, 3.7, 5.2, -2.6, .7, 0x2a58b8); calhetao(p, 1.0, x0, (6.0, -2.2), (6.4, -D - .2), 0x8a8c89)
    solido(p, x0, L, -D, 0, -1, 7); solido(p, 0, .28, -6.5, .2, -1, 3.1); solido(p, 0, x0, -D, -6.5, -1, 6); solido(p, L, L + 1, -3.6, -1.2, -1, 1.6)
def fundobranco(p): # bloco de dois pisos no fim do pátio
    L, D = p.L, p.D; b = 0xe2e3e0; g = 0x9aa0a1; corpo(p, 0, L, -D, 0, 6.3, b, [*jan((1.0, 5.6), 4.3, 2.0, 1.2, 4, g), *jan((1.0, 4.4, 7.6), 1.2, 1.9, 1.1, 3, g)], lados(jan((2, ), 4.3, 1.4, 1.1, 2)), lados(jan((2,), 4.3, 1.4, 1.1, 2)), suj=.5); telha(p, (-.5, 6.35, .6), (L + .4, 6.35, .6), (L + .4, 6.95, -D - .3), (-.5, 6.95, -D - .3), 0x878986, 'fibro'); p.quad((-.5, 6.3, 0), (L + .4, 6.3, 0), (L + .4, 6.3, .6), (-.5, 6.3, .6)); p.mat('reboco', b); p.quad((L, 6.3, -D), (0, 6.3, -D), (0, 6.93, -D), (L, 6.93, -D)); [p._p([(x, 6.3, 0), (x, 6.3, -D), (x, 6.93, -D)], [(s, 0, 0)] * 3, [(0, 0), (6, 0), (6, 1)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((0, -1), (L, 1))]; solido(p, 0, L, -D, 0, -1, 6.5)
TAB = 0x7a4a2c
def salvatore(p): # sobrado com varandas de vidro fumê, painel de pedra ferro, barbearia, CDL e estúdio de pilates; x = 74,4 - s
    L, D = p.L, p.D; b = W_; m = 0x3a231c; y2 = 4.0
    corpo(p, 0, L, -D, 0, y2, b, [V_(2.4, .12, 2.25, 2.7, n=4, pf=2, cq=PR, ramo=1), V_(7.75, .12, 1.5, 2.5, n=1, cq=0xd9dbd9, ramo=2), V_(9.65, .12, 1.5, 2.45, n=2, pf=1, cq=0xdfe1df, ramo=2)], [], lados([J(6, 1.2, 1.4, 1.1, n=2, cq=PR), J(11, 1.2, 1.4, 1.1, n=2, cq=PR)]), [J(4, 1.2, 1.6, 1.1, n=2, fino=1)], suj=.4)
    with nivel(p, y2):
        corpo(p, 0, L, -D, -1.6, 2.5, b, [P_(1.75, 1.1, 2.15, pc=m), P_(3.35, .8, 2.15, pc=m), P_(9.3, 1.8, 2.15, pc=m)], [], lados([J(3.4, .6, 1.0, 1.5, n=1, cq=m), J(7, .9, .6, .6, n=1, cq=m), J(10, .7, 1.2, 1.3, n=2, cq=m), J(13, .7, 1.2, 1.3, n=2, cq=m)]), lados([J(3, .9, 1.4, 1.1, n=2, cq=m), J(7, .9, 1.4, 1.1, n=2, cq=m)]), y0=0, suj=.3)
        p.mat('ladrilho', 0x9a8c7c); p.quad((0, .02, 0), (L, .02, 0), (L, .02, -1.6), (0, .02, -1.6)); p.mat('reboco', b, 3); p.cx(0, L, 2.1, 2.5, -.25, 0, 0, ''); p.cx(L - .16, L, 0, 2.5, -1.6, 0, 0, 'b')
        for x in (.0, 2.95): p.cx(x, x + .33, 0, 2.1, -.28, 0, 0, 'bc')
        for x0, x1 in ((.33, 2.95), (3.28, 5.4), (7.6, L - .16)):
            p.mat('tijovidro', 0x4c535a); p.quad((x0, .1, -.1), (x1, .1, -.1), (x1, .98, -.1), (x0, .98, -.1)); p.quad((x1, .1, -.12), (x0, .1, -.12), (x0, .98, -.12), (x1, .98, -.12)); fx(p, 0x2a2c2e, x0, x1, .98, 1.03, -.14, -.07); fx(p, 0x2a2c2e, x0, x1, .05, .1, -.14, -.07)
        with p.lado('e', 0, L, -1.6, 0): p.mat('tijovidro', 0x4c535a); p.quad((0, .1, -.1), (1.35, .1, -.1), (1.35, .98, -.1), (0, .98, -.1))
        beiral(p, 0, L, -D, 0, 2.5, .5, 1.25, 0xe2e0da, 0xe6e4de, topo=0); quatro_aguas(p, 0, L, -D, 0, 3.0, 2.3, 1.3, 0x8b7a70, forro=0x77736c, calhas=0)
    pedras(p, 5.4, 7.6, 3.98, 6.5, .5, 4); p.mat('casca', 0x7c5d3e, 7); p.cx(5.4, 7.6, 3.98, 6.5, -1.6, .5, 0, 'f')
    with p.lado('e', 5.38, 7, -1.6, .5): pedras(p, 0, 2.1, 3.98, 6.5, 0, 4)
    fx(p, 0x8a6a4c, 0, 2.15, .12, 3.0, 0, .05, mt='madeira'); fx(p, 0x3c231b, .75, 1.6, .14, 2.35, .05, .09, mt='madeira'); fx(p, 0xb9bbbd, 1.42, 1.47, 1.0, 1.6, .09, .14)
    for x in (2.15, 4.7): fx(p, 0x3b3835, x, x + (.22 if x < 3 else .75), .12, 2.95, 0, .05, mt='granito')
    fx(p, 0x52478f, -.05, 2.1, 3.02, 3.98, 0, .4); fx(p, 0xe08c3a, -.05, .12, 3.02, 3.98, .4, .412, t='t'); fx(p, 0x57a86a, .12, .22, 3.02, 3.98, .4, .412, t='t'); texto(p, 'CDL', 1.05, 3.55, .27, .4, 0xf0f0f4, larg=.6); texto(p, 'São Ludgero', 1.35, 3.33, .13, .4, 0xf0f0f4, larg=.85); face(p, [(.42, 3.5), (.7, 3.42), (.86, 3.62), (.62, 3.78), (.4, 3.74)], .412, 'liso', 0xd8d6ea)
    fx(p, 0x1c1d1f, 2.1, 6.35, 3.02, 3.98, 0, .4); letra(p, 'SALVATORE', 4.25, 3.32, .36, .4, 0xf2efe8, 2.45, .02); texto(p, 'BARBEARIA', 4.25, 3.77, .1, .4, 0xd0663a, larg=.8); [refletor(p, x, 3.98, .3, .5, .3) for x in (.6, 1.7, 3.1, 5.0)]
    fx(p, 0xeceae5, 7.75, L - .1, 3.02, 3.75, 0, .12); fx(p, 0x7f858a, 9.1, L - .1, 3.05, 3.72, .12, .14, t='t'); texto(p, 'Pilates', 10.3, 3.24, .32, .14, 0xf5f5f5, larg=1.3)
    fx(p, 0xe8e6e0, 7.8, 8.4, .14, 2.55, -.2, .55, mt='alu'); fx(p, 0xb2302c, 6.2, 6.55, 1.6, 1.95, 0, .02); fx(p, 0xeeeeec, 6.24, 6.51, 1.64, 1.91, .02, .025)
    p.mat('concreto', 0xc7c2b8); p.cx(-.1, L, -.8, .12, 0, 1.1, 0, 'b'); split(p, 4.1, y2 + 1.75, -1.6); descida(p, .12, .2, 6.4, .06); solido(p, 0, L, -D, 0, -1, 7)
def patiosalva(p): # vagas de paralelepípedo com faixas amarelas e a placa redonda pendurada no pórtico; x = 77,6 - s
    L = p.L; q = lambda s: 77.6 - s; tapete(p, 0, L, -4.6, .25, 'concreto', 0xb8ae9b, .012, 3); p.mat('liso', 0xc9b45c)
    for s in (74.6, 72.1, 69.6, 67.1, 64.6): p.cx(q(s) - .06, q(s) + .06, .02, .032, -3.3, .2, 0, 'b')
    x = q(63.5); k = 0x232528; p.mat('liso', k); p.cx(x - .06, x + .06, -.4, 3.5, -.36, -.24, 0, 'b'); p.cx(x - 2.2, x + .06, 3.4, 3.52, -.36, -.24, 0, ''); p.tubo([(x - 1.75, 2.85, -.42), (x - 1.75, 2.85, -.18)], .62, 20, 0, 1); [letra(p, t, x - 1.75, y, .24, -.18, 0xe8e6e0, .7) for t, y in (('SAL', 3.02), ('VAT', 2.73), ('ORE', 2.44))]; fx(p, k, x - 1.79, x - 1.71, 3.4, 3.5, -.34, -.26); solido(p, x - .08, x + .08, -.4, -.2, -1, 3)
    for s in (72.4, 71.9, 69.9, 69.2, 68.4, 67.7): planta(p, 'buxinho', q(s), -3.9, .5)
    for i in range(6): planta(p, 'tufo', .12, -.4 - i * .7, .9)
def portaomadeira(p): # portão de tábua escura com chapéu de telha, entre a loja e a barbearia
    L = p.L; m = 0x4a2f25; fx(p, 0x745540, 0, L, -.6, 2.75, -.25, -.1, mt='madeira'); fx(p, m, .1, L - .35, .05, 2.45, -.1, -.02, mt='madeira'); w = (L - .45) / 2
    for i in (0, 1): x = .1 + i * w; p.mat('madeira', 0x3b241c); p.quad((x + .1, .2, 0), (x + .22, .2, 0), (x + w - .1, 2.3, 0), (x + w - .22, 2.3, 0)); p.quad((x + w - .22, .2, .005), (x + w - .1, .2, .005), (x + .22, 2.3, .005), (x + .1, 2.3, .005))
    fx(p, 0xe2e0da, -.05, L, 2.75, 2.95, -.4, .15, mt='reboco'); telha(p, (-.1, 2.95, .35), (L + .05, 2.95, .35), (L + .05, 3.45, -1.0), (-.1, 3.45, -1.0), 0x967c70); fx(p, 0xc8a53a, 1.2, 1.5, 1.95, 2.05, 0, .01); solido(p, 0, L, -.3, 0, -1, 3)
def eletrocel(p): # esquina com a Trombock: loja de faixa azul corrida, apartamentos com sacadas chanfradas de vidro verde, miolo mais baixo manchado; x = 107 - s
    L, D = p.L, p.D; b = 0xe7e6e2; q = lambda s: 107 - s; az = 0x3c6898; y1 = 2.95; y2 = 4.3; F = 2.85; rec = .95
    vs = [V_(q(105.9), .75, 2.6, 2.1, n=3, cq=az, ramo=3), V_(q(101.1), .75, 3.2, 2.1, n=2, cq=az, ramo=3), V_(q(95.7), .1, 3.4, 2.75, n=4, pf=2, cq=0x2c2f31, ramo=3), R_(q(91.3), 3.1, 2.6, pc=0xeae9e5), V_(q(87.2), .5, 1.2, 2.2, n=1, cq=PR, ramo=3), R_(q(85.8), 2.9, 2.75, pc=0x3d7a4c), R_(q(81.7), 2.9, 2.6, pc=0xe2e3e2)]
    ve = [V_(D - 2.5, .75, 1.9, 2.1, n=2, cq=az, ramo=3), V_(D - 7.0, .1, 3.7, 2.75, n=4, pf=2, cq=0x2c2f31, ramo=3), V_(D - 11.2, .9, 2.5, 1.9, n=2, cq=az, ramo=3), R_(D - 14.4, 2.3, 2.5, pc=0xe9e8e4), P_(D - 15.9, .9, 2.2, pc=0x55392c)]
    corpo(p, 0, L, -D, 0, y1, b, vs, [], ve, [], suj=.5)
    for x, w in ((q(105.9), 2.6), (q(101.1), 3.2)): fx(p, az, x - .14, x, .62, 2.9, 0, .04); fx(p, az, x + w, x + w + .14, .62, 2.9, 0, .04); fx(p, az, x, x + w, .62, .75, 0, .05)
    fx(p, az, q(95.7) - .2, q(95.7), .0, 2.9, 0, .05); fx(p, az, q(92.3), q(92.3) + .2, .0, 2.9, 0, .05); fx(p, az, -.03, q(90.9), -.2, .12, 0, .03); p.mat('ladrilho', 0xa98a7c); p.cx(q(88.1), q(87.3), 0, y1, 0, .03, 0, 't'); p.cx(q(91.0), q(90.4), 0, y1, 0, .03, 0, 't')
    for s in (102.5, 96.2, 82.4): p.mat('reboco', b, 2); p.cx(q(s) - .2, q(s) + .2, -.4, y1, 0, .4, 0, 'tb')
    # faixa azul, com o canto redondo
    t = np.linspace(0, math.pi / 2, 5); C = [(-.55, -D)] + [(-.55 + .75 * (1 - math.sin(math.pi / 2 - a)), -.2 + .75 * (1 - math.cos(math.pi / 2 - a)) if 0 else -.2 + .75 * math.sin(a)) for a in t] + [(L, .55)]; p.mat('liso', AZ); p.corre([(-.5, 2.88), (0, 2.88), (0, y2), (-.5, y2)], C, 1, 0); p.mat('zinco', 0xdfe3e6); p.corre([(-.5, y2), (.02, y2), (.02, y2 + .04), (-.5, y2 + .04)], C, 0, 0); [fx(p, 0x1743b4, q(s), q(s) + .02, 2.9, y2, .55, .555, t='t') for s in (103, 98.4, 93.8, 89.4, 82.6, 80)]
    p.mat('concreto', 0xa5a198); p.quad((-.5, y2 + .01, .5), (L, y2 + .01, .5), (L, y2 + .01, -D), (-.5, y2 + .01, -D))
    def letreiro(w): # caixa branca com o nome lido na fachada, sem o desenho da marca
        fx(p, 0xeceded, 0, w, 2.98, y2 + .1, 0, .3); letra(p, 'ELETROCEL', w / 2, 3.6, .42, .3, 0x1f3f98, w * .84, .03); fx(p, 0x1f3f98, w * .08, w * .92, 3.44, 3.48, .3, .31, t='t'); recado(p, w * .1, w * .9, 3.12, 3.36, .3, 0x3a5aa8, 1)
    for x, w in ((q(104.6), 3.2), (q(87.6), 3.6)): p.peca(('let',), x, 0, .55, lambda: letreiro(3.6), est(w / 3.6))
    with p.lado('e', 0, L, -D, 0):
        p.peca(('let',), D - 7.0, 0, .55, lambda: letreiro(3.6))
    # corpo dos apartamentos: C na esquina, B no meio (um piso a menos), A no fim
    xb, xa = q(95.6), q(86.0); v = lambda *a, **k: J(*a, cq=0xc9d0ce, fino=1, **k); gv = 0x7fb0a4
    with nivel(p, y2):
        corpo(p, rec, xb, -D, -rec, 2 * F + .25, b, [v(.6, .1, 2.0, 2.05, n=2, ps=0), v(4.5, 1.6, .7, .45, n=1), v(6.6, .75, 1.75, 1.3, n=3), v(1.3, F + .15, 2.0, 2.05, n=2, ps=0), v(7.0, F + .15, 1.9, 2.05, n=2, ps=0)], [], [v(1.6, .9, 1.6, 1.2, n=2), v(5.2, 1.3, 1.0, .9, n=1), v(7.4, .1, 2.2, 2.05, n=2, ps=0), v(12.2, .1, 2.2, 2.05, n=2, ps=0), v(4.9, F + .15, 1.6, 2.05, n=2, ps=0), v(6.9, F + 1.4, .7, .5, n=1), v(11, F + .15, 2.0, 2.05, n=2, ps=0)], lados([J(2, 1, 1.4, 1.1, n=2), J(6, 1, 1.4, 1.1, n=2), J(2, F + 1, 1.4, 1.1, n=2), J(6, F + 1, 1.4, 1.1, n=2)]), y0=0, suj=.6)
        platibanda(p, rec, xb, -D, -rec, 2 * F + .2, .45, b)
        with p.em(mv(xb, 0, 0)): w = xa - xb; parede(p, 0, w, 0, 3.75, b, [v(1.0, .75, 1.7, 1.35, n=3), v(5.7, 1.75, .9, .5, n=1), v(7.4, .7, 1.7, 1.4, n=3)], base=0, suj=1.5); p.mat('concreto', 0x9b978e); p.quad((0, 3.0, 0), (w, 3.0, 0), (w, 3.0, -D), (0, 3.0, -D)); p.mat('reboco', 0xd6d4ce, 5, 9, 4); p.cx(-.1, w, 3.7, 3.82, -.3, .06, 0, ''); p.cx(0, 5.2, 2.55, 2.75, 0, .35, 0, 't'); p.quad((w, 0, -D), (0, 0, -D), (0, 3.7, -D), (w, 3.7, -D))
        corpo(p, xa, L, -D, -rec, 2 * F + .25, b, [v(1.4, .85, 1.6, .7, n=3), P_(5.4, .95, 2.1, pc=0xdfe0dc), v(1.2, F + .15, 1.8, 2.05, n=2, ps=0), v(5.2, F + .15, 1.8, 2.05, n=2, ps=0)], lados([J(k, y, 1.2, 1.1, n=2) for k in (3, 7, 11) for y in (1, F + 1)]), [], lados([J(2, 1, 1.4, 1.1, n=2), J(5, F + 1, 1.4, 1.1, n=2)]), y0=0, suj=.7); platibanda(p, xa, L, -D, -rec, 2 * F + .2, .45, b); p.mat('reboco', b); p.quad((xa, 0, 0), (xa, 0, -rec), (xa, 3.75, -rec), (xa, 3.75, 0)); p.quad((xb, 0, -rec), (xb, 0, 0), (xb, 3.75, 0), (xb, 3.75, -rec))
        t = np.linspace(0, math.pi / 2, 5); r = 2.2; ex, ez = -.65, .6 # sacada grande que contorna a esquina
        G = [(rec, -9.2), (ex, -7.9)] + [(ex + r * (1 - math.cos(a)), ez - r + r * math.sin(a)) for a in t] + [(4.4, ez), (5.6, -rec)]
        for y, h, g in ((F - .72, .95, .62), (2 * F - .35, .85, 0)): saca(p, G, y, h, b, g)
        for a, c, o in ((6.4, 10.6, .55),): T = [(a, -rec), (a + 1.1, o), (c - .25, o), (c, -rec)]; saca(p, T, F - .72, .95, b, .62); saca(p, T, 2 * F - .35, .85, b)
        for a, c in ((xa + .3, xa + 3.9), (xa + 4.3, L - .05)): T = [(a, -rec), (a + 1.0, .5), (c - .3, .5), (c, -rec)]; saca(p, T, F - .72, .95, b, .62); saca(p, T, 2 * F - .35, .85, b)
        with p.lado('e', 0, L, -D, 0): # sacadas do lado da Trombock
            T = [(3.3, -rec), (4.0, .5), (7.0, .5), (7.3, -rec)]; saca(p, T, F - .72, .95, b, .62); saca(p, T, 2 * F - .35, .85, b); p.mat('reboco', b); p.cx(-.1, 3.1, F - .5, F + .3, -rec, .5); p.cx(-.1, 3.1, 2 * F - .3, 2 * F + .5, -rec, .5); [janela(p, dict(n=2, cq=0x9fc2b8, fino=1), x, y, .38, 1.5, h) for x in (0, 1.5) for y, h in ((.05, F - .55), (F + .3, F - .6))]
        # vidro verde em cima da faixa azul
        for a, c in (((-.5, -D + .2), (-.5, -.6)), ((-.5, -.6), (.2, .45)), ((.2, .45), (4.9, .45)), ((4.9, .45), (6.0, -rec))):
            E, w = vira(p, a, c)
            with E: p.mat('tijovidro', VD); p.quad((0, .1, 0), (w, .1, 0), (w, .85, 0), (0, .85, 0)); p.quad((w, .1, -.01), (0, .1, -.01), (0, .85, -.01), (w, .85, -.01)); fx(p, 0xcfd4d2, 0, w, .85, .9, -.03, .03); [fx(p, 0xcfd4d2, x - .02, x + .02, .04, .85, -.03, .03, t='bc') for x in np.linspace(.03, w - .03, max(2, round(w / 1.4) + 1))]
        for x in (xb - .3, rec + 4.6): p.mat('reboco', b); p.cx(x - .16, x + .16, 0, F - .7, -rec, -.35, 0, 'tb')
        p.mat('reboco', 0x55595c); p.cx(xa - 3.2, xa, 3.0, 5.6, -D + 1, -5, 0, 'b')
    for x0, x1 in ((q(106), q(102.8)), (q(102.2), q(96.5)), (q(96.0), q(95.95) + .7), (q(92.0), q(91.3))): moita(p, x0, x1, .5, .8, .24)
    with p.lado('e', 0, L, -D, 0): [moita(p, a, c, .5, .8, .24) for a, c in ((D - 2.6, D - .7), (D - 7.9, D - 7.2), (D - 11.2, D - 8.6))]
    p.mat('concreto', 0xbdb8ac); p.cx(q(95.8), q(92.2), -.5, .1, 0, .8, 0, 'b'); p.mat('liso', 0x2a5fb8); p.tubo([(q(84.6), 0, .5), (q(84.6), .8, .5)], .3, 12, 0, 1); fx(p, 0xc9cbc8, q(78.6), q(78.1), .7, 1.2, 0, .2); solido(p, 0, L, -D, 0, -1, y2); solido(p, rec, xb, -D, -rec, y2, 10.2); solido(p, xb, xa, -D, 0, y2, y2 + 3.0); solido(p, xa, L, -D, -rec, y2, 10.2)
def balizas(p): # três tocos enferrujados na ponta da calçada
    p.mat('casca', 0x5e3a2a); [p.tubo([(x, -.3, z), (x + .04, .85, z)], .07, 7, 0, 1) for x, z in ((.3, -.9), (.55, 0), (.9, .9))]
def jcs(p): # esquina seguinte da Trombock: térreo de canjiquinha clara sob marquise, moradia em cima com varanda de balaústres; x = 140,3 - s, a Trombock fica à direita
    L, D = p.L, p.D; b = CR; pd = 0xdfd8cd; ma = 0x8a5f45; h1 = 2.75; g = 0xa9b3b6; V = 2.5; Z = 4.7
    corpo(p, 0, L, -D, 0, h1, pd, [dict(t='j', x=.55, y=.95, w=.95, h=1.45, n=1, cq=PR, fino=1)], [dict(t='h', x=1.75, y=.05, w=2.0, h=2.45, d=.12), V_(4.7, .05, 1.9, 2.4, n=3, pf=1, cq=PR, ramo=1), V_(7.6, .05, 1.9, 2.4, n=2, pf=1, cq=0xb8bcbb, ramo=2), V_(10.6, .1, 2.2, 2.4, n=2, pf=1, cq=0x7fa58c, ramo=2)], [], [], mat='tijolo', suj=.3)
    fx(p, 0xe9e7e1, 0, L + .03, -.5, .16, 0, .03, mt='reboco', t='t')
    with p.lado('d', 0, L, -D, 0): V_1 = dict(n=3, pf=1, cq=PR, ramo=1); pecas.vitrine(p, V_1, 1.75, .05, -.12, 2.0, 2.45); p.mat('reboco', 0xe8e5de); p.cx(.0, 1.72, .15, .95, 0, .03, 0, 't'); p.cx(3.78, 4.5, .15, 2.6, 0, .03, 0, 't'); fx(p, 0x1d1e1f, .2, 1.6, 1.3, 2.4, .0, .07); letra(p, 'JCS', .9, 1.86, .36, .07, 0xc2a24e, .95, .02); recado(p, .4, 1.45, 1.42, 1.74, .07, 0xcfc6a8, 2); fx(p, 0x1d1e1f, 3.85, 4.4, 1.5, 2.35, .03, .08); fx(p, 0xc9a98a, 6.85, 7.4, .1, h1, 0, .04, mt='reboco'); fx(p, 0x9db8a0, 10.2, D, .05, h1, 0, .035, mt='reboco', t='t') if 0 else None
    p.mat('reboco', LJ); p.cx(-.1, L + .75, h1, h1 + .13, -D, .7, 0, ''); p.mat('reboco', 0xe6ddcb); p.quad((-.1, h1 - .004, -D), (L + .7, h1 - .004, -D), (L + .7, h1 - .004, .66), (-.1, h1 - .004, .66))
    y = h1 + .13; H = 6.85; xv = L - V # o vão da varanda come a quina
    ar = lambda *a, **k: J(*a, cq=g, fino=1, **k)
    parede(p, 0, xv, y, H, b, [ar(3.85, 4.5, 1.15, 1.35, n=2), ar(6.5, 5.3, .65, .5, n=1), ar(8.1, 4.45, 1.35, 1.4, n=2), *[J(x, 3.1, w, .42, n=max(1, round(w / .7)), cq=0xcdc9bd, fino=1) for x, w in ((1.4, .7), (3.9, 1.0), (7.3, 1.3))]], base=0, suj=.4); parede(p, xv, L, y, 4.1, b, [J(xv - .8 + .9, 3.1, 1.9, .42, n=2, cq=0xcdc9bd, fino=1)], base=0, suj=.4)
    with p.lado('d', 0, L, -D, 0): parede(p, Z, D, y, H, b, [ar(5.2, 4.5, 1.2, 1.35, n=2), P_(8.3, 1.9, 2.2, pc=0x9fb0ae) | dict(y=4.1), ar(7.2, 4.6, .8, 1.2, n=1), ar(12.0, 4.6, 1.0, 1.2, n=1)], base=0, suj=.4); parede(p, 0, Z, y, 4.1, b, [J(1.5, 3.1, 1.2, .42, n=2, cq=0xcdc9bd, fino=1)], base=0, suj=.4)
    with p.lado('e', 0, L, -D, 0): parede(p, 0, D, y, H, b, lados([ar(3, 4.6, .9, 1.1, n=1), ar(6.2, 4.9, .6, .7, n=1), ar(8.0, 4.9, .6, .7, n=1), ar(10.2, 4.45, 2.3, 1.4, n=3)]), base=0, suj=.4); [split(p, x, 4.55 if x > 8 else 4.4, 0) for x in (4.9, 7.2, 9.3)]
    with p.lado('f', 0, L, -D, 0): parede(p, 0, L, y, H, b, lados([ar(2, 4.5, 1.3, 1.2, n=2), ar(8, 4.5, 1.3, 1.2, n=2)]), base=0, suj=.4)
    p.mat('ladrilho', 0xa8937e); p.quad((xv, 4.1, 0), (L, 4.1, 0), (L, 4.1, -Z), (xv, 4.1, -Z)); vd = 0xe3d3b8
    with p.em(mv(xv, 0, 0)): parede(p, 0, V, 4.1, H, vd, [P_(.5, 1.6, 2.1, pc=0x5a4a42) | dict(y=4.12)], z=-Z, base=0, suj=.2)
    with p.em(mv(xv, 0, 0, math.pi / 2)): parede(p, 0, Z, 4.1, H, vd, [P_(1.0, .9, 2.1, pc=0x6a4a38) | dict(y=4.12), J(2.7, 5.4, .8, .5, n=1, cq=0x8b8f8e, fino=1)], base=0, suj=.2)
    p.mat('reboco', b); p.cx(L - .3, L, 4.1, 6.5, -.3, 0, 0, 'bc'); p.cx(L - .28, L, 4.1, 6.5, -2.75, -2.45, 0, 'bc'); p.cx(xv, L, 6.45, H, -.3, 0, 0, 'ec'); p.cx(L - .28, L, 6.45, H, -Z, -.3, 0, 'c')
    for a in (xv, L - .3): sg = 1 if a == xv else -1; p._p([(a, 6.45, .0), (a + sg * .35, 6.45, .0), (a, 6.1, .0)], [(0, 0, 1)] * 3, [(0, 0), (1, 0), (0, 1)], [(0, 2, 1) if sg > 0 else (0, 1, 2)])
    p.mat('reboco', 0xe6dcc6); p.quad((xv, H - .01, -Z), (L, H - .01, -Z), (L, H - .01, 0), (xv, H - .01, 0))
    balaustre(p, xv, L - .3, 4.1, .62, 0xe0d4bb, -.15); fx(p, 0xeceae4, xv, L - .3, 4.95, 5.0, -.17, -.13); fx(p, 0xeceae4, xv, L - .3, 4.82, 4.86, -.17, -.13)
    with p.lado('d', 0, L, -D, 0):
        for a, c in ((.3, 2.45), (2.75, Z)): balaustre(p, a, c, 4.1, .62, 0xe0d4bb, -.14); fx(p, 0xeceae4, a, c, 4.95, 5.0, -.16, -.12); fx(p, 0xeceae4, a, c, 4.82, 4.86, -.16, -.12)
        p.mat('reboco', b); p.cx(7.0, 11.6, 3.85, 4.1, 0, 1.0, 0, 't'); balaustre(p, 7.0, 11.6, 4.1, .62, 0xe0d4bb, .9); fx(p, 0xeceae4, 7, 11.6, 4.95, 5.0, .87, .93); [fx(p, b, x, x + .12, 4.1, 4.75, 0, .9, mt='reboco') for x in (7.0, 11.48)]; p.mat('fibro', 0xc9c8c2); p.quad((6.9, 6.35, 1.6), (11.8, 6.35, 1.6), (11.8, 6.75, 0), (6.9, 6.75, 0)); p.quad((11.8, 6.33, 1.6), (6.9, 6.33, 1.6), (6.9, 6.73, 0), (11.8, 6.73, 0)); fx(p, 0xb9bab5, 6.9, 11.8, 6.12, 6.35, 1.58, 1.62); split(p, 9.0, 3.0, 0); split(p, 6.4, 3.05, 0)
        fx(p, LJ, 0, D, 3.94, 4.04, 0, .05, mt='reboco', t='t')
    fx(p, LJ, 0, L + .05, 3.94, 4.04, 0, .05, mt='reboco', t='t'); split(p, 9.4, 3.0, 0); p.mat('zinco', 0x8f9493); antenao(p, 6.6, 3.55, .55, .42, -.4)
    beiral(p, 0, L, -D, 0, H, .72, 1.35, 0xe9e0cd, 0xe3dac8, topo=0); quatro_aguas(p, 0, L, -D, 0, H + .74, 1.7, 1.42, ma, forro=0x70503c, calhas=0); p.mat('liso', 0x4a4d50); p.tubo([(.1, .2, .06), (.1, 6.9, .06)], .04, 5); solido(p, 0, L, -D, 0, -1, 8)
def muroliso(p): # muro branco alto com capa e rodapé cor de tijolo claro; portão de chapa com gradil; mureta com gradil; x = 162,3 - s
    L = p.L; q = lambda s: 162.3 - s; o = 0xc07a48; b = 0xe8e4dd; a = q(151.4); mureta(p, a, L, 3.55, b, capa=o); fx(p, o, a, L, -.3, .25, 0, .02, mt='reboco', t='t'); fx(p, 0xb9bcba, q(141.3), q(140.8), 1.5, 2.0, 0, .12); solido(p, a, L, -.2, 0, -1, 3.6)
    E, w = vira(p, (a, -13), (a, 0))
    with p.em(mv(a, 0, -13, -math.pi / 2)): mureta(p, 0, 13, 3.4, b, capa=o); solido(p, 0, 13, -.2, 0, -1, 3.4)
    c = q(154.6); mureta(p, 0, c, 1.55, b); fx(p, o, 0, c, -.3, .25, 0, .02, mt='reboco', t='t'); barras(p, 0, c, 1.62, 2.4, 0xd5d8da, -.08, .12); solido(p, 0, c, -.2, 0, -1, 2.3)
    ondulada(p, c + .05, a - .3, .06, 1.6, -.06, 0xc3ccd0, .16, .03); ondulada(p, a - .3, c + .05, .06, 1.6, -.03, 0xc3ccd0, .16, -.03) if 0 else fx(p, 0xb3bcc0, c + .05, a - .3, .06, 1.6, -.1, -.07); barras(p, c + .05, a - .3, 1.62, 2.4, 0xd5d8da, -.08, .12); solido(p, c, a - .25, -.15, 0, -1, 2.3)
    tapete(p, c, a - .1, -15, .1, 'concreto', 0xb3ada0, .012, 3); tapete(p, 0, c, -15, -.2, 'grama', 0xffffff, .03, 3); tapete(p, a, L, -13, -.2, 'grama', 0xe8e4cc, .03, 3); planta(p, 'mang' if 0 else 'figueira', q(157.4), -9.0, .62, 1)
def casa186(p): # casa em dois níveis: corpo alto sobre a garagem, chaminé de pedra; ao lado a varanda de telha vermelha com placas de sol; x = 177,4 - s
    L, D = p.L, p.D; b = W_; m = 0x5f4330; x1 = 8.7
    corpo(p, 0, x1, -D, -1.0, 2.75, b, [dict(t='h', x=2.0, y=.5, w=4.2, h=2.15, d=.2)], [], [], [J(3, 1.2, 1.6, 1.1, n=2, fino=1)], suj=.3); p.mat('madeira', 0x8d7748); [p.peca(('rp',), 2.02 + i * .155 * 9, 0, 0, lambda: (p.mat('madeira', 0x8d7748), [p.cx(k * .155, k * .155 + .1, .5, 2.65, -1.18, -1.1, 0, 'tb') for k in range(9)])) for i in range(3)]; fx(p, 0x3b3226, 2, 6.2, .5, 2.65, -1.2, -1.19)
    p.mat('concreto', 0xb9b4a8); p.cx(6.7, 7.9, .9, 2.55, -1.0, -.93, 0, 't'); [(p.mat('tijovidro', 0x6b7a7c if (i * 3 + j * 5) % 4 else 0xd3d1c8), p.quad((6.78 + i * .28, .98 + j * .26, -.925), (7 + i * .28, .98 + j * .26, -.925), (7 + i * .28, 1.18 + j * .26, -.925), (6.78 + i * .28, 1.18 + j * .26, -.925))) for i in range(4) for j in range(6)]
    with nivel(p, 2.75):
        corpo(p, 0, x1, -D, 0, 3.95, b, [J(1.0, 1.4, 2.4, 1.6, n=2, cq=m, fino=1), J(4.7, 1.4, 2.5, 1.6, n=2, cq=m, fino=1)], [], lados([J(3, 1.4, 1.4, 1.2, n=2, cq=m)]), lados([J(3, 1.4, 1.4, 1.2, n=2, cq=m)]), y0=0, suj=.3); p.mat('reboco', b); p.quad((0, 0, -1), (x1, 0, -1), (x1, 0, 0), (0, 0, 0))
        telha(p, (-.5, 4.0, .8), (x1 + .5, 4.0, .8), (x1 + .5, 4.75, -D * .55), (-.5, 4.75, -D * .55), 0x8c7d72); telha(p, (x1 + .5, 4.0, -D - .5), (-.5, 4.0, -D - .5), (-.5, 4.75, -D * .55), (x1 + .5, 4.75, -D * .55), 0x8c7d72); fx(p, 0x5a3626, -.5, x1 + .5, 3.83, 4.0, .72, .8, mt='madeira'); p.mat('madeira', 0xe3dfd6); p.quad((-.5, 3.9, 0), (x1 + .5, 3.9, 0), (x1 + .5, 3.9, .75), (-.5, 3.9, .75)); 
        for x, s in ((0, -1), (x1, 1)): p.mat('reboco', b); p._p([(x, 3.95, 0), (x, 3.95, -D), (x, 4.7, -D * .55)], [(s, 0, 0)] * 3, [(0, 0), (D, 0), (5, 1)], [(0, 1, 2) if s > 0 else (0, 2, 1)])
        pedras(p, 4.6, 6.4, 3.9, 5.7, -2.2, 9, .36, (0x8f7d69, 0xa28d76, 0x7d6b58, 0xae9a80)); p.mat('casca', 0xa08a72); p.cx(4.6, 6.4, 3.9, 5.7, -3.4, -2.2, 0, 'fb')
    solido(p, 0, x1, -D, 0, 2.6, 7); solido(p, 0, x1, -D, -1, -1, 2.8)
def varanda186(p): # x = 168,7 - s
    L, D = p.L, p.D; b = W_; m = 0x6a4a34; y = 1.5; p.mat('reboco', b, 2); p.cx(0, L, -1.5, y, -D, .1, 0, 'b'); laje(p, 0, L, -2.6, .1, y + .004, 0xb39b86)
    with nivel(p, y):
        corpo(p, 0, L, -D, -2.0, 3.3, b, [P_(.15, 1.35, 2.35, pc=m, n=2), J(2.6, .5, 2.5, 1.9, n=2, cq=m, fino=1)], lados([J(2, .9, 1.4, 1.2, n=2, cq=m), J(6, .9, 1.4, 1.2, n=2, cq=m)]), [], lados([J(2, .9, 1.4, 1.2, n=2, cq=m)]), y0=0, suj=.3); p.mat('reboco', b); p.cx(L - .28, L, 0, 3.0, -.3, 0, 0, 'bc'); p.cx(-.02, L, 2.95, 3.3, -.3, 0, 0, ''); p.cx(-.02, .15, 0, 3.3, -2, 0, 0, 'b'); fx(p, 0x5f6366, L + 1.35, L + 1.42, 0, 3.1, -.1, -.03); quatro_aguas(p, 0, L + .6, -D, 0, 3.35, 1.25, .8, 0x94786c, forro=0x5a3626, calhas=0)
        p.mat('tijovidro', 0x20262f) # placas pretas no pano da frente
        k = 1.25 / ((D + 1.6) / 2)
        for i in range(3): x = 1.6 + i * 1.15; p.quad((x, 3.35 + k * 1.7 + .07, .8 - 1.7), (x + 1.05, 3.35 + k * 1.7 + .07, .8 - 1.7), (x + 1.05, 3.35 + k * 3.4 + .07, .8 - 3.4), (x, 3.35 + k * 3.4 + .07, .8 - 3.4)) if i < 3 else None
        texto(p, '186', 1.85, 1.9, .2, -2.0, 0x8b8d8c, larg=.45)
    solido(p, 0, L, -D, .1, -1, 1.55); solido(p, 0, L, -D, -2, 1, 5)
def frente186(p): # jardim alto preso por mureta de frisos, portãozinho entre pilares, rampa de paralelepípedo e muro que desce; x = 178,2 - s
    L = p.L; q = lambda s: 178.2 - s; b = 0xe2e0da; a = q(169.6); mureta(p, a, L, 1.5, b, capa=0xd6d4cd); fx(p, 0xf2f1ec, a + .1, a + 3.4, 1.0, 1.05, 0, .015); fx(p, 0xf2f1ec, a + 4.4, L, 1.0, 1.05, 0, .015); fx(p, 0xf2f1ec, a + .1, a + 3.0, .6, .65, 0, .015); fx(p, 0xf2f1ec, a + 4.0, L, .6, .65, 0, .015)
    for u in (0, .4): p.mat('liso', 0xf2f1ec); p.quad((a + 3.0 + u, .6 + u, .016), (a + 3.06 + u, .6 + u, .016), (a + 3.56 + u * .9, 1.05 + u * .1, .016), (a + 3.5 + u * .9, 1.05 + u * .1, .016)) if u == 0 else None
    p.mat('reboco', b); p.quad((a, -.5, -4), (a, -.5, 0), (a, 1.5, 0), (a, 1.5, -4)); tapete(p, a, L, -3.4, -.15, 'grama', 0xffffff, 1.47, 3); solido(p, a, L, -3.4, 0, -1, 1.5)
    for s, r, c, z in ((169.0, .33, 0x4c6a2c, -.8), (168.3, .42, 0x4c6a2c, -1.2), (167.5, .4, 0x8a5a38, -.8), (166.7, .36, 0x4c6a2c, -.9), (165.7, .3, 0x5d7434, -1.1), (165.0, .3, 0x5d7434, -.9), (163.8, .52, 0x4c6a2c, -1.1), (162.85, .5, 0x4c6a2c, -1.0)): bolota(p, q(s), 1.48, z, r, c)
    for x in (q(170.75), q(169.75)): p.mat('reboco', 0xecebe6); p.cx(x - .14, x + .14, -.5, 2.45, -.32, .06, 0, 'b')
    x = q(170.6); p.mat('tijovidro', 0x7d8a88); p.quad((x, .15, -.1), (x + .7, .15, -.1), (x + .7, 2.2, -.1), (x, 2.2, -.1)); fx(p, 0x5f6568, x, x + .7, 2.2, 2.26, -.13, -.07); solido(p, q(170.9), q(169.6), -.3, .05, -1, 2.4)
    tapete(p, q(177.3), q(170.9), -6.6, .2, 'concreto', 0xb8b0a0, .015, 2.5); p.mat('concreto', 0xa69e8f); p.quad((q(177.3), .02, -4.2), (q(170.4), .02, -4.2), (q(170.4), .42, -7.6), (q(177.3), .42, -7.6))
    x = q(177.55); p.mat('reboco', 0xd9d8d3, 3, 9, 3)
    P = [(-7.0, 2.35), (-4.6, 2.35), (-3.6, 1.6), (0, 1.15)]
    for (z0, h0), (z1, h1) in zip(P, P[1:]): p.quad((x + .1, -.5, z1), (x + .1, -.5, z0), (x + .1, h0, z0), (x + .1, h1, z1)); p.quad((x - .1, -.5, z0), (x - .1, -.5, z1), (x - .1, h1, z1), (x - .1, h0, z0)); p.quad((x - .14, h0, z0), (x - .14, h1, z1), (x + .14, h1, z1), (x + .14, h0, z0))
    p.quad((x - .1, -.5, 0), (x + .1, -.5, 0), (x + .1, 1.15, 0), (x - .1, 1.15, 0)); solido(p, x - .1, x + .1, -7, 0, -1, 1.6); fx(p, 0x8a4a2e, x + .1, x + .16, .75, 1.3, -1.1, -.5, mt='alu')
def divisa(p): # canteiro estreito com gradil branco entre a rampa da 186 e a casa da esquina; x = 181,2 - s
    L = p.L; tapete(p, 0, L - .1, -3.4, .1, 'casca', 0xa39a89, .02, 2.5); barras(p, .1, L - .1, .1, 1.15, 0xeceae6, -3.3, .12, .05); tapete(p, .1, L - .1, -8, -3.4, 'grama', 0xe8e6cc, .03, 3); canteiro(p, .3, L - .3, -5.4, -3.9, 4, 51, .3, ('azaleia', 'vasocapim', 'hortensia', 'ligustro')); solido(p, .1, L - .1, -3.4, -3.2, -1, 1.2)
# ================= lado noroeste (e) =================
def murovelho(p): # muro de cimento manchado do clube antigo, cerca de ripas tortas, capim alto e os três ciprestes; x = s - 32,6
    L = p.L; a = 6.0; mureta(p, a, L, 1.55, 0xb9b6ac, 'reboco', e=.18, capa=0x77746b); solido(p, a, L, -.2, 0, -1, 1.6); r = np.random.default_rng(3); p.mat('caiado', 0x9d988a)
    for x in np.arange(.1, a - .1, .19): k = float(r.uniform(-.04, .04)); p.quad((x, .02, 0), (x + .09, .02, 0), (x + .09 + k, 1.15 + k, 0), (x + k, 1.15 + k, 0)); p.quad((x + .09, .02, -.02), (x, .02, -.02), (x + k, 1.15 + k, -.02), (x + .09 + k, 1.15 + k, -.02))
    [p.cx(0, a, y, y + .07, -.06, -.02, 0, '') for y in (.3, .85)]; solido(p, 0, a, -.1, .05, -1, 1.1)
    tapete(p, 0, a, -11, -.1, 'grama', 0xe2e4c4, .04, 3); tapete(p, a, L - .2, -3.6, -.2, 'grama', 0xe2e4c4, 1.0, 3); [planta(p, 'tufo', float(r.uniform(.4, a - .3)), float(r.uniform(-4, -.6)), float(r.uniform(1.0, 1.8))) for _ in range(12)]; [planta(p, 'tufo', a + .5 + i * 1.05, -.6 - .3 * (i % 3), 1.0) for i in range(9)]
def ciprestes(p): # copas largas e escuras encostadas umas nas outras (árvores do jogo)
    for x, z, k, t in ((.4, -.4, 1.5, 'ligustro'), (3.0, .2, 1.7, 'ligustro'), (5.3, .6, 1.4, 'ligustro'), (1.8, -2.4, 1.6, 'ligustro'), (4.4, -2.0, 1.5, 'ligustro')): planta(p, t, x, z, k, 1); solido(p, x - .25, x + .25, z - .25, z + .25, -1, 4)
    p.mat('casca', 0x5a4636); p.cx(.3, .5, -.6, .1, -.5, -.3)
def clube(p): # construção baixa abandonada: moldura verde, painel branco pichado, faixas cor de tijolo entre pilaretes e a placa de concreto em pé; x = s - 38,7
    L, D = p.L, p.D; v = 0x4f6a45; b = 0xdedfda; t = 0xb8604e; y = 1.0; p.mat('casca', 0x7d7a70); p.cx(0, L, -1, y, -D, .05, 0, 'b')
    with nivel(p, y):
        corpo(p, 0, L, -D, 0, 3.3, b, [], lados([J(1.5, 1.4, 1.2, .8, n=2, cq=0x6f7672)]), [], lados([J(2, 1.4, 1.4, .8, n=2, cq=0x6f7672)]), y0=0, suj=1.4); fx(p, v, -.15, L - .8, 3.12, 3.5, -D - .1, .35, mt='caiado'); fx(p, v, -.05, .28, 0, 3.12, 0, .16, mt='caiado', t='tb'); fx(p, v, .28, 4.5, .0, .3, 0, .1, mt='caiado', t='t')
        for x in (4.45, 5.75, 6.35, 7.05): fx(p, v, x, x + .16, 0, 3.12, 0, .2, mt='caiado', t='tb')
        for a, c in ((4.61, 5.75), (5.91, 6.35), (6.51, 7.05), (7.21, 7.7)): fx(p, t, a, c, 2.15, 3.12, 0, .02, mt='reboco', t='t')
        folha_(p, 4.66, .05, .52, 2.05, 0xe6e6e1, .02); folha_(p, 5.2, .05, .52, 2.05, 0xe6e6e1, .02); [fx(p, 0x3f4746, a, c, 1.55, 2.1, 0, .03, mt='tijovidro', t='t') for a, c in ((5.93, 6.33), (7.23, 7.68))]
        fx(p, 0x4d93ab, 2.05, 3.15, 2.05, 2.72, 0, .03); face(p, [(2.45, 2.2), (2.8, 2.18), (2.88, 2.45), (2.7, 2.6), (2.42, 2.52)], .035, 'liso', 0xd4dde0); p.mat('liso', 0x3f6fb0)
        for x, yy, w, a in ((1.5, 1.25, .5, .3), (1.55, 1.1, .4, 1.2), (1.8, 1.2, .35, 1.9), (2.0, 1.15, .45, .7), (2.7, 1.2, .5, 1.1), (2.75, 1.35, .45, 2.2), (2.9, 1.15, .4, .2), (3.0, 1.05, .3, 1.6)):
            with p.em(mv(x, yy, .008) @ giro(a)): p.quad((-w / 2, -.015, 0), (w / 2, -.015, 0), (w / 2, .02, 0), (-w / 2, .02, 0))
        p.mat('casca', 0xa9a79f, 4, 9, 4.6); p.cx(7.75, 8.75, -1, 4.35, -.25, .35, 0, 'b'); fx(p, 0xd3d3cc, 6.9, 8.0, .0, .75, .35, .75, mt='caiado'); [fx(p, 0x55595a, 6.98 + i * .5, 7.38 + i * .5, .2, .6, .75, .76, t='t') for i in (0, 1)]
    solido(p, 0, L + .2, -D, .3, -1, 5)
def fundoclube(p): L, D = p.L, p.D; b = 0xd9d8d1; corpo(p, 0, L, -D, 0, 3.2, b, [], lados([J(2, 1.2, 1.5, 1, n=2), J(6, 1.2, 1.5, 1, n=2)]), lados([J(3, 1.2, 1.5, 1, n=2)]), lados([J(4, 1.2, 1.5, 1, n=2)])); duas_aguas(p, 0, L, -D, 0, 3.2, 1.1, .5, 0xb3b2ab, 'fibro', parede_=b, frente=0, beira=0x8f8e88); solido(p, 0, L, -D, 0, -1, 3.5) # sem referência de fachada
def torre(p): # torre de telefonia treliçada, módulos vermelhos e brancos, plataforma e antenas no alto
    N = 15; h = 3.0; a = .85
    def mod(c):
        def f():
            p.mat('liso', c)
            for k in range(4):
                with p.em(mv(0, 0, 0, k * math.pi / 2)):
                    p.cx(-a - .05, -a + .05, 0, h, a - .05, a + .05, 0, 'bc'); p.cx(-a, a, -.03, .03, a - .03, a + .03, 0, 'edb')
                    for (x0, y0), (x1, y1) in (((-a, 0), (a, h / 2)), ((a, h / 2), (-a, h))): d = nz(np.array([-(y1 - y0), x1 - x0])) * .035; q = [(x0 - d[0], y0 - d[1], a), (x1 - d[0], y1 - d[1], a), (x1 + d[0], y1 + d[1], a), (x0 + d[0], y0 + d[1], a)]; q = q if cruz(np.subtract(q[1], q[0]), np.subtract(q[3], q[0])) > 0 else q[::-1]; p.quad(*q); p.quad(*[(x, y, z - .01) for x, y, z in q[::-1]])
        return f
    for i in range(N): p.peca(('mod', i % 2), 0, i * h, 0, mod([0xb0472f, 0xd4d2ca][i % 2]))
    H = N * h; fx(p, 0x7d8284, -1.5, 1.5, H, H + .08, -1.5, 1.5, mt='zinco'); fx(p, 0x7d8284, -1.4, 1.4, H - 4.4, H - 4.34, -1.4, 1.4, mt='zinco')
    for k in range(8): b = k * math.pi / 4; x, z = 1.65 * math.cos(b), 1.65 * math.sin(b); fx(p, 0xd9dad6, x - .14, x + .14, H - (1.9 if k % 2 else 5.6), H + (.5 if k % 2 else -3.4), z - .1, z + .1)
    p.mat('zinco', 0x9a9da0); p.tubo([(0, H, 0), (0, H + 4, 0)], .05, 5); p.mat('liso', 0xe2e2de); [p.tubo([(x, y, a), (x, y, a + .35)], .5, 12, 0, 1) for x, y in ((.2, 27), (-.2, 34))]; p.mat('concreto', 0xa5a198); p.cx(-1.6, 1.6, -.8, .3, -1.6, 1.6, 0, 'b'); solido(p, -1, 1, -1, 1, -1, 45)
def casaverde(p): # casa térrea verde-clarinha de oitão, telha escura, venezianas creme e varandinha no canto; x = s - 53,4
    L, D = p.L, p.D; b = 0xdde5dc; v = 0xbccb98; c = 0xd8ccb0; y = .3; p.mat('concreto', 0xb5b1a6); p.cx(-.7, L + .9, -1.2, y, -D, .35, 0, 'b'); xv = 4.0
    with nivel(p, y):
        parede(p, 0, xv, 0, 2.75, b, [dict(t='h', x=1.0, y=.95, w=.95, h=1.2, d=.06)], base=0, suj=.4); [folha_(p, 1.0 + i * .475, .95, .475, 1.2, c, -.03) for i in (0, 1)]
        with p.lado('e', 0, L, -D, 0): parede(p, 0, D, 0, 2.75, b, base=0, suj=.4); [folha_(p, x + i * .5, .95, .5, 1.2, c, .02) for x in (2.2, 5.6, 8.3) for i in (0, 1)]; split(p, 6.9, 1.75, 0)
        with p.lado('d', 0, L, -D, 0): parede(p, 1.7, D, 0, 2.75, b, base=0, suj=.4); [folha_(p, x + i * .5, .95, .5, 1.2, c, .02) for x in (3.2, 6.6) for i in (0, 1)]; fx(p, 0x8a4f3a, 9.3, 10.3, .9, 2.1, 0, .03, mt='madeira')
        with p.lado('f', 0, L, -D, 0): parede(p, 0, L, 0, 2.75, b, lados([J(2, 1, 1.2, 1.1, n=2, fino=1)]), base=0, suj=.4)
        with p.em(mv(xv, 0, -1.7)): parede(p, 0, L - xv, 0, 2.75, v, [P_(.65, .85, 2.1, pc=0xd2c39c)], base=0, suj=.2); [folha_(p, 1.75 + i * .4, .95, .4, 1.15, c, .02) for i in (0, 1)]
        with p.em(mv(xv, 0, -1.7, 0)): p.mat('reboco', v); p.quad((0, 0, 1.7), (0, 0, 0), (0, 2.75, 0), (0, 2.75, 1.7)); p.quad((0, 2.6, 1.7), (0, 2.6, 0), (L - xv, 2.6, 0), (L - xv, 2.6, 1.7)); p.quad((0, 2.6, 0), (0, 2.6, 1.7), (L - xv, 2.6, 1.7), (L - xv, 2.6, 0))
        p.mat('reboco', b); p.cx(xv, L, 2.4, 2.75, -.12, 0, 0, ''); p.cx(L - .12, L, 2.4, 2.75, -1.7, -.12, 0, ''); p.cx(L - .22, L, -.1, 2.45, -.22, 0, 0, 'bc')
        duas_aguas(p, 0, L, -D, 0, 2.75, 1.45, .75, 0x7c6e64, parede_=b, beira=0x5c2f25); p.mat('zinco', 0xd9dcd8); p.tubo([(-.6, 2.35, .3), (-.03, 2.15, .06), (-.03, -.1, .06)], .035, 6); p.mat('liso', 0x3b3d3e); p.tubo([(L / 2 - .3, 3.9, -2), (L / 2 - .3, 4.75, -2)], .025, 4); p.cx(L / 2 - .42, L / 2 - .18, 4.55, 4.75, -2.06, -1.94)
        texto(p, '371', 2.35, 1.6, .001, 0, b, larg=.001) if 0 else fx(p, 0xb5713a, 4.7, 4.95, 1.55, 1.85, -1.7, -1.62)
    solido(p, 0, L, -D, -1.7, -1, 3.2); solido(p, 0, xv, -1.7, 0, -1, 3.2); solido(p, L - .22, L, -.22, 0, -1, 3)
def quintalverde(p): # cerca de arame, gramado com horta de terra, parabólica no toco, arvoretas e bananeiras no fundo; x = s - 49
    L = p.L; q = lambda s: s - 49; p.mat('concreto', 0x7b776e); p.cx(q(53.0), L, -.4, .13, -.08, .08, 0, 'b'); tela(p, q(53.0), L, 1.2); tela(p, .1, q(52.9), 1.1, mod=2.9)
    tapete(p, 0, L - .1, -22, -.1, 'grama', 0xffffff, .02, 4); [tapete(p, a, a + .7, -11, 0, 'concreto', 0xb1a896, .04, 2.7) for a in (.9, 2.7)]; tapete(p, q(60.3), q(61.6), -13, -.3, 'concreto', 0xc3bfb2, .05, 2.6); tapete(p, q(56.4), q(60.8), -2.6, -.9, 'concreto', 0xc3bfb2, .045, 2.2)
    r = np.random.default_rng(12); [p.peca(('pedra', i % 3), float(q(62.0) + r.uniform(0, 1.6)), .05, float(-3 - r.uniform(0, 5)), lambda: (p.mat('casca', 0x8d5b45), p.cx(-.14, .14, 0, .13, -.09, .09, 0, 'b')), mv(ry=float(r.uniform(0, 3)))) for i in range(34)]
    for z in (-6.2, -7.8, -9.4): tapete(p, q(64), q(75.5), z - .55, z + .55, 'casca', 0x7a4f3c, .1, 2.8)
    p.mat('concreto', 0xa9a498); p.cx(q(64.4), q(64.75), -.3, .75, -3.0, -2.65, 0, 'b'); antenao(p, q(64.6), 1.35, -2.8, .85, .7); p.mat('zinco', 0x8f9493); p.tubo([(q(64.6), .75, -2.8), (q(64.6), 1.35, -2.8)], .03, 5)
    for s, z, t, k, w in ((56.0, -1.5, 'ligustro', .42, 0), (57.0, -1.0, 'vasocapim', 1.1, 0), (57.7, -1.0, 'vasocapim', 1.1, 0), (58.3, -1.05, 'vasocapim', 1.0, 0), (55.3, -1.0, 'azaleia', .9, 0), (50.3, -7.4, 'bana', .62, 0), (65.4, -10.6, 'ligustro', .62, 1), (67.6, -8.4, 'touceira', .9, 0), (69.4, -7.6, 'touceira', .8, 0), (71.3, -9.2, 'touceira', .9, 0), (70.4, -12.5, 'arb', 1.5, 1), (61.8, -11.5, 'ligustro', .8, 1), (66, -14, 'ligustro', .7, 1), (72.8, -10.2, 'arb', .85, 1), (75.2, -2.6, 'arb', 1.9, 1), (78.3, -5, 'arb', .7, 1), (64, -17.5, 'bana', .95, 0), (69.8, -18, 'bana', 1.0, 0), (72.6, -19.4, 'mata2', .6, 1), (75.6, -18, 'bana', .95, 0), (78, -20, 'bana', 1.0, 0), (62, -20.5, 'mata2', .55, 1), (52, -19, 'mata2', .6, 1), (68, -23.5, 'mata2', .6, 1)): planta(p, t, q(s), z, k, w)
    with p.em(mv(L - .02, 0, 0, math.pi / 2)): mureta(p, .1, 21, 1.95, 0x7f8182, passo=2.6); solido(p, .1, 21, -.2, 0, -1, 2)
def murovero(p): # muro claro, portão de correr branco e o pátio lateral; x = s - 79,1
    L = p.L; a = 3.4; mureta(p, 0, a, 1.75, 0xd3d6d6, capa=0xc3c6c5); ondulada(p, a + .05, L - .25, .05, 1.72, -.05, 0xeceeee, .3, .012); fx(p, 0xdfe2e2, a + .05, L - .25, .05, 1.76, -.1, -.06, mt='alu'); p.mat('reboco', 0xd3d6d6); p.cx(L - .25, L, -.4, 1.85, -3.2, 0, 0, 'b'); solido(p, 0, L, -.2, 0, -1, 1.8); solido(p, L - .25, L, -3.2, 0, -1, 1.8); tapete(p, 0, L, -18, .1, 'concreto', 0xb3aea3, .02, 3)
    p.mat('zinco', 0x9a9da0); [p.tubo([(3.6, y, -4), (6.6, y, -4)], .008, 3) for y in (1.7, 1.95)]; [fx(p, c, 3.8 + i * .42, 4.1 + i * .42, 1.15, 1.7, -4.01, -3.99) for i, c in enumerate((0xe3e3df, 0x4f6f9a, 0xe3e3df, 0xb9c3cc, 0x8a5a6a, 0xe3e3df))]; cobertura(p, 3.0, L, -17, -11, 2.5, 0xb9bbb7, 0x8a8d8c, 2, .2)
def vero(p): # loja Vero embaixo, moradia em cima: beiral cinza largo, varanda de balaústres no canto, mosaico azul e toldo listrado; x = s - 86,3
    L, D = p.L, p.D; b = 0xdfe1e1; f = 0x9fa1a6; y1 = 3.1; H = 5.95; X0, X1 = 4.45, L; Vz = 2.6; yv = 4.05
    corpo(p, 0, L, -D, 0, y1, b, [V_(1.0, .18, 2.15, 2.2, n=2, pf=1, cq=0xc9cccc, ramo=2), V_(4.8, .18, 2.2, 2.2, n=1, cq=PR, ramo=2), P_(8.05, .85, 2.2, pc=0xeceae6)], [], lados([J(x, 1.6, .9, .45, n=2, cq=0xb9bcbb) for x in (3, 6.4, 10, 14)]), [J(3, 1, 1.4, 1.1, n=2, fino=1)], suj=.3)
    with p.lado('e', 0, L, -D, 0): fx(p, 0x8f949c, 0, D, -1, 1.35, 0, .03, mt='reboco', t='t'); fx(p, 0x8f949c, 0, D, 2.95, 3.05, 0, .06, mt='reboco', t='t')
    # mosaico: pastilhões brancos com chuva azul em cima e pilhas azul-escuras embaixo
    def livre(x, y): return 0 <= x <= L and not (.98 < x < 3.17 or 4.78 < x < 7.02 or 8.03 < x < 8.92)
    r = np.random.default_rng(21); k = .195; p.mat('ladrilho', 0xe4e6e6); [p.cx(a, c, .15, 2.62, 0, .015, 0, 't') for a, c in ((0, .98), (3.17, 4.78), (7.02, 8.03), (8.92, L))]; n = int(L / k); T = []
    for i in range(n):
        x = i * k + .01
        if not (livre(x, 1) and livre(x + k - .02, 1)): continue
        a, c = int(r.integers(2, 6)), int(r.integers(1, 4)); T += [(x, 2.42 - j * k, 0x4f9fd2 if (i + j) % 3 else 0x9cc6df) for j in range(a)] + [(x, .75 + (int(4 + 1.6 * math.sin(i * .9)) - j) * k * .8, 0x1f2f66 if (i + j) % 4 else 0x3f6fb8) for j in range(c + 1)]
        if r.random() < .4: T.append((x, .3 + float(r.integers(0, 2)) * k, 0x1f2f66))
    for x, y, c in T: p.mat('liso', c); p.quad((x, y, .02), (x + k - .02, y, .02), (x + k - .02, y + k - .02, .02), (x, y + k - .02, .02))
    fx(p, 0x8d9094, 0, L, -.5, .15, 0, .1, mt='granito'); fx(p, 0xb5302e, 4.85, 6.95, .2, .5, -.2, -.05, t='')
    # letreiro e toldo
    fx(p, 0xeceae6, -.25, L + .35, 3.2, 4.0, 0, .62); fx(p, 0x8a7468, -.25, L + .35, 3.12, 3.24, .3, .64); p.mat('liso', 0xd9cdb8); A, B = [(-.25, 3.12, .62), (L + .35, 3.12, .62), (L + .35, 2.62, .82), (-.25, 2.62, .82)], None; p.quad(A[3], A[2], A[1], A[0]); p.quad(*[(x, y - .01, z - .01) for x, y, z in A]); p.mat('liso', 0x8f7f6c)
    for i in range(49): x = -.2 + i * .197; p.quad((x, 2.62, .826), (x + .085, 2.62, .826), (x + .085, 3.12, .626), (x, 3.12, .626))
    t = np.linspace(0, 2 * math.pi, 33)[:-1]; E = [(4.95 + 1.0 * math.cos(a) * (1 + .05 * math.cos(6 * a)), 3.36 + .5 * math.sin(a) * (1 + .07 * math.cos(8 * a))) for a in t]; face(p, E, .64, 'liso', 0x9aa2a8); face(p, [((x - 4.95) * .94 + 4.95, (y - 3.36) * .92 + 3.36) for x, y in E], .655, 'liso', 0xf1f0ec); texto(p, 'Vero', 4.95, 3.2, .42, .655, 0x4a3a34, larg=1.15, deita=.35); recado(p, 7.8, 9.1, 3.38, 3.55, .62, 0x6a5a54, 1)
    # piso de cima com a varanda no canto da direita
    a = lambda *q, **w: J(*q, cq=0xe6e8e8, fino=1, **w); parede(p, 0, X0, y1, H, b, [a(1.5, 4.7, 1.75, .98, n=4)], base=0, suj=.3); parede(p, X0, L, y1, yv, b, base=0, suj=.3)
    with p.lado('e', 0, L, -D, 0): parede(p, 0, D, y1, H, b, lados([a(x, 4.4, w, h, n=2 if w > .8 else 1) for x, w, h in ((1.5, 1.1, 1.1), (4.2, 1.1, 1.2), (7.2, .6, .6), (9.4, 1.1, 1.2), (12.2, .7, .7), (14.4, 1.1, 1.2))]), base=0, suj=.4); [split(p, x, 4.75, 0) for x in (6.2, 8.4, 11.3, 13.5)]
    with p.lado('d', 0, L, -D, 0): parede(p, Vz, D, y1, H, b, [a(x, 4.4, 1.1, 1.2, n=2) for x in (4, 7.5, 11, 14)], base=0, suj=.4); parede(p, 0, Vz, y1, yv, b, base=0); [split(p, x, 4.6, 0) for x in (6.2, 9.8)]
    with p.lado('f', 0, L, -D, 0): parede(p, 0, L, y1, H, b, lados([a(2, 4.4, 1.3, 1.2, n=2), a(6, 4.4, 1.3, 1.2, n=2)]), base=0, suj=.4)
    p.mat('ladrilho', 0xa59a8c); p.quad((X0, yv, 0), (L, yv, 0), (L, yv, -Vz), (X0, yv, -Vz))
    with p.em(mv(X0, 0, 0)): parede(p, 0, L - X0, yv, H, 0xd6d9d9, [dict(t='j', x=1.2, y=yv + .1, w=1.9, h=1.5, n=4, cq=0xe6e8e8, fino=1, ps=0)], z=-Vz, base=0, suj=.2)
    p.mat('reboco', 0xd6d9d9); p.quad((X0, yv, 0), (X0, yv, -Vz), (X0, H, -Vz), (X0, H, 0)); p.mat('reboco', b); p.cx(L - .25, L, yv, 5.75, -.25, 0, 0, 'bc'); p.cx(X0, L, 5.7, H, -.2, 0, 0, 'c'); p.cx(L - .2, L, 5.7, H, -Vz, -.2, 0, 'c')
    for u, s in ((X0, 1), (L - .25, -1)): p._p([(u, 5.7, 0), (u + s * .3, 5.7, 0), (u, 5.4, 0)], [(0, 0, 1)] * 3, [(0, 0), (1, 0), (0, 1)], [(0, 2, 1) if s > 0 else (0, 1, 2)])
    p.mat('reboco', 0xdadcdc); p.quad((X0, H - .01, -Vz), (L, H - .01, -Vz), (L, H - .01, 0), (X0, H - .01, 0))
    balaustre(p, X0, L - .25, yv, .55, 0xa9adb0, -.12, .26)
    with p.lado('d', 0, L, -D, 0): balaustre(p, .25, Vz, yv, .55, 0xa9adb0, -.12, .26)
    fx(p, 0xc4c5c0, 6.95, 7.5, 5.05, 5.55, -Vz, -Vz + .3); planta(p, 'vasorafis', 1.0 - .55, .45, .75); planta(p, 'vasorafis', 4.3, .45, .7); [refletor(p, x, 4.0, .1, .5, .35) for x in (.9, 3.4)]
    beiral(p, 0, L, -D, 0, H, .72, .95, f, 0xd3d5d6, 0x9b9d9a); solido(p, 0, L, -D, 0, -1, 6.6)
def portaocinza(p): # folhas de chapa nervurada sob uma cobertura caída; x = s - 95,5
    L = p.L; c = 0x7f8b90; ondulada(p, .02, .95, .05, 2.4, -.06, c, .16, .015); ondulada(p, 1.0, L - .05, .05, 2.4, -.04, c, .22, .018); A = [(0, 2.45), (L, 2.45), (L, 2.75), (0, 3.15)]; face(p, A, 0, 'zinco', c); face(p, [(x, y) for x, y in A], -.1, 'zinco', c, -1); fx(p, c, 0, L, .02, 2.45, -.12, -.08); p.mat('fibro', 0x8f918d); p.quad((0, 3.15, 0), (L, 2.75, 0), (L, 2.9, -7), (0, 3.3, -7)); p.quad((L, 2.73, 0), (0, 3.13, 0), (0, 3.28, -7), (L, 2.88, -7)); fx(p, 0xe9e9e5, 1.75, 1.93, 1.75, 2.0, -.02, -.005); solido(p, 0, L, -.15, 0, -1, 3)
def degraus(p): # loja branca de esquina com frontão em degraus, porta de quadrinhos cinza e porta de vidro; telhado claro ao comprido da Trombock; x = s - 98,7
    L, D = p.L, p.D; b = W_; cz = 0x8f9a94; H = 2.95
    corpo(p, 0, L, -D, 0, H, b, [dict(t='i', x=.95, y=.12, w=2.4, h=2.2, n=4, mh=4, mv=1, cq=cz, ps=0), V_(4.55, .12, 2.5, 2.2, n=2, pf=1, cq=0x3a4044, ramo=2)], [V_(1.0, .12, 2.3, 2.25, n=2, pf=1, cq=0x3a4044, ramo=2), *jan((5.4, 8.6, 11.8), 2.05, .9, .5, 1, 0x8b8f8e)], lados([J(5, 1.2, 1.2, 1, n=2)]), lados([J(3, 1.2, 1.4, 1, n=2)]), suj=.5)
    F = [(0, H), (L, H), (L, 3.7), (6.85, 3.7), (6.85, 4.35), (5.1, 4.35), (5.1, 4.9), (2.2, 4.9), (2.2, 4.35), (1.1, 4.35), (1.1, 3.7), (0, 3.7)]; face(p, F, 0, 'reboco', b); face(p, F, -.18, 'reboco', b, -1); p.mat('concreto', 0x7d7f80)
    for (x0, y0), (x1, y1) in zip(F[2:], F[3:]): p.cx(min(x0, x1) - .04, max(x0, x1) + .04, y0 - (.0 if y0 == y1 else 0), y0 + .07, -.22, .05, 0, '') if y0 == y1 else p.cx(x0 - (.18 if x0 < 4 and 0 else 0) - .02, x0 + .02, min(y0, y1), max(y0, y1), -.18, 0, 0, 'cb')
    with p.lado('d', 0, L, -4.2, 0): fx(p, b, 0, 4.2, H, 3.7, -.18, 0, mt='reboco'); fx(p, 0x7d7f80, -.04, 4.2, 3.7, 3.77, -.22, .05, mt='concreto')
    p.mat('fibro', 0xb9bcba); a = .95; A = [(-.05, 2.98, a), (L + .8, 2.98, a), (L + .8, 3.2, 0), (-.05, 3.2, 0)]; p.quad(*A); p.quad(*[(x, y - .02, z) for x, y, z in A[::-1]]); fx(p, 0x9a9da0, -.05, L + .8, 2.93, 2.99, a - .04, a)
    with p.lado('d', 0, L, -D, 0): p.mat('fibro', 0xb9bcba); A = [(-.9, 2.98, .8), (4.2, 2.98, .8), (4.2, 3.2, 0), (0, 3.2, 0)]; p.quad(*A); p.quad(*[(x, y - .02, z) for x, y, z in A[::-1]]); fx(p, 0xd3d5d2, 6.6, 7.8, .1, 1.5, .02, .55, mt='alu'); fx(p, 0xb9bcba, 7.18, 7.22, .15, 1.45, .55, .56)
    with p.em(mv(0, 0, 0)): duas_aguas(p, 0, L, -D, -4.2, H, 1.35, .55, 0xc3ab8f, parede_=b, beira=0xd8d2c4, bf=0)
    p.mat('concreto', 0x9b978e); p.quad((0, H + .02, 0), (L, H + .02, 0), (L, H + .02, -4.3), (0, H + .02, -4.3)); fx(p, 0xb6bab8, .25, .65, .7, 1.1, 0, .16, mt='alu'); fx(p, 0x3a5058, .33, .57, .85, 1.02, .16, .165); solido(p, 0, L, -D, 0, -1, 4)
def patiobrita(p): # estacionamento de brita da esquina, mangueiras, muro rosado na divisa; x = s - 125,6
    L = p.L; q = lambda s: s - 125.6; tapete(p, 0, L, -15.6, .3, 'casca', 0xb0a89a, .012, 3.2); r = np.random.default_rng(7); [tapete(p, a, a + float(r.uniform(1.5, 3)), z, z + float(r.uniform(.8, 1.6)), 'casca', c, .022, 3) for a, z, c in ((2, -4, 0xb8b1a4), (7, -9, 0xa59d8f), (10.5, -3, 0xbbb4a6), (5, -12, 0xb8b1a4), (12, -13, 0xa8a092))]
    x = q(141.7); 
    with p.em(mv(x, 0, 0, math.pi / 2)): mureta(p, 0, 14.8, 1.5, 0xc9b4a8, passo=3); solido(p, 0, 14.8, -.2, 0, -1, 1.5)
    p.mat('reboco', 0xb9805f); p.cx(x - .25, x + .08, -.4, 1.75, -.35, .05, 0, 'b'); p.mat('madeira', 0xb59a4a); [p.tubo([(a, .1, .22), (a + 3.2, .1, .22)], .09, 6, 0, 1) for a in (.6, 4.2, 7.8)]
    for a, z, k in ((1.7, -5.6, .55), (2.0, -10.6, .58)): planta(p, 'figueira', a, z, k, 1)
    planta(p, 'arb', x - .8, -12.6, .75, 1); [planta(p, 'tufo', a, .1, 1.0) for a in (1.4, 3.7, 7.6, 11.1)]
def likos(p): # restaurante LIKO'S no fim do pátio: caixa cinza-rosada de janelas corridas, letreiro preto e térreo de vidro; x = s - 126,4
    L, D = p.L, p.D; b = 0xc6bfbe; t = 0x8f8988; a = 12.4; w = 0xe4e4e0; m = J
    corpo(p, 0, a, -D, 0, 7.0, b, [V_(.35, .1, 4.4, 2.75, n=5, cq=w, ramo=1), V_(5.1, .1, 3.5, 2.75, n=4, pf=2, cq=w, ramo=1), V_(8.9, .1, 3.2, 2.75, n=3, cq=w, ramo=1), *[J(x, 3.0, k, .75, n=n, cq=w, fino=1, ps=0) for x, k, n in ((.35, 4.4, 5), (8.9, 3.2, 3))], *[J(x, 5.4, k, 1.15, n=n, cq=w, fino=1) for x, k, n in ((.3, 2.3, 3), (2.85, 2.35, 3), (5.45, 3.4, 4), (9.05, 3.05, 4))]], [], lados(jan((3, 7, 11), 5.4, 1.5, 1.1, 2)), lados(jan((3, 8), 5.4, 1.5, 1.1, 2)), suj=.4)
    fx(p, t, -.05, a + .05, 7.0, 8.05, -3, .06, mt='reboco'); fx(p, 0xa8a2a1, 0, a, 5.05, 5.25, 0, .04, mt='reboco'); fx(p, 0x55755f, 3.85, 5.75, 7.2, 7.85, .06, .12); recado(p, 4.0, 5.6, 7.32, 7.7, .12, 0xd8e2d8, 1); fx(p, 0x1f1d1d, 5.3, 8.95, 3.95, 5.1, 0, .16); letra(p, "LIKO'S", 7.1, 4.4, .5, .16, 0xd8402f, 2.1, .03); recado(p, 6.2, 8.1, 4.1, 4.28, .16, 0xd8b25a, 1)
    with p.em(mv(a, 0, -1.0)): W = L - a; parede(p, 0, W, p.low, 7.1, b, [P_(1.7, 1.0, 2.2, pc=0x7d7776), J(.3, 5.2, 2.0, 1.1, n=3, cq=w, fino=1), J(2.5, 5.2, .8, 1.1, n=1, cq=w, fino=1)], suj=.4); fx(p, t, 0, W + .03, 6.6, 7.15, -1, .05, mt='reboco'); split(p, .7, 3.0, 0)
    with p.lado('d', a, L, -D, -1): parede(p, 0, D - 1, p.low, 7.1, b, lados([]), suj=.5)
    with p.lado('f', a, L, -D, -1): parede(p, 0, L - a, p.low, 7.1, b, suj=.5)
    quatro_aguas(p, .2, L, -D, -2.6, 7.05, 1.9, .35, 0x9a7f72, calhas=0); laje(p, a, L, -3, -1, 7.1); [planta(p, 'vasorafis', x, .5, 1.1) for x in (4.95, 8.75)]; solido(p, 0, L, -D, 0, -1, 7.5)
OC, MD, BG = 0xb48c62, 0x66493a, 0xdccfba
def laranja(p): # prédio de sacadas ocre com faixa de ripas de madeira, térreo de vidro e garagem, terraço em cima; x = s - 142,4
    L, D = p.L, p.D; z0 = -1.2; g = 0xeceae5; y1 = 3.1; y2 = 7.1
    corpo(p, .0, L, -D, z0, y1, BG, [dict(t='l', x=.15, y=.5, w=1.25, h=2.3, cq=0x6d5a40), V_(1.55, .5, 1.75, 2.2, n=3, cq=0xd9dbd8, ramo=0), dict(t='l', x=4.15, y=.5, w=1.25, h=2.3, cq=0x6d5a40), V_(5.7, .1, 1.45, 2.6, n=2, pf=1, cq=0xe6e6e2, ramo=0), P_(8.2, 1.0, 2.35, pc=0xeceae5), dict(t='r', x=9.45, y=.05, w=2.35, h=2.6, pc=0xe9e8e4)], [], [], suj=.5)
    with p.em(mv(0, 0, z0)):
        fx(p, 0x8a5a3c, 7.15, 8.15, .1, y1, 0, .06, mt='madeira'); [fx(p, 0x5a3626, 7.25, 8.05, .3 + i * .2, .4 + i * .2, .06, .11, t='t', mt='madeira') for i in range(13)]; [fx(p, OC, x, x + .22, 0, y1, 0, .1, mt='reboco', t='tb') for x in (0, 1.33, 3.6, 5.5)]; fx(p, 0x9fb0b2, 8.45, 8.6, .4, 1.9, .09, .1, mt='tijovidro'); fx(p, 0xeceae6, 0, 9.3, -.8, .1, 0, 1.0, mt='ladrilho', t='tb'); fx(p, 0x6b4a3a, 8.1, 9.3, .1, .13, .2, .9)
    p.mat('reboco', 0xd9c9ae); p.quad((0, y1 + .02, z0), (L, y1 + .02, z0), (L, y1 + .02, 0), (0, y1 + .02, 0))
    # faixa de ripas com pontas chanfradas
    C = [(0, z0), (0, -.35), (.4, 0), (L - .4, 0), (L, -.35), (L, z0)]
    [p.peca(('tb',), 0, y1 + i * .465, 0, lambda: [(p.mat('madeira', [MD, 0x705242, 0x5c4234][k]), p.corre([(-.05, k * .155), (.02, k * .155), (.02, k * .155 + .135), (-.05, k * .155 + .135)], C, 0, 0)) for k in range(3)]) for i in range(3)]
    ye = y1 + 9 * .155; p.mat('reboco', 0x4a2e22); p.corre([(-.05, y1), (0, y1), (0, ye), (-.05, ye)], C, 0, 0); p.mat('ladrilho', 0xb09a80); p.quad((0, ye, 0 - .3), (L, ye, -.3), (L, ye, z0), (0, ye, z0))
    H = [(0, 6.0), (1.9, 6.0), (2.6, 5.35), (4.9, 5.35), (5.6, 6.0), (6.4, 6.0), (6.9, 5.35), (9.7, 5.35), (10.3, 6.0), (L, 6.0)] # peitoril recortado
    for z, s in ((0, 1), (-.16, -1)): F = [(.4, ye), (L - .4, ye), (L - .4, 6.0), *[(x, y) for x, y in H[::-1][1:-1]], (.4, 6.0)]; face(p, F, z, 'reboco', OC, s)
    p.mat('reboco', 0xa88258); [p.quad((x0, y0, 0), (x1, y1_, 0), (x1, y1_, -.16), (x0, y0, -.16)) for (x0, y0), (x1, y1_) in zip(H, H[1:])]
    for (xa, za), (xb, zb) in ((C[0], C[1]), (C[1], C[2]), (C[3], C[4]), (C[4], C[5])):
        E, w = vira(p, (xa, za), (xb, zb))
        with E: p.mat('reboco', OC, 4); p.cx(0, w, ye, 6.0, -.16, 0, 0, 'b')
    for x in (.95, 10.75): fx(p, 0xe9e8e4, x, x + .55, 5.22, 5.77, 0, .03); fx(p, 0x3b4a50, x + .05, x + .5, 5.27, 5.72, .03, .035, mt='tijovidro')
    v = lambda *a, **k: J(*a, cq=0xe6e6e2, fino=1, ps=0, **k)
    with p.em(mv(0, 0, z0)): parede(p, 0, L, ye, y2, 0xe3cfa8, [v(1.1, ye + .05, 2.0, 2.05, n=2), v(4.6, 6.05, .7, .45, n=1), v(7.4, ye + .05, 1.9, 2.05, n=2), v(10.1, ye + .05, 1.7, 2.05, n=2)], base=0, suj=.3); p.mat('reboco', 0xa88258); p.cx(5.75, 5.95, ye, y2, 0, 1.2, 0, 't')
    T = [(0, z0), (0, -.5), (.5, .1), (L - .5, .1), (L, -.5), (L, z0)]; saca(p, T, y2, 1.95, OC); p.mat('reboco', 0xeae0cc); p.quad((0, y2 - .01, z0), (L, y2 - .01, z0), (L - .5, y2 - .01, .05), (.5, y2 - .01, .05))
    ln = lambda k: [fx(p, OC, 0, k, y - .07, y + .07, 0, .04, mt='reboco', t='t') for y in (3.9, 7.35)]
    for s, X in (('e', D + z0), ('d', D + z0)):
        with p.lado(s, 0, L, -D, z0):
            parede(p, 0, X, y1, y2, BG, [v(x, 5.0, .9 if i % 2 else .6, 1.15, n=1) | dict(ps=1) for i, x in enumerate((3, 6.6, 9.6, 13.2) if s == 'e' else ())], base=0, suj=1.4); ln(X); m = X - 7 if s == 'e' else 7
            a, c = (X - 7.5, X) if s == 'e' else (0, 7.5); parede(p, 0, X, y2, 8.2, BG, base=0, topo=1, suj=1.4)
            p.mat('reboco', BG); [p.cx(x, x + .35, 8.2, 10.1, -.18, 0, 0, 'b') for x in (a, c - .35)]; p.cx(a, c, 9.8, 10.1, -.18, 0, 0, ''); p.cx((0 if s == 'e' else 7.5), (a if s == 'e' else X), 8.2, 9.6, -.18, 0, 0, 'b') # muro alto do terraço com a moldura vazada
    with p.lado('f', 0, L, -D, z0): parede(p, 0, L, y1, 9.6, BG, lados([v(2, 5, 1.2, 1.1, n=2), v(7, 5, 1.2, 1.1, n=2)]), base=0, suj=1.2)
    p.mat('concreto', 0x9b968b); p.quad((.05, y2 + 1.0, -.6), (L - .05, y2 + 1.0, -.6), (L - .05, y2 + 1.0, -D), (.05, y2 + 1.0, -D)); corpo(p, 2.4, L - 2.4, -D + .3, -D + 7.5, 10.9, BG, [], [], [], [], y0=y2 + 1); [fx(p, OC, 2.3, L - 2.3, y, y + .12, -D + .2, -D + 7.6, mt='reboco') for y in (10.2, 10.5, 10.9)]
    solido(p, 0, L, -D, z0, -1, y2 + 1.0); solido(p, 2.4, L - 2.4, -D + .3, -D + 7.5, y2 + 1, 10.9); solido(p, 0, L, z0, 0, y1, y2 + 1.0); split(p, 5.0, 6.35, z0); planta(p, 'vasocapim', 7.4, -.55, .6)
def casa255(p): # casa térrea de testeira marrom reta, varanda recuada e abrigo de carro à direita; x = s - 154,6
    L, D = p.L, p.D; b = 0xe9e5dd; m = 0x4e3a35; t = 0x67504a; H = 3.45; a = 10.2
    parede(p, 0, a, p.low, H, b, [J(2.3, 1.3, 2.35, 1.35, n=4, cq=m, fino=1), dict(t='o', x=5.8, y=.25, w=4.1, h=2.65, d=1.7, fc=0xe3dfd6, piso=0x9c7c68, vs=[P_(6.5, 1.8, 2.25, pc=0x4a2c2a, n=2) | dict(y=.27)])], suj=.3); janv(p, 2.3, 1.3, 2.35, 1.35, m, 0, .36)
    with p.lado('e', 0, L, -D, 0): parede(p, 0, D, p.low, H, b, lados([J(3, 1.3, 1.4, 1.2, n=2, cq=m, fino=1), J(8, 1.3, 1.4, 1.2, n=2, cq=m, fino=1)]), suj=.4)
    with p.lado('d', 0, a, -D, 0): parede(p, 0, D, p.low, H, b, [J(2.2, 1.3, 1.3, 1.2, n=2, cq=m, fino=1), P_(5, .9, 2.2, pc=m)], suj=.3)
    with p.lado('f', 0, L, -D, 0): parede(p, 0, L, p.low, H, b, lados([J(3, 1.3, 1.4, 1.2, n=2, cq=m, fino=1), J(9, 1.3, 1.4, 1.2, n=2, cq=m, fino=1)]), suj=.4)
    with p.lado('d', 0, L, -D, 0): parede(p, 6.5, D, p.low, H, b, [J(8, 1.8, 1.0, .7, n=1, cq=m, fino=1)], suj=.3)
    with p.em(mv(a, 0, -6.5)): parede(p, 0, L - a, p.low, H, b, [P_(1.2, .9, 2.1, pc=m)], suj=.3)
    p.mat('reboco', b); p.cx(L - .32, L, -1, 3.0, -.32, 0, 0, 'bc'); p.cx(a, L, 2.9, H, -.2, 0, 0, 'c'); p.cx(L - .2, L, 2.9, H, -6.5, -.2, 0, 'c'); p.mat('ladrilho', 0x9c7c68); p.cx(5.4, L, -.6, .24, -.05, .9, 0, 'b'); p.quad((a, .1, 0), (L, .1, 0), (L, .1, -6.5), (a, .1, -6.5))
    fx(p, t, -.1, L + 1.1, H, H + .55, .15, .75, mt='reboco'); fx(p, 0xe3dfd6, -.05, L + 1.0, H - .02, H + .02, -.3, .6, mt='reboco'); fx(p, t, L + .5, L + 1.1, H, H + .55, -D, .15, mt='reboco'); fx(p, t, -.1, .1, H, H + .55, -D, .15, mt='reboco'); fx(p, t, -.1, L + 1.1, H, H + .55, -D - .3, -D, mt='reboco'); quatro_aguas(p, .6, L + .1, -D + .4, -.5, H + .25, 1.35, .5, 0x9b9a92, 'fibro', forro=t, calhas=0)
    split(p, 1.75, 2.45, 0); texto(p, '255', 9.3, 2.35, .19, .0, 0x4a3a34, larg=.42) if 0 else texto(p, '255', 9.05, 2.25, .2, -1.7, 0x4a3a34, larg=.45); planta(p, 'vasorafis', 9.6, .4, .8); planta(p, 'vasorafis', 5.4, .45, .75); solido(p, 0, a, -D, -1.7, -1, 3.9); solido(p, 0, 5.8, -1.7, 0, -1, 3.9); solido(p, a, L, -D, -6.5, -1, 3.9); solido(p, L - .32, L, -.32, 0, -1, 3)
def cerca255(p): # mureta vinho com lanças de ferro escuro, portãozinho e portão de correr; x = s - 154,4
    L = p.L; t = 0x64504b; f = 0x35292a; q = lambda s: s - 154.4
    for a, c in ((0, q(162.6)), (q(163.9), q(165.5)), (q(169.0), L)): mureta(p, a, c, .5, t, capa=0x544440); barras(p, a, c, .56, 1.75, f, -.08, .125, .12, 2.6); solido(p, a, c, -.2, 0, -1, 1.8)
    for a, c in ((q(162.65), q(163.85)), (q(165.55), q(168.95))): barras(p, a, c, .1, 1.7, f, -.08, .125, .12, 3.5); solido(p, a, c, -.15, 0, -1, 1.7)
    p.mat('reboco', t); p.cx(0, .4, -.4, 1.15, -.24, .04, 0, 'b'); fx(p, 0xcfd1cd, .08, .34, .75, 1.02, .04, .06); tapete(p, 0, L, -4.5, -.1, 'concreto', 0xb0a99c, .02, 3); tapete(p, .3, q(161.6), -2.6, -.3, 'grama', 0xffffff, .05, 3); tapete(p, L - 1.2, L - .1, -19, -4.5, 'grama', 0xffffff, .03, 3)
    for x, z, k, y in ((7.2, -1.0, 1.7, 'touceira'), (7.9, -1.3, 1.4, 'touceira'), (1.3, -1.6, 1.2, 'azaleia'), (3.6, -1.4, 1.0, 'buxinho')): planta(p, y, x, z, k)
MO = 0xd2a043
def amarela(p): # casa branca de quatro águas com a varanda pintada de mostarda; x = s - 173,3
    L, D = p.L, p.D; b = 0xe9e6de; w = 0xe6e6e2; H = 3.35; a = 4.3; V = 2.0
    parede(p, 0, a, p.low, H, b, [J(1.0, 1.35, 1.7, 1.2, n=2, cq=w, fino=1)], suj=.3); janv(p, 1.0, 1.35, 1.7, 1.2, w)
    with p.em(mv(a, 0, -V)): parede(p, 0, L - a, p.low, H, MO, [P_(.35, .9, 2.2, pc=0xe9e4d6) | dict(y=.22), J(2.0, 1.0, 1.7, 1.35, n=2, cq=0x5a4438, fino=1)], suj=.2)
    p.mat('reboco', MO); p.quad((a, 0, 0), (a, 0, -V), (a, H, -V), (a, H, 0)); p.mat('ladrilho', 0xa8604a); p.cx(a, L + .1, -1, .2, -V, .25, 0, 'b'); p.mat('reboco', b); p.cx(L - .25, L, .2, 2.95, -.25, 0, 0, 'bc'); p.cx(a, L, 2.85, H, -.2, 0, 0, 'c'); p.cx(L - .2, L, 2.85, H, -V, -.2, 0, 'c')
    with p.lado('e', 0, L, -D, 0): parede(p, 0, D, p.low, H, b, lados([J(x, 1.35, 1.4, 1.2, n=2, cq=w, fino=1) for x in (3, 7.5, 12)]), suj=.3); split(p, 10.4, 2.2, 0)
    with p.lado('d', 0, L, -D, 0): parede(p, V, D, p.low, H, b, [P_(3.4, .9, 2.2, pc=0xb9813a), J(6.5, 1.35, 1.4, 1.2, n=2, cq=w, fino=1), J(11, 1.35, 1.4, 1.2, n=2, cq=w, fino=1)], suj=.3)
    with p.lado('f', 0, L, -D, 0): parede(p, 0, L, p.low, H, b, lados([J(3, 1.35, 1.4, 1.2, n=2, cq=w, fino=1)]), suj=.3)
    quatro_aguas(p, 0, L, -D, 0, H + .03, 1.75, .8, 0x93817a, forro=0xeceae4); p.mat('liso', 0x3a2c26); [p.cx(x, x + .5, .55, .6, -1.5, -1.0) or p.cx(x, x + .5, .6, 1.05, -1.52, -1.47) or p.cx(x + .03, x + .47, .2, .55, -1.45, -1.05, 0, 'b') for x in (6.6, 7.5, 8.3)]
    solido(p, 0, a, -D, 0, -1, 4); solido(p, a, L, -D, -V, -1, 4); solido(p, L - .25, L, -.25, 0, -1, 3)
def frenteamarela(p): # mureta de tijolinho claro com postes brancos e vidro, portão de quadro branco, jardim de topiarias e palmeira; x = s - 170,1
    L = p.L; q = lambda s: s - 170.1; w = 0xeeeeec; a = q(182.7); p.mat('tijolo', 0xc9a88e); p.cx(.35, a, -.4, .32, -.18, 0, 0, 'b'); p.mat('concreto', 0xd3c8b8); p.cx(.35, a, .32, .36, -.2, .03, 0, '')
    n = 7; W = (a - .5) / n
    def f(): p.mat('liso', w); p.cx(-.05, .05, .3, 1.68, -.13, -.03, 0, 'b')
    def v(): p.mat('tijovidro', 0xc3d2cd); p.quad((.07, .42, -.08), (W - .07, .42, -.08), (W - .07, .5, -.08), (.07, .5, -.08)); p.quad((.07, 1.5, -.08), (W - .07, 1.5, -.08), (W - .07, 1.56, -.08), (.07, 1.56, -.08)); p.mat('vidro', 0xffffff, 40.5, 1.7, 1.2); p.quad((.07, .5, -.085), (.3, .5, -.085), (.3, 1.5, -.085), (.07, 1.5, -.085)) if 0 else None; p.mat('tijovidro', 0xcddad6); [p.cx(x - .012, x + .012, .42, 1.56, -.09, -.07, 0, 'bc') for x in (.08, W - .08)]
    for i in range(n + 1): p.peca(('ps',), .5 + i * W, 0, 0, f); i < n and p.peca(('vg',), .5 + i * W, 0, 0, v)
    p.mat('reboco', 0x6a4238); p.cx(0, .4, -.4, 1.95, -.3, .05, 0, 'b'); p.cx(L - .3, L, -.4, 1.75, -.3, .05, 0, 'b'); p.mat('liso', w); x0, x1 = a + .1, L - .4; [p.cx(*u, -.13, -.05, 0, '') for u in ((x0, x0 + .09, .06, 1.55), (x1 - .09, x1, .06, 1.55), (x0, x1, .06, .15), (x0, x1, 1.46, 1.55), (x0, x1, .52, .58), ((x0 + x1) / 2 - .04, (x0 + x1) / 2 + .04, .1, 1.5))]; solido(p, 0, a, -.2, 0, -1, 1.7); solido(p, a, L, -.2, 0, -1, 1.6)
    tapete(p, .3, a, -5, -.2, 'grama', 0xffffff, .04, 3); tapete(p, a, L - .1, -23, .1, 'concreto', 0xc0bcb1, .03, 3); tapete(p, .3, 3.0, -22, -5, 'grama', 0xffffff, .04, 3); tapete(p, q(178.0), q(179.2), -5, -.2, 'ladrilho', 0xc9a58e, .06, 2.4); p.mat('reboco', 0xc79a4c); p.cx(.0, .16, -.4, 1.6, -20, -.4, 0, 'b'); solido(p, 0, .16, -20, -.3, -1, 1.6)
    with p.em(mv(L, 0, -20, -math.pi / 2)): mureta(p, 0, 19.4, 1.7, 0xe0ddd3, 'caiado', capa=0xa5705a, passo=3); solido(p, 0, 19.4, -.2, 0, -1, 1.7)
    planta(p, 'palm', q(181.2), -2.8, .62, 1); [planta(p, 'tuia', q(s), -3.6 - .3 * i, k, 1) for i, (s, k) in enumerate(((173.4, .72), (174.3, .62), (175.1, .68)))]; [planta(p, t, q(s), z, k) for s, z, t, k in ((171.4, -1.3, 'azaleia', 1.3), (172.4, -2.6, 'ligustro', .5), (174.3, -1.5, 'buxinho', 1.9), (176.6, -1.9, 'extremosa', .4), (177.0, -3.2, 'buxinho', .9), (177.5, -2.4, 'buxinho', .8), (178.0, -1.0, 'buxinho', .7), (179.6, -3.4, 'azaleia', .8), (180.4, -4.0, 'buxinho', .8), (182.2, -3.9, 'vasorafis', .7), (186.0, -4.5, 'extremosa', .5), (185.9, -3.0, 'vasocapim', 1.3), (185.9, -6.4, 'azaleia', 1.1))]
def eixo(s): return float(np.interp(s, [0, 105.4, 112.8, 119.8, 199.4, 208.9], [0, .7, .1, 0, -1.5, -.3])) # onde o jogo desenha o meio da pista
def calcada(mt, cor, faixas=()): # piso por cima da calçada do jogo, do meio-fio até o muro
    def f(p): L, D = p.L, p.D; tapete(p, 0, L, -D, -.17, mt, cor, .178, 3); [tapete(p, a, b, -D, -.17, m, c, .185, 2.5) for a, b, m, c in faixas]
    return f
# ---------- lugares ----------
P('abrigo', 'd', 25.9, 37.5, 12.9, 9.7, abrigo); P('cerca plantao', 'd', 23.2, 62.6, 6.5, 12, alto(cercaplantao), cola=1); P('cisa', 'd', 48.0, 60.7, 11.4, 10.5, cisa); P('fundo branco', 'd', 37.8, 47.4, 25.4, 6, fundobranco)
P('salvatore', 'd', 63.1, 74.4, 10.9, 17, salvatore); P('patio salvatore', 'd', 62.7, 77.6, 6.5, 5, alto(patiosalva), cola=1); P('portao madeira', 'd', 74.6, 77.6, 11.0, 1, portaomadeira)
P('eletrocel', 'd', 77.7, 107.0, 6.45, 16.2, eletrocel); P('piso eletrocel', 'd', 77.6, 106.5, 6.4, 1.6, lambda p: None) if 0 else P('balizas', 'd', 107.6, 108.8, 5.9, 1, alto(balizas), cola=1)
P('jcs', 'd', 125.3, 140.3, 7.2, 13.4, jcs); P('muro liso', 'd', 140.4, 162.3, 7.5, 15, alto(muroliso), cola=1); P('casa 186', 'd', 168.7, 177.4, 14.4, 10, casa186); P('varanda 186', 'd', 162.6, 168.7, 11.3, 11, varanda186); P('frente 186', 'd', 162.3, 178.2, 7.8, 8, alto(frente186), cola=1)
P('divisa', 'd', 178.2, 181.2, 8.15, 8, alto(divisa), cola=1)
P('muro velho', 'e', 32.6, 48.9, 7.0, 11, alto(murovelho), cola=1); P('ciprestes', 'e', 32.4, 38.4, 11.6, 3, alto(ciprestes), cola=1); P('clube', 'e', 38.7, 47.3, 10.6, 4.6, clube); P('fundo clube', 'e', 33.0, 43.4, 16.6, 9.5, fundoclube); P('torre', 'e', 36.7, 37.7, 34.0, 1, torre)
P('casa verde', 'e', 53.4, 60.2, 9.4, 11, casaverde); P('quintal verde', 'e', 49.0, 79.1, 6.8, 22, alto(quintalverde), cola=1); P('muro vero', 'e', 79.1, 86.2, 7.1, 18, alto(murovero), cola=1); P('vero', 'e', 86.3, 95.4, 7.5, 17.5, vero); P('portao cinza', 'e', 95.5, 98.65, 7.6, 7, portaocinza); P('degraus', 'e', 98.7, 106.9, 7.4, 16.5, degraus)
P('patio brita', 'e', 125.6, 142.2, 6.5, 16, alto(patiobrita), cola=1); P('likos', 'e', 126.4, 142.3, 22.6, 14.5, likos); P('laranja', 'e', 142.4, 154.3, 6.9, 20, laranja); P('casa 255', 'e', 154.6, 168.4, 11.2, 16, casa255); P('cerca 255', 'e', 154.4, 170.0, 6.3, 5, alto(cerca255), cola=1)
P('amarela', 'e', 173.3, 182.5, 11.4, 17, amarela); P('frente amarela', 'e', 170.1, 186.5, 6.0, 5.4, alto(frenteamarela), cola=1)
def passeio(l, a, b, o, mt, c, fx_=()): # em panos curtos, porque o eixo do jogo entorta
    n = max(1, round((b - a) / 10)); W = lambda s: 4.45 if s < 113 else 4.85
    for i in range(n): u, v = a + (b - a) * i / n, a + (b - a) * (i + 1) / n; m = max(abs(eixo(s) + (W(s) if l == 'e' else -W(s))) for s in (u, v)) + .12; P(f'calcada {l}{int(u)}', l, u, v, m, o - m, calcada(mt, c, fx_ if i == 0 else ()), cola=1)
passeio('d', 23.2, 77.5, 6.5, 'concreto', 0xa8a295); passeio('d', 77.5, 106.6, 6.4, 'ladrilho', 0xa8a49b); passeio('d', 126.4, 162.4, 7.3, 'ladrilho', 0xa8a49b); passeio('e', 33, 107, 7.1, 'concreto', 0x9c978c); passeio('d', 162.4, 181.2, 7.75, 'concreto', 0x8b887f); passeio('e', 142.6, 186.5, 6.3, 'concreto', 0xa09b8f); passeio('e', 186.5, 200.6, 7.4, 'concreto', 0x9a958a)
OBRAS = R.obras
