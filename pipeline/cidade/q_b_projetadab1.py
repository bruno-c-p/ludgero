from bairro import *
B = Bairro(__name__, ficha='projetada_b', lim=(0, 138.4), semente=813, sem=['frente d112', 'frente e71'], forca={'e71': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd112': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
