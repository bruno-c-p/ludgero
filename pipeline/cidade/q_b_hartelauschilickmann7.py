from bairro import *
B = Bairro(__name__, ficha='hartelau_schilickmann', lim=(860, 973), semente=314, sem=['frente e894', 'frente e938'], forca={'e894': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e938': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
