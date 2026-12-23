from bairro import *
B = Bairro(__name__, eixo=[[2999.6, -1662.2], [2994.9, -1607.9]], lim=(0, 54.5), semente=522)
TIRA, OBRAS = B.faz()
