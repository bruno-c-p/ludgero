from bairro import *
from dest2_pecas import *
def patio(p): # d7: brita, alambrado sobre base de pedra na frente e na esquina, árvore alta; o galpão branco do fundo é o d6. x = 109 - s
    L, D = p.L, p.D; tapete(p, .3, L, -D, .02, 'concreto', 0x99958c, .13, 5); g = .5; a, b = 4.6, 9.
    def cerca(x0, x1): muro(p, x0, x1, g, 0x8f8679, 'pedra', e=.2, sol=0); grade2(p, x0, x1, g, 2.2, 0x8d9294, 't', -.09, 2.5, dd=1); solido(p, x0, x1, -.2, 0, -.5, 2.2)
    cerca(.3, a); cerca(b, L); portao2(p, a, b, 2.1, 0x8d9294, 'x', -.1, 2, 0, 1)
    with p.em(mv(.3, 0, -D + .5, -math.pi / 2)): cerca(0, D - .5)
    planta(p, 'mata2', 3., -8.5, 1.35, 1); [capim(p, x, z, .9, i) for i, (x, z) in enumerate(((1.2, -4), (1.4, -12), (11, -1.2), (10, -14), (6, -16)))]
B = Bairro(__name__, ficha='princesa_isabel', lim=(0, 118), semente=3597, sem=['frente d7'], forca={'d7': dict(tipo='vazio')})
TIRA, OBRAS = B.faz()
OBRAS.append(B.poe('patio de brita', 'd', 96, 109, 0, 20, patio))
