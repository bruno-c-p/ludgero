# Rua Henrique Hobold, ponta sul (s 260 a 410), lado do rio: continuação de q_hoboldsul2.py, de onde vêm a linha da rua, as peças e as medidas.
from q_hoboldsul2 import *
OBRAS.clear() # as obras do lado das casas já saem na outra quadra
TIRA = [[171.1, 411.7], [183.2, 422.1], [178.5, 435.3], [174.7, 462.9], [172.8, 473.9], [174.3, 506.0], [173.9, 515.3], [190.7, 506.6], [194.9, 514.0], [169.9, 524.5]]
# ---------- e2: casa baixa verde-água rente à calçada ----------
def aguapalida(p): # porta e venezianas cinza de madeira gasta, garagem aberta com grade branca na direita, rodapé manchado
    L, D = p.L, p.D; c = 0xc5d5cf; cz = 0x8f8d86; H = 2.65; g = L - 4.6; f = [J(1.7, 1, 1.3, 1.1), J(8.9, 1, 1.3, 1.1), P_(5.6, .9, 2.1, pc=cz), dict(t='o', x=g + .3, y=.02, w=4.0, h=2.35, d=5, fc=0xa9b8b2, piso=0x8f8a80, vs=[P_(.6, .85, pc=cz)])]
    corpo(p, 0, L, -D, 0, H, c, f, lados([J(3, 1, 1.2, 1.1), J(7, 1, 1.2, 1.1)]), lados([J(3, 1, 1.2, 1.1)]), lados([J(3, 1, 1.4, 1.1), J(9, 1, 1.4, 1.1)]), suj=1.5); [fechada(p, x, 1, 1.3, 1.1, cz, .03) for x in (1.7, 8.9)]; aro(p, 5.6, .02, .9, 2.1, esc(cz, .85), .07)
    duas_aguas(p, 0, L, -D, 0, H, 1.75, .55, 0x6b4c3e, parede_=c, frente=0, beira=0x6a5a4c); r = np.random.default_rng(7); p.mat('reboco', esc(c, .84)) # manchas do rodapé
    for i in range(30): x = float(r.uniform(0, g - 1.8)); w, h = float(r.uniform(.9, 1.8)), float(r.uniform(.05, .22)); (x + w > 5.45 and x < 6.65) or p._p([(x, 0, .008), (x + w, 0, .008), (x + w * .8, h, .008), (x + w * .15, h * .8, .008)], [(0, 0, 1)] * 4, [(x, 0), (x + w, 0), (x + w * .7, h), (x + w * .3, h)], [(0, 1, 2), (0, 2, 3)])
    with p.em(mv(g + .3, 0, .06)):
        for i in range(2): p.peca(('gg2',), i * 2.0, 0, 0, lambda: (p.mat('liso', BC), [p.cx(*q, -.02, .02) for q in ((0, .05, .06, 2.2), (1.95, 2, .06, 2.2), (.05, 1.95, .06, .11), (.05, 1.95, 1.05, 1.1), (.05, 1.95, 2.15, 2.2))], [p.cx(x - .009, x + .009, .1, 2.15, -.009, .009, 0, 'cb') for x in np.arange(.17, 1.93, .125)]))
    p.mat('concreto', 0xa8a297); p.cx(5.3, 6.8, -.6, .0, 0, .12, 0, 'bt'); antenao(p, 3.4, H + 1.3, -4.6, .85, .3, .9)
    telha(p, (L - 6.5, 2.35, -D - 3.4), (L - 6.5, 2.65, -D), (L - .3, 2.65, -D), (L - .3, 2.35, -D - 3.4), 0xd4d2c4, 'fibro') if 0 else telha(p, (L - .3, 2.3, -D - 3.4), (L - 6.5, 2.3, -D - 3.4), (L - 6.5, 2.6, -D + .1), (L - .3, 2.6, -D + .1), 0xd4d2c4, 'fibro'); [poste_v(p, x, -D - 3.2, 2.25, 0x8a7a68) for x in (L - 6.3, L - 3.4, L - .5)]; solido(p, 0, L, -D, .08, -1, H + .3)
def tabuasvelhas(p, l): # cerca de tábuas cinza e o arvoredo da beira do rio
    L = l.L; g = np.random.default_rng(5)
    for t in l.beira(p, .1, 4.3): p.mat('madeira', 0x77726a); [p.cx(0, t, y, y + .09, -.12, -.07) for y in (.45, 1.25)]; [(p.mat('madeira', esc(0x918b81, float(g.uniform(.85, 1.12)))), p.cx(x, x + .17, -.05, 1.65 + float(g.uniform(-.14, .1)), -.07, -.045, 0, 'b')) for x in np.arange(.0, t - .15, .19)]; solido(p, 0, t, -.12, -.04, -1, 1.6)
    l.chao(p, 0, L, -.1, 13, 'grama', GR, .05); [planta(p, *q) for q in (('mata2', 1.6, -5.0, .9, 1), ('mata2', 8, -15.5, .95, 1), ('mata2', 14, -16.5, .85, 1), ('ligustro', 3.0, -2.6, .9, 1), ('bana', 2.0, -9, 1.0), ('mata2', 20.6, -15, .7, 1), ('touceira', 1.4, -1.6, 1.1))]; moita(p, .4, 4, -10, -.6, 10, 21)
# ---------- e3: casa amarelo-ocre da esquina ----------
PC = (0x8d8478, 0x9b9284, 0x7c746a, 0xa39a8c, 0x746c63, 0x928878) # pedra cinza da casa ocre
def ocrecasa(p): # varanda de fibrocimento na esquerda, porta e janela brancas, telha escura
    L, D = p.L, p.D; c = 0xd0a65f; b = 0xe4e2dc; H = 2.7; corpo(p, 0, L, -D, 0, H, c, [P_(1.6, .85, 2.1, pc=b), J(3.2, 1, 1.3, 1.1, cq=b), J(6.8, 1, 1.5, 1.1, cq=b)], lados([J(2.5, 1, 1.3, 1.1, cq=b), J(6, 1, 1.3, 1.1, cq=b)]), lados([J(3, 1, 1.3, 1.1, cq=b)]), lados([J(4, 1, 1.3, 1.1, cq=b)]), suj=.6)
    quatro_aguas(p, 0, L, -D, 0, H + .1, 1.55, .6, 0x6a5348, forro=0xd9d3c4); fibra(p, .4, 5.6, .02, 2.5, 2.2, 2.58, 0xa9a69c); p.mat('concreto', 0xada596); p.cx(.4, 5.6, -.7, .05, 0, 2.4, 0, 'bt'); [vela(p, x, .05, 2.1, 2.3, b, .07) for x in (.55, 3.0, 5.45)]; solido(p, 0, L, -D, 0, -1, H)
def pedrabaixa(p, l): # muro baixo de pedra e a árvore redonda
    L = l.L; [mpedra(p, 0, t, .8, 3, PC) for t in l.beira(p, .1, 4.0)]; [mpedra(p, 0, t, .8, 8, PC) for t in l.beira(p, 5.3, L)]; l.chao(p, 0, L, -.2, 15, 'grama', GR, .05); l.chao(p, 4.0, 5.3, 0, 5.5, 'concreto', 0xa39b8d, .08); [planta(p, *q) for q in (('ligustro', 7.6, -2.7, 1.25, 1), ('azaleia', 2.4, -1.4, .9), ('buxinho', 1.0, -1.3, 1.0), ('mata2', 1.4, -12, .7, 1), ('arb', .8, -4, .7))]; moita(p, .5, L - .5, -4.5, -.6, 12, 23)
def pedraesq(p, l): # a mesma pedra virando na rua do lado
    [mpedra(p, 0, t, .8, 11 + i, PC) for i, t in enumerate(l.beira(p, 0, l.L))]; [planta(p, *q) for q in (('hortensia', 2, -1.2, .9), ('azaleia', 6, -1.3, .9), ('buxinho', 9.4, -1.2, 1.0))]
# ---------- e4 e e5: casas de tábua no alto do muro de pedra rosada ----------
def tijolofurado(p, t, sem): # arrimo de pedra rosada com fiadas de tijolo furado por cima
    mpedra(p, 0, t, 1.0, sem, ate=1.7); p.mat('tijolo', 0xa3745f); p.cx(0, t, 1.05, 1.68, -.25, -.08, 0, 'b'); n = max(1, round(t / 2)); w = t / n
    def f(): p.mat('concreto', 0x8f5f48); [p.cx(0, w, y - .008, y + .008, -.08, -.074, 0, 'tedcb') for y in (1.05 + .21, 1.05 + .42)]; p.mat('borracha', 0x4a2a20); [p.quad(*((x + a, y + b, -.073) for a, b in ((0, 0), (.055, 0), (.055, .05), (0, .05)))) for j in range(3) for i in range(int(w / .19)) for x in (i * .19 + .03, i * .19 + .105) for y in (1.05 + j * .21 + .04, 1.05 + j * .21 + .12)]
    for i in range(n): p.peca(('tjf', round(w, 2)), i * w, 0, 0, f)
def murorosa(p, l): # s 311 a 344: muro corrido, gramado na esquina da bifurcação, estacas marrons sobre o trecho da casinha azul
    L = l.L
    for i, (a, b) in enumerate(((.1, 8.4), (8.4, 19.6), (21.4, L - .2))):
        for t in l.beira(p, a, b): tijolofurado(p, t, 20 + i); i == 2 and estacas(p, .1, t - .1, 1.72, 2.3, 0x6d4a36, .2, -.16)
    p.mat('concreto', 0xa69c8e)
    for t in l.beira(p, 19.6, 21.4): [p.cx(.05, t - .05, -.4, .02 + .14 * k, -.3 * (k + 1), -.3 * k, 0, 'bt') for k in range(3)]
def aterro(p): # gramado e quintal atrás do muro, contorno no mundo: x a leste de 168, z ao sul de 480
    q = lambda *P: [(a - 168, b - 480) for a, b in P]; chao(p, q((168.6, 452.2), (178.4, 461.9), (186, 470.2), (182, 482), (170, 482), (168.6, 476)), 'grama', GR, .06, 3)
    [planta(p, t, x - 168, z - 480, s, k) for t, x, z, s, k in (('ligustro', 171.0, 457.6, .8, 1), ('azaleia', 170.2, 460.4, .9, 0), ('arb', 180.4, 468.4, .8, 0), ('ligustro', 181.6, 476.4, 1.1, 1), ('bana', 182.6, 480.4, .9, 0), ('buxinho', 170.0, 470.6, 1.0, 0), ('hortrosa', 170.0, 467.6, .9, 0), ('touceira', 176, 480.6, 1.0, 0))]
def cercafork(p, l): # lado da rua que sai em diagonal: sem referência de frente, mureta baixa e sebe solta
    muro(p, l, 0, l.L, .6, 0xaaa194, 'casca', e=.16); moita(p, .5, l.L - .5, -1.2, -.4, 9, 27)
def verdeclara(p): # tábuas em pé verde-claras, frontão marrom-avermelhado, porão baixo
    L, D = p.L, p.D; c = 0xa4c4b0; m = 0x7d4334; y = .75; js = [J(1.1, 1, 1.2, 1.15, cq=m), J(5.6, 1, 1.2, 1.15, cq=m)]; mad(p, 2.6, 1.5, c, js + [P_(3.5, .85, 2.1, pc=m)], [J(1.2, 1, 1.1, 1.05, cq=m), J(3.4, 1, 1.1, 1.05, cq=m)], [J(2, 1, 1.1, 1.05, cq=m)], y, tel=0x74483a, emp=m, bei=0xc9c4b8, b=.55)
    [aro(p, v['x'], v['y'], v['w'], v['h'], m, .09) for v in js]; aro(p, 3.5, .02, .85, 2.1, m, .08); degraus(p, 3.3, 4.6, y, 3); p.mat('concreto', 0xb3a897); p.cx(-.02, 3.2, -1.4, -.1, -.12, .02, 0, 'bc'); p.cx(4.7, L + .02, -1.4, -.1, -.12, .02, 0, 'bc')
def azulclara(p): # casinha azul-clara de porta e janela vermelhas, tanque coberto na esquerda, anexo de tijolo bege na direita, uma água de fibrocimento
    L, D = p.L, p.D; c = 0xb7cbce; v = 0xa03c38; W0, W1 = 1.7, L - 2.2; y = .3; H = 2.5; w = W1 - W0
    with p.em(mv(W0, 0, 0)): pes(p, w, D, y)
    with p.em(mv(0, y, 0)):
        f = [J(.7, 1, 1.1, 1.05, cq=v), P_(2.3, .85, 2.1, pc=v)]; tabuas(p, W0, W1, -D, 0, H, c, f, [], [J(2, 1, 1, 1, cq=v)], []); aro(p, W0 + .7, 1, 1.1, 1.05, v, .07); aro(p, W0 + 2.3, .02, .85, 2.1, v, .07); [fechada(p, W0 + .7, 1, 1.1, 1.05, v, .02)]
        p.mat(TB, c); p.quad((W0, H, 0), (W1, H, 0), (W1, H + .7, 0), (W0, H + .7, 0)); [p._p([(x, H, 0), (x, H, -D), (x, H + .7, 0)], [(s, 0, 0)] * 3, [(0, H), (D, H), (0, H + .7)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((W1, 1), (W0, -1))]; sulcos(p, W0, W1, H, H + .65, c)
        telha(p, (W1 + .3, H - .02, -D - .35), (W0 - .3, H - .02, -D - .35), (W0 - .3, H + .82, .5), (W1 + .3, H + .82, .5), 0xa5a297, 'fibro'); p.mat('madeira', 0x8d8477); p.cx(W0 - .3, W1 + .3, H + .68, H + .8, .42, .5)
    corpo(p, W1, L, -D + 1, -.6, 2.4, 0xc2a88a, [J(.7, 1.1, .8, .8, n=2)], [], [], [], mat='tijolo', suj=.6); telha(p, (L + .25, 2.35, -D + .8), (W1, 2.35, -D + .8), (W1, 2.75, -.3), (L + .25, 2.75, -.3), 0xa5a297, 'fibro'); p.mat('tijolo', 0xc2a88a); p.quad((W1, 2.4, -.6), (L, 2.4, -.6), (L, 2.68, -.6), (W1, 2.68, -.6))
    fibra(p, -.1, W0, -2.6, .3, 2.15, 2.5, 0xb1aea3); [poste_v(p, 0, z, 2.1, 0x8a7a66) for z in (.15, -2.4)]; p.mat('concreto', 0xc4c0b6); p.cx(.25, 1.4, .0, .82, -2.0, -1.4, 0, 'c'); p.quad((.3, .72, -1.45), (1.35, .72, -1.45), (1.35, .72, -1.95), (.3, .72, -1.95)); solido(p, .25, 1.4, -2, -1.4, -1, .82)
    p.mat('concreto', 0xa9a498); [p.cx(L - 1.9 + k, L - 1.7 + k, -.5, 2.95, -D - .6, -D - .4, 0, 'b') for k in (0, 1.3)]; p.cx(L - 2.1, L - .1, 2.95, 3.05, -D - 1.4, -D + .1); caixadagua(p, L - 1.1, 3.05, -D - .65, .55, .9); solido(p, W0, L, -D, 0, -1, 3)
# ---------- e6: terreno baixo ----------
def terrenobaixo(p, l): # muro de blocos escuros, gramado e espada-de-são-jorge
    L = l.L
    for t in l.beira(p, .1, L - .1): blocos_(p, 0, t, 1.1, 0x6f6c66)
    l.chao(p, 0, L, -.2, 16, 'grama', GR, .05); [espada(p, x, -.55 - .12 * (i % 3), 1 + i % 3) for i, x in enumerate(np.arange(1.0, 9, .62))]; [planta(p, *q) for q in (('ligustro', L - 1.4, -3.2, .9, 1), ('arb', 10.6, -1.4, .8), ('bana', L - 3.4, -13.4, .9), ('azaleia', 11.8, -1.2, .8), ('touceira', .9, -5, 1.0))]; moita(p, .5, L - .5, -5, -1, 14, 31)
def casafundo(c, tel, js, bei=0xd6d2c8): # casa de tábua do fundo do terreno
    def f(p): L, D = p.L, p.D; v = [J(x, 1, 1.1, 1.05) for x in js]; mad(p, 2.5, 1.3, c, v + [P_(L * .5 - .4, .85, 2.1, pc=0xcfcac0)], [J(2, 1, 1.1, 1.05)], [J(2, 1, 1.1, 1.05)], .4, tel=tel, bei=bei, b=.5); janelas(p, v, 0xd6d4cc); degraus(p, L * .5 - .6, L * .5 + .6, .4, 2)
    return f
# ---------- e7: casa de dois pisos ----------
def doispisos(p): # tábua crua em cima, reboco cinza-azulado embaixo, venezianas cor-de-rosa, puxado na direita
    L, D = p.L, p.D; W = 8.0; m = 0x6d5440; H = 2.7; T = 5.35; rs = 0xd9a2a8; f = [J(1.1, 1, 1.3, 1.15), J(5.3, 1, 1.3, 1.15)]
    corpo(p, 0, W, -D, 0, H, 0x99a3a8, f + [P_(3.4, .9, 2.1, pc=0x6f5a48)], lados([J(3, 1, 1.2, 1.1)]), lados([J(3, 1, 1.2, 1.1)]), [], suj=1.0); [fechada(p, v['x'], v['y'], 1.3, 1.15, rs, .03) for v in f]
    b = [dict(t='b', x=x, y=1.15, w=.8, h=.7, n=3, cq=0xb9bbb9, ps=0) for x in (1.5, 5.5)]
    with p.em(mv(0, H, 0)):
        corpo(p, 0, W, -D, 0, T - H, m, b, lados([J(2, 1, 1, 1), J(5, 1, 1, 1)]), lados([J(3, 1, 1, 1)]), lados([J(3, 1, 1, 1)]), y0=0, mat='madeira', suj=.4); sulcos(p, 0, W, 0, T - H, m, b, passo=.24)
        for q in 'de':
            with p.lado(q, 0, W): sulcos(p, 0, D, 0, T - H, m, [J(2, 1, 1, 1), J(5, 1, 1, 1)] if q == 'd' else [J(3, 1, 1, 1)], passo=.3)
        frontao(p, 0, W, T - H, 1.0, m, passo=.24); fx(p, esc(m, .8), -.03, W + .03, -.08, .08, 0, .06, mt='madeira', t='t')
    duas_aguas(p, 0, W, -D, 0, T, 1.0, .5, 0xa29f95, 'fibro', m, 1, 0x57432f); beiral(p, 0, W, T, 1.0, .52, .5, 0x5f4a36); split(p, 4.1, H + .6, .02)
    corpo(p, W, L, -D + .8, -1.0, 2.25, 0xb0aca2, [J(.9, 1, 1.1, .9), P_(2.9, .8, 2.0, pc=0x7a7f82)], lados([J(2, 1, 1, .9)]), [], [], mat='casca', suj=1.2); fibra(p, W - .02, L + .35, -D + .5, -.6, 2.3, 2.75, 0x9c988d); p.mat('casca', 0xb0aca2); p._p([(L, 2.25, -1.0), (L, 2.25, -D + .8), (L, 2.65, -D + .8)], [(1, 0, 0)] * 3, [(0, 2), (5, 2), (5, 2.5)], [(0, 1, 2)]); solido(p, 0, W, -D, 0, -1, T); solido(p, W, L, -D + .8, -1, -1, 2.5)
def patioterra(p, l): l.chao(p, 0, l.L, 0, 13, 'concreto', TR, .04); moita(p, .3, 1.4, -10, -.5, 7, 33); moita(p, l.L - 1.2, l.L - .2, -8, -.5, 6, 34); planta(p, 'bana', l.L - 1.0, -10.5, .9); planta(p, 'arb', .8, -3.0, .7)
# ---------- e8: casa verde-azulada ----------
def petroleo(p): # tábua verde-azulada, varanda de roupa no varal na frente
    L, D = p.L, p.D; c = 0x467c74; r = 1.9; H = 2.5; y = .3; h = 1.3; pes(p, L, D, y); p.M = p.M @ mv(0, y, 0); js = [J(1.0, 1, 1.1, 1.05), J(6.0, 1, 1.1, 1.05)]
    tabuas(p, 0, L, -D, -r, H, c, js + [P_(3.6, .85, 2.1, pc=0x8a6f56)], [J(2, 1, 1.1, 1.05)], [J(2, 1, 1.1, 1.05)], lados([J(3, 1, 1.1, 1.05)])); p.mat('madeira', 0x8f7b66); p.cx(0, L, -.14, 0, -r, .02); [poste_v(p, x, -.1, H, 0xd3cfc4, .055) for x in (.1, 2.9, L - 2.9, L - .1)]
    for a, b in ((.15, 2.85), (L - 2.85, L - .15)): p.mat(TB, 0xd3cfc4); [p.cx(a, b, q, q + .07, -.13, -.08) for q in (.4, .8)]; solido(p, a, b, -.16, -.05, -1, .9 + y)
    duas_aguas(p, 0, L, -D, 0, H, h, .5, 0x80604e, parede_=c, beira=0xcfcabd, bf=.4); frontao(p, 0, L, H, h, c); beiral(p, 0, L, H, h, .42, .5, 0xcfcabd); p.mat('madeira', 0x9c9384); p.quad((0, H, -r), (L, H, -r), (L, H, 0), (0, H, 0)); roupa(p, .2, 2.8, 2.1, -.55, (0xd9d6ce, 0x7d4a55, 0x4a5f86, 0xc9b98a, 0x8a9a8c), 3); roupa(p, L - 2.8, L - .2, 2.1, -.6, (0x5a6a4c, 0xd4d2cc, 0xb0705a, 0x51555e), 6); degraus(p, 3.3, 4.9, y, 1, z=.02); solido(p, 0, L, -D, -r, -1, H + y); solido(p, 0, L, -r, .02, -1, y)
def caixotes(p, l): # caixotes de madeira, terra e a placa de 40
    L = l.L; l.chao(p, 0, L, 0, 11, 'concreto', TR, .04)
    def cx_(): p.mat('madeira', 0x9a7b58); [p.cx(0, 1.0, y, y + .11, z, z + .02) for y in (.04, .2, .36) for z in (-.02, -.72)]; [p.cx(x, x + .02, y, y + .11, -.7, 0) for y in (.04, .2, .36) for x in (0, .98)]; [p.cx(x, x + .06, .02, .5, z, z + .05) for x in (.02, .92) for z in (-.07, -.68)]; p.cx(0, 1, .03, .05, -.7, 0)
    for x, y, z, g in ((2.0, .04, -.9, .1), (3.2, .04, -1.0, -.08), (2.5, .53, -.95, .2)): p.peca(('cxt',), x, y, z, cx_, mv(0, 0, 0, g))
    solido(p, 1.9, 4.3, -1.8, -.8, -1, .9); moita(p, .4, L - .5, -2.2, -.5, 9, 36); planta(p, 'arb', .8, -5, .8)
def placa40(p): # disco branco de aro vermelho
    p.mat('zinco', 0x9a9da0); p.tubo([(0, -.4, 0), (0, 2.5, 0)], .03, 6); p.mat('zinco', 0x8e9395)
    with p.em(mv(0, 2.25, 0, math.pi)): p.disco(0, 0, .02, .25, 16)
    p.mat('liso', 0xb02a2a); p.disco(0, 2.25, .034, .25, 18); p.mat('liso', 0xe8e6e0); p.disco(0, 2.25, .042, .195, 18); texto(p, '40', 0, 2.16, .18, .042, 0x1c1d1f, grosso=.008); solido(p, -.05, .05, -.05, .05, -1, 2.5)
# ---------- e9: entrada de chão batido entre palmeiras ----------
def entrada(p, l): # duas fileiras de palmeirinhas com moirões caiados e a capelinha de tijolo creme
    L = l.L; a, b = 5.2, 9.6; Z = 11; l.chao(p, 0, a, 0, Z, 'grama', GR, .05); l.chao(p, b, L, 0, Z, 'grama', GR, .05); l.chao(p, a, b, .0, Z, 'concreto', 0x94795a, .05)
    def m(): p.mat('caiado', 0xdedcd4); p.cx(-.07, .07, -.4, .85, -.07, .07, 0, 'b'); p.mat('concreto', 0xb9b5aa); p.cx(-.075, .075, .85, .9, -.075, .075, 0, 'b')
    for i in range(5):
        for x, s in ((a - .5, -1), (b + .5, 1)): z = -.5 - i * 2.5; p.peca(('moi',), x, 0, z, m); solido(p, x - .08, x + .08, z - .08, z + .08, -1, .9); planta(p, 'palm', x + s * .8, z - 1.2, (.42, .48, .38, .45, .4)[(i + (s > 0) * 2) % 5], 1)
    [p.peca(('moi',), x, 0, -.4, m) for x in (.4, 2.4, L - .4, L - 2.4)]; [solido(p, x - .08, x + .08, -.48, -.32, -1, .9) for x in (.4, 2.4, L - .4, L - 2.4)]; moita(p, .3, a - 1, -9, -.6, 11, 41); moita(p, b + 1, L - .3, -9, -.6, 12, 42); planta(p, 'ligustro', 1.6, -7.5, 1.0, 1); planta(p, 'mata2', L - 2, -11, .7, 1)
def capela(p): # oratório de tijolo creme: nicho em arco, telhadinho de barro
    L, D = p.L, p.D; c = 0xd8c79e; H = 1.95; p.mat('concreto', 0xb5ac9b); p.cx(-.25, L + .25, -.8, .15, -D - .2, .45, 0, 'b'); w, x = 1.15, L / 2; y, h, r = .85, 1.0, w / 2; t = np.linspace(0, math.pi, 9); A = [(x + r * math.cos(q), y + h - r + r * math.sin(q)) for q in t]
    p.mat('tijolo', c); [p.quad(*q) for q in (((0, .15, 0), (L, .15, 0), (L, y, 0), (0, y, 0)), ((0, y, 0), (x - r, y, 0), (x - r, H, 0), (0, H, 0)), ((x + r, y, 0), (L, y, 0), (L, H, 0), (x + r, H, 0)))]
    for (a, b), (d, e) in zip(A, A[1:]): p.mat('tijolo', c); p.quad((d, e, 0), (a, b, 0), (a, H, 0), (d, H, 0)); p.mat('reboco', 0xe2ddcf); p.quad((a, b, 0), (d, e, 0), (d, e, -.5), (a, b, -.5))
    p.mat('reboco', 0xe2ddcf); p.quad((x - r, y, 0), (x + r, y, 0), (x + r, y, -.5), (x - r, y, -.5)); p.quad((x - r, y, 0), (x - r, y, -.5), (x - r, y + h - r, -.5), (x - r, y + h - r, 0)); p.quad((x + r, y, -.5), (x + r, y, 0), (x + r, y + h - r, 0), (x + r, y + h - r, -.5)); p.mat('reboco', 0x9fb4c2); poli(p, [(x - r, y), (x + r, y)] + A, -.5, 'reboco', 0x9fb4c2)
    for a, b, z0, z1, q in ((L, L, 0, -D, 0), (0, 0, -D, 0, 0), (L, 0, -D, -D, 0)): p.mat('tijolo', c); p.quad((a, .15, z0), (b, .15, z1), (b, H, z1), (a, H, z0))
    duas_aguas(p, 0, L, -D, 0, H, .75, .3, 0x9a6b52, parede_=c, beira=0xcfc4a8, bf=.35); p.mat('liso', 0xe6e3da); p.cx(x - .03, x + .03, H + .95, H + 1.4, .2, .26); p.cx(x - .15, x + .15, H + 1.2, H + 1.26, .2, .26); solido(p, 0, L, -D, 0, -1, H + .5)
# ---------- lugares ----------
M = lambda nome, a, b, D, fn, **k: P(nome, tuple(map(float, a)), tuple(map(float, b)), D, fn, **k)
l = R_io(259.6, 283.2); l.casa('e2 verde-agua', 4.4, 22.2, -.2, 9, aguapalida, alt=-.12); l.frente('e2 tabuas', 17, tabuasvelhas)
l = LP((168.25, 423.9), (169.0, 432.6)); l = LP(l.a, l.b); M('e3 ocre', (174.2, 427.4), (175.1, 436.6), 8.4, ocrecasa, alt=-.1); l.frente('e3 pedra', 15, pedrabaixa); LP((169.2, 433.2), (177.9, 442.9)).frente('e3 pedra esquina', 3, pedraesq)
l = LP((168.45, 452.0), (168.4, 476.2), (169.8, 480.4), (170.0, 482.6)); l.frente('e4 muro', 1, murorosa); M('e4 aterro', (168, 480), (169, 480), 1, aterro, cola=1); M('e4 verde', (173.0, 462.6), (172.9, 470.4), 5.4, verdeclara, alt=-.12); M('e5 azul', (173.0, 471.6), (173.3, 480.6), 6.2, azulclara, alt=-.12); LP((186.0, 470.0), (178.6, 461.8), (169.0, 451.4)).frente('e4 lado', 2, cercafork)
l = R_io(343.0, 360.8); l.frente('e6 blocos', 17, terrenobaixo); l.casa('e6 azul', 1.0, 8.2, -7.2, 6, casafundo(0x7fa3c4, 0x7d6a5a, (1.0, 5.0)), alt=-.15); l.casa('e6 lilas', 9.6, 16.4, -8.4, 6, casafundo(0xb3a5c4, 0x8b7565, (.9, 4.8)), alt=-.15)
l = R_io(361.0, 375.6); l.casa('e7 dois pisos', .7, 13.6, -4.6, 7.5, doispisos, alt=-.1); l.frente('e7 patio', 13, patioterra)
l = R_io(377.0, 389.2); l.casa('e8 petroleo', 1.6, 10.1, -2.6, 7, petroleo, alt=-.12); l.frente('e8 caixotes', 11, caixotes); l.casa('e8 placa', 10.6, 11.6, -.35, .3, placa40, cola=1)
l = R_io(389.6, 409.6); l.frente('e9 entrada', 12, entrada); l.casa('e9 capela', 12.9, 15.1, -1.6, 1.3, capela, alt=-.1)
# segunda fila, só pela aérea (sem referência de fachada)
for nome, a, b, D, k in (('f7a', (187.6, 503.8), (187.2, 508.8), 5, (0xd3cbb8, 0x8d6a50)), ('f7b', (189.4, 510.8), (188.6, 516.8), 7, (0xc4bba8, 0x7c6250))): M(nome, a, b, D, simples(*k), alt=-.1)
