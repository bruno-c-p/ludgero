from bairro import *
B = Bairro(__name__, ficha='jose_jorge', lim=(0, 146.2), semente=755, sem=['frente e104', 'frente e2'], forca={'e2': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e104': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
