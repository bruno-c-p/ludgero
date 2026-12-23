# Rua 12 de Junho entre a Cônego Bernardo Phillippi e a Padre Roher, pelo Street View de junho de 2025 (de frente, dos dois lados) e pela aérea do Estado.
# s em metros a partir da Cônego Phillippi; 'e' = nordeste (praça, casa de madeira, InfoCel), 'd' = sudoeste (casa da esquina, edifício das lojas). Medidas tiradas das fotos com m.py (campo 90° na vertical).
from leve import *
R = Rua((-60, -276), (10, -214)); P = R.poe
TIRA = [[-65.0, -251.7], [-53.5, -234.7], [-9.1, -249.2], [6.4, -265.6], [5.4, -244.4], [-11.8, -266.8]]
lados_ = lados; lados = lambda l: lados_([dict(cq=CI) | v for v in l])
CR, BG, BC, AZ, LJ, MR = 0xe2ddd3, 0xb3a498, 0xe8e6e0, 0x2b507a, 0xd58a52, 0x4a3830 # creme, bege, branco, azul do pórtico, laranja da loja, madeira escura
# ---------- peças desta quadra ----------
def pano(p, X, Z, f, mt, c, sd=None): # piso que sobe: y = f(x, z) acima do chão
    p.mat(mt, c, sd, 9, 99); X = np.array(X, float); Z = np.array(Z, float); A = [(x, f(x, z), z) for x in X for z in Z]; m = len(Z); F = []; G = []
    for x in X:
        for z in Z: e = .05; G.append(nz([-(f(x + e, z) - f(x - e, z)) / .1, 1, -(f(x, z + e) - f(x, z - e)) / .1]))
    for i in range(len(X) - 1):
        for j in range(m - 1): a = i * m + j; b = a + m; F += [(a, b, b + 1), (a, b + 1, a + 1)]
    p._p(A, G, [(x, -z) for x, _, z in A], F)
esp = lambda a, b, passo: np.linspace(a, b, max(1, math.ceil(abs(b - a) / passo)) + 1)
sm = lambda t: (lambda u: u * u * (3 - 2 * u))(min(1, max(0, t)))
def cano(p, c, pts, r, n=5, mt='liso', liso=0): p.mat(mt, c); p.tubo(pts, r, n, liso)
def fecho(p, C, y0, y1, c, mt='reboco', e=.14, tampa=1): # mureta que segue a planta C, com tampo
    p.mat(mt, c, 5, 9, 99); p.corre([(-e, y0), (0, y0), (0, y1), (-e, y1), (-e, y0 + .1)], C, 1, 0)
def chao_(p, C, zf, y, c, cima=1): # tampo ou forro entre a planta C e a linha zf
    p.mat('reboco', c); A = np.array([[(x, y, z), (x, y, zf)] for x, z in C]); p.fita(A, [x for x, _ in C], [0, 1], inv=0 if cima else 1)
def caixil(p, C, y0, y1, n, cq=0xc9cdcd): # pano de vidro em folhas acompanhando a planta
    for ((xa, za), (xb, zb)), k in zip(zip(C, C[1:]), n):
        with p.em(mv(xa, 0, za, math.atan2(-(zb - za), xb - xa))): janela(p, dict(n=k, cq=cq, fino=1), 0, y0, 0, math.dist((xa, za), (xb, zb)), y1 - y0)
def globo(p, x, z, y0): # poste escuro de duas bolas brancas, com sapata de pedra (foto)
    def f():
        fx(p, 0x9c8a78, -.2, .2, -.3, .2, -.2, .2, mt='concreto', t='b'); cano(p, 0x24282e, [(0, .2, 0), (0, .5, 0), (0, .55, 0), (0, 2.5, 0)], [.08, .08, .045, .04], 6); cano(p, 0x24282e, [(-.27, 2.62, 0), (-.2, 2.42, 0), (.2, 2.42, 0), (.27, 2.62, 0)], .025, 4); bola(p, -.27, 2.77, 0, .17, 0xf2f0e8, n=8); bola(p, .27, 2.77, 0, .17, 0xf2f0e8, n=8)
    p.peca(('globo',), x, y0, z, f); solido(p, x - .15, x + .15, z - .15, z + .15, -1, 3)
def grelha(p, x, y, z, w=1.6, h=.72): # caixa branca de réguas na janela da cozinha (foto)
    def f(): fx(p, 0xe9e8e4, 0, w, 0, h, 0, .5, t='t'); p.mat('liso', 0x9fa3a4); [p.cx(.04, w - .04, k, k + .03, .5, .505, 0, 'tedcb') for k in np.arange(.08, h - .05, .11)]
    p.peca(('grelha',), x, y, z, f)
def cond(p, x, y): # condensador de ar simples
    def f(): p.mat('liso', 0xd9dad6); p.cx(-.4, .4, 0, .55, .1, .4, 0, 't'); p.mat('borracha', 0x2a2d2e); p.disco(-.1, .28, .403, .22, 9); p.mat('liso', 0xa9aba9); p.cx(-.3, .3, -.05, 0, 0, .4, 0, 'tc')
    p.peca(('cond',), x, y, 0, f)
def rente(p, l, c=0xe2e2de): # janelas dos fundos, saídas da parede
    for i, (x, y, w, h, n) in enumerate(l):
        def f(): p.mat('alu', c); [p.cx(*q, 0, .04, 0, 't') for q in ((0, .05, 0, h), (w - .05, w, 0, h), (.05, w - .05, h - .05, h), (-.04, w + .04, -.05, .05))]; [p.cx(w * j / n - .02, w * j / n + .02, .05, h - .05, 0, .035, 0, 'tcb') for j in range(1, n)]; p.mat('vidro', 0xffffff, 61 + i % 3 * 90 + .5, w, h); p.quad((.02, .02, .012), (w - .02, .02, .012), (w - .02, h - .02, .012), (.02, h - .02, .012))
        p.peca(('rente', w, h, n, i % 3), x, y, 0, f)
def ven_(x, y, w, h, c=0xe9e8e4): return dict(t='l', x=x, y=y, w=w, h=h, cq=c)
def folhas_(p, x, z, y, n, r, alto, queda, sem=1, larg=.17, c=(0x3d5a2e, 0x4a6a36, 0x33502a)): # touceira de folhas compridas em arco, direto na terra
    g = np.random.default_rng(sem)
    for i in range(n):
        a = i * 2.4 + float(g.uniform(-.2, .2)); k = float(g.uniform(.75, 1.08)); e = float(g.uniform(.5, 1.25)); C, S = math.cos(a), math.sin(a); p.mat('grama', c[i % 3]); A = []
        for t, w in ((0, .25), (.35, 1), (.7, .85), (1, .08)): d = r * k * t; h = y + alto * k * e * math.sin(t * 1.9) / .95 - queda * t * t; w *= larg / 2; A.append([(x + C * d - S * w, h, z + S * d + C * w), (x + C * d, h - w * .5, z + S * d), (x + C * d + S * w, h, z + S * d - C * w)])
        p.fita(np.array(A), [0, .3, .6, 1], [0, .1, .2]); p.fita(np.array(A) - [0, .006, 0], [0, .3, .6, 1], [0, .1, .2], inv=1)
def cica(p, x, z, k=1., sem=1): p.peca(('cica', sem), x, 0, z, lambda: (cano(p, 0x5d4a38, [(0, -.1, 0), (0, .4, 0)], .15, 6, 'madeira'), folhas_(p, 0, 0, .38, 22, 1.2, .8, .55, sem)), mv(0, 0, 0, x * 3) @ np.diag([k, k, k, 1.]))
def dracena(p, x, z, h, sem=2): cano(p, 0x7a6a55, [(x, -.1, z), (x + .04, h, z)], .04, 5, 'madeira'); folhas_(p, x + .04, z, h, 16, .75, .55, .35, sem, .1)
def buxo(p, x, z, r=.35, c=0x4a5f36): # moita podada
    def f(): g = np.random.default_rng(3); n, m = 11, 6; t = np.linspace(.15, 1.9, m); b = np.linspace(0, 2 * math.pi, n); a = g.uniform(.86, 1.1, (n, m)); a[-1] = a[0]; p.mat('grama', c); p.fita(np.array([[(a[i, j] * math.sin(q) * math.cos(w), .75 + a[i, j] * math.cos(q), -a[i, j] * math.sin(q) * math.sin(w)) for j, q in enumerate(t[::-1])] for i, w in enumerate(b)]), b, t)
    p.peca(('buxo', c), x, 0, z, f, mv(0, 0, 0, x * 2.1) @ np.diag([r, r, r, 1.]))
# ---------- lado sudoeste ----------
FY = [3.95 + 2.9 * i for i in range(5)]; HT = FY[-1] + 2.9
def edificio(p): # seis pisos: lojas embaixo, sacadas curvas nas pontas, dois gomos bege envidraçados e o meio branco recuado
    L, D = p.L, p.D; zm = -.9; L0 = 3.75; W1, B1 = 7.45, 11.4; W2, B2 = L - 7.45, L - 11.4
    # ---- lojas ----
    ch = 0x45484c; parede(p, 0, 15.4, p.low, L0, ch, [V_(.6, .3, 4.9, 2.6, n=3, cq=PR, ramo=3), V_(7.7, .03, 3.2, 3.2, n=2, pf=1, cq=0xb9bcbc, ramo=3), V_(11.7, .12, 3.5, 2.75, n=2, cq=PR, ramo=3)], suj=.3)
    parede(p, 15.4, 23.5, p.low, L0, CR, [dict(t='o', x=15.55, y=.03, w=2.1, h=2.9, d=2.6, fc=0xd8cfc2, piso=0x9a5c4c, vs=[J(15.8, .05, 1.2, 2.5, n=1, cq=PR, ps=0)]), V_(17.95, .25, 1.35, 2.95, n=1, cq=BC, ramo=1), V_(19.95, .03, 3.3, 3.2, n=2, pf=1, cq=BC, ramo=1)], suj=.3)
    p.mat('liso', 0xe6e4df); [p.cx(17.56, 17.62, .2 + i * .16, .3 + i * .16, -2.2, -.5, 0, 'dt') for i in range(13)]
    p.mat('liso', 0xb5533f); p.cx(20.0, 23.2, 1.12, 1.24, -.27, -.262, 0, 'tedcb')
    # ala da ponta direita, um passo à frente, com vitrine e portão da garagem
    zr = 1.15
    with p.em(mv(0, 0, zr)): parede(p, 23.5, L, p.low, L0, CR, [V_(23.95, .25, 2.85, 3.3, n=2, cq=BC, ramo=1), dict(t='h', x=27.6, y=1.75, w=2.3, h=1.85, d=.14), dict(t='h', x=27.25, y=-.75, w=2.75, h=2.15, d=.2)], suj=.4); p.mat('concreto', 0x6f6a60); p.cx(27.6, 29.9, 1.69, 1.75, 0, .06, 0, 't')
    p.tp, p.cor = (14, .7, 2.3, 1.85), hx(0x9ab2b6); p.quad((27.6, 1.75, zr - .13), (29.9, 1.75, zr - .13), (29.9, 3.6, zr - .13), (27.6, 3.6, zr - .13)); p.mat('liso', 0x8ea6ab); [p.cx(27.66 + i * .19, 27.74 + i * .19, 1.8, 3.55, zr - .13, zr - .1, 0, 'tcb') for i in range(12)]; p.mat('liso', 0xdedcd6); p.cx(28.72, 28.78, 1.75, 3.6, zr - .13, zr - .07, 0, 'tcb')
    p.mat('liso', 0xeceded); p.quad((27.25, -.75, zr - .18), (30, -.75, zr - .18), (30, 1.4, zr - .18), (27.25, 1.4, zr - .18)); p.mat('liso', 0xc9cccd); [p.cx(27.25, 30, y, y + .025, zr - .18, zr - .165, 0, 'tedb') for y in np.arange(-.45, 1.3, .36)]
    p.mat('reboco', CR); p.quad((23.5, p.low, 0), (23.5, p.low, zr), (23.5, L0, zr), (23.5, L0, 0)); 
    with p.em(mv(L, 0, zr, math.pi / 2)): parede(p, 0, zr, p.low, 5.35, CR)
    with p.em(mv(0, 0, zr)): parede(p, 29.5, L, L0, 5.35, CR, base=0)
    p.quad((23.5, L0, zr), (29.5, L0, zr), (29.5, L0, 0), (23.5, L0, 0)); p.mat('reboco', CR); p.quad((29.5, 5.35, zr), (L, 5.35, zr), (L, 5.35, 0), (29.5, 5.35, 0)); p.quad((29.5, L0, -.0), (29.5, L0, zr), (29.5, 5.35, zr), (29.5, 5.35, 0))
    # testeira branca comprida e caixa laranja, com o forro da galeria
    x0, x1, x2, zt = 7.0, 17.5, 23.3, 3.0; y0, y1 = 3.45, 5.15
    p.mat('reboco', 0xddd8cd); p.cx(x0, x2, y0, y1, 0, zt, 0, 'tfc'); p.mat('reboco', CR, 7, 9, 99); p.quad((x0, y0, zt), (x1, y0, zt), (x1, y1, zt), (x0, y1, zt)); p.mat('concreto', 0xa39d92); p.quad((x0, y1, zt), (x2, y1, zt), (x2, y1, -.9), (x0, y1, -.9)); p.cx(x0 - .03, x1, y1, y1 + .05, zt - .15, zt + .03, 0, 'b')
    fx(p, LJ, x1, x2 + .05, y0 - .04, y1 + .1, zt - .1, zt + .12); texto(p, 'Looui', 21.2, 4.18, .72, zt + .12, 0xf3e6d6, larg=1.9, e=.05); texto(p, 'store', 21.4, 3.82, .22, zt + .12, 0xf0d8c0, larg=.75); [embutida(p, x, y0, 1.6) for x in (13.4, 16.6, 19, 21.4)]
    # pórtico azul e toldos
    for x in (7.15, 10.95):
        def col(): p.mat('liso', AZ); p.cx(0, .62, .2, 3.0, 0, .55, 0, 'cb'); p.cx(-.07, .69, -.4, .2, -.05, .62, 0, 'b'); p.cx(-.05, .67, 2.86, 3.0, -.04, .6, 0, ''); p.mat('liso', 0x38648f); [p.cx(.12, .5, a, b, .55, .57, 0, 't') for a, b in ((.35, 1.35), (1.5, 2.7))]
        p.peca(('col',), x, 0, 3.05, col); solido(p, x, x + .62, 3.05, 3.6, -1, 3)
    p.mat('liso', AZ); p.cx(6.95, 11.75, 3.0, 4.08, .02, 3.68, 0, ''); p.mat('liso', 0x38648f); p.cx(6.85, 11.85, 4.08, 4.2, -.0, 3.78, 0, ''); p.cx(6.9, 11.8, 3.0, 3.1, 3.68, 3.73, 0, 't'); texto(p, 'Delaz Design', 9.35, 3.46, .44, 3.68, 0xeef1f1, larg=2.7, deita=.25, e=.03); texto(p, 'MÓVEIS E DECORAÇÃO', 9.35, 3.2, .13, 3.68, 0xdfe6e8, larg=1.9)
    for a, b in ((.1, 6.0), (11.85, 15.5)):
        p.mat('liso', 0x3b3e42); T = [(a, 2.62, 1.75), (b, 2.62, 1.75), (b, 3.4, .04), (a, 3.4, .04)]; p.quad(*T); p.quad(*T[::-1]); p.cx(a, b, 2.4, 2.63, 1.72, 1.75, 0, ''); [p._p([u, v, w], [(s, 0, 0)] * 3, [(0, 0)] * 3, [(0, 1, 2), (0, 2, 1)]) for s, u, v, w in ((-1, T[0], T[3], (a, 2.62, .04)), (1, T[1], T[2], (b, 2.62, .04)))]; p.mat('liso', 0xdcdcd8); p.cx(b - 2.4, b - .3, 2.48, 2.55, 1.75, 1.757, 0, 'tedcb')
    # ---- pisos ----
    for m in (0, 1): # pontas: parede creme atrás da sacada e prumada bege com janelinha
        a, b, c = (0, 5.7, W1) if not m else (L, L - 5.7, W2); X = sorted((a, b)); Y = sorted((b, c)); xs = 1.6 if not m else L - 3.9
        parede(p, *X, L0, HT, CR, [J(xs, y + .1, 2.1, 2.15, n=2, cq=0xd9dbda, fino=1, ps=0) for y in FY], base=0, suj=.5); xj = 6.2 if not m else L - 6.95
        with p.em(mv(0, 0, .12)): parede(p, *Y, L0, HT, BG, [J(xj, y + 1.35, .75, .6, n=1, cq=0x3b3d3e, fino=1) for y in FY], base=0, suj=.5)
        p.mat('reboco', BG); x = b; s = 1 if m else -1; p.quad(*[(x, y, z) for y, z in (((L0, 0), (L0, .12), (HT, .12), (HT, 0)) if s < 0 else ((L0, .12), (L0, 0), (HT, 0), (HT, .12)))]); [cond(p, xs + 2.75, y + 1.35) for i, y in enumerate(FY)]
    def sac(): # sacada de cantos redondos: guarda-corpo cheio, corrimão branco e o fundo em degrau
        w = 5.0; C = [(0, .02), (.04, .62), (.24, 1.12), (.62, 1.45), (1.15, 1.6), (w - 1.15, 1.6), (w - .62, 1.45), (w - .24, 1.12), (w - .04, .62), (w, .02)]; fecho(p, C, -.12, .98, CR); chao_(p, C, 0, 0.0, 0xb0a699); I = [(w / 2 + (x - w / 2) * .94, z * .9) for x, z in C]; chao_(p, I, 0, -.22, 0xd3ccc0, 0); p.mat('reboco', 0xd3ccc0); p.corre([(0, -.22), (0, -.12)], I, 0, 0); chao_(p, C, 0, -.12, 0xd3ccc0, 0); p.mat('liso', 0xe6e4df); p.tubo([(x, 1.2, max(.03, z - .07)) for x, z in C], .022, 4); [p.cx(x - .012, x + .012, .98, 1.2, z - .08, z - .056, 0, 'bc') for x, z in (C[1], C[3], C[5], C[6], C[8])]
    for x in (.7, L - 5.7): [p.peca(('sac',), x, y, 0, sac) for y in FY]
    def coroa(): w = 5.0; C = [(0, .02), (.04, .62), (.24, 1.12), (.62, 1.45), (1.15, 1.6), (w - 1.15, 1.6), (w - .62, 1.45), (w - .24, 1.12), (w - .04, .62), (w, .02)]; fecho(p, C, -.2, .75, CR); chao_(p, C, 0, .0, 0x9b9890); chao_(p, C, 0, -.2, 0xd3ccc0, 0)
    [p.peca(('coroa',), x, HT, 0, coroa) for x in (.7, L - 5.7)]
    def gomo(m, topo=0): # gomo envidraçado: faixa bege cheia e folhas de vidro, com o canto redondo virado para o meio
        w = B1 - W1; C = [(0, 0), (0, 1.3), (w - .95, 1.3), (w - .42, 1.12), (w - .08, .68), (w, .1), (w, zm)]; C = C if not m else [(w - x, z) for x, z in C][::-1]; n = (2, 4, 1, 1, 1, 1); n = n if not m else n[::-1]
        if topo: fecho(p, C, -.5, .85, BG); chao_(p, C, zm, 0, 0x9b9890); return
        fecho(p, C, -.42, .95, BG, tampa=0); caixil(p, C, .95, 2.48, n); chao_(p, C, zm, -.42, 0xd8cfc3, 0)
    for m, x in ((0, W1), (1, B2)):
        [p.peca(('gomo', m), x, y, 0, lambda m=m: gomo(m)) for y in FY[1:]]; p.peca(('gomot', m), x, HT, 0, lambda m=m: gomo(m, 1))
        with p.em(mv(x, 0, 0)): parede(p, 0, B1 - W1, L0, FY[1] - .4, BG, base=0)
    p.mat('reboco', CR); 
    with p.em(mv(0, 0, zm)): parede(p, B1, B2, L0, HT, CR, [J(x, y + 1.35, 1.15, 1.25, n=2, cq=0xe2e2de, fino=1) for x in (11.75, 13.5, 15.62, 17.4) for y in FY[1:]] + [J(12.2, FY[0] + 1.35, 1.6, .9, n=2, cq=0xe2e2de, fino=1)], base=0, suj=.6)
    p.mat('reboco', BG); p.cx(15.05, 15.33, 5.15, HT + .5, zm, zm + .16, 0, 'tb'); [grelha(p, 17.2, y + .62, zm) for y in FY[1:4]]
    p.mat('reboco', CR); [p.quad((x, L0, zm), (x, L0, .0), (x, HT, .0), (x, HT, zm)) if s < 0 else p.quad((x, L0, 0), (x, L0, zm), (x, HT, zm), (x, HT, 0)) for x, s in ((B1, 1), (B2, -1))]
    # ---- lados e fundo ----
    with p.lado('d'): # para a casa da esquina: branco, faixa bege, sacadas recuadas, branco
        A, B, C = 4.5, 9.9, 14.1; w = lambda x, y, W=1.35, h=1.1: J(x, y, W, h, n=2, cq=0xe6e6e2, fino=1); parede(p, 0, A, p.low, HT, CR); parede(p, C, D, p.low, HT, CR, [w(C + 1.2, y + 1.05, 1.2, 1.05) for y in FY]); parede(p, B, C, p.low, HT, CR, [dict(t='o', x=B + .25, y=y + .95, w=C - B - .5, h=1.6, d=1.3, fc=BG, piso=CR, vs=[J(B + 1.4, y + 1.0, 1.7, 1.4, n=2, cq=0xe2e2de, fino=1, ps=0)]) for y in FY])
        with p.em(mv(0, 0, .06)):
            parede(p, A, B, p.low, HT, BG, [v for i, y in enumerate(FY) for v in ((ven_(A + .7, y + 1.05, 1.35, 1.1), ven_(A + 3.3, y + 1.05, 1.35, 1.1)) if i < 3 else (J(A + .8, y + 1.05, .9, 1.1, n=1, cq=0x3b3d3e, fino=1), J(A + 3.5, y + 1.05, .9, 1.1, n=1, cq=0x3b3d3e, fino=1)))]); p.mat('reboco', BG); [p.quad((x, 0, a), (x, 0, b), (x, HT, b), (x, HT, a)) for x, a, b in ((A, -.06, 0), (B, 0, -.06))]; [cond(p, x, y + .38) for y in FY for x in (A + 1.6, A + 4.2)]
        [cond(p, C + 2.7, y + .5) for y in FY]
    with p.lado('e'): parede(p, 0, D, p.low, HT, 0xd9d3c9, [J(x, y + 1.1, .8, .7, n=1, cq=CI, fino=1) for x in (7.2, 10.4) for y in FY]) # quase cego, junto do prédio de vidro
    with p.lado('f'): parede(p, 0, L, p.low, HT, CR, []); rente(p, [(x, y + 1.05, 1.5, 1.15, 2) for x in (2.2, 6.6, 11, 17.9, 22.3, 26.7) for y in FY] + [(14.3, y + 1.5, 1.8, .6, 3) for y in FY])
    # cobertura: laje com mureta, casa de máquinas e caixa d'água
    laje(p, 0, L, -D, zm, HT + .02); p.mat('reboco', CR); e = .16
    for q in ((0, e, HT, HT + .75, -D, 0), (L - e, L, HT, HT + .75, -D, 0), (e, L - e, HT, HT + .75, -D, -D + e), (B1, B2, HT, HT + .55, zm - e, zm)): p.cx(*q, 0, 'b')
    p.mat('zinco', 0xaeb2b3); [p.cx(*q, 0, 'b') for q in ((-.03, e + .03, HT + .75, HT + .79, -D, 0), (L - e - .03, L + .03, HT + .75, HT + .79, -D, 0), (e, L - e, HT + .75, HT + .79, -D - .03, -D + e + .03))]
    p.mat('reboco', 0xd6cfc4); p.cx(12.2, 18.2, HT, HT + 3.0, -11.5, -6.5, 0, 'b'); fx(p, 0x9b9890, 12.0, 18.4, HT + 3.0, HT + 3.12, -11.7, -6.3, mt='concreto')
    # encosto baixo do lado do prédio de vidro
    p.mat('reboco', CR); p.cx(-.95, 0, p.low, 5.1, -6, .3, 0, 'd')
    solido(p, 0, 15.5, -D, 0, -1, HT); solido(p, 17.7, L, -D, 0, -1, HT); solido(p, 15.5, 17.7, -D, -2.6, -1, HT); solido(p, 23.5, L, 0, 1.15, -2, 5.3); solido(p, -.95, 0, -6, .3, -1, 5.1)
def terraco(p): # passeio de placas bege que sobe da guia até as lojas, faixas vermelhas, postes de bolas, rampa da garagem
    L = p.L; zf = -7.4; f = lambda x, z: .205 + .03 * sm(-z / .5) + .2 * sm((-z - 1.6) / 5.0); xr = 29.0 # x = 56.9 - s
    pano(p, esp(0, xr, 1.5), [-.02, -.6, -1.6, -2.9, -4.2, -5.6, zf], f, 'ladrilho', 0xb3a38d); pano(p, esp(17.6, 20, 1.2), [-7.4, -10.0], lambda x, z: .455, 'ladrilho', 0x9a5c4c); pano(p, esp(xr, L + .06, 1.3), [-.02, -.6, -1.6, -2.9, -4.4, zf + 1.2], lambda x, z: .205 + .03 * sm(-z / .5), 'ladrilho', 0xa5967f)
    v = 0x9c4f44; T = lambda a, b, c, d: pano(p, esp(a, b, 1.6), esp(-c, -d, .8), lambda x, z: f(x, z) + .012, 'ladrilho', v)
    T(15.4, xr, 1.75, 2.15); T(7.6, 9.4, 1.9, 2.3); T(8.3, 8.75, 1.4, 2.8); T(11.4, 13.0, 6.6, 7.35); T(23.5, 25.0, 6.6, 7.35)
    p.mat('borracha', 0x4c4038); [p._p([(x + .38 * math.cos(a), f(x, z) + .016, z - .38 * math.sin(a)) for a in np.linspace(0, 6.283, 13)[:-1]], [(0, 1, 0)] * 12, [(0, 0)] * 12, [(0, i, i + 1) for i in range(1, 11)]) for x, z in ((14.0, -1.6), (15.9, -1.0))]
    for x in (9.6, 17.2, 24.7): globo(p, x, -2.6, f(x, -2.6) - .02)
    p.mat('reboco', CR, 5, 9, 99); n = 4; Z = np.linspace(-6.2, -1.1, n + 1); H_ = lambda z: 1.75 - 1.0 * (z + 6.2) / 5.1 # mureta inclinada da rampa
    for a, b in zip(Z, Z[1:]): x0, x1 = xr, xr + .2; p.quad((x1, -.4, b), (x1, -.4, a), (x1, H_(a), a), (x1, H_(b), b)); p.quad((x0, -.4, a), (x0, -.4, b), (x0, H_(b), b), (x0, H_(a), a)); p.mat('concreto', 0x6f6a60); p.quad((x0 - .03, H_(b) + .03, b), (x1 + .03, H_(b) + .03, b), (x1 + .03, H_(a) + .03, a), (x0 - .03, H_(a) + .03, a)); p.mat('reboco', CR, 5, 9, 99)
    p.quad((xr, -.4, -1.1), (xr + .2, -.4, -1.1), (xr + .2, .75, -1.1), (xr, .75, -1.1)); solido(p, xr, xr + .2, -6.2, -1.1, -1, 1.2)
    for x in (17.5, 20.35): p.mat('madeira', 0x54382c); p.tubo([(x, f(x, -7) - .02, -7.0), (x, f(x, -7) + .42, -7.0)], [.17, .24], 8, 0, 1); planta(p, 'vasorafis', x, -7.0, 1.0)
def esquina(p): # casa térrea branca de telha marrom-escura: abrigo do carro num canto, varanda de pilares no outro
    L, D = p.L, p.D; b = 0xe9e7e2; H = 3.25; jv = lambda x, y, w, h: J(x, y, w, h, n=2, cq=MR, fino=1)
    corpo(p, 0, L, -D, 0, H, b, [dict(t='o', x=.35, y=.02, w=3.5, h=2.65, d=5.2, fc=0xdedbd4, piso=0x9d978b), ven_(5.2, 1.45, 1.35, 1.05, MR), dict(t='o', x=7.4, y=.12, w=4.85, h=2.6, d=2.5, fc=b, piso=0xb9a58c, vs=[J(8.1, .16, 2.4, 2.3, n=2, cq=PR, ps=0, fino=1), J(11.0, .9, .9, 1.2, n=1, cq=MR, fino=1)])],
        [J(1.0, .75, 1.3, 1.8, n=1, cq=PR, fino=1, ps=0), jv(5.2, 1.15, 1.1, 1.05), jv(8.9, 1.15, 1.1, 1.05), J(11.4, 1.7, .7, .5, n=1, cq=MR, fino=1), dict(t='r', x=13.5, y=.02, w=2.6, h=2.15, pc=0xeceded, passo=.3)], lados([J(4, 1.6, 1.0, .6, n=2), J(9, 1.1, 1.4, 1.1, n=2)]), lados([J(2, 1.1, 1.4, 1.1, n=2), J(8, 1.1, 1.4, 1.1, n=2)]), suj=.5)
    with p.lado('d'): p.mat('madeira', MR); [p.cx(x, x + .42, 1.12, 2.22, .01, .05, 0, 't') for q in (5.2, 8.9) for x in (q - .45, q + 1.13)]
    p.mat('reboco', b); p.cx(10.75, 11.0, .1, 2.75, -.3, -.02, 0, 'bc'); quatro_aguas(p, 0, L, -D, 0, H + .1, 1.75, .7, 0x5b4640, forro=0xefede8); descida(p, L - .15, .05, H, .55, .06); texto(p, '569', 6.95, 1.95, .14, 0, 0x55504a)
    solido(p, 3.9, 7.4, -D, 0, -1, H); solido(p, 0, .35, -D, 0, -1, H); solido(p, .35, 3.9, -D, -5.2, -1, H); solido(p, 7.4, L, -D, -2.5, -1, H); solido(p, 10.75, 11.0, -.3, 0, -1, H); solido(p, 12.25, L, -2.5, 0, -1, H)
def pilar(p, x0, x1, z0, z1, y, c=BC): p.mat('reboco', c); p.cx(x0, x1, -.5, y, z0, z1, 0, 'bc'); solido(p, x0, x1, z0, z1, -1, y)
def frenteesquina(p): # pórtico do portão, muro baixo com gradil branco, portinho com lintel e o jardim
    L = p.L; w = 0xe9e9e6; g = 0xeeeeec # x = 24.06 - s
    pilar(p, 0, .5, -.75, 0, 2.5); pilar(p, 3.62, 4.1, -.75, 0, 2.5); p.mat('reboco', BC); p.cx(-.02, 4.15, 2.5, 2.78, -.8, .05, 0, ''); p.cx(-.12, 4.25, 2.78, 2.98, -.95, .16, 0, ''); fx(p, 0x35383a, 1.9, 2.3, 2.6, 2.68, .05, .09, t='t'); portao_(p, .5, 3.62, 2.42, g, 1, -.3, .12)
    p.mat('liso', g); p.cx(.55, 3.57, .75, .79, -.33, -.27, 0, 'ed'); solido(p, .5, 3.62, -.35, -.25, -1, 2.4)
    for a, b in ((4.1, 9.5), (11.6, L)): mureta(p, a, b, .42, BC, capa=0xd9d6ce, passo=2.7); grade_(p, a, b, .48, 1.72, g, -.07, .115, 'v', 1.95, .014); solido(p, a, b, -.2, 0, -1, 1.7); p.mat('liso', g); p.cx(a, b, .98, 1.02, -.085, -.055, 0, 'ed')
    pilar(p, 9.5, 9.9, -1.35, 0, 2.55); pilar(p, 11.25, 11.6, -1.35, 0, 2.55); p.mat('reboco', BC); p.cx(9.4, 11.7, 2.55, 2.72, -1.45, .08, 0, ''); p.cx(9.3, 11.8, 2.72, 2.86, -1.55, .18, 0, ''); portao_(p, 9.9, 11.25, 2.2, g, 1, -1.2, .12); fx(p, 0xb59f86, 9.9, 11.25, -.2, .16, -1.35, -.05, mt='ladrilho', t='b'); fx(p, 0x2b2d2f, 9.88, 9.93, 1.35, 1.6, -.6, -.5); solido(p, 9.9, 11.25, -1.25, -1.15, -1, 2.2)
    # jardim: gramado, duas trilhas de cimento, cicas, bolas de buxo e pedras claras
    tapete(p, 4.1, L - .2, -3.0, -.15, 'grama', 0xffffff, .08, 3); tapete(p, L - 5.2, L - .2, -19, -3.0, 'grama', 0xffffff, .08, 4); [tapete(p, a, b, -3.0, .1, 'concreto', 0xb4ada0, .06) for a, b in ((.5, 1.45), (2.65, 3.62))]; tapete(p, 1.45, 2.65, -3.0, -.35, 'grama', 0xffffff, .09); tapete(p, 9.9, 11.25, -3.0, -1.35, 'ladrilho', 0xb59f86, .1)
    for t, x, z, s in (('azaleia', 15.6, -5, .9), ('azaleia', 15.2, -13, .8)): planta(p, t, x, z, s)
    cica(p, 5.7, -1.6, 1.0); cica(p, 7.0, -1.8, 1.05, 2); cica(p, 13.7, -1.8, 1.15, 2); [buxo(p, *q) for q in ((8.5, -2.3, .36), (9.1, -1.2, .28), (12.4, -2.5, .34), (4.6, -2.5, .3), (.25, -2.0, .28), (.25, -2.7, .3), (3.9, -2.2, .28), (14.6, -2.5, .3), (15.4, -8.5, .4), (15.4, -10.5, .36))]
    for i, (x, z, r) in enumerate(((7.6, -1.3, .16), (8.7, -.8, .13), (12.1, -1.5, .17), (15.0, -1.2, .14), (16.2, -3.6, .2))): bola(p, x, .14, z, r, [0xd8d4c8, 0xc9c2b4][i % 2], 'concreto', 7)
    p.mat('concreto', 0x8d8a83); p.tubo([(15.9, -.5, -2.9), (15.9, 6.8, -2.9)], [.15, .1], 8, 0, 1); solido(p, 15.75, 16.05, -3.05, -2.75, -1, 6) # segundo poste, dentro do jardim
def muropedra(p): # lado da Cônego Phillippi: muro de pedra com gradil branco, depois a descida da garagem
    L = p.L; blocos(p, 0, L, 1.0, 0x9d968a, e=.25, bw=.62, bh=.34); mureta(p, 0, L, 1.0, 0x9d968a, None, e=.25, capa=0xc9c5bb); grade_(p, 0, L, 1.06, 1.85, 0xeeeeec, -.12, .13, 'v', 2.2, .014); solido(p, 0, L, -.25, 0, -1, 1.8); tapete(p, L, L + 3.4, -4.9, .3, 'concreto', 0x9b9488, .05, 2); pilar(p, L, L + .25, -.3, 0, 1.9, 0xcfcac0)
# ---------- lado nordeste ----------
def verde(p): # fim da praça: barranco de grama, árvores, banco-prancha, quiosques de palha, rampa de corrimão amarelo e o muro verde e ouro
    L, D = p.L, p.D; f = lambda x, z: .07 + .62 * sm(x / 4.2) * sm((-z - .15) / 3.6); r0, r1 = 12.0, 13.75 # x = s - 36.7
    pano(p, esp(0, r0, 1.5), [0, -.6, -1.3, -2.1, -2.9, -3.75], f, 'grama', 0xe6e0d0); pano(p, esp(r1, L - .15, .6), [0, -1, -2, -3, -3.75, -6, -9, -14], f, 'grama', 0xb9a890); pano(p, [r0, r1], [.05, -1.3, -2.6, -3.75, -5.2], lambda x, z: .1 + .6 * sm((-z) / 4.4) * 1.0, 'concreto', 0x99958a)
    pano(p, esp(0, r0, 2.4), [*esp(-3.75, -D, 4.5)], lambda x, z: f(x, z) + .008, 'concreto', 0x918b80); pano(p, [r0, r1], [*esp(-5.2, -D, 5)], lambda x, z: f(x, z) + .008, 'concreto', 0x918b80); pano(p, [r1, L - .15], [*esp(-14, -D, 5)], lambda x, z: f(x, z) + .008, 'concreto', 0x918b80)
    am, vd = 0xcfa02c, 0x3f7a4c
    for x in (r0 - .05, r1 + .05): cano(p, am, [(x, .1, -.5), (x, .98, -.55), (x, 1.55, -4.2), (x, 1.55, -6.6), (x, .5, -6.65)], .026, 5); [cano(p, am, [(x, .2, z), (x, y, z)], .022, 4) for z, y in ((-2.4, 1.27), (-4.3, 1.53))]
    # muro: verde embaixo, ouro em cima, topo em degraus para o fundo
    for a, b, h in ((0, 10, 3.0), (10, 20, 3.0), (20, D, 2.4)):
        for y0, y1, c in ((-.5, 2.25, vd), (2.25, h, am)): p.mat('reboco', c, 3, 9, 9); p.quad((L - .15, y0, -b), (L - .15, y0, -a), (L - .15, y1, -a), (L - .15, y1, -b))
        p.mat('casca', 0xa39d8c, 4, 9, 9); p.quad((L, -.5, -a), (L, -.5, -b), (L, h, -b), (L, h, -a)); p.mat('concreto', 0x8c877b); p.cx(L - .18, L + .03, h, h + .05, -b, -a, 0, 'b')
    for y0, y1, c in ((-.5, 2.25, vd), (2.25, 3.05, am)): fx(p, c, L - .2, L + .05, y0, y1, -.02, .22, mt='reboco', t='b')
    solido(p, L - .2, L + .05, -D, .22, -1, 3)
    # banco de prancha grossa, lixeira azul
    p.mat('madeira', 0x6a4a34); [p.cx(x, x + .16, 0, 1.25 if i else 1.1, -1.25, -1.1, 0, 'b') for i, x in enumerate((2.6, 5.0))]; p.cx(1.9, 6.0, .72, .96, -1.1, -.98, 0, ''); p.cx(3.4, 6.0, .42, .52, -1.1, -.62, 0, ''); [p.cx(x, x + .1, 0, .42, -1.0, -.7, 0, 'bc') for x in (3.6, 5.7)]; solido(p, 1.9, 6.0, -1.25, -.62, -1, 1)
    p.mat('liso', 0x2f5f9a); [p.cx(x, x + .05, 0, 1.2, -.75, -.7, 0, 'b') for x in (.35, .85)]; p.cx(.35, .9, 1.0, 1.35, -.74, -.71, 0, ''); p.mat('liso', 0xb9c2cc); p.cx(.42, .83, .25, .85, -.85, -.6, 0, '')
    def palha(): # guarda-sol de palha com mesa de concreto
        t = np.linspace(0, 2 * math.pi, 15); g = np.random.default_rng(4); k = g.uniform(.93, 1.08, 15); k[-1] = k[0]; A = np.array([[(r * k[i] * math.cos(a), y - (.12 * (i % 2) if r > 1.4 else 0), -r * k[i] * math.sin(a)) for r, y in ((1.55, 1.95), (1.35, 2.15), (.75, 2.6), (.04, 2.95))] for i, a in enumerate(t)]); p.mat('madeira', 0x8d7a58); p.fita(A, t, [0, .3, 1, 1.8], lisoi=0, lisoj=0); p.mat('madeira', 0x54432f); p.fita(A * [1, 1, 1] - [0, .05, 0], t, [0, .3, 1, 1.8], inv=1); p.tubo([(0, -.3, 0), (0, 2.8, 0)], .07, 6); p.mat('concreto', 0xb5ada0); p.tubo([(0, .68, 0), (0, .76, 0)], .5, 10, 0, 1); [p.cx(x - .16, x + .16, -.2, .42, z - .16, z + .16, 0, 'b') for x, z in ((.85, 0), (-.85, 0), (0, .85), (0, -.85))]
    for x, z in ((7.8, -8.6), (3.2, -13.5), (10.4, -13.8), (6.0, -19.5), (11.0, -21.5)): p.peca(('palha',), x, .69 if x > 4 else .55, z, palha); solido(p, x - .4, x + .4, z - .4, z + .4, -1, 1.45)
    # pérgola de ripas escuras com trepadeira (foto, atrás das árvores)
    p.mat('madeira', 0x4b3a2a); [p.cx(x, x + .1, 0, 2.9, z, z + .1, 0, 'b') for x in (2.4, 5.9) for z in (-7.4, -9.6)]; [p.cx(2.3, 6.1, y, y + .1, -9.62, -9.56, 0, '') for y in (1.1, 1.5, 1.9, 2.3)]; [p.cx(2.2, 6.2, 2.9, 3.0, z, z + .08, 0, '') for z in np.arange(-9.7, -7.2, .4)]; p.mat('liso', 0x2b2f38); p.cx(3.4, 5.0, 2.35, 2.8, -7.36, -7.32, 0, '')
    for t, x, z, s in (('mata2', -.2, -3.2, .5), ('extremosa', 1.3, -1.6, .62), ('ligustro', 2.0, -3.4, .8), ('extremosa', 4.4, -2.5, .8), ('ligustro', 6.8, -3.2, .85), ('ligustro', 8.8, -3.0, 1.0), ('ligustro', 10.6, -4.6, 1.0), ('jeriva', 11.3, -2.6, .72), ('mata2', 14.35, -6.8, .62), ('ligustro', 14.3, -10.5, .9), ('ligustro', .8, -11, .8), ('extremosa', 1.0, -20, .9), ('ligustro', 13.9, -18, .8), ('mata2', 9, -27, .6), ('ligustro', 3, -27.5, .9)): planta(p, t, x, z, s, 1)
    y = lambda x, z: f(x, z) - .05
    for i, (x, z, r) in enumerate(((.6, -2.4, .4), (2.9, -2.9, .5), (5.6, -3.0, .45), (7.6, -2.2, .4), (9.7, -2.4, .5), (10.9, -1.9, .4), (14.3, -.8, .34), (14.2, -1.6, .42), (14.4, -2.5, .4), (14.2, -3.4, .45), (14.4, -4.4, .4), (11.2, -4.0, .5))): p.tp; buxo(p, x, z, r * (1 + y(x, z)), [0x46592f, 0x5a6a3a, 0x3c5230][i % 3])
    folhas_(p, 9.0, -1.5, y(9, -1.5), 14, 1.0, .8, .4, 6, .22); folhas_(p, 3.9, -2.4, y(3.9, -2.4), 12, .8, .7, .3, 7, .2); folhas_(p, 14.3, -5.6, .6, 14, .7, .7, .3, 8, .14); [planta(p, 'azaleia', x, z, s) for x, z, s in ((14.35, -2.9, 1.3), (6.9, -2.7, 1.3))]
    mureta(p, 0, L - .2, 1.2, 0xc3bba6, 'casca', e=.15, z=-D + .1); solido(p, 0, L, -D, -D + .15, -1, 1.2)
def madeira(p): # casa de madeira branca de mata-junta, oitão creme, varandinha recuada e venezianas creme
    L, D = p.L, p.D; b, cr = 0xe3e4e6, 0xd8c8aa; y = .95; H = 3.95; h = 1.7; V = lambda x, w, yy=y + .95, hh=1.15: ven_(x, yy, w, hh, cr)
    p.mat('caiado', 0xc9c6bd); p.cx(-.02, L + .02, -1.5, y, -D - .02, .02, 0, 'bc')
    corpo(p, 0, L, -D, 0, H, b, [dict(t='o', x=.22, y=y, w=3.4, h=2.3, d=1.35, fc=b, piso=0xb7ab98, vs=[V(.45, 1.4), dict(t='p', x=2.05, y=y + .01, w=.95, h=2.1, pc=cr)]), V(4.3, 1.55)], [V(3, 1.3), V(8, 1.3)], [V(2.5, 1.2), J(6.2, y + 1.3, .6, .6, n=1, cq=cr, fino=1), V(9.5, 1.4), dict(t='h', x=D - 1.3, y=y, w=1.1, h=2.3, d=.12)], [P_(2.4)], y0=y, mat='caiado', suj=.3)
    def ripa(): p.mat('caiado', 0xeceded); p.quad((-.02, y, .014), (.02, y, .014), (.02, H, .014), (-.02, H, .014)); p.mat('caiado', 0xb9bcc0); p.quad((.02, y, .012), (.036, y, .004), (.036, H, .004), (.02, H, .012))
    def solta(x, vs): return all(not (a - .06 < x < b + .06) for a, b in vs)
    [p.peca(('ripa',), x, 0, 0, ripa) for x in np.arange(.12, L, .24) if solta(x, ((.2, 3.62), (4.3, 5.85)))]
    for q, vs in (('d', ((3, 4.3), (8, 9.3))), ('e', ((2.5, 3.7), (6.2, 6.8), (9.5, 10.9), (D - 1.3, D - .2)))):
        with p.lado(q): [p.peca(('ripa',), x, 0, 0, ripa) for x in np.arange(.15, D, .36) if solta(x, vs)]
    duas_aguas(p, 0, L, -D, 0, H, h, 1.1, 0x7c6a60, parede_=0xd3c3a6, beira=0xd9d0bd, bf=.65)
    p.mat('liso', 0xa8987c) # tábuas em diagonal do oitão
    for i in range(1, 15): x = i * L / 2 / 15; yt = lambda x: H + h * x / (L / 2); d = (yt(x) - H) * .62; [p.quad(*(((u(x), H + .03, .012), (u(x + .025), H + .03, .012), (u(min(L / 2, x + d + .02)), yt(x + d) - .22 if x + d < L / 2 else H + h - .4, .012), (u(min(L / 2, x + d)), yt(x + d) - .22 if x + d < L / 2 else H + h - .4, .012))[::1 if s > 0 else -1])) for s, u in ((1, lambda v: v), (-1, lambda v: L - v)) if yt(x) - H > .3]
    fx(p, 0xd9d0bd, -.03, L + .03, H - .05, H + .06, 0, .05, mt='madeira', t='t'); p.mat('reboco', 0xd6d3cb); [p.cx(2.0, 3.6, -.6, y - i * .19, i * .3, (i + 1) * .3, 0, 'b' + ('t' if i else '')) for i in range(5)]; p.mat('caiado', b); p.cx(.1, .24, y, H, -.14, .015, 0, 'bct')
    solido(p, 3.62, L, -D, 0, -1, H); solido(p, 0, 3.62, -D, -1.35, -1, H); solido(p, 0, 3.62, -1.35, 0, -1, y); solido(p, .1, .24, -.14, 0, -1, H)
def frentemadeira(p): # gradil branco sobre mureta manchada, dois portões, canteiro com pau-d'água e o poste preto de madeira
    L = p.L; g = 0xe9eaec; m0, m1 = 2.45, 10.05 # x = s - 51.9
    mureta(p, m0, m1, .3, 0xcfccc2, 'casca', capa=0xbab5aa); grade_(p, m0, m1, .34, 1.66, g, -.07, .115, 'v', 2.5, .015); p.mat('liso', g); p.cx(m0, m1, .82, .87, -.085, -.055, 0, 'ed')
    for a, b in ((.02, m0 - .03), (m1 + .03, L)): portao_(p, a, b, 1.72, g, 1, -.2, .115); p.mat('liso', g); p.cx(a, b, .5, .55, -.215, -.185, 0, 'ed'); solido(p, a, b, -.25, -.12, -1, 1.7)
    solido(p, m0, m1, -.2, 0, -1, 1.7); tapete(p, 0, m0 + .7, -19, .1, 'concreto', 0xa09a8e, .06, 3); tapete(p, m1 + .2, L, -17, .1, 'concreto', 0x8f8a7e, .06, 3); tapete(p, m0 + .7, m1 + .2, -3.3, -.15, 'grama', 0xffffff, .09, 3); tapete(p, 5.75, 7.5, -3.3, -.2, 'concreto', 0xb7b1a4, .12)
    p.mat('madeira', 0x3b3531); p.tubo([(8.35, -.6, -.75), (8.35, 6.9, -.75)], [.13, .1], 8, 0, 1); solido(p, 8.2, 8.5, -.9, -.6, -1, 6)
    for t, x, z, s in (('azaleia', 9.6, -2.6, .8),): planta(p, t, x, z, s)
    dracena(p, 7.75, -2.2, 1.75); dracena(p, 8.6, -2.5, 1.95, 3); dracena(p, 8.1, -2.7, 1.2, 4); dracena(p, 4.7, -2.4, .9, 5); [buxo(p, *q) for q in ((3.5, -1.6, .28), (5.3, -2.7, .3), (10.2, -4.6, .34), (10.2, -6.6, .32), (12.9, -2.4, .34), (12.9, -4.2, .36), (12.9, -6.4, .3))]
def azulado(p): # cobertura do corredor com armação azul (foto)
    L, D = p.L, p.D; az = 0x2e4a7c; telha(p, (0, 3.0, 0), (L, 3.0, 0), (L, 3.45, -D), (0, 3.45, -D), 0x8f9396, 'fibro'); p.mat('liso', az); [p.cx(.02, L - .02, 2.78 + k * .15, 2.86 + k * .15, -k * D / 3 - .1, -k * D / 3, 0, '') for k in range(4)]; [p.cx(x, x + .08, -.6, 2.85 + k * .15, -k * D / 3 - .1, -k * D / 3 - .02, 0, 'bc') for k in range(4) for x in (.02, L - .1)]
    [cano(p, az, [(.06 + i * (L - .12) / 6, 2.5 if i % 2 else 2.8, -.05), (.06 + (i + 1) * (L - .12) / 6, 2.8 if i % 2 else 2.5, -.05)], .02, 4) for i in range(6)]; p.mat('liso', az); p.cx(.02, L - .02, 2.46, 2.52, -.08, -.02, 0, '')
def blocao(p): # galpão de blocos aparentes manchados atrás da casa: só a empena aparece na rua; telhado pela aérea
    L, D = p.L, p.D; c = 0x8b867c; corpo(p, 0, L, -D, 0, 7.0, c, [J(9.6, 4.4, 1.3, .8, n=2, fino=1)], [], [], [R_(4, 4, 3.2)], mat='casca'); duas_aguas(p, 0, L, -D, 0, 7.0, 1.55, .12, 0x7f6152, parede_=c, beira=0x6b665e, bf=.05)
    p.mat('concreto', 0x6f6a61); p.cx(0, L, 6.9, 7.08, 0, .02, 0, 't'); solido(p, 0, L, -D, 0, -1, 8)
def rancho(p): cobertura(p, 0, p.L, -p.D, 0, 2.5, 0x86837c, 0x4a4540, 2, .2)
def infocel(p): # sobrado branco da esquina: InfoCel num canto, parede escura comprida com a churrasqueira, porta de vidro e a varanda aberta em cima
    L, D = p.L, p.D; b = 0xd9d9d6; H = 9.0; ES = 0x3a3c43; CC = 0x9c9a92; fr = 0x8d9893; dj = lambda x, y, w, h, n: J(x, y, w, h, n=n, cq=0xdadcdb, fino=1)
    bs = lambda x, y=3.5, w=2.1, h=.82: dict(t='b', x=x, y=y, w=w, h=h, n=4, cq=0x7d8182); av, aw, ay, ah = 16.25, 2.05, 5.05, 2.3
    parede(p, 0, 3.65, p.low, 3.25, 0xe6e6e3, [dict(t='h', x=.45, y=.95, w=.9, h=1.8, d=.12), dict(t='h', x=1.42, y=.1, w=1.05, h=2.5, d=.1)], suj=.2)
    p.mat('vitrine', 0xffffff, 41, .9, 1.8); p.quad((.45, .95, -.1), (1.35, .95, -.1), (1.35, 2.75, -.1), (.45, 2.75, -.1), [(0, 0), (.9, 0), (.9, 1.8), (0, 1.8)]); fx(p, 0xeceded, 1.42, 2.47, .1, 2.6, -.1, -.07, t='tb'); fx(p, 0x22262b, 1.55, 2.34, .75, 2.4, -.07, -.05, t='t'); texto(p, 'InfoCel', 1.945, 1.35, .15, -.05, 0xf0f0ee, larg=.66); fx(p, 0xd9dadb, 1.6, 1.68, 1.0, 1.12, -.05, -.02)
    fx(p, 0x24343a, 0, 3.65, -.3, .28, 0, .02, t='tb'); recado(p, .5, 1.3, .35, .85, .005, 0x3c4a44, 2); [fx(p, c, .14, .32, y, y + .18, 0, .012, t='t') for y, c in ((2.4, 0x3f7f92), (1.95, 0xa8344a), (1.5, 0x24282a))]; recado(p, 2.6, 3.4, 1.85, 2.7, .005, 0x3a3f44, 4); recado(p, 2.6, 3.5, .55, 1.6, .005, 0xc4685a, 4)
    fx(p, 0x1d2124, -1.25, 3.2, 2.8, 4.02, .35, .5); texto(p, 'InfoCel', 1.35, 3.36, .52, .5, 0xf0f0ee, larg=2.9, grosso=.02); texto(p, 'ASSISTÊNCIA', 1.35, 2.98, .22, .5, 0xe6e6e4, larg=2.75); fx(p, 0xb23a3e, -.85, -.45, 3.1, 3.32, .5, .52, t='t'); fx(p, 0xe9e9e6, -.83, -.47, 3.4, 3.82, .5, .52, t='t'); fx(p, 0x1d2124, -.77, -.53, 3.46, 3.76, .52, .53, t='t'); solido(p, -1.25, 3.2, .3, .5, 2.8, 4)
    # parede escura, nicho do gás, churrasqueira de chapa, colunas de tijolinho preto e porta de vidro
    parede(p, 3.65, 14.15, p.low, 3.25, ES, [dict(t='h', x=3.75, y=.25, w=1.15, h=1.6, d=.35, rc=0xb0aea6, piso=0x9a978e)], suj=.5); p.mat('concreto', 0x54524e); p.quad((3.75, .25, -.34), (4.9, .25, -.34), (4.9, 1.85, -.34), (3.75, 1.85, -.34)); fx(p, 0xa9adad, 3.78, 4.87, 1.1, 1.82, -.05, -.02); fx(p, 0x8f9394, 3.78, 4.87, 1.42, 1.46, -.02, 0, t='t'); [cano(p, 0x3f5a78, [(x, .27, -.18), (x, .8, -.18), (x, .9, -.18)], [.15, .15, .06], 8) for x in (4.1, 4.5)]
    fx(p, 0x55585a, 9.15, 11.5, .75, 1.4, .1, .65, mt='zinco'); fx(p, 0x8b8a80, 9.12, 11.53, 1.4, 1.44, .08, .67, mt='zinco'); p.mat('liso', 0x2b2d2f); [p.cx(x, x + .04, -.3, .75, z, z + .04, 0, 'bc') for x in (9.17, 11.44) for z in (.12, .58)]; solido(p, 9.15, 11.5, .1, .65, -1, 1.4)
    p.mat('liso', 0xb9b8b0, 3); r = np.random.default_rng(8); [p.quad((x, y, .006), (x + w, y - .02, .006), (x + w * .8, y + h, .006), (x - .02, y + h * .7, .006)) for x, y, w, h in zip(r.uniform(5.5, 13.8, 13), r.uniform(.35, .85, 13), r.uniform(.05, .2, 13), r.uniform(.04, .14, 13))]; cano(p, 0xc9c9c2, [(5.7, -.1, .05), (5.7, .45, .05)], .025, 5)
    p.mat('tijolo', 0x26272b); p.cx(14.15, 15.45, p.low, 3.25, -.2, .1, 0, 'bc'); p.cx(18.0, L + .02, p.low, 3.25, -.2, .1, 0, 'bc'); [p.cx(a, b_, y, y + .05, .1, .125, 0, 't') for a, b_ in ((14.15, 15.45), (18.0, L)) for y in np.arange(.15, 3.2, .2)]
    parede(p, 15.45, 18.0, p.low, 3.25, ES, [V_(15.5, .3, 2.45, 2.75, n=4, pf=2, cq=0xb5b9b9, ramo=3)], suj=.2); p.mat('madeira', 0x4a3b33); p.cx(15.5, 18.6, -.3, .12, 0, .75, 0, 'tb'); p.cx(15.5, 18.4, .12, .28, 0, .4, 0, 'tb')
    # andar de cima
    parede(p, 0, L, 3.25, H, b, [bs(.35, 3.55, 2.1, .7), bs(6.1), bs(9.95), bs(15.15), dj(.45, 5.65, 2.35, 1.6, 4), dj(3.75, 6.45, 1.0, .8, 2), dj(6.25, 5.9, 2.25, 1.38, 4), dj(10.25, 5.9, 1.75, 1.38, 2), dict(t='h', x=av, y=ay, w=aw, h=ah, d=.2)], base=0, suj=1.1)
    with p.lado('d'): parede(p, 0, D, 3.25, H, b, [bs(1.6, w=2.6), bs(6.4, w=2.0), dict(t='h', x=.3, y=ay, w=5.7, h=ah, d=.2), dj(7.4, 5.9, 1.4, 1.3, 2)], base=0); parede(p, 0, D, p.low, 3.25, ES, [V_(.7, .3, 2.3, 2.7, n=2, pf=1, cq=PR, ramo=0), V_(3.6, .9, 3.4, 1.7, n=3, cq=PR, ramo=0), P_(7.9, 1.0, 2.3, pc=0x2b2d30)], suj=.4)
    p.mat('reboco', 0xcfcfcb); x0, x1, z0 = 15.9, L - .2, -6.1; p.quad((x0, ay, -.2), (x1, ay, -.2), (x1, ay, z0), (x0, ay, z0)); p.quad((x0, ay + ah, z0), (x1, ay + ah, z0), (x1, ay + ah, -.2), (x0, ay + ah, -.2)); 
    with p.em(mv(x0, 0, -.2, math.pi / 2)): parede(p, 0, 5.9, ay, ay + ah, 0xcfcfcb, [J(1.6, ay + .05, 1.7, 2.0, n=2, cq=0x5a4436, ps=0, fino=1)], base=0)
    with p.em(mv(0, 0, z0)): parede(p, x0, x1, ay, ay + ah, 0xcfcfcb, [], base=0)
    grade_(p, av, av + aw, ay + .05, ay + .95, 0xb9bcbd, -.1, .13, 'v', 2.1)
    with p.lado('d'): grade_(p, .3, 6.0, ay + .05, ay + .95, 0xb9bcbd, -.1, .13, 'v', 1.9)
    with p.lado('e'): parede(p, 0, D, p.low, H, b, [dj(1.3, 5.8, 1.5, 1.4, 2), dj(4.6, 6.4, .8, .8, 1), dj(7.4, 5.8, 1.5, 1.4, 2)], suj=.8); fx(p, 0x7d4a3a, 6.2, 6.7, 3.5, 3.8, 0, .012, mt='tijolo', t='t'); cano(p, 0xb7b8b5, [(8.7, -.2, .05), (8.7, 7.4, .05)], .03, 5)
    with p.lado('f'): parede(p, 0, L, p.low, H, 0xcfcec9, [dj(x, y, 1.5, 1.2, 2) for x in (2, 7.4, 12.6) for y in (1.2, 5.8)])
    p.mat('reboco', fr); [p.cx(-.02, L + .02, y, y + .06, 0, .035, 0, 't') for y in (4.78, 8.2)]
    with p.lado('d'): [p.cx(0, D, y, y + .06, 0, .035, 0, 't') for y in (4.78, 8.2)]
    with p.lado('e'): [p.cx(0, D, y, y + .06, 0, .035, 0, 't') for y in (4.78, 8.2)]
    # telhado baixo de fibrocimento atrás da platibanda, marquise, toldo de ripas da esquina
    telha(p, (L - .15, H - .75, -D + .1), (.15, H - .75, -D + .1), (.15, H - .25, -.2), (L - .15, H - .25, -.2), 0x7d7b77, 'fibro'); p.mat('zinco', 0x59605e); [p.cx(*q, 0, 'b') for q in ((-.05, L + .05, H, H + .07, -.2, .06), (-.05, .18, H, H + .07, -D - .05, -.2), (L - .18, L + .05, H, H + .07, -D - .05, -.2))]; p.mat('reboco', b); p.quad((L, H - .9, -.18), (0, H - .9, -.18), (0, H, -.18), (L, H, -.18)); [p.quad((x, H - .9, a), (x, H - .9, b_), (x, H, b_), (x, H, a)) for x, a, b_ in ((.16, -.18, -D), (L - .16, -D, -.18))]
    p.mat('casca', CC); p.cx(3.5, L + 1.0, 3.14, 3.34, 0, .95, 0, 't'); p.cx(L, L + 1.0, 3.14, 3.34, -D, 0, 0, 'ef')
    X = L + 2.85; p.mat('liso', 0x33363a); [p.cx(L + 1.0, X, 2.98 - .0, 3.03, z, z + .11, 0, '') for z in np.arange(-6.8, -.5, .3)]; [p.cx(L + .95, X, 2.86, 2.98, z, z + .06, 0, '') for z in (-6.8, -3.6, -.5)]; p.cx(X - .06, X, 2.86, 2.98, -6.8, -.44, 0, ''); [p.cx(X - .06, X, -.8, 2.9, z, z + .06, 0, 'bc') for z in (-6.8, -3.6, -.5)]; [solido(p, X - .06, X, z, z + .06, -1, 2.9) for z in (-6.8, -3.6, -.5)]
    p.mat('madeira', 0x6b4630); p.cx(L + .9, L + 1.6, .66, .74, -4.6, -2.9, 0, ''); [p.cx(x, x + .3, .36, .42, -4.6, -2.9, 0, '') for x in (L + .45, L + 1.75)]; [p.cx(L + .5, L + 2.0, -.3, .36, z, z + .08, 0, 'b') for z in (-4.4, -3.2)]; [p.cx(L + 1.1, L + 1.4, .36, .66, z, z + .08, 0, 'bc') for z in (-4.4, -3.2)]; solido(p, L + .45, L + 2.05, -4.6, -2.9, -1, .7)
    # placa da esquina: disco claro, nome ilegível na foto
    fx(p, 0x2b2d30, L + .1, L + 1.5, 3.5, 5.55, .1, .32); p.mat('liso', 0x8e9192); p.disco(L + .8, 4.75, .325, .52, 20); p.mat('liso', 0x3a3d40); p.disco(L + .8, 4.75, .33, .46, 20); recado(p, L + .45, L + 1.15, 4.6, 4.9, .33, 0xb9bbba, 2); recado(p, L + .3, L + 1.3, 3.65, 4.1, .32, 0xc9cac8, 2)
    split(p, 9.45, 3.42, 0); cano(p, 0xe2e2de, [(10.0, 3.6, .04), (10.0, 7.3, .04), (10.25, 7.62, .2), (10.6, 7.68, .45)], .025, 5, liso=.1); fx(p, 0xb9bdbd, 10.5, 10.75, 7.62, 7.7, .38, .6); antena_(p, 4.0, 3.75, 0); suporte(p, 3.1, 5.1, 0)
    solido(p, 0, L, -D, 0, -1, H)
def antena_(p, x, y, z): p.mat('borracha', 0x24262a); p.disco(x, y, z + .2, .22, 12); p.tubo([(x, y - .1, z), (x, y, z + .2)], .02, 4)
def passeio(faixas, larg): # calçada de cimento remendado; larg = [(x0, x1, até onde vai)]
    def f(p):
        for a, b, w in larg: pano(p, esp(a, b, 1.5), [-.02, -.6, -1.3, -w], lambda x, z: .205 + .03 * sm(-z / .5), 'concreto', 0x8f8a80)
        for a, b, w, c in faixas: pano(p, esp(a, b, 1.5), [-.62, -1.3, -w], lambda x, z: .243, 'concreto', c)
    return f
def esquinaroher(p): # calçada da esquina, sob o toldo
    pano(p, esp(0, p.L, 1.4), esp(0, -12.3, 1.5), lambda x, z: .235, 'concreto', 0x928d83)
P('edificio', 'd', 24.1, 54.5, 12.3, 17.7, edificio, alt=.24); P('terraco', 'd', 24.1, 56.9, 4.95, 7.4, terraco, cola=1)
P('casa da esquina', 'd', 11.5, 24.0, 10.4, 16.5, esquina); P('frente esquina', 'd', 6.6, 24.06, 7.4, 19, frenteesquina, cola=1)
q_ = lambda s, o: [round(float(v), 3) for v in R.A + R.d * s + R.n * o]; R.obras.append(dict(nome='muro pedra', a=q_(6.6, -7.4), b=q_(6.6, -23), L=15.6, D=4.9, fn=muropedra, cola=1))
P('verde', 'e', 36.7, 51.8, 6.95, 30, verde, cola=1); P('casa de madeira', 'e', 55.7, 62.0, 10.9, 13.5, madeira); P('frente madeira', 'e', 51.9, 65.1, 7.7, 19, frentemadeira, cola=1)
P('cobertura azul', 'e', 52.0, 55.2, 17.2, 9, azulado); P('blocao', 'e', 50.6, 63.4, 27.4, 17, blocao); P('rancho', 'e', 62.3, 65.0, 20.5, 6, rancho)
P('infocel', 'e', 65.2, 83.8, 8.4, 10.1, infocel)
P('passeio ne', 'e', 36.7, 83.8, 4.95, 3.5, passeio([(15.2, 18, 2.7, 0xa29c91), (25.6, 29, 2.7, 0x9b968b), (30, 47, 3.4, 0x858178)], [(0, 15.1, 1.95), (15.1, 28.5, 2.7), (28.5, 47.1, 3.4)]), cola=1); P('passeio so', 'd', 6.0, 24.06, 4.95, 2.4, passeio([(4.5, 9, 2.4, 0x99948a)], [(0, 18.06, 2.42)]), cola=1)
P('esquina roher', 'e', 83.8, 86.9, 6.3, 12.3, esquinaroher, cola=1)
OBRAS = R.obras
