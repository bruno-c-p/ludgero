from bairro import *
from dest6_pecas import *
B = Bairro(__name__, ficha='antonio_warmeling', lim=(468, 622), semente=403)
TIRA, OBRAS = B.faz(); TIRA.append([829.0, -136.0]) # a fábrica fica do outro lado da avenida de duas pistas
OBRAS.append(no_mapa('fabrica', (806.6, -113.8), (848.4, -106.6), 51, fabrica, low=-2)); OBRAS.append(no_mapa('patio da fabrica', B.em(579, 12.8), B.em(622, 12.8), 10.9, patiofab, cola=1)); OBRAS.append(no_chao(no_mapa('patio de terra', B.em(555.5, 13), B.em(578, 13), 32, patioterra, cola=1)))
