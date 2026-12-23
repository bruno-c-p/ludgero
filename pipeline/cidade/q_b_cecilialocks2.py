from bairro import *
B = Bairro(__name__, ficha='cecilia_locks', lim=(150, 320), semente=1569, forca={'d8': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd9': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
