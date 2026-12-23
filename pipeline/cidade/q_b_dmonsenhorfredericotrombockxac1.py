from bairro import *
B = Bairro(__name__, eixo=[[425.8, 137.4], [416.2, 135.3], [368.5, 124.2]], lim=(0, 58.8), semente=80)
TIRA, OBRAS = B.faz()
