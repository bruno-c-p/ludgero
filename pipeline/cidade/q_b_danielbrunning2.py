from bairro import *
B = Bairro(__name__, ficha='daniel_brunning', lim=(145, 251), semente=669, sem=['casa d10', 'frente d8'], forca={'d8': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
