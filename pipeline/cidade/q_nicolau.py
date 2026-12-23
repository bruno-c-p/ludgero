# Avenida Nicolau Gesing ao norte da Doze de Junho, dois quarteirões, pelo Street View de junho de 2025 e pela vista aérea.
# s em metros a partir da Doze de Junho; o = distância do eixo do mapa. Lado 'd' = sudeste (lojas, torre, academia); lado 'e' = noroeste (pátio de pedra e terrenos de terra).
# Guia do lado 'd' em 8,1 (até a XV de Novembro) e 8,7 (depois); do lado 'e' em 7,3 e 5,4.
from casas import *
A, B = (131, -108), (228, -220); R = Rua(A, B)
TIRA = [[136.7, -145.5], [164.0, -114.8], [174.9, -136.3], [186.9, -135.5], [177.1, -104.2], [211.5, -160.5], [219.5, -180.8], [232.1, -165.9], [231.1, -195.2], [242.6, -184.2], [189.9, -214.1], [190.4, -223.5]]
PR, BR, BG = 0x23262a, 0xe8e6e0, 0xddd3c4
J = lambda x, y, w, h, **k: dict(dict(t='j', x=x, y=y, w=w, h=h, fino=1), **k) # janela leve: caixilho sem borracha nem chanfro
J2 = lambda *a, **k: J(*a, **dict(dict(fino=2), **k)) # folhas de verdade, para o que fica na altura do olho
# ---------- peças desta quadra ----------
def poli(p, P, z=0): F = orelhas(P); p._p([(x, y, z) for x, y in P], [(0, 0, 1)] * len(P), P, F)
def riscos(p, x0, x1, y, h, z, c, sem=1): # letreiro que não dá para ler na foto: manchas claras no lugar das letras, sem nome
    r = np.random.default_rng(sem); x = x0; p.mat('liso', c)
    while x < x1 - .1: w = h * float(r.uniform(.3, .62)); k = 1. if r.random() < .3 else .74; p.quad((x, y, z), (min(x + w, x1), y, z), (min(x + w, x1), y + h * k, z), (x, y + h * k, z)); x += w + (h * .16 if r.random() < .84 else h * .6)
def janelao(p, xa, za, xb, zb, y, h, n, cq=0xdfe2e0): # pano de caixilho numa face qualquer da planta
    w = math.dist((xa, za), (xb, zb))
    with p.em(mv(xa, 0, za, math.atan2(-(zb - za), xb - xa))): 
        janela(p, dict(n=n, cq=cq, fino=1), 0, y, 0, w, h); e = w / n
        for i in range(n): # vidro esverdeado; uma folha ou outra fica aberta e escura
            if p.R.random() < .78: p.tp, p.cor = (14, .7, w, h), hx([0xc6dcd6, 0xb8d2cb, 0xd2e4de][int(p.R.integers(0, 3))]); p.quad((i * e + .03, y + .04, .024), (i * e + e - .03, y + .04, .024), (i * e + e - .03, y + h - .04, .024), (i * e + .03, y + h - .04, .024))
def faixaplanta(p, C, y0, y1, c, mt='reboco', fora=.06): p.mat(mt, c); p.corre([(-.12, y0), (fora, y0), (fora, y1), (-.12, y1)], C, 1, 0)
def forro(p, C, zf, y, c, baixo=1): p.mat('reboco', c); A = np.array([[(x, y, z), (x, y, zf)] for x, z in C]); p.fita(A, [x for x, _ in C], [0, 1], inv=baixo)
def placasolar(p, x0, x1, y, z0, z1, nx, nz): # placas pretas com moldura clara sobre o telhado
    w, d = (x1 - x0) / nx, (z1 - z0) / nz; p.mat('alu', 0x9aa0a4); p.quad((x0, y, z1), (x1, y, z1), (x1, y, z0), (x0, y, z0)); p.mat('tijovidro', 0x161c2a)
    for i in range(nx):
        for j in range(nz): a, b = x0 + i * w + .04, z0 + j * d + .04; p.quad((a, y + .02, b + d - .08), (a + w - .08, y + .02, b + d - .08), (a + w - .08, y + .02, b), (a, y + .02, b))
def capim(p, x0, x1, z0, z1, sem=1, k=.9, y=.12): # mancha de capim com a beira torta
    g = np.random.default_rng(sem); deit = x1 - x0 > z1 - z0; a0, a1, b0, b1 = (x0, x1, z0, z1) if deit else (z0, z1, x0, x1); n = max(4, round((a1 - a0) / 2.2)); P = []
    for i in range(n + 1):
        t = i / n; m = (b0 + b1) / 2; q = (b1 - b0) / 2 * (1 if .01 < t < .99 else .25) * (1 if .2 < t < .8 else .82); a = a0 + (a1 - a0) * t
        for b in (m - q + float(g.uniform(-k, k)) * .8, m + float(g.uniform(-.3, .3)), m + q + float(g.uniform(-k, k)) * .8): P.append((a, y, b) if deit else (b, y, a))
    F = [f for i in range(n) for j in (0, 1) for f in ((i * 3 + j, i * 3 + j + 1, i * 3 + j + 4), (i * 3 + j, i * 3 + j + 4, i * 3 + j + 3))]; p.mat('grama', 0xffffff); V = np.array(P); F = [f if np.cross(V[f[1]] - V[f[0]], V[f[2]] - V[f[0]])[1] > 0 else (f[0], f[2], f[1]) for f in F]; p._p(P, [(0, 1, 0)] * len(P), [(x, -z) for x, _, z in P], F)
# ---------- lado das lojas ----------
def sobradao(p): # térreo de lojas com marquise branca; dois pisos creme recuados com sacadas corridas; à direita o volume cinza encostado no banco
    L, D = p.L, p.D; c, pt, mr = 0xdcd0c1, 0xb79f8c, 0x55402f; ue = 11.9; zu = -2.9; g = 4.75
    corpo(p, 0, L, -D, 0, g, BR, [P_(1.75, .9, 2.35, pc=0x223a78), V_(3.7, .05, 4.9, 2.75, n=4, pf=2, cq=PR, ramo=2), dict(t='o', x=L - 1.75, y=.02, w=.95, h=2.3, d=.35, fc=0x1c1d1f, piso=0x8a857c), dict(t='h', x=L - 3.6, y=2.55, w=2.9, h=.34, d=.12)])
    p.mat('borracha', 0x141617); p.quad((L - 3.6, 2.55, -.11), (L - .7, 2.55, -.11), (L - .7, 2.89, -.11), (L - 3.6, 2.89, -.11)); p.mat('pedra', 0x5b4434); p.cx(8.75, 9.25, -1, 3.45, 0, .05, 0, 'tb')
    p.mat('reboco', 0xdfddd7); p.cx(3.2, L + .05, 3.5, 3.72, 0, 1.25, .012, 't'); p.cx(3.2, L + .05, 3.72, 4.3, 0, .8, .012, 't'); p.mat('alu', 0xe6e7e5); p.cx(4.0, 9.0, 3.55, 4.6, .8, 1.32, .01, 't'); riscos(p, 5.6, 7.6, 3.85, .42, 1.325, 0x3c6b4a, 4)
    p.mat('liso', 0x9c3638); p.cx(-.02, 3.1, 3.0, 4.0, 0, .32, .01, 't'); p.mat('liso', 0x33262a); p.cx(-.02, 3.1, 4.0, 4.4, 0, .32, .01, 't'); riscos(p, .5, 2.6, 3.28, .4, .325, 0xe08a35, 8) # fim do letreiro vermelho da vizinha
    laje(p, 0, L, zu, 0, g, 0xa29c91); p.mat('reboco', BR); p.cx(9.6, L, g, g + .35, -.16, 0, 0, 'b')
    H = 12.35; xs = dict(sol1=(1.15, 3.3), sol2=(5.5, 5.95), sol3=(6.95, 7.6))
    vs = [dict(t='o', x=1.15, y=y, w=9.2, h=2.75, d=1.5, fc=c, piso=0xa79a88, vs=[J2(2.3, y + .1, 1.9, 2.15, n=2, cq=PR, ps=0), J2(6.6, y + .1, 1.9, 2.15, n=2, cq=PR, ps=0)]) for y in (4.95, 8.05)] + [J(10.7, 7.0, .8, .75, n=1, cq=PR)]
    with p.em(mv(0, 0, zu)): parede(p, 0, ue, g, H, c, vs, base=0)
    lat = [J(x, y, .7, 1.05, n=1, cq=PR) for x in (1.4, 5.2, 9.3) for y in (6.2, 9.3)] + [J(12.4, y, .9, 1.1, n=1, cq=PR) for y in (6.2, 9.3)]
    with p.lado('e', 0, ue, -D, zu): parede(p, 0, D + zu, g, H, c, lat, base=0)
    with p.lado('d', 0, ue, -D, zu): parede(p, 0, D + zu, g, H, c, [J(x, y, 1.2, 1.1, n=2, cq=PR) for x in (5, 9.5) for y in (9.3,)], base=0)
    with p.lado('f', 0, ue, -D, zu): parede(p, 0, ue, g, H, c, [J(x, y, 1.2, 1.1, n=2, cq=PR) for x in (3, 8) for y in (6.2, 9.3)], base=0)
    for y in (7.9, 10.95): # frisos rosados em volta
        p.mat('reboco', pt); p.corre([(0, y), (.07, y), (.07, y + .16), (0, y + .16)], [(0, -D), (0, zu), (ue, zu), (ue, -D)], 0)
    for y in (4.95, 8.05): # guarda: panos de alvenaria e vãos com grade escura
        for a, b in ((1.15, 3.3), (5.5, 5.95), (6.95, 7.6)) if y < 6 else ((1.15, 3.3), (5.4, 7.6)): p.mat('reboco', c); p.cx(a, b, y - .12, y + .95, zu - .14, zu + .06, 0, 'b')
        for a, b in ((3.3, 5.5), (5.95, 6.95), (7.6, 10.35)) if y < 6 else ((3.3, 5.4), (7.6, 10.35)): grade_(p, a + .03, b - .03, y + .08, y + .86, 0x35302c if y < 6 else 0x8b7566, zu - .04, .14, 'v', 9, .014)
    for a, b in ((1.2, 3.7), (3.75, 6.2), (6.25, 8.2), (8.25, 10.3)): p.mat('enrolar', 0x6f664a, 2, b - a, 1.5); p.quad((a, 6.05, zu - .22), (b, 6.05, zu - .22), (b, 7.7, zu - .22), (a, 7.7, zu - .22)) # persianas de esteira do primeiro piso
    platibanda(p, 0, ue, -D, zu, H - .5, .5, c, fora=0); corpo(p, 6.4, ue - .1, -9.5, zu - 1.2, 13.0, c, y0=H - .5); telha(p, (6.0, 13.0, zu - .8), (ue + .3, 13.0, zu - .8), (ue + .3, 13.35, -9.9), (6.0, 13.35, -9.9), 0x5d5a58, 'fibro')
    with p.lado('e', 0, ue, -D, zu): split(p, 11.4, 6.4, 0); split(p, 11.4, 9.5, 0)
    ci = 0xc9c8c4; zc = -1.6 # volume cinza com basculante
    with p.em(mv(ue, 0, zc)): parede(p, 0, L - ue, g, 8.9, ci, [dict(t='b', x=.75, y=6.35, w=1.35, h=.75, cq=0x4a4e50)], base=0)
    with p.lado('d', ue, L, -D, zc): parede(p, 0, D + zc, g, 8.9, ci, base=0)
    with p.lado('f', ue, L, -D, zc): parede(p, 0, L - ue, g, 8.9, ci, base=0)
    with p.lado('e', ue, L, zu, zc): parede(p, 0, zc - zu, g, 8.9, ci, base=0)
    laje(p, ue, L, -D, zc, 8.9); laje(p, ue, L, zc, 0, g, 0xa29c91); solido(p, 0, L, -D, 0, -1, g); solido(p, 0, L, -D, zu, g, H)
def lojas(p): # correr de lojas térreas creme com letreiro vermelho de ponta a ponta (nomes ilegíveis na foto)
    L, D = p.L, p.D; c = 0xddd2bf; vm, vb = 0x9a3336, 0x74282b; H = 4.65
    vs = [P_(2.2, 2.2, 2.45, pc=0x6b4032, rc=vb, n=2), J2(5.9, 1.2, 1.9, 1.55, n=2, cq=vb), J2(9.1, 1.2, 2.0, 1.55, n=3, cq=vb, grade=vb), P_(12.4, 1.55, 2.5, pc=vm, al=(1, 2), n=1), dict(t='o', x=14.0, y=.02, w=.65, h=2.5, d=.6, fc=0x1c1a1a), J2(16.1, 1.1, 1.8, 1.65, n=2, cq=PR), J2(19.3, 1.1, 1.8, 1.65, n=2, cq=PR), V_(22.3, .04, 2.5, 2.6, n=2, pf=1, cq=PR, ramo=2), J2(28.9, 1.15, 1.9, 1.35, n=2, cq=0x9a5a60)]
    corpo(p, 0, L, -D, 0, H, c, vs, [], [J2(1.4, 1.2, 1.5, 1.4, n=2, cq=vb)], [])
    p.mat('reboco', 0xe9e4d8); p.cx(14.75, 15.75, -.6, 2.75, 0, .04, 0, 'tb'); p.cx(21.3, 22.2, -.6, 2.75, 0, .04, 0, 'tb'); p.mat('liso', 0xd9a5ab); p.cx(24.95, 25.7, .9, 2.6, 0, .03, 0, 'tb'); p.mat('liso', 0xe6dede); poli(p, [(12.75, .5), (13.6, .5), (13.2, 1.5)], -.12)
    for i, (a, b) in enumerate(((0, 14.2), (14.2, 22.4), (22.4, L))): p.mat('liso', [vm, 0x8f3234, 0xa13a35][i]); p.cx(a - (.02 if i == 0 else 0), b, 3.05, 4.1, 0, .34, 0, 't')
    p.mat('zinco', 0xc9bfae); p.cx(-.04, L, 4.1, 4.16, 0, .38, 0, 't'); p.mat('liso', 0xd8c9b2); p.cx(-.03, L, 3.0, 3.05, 0, .35, 0, 'te')
    for a, b, k, h, y in ((1.3, 5.4, 3, .46, 3.34), (6.6, 12.6, 5, .46, 3.34), (15.0, 17.6, 7, .42, 3.36), (18.3, 21.0, 9, .5, 3.3), (24.0, 26.6, 11, .3, 3.42), (27.4, 29.6, 13, .26, 3.44)): riscos(p, a, b, y, h, .345, 0xd8c3bd, k)
    p.mat('liso', 0xf0ece6); p.disco(.75, 3.6, .345, .34, 14); p.disco(13.6, 3.6, .345, .3, 14)
    p.mat('liso', 0xd9dcdc); p.tubo([(11.5, H - .4, -.8), (11.5, 4.9, -.8)], .06, 6); bola(p, 11.5, 5.35, -.8, .5, 0xe4e7e6, n=12) # bola branca sobre a marquise
    platibanda(p, 0, L, -D, 0, H - .35, .35, c, fora=0); split(p, 26.6, .5, 0, sup=0); medidor(p, 15.0, 1.1, .04, 2); solido(p, 0, L, -D, 0, -1, H)
def casalaranja(p): # fundos das lojas: telhado novo de telha laranja, uma água só para trás (sem referência de parede)
    L, D = p.L, p.D; c = 0xd9ccb8; corpo(p, 0, L, -D, 0, 2.9, c, [], [J(2, 1.1, 1.2, 1.1, n=2)], [J(2, 1.1, 1.2, 1.1, n=2)], [J(2, 1, 1.5, 1.2, n=2), J(5, .04, .9, 2.1, n=1, cq=0x6b4a35, ps=0), J(8.6, 1, 1.5, 1.2, n=2)]); telha(p, (L + .3, 2.85, -D - .5), (-.3, 2.85, -D - .5), (-.3, 4.2, .1), (L + .3, 4.2, .1), 0xc58a68)
    p.mat('reboco', c); [p._p([(x, 2.9, -D), (x, 2.9, 0), (x, 4.12, 0)], [(s, 0, 0)] * 3, [(-D, 2.9), (0, 2.9), (0, 4.1)], [(0, 1, 2) if s < 0 else (0, 2, 1)]) for x, s in ((0, -1), (L, 1))]; p.quad((0, 2.9, 0), (L, 2.9, 0), (L, 4.15, 0), (0, 4.15, 0)); testeira(p, -.3, L + .3, -D - .52, -D - .48, 2.86, 0xb9a48c); solido(p, 0, L, -D, 0, -1, 3)
def casavinho(p): # casa larga de telha escura atrás das lojas da esquina (sem referência de parede)
    L, D = p.L, p.D; c = 0xcfc0ac; mr = 0x5a3a2c; corpo(p, 0, L, -D, 0, 2.95, c, [], [J(2, 1.05, 1.3, 1.1, n=2, cq=mr), J(6, 1.05, 1.3, 1.1, n=2, cq=mr)], [J(1.6, 1.05, 1.4, 1.15, n=2, cq=mr), J(5.6, 1.05, 1.4, 1.15, n=2, cq=mr)], [J(2, 1.05, 1.5, 1.15, n=2, cq=mr), J(5.5, .04, .9, 2.1, n=1, cq=mr, ps=0), J(9, 1.05, 1.5, 1.15, n=2, cq=mr)]); duas_aguas(p, 0, L, -D, 0, 2.95, 1.75, .55, 0x7d544c, parede_=c, frente=0); solido(p, 0, L, -D, 0, -1, 3)
def quintal(p): # quintal com a mata escura que passa por cima das lojas
    L = p.L; tapete(p, 0, L, -13, 0, 'grama', 0xffffff, .03, 4); tapete(p, 18, L, -3, 7, 'concreto', 0xb6a88f, .035, 3.5); mureta(p, 0, L, 1.6, 0xb7ab98, 'reboco', z=-13)
    with p.em(mv(0, 0, -13, -math.pi / 2)): mureta(p, 0, 13, 1.7, 0xb7ab98)
    for t, x, z, s in (('mata2', 4.6, -4.6, 1.1), ('mata2', 10.6, -5.4, 1.22), ('figueira', 16.6, -6.2, .95), ('mata2', 22.4, -5.6, 1.15), ('ligustro', 27.4, -4.2, 1.1), ('mata2', 28.4, -9.6, .95), ('mata2', 13.6, -10, 1.15), ('bana', 29.2, -1.2, .9), ('ligustro', 13.4, -2.2, .9)): planta(p, t, x, z, s, 1)
def fundos(p): # casa de telha laranja atrás do sobrado (sem referência de parede)
    L, D = p.L, p.D; c = 0xd6cbb9; j = [J(2, 1, 1.4, 1.2, n=2), J(6.4, 1, 1.4, 1.2, n=2)]; corpo(p, 0, L, -D, 0, 3.0, c, [], j, j, [J(2, 1, 1.5, 1.2, n=2), J(5.2, .04, .9, 2.1, n=1, cq=0x6b4a35, ps=0), J(8, 1, 1.5, 1.2, n=2)]); duas_aguas(p, 0, L, -D, 0, 3.0, 1.7, .5, 0xb98566, parede_=c, frente=1); solido(p, 0, L, -D, 0, -1, 3)
# ---------- quarteirão da torre ----------
def torre(p): # sete pisos sobre térreo, sacadas fechadas de vidro verde com cantos chanfrados, faixa rosa no meio, laterais bege lisas
    L, D = p.L, p.D; b, cl, rs = 0xcbbfb1, 0xe2dbd0, 0xa9807f; y1 = 3.95; fh = 3.1; N = 7; H = y1 + N * fh; z0 = -2.1; zm = -12.; vd = 0x93aea6
    corpo(p, 0, L, zm, z0, y1, 0xd5ccbf, [J(1.0, .3, 4.4, 2.3, n=4, cq=0xb9bdbb), V_(7.0, .05, 2.4, 2.75, n=2, pf=1, cq=PR, ramo=0), J(11.0, .3, 4.4, 2.3, n=4, cq=0xb9bdbb)], suj=.6)
    e, d_ = [(.06, z0), (1.5, 0), (6.0, 0), (6.0, -.6)], [(9.6, -.6), (9.6, 0), (15.1, 0), (L - .06, z0)]
    p.mat('reboco', cl); [p.cx(x - .2, x + .2, -.8, y1 - .1, -.55, -.15, 0, 'bc') for x in (1.6, 5.7, 9.9, 15.0)]
    for i in range(N):
        y = y1 + i * fh
        for C, n in ((e, (2, 3, 1)), (d_, (1, 3, 2))):
            faixaplanta(p, C, y - .12, y + .55, b); faixaplanta(p, C, y + 2.66, y + 2.98, cl, fora=.03)
            for k in (0, 1, 2):
                (xa, za), (xb, zb) = C[k], C[k + 1]
                if abs(xa - xb) < .01: # lateral cega da sacada, no recuo da faixa rosa
                    p.mat('reboco', cl); s = 1 if k == 2 else -1; q = [(xa, y + .55, za), (xb, y + .55, zb), (xb, y + 2.66, zb), (xa, y + 2.66, za)]; p.quad(*q); continue
                janelao(p, xa, za, xb, zb, y + 1.22, 1.44, n[k]); w = math.dist(C[k], C[k + 1])
                with p.em(mv(xa, 0, za, math.atan2(-(zb - za), xb - xa))): p.mat('tijovidro', vd); p.quad((0, y + .55, .01), (w, y + .55, .01), (w, y + 1.16, .01), (0, y + 1.16, .01)); p.mat('alu', 0xe6e8e6); p.cx(0, w, y + 1.14, y + 1.23, 0, .09, 0, 't')
    for C in (e, d_): forro(p, C, z0, y1 - .12, cl); faixaplanta(p, C, H - .15, H + 1.15, b); forro(p, C, z0, H + 1.12, 0x9b9890, 0)
    with p.em(mv(6.0, 0, -.6)): p.mat('reboco', b); p.quad((0, y1 - .12, 0), (3.6, y1 - .12, 0), (3.6, H + 1.15, 0), (0, H + 1.15, 0)); p.mat('reboco', rs); p.cx(.65, 2.95, y1 + .2, H + .35, 0, .1, .01, 'tb'); p.mat('reboco', 0x8a625f); [p.cx(.65, 2.95, y1 + i * fh - .06, y1 + i * fh, .1, .112, 0, 'tb') for i in range(1, N)]
    p.mat('reboco', cl); p.quad((6.0, y1 - .12, z0), (9.6, y1 - .12, z0), (9.6, y1 - .12, -.6), (6.0, y1 - .12, -.6))
    ys = [y1 + i * fh + 1.0 for i in range(N)]
    for q in 'de':
        with p.lado(q, 0, L, zm, z0): parede(p, 0, z0 - zm, y1, H + 1.15, b, [J(4.6, y, .9, .9, n=1, cq=0xdfe2e0, fino=1) for y in ys], base=0, suj=.6)
    x0, x1 = -.9, L + .9; H2 = H + .6 # corpo de trás, um pouco mais largo
    for q in 'de':
        with p.lado(q, x0, x1, -D, zm): parede(p, 0, D + zm, p.low, H2, 0xc4b8aa, [J(k, y, w, 1.05, n=2 if w > 1 else 1, cq=0xdfe2e0, fino=1) for k, w in ((2.6, 1.3), (8.0, 1.3), (13.4, 1.3)) for y in ys], suj=.6)
    with p.lado('f', x0, x1, -D, zm): parede(p, 0, x1 - x0, p.low, H2, 0xc4b8aa, [J(k, y, 1.4, 1.1, n=2, cq=0xdfe2e0, fino=1) for k in (3.5, 12.5) for y in ys], suj=.6)
    for a, b_ in ((x0, 0), (L, x1)): p.mat('reboco', b); p.quad((a, p.low, zm), (b_, p.low, zm), (b_, H2, zm), (a, H2, zm))
    platibanda(p, x0, x1, -D, zm, H2 - .5, .5, b, fora=0); laje(p, 0, L, zm, z0, H + .3); p.mat('reboco', b); p.quad((L, H + .3, zm), (0, H + .3, zm), (0, H + 1.15, zm), (L, H + 1.15, zm))
    corpo(p, 4.2, 11.6, -18, -7.5, H + 3.4, 0xc9beb0, [J(1.4, H + 1.6, 1.8, .7, n=2, cq=0x6b7072), J(4.4, H + 1.6, 1.8, .7, n=2, cq=0x6b7072)], y0=H); platibanda(p, 4.2, 11.6, -18, -7.5, H + 3.2, .3, 0xc9beb0, fora=0)
    p.mat('zinco', 0x9a9da0); p.tubo([(8, H + 3.2, -12), (8, H + 5.6, -12)], .03, 5); solido(p, 0, L, zm, z0, -1, H); solido(p, x0, x1, -D, zm, -1, H2)
def frentetorre(p): # muro creme com floreira, portões brancos, vaga coberta, jardim da entrada
    L = p.L; c = 0xddd0bc; pb = 0xd9dcde; portao_(p, .5, 4.2, 2.5, pb, 2, 0, .11, 1); mureta(p, 4.3, 9.0, 2.1, c); portao_(p, 9.1, 11.6, 2.5, pb, 1, 0, .11, 1); mureta(p, 0, .4, 2.5, c); solido(p, 0, 11.6, -.2, 0, -1, 2.3)
    riscos(p, 5.0, 6.6, 1.35, .22, .012, 0x8a7a50, 5); riscos(p, 6.0, 7.8, .95, .16, .012, 0x8a7a50, 6); tapete(p, 4.5, 8.9, -1.5, -.2, 'grama', 0xffffff, .05); canteiro(p, 4.6, 8.8, -1.0, -.5, 5, 21, 0, ('azaleia', 'buxinho')); planta(p, 'ligustro', 6.2, -2.0, .8, 1); planta(p, 'ligustro', 8.2, -2.4, .7, 1)
    tapete(p, 0, L, -3.4, -.05, 'ladrilho', 0xb3a99a, .035); tapete(p, 12.2, 15.6, -2.6, -.3, 'grama', 0xffffff, .06); planta(p, 'palm', 13.2, -1.6, .42, 1); planta(p, 'ligustro', 15.0, -1.7, .62, 1); planta(p, 'azaleia', 14.1, -.8, .9); planta(p, 'buxinho', 12.6, -.8, 1.1); planta(p, 'vasocapim', 16.1, -2.4, 1.1)
    mureta(p, 16.6, 18.1, 1.7, c); grade_(p, 18.2, L, .1, 1.9, 0xb9bdbf, -.07, .12, 'v', 2); solido(p, 16.6, L, -.2, 0, -1, 1.7); telha(p, (.2, 2.72, -.35), (7.0, 2.72, -.35), (7.0, 3.1, -3.4), (.2, 3.1, -3.4), 0x6e6864, 'fibro'); p.mat('liso', 0x8d9296); [p.cx(x - .05, x + .05, -.5, 2.7, -.5, -.4, 0, 'bc') for x in (.4, 3.6, 6.8)]
    p.mat('liso', 0xf0f0ee); p.cx(19.3, 19.36, -.4, 2.6, -.1, -.04, 0, 'b'); p.mat('liso', 0x2a4f9a); p.cx(18.95, 19.7, 1.7, 2.6, -.03, .0, 0, '')
def ladotorre(p): # muro da torre na XV de Novembro, com jardim estreito
    L = p.L; mureta(p, 0, L, 1.6, 0xc8bcab); solido(p, 0, L, -.2, 0, -1, 1.6); tapete(p, 0, L, -1.1, -.2, 'grama', 0xffffff, .05, 3); [planta(p, 'buxinho', x, -.6, 1.0) for x in np.arange(1.2, L, 2.6)]
def anexo(p): # galpão estreito e comprido de parede creme cega, telhado cinza
    L, D = p.L, p.D; c = 0xddd2c0; corpo(p, 0, L, -D, 0, 3.35, c, [], [J(3, .04, .9, 2.1, n=1, cq=0x7a6a58, ps=0), J(8, 1.5, 1.5, .8, n=2), J(15, 1.5, 1.5, .8, n=2), ], [J(4, 1.5, 1.5, .8, n=2), J(12, 1.5, 1.5, .8, n=2)], [R_(1.2, 3, 2.6, pc=0x9a9da0, passo=.3)], suj=.8)
    p.mat('reboco', 0xc7b8a4); p.cx(-.05, L + .05, 3.2, 3.42, -.2, .06, 0, ''); telha(p, (-.1, 3.36, -.25), (L + .1, 3.36, -.25), (L + .1, 3.1, -D - .3), (-.1, 3.1, -D - .3), 0xaeaca8, 'fibro'); solido(p, 0, L, -D, 0, -1, 3.4)
def casatelha(p): # casa térrea de quatro águas compridas, varanda no canto, puxado de telha cinza atrás
    L, D = p.L, p.D; c = 0xe3d8c6; mr = 0x4c342a; Dc = 13.2
    corpo(p, 0, L, -Dc, 0, 2.95, c, [J(1.0, .95, 1.7, 1.25, n=2, cq=mr), dict(t='o', x=3.8, y=.02, w=L - 4.1, h=2.45, d=2.2, fc=c, piso=0x9a5f4a, vs=[J(4.4, .04, .95, 2.1, n=1, cq=mr, ps=0), J(6.2, .95, 1.7, 1.25, n=2, cq=mr)])], [J(2.6, 1, 1.4, 1.2, n=2, cq=mr), J(6.2, 1, .7, .7, n=1, cq=mr), J(9.6, 1, 1.4, 1.2, n=2, cq=mr)], [J(2.6, 1, 1.4, 1.2, n=2, cq=mr), J(8.4, 1, 1.4, 1.2, n=2, cq=mr)])
    p.mat('reboco', BR); p.cx(6.3, 6.6, -.4, 2.5, -.3, 0, .01, 'b'); quatro_aguas(p, 0, L, -Dc, 0, 3.0, 1.75, .6, 0xa87360); p.mat('concreto', 0xa39a8c); p.cx(3.6, L, -.7, .02, 0, 1.0)
    corpo(p, .3, L - .6, -D, -Dc, 2.4, 0xcfc4b2, [], [J(1.4, 1, 1.2, 1, n=2)], [], [J(3, .04, .9, 2.1, n=1, cq=mr, ps=0)]); telha(p, (L - .3, 2.3, -D - .4), (0, 2.3, -D - .4), (0, 2.85, -Dc - .05), (L - .3, 2.85, -Dc - .05), 0x86827c, 'fibro'); solido(p, 0, L, -Dc, 0, -1, 3); solido(p, .3, L - .6, -D, -Dc, -1, 2.4)
def jardimtelha(p): # frente da casa: mureta creme com grade, entrada de carro, jardim fechado de arbustos
    L = p.L; c = 0xd8cbb4; mureta(p, 4.6, 12.6, .75, c); grade_(p, 4.6, 12.6, .8, 1.55, 0xe5e2da, -.07, .13, 'v', 2.0); portao_(p, .5, 4.4, 1.6, 0xe5e2da, 2, -.07, .12); mureta(p, 12.7, L, .75, c); solido(p, 4.6, L, -.2, 0, -1, 1.5); solido(p, .5, 4.4, -.15, 0, -1, 1.6)
    tapete(p, .4, 4.5, -24, -.05, 'concreto', 0xa39a8c, .03, 4); tapete(p, 4.6, L, -3.6, -.2, 'grama', 0xffffff, .05)
    for t, x, z, s in (('ligustro', 5.8, -1.7, .85), ('ligustro', 8.0, -2.4, 1.0), ('extremosa', 10.4, -1.8, .8), ('mata2', 6.4, -3.0, .5), ('bana', 12.8, -2.7, .6)): planta(p, t, x, z, s, 1)
    canteiro(p, 4.8, L - .2, -1.0, -.5, 7, 31, 0)
def academia(p): # academia: caixa preta com o nome em branco, térreo de vidro e parede branca, galpão cinza com placas solares
    L, D = p.L, p.D; pt, cz = 0x202226, 0x9b9da0; za = -11.5; y0 = 3.05; H = 6.9
    corpo(p, 0, L, za, 0, y0 + .1, 0xe4e4e1, [V_(.3, .05, 4.3, 2.8, n=3, pf=1, cq=PR, ramo=3), J2(10.7, 1.05, 2.6, 1.45, n=2, cq=PR, ps=0)], [], [V_(-za - 4.2, .05, 3.9, 2.8, n=3, cq=PR, ramo=3)]); p.mat('reboco', 0xc9cacb); p.cx(4.7, 5.0, -.8, y0, 0, .3, 0, 'tb')
    for q, w in (('a', L), ('d', -za), ('e', -za)): # caixa preta em chapas largas
        with p.lado(q, 0, L, za, 0):
            n = max(3, round(w / 2.9)); p.mat('alu', pt); p.quad((0, y0, .42), (w, y0, .42), (w, H, .42), (0, H, .42)); p.mat('borracha', 0x0c0d0e); [p.cx(w * i / n - .012, w * i / n + .012, y0, H, .42, .426, 0, 'tbc') for i in range(1, n)]
    p.mat('alu', 0x17191c); p.quad((-.42, y0, za), (L + .42, y0, za), (L + .42, y0, .42), (-.42, y0, .42)); p.mat('zinco', 0x5b6064)
    for a in ((-.42, L + .42, -.1, .44), (-.44, -.1, za, .42), (L + .1, L + .44, za, .42)): p.cx(a[0], a[1], H - .02, H + .05, a[2], a[3], 0, 'b')
    for x in (-.42, L + .42): p.mat('alu', pt); p.quad(*(((x, y0, za), (0 if x < 0 else L, y0, za), (0 if x < 0 else L, H, za), (x, H, za))[::-1 if x < 0 else 1])); p.quad(*(((x, y0, za), (0 if x < 0 else L, y0, za), (0 if x < 0 else L, H, za), (x, H, za))[::1 if x < 0 else -1]))
    for x, z in ((-.42, .42), (L + .42, .42)): s = 1 if x > 0 else -1; p.mat('alu', pt); p.quad(*[(x - s * .42, y0, z), (x, y0, z), (x, H, z), (x - s * .42, H, z)][::s]); q = [(x, y0, z), (x, y0, z - .42), (x, H, z - .42), (x, H, z)]; p.quad(*q[::s])
    xm = L * .56; texto(p, 'MYBOX', xm, 5.0, .95, .43, 0xeceeed, larg=4.7)
    for s in (-1, 1): # setas duplas dos lados do nome
        for k in (0, 1): x = xm + s * (3.1 + k * .5); p.mat('liso', 0xeceeed); P = [(x + s * a, b) for a, b in ((.36, 5.08), (.22, 5.08), (0, 5.45), (.22, 5.82), (.36, 5.82), (.14, 5.45))]; poli(p, P if s > 0 else P[::-1], .435)
    riscos(p, xm - 2.0, xm + 2.0, 4.45, .16, .43, 0xb9bcbb, 12) # linha miúda, não dá para ler
    hx_ = lambda r: [(.75 + r * math.sin(a), 5.1 + r * 1.1 * math.cos(a)) for a in np.arange(6) * -math.pi / 3]; p.mat('liso', 0x0f5a40); poli(p, hx_(1.25), .46); p.mat('liso', 0x1f9a6c); poli(p, hx_(1.05), .475); p.mat('liso', 0xe9efeb); [p.cx(.45, .98, y, y + .16, .475, .49, 0, 't') for y in (4.55, 4.995, 5.44)]; [p.cx(.93, 1.08, y, y + .32, .475, .49, 0, 't') for y in (4.65, 5.1)]; p.cx(.45, .62, 4.55, 5.6, .475, .49, 0, 't')
    laje(p, -.1, L + .1, za, 0, H - .25); telha(p, (0, H - .22, -.3), (L, H - .22, -.3), (L, H - .05, za), (0, H - .05, za), 0xb4b5b4, 'fibro'); placasolar(p, .9, 6.3, H + .08, za + .5, -1.2, 6, 5)
    corpo(p, 0, L, -20, za, 6.4, cz, [], [J(3, 4.2, 2.4, .9, n=4)], [J(3, 4.2, 2.4, .9, n=4)], mat='reboco'); telha(p, (-.1, 6.42, za), (L + .1, 6.42, za), (L + .1, 6.7, -20), (-.1, 6.7, -20), 0xb0b1b0, 'fibro'); placasolar(p, 1.8, 13.6, 6.82, -17.4, -13, 8, 3)
    p.mat('reboco', cz); p.quad((0, 6.35, za), (L, 6.35, za), (L, H, za), (0, H, za)); p.quad((L, 6.35, za - .02), (0, 6.35, za - .02), (0, H, za - .02), (L, H, za - .02))
    corpo(p, 0, L, -D, -20, 5.4, 0xb9b8b4, [], [J(3, 3.6, 2.4, .9, n=4), R_(6.6, 3.2, 3.2, pc=0x9fa3a5, passo=.35)], [J(3, 3.6, 2.4, .9, n=4)], []); telha(p, (-.2, 5.42, -20), (L + .2, 5.42, -20), (L + .2, 5.1, -D - .2), (-.2, 5.1, -D - .2), 0xd2d2ce, 'fibro'); placasolar(p, 2.6, 11.6, 5.6, -23, -20.8, 6, 1)
    solido(p, 0, L, za, 0, -1, H); solido(p, 0, L, -D, za, -1, 6.4)
# ---------- lado dos terrenos ----------
def patiopedra(p): # estacionamento do prédio da esquina: paralelepípedo escuro, meio-fio da entrada, mureta de concreto do lado do terreno vazio
    L, D = p.L, p.D; tapete(p, 0, L, -D, 0, 'ladrilho', 0x6f695f, .035, 2.5, 1); p.mat('concreto', 0xa8a398); p.cx(0, L, -.3, .06, -.12, 0, 0, 'bt')
    with p.em(mv(L, 0, 0, math.pi / 2)): mureta(p, 0, D, 1.0, 0xb4b0a6, 'concreto', capa=0xa8a499)
    with p.em(mv(0, 0, -D)): mureta(p, 0, L, 1.6, 0xb4b0a6)
    p.mat('liso', 0xcfcdc4); [p.cx(x - .05, x + .05, .04, .05, -9.6, -5.0, 0, 'b') for x in np.arange(2.6, L, 2.6)]; solido(p, L - .1, L + .2, -D, 0, -1, 1); solido(p, 0, L, -D - .1, -D + .1, -1, 1.6)
def terrao(p): # terreno de terra batida até a esquina da XV, com capim na beira
    L, D = p.L, p.D; tapete(p, 0, L, -D, -1.6, 'concreto', 0x968770, .07, 2.6, 3); tapete(p, 9, L - 3.4, -1.7, .12, 'concreto', 0x978973, .2, 3, 3); capim(p, L - 3.6, L - .2, -D + 1, -4, 3, .7); capim(p, 1.4, 5.6, -D + 2, -D + 13, 5); capim(p, 14, 19, -31, -26, 6)
    r = np.random.default_rng(4)
    for i in range(16): planta(p, 'tufo', L - float(r.uniform(.8, 3.0)), -float(r.uniform(6, D - 4)), round(float(r.uniform(.8, 1.3)), 2))
    for i in range(6): planta(p, 'tufo', .5, -3 - i * 4.1, 1.1)
def terrao2(p): # terreno grande do outro lado da XV: terra, manchas de capim, estrutura deitada, touceira de árvores junto da calçada
    L, D = p.L, p.D; tapete(p, 0, L, -D, -1.6, 'concreto', 0x968770, .07, 2.6, 3); tapete(p, 3, L, -1.7, .1, 'concreto', 0x978973, .2, 3, 3)
    for a, b, c_, d_ in ((.5, 3.2, -46, -4), (17, 31, -9.6, -4.4), (3.2, 12, -6.4, -3.4), (35, L - 1, -13, -2.8)): capim(p, a, b, c_, d_, int(a) + 7, .35 if a == 0 else .9)
    r = np.random.default_rng(9)
    for i in range(22): planta(p, 'tufo', float(r.uniform(15, 33)), -float(r.uniform(4, 10)), round(float(r.uniform(.8, 1.5)), 2))
    for i in range(12): planta(p, 'tufo', float(r.uniform(.4, 3)), -float(r.uniform(4, D - 2)), 1.0)
    p.mat('zinco', 0x6a5a4c); [p.tubo([(a, .16, -8.6), (a + 7.6, .16, -3.6)], .11, 6, 0, 1) for a in (-.2, 3.2)]; [p.tubo([(a, .3, z), (a + 3.4, .3, z)], .05, 5) for a, z in ((1.0, -7.8), (3.0, -6.5), (5.2, -5.1))] # armação de ferro largada no chão
    tapete(p, 0, 15, -50, -D, 'concreto', 0x968770, .07, 2.6, 3)
    for t, x, z, s in (('ligustro', 36.4, -2.9, 1.1), ('figueira', 40.0, -4.0, .5), ('bana', 37.6, -6.2, 1.0), ('mata2', 43.6, -5.6, .72), ('bana', 46.4, -4.2, 1.0), ('jeriva', 49.6, -7.8, .8), ('bana', 52.6, -5.4, 1.1), ('mata2', 56, -7.6, .75), ('bana', 59.4, -5.8, 1.0), ('jeriva', 62.4, -8.6, .85), ('bana', 47.6, -9.6, 1.0), ('ligustro', 63.6, -5.2, 1.0), ('bana', 55.0, -10.4, .95)): planta(p, t, x, z, s, 1)
def bau(p): # baú escuro com cabine clara, parado no terreno
    L = p.L; p.mat('alu', 0x4a4650); p.cx(0, L, .95, 3.35, -2.4, 0, .02, ''); p.mat('alu', 0x3b3842); [p.cx(x, x + .06, 1, 3.3, 0, .03, 0, 'tbc') for x in np.arange(.9, L, 1.0)]; p.mat('liso', 0x2a2b2d); p.cx(-2.0, L - .2, .62, .95, -1.75, -.65)
    p.mat('liso', 0xdcdcd8); p.cx(-2.2, -.25, .7, 2.5, -2.3, -.1, .08, ''); p.mat('tijovidro', 0x20282c); p.cx(-2.215, -1.4, 1.65, 2.3, -2.15, -.3, 0, ''); p.cx(-1.5, -.7, 1.65, 2.25, -2.31, -.09, 0, '')
    for x in (-1.3, L - 1.6, L - 2.7):
        for z in (-.12, -2.02): p.mat('borracha', 0x18191a); p.tubo([(x, .48, z - .26), (x, .48, z)], .48, 14, 0, 1); p.mat('zinco', 0x9a9da0); p.disco(x, .48, z + .008, .2, 10)
    solido(p, -2.2, L, -2.4, 0, -1, 3.3)
def galpoes(p): # dois galpões baixos de telha velha com pátio no meio (sem referência de fachada)
    L, D = p.L, p.D; c = 0xb3a28f; w = 5.4
    for a, k, m in ((0, 0xa89d8f, 1), (L - w, 0x9a8f84, 2)):
        corpo(p, a, a + w, -D, 0, 3.4, c if m == 1 else 0xa79c90, [R_(1.0, 3.2, 2.8, pc=0x7d7468, passo=.35)] if m == 1 else [J(1.5, 1.4, 2.0, 1.0, n=3, cq=0x6b6258)], [J(8, 1.6, 2, 1, n=3, cq=0x6b6258)], [J(8, 1.6, 2, 1, n=3, cq=0x6b6258)], mat='casca'); telha(p, (a - .3, 3.35, .4), (a + w + .3, 3.35, .4), (a + w + .3, 4.1, -D - .3), (a - .3, 4.1, -D - .3), k, 'fibro'); solido(p, a, a + w, -D, 0, -1, 3.5)
        p.mat('casca', c); [p._p([(x, 3.4, 0), (x, 3.4, -D), (x, 4.05, -D)], [(s, 0, 0)] * 3, [(0, 3.4), (D, 3.4), (D, 4)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((a, -1), (a + w, 1))]; p.quad((a + w, 3.4, -D), (a, 3.4, -D), (a, 4.05, -D), (a + w, 4.05, -D))
    p.mat('concreto', 0x9a9184); p.quad((w, .02, 0), (L - w, .02, 0), (L - w, .02, -D), (w, .02, -D)); telha(p, (w, 2.9, -8), (L - w, 2.9, -8), (L - w, 3.3, -D), (w, 3.3, -D), 0xc2bfb8, 'fibro')
def calcada(cor, larg, faixas=(), mt='ladrilho', y=.178):
    def f(p):
        tapete(p, 0, p.L, -larg, 0, mt, cor, y, 3)
        for a, b, c, m in faixas: tapete(p, a, b, -larg, 0, m, c, y + .005, 2.5)
    return f
P = R.poe
P('sobradao', 'd', 18.9, 33.3, 9.75, 17.3, sobradao); P('lojas', 'd', 33.35, 64.8, 9.75, 4.9, lojas); P('casa laranja', 'd', 34, 47.3, 14.75, 7, casalaranja); P('casa vinho', 'd', 47.9, 63, 14.75, 10, casavinho); P('quintal', 'd', 34, 64.8, 25.2, 13, quintal, cola=1); P('fundos', 'd', 21, 33, 29.4, 10.5, fundos)
P('torre', 'd', 82.8, 99.4, 13.9, 28, torre); P('frente torre', 'd', 81.4, 101.2, 10.45, 3.4, frentetorre, cola=1); P('anexo', 'd', 101.9, 107.5, 10.5, 29, anexo); P('casa telha', 'd', 109.0, 118.2, 14.2, 17.4, casatelha); P('jardim telha', 'd', 107.8, 122.8, 10.35, 4, jardimtelha, cola=1); P('academia', 'd', 123.6, 138.2, 10.75, 32, academia)
P('patio pedra', 'e', 22.6, 33.4, 9.15, 20, patiopedra, cola=1); P('terrao', 'e', 33.7, 65.8, 7.45, 48, terrao, cola=1); P('terrao 2', 'e', 80.8, 147, 5.75, 33, terrao2, cola=1)
P('calcada se1', 'd', 19, 65, 8.32, 1.45, calcada(0x968d80, 1.43, ((0, 9, 0x8f8b82, 'concreto'), (31, 46, 0x85766a, 'ladrilho')))); P('calcada se2', 'd', 81, 140, 8.95, 1.6, calcada(0xa0988b, 1.5, ((1, 16, 0x9d978c, 'concreto'), (38.8, 58, 0xb0a090, 'ladrilho')))); P('calcada no', 'e', 22, 33.6, 7.6, 1.6, calcada(0xaaa9a4, 1.6, y=.198))
OBRAS = R.obras
for o in OBRAS[-3:]: o['cola'] = 1
def livre(nome, a, b, D, fn, **k): # obra fora do alinhamento da avenida: a, b = pontas da frente em (s, o)
    q = lambda s, o: [round(float(v), 3) for v in R.A + R.d * s + R.n * o]; OBRAS.append(dict(nome=nome, a=q(*a), b=q(*b), L=math.dist(a, b), D=D, fn=fn, **k))
livre('bau', (92.6, 17.6), (96.0, 10.4), 2.4, bau, cola=1); livre('galpoes', (112.4, 27.6), (122.8, 18.8), 18, galpoes)
