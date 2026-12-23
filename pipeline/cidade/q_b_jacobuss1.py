from bairro import *
from dest5_pecas import *
def patio(p): # e5: estacionamento do mercado, do outro lado da SC-108; a rua de serviço que o jogo tem ali passa pelo meio
    L, D = p.L, p.D; tapete(p, 0, L, -D, 0, 'concreto', 0x86857f, .1, 5)
    for z0, z1 in ((-9.6, -4.8), (-26.5, -21.7)):
        x = np.linspace(1.2, 19.2, 8); [chao_(p, [(a - .06, z0), (a - .06, z1), (a + .06, z1), (a + .06, z0)], 'liso', 0xdedcd4, .13, 9) for a in x]; [carro(p, x[i] + 1.3, (z0 + z1) / 2, 1.57 if i % 2 else -1.57, c) for i, c in (((1, 0xb9bcbd), (3, 0xe0e0dc), (4, 0x8c2f2b)) if z0 > -12 else ((0, 0x3a3f46), (2, 0xe0e0dc), (5, 0x5b6f86)))]
    x, z = 3., -1.6; p.mat('liso', 0xb8bcbd); [p.cx(x + a - .07, x + a + .07, -.5, 5.2, z - .07, z + .07, 0, 'bc') for a in (-.7, .7)]; p.mat('liso', 0xb52e2a); p.cx(x - 1.5, x + 1.5, 5.2, 7.1, z - .2, z + .2) # totem
    for r in (0, math.pi):
        with p.em(mv(x, 0, z, r)): nome(p, 'BECKER', 0, 5.8, .62, .21, 0xf0eee6, 2.5)
    solido(p, x - .8, x + .8, z - .12, z + .12, -1, 7)
B = Bairro(__name__, ficha='jaco_buss', lim=(0, 140), semente=688)
TIRA, OBRAS = B.faz()
OBRAS.append(no_mapa('estacionamento Becker', (542.8, -322.), (573.6, -324.4), 28, patio, 1))
