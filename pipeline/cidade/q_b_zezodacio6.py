from bairro import *
from dest8_pecas import *
B = Bairro(__name__, ficha='zezo_dacio', lim=(583, 712), semente=630, especiais={'d18': oficina8, 'd20': salao8})
TIRA, OBRAS = B.faz()
OBRAS.append(B.poe('bandeira', 'd', 592.6, 593.6, .9, 1, bandeira_star))
