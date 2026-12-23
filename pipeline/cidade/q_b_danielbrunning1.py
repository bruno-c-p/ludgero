from bairro import *
B = Bairro(__name__, ficha='daniel_brunning', lim=(0, 145), semente=155, sem=['casa e5', 'frente d6', 'frente d7'], forca={'d6': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd7': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
