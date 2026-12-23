from bairro import *
B = Bairro(__name__, eixo=[[878.4, -122.2], [888.5, -176.1]], lim=(0, 54.8), sem=['casa e44'], semente=692)
TIRA, OBRAS = B.faz()
