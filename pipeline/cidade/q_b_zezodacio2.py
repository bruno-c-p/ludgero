from bairro import *
B = Bairro(__name__, ficha='zezo_dacio', lim=(95, 221), semente=221, forca={'e3': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
