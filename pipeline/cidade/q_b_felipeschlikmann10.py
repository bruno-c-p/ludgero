from bairro import *
B = Bairro(__name__, ficha='felipe_schlikmann', lim=(1157, 1268), semente=289, sem=['frente d1201', 'frente d47'], forca={'d47': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd1201': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
