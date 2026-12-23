from bairro import *
B = Bairro(__name__, ficha='marileia_weber', lim=(111, 215), semente=204, sem=['frente e176', 'frente e189', 'frente e206', 'frente e5', 'frente e5b'], forca={'e5': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e5b': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e176': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e189': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e206': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
