from bairro import *
B = Bairro(__name__, ficha='irineu_bornhausen', lim=(241, 376.5), semente=2529, sem=['casa d16', 'casa d17', 'casa d171', 'casa d292', 'frente d16', 'frente d292'], forca={'d292': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd16': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
