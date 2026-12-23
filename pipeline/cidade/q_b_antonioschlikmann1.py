from bairro import *
B = Bairro(__name__, ficha='antonio_schlikmann', lim=(0, 69), semente=362, sem=['frente d2'], forca={'d2': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
