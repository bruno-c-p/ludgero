from bairro import *
B = Bairro(__name__, ficha='bernardo_gesing', lim=(0, 140), semente=160, sem=['casa e4', 'frente d4', 'frente d92'], forca={'d92': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd4': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
