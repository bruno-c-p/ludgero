from bairro import *
B = Bairro(__name__, ficha='egidio_jose_bianchini', lim=(103, 255), semente=738, sem=['frente e3'], forca={'e2': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e3': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
