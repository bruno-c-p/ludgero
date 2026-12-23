from bairro import *
from dest8_pecas import *
B = Bairro(__name__, ficha='simao_weber', lim=(0, 110), semente=840, sem=['casa d6', 'frente d6'])
TIRA, OBRAS = B.faz()
# d6 é a ponta das geminadas da João Lucas Weber (d11 daquela ficha)
OBRAS += [no_mapa('geminadas', (-441., 1562.75), (-422.4, 1562.4), 9.8, geminadas8, low=-.9), no_chao(no_mapa('geminadas pátio', (-441.7, 1566.75), (-420.1, 1566.35), 22, lambda p: patio_gem8(p, .7, 18.6), 1))]
