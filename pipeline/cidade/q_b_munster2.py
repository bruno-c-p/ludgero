from bairro import *
B = Bairro(__name__, ficha='munster', lim=(159, 235.1), semente=24, sem=['frente d6'], forca={'d6': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
