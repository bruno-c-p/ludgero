from bairro import *
B = Bairro(__name__, ficha='egidio_jose_bianchini', lim=(0, 103), semente=772, forca={'d2': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e2': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
