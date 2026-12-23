from bairro import *
B = Bairro(__name__, ficha='teodoro_locks', lim=(0, 93), semente=183, sem=['frente d3', 'frente d4', 'frente d5'], forca={'d3': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd4': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd5': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
