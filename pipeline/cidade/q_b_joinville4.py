from bairro import *
B = Bairro(__name__, ficha='joinville', lim=(428, 597), semente=834, forca={'d20': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
