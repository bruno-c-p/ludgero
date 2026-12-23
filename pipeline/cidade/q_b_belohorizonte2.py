from bairro import *
B = Bairro(__name__, ficha='belo_horizonte', lim=(146, 245), semente=163, sem=['frente e7', 'frente e8'], forca={'e7': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e8': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
