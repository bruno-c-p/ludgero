from bairro import *
B = Bairro(__name__, eixo=[[3229.9, -687.6], [3227.9, -687.7], [3157.3, -697.4], [3139.4, -698.3]], lim=(0, 91.2), semente=312)
TIRA, OBRAS = B.faz()
