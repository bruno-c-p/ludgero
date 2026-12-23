from bairro import *
B = Bairro(__name__, eixo=[[-250.7, 1785.3], [-218.3, 1784.7], [-197.6, 1784.2]], lim=(0, 53.1), semente=293)
TIRA, OBRAS = B.faz()
