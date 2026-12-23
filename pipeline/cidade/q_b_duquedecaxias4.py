from bairro import *
B = Bairro(__name__, ficha='duque_de_caxias', lim=(324, 456), semente=641, sem=['frente d21', 'frente d22'], forca={'d21': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd22': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
