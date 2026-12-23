from bairro import *
B = Bairro(__name__, ficha='bernardo_gesing', lim=(288, 428), semente=600, sem=['frente e9'], forca={'e9': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
