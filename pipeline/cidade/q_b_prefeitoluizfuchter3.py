from bairro import *
B = Bairro(__name__, ficha='prefeito_luiz_fuchter', lim=(255, 403), semente=524, sem=['frente d19', 'frente d20', 'frente d21', 'frente d377'], forca={'d19': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd20': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd377': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd21': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
