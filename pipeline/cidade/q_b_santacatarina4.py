from bairro import *
B = Bairro(__name__, ficha='santa_catarina', lim=(368, 462.4), semente=220, sem=['frente d17', 'frente e21', 'frente e22'], forca={'e21': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e22': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd17': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
