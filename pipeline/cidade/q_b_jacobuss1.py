from district import *
from highlight5_pieces import *
def yard(p):
    L, D = p.L, p.D; ground_mat(p, 0, L, -D, 0, 'concreto', 0x86857f, .1, 5)
    for z0, z1 in ((-9.6, -4.8), (-26.5, -21.7)):
        x = np.linspace(1.2, 19.2, 8); [ground_(p, [(a - .06, z0), (a - .06, z1), (a + .06, z1), (a + .06, z0)], 'liso', 0xdedcd4, .13, 9) for a in x]
    x, z = 3., -1.6; p.mat('liso', 0xb8bcbd); [p.cx(x + a - .07, x + a + .07, -.5, 5.2, z - .07, z + .07, 0, 'bc') for a in (-.7, .7)]; p.mat('liso', 0xb52e2a); p.cx(x - 1.5, x + 1.5, 5.2, 7.1, z - .2, z + .2)
    for r in (0, math.pi):
        with p.at(mv(x, 0, z, r)): nome(p, 'BECKER', 0, 5.8, .62, .21, 0xf0eee6, 2.5)
    solid(p, x - .8, x + .8, z - .12, z + .12, -1, 7)
B = District(__name__, ficha='jaco_buss', limits=(0, 140), seed=688)
REMOVED, WORKS = B.build()
WORKS.append(on_map('estacionamento Becker', (542.8, -322.), (573.6, -324.4), 28, yard, 1))
