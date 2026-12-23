from bairro import *
from dest2_pecas import *
# A igreja, a torre, o adro, o parquinho e a escola são da quadra joseeing: aqui só a beira da Cônego Fuchter. d5 e d6 da ficha viram a entrada e o jardim à mão.
B = Bairro(__name__, ficha='conego_bernardo_fuchter', lim=(0, 170), sem=['casa d6', 'frente d5', 'frente d6'], semente=74)
TIRA, OBRAS = B.faz()
BL, GR = 0x8e8a84, 0x8b9a5e
def entrada(p): # d5: passeio de bloquete com canteiro de plátanos no meio, da rua até a praça; x = 111,5 - s
    L, D = p.L, p.D; m = L / 2; tapete(p, 0, L, -D, -2, 'grama', GR, .08, 4); tapete(p, 0, L, -2.2, .02, 'ladrilho', BL, .15, 4); [tapete(p, *q, -D, -2, 'ladrilho', BL, .13, 4) for q in ((m - 4.2, m - 1.2), (m + 1.2, m + 4.2))]
    p.mat('concreto', 0xb9b5aa); [p.cx(*q, 0, 'b') for q in ((m - 1.2, m - 1.05, -.3, .26, -D + 1, -2.2), (m + 1.05, m + 1.2, -.3, .26, -D + 1, -2.2), (m - 1.2, m + 1.2, -.3, .26, -2.2, -2.05), (m - 1.2, m + 1.2, -.3, .26, -D + .85, -D + 1))]
    tapete(p, m - 1.05, m + 1.05, -D + 1, -2.2, 'grama', GR, .2, 4); [planta(p, 'platano', m, z, k, 1) for z, k in ((-5.4, .85), (-13.4, .75))]; [moita(p, m, z, .8, None, i) for i, z in enumerate((-3, -8.4, -10.6))]; [globo(p, x, z) for x, z in ((m - 4.8, -3.2), (m + 4.8, -9.5))]
def jardim(p): # d6 a d8: gramado de mureta baixa, passeio de bloquete até a igreja, ripas brancas do anexo e o canteiro da esquina; x = 166 - s
    L = p.L; X = lambda s: 166 - s
    tapete(p, 0, L, -1.1, .02, 'ladrilho', BL, .15, 5); tapete(p, X(152), X(113), -6.3, -1.1, 'grama', GR, .1, 5); tapete(p, X(145.6), X(142.4), -7.8, -1, 'ladrilho', BL, .14, 4); tapete(p, 0, X(152), -4.6, -1.1, 'ladrilho', BL, .13, 5); tapete(p, X(164), X(154), -4.2, -1.5, 'grama', GR, .19, 4)
    for a, b in ((126.6, 142.2), (145.8, 152)): muro(p, X(b), X(a), .45, 0xdedbd2, z=-1.1)
    p.mat('concreto', 0xb9b5aa); [p.cx(*q, 0, 'b') for q in ((X(164.1), X(153.9), -.3, .24, -1.5, -1.38), (X(164.1), X(153.9), -.3, .24, -4.32, -4.2), (X(164.1), X(164), -.3, .24, -4.2, -1.5), (X(154), X(153.9), -.3, .24, -4.2, -1.5))]
    with p.em(mv(0, 0, -1.1)): ripado(p, X(126.4), X(113))
    planta(p, 'platano', X(159), -2.8, .9, 1); planta(p, 'platano', X(120), -3.4, .7, 1); planta(p, 'platano', X(132.5), -3.6, .6, 1); [moita(p, X(s), z, .8, f, i) for i, (s, z, f) in enumerate(((128, -2, None), (138, -2, 0xc9607c), (140, -2, None), (148, -2, 0xc9607c), (150.5, -2.1, None), (155.5, -2.6, None), (162.5, -3, 0xc9607c)))]; [globo(p, X(s), z) for s, z in ((153, -2.6), (165.2, -2.6))]
def pracinha(p): # d2: a ponta entre a Cônego Fuchter e a Luciano Bianco, em frente à escola: bloquete, grama e dois plátanos; x = 37 - s
    X = lambda s: 37 - s; f = lambda s: -min(12.5, max(1., s - 14.6))
    for s in range(18, 36, 3): a, b = s, s + 3; z = f(s + .6); tapete(p, X(b), X(a), z, .02, 'ladrilho', BL, .14, 5); z < -3.2 and tapete(p, X(min(b, 34.4)), X(a), z + 1.2, -1.3, 'grama', GR, .2, 5)
    p.mat('concreto', 0xb9b5aa); p.cx(X(34.5), X(21), -.3, .25, -1.42, -1.3, 0, 'b')
    planta(p, 'platano', X(24.6), -4.4, .8, 1); planta(p, 'platano', X(31.4), -5.6, .9, 1); globo(p, X(28), -2.2); [moita(p, X(s), z, .8, None, s) for s, z in ((22, -2.6), (28, -7), (33, -9))]
OBRAS += [B.poe('pracinha', 'd', 18, 37, 0, 2.4, pracinha), B.poe('entrada da praca', 'd', 95.5, 111.5, 0, 20, entrada), B.poe('jardim da igreja', 'd', 113, 166, 0, 8, jardim)]
