from bairro import *
B = Bairro(__name__, eixo=[[-3907.9, 3412.3], [-3902.9, 3399.2], [-3897.7, 3379.2], [-3897.6, 3375.9]], lim=(0, 38), semente=190, sem=['casa d2'])
TIRA, OBRAS = B.faz()
