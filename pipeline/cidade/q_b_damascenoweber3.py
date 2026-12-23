from bairro import *
B = Bairro(__name__, ficha='damasceno_weber', lim=(211, 316.5), semente=505, sem=['frente d219', 'frente d238'], forca={'d219': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd238': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
