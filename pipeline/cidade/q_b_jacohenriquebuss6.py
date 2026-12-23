from bairro import *
B = Bairro(__name__, ficha='jaco_henrique_buss', lim=(693, 838), semente=878, sem=['frente d786', 'frente d806', 'frente e739'], forca={'e739': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd786': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd806': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
