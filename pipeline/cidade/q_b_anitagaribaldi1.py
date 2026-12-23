from bairro import *
B = Bairro(__name__, ficha='anita_garibaldi', lim=(0, 163), semente=556, sem=['casa e6', 'frente e7', 'frente e8', 'frente e9'], forca={'e7': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e8': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e9': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
