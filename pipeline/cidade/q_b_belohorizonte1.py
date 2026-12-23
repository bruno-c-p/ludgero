from bairro import *
B = Bairro(__name__, ficha='belo_horizonte', lim=(0, 146), semente=113, sem=['casa e3', 'frente e2', 'frente e3', 'frente e4'], forca={'e2': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e3': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e4': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
