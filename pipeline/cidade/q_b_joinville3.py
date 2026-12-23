from bairro import *
B = Bairro(__name__, ficha='joinville', lim=(283, 428), semente=619, sem=['frente d13', 'frente d416'], forca={'d13': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd416': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
