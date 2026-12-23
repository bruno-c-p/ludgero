# Rua 12 de Junho a sudeste da Nicolau Gesing, até a Germano Niehues: 20 lotes pela ficha de fachadas junhosul.json (Street View de junho de 2025), com telhados e divisas conferidos na vista aérea (capturas 16, 61, 62, 105).
# Lado 'e' = nordeste, x cresce com s. Lado 'd' = sudoeste, x = s1 - s. s em metros a partir da Nicolau; o = distância do eixo da pista. O banco da esquina (e1) e os dois prédios atrás dele são de outros arquivos.
from leve import *
A_, B_ = np.array([135., -105.]), np.array([262., 7.]); R = Rua(A_, B_); d_, n_ = R.d, R.n; P = R.poe
G = Rua(A_ + d_ * 169, A_ + d_ * 169 + n_ * 75) # Germano Niehues, contada a partir da 12 de Junho
TIRA = [[181.3, -87.0], [191.9, -79.1], [202.1, -71.4], [196.9, -95.1], [217.0, -65.5], [218.7, -49.6], [229.3, -43.6], [245.7, -49.5], [250.8, -41.0], [248.8, -22.4], [255.6, -16.7], [262.0, -11.7], [268.6, -25.5], [249.6, -72.5],
    [138.9, -82.1], [127.6, -83.0], [149.2, -71.8], [161.2, -62.3], [155.8, -55.7], [170.0, -50.4], [161.8, -43.1], [142.4, -51.0], [179.6, -42.4], [175.2, -27.3], [176.3, -18.5], [190.3, -34.5], [222.3, -7.8], [228.6, 10.0], [134.6, -60.1]]
AC, MR, FE = 0xe9e9e6, 0x5d3a28, 0x23262a
# ---------- peças só desta quadra ----------
Q_ = lambda *xs, y=1., w=1.4, h=1.1, c=0xd4d6d6: lados([J(x, y, w, h, n=2, cq=c) for x in xs])
Jl = lambda *a, **k: J(*a, **dict(dict(cq=0xd4d6d6, fino=1), **k))
Vz = lambda x, y, w, h, c=AC: dict(t='l', x=x, y=y, w=w, h=h, cq=c) # veneziana fechada
O_ = lambda x, w, h, d, c, vs=(), piso=0x9d8f80, y=.02: dict(t='o', x=x, y=y, w=w, h=h, d=d, fc=c, piso=piso, vs=list(vs))
def est(x, y=1): return np.diag([x, y, 1., 1.])
def cruz(a, b): return float(a[0] * b[1] - a[1] * b[0])
def poli(p, pts, z, mt, c, s=1, sd=5, w=9, h=99): # chapa de contorno qualquer em pé, virada para a rua
    A = np.array(pts, float); F = [f if (cruz(A[f[1]] - A[f[0]], A[f[2]] - A[f[0]]) > 0) == (s > 0) else (f[0], f[2], f[1]) for f in orelhas(pts)]; p.mat(mt, c, sd, w, h); p._p([(x, y, z) for x, y in pts], [(0, 0, s)] * len(pts), pts, F)
def arcada(w, h, r, n=8): return [(0, 0), (w, 0)] + [(w / 2 + w / 2 * math.cos(a), h - r + r * math.sin(a)) for a in np.linspace(0, math.pi, n + 1)]
def janarco(p, x, y, w, h, r, cq=AC, ven=None, quad=0): # janela em arco: vidro com quadriculado ou venezianas fechadas
    def f():
        c = arcada(w, h, r); topo = lambda u: h - r + r * math.sqrt(max(0, 1 - ((u - w / 2) / (w / 2)) ** 2))
        if ven: poli(p, c, .02, 'madeira', ven); p.mat('madeira', tom(ven, .72)); [p.quad((a, b, .024), (e, b, .024), (e, b + .018, .024), (a, b + .018, .024)) for b in np.arange(.12, h - .08, .1) for q in [w / 2 * (1 if b < h - r else math.sqrt(max(0, 1 - ((b - h + r) / r) ** 2)))] for a, e in ((w / 2 - q + .05, w / 2 - .02), (w / 2 + .02, w / 2 + q - .05)) if e - a > .05]
        else: poli(p, c, .012, 'vidro', 0xffffff, 1, 123.5, w, h)
        p.mat('alu', cq); m = np.array(c + c[:1]); g = np.array([w / 2, h / 2]); i = g + (m - g) * [1 - .12 / w, 1 - .12 / h]; p.fita(np.array([[(*a, .045), (*b, .045)] for a, b in zip(m, i)]), np.arange(len(m)) * .2, [0, .06]); p.fita(np.array([[(*a, 0), (*a, .045)] for a in m]), np.arange(len(m)) * .2, [0, .045], lisoi=0)
        if quad: [p.cx(u - .014, u + .014, .05, topo(u) - .03, .013, .035, 0, 'tcb') for u in np.arange(quad, w - .1, quad)]; [p.cx(w / 2 - q, w / 2 + q, b - .014, b + .014, .013, .034, 0, 'ted') for b in np.arange(quad, h - .1, quad) for q in [w / 2 * (1 if b < h - r else math.sqrt(max(0, 1 - ((b - h + r) / r) ** 2)))]]
        p.mat('concreto', PEDRA); p.cx(-.06, w + .06, -.06, 0, 0, .08, 0, 't')
    p.peca(('arco', w, h, r, cq, ven, quad), x, y, 0, f)
def tom(c, k): return sum(min(255, int((c >> s & 255) * k)) << s for s in (16, 8, 0))
def canto(p, x0, x1, y1, rx, ry, c, dp=.18, z=0): # arredonda os dois cantos de cima de um vão aberto
    t = np.linspace(0, math.pi / 2, 7)
    for x, s in ((x0, 1), (x1, -1)):
        q = [(x + s * rx * (1 - math.cos(a)), y1 - ry + ry * math.sin(a)) for a in t]; poli(p, [(x, y1 + .001)] + q, z + .003, 'reboco', c); poli(p, [(x, y1 + .001)] + q, z - dp, 'reboco', c, -1); p.mat('reboco', c); p.fita(np.array([[(a, b, z + .003), (a, b, z - dp)] for a, b in q]), t * rx, [0, dp], inv=s > 0)
def gradil(p, x0, x1, y0, y1, c, z=-.07, passo=.13, ponta=.0): # barras em pé: um módulo só, esticado; ponta = quanto a barra passa da travessa
    n = max(1, round((x1 - x0) / 2.2)); w = (x1 - x0) / n; h = 1.
    def f(): p.mat('liso', c); p.cx(-.03, .03, -.1, h, -.03, .03, 0, 'b'); [p.cx(.03, 2.17, q - .02, q + .02, -.02, .02, 0, 'ed') for q in (.09, h - .06 - ponta)]; [p.cx(q - .011, q + .011, 0, h, -.011, .011, 0, 'bc') for q in np.linspace(0, 2.2, round(2.2 / passo) + 1)[1:-1]]
    for i in range(n): p.peca(('gdl', c, passo, ponta), x0 + i * w, y0, z, f, est(w / 2.2, y1 - y0))
    p.mat('liso', c); p.cx(x1 - .03, x1 + .03, y0 - .1, y1, z - .03, z + .03, 0, 'b')
def portao(p, x0, x1, h, c, folhas=1, z=-.07, passo=.13): portao_(p, x0, x1, h, c, folhas, z, passo); solido(p, x0, x1, z - .06, z + .06, -1, h)
def muro(p, x0, x1, h, c, mt='reboco', ate=None, **k): mureta(p, x0, x1, h, c, mt, **k); solido(p, x0, x1, -.2, .02, -1, ate or h)
def murolado(p, x, z0, z1, h, c, mt='reboco', capa=None): # muro da divisa, da rua para o fundo
    with p.em(mv(x, 0, z0, math.pi / 2)): mureta(p, 0, z1 * -1 + z0, h, c, mt, capa=capa); solido(p, 0, z0 - z1, -.17, .02, -1, h)
def ripado(p, x0, x1, y0, y1, z, c, fundo, w=.09, vao=.05): # painel de réguas em pé
    p.mat('madeira', fundo); p.quad((x0, y0, z + .008), (x1, y0, z + .008), (x1, y1, z + .008), (x0, y1, z + .008)); n = round((x1 - x0) / (w + vao) / 6); u = (x1 - x0) / n
    def f(): p.mat('madeira', c); [p.cx(u / 6 * i + vao / 2, u / 6 * (i + 1) - vao / 2, 0, 1, 0, .045, 0, 't') for i in range(6)]
    for i in range(n): p.peca(('rip', c, round(u, 3)), x0 + i * u, y0, z, f, est(1, y1 - y0))
def juntas(p, x0, x1, y0, y1, c, vs=(), z=0, passo=.24): # mata-junta das tábuas em pé
    p.mat('madeira', c)
    for x in np.arange(x0 + passo, x1 - .05, passo):
        y = y0
        for v in sorted((v for v in vs if v['x'] - .02 < x < v['x'] + v['w'] + .02), key=lambda v: v['y']): y0_ = v['y'] - .02; (y0_ > y + .05) and p.quad((x - .018, y, z + .012), (x + .018, y, z + .012), (x + .018, y0_, z + .012), (x - .018, y0_, z + .012)); y = v['y'] + v['h']
        p.quad((x - .018, y, z + .012), (x + .018, y, z + .012), (x + .018, y1, z + .012), (x - .018, y1, z + .012))
def bolota(p, x, z, r, c=0x4c6a2c, mt='grama'): # moita podada em bola
    def f():
        g = np.random.default_rng(4); a, b = np.linspace(0, 2 * math.pi, 9), np.linspace(.12, math.pi * .8, 6); k = g.uniform(.92, 1.08, (9, 6)); k[-1] = k[0]; p.mat(mt, c); p.fita(np.array([[(math.sin(v) * math.cos(u) * k[i, j], .75 + math.cos(v) * k[i, j], -math.sin(v) * math.sin(u) * k[i, j]) for j, v in enumerate(b)] for i, u in enumerate(a)]), a, b, inv=1)
    p.peca(('bola', c), x, 0, z, f, np.diag([r, r, r, 1.]))
def leque(p, x, y, z, k=1., n=26, sem=2, c=0x86a55a): # copa de folhas redondas em leque
    def fo():
        p.mat('grama', c); a = np.linspace(-2.5, 2.5, 18); P_ = [(0, 0, .8)] + [(math.sin(t) * .5 * q, .03 - .05 * abs(t) - .05 * (i % 2), .8 + math.cos(t) * .5 * q) for i, t in enumerate(a) for q in [1 if i % 2 else .72]]; F = [(0, i, i + 1) for i in range(1, len(a))]
        for f in (F, [(a_, c_, b_) for a_, b_, c_ in F]): p._p(P_, [(0, 1, .05)] * len(P_), [(u, w) for u, _, w in P_], f)
        p.mat('casca', 0x8f9a60); p.quad((-.012, 0, 0), (.012, 0, 0), (.012, 0, .8), (-.012, 0, .8)); p.quad((.012, -.004, 0), (-.012, -.004, 0), (-.012, -.004, .8), (.012, -.004, .8))
    r = np.random.default_rng(sem)
    for i in range(n):
        e = 1.15 - 1.75 * i / n; q = i * 2.4; s = k * float(r.uniform(.85, 1.15)); ce, se = math.cos(e), math.sin(e); X = np.array([[1, 0, 0, 0], [0, ce, se, 0], [0, -se, ce, 0], [0, 0, 0, 1.]]); X[:3, :3] = X[:3, :3] * s; p.peca(('leq', c), x, y, z, fo, mv(0, 0, 0, q) @ X)
def tronco(p, x, z, h, r=.13, c=0x8d8171): p.mat('casca', c); p.tubo([(x, -.3, z), (x + .04, h * .5, z), (x, h, z)], [r * 1.2, r, r * .85], 7); solido(p, x - r, x + r, z - r, z + r, -1, h)
def palmeirinhas(p, x, z, s=.42, sem=1): # palmeira de vários troncos: três pés do jogo juntos
    r = np.random.default_rng(sem); [planta(p, 'palm', x + float(r.uniform(-.15, .15)) + dx, z + dz, round(s * float(r.uniform(.8, 1.15)), 2), i == 0) for i, (dx, dz) in enumerate(((0, 0), (.5, .3), (-.45, .35)))]
def flores(p, x0, x1, y, z, cores=(0xc0392b, 0xd9b52e), n=14, sem=1): # jardineira cheia: um módulo de 80 cm repetido
    def f():
        p.mat('grama', 0x4b6a30); p.cx(0, .8, 0, .16, -.13, .13, 0, 'b'); r = np.random.default_rng(1)
        for i in range(8): a, b, k = float(r.uniform(.05, .75)), float(r.uniform(-.13, .13)), float(r.uniform(.14, .3)); p.mat('liso', cores[i % len(cores)]); p.cx(a - .035, a + .035, k, k + .06, b - .035, b + .035, 0, 'b')
    m = max(1, round((x1 - x0) / .8)); w = (x1 - x0) / m; [p.peca(('flor', cores), x0 + i * w, y, z, f, est(w / .8)) for i in range(m)]
def vasos(p, x0, x1, z, n, sem=1): # vasinhos de suculenta
    def f(): p.mat('tijolo', 0xb87a5c); p.cx(-.09, .09, 0, .17, -.09, .09, 0, 'b'); p.mat('grama', 0x7f9a6a); p.cx(-.1, .1, .17, .25, -.1, .1, 0, 'b'); p.cx(-.05, .05, .25, .31, -.05, .05, 0, 'b')
    r = np.random.default_rng(sem); [p.peca(('vaso',), float(x), .03, z + float(r.uniform(-.12, .12)), f, est(1) * [[k], [k], [k], [1]]) for x in np.linspace(x0, x1, n) for k in [float(r.uniform(.8, 1.7))]]
def poste(p, x, z, h=5.2): p.mat('concreto', 0xb9b5aa); p.tubo([(x, -.4, z), (x, h, z)], [.075, .06], 6, 0, 1); medidor(p, x - .2, 1.2, z + .06); solido(p, x - .1, x + .1, z - .1, z + .1, -1, h)
def pilar(p, x, z, h, c, r=.11, mt='reboco', y0=-.5): p.mat(mt, c); p.cx(x - r, x + r, y0, h, z - r, z + r, 0, 'b')
def hera(p, x0, x1, y0, y1, z, sem=3): # trepadeira na parede: ramos que descem, com tufos de folha miúda
    def tufo():
        r = np.random.default_rng(9)
        for i in range(11):
            a, k = i * 2.4, .42 * math.sqrt((i + .5) / 11); x, y, w, t = k * math.cos(a), k * math.sin(a), float(r.uniform(.08, .15)), float(r.uniform(0, 6.3)); f = float(r.uniform(.02, .09)); c, s_ = w * math.cos(t), w * math.sin(t); p.mat('grama', (0x9fb873, 0x7d9a50, 0xb0c07e)[i % 3]); p.quad((x - c, y - s_, f), (x + s_ * .6, y - c * .6, f + .02), (x + c, y + s_, f), (x - s_ * .6, y + c * .6, f + .03))
    r = np.random.default_rng(sem); n = max(8, round((x1 - x0) * (y1 - y0) * 1.1)); x = x0; k = 0
    for i in range(n):
        u = (i + .5) / n; v = (i % 4) / 4; X = x0 + (x1 - x0) * min(1, max(0, u + float(r.uniform(-.06, .06)))); Y = y1 - (y1 - y0) * (.15 + .5 * u + .32 * v * float(r.uniform(.5, 1.2))); e = float(r.uniform(.7, 1.25)); m = giro(float(r.uniform(0, 6.3))); m[:3, :3] = m[:3, :3] * e; p.peca(('hera',), X, max(y0, Y), z, tufo, m)
def paredes(p, x0, x1, z0, z1, y0, y1, cores, vs, mats=('reboco',) * 4): # caixa com cor própria em cada face: frente, direita, esquerda, fundo
    for q, c, v, m in zip('adef', cores, vs, mats):
        W = x1 - x0 if q in 'af' else z1 - z0
        with p.lado(q, x0, x1, z0, z1): parede(p, 0, W, y0, y1, c, [u for u in v if u['t'] != 's'], mat=m, base=int(y0 < .1))
def saca(p, C, y0, h, c, g=0, gc=0x9fcabd): # laje de sacada por um caminho em planta, com guarda-corpo de vidro verde
    def f():
        p.mat('concreto', c); p.corre([(-.12, 0), (0, 0), (0, h), (-.12, h)], C, 1, 0)
        for y, s in ((.005, -1), (h - .22 if g else h - .02, 1)): A = np.array(C); F = [f if (cruz(A[f[1]] - A[f[0]], A[f[2]] - A[f[0]]) < 0) == (s > 0) else (f[0], f[2], f[1]) for f in orelhas(C)]; p.mat('concreto', c); p._p([(x, y, z) for x, z in C], [(0, s, 0)] * len(C), C, F)
        for a, b in zip(C, C[1:]) if g else ():
            w = math.dist(a, b)
            with p.em(mv(a[0], h, a[1], math.atan2(-(b[1] - a[1]), b[0] - a[0]))): p.mat('tijovidro', gc); p.quad((0, .04, -.05), (w, .04, -.05), (w, g, -.05), (0, g, -.05)); p.quad((w, .04, -.06), (0, .04, -.06), (0, g, -.06), (w, g, -.06)); p.mat('alu', 0xcfd4d2); p.cx(0, w, g, g + .05, -.08, -.03, 0, 'ed'); [p.cx(x - .02, x + .02, 0, g, -.075, -.035, 0, 'bc') for x in np.linspace(.02, w - .02, round(w / 1.2) + 1)[:-1]]
    p.peca(('sac', repr(C), h, c, g), 0, y0, 0, f)
def mato(p, x0, x1, z0, z1, n, sd=1, t=('tufo',), e=(.7, 1.3)):
    r = np.random.default_rng(sd)
    for _ in range(n): planta(p, t[int(r.integers(len(t)))], float(r.uniform(x0, x1)), float(r.uniform(z0, z1)), round(float(r.uniform(*e)), 2))
# ---------- lado nordeste ----------
def jardimbranca(p): # e2: grade preta sobre mureta de pedra clara, entrada de concreto encostada no banco, gramado com árvore redonda e laranjeira
    L = p.L; muro(p, 5.0, L, .42, 0xc9c3b4, 'pedra', 1.6); gradil(p, 5.0, L, .5, 1.6, FE); portao(p, .15, 4.85, 1.6, FE, 2)
    tapete(p, 0, 4.9, -9.6, .1, 'concreto', 0xb4ab9c, .05, 3); tapete(p, 4.9, 14.4, -12.5, -.2, 'grama', 0xffffff, .05, 3); tapete(p, 14.4, L, -4.9, -.2, 'grama', 0xffffff, .05, 3)
    planta(p, 'ligustro', 10.3, -5.2, 1.22, 1); planta(p, 'ligustro', 13.7, -2.4, .62, 1); planta(p, 'palm', 17.0, -2.6, .36, 1); planta(p, 'palm', 20.8, -2.7, .33, 1); poste(p, 22.7, -.45)
    r = np.random.default_rng(3); p.mat('liso', 0xe08a24)
    for i in range(12): a, k = i * 2.4, float(r.uniform(.75, 1.0)); x, y, z = 13.7 + math.cos(a) * k, float(r.uniform(1.7, 2.7)), -2.4 + math.sin(a) * k; p.cx(x - .045, x + .045, y - .045, y + .045, z - .045, z + .045)
    for x, z in ((6.6, -2.2), (8.4, -1.7), (11.9, -1.6)): planta(p, 'arb', x, z, .5); p.mat('madeira', 0x9a7a55); p.cx(x + .1, x + .14, -.2, 1.35, z, z + .04, 0, 'b')
def casabranca(p): # e2: casa comprida branca, varanda, duas janelas altas marrons, segundo vão e veneziana cinza
    L, D = p.L, p.D; c = 0xe0e1e1; corpo(p, 0, L, -D, 0, 2.95, c, [O_(.25, 2.8, 2.45, 2.2, c, [P_(1.5, .9, pc=MR)]), Jl(3.45, .75, .55, 1.75, n=1, cq=0x6b3d28), Jl(4.25, .75, .55, 1.75, n=1, cq=0x6b3d28), O_(5.1, 2.2, 2.45, 4.6, c, [P_(.6 + 5.1, .85, pc=0xdad8d0)]), Vz(7.65, .9, 1.2, 1.2, 0xa4a9ab)], Q_(3, 8, 12), Q_(3, 8, 12), Q_(3, 6))
    quatro_aguas(p, 0, L, -D, 0, 3.0, 1.35, .8, 0xc3c6c4, 'fibro', 0xeeeeea); pilar(p, 1.65, -.14, 2.47, 0xecece8, .12); piso(p, 0, L, 0, .9, .06, 0xb9b2a6)
    solido(p, 0, 5.1, -D, -2.2, -1, 3); solido(p, 5.1, L, -D, -4.6, -1, 3); solido(p, 3.05, 5.1, -2.2, 0, -1, 3); solido(p, 7.3, L, -4.6, 0, -1, 3)
def piso(p, x0, x1, z0, z1, y, c=0xa9a196): p.mat('concreto', c); p.cx(x0, x1, -1.6, y, z0, z1, 0, 'b')
def garagemdegrau(p): # e2: garagem cinza no fim da entrada, platibanda em degraus
    L, D = p.L, p.D; c = 0x9ea2a4; corpo(p, 0, L, -D, 0, 2.7, c, [R_(.6, L - 1.2, 2.3, pc=0xc3c6c6)]); poli(p, [(0, 2.69), (L, 2.69), (L, 3.0), (L - .8, 3.0), (L - .8, 3.35), (L - 1.6, 3.35), (L - 1.6, 3.7), (1.6, 3.7), (1.6, 3.35), (.8, 3.35), (.8, 3.0), (0, 3.0)], 0, 'reboco', c)
    poli(p, [(0, 2.69), (L, 2.69), (L, 3.0), (L - .8, 3.0), (L - .8, 3.35), (L - 1.6, 3.35), (L - 1.6, 3.7), (1.6, 3.7), (1.6, 3.35), (.8, 3.35), (.8, 3.0), (0, 3.0)], -.15, 'reboco', c, -1); p.mat('concreto', 0xb9b7b0)
    for a, b, y in ((0, .8, 3.0), (.8, 1.6, 3.35), (1.6, L - 1.6, 3.7), (L - 1.6, L - .8, 3.35), (L - .8, L, 3.0)): p.cx(a, b, y, y + .06, -.2, .05)
    laje(p, 0, L, -D, 0, 2.7); solido(p, 0, L, -D, 0, -1, 2.8)
def casavermelha(p): # e3: garagem de cinco metros na frente, telha vermelho-escura, beiral de madeira; a parte atrás da palmeira é suposta
    L, D = p.L, p.D; c = 0xddd3bf; corpo(p, 1.3, L, -D, 0, 2.9, c, [O_(.25, 5.0, 2.5, 4.8, c, [P_(1.0, .95, pc=0x6a4128), Jl(2.8, .9, 1.7, 1.2, n=2, cq=0x6a4128)], 0xa59a8b), Vz(6.6, .9, 1.7, 1.25, 0x6b5140), Vz(9.4, .9, 1.7, 1.25, 0x6b5140)], Q_(3, 8), Q_(3, 8), Q_(2, 8))
    duas_aguas(p, 1.3, L, -D, 0, 2.95, 1.5, .7, 0xa58f8a, parede_=c, frente=0, beira=0x6b4630); [pilar(p, x, -.13, 2.52, 0xe8dfcc, .14) for x in (1.7, 6.42)]
    solido(p, 1.3, L, -D, -4.8, -1, 3); solido(p, 6.55, L, -4.8, 0, -1, 3)
def frentevermelha(p): # e3: grade clara com base de chapa cinza-azulada, dois portões e a palmeira de leque
    L = p.L; z = -.07; cb = 0x8a97a3; c = 0xc3c7c8
    for a, b in ((0, 1.2), (7.5, L)): gradil(p, a, b, .06, 1.5, c, z, .13, .12); p.mat('alu', cb); p.cx(a, b, .05, .6, z - .02, z + .02, 0, 'b'); solido(p, a, b, -.15, 0, -1, 1.5)
    for a, b, n in ((1.25, 2.25, 1), (2.35, 7.45, 2)): portao(p, a, b, 1.42, c, n, z, .13); p.mat('alu', cb); p.cx(a + .06, b - .06, .1, .6, z - .015, z + .025, 0, '')
    tapete(p, 0, 7.5, -5, .1, 'concreto', 0xb0a796, .05, 3); tapete(p, 7.5, L, -5, -.15, 'concreto', 0xbdb6a8, .06, 3); tronco(p, 10.0, -2.3, 1.5, .16); leque(p, 10.0, 1.6, -2.3, 1.45, 46); leque(p, 10.3, .8, -1.9, 1.1, 18, 5); planta(p, 'samambaia', 12.6, -1.5, 1.1); planta(p, 'buxinho', 8.4, -1.1, 1.3)
def sacadas(p): # e4: prédio de cinco pisos: vitrines e garagem sob marquise branca; quatro andares de sacadas de canto redondo dos dois lados da coluna
    L, D = p.L, p.D; b = 0xe2e2e0; cz = 0xb3b2af; g = 3.2; fh = 3.05; H = g + 4 * fh; zb = -1.35
    corpo(p, 0, L, -D, 0, g, b, [Vz(.95, 1.2, .9, .9, 0xeeeeec), V_(2.5, .05, 2.75, 2.5, n=2, cq=0xd9dad8, ramo=0), V_(5.35, .05, 2.75, 2.5, n=2, pf=1, cq=0xd9dad8, ramo=0), O_(8.6, 3.2, 2.75, 1.3, b, [R_(8.75, 2.9, 2.5, pc=0xebebe9)], 0xa8a49b)], Q_(5, 11, y=1.5, h=.7))
    p.mat('liso', 0xdfd9d6) # adesivo rosé no vidro; o nome é de pessoa e não vai escrito
    for a in (2.6, 5.45): p.quad((a, .15, -.275), (a + 2.55, .15, -.275), (a + 2.55, 2.45, -.275), (a, 2.45, -.275)); recado(p, a + .3, a + 2.2, 1.35, 1.75, -.27, 0xb9b4b2, 2)
    p.mat('liso', 0xd9b3ab); [p.quad((a, .1, -.27), (a + w, .1, -.27), (a + w * .4, .62, -.27), (a, .85, -.27)) for a, w in ((2.6, 1.7), (5.45, 1.2))]
    p.mat('reboco', 0xe9e9e6); p.cx(-.1, L + .1, g - .3, g + .12, -.1, 1.2); medidor(p, .15, 1.15, 0, 2)
    for a in (.0, L - 1.7): p.mat('reboco', 0xe9e9e6); p.cx(a, a + 1.7, g + .12, g + .5, .75, 1.15, 0, 'b'); flores(p, a + .06, a + 1.64, g + .48, .95, n=18, sem=int(a) + 1)
    lat = [dict(t='j', x=x, y=g + k * fh + 1.3, w=.8, h=.8, n=1, cq=0xd4d6d6, fino=1, ps=0) for k in range(4) for x in (4.2, 9.6)]; fr = []
    for k in range(4): y = g + k * fh + .1; fr += [Jl(.8, y, 1.9, 2.25, n=2, cq=AC, ps=0), Vz(2.75, y, 1.5, 2.25, 0xecece9), Vz(L - 4.25, y, 1.5, 2.25, 0xecece9), Jl(L - 2.7, y, 1.9, 2.25, n=2, cq=AC, ps=0)]
    paredes(p, 0, L, -D, zb, g, H, (b, cz, cz, cz), (fr, lat, (), [dict(v, x=v['x'] - 1.5) for v in lat]), ('reboco', 'concreto', 'concreto', 'concreto')); laje(p, 0, L, zb, 0, g)
    xa, xb = 5.45, L - 5.45
    with p.em(mv(xa, 0, -.12)): parede(p, 0, xb - xa, g, H + .5, cz, [Jl(.4, g + k * fh + 1.1, xb - xa - .8, .75, n=1, ps=0) for k in range(4)], mat='concreto')
    p.mat('concreto', cz); [p.quad(*((x, y, z) for y, z in (((g, -.12), (g, zb), (H + .5, zb), (H + .5, -.12)) if s > 0 else ((g, zb), (g, -.12), (H + .5, -.12), (H + .5, zb))))) for x, s in ((xb, 1), (xa, -1))]
    t = np.linspace(0, math.pi / 2, 5); C = [(0, zb)] + [(round(.95 - .95 * math.cos(a), 3), round(-.95 + .95 * math.sin(a), 3)) for a in t] + [(round(xa - .95 + .95 * math.sin(a), 3), round(-.95 + .95 * math.cos(a), 3)) for a in t] + [(xa, zb)]
    for q in range(2):
        with p.em(mv(q * xb, 0, .15)):
            for k in range(4): saca(p, C, g + k * fh - (.1 if k else -.02), .95, cz, .28)
            saca(p, C, H - .15, .4, cz)
    platibanda(p, 0, L, -D, zb, H, .45, cz, 0xa8a49a); p.mat('concreto', 0x94928d); p.cx(3.6, 8.4, H, H + 3.3, -D + .3, -D + 4.6, 0, 'b'); split(p, 4.6, g + fh + .5, zb); split(p, L - 1.0, g + 2 * fh + 1.3, zb)
    solido(p, 0, 8.6, -D, 0, -1, g); solido(p, 8.6, L, -D, -1.3, -1, g); solido(p, 11.8, L, -1.3, 0, -1, g); solido(p, 0, L, -D, zb, g, H)
def frentesacadas(p): # e4: pátio de placas até a rua, muros brancos dos lados, jardineira baixa
    L = p.L; tapete(p, 0, L, -4.1, .1, 'ladrilho', 0xa7a298, .07, 3); [murolado(p, x, -.05, -4.0, 1.6, 0xe4e3df) for x in (.0, L - .17)]; tapete(p, 8.9, 12.2, -4.1, .1, 'concreto', 0x96928a, .085, 3)
    for a, s in ((.4, 3), (7.0, 4)): p.mat('reboco', 0xe4e3df); p.cx(a, a + 1.6, -.4, .42, -3.4, -3.0, 0, 'b'); flores(p, a + .05, a + 1.55, .4, -3.2, n=16, sem=s); solido(p, a, a + 1.6, -3.4, -3, -1, .5)
def lotefundo(p): # e5: pilar de tijolo, portão marrom baixo, tuia cheia, brita e cimento com musgo; da metade direita a ficha não viu nada (caminhão na frente)
    L = p.L; p.mat('tijolo', 0xb0694a); p.cx(.05, .6, -.4, 1.8, -.5, .05, 0, 'b'); p.mat('concreto', 0xb0aba0); p.cx(0, .65, 1.8, 1.88, -.55, .1); solido(p, .05, .6, -.5, .05, -1, 1.8); portao(p, .7, 6.7, 1.3, 0x5a3626, 2, -.2, .14)
    muro(p, 6.85, L, .9, 0xbab3a5); tapete(p, 0, 7.0, -14, .1, 'concreto', 0xa39d8f, .05, 3); tapete(p, 7.0, L, -14, -.15, 'grama', 0xffffff, .05, 3); murolado(p, .0, -.6, -13.8, 2.3, 0x9a9894, 'concreto');
    with p.em(mv(.02, 0, -1.2, math.pi / 2)): hera(p, 1.0, 5.4, .5, 2.7, .03); hera(p, 6.2, 9.2, .9, 2.6, .03, 6)
    planta(p, 'tuia', 7.7, -1.5, .72, 1); planta(p, 'arb', 7.7, -1.5, 1.0); planta(p, 'touceira', 12.0, -5.0, 1.1); mato(p, 8.4, L - .4, -12, -.7, 9, 8)
def casapequena(p): # captura 16: duas águas alaranjadas, metade clara (telha nova) e varal coberto na frente; sem fachada
    L, D = p.L, p.D; c = 0xdfe3df; corpo(p, 0, L, -D, 0, 2.7, c, [Jl(.8, .95, 1.5, 1.1, n=2), P_(3.2, .85, pc=0xe4e2dc)], [Jl(3, 1, 1.3, 1.1, n=2)], [Jl(3, 1, 1.3, 1.1, n=2)]); x = L / 2
    duas_aguas(p, 0, L, -D, 0, 2.7, 1.25, .45, 0xbcb8a8, parede_=c); cobertura(p, .3, 3.2, .3, 2.4, 2.35, 0xb7b4aa, 0x8d9296, 2, .15); solido(p, 0, L, -D, 0, -1, 3)
def casasombra(p): # captura 16: casa escondida na sombra da obra, telhado cinza liso; sem fachada
    L, D = p.L, p.D; c = 0xcfcac0; corpo(p, 0, L, -D, 0, 2.8, c, [Jl(.7, .95, 1.4, 1.1, n=2), P_(3.3, .9, pc=0x7a5a42)], [Jl(4, 1, 1.4, 1.1, n=2)], [Jl(4, 1, 1.4, 1.1, n=2)]); duas_aguas(p, 0, L, -D, 0, 2.8, .9, .4, 0x9ea19f, 'fibro', parede_=c); solido(p, 0, L, -D, 0, -1, 3)
def arcos(p): # e6: empena para a rua, porta-janela, janela de quatro folhas e varanda de cantos redondos
    L, D = p.L, p.D; c = 0xd9c59a; corpo(p, 0, L, -D, 0, 2.95, c, [Vz(.5, .05, 1.3, 2.15), Jl(2.35, .95, 2.3, 1.25, n=4, cq=AC), O_(5.35, 3.3, 2.45, 2.4, c, [P_(6.0, .9, pc=AC), Jl(7.2, 1.0, 1.2, 1.1, n=2, cq=AC)], 0xcfc4b0)], Q_(2.5, 7), Q_(2.5, 7), Q_(3)); canto(p, 5.35, 8.65, 2.47, .8, .7, c)
    duas_aguas(p, 0, L, -D, 0, 2.95, 1.7, .55, 0x8f8a84, parede_=c, beira=0xe6e4de); piso(p, 0, L, 0, .8, .07, 0xc9bfad); planta(p, 'vasobuxo', 5.1, .4, 1.1); planta(p, 'vasorafis', 2.1, .45, .8); solido(p, 0, 5.35, -D, 0, -1, 3); solido(p, 5.35, L, -D, -2.4, -1, 3); solido(p, 8.65, L, -2.4, 0, -1, 3)
def frentearcos(p): L = p.L; muro(p, 0, 6.0, .38, 0xe4e2dc, ate=1.2); gradil(p, 0, 6.0, .42, 1.2, AC, -.07, .13, .1); portao(p, 6.15, L - .1, 1.15, AC, 1); tapete(p, 0, 6, -4, -.2, 'grama', 0xffffff, .05); tapete(p, 6, L, -4, .1, 'concreto', 0xc0b7a6, .05); planta(p, 'palm', 1.3, -1.9, .5, 1); planta(p, 'azaleia', 3.4, -.9, .9); planta(p, 'vasocapim', 4.9, -1.0, 1.1)
def azulada(p): # e7: cinza-azulada, varanda de canto com pilares de pedra, venezianas brancas e porta de vidro escuro
    L, D = p.L, p.D; c = 0xa3a8b0; v = 2.5; corpo(p, v, L, -D, 0, 2.8, c, [Vz(.3, .9, 1.5, 1.2), Jl(2.05, .05, .95, 2.15, n=1, cq=0x33373b, ps=0), Vz(3.3, .9, 2.1, 1.2)], Q_(2.2, 9), (), Q_(3)); corpo(p, 0, v, -D, -2.6, 2.8, c, [P_(.8, .9, pc=AC)], (), Q_(2, 7), ())
    quatro_aguas(p, 0, L, -D, 0, 2.85, 1.5, .6, 0xc3b4b2); piso(p, -.05, v, -2.6, .1, .1, 0x9d9890)
    for x in (.2, 1.95): p.mat('pedra', 0x8d9094); p.cx(x, x + .36, 0, 2.7, -.4, -.04, 0, 'cb')
    with p.lado('d'): split(p, 5.2, 1.9, 0); split(p, 6.8, 1.9, 0)
    solido(p, v, L, -D, 0, -1, 2.9); solido(p, 0, v, -D, -2.6, -1, 2.9)
def frenteazulada(p): # e7: gradil fino baixo sobre pedra, brita, três buxos, plaquinha rosa que não dá para ler
    L = p.L; muro(p, 0, L - 2.6, .3, 0xa39d92, 'pedra', .9); gradil(p, 0, L - 2.6, .35, .9, AC, -.07, .11); portao(p, L - 2.5, L - .5, .9, AC, 1, -.07, .11); tapete(p, 0, L, -3.2, -.18, 'concreto', 0xc3beb2, .05, 2.5); [bolota(p, x, -1.3, r) for x, r in ((1.3, .42), (3.0, .36), (4.9, .44))]
    p.mat('liso', 0xe6e6e2); p.cx(3.96, 4.02, -.2, 1.9, -.8, -.74, 0, 'b'); p.cx(3.6, 4.4, 1.35, 1.9, -.73, -.7); recado(p, 3.66, 4.34, 1.42, 1.84, -.7, 0xd06a92, 3); poste(p, L - .2, -.5)
def frenteobra(p): # e8: entrada de brita com telha metálica cinza, portão de madeira aberto e tapume azul em dois trechos
    L = p.L; tapete(p, 0, 7.2, -23.5, .1, 'concreto', 0xa8a195, .09, 3); tapete(p, 7.2, L, -23.5, .1, 'concreto', 0xb08f6c, .08, 3)
    def chapas(x0, x1, c, h=2.2):
        n = max(1, round((x1 - x0) / 1.1)); w = (x1 - x0) / n
        def f():
            p.mat('alu', c); q = [(i * w / 6 + a, b) for i in range(6) for a, b in ((0, 0), (.04, .025), (w / 12, .025), (w / 12 + .04, 0))] + [(w, 0)]; p.fita(np.array([[(x, y, z_) for y in (-.3, h)] for x, z_ in q]), [x for x, _ in q], [0, h + .3], lisoi=0); p.quad((w, -.3, -.01), (0, -.3, -.01), (0, h, -.01), (w, h, -.01))
        for i in range(n): p.peca(('tap', round(w, 3), h, c), x0 + i * w, 0, 0, f)
        p.mat('madeira', 0x8a6f52); p.cx(x0, x1, h - .35, h - .27, -.09, -.02, 0, ''); solido(p, x0, x1, -.15, .05, -1, h)
    chapas(.1, 1.8, 0xa9adb0); chapas(7.2, 13.0, 0x2f62bd); chapas(13.0, L, 0x3366c0, 2.1)
    with p.em(mv(0, 0, 0, math.pi / 2)): chapas(.1, 12, 0xa3a7aa)
    p.mat('liso', 0x2f62bd); q = [(16.8, .1, -21), (18.9, .1, -20.6), (18.6, 1.7, -21.6), (17.2, 1.5, -21.8), (17.8, .1, -23), (18.7, .2, -22.8)]; [p.quad(q[a], q[b], q[c_], q[d_]) for a, b, c_, d_ in ((0, 1, 2, 3), (3, 2, 5, 4), (1, 5, 2, 2), (4, 0, 3, 3))] # lona azul sobre o material
    for x, a in ((1.9, 1.9), (7.1, 1.25)): # folhas do portão abertas para dentro
        with p.em(mv(x, 0, -.1, a)): p.mat('enrolar', 0xa9adb0, 1, 2.3, 2); p.quad((0, .1, .0), (2.3, .1, .0), (2.3, 2.1, .0), (0, 2.1, .0)); p.quad((2.3, .1, -.01), (0, .1, -.01), (0, 2.1, -.01), (2.3, 2.1, -.01)); p.mat('madeira', 0xa38c6c); [p.cx(*q, .0, .06, 0, '') for q in ((0, 2.3, .1, .22), (0, 2.3, 1.0, 1.12), (0, 2.3, 1.98, 2.1), (0, .1, .1, 2.1), (2.2, 2.3, .1, 2.1))]; p.quad((.1, 1.98, .05), (.1, 1.84, .05), (2.2, 1.12, .05), (2.2, 1.26, .05))
    r = np.random.default_rng(4)
    for x, z, w, h in ((10.4, -7, 3.6, 1.1), (14.4, -9, 2.8, .8)): # areia e brita
        t = np.linspace(0, 2 * math.pi, 13); k = r.uniform(.88, 1.12, 13); k[-1] = k[0]; p.mat('concreto', 0xc2ab86 if w > 3 else 0x8d8a85); p.fita(np.array([[(x + math.cos(a) * w / 2 * q * k[i], h * (1 - q ** 1.4) - (.1 if q == 1 else 0), z - math.sin(a) * w / 2 * q * k[i]) for q in (1, .72, .42, .02)] for i, a in enumerate(t)]), t * w / 2, [0, .6, 1.2, 1.8])
    def pal(): p.mat('tijolo', 0xc4a48e); p.cx(-.5, .5, .12, 1.05, -.5, .5, 0, 'b'); p.mat('madeira', 0x9a7a55); [p.cx(-.55, .55, 0, .12, z - .06, z + .06) for z in (-.44, 0, .44)]
    [p.peca(('pal',), x, .05, z, pal) for x, z in ((16.6, -5), (17.9, -5.1), (16.7, -6.4))]; solido(p, 16, 18.5, -7, -4.5, -1, 1)
    p.mat('zinco', 0x7f6350); [p.cx(8.0 + .1 * (i % 5), 12.6 + .1 * (i % 4), .1 + .03 * (i // 5), .125 + .03 * (i // 5), -1.3 + .07 * (i % 5), -1.27 + .07 * (i % 5)) for i in range(12)]
def obra(p): # e8, conferido de frente: embasamento largo de tijolo de quatro pisos, sem janela e com o canto direito aberto embaixo; em cima, duas torres: um piso de tijolo, dois só de esqueleto e escoras no topo
    L, D = p.L, p.D; fh = 3.1; co = 0x9c988f; ti = 0xc4967a
    for k in range(4):
        for q in 'adef':
            with p.lado(q):
                W = L if q in 'af' else D; vs = [dict(t='o', x=L - 8.4, y=.02, w=8.1, h=2.4, d=3.5, fc=0x5b554e, piso=0x9a9184)] if q == 'a' and k == 0 else []; parede(p, 0, W, k * fh - (1.8 if k == 0 else 0), (k + 1) * fh - .4, ti if k % 2 else tom(ti, .92), vs, mat='tijolo', suj=0, base=0, topo=0); p.mat('concreto', co); p.cx(-.05, W + .05, (k + 1) * fh - .4, (k + 1) * fh, -.05, .08, 0, 't'); n = round(W / 5)
                for i in range(n + 1): x = min(W - .3, max(0, W * i / n - .15)); p.cx(x, x + .3, k * fh - (.8 if k == 0 else 0), (k + 1) * fh - .4, 0, .05, 0, 'tcb')
    H = 4 * fh; laje(p, 0, L, -D, 0, H, 0xa39e94); TW, TD = 11., 13.; X4 = (0, TW / 3, TW * 2 / 3, TW); [hera(p, *q) for q in ((9.2, 13.4, 5.2, 9.8, .1, 3), (13.8, 18.2, 3.6, 7.0, .1, 6))]
    def ossos(tij):
        p.mat('concreto', co); p.cx(-.15, TW + .15, fh - .3, fh, -TD - .15, .15, 0); [p.cx(x - .15, x + .15, 0, fh - .3, z - .15, z + .15, 0, 'cb') for x in X4 for z in (0, -TD / 2, -TD)]; p.cx(TW / 3 + .6, TW * 2 / 3 - .6, 0, fh - .3, -8.4, -4.4, 0, 'cb'); p.cx(TW / 3 - .1, TW * 2 / 3 + .1, -.02, .14, .15, 1.3, 0, 't'); p.cx(TW / 3 - .1, TW * 2 / 3 + .1, .14, .7, 1.2, 1.3, 0, 'b')
        for q, W in (('a', TW), ('f', TW), ('d', TD), ('e', TD)):
            with p.lado(q, 0, TW, -TD, 0):
                w = W / (3 if q in 'af' else 2)
                for i in range(3 if q in 'af' else 2):
                    if q in 'af' and i == 1: continue
                    if tij: parede(p, i * w + .15, (i + 1) * w - .15, 0, fh - .3, ti if i else tom(ti, .9), [dict(t='h', x=i * w + w / 2 - .6, y=1.0, w=1.2, h=1.0, d=.14, rc=0x8a5a44)], mat='tijolo', suj=0, base=0, topo=0)
                    elif i != 1: parede(p, i * w + .15, i * w + .15 + w * .35, 0, 1.1, tom(ti, .85), mat='tijolo', suj=0, base=0, topo=0)
    def topo():
        r = np.random.default_rng(3); p.mat('zinco', 0x7d6048); [p.cx(x + a, x + a + .03, 0, 1.3, z, z + .03, 0, 'b') for x in (0, TW - .2) for z in (-.05, -TD + .05) for a in (-.08, .1)]; p.mat('concreto', co); [p.cx(x - .15, x + .15, 0, h, z - .15, z + .15, 0, 'b') for x, h in zip(X4, (2.7, 1.9, 2.7, 2.3)) for z in (0, -TD / 2)]
        p.mat('madeira', 0xa58a62); [p.cx(x - .04, x + .04, 0, 2.4, z - .04, z + .04, 0, 'b') for x in np.arange(4.0, TW, .9) for z in (-.3, -3.5)]; [p.cx(3.8, TW, 2.4, 2.75, z - .06, z + .06) for z in (-.3, -3.5)]; [p.cx(x, x + .12, 2.75, 2.9, -4, .3) for x in np.arange(3.9, TW, .8)]
    for x in (3.4, 17.4):
        for k in range(3): p.peca(('ossos', k == 0), x, H + k * fh, -1.6, lambda: ossos(k == 0))
        p.peca(('topo',), x, H + 3 * fh, -1.6, topo); solido(p, x, x + TW, -1.6 - TD, -1.6, H, H + 3 * fh)
    p.mat('concreto', co); [p.cx(14.4, 17.4, H + k * fh - .3, H + k * fh, -11, -6, 0, '') for k in (1, 2)]; [p.cx(x - .15, x + .15, H, H + 2 * fh, -6.3, -6, 0, 'cb') for x in (15.2, 16.6)]
    xe = 22.6; p.mat('zinco', 0x7f8a92); [p.cx(xe + a, xe + a + .07, -.5, 20.5, .3 + b, .37 + b, 0, 'b') for a in (0, 1) for b in (0, .9)]; [p.cx(xe, xe + 1.07, y, y + .06, z, z + .05, 0, 'b') for y in np.arange(1, 20.5, 1.5) for z in (.3, 1.2)]; p.cx(xe - .1, xe + 1.2, .2, 2.2, .4, 1.2); solido(p, 0, L, -D, 0, -1, H); solido(p, xe, xe + 1.1, .2, 1.3, -1, 20)
def tabuas(p): # e9: casa de tábuas azul-claras, empena quase branca, varandinha azul forte; a água da direita continua por cima da garagem aberta
    L, D = p.L, p.D; a = 8.4; c = 0x7fb2dc; h = 2.85; f = [Vz(.55, .95, 1.3, 1.15), O_(2.5, 2.3, 2.3, 1.5, 0x3f8fd6, [P_(3.2, .9, pc=0xecebe6)], 0x9c5a44), Vz(5.2, .95, .6, 1.15), Jl(6.3, .95, 1.5, 1.15, n=2, cq=AC)]
    corpo(p, 0, a, -D, 0, h, c, f, Q_(3, 6), Q_(2, 6), Q_(3), mat='madeira'); juntas(p, 0, a, .42, h, tom(c, .8), f)
    for q in 'de':
        with p.lado(q, 0, a): juntas(p, 0, D, .3, h, tom(c, .8), Q_(3, 6) if q == 'd' else Q_(2, 6))
    xm = a / 2; i = .25; t = h + xm * i; yb = lambda x: t - abs(x - xm) * i; ct = 0xa9a196; z0, z1 = -D - .4, .6; X1 = L + .15; telha(p, (-.6, yb(-.6), z0), (-.6, yb(-.6), z1), (xm, t, z1), (xm, t, z0), ct); telha(p, (X1, yb(X1), z1), (X1, yb(X1), z0), (xm, t, z0), (xm, t, z1), ct); cumeeira_(p, (xm, t, z0), (xm, t, z1), ct)
    with p.lado('e', 0, a): split(p, 7.9, 1.75, 0)
    p.mat('madeira', 0xe4e2db)
    for z, s in ((z1, 1), (z0, -1)):
        for x in (-.6, X1): q = [(x, yb(x), z), (xm, t, z), (xm, t - .17, z), (x, yb(x) - .17, z)]; q = q if (x > xm) == (s < 0) else q[::-1]; p.quad(*[(u, v, w + .01 * s) for u, v, w in q[::-1]])
    p.quad((-.6, yb(-.6) - .1, z0), (xm, t - .1, z0), (xm, t - .1, z1), (-.6, yb(-.6) - .1, z1)); p.quad((xm, t - .1, z0), (X1, yb(X1) - .1, z0), (X1, yb(X1) - .1, z1), (xm, t - .1, z1))
    [poli(p, [(0, h), (a, h), (xm, t - .1)], z, 'madeira', 0xd3d5d6, s) for z, s in ((0, 1), (-D, -1))]; p.mat('madeira', 0xb4b6b7); [p.quad((x - .015, h, .012), (x + .015, h, .012), (x + .015, yb(x) - .12, .012), (x - .015, yb(x) - .12, .012)) for x in np.arange(.5, a - .3, .4)]
    p.mat('concreto', 0xa5a097); p.cx(-.04, a + .04, -1.8, .0, -D - .04, .04, 0, 'b')
    def cob(): p.mat('tijolo', 0xb98d78); p.cx(0, .4, 0, .4, 0, .05, 0, 'tb'); p.mat('borracha', 0x2a1a14); [p.quad((x, y, .054), (x + .11, y, .054), (x + .11, y + .11, .054), (x, y + .11, .054)) for x in (.05, .24) for y in (.05, .24)]
    [p.peca(('cob',), x, .02, 0, cob) for x in np.arange(0, 8.3, .4) if not 2.2 < x < 4.75]; [pilar(p, L - .1, z, yb(L - .1) - .08, 0xe6e6e2, .05, 'liso') for z in (.3, -3, -6.4)]; piso(p, a, L + .1, -D, .5, .05, 0xa9a297); piso(p, 2.5, 4.8, 0, .9, .1, 0xa59c91); solido(p, 0, 2.5, -D, 0, -1, h); solido(p, 2.5, 4.8, -D, -1.5, -1, h); solido(p, 4.8, a, -D, 0, -1, h)
def frentetabuas(p): # e9: mureta de cimento, jardim de brita com flor vermelha, entrada larga aberta, muro da divisa com capa de telha
    L = p.L; muro(p, 0, 7.0, .5, 0xa7a49b, 'concreto'); tapete(p, 0, 7.0, -6, -.18, 'concreto', 0xb9b2a4, .06, 3); tapete(p, 7.0, L, -6, .1, 'concreto', 0xaaa397, .055, 3); murolado(p, L - .17, -.05, -12, 1.5, 0xa9a69d, 'concreto', 0xa06049)
    for x, z in ((1.0, -1.2), (2.4, -2.4), (4.2, -1.1), (5.7, -2.2)): planta(p, 'arb', x, z, .55); p.mat('liso', 0xc23a2c); r = np.random.default_rng(int(x * 9)); [p.cx(x + a - .04, x + a + .04, y, y + .07, z + b - .04, z + b + .04, 0, 'b') for a, b, y in zip(r.uniform(-.4, .4, 9), r.uniform(-.35, .4, 9), r.uniform(.4, .75, 9))]
    planta(p, 'samambaia', 3.2, -3.6, 1.1); planta(p, 'touceira', 6.2, -3.8, .8)
def velha(p): # e10: casa de madeira sem pintura sobre pilaretes de tijolo, duas janelas fechadas e varandinha no canto direito
    L, D = p.L, p.D; c = 0x8a8078; h = 3.1; y = .5; f = [Vz(.9, y + .95, 1.1, 1.15, 0x75695e), Vz(3.2, y + .95, 1.1, 1.15, 0x75695e)]; xv = 5.6
    corpo(p, 0, xv, -D, 0, h, c, f, (), Q_(3, 6, y=1.5, c=0x75695e), Q_(3, y=1.5, c=0x75695e), y0=y, mat='madeira'); corpo(p, xv, L, -D, -2.0, h, c, [P_(.7, .85, pc=0x6b5b4c) | dict(y=y + .02)], Q_(3, y=1.5, c=0x75695e), y0=y, mat='madeira'); juntas(p, 0, xv, y, h, 0x6a625b, f, passo=.22)
    for q, x0, x1, z1 in (('d', 0, L, -2.0), ('e', 0, L, 0)):
        with p.lado(q, x0, x1, -D, z1): juntas(p, 0, D + z1, y, h, 0x6a625b, Q_(3, 6, y=1.5) if q == 'e' else Q_(3, y=1.5), passo=.3)
    p.mat('madeira', 0x7b7067); p.cx(-.05, L + .05, y - .12, y + .02, -D - .05, .05); [p.cx(x - .06, x + .06, y, h, -.14, -.02, 0, 'cb') for x in (L - .1,)]; duas_aguas(p, 0, L, -D, 0, h, 1.35, .7, 0x7a7d78, parede_=0x8a8078, frente=0, beira=0x7b7067); p.mat('concreto', 0xb0a496)
    [p.cx(x - .16, x + .16, -1.2, y - .12, z - .16, z + .16, 0, 'cb') for x in np.linspace(.2, L - .2, 5) for z in (-.2, -D / 2, -D + .2)]; p.mat('concreto', 0x9c968b); [p.cx(xv + .6, xv + 1.8, -.4, .17 * k, .05, .95 - .3 * k, 0, 'b') for k in (1, 2)]; solido(p, 0, xv, -D, 0, -1, h); solido(p, xv, L, -D, -2, -1, h); solido(p, xv, L, -2, 0, -1, y)
def anexovelho(p): # e10: anexo de alvenaria branca descascada, janela de grade
    L, D = p.L, p.D; c = 0xd2d0c9; corpo(p, 0, L, -D, 0, 2.3, c, [Jl(1.2, .95, 1.2, 1.0, n=2, cq=0x4a4d4f, grade=0x4a4d4f)], (), (), [P_(1, .8)], suj=1.8); yb = lambda x: 2.3 + .3 * x; telha(p, (-.3, yb(-.3), -D - .3), (-.3, yb(-.3), .35), (L, yb(L), .35), (L, yb(L), -D - .3), 0x8d8a84, 'fibro'); [poli(p, [(0, 2.29), (L, 2.29), (L, yb(L) - .03)], z, 'reboco', c, s_) for z, s_ in ((0, 1), (-D, -1))]; r = np.random.default_rng(8)
    for x, y, s in ((.6, .5, .5), (3.0, .35, .7), (2.9, 1.9, .4)): poli(p, [(x + s * k * math.cos(a), y + s * .5 * k * math.sin(a)) for a in np.linspace(0, 6.28, 10)[:-1] for k in [float(r.uniform(.6, 1.1))]], .006, 'tijolo', 0xb7a799)
    solido(p, 0, L, -D, 0, -1, 2.6)
def terreiro(p): # e10: terra, resto de cerca de ripas, tocos, mamoeiro na divisa, árvore grande com hera na esquina e placa velha
    L = p.L; tapete(p, 0, L, -9, .1, 'concreto', 0xb39b7c, .06, 3); r = np.random.default_rng(6)
    p.mat('concreto', 0x9c9283); p.cx(1.0, L - 1.6, -.4, .16, -.3, -.08, 0, 'b'); p.mat('madeira', 0x6f6052); [p.cx(x - .07, x + .07, -.3, h, -.62, -.48, 0, 'b') for x, h in ((1.4, 1.25), (4.6, 1.15), (8.3, 1.2), (12.0, 1.1))] # esteios da cerca que acabou
    for i in range(5): # ripas que sobraram, tortas
        x = 2.9 + i * .3
        with p.em(mv(x, 0, -.35) @ giro(float(r.uniform(-.12, .12)))): p.mat('madeira', (0x8f8272, 0x7d7265)[i % 2]); p.cx(-.04, .04, -.2, float(r.uniform(.7, 1.05)), -.012, .012, 0, 'b')
    p.mat('madeira', 0x857866); p.cx(1.4, 4.6, .55, .61, -.42, -.39); p.mat('casca', 0x8b7c68); [p.tubo([(x, -.2, z), (x, h, z)], .16, 8, 0, 1) for x, z, h in ((7.4, -2.4, .4), (10.4, -1.6, .3))]
    tronco(p, .7, -3.2, 3.6, .1, 0x9a9482); leque(p, .7, 3.55, -3.2, 1.05, 15, 7, 0x86a55a); planta(p, 'rua', 12.8, -3.4, 1.05, 1); p.mat('grama', 0x4c6a2c); p.tubo([(12.8, -.1, -3.4), (12.84, 1.2, -3.4), (12.8, 2.6, -3.4)], [.36, .3, .24], 8)
    p.mat('zinco', 0x8f9496); p.tubo([(14.6, -.4, -.5), (14.6, 2.9, -.5)], .03, 6); p.mat('liso', 0xb9b09a); p.cx(14.05, 15.15, 1.7, 2.25, -.46, -.44); recado(p, 14.15, 15.05, 1.78, 2.17, -.44, 0x8a5a48, 2); planta(p, 'arb', .9, -5.2, .8); planta(p, 'arb', 1.4, -1.6, .6); mato(p, .5, L - 1, -7.5, -.8, 14, 17)
def cinza(p): # e6 da Germano: casa inacabada de dois andares: garagem aberta entre pilares de reboco, caixa branca em cima com varanda corrida de vidro, laje de concreto manchado; laterais e fundos sem pintura (vistos da 12 de Junho)
    L, D = p.L, p.D; b = 0xe6e5e1; c = 0xb0afab; cl = 0x9d9a93; g = 3.35; H = 7.1; G_ = 7.5; xb = L - 4.2; za = -1.9; jc = lambda x, y, w=1.3, h=1.1: Jl(x, y, w, h, n=2, cq=0x5b5f60, ps=0); co = ('concreto',) * 4
    corpo(p, 0, 2.7, -G_, 0, g, b, [P_(.95, .8, 2.3, pc=0x23262a)], suj=.4) # bloco branco com a porta preta estreita
    paredes(p, 0, L, -D, -G_, -1.6, g, (tom(c, .92), c, c, c), ([dict(t='o', x=6.2, y=.05, w=1.1, h=2.15, d=.4, fc=0x5f5c57, piso=0x8d887e), dict(t='o', x=10.4, y=.05, w=1.1, h=2.15, d=.4, fc=0x5f5c57, piso=0x8d887e)], [jc(5, 1.2)], [jc(3, 1.2)], [jc(4, 1.0), jc(10, 1.0)]), co)
    p.mat('concreto', c); p.cx(L - .2, L, -1.6, g, -G_, 0, 0, 'b'); [p.cx(x, x + .3, -.6, g, z - .3, z, 0, 'bc') for x in (6.9, 11.2, L - .5) for z in (0, -4.2)]; p.cx(2.7, L, g - .3, g, -.3, -.05, 0, 't'); p.quad((2.7, g, -G_), (L, g, -G_), (L, g, 0), (2.7, g, 0)); p.mat('concreto', 0x8f8a80); p.quad((2.7, .05, 0), (L, .05, 0), (L, .05, -G_), (2.7, .05, -G_))
    p.mat('concreto', cl); p.cx(-.1, L + .1, g, g + .28, -.3, .75); p.cx(-.1, L + .1, g, g + .28, -D, -.3, 0, 'cb') # laje do piso de cima
    y = g + .28; vs = [Jl(1.0, y + .5, 3.3, 1.75, n=3, cq=0x33373b, ps=0), Vz(5.6, y + .02, 1.7, 2.3, 0xdcdcd8), Jl(8.3, y + .02, 2.6, 2.3, n=2, cq=0x33373b, ps=0)]
    paredes(p, 0, L, -D, za, y, H, (b, c, c, c), (vs, [jc(3, y + .9), jc(9, y + .9, 1.0, .7)], [jc(4, y + .9), jc(11, y + .9, 1.6)], [jc(3, y + .9), jc(11, y + .9)]), ('reboco',) + co[1:])
    corpo(p, xb, L, za, .7, H, b, [Jl(1.5, y + 1.15, .9, .7, n=1, cq=0x33373b, ps=0)], y0=y, suj=.4); p.mat('reboco', b); p.cx(0, .22, y, H, za, .7, 0, 'tcb')
    with p.em(mv(.22, y, .6)): w = xb - .22; p.mat('tijovidro', 0x9fc0c0); p.quad((0, .06, .01), (w, .06, .01), (w, 1.0, .01), (0, 1.0, .01)); p.quad((w, .06, -.01), (0, .06, -.01), (0, 1.0, -.01), (w, 1.0, -.01)); p.mat('alu', 0xc4c8c8); p.cx(0, w, 1.0, 1.05, -.03, .03, 0, 'ed'); [p.cx(x - .02, x + .02, 0, 1.0, -.03, .03, 0, 'bc') for x in np.linspace(.02, w - .02, 8)]
    p.mat('concreto', cl); p.cx(-.35, L + .35, H, H + .34, -D * .55, 1.05); platibanda(p, 0, L, -D, .6, H + .34, .6, 0x99958d, 0x8f8b83); p.mat('concreto', c); p.cx(1.5, 5.2, H + .3, H + 2.5, -D + 1, -D + 5.2, 0, 'b'); p.cx(1.3, 5.4, H + 2.5, H + 2.68, -D + .8, -D + 5.4)
    solido(p, 0, 2.7, -G_, 0, -1, g); solido(p, 0, L, -D, -G_, -1, g); solido(p, L - .2, L, -G_, 0, -1, g); [solido(p, x, x + .3, z - .3, z, -1, g) for x in (6.9, 11.2) for z in (0, -4.2)]; solido(p, 0, L, -D, za, g, H)
def patiogermano(p): # e6: chão de terra, monte de areia com lona preta e mureta cinza na divisa esquerda
    L = p.L; tapete(p, 0, L, -8.2, -.1, 'concreto', 0xb3a083, .03, 3); murolado(p, .05, -.3, -6.6, 1.3, 0xa09d97, 'concreto'); mato(p, 5, L - 1, -6, -1, 6, 19)
    r = np.random.default_rng(6); t = np.linspace(0, 2 * math.pi, 15); k = r.uniform(.88, 1.12, 15); k[-1] = k[0]; mt = lambda R, h, y, rs: np.array([[(3.6 + math.cos(a) * R * q * k[i], y + h * (1 - q ** 1.5) - (.12 if q == 1 else 0), -3.4 - math.sin(a) * R * .8 * q * k[(i * 4) % 14 if i < 14 else 0]) for q in rs] for i, a in enumerate(t)])
    p.mat('concreto', 0xc0aa85); p.fita(mt(2.1, 1.0, 0, (1, .72, .42, .02)), t * 2, [0, .6, 1.2, 1.8]); p.mat('borracha', 0x26282a); p.fita(mt(1.75, .86, .2, (1, .7, .4, .02)), t * 2, [0, .6, 1.2, 1.8], lisoi=0); p.mat('tijolo', 0xb0694a); [p.cx(3.6 + x, 3.85 + x, .5 + y, .64 + y, -3.4 + z, -3.2 + z) for x, y, z in ((-1.0, .02, .7), (.75, 0, .75), (.1, .3, .45))]; solido(p, 2.2, 5.0, -4.5, -2.3, -1, .9)
# ---------- lado sudoeste: x = s1 - s ----------
def terrenoesquina(p): # d1: terra clara com moitas, mureta velha com gradil enferrujado e portão preto baixo à esquerda
    L = p.L; tapete(p, 0, L, -18.2, 0, 'concreto', 0xc0ab8a, .08, 2.5); portao(p, .1, 3.9, 1.05, 0x2b2c2d, 2, -.07, .14); muro(p, 4.1, L, .6, 0xaaa496, 'concreto', 1.0); gradil(p, 4.1, L, .62, 1.0, 0x6a4c3e, -.07, .16)
    mato(p, .5, L - 1, -1.2, -.4, 12, 41); mato(p, .5, L - 1, -17.8, -16.2, 12, 42); mato(p, 1, L - 2, -15, -2, 9, 43, e=(.6, 1.2)); [planta(p, 'touceira', x, z, s) for x, z, s in ((6.2, -6, .9), (12.5, -10.5, 1.1), (15, -4.2, .8))]
def murofundo(p): muro(p, 0, p.L, 2.5, 0xddd2b8)
def caixaripada(p): # caixa de tábuas deitadas que avança da fachada, com vidro pequeno na ponta e três arandelas
    p.mat('madeira', 0x4a382e); p.cx(-.1, 5.0, -.8, 2.55, 0, 1.0, 0, 'b'); p.mat('concreto', 0xb0a796); p.cx(-.15, 5.05, 2.55, 2.63, 0, 1.06)
    def f(): p.mat('liso', 0x75543f); p.cx(0, 5.1, .015, .155, 0, .025, 0, 't'); p.cx(-.025, 0, .015, .155, -1, .025, 0, 'd'); p.cx(5.1, 5.125, .015, .155, -1, .025, 0, 'e')
    [p.peca(('tab',), -.1, .02 + i * .168, 1.0, f) for i in range(15)]; p.mat('vidro', 0xffffff, 77.5, .7, .5); p.quad((.15, 1.75, 1.04), (.8, 1.75, 1.04), (.8, 2.25, 1.04), (.15, 2.25, 1.04), [(0, 0), (.65, 0), (.65, .5), (0, .5)]); [arandela(p, x, 1.75, 1.03) for x in (1.5, 2.9, 4.3)]; solido(p, -.1, 5, 0, 1, -1, 2.6)
def casaripado(p): # d2, conferido de frente: empena para a rua, caixa de tábuas marrom e janelinha de veneziana
    L, D = p.L, p.D; c = 0xd8cfb8; corpo(p, 0, L, -D, 0, 2.9, c, [Vz(6.1, 1.0, 1.1, 1.1, 0x6b4c3c)], Q_(3, 9), [Vz(k, 1, 1.2, 1.2, 0x6b4c3c) for k in (4, 7.6, 11)], Q_(3)); caixaripada(p)
    duas_aguas(p, 0, L, -D, 0, 2.95, 1.5, .6, 0x8b9690, parede_=c, beira=0x6b4630)
    with p.lado('e'): split(p, 6.6, 1.9, 0); split(p, 10.0, 1.9, 0)
    solido(p, 0, L, -D, 0, -1, 3)
def frenteripado(p): # d2: grade cinza sobre pedra bege, portão de carro à esquerda, vasinhos de suculenta e cicas
    L = p.L; portao(p, .1, 1.0, 1.3, 0xb3b7b8, 1); portao(p, 1.1, 4.2, 1.3, 0xb3b7b8, 1); muro(p, 4.35, L, .42, 0xc2b18f, 'pedra', 1.3); gradil(p, 4.35, L, .47, 1.3, 0x9da1a3); tapete(p, 0, 4.3, -9, .1, 'pedra', 0xb3a68f, .06, 3); tapete(p, 4.3, L, -3, -.18, 'concreto', 0xb6ac9b, .05, 3); tapete(p, 12.6, L, -8, -3, 'grama', 0xffffff, .05, 3)
    vasos(p, 4.8, 12.2, -2.5, 15, 1); vasos(p, 5.0, 11.8, -.6, 12, 2); [planta(p, 'samambaia', x, -1.6, s) for x, s in ((6.4, 1.25), (9.6, 1.1), (13.8, 1.4))]
def casavitral(p): # d3, conferido de frente: varanda de pilares e viga marrons com vitrais em arco no fundo; duas janelas em arco de venezianas creme abertas e um painel marrom entre elas
    L, D = p.L, p.D; c = 0xded8ca; m = 0x463d39; corpo(p, 0, L, -D, 0, 2.95, c, [O_(.15, 4.5, 2.5, 2.2, c, [P_(2.15, .85, pc=0x3b2620)], 0xb9aa96)], Q_(3, 9), Q_(6, 10), Q_(3, 8))
    with p.em(mv(0, 0, -2.2)): [janarco(p, x, .55, 1.5, 1.75, .75, AC, None, .25) for x in (.5, 3.05)]
    for x in (5.95, 10.1):
        janarco(p, x, .8, 1.4, 1.6, .5)
        def f(): p.mat('madeira', 0xe0d6bd); p.cx(0, .62, 0, 1.5, .01, .05, 0, 't'); p.mat('madeira', 0xa9a08c); [p.quad((.06, y, .053), (.56, y, .053), (.56, y + .018, .053), (.06, y + .018, .053)) for y in np.arange(.1, 1.45, .1)]
        [p.peca(('vzb',), x + k, .8, 0, f) for k in (-.66, 1.44)]
    quatro_aguas(p, 0, L, -D, 0, 3.0, 1.6, .65, 0xc4bcae); p.mat('liso', m); p.cx(8.25, 9.2, .0, 2.9, 0, .05, 0, 'tb'); [p.cx(x - .16, x + .16, 0, 2.6, .5, .82, 0, 'b') for x in (.2, 4.6)]; p.cx(-.1, 4.9, 2.6, 2.9, .45, .87); solido(p, 0, L, -D, -2.2, -1, 3); solido(p, 4.65, L, -2.2, 0, -1, 3)
def frentevitral(p): # d3: pórtico de viga marrom com portões brancos; mureta bege de dois frisos com grade de ripas; coqueiro e moita amarela
    L = p.L; c = 0xa89c8c; m = 0x463d39
    for x in (.18, 4.0, 5.5): p.mat('reboco', c); p.cx(x - .17, x + .17, -.5, 2.45, -.3, .02, 0, 'b'); solido(p, x - .17, x + .17, -.3, .02, -1, 2.4)
    p.mat('liso', m); p.cx(-.05, 5.75, 2.45, 2.72, -.33, .05); portao(p, .4, 3.8, 1.9, AC, 1, -.14, .12); portao(p, 4.2, 5.3, 1.9, AC, 1, -.14, .12); muro(p, 5.7, L, .9, c, ate=1.6); p.mat('liso', m); [p.cx(5.7, L, y, y + .06, 0, .02, 0, 't') for y in (.32, .74)]; gradil(p, 5.7, L, .95, 1.6, AC, -.07, .17, .08); p.mat('reboco', c); [p.cx(x - .16, x + .16, -.4, 1.66, -.25, .03, 0, 'b') for x in (8.7, 11.7, L - .16)]
    tapete(p, 0, 5.7, -5.1, .1, 'ladrilho', 0xc4b8a4, .055, 3); tapete(p, 5.7, L, -5.1, -.18, 'grama', 0xffffff, .05, 3); planta(p, 'jeriva', 8.2, -2.4, .72, 1); bolota(p, 12.6, -1.6, .82, 0xb08f3e, 'casca'); bolota(p, 13.2, -2.1, .6, 0x8a8a3a, 'casca'); [planta(p, 'samambaia', x, z, s) for x, z, s in ((10.6, -1.6, 1.4), (14.0, -3.4, 1.4))]; planta(p, 'azaleia', 6.6, -.9, .9)
def casalaranja(p): # d4: telha laranja de quatro águas, varanda em arco à esquerda, janela larga; o canto atrás do muro é suposto
    L, D = p.L, p.D; c = 0xe2ded3; corpo(p, 0, L, -D, 0, 2.95, c, [O_(.4, 4.2, 2.5, 2.6, c, [P_(1.1, .95, pc=0x8a5a3c), Jl(2.6, 1.0, 1.5, 1.1, n=2, cq=AC)], 0xb58d76), Jl(5.6, .9, 2.8, 1.3, n=3, cq=AC), Jl(9.8, .95, 1.7, 1.2, n=2, cq=AC)], Q_(3, 9), Q_(6, 10), Q_(3, 8)); canto(p, .4, 4.6, 2.52, 2.1, 1.0, c)
    quatro_aguas(p, 0, L, -D, 0, 3.0, 1.8, .65, 0xe0d5c2); p.mat('tijolo', 0xb07a60); p.cx(10.2, 11.0, 3.2, 5.0, -5.4, -4.7, 0, 'b'); p.mat('concreto', 0x9c968b); p.cx(10.1, 11.1, 5.15, 5.25, -5.5, -4.6); [p.cx(a, a + .1, 5.0, 5.15, b, b + .1, 0, 'cb') for a in (10.2, 10.9) for b in (-5.4, -4.8)]; split(p, 9.1, 1.7, 0); solido(p, 0, L, -D, -2.6, -1, 3); solido(p, 4.6, L, -2.6, 0, -1, 3); solido(p, 0, .4, -2.6, 0, -1, 3)
def frentelaranja(p): # d4: à esquerda mureta creme com grade branca; à direita muro alto bege-cinza com laje fina por cima dos dois portões
    L = p.L; c = 0xb9ae9e; muro(p, 0, 6.6, .6, 0xe0d6be, ate=1.2); gradil(p, 0, 6.6, .65, 1.25, AC); 
    for x in (6.8, 10.45, 11.75): p.mat('reboco', c); p.cx(x - .14, x + .14, -.5, 2.2, -.24, .02, 0, 'b'); solido(p, x - .14, x + .14, -.24, .02, -1, 2.2)
    portao(p, 7.0, 10.25, 1.95, AC, 1, -.12, .12); portao(p, 10.65, 11.55, 1.95, AC, 1, -.12, .12); muro(p, 11.89, L, 2.2, c); p.mat('concreto', 0xb7b2a7); p.cx(6.6, L + .02, 2.2, 2.3, -.45, .12)
    tapete(p, 0, 6.7, -5, -.18, 'grama', 0xffffff, .05, 3); tapete(p, 6.7, L, -5, .1, 'concreto', 0xc3b8a4, .05, 3); bolota(p, 1.6, -1.4, .5); bolota(p, 3.6, -1.3, .4); planta(p, 'azaleia', 5.4, -1.1, .9); planta(p, 'buxinho', 2.6, -2.8, 1.3)
def rosada(p): # d5: casa rosada com pedaço de tijolinho claro, porta e janelas brancas
    L, D = p.L, p.D; c = 0xc9a98c; corpo(p, 0, L, -D, 0, 2.85, c, [Jl(.7, .95, 1.5, 1.15, n=2, cq=AC), P_(3.1, .95, pc=0xecebe6), Vz(5.2, .95, 1.8, 1.15)], Q_(3, 9), Q_(3, 9), Q_(3)); p.mat('tijolo', 0xd6c0aa); [p.cx(*q, 0, .04, 0, 't') for q in ((2.55, 3.08, .02, 2.8), (4.07, 4.75, .02, 2.8), (3.08, 4.07, 2.2, 2.8))]
    duas_aguas(p, 0, L, -D, 0, 2.9, 1.5, .6, 0xaaa59a, parede_=c, frente=0, beira=0xdcd6c8); piso(p, 2.4, 5, 0, 1, .08, 0xa98a78); solido(p, 0, L, -D, 0, -1, 3)
def pergolado(p): # d5: pergolado de madeira com trepadeira sobre a vaga do carro
    L, D = p.L, p.D; m = 0x7b5a40; p.mat('madeira', m); [p.cx(x - .07, x + .07, -.6, 2.45, z - .07, z + .07, 0, 'bc') for x in (.1, L - .1) for z in (-.1, -D / 2, -D + .1)]; [p.cx(x - .05, x + .05, 2.45, 2.62, -D - .2, .2) for x in (.1, L - .1)]; [p.cx(-.25, L + .1, 2.62, 2.74, z - .035, z + .035) for z in np.arange(-D, .1, .5)]
    p.mat('grama', 0x55733a); r = np.random.default_rng(3); [p.cx(a, a + float(r.uniform(.6, 1.1)), 2.74, float(r.uniform(2.86, 3.02)), b, b + float(r.uniform(.6, 1.1)), 0, 'b') for a in np.arange(0, L - .9, .7) for b in np.arange(-D, -.9, .9)]; p.mat('concreto', 0xb3aa9b); p.quad((0, .03, 0), (L, .03, 0), (L, .03, -D), (0, .03, -D))
def frenterosada(p): # d5: grade branca sobre blocos cinza-azulados, três palmeiras cheias, jardim de pedra em curva, muro de tijolinho branco
    L = p.L; portao(p, .1, 3.5, 1.5, AC, 1); muro(p, 3.65, L, .5, 0x7d8692, 'blocos', 1.5); gradil(p, 3.65, L, .55, 1.5, AC); tapete(p, 0, 3.6, -6, .1, 'concreto', 0xb3aa9b, .05, 3); tapete(p, 3.6, L, -6, -.18, 'grama', 0xffffff, .05, 3); murolado(p, L - .17, -.2, -6, 1.6, 0xdedbd2, 'tijolo')
    [palmeirinhas(p, x, z, s, i) for i, (x, z, s) in enumerate(((5.0, -2.2, .42), (7.2, -2.6, .56), (9.6, -2.1, .52)))]; p.mat('pedra', 0xb7b1a4)
    for cx, r in ((5.2, 1.3), (7.6, 1.5), (9.8, 1.2)): t = np.linspace(.1, math.pi - .1, 8); p.fita(np.array([[(cx + q * math.cos(a), y, -2.6 + q * 1.1 * math.sin(a)) for q, y in ((r, .0), (r, .22), (r - .2, .22), (r - .2, .0))] for a in t]), t * r, [0, .2, .4, .6], lisoj=0, inv=1)
def cinzareta(p): # d6: casa de laje com platibanda baixa, varanda funda, janelinha em arco, porta escura e janela de madeira de quatro folhas
    L, D = p.L, p.D; c = 0x8b9197; corpo(p, 0, L, -D, 0, 2.95, c, [O_(.25, 4.1, 2.45, 3.0, c, [P_(1.0, .9, pc=0x4a3328), Jl(2.4, 1, 1.4, 1.1, n=2, cq=0x7b5138)], 0x9a8f83), P_(6.2, .95, pc=0x3b2a22), Jl(7.8, .95, 2.4, 1.2, n=4, cq=0x7b5138)], Q_(4, 8), Q_(4, 8), Q_(3, 7)); janarco(p, 4.95, 1.1, .7, 1.05, .35, 0x7b5138)
    p.mat('concreto', 0x9b9ea1); p.cx(-.5, L + .5, 2.95, 3.1, -D - .2, .75); platibanda(p, 0, L, -D, .2, 3.1, .38, 0x8e9296, 0xa39f96); pilar(p, 2.3, -.14, 2.47, 0x9ba0a5, .14); piso(p, 0, 7.6, 0, .7, .08, 0xa39a8e); solido(p, 0, L, -D, -3.0, -1, 3.2); solido(p, 4.35, L, -3.0, 0, -1, 3.2)
def fundocinza(p): L, D = p.L, p.D; c = 0xb7b3aa; corpo(p, 0, L, -D, 0, 2.6, c, (), Q_(2), Q_(2), [P_(3, .85)]); duas_aguas(p, 0, L, -D, 0, 2.6, .9, .3, 0x868a89, 'fibro', parede_=c); solido(p, 0, L, -D, 0, -1, 2.7) # captura 16: corpo dos fundos de fibrocimento
def frentecinza(p): # d6: pilar alto de pedra, portão branco, mureta de pedra e bloco com grade baixa enferrujada, flores vermelhas
    L = p.L; p.mat('pedra', 0x99938a); p.cx(.02, .52, -.5, 2.2, -.5, .02, 0, 'b'); solido(p, 0, .52, -.5, .02, -1, 2.2); portao(p, .65, 4.2, 1.35, AC, 1); muro(p, 4.35, 8.8, .5, 0x9b958b, 'pedra', 1.0); muro(p, 8.8, L, .5, 0x9b9b98, 'blocos', 1.0); gradil(p, 4.35, L, .53, .98, 0x6a4c3e, -.07, .15)
    tapete(p, 0, 4.4, -4.2, .1, 'concreto', 0x9c968a, .05, 1.8); tapete(p, 4.4, L, -4.2, -.18, 'grama', 0xffffff, .05, 3); p.mat('concreto', 0x75695a); [p.quad((x, .075, z), (x + a, .075, z + b), (x + a, .075, z + b - .05), (x, .075, z - .05)) for x, z, a, b in ((.7, -1.1, 1.7, .3), (2.2, -1.6, 1.8, -.4), (.9, -2.9, 2.4, .2))]
    [flores(p, x, x + 1.5, .1, -.55, (0xc0392b, 0xb5302a), 14, i) for i, x in enumerate((5.0, 7.4, 10.4))]; planta(p, 'arb', 9.4, -2.0, .6); planta(p, 'samambaia', 6.4, -2.4, 1.1); planta(p, 'buxinho', 12.2, -1.8, 1.4)
def baldio(p): # d7: mourões de concreto com tela, portão escuro de duas folhas à direita, árvore amarelada, monte de areia no fundo
    L = p.L; n = 6
    def f(): p.mat('concreto', 0x9d988d); p.cx(-.06, .06, -.5, 1.5, -.06, .06, 0, 'b')
    def g():
        p.mat('zinco', 0x8f9496)
        for y in np.linspace(.1, 1.4, 6): p.cx(0, 1, y - .005, y + .005, -.005, .005, 0, 'edb')
        for x in np.linspace(0, 1, 7)[1:-1]: p.cx(x - .004, x + .004, .1, 1.4, -.004, .004, 0, 'cb')
    for a, b in ((0, 9.4), (13.4, L)):
        k = max(1, round((b - a) / 1.9)); w = (b - a) / k; [p.peca(('moi',), a + i * w, 0, 0, f) for i in range(k + 1)]; [p.peca(('tel',), a + i * w, 0, 0, g, est(w)) for i in range(k)]; solido(p, a, b, -.08, .08, -1, 1.5)
    portao(p, 9.5, 13.3, 1.3, 0x3a3b3b, 2, 0, .13); tapete(p, 0, 9.4, -26, -.05, 'grama', 0xffffff, .06, 3); tapete(p, 9.4, L, -26, .1, 'concreto', 0xb7a788, .06, 3); planta(p, 'mata2', 4.6, -4.4, .98, 1); planta(p, 'platano', 12.6, -11, .8, 1); mato(p, .6, L - .6, -20, -.6, 22, 71, ('tufo', 'tufo', 'touceira'), (.8, 1.5))
    r = np.random.default_rng(4); t = np.linspace(0, 2 * math.pi, 13); k = r.uniform(.88, 1.12, 13); k[-1] = k[0]; p.mat('concreto', 0xc9b48e); p.fita(np.array([[(9.6 + math.cos(a) * 2.4 * q * k[i], 1.4 * (1 - q ** 1.4) - (.1 if q == 1 else 0), -17 - math.sin(a) * 2 * q * k[i]) for q in (1, .72, .42, .02)] for i, a in enumerate(t)]), t * 2, [0, .8, 1.6, 2.4])
def patiomurado(p): # d8: muro bege liso com pingadeira, portinha do medidor, portão canelado de cinco metros; atrás, duas árvores e o parquinho de telhadinhos verde e azul
    L = p.L; h = 2.4; c = 0xcbb9a0; muro(p, 0, 1.5, h, c, capa=0x9c9a94); muro(p, 6.7, L, h, c, capa=0x9c9a94); murolado(p, 0, -.2, -26, h - .2, c); murolado(p, L - .16, -.2, -26, h - .2, c); p.mat('liso', 0xe9e8e4); p.cx(.55, 1.15, .75, 1.55, 0, .04, 0, 't'); p.mat('alu', 0xb9bbb9); p.cx(1.03, 1.07, 1.1, 1.2, .04, .06)
    n = 6; w = 5.1 / n
    def f(): p.mat('alu', 0xe6e6e3); q = [(i * w / 6 + a, b) for i in range(6) for a, b in ((0, 0), (.03, .03), (w / 12, .03), (w / 12 + .03, 0))] + [(w, 0)]; p.fita(np.array([[(x, y, z) for y in (.08, 2.25)] for x, z in q]), [x for x, _ in q], [0, 2.2], lisoi=0); p.quad((w, .08, -.03), (0, .08, -.03), (0, 2.25, -.03), (w, 2.25, -.03)); p.cx(0, w, 2.2, 2.28, -.05, .05, 0, 'ed'); p.cx(0, w, .05, .14, -.05, .05, 0, 'ed')
    [p.peca(('can',), 1.55 + i * w, 0, -.1, f) for i in range(n)]; solido(p, 1.5, 6.7, -.2, 0, -1, 2.3); tapete(p, 0, L, -26, -.05, 'concreto', 0xb3a893, .05, 3); planta(p, 'mata2', 8.4, -6.5, .78, 1); planta(p, 'mata2', 3.6, -11.5, .85, 1)
    def torre(x, z, h, ct):
        p.mat('madeira', 0x8a6a4a); [p.cx(x + i - .06, x + i + .06, -.3, h + 1.7, z + j - .06, z + j + .06, 0, 'bc') for i in (-.7, .7) for j in (-.7, .7)]; p.cx(x - .8, x + .8, h - .08, h, z - .8, z + .8); p.cx(x - .75, x + .75, h + .7, h + .78, z + .68, z + .74); p.mat('liso', ct); q = [(x - 1, h + 1.7, z + 1), (x + 1, h + 1.7, z + 1), (x + 1, h + 1.7, z - 1), (x - 1, h + 1.7, z - 1)]
        for i in range(4): a, b = np.array(q[i]), np.array(q[(i + 1) % 4]); t = np.array((x, h + 2.7, z)); m = nz(np.cross(b - a, t - a)); p._p([a, b, t], [m] * 3, [(0, 0), (1, 0), (.5, 1)], [(0, 1, 2)]); p._p([a, b, t], [-m] * 3, [(0, 0), (1, 0), (.5, 1)], [(0, 2, 1)])
        solido(p, x - .8, x + .8, z - .8, z + .8, -1, h)
    torre(5.6, -17.5, 1.5, 0x2f8a4e); torre(9.0, -18.6, 1.7, 0x2c62b0); p.mat('liso', 0xd9b32e); A = np.array([[(6.4 + a, y, -17.5 + z) for z in (-.3, .3)] for a, y in ((0, 1.5), (.3, 1.5), (2.0, .45), (2.6, .3))]); p.fita(A, [0, .3, 2.2, 2.9], [0, .6], inv=1); p.fita(A - [0, .03, 0], [0, .3, 2.2, 2.9], [0, .6])
def filetes(p): # d9: casa branca de pedra em filetes, janelas escuras, telha laranja
    L, D = p.L, p.D; c = 0xe4e2dc; corpo(p, 0, L, -D, 0, 3.0, c, [Jl(.9, .9, 1.4, 1.35, n=2, cq=PR), Jl(3.7, .6, 2.6, 1.8, n=2, cq=PR), P_(7.6, 1.0, pc=0x3b2a22)], Q_(3, 8), Q_(3, 8), Q_(3, 7)); p.mat('pedra', 0xdedad0); [p.cx(*q, 0, .06, 0, 't') for q in ((2.55, 3.5, 0, 2.95), (6.5, 7.3, 0, 2.95), (3.5, 6.5, 0, .5))]
    quatro_aguas(p, 0, L, -D, 0, 3.05, 1.6, .6, 0xd3c7b4); piso(p, 6.6, L, 0, 1.2, .1, 0xb7afa2); solido(p, 0, L, -D, 0, -1, 3)
def garagemreta(p): # d9: garagem de laje na linha da rua, portão branco de lambri deitado
    L, D = p.L, p.D; c = 0xe4e2dc; corpo(p, 0, L, -D, 0, 2.95, c, [dict(t='h', x=.3, y=.02, w=L - .6, h=2.35, d=.18)], Q_(2, y=1.6, w=1.2, h=.6), ()); p.mat('liso', 0xdcdcd8); p.quad((.3, .02, -.17), (L - .3, .02, -.17), (L - .3, 2.37, -.17), (.3, 2.37, -.17)); [p.cx(.3, L - .3, y, y + .13, -.17, -.145, 0, 'ted') for y in np.arange(.08, 2.3, .165)]
    p.mat('reboco', 0xe9e7e1); p.cx(-.08, L + .08, 2.95, 3.2, -D - .05, .15); solido(p, 0, L, -D, 0, -1, 3.1)
def frentefiletes(p): # d9: muro de blocos cinza na ponta, guarda-corpo de vidro com postes de inox, porta de vidro, gramado com palmeiras e pedras
    L = p.L; muro(p, 0, 2.0, 1.5, 0x9b9c99, 'blocos'); xs = np.linspace(2.15, 9.0, 6); p.mat('concreto', 0xc9c6bd); p.cx(2.0, 9.1, -.5, .12, -.2, 0, 0, 'b')
    for a, b in zip(xs, xs[1:]): p.mat('tijovidro', 0xa9c4bd); p.quad((a + .05, .18, -.1), (b - .05, .18, -.1), (b - .05, 1.15, -.1), (a + .05, 1.15, -.1)); p.quad((b - .05, .18, -.11), (a + .05, .18, -.11), (a + .05, 1.15, -.11), (b - .05, 1.15, -.11))
    p.mat('zinco', 0xc9cccd); [p.cx(x - .025, x + .025, 0, 1.22, -.13, -.08, 0, 'b') for x in xs]; p.cx(2.15, 9.0, 1.18, 1.22, -.125, -.085); solido(p, 2, 9.1, -.2, 0, -1, 1.2); p.mat('reboco', 0xe4e2dc); [p.cx(x, x + .22, -.5, 2.5, -.25, 0, 0, 'b') for x in (9.1, L - 3.72)]; p.cx(9.1, L - 3.5, 2.5, 2.68, -.3, .05); p.mat('tijovidro', 0x7f9a96); p.quad((9.32, .08, -.12), (L - 3.72, .08, -.12), (L - 3.72, 2.5, -.12), (9.32, 2.5, -.12)); p.mat('zinco', 0xc9cccd); p.cx(9.4, 9.44, .8, 1.5, -.11, -.05); solido(p, 9.1, L - 3.5, -.25, 0, -1, 2.5)
    tapete(p, 0, 9.0, -4, -.2, 'grama', 0xffffff, .05, 3); tapete(p, 9.0, L - 3.5, -4, .0, 'concreto', 0xc3bbac, .05, 3); planta(p, 'palm', 3.2, -1.8, .42, 1); planta(p, 'palm', 6.6, -2.2, .36, 1); bolota(p, 4.9, -1.2, .45, 0xa39a40, 'casca'); planta(p, 'tuia', 8.2, -1.5, .3); p.mat('pedra', 0xaaa498); [p.cx(x, x + s, -.1, s * .6, -1 - s, -1, 0, 'b') for x, s in ((2.5, .4), (4.0, .5), (5.9, .35), (7.3, .45))]
def galpao(p): # d10, conferido de frente: platibanda em degraus baixos (dois de cada lado e o meio), retângulo claro onde havia letreiro, porta verde-escura à esquerda e janela pequena de grade à direita
    L, D = p.L, p.D; c = 0xc6bcae; ps = 4.2; v = 0x33483f; w_ = lados([J(k, 2.5, 2, 1, n=3, cq=0x8d9092) for k in (4, 11, 18, 24)]); corpo(p, 0, L, -D, 0, ps, c, [Jl(6.2, 1.05, 1.5, 1.15, n=2, cq=PR, grade=0x2c2f30), dict(t='h', x=.7, y=.02, w=1.9, h=2.25, d=.12)], w_, w_)
    y = [5.0, 5.45, 6.0]; xs = [0, 1.2, 2.7]; q = [(0, ps - .01), (L, ps - .01), (L, y[0]), (L - xs[1], y[0]), (L - xs[1], y[1]), (L - xs[2], y[1]), (L - xs[2], y[2]), (xs[2], y[2]), (xs[2], y[1]), (xs[1], y[1]), (xs[1], y[0]), (0, y[0])]; [poli(p, q, z, 'reboco', c, s) for z, s in ((0, 1), (-.2, -1))]; p.mat('concreto', 0xa89f90)
    for i in range(3): a, b = xs[i], xs[i + 1] if i < 2 else L - xs[2]; [p.cx(u, w, y[i], y[i] + .06, -.24, .04) for u, w in (((a, b), (L - b, L - a)) if i < 2 else ((a, b),))]
    p.mat('reboco', c); [p.quad(*[(x, u, z) for u, z in ((ps, -.2), (ps, 0), (y[0], 0), (y[0], -.2))][::s]) for x, s in ((0, 1), (L, -1))]; p.mat('reboco', 0xd8cfc0); p.cx(3.0, L - 3.0, 4.75, 5.85, 0, .012, 0, 't')
    with p.em(mv(.7, .02, -.12)): p.mat('liso', v); p.quad((0, 0, 0), (1.9, 0, 0), (1.9, 2.25, 0), (0, 2.25, 0)); p.mat('liso', 0x3e564b); [p.cx(x - .012, x + .012, 0, 2.25, 0, .03, 0, 'bct') for x in np.arange(.1, 1.9, .15)]; [p.cx(0, 1.9, u, u + .05, 0, .035, 0, 't') for u in (0, 1.1, 2.2)]
    duas_aguas(p, 0, L, -D, -.3, ps, 1.1, .35, 0x9fa19f, 'fibro', parede_=c, bf=0, beira=0x8d8f8c); solido(p, 0, L, -D, 0, -1, ps)
def elevador(p): # d10: telheiro sobre postes de madeira e aço azul, com o elevador de carro
    L, D = p.L, p.D; telha(p, (-.2, 3.0, .4), (L, 3.0, .4), (L, 3.7, -D), (-.2, 3.7, -D), 0xa3a6a4, 'fibro'); p.mat('madeira', 0x7d6248); p.quad((-.2, 3.66, -D), (L, 3.66, -D), (L, 2.96, .4), (-.2, 2.96, .4)); [p.cx(x - .08, x + .08, -.6, 2.95 + .7 * -z / D, z - .08, z + .08, 0, 'b') for x, z in ((.1, -.1), (L - .2, -.1), (.1, -D + .2))]; p.cx(-.1, L, 2.8, 2.97, -.18, -.02); p.mat('liso', 0x2456a6); p.cx(.02, .16, -.6, 3.25, -D / 2 - .07, -D / 2 + .07, 0, 'b')
    for x in (1.0, 3.7): p.cx(x - .14, x + .14, 0, 2.6, -3.3, -3.0, 0, 'b'); p.cx(x - .3, x + .3, 0, .05, -3.5, -2.8)
    p.cx(.86, 3.84, 2.6, 2.7, -3.25, -3.05); p.mat('liso', 0x1d3f7c); [p.cx(*q) for q in ((1.1, 2.0, .3, .4, -2.7, -2.6), (1.1, 2.0, .3, .4, -3.7, -3.6), (2.7, 3.6, .3, .4, -2.7, -2.6), (2.7, 3.6, .3, .4, -3.7, -3.6))]; p.mat('concreto', 0x9a9489); p.quad((-.2, .04, .4), (L, .04, .4), (L, .04, -D), (-.2, .04, -D)); [solido(p, x - .15, x + .15, -3.3, -3, -1, 2.6) for x in (1.0, 3.7)]
def patiobecker(p): # d10: pátio aberto de terra e brita até a esquina, totem voltado para o cruzamento, bandeira de propaganda
    L = p.L; tapete(p, 0, L, -5.8, .1, 'concreto', 0xa59c8d, .05, 3); tapete(p, 0, 9.6, -34, -5.8, 'concreto', 0xb09e84, .05, 3)
    with p.em(mv(5.0, 0, -2.0, -math.pi / 4)):
        p.mat('liso', 0x8d9092); p.cx(-.16, .16, -.5, 3.3, -.12, .12, 0, 'b'); p.mat('liso', 0xeceae5); p.cx(-1.3, 1.3, 3.3, 5.0, -.13, .13); solido(p, -.2, .2, -.2, .2, -1, 5)
        for r in (0, math.pi):
            with p.em(mv(0, 0, 0, r)): p.mat('liso', 0xb8232a); p.quad((.45, 3.3, .134), (1.3, 3.3, .134), (1.3, 5.0, .134), (.45, 5.0, .134)); p.mat('liso', 0xf0eeea); [p.quad((.6 + k, 4.0 + k, .138), (1.0 + k * .3, 4.0 + k, .138), (1.1 + k * .3, 4.12 + k, .138), (.7 + k, 4.12 + k, .138)) for k in (0, .2, .4)]; texto(p, 'BECKER', -.42, 4.3, .34, .135, 0x1b1c1e, larg=1.5); texto(p, 'AUTOPARTS', -.42, 3.8, .22, .135, 0xb8232a, larg=1.5)
    with p.em(mv(12.6, 0, -1.6, -.5)): p.mat('borracha', 0x2a2c2e); p.cx(-.25, .25, 0, .08, -.25, .25); p.mat('zinco', 0xb9bcbd); p.cx(-.015, .015, 0, 3.1, -.015, .015); q = [(.02, .7), (.55, .75), (.72, 1.6), (.7, 2.6), (.4, 3.05), (.02, 3.1)]; [poli(p, q, z, 'liso', 0xc22a2a, s) for z, s in ((.004, 1), (-.004, -1))]; recado(p, .15, .6, 1.3, 2.4, .005, 0xf0eeea, 3)
    portao(p, L - 1.6, L - .2, 2.0, 0x2c2f2e, 1, -6.4, .1); mato(p, .6, 8.5, -33, -12, 10, 91); mato(p, .4, 3, -5, -1, 4, 92)
def galpaozinho(c, t, mt='fibro', h=2.4, m='reboco'):
    def f(p): L, D = p.L, p.D; corpo(p, 0, L, -D, 0, h, c, [P_(.6, .85, 2.0, pc=0x7d7468)], (), (), (), mat=m); duas_aguas(p, 0, L, -D, 0, h, .7, .3, t, mt, parede_=c, frente=int(D > L)); solido(p, 0, L, -D, 0, -1, h)
    return f
def tijolofundos(p): # captura 61 (canto): telhado alaranjado atrás do sobrado; sem fachada
    galpaozinho(0xddd6c6, 0xa2a69c, 'telha', 2.8)(p)
def calcada(cor, larg, faixas=(), trilha=(), mt='concreto', bo=-.06): # piso com remendos (faixas) e trilha tátil vermelha
    def f(p):
        L = p.L; tapete(p, 0, L, -larg, bo, mt, cor, .255, 1.8); [tapete(p, a, b, -larg, -.06, m, c, .262, 1.8) for a, b, m, c in faixas]; [tapete(p, a, b, -1.15, -.85, 'ladrilho', 0x9c4f44, .27, 1.8) for a, b in trilha]
    return f
# o banco da esquina (e1), o sobrado atrás dele e a casa dos fundos ficam nos arquivos da praça e da Nicolau
P('jardim branca', 'e', 26.6, 51.0, 6.2, 12, jardimbranca, cola=1); P('casa branca', 'e', 41.4, 50.4, 11.3, 15, casabranca); P('garagem degrau', 'e', 26.9, 31.3, 15.9, 4.6, garagemdegrau)
P('casa vermelha', 'e', 52.0, 65.8, 11.6, 13.4, casavermelha); P('frente vermelha', 'e', 51.2, 66.2, 6.35, 5, frentevermelha, cola=1); P('sacadas', 'e', 66.8, 79.0, 10.5, 16.8, sacadas); P('frente sacadas', 'e', 66.4, 79.4, 6.5, 4, frentesacadas, cola=1)
P('lote fundo', 'e', 79.5, 94.9, 6.6, 14, lotefundo, cola=1); P('casa pequena', 'e', 84.4, 90.2, 20.6, 9.6, casapequena); P('casa sombra', 'e', 91.8, 96.2, 23.6, 11, casasombra)
P('arcos', 'e', 95.5, 104.5, 10.8, 12.4, arcos); P('frente arcos', 'e', 95.1, 105.0, 6.7, 4, frentearcos, cola=1); P('azulada', 'e', 105.5, 113.7, 9.9, 14.4, azulada); P('frente azulada', 'e', 105.1, 114.0, 6.75, 3, frenteazulada, cola=1)
P('frente obra', 'e', 114.2, 133.9, 6.8, 24, frenteobra, cola=1); P('obra', 'e', 99.5, 130.3, 36.0, 17.5, obra); P('barraco obra', 'e', 114.4, 118.8, 31.4, 3.6, galpaozinho(0xb99c8a, 0x8d8a80, 'telha', 2.2, 'tijolo'))
P('tabuas', 'e', 134.8, 146.6, 13.0, 9.2, tabuas); P('frente tabuas', 'e', 134.1, 147.0, 6.9, 6, frentetabuas, cola=1)
P('velha', 'e', 152.6, 160.6, 15.0, 8.6, velha); P('anexo velho', 'e', 148.5, 152.5, 15.8, 6, anexovelho); P('terreiro', 'e', 147.2, 162.8, 6.95, 9, terreiro, cola=1); G.poe('cinza', 'e', 23.4, 39.4, 13.0, 19.6, cinza); G.poe('patio germano', 'e', 19.6, 40.6, 4.8, 8.2, patiogermano, cola=1)
P('terreno esquina', 'd', 5.0, 24.0, 6.4, 18, terrenoesquina, cola=1); P('muro terreno', 'd', 5.4, 22.6, 24.7, 1, murofundo, cola=1); P('fundos sobrado', 'd', 24.4, 34.6, 29.4, 9, tijolofundos)
P('casa ripado', 'd', 27.4, 35.8, 9.5, 14, casaripado); P('frente ripado', 'd', 24.2, 40.0, 6.4, 3, frenteripado, cola=1); P('casa vitral', 'd', 41.0, 54.2, 11.5, 14.6, casavitral); P('frente vitral', 'd', 40.2, 54.8, 6.4, 5, frentevitral, cola=1)
P('casa laranja', 'd', 55.8, 68.8, 11.4, 14.6, casalaranja); P('frente laranja', 'd', 55.0, 69.3, 6.3, 5, frentelaranja, cola=1); P('rosada', 'd', 70.0, 77.8, 12.2, 13.6, rosada); P('pergolado', 'd', 77.9, 81.0, 12.2, 5.6, pergolado); P('frente rosada', 'd', 69.5, 81.1, 6.2, 6, frenterosada, cola=1)
P('cinza reta', 'd', 82.6, 93.6, 10.4, 11.4, cinzareta); P('fundo cinza', 'd', 83.4, 91.4, 22.6, 5, fundocinza); P('frente cinza', 'd', 81.3, 94.6, 6.1, 4, frentecinza, cola=1); P('baldio', 'd', 94.8, 109.4, 6.05, 26, baldio, cola=1); P('patio murado', 'd', 109.6, 122.2, 6.0, 26, patiomurado, cola=1)
P('filetes', 'd', 126.3, 136.2, 10.0, 11.6, filetes); P('garagem reta', 'd', 122.5, 126.0, 6.1, 5.6, garagemreta); P('frente filetes', 'd', 122.4, 137.0, 5.95, 4, frentefiletes, cola=1); P('galpao', 'd', 138.9, 147.9, 12.0, 28, galpao); P('elevador', 'd', 148.1, 152.9, 12.2, 7, elevador); P('patio becker', 'd', 137.2, 163.0, 5.9, 34, patiobecker, cola=1)
P('galpao a', 'd', 55.4, 66.6, 27.2, 3.2, galpaozinho(0xcfcac0, 0xa9aaa4)); P('galpao b', 'd', 38.6, 43.8, 33.0, 5, galpaozinho(0xc7b8a2, 0x86685f)); P('galpao c', 'd', 78.6, 84.4, 32.4, 3.6, galpaozinho(0xb7a694, 0x9a9c98, 'fibro', 2.3, 'tijolo')); P('galpao d', 'd', 86.2, 90.2, 34.4, 6, galpaozinho(0xd4d0c4, 0x7e625a)); P('galpao e', 'e', 50.4, 55.4, 31.2, 5, galpaozinho(0xbdb4a2, 0x9b9d99))
eixo = lambda s: -.6 + 1.55 * (s - 12) / 149 # o eixo da rua no jogo não é bem reto: a calçada acompanha
def passeio(nome, l, a, b, D, fn, **k): # acompanha o eixo torto da pista
    q = lambda s: [round(float(v), 3) for v in A_ + d_ * s + n_ * (eixo(s) + 4.4 * l)]; u, v = (q(a), q(b)) if l > 0 else (q(b), q(a)); R.obras.append(dict(nome=nome, a=u, b=v, L=b - a, D=D, fn=fn, **k))
VE = lambda a, b: (a, b, 'ladrilho', 0x9c5448)
for a, b, c, fx_, tr, mt in ((27, 52, 0xb0a593, (), (), 'concreto'), (52, 66, 0xada28f, (), (), 'concreto'), (66, 79.3, 0x9f9a90, (), (), 'concreto'), (79.3, 105, 0x9b978e, (VE(1.2, 1.9), VE(6.6, 7.2), VE(22, 22.6)), ((0, 25.7),), 'ladrilho'), (105, 134, 0xab9f8c, ((9.4, 16.4, 'concreto', 0xa58a68), (20, 25, 'concreto', 0xa3896a)), (), 'concreto'), (134, 147, 0xa39b8c, (), ((0, 13),), 'concreto'), (147, 163, 0xb0966f, (), (), 'concreto')): passeio(f'calcada ne {a}', 1, a, b, 1.87, calcada(c, 1.87, fx_, tr, mt, .16 if a == 27 else -.06), cola=1)
for a, b, c, fx_, tr in ((6, 28, 0xaea391, ((19, 22, 'ladrilho', 0x9c5448),), ()), (28, 65, 0xaba08d, (), ()), (65, 81, 0xa39b8b, (), ((0, 16),)), (81, 109, 0xa3957f, ((3, 7.5, 'concreto', 0xac9371), (14, 28, 'concreto', 0x9b9670), (16, 20, 'concreto', 0xa39680)), ()), (109, 122.3, 0xa59c8c, (), ((0, 13.3),)), (122.3, 137, 0xaaa08f, (), ()), (137, 163, 0x8f897f, ((1, 9, 'concreto', 0xa59a86),), ((13, 17), (20, 26)))): passeio(f'calcada so {a}', -1, a, b, 1.82, calcada(c, 1.82, fx_, tr), cola=1)
OBRAS = R.obras + G.obras
