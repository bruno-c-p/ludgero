from bairro import *
B = Bairro(__name__, ficha='antonio_warmeling', lim=(792, 943.5), semente=583, sem=['frente d833', 'frente d907'], forca={'d833': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd907': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
