from bairro import *
B = Bairro(__name__, ficha='dom_pedro_i', lim=(154, 307.5), semente=828, sem=['casa d270', 'frente d171'], forca={'d171': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
