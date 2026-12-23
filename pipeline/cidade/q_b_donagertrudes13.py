from bairro import *
from dest3_pecas import *
B = Bairro(__name__, ficha='dona_gertrudes', lim=(1560, 1730), semente=512, sem=['casa e35', 'frente e36'])
TIRA, OBRAS = B.faz(); TIRA.append([round(v, 1) for v in mundo().b[4279][3]]) # o prédio do fundo, refeito de vidro
OBRAS.append(no_chao(no_lote(B, 'e36', 'frente estacionamento', None, frente_coberto, cola=1)))
OBRAS.append(no_lote(B, 'e36', 'estacionamento coberto', 5.6, coberto, 4.2, cola=0, low=-2.2))
OBRAS.append(no_mapa('predio de vidro', (1642.8, 471.5), (1670.1, 489.0), 12, vidroazul, cola=0, low=-2.6))
