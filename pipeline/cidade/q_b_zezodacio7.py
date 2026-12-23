from bairro import *
B = Bairro(__name__, ficha='zezo_dacio', lim=(712, 825), semente=296, sem=['frente d24'], forca={'d24': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
