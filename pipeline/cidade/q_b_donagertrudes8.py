from bairro import *
B = Bairro(__name__, ficha='dona_gertrudes', lim=(936, 1049), semente=239, sem=['frente d12', 'frente d13'], forca={'d12': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd13': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
