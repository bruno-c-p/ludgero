from bairro import *
from dest8_pecas import *
B = Bairro(__name__, ficha='damasceno_weber', lim=(0, 110), semente=3457, especiais={'e1': ginasio8})
TIRA, OBRAS = B.faz()
