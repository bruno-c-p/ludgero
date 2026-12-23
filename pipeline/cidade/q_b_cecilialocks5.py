from bairro import *
B = Bairro(__name__, ficha='cecilia_locks', lim=(578, 741), semente=324, sem=['frente d622', 'frente d670'], forca={'d622': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd670': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
