from bairro import *
B = Bairro(__name__, ficha='zezo_dacio', lim=(221, 346), semente=327, sem=['casa d343', 'frente d343'], forca={'e5': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd343': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
