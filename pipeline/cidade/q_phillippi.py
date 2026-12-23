# Rua Cônego Bernardo Phillippi entre a 12 de Junho e a Reinaldo Bruning, pelo Street View de junho de 2025 (nº 179), pela vista aérea do Google e pela aérea do Estado.
# Dois trechos: R1 até a Antônio Phillippi (Praça da Família no lado 'd'), R2 dali até a Reinaldo Bruning. Lado 'e' = noroeste. Pista 9,5 m e 9,2 m; calçada 2 m.
from casas import *
R1 = Rua((-60, -276), (-10, -331)); R2 = Rua((-10, -331), (33, -384))
TIRA = [[-66.2, -299.1], [-56.3, -309.5], [-47.4, -322.2], [-31.5, -278.9], [-14.5, -306.0], [-1.8, -302.5], [24.2, -329.1], [-17.6, -360.8], [-9.2, -372.8], [1.1, -382.5], [28.8, -359.6]]
J = lambda x, y, w, h, **k: dict(dict(t='j', x=x, y=y, w=w, h=h, fino=1), **k) # janela leve: a quadra tem mais de cem
_P = P_; P_ = lambda x, w=.9, h=2.15, **k: _P(x, w, h, **dict(dict(al=(1, 1)), **k)) # porta de uma almofada
_R = R_; R_ = lambda x, w, h=2.7, **k: _R(x, w, h, **dict(dict(passo=.2), **k))
PR, BR = 0x23262a, 0xf0efec
# ---------- peças só desta quadra ----------
def grade_(p, x0, x1, y0, y1, c, z=0, passo=.12, tipo='v', post=2., vara=.012): # grade leve: varão de quatro faces sem tampa
    n = max(1, round((x1 - x0) / post)); w = (x1 - x0) / n
    def f():
        p.mat('liso', c); p.cx(-.025, .025, y0 - .05, y1 + .03, -.025, .025, 0, 'b'); [p.cx(.025, w - .025, q - .018, q + .018, -.014, .014, 0, 'edb') for q in (y0 + .06, y1 - .06)]
        for q in np.linspace(0, w, max(2, round(w / passo)) + 1)[1:-1]: p.tubo([(q, y0 + .02, 0), (q, y1 + .04, 0)], vara * 1.25, 3)
    for i in range(n): p.peca(('grl', round(w, 3), y0, y1, c, passo), x0 + i * w, 0, z, f)
    p.mat('liso', c); p.cx(x1 - .025, x1 + .025, y0 - .05, y1 + .03, z - .025, z + .025, 0, 'b')
import pecas
def peitoril(p, x, X, y, z, d, c): # pedra do peitoril repetida (só neste arquivo)
    w = round(X - x, 3); p.peca(('pei', w, d, c), x, y, z, lambda: (p.mat('granito', c), p.cx(-.05, w + .05, -.05, -.005, 0, .07, 0, 't'), p.quad((0, -.005, 0), (w, -.005, 0), (w, .012, -d + .05), (0, .012, -d + .05))))
pecas.peitoril = peitoril
def portao_(p, x0, x1, h, c, folhas=2, z=0, passo=.11):
    w = (x1 - x0) / folhas
    def f():
        p.mat('liso', c); [p.cx(*q, -.02, .02, 0, '') for q in ((.02, .07, .06, h), (w - .07, w - .02, .06, h), (.07, w - .07, .06, .11), (.07, w - .07, h - .05, h), (.07, w - .07, h * .52, h * .52 + .04))]
        for q in np.arange(.07 + passo, w - .08, passo): p.tubo([(q, .1, 0), (q, h, 0)], .012, 3)
    for i in range(folhas): p.peca(('ptl', round(w, 3), h, c), x0 + i * w, 0, z, f)
_split = split; split = lambda p, x, y, z: _split(p, x, y, z, 1, 1)
def copa(p, x, y, z, r, cor=0x4b5f38, sem=1, n=17, m=11): p.peca(('copa', y, r, cor, n), x, 0, z, lambda: copa_(p, 0, y, 0, r, cor, sem, n, m), mv(0, 0, 0, sem * 1.3))
def copa_(p, x, y, z, r, cor, sem, n, m): # árvore podada em bola: massa de gomos irregulares sobre tronco
    g = np.random.default_rng(sem); a = g.random((n, m)) * .22 + .86; a[-1] = a[0]; t = np.linspace(.02, math.pi - .02, m); f = np.linspace(0, 2 * math.pi, n); a[:, 0] = a[:, -1] = .95
    A = np.array([[(x + r * a[i, j] * math.sin(q) * math.cos(b), y - r * a[i, j] * math.cos(q), z - r * a[i, j] * math.sin(q) * math.sin(b)) for j, q in enumerate(t)] for i, b in enumerate(f)]); p.mat('grama', cor); p.fita(A, f * r, t * r); p.mat('madeira', 0x6a5847); p.tubo([(x, -.4, z), (x + .04, y - r * .7, z)], .07, 7)
def alambrado(p, pts, h, c=0x5f6d62): # tela de quadra: postes, travessas e arame aberto
    for (xa, za), (xb, zb) in zip(pts, pts[1:]):
        W = math.dist((xa, za), (xb, zb)); n = max(1, round(W / 3)); w = W / n
        def f():
            p.mat('zinco', c); p.cx(-.03, .03, -.3, h, -.03, .03, 0, 'b'); [p.cx(0, w, y - .018, y + .018, -.018, .018, 0, 'ed') for y in (.12, h - .04)]
            for q in np.arange(.3, w, .3): p.quad((q - .006, .1, .0), (q + .006, .1, .0), (q + .006, h, .0), (q - .006, h, .0)); p.quad((q + .006, .1, .0), (q - .006, .1, .0), (q - .006, h, .0), (q + .006, h, .0))
            for y in np.arange(.5, h - .1, .4): p.quad((0, y - .006, 0), (w, y - .006, 0), (w, y + .006, 0), (0, y + .006, 0)); p.quad((w, y - .006, 0), (0, y - .006, 0), (0, y + .006, 0), (w, y + .006, 0))
        r = math.atan2(-(zb - za), xb - xa); c_, s_ = math.cos(r), math.sin(r); M = np.array([[c_, 0, s_, 0], [0, 1, 0, 0], [-s_, 0, c_, 0], [0, 0, 0, 1.]])
        for i in range(n): p.peca(('alam', round(w, 3), h), xa + (xb - xa) * i / n, 0, za + (zb - za) * i / n, f, M)
def banco(p, x, z, r=0): # banco de concreto da praça
    def f(): p.mat('concreto', 0xb7b2a6); p.cx(-.8, .8, .4, .48, -.22, .22, 0, ''); [p.cx(q - .08, q + .08, -.2, .4, -.17, .17, 0, 'bc') for q in (-.55, .55)]
    p.peca(('banco',), x, 0, z, f, mv(0, 0, 0, r))
def pergola(p, x0, x1, z0, z1, y, c=0xf0efea): # quatro pilares e réguas brancas
    p.mat('reboco', c)
    for x in (x0 + .1, x1 - .1): [p.cx(x - .09, x + .09, -.5, y, z, z + .18, 0, 'bc') for z in (z0 + .12, z1 - .3)]; p.cx(x - .07, x + .07, y, y + .2, z0, z1, 0, '')
    for q in np.arange(x0, x1 - .1, .42): p.cx(q, q + .1, y + .2, y + .34, z0, z1 + .1, 0, '')
# ---------- trecho 1, lado noroeste ----------
def sobradocinza(p): # esquina com a 12 de Junho: comércio embaixo, moradia em cima, terceiro piso recuado sob telha cinza
    L, D = p.L, p.D; c = 0xd2cdc2; e = 0x8c8a84
    corpo(p, 0, L, -D, 0, 3.4, c, [P_(.9, .95, 2.3, pc=0x3a3d40), J(2.1, .7, 2.0, 1.7, n=2, cq=PR), R_(4.9, 3.0, 2.6, pc=0xc9cbc9), P_(8.6, .95, 2.2, pc=0x574538), J(10.0, .9, 2.3, 1.5, n=3, cq=PR)], [J(3, 1.2, 1.4, 1.1, n=2), J(8, 1.2, 1.4, 1.1, n=2)], [J(D - 3.4, 1.0, 2.2, 1.3, n=3, cq=PR), J(3, 1.2, 1.5, 1.1, n=2), J(8, 1.2, 1.5, 1.1, n=2)])
    p.mat('reboco', e); p.cx(-.12, L + .12, 3.28, 3.62, -.4, .75, 0, 't'); p.mat('alu', 0x4a4d50); p.cx(.7, 4.1, 2.72, 3.2, 0, .1, .006, 't')
    with p.em(mv(0, 3.4, 0)):
        corpo(p, 0, L, -D, 0, 3.0, c, [J(1.0, .95, 1.8, 1.2, n=2), J(4.3, .2, 2.0, 2.1, n=2, ps=0), J(7.7, .95, 1.2, 1.2, n=2), J(10.2, .95, 1.8, 1.2, n=2)], [J(k, .95, 1.4, 1.1, n=2, fino=1) for k in (2, 7, 12)], [J(k, .95, 1.5, 1.1, n=2) for k in (2, 6.5, 11.5)], [J(3, .95, 1.4, 1.1, n=2, fino=1), J(8, .95, 1.4, 1.1, n=2, fino=1)], y0=0)
        p.mat('reboco', e); p.cx(3.9, 6.8, -.02, .14, 0, .75, 0, 't'); grade_(p, 3.95, 6.75, .15, 1.02, 0x3a3d40, .68, .12); platibanda(p, 0, L, -D, 0, 3.0, .8, c, 0x8f8c85)
        with p.em(mv(0, 3.0, 0)):
            corpo(p, .6, L - .6, -D + .3, -3.6, 2.7, 0xdad6cc, [J(1.4, .1, 2.2, 2.1, n=2, ps=0), J(5.4, .95, 1.4, 1.1, n=2), J(8.6, .95, 1.8, 1.1, n=2)], [J(4, .95, 1.4, 1.1, n=2, fino=1)], [J(4, .95, 1.4, 1.1, n=2)], y0=0)
            telha(p, (.1, 2.75, -3.0), (L - .1, 2.75, -3.0), (L - .1, 3.75, -D - .1), (.1, 3.75, -D - .1), 0xa3a29c, 'fibro'); p.mat('reboco', 0xdad6cc); [p._p([(x, 2.7, -3.6), (x, 2.7, -D + .3), (x, 3.68, -D + .3)], [(s, 0, 0)] * 3, [(0, 0), (12, 0), (12, 1)], [(0, 2, 1)] if s < 0 else [(0, 1, 2)]) for x, s in ((.6, -1), (L - .6, 1))]; p.quad((L - .6, 2.7, -D + .3), (.6, 2.7, -D + .3), (.6, 3.68, -D + .3), (L - .6, 3.68, -D + .3))
    split(p, 9.7, 4.5, 0); medidor(p, 8.0, 1.2, 0, 1); suporte(p, 12.6, 6.6); solido(p, 0, L, -D, 0, -1, 10)
def vagascinza(p): # pátio de cimento na frente do comércio, com faixa de vaga e cantinho de jardim
    L = p.L; tapete(p, 0, L, -3.2, .1, 'concreto', 0x9d978c, .05); p.mat('liso', 0xdedcd4); [p.cx(x - .04, x + .04, .06, .07, -3.0, -.3) for x in (2.2, 4.8, 7.4)]; canteiro(p, 9.6, 12.4, -1.6, -.7, 3, 4, 0)
def sobradotres(p): # sobrado em três corpos, cada um com seu pano de telha cinza e calha branca
    L, D = p.L, p.D; c = 0xe2d9c6; g = 0xb8ab95; b = 0xf0eee7
    corpo(p, 0, L, -D, 0, 3.1, c, [R_(.7, 2.9, 2.35, pc=0xeceae4), P_(5.1, 1.0, 2.2, pc=0x5f4a3a), J(6.8, .7, 1.7, 1.5, n=2, cq=0xe9e8e4), J(10.0, .7, 2.6, 1.5, n=3, cq=0xe9e8e4)], [J(3, 1, 1.4, 1.1, n=2), J(8, 1, 1.4, 1.1, n=2)], [J(3, 1, 1.4, 1.1, n=2), J(8, 1, 1.4, 1.1, n=2)], [J(3, 1, 1.4, 1.1, n=2), J(9, 1, 1.4, 1.1, n=2)])
    V = [(0, 4.3, -.6, 6.0, c, [J(1.1, .9, 1.9, 1.25, n=2, cq=0xe9e8e4)]), (4.3, 9.1, 0, 6.6, g, [J(1.2, .1, 2.4, 2.15, n=3, cq=0xe9e8e4, ps=0)]), (9.1, L, -.9, 6.2, c, [J(1.6, .9, 2.2, 1.25, n=3, cq=0xe9e8e4)])]
    for i, (x0, x1, z, y1, k, vs) in enumerate(V): # caimento para trás, com testeira branca na frente
        lat = [J(4, 4.0, 1.4, 1.1, n=2, fino=1)]
        with p.em(mv(0, 3.1, 0)): corpo(p, x0, x1, -D, z, y1 - 3.1, k, vs, [J(4, .9, 1.4, 1.1, n=2, fino=1)] if i == 2 else [], [J(4, .9, 1.4, 1.1, n=2, fino=1)] if i == 0 else [], [J(1.4, .9, 1.3, 1.1, n=2, fino=1)], y0=0)
        telha(p, (x1 + .1, y1 + .02, -D - .3), (x0 - .1, y1 + .02, -D - .3), (x0 - .1, y1 + .95, z), (x1 + .1, y1 + .95, z), 0x7c7875, 'fibro')
        p.mat('reboco', k); [p._p([(x, y1, z), (x, y1, -D), (x, y1 + .9, z)], [(s, 0, 0)] * 3, [(0, 0), (12, 0), (0, 1)], [(0, 1, 2)] if s > 0 else [(0, 2, 1)]) for x, s in ((x0, -1), (x1, 1))]; p.mat('reboco', b); p.cx(x0 - .12, x1 + .12, y1 - .1, y1 + 1.05, z - .12, z + .14, .01, '')
    p.mat('reboco', b); p.cx(4.2, 9.2, 3.0, 3.18, 0, 1.3, 0, 't'); grade_(p, 4.3, 9.1, 3.2, 4.1, 0xe9e8e4, 1.2, .13)
    p.mat('reboco', b); [p.cx(x - .12, x + .12, -.5, 3.0, 1.0, 1.24, 0, 'bc') for x in (4.45, 8.95)]; split(p, 3.7, 3.6, -.6); arandela(p, 6.4, 2.2); medidor(p, 9.35, 1.1); solido(p, 0, L, -D, 0, -1, 7)
def jardimtres(p): # mureta com canteiro quadriculado, árvore copada e entrada de carro
    L = p.L; w = 0xe6e2d8; tapete(p, 0, L, -5.2, 0, 'concreto', 0xa8a296, .03); 
    mureta(p, 4.0, 4.9, .8, w); mureta(p, 6.4, L, .8, w); grade_(p, 6.4, L, .85, 1.6, 0xeeeeea, -.07, .13, 'v', 2.1); portao_(p, 4.95, 6.35, 1.5, 0xeeeeea, 1, -.07); solido(p, 6.4, L, -.2, 0, -1, 1.5)
    for x in (6.9, 9.2): # quadros de grama com borda branca
        for z in (-3.9, -2.2): tapete(p, x, x + 1.9, z, z + 1.3, 'grama', 0xffffff, .07); p.mat('caiado', 0xe9e6dc); p.cx(x - .08, x + 1.98, .0, .12, z + 1.3, z + 1.38); p.cx(x - .08, x + 1.98, .0, .12, z - .08, z)
    planta(p, 'ligustro', 12.6, -2.6, .95, 1); planta(p, 'azaleia', 7.8, -1.0, 1.1); planta(p, 'hortensia', 10.2, -1.0, 1.0); planta(p, 'buxinho', 4.4, -1.4, 1.2)
def casabarro(p): # casa térrea comprida de oitão, telha marrom envelhecida e varandinha; placa sem nome na parede
    L, D = p.L, p.D; y = .3; c = 0xe3dccd; m = 0x523f33; p.mat('concreto', 0xa9a093); p.cx(-.15, L + .15, -1.4, y, -D, .15)
    with p.em(mv(0, y, 0)):
        corpo(p, 0, L, -D, 0, 3.0, c, [J(1.0, .85, 1.9, 1.35, n=2, cq=m), dict(t='o', x=4.0, y=.0, w=3.6, h=2.45, d=1.5, fc=c, piso=0x9a6a52, vs=[P_(4.5, .95, 2.15, pc=m), J(5.9, .9, 1.3, 1.2, n=2, cq=m)]), J(9.0, .85, 1.8, 1.35, n=2, cq=m)], [J(k, 1, 1.4, 1.15, n=2, cq=m) for k in (2, 6.5, 10.5)], [J(k, 1, 1.4, 1.15, n=2, cq=m) for k in (2, 6.5, 10.5)], [J(3, 1, 1.2, 1.1, n=2, cq=m)], y0=0)
        duas_aguas(p, 0, L, -D, 0, 3.0, 1.75, .7, 0x77655b, parede_=c, beira=0x4a3226); p.mat('liso', 0xe4e2da); p.cx(7.75, 8.75, 1.5, 2.2, 0, .04, .004, 't'); p.mat('liso', 0x6c4b62); p.cx(7.85, 8.65, 1.62, 1.7, .04, .045, 0, 't'); p.disco(8.25, 1.95, .046, .15, 12); arandela(p, 3.6, 1.9)
        p.mat('liso', 0x9b988f); p.disco(L / 2, 3.65, .02, .28, 14)
    solido(p, 0, L, -D, 0, -1, 3.3)
def jardimbarro(p): # vaga de carro com piso branco, gramado com arvoreta e subida de saibro
    L = p.L; w = 0xddd6c8; mureta(p, 3.4, 9.3, .55, w); mureta(p, -.1, .2, 1.2, w, e=.3); solido(p, 3.4, 9.3, -.2, 0, -1, .8)
    tapete(p, .3, 3.3, -5.9, 0, 'concreto', 0xc9c5bb, .05); tapete(p, 3.4, 9.3, -5.9, -.2, 'grama', 0xffffff, .05); tapete(p, 9.4, L, -6.1, 0, 'concreto', 0xb89d7c, .04)
    planta(p, 'extremosa', 5.2, -2.6, .75, 1); planta(p, 'ligustro', 7.6, -3.0, .6, 1); planta(p, 'azaleia', 4.2, -4.6, 1.2); canteiro(p, 3.8, 9, -1.1, -.6, 5, 21, 0)
def terreno(p): # lote arborizado da esquina, fechado por muro baixo caiado
    L = p.L; mureta(p, 0, L, .7, 0xcfcabd, 'caiado', capa=0xb9b3a6); solido(p, 0, L, -.2, 0, -1, 1); tapete(p, 0, L, -26, -.2, 'grama', 0xffffff, .03, 4)
    with p.lado('d', z0=-26): mureta(p, .1, 26, .7, 0xcfcabd, 'caiado', capa=0xb9b3a6)
    for t, x, z, s in (('mata2', 3.2, -5, .7), ('rua', 7.6, -4.2, .8), ('ligustro', 11.4, -2.8, 1.0), ('mata2', 12.6, -8, .75), ('mata2', 5.4, -11, .8), ('bana', 9.4, -8, .9), ('rua', 12.4, -15, .8), ('mata2', 4.2, -19, .75), ('platano', 10.2, -21, .8), ('touceira', 2.0, -2, 1.0), ('arb', 14.2, -1.8, .6), ('arb', 9.2, -1.6, .55)): planta(p, t, x, z, s, 1)
# ---------- trecho 1, lado sudeste: Praça da Família ----------
S = lambda s: 67 - s
Z = lambda o: 6.75 - o
def praca(p): # caminhos, gramado da frente com arvoretas redondas, quadra de areia e piso azul do parquinho
    L = p.L; pv, gr = 0x8d887f, 0xffffff; T = lambda s0, s1, o0, o1, mt, c, y, k=3.: tapete(p, S(s1), S(s0), Z(o1), Z(o0), mt, c, y, k)
    T(5.6, 67, 6.75, 36, 'ladrilho', pv, .03, 4); T(7.6, 34.6, 6.95, 10.8, 'grama', gr, .07); T(39, 65.6, 6.95, 9.9, 'grama', gr, .07); T(7.6, 14.6, 10.8, 35, 'grama', gr, .07)
    p.mat('concreto', 0xb9b4a8)
    for a, b, o in ((7.6, 34.6, 6.85), (39, 65.6, 6.85), (39, 65.6, 9.95), (15, 34.6, 10.75)): p.cx(S(b), S(a), -.3, .14, Z(o) - .05, Z(o) + .05, 0, 'b')
    T(16, 33.4, 11.6, 35.4, 'concreto', 0xcbb88b, .09); alambrado(p, [(S(33.6), Z(11.4)), (S(15.8), Z(11.4))], 3.2); alambrado(p, [(S(15.8), Z(11.4)), (S(15.8), Z(35.6))], 3.2); alambrado(p, [(S(33.6), Z(35.6)), (S(33.6), Z(14.4))], 3.2); alambrado(p, [(S(33.6), Z(35.6)), (S(15.8), Z(35.6))], 3.2)
    p.mat('caiado', 0xd8d4c8); p.cx(S(33.7), S(15.7), -.3, .3, Z(11.45), Z(11.3), 0, 'b'); p.cx(S(33.7), S(33.55), -.3, .3, Z(35.6), Z(14.4), 0, 'b'); p.cx(S(15.85), S(15.7), -.3, .3, Z(35.6), Z(11.4), 0, 'b')
    for a, b, c, d in ((15.7, 33.7, 11.35, 11.5), (15.7, 33.7, 35.5, 35.7), (15.6, 15.8, 11.4, 35.6), (33.5, 33.7, 14.4, 35.6)): solido(p, S(b), S(a), Z(d), Z(c), -1, 3.2)
    p.mat('zinco', 0xd9dbd8) # traves de futebol de areia
    for o, k in ((13.2, 1), (33.8, -1)): p.tubo([(S(26.7), -.2, Z(o)), (S(26.7), 2.1, Z(o)), (S(22.7), 2.1, Z(o)), (S(22.7), -.2, Z(o))], .05, 7, .08)
    T(38.4, 57.6, 21.6, 36, 'borracha', 0x4f8f86, .09)
    for s, c in ((41.5, .85), (45, 1.0), (48.4, .85), (52.2, 1.0), (56, 1.0), (59.6, .85), (63.2, 1.0)): copa(p, S(s), 1.35 * c, Z(8.4), .62 * c, 0x56683f, int(s))
    for t, s, o, k in (('ligustro', 9.4, 8.6, .75), ('rua', 12.6, 8.9, .62), ('ligustro', 15.8, 8.8, .9), ('extremosa', 18.6, 9.2, .85), ('ligustro', 21.6, 8.8, .8), ('hortrosa', 24, 9.6, 1.3), ('extremosa', 25.0, 8.8, 1.0), ('ligustro', 28.4, 8.8, .95), ('ligustro', 31.8, 8.9, .8), ('hortensia', 33.6, 9.4, 1.2), ('ligustro', 37.0, 15.6, .55), ('ligustro', 36.8, 22.6, .5), ('extremosa', 37, 30, .7), ('ligustro', 53.6, 8.2, .5), ('extremosa', 10.6, 16, .9), ('jeriva', 11, 23, .7), ('extremosa', 10.8, 30, .8), ('azaleia', 35.2, 11.4, 1.1), ('azaleia', 38.2, 11.8, 1.0), ('azaleia', 66, 16, 1.2), ('azaleia', 66, 19, 1.1)): planta(p, t, S(s), Z(o), k, 1)
    for s, o, r in ((36.4, 12.8, 1.57), (36.0, 19, 1.57), (36.0, 27, 1.57), (47, 21.2, 0) , (54, 21.2, 0)): banco(p, S(s), Z(o), r)
def palco(p): # laje de concreto da praça, um degrau acima, com mureta no fundo e banco em U
    L, D = p.L, p.D; p.mat('concreto', 0xbdb7a7); p.cx(0, L, -.6, .38, -D, 0, .02, 'b'); p.mat('concreto', 0xa9a394); p.cx(.6, L + .35, -.6, .19, -D, .35, 0, 'b')
    p.mat('reboco', 0xc9c2b2); p.cx(.3, .55, .38, 1.5, -D + .4, -.4, 0, 'b'); p.mat('concreto', 0xaea898); p.cx(10.2, 13.4, .38, .82, -1.6, -1.2, 0, 'b'); p.cx(10.2, 10.6, .38, .82, -2.6, -1.6, 0, 'b'); p.cx(13.0, 13.4, .38, .82, -2.6, -1.6, 0, 'b')
    solido(p, 0, L, -D, 0, -1, .38); solido(p, .3, .55, -D + .4, -.4, 0, 1.5)
def parquinho(p): # torre com telhadinho, escorregador, tubo, escalada e balanço; cores da vista aérea
    def torre(x, z, h, c):
        p.mat('liso', 0x6e4a34); [p.cx(x + i - .06, x + i + .06, -.3, h + 1.5, z + j - .06, z + j + .06, 0, 'bc') for i in (-.7, .7) for j in (-.7, .7)]; p.mat('liso', 0xc7b9a0); p.cx(x - .8, x + .8, h - .08, h, z - .8, z + .8); p.mat('liso', c); q = [(x - .95, h + 1.5, z + .95), (x + .95, h + 1.5, z + .95), (x + .95, h + 1.5, z - .95), (x - .95, h + 1.5, z - .95)]
        for i in range(4): a, b = np.array(q[i]), np.array(q[(i + 1) % 4]); t = np.array((x, h + 2.5, z)); n = nz(np.cross(b - a, t - a)); p._p([a, b, t], [n] * 3, [(0, 0), (1, 0), (.5, 1)], [(0, 1, 2)]); p._p([a, b, t], [-n] * 3, [(0, 0), (1, 0), (.5, 1)], [(0, 2, 1)])
        p.mat('liso', 0xe0a83a); [p.cx(*w, 0, '') for w in ((x - .7, x + .7, h + .1, h + .75, z - .73, z - .68), (x - .73, x - .68, h + .1, h + .75, z - .7, z + .7))]
    def escorrega(x, z, h, w, c, s): # calha reta com saída plana, desce para s*x
        t = [(0, h), (.3, h), (h * 1.35, .42), (h * 1.35 + .6, .3)]; pf = [(-w / 2, .28), (-w / 2, 0), (w / 2, 0), (w / 2, .28)]; A = np.array([[(x + s * a, y + dy, z + dz) for dz, dy in pf] for a, y in t]); p.mat('liso', c); p.fita(A, [0, 1, 3, 4], [0, .3, .9, 1.2], lisoi=0, lisoj=0); p.fita(A - [0, .02, 0], [0, 1, 3, 4], [0, .3, .9, 1.2], lisoi=0, lisoj=0, inv=1)
    torre(3.0, -2.6, 1.4, 0xd98a78); torre(6.4, -3.8, 1.8, 0x6f8fc4); escorrega(2.3, -2.6, 1.4, .6, 0xe7e3da, -1); escorrega(7.1, -3.8, 1.8, .6, 0xe0846a, 1); p.mat('liso', 0xd9745f); p.tubo([(3.7, 1.9, -2.6), (4.7, 2.1, -3.2), (5.7, 2.3, -3.8)], .42, 10); p.mat('liso', 0x4c77b8); p.tubo([(3.0, 1.4, -1.9), (3.0, .5, -.8)], .04, 5); [p.tubo([(2.5, 1.4 - i * .28, -1.9 + i * .3), (3.5, 1.4 - i * .28, -1.9 + i * .3)], .03, 5) for i in range(5)]
    p.mat('liso', 0xc9553f) # balanço
    for x in (11.0, 14.4): p.tubo([(x, -.2, -3.2), (x, 2.3, -2.4), (x, -.2, -1.6)], .045, 6)
    p.tubo([(11, 2.3, -2.4), (14.4, 2.3, -2.4)], .045, 6)
    for x in (11.9, 13.4): p.mat('zinco', 0x9a9da0); [p.tubo([(q, 2.3, -2.4), (q, .55, -2.4)], .009, 3) for q in (x - .2, x + .2)]; p.mat('borracha', 0x2b4f8a); p.cx(x - .25, x + .25, .5, .55, -2.53, -2.27)
    p.mat('liso', 0xe6e2da); p.tubo([(12.6, .02, -7), (12.6, .4, -7)], 1.1, 16, 0, 1); p.mat('liso', 0x8a6fa8); p.tubo([(12.6, .4, -7), (12.6, .46, -7)], .9, 16, 0, 1) # gira-gira
    for q in ((2.2, 3.8, -3.4, -1.8), (5.6, 7.2, -4.6, -3), (11.5, 13.7, -8.1, -5.9)): solido(p, *q, -1, 2)
def coreto(p): # quiosque de oito lados com telhado marrom
    r = 4.0; h = 2.75; y = .22; cx, cz = 4.4, -4.4; a = [math.pi / 8 + k * math.pi / 4 for k in range(9)]; P = lambda q, R, y: np.array((cx + R * math.cos(q), y, cz - R * math.sin(q)))
    for k in range(8):
        u, v = a[k], a[k + 1]; n = np.array([math.cos((u + v) / 2), 0, -math.sin((u + v) / 2)])
        p.mat('concreto', 0xb0a99b); p._p([(cx, y, cz), P(u, r, y), P(v, r, y)], [(0, 1, 0)] * 3, [(0, 0), (3, 0), (3, 3)], [(0, 1, 2)]); p.quad(P(u, r, -.6), P(v, r, -.6), P(v, r, y), P(u, r, y))
        telha(p, P(u, r + .75, h), P(v, r + .75, h), (cx, h + 2.0, cz), (cx, h + 2.0, cz), 0x665850); cumeeira(p, P(u, r + .75, h), np.array((cx, h + 2.0, cz)), 0x665850); p.mat('madeira', 0xa98a68); p._p([(cx, h + .4, cz), P(v, r + .7, h - .06), P(u, r + .7, h - .06)], [(0, -1, 0)] * 3, [(0, 0), (3, 0), (3, 3)], [(0, 1, 2)])
        q = P(u, r - .35, 0); p.mat('madeira', 0x6a4632); p.tubo([(q[0], y, q[2]), (q[0], h, q[2])], .1, 8); solido(p, q[0] - .1, q[0] + .1, q[2] - .1, q[2] + .1, -1, h)
        if k not in (2, 5): # guarda-corpo baixo entre os pilares
            w = P(v, r - .35, 0); p.mat('madeira', 0x7d5a41); [p.tubo([(q[0], y + e, q[2]), (w[0], y + e, w[2])], .035, 5) for e in (.45, .85)]
# ---------- trecho 2, lado noroeste ----------
def casaesquina(p): # sobrado claro da esquina: volumes brancos na frente, laje sobre a garagem e telhado escuro atrás
    L, D = p.L, p.D; c = 0xe7e4dc; k = 0x8b8379; m = 0x55443a
    corpo(p, 0, L, -D, 0, 3.0, c, [J(1.0, .5, 2.2, 1.9, n=3, cq=PR), P_(4.6, 1.1, 2.3, pc=m), J(6.4, .9, 1.4, 1.3, n=2, cq=PR), R_(9.3, 5.0, 2.4, pc=0xe6e6e2)], [J(3, 1, 1.4, 1.1, n=2, cq=PR), J(9, 1, 1.4, 1.1, n=2, cq=PR)], [J(3, 1, 1.4, 1.1, n=2, cq=PR), J(8, 1, 1.8, 1.1, n=2, cq=PR), J(12, 1.4, .9, .7, n=1, cq=PR)], [J(3, 1, 1.4, 1.1, n=2, cq=PR), J(9, 1, 1.4, 1.1, n=2, cq=PR)])
    p.mat('reboco', BR); p.cx(-.3, 5.9, 2.95, 3.2, -.5, 1.0, .01, ''); p.cx(8.7, L + .1, 2.95, 3.25, -1.5, .9, .01, ''); p.mat('pedra', k); p.cx(5.9, 6.2, -.4, 3.0, 0, .12, 0, 'tb'); p.cx(3.9, 4.35, -.4, 3.0, 0, .12, 0, 'tb')
    with p.em(mv(0, 3.0, 0)):
        corpo(p, 0, 7.6, -D, -.4, 3.0, c, [J(1.0, .15, 2.4, 2.1, n=3, cq=PR, ps=0), J(5.0, .95, 1.6, 1.2, n=2, cq=PR)], [], [J(3, .95, 1.4, 1.1, n=2, cq=PR), J(9, .95, 1.4, 1.1, n=2, cq=PR)], [J(3, .95, 1.4, 1.1, n=2, cq=PR)], y0=0); corpo(p, 7.6, L, -D, -2.6, 3.0, 0xd9d4c8, [J(1.0, .15, 2.4, 2.1, n=3, cq=PR, ps=0), J(4.6, .95, 1.8, 1.2, n=2, cq=PR)], [J(4, .95, 1.4, 1.1, n=2, cq=PR), J(9, .95, 1.4, 1.1, n=2, cq=PR)], [], [J(2, .95, 1.4, 1.1, n=2, cq=PR)], y0=0)
        with p.em(mv(7.6, 0, 0, math.pi / 2)): p.mat('reboco', c); p.quad((.4, 0, 0), (2.6, 0, 0), (2.6, 3.0, 0), (.4, 3.0, 0))
        platibanda(p, 0, 7.6, -5.4, -.4, 2.9, .9, c); quatro_aguas(p, 7.6 - 5.2, L, -D, -5.6, 3.05, 1.5, .45, 0x4e5359, forro=BR, calhas=0); telha(p, (7.5, 3.05, -2.2), (L + .4, 3.05, -2.2), (L + .4, 3.6, -5.6), (7.5, 3.6, -5.6), 0x4e5359); laje(p, 0, 7.6, -D, -5.4, 3.0)
        grade_(p, .0, 5.7, .22, 1.05, 0x3b3e42, .9, .12); grade_(p, 8.9, L, .27, 1.1, 0x3b3e42, .75, .12)
    arandela(p, 4.12, 2.0, .12); suporte(p, 7.3, 5.6, -.4); solido(p, 0, L, -D, 0, -1, 6.4)
def jardimesquina(p): # gramado da esquina, pergolado branco quebrado em degraus, subida da garagem e cerca viva
    L = p.L; w = 0xe4e0d6; mureta(p, 0, 10.6, .6, w, capa=0xd4cfc2); grade_(p, 0, 10.6, .65, 1.5, 0x44484c, -.07, .12, 'v', 2.1); solido(p, 0, 10.6, -.2, 0, -1, 1.5); tapete(p, 0, 10.6, -6.6, -.2, 'grama', 0xffffff, .05); tapete(p, 10.7, 17.6, -6.8, .0, 'concreto', 0xa39c92, .04)
    with p.lado('e', z0=-24): mureta(p, 0, 23.8, .6, w, capa=0xd4cfc2); grade_(p, 0, 23.8, .65, 1.5, 0x44484c, -.07, .12, 'v', 2.4)
    solido(p, -.1, .2, -24, 0, -1, 1.5); pergola(p, 2.6, 5.4, -5.4, -2.9, 2.35); pergola(p, 4.6, 7.2, -4.2, -1.7, 2.15); tapete(p, 7.4, 8.8, -6.6, -.2, 'ladrilho', 0xc9c0ae, .07)
    for x in np.arange(17.9, 19.0, .8): planta(p, 'tuia', x, -1.6, .42, 1); planta(p, 'tuia', x, -4.2, .45, 1)
    canteiro(p, .6, 7, -1.3, -.6, 7, 31, .1); planta(p, 'palm', 1.4, -4.6, .5, 1); planta(p, 'buxinho', 9.6, -1.2, 1.6); planta(p, 'buxinho', 9.7, -3.4, 1.4); tapete(p, 0, 1.8, -23, -6.6, 'grama', 0xffffff, .05, 4)
def edificio(p): # cinco pisos cor de areia: sacadas curvas à esquerda, prumada lisa com janela à direita, garagem embaixo e anexo baixo do lado
    L, D = p.L, p.D; c = 0xd9d0c1; b = 0xeceae4; y1 = 3.15; fh = 2.9; N = 4; W = 9.3; H = y1 + N * fh; zf = -.45
    with p.em(mv(0, 0, zf)): parede(p, 0, W, p.low, y1, c, [P_(1.2, 1.2, 2.35, pc=0xe4e4df), dict(t='r', x=3.5, y=.02, w=3.5, h=2.55, pc=0xeeeeec, passo=.2), dict(t='b', x=7.45, y=2.05, w=1.6, h=.55, cq=0xd9dbd9, n=4)])
    p.mat('reboco', 0xbcb2a3); p.cx(0, W, y1 - .06, y1 + .02, zf, 0, 0, 't'); p.mat('liso', 0x1d1f21); p.tubo([(7.2, -.2, zf + .07), (7.2, y1, zf + .07)], .06, 8)
    ly = [y1 + i * fh for i in range(N)]
    vs = [v for y in ly for v in (J(.9, y + .12, 3.6, 2.2, n=4, cq=0xf0f0ee, ps=0, fino=1), J(6.75, y + 1.05, 1.95, 1.3, n=2, cq=0xf0f0ee))]; parede(p, 0, W, y1, H, c, vs, base=0)
    for q, w in (('d', D), ('e', D), ('f', W)):
        with p.lado(q, 0, W): parede(p, 0, w, y1, H, c, [J(k, y + 1.0, 1.4 if i % 2 else .8, 1.1 if i % 2 else .7, n=2 if i % 2 else 1, cq=0xf0f0ee, fino=1) for i, k in enumerate(np.arange(2.2, w - 2, 3.6)) for y in ly], base=0); parede(p, 0, w, p.low, y1, c, [J(k, 1.3, 1.5, .8, n=2, cq=0xf0f0ee, fino=1) for k in np.arange(3, w - 2, 5)])
    def sac(): # laje curva com peitoril cheio embaixo e vidro em cima
        p.mat('reboco', b); faixa(p, .25, 5.3, 1.35, [(0, -.12), (0, .5), (-.1, .5)], .25, .6, 12, 0); C = arco(.32, 5.23, 1.3, .6, 6, .25)
        for (xa, za), (xb, zb) in zip(C, C[1:]): p.mat('vidro', 0xffffff, 40.5, 1, 1); p.quad((xa, .5, za), (xb, .5, zb), (xb, 1.05, zb), (xa, 1.05, za)); p.quad((xb, .5, zb), (xa, .5, za), (xa, 1.05, za), (xb, 1.05, zb))
        p.mat('alu', 0xc9cbca); p.tubo([(x, 1.07, z) for x, z in C], .025, 5)
    def quadro(): p.mat('reboco', 0xeceae4); [p.cx(*q, 0, .05, 0, 't') for q in ((-.13, 0, -.1, 1.43), (1.95, 2.08, -.1, 1.43), (0, 1.95, 1.3, 1.43))]
    for y in ly: p.peca(('sac',), 0, y, 0, sac); p.peca(('quadro',), 6.75, y + 1.05, 0, quadro)
    p.mat('reboco', b); faixa(p, .25, 5.3, 1.35, [(0, H - .1), (0, H + .25), (-.1, H + .25)], .25, .6, 9); platibanda(p, 0, W, -D, 0, H, .8, c); p.mat('reboco', c); p.cx(2.6, 6.8, H, H + 2.7, -12.5, -7.5, 0, 'b'); p.mat('zinco', 0xaeb2b3); p.cx(2.5, 6.9, H + 2.7, H + 2.78, -12.6, -7.4); caixadagua(p, 8, H, -13, .6, 1)
    corpo(p, W, L, -D, -1.9, 5.0, c, [], [J(6, 3.4, 1.2, .8, n=2, cq=0xf0f0ee)], [], [J(.8, 3.2, 1.2, 1, n=2)]); platibanda(p, W, L, -D, -1.9, 4.9, .3, c); p.mat('alu', 0x2a2c2e); p.cx(W + .25, W + .4, 2.35, 2.47, -1.9, -1.72)
    solido(p, 0, W, -D, zf, -1, H); solido(p, 0, W, zf, .2, y1, H); solido(p, W, L, -D, -1.9, -1, 5)
def patioedificio(p): # piso cinza da garagem, moita na divisa
    L = p.L; tapete(p, 0, L, -6.2, .05, 'concreto', 0x7f7a73, .06); tapete(p, .1, 2.6, -2.4, -.5, 'grama', 0xffffff, .1); [planta(p, 'touceira', x, -1.2 - .5 * (i % 2), 1.3) for i, x in enumerate((.6, 1.3, 2.0))]
def caixamedidores(p): # casinha de alvenaria dos medidores com porta de ripas brancas
    L, D = p.L, p.D; c = 0xd8cbb6; corpo(p, 0, L, -D, 0, 2.2, c, [], [], [dict(t='r', deitado=1, x=D - 1.75, y=.12, w=.95, h=1.75, pc=0xeceeee, passo=.17)]); p.mat('concreto', 0x6d675f); p.cx(-.06, L + .06, 2.2, 2.27, -D - .06, .06)
    p.mat('reboco', 0xcdbc8f); [p.cx(-.035, 0, y, y + .16, z, z + .16, 0, 'd') for y in (.18, 1.78) for z in (-.62, -2.05)]; [p.cx(x, x + .16, y, y + .16, 0, .035, 0, 't') for y in (.18, 1.78) for x in (.25, L - .4)]
    corpo(p, -.55, 0, -D, -1.95, 2.2, c); p.mat('concreto', 0x6d675f); p.cx(-.61, 0, 2.2, 2.27, -D, -1.9); p.mat('alu', 0xe6e7e6); p.cx(-.36, -.08, .75, 1.85, -1.95, -1.91, .004, 't'); p.mat('borracha', 0x2a2c2d); p.cx(-.3, -.12, 1.25, 1.6, -1.91, -1.85); solido(p, -.55, L, -D, 0, -1, 2.3)
def casabranca(p): # casa térrea comprida de oitão, telha de fibrocimento clara
    L, D = p.L, p.D; f, l = 0xdfe1df, 0xe4dfd1; a = 0x8d9294
    corpo(p, 0, L, -D, 0, 3.2, l, [], [J(k, 1.0, 1.5, 1.2, n=2, cq=a) for k in (3, 8, 14, 20)], [J(k, 1.0, 1.5, 1.2, n=2, cq=a) for k in (3, 9, 15)], [J(3, 1, 1.4, 1.1, n=2, cq=a), J(9, 1, 1.4, 1.1, n=2, cq=a)])
    with p.em(mv(0, 0, .02)): parede(p, 0, L, p.low, 3.2, f, [J(1.9, .85, 2.3, 1.35, n=2, cq=a), P_(5.8, 1.0, 2.2, pc=0x5c4a3e), J(8.4, .85, 2.3, 1.35, n=2, cq=a)])
    duas_aguas(p, 0, L, -D, 0, 3.2, 1.6, .75, 0xc4c1b8, 'fibro', parede_=f, beira=0xe9e7df, bf=1.1); p.mat('liso', 0xd9d6cc); p.tubo([(-.55, 2.75, .4), (-.1, 2.55, .12), (.06, 2.4, .09), (.06, .1, .09)], .045, 8, .1); suporte(p, 4.8, 3.1, .02); medidor(p, 7.3, 1.1, .02, 1); solido(p, 0, L, -D, 0, -1, 3.4)
def cercabranca(p): # mureta clara com grade branca de quadros; porta do canto, dois acessos de carro e árvore redonda podada
    L = p.L; m = 0xc6cfcb; g = 0xeeefec; tapete(p, -2, L, -4.8, -.2, 'grama', 0xffffff, .08)
    for a, b in ((-2.05, 5.6), (9.8, 12.6), (16.4, L)): mureta(p, a, b, .95, m, capa=0xdadeda); grade_(p, a, b, 1.0, 1.9, g, -.07, .12, 'v', 1.9); solido(p, a, b, -.2, 0, -1, 1.9)
    for a, b in ((5.7, 9.7), (12.7, 16.3)): portao_(p, a, b, 1.9, g, 2, -.07, .12); tapete(p, a, b, -4.8, .0, 'concreto', 0xcfcbc0, .07); solido(p, a, b, -.15, 0, -1, 1.8)
    copa(p, 2.1, 2.9, -2.2, 1.25, 0x44572f, 9, 23, 15); [planta(p, 'buxinho', x, -.9, 1.0) for x in (1.2, 2.2, 10.6, 11.6)]; planta(p, 'palm', 18.6, -2.2, .45, 1)
    with p.lado('d', z0=-29): mureta(p, .1, 29, .95, m, capa=0xdadeda); grade_(p, .1, 29, 1.0, 1.9, g, -.07, .12, 'v', 2.4)
    solido(p, L - .2, L, -29, 0, -1, 1.9); tapete(p, L - 4.8, L - .2, -28.5, -4.8, 'grama', 0xffffff, .05, 4); planta(p, 'extremosa', L - 2.4, -11, .8, 1); planta(p, 'ligustro', L - 2.4, -18, .8, 1); planta(p, 'extremosa', L - 2.4, -25, .7, 1)
# ---------- trecho 2, lado sudeste ----------
def muromarrom(p): # muro liso marrom de 2,3 m com capa escura e pilarete no fim
    L = p.L; mureta(p, .25, L, 2.32, 0x83746b, capa=0x4c4540, passo=2.6); p.mat('reboco', 0xb99d80); p.cx(0, .28, -.5, 2.42, -.24, .03, 0, 'b'); solido(p, 0, L, -.2, 0, -1, 2.4)
    with p.lado('d', z0=-39): mureta(p, .1, 6, 1.1, 0x83746b, capa=0x4c4540); grade_(p, 6, 38.6, .25, 1.6, 0xd9dad6, -.07, .13, 'v', 2.5); mureta(p, 6, 38.6, .25, 0xc9c2b4)
    solido(p, L - .2, L, -39, 0, -1, 1.6)
def patiocolegio(p): # atrás do muro: pátio de cimento claro, fila de palmeiras e gramado do lado da Antônio Phillippi
    L = p.L; tapete(p, .3, 12.6, -39, -2.6, 'concreto', 0xb8b1a1, .05, 4); tapete(p, 12.6, L - 4.6, -5.6, -2.6, 'concreto', 0xb8b1a1, .05, 4); tapete(p, .3, L - .2, -2.6, -.2, 'grama', 0xffffff, .05); tapete(p, L - 4.6, L - .2, -39, -2.6, 'grama', 0xffffff, .05, 4)
    for i, x in enumerate((3.6, 6.9, 9.8, 13.2, 16.1, 19.4, 22.6, 25.8)): planta(p, ('palm', 'jeriva', 'palm', 'palm')[i % 4], x, -1.5 - .3 * (i % 3), (.66, .62, .56, .7, .6)[i % 5], 1)
    canteiro(p, L - 3.8, L - 1, -14, -12, 3, 41, 0); planta(p, 'extremosa', L - 2.5, -20, .8, 1); planta(p, 'palm', L - 2.4, -31, .5, 1); planta(p, 'azaleia', L - 2.4, -8, 1.3)
    p.mat('reboco', 0xe6e2d8)
def colegio(p): # prédio térreo alto e comprido: platibanda branca, telhas cinza escondidas, janelas em fita para o jardim
    L, D = p.L, p.D; c = 0xe3dfd5; g = 0x9b9a96; h = 4.3; ja = lambda q, n: [J(k, 1.5, 2.6, 1.3, n=3, cq=0xdfe1df, fino=1) for k in q]
    corpo(p, 0, L, -D, 0, h, c, [J(1.6, 1.2, 3.2, 1.6, n=4, cq=0xdfe1df), P_(8.2, 2.0, 2.5, pc=0xdfe1df), J(13.6, 1.2, 3.2, 1.6, n=4, cq=0xdfe1df)], ja(np.arange(2.2, D - 3, 4.6), 3), ja(np.arange(3, D - 3, 5.4), 3), [J(3, 1.5, 2.6, 1.3, n=3, fino=1)])
    p.mat('reboco', g); p.cx(-.02, L + .02, h - .45, h - .1, -D * .55, .05, 0, 't'); platibanda(p, 0, L, -D, 0, h - .1, .55, c); z = -D * .55
    telha(p, (.3, h, -.4), (L / 2, h, -.4), (L / 2, h + .02, z), (.3, h + .02, z), 0x6a6866, 'fibro'); telha(p, (L / 2, h, -.4), (L - .3, h, -.4), (L - .3, h + .02, z), (L / 2, h + .02, z), 0x706e6b, 'fibro'); telha(p, (.3, h, z), (L - .3, h, z), (L - .3, h + .5, -D + .4), (.3, h + .5, -D + .4), 0xaaa7a0, 'zinco'); p.mat('liso', 0xc9c8c2); [p.cx(x, x + 1.8, h + .02, h + .32, w - .5, w, 0, 'b') for x, w in ((3, -7), (11, -10), (6, -15), (13.5, -5.4))]
    p.mat('reboco', BR); p.cx(6.8, 11.6, 2.85, 3.05, 0, 1.6, .012, 't'); [split(p, x, 3.0, 0) for x in (5.7,)]; solido(p, 0, L, -D, 0, -1, 5)
def sobradobege(p): # sobrado de cumeeira ao longo da rua: oitão para o lado do pátio, beiral bege largo, marquise clara e garagem embaixo
    L, D = p.L, p.D; c = 0xe9e4d8; o = 0xdcc6a0; b = 0xf0ece0; m = 0x5c4a3e; w = 0xe9e9e4
    corpo(p, 0, L, -D, 0, 3.1, c, [J(1.0, .9, 2.0, 1.3, n=2, cq=w), P_(4.0, 1.0, 2.25, pc=m), R_(5.6, 3.3, 2.4, pc=0xeeeeea)], [dict(t='r', x=.8, y=.02, w=3.6, h=2.35, pc=0xeeeeea, passo=.2), J(7, 1, 1.4, 1.1, n=2, cq=w)], [J(3, 1, 1.5, 1.1, n=2, cq=w), J(8, 1, 1.5, 1.1, n=2, cq=w)], [J(3, 1, 1.4, 1.1, n=2, cq=w)])
    with p.em(mv(0, 3.1, 0)):
        corpo(p, 0, L, -D, 0, 3.4, c, [J(1.0, .95, 1.8, 1.25, n=2, cq=w), J(4.2, .15, 2.4, 2.1, n=3, cq=w, ps=0), J(7.4, .95, 1.3, 1.25, n=2, cq=w)], [], [J(3, .95, 1.5, 1.2, n=2, cq=w), J(8, .95, 1.5, 1.2, n=2, cq=w)], [J(2, .95, 1.4, 1.1, n=2, cq=w), J(6, .95, 1.4, 1.1, n=2, cq=w)], y0=0)
    duas_aguas(p, 0, L, -D, 0, 6.5, 2.5, .95, 0x7a6e66, parede_=c, frente=0, beira=0xd6bd97)
    p.mat('reboco', b); p.cx(3.4, L + 2.7, 3.0, 3.22, 0, 1.25, .012, 't'); p.cx(L, L + 2.7, 3.0, 3.22, -6.2, 0, .012, 'e'); p.mat('reboco', o); p.cx(3.4, L + 2.7, 2.9, 3.0, .9, 1.25, 0, ''); grade_(p, 3.5, L - .1, 3.24, 4.1, w, 1.15, .12)
    for x in (3.55, L + 2.5): p.mat('reboco', o); p.cx(x - .16, x + .16, -.6, 2.95, .85, 1.17, 0, 'b'); solido(p, x - .16, x + .16, .85, 1.17, -1, 3)
    p.mat('reboco', o); p.cx(L + 2.34, L + 2.66, -.6, 2.95, -6.1, -5.8, 0, 'b'); arandela(p, 5.3, 2.1); suporte(p, 2.9, 5.6); solido(p, 0, L, -D, 0, -1, 7)
def edicula(p): # puxado de telha nos fundos, com mesa no terraço
    L, D = p.L, p.D; c = 0xe9e4d8; corpo(p, 0, L, -D, 0, 2.7, c, [], [], [], [J(1.2, 1, 1.4, 1.1, n=2), J(4.4, 1, 1.4, 1.1, n=2)]); quatro_aguas(p, 0, L, -D, 0, 2.75, 1.2, .5, 0x7a6e66); solido(p, 0, L, -D, 0, -1, 3)
    p.mat('ladrilho', 0xd8bd92); p.cx(-1, L + .5, -.6, .06, -D - 4.6, -D, 0, 'b'); p.mat('madeira', 0x5c4a3e); p.cx(3.4, 5.2, .74, .8, -D - 2.7, -D - 1.8); p.cx(4.2, 4.4, .06, .74, -D - 2.35, -D - 2.15); [p.cx(x, x + .45, .06, .48, -D - z, -D - z + .45) for x, z in ((2.7, 2.5), (5.5, 2.5), (4.1, 3.5))]
def cercaocre(p): # frente aberta de cimento, depois pilares cor de tijolo claro com grade branca virando a esquina da Reinaldo
    L = p.L; o = 0xc6ab86; g = 0xecece8; tapete(p, 0, L, -1.0, .05, 'concreto', 0xaea799, .05); tapete(p, 8.2, L, -13, -1.0, 'concreto', 0xaea799, .05); tapete(p, .2, 3.4, -31, -.2, 'grama', 0xffffff, .07, 4); tapete(p, 3.4, L, -31, -23, 'grama', 0xffffff, .05, 4)
    def cerca(w, n):
        for i in range(n + 1): x = w * i / n; p.mat('reboco', o); p.cx(x - .17, x + .17, -.5, 1.95, -.34, 0, 0, 'b'); p.mat('concreto', 0xc9b795); p.cx(x - .21, x + .21, 1.95, 2.02, -.38, .04)
        for i in range(n): a, b = w * i / n + .17, w * (i + 1) / n - .17; mureta(p, a, b, .45, o, z=-.09); grade_(p, a, b, .5, 1.75, g, -.17, .12, 'v', 2.4)
    with p.em(mv(.2)): cerca(5.0, 2)
    with p.lado('e', z0=-31): cerca(30.8, 11)
    solido(p, 0, 5.4, -.35, 0, -1, 1.9); solido(p, 0, .35, -31, 0, -1, 1.9); planta(p, 'palm', 1.9, -3.2, .5, 1); planta(p, 'buxinho', 1.8, -8, 1.8); planta(p, 'extremosa', 1.9, -13, .6, 1); planta(p, 'buxinho', 1.8, -18, 1.8); planta(p, 'ligustro', 9, -28, .9, 1); planta(p, 'mata2', 14, -29, .6, 1); canteiro(p, .7, 3, -5.6, -5, 2, 51, 0)
P = R1.poe
P('sobrado cinza', 'e', 7.7, 20.5, 10.0, 15.5, sobradocinza); P('vagas cinza', 'e', 7.7, 20.7, 6.8, 3, vagascinza, cola=1); P('sobrado tres', 'e', 22.2, 36.4, 12.0, 11.5, sobradotres); P('jardim tres', 'e', 22.2, 36.6, 6.8, 5, jardimtres, cola=1)
P('casa barro', 'e', 38, 49.6, 13.0, 15, casabarro); P('jardim barro', 'e', 37.4, 51.2, 6.8, 6, jardimbarro, cola=1); P('terreno', 'e', 51.8, 67, 6.8, 26, terreno, cola=1)
P('praca', 'd', 0, 67, 6.75, 29, praca, cola=1); P('palco', 'd', 40, 65, 10.4, 10, palco); P('parquinho', 'd', 39, 55, 22.6, 12, parquinho, cola=1); P('coreto', 'd', 54.6, 63.4, 21.4, 8.8, coreto)
P = R2.poe
P('casa esquina', 'e', 9.6, 25.4, 13.6, 14, casaesquina); P('jardim esquina', 'e', 7.0, 26.4, 6.7, 7, jardimesquina, cola=1); P('edificio', 'e', 26.9, 38.9, 12.5, 20, edificio); P('patio edificio', 'e', 26.6, 41.4, 6.65, 5, patioedificio, cola=1); P('caixa medidores', 'e', 36.4, 39.5, 8.1, 3.4, caixamedidores)
P('casa branca', 'e', 42.3, 55.3, 11.8, 23, casabranca); P('cerca branca', 'e', 41.6, 61.6, 6.7, 5, cercabranca, cola=1)
P('muro marrom', 'd', 7.0, 41.3, 6.5, 1, muromarrom, cola=1); P('patio colegio', 'd', 7.0, 41.3, 6.5, 30, patiocolegio, cola=1); P('colegio', 'd', 9.6, 28.2, 12.4, 29, colegio)
P('sobrado bege', 'd', 44.2, 53.6, 8.0, 12.4, sobradobege); P('edicula', 'd', 43, 51.5, 21.0, 4, edicula); P('cerca ocre', 'd', 41.4, 57.4, 6.5, 24, cercaocre, cola=1)
OBRAS = R1.obras + R2.obras
