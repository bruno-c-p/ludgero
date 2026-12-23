from bairro import *
B = Bairro(__name__, ficha='teodoro_locks', lim=(93, 186.9), semente=57, sem=['frente d10', 'frente d133', 'frente d9'], forca={'d9': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd133': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd10': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
