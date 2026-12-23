from bairro import *
B = Bairro(__name__, eixo=[[-110.5, -192.6], [-95.4, -178.8], [-81.6, -166.1]], lim=(0, 39.2), semente=762)
TIRA, OBRAS = B.faz()
