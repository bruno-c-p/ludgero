from district import *
from highlight3_pieces import *
B = District(__name__, ficha='turibio_schmidt', limits=(412, 505), seed=604, skip_list=['casa e17', 'frente e17', 'frente d20'], specials={'d20': clinic})
REMOVED, WORKS = B.build()
WORKS.append(on_ground(on_lot(B, 'd20', 'patio clinica', None, yard20, cola=1)))
WORKS.append(B.put('galpao Bruning', 'e', 459.4, 464, 6., 13, shed17, cola=0, low=-1.4)); WORKS.append(on_ground(on_lot(B, 'e17', 'frente Bruning', None, front17, cola=1)))
