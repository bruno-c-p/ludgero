from bairro import *
from dest7_pecas import *
B = Bairro(__name__, ficha='pedro_hipolito_rodrigues', lim=(117, 240.2), semente=280, sem=['casa e5', 'frente e5'])
TIRA, OBRAS = B.faz(); TIRA += [[round(v, 1) for v in mundo().b[i][3]] for i in (4252, 4253)] # o corpo de trás da escola, refeito aqui
OBRAS.append(no_mapa('bloco da escola', (1637.84, 247.79), (1673.6, 253.84), 9, bloco5, low=-2.6))
OBRAS.append(no_mapa('fundos da escola', (1672.2, 227.1), (1660.2, 225.0), 15, fundos, low=-2.2))
OBRAS.append(no_mapa('entrada da escola', (1631.4, 238.3), (1631.9, 246.9), 5.8, entrada, low=-3.6))
M = [(1625.29, 240.3), (1625.6, 247.0), (1627.2, 253.0), (1631.1, 256.9), (1637.1, 259.2), (1670.7, 267.8)]
OBRAS.append(no_chao(no_mapa('muro da entrada', M[0], M[1], 2.4, muroentrada, cola=1))); OBRAS.append(no_mapa('mastros', (1627.4, 248.4), (1629.9, 253.6), .4, mastros, low=-1.5))
for i in range(1, 5): OBRAS.append(no_chao(no_mapa(f'muro da escola {i}', M[i], M[i + 1], 1, muroliso, cola=1)))
OBRAS.append(no_chao(no_mapa('brinquedos', (1653.0, 260.6), (1668.6, 264.4), 3.8, brinq, cola=1)))
