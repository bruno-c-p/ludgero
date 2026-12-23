from bairro import *
B = Bairro(__name__, ficha='andreia_weber', lim=(203, 315), semente=484, sem=['casa d10', 'frente d10', 'frente d11', 'frente d9'], forca={'d9': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd10': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd11': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd11b': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
