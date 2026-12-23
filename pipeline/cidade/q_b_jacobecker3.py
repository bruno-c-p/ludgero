from bairro import *
B = Bairro(__name__, ficha='jaco_becker', lim=(319, 453.7), semente=644, sem=['casa e20', 'frente e355', 'frente e388'], forca={'e355': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e388': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
