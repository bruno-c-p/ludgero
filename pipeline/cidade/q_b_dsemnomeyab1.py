from bairro import *
B = Bairro(__name__, eixo=[[-577.7, 1455.9], [-602.7, 1440.2]], lim=(0, 29.5), semente=39, sem=['casa e27'])
TIRA, OBRAS = B.faz()
