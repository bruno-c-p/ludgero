# Rua Germano Niehues entre a Trombock e a XV de Novembro, pela ficha niehues.json e pelo Street View de junho de 2025 (12 vistas em 8 pontos).
# Lado 'e' = noroeste. s em metros a partir da Trombock; o = distância da reta A-B. O eixo da pista fica em o 2,2 no começo e 0,2 no fim.
# A oficina da esquina (e1) é antiga; o pátio da esquina, a casa de tábua e o bloco de cimento (e4 a e6) estão em q_junhosul.py; a esquina da XV (e8), em q_quinzel.py.
from leve import *
A_, B_ = np.array([202., 80.]), np.array([313., -50.]); R = Rua(A_, B_); P = R.poe
TIRA = [[210.0, 30.0], [226.8, 31.9], [247.7, 53.4], [266.8, 26.4], [292.9, -4.2], [317.6, -25.2], [278.3, -36.8]]
eixo = lambda s: 2.25 - .0085 * max(0, s - 18) if s < 95 else 1.6 - 1.4 * (s - 95) / 76 # centro da pista no jogo
def obl(nome, l, r, D, fn, **k): # obra enviesada: canto esquerdo e direito de quem olha, em (s, o)
    q = lambda t: [round(float(v), 3) for v in A_ + R.d * t[0] + R.n * t[1]]; R.obras.append(dict(nome=nome, a=q(l), b=q(r), L=math.dist(l, r), D=D, fn=fn, **k))
_l = lados
def lados(l): return _l([dict(cq=0xd4d6d6, n=2) | v for v in l])
def pedras(p, x0, x1, y0, y1, z, sem=3, n=.49, c=(0xa3846a, 0xb09478, 0x8f735c, 0xa88b70, 0x9b7c62, 0x86705c)): # pedra irregular com junta funda (de q_tromb.py)
    r = np.random.default_rng(sem); p.mat('concreto', 0x7a6350); p.quad((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)); nx, ny = max(2, round((x1 - x0) / n)), max(2, round((y1 - y0) / (n * .8))); g = np.zeros((nx + 1, ny + 1, 2))
    for i in range(nx + 1):
        for j in range(ny + 1): g[i, j] = (x0 + (x1 - x0) * i / nx + (r.uniform(-.14, .14) if 0 < i < nx else 0), y0 + (y1 - y0) * j / ny + (r.uniform(-.09, .09) if 0 < j < ny else 0))
    for i in range(nx):
        for j in range(ny):
            q = np.array([g[i, j], g[i + 1, j], g[i + 1, j + 1], g[i, j + 1]]); m = q.mean(0); a = m + (q - m) * .985; b = m + (q - m) * .86; d = z + float(r.uniform(.025, .05)); p.mat('pedra' if r.random() < .4 else 'granito', c[int(r.integers(0, len(c)))], float(r.integers(0, 90))); p.quad(*((u, v, d) for u, v in b)); [p.quad((*a[k], z + .004), (*a[(k + 1) % 4], z + .004), (*b[(k + 1) % 4], d), (*b[k], d)) for k in range(4)]
def zinco(p, x0, x1, h, c=0xb9bdbf, z=0, topo=0x4a4a48): # folhas onduladas em pé, ripa escura em cima
    n = max(1, round((x1 - x0) / 1.1)); w = (x1 - x0) / n
    def f(k):
        def g(): p.mat('alu', k); q = [(i * w / 6 + a, b) for i in range(6) for a, b in ((0, 0), (.04, .025), (w / 12, .025), (w / 12 + .04, 0))] + [(w, 0)]; p.fita(np.array([[(x, y, z_) for y in (-.3, h)] for x, z_ in q]), [x for x, _ in q], [0, h + .3], lisoi=0); p.quad((w, -.3, -.01), (0, -.3, -.01), (0, h, -.01), (w, h, -.01))
        return g
    for i in range(n): k = [c, c - 0x0c0c0c, c + 0x060606][i * 5 % 7 % 3]; p.peca(('zin', round(w, 3), h, k), x0 + i * w, 0, z, f(k))
    for i in range(n): p.mat('madeira', topo); p.cx(x0 + i * w, x0 + (i + 1) * w, h - .08, h + .03, z - .06, z + .04, 0, 'ed'); p.cx(x0 + i * w, x0 + (i + 1) * w, .5, .58, z - .09, z - .02, 0, 'edf')
    solido(p, x0, x1, z - .15, z + .05, -1, h)
def mudas(p, L_, solta=1): [planta(p, t, x, z, s, solta) for t, x, z, s in L_]
def espalha(p, x0, x1, z0, z1, n, sd, tipos, e=(.7, 1.3)):
    r = np.random.default_rng(sd)
    for _ in range(n): planta(p, tipos[int(r.integers(len(tipos)))], float(r.uniform(x0, x1)), float(r.uniform(z0, z1)), round(float(r.uniform(*e)), 2))
def hastes(p, x0, x1, z0, z1, n, sd=2): # hastes secas do terreno: talo fino com folhas murchas, três variações
    r = np.random.default_rng(sd)
    def f(v):
        def g():
            q = np.random.default_rng(40 + v)
            for _ in range(7):
                x, z, h, a = float(q.uniform(-.5, .5)), float(q.uniform(-.5, .5)), float(q.uniform(1.2, 2.1)), float(q.uniform(-.12, .12)); p.mat('madeira', [0xf4e2bd, 0xe6d2a8, 0xfbeed2][int(q.integers(3))])
                for ux, uz in ((.012, 0), (0, .012)): p.quad((x - ux, -.1, z - uz), (x + ux, -.1, z + uz), (x + ux * .6 + a, h, z + uz * .6), (x - ux * .6 + a, h, z - uz * .6)); p.quad((x + ux, -.1, z + uz), (x - ux, -.1, z - uz), (x - ux * .6 + a, h, z - uz * .6), (x + ux * .6 + a, h, z + uz * .6))
                for _ in range(4): y = float(q.uniform(.4, 1)) * h; b = float(q.uniform(0, 6.28)); c, s = .13 * math.cos(b), .13 * math.sin(b); k = a * y / h; p._p([(x + k, y, z), (x + k + c, y - .09, z + s), (x + k + c * .9, y - .135, z + s * .9)] * 2, [(0, .5, 1)] * 3 + [(0, .5, -1)] * 3, [(0, 0), (.1, 0), (.1, .1)] * 2, [(0, 1, 2), (3, 5, 4)])
        return g
    for i in range(n): p.peca(('has', i % 3), float(r.uniform(x0, x1)), 0, float(r.uniform(z0, z1)), f(i % 3), mv(0, 0, 0, float(r.uniform(0, 6.2))))
# ---------- lado sudeste ----------
def baldio(p): # vista s 36: terreno de capim alto e hastes secas, mureta baixa de cimento e gradil fino claro
    L = p.L; mureta(p, 0, L, .28, 0x8f897d, 'concreto', e=.16, capa=0x9a9488); grade_(p, 0, L, .34, 1.02, 0xc4c3bc, -.08, .17, 'v', 2.55, .009)
    for i in range(9): p.mat('liso', 0xd2d0c8); p.cx(i * (L - .1) / 8, i * (L - .1) / 8 + .1, .2, 1.06, -.12, -.03, 0, 'b')
    solido(p, 0, L, -.2, 0, -1, 1.05); tapete(p, 0, L, -20, -.2, 'grama', 0xc9bd86, .04, 4); hastes(p, .5, L - .5, -9, -.7, 40); hastes(p, .5, L - 5, -19, -9, 22, 5); espalha(p, .4, L - .4, -7, -.4, 44, 6, ('touceira', 'tufo', 'touceira'), (.9, 1.7)); espalha(p, .4, L - .4, -18, -7, 34, 7, ('touceira', 'tufo'), (1.2, 2.0))
    mudas(p, (('palm', 14.6, -13, .74), ('palm', 16.4, -16.6, .66), ('jeriva', 11.4, -18.6, .7), ('tuia', L - 2.6, -4.6, 1.25), ('arb', 9.2, -11, 1.3), ('arb', 10.4, -11.8, 1.5), ('rua', 1.6, -19, 1.05), ('azaleia', L - 1.4, -1.4, 1.2)))
def lateral(p): # o mesmo gradil virando para a Trombock
    L = p.L; mureta(p, 0, L, .28, 0x8f897d, 'concreto', e=.16, capa=0x9a9488); grade_(p, 0, L, .34, 1.02, 0xc4c3bc, -.08, .17, 'v', 2.55, .009); solido(p, 0, L, -.2, 0, -1, 1.05)
BG, RB = 0xcfc4ab, 0xe4e1d8 # muro bege das ripas brancas
def pano(p, x0, x1): # vista s 56: ripas brancas em pé entre base e viga bege, pingadeira de cerâmica clara
    n = max(1, round((x1 - x0) / 2.3)); w = (x1 - x0) / n; m = max(2, round((w - .24) / .165))
    def f():
        p.mat('reboco', BG, 11, 9, 9); p.cx(0, .24, -.5, 1.72, -.2, .03, 0, 'bc'); p.cx(.24, w, -.5, .3, -.16, 0, 0, 'bed'); p.cx(.24, w, 1.54, 1.72, -.17, .0, 0, 'ced'); p.mat('ladrilho', 0xd9d0bf); p.cx(0, w, 1.72, 1.79, -.24, .08, 0, 'ed'); p.mat('liso', RB); e = (w - .24) / m; [p.cx(.24 + e * (i + .5) - .032, .24 + e * (i + .5) + .032, .3, 1.54, -.11, -.05, 0, 'bc') for i in range(m)]
    for i in range(n): p.peca(('rip', round(w, 3)), x0 + i * w, 0, 0, f)
    p.mat('reboco', BG, 11, 9, 9); p.cx(x1 - .02, x1 + .24, -.5, 1.72, -.2, .03, 0, 'b'); solido(p, x0, x1 + .24, -.22, .05, -1, 1.75)
def murodasripas(p): # muro inteiro, do prédio branco ao terreno vazio; portão de correr aberto e dois pilares de medidor
    L = p.L; X = lambda s: 71.9 - s; pano(p, 0, X(53.7)); pano(p, X(48.2), X(41.9)); pano(p, X(40.4), L - .24)
    for a, b, h in ((X(50.2), X(48.2) - .02, 2.0), (X(41.9) + .24, X(40.4), 2.25)): # nichos dos medidores
        p.mat('reboco', BG, 11, 9, 9); p.cx(a, b, -.5, h, -.32, .05, 0, 'b'); p.mat('ladrilho', 0xd9d0bf); p.cx(a - .06, b + .06, h, h + .07, -.38, .11); m = (a + b) / 2; p.mat('borracha', 0x2c2f2e); p.cx(m - .5, m + .5, .75, h - .2, .05, .06, 0, 't'); p.mat('alu', 0x5f6764)
        for i in range(2):
            for j in range(3): p.cx(m - .36 + i * .38, m - .04 + i * .38, .82 + j * .38, 1.14 + j * .38, .06, .1, 0, 't')
        solido(p, a, b, -.34, .06, -1, h)
    a, b = X(53.7) - 3.3, X(53.7) + .1; p.mat('liso', RB); [p.cx(a, b, y, y + .06, -.38, -.3, 0, '') for y in (.1, 1.5)]; [p.cx(x, x + .05, .16, 1.5, -.36, -.32, 0, 'bc') for x in np.arange(a, b, .16)] # folha corrida para trás do muro
    tapete(p, 0, L, -9.6, -.22, 'grama', 0xb9b58c, .04, 3); tapete(p, X(53.6), X(50.3), -9.8, .0, 'ladrilho', 0xb4aa98, .07, 2.5); tapete(p, X(53.6), X(44.6), -10.6, -7, 'ladrilho', 0xb4aa98, .065, 2.5)
    mudas(p, (('mata2', X(60.4), -6.6, .98), ('mata2', X(65.4), -6.2, .95), ('mata2', X(69.4), -7.4, .9), ('mata2', X(63), -11, 1.0), ('ligustro', X(58.2), -4.6, 1.5), ('ligustro', X(62.8), -3.6, 1.35), ('ligustro', X(67.4), -3.6, 1.45), ('ligustro', X(70.2), -3.9, 1.3), ('ligustro', X(57), -9, 1.3), ('jeriva', X(70.6), -10.6, 1.3), ('jeriva', X(67), -13, 1.28)))
    for i in range(12): planta(p, ('arb', 'arb', 'ligustro')[i % 3], X(57.4 + i * 1.18), -1.9 - .8 * (i % 2), (1.45, 1.7, .62)[i % 3])
    espalha(p, .6, X(55.4), -3.6, -.6, 20, 3, ('azaleia', 'samambaia', 'arb', 'touceira', 'arb'), (.7, 1.15)); espalha(p, X(49.4), L - .6, -2.2, -.6, 9, 4, ('buxinho', 'samambaia', 'tufo', 'hortensia'), (.7, 1.1))
def casadasripas(p): # casa bege baixa: varanda reta à esquerda, corpo saliente com água própria à direita, telha marrom
    L, D = p.L, p.D; c = 0xcdbf9f; t = 0x8c6a5a; x = 6.4
    corpo(p, 0, x, -D, -2.1, 2.85, c, [J(1.6, 1.0, 1.2, 1.1, n=2, cq=0x4a3a30), P_(4.0, .95, pc=0x5c4030)], (), [J(2.5, 1, 1.3, 1.1, n=2, cq=0xd4d2ca)], lados([J(2, 1, 1.4, 1.1, n=2), J(4.2, 1.3, .8, .7, n=1)]))
    corpo(p, x, L, -D, 0, 2.85, c, [J(1.7, .95, 1.9, 1.2, n=2, cq=0x3f332b)], lados([J(2, 1, 1.4, 1.1, n=2, cq=0xd4d2ca), J(6.2, 1, 1.4, 1.1, n=2, cq=0xd4d2ca)]), (), ())
    quatro_aguas(p, 0, L, -D, -1.6, 2.9, 1.75, .55, t); p.mat('reboco', 0xd9d2c0); p.cx(-.3, x, 2.55, 2.78, -2.1, .5); telha(p, (x - .4, 2.62, .75), (L + .5, 2.62, .75), (L + .1, 3.2, -1.3), (x, 3.2, -1.3), t); p.mat('madeira', 0xe0dace); p.cx(x - .4, L + .5, 2.46, 2.6, .6, .74); p.mat('reboco', c, 9); p.quad((L + .02, 2.6, 0), (L + .02, 2.6, -1.3), (L + .02, 3.15, -1.3), (L + .02, 2.75, 0))
    for a in (.1, 3.1, 5.9): p.mat('reboco', 0xd9cfb8); p.cx(a, a + .24, -.6, 2.55, .1, .34, 0, 'b')
    p.mat('ladrilho', 0xa98872); p.cx(-.2, L + .2, -1, .06, -D, .55, 0, 'b'); solido(p, 0, L, -D, -2.1, -1, 3); solido(p, x, L, -2.2, 0, -1, 3); [solido(p, a, a + .24, .1, .34, -1, 2.6) for a in (.1, 3.1, 5.9)]
    def prato(): # antena parabólica de tela no telhado
        a = np.linspace(0, 2 * math.pi, 15); p.mat('alu', 0xc9c8c2); [p.fita(np.array([[(r * math.cos(b), r * math.sin(b), .5 * r * r) for r in (.01, .4, .75)] for b in a]), a, [0, .4, .75], inv=i) for i in (0, 1)]; p.mat('liso', 0x5a5c5e); p.cx(-.03, .03, -1.3, 0, -.08, -.02, 0, 'b'); p.cx(-.015, .015, -.015, .015, 0, .55, 0, 't')
    for a, y, z, r in ((2.2, 4.5, -3.2, .5), (4.6, 4.7, -4.4, -.4)): p.peca(('prato',), a, y, z, prato, mv(0, 0, 0, r))
def pilates(p): # prédio branco da esquina: loja verde-clara, loja de vidro escuro, marquise de concreto; em cima corpo quase cego com duas janelas de veneziana
    L, D = p.L, p.D; b = BR; H = 7.8; h1 = 3.75; vd, pt = 0xa3c07a, 0x15181a; J2 = lambda x, y, w, h, n: J(x, y, w, h, n=n, cq=0x3a3e42, fino=1)
    def loja(x, w, n): return dict(t='h', x=x, y=.06, w=w, h=3.3, d=.22)
    corpo(p, 0, L, -D, 0, h1, b, [loja(.4, 5.7, 3), loja(6.45, 5.0, 4)], [J2(1.6, 2.5, 2.1, .55, 3), P_(6.4, 1.0, 2.2, pc=0x2c2e30)], [J2(3, 2.3, 1.6, .5, 2), J2(8.4, 2.3, 1.6, .5, 2)], (), suj=.4)
    z = -.2; p.mat('liso', vd, 3); p.quad((.4, .06, z), (6.1, .06, z), (6.1, 3.36, z), (.4, 3.36, z)); p.mat('liso', 0xc3d8a0); [p.cx(a, a + .9, y, y + .5, z, z + .01, 0, 't') for a, y in ((.9, .5), (2.3, 1.2), (3.6, .35), (4.8, 1.5))]
    vitrine_(p, dict(n=3, pf=1, cq=PR, ramo=3), 6.45, .06, -.22, 3.7, 2.35); vitrine_(p, dict(n=3, cq=PR, ramo=3), 6.45, 2.5, -.22, 5.0, .86); p.mat('liso', pt); p.quad((10.15, .06, z), (11.45, .06, z), (11.45, 2.41, z), (10.15, 2.41, z)); p.quad((6.45, 2.55, z + .03), (11.45, 2.55, z + .03), (11.45, 3.3, z + .03), (6.45, 3.3, z + .03))
    p.mat('alu', 0xe6e6e2); [p.cx(*q, z, z + .07, 0, 't') for q in ((.4, 6.1, 2.38, 2.48), (2.25, 2.31, .06, 3.36), (4.15, 4.21, .06, 3.36), (6.45, 11.45, 2.4, 2.5), (8.1, 8.16, 2.5, 3.36), (9.8, 9.86, 2.5, 3.36), (10.12, 10.18, .06, 2.4))]
    g = 0x1f9c78; o = 0x7a6430; texto(p, 'STUDIO DE PILATES', 3.25, 2.95, .2, z + .02, 0x3f4a34, larg=3.3); texto(p, 'MORGANA ALBERTON', 3.25, 2.62, .17, z + .02, o, larg=3.0); texto(p, 'VHC', 10.8, 1.72, .34, z, g, larg=.85); texto(p, 'NUTRIÇÃO ANIMAL', 10.8, 1.5, .1, z, g, larg=1.0); texto(p, 'MEDICAMENTOS', 10.8, .9, .1, z, 0xd8d8d4, larg=.95); texto(p, 'NUTRIÇÃO ANIMAL', 7.3, 2.84, .15, z + .03, g, larg=1.35); texto(p, 'VHC', 8.98, 2.8, .24, z + .03, g, larg=.7); texto(p, 'MEDICAMENTOS', 10.65, 2.84, .15, z + .03, g, larg=1.35)
    V = 0xd9d8d3; p.mat('reboco', b); p.cx(-1.1, L + .9, h1, h1 + .3, 0, 1.1); p.cx(-1.1, 0, h1, h1 + .3, -D, 0); p.cx(L, L + .9, h1, h1 + .3, -4.2, 0); p.mat('zinco', 0x4c5052); p.cx(-1.13, L + .93, h1 + .3, h1 + .35, 0, 1.13); p.cx(-1.13, 0, h1 + .3, h1 + .35, -D, 0); [fx(p, b, x, x + .3, h1 - .28, h1, -.05, .95, mt='reboco', t='c') for x in (.05, 6.1, L - .75)]
    with p.em(mv(0, 0, 0)):
        S = dict(t='o', y=4.45, h=2.5, d=1.3, fc=0xd6d4ce, piso=0xb9b2a6)
        parede(p, 0, L, h1 + .3, H, b, [dict(t='l', x=5.0, y=5.15, w=1.3, h=1.05, cq=V, d=.06), dict(t='l', x=7.9, y=5.15, w=.72, h=1.05, cq=V, d=.06), J(8.62, 5.15, .72, 1.05, n=1, cq=V, d=.1, ps=0)], base=0, suj=.4)
        with p.lado('d'): parede(p, 0, D, h1 + .3, H, b, [J2(.7, 5.3, .75, .75, 1), S | dict(x=2.0, w=3.0, vs=[J(2.5, 4.5, 1.9, 2.1, n=2, cq=PR, ps=0, fino=1)])], base=0, suj=.4); gv(p, 2.0, 5.0, 4.45)
        with p.lado('e'): parede(p, 0, D, h1 + .3, H, b, [J2(.9, 5.2, 1.1, 1.0, 2), S | dict(x=2.9, w=3.0, vs=[J(3.4, 4.5, 1.9, 2.1, n=2, cq=PR, ps=0, fino=1)]), S | dict(x=7.2, w=3.2, vs=[J(7.7, 4.5, 1.9, 2.1, n=2, cq=PR, ps=0, fino=1)]), J2(12.6, 5.2, 1.1, 1.0, 2)], base=0, suj=.4); [gv(p, a, c, 4.45) for a, c in ((2.9, 5.9), (7.2, 10.4))]
        with p.lado('f'): parede(p, 0, L, h1 + .3, H, b, [J2(2, 5.2, 1.2, 1.0, 2), J2(8, 5.2, 1.2, 1.0, 2)], base=0, suj=.4)
    p.mat('reboco', b); p.cx(L - .55, L, h1 + .3, H + .25, 0, .3, 0, 't'); laje(p, 0, L, -D, 0, H - .3); platibanda(p, 0, L, -D, 0, H - .35, .4, b, rufo=0x4c5052, fora=0); split(p, 6.9, 6.45, 0); split(p, 7.5, 5.85, 0)
    corpo(p, L - .02, L + 2.5, -D, -6.2, 6.6, b, [P_(.35, 1.0, 2.3, pc=0x26282a)], [J2(3, 4.6, 1.4, 1.0, 2)], (), (), suj=.4); laje(p, L - .02, L + 2.5, -D, -6.2, 6.6); p.mat('zinco', 0x4c5052); p.cx(L - .02, L + 2.54, 6.6, 6.66, -D, -6.14)
    solido(p, 0, L, -D, 0, -1, H); solido(p, L, L + 2.5, -D, -6.2, -1, 6.6)
def gv(p, x0, x1, y): # guarda-corpo de vidro fumê com corrimão
    p.mat('tijovidro', 0x5f7470); p.cx(x0, x1, y + .08, y + .98, -.05, -.035); p.mat('alu', 0xb9bdbf); p.cx(x0, x1, y + .98, y + 1.03, -.07, -.015); [p.cx(x - .02, x + .02, y, y + .98, -.065, -.02, 0, 'bc') for x in np.linspace(x0 + .04, x1 - .04, 4)]
def passagem(p): # entrada lateral de piso escuro e mureta branca com os medidores
    L = p.L; tapete(p, 0, L, -6, .0, 'ladrilho', 0x6f6963, .05, 2); fx(p, BR, L - .95, L - .02, -.5, 2.05, -.35, 0, mt='reboco', t='b'); p.mat('alu', 0xb4b8b6); [p.cx(L - .82 + i * .36, L - .54 + i * .36, 1.0, 1.4, 0, .05, 0, 't') for i in range(2)]; p.mat('zinco', 0x4c5052); p.cx(L - 1, L, 2.05, 2.1, -.4, .05); solido(p, L - .95, L, -.35, 0, -1, 2.05); fx(p, 0x5a544e, L - .2, L, -.5, 1.5, -6, -.35, mt='pedra', t='b'); solido(p, L - .2, L, -6, -.35, -1, 1.5)
def esquina(p): # casa bege nova: bloco alto de uma água com garagem e sacada; corpo térreo de empena com varanda
    L, D = p.L, p.D; c = 0xd2c19c; x = 5.2; H = 6.3; br = 0xe3dfd4; t = 0x86756a
    corpo(p, 0, x, -D, 0, 3.0, c, [dict(t='r', x=.7, y=.02, w=3.7, h=2.6, pc=0xe2e2de)], (), (), lados([J(2, 1, 1.2, 1, n=2)]))
    parede(p, 0, x, 3.0, H - .9, c, [dict(t='o', x=.45, y=3.2, w=4.3, h=2.1, d=1.3, fc=0xd8c078, piso=0xb9a88c, vs=[J(1.4, 3.24, 2.4, 1.95, n=2, cq=0x3a4246, ps=0)])], base=0)
    with p.lado('e', 0, x): parede(p, 0, D, 3.0, H - .9, 0x9c9a94, mat='casca', base=0)
    with p.lado('d', 0, x): parede(p, 0, D, 3.0, H - .9, c, [J(3, 4, 1.2, 1.0, n=2)], base=0)
    with p.lado('f', 0, x): parede(p, 0, x, 3.0, H - .9, c, [J(2, 4, 1.2, 1.0, n=2)], base=0)
    with p.lado('e', 0, x, z1=.02): p.mat('casca', 0x9c9a94); p.quad((0, -1, .02), (D, -1, .02), (D, 3, .02), (0, 3, .02))
    y0, y1 = H - .9, H + .35; p.mat('reboco', c, 5); [p._p([(0, y0, z), (x, y0, z), (0, y1, z)], [(0, 0, s)] * 3, [(0, y0), (x, y0), (0, y1)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for z, s in ((0, 1), (-D, -1))]; p.mat('casca', 0x9c9a94); p.quad((0, y0, -D), (0, y0, 0), (0, y1, 0), (0, y1, -D))
    telha(p, (x + .7, y0 - .1, .7), (x + .7, y0 - .1, -D - .3), (-.25, y1 + .1, -D - .3), (-.25, y1 + .1, .7), t); p.mat('madeira', br); k = (y1 - y0 + .2) / (x + .95); [p.quad((-.25, y1 - .12, z), (x + .7, y0 - .32, z), (x + .7, y0 - .1, z), (-.25, y1 + .1, z)) for z in (.71,)]; p.quad((x + .7, y0 - .11, -D - .3), (-.25, y1 + .09, -D - .3), (-.25, y1 + .09, .7), (x + .7, y0 - .11, .7)); p.mat('reboco', br); [p.cx(a, a + .32, -.5, y0 + (0 if a else .9), 0, .12, 0, 't') for a in (0, x - .32)]; p.cx(0, x, 2.85, 3.2, 0, .14, 0, 't')
    p.mat('tijovidro', 0x2c3436); p.cx(.45, 4.75, 3.25, 4.15, .0, .02); p.mat('alu', 0x2c2e30); p.cx(.4, 4.8, 4.15, 4.2, -.02, .05); fx(p, 0x33393c, .75, 4.35, 2.28, 2.55, -.12, -.1, mt='tijovidro')
    # corpo térreo
    corpo(p, x, L, -D, -1.2, 2.75, c, [J(1.1, 1.0, 1.7, 1.15, n=2, cq=0xe2e2de), dict(t='o', x=3.7, y=.05, w=2.6, h=2.3, d=1.6, fc=c, piso=0xa98872, vs=[J(4.0, .1, 1.7, 2.1, n=2, cq=0x5c4030, ps=0)])], lados([J(3, 1, 1.4, 1.1, n=2, cq=0xe2e2de)]), (), lados([J(3, 1, 1.4, 1.1, n=2)])); duas_aguas(p, x, L, -D, -1.2, 2.75, 1.25, .55, t, parede_=c, beira=br)
    p.mat('tijolo', 0xbf9478); p.cx(x, x + 3.6, -.5, .95, -1.2, -1.14, 0, 't'); p.cx(x + 6.3, L, -.5, .95, -1.2, -1.14, 0, 't'); solido(p, 0, x, -D, 0, -1, H); solido(p, x, L, -D, -1.2, -1, 3)
TJ = 0xc4ad8c
def murotijolo(p, x0, x1, z=0): mureta(p, x0, x1, 1.2, TJ, 'tijolo', e=.16, z=z, capa=0xcfc6b4); solido(p, x0, x1, z - .18, z + .02, -1, 1.2)
def frenteesquina(p): # pilar com as caixas, vão do portão de correr aberto, folha branca e muro de tijolinho claro
    L = p.L; X = lambda s: 114 - s; fx(p, 0xe0d8c4, 0, .95, -.5, 2.05, -.4, 0, mt='reboco', t='b'); p.mat('borracha', 0x3a3d3c); p.cx(.2, .75, .7, 1.8, 0, .01, 0, 't'); p.mat('alu', 0xa9adab); [p.cx(.27, .68, .75 + i * .35, 1.05 + i * .35, .01, .06, 0, 't') for i in range(3)]; solido(p, 0, .95, -.4, 0, -1, 2)
    murotijolo(p, X(108.2), L); a = X(108.2); fx(p, 0xe0d8c4, a - .02, a + .3, -.5, 1.5, -.25, .04, mt='reboco', t='b'); p.mat('liso', 0xe2e2de)
    [p.cx(a + .1, L - .3, y, y + .05, -.34, -.28) for y in (.12, 1.35)]; [p.cx(x, x + .03, .16, 1.35, -.325, -.295, 0, 'bc') for x in np.arange(a + .12, L - .3, .13)]
    tapete(p, .95, a, -8, 0, 'concreto', 0xb4aea2, .05, 2.5); tapete(p, a + .3, L, -7, -.35, 'concreto', 0xaaa396, .035, 2.5); planta(p, 'buxinho', a + 1.6, -.9, .8)
def ladoesquina(p): murotijolo(p, 0, p.L); planta(p, 'ligustro', 3.4, -1.5, .4, 1); planta(p, 'buxinho', 1.6, -.8, 1.0)
MD = 0xa39c7c
def tabuas(p): # casa de tábua em pé: empena para a rua, varanda corrida do lado esquerdo e na frente, tesoura branca no beiral
    L, D = p.L, p.D; y = .5; v = 2.3; w = 0xe2ded2; t = 0x74645a; tb = dict(mat='madeira')
    p.mat('concreto', 0xa39a8a); p.cx(-v - .1, L + .1, -1.6, y, -D, 1.9, 0, 'b')
    with p.em(mv(0, y, 0)):
        corpo(p, 0, L, -D, 0, 2.7, MD, [J(3.9, .9, 1.9, 1.2, n=2, cq=w, ps=0), dict(t='p', x=.7, y=.02, w=1.5, h=2.15, n=2, pc=0xe0e0da)], lados([J(3, .9, 1.4, 1.1, n=2, cq=w), J(8, .9, 1.4, 1.1, n=2, cq=w)]), [J(3, .9, 1.4, 1.1, n=2, cq=w, ps=0), P_(6.4, .9, pc=0x6b5442), J(9.0, .9, 1.4, 1.1, n=2, cq=w, ps=0)], lados([J(3, 1.2, 1.0, .9, n=2, cq=w)]), y0=0, **tb)
        p.mat('madeira', MD - 0x101010)
        for i in range(round(L / .3)): p.cx(i * .3, i * .3 + .04, 0, 2.7, 0, .012, 0, 'tbc') if not (.6 < i * .3 < 2.25 or 3.8 < i * .3 < 5.9) else 0
        duas_aguas(p, -v, L, -D, 1.9, 2.55, 1.75, .5, t, parede_=MD, beira=w); xm = (L - v) / 2; h = 1.75
        p.mat('madeira', w); [p.tubo(q, .05, 4) for q in ([(-v - .3, 2.36, 2.38), (xm, 4.22, 2.38), (L + .3, 2.36, 2.38)], [(-v + 1.2, 3.3, 2.36), (L - 1.2, 3.3, 2.36)], [(xm, 3.3, 2.36), (xm, 4.2, 2.36)], [(xm - 1.2, 3.3, 2.36), (xm, 4.0, 2.36), (xm + 1.2, 3.3, 2.36)])]
        for a, z in [(-v + .08, 1.8), (-.2, 1.8), (L * .55, 1.8), (L - .1, 1.8)] + [(-v + .08, k) for k in (-1.4, -4.6, -7.8, -D + .1)]: p.mat('madeira', w); p.cx(a - .06, a + .06, 0, 2.55, z - .06, z + .06, 0, 'bc'); solido(p, a - .08, a + .08, z - .08, z + .08, -1, 3)
        p.cx(-v, L, 2.42, 2.55, 1.72, 1.86); p.cx(-v, -v + .14, 2.42, 2.55, -D, 1.8); grade_(p, 0, L, .08, .8, w, 1.8, .16, 'v', 2.2)
    solido(p, 0, L, -D, 0, -1, 3.2); solido(p, -v, L, -D, 1.9, -1, y)
    p.mat('concreto', 0x9a9184); [p.cx(-v + .2, -.3, -.6, .5 - .17 * i, 1.9 + .3 * i, 2.2 + .3 * i, 0, 'bt') for i in range(1, 3)]
def arrimo(p): # muro de pedra laranja com hera caindo, portão de ferro marrom e pilar largo de pedra; três jerivás
    L = p.L; X = lambda s: 132.9 - s; a, b = X(129.8), X(126.7); fe = 0x4c3a2e
    for x0, x1, h, sd in ((0, a, 1.55, 2), (b, L, 1.35, 5)):
        pedras(p, x0, x1, -.4, h, 0, sd, .44); p.mat('concreto', 0x8a7766); p.quad((x1, -.4, -.35), (x0, -.4, -.35), (x0, h, -.35), (x1, h, -.35)); [p.quad((x, -.4, u), (x, -.4, v), (x, h, v), (x, h, u)) for x, u, v in ((x0, -.35, 0), (x1, 0, -.35))]; p.mat('concreto', 0xa08a72); p.cx(x0 - .02, x1 + .02, h, h + .06, -.4, .06, 0, 'b'); solido(p, x0, x1, -.38, .05, -1, h)
    portao_(p, a + .03, b - .03, 1.5, fe, 2, -.15, .13); solido(p, a, b, -.2, -.1, -1, 1.5)
    p.mat('liso', 0x26301a); n = 6; w = (L - b - .8) / n; [p.cx(b + .4 + i * w, b + .4 + (i + 1) * w, .2, 1.45 + .06 * (i % 3), -.75, -.42, 0, 'b' + ('' if i == 0 else 'e') + ('' if i == n - 1 else 'd')) for i in range(n)] # hera fechada por cima do muro
    for i in range(17): planta(p, 'sebe', b + .7 + i * (L - b - 1.4) / 16, -.36 - .06 * (i % 3), 1.72 + .1 * (i * 2 % 3))
    for i in range(16): planta(p, ('sebe', 'samambaia', 'arb')[i % 3], b + .5 + i * (L - b - 1) / 15, -1.0 - .25 * (i % 3), (1.7, 1.3, 1.0)[i % 3])
    tapete(p, 0, L, -5, -.4, 'grama', 0xffffff, .06, 2.5); tapete(p, a, b, -5, .0, 'concreto', 0xa1937f, .09, 2.5); mudas(p, (('jeriva', X(125.2), -2.0, .78), ('jeriva', X(120.2), -1.9, .74), ('jeriva', X(115.8), -2.0, .72)))
def bola8(p, x, z, s): planta(p, 'ligustro', x, z, s, 1)
MC = 0xd8d2c4
def tubos(p, x0, x1, y0, y1, c=0xcfc4ab, z=-.08, passo=.5): # grade de tubos deitados
    n = max(1, round((x1 - x0) / 2.2)); w = (x1 - x0) / n
    def f(): p.mat('liso', c); p.cx(-.035, .035, y0 - .05, y1 + .02, -.035, .035, 0, 'b'); [p.cx(.035, w - .035, y - .018, y + .018, -.018, .018, 0, 'ed') for y in np.linspace(y0 + .1, y1, 4)]; [p.cx(x - .01, x + .01, y0 + .1, y1, -.01, .01, 0, 'bc') for x in np.arange(passo * .5, w, passo)]
    for i in range(n): p.peca(('tub', round(w, 3), y0, y1), x0 + i * w, 0, z, f)
    p.mat('liso', c); p.cx(x1 - .035, x1 + .035, y0 - .05, y1 + .02, z - .035, z + .035, 0, 'b')
def frentebranca(p): # mureta clara com tubos bege na frente do gramado; perto da casa de tábua o muro fica cego e alto
    L = p.L; X = lambda s: 163.2 - s; a = X(140.4); mureta(p, 0, a, 1.0, MC); tubos(p, 0, a, 1.05, 1.9); mureta(p, a, L, 1.95, 0xdcd6c8); tubos(p, a, L, 2.0, 2.75); fx(p, MC, a - .2, a + .2, -.5, 2.25, -.2, .05, mt='reboco', t='b'); solido(p, 0, a, -.2, 0, -1, 1.9); solido(p, a, L, -.2, 0, -1, 2.75)
    tapete(p, 0, L, -7, -.18, 'grama', 0xffffff, .05, 2.5); mudas(p, (('ligustro', X(155.4), -4.6, .52), ('ligustro', X(148.2), -6.0, .6), ('ligustro', X(145.2), -4.2, .5), ('extremosa', X(142.4), -6.2, .75), ('ligustro', X(137.4), -4.6, .95), ('ligustro', X(134.8), -3.6, 1.05), ('buxinho', X(151), -5.4, 1.7), ('buxinho', X(144), -2.6, 1.8)))
def quina(p): L = p.L; mureta(p, 0, L, 1.0, MC); tubos(p, 0, L, 1.05, 1.9); solido(p, 0, L, -.2, 0, -1, 1.9)
def ladojaco(p): L = p.L; quina(p); tapete(p, 0, L, -4.5, -.18, 'grama', 0xffffff, .05, 2.5); mudas(p, (('ligustro', 2.5, -2.4, .7), ('buxinho', 6, -1.4, 1.7), ('buxinho', 10, -1.6, 1.6)))
def branca(p): # casa branca de empena larga e beiral escuro; varanda à esquerda com pilar de pedra; chaminé
    L, D = p.L, p.D; b = 0xe4e2dc; e = 0x2a2523; t = 0x5c504a; x = 3.2
    corpo(p, x, L, -D, 0, 3.0, b, [J(1.0, .95, 2.2, 1.4, n=3, cq=PR), J(4.9, .95, 2.2, 1.4, n=3, cq=PR)], lados([J(2, 1, 1.5, 1.2, n=2, cq=PR), J(6, 1, 1.5, 1.2, n=2, cq=PR), J(9, 1.5, .8, .7, n=1, cq=PR)]), (), lados([J(2, 1, 1.4, 1.1, n=2, cq=PR)]))
    corpo(p, 0, x + .01, -D, -2.4, 3.0, b, [P_(.5, 1.0, 2.2, pc=0x30302e), J(1.8, .5, .9, 1.75, n=1, cq=PR)], (), lados([J(2, 1, 1.4, 1.1, n=2, cq=PR), J(6, 1, 1.4, 1.1, n=2, cq=PR)]), ()); duas_aguas(p, 0, L, -D, 0, 3.0, 2.0, .75, t, parede_=b, beira=e)
    pedras(p, 0, .7, -.4, 3.0, 0, 7, .4, (0x8f8f8a, 0x7d7e7a, 0xa2a19a, 0x6f706d)); p.mat('pedra', 0x85857f); p.cx(0, .7, -.5, 3.0, -.7, 0, 0, 'bf'); p.mat('reboco', b); p.cx(.7, x, 2.6, 3.0, -.2, 0); p.mat('madeira', 0xe6e2d8); p.quad((0, 2.98, -2.4), (x, 2.98, -2.4), (x, 2.98, 0), (0, 2.98, 0)); p.mat('ladrilho', 0xa89a88); p.cx(-.2, L + .2, -1, .08, -D, .3, 0, 'b')
    p.mat('reboco', b); p.cx(3.7, 4.7, 4.0, 5.7, -5.2, -4.4); p.mat('telha', 0x8c6a5a); p.cx(3.55, 4.85, 5.7, 5.85, -5.35, -4.25); solido(p, x, L, -D, 0, -1, 3.2); solido(p, 0, x, -D, -2.4, -1, 3.2); solido(p, 0, .7, -.7, 0, -1, 3)
# ---------- lado noroeste ----------
def patiomurado(p): # pátio de terra recuado: muro branco e portão de zinco branco no fundo, placa azul (nome lido só em parte: fica sem)
    L = p.L; zf = -9.5; tapete(p, 0, L, zf, .2, 'concreto', 0xb09a7c, .05, 2.5)
    with p.em(mv(0, 0, zf)): mureta(p, 0, 5.4, 2.1, 0xe0ded8); zinco(p, 5.45, L, 2.0, 0xdcdedc); solido(p, 0, 5.4, -.2, 0, -1, 2.1); fx(p, 0x2d3f9c, 3.2, 6.4, 2.35, 3.05, -.4, -.3); recado(p, 3.45, 6.15, 2.45, 2.95, -.3, 0xe4e4e0, 2); [fx(p, 0x7f8486, x, x + .06, -.4, 2.4, -.37, -.31, t='bc') for x in (3.5, 6.0)]
    p.mat('reboco', 0xe0ded8, 3); p.cx(-.16, 0, -.5, 2.0, zf, 0, 0, 'b'); solido(p, -.16, 0, zf, 0, -1, 2); espalha(p, .4, 5, zf + .3, zf + 1, 5, 2, ('tufo',)); tapete(p, 0, L, -21, zf - .2, 'concreto', 0xa89272, .04, 3)
def casinha(p): # casinha do fundo, vista só por cima do muro: telhado laranja velho
    L, D = p.L, p.D; c = 0xd9d3c6; corpo(p, 0, L, -D, 0, 2.7, c, [J(1.2, 1, 1.4, 1.1, n=2), P_(4, pc=0x6b4a33), J(6.4, 1, 1.4, 1.1, n=2)], lados([J(2, 1, 1.3, 1, n=2)]), lados([J(2, 1, 1.3, 1, n=2)]), ()); quatro_aguas(p, 0, L, -D, 0, 2.75, 1.7, .5, 0xa5765c); solido(p, 0, L, -D, 0, -1, 3)
def cercado(p): # cerca alta de zinco cinza na frente do telheiro, com capim no pé
    L = p.L; zinco(p, 0, L, 2.25, 0xa3a7a8)
    with p.lado('e', 0, L, -8, 0): zinco(p, 0, 8, 2.25, 0xa3a7a8)
    tapete(p, 0, L, -14, -.1, 'concreto', 0x9c8a70, .04, 3); tapete(p, 0, L, .1, 3.4, 'concreto', 0x8d8068, .05, 2.5); espalha(p, .3, L - .3, .15, .6, 16, 8, ('tufo', 'touceira', 'tufo'), (.4, .8)); espalha(p, .3, L - .3, .8, 3.2, 8, 9, ('tufo',), (.3, .5))
    r = np.random.default_rng(3); p.mat('madeira', 0x8a6f52) # material guardado
    for i in range(5): p.cx(8.2, 12.2 - .3 * (i % 2), .05 + i * .16, .19 + i * .16, -4.4, -3.2)
    [fx(p, c, x, x + 1.1, .05, h, z, z + 1, mt='concreto') for x, z, h, c in ((1.4, -2.6, .8, 0x9a8f80), (2.8, -3.2, .5, 0xa9a196))]; mudas(p, (('ligustro', 2.2, -12, .9),))
def telheiro(p): # telheiro aberto: tesouras de metal sobre postes finos, zinco velho por cima
    L, D = p.L, p.D; y, h = 3.7, 1.35; m = L / 2; c = 0x5e6264
    for s, a in ((-1, -.5), (1, L + .5)): q = [(a, y - .1, 0), (a, y - .1, -D), (m, y + h, -D), (m, y + h, 0)]; q = q if s > 0 else [q[1], q[0], q[3], q[2]]; g = np.array([0, -.03, 0]); telha(p, *q, 0x8f918f, 'fibro'); q = [np.array(v) + g for v in q]; p.mat('fibro', 0x6c6e6d); p.quad(q[1], q[0], q[3], q[2])
    def f():
        p.mat('liso', c); w = lambda x: y - .12 + h * (1 - abs(x - m) / m); p.cx(0, L, y - .2, y - .12, -.03, .03); X = np.linspace(0, L, 9); p.tubo([(0, y - .14, 0), (m, y + h - .1, 0), (L, y - .14, 0)], .035, 4)
        for i in range(1, 8): p.tubo([(X[i], y - .16, 0), (X[i], w(X[i]), 0)], .02, 4); p.tubo([(X[i], y - .16, 0), (X[i + (1 if i < 4 else -1)], w(X[i + (1 if i < 4 else -1)]), 0)], .02, 4) if i != 4 else 0
        [p.cx(x - .06, x + .06, -.6, y - .15, -.06, .06, 0, 'bc') for x in (.06, L - .06)]
    for z in (-.15, -D / 2, -D + .15): p.peca(('tes',), 0, 0, z, f); [solido(p, x - .07, x + .07, z - .07, z + .07, -1, y) for x in (.06, L - .06)]
CR = 0xd9d3bf
def cremosa(p): # vista s 148: casa creme de empena, porta de vidro escura, janela de veneziana clara aberta, telheirinho de barro do lado
    L, D = p.L, p.D; t = 0x9a6350; corpo(p, 0, L, -D, 0, 2.75, CR, [dict(t='p', x=.75, y=.02, w=1.5, h=2.1, n=2, pc=0x23262a), J(4.15, 1.0, .75, 1.15, n=1, cq=0x6a675f), J(2.9, .3, .7, .5, n=1, cq=PR, ps=0)], lados([J(2, 1, 1.3, 1.1, n=2, cq=0xd8d6d0), J(6.5, 1, 1.3, 1.1, n=2, cq=0xd8d6d0)]), lados([J(3, 1, 1.3, 1.1, n=2, cq=0xd8d6d0), J(7.5, 1, 1.3, 1.1, n=2, cq=0xd8d6d0)]), lados([J(2, 1, 1.2, 1, n=2)]))
    duas_aguas(p, 0, L, -D, 0, 2.75, 1.45, .55, t, parede_=0xd2ccb8, beira=0x6b4636); p.mat('madeira', 0xd3d0d6); [p.cx(x, x + .72, .98, 2.17, .03, .07) for x in (3.38, 4.95)]; p.mat('reboco', 0xb9b3a2); p.cx(L * .28, L * .28 + .03, 2.75, 3.4, 0, .02, 0, 't')
    [p.cx(*q, .07, .075, 0, 't') for x in (3.38, 4.95) for q in ((x + .06, x + .66, 1.04 + .12 * i, 1.09 + .12 * i) for i in range(9))]
    telha(p, (-1.7, 2.0, .2), (0, 2.0, .2), (0, 2.55, -3.4), (-1.7, 2.55, -3.4), 0xa8644c); p.mat('madeira', 0x5a4032); [p.cx(x, x + .1, -.5, 2.0, .0, .1, 0, 'bc') for x in (-1.62, -.12)]; p.quad((0, 1.93, .2), (-1.7, 1.93, .2), (-1.7, 2.48, -3.4), (0, 2.48, -3.4)); fx(p, 0x3a322c, -1.6, 0, -.4, 2.4, -3.4, -3.3, mt='madeira'); p.mat('concreto', 0xa39a8a); p.cx(-1.7, L + .2, -1, .06, -D, .5, 0, 'b'); solido(p, 0, L, -D, 0, -1, 3); solido(p, -1.6, 0, -3.4, -3.3, -1, 2.4)
def frentecremosa(p): # muro creme com pilares mais altos e grade preta entre eles; canteiro cheio; muro velho amarelado no fundo
    L = p.L; mureta(p, 0, L, 1.05, 0xd3ccb4, capa=0xc6bfa8, e=.18); n = 4; w = (L - .3) / n
    for i in range(n + 1): fx(p, 0xd3ccb4, i * w, i * w + .3, -.5, 1.72, -.24, .06, mt='reboco', t='b'); fx(p, 0xc6bfa8, i * w - .03, i * w + .33, 1.72, 1.78, -.27, .09, mt='reboco', t='')
    for i in range(n): grade_(p, i * w + .32, (i + 1) * w - .02, 1.1, 1.6, 0x24262a, -.1, .13, 'v', 3, .008)
    solido(p, 0, L, -.24, .06, -1, 1.6); tapete(p, 0, L, -6, -.2, 'grama', 0xc9c79c, .05, 2.5); tapete(p, 2.6, 4.2, -6, -.2, 'concreto', 0xa39a8a, .07, 2.5)
    p.mat('casca', 0xb3a066, 4, 9, 2); p.cx(8.7, L - .1, -.5, 1.75, -6.6, -6.45, 0, 'b'); solido(p, 8.7, L - .1, -6.6, -6.4, -1, 1.7)
    for i, x in enumerate(np.linspace(.6, 8.2, 11)): planta(p, ('buxinho', 'azaleia', 'arb', 'vasocapim')[i * 3 % 4], float(x), -.85 - .35 * (i % 3), (1.35, 1.1, .75, 1.2)[i * 3 % 4])
    mudas(p, (('ligustro', 9.3, -1.9, .42), ('ligustro', 10.0, -3.2, .46), ('arb', 5.9, -1.2, .95)))
terra = lambda c: (lambda p: (tapete(p, 0, p.L, -1.95, -.22, 'concreto', c, .2, 2), espalha(p, .5, p.L - .5, -1.85, -1.5, round(p.L * .7), 5, ('tufo',), (.25, .5))))
obl('calcada de terra d', (38.0, -2.95), (19.0, -2.65), 2, terra(0x9c8b70), cola=1); obl('calcada de terra e', (31.4, 7.0), (54.5, 6.8), 2, terra(0x9a8a70), cola=1)
P('baldio', 'd', 18.6, 38.0, 5.2, 20, baldio, cola=1); obl('gradil trombock', (14.0, -26), (17.9, -5.5), 1, lateral, cola=1)
P('muro das ripas', 'd', 38.1, 71.9, 5.2, 14, murodasripas, cola=1); obl('casa das ripas', (55.6, -13.2), (43.4, -15.6), 9.5, casadasripas)
P('pilates', 'd', 75.7, 87.9, 5.7, 15, pilates); P('passagem', 'd', 72.0, 75.7, 5.4, 6, passagem, cola=1)
obl('casa da esquina', (113.7, -10.2), (103.4, -15.2), 9, esquina); P('frente da esquina', 'd', 102.4, 114.0, 5.4, 8, frenteesquina, cola=1); obl('muro da esquina', (102.3, -5.6), (107.4, -21.5), 2, ladoesquina, cola=1)
obl('casa de tabuas', (123.6, -11.0), (117.0, -15.8), 12, tabuas); P('arrimo', 'd', 114.1, 132.9, 5.4, 5, arrimo, cola=1)
P('frente branca', 'd', 133.0, 163.2, 6.0, 7, frentebranca, cola=1); obl('quina', (166.2, -9.0), (163.2, -6.0), 1, quina, cola=1); obl('lado jaco', (172.6, -22.6), (166.2, -9.0), 5, ladojaco, cola=1); obl('casa branca', (161.6, -13.4), (152.0, -19.0), 11.5, branca)
P('patio murado', 'e', 31.2, 41.4, 9.0, 21, patiomurado, cola=1); P('casinha', 'e', 36.0, 45.4, 24.4, 7.5, casinha); P('cercado', 'e', 41.4, 54.5, 10.6, 14, cercado, cola=1); P('telheiro', 'e', 45.4, 53.8, 13.2, 9, telheiro)
P('cremosa', 'e', 137.0, 143.6, 13.4, 11.2, cremosa); P('frente cremosa', 'e', 135.6, 145.2, 7.3, 7, frentecremosa, cola=1)
OBRAS = R.obras
