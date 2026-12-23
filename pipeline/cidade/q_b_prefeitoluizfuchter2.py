from bairro import *
B = Bairro(__name__, ficha='prefeito_luiz_fuchter', lim=(145, 255), semente=382, sem=['frente e11', 'frente e182'], forca={'e8': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e9': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e182': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e11': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
