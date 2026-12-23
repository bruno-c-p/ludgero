from bairro import *
B = Bairro(__name__, ficha='dona_gertrudes', lim=(1730, 1850), semente=849, sem=['frente e39'], forca={'e38': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e39': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
