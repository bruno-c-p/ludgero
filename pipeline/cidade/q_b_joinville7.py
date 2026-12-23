from bairro import *
B = Bairro(__name__, ficha='joinville', lim=(863, 1030), semente=40, forca={'e29': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e31': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
