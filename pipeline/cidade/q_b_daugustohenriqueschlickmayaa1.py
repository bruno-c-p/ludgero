from bairro import *
B = Bairro(__name__, eixo=[[2414.7, -1664.0], [2235.4, -1688.0]], lim=(0, 91), semente=705, sem=['casa e28'])
TIRA, OBRAS = B.faz()
