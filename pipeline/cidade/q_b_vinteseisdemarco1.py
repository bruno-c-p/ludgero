from bairro import *
from dest6_pecas import *
B = Bairro(__name__, ficha='vinte_seis_de_marco', lim=(0, 75.8), semente=791, sem=['frente d1'])
TIRA, OBRAS = B.faz()
OBRAS.append(no_chao(B.poe('muro do campo', 'd', 3.5, 64, .4, 10, murocampo26)))
