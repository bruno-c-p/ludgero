from bairro import *
B = Bairro(__name__, ficha='gercino_de_oliveira', lim=(0, 116), semente=521, forca={'e4': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
