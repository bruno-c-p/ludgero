from bairro import *
B = Bairro(__name__, ficha='joinville', lim=(1327, 1476.9), semente=343, sem=['frente e38', 'frente e39'], forca={'e38': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e39': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
