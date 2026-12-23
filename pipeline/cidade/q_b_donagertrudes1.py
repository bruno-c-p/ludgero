from bairro import *
B = Bairro(__name__, ficha='dona_gertrudes', lim=(0, 141), semente=387, sem=['casa d1', 'casa e1', 'frente d1', 'frente d60'], forca={'d1': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd60': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
