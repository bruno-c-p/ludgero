from bairro import *
B = Bairro(__name__, eixo=[[-514.3, 1416.6], [-518.8, 1420.6], [-546.6, 1450.8], [-549.8, 1454.8]], lim=(0, 47.1), semente=441)
TIRA, OBRAS = B.faz()
