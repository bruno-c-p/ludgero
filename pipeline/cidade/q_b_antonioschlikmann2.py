from bairro import *
B = Bairro(__name__, ficha='antonio_schlikmann', lim=(69, 187.5), semente=128, sem=['frente d5', 'frente d5b'], forca={'d5': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd5b': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
