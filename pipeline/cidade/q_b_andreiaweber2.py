from bairro import *
B = Bairro(__name__, ficha='andreia_weber', lim=(115, 203), semente=182, sem=['frente d4', 'frente d5', 'frente d6', 'frente d7'], forca={'d4': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd5': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd6': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd7': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
