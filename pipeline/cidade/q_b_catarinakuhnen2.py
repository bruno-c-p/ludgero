from bairro import *
B = Bairro(__name__, ficha='catarina_kuhnen', lim=(112, 214), semente=323, sem=['frente e138', 'frente e181', 'frente e208', 'frente e4', 'frente e5'], forca={'e4': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e138': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e5': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e181': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e208': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
