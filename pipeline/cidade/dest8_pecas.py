# Peças dos lugares de destaque da João Lucas Weber e da Zezo Dácio: escola, ginásio, prédio em obra, casa de madeira, painel, pasto, geminadas, galpão no barranco, oficina e comércios.
from dest4_pecas import *
from bairro import mundo, dseg
from bairro_destaque import bascs
from bairro_frente import cercamoirao
casas.telha, casas.cumeeira = telha, cumeeira
CR8, BG8, VE8, AZ8 = 0xe6dfcb, 0xb39d7b, 0x2f5f48, 0x44536a
def longe_nao(f):
    def g(*a, **k):
        with perto(): f(*a, **k)
    return g
def alt_para(a, b, D, y): # quanto somar à altura automática da obra para o piso ficar em y (a conta é a de quadras.js)
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); u = (b - a) / L; v = np.array([-u[1], u[0]]); H = lambda x, z: mundo().H(*(a + u * x + v * z)); h = [H(0, 0), H(L, 0), H(0, -D), H(L, -D), H(L / 2, 0)]; return round(y - max(h[4] + .19, min(h) + (max(h) - min(h)) * .7 + .12), 3)
@longe_nao
def corrimao(p, P, c=0xe6e6e2, h=.95, passo=1.4): # guarda de tubo ao longo dos pontos (x, y, z), com montantes
    p.mat('liso', c); [p.tubo([(x, y + k, z) for x, y, z in P], .028, 5) for k in (h, h * .55)]
    for a, b in zip(P, P[1:]):
        n = max(1, round(math.dist(a, b) / passo))
        for i in range(n + 1): q = [s + (t - s) * i / n for s, t in zip(a, b)]; p.tubo([(q[0], q[1] - .05, q[2]), (q[0], q[1] + h, q[2])], .025, 4)
def terra_(p, c, r, h, x, z, sd): # a cúpula de bola() com material de terra: em 'grama' o jogo pinta de verde
    m = p.mat; p.mat = lambda t, k, *a: m('casca', k); bola(p, c, r, h, -.12, x, z, sd); del p.mat
def vidrada(p, x0, x1, y1, c, n=2): # porta de vidro liso de duas folhas, com puxadores
    pele(p, x0, x1, .03, y1, n, 1, c, .02); m = (x0 + x1) / 2; p.mat('zinco', 0xc4c6c8); [qd(p, m + s * .12 - .014, m + s * .12 + .014, .8, 1.45, .08) for s in (-1, 1)]
def monte(p, x, z, r, h, c, sd): terra_(p, c, r, h, x, z, sd); k = r * .62; solido(p, x - k, x + k, z - k, z + k, -.6, h * .72)
def cobogo(p, x0, x1, h, c, z=0): # muro de elemento vazado entre pilaretes
    muro(p, x0, x1, .5, c, z=z, sol=0); n, w, k = cabe(x1 - x0, 2.2)
    def f():
        p.mat('reboco', c, 5); p.cx(0, .16, -.3, h, -.16, .02, 0, 'b'); p.cx(.16, 2.2, h - .12, h, -.13, -.01, 0, '')
        def g(): p.mat('concreto', esc(c, .93)); [qd(p, x - .025, x + .025, .5, h - .12, -.04) for x in np.linspace(.16, 2.2, 10)[1:-1]]; [qd(p, .16, 2.2, y - .025, y + .025, -.045) for y in np.linspace(.5, h - .12, 5)[1:-1]]
        g()
        with p.em(mv(2.36, 0, -.14, math.pi)): g()
    [p.peca(('cbg8', c, h), x0 + i * w, 0, z, f, esp(k)) for i in range(n)]; solido(p, x0, x1, z - .14, z, -.6, h)
# ---------- João Lucas Weber ----------
def escola8(p): # frente térrea da escola: x = 491 - s; bloco largo à esquerda, bloco raso à direita na frente do ginásio, entrada com colunas e rampa
    L = p.L; H = 4.5; m = 26.5; e0, e1 = 40.4, 48.2
    def ala(x0, x1, z0, fr):
        n = max(1, round((x1 - x0) / 3.4)); F = {q: jan(-z0, max(1, round(-z0 / 3.6)), 1.5, 2.3, 1.3, 'm', 0xe2e4e2, 1) for q in fr if q != 'a'}; F['a'] = jan(x1 - x0, n, 1.5, 2.4, 1.35, 'm', 0xe2e4e2, 0); F['f'] = F.get('f') and jan(x1 - x0, n, 1.5, 2.3, 1.3, 'm', 0xe2e4e2, 2)
        caixa(p, (x0, x1, z0, 0, H), CR8, {k: v for k, v in F.items() if v}, barra=(BG8, 1.15), suj=.7, faces='a' + fr); plat(p, x0, x1, z0, 0, H, .85, CR8, capa=BG8, forro=0); solido(p, x0, x1, z0, 0, -1.8, H + chao_plat(.85))
        [split(p, x0 + (x1 - x0) * (i + 1) / n, 3.0, .01) for i in range(0, n - 1, 2)]
    ala(0, m, -16.4, 'def'); ala(m, e0, -4.1, 'f'); ala(e1, L, -4.1, 'df')
    caixa(p, (e0, e1, -4.1, .5, 5.2), BG8, {}); plat(p, e0, e1, -4.1, .5, 5.2, .45, BG8, capa=CR8, forro=0); solido(p, e0, e1, -4.1, .5, -1.8, 5.2)
    with p.em(mv(e0, 0, .5)): vidrada(p, 1.6, 6.2, 2.7, 0xe2e4e2, 4)
    p.mat('reboco', CR8, 5); p.cx(e0 - .5, e1 + .5, 3.15, 3.6, .5, 4.0, 0, 't'); solido(p, e0 - .5, e1 + .5, .5, 4., 3.15, 3.6)
    for x in np.linspace(e0 - .1, e1 + .1, 4): p.mat('reboco', CR8, 5); p.tubo([(x, p.low, 3.5), (x, 3.16, 3.5)], .17, 10); solido(p, x - .16, x + .16, 3.34, 3.66, -1.5, 3.1)
    p.mat('concreto', 0xb0aba0); p.cx(e0 - .5, e1 + .3, p.low, .02, .5, 4.0, 0, 'tb'); a = e0 + .6; b = e0 + 3.8; [p.cx(a, b, p.low, -.16 * (i + 1), 4.0, 4.3 + i * .32, 0, 'tb') for i in range(3)]
    x0, x1, za, zb, q = e1 + .3, L + 3.2, 1.5, 3.7, -.95 # rampa: desce para a direita, ao lado da fachada
    p.mat('concreto', 0xb7b2a7); p.quad((x0, .02, zb), (x1, q, zb), (x1, q, za), (x0, .02, za)); p.quad((x0, p.low, zb), (x1, p.low, zb), (x1, q, zb), (x0, .02, zb)); p.quad((x1, p.low, za), (x0, p.low, za), (x0, .02, za), (x1, q, za))
    corrimao(p, [(x0, .02, zb - .06), (x1, q, zb - .06)]); corrimao(p, [(x0, .02, za + .06), (x1, q, za + .06)]); corrimao(p, [(b + .1, .02, 3.92), (x0, .02, 3.92)]); corrimao(p, [(e0 - .45, .02, .7), (e0 - .45, .02, 3.92), (a - .05, .02, 3.92)])
    for z in (za + .06, zb - .06): solido(p, x0, x1, z - .05, z + .05, -1.4, .6)
def abrigo(p, x0, x1): # abrigo de ônibus: estrutura escura, fundo de vidro, painéis São Ludgero nas pontas
    c = 0x3a3f44; p.mat('liso', c)
    for x in (x0, (x0 + x1) / 2, x1): p.cx(x - .05, x + .05, -.3, 2.55, -1.55, -1.45, 0, 'b'); solido(p, x - .06, x + .06, -1.56, -1.44, -.5, 2.5)
    p.cx(x0 - .35, x1 + .35, 2.55, 2.7, -1.75, .1, 0); solido(p, x0 - .35, x1 + .35, -1.75, .1, 2.5, 2.7); p.mat('vidro', 0xffffff, 41.5, x1 - x0, 1.7); dois(lambda: qd(p, x0 + .1, x1 - .1, .5, 2.2, -1.5)); p.mat('madeira', 0x8a6648); p.cx(x0 + 1.2, x1 - 1.2, .42, .5, -1.4, -.95, 0); p.mat('liso', c); [p.cx(x - .04, x + .04, -.2, .42, -1.35, -1.0, 0, 'cb') for x in (x0 + 1.5, x1 - 1.5)]; solido(p, x0 + 1.2, x1 - 1.2, -1.4, -.95, -.3, .5)
    for x in (x0, x1): # painel de ponta, legível dos dois lados
        p.mat('liso', 0x2f5f9c); p.cx(x - .05, x + .05, .25, 2.35, -1.4, -.1, 0); solido(p, x - .06, x + .06, -1.4, -.1, -.4, 2.35)
        for s, r in ((.055, math.pi / 2), (-.055, -math.pi / 2)):
            with p.em(mv(x + s, 0, -.75, r)): p.mat('liso', 0xe6e6e0); qd(p, -.58, .58, 1.25, 1.95, .004); nome(p, 'SÃO', 0, 1.66, .2, .008, 0x2f5f9c, .5); nome(p, 'LUDGERO', 0, 1.36, .2, .008, 0x2f5f9c, 1.0)
def patio_escola(p): # cerca de tela, calçadas, abrigo recuado, mastros, cabine de luz e vagas pintadas; x = 490 - s
    L = p.L; tapete(p, 0, L, -25.8, -.05, 'grama', 0x7f8f4c, .1, 5); g0, g1 = 41.0, 45.4; ax0, ax1 = 50.2, 60.2; c = 0x35503f
    tapete(p, g0, g1, -5.8, 0, 'ladrilho', 0xa5a096, .15, 3); tapete(p, g1, 58.6, -7.6, -5.8, 'ladrilho', 0xa5a096, .15, 3); tapete(p, ax0 - .6, ax1 + .6, -2.2, .05, 'ladrilho', 0xa09a90, .16, 3)
    for a, b, z in ((0, g0, -.05), (g1, ax0 - .7, -.05), (ax0 - .7, ax1 + .7, -2.3), (ax1 + .7, L - .2, -.05)): grade2(p, a, b, .05, 1.8, c, 't', z, 2.5, 1); solido(p, a, b, z - .05, z + .05, -.6, 1.8)
    for x in (ax0 - .7, ax1 + .7):
        with p.em(mv(x, 0, -2.3, -math.pi / 2)): grade2(p, 0, 2.2, .05, 1.8, c, 't', 0, 2.5, 1)
        solido(p, x - .05, x + .05, -2.3, -.05, -.6, 1.8)
    portao2(p, g0, g1, 1.8, c, 'v', -.07, 2, 1, 1); abrigo(p, ax0 + .5, ax1 - 2.0)
    x = ax1 - .7; p.mat('liso', 0x3f7a4c); p.tubo([(x, .12, -.9), (x, 1.05, -.9)], [.24, .3], 10, 0, 1); p.mat('liso', 0x2c5a38); p.tubo([(x, 1.0, -.9), (x, 1.1, -.9)], .32, 10, 0, 1); solido(p, x - .28, x + .28, -1.18, -.62, -.3, 1.1) # lixeira
    p.mat('concreto', 0xb7b2a7); p.cx(23.4, 28.6, -.4, .3, -3.6, -2.4, 0, 'b'); solido(p, 23.4, 28.6, -3.6, -2.4, -.5, .3) # base e quatro mastros
    for x in (24., 25.35, 26.65, 28.): p.mat('zinco', 0xc4c7c8); p.tubo([(x, .2, -3), (x, 7.2, -3)], [.055, .035], 6, 0, 1); p.tubo([(x, 7.18, -3), (x, 7.3, -3)], .06, 6, 0, 1); solido(p, x - .08, x + .08, -3.08, -2.92, -.5, 6.5)
    x = 76.6; p.mat('reboco', 0xcdbb98, 5); p.cx(x - .8, x + .8, -.5, 2.1, -1.9, -.7, 0, 'b'); p.mat('concreto', 0xa9a59b); p.cx(x - .95, x + .95, 2.1, 2.22, -2.05, -.55, 0); p.mat('liso', 0x8f9698); qd(p, x - .6, x + .6, .15, 1.9, -.68); solido(p, x - .8, x + .8, -1.9, -.7, -.8, 2.2)
    with p.em(mv(78.6, 0, -1.3)): postetrafo(p)
    Y, W = 0xcfae3f, 0xdedcd4 # vagas na beira da pista: zona do ônibus em amarelo, vagas em branco
    lin = lambda a, b, z0, z1, k: tapete(p, a, b, z0, z1, 'liso', k, .085, 4)
    for x in np.arange(4., 41., 5.6): lin(x - .06, x + .06, 2.45, 4.5, W)
    lin(4, 37.7, 4.42, 4.54, W); lin(ax0 - 2, ax1 + 2, 4.42, 4.54, Y); [lin(x - .06, x + .06, 2.45, 4.5, Y) for x in (ax0 - 2, ax1 + 2)]
def montes_terra(p): # terra mexida e montes na frente do ginásio
    tapete(p, .5, p.L - .5, -p.D, -.5, 'casca', 0xa5714f, .125, 5); [monte(p, x, z, r, h, c, i) for i, (x, z, r, h, c) in enumerate(((4.4, -6, 3.2, 1.7, 0x9a6544), (9.6, -9.5, 3.9, 2.2, 0xa56e4a), (15, -6.4, 2.8, 1.4, 0x925f42), (6.2, -15.4, 3.4, 1.9, 0xa0694a), (13.6, -16.8, 3.0, 1.5, 0x9a6544)))]
def ginasio8(p, l, c): # ginásio alto: painéis brancos, pilares verdes, faixa de janelas e platibanda azul-acinzentada
    W, D = c['w'], c['d']; H = 8.5; b = 0xe2e2dc
    for q in 'adef':
        w = W if q in 'af' else D; k = max(1, round(w / 6.2))
        with p.lado(q, 0, W, -D, 0):
            par(p, w, p.low, H, b, bascs(w, 6.2, (6.6,), w / k - .9, 1.25, 0xb4b8b9)); p.mat('reboco', VE8, 5)
            for i in range(k + 1): x = min(max(w * i / k, .22), w - .22); p.cx(x - .22, x + .22, p.low, H, 0, .2, 0, 'tb')
            with perto(): p.mat('concreto', 0xc3c3bc); [qd(p, 0, w, y - .015, y + .015, .012) for y in (2.1, 4.2, 6.3)]
    plat(p, 0, W, -D, 0, H, 1.6, AZ8, vig=.1, capa=esc(AZ8, .85), forro=0)
    for q in 'adef': 
        with p.lado(q, 0, W, -D, 0): chapa(p, 0, W if q in 'af' else D, H + .02, H + 1.55, .045, AZ8)
    k = round(W / 6.2); e = W / k; x = e * (k // 2) + .7; p.mat('enrolar', 0x9da2a4, 0, 5, 4); q = [(x, .02), (x + e - 1.4, .02), (x + e - 1.4, 4.2), (x, 4.2)]; p.quad(*[(*t, .03) for t in q], [(t[1], t[0]) for t in q]); p.mat('liso', VE8); aro(p, x, x + e - 1.4, .02, 4.2, .12, .06)
    for i in (1, k - 2): esquadria(p, dict(k='A', x=e * i + e / 2 - .9, y=.02, w=1.8, h=2.3, c=0x55595c)); p.mat('reboco', AZ8, 5); p.cx(e * i + e / 2 - 1.5, e * i + e / 2 + 1.5, 2.7, 2.9, 0, 1.3, 0, 't')
    solido(p, 0, W, -D, 0, -1.9, H + chao_plat(1.6))
def obra8(p): # térreo de tijolo cru com pilares de concreto, fôrma de madeira e ferros de espera em cima; x = L é o lado da Padre Ludgero
    L, D = p.L, p.D; H = 3.0; t = 0xb5714f; k = 0xa9a8a2; O = lambda x, w, y=.02, h=2.3: dict(k='O', x=x, y=y, w=w, h=h, rc=t)
    F = dict(a=[O(1., 2.6), O(5.2, 1.6, 1., 1.3), O(8.4, 2.6), O(12.6, 1.6, 1., 1.3), O(15.4, 2.4)], d=[O(1.2, 1.6, 1., 1.3), O(5.2, 1.6, 1., 1.3)], e=[O(1.6, 1.6, 1., 1.3), O(6., 1.6, 1., 1.3)], f=[O(3, 1.6, 1., 1.3), O(9, 1., .02, 2.2), O(14, 1.6, 1., 1.3)])
    caixa(p, (0, L, -D, 0, H), t, F, 'tijolo', suj=1.4); solido(p, 0, L, -D, 0, -1.6, H + .35)
    X, Z = np.linspace(.12, L - .12, 5), np.linspace(-.12, -D + .12, 3)
    def pil(): p.mat('concreto', k); p.cx(-.16, .16, -1.6, H, -.16, .16, 0, 'bc'); p.mat('zinco', 0x7a4a36); [p.tubo([(a, H, b), (a, H + 1.25, b)], .013, 3) for a in (-.09, .09) for b in (-.09, .09)]
    for x in X:
        for z in Z: p.peca(('pil8',), float(x), 0, float(z), pil)
    p.mat('concreto', k); p.cx(-.03, L + .03, -.15, .02, -D - .03, .03, 0, 'bc'); m = 0xb08a5c; p.mat('madeira', m); p.cx(-.45, L + .45, H, H + .06, -D - .45, .45, 0); p.cx(-.08, L + .08, H + .06, H + .38, -D - .08, .08, 0, 'b') # assoalho e fôrma da viga
    with perto():
        p.mat('madeira', esc(m, .8)); [p.cx(x - .035, x + .035, H - .1, H + .45, .08, .14, 0, 't') for x in np.arange(.3, L, .75)]; [p.cx(L + .08, L + .14, H - .1, H + .45, z - .035, z + .035, 0, 'e') for z in np.arange(-D + .3, 0, .75)]
        [p.tubo([(x, 0, .32), (x, H, .32)], .045, 5) for x in np.arange(.7, L, 1.9)]; [p.tubo([(L + .32, -.2, z), (L + .32, H, z)], .045, 5) for z in np.arange(-D + 1, 0, 1.9)] # escoras
def canteiro8(p): # terra, tapume de tábuas no lado da Padre Ludgero, areia, tijolos, betoneira, placa azul e pare
    L, D = p.L, p.D; tapete(p, 0, L, -D, -.02, 'casca', 0xa87f5e, .12, 5)
    with p.em(mv(L - .1, 0, 0, math.pi / 2)): grade2(p, .15, D, .02, 2.05, 0x8f7a5e, 'r', 0, 2., 1)
    solido(p, L - .16, L - .04, -D, -.15, -.8, 2.05); monte(p, 5, -1.5, 1.3, .8, 0xc9b48c, 2); monte(p, 8.2, -1.4, 1.1, .7, 0x8f8d88, 5)
    for x, z in ((11.4, -1.4), (12.9, -1.5)): p.mat('madeira', 0x9a7b58); p.cx(x - .6, x + .6, -.1, .14, z - .5, z + .5, 0, 'b'); p.mat('tijolo', 0xb5714f); p.cx(x - .55, x + .55, .14, 1.05, z - .45, z + .45, 0, 'b'); solido(p, x - .6, x + .6, z - .5, z + .5, -.4, 1.05)
    x, z = 2.2, -1.5; p.mat('liso', 0xc98a35); p.tubo([(x - .5, .75, z), (x - .1, .95, z), (x + .35, 1.2, z), (x + .6, 1.35, z)], [.3, .46, .42, .26], 10, 0, 1); p.mat('liso', 0x3a3d40); [p.tubo([(x + a, -.1, z + b), (x, .85, z)], .035, 4) for a in (-.6, .5) for b in (-.4, .4)]; solido(p, x - .6, x + .6, z - .4, z + .4, -.3, 1.3)
    x, z = L - 1.0, -.55; p.mat('zinco', 0x9a9d9e); p.tubo([(x, -.5, z), (x, 2.9, z)], .035, 6, 0, 1); p.mat('liso', 0x2f5f9c); p.cx(x - .5, x + .5, 2.55, 2.85, z + .035, z + .06, 0); p.cx(x - .5, x + .5, 2.2, 2.5, z + .035, z + .06, 0); p.mat('liso', 0xe6e6e0); [aro(p, x - .48, x + .48, y, y + .26, .02, z + .064) for y in (2.57, 2.22)] # placa azul de rua, sem nome lido
    with p.em(mv(L - .45, 0, -.45, math.pi / 2)): # pare, virado para a transversal
        p.mat('zinco', 0x9a9d9e); p.tubo([(0, -.5, 0), (0, 2.3, 0)], .03, 6, 0, 1); T = [math.pi / 8 + i * math.pi / 4 for i in range(8)]
        for r, z_, k in ((.36, .04, 0xe6e6e0), (.33, .046, 0xb0342c)): p.mat('liso', k); p._p([(r * math.cos(t), 2.3 + r * math.sin(t), z_) for t in T], [(0, 0, 1)] * 8, [(0, 0)] * 8, [(0, i, i + 1) for i in range(1, 7)])
        p.mat('zinco', 0x9a9d9e); p._p([(-.36 * math.cos(t), 2.3 + .36 * math.sin(t), .02) for t in T], [(0, 0, -1)] * 8, [(0, 0)] * 8, [(0, i, i + 1) for i in range(1, 7)]); nome(p, 'PARE', 0, 2.2, .2, .052, 0xe6e6e0, .5)
def casamadeira(p, l, c): # sobrado de esquina: branco embaixo, madeira escura envernizada em cima, varanda larga; lado 'e' é a João Lucas Weber
    W, D = c['w'], c['d']; b = 0xe4e3dc; m = 0x4a382c; md = 0x59422f; h = 2.85; H = 5.65; v = -2.5; tl = 0xb0684a; cx = 0x8a5a3a
    caixa(p, (0, W, -D, v, h), b, dict(a=[dict(k='X', x=.8, y=.03, w=2.6, h=2.3, c=cx), dict(k='X', x=5.6, y=.03, w=3., h=2.3, c=cx)], e=[dict(k='c', x=1.1, y=1.1, w=1.4, h=1.1, c=cx, r=1), dict(k='A', x=4.7, y=.03, w=1., h=2.2, c=cx, r=1)], d=jan(D + v, 2, 1.1, 1.4, 1.1, c=cx), f=jan(W, 2, 1.1, 1.4, 1.1, c=cx, r=2)), suj=.6)
    p.mat('madeira', md); p.cx(-.12, W + .12, h, h + .24, -D - .12, .1, 0, ''); [p.mat('reboco', b, 5)]; [(p.cx(x - .15, x + .15, p.low, h, -.32, -.02, 0, 'bc'), solido(p, x - .15, x + .15, -.32, -.02, -1.2, h)) for x in (.17, W / 3, W * 2 / 3, W - .17)]
    p.mat('ladrilho', 0xa08c78); p.quad((0, .02, -.02), (W, .02, -.02), (W, .02, v), (0, .02, v)); p.mat('concreto', 0xb0aba0); p.cx(0, W, p.low, .015, v, -.01, 0, 'tbc')
    y = h + .24; caixa(p, (0, W, -D, v, H), m, dict(a=[dict(k='X', x=1.2, y=y + .03, w=2., h=2.05, c=cx), dict(k='q', x=4.6, y=y + .9, w=1.4, h=1.15, c=cx), dict(k='X', x=6.7, y=y + .03, w=2., h=2.05, c=cx)], e=[dict(k='c', x=x, y=y + .9, w=1.4, h=1.1, c=cx, r=1) for x in (1.2, 5.4)], d=[dict(k='c', x=x, y=y + .9, w=1.4, h=1.1, c=cx, r=1) for x in (1.6, 5.8)], f=[dict(k='c', x=x, y=y + .9, w=1.4, h=1.1, c=cx, r=2) for x in (1.4, 6.6)]), 'tabuad', y0=y, suj=.4)
    p.mat('madeira', md); [p.cx(x - .08, x + .08, y, H, -.2, -.04, 0, 'bc') for x in (.1, W / 3, W * 2 / 3, W - .1)]; grade2(p, .12, W - .12, y + .02, y + .95, md, 'e', -.1, 2., 1); solido(p, 0, W, -.16, -.04, y - .2, y + .95)
    for q in 'de':
        with p.lado(q, 0, W, -D, 0): a, e = (0.1, -v) if q == 'd' else (D + v, D - .1); grade2(p, a, e, y + .02, y + .95, md, 'e', -.1, 2., 1)
    [solido(p, x, x + .12, v, -.1, y - .2, y + .95) for x in (0, W - .12)]
    duas_aguas(p, 0, W, -D, 0, H, 2.0, .7, tl, 'telha', m, 1, 0x5b3a28); q = [(0, H), (W, H), (W / 2, H + 1.95)]; p.mat('enrolar', m, 1); p._p([(*t, .016) for t in q], [(0, 0, 1)] * 3, [t for t in q], [(0, 1, 2)]); solido(p, 0, W, -D, v, -1.4, H); solido(p, 0, W, v, 0, h - .1, y)
    with p.lado('e', 0, W, -D, 0): # entradinha coberta de telha laranja para a João Lucas Weber
        x0, x1 = 3.8, 6.6; meia(p, x0, x1, 0, 1.35, 2.4, .5, .2, 0xc27b56, 'telha', md, -1, 0); p.mat('madeira', md); [(p.cx(x - .07, x + .07, p.low, 2.45, 1.18, 1.32, 0, 'b'), solido(p, x - .07, x + .07, 1.18, 1.32, -1.2, 2.4)) for x in (x0 + .1, x1 - .1)]; p.cx(x0 - .1, x1 + .1, 2.28, 2.42, 1.18, 1.32, 0, ''); p.mat('concreto', 0xb0aba0); p.cx(x0, x1, p.low, .01, 0, 1.4, 0, 'tb'); p.cx(x0 + .5, x1 - .5, p.low, -.17, 1.4, 1.75, 0, 'tb')
def painel8(p): # painel laranja de propaganda sobre quatro postes escuros
    L = p.L; o = 0xd9772e; y0, y1 = 2.3, 5.3; p.mat('madeira', 0x3a2f28)
    for x in np.linspace(.5, L - .5, 4): p.cx(x - .11, x + .11, -.7, y1 + .1, -.3, -.08, 0, 'b'); solido(p, x - .11, x + .11, -.3, -.08, -1, y1)
    p.cx(.1, L - .1, y0 + .4, y0 + .52, -.42, -.3, 0); p.cx(.1, L - .1, y1 - .5, y1 - .38, -.42, -.3, 0); p.mat('liso', o); p.cx(0, L, y0, y1, -.08, 0, 0); p.mat('liso', 0xe6e2d8); aro(p, .06, L - .06, y0 + .06, y1 - .06, .07, .012)
    texto(p, 'SONHO MEU', L / 2, y0 + 1.5, .95, .012, 0xefeae0, larg=L * .74, grosso=.018); texto(p, 'MERCEARIA', L / 2, y0 + .55, .55, .012, 0xefeae0, larg=L * .56, grosso=.014); solido(p, 0, L, -.4, 0, y0, y1)
def capimseco(p): # capim alto e seco no terreno do painel
    L, D = p.L, p.D; r = np.random.default_rng(8)
    def tufo():
        g = np.random.default_rng(4); p.mat('liso', 0xa8925c); P, N, F = [], [], []
        for a, t, h in zip(np.arange(8) * .8 + g.uniform(0, .4, 8), g.uniform(.12, .5, 8), g.uniform(.5, 1.05, 8)): k = len(P); P += [(math.cos(a + s) * .1, 0, math.sin(a + s) * .1) for s in (0, 2.1, 4.2)] + [(math.cos(a) * t, h, math.sin(a) * t)]; N += [(0, 1, 0)] * 4; F += [(k + i, k + 3, k + (i + 1) % 3) for i in range(3)]
        p._p(P, N, [(0, 0)] * len(P), F)
    with perto(): [p.peca(('seco8', i % 3), float(x), 0, -float(z), tufo, mv(0, 0, 0, i % 3 * 2.)) for i, (x, z) in enumerate(zip(r.uniform(.5, L - .5, 56), r.uniform(.4, D - .5, 56)))]
def vaca(p, x, z, r, c, m=0): # vaca de pé, focinho para +x
    def f():
        p.mat('liso', c); p.tubo([(-.85, .98, 0), (-.7, 1.02, 0), (0, .98, 0), (.6, 1.05, 0), (.8, 1.12, 0)], [.2, .33, .4, .34, .2], 8, 0, 1); p.tubo([(.7, 1.12, 0), (1.05, 1.3, 0), (1.15, 1.3, 0)], [.22, .17, .16], 7, 0, 1); p.tubo([(1.05, 1.34, 0), (1.5, 1.1, 0)], [.16, .1], 7, 0, 1); [p.tubo([(a, .85, s * .2), (a + .03, .4, s * .19), (a, 0, s * .19)], [.12, .065, .06], 5) for a in (-.62, .55) for s in (-1, 1)]; p.tubo([(-.86, 1.15, 0), (-1.0, .9, 0), (-.98, .4, 0)], .03, 4); [p.tubo([(1.05, 1.42, s * .12), (1.05, 1.44, s * .32)], [.05, .03], 4, 0, 1) for s in (-1, 1)]
        if m: p.mat('liso', m); [p.cx(a, a + .5, .85, 1.24, s * .36 - .02, s * .36 + .02, 0) for a, s in ((-.55, 1), (.05, -1))]
    p.peca(('vaca', c, m), x, .08, z, f, mv(0, 0, 0, r)); k = .9 if abs(math.cos(r)) > .7 else .45; solido(p, x - k, x + k, z - (1.35 - k), z + (1.35 - k), -.4, 1.35)
def pasto8(p, A): # mureta com mourões de concreto e arame, duas árvores enormes e o gado; A = pé das árvores (x, z, tamanho)
    L = p.L; muro(p, 0, L, .45, 0xa39d92, sol=0); n, w, k = cabe(L, 2.6)
    def f(): p.mat('concreto', 0xb3aea3); p.cx(-.06, .06, .3, 1.55, -.13, -.01, 0, 'b'); p.mat('zinco', 0x8b8e8c); dois(lambda: [regua(p, .06, 2.6, y - .008, y + .008, -.07) for y in (.7, 1., 1.3)])
    [p.peca(('mrc8',), i * w, 0, 0, f, esp(k)) for i in range(n)]; solido(p, 0, L, -.14, 0, -.7, 1.5); [planta(p, 'figueira', *q) for q in A]
    for x, z, r, c, m in ((8, -7.5, .4, 0xe0ddd4, 0x2a2624), (13.5, -5.2, 3.0, 0x7a4f35, 0), (34.5, -5.5, 1.7, 0xe0ddd4, 0), (39.5, -8.2, .1, 0x3a2f2a, 0xdedad0)): vaca(p, x, z, r, c, m)
def sitio8(p): # casa de sítio recuada: branca com varanda, barrado e esquadrias em rosa
    L, D = p.L, p.D; H = 2.9; b = 0xe6e2da; r = 0xc9948a; tl = 0xa06e58; zf = -2.2
    caixa(p, (0, L, -D + 4.6, zf, H), b, dict(a=[dict(k='f', x=1.4, y=1., w=1.4, h=1.15, c=r), dict(k='f', x=5.2, y=1., w=1.4, h=1.15, c=r), dict(k='P', x=9.2, y=.02, w=.95, h=2.1, c=0x7d5a44), dict(k='f', x=12.4, y=1., w=1.4, h=1.15, c=r), dict(k='f', x=16.4, y=1., w=1.4, h=1.15, c=r)], e=jan(D - 4.6 + zf, 2, 1., 1.3, 1.1, c=r), d=jan(D - 4.6 + zf, 2, 1., 1.3, 1.1, c=r)), barra=(r, .9), suj=.9)
    caixa(p, (0, 13, -D, -D + 4.6, 2.6), b, dict(e=[dict(k='c', x=1.4, y=1.1, w=1.2, h=1., r=1)], f=jan(13, 3, 1.1, 1.2, 1., r=2)), barra=(r, .9), faces='def'); meia(p, 0, 13, -D, -D + 4.6, 2.5, .75, .3, tl, 'telha', b, 1); duas_aguas(p, 0, L, -D + 4.6, 0, H, 1.9, .5, tl, 'telha', b, 0, 0xdedbd2)
    p.mat('concreto', 0xb0a698); p.cx(0, L, p.low, .015, zf, 0, 0, 'tb'); p.mat('liso', r); [(p.cx(x - .08, x + .08, 0, H, -.24, -.08, 0, 'bc'), solido(p, x - .08, x + .08, -.24, -.08, -1, H)) for x in np.linspace(.15, L - .15, 6)]; solido(p, 0, L, -D + 4.6, zf, -1.4, H); solido(p, 0, 13, -D, -D + 4.6, -1.4, 2.5)
def geminadas8(p): # três casas térreas geminadas, frente para a João Lucas Weber
    L, D = p.L, p.D; H = 2.95; b = 0xd6c6a6; tl = 0xb8714f; w = L / 3; F = []; bb = 0xe4e4e0
    for i in range(3): F += [dict(k='c', x=i * w + .7, y=1., w=1.9, h=1.2, c=bb, mo=2), dict(k='A', x=i * w + 3.7, y=.03, w=.95, h=2.15, c=bb)]
    caixa(p, (0, L, -D, 0, H), b, dict(a=F, f=[v for i in range(3) for v in (dict(k='c', x=i * w + .9, y=1., w=1.4, h=1.1, r=2), dict(k='A', x=i * w + 3.8, y=.03, w=.9, h=2.1, c=bb, r=2))], d=jan(D, 2, 1., 1.3, 1.1), e=jan(D, 2, 1., 1.3, 1.1)), barra=(esc(b, .82), .4), suj=.5); duas_aguas(p, 0, L, -D, 0, H, 1.75, .6, tl, 'telha', b, 0, 0xdedbd2); solido(p, 0, L, -D, 0, -1.2, H)
    for i in range(3): x = i * w + 3.4; p.mat('reboco', esc(b, 1.05), 5); p.cx(x, x + 1.7, 2.35, 2.5, 0, .95, 0, 't'); arandela(p, x + 1.55, 1.95, .01); p.mat('concreto', 0xb0aba0); p.cx(x, x + 1.7, p.low, .0, 0, 1., 0, 'tb')
    with perto(): p.mat('reboco', esc(b, .88), 5); [p.cx(i * w - .06, i * w + .06, 0, H, 0, .05, 0, 'tbc') for i in (1, 2)]
def patio_gem8(p, x0, W): # paver nas vagas, muros baixos entre elas, medidores, calçada com faixa vermelha, vazado na ponta leste; a casa vai de x0 a x0 + W
    L, D = p.L, p.D; zc = -3.9; tapete(p, .1, L - .1, -D, zc, 'grama', 0x8b9a5e, .1, 5); tapete(p, .1, L - .1, zc, 0, 'ladrilho', 0xa09a90, .14, 4); w = W / 3; b = 0xd2c1a0
    tapete(p, 0, L, .02, 1.95, 'concreto', 0xa39f95, .188, 5); tapete(p, 0, L, .75, 1.05, 'liso', 0xa8493c, .2, 5)
    for x in (x0, x0 + w, x0 + 2 * w): 
        with p.em(mv(x + .07, 0, 0, math.pi / 2)): muro(p, .05, 3.8, .95, b)
        p.mat('reboco', b, 5); p.cx(x - .25, x + .32, -.4, 1.75, -.4, -.02, 0, 'b'); p.mat('concreto', 0xa9a59b); p.cx(x - .29, x + .36, 1.75, 1.82, -.44, .02, 0); medidor2(p, x + .03, 1.3, -.02); solido(p, x - .25, x + .32, -.4, -.02, -.6, 1.8)
    for i in range(3): planta(p, 'buxinho', x0 + i * w + 5.75, -3.3, .7)
    with p.em(mv(L - .1, 0, -.1, math.pi / 2)): cobogo(p, 0, 13.6, 1.7, b)
    muro(p, x0 + W + .3, L - .1, 1.7, b, z=-.05)
# ---------- Zezo Dácio ----------
def galpao8(p): # galpão grande de fachada curva azul, quatro janelas em fila, cerca de tábuas no alto do barranco
    W, D = p.L, p.D; w = 0xe2e2dc; az = 0x3f6ea3; H = 6.4; yb = 4.3
    def cima(w_, topo, f=1):
        X = np.linspace(-.06, w_ + .06, 19 if f else 2); Y = [topo(min(max(x, 0), w_)) + (.35 if f else 0) for x in X]; p.mat('enrolar', az, 0, 6, 5); p.fita(np.array([[(x, yb, .16), (x, y, .16)] for x, y in zip(X, Y)]), X, [0, 4.]); p.mat('liso', esc(az, .8)); p.fita(np.array([[(x, yb, .02), (x, yb, .17)] for x in X]), X, [0, .1]); p.mat('liso', 0xdfe3e4); p.fita(np.array([[(x, yb + .12, .18), (x, yb + .24, .18)] for x in X]), X, [0, .1])
        if f: p.mat('liso', esc(az, .75)); p.fita(np.array([[(x, y, .16), (x, y, -.1)] for x, y in zip(X, Y)]), X, [0, .26]); p.fita(np.array([[(x, y - .5, -.1), (x, y, -.1)] for x, y in zip(X, Y)]), X, [0, .5], inv=1)
    J = [dict(k='c', x=W * (i + .5) / 4 - 2., y=1.3, w=4., h=1.7, c=0x4a4e52) for i in range(4)]
    nave(p, W, D, H, 2.3, w, 'reboco', vs=dict(a=J), teto=0xc3cacc, beira=az, b=.25, n=12, extra=dict(a=cima, d=lambda w_, t: cima(w_, t, 0), e=lambda w_, t: cima(w_, t, 0)))
    y = -.3; tb = 0x4a3a2e
    with p.em(mv(0, y, 1.9)): grade2(p, -1.6, W + 1.2, 0, 1.3, tb, 'r', 0, 2., 1); solido(p, -1.6, W + 1.2, -.05, .05, y - .6, y + 1.3)
    with p.em(mv(-1.6, y, -D * .5, -math.pi / 2)): grade2(p, 0, D * .5 + 1.9, 0, 1.3, tb, 'r', 0, 2., 1)
    solido(p, -1.65, -1.55, -D * .5, 1.9, y - .6, y + 1.3)
def barranco8(a, b, D, y): # aterro gramado em volta do galpão: plano no alto, 45 graus até o chão; a, b, D e piso y do galpão
    a, b = np.array(a, float), np.array(b, float); W = float(np.linalg.norm(b - a)); u = (b - a) / W; v = np.array([-u[1], u[0]]); H = lambda x, z: mundo().H(*(a + u * x + v * z))
    def f(p):
        T = lambda x, z: y - .32 - max(0, math.hypot(max(-x, x - W, 0), max(z, -D - z, 0)) - 2.6) * .95; X = np.linspace(-14, W + 24, 32); Z = np.linspace(20, -D - 6, 20); R = [r for r in mundo().vias if np.hypot(*(r['P'] - a).T).min() < 90]; pe = lambda x, z: min(dseg(a + u * x + v * z, r['P']) - r['w'] / 2 - max(r['cal']) for r in R) < .4; G = np.array([[T(x, z) - H(x, z) for z in Z] for x in X]); ix = {}; P, F = [], []
        def q(i, j):
            if (i, j) not in ix: ix[i, j] = len(P); P.append((X[i], max(.11, G[i, j]), Z[j]))
            return ix[i, j]
        for i in range(31):
            for j in range(19):
                if any(pe(x, z) for x in X[i:i + 2] for z in Z[j:j + 2]) or (X[i] > .5 and X[i + 1] < W - .5 and Z[j] < -.5 and Z[j + 1] > -D + .5): continue
                k = q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1); F += [(k[0], k[1], k[2]), (k[0], k[2], k[3])]
        h = lambda x, z: max(T(x, z), H(x, z)); N = [nz(np.array([*(u * (h(x - .5, z) - h(x + .5, z)) + v * (h(x, z - .5) - h(x, z + .5))), 1.])) for x, _, z in P]; N = [((n[0] * u[0] + n[1] * u[1]), n[2], (n[0] * v[0] + n[1] * v[1])) for n in N]; p.mat('grama', 0x86975a); p._p(P, N, [(t[0], -t[2]) for t in P], F)
    return f
def oficina8(p, l, c): # prédio da frente: oficina aberta de fachada e telhado escuros; o de trás, barracão simples
    W, D = c['w'], c['d']; k = 0x4a4d50; H = 3.3
    if c is l.casas[0]: caixa(p, (0, W, -D, 0, 2.9), 0x8b8d8b, dict(a=[], d=jan(D, 3, 1.5, 1.3, .8, 'b', 0xb4b8b9), e=jan(D, 3, 1.5, 1.3, .8, 'b', 0xb4b8b9), f=[]), 'concreto'); duas_aguas(p, 0, W, -D, 0, 2.9, 1.1, .4, 0x5f6164, 'fibro', 0x8b8d8b, 1, 0x3a3d40); solido(p, 0, W, -D, 0, -1.6, 2.9); return
    i = 0x9a9d9c; e = .16; d = 5.2 # boca aberta com 5,2 m de fundo
    for q, w in (('e', D), ('d', D), ('f', W)):
        with p.lado(q, 0, W, -D, 0): par(p, w, p.low, H, k, [] if q == 'f' else [dict(k='b', x=(1.6 if q == 'e' else D - 3), y=1.6, w=1.4, h=.8, c=0xb4b8b9, r=1)])
    p.mat('reboco', k, 5); p.cx(0, .3, p.low, H, -.3, 0, 0, 'b'); p.cx(W - .3, W, p.low, H, -.3, 0, 0, 'b'); p.mat('reboco', i, 5)
    for a, b, s in (((e, -d), (e, -.3), 1), ((W - e, -.3), (W - e, -d), 1), ((W - e, -d), (e, -d), 0)): A, B = (a, b) if s else (b, a); p.quad((A[0], 0, A[1]), (B[0], 0, B[1]), (B[0], 2.9, B[1]), (A[0], 2.9, A[1]))
    p.mat('concreto', 0x8f8b82); p.quad((0, .02, 0), (W, .02, 0), (W, .02, -d), (0, .02, -d)); p.cx(0, W, p.low, .015, -.3, -.005, 0, 'tbc'); p.mat('caiado', 0x9b9b96); p.quad((0, 2.9, -d), (W, 2.9, -d), (W, 2.9, 0), (0, 2.9, 0))
    p.mat('reboco', k, 5); p.cx(0, W, 2.75, H + .75, -.3, .06, 0, ''); meia(p, .02, W - .02, -D, -.28, H, .55, .1, 0x5e5650, 'fibro', k, 1)
    p.mat('madeira', 0x7d5b41); p.cx(.4, W - .5, .8, .88, -d + .05, -d + .7, 0, 't'); p.mat('liso', 0x3a3d40); [p.cx(x, x + .08, 0, .8, -d + .1, -d + .65, 0, 'tb') for x in (.5, W - .7)]; p.mat('liso', 0xa8342c); p.cx(W - 1.3, W - .65, .88, 1.35, -d + .15, -d + .55, 0, 'tb') # bancada e caixa de ferramenta
    p.mat('borracha', 0x202123); [p.tubo([(.75, .02 + j * .2, -2.2), (.75, .2 + j * .2, -2.2)], .34, 10, 0, 1) for j in range(4)]; solido(p, .4, 1.1, -2.55, -1.85, -.5, .85)
    solido(p, 0, W, -D, -d, -1.6, H); [solido(p, a, b, -d, 0, -1.6, H) for a, b in ((0, .28), (W - .28, W))]; solido(p, 0, W, -.3, .06, 2.8, H + .7); solido(p, 0, W, -d, -.3, 2.8, H); solido(p, 0, W, -d, 0, -1.6, .02)
def bandeira_star(p): # bandeira vertical azul com a palavra STAR
    p.mat('zinco', 0xb9bcbd); p.tubo([(0, -.4, 0), (0, 3.9, 0)], [.035, .02], 6, 0, 1); p.mat('concreto', 0x9d998f); p.cx(-.3, .3, -.2, .14, -.3, .3, 0, 'b'); a, b, y0, y1 = .04, .86, 1.0, 3.8; T = [(a, y0), (b, y0 + .15), (b, y1 - .45), (b - .25, y1 - .1), (a, y1)]; az = 0x2f5fa8
    for s in (1, -1): p.mat('liso', az); p._p([(x, y, s * .009) for x, y in T], [(0, 0, s)] * 5, T, [t if s > 0 else t[::-1] for t in ((0, 1, 2), (0, 2, 3), (0, 3, 4))])
    for r in (0, math.pi):
        with p.em(mv(.45, 0, 0, r)): [nome(p, t, 0, 2.95 - i * .56, .42, .012, 0xe8e8e4, .36) for i, t in enumerate('STAR')]
    solido(p, -.12, .12, -.12, .12, -.5, 3.5)
def salao8(p, l, c): # salão vermelho de empena para a rua, porta dupla de vidro e três placas pretas de letra dourada
    W, D = c['w'], c['d']; H = 3.2; v = 0xa8403a; o = 0xd0a94e; pt = 0x1b1b1d; m = W / 2; h = W * .19
    caixa(p, (0, W, -D, 0, H), v, dict(d=jan(D, 3, 1.1, 1.3, 1., c=0x3a3d40), e=jan(D, 3, 1.1, 1.3, 1., c=0x3a3d40), f=jan(W, 2, 1.2, 1.2, .9, c=0x3a3d40, r=2)), barra=(esc(v, .75), .5), suj=.5); duas_aguas(p, 0, W, -D, 0, H, h, .55, 0x5e4a42, 'telha', v, 1, 0x3a2a24); solido(p, 0, W, -D, 0, -1.6, H)
    vidrada(p, m - 1.5, m + 1.5, 2.4, 0x26282a); p.mat('liso', pt); p.cx(m - 2.5, m + 2.5, 2.62, 3.32, 0, .09, 0, 't'); p.mat('liso', o); aro(p, m - 2.46, m + 2.46, 2.66, 3.28, .03, .095); nome(p, 'CABELEIREIRO', m, 2.83, .3, .095, o, 4.1)
    for s, x in ((1, .28), (-1, W - 1.68)): # placas laterais: moldura e tesoura no lugar do texto que a ficha não traz
        p.mat('liso', pt); p.cx(x, x + 1.4, .95, 2.35, 0, .07, 0, 't'); p.mat('liso', o); aro(p, x + .04, x + 1.36, .99, 2.31, .03, .075); q = x + .7
        with perto():
            for k in (-1, 1): p.quad(*[(q + k * a, b, .08 + .003 * k) for a, b in ((((-.1, 1.42), (-.03, 1.42), (.2, 2.12), (.13, 2.05))) if k > 0 else ((-.03, 1.42), (-.1, 1.42), (.13, 2.05), (.2, 2.12)))]); T = np.linspace(0, 2 * math.pi, 13); p.fita(np.array([[(q + k * -.13 + r * math.cos(t), 1.3 + r * math.sin(t), .078) for r in (.13, .09)] for t in T]), T, [0, .04])
def refrigera8(p, l, c): # comércio branco de telha laranja, porta de vidro e letreiro azul
    W, D = c['w'], c['d']; H = 3.3; b = 0xe6e6e1; az = 0x2f5f9f; m = W / 2; w = 0xe9e9e4
    caixa(p, (0, W, -D, 0, H), b, dict(a=[dict(k='c', x=.6, y=1.1, w=1.5, h=1.1), dict(k='c', x=W - 2.1, y=1.1, w=1.5, h=1.1)], d=jan(D, 2, 1.2, 1.4, 1.), e=jan(D, 2, 1.2, 1.4, 1.), f=jan(W, 2, 1.2, 1.2, .9, r=2)), suj=.7); duas_aguas(p, 0, W, -D, 0, H, 1.5, .55, 0xc27b56, 'telha', b, 1, 0xdedbd2); solido(p, 0, W, -D, 0, -1.5, H)
    vidrada(p, m - 1.4, m + 1.4, 2.3, 0xd4d6d6); p.mat('liso', az); p.cx(m - 3.4, m + 3.4, 2.5, 3.5, 0, .1, 0, 't'); p.mat('liso', w); aro(p, m - 3.36, m + 3.36, 2.54, 3.46, .03, .105); nome(p, 'REFRIGERAÇÃO', m, 3.0, .3, .105, w, 4.4); nome(p, 'CONSERTO DE ELETRODOMÉSTICOS', m, 2.66, .19, .105, w, 5.9)
