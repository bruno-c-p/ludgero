from bairro import *
B = Bairro(__name__, ficha='jaco_becker', lim=(156, 319), semente=574, sem=['casa d13', 'frente e17'], forca={'e17': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
