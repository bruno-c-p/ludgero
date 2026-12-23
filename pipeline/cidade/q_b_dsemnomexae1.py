from bairro import *
B = Bairro(__name__, eixo=[[223.1, 501.9], [169.4, 442.4]], lim=(0, 80.1), sem=['casa e15'], semente=685)
TIRA, OBRAS = B.faz()
