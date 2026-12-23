from bairro import *
B = Bairro(__name__, ficha='jose_joao_camilo', lim=(106, 211.2), semente=422, sem=['frente e118', 'frente e6', 'frente e7', 'frente e8', 'frente e9'], forca={'e118': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e6': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e7': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e8': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e9': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
