from bairro import *
B = Bairro(__name__, ficha='belo_horizonte', lim=(245, 363), semente=329, sem=['frente e275', 'frente e9'], forca={'e9': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e275': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
