from district import *
from highlight2_pieces import *
def yard(p):
    L, D = p.L, p.D; ground_mat(p, .3, L, -D, .02, 'concreto', 0x99958c, .13, 5); g = .5; a, b = 4.6, 9.
    def fence(x0, x1): muro(p, x0, x1, g, 0x8f8679, 'pedra', e=.2, sol=0); railing2(p, x0, x1, g, 2.2, 0x8d9294, 't', -.09, 2.5, dd=1); solid(p, x0, x1, -.2, 0, -.5, 2.2)
    fence(.3, a); fence(b, L); gate2(p, a, b, 2.1, 0x8d9294, 'x', -.1, 2, 0, 1)
    with p.at(mv(.3, 0, -D + .5, -math.pi / 2)): fence(0, D - .5)
    plan(p, 'mata2', 3., -8.5, 1.35, 1); [grass(p, x, z, .9, i) for i, (x, z) in enumerate(((1.2, -4), (1.4, -12), (11, -1.2), (10, -14), (6, -16)))]
B = District(__name__, ficha='princesa_isabel', limits=(0, 118), seed=3597, skip_list=['frente d7'], overrides={'d7': dict(tipo='vazio')})
REMOVED, WORKS = B.build()
WORKS.append(B.put('patio de brita', 'd', 96, 109, 0, 20, yard))
