from bairro import *
B = Bairro(__name__, ficha='marileia_weber', lim=(0, 111), semente=362, sem=['frente e2', 'frente e72'], forca={'e2': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e72': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
