from bairro import *
B = Bairro(__name__, ficha='hartelau_schilickmann', lim=(317, 485), semente=449, sem=['frente d401'], forca={'d401': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
