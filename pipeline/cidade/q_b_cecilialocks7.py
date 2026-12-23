from bairro import *
B = Bairro(__name__, ficha='cecilia_locks', lim=(905, 1068), semente=620, sem=['frente e1020'], forca={'e1020': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
