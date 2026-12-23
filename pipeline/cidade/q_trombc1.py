# Avenida Trombock entre o semáforo e a Nicolau Gesing, pela ficha tromb_centro (Street View de 06/2025; e2 de frente em 12/2021) e a vista aérea.
# Os prédios da avenida são os de centro.js e ficam como estão: aqui entra o que faltava em volta deles. Lado 'e' = nordeste. s a partir do semáforo; o = distância da linha A-B.
from leve import *
R = Rua((-55, -148), (200, 64)); TIRA = [[13.1, -139.9], [71.4, -89.8], [82.6, -69.1]]
AZ, CP, PB = 0x6f7888, 0x8f9298, 0xf2f2f0
def tela_(p, x0, x1, y0, y1, z=0, mod=2.4, c=0x8d9490): # tela de arame em pano aberto, com travessa em cima e embaixo
    n = max(1, round((x1 - x0) / mod)); w = (x1 - x0) / n; h = y1 - y0
    def f():
        p.mat('zinco', c); p.cx(0, w, h - .035, h, -.018, .018, 0, 'ed'); p.cx(0, w, 0, .035, -.018, .018, 0, 'ed'); k = max(2, round(w / .3)); m = max(2, round(h / .2))
        for s in (1, -1):
            for i in range(1, k): a = w * i / k; p.quad(*[(a + s * u, v, 0) for u, v in ((-.004, 0), (.004, 0), (.004, h), (-.004, h))])
            for j in range(1, m): b = h * j / m; p.quad(*[(w / 2 + s * u, v, 0) for u, v in ((-w / 2, b - .004), (w / 2, b - .004), (w / 2, b + .004), (-w / 2, b + .004))])
    for i in range(n): p.peca(('tela', round(w, 3), round(h, 3)), x0 + i * w, y0, z, f)
def mancha(p, x0, x1, z0, z1, c, y, sem=1, k=.5): # terra espalhada: pano com a beira torta
    r = np.random.default_rng(sem); n = max(3, round((z1 - z0) / 1.1)); m = max(3, round((x1 - x0) / 1.3)); A = []
    for i in range(n + 1): q = min(i, n - i) == 0; a, b = x0 + r.uniform(0, k) + q * k, x1 - r.uniform(0, k) - q * k; z = z1 - (z1 - z0) * i / n; A.append([(a + (b - a) * j / m, y, z + (r.uniform(-.3, .3) if q else 0)) for j in range(m + 1)])
    A = np.array(A); p.mat('casca', c, 9); p._p(A.reshape(-1, 3), [(0, 1, 0)] * (n + 1) * (m + 1), A.reshape(-1, 3)[:, [0, 2]] * [1, -1], [f for i in range(n) for j in range(m) for a in (i * (m + 1) + j,) for f in ((a, a + 1, a + m + 2), (a, a + m + 2, a + m + 1))][::1])
def folhatela(p, w, h): # folha do portão: quadro de cano com tela
    fx(p, 0x8d9490, 0, .05, .08, h, -.025, .025); fx(p, 0x8d9490, w - .05, w, .08, h, -.025, .025); fx(p, 0x8d9490, .05, w - .05, h * .5, h * .5 + .04, -.02, .02); tela_(p, .05, w - .05, .08, h)
# ---------- lado nordeste ----------
def estacionamento(p): # terreno vazio de cimento gasto; x = s - 39,7. A mureta engole a que centro.js já tem, os mourões dela seguram a tela
    L = p.L; cz = 0xa0a1a0; tapete(p, 0, L, -23.6, -.5, 'concreto', 0x99968d, .1, 1.3); mancha(p, .5, 9.8, -23.2, -.7, 0xb9ab90, .15, 3, .9)
    mancha(p, 1.0, 8.4, -4.6, -.9, 0xa58e6c, .185, 4, 1.6); mancha(p, 2.6, 7.6, -15.5, -10.5, 0xb09f80, .185, 5, 1.4)
    mureta(p, 1.5, 10.9, .62, cz, e=.52, z=.02, passo=2.4); tela_(p, 1.5, 10.9, .7, 1.62, -.04); solido(p, 1.5, 10.9, -.5, .02, -1, 1.6)
    for a, b in ((1.5, 2.9), (10.9, 9.5)): p.mat('concreto', 0x9a968c); p.tubo([(a, 1.5, -.3), (b, .55, -.3)], .05, 4) # escoras das pontas
    p.mat('pedra', 0xb9a98c); p.cx(.05, 1.45, -.5, 1.95, -.62, .06, 0, 'b'); fx(p, 0x8f8d88, 0, 1.5, 1.95, 2.02, -.66, .1, mt='concreto') # quadro dos medidores
    for i in range(3): fx(p, 0xc9cccb, .2 + i * .38, .5 + i * .38, 1.0, 1.5, .06, .1); fx(p, 0x4c5557, .25 + i * .38, .45 + i * .38, 1.2, 1.42, .1, .106)
    solido(p, 0, 1.5, -.65, .1, -1, 2)
    for x in (11.0, 15.75): fx(p, 0x9a968c, x - .08, x + .08, -.5, 1.9, -.2, -.04, mt='concreto')
    with p.em(mv(11.1, 0, -.12)): folhatela(p, 2.25, 1.75)
    solido(p, 11.05, 13.3, -.2, -.05, -1, 1.7)
    with p.em(mv(15.66, 0, -.2, math.pi / 2 + .12)): folhatela(p, 2.25, 1.75) # a outra folha fica aberta para dentro
    for x, z, k in ((1.2, -9, .8), (.5, -16, .9), (14.9, -14.6, .8), (.6, -20, 1.0)): planta(p, 'tufo', x, z, k)
def fundoestac(p): # muro baixo do fundo, com bananeiras na frente e o arvoredo fechado por trás
    L = p.L; mureta(p, 0, L, 1.7, 0xd3d1ca, z=0, passo=2.6); solido(p, 0, L, -.15, 0, -1, 1.7); tapete(p, 0, L, .02, 1.6, 'grama', 0xffffff, .06, 2.2)
    for x, z, k in ((1.2, .75, .7), (2.6, .9, .8), (14.6, .8, .75)): planta(p, 'bana', x, z, k, 1)
    for t, x, z, k in (('ligustro', 1.4, -1.3, .85), ('mata2', 5.2, -1.9, .5), ('ligustro', 8.0, -1.2, .9), ('ligustro', 10.6, -1.4, 1.0), ('mata2', 13.4, -1.9, .55)): planta(p, t, x, z, k, 1)
    planta(p, 'samambaia', 6.9, .8, 1.2); planta(p, 'touceira', 12.6, .9, .8)
def fundocinza(p): # sem referência de fachada: a aérea mostra telhado cinza-azulado comprido e uma ponta clara
    L, D = p.L, p.D; c = 0xd9d6cd; corpo(p, 0, L, -D, 0, 2.7, c, lados(jan((2.6, 7.4, 13.2), 1.1, 1.4, 1.0)), lados([J(2, 1.1, 1.4, 1.0, n=2, cq=0xd4d6d6)]), lados([J(2, 1.1, 1.4, 1.0, n=2, cq=0xd4d6d6)]), lados(jan((2, 7, 12), 1.2, 1.4, 1.1)), suj=.5)
    quatro_aguas(p, 0, 11.2, -D, 0, 2.75, 1.2, .45, 0x6d7a82, 'fibro', calhas=0); quatro_aguas(p, 12.1, L, -D, 0, 2.75, 1.1, .45, 0xc9c3b2, 'fibro', calhas=0); solido(p, 0, L, -D, 0, -1, 2.9)
def telheiro(p): cobertura(p, 0, p.L, -p.D, 0, 2.9, 0x8f8f84, 0x6a6f72, 4, .4) # sem referência: coberta baixa que a aérea mostra atrás do prédio de três andares
def tuias(p): # ficha e5: fechado de ciprestes e tuias atrás do muro de pedra; completa as que centro.js já planta
    tapete(p, .3, p.L - .3, -8, -.4, 'grama', 0xffffff, .05, 2.4)
    for x, z, h in ((8.6, -4.0, 7.6), (9.9, -2.0, 6.4), (10.9, -5.6, 8.6), (12.6, -5.8, 7.6), (15.2, -3.6, 8.4), (18.0, -4.6, 9.4), (20.4, -5.0, 8.8), (6.4, -5.2, 6.6), (.8, -4.6, 7), (2.7, -4.4, 6.2), (5.0, -4.5, 7.4), (7.4, -2.0, 6.6), (9.9, -4.6, 8.4), (12.1, -4.4, 7.2), (14.3, -5.2, 8.8), (16.9, -4.0, 8.6), (18.3, -2.2, 7.4), (19.5, -3.6, 9.2), (20.9, -2.3, 7.8), (16.5, -1.7, 6.2)): planta(p, 'tuia', x, z, round(h / 7, 2))
def murolateral(p): # muro branco comprido entre o jardim das tuias e a casa branca (aérea)
    L = p.L; mureta(p, 0, L, 2.2, 0xdcd9d1, passo=3); solido(p, 0, L, -.15, 0, -1, 2.2)
def piscina(p): # quintal da casa branca visto de cima: piscina e piso claro; x = s - 112,3
    L, D = p.L, p.D; tapete(p, 0, L, -D, 0, 'ladrilho', 0xd6cfbf, .05, 2.4); a, b, c, d = 1.0, 7.6, -D + 1.2, -1.8
    fx(p, 0xe6e2d8, a - .35, b + .35, -.2, .2, c - .35, d + .35, mt='concreto'); p.mat('ladrilho', 0x2f7f9c); p.quad((a, .205, d), (b, .205, d), (b, .205, c), (a, .205, c)); solido(p, a - .35, b + .35, c - .35, d + .35, -1, .2)
    p.mat('zinco', 0xc4c6c8); [p.tubo([(b + .2, .2, d - 1 - k), (b + .2, .95, d - 1 - k), (b - .3, .95, d - 1 - k), (b - .3, .2, d - 1 - k)], .02, 5, .12) for k in (0, .5)]
    for x in (8.9, 10.4): fx(p, 0xeceae4, x, x + .6, .05, .32, -5.4, -3.6); fx(p, 0xeceae4, x, x + .6, .32, .75, -5.5, -5.35)
def edicula(p): # sem referência de fachada: telhado marrom baixo no corredor entre as duas casas
    L, D = p.L, p.D; c = 0xddd8ca; corpo(p, 0, L, -D, 0, 2.7, c, [P_(.6, .85, 2.1, pc=0x6b4a35), J(2.3, 1.05, 1.5, 1.0, n=2, cq=0xd4d6d6, fino=1)], lados(jan((1.6, 5.2), 1.1, 1.3, 1.0)), lados(jan((2.2, 6), 1.1, 1.3, 1.0)), suj=.5); quatro_aguas(p, 0, L, -D, 0, 2.75, 1.2, .5, 0x84695d); solido(p, 0, L, -D, 0, -1, 2.9)
def pano(p, x0, x1, tipo): # muro azul-acinzentado da esquina, no mesmo desenho do trecho pronto: cego 'm' ou com pedra e vidro 'v'
    cp = lambda y, a, b: fx(p, CP, x0 - .02, x1 + .02, y, y + .045, a, b, mt='granito')
    n = max(1, round((x1 - x0) / 2)); X = np.linspace(x0, x1, n + 1)
    for a, b in zip(X, X[1:]): p.mat('reboco', AZ, 3, 9, 50); p.cx(a, b, -1.4, 2.35 if tipo == 'm' else .7, -.25, 0, 0, 'b')
    if tipo == 'm': cp(2.35, -.29, .045); return
    p.mat('pedra', 0xcfc1a8, 2); p.cx(x0, x1, .7, 1.33, -.22, .02, 0, 'b'); cp(1.33, -.26, .06); p.mat('liso', PB); [p.cx(x0, x1, y, y + .07, -.16, -.07) for y in (1.375, 2.26)]; k = max(2, round((x1 - x0) / 1.2))
    for i in range(k + 1): x = x0 + .035 + (x1 - x0 - .07) * i / k; p.cx(x - .035, x + .035, 1.44, 2.26, -.16, -.07, 0, 'cb')
def lanterna(p, x, y=1.82): p.peca(('lant',), x, y, 0, lambda: (fx(p, 0x1b1c1e, -.05, .05, -.12, .16, 0, .03), fx(p, 0x1b1c1e, -.09, .09, .12, .16, .03, .22), fx(p, 0x1b1c1e, -.07, .07, -.14, -.11, .05, .2), fx(p, 0xe9dcb8, -.06, .06, -.11, .12, .06, .19)))
def leque(p, x, z, h): # palmeira azul de folha em leque (Street View): tronco grosso com tocos de folha e copa redonda
    p.mat('casca', 0x7a5a44); p.tubo([(x, -.3, z), (x + .05, h * .5, z), (x, h, z)], (.3, .21, .24), 9); r = np.random.default_rng(6)
    for i in range(14): a = i * 2.4; y = h * (.62 + .36 * i / 14); p.mat('madeira', 0x8a6a50); p.tubo([(x + .18 * math.cos(a), y, z + .18 * math.sin(a)), (x + .42 * math.cos(a), y + .3, z + .42 * math.sin(a))], .035, 4)
    def folha(c, e): # a luz da folha sai para fora e para cima, senão a copa fica preta por baixo
        def f():
            n = 14; t = np.linspace(-1.95, 1.95, n + 1); R_ = [1.02 if i % 2 else .74 for i in range(n + 1)]; Q = [(R_[i] * math.sin(a), .75 + R_[i] * math.cos(a) * .95, -.10 * abs(math.sin(a)) - .07 * (i % 2)) for i, a in enumerate(t)]; N = nz([(q[0] * .5, .85, -.45) for q in [(0, 0)] + Q]); P = [(0, .75, .05)] + Q; F = [(0, i + 1, i + 2) for i in range(n)]
            for s in (1, -1): p.mat('liso', c if s > 0 else 0x8a9d8e); p._p([(x_, y_, z_ + s * .012) for x_, y_, z_ in P], N if s < 0 else nz([(q[0] * .5, .6 * math.cos(e) + .8 * math.sin(e), .8 * math.cos(e) - .6 * math.sin(e)) for q in P]), [(0, 0)] * len(P), F if s < 0 else [(a, d, b) for a, b, d in F])
            p.mat('liso', 0x93a08a); p.cx(-.018, .018, 0, .78, -.01, .02, 0, 'cb')
        return f
    for i in range(30):
        a = i * 2.39996; e = [.25, .6, .95, 1.3, 1.65, 1.95][i // 5]; k = float(r.uniform(1.0, 1.2)); m = mv(0, 0, 0, a); c, s_ = math.cos(e), math.sin(e); m2 = np.eye(4); m2[1:3, 1:3] = [[c, -s_], [s_, c]]; p.peca(('leq', i // 5), x, h - .05, z, folha([0xa3b8a8, 0x9ab09f, 0xb0c2b4][i // 5 % 3], e), m @ m2 @ np.diag([k, k, k, 1.]))
def esquina(p): # o muro da ficha vai até a esquina da Nicolau Gesing e dobra, com o topo no nível do trecho pronto; x = s - 152,6
    L, D = p.L, p.D; pano(p, 0, .7, 'm'); pano(p, .7, L - .8, 'v'); pano(p, L - .8, L, 'm'); lanterna(p, L - .4); lanterna(p, .35); solido(p, 0, L, -.25, 0, -1, 2.35)
    with p.lado('d'):
        for a, b, t in ((.26, 1.2, 'm'), (1.2, 6.2, 'v'), (6.2, 7.4, 'm'), (7.4, 12.4, 'v'), (12.4, 13.6, 'm'), (13.6, 18.4, 'v'), (18.4, D, 'm')): pano(p, a, b, t)
        [lanterna(p, x) for x in (.6, 6.8, 13.0, 19.2)]; solido(p, 0, D, -.25, 0, -1, 2.35)
    with p.lado('f'): pano(p, .26, L, 'm'); solido(p, 0, L, -.25, 0, -1, 2.35)
def jardimesquina(p): # palmeira azul, ciprestes e poste branco atrás do muro
    L, D = p.L, p.D; tapete(p, .05, L - .25, -D + .25, -.25, 'grama', 0xffffff, .06, 2.2)
    leque(p, 2.5, -2.6, 4.3); [planta(p, 'tuia', x, z, k) for x, z, k in ((1.3, -7.6, .8), (3.2, -9.8, .95), (1.5, -12.6, .75), (3.3, -15.4, .9))]; [planta(p, t, x, z, k) for t, x, z, k in (('azaleia', 1.4, -1.3, 1.1), ('buxinho', 3.9, -1.2, 1.3), ('azaleia', 3.7, -5.6, 1.2), ('vasocapim', 1.2, -4.9, 1.2), ('hortensia', 2.6, -18, 1.2))]
    p.mat('liso', 0xf0f0ec); p.tubo([(1.0, -.2, -2.6), (1.0, 3.1, -2.6)], .045, 7); p.tubo([(1.0, .0, -2.6), (1.0, .35, -2.6)], .09, 7); p.cx(.62, 1.38, 2.95, 3.0, -2.63, -2.57); [bola(p, x, 3.12, -2.6, .15, 0xf4f2e8, n=8) for x in (.62, 1.38)]
def balizas(p): # três balizas de faixa preta e amarela na ponta da calçada
    def f():
        for i in range(5): p.mat('liso', 0xd9b11f if i % 2 else 0x1d1e20); p.tubo([(0, .17 + i * .16, 0), (0, .33 + i * .16, 0)], .055, 8)
        p.mat('liso', 0x1d1e20); p.tubo([(0, .97, 0), (0, .99, 0)], .055, 8, 0, 1)
    for x, z in ((0, 0), (1.0, -.5), (1.75, -1.35)): p.peca(('bal',), x, 0, z, f); solido(p, x - .07, x + .07, z - .07, z + .07, -1, 1)
# ---------- lado sudoeste ----------
def britas(p): # pátio de brita da ficha d1, por cima do piso calçado do jogo; x = 48,2 - s
    L = p.L; tapete(p, 0, L, -15.6, 0, 'casca', 0xb3ab9b, .075, 2)
    for i, (x, z, w, d, c) in enumerate(((1.4, -2, 6, 3, 0xa79e8d), (10, -1.2, 7, 3.2, 0xbdb6a7), (8.6, -9.6, 7, 4.4, 0xa59c8b), (15.8, -8, 7.4, 4.6, 0xb9b1a1), (17.4, -1.2, 6, 3, 0xa79e8d))): mancha(p, x, x + w, z - d, z, c, .115, 20 + i, 1.5)
    for x, z, k in ((.5, -4, .8), (.6, -8.6, .9), (.4, -13.4, .8), (10.4, -15.2, .9), (4.6, -15.3, .8)): planta(p, 'tufo', x, z, k)
def beirabrita(p): tapete(p, 0, p.L, -p.D, -.05, 'casca', 0xa89f8e, .205, 2, 7) # calçada de terra e brita até a Henrique Buss
def cacau(p): # contêiner-loja preto: porta de vidro de quatro folhas sob toldo cinza, painel de doces à direita
    L, D = p.L, p.D; pt = 0x1b1a1b; y = .16; h = 2.95; fx(p, 0x55524c, .1, L - .1, -.6, y, -D + .1, -.1, mt='concreto')
    vs = [V_(.45, y + .02, 3.5, 2.2, n=4, pf=2, cq=0x101112, ramo=2)]; corpo(p, 0, L, -D, 0, h, pt, vs, y0=y, mat='liso', suj=0); fx(p, 0x2a292a, -.04, L + .04, h, h + .1, -D - .04, .04)
    for q, w in (('d', D), ('f', L), ('e', D)): # nervura do contêiner nas faces fechadas
        with p.lado(q): [p.peca(('nerv',), x, y, 0, lambda: fx(p, 0x242324, 0, .11, .14, h - y - .14, 0, .03, t='tcb')) for x in np.arange(.22, w - .2, .3) ]
    for x in (0, L - .1): fx(p, 0x2a292a, x, x + .1, y, h, 0, .05)
    fx(p, 0x141314, .2, L - .2, h + .1, h + .82, -.2, -.06); fx(p, 0x8a7142, .2, L - .2, h + .1, h + .13, -.06, -.05); texto(p, 'CACAU SHOW', L / 2, h + .3, .34, -.06, 0xcfcac0, larg=3.5)
    A = lambda e: [(.2, 2.72 - e, .02), (.2, 2.4 - e, 1.75), (4.2, 2.4 - e, 1.75), (4.2, 2.72 - e, .02)]; p.mat('liso', 0x8b8d8f); p.quad(*A(0)); p.quad(*A(.02)[::-1]); fx(p, 0x7b7d7f, .2, 4.2, 2.2, 2.42, 1.73, 1.76) # toldo
    p.mat('liso', 0x2b2d30); [p.tubo([(x, 2.3, .03), (x, 2.38, 1.7)], .018, 5) for x in (.25, 4.15)]
    with p.em(mv(3.9, 0, 0)): # painel ao lado da porta, foto de doces: só manchas de cor, sem copiar a imagem
        fx(p, 0x3b2016, .2, 2.1, .35, h - .15, 0, .03); r = np.random.default_rng(12)
        for i, (x, yy, a, c) in enumerate(((.55, .85, .28, 0x7a4526), (1.15, .8, .3, 0x57301c), (1.72, .9, .28, 0x8f5a34), (.75, 1.4, .26, 0xb98a55), (1.35, 1.45, .28, 0x6b3a22), (1.82, 1.6, .2, 0xc9a06a))): p.mat('liso', c); p.disco(x, yy, .034 + i * .002, a, 12); p.mat('liso', 0xe4cfa6); p.disco(x + a * .2, yy + a * .25, .05 + i * .001, a * .35, 8)
        recado(p, .45, 1.8, 2.05, 2.55, .031, 0xd9cdb4, 2)
    split(p, 1.0, h + .12, -D + .1); fx(p, 0x77736a, 0.3, 4.1, -.4, y, 0, .75, mt='concreto'); [planta(p, 'vasobuxo', x, .4, 1.1) for x in (.0, 4.55)]; p.luzes.append((L / 2, 2.2, .9)); solido(p, 0, L, -D, 0, -1, h + .3)
def vikings(p): # trailer preto de lanches com letreiro em cima e cobertura de lona sobre postes de metal; 'LANCHES VIKINGS' lido na fachada
    L, D = p.L, p.D; pt = 0x1a1b1c; p.mat('liso', pt); p.cx(0, L, .5, 2.5, -D, 0); fx(p, 0x2b2d2f, -.03, L + .03, 2.5, 2.56, -D - .03, .03); fx(p, 0x2a2c2d, .1, L - .1, .36, .5, -D + .1, -.1); fx(p, 0x3a3c3d, L, L + .9, .42, .5, -D / 2 - .05, -D / 2 + .05)
    p.mat('borracha', 0x141516); [p.tubo([(L * .52, .32, a), (L * .52, .32, a + .2)], .32, 14, 0, 1) for a in (-.16, -D - .04)]; fx(p, 0xb9bbbd, L * .52 - .12, L * .52 + .12, .2, .44, .04, .05); [fx(p, 0x55585a, x - .05, x + .05, 0, .5, -.3, -.2) for x in (.25, L - .25)]
    fx(p, 0x26282a, .25, L - .25, 1.45, 2.3, 0, .03); texto(p, 'LANCHES', 1.0, .8, .32, .0, 0xe9e8e3, larg=1.45); texto(p, 'VIKINGS', L - 1.05, .8, .32, .0, 0xd9b52c, larg=1.45); fx(p, 0xe0b92c, L - .8, L - .3, 1.18, 1.34, 0, .02)
    fx(p, 0x141516, -.1, L + .1, 2.72, 3.5, .02, .1); texto(p, 'LANCHES', 1.05, 2.95, .34, .1, 0xf0efe9, larg=1.6); texto(p, 'VIKINGS', L - 1.1, 2.95, .34, .1, 0xf0efe9, larg=1.6); p.mat('liso', 0xe6d3b4); p.disco(L / 2 - .02, 3.14, .112, .2, 12); p.mat('liso', 0xb5532c); p.disco(L / 2 - .02, 3.02, .118, .14, 10)
    [fx(p, 0x33363a, x - .02, x + .02, 2.56, 2.75, .0, .06) for x in (.3, L - .3)]; a, b, z = -.3, L + .3, 3.9; A = lambda e: [(a, 2.62 - e, .1), (a, 2.25 - e, z), (b, 2.25 - e, z), (b, 2.62 - e, .1)]; p.mat('liso', 0x6f7071); p.quad(*A(0)); p.quad(*A(.02)[::-1]); fx(p, 0x5f6061, a, b, 2.03, 2.26, z - .01, z + .02)
    for x in (a + .06, b - .06):
        for w, h in ((z - .08, 2.22), (1.4, 2.48)): fx(p, 0x2b2d30, x - .03, x + .03, -.3, h, w - .03, w + .03); solido(p, x - .05, x + .05, w - .05, w + .05, -1, 2.2)
    for x, w in ((.8, 2.6), (3.0, 2.8)): # mesinhas
        fx(p, 0x7a5232, x - .4, x + .4, .7, .74, w - .4, w + .4, mt='madeira'); fx(p, 0x2b2d30, x - .03, x + .03, .02, .7, w - .03, w + .03); [fx(p, 0x7a5232, x + q - .17, x + q + .17, .42, .46, w - .17, w + .17, mt='madeira') for q in (-.7, .7)]; [fx(p, 0x2b2d30, x + q - .02, x + q + .02, .02, .42, w - .02, w + .02) for q in (-.7, .7)]; solido(p, x - .4, x + .4, w - .4, w + .4, -1, .74)
    p.luzes.append((L / 2, 2.1, 1.2)); solido(p, 0, L, -D, .1, -1, 2.6)
def totem(p): # placa de duas faces no poste de madeira meio torto
    p.mat('madeira', 0x4a3c32); p.tubo([(.12, -.3, 0), (-.05, 3.1, 0)], .09, 7); solido(p, 0, .2, -.1, .1, -1, 3)
    with p.em(mv(0, 0, 0, .5)):
        fx(p, 0x17181a, -.75, .75, 2.7, 4.3, -.16, .16)
        for g in (0, math.pi):
            with p.em(mv(0, 0, 0, g)): [texto(p, a, 0, y, h, .16, c, larg=w) for a, y, h, c, w in (('LANCHES', 3.82, .3, 0xd9b52c, 1.2), ('FOOD TRUCK', 3.48, .2, 0xe9e8e3, 1.15), ('VIKINGS', 3.02, .3, 0xd9b52c, 1.2))]
def placaverde(p): # placa de indicação, verde, com o nome lido na própria placa
    [fx(p, 0x8f9496, x - .03, x + .03, -.3, 2.3, -.03, .03) for x in (.15, 1.35)]; fx(p, 0x2f5b45, 0, 1.5, 1.35, 2.3, .03, .06); texto(p, 'ASSOCIAÇÃO', .66, 1.92, .19, .06, 0xe4e8e2, larg=1.05); texto(p, 'CEGERO', .66, 1.56, .19, .06, 0xe4e8e2, larg=.7); fx(p, 0xe4e8e2, 1.3, 1.34, 1.55, 2.05, .06, .066); solido(p, .1, 1.4, -.05, .06, -1, 2.3)
def bandeira(p): # bandeira de propaganda, sem texto
    for g in (0, math.pi):
        with p.em(mv(0, 0, 0, g)): p.mat('liso', 0x3a1f16); s = 1 if not g else -1; Q = [(.03 * s, .8), (.6 * s, .8), (.66 * s, 2.1), (.46 * s, 2.8), (.03 * s, 3.05)]; F = orelhas(Q); p._p([(x, y, .01) for x, y in Q], [(0, 0, 1)] * 5, Q, F); p.mat('liso', 0xc9a45a); p.cx(min(.12 * s, .5 * s), max(.12 * s, .5 * s), 1.2, 2.3, .011, .014, 0, 't')
    p.mat('liso', 0x2b2d2f); p.tubo([(0, .03, 0), (0, 3.1, 0)], .02, 5); p.cx(-.28, .28, .02, .09, -.28, .28); solido(p, -.1, .1, -.1, .1, -1, 2)
# ---------- lugares ----------
P = R.poe
P('estacionamento', 'e', 39.7, 55.7, 9.3, 24, estacionamento, cola=1); P('fundo estac', 'e', 39.8, 56.0, 33.2, 1, fundoestac, cola=1); P('fundo cinza', 'e', 43.6, 60.4, 36.6, 5.8, fundocinza); P('telheiro', 'e', 61.6, 69.6, 34.6, 5.4, telheiro)
P('tuias', 'e', 87.6, 109.6, 10.2, 8, tuias, cola=1)
P('muro lateral', 'e', 0, 27, 0, 1, murolateral, cola=1); q = lambda s, o: [round(float(v), 3) for v in R.A + R.d * s + R.n * o]; R.obras[-1].update(a=q(109.75, 11), b=q(109.75, 38), L=27) # em pé na divisa: x corre para o fundo, uma face para cada quintal
P('piscina', 'e', 112.3, 124.3, 33.6, 9.4, piscina, cola=1); P('edicula', 'e', 131.8, 135.9, 31.6, 8.6, edicula)
P('esquina', 'e', 152.45, 157.3, 8.74, 21.1, esquina); P('jardim esquina', 'e', 152.45, 157.3, 8.74, 21.1, jardimesquina, cola=1); P('balizas', 'e', 157.0, 158.8, 6.5, 2, balizas, cola=1)
P('britas', 'd', 23.4, 48.2, 9.2, 15.6, britas, cola=1); P('beira brita', 'd', 24.2, 48.2, 7.4, 1.85, beirabrita, cola=1); P('cacau', 'd', 37.0, 43.1, 14.4, 2.5, cacau); P('vikings', 'd', 43.8, 47.8, 16.6, 2.1, vikings); P('totem', 'd', 46.4, 46.6, 11.9, .3, totem, cola=1); P('placa verde', 'd', 46.1, 47.6, 9.5, .2, placaverde, cola=1); P('bandeira', 'd', 36.5, 36.9, 11.6, .4, bandeira, cola=1)
eixo = lambda s: float(np.interp(s, [57, 66.3, 163], [3.9, 3.8, 2.3]))
for a, b in ((90, 98.5), (98.5, 107), (107, 115.5), (115.5, 124), (124, 132.4), (137, 145), (145, 151), (151, 157.2)): # ladrilho cinza com a faixa tátil vermelha
    o = max(eixo(a), eixo(b)) + 3.32; P(f'calcada {int(a)}', 'e', a, b, o, 9.35 - o, lambda p: (tapete(p, 0, p.L, -p.D, 0, 'ladrilho', 0x9b9a96, .185, 3), tapete(p, 0, p.L, -p.D + .3, -p.D + .72, 'ladrilho', 0x9c4f44, .197, 3)), cola=1)
OBRAS = R.obras
