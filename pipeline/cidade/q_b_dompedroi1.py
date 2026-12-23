from bairro import *
B = Bairro(__name__, ficha='dom_pedro_i', lim=(0, 154), semente=306, sem=['frente e73'], forca={'e73': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
