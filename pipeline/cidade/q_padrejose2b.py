# Rua Padre José, da Jorge Lacerda até a Germano Niehues, lado sul ('d'), pela ficha padrejose_final (Street View de 06 e 09/2025) e pela aérea do Estado. O lado norte está em q_padrejose2.py, de onde vêm as peças comuns.
# Mesmos lugares (s, o); aqui o é negativo e quem olha a fachada vê o s diminuir da esquerda para a direita. O miolo e o lado da Germano Niehues do prédio do d9 são de q_niehuesn.py (predio11): aqui só a frente da Padre José e a ala oeste.
import q_padrejose2 as _n
from q_padrejose2 import *
OBRAS = []
TIRA = [[221.0, -256.4], [232.4, -253.7], [237.0, -267.5], [209.8, -253.0], [299.9, -277.8], [323.6, -257.9], [352.6, -281.4], [375.6, -278.7], [365.4, -282.4], [395.9, -278.5]]
def S(nome, a, b, D, fn, **k): poe(OBRAS, nome, a, b, D, fn, **k)
def semmato(p, q, l): [planta(p, 'tufo', *q(s, o), .04) for s, o in l] # o jogo semeia árvore sozinho a mais de 2,2 m de planta nossa: um tufo invisível guarda o lugar livre
def faces(p, Q, y0, y1, c, vs, mat='reboco', suj=.3): # paredes por contorno; vs = vãos de cada face
    for i, (u, w) in enumerate(zip(Q, Q[1:] + Q[:1])):
        with p.em(mv(u[0], 0, u[1], math.atan2(-(w[1] - u[1]), w[0] - u[0]))): parede(p, 0, math.dist(u, w), y0, y1, c, vs.get(i, ()), mat=mat, suj=suj)
def treli(p, x, z, h, c=0x7f8486): # pilar de treliça de ferro
    def f(): p.mat('zinco', c); [p.cx(a - .025, a + .025, -.6, h, b - .025, b + .025, 0, 'bc') for a in (-.14, .14) for b in (-.14, .14)]; n = max(2, round(h / .7)); [p.tubo([(-.14 * s, h * i / n, b), (.14 * s, h * (i + 1) / n, b)], .012, 3) for i in range(n) for s in ((1 if i % 2 else -1),) for b in (-.14, .14)]
    p.peca(('tre', round(h, 2)), x, 0, z, f); solido(p, x - .16, x + .16, z - .16, z + .16, -1, h)
def carreta(p, x, z, r, c, cab): # carreta de baú parada: cavalo na frente (+x)
    def f():
        p.mat('alu', c); p.cx(-7, 4.6, 1.2, 3.9, -1.25, 1.25); p.mat('liso', esc(c, .82)); [p.cx(a, a + .05, 1.25, 3.85, s * 1.25 - .015, s * 1.25 + .015, 0, 'tbc' if s > 0 else 'fbc') for a in np.arange(-5.6, 4.5, 1.4) for s in (1, -1)]; p.mat('liso', 0x2b2d2f); p.cx(-6.8, 7.0, .85, 1.18, -.5, .5); p.cx(-7.02, -6.9, .5, .7, -1.2, 1.2)
        p.mat('alu', cab); p.cx(5.0, 7.3, .75, 3.1, -1.2, 1.2); p.cx(5.0, 6.6, 3.1, 3.6, -1.1, 1.1, 0, 'b'); espelho(p, 0x2e363c, 2, 1); p.quad((7.32, 1.95, 1.08), (7.32, 1.95, -1.08), (7.32, 2.9, -1.08), (7.32, 2.9, 1.08)); p.quad((6.2, 1.95, 1.215), (7.1, 1.95, 1.215), (7.1, 2.75, 1.215), (6.2, 2.75, 1.215)); p.quad((7.1, 1.95, -1.215), (6.2, 1.95, -1.215), (6.2, 2.75, -1.215), (7.1, 2.75, -1.215)); p.mat('liso', 0x2b2d2f); p.cx(7.2, 7.4, .5, 1.0, -1.2, 1.2); p.mat('luz', 0xe9ebea); [p.cx(7.38, 7.42, .72, .9, *sorted((s * .75, s * 1.1))) for s in (1, -1)]
        for a in (-5.9, -4.7, -3.5, 4.2, 6.6):
            for s in (1, -1): p.mat('borracha', 0x18191a); p.tubo([(a, .5, s * .85), (a, .5, s * 1.2)], .5, 10, 0, 1); p.mat('zinco', 0x9a9da0); p.quad(*[(a + .24 * math.cos(t) , .5 + .24 * math.sin(t), s * 1.21) for t in (np.array([0, 1, 2, 3]) * s * math.pi / 2)])
    p.peca(('carreta', c, cab), x, .06, z, f, mv(0, 0, 0, r))
    with p.em(mv(x, 0, z, r)): [solido(p, a, a + 2.4, -1.25, 1.25, 0, 3.8) for a in np.arange(-7, 7.2, 2.4)]
def cacto(p, x, z, h=3.2): # candelabro
    def f(): p.mat('liso', 0x56703f); p.tubo([(0, -.2, 0), (0, h, 0)], [.13, .1], 7, 0, 1); [p.tubo([(0, y, 0), (.42 * math.cos(a), y + .12, .42 * math.sin(a)), (.46 * math.cos(a), y + t, .46 * math.sin(a))], .085, 6, .2, 1) for a, y, t in ((.3, .9, 1.7), (2.2, 1.2, 1.5), (3.9, .7, 1.9), (5.2, 1.6, 1.2))]
    p.peca(('cac', h), x, 0, z, f); solido(p, x - .15, x + .15, z - .15, z + .15, -1, h)
# ---------- d1: pátio do posto e das carretas ----------
D1 = ((36, -7), (2, -7))
def patioposto(p):
    q = loc(*D1); chao(p, [q(2.6, -7.8), q(15.5, -7.8), q(15.5, -43.6), q(2.6, -43.6)], 'ladrilho', 0x9d978d, .09, 4); chao(p, [q(15.5, -10), q(36, -10), q(36, -43.6), q(15.5, -43.6)], 'casca', 0xa88f6c, .08, 4, sd=5); mureta(p, q(35.6, 0)[0], q(15.6, 0)[0], .14, 0x9a958b, 'concreto', z=-.7, e=.14)
    for i, (c, k) in enumerate(((0xdfe0dc, 0xb03a30), (0xc9ced3, 0xe2e3e0), (0xdfe0dc, 0x2f4f86), (0xd9d3c4, 0xe2e3e0), (0x6f7f94, 0xdfe0dc))): carreta(p, *q(16.6 + 3.9 * i, -34.6 - .5 * (i % 2)), math.pi / 2 if i != 2 else -math.pi / 2, c, k)
    sebe(p, q(30.4, 0)[0], q(20.8, 0)[0], 2.3, -1.6, .85)
    semmato(p, q, ((4.1, -28.6), (12.9, -29.1), (2.7, -35.9), (2.9, -40.6))); cacto(p, *q(19.6, -8.7)); cacto(p, *q(31.6, -8.9), 2.5); [planta(p, t, *q(s, o), k) for t, s, o, k in (('azaleia', 18.0, -8.8, 1.1), ('touceira', 33.0, -9.0, 1.3), ('tufo', 16.6, -8.6, 1.2), ('samambaia', 30.9, -8.2, 1.0))]
S('patioposto', *D1, 37, patioposto, cola=1)
# ---------- d2: revenda de carros ----------
AZR, AMR = 0x1a56a8, 0xe9c22e
def faixa(p, L, h0, h1): # faixa branca em cima, azul embaixo
    m = h0 + (h1 - h0) * .42; fx(p, 0xe6e6e1, 0, L, m, h1, -.1, .02, t='b'); fx(p, AZR, 0, L, h0, m, -.1, .02, t='c')
def cobertura(p): # cobertura da frente: treliça, chapa e a faixa que dobra nas duas laterais
    L, D = p.L, p.D; h0, h1 = 3.35, 4.75; m = h0 + 1.4 * .42; faixa(p, L, h0, h1)
    for q in 'ed':
        with p.lado(q): faixa(p, D, h0, h1); texto(p, 'Center CAR', D / 2, m + .14, .5, .03, AZR, larg=4.0, deita=.15, grosso=.012); recado(p, .6, D - .6, h0 + .08, m - .08, .025, 0xe8e6dc, 1)
    for x, w in ((6.0, 7.4), (L - 7.6, 7.4)): texto(p, 'Center CAR', x, m + .12, .6, .02, AZR, larg=w + .16, deita=.15, grosso=.05); texto(p, 'Center CAR', x, m + .14, .56, .058, AMR, larg=w, deita=.15, grosso=.012)
    texto(p, 'automóveis', 12.6, m + .22, .4, .025, AZR, larg=3.4); texto(p, 'automóveis', L - 1.95, m + .22, .36, .025, AZR, larg=2.7) if 0 else None
    texto(p, 'COMPRA  VENDE  TROCA', L / 2 + 1.6, m + .22, .42, .025, AZR, larg=8.2, grosso=.012); texto(p, 'Nosso sucesso é a sua satisfação!', L / 2, h0 + .14, .36, .025, AMR, larg=10.5, deita=.15)
    for x in (4.0, L - 5.2): # carro esporte branco desenhado
        p.mat(TB, 0xeceae4); poli(p, [(x - 1.7, h0 + .12), (x + 1.8, h0 + .12), (x + 1.85, h0 + .26), (x + .9, h0 + .33), (x + .35, h0 + .5), (x - .6, h0 + .51), (x - 1.2, h0 + .36), (x - 1.75, h0 + .33)], .024); p.mat(TB, 0x17181a); [p.disco(x + a, h0 + .14, .03, .11, 10) for a in (-1.1, 1.15)]
    t = 0x8f877b; telha(p, (.1, 4.35, -.1), (L - .1, 4.35, -.1), (L - .1, 4.1, -D), (.1, 4.1, -D), t, 'fibro') if 0 else None; p.mat('fibro', t); p.quad((.1, 4.4, -.1), (L - .1, 4.4, -.1), (L - .1, 4.15, -D), (.1, 4.15, -D)); p.mat('zinco', 0x9a9c9a); p.quad((.1, 4.13, -D), (L - .1, 4.13, -D), (L - .1, 4.38, -.1), (.1, 4.38, -.1))
    X = np.linspace(.3, L - .3, 8)
    for x in X: treli(p, x, -.35, 3.4); treli(p, x, -D + .3, 4.0); fx(p, 0x7f8486, x - .04, x + .04, 3.95, 4.12, -D, -.15, mt='zinco')
    def viga(): p.mat('zinco', 0x7f8486); w = X[1] - X[0]; p.cx(0, w, 3.55, 3.6, -.03, .03, 0, 'ed'); p.cx(0, w, 4.0, 4.05, -.03, .03, 0, 'ed'); [p.tubo([(w * i / 6, 3.58 if i % 2 else 4.02, 0), (w * (i + 1) / 6, 4.02 if i % 2 else 3.58, 0)], .014, 3) for i in range(6)]
    for x in X[:-1]: p.peca(('vig',), x, 0, -D + .3, viga)
S('cobertura', (73, -10.6), (37.2, -10.6), 6, cobertura)
def cobertura2(p): # segunda cobertura, só chapa em pilares de ferro
    L, D = p.L, p.D; H = 3.7; X = np.linspace(.3, L - .3, 7); p.mat('fibro', 0x8c8375); p.quad((0, H, 0), (L, H, 0), (L, H + .35, -D), (0, H + .35, -D)); p.mat('zinco', 0x93958f); p.quad((0, H + .33, -D), (L, H + .33, -D), (L, H - .02, 0), (0, H - .02, 0)); fx(p, 0x7f8486, 0, L, H - .16, H + .02, -.06, .02, mt='zinco'); fx(p, 0x7f8486, 0, L, H + .18, H + .37, -D, -D + .08, mt='zinco')
    for x in X: treli(p, x, -.4, H - .1); treli(p, x, -D + .4, H + .2); fx(p, 0x7f8486, x - .04, x + .04, H + .02, H + .14, -D + .1, -.1, mt='zinco')
S('cobertura2', (73, -20.2), (38.6, -20.2), 7.6, cobertura2)
def escritorio(p): # sem referência: casinha de telhado claro atrás das coberturas, pela aérea
    L, D = p.L, p.D; c = 0xd5d1c6; corpo(p, 0, L, -D, 0, 2.8, c, [J(1.2, 1, 1.6, 1.1), P_(4.4), J(7.4, 1, 1.6, 1.1)], lados([J(1.6, 1, 1.3, 1.1)]), lados([J(1.6, 1, 1.3, 1.1)])); duas_aguas(p, 0, L, -D, 0, 2.8, .9, .4, 0xb3a68f, 'fibro', c, 0); solido(p, 0, L, -D, 0, -1, 2.9)
S('escritorio', (61.5, -33.4), (50, -33.4), 5, escritorio)
D2 = ((98, -9.9), (36.4, -9.9)); FG = ((69.4, -42.8), (98.0, -12.0))
def patiorevenda(p): # brita, mureta com alambrado e as fileiras de carros
    q = loc(*D2); chao(p, [q(36.4, -10.1), q(97.4, -10.1), q(97.6, -12.2), q(69.2, -42.6), q(36.4, -42.6)], 'casca', 0x9a907f, .1, 4, sd=8); L = p.L; T = q(36.4, 0)[0]
    for u, w in ((0, q(84.6, 0)[0]), (q(80.4, 0)[0], T)): mureta(p, u, w, .4, 0xa8a49a, 'concreto', z=.0); tela_(p, u, w, .42, 1.75, -.07); solido(p, u, w, -.16, 0, -1, 1.8); [p.peca(('pfe',), x, 0, -.07, lambda: fx(p, 0x7f8486, -.03, .03, -.4, 1.8, -.03, .03, mt='zinco', t='b')) for x in np.linspace(u + .05, w - .05, max(2, round((w - u) / 2.6)))]
    solido(p, q(84.6, 0)[0], q(80.4, 0)[0], -.2, 0, -1, 1.6); portao_(p, q(84.6, 0)[0], q(80.4, 0)[0], 1.6, 0x8a8f91, 2, -.07, .14); mureta(p, 0, q(15.6, 0)[0] if 0 else T, .13, 0x9a958b, 'concreto', z=2.3, e=.14)
    cs = (BRA, PRA, PRE, VER, AZU, 0xc9cbc8, 0x5c6165, BRA, 0x8f969b, PRE); r = np.random.default_rng(12); C = []
    for i, s in enumerate(np.arange(39.6, 71.5, 2.75)): C.append((s, -13.7, 1)); 
    for i, s in enumerate(np.arange(41.2, 71.5, 3.3)): C.append((s, -24.0, 1))
    C += [(76.6 + 2.9 * i, -14.4, 1) for i in range(5)] + [(77 + 2.9 * i, -20.6, -1) for i in range(3)]
    for i, (s, o, k) in enumerate(C): carro(p, *q(s, o), -k * math.pi / 2 + float(r.uniform(-.04, .04)), cs[int(r.integers(0, len(cs)))], int(r.integers(0, 2)), .1)
    semmato(p, q, ((63.0, -13.7), (79.6, 16.6))); T_ = lambda t, s, o, k, so=0: planta(p, t, *q(s, o), k, so); [T_('palm', s, -18.6, .6, 1) for s in (46, 58, 70)]; T_('platano', 44.4, -37.5, .8, 1); T_('ligustro', 65.2, -36.8, .9, 1); T_('ligustro', 40.8, -32.5, .7, 1)
    for i, (s, k) in enumerate(((40, 1.0), (47.5, 1.3), (56, 1.1), (64, 1.4), (76, 1.2), (92.5, 1.3), (95.8, 1.5))): T_(('azaleia', 'touceira', 'samambaia')[i % 3], s, -8.8, k)
S('patiorevenda', *D2, 33, patiorevenda, cola=1)
def ladogesing(p): # lado da Nicolau Gesing: mureta gasta com tela e a fila de palmeiras-imperiais
    L = p.L; mureta(p, 0, L, .5, 0x99958b, 'concreto'); tela_(p, 0, L, .52, 1.8, -.07); solido(p, 0, L, -.16, 0, -1, 1.8); [p.peca(('pfe2',), x, 0, -.07, lambda: fx(p, 0x7f8486, -.03, .03, -.4, 1.85, -.03, .03, mt='zinco', t='b')) for x in np.linspace(.05, L - .05, 17)]
    for i, k in enumerate((.72, .8, .76, .84, .7, .8, .74)): planta(p, 'jeriva', 2.2 + 6 * i, -1.5, k, 1)
S('ladogesing', *FG, 3, ladogesing, cola=1)
# ---------- d3: ponto de ônibus ----------
def ponto(p): # alvenaria verde-clara, creme por dentro, dois pilares tortos na frente
    L, D = p.L, p.D; v, c = 0x9cc08a, 0xddd6bf; H = 2.35; e = .14
    fx(p, v, 0, L, -1, H, -D, -D + e, mt='reboco', t='bf'); p.mat('reboco', c); p.quad((e, 0, -D + e), (L - e, 0, -D + e), (L - e, H, -D + e), (e, H, -D + e))
    for x, s in ((0, 1), (L - e, -1)): p.mat('reboco', v); p.cx(x, x + e, -1, H, -D, 0, 0, 'bt' + ('d' if s > 0 else 'e')); X = x + (e if s > 0 else 0); p.mat('reboco', c); V = [(X, 0, 0), (X, 0, -D), (X, H, -D), (X, H, 0)]; p.quad(*(V if s > 0 else V[::-1])); solido(p, x, x + e, -D, 0, -1, H)
    for x, t in ((L * .33, .09), (L * .67, -.07)): p.mat('reboco', v); p.tubo([(x + t, -.6, -.12), (x - t, H, -.12)], .1, 4); solido(p, x - .15, x + .15, -.25, 0, -1, H)
    fx(p, v, -.35, L + .35, H, H + .2, -D - .2, .45, mt='reboco'); laje(p, 0, L, -D, .4, .06, 0xa29d92); fx(p, 0xa8a49a, e, L - e, .42, .5, -D + e, -D + .6, mt='concreto'); [fx(p, 0x9a968c, x, x + .14, 0, .42, -D + e, -D + .5, mt='concreto', t='bc') for x in (.8, L / 2, L - .95)]; solido(p, 0, L, -D, -D + .6, -1, .5); solido(p, 0, L, -D, -D + e, -1, H)
S('ponto', (89, -7.3), (83, -7.3), 2.1, ponto)
# ---------- d4: prédio da padaria ----------
BP, VS, TJ, MB, VP = 0xdfddd6, 0x6d8468, 0x8f5743, 0x5b3b2b, 0x2a3d33
def padaria(p): # quatro pisos na esquina da Nicolau Gesing: padaria embaixo, três andares de sacadas de ripa verde, sótão de tijolo com óculo
    L, D = p.L, p.D; g, h = 3.7, 2.9; H = g + 3 * h; k = 3.0; Q = [(0, 0), (L - k, 0), (L, -k), (L, -D), (0, -D)]; w = 4.3; X = (.6, 5.5, 13.1, 18.0); mv_ = 0x6a4a35
    ter = [R_(.7, 3.3, 2.9, pc=0xb98a86), V_(4.6, .5, 4.4, 2.3, n=3, cq=0xc9cbc9, ramo=3), P_(9.9, 1.1, 2.3, pc=0x4a3a30), V_(12.0, .55, 4.9, 2.3, n=3, cq=0x5a4436, ramo=2), V_(18.0, .06, 5.6, 2.85, n=4, pf=2, cq=0x5a4436, ramo=2)]
    faces(p, Q, p.low, g, BP, {0: ter, 3: [J(x, 1.3, 1.0, .7) for x in (9, 12, 17, 21, 24.4)] + [V_(2.0, .1, 3.2, 2.2, n=2, cq=0x3f6a3c, ramo=0)]}, suj=.4)
    cima = [J(x + .9, g + i * h + .08, 2.5, 2.15, n=2, cq=mv_, ps=0) for i in range(3) for x in X] + [J(11.0, g + i * h + .7, .75, 1.7, n=1, cq=0x2a2d30, ps=0) for i in range(3)] + [J(11.95, g + i * h + .7, .75, 1.7, n=1, cq=0x2a2d30, ps=0) for i in range(3)]
    faces(p, Q, g, H, BP, {0: cima, 2: [], 3: [J(x, g + i * h + 1.2, 1.0, .8) for i in range(3) for x in (2.5, 6, 9.5, 13.5, 17, 20.5, 24)], 4: [J(4.8, g + i * h + 1.0, 1.2, 1.1) for i in range(3)]}, suj=.4)
    fx(p, MB, -.02, L - k, g - .5, g, 0, .12, t='t') # faixa marrom do térreo
    p.mat(TB, 0x9c2f2a); [p.quad((12.1 + .68 * i, 1.75, -.06), (12.1 + .68 * i + .64, 1.75, -.06), (12.1 + .68 * i + .64, 2.8, -.06), (12.1 + .68 * i, 2.8, -.06)) for i in range(7)] # cortina vermelha
    recado(p, 5.0, 6.4, 1.0, 2.2, .02, 0xd8cf9e, 3); recado(p, 7.0, 8.5, .9, 2.3, .02, 0xc07a5a, 3)
    for i in range(3):
        y = g + i * h
        for x in X: # sacada de ripa verde
            fx(p, 0xd2d0c8, x, x + w, y - .15, y + .05, 0, 1.25, mt='reboco', t='t'); ripa(p, x + .03, x + w - .03, y + .08, y + 1.08, 1.17, VS, .17, .03, .12); fx(p, VS, x, x + w, y + 1.06, y + 1.12, 1.15, 1.23)
            for u in (x + .02, x + w - .05):
                with p.em(mv(u, 0, 1.2, math.pi / 2)): ripa(p, .02, 1.17, y + .08, y + 1.08, 0, VS, .2, .03, .14)
            [fx(p, BP, u, u + .16, y - .1, y + h - .1, 0, 1.22, mt='reboco', t='tbc') for u in ((x + w + .12,) if x == X[0] else (x - .28,) if x == X[3] else ())]
    for u, (a, b) in enumerate(((( L - k, 0), (L, -k)), ((L, -k), (L, -D)))): # canto chanfrado e lado curto: sacadas fechadas de vidro marrom
        m = math.dist(a, b)
        with p.em(mv(a[0], 0, a[1], math.atan2(-(b[1] - a[1]), b[0] - a[0]))):
            fx(p, MB, 0, m, g - .5, g, 0, .12, t='t'); x0, x1 = (.15, m - .15) if u == 0 else (.7, m - .9); n = 3 if u == 0 else 5
            for i in range(3):
                y = g + i * h; fx(p, BP, x0, x1, y - .12, y + 1.0, 0, .55, mt='reboco', t='t'); fx(p, BP, x0, x1, y + h - .5, y + h - .2, 0, .55, mt='reboco', t='t'); W = (x1 - x0) / n
                [fx(p, BP, a_, a_ + .1, y + 1.0, y + h - .5, 0, .55, mt='reboco', t='tbc') for a_ in (x0, x1 - .1)]
                for j in range(n): espelho(p, 0x5a4232, 1, 1); p.quad((x0 + W * j + .03, y + 1.0, .5), (x0 + W * (j + 1) - .03, y + 1.0, .5), (x0 + W * (j + 1) - .03, y + h - .5, .5), (x0 + W * j + .03, y + h - .5, .5)); fx(p, 0x4a3628, x0 + W * j - .03, x0 + W * j + .03, y + 1.0, y + h - .5, .46, .54, t='tbc') if j else 0
            if u == 0: # letreiro oval no canto
                p.mat(TB, 0x6a4028); a_ = np.linspace(0, 2 * math.pi, 25)[:-1]; poli(p, [(m / 2 + 1.72 * math.cos(t), 3.42 + .78 * math.sin(t)) for t in a_], .57 + .02); p.mat(TB, 0xe9dfc4); poli(p, [(m / 2 + 1.62 * math.cos(t), 3.42 + .7 * math.sin(t)) for t in a_], .605); texto(p, 'PADARIA', m / 2, 3.66, .22, .6, 0x5a3420, larg=1.5); texto(p, 'Bom Gosto', m / 2, 3.1, .42, .6, 0x5a3420, larg=2.6, deita=.3, grosso=.01); p.mat('reboco', MB); p.cx(m / 2 - .9, m / 2 + .9, 2.95, 3.9, .1, .57, 0, 't')
                V = (.35, m - .35); fx(p, 0x3e2c22, *V, .05, 2.75, .0, .03, mt=TB); [fx(p, 0x4a5a64, *q_, .1, 2.7, .03, .04) for q_ in ((.45, m / 2 - .05), (m / 2 + .05, m - .45))]
            for x, w_, c, t in (((1.0, 2.6, 0x7a4a2c, 0), (4.3, 2.6, 0x74492e, 1)) if u else ()): # painéis de foto: xícara de café e pães, desenho nosso
                fx(p, c, x, x + w_, .5, 2.7, 0, .05); p.mat(TB, 0xeee6d6)
                if t == 0: p.disco(x + 1.3, 1.35, .06, .62, 18); p.mat(TB, 0x4a2a18); p.disco(x + 1.3, 1.35, .07, .46, 16)
                else: [(p.mat(TB, c2), p.disco(x + a_, b_, .06 + .01 * j, .38, 12)) for j, (a_, b_, c2) in enumerate(((.7, 1.1, 0xd9a860), (1.35, 1.35, 0xc98f45), (1.95, 1.05, 0xdfb571), (1.2, 1.95, 0xb87a38)))]
    with p.lado('f'): fx(p, 0x3f7a3c, 1.6, 5.6, 2.45, 3.05, 0, .1); texto(p, 'HORTIFRUTI', 3.6, 2.6, .3, .1, 0xf0f0ea, larg=3.0); fx(p, 0x5f9a50, 1.7, 5.5, p.low, .1, 0, .04)
    # platibanda verde-escura e sótão de tijolo com o óculo
    P = 1.0
    for a, b in zip(Q, Q[1:] + Q[:1]):
        with p.em(mv(a[0], 0, a[1], math.atan2(-(b[1] - a[1]), b[0] - a[0]))): fx(p, VP, -.03, math.dist(a, b) + .03, H, H + P, -.18, .07, mt='reboco', t='b')
    laje(p, 0, L - k, -D, 0, H + .03); laje(p, L - k, L, -D, -k, H + .03); p._p([(L - k, H + .03, 0), (L, H + .03, -k), (L - k, H + .03, -k)], [(0, 1, 0)] * 3, [(0, 0), (k, 0), (0, k)], [(0, 1, 2)])
    a, b = 4.6, 19.2; m = (a + b) / 2; y1, y2 = H + 1.1, H + 3.0; corpo(p, a, b, -D + 1.5, .1, y1, TJ, [], lados([J(3, H + .25, 1.2, .7)]), [], y0=H, mat='tijolo', suj=.3); duas_aguas(p, a, b, -D + 1.5, .1, y1, y2 - y1, .35, 0x7a7d7e, 'fibro', TJ, 1, bf=.3); p.mat('tijolo', TJ); poli(p, [(a, y1 - .02), (b, y1 - .02), (m, y2 - .08)], .115)
    p.mat(TB, 0xded9cc); p.disco(m, y1 + .62, .13, .62, 22, .47); espelho(p, 0x3a444c, 1, 1); p.disco(m, y1 + .62, .125, .48, 20); fx(p, 0xded9cc, m - .03, m + .03, y1 + .15, y1 + 1.09, .13, .15); fx(p, 0xded9cc, m - .47, m + .47, y1 + .59, y1 + .65, .13, .15)
    # escadaria de cimento em leque
    c = (L - k, -k); A = np.linspace(-.25, math.pi / 2 + .25, 13); R0 = [k + .75 + .34 * i for i in range(6)]; p.mat('concreto', 0xb0aca2)
    for i, r in enumerate(R0):
        y = .03 - .165 * i; a_ = np.array([[(c[0] + q_ * math.sin(t), y, c[1] + q_ * math.cos(t)) for q_ in (r, (k * .55 if i == 0 else R0[i - 1]))] for t in A]); s = np.cross(a_[1, 0] - a_[0, 0], a_[0, 1] - a_[0, 0])[1]; p.fita(a_, A * r, [0, .5], inv=0 if s > 0 else 1); b_ = np.array([[(c[0] + r * math.sin(t), v, c[1] + r * math.cos(t)) for v in ((y - .165) if i < 5 else -2, y)] for t in A]); p.fita(b_, A * r, [0, .165])
    laje(p, 0, L - k, 0, 1.5, .03, 0xaeaaa0); [(fx(p, 0xa6a298, 0, L - k - .1, -1.6, .02 - .17 * i, 1.4 + .32 * i, 1.5 + .32 * i if i == 0 else 1.18 + .32 * i + .32, mt='concreto', t='tb')) for i in range(4)]
    for i, r in enumerate(R0): [solido(p, c[0] - 1, c[0] + r * math.sin(t), c[1] - 1, c[1] + r * math.cos(t), -2.4, .03 - .165 * i) for t in (.35, .79, 1.2)]
    [solido(p, 0, L - k - .1, 0, 1.5 + .32 * i, -2.4, .02 - .17 * i) for i in range(4)]
    antenao(p, 2.2, H + .1, -5.5, .8, .4, 1.3); caixadagua(p, 21.6, H + .03, -6.5)
    solido(p, 0, L - k, -D, 0, -2, H); solido(p, L - k, L, -D, -k, -2, H); [solido(p, L - k, L - k + k * (3 - i) / 3 - .3, -k * (i + 1) / 3, -k * i / 3, -2, H) for i in range(1, 3)]; solido(p, L - k, L - k + .9, -1, -.2, -2, H)
S('padaria', (152.1, -28.7), (131.7, -9.5), 10.8, padaria, low=-3.2, alt=.5)
# ---------- d5: galpão grafite do fundo ----------
def galpao(p): # chapa em uma água, tudo grafite, dois portões de correr altos (versão de 09/2025)
    L, D = p.L, p.D; c = 0x45484c; k = 0x34373b; H, H2 = 5.0, 4.1; corpo(p, 0, L, -D, 0, H2, c, [], [], [], [J(x, 2.2, 1.6, .8) for x in (4, 12, 20)], suj=.2); fx(p, c, 0, L, H2, H + .1, -.16, .0, mt='reboco', t='b')
    for x, s in ((0, -1), (L, 1)): p.mat('reboco', c); V = [(x, H2, 0), (x, H2, -D), (x, H, 0)]; p._p(V, [(s, 0, 0)] * 3, [(v[2], v[1]) for v in V], [(0, 1, 2) if s > 0 else (0, 2, 1)])
    telha(p, (L + .2, H2 + .05, -D - .3), (-.2, H2 + .05, -D - .3), (-.2, H, -.1), (L + .2, H, -.1), 0x8d9091, 'fibro'); fx(p, 0x5c6064, -.05, L + .05, H + .06, H + .16, -.2, .05, mt='zinco')
    for x in (3.0, 14.2): # portão de correr em chapa frisada, com trilho
        W = 6.6; fx(p, k, x, x + W, .04, 4.0, 0, .09, mt='alu'); n = 22; [p.peca(('fri',), x + W * i / n, 0, .09, lambda: fx(p, 0x2b2e31, -.02, .02, .1, 3.95, 0, .02, t='tbc')) for i in range(1, n)]; fx(p, 0x6a6e72, x - .4, x + W + 3.4, 4.02, 4.14, 0, .14, mt='zinco'); fx(p, 0x9a9da0, x + W - .3, x + W - .24, 1.0, 1.5, .1, .16, mt='zinco')
    laje(p, 0, L, 0, .8, .04, 0x9b978e); solido(p, 0, L, -D, 0, -2, H)
S('galpao', (173.2, -48.7), (154.2, -30.7), 10.4, galpao, low=-2.8)
D5 = ((180, -7), (130, -7))
def patioterra(p): # pátio de terra e brita entre a padaria e a loja de motos
    q = loc(*D5); chao(p, [q(133.2, -7.0), q(179.6, -7.0), q(175.8, -24), q(153.6, -28.6), q(135.0, -10.9)], 'casca', 0x9f927b, .08, 4, sd=7); chao(p, [q(153.6, -28.6), q(175.8, -24), q(180, -40), q(173.8, -47.8)], 'casca', 0x9f927b, .08, 4, sd=7)
    semmato(p, q, ((155.9, -13.0), (159.3, -14.7), (163.4, -20.7), (163.6, -23.3), (172.3, -41.1), (179.6, -8.4))); mancha(p, 4, 30, 2.6, 6.5, 0xb3a68d, .1, 5, .9); carros(p, [(*q(143.0, -14.6), .75, BRA), (*q(146.2, -17.4), .75, PRA), (*q(150.6, -21.2), .8, VER)], .1)
    (x0, z0), (x1, z1) = q(136.2, -8.2), q(141.6, -8.2); sebe(p, x1, x0, .7, z0, .8); [planta(p, 'tufo', *q(s, o), 1.3) for s, o in ((176.9, -9), (177.0, -13.5), (175.4, -20), (176, -30), (178, -37), (160, -8.0))]
S('patioterra', *D5, 41, patioterra, cola=1)
D67 = ((206, -6.6), (178, -6.6))
def frentelojas(p): # brita e terra batida na frente das duas lojas
    q = loc(*D67); chao(p, [q(204.6, -6.0), q(178.6, -6.0), q(178.6, -10.4), q(192.5, -14.0), q(204.4, -11.5)], 'casca', 0x9a907f, .1, sd=7); mancha(p, 3, 22, .3, 2.0, 0xaea189, .12, 3, .7)
S('frentelojas', *D67, 8, frentelojas, cola=1)
# ---------- d6: loja de motos no prédio velho ----------
def motos(p): # dois andares: sacada corrida coberta em cima, duas portas largas embaixo, letreiro preto
    L, D = p.L, p.D; ro, pt = 0xdcb9a2, 0x3a3b40; g = 3.2; H = 6.0; F = 1.6; m = 0x5e4030; w = 0xd6d0c4
    corpo(p, 0, L, -D, 0, g, pt, [V_(.9, .06, 4.6, 2.5, n=3, pf=1, cq=0x8d9092, ramo=3), V_(L - 5.5, .06, 4.6, 2.5, n=3, pf=1, cq=0x8d9092, ramo=3)], lados([J(4, 1.2, 1.4, 1.0), J(8, 1.2, 1.4, 1.0)]), [], suj=.5)
    corpo(p, 0, L, -D, 0, H, ro, [J(1.6, g + .95, 1.5, 1.2, cq=m), J(L / 2 - .75, g + .95, 1.5, 1.2, cq=m), J(L - 3.1, g + .95, 1.5, 1.2, cq=m)], lados([J(2.5, g + 1, 1.3, 1.1, cq=m), J(7, g + 1, 1.3, 1.1, cq=m)]), [P_(D - 9.6, .9, 2.1, pc=m) | dict(y=g + .05), *lados([J(D - 4, g + 1, 1.3, 1.1, cq=m)])], y0=g, suj=.8)
    fx(p, 0xc4beb2, -.05, L + .05, g - .2, g + .02, 0, F, mt='concreto'); mureta_ = lambda x0, x1, z: fx(p, w, x0, x1, g + .02, g + .92, z - .14, z, mt='reboco', t='b'); mureta_(0, L, F); [fx(p, w, x, x + .14, g + .02, g + .92, 0, F - .14, mt='reboco', t='bt') for x in (0, L - .14)]; fx(p, 0xb9b2a4, -.03, L + .03, g + .9, g + .97, F - .17, F + .03, mt='concreto')
    r = np.random.default_rng(6); p.mat(TB, 0xa9a195) # descascado
    for i in range(9): x = .5 + 1.35 * i + float(r.uniform(0, .5)); y = g + .1 + float(r.uniform(0, .45)); s = float(r.uniform(.12, .3)); poli(p, [(x - s, y), (x + s * .7, y - .03), (x + s * 1.1, y + s * .5), (x + s * .2, y + s * .8), (x - s * .8, y + s * .45)], F + .004)
    for x in np.linspace(.12, L - .12, 5): fx(p, w, x - .1, x + .1, g + .95, H - .1, F - .2, F, mt='reboco', t='bc')
    fx(p, w, 0, L, H - .28, H - .05, F - .2, F, mt='reboco'); p.mat('madeira', 0xb9ab95); p.quad((0, H - .06, 0), (L, H - .06, 0), (L, H - .06, F), (0, H - .06, F))
    duas_aguas(p, 0, L, -D, F, H, 1.75, .45, 0x8a5b49, parede_=ro, frente=1, beira=0x6a5040)
    fx(p, 0x17181b, .2, L - .2, 2.62, 3.32, F, F + .1); [fx(p, 0xb3282a, .2, L - .2, y, y + .07, F + .1, F + .115) for y in (2.66, 3.21)]; texto(p, 'CENTRAL', L * .36, 2.83, .32, F + .1, 0xf0efea, larg=3.6, deita=.15, grosso=.012); texto(p, 'MOTOS', L * .67, 2.83, .32, F + .1, 0xc93030, larg=2.7, deita=.15, grosso=.012)
    for x in (.12, L / 2, L - .12): fx(p, pt, x - .1, x + .1, -1, g - .2, F - .2, F, mt='reboco', t='bc'); solido(p, x - .1, x + .1, F - .2, F, -1, g)
    laje(p, 0, L, 0, F + .5, .05, 0xa39e94); [moto(p, x, F + .1 if 0 else .85, math.pi / 2 + a, c) for x, a, c in ((6.1, .1, 0xa82a24), (7.0, -.05, 0x23262a))]
    for i in range(14): # escada de tijolo no lado leste, subindo para o fundo
        z = -1.6 - .3 * i; fx(p, 0xa9674a, -1.35, -.05, -1 if i < 13 else -1, g * (i + 1) / 14, z - .3, z, mt='tijolo', t='b'); 
    fx(p, 0xa9674a, -1.35, -.05, -1, g, -7.2, -5.8, mt='tijolo', t='b'); fx(p, 0x55585a, -1.33, -1.29, g, g + .95, -7.2, -5.8); p.mat('zinco', 0x55585a); p.tubo([(-1.3, .9, -1.6), (-1.3, g + .95, -5.8)], .025, 5); [p.tubo([(-1.3, g * i / 14, -1.6 - .3 * i), (-1.3, g * i / 14 + 1, -1.6 - .3 * i)], .015, 4) for i in range(1, 14, 3)]
    solido(p, -1.35, 0, -7.2, -1.6, -1, g); solido(p, 0, L, -D, 0, -1, H)
S('motos', (192.3, -13.9), (180.3, -10.6), 11.8, motos)
# ---------- d7: loja de películas ----------
def peliculas(p):
    L, D = p.L, p.D; c = 0x55565a; corpo(p, 0, L, -D, 0, 3.7, c, [V_(.5, .06, 3.8, 2.4, n=2, pf=1, cq=0x23262a, ramo=3), V_(L - 4.3, .06, 3.8, 2.4, n=2, pf=1, cq=0x23262a, ramo=3)], [], lados([J(4, 1.3, 1.4, .9), J(9, 1.3, 1.4, .9)]), suj=.3)
    fx(p, 0x131416, -.05, L + .05, 2.75, 4.2, -.2, .22); texto(p, 'PINGO FILMS', L / 2, 3.35, .56, .22, 0xc92d2b, larg=6.0, grosso=.014); texto(p, 'PELÍCULAS PROFISSIONAIS', L / 2, 2.95, .25, .22, 0xefeee9, larg=6.0)
    for x, w, q in ((.9, 1.2, 0xe7e7e2), (2.6, 1.2, 0xc92d2b), (L - 3.9, 1.2, 0xc92d2b), (L - 2.1, 1.2, 0xe7e7e2)): recado(p, x, x + w, .9, 1.9, .02, q, 3)
    for x in (1.6, L - 1.6): fx(p, 0x2a2c2e, x - .02, x + .02, 4.2, 4.45, .0, .04); fx(p, 0x2a2c2e, x - .16, x + .16, 4.4, 4.64, .05, .2); p.mat('luz', 0xe9ebea); p.quad((x - .13, 4.42, .205), (x + .13, 4.42, .205), (x + .13, 4.61, .205), (x - .13, 4.61, .205))
    platibanda(p, 0, L, -D, -.1, 3.65, .3, c, fora=0); laje(p, 0, L, 0, 1.0, .05, 0xa39e94); solido(p, 0, L, -D, 0, -1, 4)
S('peliculas', (204.0, -11.5), (195.5, -9.3), 13.6, peliculas)
# ---------- d8: escapamentos ----------
def bandeira(p, x, y, h, n, z): # xadrez preto e branco
    q = h / 3; p.mat(TB, 0xe9e8e3); [p.quad((x + q * i, y + q * j, z), (x + q * (i + 1), y + q * j, z), (x + q * (i + 1), y + q * (j + 1), z), (x + q * i, y + q * (j + 1), z)) for i in range(n) for j in range(3) if (i + j) % 2 == 0]
def escapes(p):
    L, D = p.L, p.D; b = 0xd8d5cb; m = 0x6a4636; corpo(p, 0, L, -D, 0, 3.2, b, [V_(.5, .06, 1.9, 2.3, n=2, pf=1, cq=0x8d9092, ramo=2)], [], [], suj=1.); duas_aguas(p, 0, L, -D, -.05, 3.2, .75, .25, 0x9a9c99, 'fibro', b, 1, bf=0)
    x0, x1 = 3.0, L - .45; w = x1 - x0; n = 24; p.mat('zinco', 0xb4b8ba); p.fita(np.array([[(x0 + w * i / n, y, .05 + .035 * (i % 2)) for y in (.05, 2.6)] for i in range(n + 1)]), np.arange(n + 1) * w / n, [0, 2.55], lisoi=0); fx(p, 0x8d9092, x0 - .1, x1 + .1, 2.6, 2.7, 0, .14, mt='zinco')
    for x in (.12, 2.7, L - .15): fx(p, m, x - .14, x + .14, -1, 3.2, 0, .12, mt='reboco', t='bt')
    fx(p, 0x141518, -.05, L + .05, 2.8, 4.0, .06, .2); texto(p, 'Bruno', L * .36, 3.38, .42, .2, 0xf0efea, larg=2.0, deita=.2, grosso=.014); texto(p, 'ESCAPAMENTOS', L * .43, 2.98, .28, .2, 0xf0efea, larg=3.9); bandeira(p, L - 1.75, 2.86, 1.08, 4, .206)
    laje(p, 0, L, 0, .9, .04, 0x9f9a90); solido(p, 0, L, -D, 0, -1, 3.8)
S('escapes', (212.4, -16.8), (205.7, -15.2), 12.2, escapes)
D8 = ((214, -8), (205, -8))
def frenteescapes(p): # pátio de brita, mureta de bloco e a placa igual
    q = loc(*D8); chao(p, [q(204.6, -7.6), q(213.8, -7.6), q(212.6, -16.2), q(205.4, -14.8)], 'casca', 0x948d82, .1, sd=2); x = q(208.6, 0)[0]; bloco_(p, 0, x, .4, 0x8b877e); solido(p, 0, x, -.16, 0, -1, .4); X = 1.1
    for u in (X - .7, X + .7): fx(p, 0x4a4d50, u - .03, u + .03, -.5, 2.3, -.5, -.44, mt='zinco', t='b')
    fx(p, 0x141518, X - 1.0, X + 1.0, 1.2, 2.3, -.44, -.38); texto(p, 'Bruno', X - .25, 1.85, .28, -.38, 0xf0efea, larg=1.1, deita=.2); texto(p, 'ESCAPAMENTOS', X, 1.35, .2, -.38, 0xf0efea, larg=1.8); bandeira(p, X + .5, 1.75, .39, 3, -.374); solido(p, X - .8, X + .8, -.52, -.36, -1, 2.3); carro(p, *q(206.8, -12.2), math.pi / 2, PRA, 0, .12); planta(p, 'tufo', .8, -1.4, 1.2)
S('frenteescapes', *D8, 9, frenteescapes, cola=1)
# ---------- d9: prédio moderno ----------
def moderno(p): # frente da Padre José: vitrines até o teto, sacadas recuadas e platibanda em cunhas; encosta no volume que q_niehuesn faz
    L, D = p.L, p.D; c, cl, e = 0xcfd2d2, 0xdedfdd, 0x24272a; g, t, H = 4.1, 4.6, 8.4; E = 1.6; n = 5; w = L / n
    Z = -.9; parede(p, 0, L, p.low, g, 0xa9adae, [V_(i * w + .35, .06, w - .7, 3.4, n=4, pf=2 if i in (2, 4) else 0, cq=e, ramo=3) for i in range(n)], z=Z, suj=.2) # térreo
    p.mat('reboco', cl); p.quad((0, g, Z), (L, g, Z), (L, g, .0), (0, g, .0)); fx(p, cl, 0, L, g, t, -E, .12, mt='reboco', t='tb'); laje(p, 0, L, Z, 1.2, .04, 0xa29d95)
    for i in range(n + 1): x = min(L - .2, max(.2, i * w)); fx(p, 0xe2e2de, x - .19, x + .19, -1, g, -.42, 0, mt='reboco', t='bc'); solido(p, x - .19, x + .19, -.42, 0, -1, g)
    parede(p, 0, L, t, H, 0xb9bdbe, [V_(i * w + .8, t + .06, w - 1.6, 2.6, n=3, pf=1, cq=e, ramo=2) for i in range(n)], z=-E + .15, base=0, suj=.2); laje(p, 0, L, -E, .1, t + .01, 0x8f918f)
    for i in range(n): guarda(p, i * w + .25, (i + 1) * w - .25, t, .0, e, 1.05, .11)
    p.mat('reboco', cl); p.quad((0, H, -E), (L, H, -E), (L, H, .1), (0, H, .1))
    for i, (a, b, y0, y1) in enumerate(((0, 2 * w, 10.6, 9.3), (2 * w, 3 * w, 9.4, 9.9), (3 * w, L, 9.3, 10.9))): # platibanda inclinada em três cunhas de avanço diferente
        z = (.45, .15, .6)[i]; p.mat('reboco', cl if i != 1 else c); V = [(a, H - .1), (b, H - .1), (b, y1), (a, y0)]; poli(p, V, z); poli(p, V, -.1, -1); p.quad((a, y0, z), (b, y1, z), (b, y1, -.1), (a, y0, -.1)); p.quad((a, H - .1, -.1), (b, H - .1, -.1), (b, H - .1, z), (a, H - .1, z))
        for x, y, s in ((a, y0, -1), (b, y1, 1)): V = [(x, H - .1, z), (x, H - .1, -.1), (x, y, -.1), (x, y, z)]; p.quad(*(V if s > 0 else V[::-1]))
    for x0, x1, z in ((-.05, .22, .45), (2 * w - .15, 2 * w + .15, .45), (3 * w - .15, 3 * w + .15, .6), (L - .22, L + .05, .6)): V = [(-E, t), (z * .3, t), (z, H), (-E, H)]; [p._p([(x, y, zz) for zz, y in V], [(s, 0, 0)] * 4, V, [(0, 1, 2), (0, 2, 3)] if s < 0 else [(0, 2, 1), (0, 3, 2)]) for x, s in ((x0, -1), (x1, 1)) for _ in (p.mat('reboco', c),)]; p.quad((x0, t, z * .3), (x1, t, z * .3), (x1, H, z), (x0, H, z)) # aletas em cunha
    laje(p, 0, L, -E, -.1, 9.2)
    a = L - 4.0; q = [(a, -E), (a, -D), (L, -D), (L, -E)] # ala oeste
    with p.lado('d'): parede(p, 0, D, p.low, 9.6, c, [V_(3, 1.2, 4, 1.6, n=3, cq=e, ramo=3), V_(11, 1.2, 4, 1.6, n=3, cq=e, ramo=3), V_(3, t + .9, 3, 1.5, n=2, cq=e, ramo=2), V_(8, t + .9, 3, 1.5, n=2, cq=e, ramo=2), V_(13, t + .9, 3, 1.5, n=2, cq=e, ramo=2)], suj=.3)
    with p.lado('f', a, L): parede(p, 0, L - a, p.low, 9.6, c, suj=.3)
    with p.lado('e', a, L, -D, -E): parede(p, 0, D - E, p.low, 9.6, c, suj=.3)
    with p.lado('e', 0, L, -E, .0): parede(p, 0, E, p.low, H, c, suj=.3)
    laje(p, a, L, -D, -E, 9.45); solido(p, 0, L, -E, Z, -1, g); solido(p, a, L, -D, Z, -2, 9.6)
S('moderno', (242.45, -14.1), (216.9, -8.65), 20, moderno, low=-2.4)
D9 = ((237, -6.6), (214, -6.6))
def patiomoderno(p): # bloquete com faixa vermelha, canteiros laterais de buxinhos
    q = loc(*D9); chao(p, [q(236.6, -6.0), q(216.6, -6.0), q(217.2, -8.7), q(235.4, -12.5)], 'ladrilho', 0xa39f99, .16); chao(p, [q(236.6, -6.05), q(216.7, -6.05), q(216.7, -6.5), q(236.6, -6.5)], 'ladrilho', 0x9a4b40, .175)
    (x0, z0), (x1, z1) = q(216.4, -7.4), q(214.2, -7.4); mureta(p, x0, x1, .3, 0xb9bdc1, 'concreto', z=z0, e=.12); chao(p, [q(214.2, -7.5), q(216.4, -7.5), q(212.9, -27), q(212.6, -20)], 'grama', 0xffffff, .12); [planta(p, 'buxinho', *q(s, o), k) for s, o, k in ((214.9, -8.4, 1.2), (215.8, -8.7, 1.0), (215.0, -10.4, 1.3), (214.6, -13, 1.1), (214.0, -16, 1.3))]
S('patiomoderno', *D9, 20, patiomoderno, cola=1)
