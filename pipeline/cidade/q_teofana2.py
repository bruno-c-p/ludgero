# Rua Irmã Teofana, metade leste (da esquina da Henrique Hobold à travessa seguinte): lotes e6 a e14 e d8 a d14 da ficha teofana.json.
# Medido em oito capturas do Street View de junho de 2025 (câmera em s 142, 162, 191, 212, 234 para o lado 'e'; 153, 173, 234 para o 'd') e acertado com a aérea.
# s em metros a partir da SC-108; 'e' = nordeste (x local cresce com s), 'd' = sudoeste (x local = s1 - s). Frente dos lotes em o = 7,9.
from q_roher import *
exec(inspect.getsource(leve.texto).replace('def texto', 'def tx_').replace('2 if h > .5 else 1', '2 if h > .18 else 1').replace('h > .4 else 0', 'h > .8 else 0').replace('cu.body = s;', 'cu.body = s; cu.font = casas.bpy.data.fonts.load(FONTE_, check_existing=True);'), leve.__dict__)
def texto(p, s, x, y, h, z, c, f='reta', **k): leve.FONTE_ = FN[f]; leve.tx_(p, s, x, y, h, z, c, **k) # letra chapada, com menos pontos na curva
A_, B_ = (-273, 83), (-72, 270); R = Rua(A_, B_)
TIRA = [[-159.0, 170.1], [-143.4, 172.1], [-152.0, 178.4], [-145.9, 184.4], [-133.4, 182.3], [-133.3, 193.7], [-122.2, 193.7], [-117.9, 206.5], [-110.3, 199.6], [-108.1, 216.6], [-93.0, 230.5], [-83.1, 240.9], [-72.2, 253.3], [-182.9, 202.9], [-167.0, 213.9], [-174.8, 222.8], [-157.4, 221.2], [-115.7, 253.4], [-108.0, 263.9], [-91.5, 275.3]]
BB = 0xe6e4df; MT_ = 0x5b3a2c
# ---------- peças ----------
def cano(p, c, pts, r, n=5, mt='liso'): p.mat(mt, c); p.tubo(pts, r, n)
def livre(nome, a, b, D, fn, **k): # a = ponta esquerda e b = direita de quem olha a frente, em (s, o)
    q = lambda t: [round(float(v), 3) for v in R.A + R.d * t[0] + R.n * t[1]]; R.obras.append(dict(nome=nome, a=q(a), b=q(b), L=math.dist(a, b), D=D, fn=fn, **k))
def terra(p, X, Z, fy, mt, c, sd=None): # chão por cima do terreno com altura fy(x, z); X e Z são as linhas da malha, Z do lado da rua para o fundo
    P = [(x, fy(x, z), z) for x in X for z in Z]; m = len(Z); F = []; p.mat(mt, c, sd, 9, 99)
    for i in range(len(X) - 1):
        for j in range(m - 1): a = i * m + j; b = a + m; F += [(a, b, b + 1), (a, b + 1, a + 1)]
    p._p(P, [(0, 1, 0)] * len(P), [(x, -z) for x, _, z in P], F)
def vz(p, x, y, w, h, n, c, z=0, post=0): # folhas de veneziana fechadas, saídas da parede
    def f():
        p.mat('liso' if c > 0xd00000 else 'madeira', c); e = w / n; g = max(5, round(h / .16)); [p.cx(*q, 0, .05, 0, 't') for q in ((-.05, w + .05, -.06, 0), (-.05, w + .05, h, h + .05))]
        for i in range(n):
            a, b = i * e + .008, (i + 1) * e - .008; [p.cx(*q, 0, .042, 0, 't') for q in ((a, a + .05, 0, h), (b - .05, b, 0, h))]; p.quad((a, 0, .002), (b, 0, .002), (b, h, .002), (a, h, .002))
            [p.quad((a + .05, h * k / g, .034), (b - .05, h * k / g, .034), (b - .05, h * (k + .9) / g, .012), (a + .05, h * (k + .9) / g, .012)) for k in range(g)]
    p.peca(('vz', round(w, 2), round(h, 2), n, c), x, y, z, f)
def ripas(p, x0, x1, y0, topo, c, passo=.25, tapa=(), z=.008): # juntas da parede de tábua em pé; tapa = vãos (x0, x1, y0, y1)
    p.mat('liso', c)
    for x in np.arange(x0 + passo / 2, x1, passo):
        y = y0; t = topo(x) if callable(topo) else topo
        for a, b, u, v in sorted((q for q in tapa if q[0] - .03 < x < q[1] + .03), key=lambda q: q[2]):
            if u - y > .05: p.quad((x - .009, y, z), (x + .009, y, z), (x + .009, u, z), (x - .009, u, z))
            y = v
        if t - y > .05: p.quad((x - .009, y, z), (x + .009, y, z), (x + .009, t, z), (x - .009, t, z))
def cano_(p, c, pts, r=.022, h=.95, n=2): # corrimão de tubo: montantes e barras corridas por pontos (x, y do pé, z)
    p.mat('liso', c); [p.cx(x - r, x + r, y - .1, y + h, z - r, z + r, 0, 'b') for x, y, z in pts]; [p.tubo([(x, y + h * k / n, z) for x, y, z in pts], r, 4) for k in range(1, n + 1)]
def folhas_(p, x, z, y, n, r, alto, queda, sem=1, larg=.17, c=(0x3d5a2e, 0x4a6a36, 0x33502a)): # touceira de folhas em arco (de q_junhonw.py)
    g = np.random.default_rng(sem)
    for i in range(n):
        a = i * 2.4 + float(g.uniform(-.2, .2)); k = float(g.uniform(.75, 1.08)); e = float(g.uniform(.5, 1.25)); C, S = math.cos(a), math.sin(a); p.mat('grama', c[i % 3]); A = []
        for t, w in ((0, .25), (.35, 1), (.7, .85), (1, .08)): d = r * k * t; h = y + alto * k * e * math.sin(t * 1.9) / .95 - queda * t * t; w *= larg / 2; A.append([(x + C * d - S * w, h, z + S * d + C * w), (x + C * d + S * w, h - w * .3, z + S * d - C * w)])
        p.fita(np.array(A), [0, .3, .6, 1], [0, .2]); p.fita(np.array(A) - [0, .006, 0], [0, .3, .6, 1], [0, .2], inv=1)
def cica(p, x, z, k=1., sem=1, y=0): p.peca(('cica', sem), x, y, z, lambda: (cano(p, 0x5d4a38, [(0, -.1, 0), (0, .4, 0)], .15, 6, 'madeira'), folhas_(p, 0, 0, .38, 17, 1.2, .8, .55, sem)), mv(0, 0, 0, x * 3) @ np.diag([k, k, k, 1.]))
def capim(p, x0, x1, z0, z1, n, sem=1, s=(.5, 1.)): g = np.random.default_rng(sem); [planta(p, 'tufo', float(g.uniform(x0, x1)), float(g.uniform(z0, z1)), round(float(g.uniform(*s)), 2)) for _ in range(n)]
def cxd(p): p.mat('liso', 0x2f6fb0); p.tubo([(0, 0, 0), (0, .95, 0)], [.6, .72], 12); p.tubo([(0, .95, 0), (0, 1.0, 0), (0, 1.12, 0)], [.77, .77, .3], 12, 0, 1)
def pil(p, x0, x1, z0, z1, y, c, mt='reboco'): p.mat(mt, c); p.cx(x0, x1, -.6, y, z0, z1, 0, 'b'); solido(p, x0, x1, z0, z1, -1, y)
def degraus(p, x0, x1, y0, n, alt, prof, z, c): # escada que desce de y0 para fora
    p.mat('concreto', c); [p.cx(x0, x1, y0 - (i + 1) * alt - .5, y0 - i * alt, z + i * prof, z + (i + 1) * prof, 0, 'tb') for i in range(n)]; [solido(p, x0, x1, z + i * prof, z + (i + 1) * prof, -2, y0 - i * alt) for i in range(n)]
W2 = lambda xs, y=1., w=1.4, h=1.1, n=2, c=0xd4d6d6: [J(x, y, w, h, n=n, cq=c) for x in xs]
# ---------- lado nordeste ----------
def demilia(p): # e6: duas lojas de régua escura, letreiros corridos e a casa creme em cima, de varanda de vidro (captura s=142)
    L, D = p.L, p.D; m = 0x46322b; c = 0xe6dccb; T = 4.4; F = 3.4; zc = -1.4; H = 7.65
    corpo(p, 0, L, -D, 0, F, m, [R_(.12, 2.25, 2.7, pc=0xb9bcbb), P_(2.62, 1.0, 2.6, pc=0xe2e2de), V_(5.05, .12, 2.35, 2.65, n=3, pf=2, cq=0xc9ccca, ramo=1), V_(9.0, .1, 2.6, 2.7, n=4, pf=2, cq=0x33363a, ramo=1)], [], [], [PF(3), PF(9)], mat='enrolar', suj=.3)
    with p.lado('d'): p.mat('reboco', c, 7, D, 3); p.quad((2.2, p.low, .01), (D, p.low, .01), (D, F, .01), (2.2, F, .01)); [vidro(p, x, x + .9, 1.7, 2.3, .02, .9, .6, 41.5) for x in (4, 8)]
    with p.lado('e'): p.mat('reboco', c, 7, D, 3); p.quad((0, p.low, .01), (D - 2.2, p.low, .01), (D - 2.2, F, .01), (0, F, .01))
    p.mat('enrolar', m, 1, 9, 9); p.cx(0, 2.35, F, 4.2, -2, 0, 0, 'b'); p.mat('liso', 0x2e221e); p.cx(-.03, 2.35, 4.2, 4.26, -2, .03, 0, 'b'); p.cx(-.03, .07, -.3, 4.2, 0, .03, 0, 'tb'); p.mat('tijolo', 0x8d5f4c); p.cx(-.02, L + .02, -.6, .08, 0, .05, 0, 'tb')
    p.mat('reboco', c, 7, D, 5); [p.quad((x, F, za), (x, F, zb), (x, T + .02, zb), (x, T + .02, za)) for x, za, zb in ((L, -1.4, -D), (2.3, -D, -1.4))]; p.quad((L, F, -D), (2.3, F, -D), (2.3, T, -D), (L, T, -D)); p.quad((L, T - .01, zc), (13.05, T - .01, zc), (13.05, T - .01, -D), (L, T - .01, -D))
    p.mat('concreto', 0xb7b2a8); p.quad((13.05, T - .05, -D), (13.05, T - .05, zc), (L, T - .05, zc), (L, T - .05, -D)); p.quad((0, F, -2), (L, F, -2), (L, F, -D), (0, F, -D)); p.quad((2.3, T, 0), (L + .4, T, 0), (L + .4, T, zc), (2.3, T, zc)) # piso da varanda
    p.mat('reboco', 0xd9d3c6); p.cx(2.3, L + .45, 3.3, T, -1.4, .55, 0, 'c'); p.quad((2.3, T, .55), (L + .45, T, .55), (L + .45, T, -.01), (2.3, T, -.01))
    # letreiros
    p.mat('painel', 0x57575a, 1); p.cx(2.3, 7.95, 3.25, T + .08, .55, .72, 0, 't'); p.mat('painel', 0x5a8fcb, 1); p.cx(7.95, 13.15, 3.25, T + .02, .55, .72, 0, 't'); w = 0xecebe7; z = .72
    texto(p, 'DEMILIA', 6.0, 3.72, .5, z, w, 'serif', larg=2.75); texto(p, 'Espaço de beleza', 6.45, 3.44, .16, z, w, 'fina', larg=1.6); p.mat('liso', w); [p.cx(*q, z, z + .015, 0, 't') for q in ((3.3, 4.25, 4.2, 4.24), (3.3, 4.25, 3.42, 3.46), (3.3, 3.34, 3.46, 4.2), (4.21, 4.25, 3.46, 4.2))]; texto(p, 'D', 3.78, 3.54, .54, z, w, 'serif')
    texto(p, 'SORVETERIA', 10.95, 3.82, .42, z, w, 'gorda', larg=3.3); texto(p, 'PREÇO DIRETO DE FÁBRICA', 10.7, 3.48, .19, z, 0xf0d040, 'reta', larg=3.05); p.mat('liso', 0xc8325c); p.disco(8.62, 3.86, z + .012, .46, 18); texto(p, 'DON', 8.62, 3.92, .2, z + .012, 0xf0d040, 'gorda', larg=.62); texto(p, 'GENO', 8.62, 3.66, .2, z + .012, w, 'gorda', larg=.75)
    p.mat('liso', 0xd9b48c); p.disco(12.78, 3.55, z + .012, .22, 12); p.mat('liso', 0xe8dcd4); p.disco(12.6, 3.45, z + .014, .15, 10)
    # térreo: chapas da porta de enrolar, placa, cortinas, ar
    p.mat('painel', 0x5f6468, 1); p.cx(3.88, 4.78, 1.1, 2.5, 0, .05, 0, 't'); recado(p, 4.0, 4.66, 1.38, 1.6, .05, w, 1); texto(p, 'D', 4.33, 1.78, .38, .05, w, 'serif'); p.mat('reboco', 0xdedcd6)
    def dobra(): p.mat('liso', 0xdfe0de); p.quad((0, 0, 0), (.09, 0, .03), (.09, 2.35, .03), (0, 2.35, 0)); p.mat('liso', 0xb9bcbd); p.quad((.09, 0, .03), (.17, 0, 0), (.17, 2.35, 0), (.09, 2.35, .03))
    for a, b in ((5.12, 5.6), (6.85, 7.3), (9.08, 11.5)): [p.peca(('dobra',), x, .2, -.27, dobra) for x in np.arange(a, b, .17)]
    p.mat('liso', 0x2c2f33); [p.cx(x - .008, x + .008, .2, 2.75, -.2, -.18, 0, 'tbc') for x in np.arange(9.15, 11.6, .3)]; split(p, 8.3, 2.55, 0)
    # casa de cima
    corpo(p, 2.3, 13.0, -D, zc, H, c, [J(1.85, T + .03, 2.75, 2.25, n=4, cq=0xe4e4e0, ps=0), J(7.75, 5.4, 2.1, 1.35, n=4, cq=0xe4e4e0)], lados([J(2.2, 5.5, .8, .6), J(5, 5.3, 1.5, 1.15), J(9, 5.5, .8, .6)]), lados(W2((3, 7), 5.3)), lados(W2((2, 7), 5.3)), y0=T)
    p.mat('liso', 0xb9bdbd); [p.cx(4.15 + k * .46, 4.15 + k * .46 + .012, T + .1, 6.6, zc - .1, zc - .09, 0, 'tbc') for k in range(1, 6)]; split(p, 3.0, 6.15, zc); p.mat('liso', 0x8a6f56); quatro_aguas(p, 2.3, 13.0, -D, zc, 7.72, 1.35, 1.35, 0xd0cdb9, 'fibro', 0x8a6f58, 0); p.mat('madeira', 0x5f4836); [p.cx(x - .04, x + .04, 7.46, 7.56, zc, -.1, 0, 'tc') for x in np.arange(1.3, 14.2, .85)]
    p.mat('tijovidro', 0xc4cecb); g = 1.05 # guarda-corpo de vidro com tubo de alumínio
    p.mat('alu', 0xd0d3d3); X = np.linspace(2.4, L + .4, 6); [p.cx(x - .02, x + .02, T, T + g, .42, .46, 0, 'b') for x in X]; p.cx(2.38, L + .42, T + g, T + g + .04, .41, .47, 0, ''); p.cx(2.38, L + .42, T + .12, T + .15, .42, .46, 0, ''); p.cx(L + .38, L + .42, T + g, T + g + .04, zc, .42, 0, '')
    p.mat('tijovidro', 0xdfe6e4); [p.quad((x, T + .6 + k, .44), (x + 2.1, T + .6 + k, .44), (x + 2.1, T + .605 + k, .44), (x, T + .605 + k, .44)) for x in X[:-1] for k in (.12, .3)]
    p.mat('liso', 0xd9d6d0); p.cx(2.75, 3.75, T + .45, T + 1.1, .47, .49, 0, ''); p.mat('liso', 0x3a3d40); [p.cx(2.8 + k * .19, 2.9 + k * .19, T + .52, T + 1.02, .49, .495, 0, 'tedcb') for k in range(5)]; p.mat('liso', 0xc48f7a); p.cx(3.95, 4.5, T + .6, T + 1.1, .47, .49, 0, ''); p.mat('liso', 0xe0e0dc); p.cx(4.7, 5.1, T + .65, T + 1.1, .47, .49, 0, '') # roupa no parapeito
    texto(p, '490', 12.0, 1.95, .17, .0, 0xdcd9d2, 'fina') ; solido(p, 0, L, -D, 0, -1, 4.2); solido(p, 2.3, 13, -D, zc, 3, 8.6); solido(p, 2.3, L + .45, 0, .72, 3.25, T + 1)
def entrada7(p): # e7: pórtico claro com portãozinho e o portão branco da garagem; faixa de jardim no muro da direita (capturas s=142 e 162)
    L = p.L; c = 0xdcd6c8; b = 0xe9e9e6; tapete(p, 0, L, -12, 0, 'concreto', 0xa9a398, .04, 3); pil(p, .85, 1.35, -.35, .05, 2.75, c); pil(p, L - .35, L, -.35, .05, 2.2, BB); p.mat('reboco', c); p.cx(0, 1.55, 2.55, 2.8, -.5, .1, 0, ''); solido(p, 0, 1.55, -.5, .1, 2.5, 2.8)
    portao_(p, .02, .83, 2.3, b, 1, -.12, .1); portao_(p, 1.38, L - .37, 1.95, b, 1, -.12, .1); solido(p, 0, L, -.2, 0, -1, 1.95); p.mat('liso', 0x2b2d30); p.cx(1.02, 1.18, 1.25, 1.5, .05, .08, 0, 't')
    with p.em(mv(L - .02, 0, -.4, -math.pi / 2)): mureta(p, -11.4, 0, .95, 0xb5ac9e, 'casca', e=.16, z=.16); p.mat('pedra', 0x8b7e70); p.quad((-11.4, -.3, .175), (0, -.3, .175), (0, .4, .175), (-11.4, .4, .175))
    solido(p, L - .2, L, -11.8, -.4, -1, 1); canteiro(p, L - .8, L - .35, -9, -1, 5, 71, 0, ('buxinho', 'vasocapim'))
    r = np.random.default_rng(3); [planta(p, 'tufo', L - .5, -1 - i * .9, .8) for i in range(9)]
def casa7(p): # e7: casa branca de dois pisos no fundo, telhado de uma água (vista por cima do muro na captura s=162)
    L, D = p.L, p.D; corpo(p, 0, L, -D, 0, 5.6, BB, [R_(.6, 2.8, 2.4, pc=0xd9dad6), P_(4.2), J(6.4, 1, 1.5, 1.1, n=2, cq=PR), J(1.2, 3.7, 1.5, 1.15, n=2, cq=PR), J(6, 3.7, 1.5, 1.15, n=2, cq=PR)], lados(W2((2,), 3.7)), lados(W2((2,), 3.7)), lados(W2((2, 6), 3.7)))
    telha(p, (-.4, 5.65, .5), (L + .4, 5.65, .5), (L + .4, 6.6, -D - .3), (-.4, 6.6, -D - .3), 0xb5b3aa, 'fibro'); p.mat('reboco', BB); p.cx(0, L, 5.6, 5.66, -D, 0, 0, 'b'); [p._p([(x, 5.6, 0), (x, 5.6, -D), (x, 6.5, -D)], [(s, 0, 0)] * 3, [(0, 0)] * 3, [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((L, 1), (0, -1))]
    p.quad((L, 5.6, -D), (0, 5.6, -D), (0, 6.5, -D), (L, 6.5, -D)); solido(p, 0, L, -D, 0, -1, 6)
def frente8(p): # e8: pátio de brita com grade preta, poste velho de madeira, entrada de cimento, mureta de tijolo caiado com capa de telha (captura s=162)
    L = p.L; tapete(p, 0, 2.6, -13, -.05, 'concreto', 0x8d877b, .03, 3, 5); capim(p, .1, 2.4, -7, -.3, 13, 4, (.6, 1.1)); capim(p, 1.7, 2.5, -4, -.2, 8, 5, (.7, 1.2)); tapete(p, 2.6, 5.3, -4.4, .02, 'concreto', 0xb3ab9d, .04, 2.5); tapete(p, 5.3, L, -4.2, -.2, 'grama', 0xffffff, .05, 3)
    cano(p, 0x4b4038, [(2.35, -.5, -.35), (2.35, 6.3, -.35)], .1, 6, 'madeira'); fx(p, 0x6c6a62, 2.15, 2.5, 1.75, 2.1, -.24, -.12); solido(p, 2.2, 2.5, -.5, -.2, -1, 6)
    with p.em(mv(2.5, 0, -.6, math.pi / 2)): grade_(p, 0, 4.6, .1, 1.35, 0x24262a, 0, .13, 'v', 2.3, .008)
    solido(p, 2.42, 2.58, -5.2, -.6, -1, 1.35); a = 5.3; h = 1.36; mureta(p, a, L, h, 0xcfcdc7, 'casca', e=.14, passo=2.6); solido(p, a, L, -.14, 0, -1, h + .1)
    def capa(): p.mat('telha', 0xa0674f, 3); A = [((-.0, .0, .05), (.3, .0, .05), (.3, .09, -.07), (0, .09, -.07)), ((.3, 0, -.19), (0, 0, -.19), (0, .09, -.07), (.3, .09, -.07))]; [p.quad(*q) for q in A]; p.quad((0, -.05, .05), (.3, -.05, .05), (.3, 0, .05), (0, 0, .05))
    [p.peca(('capa',), x, h + .05, 0, capa) for x in np.arange(a + 3.9, L - .25, .3)]; planta(p, 'ligustro', L - .75, -5.6, .62, 1); planta(p, 'buxinho', L - .7, -3.6, 2.6, 1); planta(p, 'azaleia', 8.2, -.7, .9); capim(p, a, L, .05, .25, 9, 8, (.35, .6))
def lilas(p): # e8: casa de tábua lilás desbotada, empena para a rua, puxado de porta dupla à esquerda
    L, D = p.L, p.D; c = 0xb9b5b4; m = 0x65493c; x0 = 3.6; H = 3.15; k = 1.75; w = L - x0; sb = 0x8f8583; te = 0x6f5f56
    corpo(p, x0, L, -D, 0, H, c, [], lados(W2((2, 6), 1.1, 1.2, 1.2, 2, m)), [], lados(W2((1.5, 4.6), 1.1, 1.2, 1.2, 2, m)), mat='casca', suj=.6); duas_aguas(p, x0, L, -D, 0, H, k, .55, te, 'telha', c, 1, 0x4c4038)
    cum = lambda x: H + k * (1 - abs(x - w / 2) / (w / 2)) - .1
    with p.em(mv(x0, 0, 0)): vz(p, 1.0, 1.15, 1.25, 1.45, 2, m, .012); vz(p, 4.75, 1.15, 1.25, 1.45, 2, m, .012); ripas(p, 0, w, 0, cum, sb, .27, ((1, 2.25, 1.1, 2.65), (4.75, 6, 1.1, 2.65))); p.mat('madeira', 0xa89d9a); p.cx(0, w, H - .05, H + .03, 0, .03, 0, 't')
    with p.lado('d', 0, L, -D, 0): ripas(p, 0, D, 0, H, sb, .4, ((2, 3.2, 1.05, 2.35), (6, 7.2, 1.05, 2.35)), .009)
    corpo(p, 0, x0, -6.5, -.1, 2.75, c, [], [], [], [], mat='casca', suj=.6); telha(p, (-.35, 2.75, .35), (x0, 3.3, .35), (x0, 3.3, -6.8), (-.35, 2.75, -6.8), te, 'fibro'); p.mat('madeira', c); [p._p([(0, 2.75, z), (x0, 2.75, z), (x0, 3.25, z)], [(0, 0, s)] * 3, [(0, 0)] * 3, [(0, 1, 2) if s > 0 else (0, 2, 1)]) for z, s in ((-.1, 1), (-6.5, -1))]
    with p.em(mv(0, 0, -.1)): ripas(p, 0, x0, 0, 2.7, sb, .27); p.mat('madeira', 0xb0a4a0); [p.cx(a, b, .03, 2.35, 0, .035, 0, 'tb') for a, b in ((.12, 1.35), (1.4, 2.75))]; p.mat('liso', 0x6f6462); [p.cx(x, x + .012, .05, 2.33, .035, .037, 0, 'tbc') for x in np.arange(.3, 2.7, .22)]
    solido(p, x0, L, -D, 0, -1, 4.4); solido(p, 0, x0, -6.5, -.1, -1, 3)
def agua(p): # e9: casa verde-água de tábua, empena de tábuas cruzadas brancas, varandinha recuada (ficha; lateral na captura s=162)
    L, D = p.L, p.D; c = 0x74bca4; b = 0xe6e6e2; H = 3.0; k = 1.6; sb = 0x3f9c80; F4 = lambda x, y, w, h, n=4: J(x, y, w, h, n=n, cq=b)
    corpo(p, 0, L, -D, 0, H, c, [O_(.12, .05, 3.0, 2.55, 1.7, [P_(1.2, .95, 2.15, pc=b)], fc=c, piso=0x8d5b4b), F4(4.3, 1.0, 2.5, 1.3)], [J(3, 1.1, 1.3, 1.1, n=2, cq=b), J(9, 1.1, 1.3, 1.1, n=2, cq=b)], [J(D - 11.2, 1.1, 1.6, 1.15, n=2, cq=b), J(D - 6.6, 1.1, 1.9, 1.15, n=4, cq=b), J(3, 1.1, 1.3, 1.1, n=2, cq=b)], lados(W2((1.5, 5), 1)), suj=.4)
    duas_aguas(p, 0, L, -D, 0, H, k, .65, 0x96604b, 'telha', b, 1, 0xd9d7cf); ripas(p, 3.2, L, 0, H, sb, .25, ((4.3, 6.8, .9, 2.35),)); vz(p, 1.2, .1, .95, 2.05, 1, b, -1.66)
    with p.lado('e'): ripas(p, 0, D, 0, H, sb, .42, tuple((a, a + w, 1.0, 2.3) for a, w in ((D - 11.2, 1.6), (D - 6.6, 1.9), (3, 1.3))))
    with p.lado('d'): ripas(p, 0, D, 0, H, sb, .42, ((3, 4.3, 1, 2.25), (9, 10.3, 1, 2.25)))
    p.mat('liso', 0xb9bab5); n = 12 # tábuas cruzadas da empena: juntas em diagonal saindo do meio
    for i in range(1, n):
        x = L * i / n; y = H + k * (1 - abs(x - L / 2) / (L / 2)); t = 1 if x < L / 2 else -1; X = x + t * min((y - H) * .8, abs(L / 2 - x)); Y = y - abs(X - x) / .8
        if y - Y > .1: a, q = (x, y - .06), (X, max(H + .03, Y)); d = .012; p.quad(*((u, v, .012) for u, v in ((q[0] - d, q[1]), (q[0] + d, q[1]), (a[0] + d, a[1]), (a[0] - d, a[1])))) 
    p.mat('liso', 0xdcdcd7); p.cx(-.02, L + .02, H - .06, H + .06, 0, .04, 0, 't'); p.cx(L / 2 - .05, L / 2 + .05, H, H + k - .15, 0, .03, 0, 't'); p.mat('liso', b); p.cx(3.05, 3.15, 0, 2.6, -.1, 0, 0, 'b'); p.cx(.12, 3.05, .75, .8, -.06, -.02, 0, ''); [p.cx(x, x + .03, .05, .75, -.055, -.025, 0, 'bc') for x in np.arange(.9, 3, .16)]
    p.mat('concreto', 0x9f988c); p.cx(.1, 3.1, -.6, .05, 0, .9, 0, 'b'); suporte(p, L - .5, 2.8, 0); solido(p, 0, L, -D, 0, -1, 4)
def garagem9(p): # e9: garagem comprida no fundo, mesma cor
    L, D = p.L, p.D; corpo(p, 0, L, -D, 0, 2.5, 0x74bca4, [R_(.5, 3.2, 2.15, pc=0xd4d5d0)], [], [], [PF(1)], suj=.5); telha(p, (-.3, 2.55, .5), (L + .3, 2.55, .5), (L + .3, 3.1, -D - .2), (-.3, 3.1, -D - .2), 0xa19b90, 'fibro'); p.mat('reboco', 0x74bca4); [p._p([(x, 2.5, 0), (x, 2.5, -D), (x, 3.05, -D)], [(s, 0, 0)] * 3, [(0, 0)] * 3, [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((L, 1), (0, -1))]; p.quad((L, 2.5, -D), (0, 2.5, -D), (0, 3.05, -D), (L, 3.05, -D)); solido(p, 0, L, -D, 0, -1, 2.9)
def frente9(p): # e9: grade fina marrom com dois portões, entrada de brita, sacos de lixo na lixeira de arame
    L = p.L; c = 0x4a3530; h = 1.1; mureta(p, 5.2, L, .16, 0x9b948a, 'concreto', e=.12); portao_(p, .15, 3.6, h, c, 2, -.06, .12); portao_(p, 3.75, 4.75, h, c, 1, -.06, .12); grade_(p, 4.85, L - .05, .2, h, c, -.06, .13, 'v', 2.3, .007); solido(p, 0, L, -.12, 0, -1, h)
    tapete(p, 0, 4.6, -10, 0, 'concreto', 0x968f83, .03, 3, 5); tapete(p, 4.6, L, -2.4, -.15, 'grama', 0xffffff, .05, 3); canteiro(p, 8.6, L - .5, -1.4, -.6, 4, 91, 0, ('buxinho', 'vasocapim', 'azaleia'))
    def lix(): p.mat('liso', 0x3b332e); p.cx(-.02, .02, -.3, .7, -.02, .02, 0, 'bc'); [p.cx(-.4, .4, y, y + .02, z - .01, z + .01, 0, 'ed') for y in (.7, 1.0) for z in (-.22, .22)]; [p.cx(x - .008, x + .008, .7, 1.0, z - .008, z + .008, 0, 'bc') for x in np.linspace(-.4, .4, 6) for z in (-.22, .22)]; p.cx(-.4, .4, .69, .71, -.22, .22, 0, '')
    p.peca(('lix',), .45, 0, .45, lix); bola(p, .25, .92, .45, .2, 0xdfdfdb, n=7); bola(p, .6, .95, .42, .22, 0x26272a, n=7); solido(p, .05, .85, .2, .7, -1, 1.1); fx(p, 0x978470, -.7, -.3, 0.0, .3, .35, .65, t='b')
def frente10(p): # e10: mureta escura baixa com tela e postes verdes, portão de tela aberto para o pátio de cimento (captura s=191)
    L = p.L; g = 0x35614a; b = .46; z = -.1; m = 0x77736b
    for a, q in ((0, 4.5), (9.3, L)): mureta(p, a, q, b, m, 'casca', e=.16, passo=2.4); grade_(p, a + .05, q - .03, b + .04, 1.9, g, z, .12, 'q', 2.4); solido(p, a, q, -.18, 0, -1, 1.9)
    def folha_():
        p.mat('liso', g); W = 2.36; [p.cx(*q, -.02, .02, 0, '') for q in ((0, .05, .08, 1.95), (W - .05, W, .08, 1.95), (.05, W - .05, .08, .13), (.05, W - .05, 1.9, 1.95), (.05, W - .05, .95, .99))]; p.mat('tijovidro', 0xc9d2cd); [p.cx(x - .003, x + .003, .13, 1.9, -.003, .003, 0, 'bc') for x in np.arange(.12, W, .1)]
    p.peca(('ft',), 4.52, 0, z, folha_); p.peca(('ft',), 6.92, 0, z, folha_); solido(p, 4.5, 9.3, -.14, -.06, -1, 1.95); pil(p, 4.42, 4.52, -.15, -.05, 2.1, g, 'liso'); pil(p, 9.28, 9.38, -.15, -.05, 2.1, g, 'liso')
    tapete(p, 0, 10.6, -22, 0, 'concreto', 0xa69c8c, .03, 3.6, 4); tapete(p, 10.6, L, -4.4, -.18, 'concreto', 0xa08c78, .03, 3, 6); tapete(p, 0, 3.2, -12, -.2, 'grama', 0xdfe0c4, .045, 3)
    planta(p, 'figueira', 3.1, -7.6, .42, 1); planta(p, 'ligustro', 1.0, -4.0, 1.0, 1); planta(p, 'touceira', 1.6, -1.4, .8); planta(p, 'mata2', 6.0, -23, .6, 1)
    for x, zz, s in ((15.6, -1.4, .55), (17.0, -2.2, .6), (18.6, -1.3, .62), (20.0, -2.1, .56), (21.2, -1.2, .6)): planta(p, 'jeriva', x, zz, s, 1)
    canteiro(p, 17.5, L - .4, -3.2, -.6, 7, 23, 0, ('vasocapim', 'buxinho', 'samambaia')); capim(p, 12, L, -1.6, -.3, 8, 6)
def caminhao(p): # e10: caminhão parado no fundo do pátio com a lona laranja (captura s=191)
    L, D = p.L, p.D; o = 0xd2703a; p.mat('liso', 0x2c2d30); p.cx(.1, L - .1, .55, .8, -D, 0, 0, ''); p.mat('liso', 0x3a3b3e); p.cx(0, L, .8, 1.5, -D + 1.9, 0, 0, 'b'); p.mat('reboco', o); C = [(0, 1.45), (0, 2.6), (.35, 2.95), (L - .35, 2.95), (L, 2.6), (L, 1.45)]
    [p.quad((b[0], b[1], z), (a[0], a[1], z), (a[0], a[1], -D + 1.9), (b[0], b[1], -D + 1.9)) if 0 else p.quad((a[0], a[1], z), (b[0], b[1], z), (b[0], b[1], -D + 1.9), (a[0], a[1], -D + 1.9)) for a, b in zip(C, C[1:]) for z in (.03,)] ; p._p([(x, y, .03) for x, y in C], [(0, 0, 1)] * 6, C, [(0, j + 1, j) for j in range(1, 5)])
    p.mat('liso', 0xb7562b); [p.cx(x, x + .02, 1.5, 2.9, .03, .036, 0, 'tbc') for x in (.8, 1.6)]; p.mat('liso', 0xd9d9d5); p.cx(.1, L - .1, .7, 2.5, -D, -D + 1.7, 0, '')
    def roda(): p.mat('borracha', 0x1c1c1e); p.tubo([(-.13, 0, 0), (.13, 0, 0)], .48, 12, 0, 1)
    for x in (.25, L - .25):
        for z in (-1.2, -2.3, -D + .9): p.peca(('roda',), x, .48, z, roda)
    p.mat('liso', 0xb03a30); [p.cx(x, x + .25, .62, .75, 0, .02, 0, 't') for x in (.15, L - .4)]; solido(p, 0, L, -D, 0, -1, 2.9)
def marromclaro(p): # e10: casa branca de telhas claras, volume alto marrom-terra, varandinha com porta branca (captura s=191)
    L, D = p.L, p.D; w = 0xdfe0e0; m = 0x7b6a61; t = 0xc4b9a0; H = 3.0; zb = -2.2; b = 0xe6e6e2
    corpo(p, 0, L, -D, zb, H, w, [J(1.95, .95, .5, 1.5, n=1, cq=PR), P_(3.0, .95, 2.2, pc=b)], lados(W2((3, 8), 1)), lados(W2((3, 8), 1)), lados(W2((2, 7), 1))); corpo(p, 7.3, L - .1, zb - 1, -1.0, 2.95, w, [], [], [], []); vz(p, 8.3, .95, 1.9, 1.3, 4, b, -.99)
    F = 'fibro'; quatro_aguas(p, 0, L, -D, zb, 3.05, 1.5, .55, t, F, 0xe2ddd0, 0); telha(p, (7.2, 3.0, -.5), (L + .4, 3.0, -.5), (L + .4, 3.95, zb - 1.2), (7.2, 3.95, zb - 1.2), t, F); p.mat('reboco', w); p._p([(L - .1, 2.95, -1.0), (L - .1, 2.95, -3.2), (L - .1, 3.85, -3.2)], [(1, 0, 0)] * 3, [(0, 0)] * 3, [(0, 1, 2)])
    p.mat('reboco', m, 5, 3, 6); p.cx(4.9, 7.3, -.6, 5.1, -4.4, 0, 0, 'b'); p.cx(.55, 1.15, -.6, 4.3, zb, zb + .5, 0, 'b'); p.mat('concreto', 0x6f584d); p.cx(4.85, 7.35, 5.1, 5.18, -4.45, .05, 0, 'b'); p.cx(.5, 1.2, 4.3, 4.37, zb - .02, zb + .55, 0, 'b')
    telha(p, (1.15, 2.72, .1), (4.9, 2.72, .1), (4.9, 3.4, zb + .02), (1.15, 3.4, zb + .02), t, F); p.mat('reboco', w); p.cx(1.2, 4.88, 2.55, 2.66, 0, .08, 0, ''); p.cx(1.2, 1.38, -.6, 2.6, -.12, .06, 0, 'b'); p.mat('ladrilho', 0xb39a86); p.cx(1.2, 4.9, -.6, .03, zb, .1, 0, 'b'); vaso(p, 4.4, -.5, 'vasocapim', .5, 0xdedcd6, .2, .45, .03); arandela(p, 5.2, 2.3, 0)
    solido(p, 0, L, -D, zb, -1, 4); solido(p, 4.9, L, zb, 0 if 0 else -1.0, -1, 3.5); solido(p, 4.9, 7.3, -1, 0, -1, 5.1); solido(p, 1.2, 1.38, -.12, .06, -1, 2.6)
def frente11(p): # e11: muro azul com porteiro, portão branco de correr, grade branca de ripas entre pilares de pedra cinza (captura s=212)
    L = p.L; a = 0xc6d4dc; b = 0xe9ebea; pd = 0x9b9b99; h = 1.95; mureta(p, 0, 1.9, 1.75, a, passo=1.9); p.mat('liso', 0x2f3338); p.cx(1.0, 1.22, 1.05, 1.4, 0, .03, 0, 't'); pil(p, 1.9, 2.05, -.2, .02, 2.2, b)
    def cor(): p.mat('liso', b); W = 3.3; [p.cx(*q, -.02, .02, 0, '') for q in ((0, .06, .08, 2.15), (W - .06, W, .08, 2.15), (.06, W - .06, .08, .14), (.06, W - .06, 2.09, 2.15))]; [p.cx(.06, W - .06, y, y + .1, -.008, .008, 0, 'ed') for y in np.arange(.2, 2.05, .16)]
    p.peca(('cor',), 2.06, 0, -.1, cor); solido(p, 0, L, -.2, 0, -1, h); X = [5.4, 10.2, 15.0, 19.3]
    for x in X: pil(p, x, x + .38, -.3, .06, 2.05, pd, 'pedra'); fx(p, 0xb9b8b4, x - .04, x + .42, 2.05, 2.1, -.34, .1, mt='concreto')
    for i, (q, w) in enumerate(zip(X, X[1:])): mureta(p, q + .38, w, .32, a, passo=2.3); grade_(p, q + .4, w - .02, .36, h, b, -.08, .11, 'v', 2.3, .022)
    tapete(p, 0, 5.4, -3, 0, 'ladrilho', 0xb0aca3, .035, 3); tapete(p, 5.4, L, -2.7, -.2, 'grama', 0xffffff, .05, 3); tapete(p, 8.6, 10.0, -2.7, -.2, 'ladrilho', 0xb8b0a2, .065, 3); planta(p, 'palm', 7.2, -1.3, .42, 1); planta(p, 'palm', 12.6, -1.3, .44, 1); canteiro(p, 13.4, 18.9, -1.0, -.6, 5, 33, 0)
    with p.em(mv(L - .15, 0, -.2, math.pi / 2)): mureta(p, 0, 13, 1.9, a, e=.15, z=.15, passo=3.2)
    solido(p, L - .15, L, -13.2, -.2, -1, 1.9)
def azulzinha(p): # e11: casa azul-clara comprida: garagem, varanda escura, porta de vidro, porta entalhada; platibanda marrom à direita (captura s=212)
    L, D = p.L, p.D; c = 0xbfd5de; H = 2.95; t = 0x84685a; xp = 11.6; b = 0xe6e7e5
    corpo(p, 0, xp, -D, 0, H, c, [O_(.45, .03, 5.2, 2.3, 2.6, [P_(1.2, .9, pc=0x5a4032), J(3.2, .9, 1.7, 1.2, n=2, cq=PR)], fc=0xa9bfc8, piso=0xa8998a), J(6.85, .05, 1.55, 2.3, n=2, cq=0x2f3236, ps=0)], [], lados(W2((3, 7), 1)), lados(W2((2, 7), 1)), suj=.5); corpo(p, xp, L, -D + 1, -.25, 3.3, c, [J(2.65, 1.05, 1.65, 1.0, n=2, cq=0x33373b)], lados(W2((3,), 1)), [], lados(W2((2,), 1)), suj=.5)
    p.mat('liso', 0x2d3034); [p.cx(x, x + .012, .1, 2.3, -.1, -.09, 0, 'tbc') for x in np.arange(7.0, 8.35, .13)] # grade da porta
    def ent(): p.mat('madeira', 0x82593c); p.cx(0, 1.05, 0, 2.2, 0, .05, 0, 't'); p.mat('madeira', 0x65452f); [p.cx(x, x + .3, y, y + h, .05, .065, 0, 't') for x in (.15, .6) for y, h in ((.15, .55), (.8, .5), (1.4, .65))]; p.mat('zinco', 0xb9a66c); p.cx(.92, .97, .95, 1.15, .05, .1, 0, 't'); p.mat('liso', b); [p.cx(*q, 0, .07, 0, 't') for q in ((-.08, 0, 0, 2.28), (1.05, 1.13, 0, 2.28), (0, 1.05, 2.2, 2.28))]
    p.peca(('ent',), xp + .85, .04, -.25, ent); p.mat('reboco', 0x54423c); p.cx(xp - .05, L + .35, 3.05, 3.7, -D + .9, .35, 0, ''); p.mat('zinco', 0x6b6664); p.cx(xp - .06, L + .37, 3.7, 3.74, -D + .88, .37, 0, 'b')
    with p.em(I4): # dois panos de telha com as cumeeiras desencontradas
        for a, q, y, k, z in ((-.45, 5.7, H + .04, 1.5, 0), (5.7, xp - .06, H + .0, 1.3, .12)):
            zb = z + .75; zm = -D / 2; telha(p, (a, y - .1, zb), (q, y - .1, zb), (q, y + k, zm), (a, y + k, zm), t); telha(p, (q, y - .1, -D - .6), (a, y - .1, -D - .6), (a, y + k, zm), (q, y + k, zm), t); cumeeira_(p, (a, y + k, zm), (q, y + k, zm), t); p.mat('reboco', c); [p._p([(x, H - .05, z), (x, H - .05, -D), (x, y + k - .06, zm)], [(s, 0, 0)] * 3, [(0, 0)] * 3, [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((q - .1, 1), (a + .45, -1))]
            p.mat('madeira', 0x4c382e); p.cx(a, q, y - .28, y - .12, z + .7, z + .76, 0, ''); p.cx(a, q, y - .3, y - .27, z, z + .7, 0, 'c')
    p.mat('reboco', b); p.cx(5.6, 5.85, 0, H, 0, .12, 0, 'tb'); p.mat('ladrilho', 0xb5a898); p.cx(0, L, -.6, .02, -.2, .75, 0, 'tb'); solido(p, 0, xp, -D, 0, -1, 4); solido(p, xp, L, -D + 1, -.25, -1, 3.7)
def garagem11(p): # e11: garagem branca de oitão no fim da entrada
    L, D = p.L, p.D; corpo(p, 0, L, -D, 0, 2.55, 0xdfe2e2, [R_(.3, L - .6, 2.2, pc=0xe2e4e3)], [], [], []); duas_aguas(p, 0, L, -D, 0, 2.55, 1.1, .25, 0x8f8577, 'fibro', 0xdfe2e2, 1, 0x8d8578); solido(p, 0, L, -D, 0, -1, 3.3)
def frente12(p): # e12: grade preta baixa, portão largo do corredor, bloquete, iúca encostada no prédio (captura s=234)
    L = p.L; k = 0x24262a; h = 1.25; mureta(p, 5.2, L, .14, 0x8f8a80, 'concreto', e=.12); portao_(p, .3, 4.4, h + .15, k, 1, -.06, .3); pil(p, .16, .28, -.14, .0, 1.6, k, 'liso'); pil(p, 4.42, 4.56, -.14, 0, 1.6, k, 'liso'); fx(p, 0xc9c9c5, 4.58, 5.15, -.3, 1.35, -.14, 0, mt='reboco', t='b'); fx(p, 0x2a2c30, 4.72, 5.0, .95, 1.22, 0, .03, t='t'); grade_(p, 5.2, L - .05, .2, h, k, -.06, .55, 'v', 1.75, .008); p.mat('liso', k); [p.cx(5.2, L - .05, y, y + .025, -.07, -.05, 0, 'ed') for y in (.5, .8)]; solido(p, 0, L, -.14, 0, -1, h)
    tapete(p, 0, 5.6, -24, 0, 'concreto', 0xa29c90, .03, 3.4); tapete(p, 5.6, L, -3.3, 0, 'ladrilho', 0xa19a8e, .035, 3); planta(p, 'jeriva', .9, -2.0, .5, 1); planta(p, 'mata2', 1.2, -6.0, .5, 1); planta(p, 'ligustro', .7, -3.6, .9, 1)
def pedra12(p): # e12: prédio rosado de dois pisos, prumada de pedra escura no meio, sacadas e caixas de concreto em cima (captura s=234)
    L, D = p.L, p.D; c = 0xe0d3c9; cz = 0xb7afa3; b = 0xe8e8e4; F = 3.35; H = 6.75; T = 7.6; xa, xb = 4.15, 5.7; w = W2((3, 7.5), 1.1) + W2((3, 7.5), 4.6)
    corpo(p, 0, L, -D, 0, H, c, [P_(.3, .95, 2.3, pc=0x4b5257), J(2.4, 1.3, .5, 1.3, n=1, cq=PR), J(3.3, 1.3, .5, 1.3, n=1, cq=PR), J(6.35, .95, 1.9, 1.45, n=3, cq=b), J(1.75, F + .1, .8, 2.15, n=1, cq=PR, ps=0), J(6.2, F + .1, 2.4, 2.15, n=4, cq=b, ps=0)], lados(w), lados(w), lados(w), suj=.6)
    vz(p, .85, F + .1, .85, 2.15, 1, b, .01); vz(p, 2.6, F + .1, .85, 2.15, 1, b, .01)
    r = np.random.default_rng(12); p.mat('pedra', 0x463d38, 4); p.cx(xa, xb, -.6, T, 0, .28, 0, 'tb'); n = 15
    def lasc(v): # lascas de pedra de tons diferentes, com relevo
        def f():
            q = np.random.default_rng(v)
            for i in range(3):
                x0 = 0
                while x0 < 1.5: e = min(1.55 - x0, float(q.uniform(.28, .6))); p.mat('pedra', (0x574a42, 0x3a322d, 0x66574d, 0x473d38)[int(q.integers(0, 4))], float(q.integers(0, 9))); d = float(q.uniform(.02, .06)); p.cx(x0 + .01, x0 + e - .01, i * .25 + .01, i * .25 + .24, 0, d, 0, 'tb'); x0 += e
        return f
    [p.peca(('lasc', i % 2), xa, .75 * i + .02, .28, lasc(i % 2)) for i in range(10)]
    for a, q in ((-1.15, xa), (xb, L + 1.15)): # caixas de concreto do alto, com a quina de baixo cortada
        z1 = 1.15; p.mat('casca', cz, 8, 9, 9); C = [(a, -3), (a, z1), (q, z1)] if a < 0 else [(a, z1), (q, z1), (q, -3)]; p.corre([(-.75, H - .1), (-.05, H + .12), (0, H + .16), (0, T), (-.2, T)], C, 0, 0); p.mat('concreto', 0x8f8a80); p.quad((max(a, 0) if a < 0 else a, H - .09, 0), (q if a < 0 else L, H - .09, 0), (q if a < 0 else L, H - .09, .45), (max(a, 0) if a < 0 else a, H - .09, .45)) if 0 else None
        p.mat('concreto', 0x9d978c); x0, x1 = (a + .7, q) if a < 0 else (a, q - .7); p.quad((x0, H - .1, -3), (x1, H - .1, -3), (x1, H - .1, z1 - .7), (x0, H - .1, z1 - .7)); p.mat('zinco', 0x6c6a66); p.cx(a - .02, q + (.02 if a > 0 else 0), T, T + .04, -3, z1 + .03, 0, 'b')
    laje(p, 0, L, -D, 0, T - .1, 0x9b978f); platibanda(p, 0, L, -D, -2.9, H, .6, c); p.peca(('cxd',), 2, T - .1, -7, lambda: cxd(p))
    p.mat('casca', cz, 8, 9, 9); p.cx(-.12, xa, F - .18, F + .06, 0, 1.0, 0, 't'); p.cx(xb, L + .12, F - .18, F + 1.0, .9, 1.0, 0, ''); p.cx(xb, L + .12, F - .18, F + .06, 0, .9, 0, 't'); p.cx(L + .02, L + .12, F + .06, F + 1.0, 0, .9, 0, 'tb'); guarda(p, -.1, xa - .02, F + .06, 1.0, .95, 0x26282c, 5, 'h', 1.4); p.mat('liso', 0x2b2d31); p.quad((-.05, F + .1, .92), (xa - .05, F + .1, .92), (xa - .05, F + .95, .92), (-.05, F + .95, .92))
    p.mat('liso', 0x7a5b4c); p.cx(2.5, 2.9, 2.85, 3.1, 0, .25, 0, 't'); split(p, 3.45, 5.35, 0); p.mat('painel', 0x1f2023, 1); p.cx(L - 2.3, L - .5, 2.55, 3.05, 0, .06, 0, 't'); recado(p, L - 2.1, L - .7, 2.62, 2.98, .06, 0xcf8fa6, 2)
    for x, h, s in ((7.9, 1.6, 3), (8.3, 2.7, 4), (8.1, 3.4, 5)): cano(p, 0x7a6a55, [(x, -.4, .9), (x + .05, h, .95)], .06, 5, 'madeira'); folhas_(p, x + .05, .95, h, 10, .75, .6, .25, s, .14)
    p.mat('liso', 0x2e3135); [p.tubo([(x + .34 * math.cos(a), .36 + .34 * math.sin(a), .5) for a in np.linspace(0, 6.283, 11)], .018, 3) for x in (3.5, 4.4)] if 0 else None
    solido(p, 0, L, -D, 0, -1, T); solido(p, xa, xb, 0, .33, -1, T); solido(p, -.12, L + .12, 0, 1, F - .2, F + 1); solido(p, -1.1, L + 1.1, 0, 1.15, H, T)
def frente13(p): # e13: mureta marrom com grade creme, portão de tábua, rampa do porão (capturas s=234 e ficha)
    L = p.L; m = 0x6f584c; b = 0xe0d6bf; h = .62; portao_(p, .1, 3.5, 1.5, 0x3a4248, 2, -.08, .13); pil(p, 3.55, 3.95, -.3, .05, 1.75, m); p.mat('madeira', 0x74503a); [p.cx(4.0 + i * .2, 4.19 + i * .2, .06, 1.8, -.12, -.07, 0, '') for i in range(5)]; pil(p, 5.05, 5.4, -.3, .05, 1.75, m); mureta(p, 5.4, L, h, m, passo=2.6); grade_(p, 5.42, L - .03, h + .06, 1.5, b, -.07, .12, 'v', 2.4, .014); solido(p, 0, L, -.2, 0, -1, 1.5)
    tapete(p, 0, 3.6, -8, 0, 'concreto', 0xa59d90, .03, 3); tapete(p, 3.6, L, -1.8, -.15, 'ladrilho', 0xa8937f, .035, 3); canteiro(p, 8.4, L - .4, -1.2, -.5, 6, 45, 0, ('buxinho', 'vasocapim', 'azaleia')); planta(p, 'vasorafis', 6.4, -.9, 1.1)
def porao(p): # e13: casa creme de empena larga sobre base marrom, garagem no nível de baixo à esquerda (captura s=234, de lado; resto da ficha)
    L, D = p.L, p.D; c = 0xe6decb; m = 0x6f584c; B = 1.15; H = 4.2; k = 2.0; t = 0x75594d; pj = 0x634536; xg = 3.7
    corpo(p, 0, xg, -D, -2.6, H, c, [R_(.35, 3.0, 2.15, pc=0x7f868b), J(1.0, 2.95, 1.0, 1.0, n=2, cq=pj), J(2.3, 2.95, .8, 1.0, n=2, cq=pj)], [], lados(W2((3, 7), 2.7)), lados(W2((1,), 2.7)))
    corpo(p, xg, L, -D, 0, H, c, [J(.7, B + .75, .42, 1.6, n=1, cq=PR), J(1.75, B + .75, .42, 1.6, n=1, cq=PR), O_(7.85, B + .05, 3.1, 2.4, 1.3, [J(8.1, B + .1, 2.6, 2.2, n=3, cq=PR, ps=0)], fc=c)], lados(W2((3, 7), 2.4)), [], lados(W2((2, 7), 2.4)))
    p.mat('reboco', m); p.cx(xg - .03, L + .03, -.6, B, -D - .03, .03, 0, 'b'); X0 = xg
    with p.em(mv(X0, B, 0)):
        def gp(): p.mat('madeira', pj); p.cx(0, .95, 0, 2.15, 0, .05, 0, 't'); p.mat('liso', 0x3d231a); [p.cx(x, x + .03, .15, 2.0, .05, .08, 0, 'tb') for x in np.arange(.1, .9, .13)]; p.cx(.05, .9, 1.05, 1.12, .05, .09, 0, 't')
        p.peca(('gp',), 2.9, .02, 0, gp); vz(p, 4.6, .85, 2.3, 1.3, 4, pj, .012); telha(p, (2.4, 2.35, 1.1), (4.3, 2.35, 1.1), (4.3, 2.85, .02), (2.4, 2.85, .02), t); p.mat('madeira', 0x4c342a); [p.quad((x, 2.0, .02), (x + .07, 2.0, .02), (x + .07, 2.3, .85), (x, 2.3, .85)) for x in (2.5, 4.15)]
        for i in range(4): J_ = dict(n=1, cq=0xc9ccca, fino=1); janela(p, J_, 7.85 + i * .775, .95, -.08, .775, 1.5) # varanda fechada de vidro
        p.mat('reboco', c); p.cx(7.85, 10.95, .02, .95, -.14, 0, 0, 'tb')
    degraus(p, xg + 2.7, xg + 4.1, B, 5, .22, .28, .03, 0xa08c7c); cano_(p, 0xdcd3bd, [(xg + 4.15, B - .1, .1), (xg + 4.15, 0.1, 1.45)], .02, .9)
    p.mat('reboco', 0xd8cfba); p.cx(-.1, xg, 2.42, 2.6, -2.6, -1.3, 0, 't'); grade_(p, -.1, xg - .02, 2.62, 3.42, 0x3a3f44, -1.36, .13, 'v', 1.9, .008); duas_aguas(p, 0, L, -D, 0, H, k, .7, t, 'telha', c, 1, 0x4c342a); p.mat('madeira', 0xb9a88e); p.quad((0, H - .02, -2.6), (xg, H - .02, -2.6), (xg, H - .02, .0), (0, H - .02, .0)); pil(p, 0, .22, -.25, 0, H, c)
    p.mat('madeira', 0x3d2a22); p.disco(L / 2, H + .95, .02, .28, 12); p.cx(xg, L, H - .05, H + .04, 0, .03, 0, 't'); solido(p, 0, xg, -D, -2.6, -1, 5); solido(p, xg, L, -D, 0, -1, 5.4)
def discreta(p): # e14 e d14: casa térrea simples; e14 sem referência de fachada (só planta e telhado da aérea)
    e = p.nome.startswith('e14'); L, D = p.L, p.D; c = 0xe0d8c6 if e else 0xdfc98f; pj = 0xdedcd4 if e else 0x6d4632; t = 0x7c6557 if e else 0x6e5347; H = 2.95
    if e: corpo(p, 0, L, -D, 0, H, c, [J(1.0, 1.0, 1.7, 1.15, n=2, cq=pj), P_(3.9, .95, pc=0x7a5a42), J(6.0, 1.0, 1.7, 1.15, n=2, cq=pj)], lados(W2((2.5, 6.5))), lados(W2((2.5, 6.5))), lados(W2((2,)))); p.mat('concreto', 0xa79f92); p.cx(3.5, 5.2, -.6, .03, 0, 1.2, 0, 'b'); telha(p, (3.4, 2.4, 1.3), (5.3, 2.4, 1.3), (5.3, 2.8, .02), (3.4, 2.8, .02), t)
    else:
        corpo(p, 0, L, -D, -2.0, H, c, [P_(1.0, .95, pc=pj), J(3.2, .95, 1.8, 1.2, n=2, cq=pj)], lados(W2((3, 7), c=pj)), lados(W2((3, 7), c=pj)), lados(W2((2,)))); p.mat('ladrilho', 0xa07f6c); p.cx(0, L, -.7, .03, -2, 0, 0, 'b'); [pil(p, x, x + .2, -.2, 0, H - .15, 0xe6dfc8) for x in (0, L / 2 - .1, L - .2)]; p.mat('reboco', c); p.cx(0, L, H - .2, H, -.2, 0, 0, ''); p.mat('madeira', 0xc9b98c); p.quad((0, H - .1, -2), (L, H - .1, -2), (L, H - .1, -.2), (0, H - .1, -.2)); mureta(p, .2, L / 2 - .1, .7, c, e=.12, y0=0)
    duas_aguas(p, 0, L, -D, 0, H, 1.45, .6, t, 'telha', c, 1, 0x54402f); solido(p, 0, L, -D, 0 if e else -2, -1, 3.8); solido(p, .2, L / 2, -.12, 0, -1, .7) if not e else None
def frente14(p): # e14: muro claro baixo com grade; sem referência de fachada
    L = p.L; b = 0xdcd8cc; mureta(p, 0, 4.6, .7, b); grade_(p, 0, 4.6, .75, 1.35, 0x8d8f8c, -.07, .13, 'v', 2.3, .008); portao_(p, 4.7, 8.0, 1.35, 0x8d8f8c, 2, -.07, .13); mureta(p, 8.1, L, .7, b); grade_(p, 8.1, L, .75, 1.35, 0x8d8f8c, -.07, .13, 'v', 2.3, .008); solido(p, 0, L, -.18, 0, -1, 1.35); tapete(p, 0, 4.6, -1.6, -.15, 'grama', 0xffffff, .05); tapete(p, 4.6, 8.1, -6, 0, 'concreto', 0xaaa294, .03, 3); tapete(p, 8.1, L, -2, -.15, 'grama', 0xffffff, .05, 3); canteiro(p, .4, 4.2, -1.2, -.5, 4, 52, 0, ('buxinho', 'vasocapim')); planta(p, 'ligustro', L - 1.5, -1.5, 1.0)
# ---------- lado sudoeste ----------
def torre8(p): # d8: base marrom-rosada com faixas brancas de garagem, lojas de vidro no alto da escada, torre recuada (capturas s=153 e 173)
    L, D = p.L, p.D; m = 0x8f8078; b = 0xe3e2de; g = 0x8b8d8f; T = 3.75; P1 = 12.6; pb = .55; ZF = 1.35; zr = -1.3
    vs = [O_(1.0, .02, 1.8, 2.9, 1.2, [P_(1.35, .95, 2.2, pc=0x6b5a52)], fc=0xb09a8e, piso=0xb9ada0), V_(4.65, .05, 2.6, 2.95, n=2, pf=1, cq=0xc9cccb, ramo=3), V_(7.45, .05, 2.6, 2.95, n=2, pf=1, cq=0xc9cccb, ramo=3), V_(10.75, .05, 2.65, 2.95, n=2, cq=0xc9cccb, ramo=3), R_(13.8, 2.7, 2.8, pc=0xe4e5e3), V_(16.9, .05, 1.3, 3.3, n=1, cq=b, ramo=3)]
    parede(p, 0, L, p.low, T, 0xc3b1a5, vs, suj=.5); p.mat('painel', 0x1e2127, 1); p.cx(2.95, 4.35, 1.9, 2.85, 0, .06, 0, 't'); recado(p, 3.1, 4.2, 2.0, 2.75, .06, 0xb9bdc4, 3)
    # faixas brancas com leve barriga e o vão escuro da garagem atrás, com cobogó
    for i, (y0, y1) in enumerate(((3.55, 4.35), (6.0, 7.0), (8.55, 9.6))):
        C = [(-.0, 0)] + [(L * t, ZF - .35 + .35 * math.sin(math.pi * t)) for t in np.linspace(.0, 1, 9)] + [(L, 0)]; p.mat('reboco', b, 5, 9, 99); p.corre([(-.55, y0), (-.12, y0 + .12), (0, y0 + .3), (0, y1), (-.25, y1)], C, 0, 0, dens=0); p.mat('concreto', 0xc4c1b8); A = np.array([[(x, y0 + .01, z - .5), (x, y0 + .01, zr)] for x, z in C[1:-1]]); p.fita(A, [x for x, _ in C[1:-1]], [0, 1], inv=1); p.fita(A + [0, y1 - y0 - .05, .3 - .5], [x for x, _ in C[1:-1]], [0, 1])
    p.mat('reboco', 0x8b8c8d); p.quad((.9, T, zr), (L - .9, T, zr), (L - .9, 10.4, zr), (.9, 10.4, zr))
    def cob(): p.mat('liso', 0x54565a); [p.cx(x, x + .09, .05, .95, 0, .012, 0, 'tedcb') for x in np.arange(.06, 1.35, .17)]
    for y in (4.6, 7.2, 9.35): [p.peca(('cob',), 1.0 + i * 1.38, y, zr, cob) for i in range(int((L - 2) / 1.38))]
    p.mat('pastilha', m, 4, 9, 99); [p.cx(a, q, T, 10.4, zr, .95, 0, 'tb') for a, q in ((0, .9), (L - .9, L))]; p.cx(0, L, 10.4, P1, zr, 1.0, 0, 't'); p.mat('reboco', b); p.cx(-.03, L + .03, P1, P1 + .15, -D, 1.04, 0, 'b'); [p.cx(a, q, p.low, 3.6, 0, .25, 0, 'tb') for a, q in ((-.02, .5), (10.2, 10.6), (L - .35, L))]
    for q in 'de':
        with p.lado(q, z1=0): parede(p, 0, D, p.low, 5.2, g, (), suj=1.0); parede(p, 0, D, 5.2, P1, m, (), mat='pastilha', base=0, suj=.8)
    with p.lado('f'): parede(p, 0, L, p.low, P1, 0xb9b4ac, [PF(3)])
    laje(p, 0, L, -D, 1.0, P1 + .02)
    # torre
    x0, x1, z0, z1 = 2.2, L - 2.2, -D + .8, -3.6; N = 6; fh = 2.95; W, DD = x1 - x0, z1 - z0; Y = [P1 + i * fh for i in range(N)]; HT = P1 + N * fh
    fr = [v for y in Y for v in (J(1.0, y + .25, 2.6, 2.2, n=3, cq=0x33373b, ps=0), J(W - 3.6, y + .25, 2.6, 2.2, n=3, cq=0x33373b, ps=0), J(W / 2 - .6, y + 1.05, 1.2, 1.1, n=2))]; ld = lambda: [v for y in Y for v in (J(1.6, y + 1.0, 1.3, 1.15, n=2, cq=0x4a4e52), J(DD - 3.2, y + 1.0, 1.5, 1.15, n=2, cq=0x4a4e52))]
    corpo(p, x0, x1, z0, z1, HT, 0xdcdbd7, lados(fr), lados(ld()), lados(ld()), lados([v for y in Y for v in (J(2.5, y + 1, 1.4, 1.1, n=2), J(W - 4, y + 1, 1.4, 1.1, n=2))]), y0=P1, suj=.7)
    def sac(): p.mat('reboco', b); p.cx(0, 3.3, -.12, .5, 0, 1.25, 0, 't'); p.mat('vidro', 0xffffff, 54.5, 9, 9); p.quad((.05, .5, 1.2), (3.25, .5, 1.2), (3.25, 1.15, 1.2), (.05, 1.15, 1.2)); p.mat('alu', 0xc9cccc); p.cx(.02, 3.28, 1.15, 1.19, 1.17, 1.23, 0, '')
    [p.peca(('sac',), x, y, z1, sac) for y in Y for x in (x0 + .65, x1 - 3.95)]; p.mat('pastilha', m, 4, 9, 99); p.cx(x0 + W / 2 - 1.0, x0 + W / 2 + 1.0, P1, HT + .8, z1, z1 + .35, 0, 'tb'); vj = lambda y: p.peca(('vj',), x0 + W / 2 - .6, y + 1.0, z1 + .36, lambda: (p.mat('vidro', 0xffffff, 41.5, 1.2, 1.1), p.quad((0, 0, 0), (1.2, 0, 0), (1.2, 1.1, 0), (0, 1.1, 0)), p.mat('alu', 0xd4d6d6), p.cx(.58, .62, 0, 1.1, 0, .02, 0, 'tbc'))); [vj(y) for y in Y]
    for q in 'de': # prumada marrom com sacadinhas na lateral (captura s=173)
        with p.lado(q, x0, x1, z0, z1):
            u = DD / 2 - 2.0; p.mat('pastilha', m, 4, 9, 99); p.cx(u, u + 4.0, P1 + .8, HT + .5, 0, .5, 0, 't')
            def bay(): p.mat('borracha', 0x24272b); p.quad((.3, .3, .515), (2.0, .3, .515), (2.0, 2.4, .515), (.3, 2.4, .515)); p.mat('reboco', m); p.cx(.2, 2.1, -.1, .85, .5, 1.1, 0, 't'); p.mat('vidro', 0xffffff, 28.5, 1.2, 1.2); p.quad((2.5, .9, .515), (3.6, .9, .515), (3.6, 2.05, .515), (2.5, 2.05, .515))
            [p.peca(('bay',), u, y + .1, 0, bay) for y in Y]
    platibanda(p, x0, x1, z0, z1, HT, .8, 0xdcdbd7); p.mat('reboco', m); p.cx(x0 + W / 2 - 2.4, x0 + W / 2 + 2.4, HT, HT + 2.8, (z0 + z1) / 2 - 3, (z0 + z1) / 2 + 3, 0, 'b')
    # escada, corrimões, floreira da cica e rampa
    p.mat('concreto', 0xb9b0a2); p.cx(-.0, 13.6, -1.6, .01, 0, .9, 0, 'tb'); p.cx(16.7, L, -1.6, .01, 0, .9, 0, 'tb'); solido(p, 0, 13.6, 0, .9, -2, .01); solido(p, 16.7, L, 0, .9, -2, .01); degraus(p, 4.4, 8.6, .0, 5, .15, .3, .9, 0xc3b5a3); [cano_(p, 0xe6e6e3, [(x, 0, .5), (x, -.02, .95), (x, -.7, 2.3)], .022, .9) for x in (4.45, 8.55)]; cano_(p, 0xe6e6e3, [(8.7, 0, .8), (10.2, 0, .8), (11.8, 0, .8), (13.4, 0, .8)], .022, .9); solido(p, 8.7, 13.5, .75, .85, -1, .9); [solido(p, x - .03, x + .03, .5, 2.3, -1, .8) for x in (4.45, 8.55)]
    p.mat('concreto', 0xb5aea2); p.quad((13.7, .01, 0), (13.7, -.68, 4.2), (16.6, -.68, 4.2), (16.6, .01, 0)); [p.quad((x, -1.4, 0), (x, -1.4, 4.2), (x, -.68, 4.2), (x, .01, 0)) if s < 0 else p.quad((x, -1.4, 4.2), (x, -1.4, 0), (x, .01, 0), (x, -.68, 4.2)) for x, s in ((13.7, -1), (16.6, 1))]; [solido(p, 13.7, 16.6, .7 * i, .7 * i + .7, -2, -.115 * i - .06) for i in range(6)]
    p.mat('reboco', 0xc9c7c2); p.cx(2.0, 4.1, -1.4, .05, .9, 2.4, 0, 'b'); solido(p, 2.0, 4.1, .9, 2.4, -2, .05); p.mat('grama', 0xb9b04a); p.quad((2.1, .06, 2.3), (4.0, .06, 2.3), (4.0, .06, 1.0), (2.1, .06, 1.0)); cica(p, 3.05, 1.65, .85, 4, .05)
    p.mat('reboco', 0xa9a49c); p.cx(-.3, 1.6, -1.4, .95, 1.2, 1.75, 0, 'b'); p.mat('concreto', 0x8d897f); p.cx(-.4, 1.7, .95, 1.03, 1.1, 1.9, 0, ''); p.mat('alu', 0x8f9598); [p.cx(a, a + .5, -.55, .75, 1.75, 1.79, 0, 't') for a in (-.2, .4, 1.0)]; p.mat('liso', 0xdfe0dc); [p.cx(a, a + .14, .35, .5, 1.79, 1.795, 0, 't') for a in (-.05, .55, 1.15)]; solido(p, -.4, 1.7, 1.1, 1.9, -2, 1.03)
    solido(p, 0, L, -D, 0, -2, P1); solido(p, 0, L, 0, 1.3, 3.55, P1); solido(p, x0, x1, z0, z1, P1, HT)
def frente8d(p): # d8: calçada larga de placas até a escada
    L = p.L; terra(p, np.linspace(0, L, 8), (0, -1.5, -2.8), lambda x, z: .2 + .08 * z / 2.8, 'ladrilho', 0xb3ab9d)
def frente9d(p): # d9: mureta clara com vidros e pilaretes, pilar das caixas, gramado com palmeira, portão branco à direita (captura s=173)
    L = p.L; b = 0xdcd9d2; g = 9.6; pil(p, 0, 1.25, -.3, .05, 1.75, 0xe0dfda); fx(p, 0x7d8286, .35, .85, 1.05, 1.4, .05, .07, t='t'); fx(p, 0x2b2d31, .5, .75, .6, .85, .05, .16, t='t'); mureta(p, 1.25, g, .55, b, passo=2.8); X = np.linspace(1.35, g - .1, 5)
    for x in X: fx(p, 0xe9e9e6, x - .07, x + .07, .5, 1.35, -.16, -.02, mt='reboco', t='b')
    p.mat('tijovidro', 0xc9d6d3); [p.cx(a + .1, q - .1, y, y + .02, -.1, -.08, 0, '') for a, q in zip(X, X[1:]) for y in (.68, 1.25)]; solido(p, 0, g, -.2, 0, -1, 1.35); pil(p, g, g + .35, -.3, .05, 1.8, b); portao_(p, g + .4, L - .3, 1.7, 0xe6e6e3, 1, -.1, .12, 1); solido(p, g, L, -.15, -.05, -1, 1.7); pil(p, L - .28, L, -.3, .05, 1.8, b)
    tapete(p, .1, g, -7.4, -.2, 'grama', 0xffffff, .05, 3); tapete(p, g, L, -7.4, 0, 'concreto', 0xb3ada2, .035, 3); planta(p, 'palm', 2.7, -3.2, .72, 1); planta(p, 'buxinho', 1.0, -4.4, 2.2, 1); tapete(p, 4.6, 5.8, -7.4, -.2, 'ladrilho', 0xb9b3a8, .07, 2.5); canteiro(p, 6.2, 9.2, -7.2, -6.7, 4, 62, 0, ('buxinho', 'vasocapim', 'samambaia'))
def cinza9(p): # d9: casa térrea cinza-clara de quatro águas, portão branco de garagem à direita (captura s=173)
    L, D = p.L, p.D; c = 0xc2c0bc; b = 0xe4e4e0; H = 2.95
    corpo(p, 0, L, -D, 0, H, c, [J(.9, .95, 1.7, 1.25, n=2, cq=b), J(3.9, .05, 2.2, 2.3, n=3, cq=b, ps=0), P_(6.6, .95, 2.3, pc=0x3b2f2c), R_(8.0, 2.6, 2.35, pc=b)], lados(W2((3, 8))), lados(W2((3, 8))), lados(W2((2, 7)))); quatro_aguas(p, 0, L, -D, 0, 3.0, 1.6, .7, 0x7d8082, 'fibro', 0xdcdad4, 0); p.mat('reboco', b); p.cx(7.75, 7.95, 0, 2.7, 0, .15, 0, 'tb'); p.mat('liso', b); [p.cx(3.9 + k, 4.45 + k, .1, 2.3, -.24, -.22, 0, 'tedcb') for k in (0, 1.62)] if 0 else None; p.mat('ladrilho', 0xb0aaa0); p.cx(3.2, 7.8, -.7, .02, 0, 1.2, 0, 'b'); arandela(p, 6.35, 2.0); solido(p, 0, L, -D, 0, -1, 4)
def edicula9(p): # d9: telheiro branco do fundo (só aérea)
    L, D = p.L, p.D; corpo(p, 0, L, -D, 0, 2.6, 0xd9d8d2, [R_(1, 3, 2.2, pc=0xd0d1cd), P_(6)], [], [], []); telha(p, (-.3, 2.65, .5), (L + .3, 2.65, .5), (L + .3, 3.0, -D - .3), (-.3, 3.0, -D - .3), 0xd0d2d0, 'fibro'); solido(p, 0, L, -D, 0, -1, 2.8)
def igreja10(p): # d10: três pisos de frente levemente ondulada, faixas de pastilha marrom-lilás e vidro corrido (captura s=173)
    L, D = p.L, p.D; b = 0xe3e2de; m = 0x7b7170; F = [(3.35, 4.45, 1), (4.45, 6.55, 0), (6.55, 7.65, 1), (7.65, 9.7, 0), (9.7, 11.1, 1)]; T = 11.1; n = 10
    corpo(p, 0, L, -D, -.7, 3.4, b, [V_(1.6, .3, 2.3, 2.75, n=2, pf=1, cq=0x3b3f42, ramo=3), V_(7.6, .05, 2.3, 3.0, n=2, pf=1, cq=0x3b3f42, ramo=3)], lados(W2((4, 9), 1.5)), lados(W2((4, 9), 1.5)), [PF(3)], suj=.5)
    corpo(p, 0, L, -D, -.7, T - .2, b, [], lados([v for y in (5, 8.1) for v in W2((3.2, 14, 18), y)]), lados([v for y in (5, 8.1) for v in W2((3, 7, 14, 18), y)]), lados([v for y in (5, 8.1) for v in W2((2, 5, 8), y)]), y0=3.4)
    zf = lambda x: .18 + .28 * math.sin(math.pi * (x / L)) + .1 * math.sin(3 * math.pi * x / L); X = np.linspace(0, L, n + 1); C = [(x, zf(x)) for x in X]; seg = list(zip(C, C[1:]))
    for i, (y0, y1, k) in enumerate(F):
        if k: p.mat('pastilha', m, 4, 9, 99); p.corre([(-.02, y0), (0, y0), (0, y1), (-.3, y1)], [(-.0, -.7)] + C + [(L, -.7)], 0, 0)
        else:
            for j, ((xa, za), (xb, zb)) in enumerate(seg):
                with p.em(mv(xa, 0, za - .12, math.atan2(-(zb - za), xb - xa))): w = math.dist((xa, za), (xb, zb)); vidro(p, 0, w, y0, y1, 0, 99, 99, limpo(j * 3 + i + .5), 49.5 - w / 2)
            p.mat('alu', 0x2c2f33); [p.cx(x - .025, x + .025, y0, y1, zf(x) - .13, zf(x) - .08, 0, 'tbc') for x in X[1:-1]]; p.mat('reboco', b); p.cx(L / 2 - .12, L / 2 + .12, y0, y1, -.6, zf(L / 2) - .03, 0, 'tb'); [p.cx(a, a + .18, y0, y1, -.7, zf(a) - .02, 0, 'tb') for a in (0, L - .18)]
            p.mat('liso', 0xe3e4e3); p.corre([(-.04, y0 + .3), (.03, y0 + .3), (.03, y0 + .4), (-.04, y0 + .4), (-.04, y0 + .3)], C, 0, 0)
    p.mat('concreto', 0xd3d1cb); A = np.array([[(x, 3.36, z), (x, 3.36, -.7)] for x, z in C]); p.fita(A, X, [0, 1], inv=1); p.fita(A + [0, T - 3.36, 0], X, [0, 1]); p.mat('zinco', 0x8f9294); p.corre([(-.3, T), (.03, T), (.03, T + .05), (-.3, T + .05)], C, 1, 0); platibanda(p, 0, L, -D, -.7, T - .3, .35, b); [p.peca(('cxd',), x, T - .3, -12, lambda: cxd(p)) for x in (4, 6)]
    p.mat('reboco', b); p.tubo([(L / 2 - .3, -1.2, .05), (L / 2 - .3, 3.36, .05)], .2, 10); [p.cx(a, q, 3.02, 3.36, -.69, -.4, 0, 'tb') for a, q in ((1.5, 4.0), (7.5, 10.0))]
    # cartazes pretos nas portas, sem texto que não se leu
    for x in (.7, 4.35, 6.75, 10.3): p.mat('liso', 0x1f2023); p.cx(x, x + .7, 1.0, 2.35, -.7, -.67, 0, 't'); p.mat('liso', 0xc9a45a); p.cx(x + .1, x + .6, 2.05, 2.13, -.67, -.66, 0, 't')
    texto(p, 'CULTOS', 4.7, 1.8, .13, -.67, 0xe4e2da, 'reta', larg=.52); texto(p, 'CULTOS', 7.1, 1.8, .13, -.67, 0xe4e2da, 'reta', larg=.52)
    # bloco das sacadas marrons no lado direito
    with p.lado('d', 0, L, -D, -.7):
        p.mat('pastilha', m, 4, 9, 99); p.cx(6.4, 9.6, 3.4, 10.4, 0, .5, 0, 't'); p.mat('borracha', 0x26282b); [p.quad((6.8, y, .51), (9.2, y, .51), (9.2, y + 1.3, .51), (6.8, y + 1.3, .51)) for y in (5.2, 8.4)]; p.mat('reboco', b); [p.cx(6.4, 9.6, y, y + .12, .5, .62, 0, 't') for y in (3.4, 6.6, 9.9)]
    # patamar, escada, canteiro e corrimões
    p.mat('concreto', 0xb5afa4); p.cx(0, L, -1.8, .01, -.7, .9, 0, 'tb'); solido(p, 0, L, -.7, .9, -2, .01); degraus(p, 8.0, 10.4, 0, 6, .16, .28, .9, 0xb9b2a6); w = 0xe6e6e3; [cano_(p, w, [(x, 0, .55), (x, 0, .9), (x, -.9, 2.55)], .024, .9) for x in (8.0, 10.45)]; [solido(p, x - .03, x + .03, .5, 2.5, -2, .7) for x in (8.0, 10.45)]; cano_(p, w, [(x, 0, .8) for x in (.15, 2.7, 5.3, 7.9)], .024, .9); solido(p, .1, 7.9, .76, .84, -1, .9)
    p.mat('pedra', 0xa7978a); p.cx(0, 7.7, -1.8, -.35, .9, 2.1, 0, 'b'); solido(p, 0, 7.7, .9, 2.1, -2, -.35); p.mat('grama', 0xffffff); p.quad((.12, -.34, 2.0), (7.6, -.34, 2.0), (7.6, -.34, .95), (.12, -.34, .95)); [planta(p, 'buxinho', x, 1.5, 1.2, 1) for x in (.8, 2.0, 3.4, 4.9, 6.4)]
    solido(p, 0, L, -D, -.7, -2, T); solido(p, 0, L, -.7, .5, 3.35, T); solido(p, L / 2 - .5, L / 2 - .1, -.15, .25, -1, 3.4)
def garagem10(p): # d10: portão branco de garagem recuado, na lateral
    L, D = p.L, p.D; corpo(p, 0, L, -D, 0, 2.95, 0xdedcd6, [R_(.35, L - .6, 2.45, pc=0xe4e5e3)], [], [], [PF(.6)]); platibanda(p, 0, L, -D, 0, 2.9, .2, 0xb8aca2); solido(p, 0, L, -D, 0, -1, 3.1); fx(p, 0x2c2e31, .08, .25, 1.3, 1.6, 0, .05, t='t')
def frente10d(p): # d10: piso cinza até o prédio, rampa escura da garagem, faixa vermelha
    L = p.L; q = L - 3.2; terra(p, np.linspace(0, q, 6), (0, -1.2, -2.2), lambda x, z: .19 + .04 * z, 'ladrilho', 0x8d8a85); tapete(p, q, L, -4.0, 0, 'ladrilho', 0x6f6d6b, .05, 2)
    with p.em(mv(L - .02, 0, 0, math.pi / 2)): mureta(p, 0, 4, .9, 0xb08a78, 'tijolo', e=.12, passo=2)
    solido(p, L - .14, L, -4, 0, -1, .9)
HM = 1.3
def plato(z): return HM - .95 * min(1, -z / 12) # altura do terreno alto por cima do chão do jogo, que já sobe para o fundo
def terraco(p, x0, x1, D, nx, grama=0xffffff):
    Z = [0, -2, -4, -6, -8, -10, -D]; X = np.linspace(x0, x1, nx + 1); terra(p, X, Z, lambda x, z: plato(z) if z > -D + .1 else .02, 'grama', grama)
    for x, s in ((x0, -1), (x1, 1)):
        p.mat('pedra', 0x8b8880, 2)
        for a, b in zip(Z[:-2], Z[1:-1]): q = [(x, -.4, b), (x, -.4, a), (x, plato(a) + .06, a), (x, plato(b) + .06, b)]; p.quad(*(q if s < 0 else (q[1], q[0], q[3], q[2])))
    for a, b in zip(X, X[1:]):
        for u, v in zip(Z[:-1], Z[1:]): solido(p, float(a), float(b), v, u, -1.5, plato((u + v) / 2) - (.35 if v == -D else 0))
def arrimo(p, x0, x1, h, c=0x978780): # muro de pedra rosada em fiadas desiguais de pedra talhada (captura s=234)
    n = round((x1 - x0) / 3.6); W = (x1 - x0) / n
    def f(v):
        def g():
            r = np.random.default_rng(v + 5); p.mat('concreto', 0x5d5550); p.quad((0, -.3, 0), (W, -.3, 0), (W, h, 0), (0, h, 0)); y = -.24
            while y < h - .05:
                Y = min(h, y + float(r.uniform(.2, .31))); Y = h if h - Y < .14 else Y; X = [0]
                while X[-1] < W: e = X[-1] + float(r.uniform(.42, .95)); X.append(e if W - e > .35 else W)
                for a, b in zip(X, X[1:]):
                    k = float(r.uniform(.86, 1.12)); q = float(r.uniform(-6, 9)); p.mat('concreto', sum(max(0, min(255, int((c >> s & 255) * k + (q if s == 16 else 0)))) << s for s in (16, 8, 0)), float(r.integers(0, 90))); d = float(r.uniform(.03, .07)); m = .022; A = [(a + .006, y + .005), (b - .006, y + .005), (b - .006, Y - .005), (a + .006, Y - .005)]; F = [(a + m + float(r.uniform(0, .02)), y + m), (b - m, y + m + float(r.uniform(0, .02))), (b - m - float(r.uniform(0, .02)), Y - m), (a + m, Y - m)]
                    p.quad(*((u, w, d) for u, w in F)); [p.quad((*A[i], .003), (*A[(i + 1) % 4], .003), (*F[(i + 1) % 4], d), (*F[i], d)) for i in range(4)]
                y = Y
        return g
    for i in range(n): p.peca(('arr', i % 2), x0 + i * W, 0, -.04, f(i % 2))
    p.mat('concreto', c); p.quad((x0, h, 0), (x1, h, 0), (x1, h, -.35), (x0, h, -.35)); [p.quad(*(q if s > 0 else q[::-1])) for x, s in ((x1, 1), (x0, -1)) for q in (((x, -.4, 0), (x, -.4, -.35), (x, h, -.35), (x, h, 0)),)]; solido(p, x0, x1, -.35, .03, -1, h)
def moita(p, k): # folhagem da cerca viva: k=0 amarela, k=1 verde
    r = np.random.default_rng(k + 3); K = ((0xf0e678, 0xd9cf5c, 0xb9b84e), (0x6f8f45, 0x86a85a, 0x56743a))[k]
    for i in range(46): x, y, z, a = (float(r.uniform(*q)) for q in ((0, 1.3), (.05, 1.0), (.05, .5), (0, 6.28))); e = float(r.uniform(.24, .4)); u, v, o = np.array([math.cos(a), math.sin(a), .4]) * e * .5, np.array([-math.sin(a), math.cos(a), .3]) * e * .3, np.array([x, y, z]); p.mat('grama', K[i % 3]); p.quad(o - u, o - v, o + u, o + v)
def horta(p): # d11: terreno alto vazio, arrimo de pedra rosada com cerca viva amarela e verde, canteiros de horta e arvoretas (ficha e captura s=234)
    L = p.L; D = 14; arrimo(p, 0, L, HM + .06); terraco(p, 0, L, D, 9, 0xe9ead0); r = np.random.default_rng(8); hb = L - 27
    for i, x in enumerate(np.arange(hb, L - .4, 1.15)): # cerca viva de duas cores
        p.peca(('moita', i % 2), float(x), HM, -1.0, lambda i=i: (moita(p, i % 2), p.mat('grama', (0xc2bb52, 0x4a6632)[i % 2]), p.cx(.1, 1.2, 0, .7, .0, .32, 0, 'b')), mv(-.6, 0, 0))
    solido(p, hb - .5, L, -1.1, -.4, -1, HM + .9)
    def leira(): p.mat('casca', 0x7a5c44); p.cx(0, 7, 0, .16, -.45, .45, 0, 'b'); q = np.random.default_rng(2); [tufo_(p, q, .5 + k * .85) for k in range(8)]
    def tufo_(p, q, x): p.mat('grama', VERDES[int(q.integers(0, 4))]); [p.quad((x, .14, 0), (x + .13 * math.cos(a), .3, .13 * math.sin(a)), (x + .22 * math.cos(a + .3), .33, .22 * math.sin(a + .3)), (x + .13 * math.cos(a + .7), .26, .13 * math.sin(a + .7))) or p.quad((x + .13 * math.cos(a + .7), .26, .13 * math.sin(a + .7)), (x + .22 * math.cos(a + .3), .33, .22 * math.sin(a + .3)), (x + .13 * math.cos(a), .3, .13 * math.sin(a)), (x, .14, 0)) for a in (0, 1.6, 3.1, 4.7)]
    for x in (10, 18.5): [p.peca(('leira',), x, plato(z) + .0, z, leira) for z in (-3.4, -4.9, -6.4, -7.9)]
    for t, x, z, s in (('ligustro', 1.8, -3.2, 1.2), ('ligustro', 4.6, -5.6, 1.5), ('extremosa', 7.4, -9.4, .9), ('ligustro', 28.5, -8.6, 1.3), ('mata2', 32, -11.5, .6)): planta(p, t, x, z, s, 0)
    planta(p, 'palm', 3.0, -2.4, .3, 1); planta(p, 'mata2', 9, -17, .7, 1); planta(p, 'mata2', 20, -18, .8, 1); planta(p, 'ligustro', 26, -16, 1.4, 1); planta(p, 'mata2', 31.5, -20, .7, 1)
def subida(p): # entre o terreno e a casa d12: portão branco de ripas e a entrada, com arrimo de bloco cinza dos lados
    L = p.L; portao_(p, .05, L - .05, 1.35, 0xe6e6e3, 1, -.12, .11); p.mat('liso', 0xe6e6e3); [p.cx(.1, L - .1, y, y + .05, -.1, -.07, 0, '') for y in (.55, .95)]; solido(p, 0, L, -.18, -.06, -1, 1.35); terra(p, np.linspace(0, L, 3), (0, -2, -5, -8, -11, -14), lambda x, z: .04, 'concreto', 0xa3937f)
def pomar12(p): # d12: arrimo de pedra rosada, gramado, cica e fila de buxos
    L = p.L; arrimo(p, 0, L, HM + .06); terraco(p, 0, L, 14, 4); cica(p, 2.6, -1.9, .95, 9, HM - .15); [p.peca(('bx',), 6.4 + i * .82, plato(-1.6 - .14 * (i % 3)) + .2, -1.6 - .14 * (i % 3), lambda: tufoboll(p, .38)) for i in range(8)]; [p.peca(('bx',), 8.6 + i * .8, plato(-.9) + .18, -.9, lambda: tufoboll(p, .38)) for i in range(5)]; planta(p, 'vasocapim', 4.4, -2.6, .7)
    planta(p, 'palm', L - .7, -4.2, .42, 1)
def tufoboll(p, r): # buxo podado em bola
    bola(p, 0, 0, 0, r * .9, 0x6a8a4a, 'grama', 8); q = np.random.default_rng(1)
    for i in range(24): a, b = float(q.uniform(0, 6.28)), math.asin(float(q.uniform(-.5, 1))); n = np.array([math.cos(a) * math.cos(b), math.sin(b), math.sin(a) * math.cos(b)]); u = nz(np.cross(n, [.3, 1, .2])); v = np.cross(n, u); o = n * r; p.mat('grama', VERDES[i % 4]); p.quad(o - u * .12, o - v * .07 + n * .02, o + u * .12, o + v * .07 + n * .02)
def vinho12(p): # d12: casa creme de telha vinho com a chaminé larga marrom e varanda à direita (captura s=234)
    L, D = p.L, p.D; c = 0xe2dccf; m = 0x836a5c; t = 0x685254; b = 0xe6e6e2; H = 2.75; xa, xb = 3.75, 5.6
    corpo(p, 0, xb, -D, 0, H, c, [], lados(W2((2, 6))), lados(W2((2, 6))), lados(W2((1.5,)))); corpo(p, xb, L, -D, -1.8, H, 0xd6c3a4, [P_(.4, .95, 2.2, pc=b)], lados(W2((2, 5))), [], lados(W2((1.5,)))); vz(p, 1.1, .95, 1.7, 1.2, 4, b, .01); vz(p, xb + 1.75, .95, 1.7, 1.2, 4, b, -1.79)
    telha(p, (-.7, H + .05, .6), (xa, H + .05, .6), (xa, H + 1.15, -3.2), (1.6, H + 1.15, -3.2), t); telha(p, (-.7, H + .05, -D - .5), (-.7, H + .05, .6), (1.6, H + 1.15, -3.2), (1.6, H + 1.15, -D + 2.8), t) # pano da esquerda e a água do lado
    telha(p, (xb - .1, H + .05, .45), (L + .7, H + .05, .45), (L + .7, H + .75, -1.7), (xb - .1, H + .75, -1.7), t); p.mat('reboco', 0xd6c3a4); p.cx(xb, L, H, H + 1.35, -D, -1.8, 0, 'b'); telha(p, (xb - .1, H + 1.4, -1.2), (L + .6, H + 1.4, -1.2), (L + .6, H + 2.1, -4.5), (xb - .1, H + 2.1, -4.5), t); telha(p, (L + .6, H + 1.4, -D - .5), (xb - .1, H + 1.4, -D - .5), (xb - .1, H + 2.1, -4.5), (L + .6, H + 2.1, -4.5), t); telha(p, (xb - .1, H + .05, -D - .5), (-.7, H + .05, -D - .5), (1.6, H + 1.15, -D + 2.8), (xb - .1, H + 1.15, -D + 2.8), t); telha(p, (1.6, H + 1.14, -3.2), (xb, H + 1.14, -3.2), (xb, H + 1.16, -D + 2.8), (1.6, H + 1.16, -D + 2.8), t)
    p.mat('reboco', 0xd6c3a4); [p._p([(x, H + 1.35, -1.8), (x, H + 1.35, -D), (x, H + 2.05, -4.5)], [(s, 0, 0)] * 3, [(0, 0)] * 3, [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((L, 1), (xb, -1))]; p.mat('liso', 0xe3e2dc); [p.cx(*q, 0, '') for q in ((-.75, xa, H - .06, H + .06, .5, .62), (xb - .1, L + .75, H - .06, H + .06, .36, .48), (xb - .1, L + .62, H + 1.3, H + 1.4, -1.3, -1.18))]; p.mat('reboco', 0xe2dccf); p.quad((0, H - .03, 0), (xa, H - .03, 0), (xa, H - .03, .5), (0, H - .03, .5)); p.quad((xb, H - .03, -1.8), (L, H - .03, -1.8), (L, H - .03, .4), (xb, H - .03, .4))
    p.mat('reboco', m, 5, 2, 6); p.cx(xa, xb, -.8, 5.0, -2.4, .3, 0, 'b'); p.mat('concreto', 0x57443b); p.cx(xa - .04, xb + .04, 5.0, 5.1, -2.44, .34, 0, 'b'); p.mat('reboco', 0xe2dccf); p.cx(xa - .01, xb + .01, 4.72, 4.8, -2.41, .31, 0, 't') # chaminé com friso claro
    def jg(): p.mat('liso', b); [p.cx(*q, 0, .06, 0, 't') for q in ((0, .95, 0, .05), (0, .95, .5, .55), (0, .05, .05, .5), (.9, .95, .05, .5))]; [p.cx(x, x + .03, .05, .5, .01, .04, 0, 'tbc') for x in np.arange(.13, .88, .11)]; p.mat('vidro', 0xffffff, 41.5, .9, .5); p.quad((.05, .05, .008), (.9, .05, .008), (.9, .5, .008), (.05, .5, .008))
    p.peca(('jg',), xa + .45, 1.75, .3, jg); p.mat('ladrilho', 0xb59c88); p.cx(xb, L + .1, -.9, .03, -1.8, .3, 0, 'b'); p.mat('concreto', 0xa8a096); p.cx(-.1, xb, -.9, .02, 0, .25, 0, 'tb'); pil(p, L - .22, L, .02, .24, H, 0xe6e2d8); pil(p, xb + .02, xb + .22, .02, .24, H, 0xe6e2d8); solido(p, 0, xb, -D, 0, -1, 3.6); solido(p, xb, L, -D, -1.8, -1, 4.4); solido(p, xa, xb, 0, .3, -1, 5.1)
def verde13(p): # d13: sobrado verde-claro de telhado baixo escuro, varanda larga de pilares verdes, garagem aberta (captura s=234 e ficha)
    L, D = p.L, p.D; c = 0xaec8a0; v = 0x3f7d54; b = 0xe8e9e5; F = 2.95; H = 5.9; xv = 6.6; w = [J(3.0, 4.2, .7, .5, n=1), J(6.6, 4.0, 1.4, 1.1, n=2, cq=b), J(5, 1.1, .9, .7, n=1), J(9.4, 1.0, 1.3, 1.1, n=2, cq=b)]
    corpo(p, 0, L, -D, 0, F, c, [O_(.3, .03, 3.6, 2.45, 4.5, [], fc=0xa2bc95, piso=0xa59c8e), J(4.6, 1.0, 1.7, 1.2, n=2, cq=b), J(8.2, 1.0, 1.7, 1.2, n=2, cq=b)], lados(w), lados(w), lados(W2((2, 7), 1)), suj=.5)
    corpo(p, 0, L, -D, 0, H, c, [O_(.25, F + .02, xv, 2.55, 1.9, [P_(1.0, 1.2, 2.15, pc=b) | dict(y=F + .04), J(3.4, F + .95, 1.8, 1.2, n=3, cq=b)], fc=c, piso=0xa98f7d)], lados(w[:2]), lados(w[:2]), lados(W2((2, 7), 4)), y0=F, suj=.5); vz(p, 8.1, F + .95, 2.0, 1.3, 4, b, .01)
    quatro_aguas(p, 0, L, -D, 0, H + .05, 1.25, .7, 0x5b4f49, 'telha', 0xb9d3a6, 0); p.mat('liso', v); [p.cx(x - .09, x + .09, F, 5.55, -.2, -.02, 0, 'bc') for x in (.36, 3.4, xv + .1)]; p.mat('liso', b); [p.cx(.3, xv + .2, y, y + .05, -.1, -.05, 0, 'ed') for y in (F + .1, F + .9)]; [p.cx(x, x + .06, F + .15, F + .9, -.09, -.06, 0, 'bc') for x in np.arange(.5, xv, .17)]
    p.mat('reboco', 0xdfe8d6); p.cx(-.05, L + .05, F - .12, F + .1, 0, .06, 0, 't')
    for q in 'de':
        with p.lado(q): p.mat('reboco', 0xdfe8d6); p.cx(0, D, F - .12, F + .1, 0, .05, 0, 't')
    with p.lado('d'): split(p, 1.4, 4.6, 0); split(p, 2.4, 1.6, 0)
    p.mat('liso', 0x3b3f44); p.cx(6.6, 7.4, 1.1, 1.75, 0, .08, 0, 't'); p.mat('liso', 0xb9bdbd); [p.cx(6.68 + k * .24, 6.85 + k * .24, 1.3, 1.55, .08, .1, 0, 't') for k in range(3)]; p.mat('ladrilho', 0xb0a596); p.cx(0, L, -.7, .02, -.1, .9, 0, 'tb')
    A = np.array([[(L - .5 + r * math.cos(a), 3.55 + r * math.sin(a), .5 + d) for r, d in ((0, 0), (.24, .05), (.4, .14))] for a in np.linspace(0, 6.283, 13)]); p.mat('liso', 0xa9adad); p.fita(A, np.linspace(0, 2, 13), [0, .2, .4], inv=1); p.fita(A - [0, 0, .01], np.linspace(0, 2, 13), [0, .2, .4]); cano(p, 0x8d9191, [(L - .5, 3.5, 0), (L - .5, 3.55, .5)], .02, 4)
    solido(p, 0, .3, -D, 0, -1, H); solido(p, 3.9, L, -D, 0, -1, H + 1); solido(p, 0, 3.9, -D, -4.5, -1, H); solido(p, 0, 3.9, -4.5, 0, 2.5, H)
def frente13d(p): # d13: grade branca de ripas, pilar cinza com as três caixas de correio, bambu amarelo na direita (captura s=234)
    L = p.L; b = 0xe8e9e6; h = 1.4; y = L - 1.6; portao_(p, .1, 4.0, h, b, 2, -.08, .11); pil(p, 4.02, 4.2, -.2, 0, 1.5, b); mureta(p, 4.2, y, .2, 0xb3aea4, 'concreto', passo=2.6); grade_(p, 4.22, y - .02, .24, h, b, -.08, .1, 'v', 2.2, .02); pil(p, y, L - .1, -.45, .03, 1.75, 0xc3c1bb, 'casca'); fx(p, 0x6c675c, y + .25, y + 1.15, .95, 1.5, .03, .05, t='t'); p.mat('liso', 0x8d8574); [p.cx(y + .29 + k * .29, y + .53 + k * .29, 1.0, 1.44, .05, .08, 0, 't') for k in range(3)]; solido(p, 0, L, -.2, 0, -1, h)
    tapete(p, 0, 4.2, -3.6, 0, 'concreto', 0xb0a99d, .035, 3); tapete(p, 4.2, L, -3.0, -.2, 'grama', 0xffffff, .05, 3); planta(p, 'palm', 5.9, -1.5, .4, 1); canteiro(p, 4.8, L - 3, -1.2, -.6, 5, 13, 0, ('vasocapim', 'buxinho', 'touceira'))
    def bambu():
        g = np.random.default_rng(4); r = 1.1
        for i in range(9): a = float(g.uniform(0, 6.28)); q = float(g.uniform(0, .35)); e = float(g.uniform(.2, .75)); hh = float(g.uniform(1.8, 3.0)); cano(p, 0xb9a94c, [(q * math.cos(a), -.2, q * math.sin(a)), ((q + e * .3) * math.cos(a), hh * .6, (q + e * .3) * math.sin(a)), ((q + e) * math.cos(a), hh, (q + e) * math.sin(a))], .018, 3)
        for i in range(85): # folhas estreitas viradas para a rua e caídas na ponta
            y_ = float(g.uniform(.5, 3.0)); q = .3 + .3 * y_; x, z, a, e = float(g.uniform(-q, q)), float(g.uniform(-.3, .5)), float(g.uniform(-1.0, 1.0)) + (math.pi if i % 2 else 0), float(g.uniform(.4, .7)); u, v, o = np.array([math.cos(a), math.sin(a), .3]) * e * .5, np.array([-math.sin(a), math.cos(a), .25]) * e * .13, np.array([x, y_, z]); p.mat('grama', (0xefe27a, 0xd5cf5c, 0xb3bd5c, 0xf5ea8c)[i % 4]); p.quad(o - u, o - v, o + u, o + v)
    p.peca(('bambu',), L - 1.5, 0, -1.7, bambu)
def frente14d(p): # d14: mureta de bloco cinza e arbustos (ficha: visto só de lado)
    L = p.L; mureta(p, 0, 4.0, .85, 0xa09e98, 'concreto', passo=2.4); portao_(p, 4.05, 7.4, 1.2, 0x6d4632, 2, -.08, .13); mureta(p, 7.45, L, .85, 0xa09e98, 'concreto', passo=2.4); solido(p, 0, L, -.16, 0, -1, .9); tapete(p, 0, 4, -3.2, -.16, 'grama', 0xffffff, .05, 3); tapete(p, 4, 7.45, -9, 0, 'concreto', 0xa39b8c, .03, 3); tapete(p, 7.45, L, -3.2, -.16, 'grama', 0xffffff, .05, 3); canteiro(p, 8, L - .4, -1.6, -.6, 8, 14, .2, ('ligustro', 'vasocapim', 'azaleia', 'touceira')); canteiro(p, .4, 3.8, -1.5, -.6, 4, 15, 0); planta(p, 'ligustro', 1.4, -3.4, 1.2, 1)
def passeio(faixas, w0, w1): # calçada do meio-fio (z=0) até a frente dos lotes, que fica a w0 na ponta esquerda e w1 na direita; faixas (x0, x1, material, cor, com trilha vermelha)
    def f(p):
        L = p.L; w = lambda x: w0 + (w1 - w0) * x / L
        for a, q, mt, c, v in faixas:
            X = np.linspace(a, q, max(1, round((q - a) / 2.4)) + 1); p.mat(mt, c, 3, 9, 99); P = []; U = [0, .4, .8, 1]
            for x in X: P += [(float(x), .205 if u < .7 or w(x) < 2.6 else .1 if u < 1 else .05, -.17 - (w(x) - .19) * u) for u in U]
            F = [t for i in range(len(X) - 1) for j in range(3) for t in ((i * 4 + j, i * 4 + j + 4, i * 4 + j + 5), (i * 4 + j, i * 4 + j + 5, i * 4 + j + 1))]; p._p(P, [(0, 1, 0)] * len(P), [(x, -z) for x, _, z in P], F)
            if v: tapete(p, a, q, -1.32, -.95, 'ladrilho', 0x9c5a4e, .216, 2.4)
    return f
P = R.poe
P('e6 demilia', 'e', 137.0, 149.5, 7.95, 12, demilia); P('e7 entrada', 'e', 149.6, 154.4, 7.9, 12, entrada7, cola=1); P('e7 casa', 'e', 150.4, 159.9, 20.4, 6.4, casa7)
P('e8 frente', 'e', 154.5, 167.4, 7.9, 13, frente8, cola=1); P('e8 lilas', 'e', 156.3, 167.0, 12.2, 9.5, lilas)
P('e9 frente', 'e', 167.5, 180.4, 7.9, 10, frente9, cola=1); P('e9 agua', 'e', 172.4, 180.2, 10.4, 13.5, agua); P('e9 garagem', 'e', 167.6, 172.0, 18.6, 9, garagem9)
P('e10 frente', 'e', 180.5, 202.6, 7.9, 22, frente10, cola=1); P('e10 casa', 'e', 191.3, 202.4, 12.3, 14, marromclaro); P('e10 caminhao', 'e', 184.2, 186.7, 21.0, 7, caminhao)
P('e11 frente', 'e', 202.7, 222.3, 7.9, 13, frente11, cola=1); P('e11 azul', 'e', 205.2, 221.9, 11.0, 9.6, azulzinha); P('e11 garagem', 'e', 202.8, 205.0, 12.0, 6, garagem11)
P('e12 frente', 'e', 222.4, 238.3, 7.9, 24, frente12, cola=1); P('e12 pedra', 'e', 228.6, 237.9, 11.4, 12, pedra12)
P('e13 frente', 'e', 238.4, 254.2, 7.9, 8, frente13, cola=1); P('e13 porao', 'e', 239.0, 253.9, 10.1, 9.8, porao); P('e14 frente', 'e', 254.4, 268.2, 7.9, 6, frente14, cola=1); P('e14 casa', 'e', 258.0, 266.9, 10.2, 8.6, discreta)
P('d8 torre', 'd', 138.6, 157.0, 10.3, 25, torre8, alt=-.1); P('d8 frente', 'd', 138.6, 157.0, 7.8, 3, frente8d, cola=1); P('d9 frente', 'd', 157.1, 171.0, 7.9, 8, frente9d, cola=1); P('d9 cinza', 'd', 159.2, 170.4, 15.4, 13, cinza9); P('d9 edicula', 'd', 161.2, 172.4, 33.2, 4.6, edicula9)
P('d10 igreja', 'd', 174.3, 186.0, 11.4, 20, igreja10); P('d10 garagem', 'd', 171.2, 174.2, 12.0, 9, garagem10); P('d10 frente', 'd', 171.1, 186.0, 7.9, 5, frente10d, cola=1)
P('d11 horta', 'd', 186.4, 221.4, 7.9, 14, horta, cola=1); P('d11 subida', 'd', 221.5, 226.0, 7.9, 14, subida, cola=1); P('d12 pomar', 'd', 226.1, 239.2, 7.9, 14, pomar12, cola=1); P('d12 vinho', 'd', 226.8, 236.6, 12.4, 8.4, vinho12, alt=.42)
P('d13 frente', 'd', 239.3, 252.4, 7.9, 4, frente13d, cola=1); P('d13 verde', 'd', 240.2, 251.6, 11.6, 13, verde13); P('d14 frente', 'd', 252.5, 268.0, 7.9, 9, frente14d, cola=1); P('d14 casa', 'd', 259.6, 267.6, 11.2, 12, discreta)
lad, cim, blq = 'ladrilho', 'concreto', 'ladrilho'; ce = lambda s: 1.92 + 4.45 - .0137 * (s - 134); cd = lambda s: -(4.48 - 1.85 + .0140 * (s - 134)) # meio-fio dos dois lados
livre('calcada e', (134.5, ce(134.5)), (268.5, ce(268.5)), 3, passeio(((0, 20.6, lad, 0x9b978e, 1), (20.6, 46, cim, 0x8f897d, 0), (46, 65.5, cim, 0x988f81, 0), (65.5, 119.7, blq, 0xa49c8f, 0), (119.7, 134, cim, 0xa39b8d, 0)), 7.86 - ce(134.5), 7.86 - ce(268.5)), cola=1)
livre('calcada d', (268.5, cd(268.5)), (139.0, cd(139)), 3, passeio(((0, 16.1, cim, 0x99948a, 0), (16.1, 29.2, cim, 0xb0a99c, 0), (29.2, 82.4, blq, 0x969188, 0), (82.4, 97.4, lad, 0x8d8a85, 1), (97.4, 111.5, cim, 0xa8a196, 0), (111.5, 129.4, lad, 0xb0a89b, 0)), 7.86 + cd(268.5), 7.86 + cd(139)), cola=1)
OBRAS = R.obras
