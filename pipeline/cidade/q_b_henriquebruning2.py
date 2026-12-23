from bairro import *
from dest6_pecas import *
B = Bairro(__name__, ficha='henrique_bruning', lim=(146, 288), semente=383, sem=['casa d11', 'frente d11'])
TIRA, OBRAS = B.faz(); TIRA.append([-651.6, 268.5])
OBRAS.append(no_mapa('posto', (-620.3, 259.3), (-655.4, 258.9), 19.6, posto108, low=-1.6)); OBRAS.append(no_chao(no_mapa('patio do posto', (-619.4, 247.9), (-656.2, 247.4), 31.8, patio108, cola=1))) # o mesmo posto da ficha da João Wessler (e1)
