from bairro import *
from bairro_destaque import *
B = Bairro(__name__, ficha='luciano_bianco', lim=(646, 744.7), semente=22, especiais={'d33': salao})
TIRA, OBRAS = B.faz()
OBRAS.append(B.poe('patio de brita do salao', 'd', 727, 744, .1, 4, lambda p: tapete(p, .2, p.L - .2, -min(4, p.D), 0, 'concreto', 0x7d7a74, .135, 3)))
