from district import *
from highlight2_pieces import *
B = District(__name__, ficha='conego_bernardo_fuchter', limits=(0, 170), skip_list=['casa d6', 'frente d5', 'frente d6'], seed=74)
REMOVED, WORKS = B.build()
BL, GR = 0x8e8a84, 0x8b9a5e
def entrada(p):
    L, D = p.L, p.D; m = L / 2; ground_mat(p, 0, L, -D, -2, 'grama', GR, .08, 4); ground_mat(p, 0, L, -2.2, .02, 'ladrilho', BL, .15, 4); [ground_mat(p, *q, -D, -2, 'ladrilho', BL, .13, 4) for q in ((m - 4.2, m - 1.2), (m + 1.2, m + 4.2))]
    p.mat('concreto', 0xb9b5aa); [p.cx(*q, 0, 'b') for q in ((m - 1.2, m - 1.05, -.3, .26, -D + 1, -2.2), (m + 1.05, m + 1.2, -.3, .26, -D + 1, -2.2), (m - 1.2, m + 1.2, -.3, .26, -2.2, -2.05), (m - 1.2, m + 1.2, -.3, .26, -D + .85, -D + 1))]
    ground_mat(p, m - 1.05, m + 1.05, -D + 1, -2.2, 'grama', GR, .2, 4); [plan(p, 'platano', m, z, k, 1) for z, k in ((-5.4, .85), (-13.4, .75))]; [bush(p, m, z, .8, None, i) for i, z in enumerate((-3, -8.4, -10.6))]; [globe(p, x, z) for x, z in ((m - 4.8, -3.2), (m + 4.8, -9.5))]
def jardim(p):
    L = p.L; X = lambda s: 166 - s
    ground_mat(p, 0, L, -1.1, .02, 'ladrilho', BL, .15, 5); ground_mat(p, X(152), X(113), -6.3, -1.1, 'grama', GR, .1, 5); ground_mat(p, X(145.6), X(142.4), -7.8, -1, 'ladrilho', BL, .14, 4); ground_mat(p, 0, X(152), -4.6, -1.1, 'ladrilho', BL, .13, 5); ground_mat(p, X(164), X(154), -4.2, -1.5, 'grama', GR, .19, 4)
    for a, b in ((126.6, 142.2), (145.8, 152)): muro(p, X(b), X(a), .45, 0xdedbd2, z=-1.1)
    p.mat('concreto', 0xb9b5aa); [p.cx(*q, 0, 'b') for q in ((X(164.1), X(153.9), -.3, .24, -1.5, -1.38), (X(164.1), X(153.9), -.3, .24, -4.32, -4.2), (X(164.1), X(164), -.3, .24, -4.2, -1.5), (X(154), X(153.9), -.3, .24, -4.2, -1.5))]
    with p.at(mv(0, 0, -1.1)): slatted(p, X(126.4), X(113))
    plan(p, 'platano', X(159), -2.8, .9, 1); plan(p, 'platano', X(120), -3.4, .7, 1); plan(p, 'platano', X(132.5), -3.6, .6, 1); [bush(p, X(s), z, .8, f, i) for i, (s, z, f) in enumerate(((128, -2, None), (138, -2, 0xc9607c), (140, -2, None), (148, -2, 0xc9607c), (150.5, -2.1, None), (155.5, -2.6, None), (162.5, -3, 0xc9607c)))]; [globe(p, X(s), z) for s, z in ((153, -2.6), (165.2, -2.6))]
def small_square(p):
    X = lambda s: 37 - s; f = lambda s: -min(12.5, max(1., s - 14.6))
    for s in range(18, 36, 3): a, b = s, s + 3; z = f(s + .6); ground_mat(p, X(b), X(a), z, .02, 'ladrilho', BL, .14, 5); z < -3.2 and ground_mat(p, X(min(b, 34.4)), X(a), z + 1.2, -1.3, 'grama', GR, .2, 5)
    p.mat('concreto', 0xb9b5aa); p.cx(X(34.5), X(21), -.3, .25, -1.42, -1.3, 0, 'b')
    plan(p, 'platano', X(24.6), -4.4, .8, 1); plan(p, 'platano', X(31.4), -5.6, .9, 1); globe(p, X(28), -2.2); [bush(p, X(s), z, .8, None, s) for s, z in ((22, -2.6), (28, -7), (33, -9))]
WORKS += [B.put('pracinha', 'd', 18, 37, 0, 2.4, small_square), B.put('entrada da praca', 'd', 95.5, 111.5, 0, 20, entrada), B.put('jardim da igreja', 'd', 113, 166, 0, 8, jardim)]
