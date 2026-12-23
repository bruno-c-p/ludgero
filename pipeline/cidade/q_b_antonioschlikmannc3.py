from bairro import *
B = Bairro(__name__, ficha='antonio_schlikmann_2', lim=(204, 315.6), semente=772, sem=['casa e228', 'frente e228'], forca={'e13': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e228': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e14': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
