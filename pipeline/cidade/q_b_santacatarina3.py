from bairro import *
B = Bairro(__name__, ficha='santa_catarina', lim=(241, 368), semente=845, sem=['casa d10', 'frente e16', 'frente e18', 'frente e313', 'frente e321'], forca={'e16': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e313': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e321': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e18': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
