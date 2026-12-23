from bairro import *
B = Bairro(__name__, eixo=[[133.9, 568.8], [132.6, 570.6], [99.1, 625.6]], lim=(0, 66.6), semente=422)
TIRA, OBRAS = B.faz()
