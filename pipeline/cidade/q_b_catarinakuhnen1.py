from bairro import *
B = Bairro(__name__, ficha='catarina_kuhnen', lim=(0, 112), semente=881, sem=['casa e2', 'frente e2', 'frente e3'], forca={'e2': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e3': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
