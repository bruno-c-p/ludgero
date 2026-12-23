from bairro import *
B = Bairro(__name__, ficha='bernardo_gesing', lim=(140, 288), semente=158, sem=['frente d187', 'frente e281', 'frente e8'], forca={'d187': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e7': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e8': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e281': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
