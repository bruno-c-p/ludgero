# Avenida Nicolau Gesing ao norte da Doze de Junho, dois quarteirões, pelo Street View de junho de 2025 e pela vista aérea.
# s em metros a partir da Doze de Junho; o = distância do eixo do mapa. Lado 'd' = sudeste (lojas, torre, academia); lado 'e' = noroeste (pátio de pedra e terrenos de terra).
# Guia do lado 'd' em 8,1 (até a XV de Novembro) e 8,7 (depois); do lado 'e' em 7,3 e 5,4.
from leve import *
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
    F = [f for i in range(n) for j in (0, 1) for f in ((i * 3 + j, i * 3 + j + 1, i * 3 + j + 4), (i * 3 + j, i * 3 + j + 4, i * 3 + j + 3))]; p.mat('concreto', 0x85805c); V = np.array(P); F = [f if np.cross(V[f[1]] - V[f[0]], V[f[2]] - V[f[0]])[1] > 0 else (f[0], f[2], f[1]) for f in F]; p._p(P, [(0, 1, 0)] * len(P), [(x, -z) for x, _, z in P], F)
def fx(p, c, x0, x1, y0, y1, z0, z1, mt='liso', t=''): p.mat(mt, c); p.cx(x0, x1, y0, y1, z0, z1, 0, t)
def lados(l): return [dict(cq=ALU) | v | dict(t='s') if v['t'] == 'j' else v for v in l]
def ripado(p, w, y0, y1, z, c, x0=0): p.mat('enrolar', c, 1, y1 - y0, w); p.quad((x0, y0, z), (x0 + w, y0, z), (x0 + w, y1, z), (x0, y1, z), [(0, 0), (0, w), (y1 - y0, w), (y1 - y0, 0)]) # chapa ou cortina de listra em pé
def bojo(x0, x1, z, b=.95, r=.62): # planta de sacada com os dois cantos redondos
    q = [(r * (1 - math.cos(a)), b - r + r * math.sin(a)) for a in np.linspace(0, math.pi / 2, 5)]; return [(x0, z)] + [(x0 + u, z + v) for u, v in q] + [(x1 - u, z + v) for u, v in q[::-1]] + [(x1, z)]
# ---------- lado das lojas ----------
def sobradao(p): # clínica e empório: térreo com vão fundo de garagem sob a marquise branca, sacada fechada, sacada aberta e terraço, todos de canto redondo; à direita o anexo do banco
    L, D = p.L, p.D; c, rs, ma = 0xdedad2, 0xb9938a, 0x5a3626; ue = 11.9; zu = -2.9; g = 4.75; H = 12.3; g0, g1, gf = 6.35, 11.5, 6.0
    corpo(p, 0, L, -D, 0, g, BR, [V_(1.15, .05, 3.3, 2.75, n=3, cq=PR, ramo=3), V_(4.65, .05, 1.4, 2.75, n=2, pf=1, cq=PR, ramo=2), dict(t='o', x=g0, y=.02, w=g1 - g0, h=3.1, d=gf, fc=0x8c725e, fm='pedra', piso=0x9d978c), dict(t='o', x=L - 1.2, y=.02, w=.95, h=2.3, d=.18, fc=0x1c1d1f)])
    fx(p, 0x274f9c, .3, .85, .05, 2.85, 0, .05, t='t'); ripado(p, 3.1, .15, 2.7, -.27, 0xd9d3c6, 1.25); fx(p, 0x16181a, L - 2.75, L - .1, 2.6, 2.92, 0, .03, t='t'); fx(p, 0x6a5240, g0 - .28, g0 - .02, -1, 3.12, 0, .06, 'pedra', 'tb')
    p.mat('liso', 0xd8b83a); [p.quad((x - .05, .03, -5.4), (x - .05, .03, -.1), (x + .05, .03, -.1), (x + .05, .03, -5.4), [(0, 0)] * 4) for x in ((g0 + g1) / 2,)]
    fx(p, 0xdfddd7, -.05, L + .05, 3.5, 3.72, 0, 1.25, mt='reboco', t='t'); fx(p, 0xdfddd7, -.05, L + .05, 3.72, 4.25, 0, .8, mt='reboco', t='t'); fx(p, 0xe9ebea, .5, 8.6, 3.42, 4.62, .8, 1.32, mt='alu', t='t')
    az, vm, vd = 0x1f3f8e, 0xc22e34, 0x2f8a3c; dn = [(0, .58), (-.17, .64), (-.29, .5), (-.24, .26), (-.17, 0), (-.06, .26), (.06, .26), (.17, 0), (.24, .26), (.29, .5), (.17, .64)]; p.mat('liso', vm); poli(p, [(1.15 + a * 1.1, 3.66 + b * 1.1) for a, b in dn], 1.335); texto(p, 'CLÍNICA', 2.55, 4.08, .3, 1.325, az, larg=1.7); texto(p, 'BORGES', 2.55, 3.62, .3, 1.325, az, larg=1.7)
    p.mat('liso', vd); poli(p, [(4.75, 3.62), (5.12, 3.72), (5.3, 4.05), (5.3, 4.42), (4.95, 4.32), (4.76, 4.02)], 1.335); texto(p, 'BEM VERDE', 6.9, 4.02, .36, 1.325, vd, larg=2.7); texto(p, 'EMPÓRIO NATURAL', 6.9, 3.64, .2, 1.325, vd, larg=2.7)
    laje(p, 0, L, zu, 0, g, 0xa29c91); fx(p, BR, 0, L, g, g + .35, -.16, 0, mt='reboco', t='b')
    x0, x1 = .9, 10.6; C = bojo(x0, x1, zu); y1, y2, y3 = 4.95, 8.05, 11.15; xs = x1 - x0
    with p.em(mv(0, 0, zu)): parede(p, 0, ue, g, H, c, [dict(t='o', x=1.15, y=y2, w=9.2, h=2.75, d=1.5, fc=c, piso=0xa79a88, vs=[P_(1.3, 1.7, 2.25, pc=ma, n=2) | dict(y=.02 + y2), P_(6.0, 1.7, 2.25, pc=ma, n=2) | dict(y=.02 + y2)]), J(10.85, 7.0, .75, .75, n=1, cq=PR), J(10.85, 10.0, .75, .75, n=1, cq=PR)], base=0)
    for y, h in ((y1, .95), (y2, .95), (y3, 1.15)): faixaplanta(p, C, y - .15, y + h, c); forro(p, C, zu, y - .15, c); forro(p, C, zu, y + .02, 0xa79a88, 0); faixaplanta(p, C, y - .02, y + .1, rs, fora=.085); faixaplanta(p, C, y + h, y + h + .05, 0xc9c3b8, 'concreto', .1); p.mat('reboco', c); A = bojo(x0 + .13, x1 - .13, zu, .82, .5); p.fita(np.array([[(x, y, z), (x, y + h, z)] for x, z in A]), [q[0] for q in A], [0, h], inv=1)
    A = bojo(x0 + .06, x1 - .06, zu, .89, .56); p.mat('enrolar', 0x4e3d2e, 1, 2, xs); l = np.concatenate([[0], np.cumsum([math.dist(a, b) for a, b in zip(A, A[1:])])]); P = [(x, y, z) for x, z in A for y in (y1 + .95, y2 - .15)]; n = len(A); p._p(P, [(0, 0, 1)] * len(P), [(v, u) for u in l for v in (0, 2)], [t_ for i in range(n - 1) for t_ in ((2 * i, 2 * i + 2, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 1))]) # cortina marrom atrás do vidro escuro
    p.mat('alu', 0x2c2723); [p.cx(x - .025, x + .025, y1 + .95, y2 - .15, zu + .9, zu + .96, 0, 'tcb') for x in np.linspace(x0 + .7, x1 - .7, 6)]; p.cx(x0 + .6, x1 - .6, y1 + 1.55, y1 + 1.6, zu + .9, zu + .95, 0, 't')
    for a, b in ((2.0, 3.6), (6.9, 8.6)): fx(p, 0x2a2522, a, b, y2 + .22, y2 + .8, zu + .95, zu + 1.02, t='t'); p.mat('liso', c); [p.cx(x - .012, x + .012, y2 + .22, y2 + .8, zu + 1.02, zu + 1.03, 0, 'tcb') for x in np.arange(a + .15, b, .15)] # vãos da guarda com grade
    jr = lambda xs, ys, w=.75, h=1.1, n=1: [J(x, y, w, h, n=n, cq=0x5a2a26) for x in xs for y in ys]; ys = (6.2, 9.3)
    for q, v in (('e', jr((1.4, 5.2, 9.3, 12.4), ys)), ('d', jr((5, 9.5), (9.3,), 1.2, 1.1, 2))):
        with p.lado(q, 0, ue, -D, zu): parede(p, 0, D + zu, g, H, 0xd6c5bb, v, base=0); p.mat('reboco', rs); [p.cx(x, x + .35, g, H, 0, .05, 0, 'tbc') for x in ((3.6, 7.9, 11.3) if q == 'e' else ())]
    with p.lado('f', 0, ue, -D, zu): parede(p, 0, ue, g, H, c, jr((3, 8), ys, 1.2, 1.1, 2), base=0)
    for y in (7.8, 10.9): p.mat('reboco', rs); p.corre([(0, y), (.07, y), (.07, y + .16), (0, y + .16)], [(0, -D), (0, zu)], 0); p.corre([(0, y), (.07, y), (.07, y + .16), (0, y + .16)], [(ue, zu), (ue, -D)], 0)
    platibanda(p, 0, ue, -D, zu, H - .5, .5, c, fora=0); corpo(p, 5.4, ue - .1, -9.5, zu - 1.2, 13.0, c, [J(1.2, 12.0, 1.6, .7, n=2, cq=0x5a2a26)], y0=H - .5); telha(p, (5.0, 13.0, zu - .8), (ue + .3, 13.0, zu - .8), (ue + .3, 13.35, -9.9), (5.0, 13.35, -9.9), 0x5d5a58, 'fibro')
    p.mat('zinco', 0x8d9296); p.tubo([(9, 13.1, -6), (9, 15.6, -6)], .025, 5); [p.tubo([(9 - k, 15.5 - i * .3, -6), (9 + k, 15.5 - i * .3, -6)], .012, 4) for i, k in enumerate((.35, .5, .65))]
    with p.lado('e', 0, ue, -D, zu): split(p, 11.4, 6.4, 0); split(p, 11.4, 9.5, 0)
    ci = 0xd0d2d2; zc = -1.6 # anexo do banco: mais baixo, basculante escuro e largo, terraço com grade
    with p.em(mv(ue, 0, zc)): parede(p, 0, L - ue, g, 8.9, ci, [dict(t='b', x=.7, y=6.35, w=1.6, h=.8, cq=0x33373a)], base=0)
    for q, a, b in (('d', D + zc, 0), ('e', zc - zu, 1)):
        with p.lado(q, ue, L, zu if b else -D, zc): parede(p, 0, a, g, 8.9, ci, base=0)
    with p.lado('f', ue, L, -D, zc): parede(p, 0, L - ue, g, 8.9, ci, base=0)
    grade_(p, ue + .1, L - .1, g + .35, g + 1.25, 0x9a9da0, -.1, .14); laje(p, ue, L, -D, zc, 8.9); laje(p, ue, L, zc, 0, g + .01, 0xa29c91)
    for a, b, z in ((0, g0, 0), (g1, L, 0), (g0, g1, -gf)): solido(p, a, b, -D, z, -1, g)
    solido(p, g0, g1, -gf, 0, 3.12, g); solido(p, 0, ue, -D, zu, g, H - .5); solido(p, ue, L, -D, -1.6, g, 8.9)
def lojas(p): # pet shop e clínica veterinária: loja térrea comprida com faixa vermelha de ponta a ponta
    L, D = p.L, p.D; c = 0xd3ccbd; vm, vb = 0xa9232d, 0x7c2329; H = 4.65
    vs = [P_(2.2, 2.2, 2.45, pc=0x6b4032, rc=vb, n=2), J2(5.9, 1.2, 1.9, 1.55, n=2, cq=vb), J2(9.1, 1.2, 2.0, 1.55, n=3, cq=vb, grade=vb), P_(12.4, 1.55, 2.5, pc=vm, al=(1, 2), n=1), dict(t='o', x=14.0, y=.02, w=.65, h=2.5, d=.6, fc=0x1c1a1a), J2(16.1, 1.1, 1.8, 1.65, n=2, cq=PR), J2(19.3, 1.1, 1.8, 1.65, n=2, cq=PR), V_(22.3, .04, 2.5, 2.6, n=2, pf=1, cq=PR, ramo=2), J2(26.1, 1.15, 1.9, 1.35, n=2, cq=vb), R_(28.75, 2.3, 2.6, pc=0xe2e2de)]
    corpo(p, 0, L, -D, 0, H, c, vs, [], [J2(1.4, 1.2, 1.5, 1.4, n=2, cq=vb)], [])
    p.mat('reboco', 0xe9e4d8); p.cx(14.75, 15.75, -.6, 2.75, 0, .04, 0, 'tb'); p.cx(21.3, 22.2, -.6, 2.75, 0, .04, 0, 'tb'); p.mat('liso', 0xd9a5ab); p.cx(24.95, 25.7, .9, 2.6, 0, .03, 0, 'tb'); p.mat('liso', 0xe6dede); poli(p, [(12.75, .5), (13.6, .5), (13.2, 1.5)], -.12)
    for i, (a, b) in enumerate(((0, 14.2), (14.2, 22.4), (22.4, L))): p.mat('liso', [vm, 0xa3222b, 0xaf2830][i]); p.cx(a - (.02 if i == 0 else 0), b, 3.0, 4.3, 0, .34, 0, 't')
    p.mat('zinco', 0xc9bfae); p.cx(-.04, L, 4.3, 4.36, 0, .38, 0, 't'); p.mat('liso', 0xd8c9b2); p.cx(-.03, L, 2.95, 3.0, 0, .35, 0, 'te')
    br, am = 0xf0ece6, 0xf0c63a; texto(p, 'CLÍNICA', 3.0, 3.4, .52, .345, br, larg=3.3, grosso=.012); texto(p, 'VETERINÁRIA', 7.6, 3.4, .52, .345, br, larg=5.1, grosso=.012); texto(p, 'PETCARE', 15.9, 3.36, .6, .345, am, larg=3.0, grosso=.016); texto(p, 'PET SHOP', 19.9, 3.4, .52, .345, br, larg=3.4, grosso=.012); texto(p, 'PETCARE', 25.0, 3.4, .5, .345, am, larg=2.6, grosso=.016); texto(p, 'PET SHOP', 28.6, 3.44, .4, .345, br, larg=2.4, grosso=.012)
    cao = [(0, 0), (.22, 0), (.27, .5), (.8, .55), (.86, 0), (1.08, 0), (1.12, .72), (1.3, 1.0), (1.5, 1.02), (1.52, 1.18), (1.3, 1.36), (1.22, 1.56), (1.1, 1.4), (.98, 1.3), (.9, .98), (.3, .94), (.02, 1.3), (-.08, 1.24), (.1, .85)]; p.mat('liso', br); poli(p, [(11.3 + a, 4.34 + b) for a, b in cao], .3)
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
    L, D = p.L, p.D; b, cl, rs = 0xc8bfb2, 0xe2dbd0, 0xa8777c; y1 = 3.95; fh = 3.1; N = 7; H = y1 + N * fh; z0 = -2.1; zm = -12.; vd = 0x93aea6
    corpo(p, 0, L, zm, z0, y1, 0xd5ccbf, [J(1.0, .3, 4.4, 2.3, n=4, cq=0xb9bdbb), V_(8.5, .05, 2.6, 2.75, n=2, pf=1, cq=PR, ramo=0), V_(12.0, .05, 4.2, 2.75, n=3, pf=1, cq=PR, ramo=3)], suj=.6)
    e, d_ = [(.06, z0), (1.5, 0), (6.0, 0), (6.0, -.6)], [(9.6, -.6), (9.6, 0), (15.1, 0), (L - .06, z0)]
    p.mat('reboco', cl); [p.cx(x - .2, x + .2, -.8, y1 - .1, -.55, -.15, 0, 'bc') for x in (1.6, 5.7, 9.9, 15.0)]
    for i in range(N):
        y = y1 + i * fh
        for C, n in ((e, (1, 3, 1)), (d_, (1, 3, 1))):
            faixaplanta(p, C, y - .12, y + .55, b); faixaplanta(p, C, y + 2.66, y + 2.98, cl, fora=.03)
            for k in (0, 1, 2):
                (xa, za), (xb, zb) = C[k], C[k + 1]
                if abs(xa - xb) < .01: # lateral cega da sacada, no recuo da faixa rosa
                    p.mat('reboco', cl); s = 1 if k == 2 else -1; q = [(xa, y + .55, za), (xb, y + .55, zb), (xb, y + 2.66, zb), (xa, y + 2.66, za)]; p.quad(*q); continue
                janelao(p, xa, za, xb, zb, y + 1.22, 1.44, n[k]); w = math.dist(C[k], C[k + 1])
                with p.em(mv(xa, 0, za, math.atan2(-(zb - za), xb - xa))): p.mat('tijovidro', 0x86a79f); p.quad((0, y + .55, .01), (w, y + .55, .01), (w, y + 1.16, .01), (0, y + 1.16, .01)); p.mat('alu', 0xe6e8e6); p.cx(0, w, y + 1.14, y + 1.23, 0, .09, 0, 't')
    for C in (e, d_): forro(p, C, z0, y1 - .12, cl); faixaplanta(p, C, H - .15, H + 1.15, b); forro(p, C, z0, H + 1.12, 0x9b9890, 0)
    with p.em(mv(6.0, 0, -.6)): p.mat('reboco', b); p.quad((0, y1 - .12, 0), (3.6, y1 - .12, 0), (3.6, H + 1.15, 0), (0, H + 1.15, 0)); p.mat('reboco', rs); p.cx(.65, 2.95, y1 + .2, H + .35, 0, .1, .01, 'tb'); p.mat('reboco', 0x7d3a43); [p.cx(.65, 2.95, y1 + i * fh - .06, y1 + i * fh, .1, .112, 0, 'tb') for i in range(1, N)]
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
    p.mat('reboco', 0xc9beb0); p.tubo([(8, H, -12), (8, H + 3.6, -12)], 2.7, 22, 0, 1); p.mat('reboco', cl); p.tubo([(8, H + 3.3, -12), (8, H + 3.62, -12)], 2.8, 22, 0, 1); corpo(p, 9.5, 13.5, -22, -15, H + 2.4, 0xc9beb0, y0=H); laje(p, 9.5, 13.5, -22, -15, H + 2.4) # caixa de água redonda e casa de máquinas
    p.mat('zinco', 0x9a9da0); p.tubo([(8, H + 3.6, -12), (8, H + 5.8, -12)], .03, 5); solido(p, 0, L, zm, z0, -1, H); solido(p, x0, x1, -D, zm, -1, H2)
def frentetorre(p): # portão, muro de pedra com o nome, portão, escada com palmeiras em brita branca e a loja da esquina com escada própria
    L = p.L; pe = 0xb9a88e; pb = 0xe2e4e4; tapete(p, 0, L, -3.4, -.05, 'ladrilho', 0xb3a99a, .035)
    for a, b in ((.3, 3.7), (7.2, 9.7)): portao_(p, a, b, 2.4, pb, 1, -.02, .11, 1); fx(p, pb, a, b, 2.4, 2.52, -.12, .04)
    for a, b, h in ((0, .28, 2.6), (3.72, 7.18, 1.8), (9.72, 10.1, 2.6), (13.9, 14.4, 1.5)): mureta(p, a, b, h, pe, 'pedra')
    texto(p, 'RESIDENCIAL', 5.45, 1.22, .26, .012, 0x2e2a26, larg=2.3); texto(p, 'AMÉRICA', 5.45, .82, .26, .012, 0x2e2a26, larg=1.6); canteiro(p, 3.9, 7.0, -.9, -.5, 4, 21, 0, ('azaleia', 'buxinho')); solido(p, 0, 10.1, -.2, 0, -1, 2.3); solido(p, 13.9, 14.4, -.2, 0, -1, 1.5)
    for i in range(3): fx(p, 0xa9a297, 11.0, 13.1, -.4, .12 + i * .1, -3.4, -.5 - i * .32, mt='granito', t='tb') # degraus largos da entrada
    for a, b in ((10.15, 10.95), (13.15, 13.85)): tapete(p, a, b, -2.6, -.15, 'concreto', 0xe4e2dc, .07); [planta(p, 'palm', (a + b) / 2, z, s, 1) for z, s in ((-.8, .36), (-2.0, .42))]
    for i in range(3): fx(p, 0xa39c92, 15.2, 17.6, -.4, .12 + i * .1, -3.4, -.7 - i * .32, mt='granito', t='tb')
    grade_(p, 14.5, 15.1, .1, 1.0, 0xb9bdbf, -.07, .12); planta(p, 'sebe', 18.6, -.7, .8, 1); planta(p, 'sebe', 19.3, -1.6, .8, 1); planta(p, 'sebe', 19.3, -2.7, .8, 1); az = 0x24489a
    fx(p, az, 17.75, 18.35, 0, 2.5, -.6, -.42, 'alu', 'b'); [texto(p, s, 18.05, 1.95 - i * .32, .17, -.42, 0xf0ece6 if i % 2 == 0 else 0xf0c63a, larg=.48) for i, s in enumerate(('COMPRA', 'VENDE', 'ALUGA', 'FINANCIA'))]; solido(p, 17.75, 18.35, -.6, -.42, -1, 2.5)
    fx(p, az, 14.0, 17.9, 2.95, 3.6, -3.3, -2.9, 'alu'); texto(p, 'BRAGA', 15.95, 3.1, .36, -2.9, 0xf0ece6, larg=1.8, grosso=.012)
def ladotorre(p): # muro da torre na XV de Novembro, com jardim estreito
    L = p.L; mureta(p, 0, L, 1.6, 0xc8bcab); solido(p, 0, L, -.2, 0, -1, 1.6); tapete(p, 0, L, -1.1, -.2, 'grama', 0xffffff, .05, 3); [planta(p, 'buxinho', x, -.6, 1.0) for x in np.arange(1.2, L, 2.6)]
def anexo(p): # muro liso e garagem baixa do lote do prédio, com portinha de venezianas
    L, D = p.L, p.D; c = 0xc4b49c; corpo(p, 0, L, -D, 0, 3.0, c, [dict(t='l', x=3.9, y=.04, w=.9, h=2.1, cq=0x8d8272)], lados([J(3, .04, .9, 2.1, n=1, cq=0x7a6a58, ps=0), J(8, 1.5, 1.5, .8, n=2), J(15, 1.5, 1.5, .8, n=2)]), lados([J(4, 1.5, 1.5, .8, n=2), J(12, 1.5, 1.5, .8, n=2)]), [], suj=.6)
    fx(p, 0xb3a48d, -.05, L + .05, 2.95, 3.12, -.25, .06, 'reboco', 't'); laje(p, 0, L, -9, -.25, 3.05); telha(p, (0, 3.06, -9), (L, 3.06, -9), (L, 2.95, -D - .3), (0, 2.95, -D - .3), 0xaeaca8, 'fibro'); solido(p, 0, L, -D, 0, -1, 3.1)
def casatelha(p): # casa térrea branca de quatro águas, janela, porta e janela de quatro folhas de madeira
    L, D = p.L, p.D; c = 0xe2ded5; mr = 0x6b442e; Dc = 13.2; jm = lambda x, w, n: J(x, 1.0, w, 1.2, n=n, cq=mr)
    corpo(p, 0, L, -Dc, 0, 2.95, c, [J2(.95, 1.0, 1.6, 1.2, n=2, cq=mr), P_(3.6, .95, 2.15, pc=mr), J2(5.6, 1.0, 2.6, 1.2, n=4, cq=mr)], lados([jm(2.6, 1.4, 2), jm(9.6, 1.4, 2)]), lados([jm(2.6, 1.4, 2), jm(8.4, 1.4, 2)]))
    quatro_aguas(p, 0, L, -Dc, 0, 3.0, 1.75, .6, 0x8f6552); split(p, 4.95, 2.2, 0); p.mat('concreto', 0xa39a8c); p.cx(3.2, 5.0, -.7, .02, 0, 1.0)
    corpo(p, .3, L - .6, -D, -Dc, 2.4, 0xcfcac0, [], [J(1.4, 1, 1.2, 1, n=2)], [], [J(3, .04, .9, 2.1, n=1, cq=mr, ps=0)]); telha(p, (L - .3, 2.3, -D - .4), (0, 2.3, -D - .4), (0, 2.85, -Dc - .05), (L - .3, 2.85, -Dc - .05), 0x86827c, 'fibro'); solido(p, 0, L, -Dc, 0, -1, 3); solido(p, .3, L - .6, -D, -Dc, -1, 2.4)
def jardimtelha(p): # mureta com pilaretes e grade de ferro bege, portão no meio, corredor de carro e palmeiras à esquerda, gramado
    L = p.L; c, fe = 0xd8d2c4, 0xcdbf9f; portao_(p, .5, 4.2, 1.15, fe, 2, -.07, .12); portao_(p, 8.1, 9.1, 1.1, fe, 1, -.07, .12)
    for a, b in ((4.5, 7.9), (9.3, L - .1)):
        mureta(p, a, b, .45, c); grade_(p, a, b, .5, 1.02, fe, -.07, .12, 'v', 1.7); n = max(1, round((b - a) / 1.7)); [fx(p, c, x - .11, x + .11, -.4, 1.12, -.18, .04, 'reboco', 'b') for x in np.linspace(a, b, n + 1)]; solido(p, a - .1, b + .1, -.2, 0, -1, 1.1)
    solido(p, .5, 4.2, -.15, 0, -1, 1.1); tapete(p, .4, 4.3, -24, -.05, 'concreto', 0xa39a8c, .03, 4); tapete(p, 4.5, 8.0, -3.6, -.2, 'grama', 0xffffff, .05); tapete(p, 9.2, L, -3.6, -.2, 'grama', 0xffffff, .05); tapete(p, 8.0, 9.2, -3.7, -.05, 'ladrilho', 0xb3a99a, .05)
    for x, z, s in ((4.9, -1.6, .5), (5.5, -2.5, .62), (6.1, -1.5, .44), (5.2, -3.1, .55)): planta(p, 'palm', x, z, s, 1)
    planta(p, 'buxinho', 10.2, -.8, 1.0); planta(p, 'azaleia', 12.8, -.8, 1.0); planta(p, 'hortensia', 14.2, -1.0, 1.1)
def academia(p): # academia: caixa preta com o nome em branco, térreo de vidro e parede branca, galpão cinza com placas solares
    L, D = p.L, p.D; pt, cz = 0x202226, 0x9b9da0; za = -11.5; y0 = 3.05; H = 6.9
    corpo(p, 0, L, za, 0, y0 + .1, 0xdadad7, [V_(.3, .05, 4.4, 2.8, n=3, pf=1, cq=PR, ramo=3), J2(10.7, 1.05, 2.6, 1.45, n=2, cq=PR, ps=0)], [], [V_(-za - 4.2, .05, 3.9, 2.8, n=3, cq=PR, ramo=3)]); p.mat('reboco', 0xc9cacb); p.cx(4.7, 5.0, -.8, y0, 0, .3, 0, 'tb')
    for q, w in (('a', L), ('d', -za), ('e', -za)): # caixa preta em chapas largas
        with p.lado(q, 0, L, za, 0):
            ripado(p, w, y0, H, .42, 0x2a2c30)
    p.mat('alu', 0x17191c); p.quad((-.42, y0, za), (L + .42, y0, za), (L + .42, y0, .42), (-.42, y0, .42)); p.mat('zinco', 0x5b6064)
    for a in ((-.42, L + .42, -.1, .44), (-.44, -.1, za, .42), (L + .1, L + .44, za, .42)): p.cx(a[0], a[1], H - .02, H + .05, a[2], a[3], 0, 'b')
    for x in (-.42, L + .42): p.mat('alu', pt); p.quad(*(((x, y0, za), (0 if x < 0 else L, y0, za), (0 if x < 0 else L, H, za), (x, H, za))[::-1 if x < 0 else 1])); p.quad(*(((x, y0, za), (0 if x < 0 else L, y0, za), (0 if x < 0 else L, H, za), (x, H, za))[::1 if x < 0 else -1]))
    for x, z in ((-.42, .42), (L + .42, .42)): s = 1 if x > 0 else -1; p.mat('alu', pt); p.quad(*[(x - s * .42, y0, z), (x, y0, z), (x, H, z), (x - s * .42, H, z)][::s]); q = [(x, y0, z), (x, y0, z - .42), (x, H, z - .42), (x, H, z)]; p.quad(*q[::s])
    xm = L * .56; texto(p, 'MYBOX', xm, 5.0, .95, .43, 0xeceeed, larg=4.7, grosso=.03, deita=.18); texto(p, 'CENTRO DE TREINAMENTO', xm, 4.5, .24, .43, 0xd8dada, larg=4.5, deita=.18)
    for s in (-1, 1): # setas duplas dos lados do nome
        for k in (0, 1): x = xm + s * (3.1 + k * .5); p.mat('liso', 0xeceeed); P = [(x + s * a, b) for a, b in ((.36, 5.08), (.22, 5.08), (0, 5.45), (.22, 5.82), (.36, 5.82), (.14, 5.45))]; poli(p, P if s > 0 else P[::-1], .435)
    hx_ = lambda r: [(.75 + r * math.sin(a), 5.1 + r * 1.1 * math.cos(a)) for a in np.arange(6) * -math.pi / 3]; p.mat('liso', 0x0f5a40); poli(p, hx_(1.25), .46); p.mat('liso', 0x1f9a6c); poli(p, hx_(1.05), .475); texto(p, 'MB', .75, 4.78, .66, .475, 0xe9efeb, larg=1.25, grosso=.05)
    fx(p, 0x1c1d1f, 5.02, L, -.6, .28, 0, .02, t='tb'); p.mat('liso', 0xb9bbb9); [p.cx(5.0, L, y, y + .012, 0, .004, 0, 'tbc') for y in np.arange(.68, 3.0, .4)] # rodapé preto e fiada dos blocos
    p.mat('liso', 0x8b8f92); p.quad((10.4, 2.62, 1.0), (13.6, 2.62, 1.0), (13.6, 3.0, .02), (10.4, 3.0, .02)); p.quad((10.4, 2.59, 1.0), (10.4, 2.97, .02), (13.6, 2.97, .02), (13.6, 2.59, 1.0)); p.cx(10.4, 13.6, 2.44, 2.62, .97, 1.0) # toldo cinza da janela
    for x in np.linspace(1.9, L - 1.4, 4): p.mat('liso', 0x1a1b1d); p.tubo([(x, H, .42), (x, H + .28, .5), (x, H + .2, 1.15)], .018, 4); p.cx(x - .16, x + .16, H + .08, H + .2, 1.1, 1.28); p.mat('luz', 0xe8e6da); p.quad((x - .13, H + .078, 1.12), (x + .13, H + .078, 1.12), (x + .13, H + .078, 1.26), (x - .13, H + .078, 1.26)) # refletores finos
    with p.lado('e', 0, L, -D, -20): fx(p, 0x8a5b3c, 6.0, 9.4, 0, 6.2, 0, .3, 'madeira', 'tb'); fx(p, 0x1c1d1f, 6.7, 8.7, .05, 2.6, .3, .33, t='tb'); fx(p, 0x2b3438, 6.7, 8.7, 3.5, 4.9, .3, .33, 'tijovidro', 't') # entrada de dois andares com painel de madeira
    laje(p, -.1, L + .1, za, 0, H - .25); telha(p, (0, H - .22, -.3), (L, H - .22, -.3), (L, H - .05, za), (0, H - .05, za), 0xb4b5b4, 'fibro'); placasolar(p, .9, 6.3, H + .08, za + .5, -1.2, 6, 5)
    corpo(p, 0, L, -20, za, 6.4, cz, [], [J(3, 4.2, 2.4, .9, n=4, cq=PR)], [J(1.2, 4.2, 2.6, .9, n=4, cq=PR), J(4.8, 4.2, 2.6, .9, n=4, cq=PR)], mat='reboco'); telha(p, (-.1, 6.42, za), (L + .1, 6.42, za), (L + .1, 6.7, -20), (-.1, 6.7, -20), 0xb0b1b0, 'fibro'); placasolar(p, 1.8, 13.6, 6.82, -17.4, -13, 8, 3)
    p.mat('reboco', cz); p.quad((0, 6.35, za), (L, 6.35, za), (L, H, za), (0, H, za)); p.quad((L, 6.35, za - .02), (0, 6.35, za - .02), (0, H, za - .02), (L, H, za - .02))
    corpo(p, 0, L, -D, -20, 5.4, 0xb9b8b4, [], [J(3, 3.6, 2.4, .9, n=4), R_(6.6, 3.2, 3.2, pc=0x9fa3a5, passo=.35)], [J(3, 3.6, 2.4, .9, n=4)], []); telha(p, (-.2, 5.42, -20), (L + .2, 5.42, -20), (L + .2, 5.1, -D - .2), (-.2, 5.1, -D - .2), 0xd2d2ce, 'fibro'); placasolar(p, 2.6, 11.6, 5.6, -23, -20.8, 6, 1)
    solido(p, 0, L, za, 0, -1, H); solido(p, 0, L, -D, za, -1, 6.4)
# ---------- lado dos terrenos ----------
def lateralverde(p): # face do prédio verde da esquina voltada para o estacionamento: vai encostada no volume feito em centro.js, que ali era liso
    L = p.L; vd, bg = 0x44524d, 0xcfc6b6; H = 15.05; m = 4.25; a0, a1 = 8.6, 11.0; b1 = L
    vs = [dict(t='h', x=1.1, y=.55, w=6.0, h=2.75, d=.12), dict(t='r', x=13.2, y=.02, w=4.6, h=2.8, pc=0x3a3d40)]; p.mat('reboco', bg)
    parede(p, -.42, a0, p.low, m, bg, vs[:1], suj=.2); parede(p, a1, b1, p.low, m, bg, vs[1:], suj=.2)
    for i in range(4): p.tp, p.cor = (14, .7 + i, 1.5, 2.75), hx([0x34454c, 0x2d3c43][i % 2]); p.quad((1.1 + i * 1.5, .55, -.1), (2.6 + i * 1.5, .55, -.1), (2.6 + i * 1.5, 3.3, -.1), (1.1 + i * 1.5, 3.3, -.1)); fx(p, PR, 1.08 + i * 1.5, 1.12 + i * 1.5, .55, 3.3, -.1, -.05, 'alu', 'tcb') # vitrine escura
    for x0, x1 in ((-.42, a0), (a1, b1)):
        w0, w1 = x0 + 1.45, x1 - 1.35; ys = [5.4 + k * 3.1 for k in range(3)]; parede(p, x0, x1, m, H, vd, [dict(t='h', x=w0, y=5.4, w=w1 - w0, h=8.4, d=.1)], mat='granito', suj=.1)
        for k, y in enumerate(ys):
            p.mat('reboco', bg); 
            if k < 2: p.quad((w0, y + 1.65, -.03), (w1, y + 1.65, -.03), (w1, y + 3.1, -.03), (w0, y + 3.1, -.03)); p.mat('concreto', 0x9b978c); p.quad((w0, y + 3.1, -.03), (w1, y + 3.1, -.03), (w1, y + 3.1, -.1), (w0, y + 3.1, -.1))
            else: p.quad((w0, y + 1.65, -.03), (w1, y + 1.65, -.03), (w1, 13.8, -.03), (w0, 13.8, -.03))
            n = 5; e = (w1 - w0) / n; p.mat('alu', 0x37504a); [p.cx(w0 + i * e - .03, w0 + i * e + .03, y, y + 1.65, -.1, -.03, 0, 'tcb') for i in range(n + 1)]; p.cx(w0, w1, y + 1.2, y + 1.25, -.1, -.04, 0, 't'); p.cx(w0, w1, y, y + .05, -.1, -.03, 0, 't')
            for i in range(n):
                for j in (0, 1): A, B = w0 + i * e + j * e / 2 + .02, w0 + i * e + (j + 1) * e / 2 - .02; p.tp, p.cor = (14, .7 + i, e / 2, 1.65), hx([0xc9e0d9, 0xb4d2c9, 0xdcebe4, 0x9cc0b7][(i * 3 + k * 5 + j) % 4]); p.quad((A, y + .05, -.085), (B, y + .05, -.085), (B, y + 1.65, -.085), (A, y + 1.65, -.085))
                p.mat('liso', 0x4d6f68); p.cx(w0 + (i + .5) * e - .015, w0 + (i + .5) * e + .015, y, y + 1.65, -.085, -.06, 0, 'tcb')
    p.mat('granito', 0x2c443e); [p.quad((x, m, a), (x, m, b), (x, H, b), (x, H, a)) for x, a, b in ((a0, 0, -.18), (a1, -.18, 0))] # faixa de vidro espelhado do chão ao topo
    n, k_ = 2, 9; w = (a1 - a0) / n; h = (H - .3) / k_
    for i in range(n):
        for k in range(k_): p.mat('tijovidro', 0x1d2529); p.tp, p.cor = (14, .7, w, h), hx([0x5f7f9c, 0x7392ad, 0x4e6c88][(i * 2 + k * 3) % 3] if k > 1 else 0x2c3a42); p.quad((a0 + i * w, .1 + k * h, -.12), (a0 + (i + 1) * w, .1 + k * h, -.12), (a0 + (i + 1) * w, .1 + (k + 1) * h, -.12), (a0 + i * w, .1 + (k + 1) * h, -.12))
    p.mat('zinco', 0x2f3a40); [p.cx(a0 + i * w - .025, a0 + i * w + .025, 0, H, -.12, -.07, 0, 'tcb') for i in range(n + 1)]; [p.cx(a0, a1, .1 + k * h - .02, .1 + k * h + .02, -.12, -.08, 0, 'ted') for k in range(k_ + 1)]
    fx(p, 0xb9bdbf, a1, L + .1, 3.4, 4.25, 0, 1.5, 'alu', 't'); fx(p, 0xaeb2b3, -.45, L + .03, H, H + .06, -.3, .05, 'zinco', 't')
    for x, a, b in ((-.42, -.34, 0), (L, 0, -.34)): p.mat('granito', vd); p.quad((x, m, a), (x, m, b), (x, H, b), (x, H, a)); p.mat('reboco', bg); p.quad((x, p.low, a), (x, p.low, b), (x, m, b), (x, m, a))
    solido(p, 0, L, -.35, 0, -1, H)
def patiopedra(p): # estacionamento do prédio verde: pedra miúda, mureta bege na divisa, muro bege com faixa verde e janelinhas no fundo
    L, D = p.L, p.D; tapete(p, 0, L, -D, 0, 'ladrilho', 0x6f695f, .035, 2.5, 1); p.mat('concreto', 0xa8a398); p.cx(0, L, -.3, .06, -.12, 0, 0, 'bt')
    with p.em(mv(L, 0, 0, math.pi / 2)): mureta(p, 0, D, 1.0, 0xb5a694, capa=0xa89a88)
    with p.em(mv(0, 0, -D)): mureta(p, 0, L, 2.7, 0xc9bda8); fx(p, 0x3d5c55, 0, L, 2.05, 2.5, 0, .02, t='tb'); [(fx(p, 0xb9bdbb, x, x + .8, 1.45, 1.9, 0, .04, 'alu', 't'), fx(p, 0x2b3438, x + .05, x + .75, 1.5, 1.85, .04, .045, 'tijovidro', 't')) for x in (1.4, 4.6, 7.8)]
    p.mat('liso', 0xcfcdc4); [p.cx(x - .05, x + .05, .04, .05, -9.6, -5.0, 0, 'b') for x in np.arange(2.6, L, 2.6)]; solido(p, L - .1, L + .2, -D, 0, -1, 1); solido(p, 0, L, -D - .1, -D + .1, -1, 2.7)
def terrao(p): # terreno de terra batida até a esquina da XV, com capim na beira
    L, D = p.L, p.D; tapete(p, 0, L, -D, -1.6, 'concreto', 0x968770, .07, 2.6, 3); tapete(p, 9, L - 3.4, -1.7, .12, 'concreto', 0x978973, .2, 3, 3); capim(p, L - 3.6, L - .2, -D + 1, -4, 3, .7); capim(p, 1.4, 5.6, -D + 2, -D + 13, 5); capim(p, 14, 19, -31, -26, 6)
    r = np.random.default_rng(4)
    for i in range(16): planta(p, 'tufo', L - float(r.uniform(.8, 3.0)), -float(r.uniform(6, D - 4)), round(float(r.uniform(.8, 1.3)), 2))
    for i in range(6): planta(p, 'tufo', .5, -3 - i * 4.1, 1.1)
def outdoor(p): # propaganda de 8 x 3 m sobre postes, fundo lilás e letra amarela (o anúncio muda: sem texto)
    L = p.L; p.mat('madeira', 0x6b5340); [(p.cx(x - .09, x + .09, -.6, 5.1, -.3, -.12, 0, 'b'), solido(p, x - .1, x + .1, -.3, -.1, -1, 5)) for x in (.9, 3.0, 5.1, 7.1)]
    fx(p, 0x6a625a, 0, L, 2.1, 5.1, -.12, .02, 'alu'); p.mat('liso', 0xa58cc8); p.quad((.08, 2.18, .03), (L - .08, 2.18, .03), (L - .08, 5.02, .03), (.08, 5.02, .03)); recado(p, .7, 5.4, 3.5, 4.7, .035, 0xf0cf3e, 2); recado(p, .7, 3.6, 2.6, 3.1, .035, 0xf0cf3e, 1); fx(p, 0xc9b6e0, 5.8, 7.5, 2.5, 4.6, .03, .04, t='tb')
def furgao(p): # furgão branco parado na terra
    L = p.L; P = [(0, .4), (L, .4), (L, 1.15), (L - .75, 1.3), (L - 1.45, 2.1), (.1, 2.15), (0, 1.9)]; F = orelhas(P); p.mat('liso', 0xdcdcd8); W = 1.8
    p._p([(x, y, 0) for x, y in P], [(0, 0, 1)] * 7, P, F); p._p([(x, y, -W) for x, y in P], [(0, 0, -1)] * 7, P, [(a, c, b) for a, b, c in F]); [p.quad((*P[i], 0), (*P[i], -W), (*P[(i + 1) % 7], -W), (*P[(i + 1) % 7], 0)) for i in range(7)]
    p.mat('tijovidro', 0x20282c); vi = [(L - 2.4, 1.3), (L - .95, 1.3), (L - 1.5, 1.95), (L - 2.4, 1.95)]; poli(p, vi, .01); p._p([(x, y, -W - .01) for x, y in vi], [(0, 0, -1)] * 4, vi, [(0, 2, 1), (0, 3, 2)]); a, b = (L - .8, 1.36), (L - 1.4, 2.04); p.quad((a[0] + .02, a[1], -.12), (a[0] + .02, a[1], -W + .12), (b[0] + .02, b[1], -W + .12), (b[0] + .02, b[1], -.12))
    for x in (.8, L - .85):
        for z, s in ((.02, 1), (-W - .02, -1)): p.mat('borracha', 0x18191a); p.tubo([(x, .33, z - .22 * s), (x, .33, z)], .33, 12, 0, 1); p.mat('zinco', 0x9a9da0); p.tubo([(x, .33, z), (x, .33, z + .012 * s)], .18, 10, 0, 1)
    p.mat('liso', 0x2b2d2f); p.cx(L, L + .06, .4, .62, -W + .05, -.05); solido(p, 0, L, -W, 0, -1, 2.1)
def fuscavelho(p): # Fusca vermelho velho encostado ao lado do barracão
    vm = 0x8e2f28; t_ = np.linspace(0, math.pi, 11)
    def casco(E, y0, c, mt='liso', k=.55): # anéis (x, meia largura, altura) de ponta a ponta
        A = [[(x, y0 + h * max(0, math.sin(a)) ** k, w * np.sign(math.cos(a)) * abs(math.cos(a)) ** k) for a in t_] for x, w, h in E]; p.mat(mt, c); p.fita(np.array(A), [e[0] for e in E], np.arange(11) * .2)
    with p.em(mv(2.05, 0, -.8)):
        casco([(-2.0, .3, .08), (-1.85, .55, .3), (-1.4, .72, .52), (-.7, .78, .6), (.6, .78, .6), (1.2, .7, .52), (1.7, .55, .38), (1.95, .3, .1)], .3, vm); casco([(-1.45, .4, .05), (-1.0, .58, .38), (-.5, .62, .52), (.25, .62, .54), (.55, .6, .4), (.85, .52, .05)], .86, 0x20282c, 'tijovidro'); casco([(-1.3, .4, .05), (-.95, .5, .2), (-.45, .54, .27), (.2, .54, .27), (.42, .48, .05)], 1.17, vm)
        p.mat('liso', vm); [p.cx(x - .03, x + .03, .85, 1.3, s * .6 - .02, s * .6 + .02, 0, '') for x in (-.75, .1) for s in (-1, 1)]
        for x in (-1.2, 1.2):
            for s in (-1, 1): p.mat('liso', vm); p.tubo([(x - .48, .34, s * .66), (x - .3, .6, s * .66), (x, .7, s * .66), (x + .3, .6, s * .66), (x + .48, .34, s * .66)], .13, 7, 0, 1); p.mat('borracha', 0x18191a); p.tubo([(x, .3, s * .56), (x, .3, s * .76)], .3, 12, 0, 1); p.mat('zinco', 0xa8a9a8); p.tubo([(x, .3, s * .76), (x, .3, s * .775)], .15, 10, 0, 1)
        p.mat('zinco', 0xa8a9a8); [p.cx(x - .04, x + .04, .36, .46, -.62, .62) for x in (-2.02, 1.98)]
    solido(p, 0, 4.1, -1.6, 0, -1, 1.4)
def entulho(p): # monte de terra e caliça
    g = np.random.default_rng(8); n = 13; R = np.array([[0.02, .5, 1.05, 1.6][k] * g.uniform(.82, 1.15, n) for k in range(4)]); R[:, -1] = R[:, 0]; a = np.linspace(0, 2 * math.pi, n); h = [1.05, .85, .4, -.05]; A = np.array([[(1.7 + 1.25 * R[k, i] * math.cos(a[i]), h[k] + (float(g.uniform(-.09, .09)) if 0 < k < 3 and 0 < i < n - 1 else 0), -1.5 + R[k, i] * math.sin(a[i])) for k in range(4)] for i in range(n)]); A[:, 0] = [1.7, 1.05, -1.5]
    p.mat('concreto', 0xa08c74); p.fita(A, a, np.arange(4) * .6, inv=0 if np.cross(A[1, 1] - A[0, 1], A[0, 2] - A[0, 1])[1] > 0 else 1)
    for i in range(16):
        r, b = float(g.uniform(.5, 1.9)), float(g.uniform(0, 6.28)); y = max(.02, .98 - r * .52); 
        with p.em(mv(1.7 + 1.2 * r * math.cos(b), y, -1.5 + r * math.sin(b), b * 3)): s = float(g.uniform(.09, .2)); fx(p, [0xb5694a, 0xb9b4aa, 0x9a9488][i % 3], -s, s, -.05, s, -s * .6, s * .6, 'concreto', 'b')
    solido(p, .5, 2.9, -2.5, -.5, -1, .8)
def terrao2(p): # do outro lado da transversal: terra com capim seco e entulho; de s 112 em diante, capim, com três palmeiras-reais, um arbusto e a gaiola de lixo
    L, D = p.L, p.D; m = 31.2; tapete(p, 0, m, -D, -1.6, 'concreto', 0x968770, .07, 2.6, 3); tapete(p, 3, m, -1.7, .1, 'concreto', 0x978973, .2, 3, 3); tapete(p, m, L, -D, -1.6, 'grama', 0xf2d8a8, .07, 2.6, 3); tapete(p, m, L, -1.7, .1, 'grama', 0xf2d8a8, .2, 3, 3); tapete(p, 0, 15, -50, -D, 'concreto', 0x968770, .07, 2.6, 3)
    for a, b, c_, d_ in ((.5, 3.2, -46, -4), (15, m + 1, -9.6, -4.4), (3.2, 12, -6.4, -3.4), (18, m + 1.5, -24, -15), (6, 14, -27, -20), (m - 2.4, m + 1.6, -32, -2.4)): capim(p, a, b, c_, d_, int(a) + 7, .35 if a < 1 else .9)
    r = np.random.default_rng(9)
    for i in range(34): planta(p, 'tufo', float(r.uniform(5, L - 2)), -float(r.uniform(3, 12)), round(float(r.uniform(.8, 1.5)), 2))
    for i in range(12): planta(p, 'tufo', float(r.uniform(.4, 3)), -float(r.uniform(4, D - 2)), 1.0)
    for x, z, s in ((45.2, -5.2, 1.25), (61.2, -5.6, 1.35), (65.0, -4.8, 1.2)): planta(p, 'palm', x, z, s, 1)
    planta(p, 'mata2', 40.6, -5.0, .5, 1); g = 0x4a4540; x0 = 46.2 # gaiola de lixo de ferro
    with p.em(mv(x0, 0, -1.2)): p.mat('zinco', g); [p.cx(x - .025, x + .025, 0, 1.5, z - .025, z + .025, 0, 'b') for x in (0, 1.4) for z in (0, -.7)]; [p.cx(0, 1.4, y - .015, y + .015, z - .015, z + .015) for y in (.7, 1.1, 1.5) for z in (0, -.7)]; [p.cx(x - .015, x + .015, y - .015, y + .015, -.7, 0) for y in (.7, 1.1, 1.5) for x in (0, 1.4)]; [p.cx(x - .008, x + .008, .7, 1.5, z - .008, z + .008, 0, 'cb') for x in np.arange(.14, 1.35, .14) for z in (0, -.7)]; p.mat('zinco', 0x3a3632); p.quad((0, .72, 0), (1.4, .72, 0), (1.4, .72, -.7), (0, .72, -.7)); solido(p, 0, 1.4, -.7, 0, -1, 1.5)
def bau(p): # baú escuro com cabine clara, parado no terreno
    L = p.L; p.mat('alu', 0x4a4650); p.cx(0, L, .95, 3.35, -2.4, 0, .02, ''); p.mat('alu', 0x3b3842); [p.cx(x, x + .06, 1, 3.3, 0, .03, 0, 'tbc') for x in np.arange(.9, L, 1.0)]; p.mat('liso', 0x2a2b2d); p.cx(-2.0, L - .2, .62, .95, -1.75, -.65)
    p.mat('liso', 0xdcdcd8); p.cx(-2.2, -.25, .7, 2.5, -2.3, -.1, .08, ''); p.mat('tijovidro', 0x20282c); p.cx(-2.215, -1.4, 1.65, 2.3, -2.15, -.3, 0, ''); p.cx(-1.5, -.7, 1.65, 2.25, -2.31, -.09, 0, '')
    for x in (-1.3, L - 1.6, L - 2.7):
        for z in (-.12, -2.02): p.mat('borracha', 0x18191a); p.tubo([(x, .48, z - .26), (x, .48, z)], .48, 14, 0, 1); p.mat('zinco', 0x9a9da0); p.disco(x, .48, z + .008, .2, 10)
    solido(p, -2.2, L, -2.4, 0, -1, 3.3)
def barracao(p): # barracão de alvenaria de topo manchado, sem janela na frente; duas janelinhas e porta na lateral direita
    L, D = p.L, p.D; c = 0xc9c5bb; corpo(p, 0, L, -D, 0, 4.0, c, [], [J(2.2, 2.1, .8, .6, n=2, cq=0x6b6258), J(5.4, 2.1, .8, .6, n=2, cq=0x6b6258), P_(9.0, .95, 2.1, pc=0x6a5a4a)], [], [], suj=.7); platibanda(p, 0, L, -D, 0, 3.7, .3, c, fora=0, rufo=0x4a4744)
    g = np.random.default_rng(3); p.mat('casca', 0x5d5a55); xs = np.linspace(0, L, 25); P = [(x, y, .012) for x in xs for y in (4.0 - float(g.uniform(.1, .5)), 4.0)]; p._p(P, [(0, 0, 1)] * len(P), [(x, y) for x, y, _ in P], [q for i in range(24) for q in ((2 * i, 2 * i + 2, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 1))]); solido(p, 0, L, -D, 0, -1, 4)
def murotijolo(p): mureta(p, 0, p.L, 1.7, 0xb5694a, 'tijolo'); solido(p, 0, p.L, -.2, 0, -1, 1.7)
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
_xl, _zl, _xr, _zr, _D = 112.8, -132.9, 127.7, -119.5, 15.6 # o quadro de cartorio() em centro.js: a face de trás dele é a lateral do estacionamento
_a, _b = (_xr - _xl) / math.hypot(_xr - _xl, _zr - _zl), (_zr - _zl) / math.hypot(_xr - _xl, _zr - _zl); _f = lambda x, z: [round(x + _b * (_D + .3), 3), round(z - _a * (_D + .3), 3)]
OBRAS.append(dict(nome='lateral verde', a=_f(_xr, _zr), b=_f(_xl, _zl), L=math.hypot(_xr - _xl, _zr - _zl), D=.3, fn=lateralverde))
livre('outdoor', (46, 33), (54, 33), .3, outdoor, cola=1); livre('bau', (39.6, 20.5), (43.0, 27.7), 2.4, bau, cola=1); livre('furgao', (56.5, 24.0), (61.1, 25.2), 1.8, furgao, cola=1)
livre('entulho', (90.5, 14), (93.9, 14), 3, entulho, cola=1); livre('fusca', (107.6, 26.5), (111.7, 26.5), 1.6, fuscavelho, cola=1); livre('barracao', (112.4, 27.6), (122.8, 18.8), 18, barracao); livre('muro tijolo', (131.2, 28.2), (144, 28.2), .2, murotijolo, cola=1)
