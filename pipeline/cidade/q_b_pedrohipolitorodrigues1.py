from district import *
from highlight7_pieces import *
B = District(__name__, ficha='pedro_hipolito_rodrigues', limits=(0, 117), seed=406, skip_list=['frente e3'])
REMOVED, WORKS = B.build()
P1, P2, M2, M1 = (1629.8, 174.0), (1626.9, 201.0), (1628.9, 201.0), (1638.8, 174.7)
WORKS.append(polygon_('gramado do Cristo', P1, P2, 6, (P1, P2, M2, M1), lambda p, Q: lawn_(p, Q, [(x, -1.1 - .055 * (22 - x)) for x in np.arange(1.6, 21, 2.7)])))
WORKS.append(B.put('Cristo', 'e', 77.1, 78.7, .6, 1.6, christ, cola=0, low=-2.6))
WORKS.append(on_ground(on_map('muro do parquinho', (1625.797, 218.256), (1625.296, 240.251), 1.2, wall_park, cola=1)))
WORKS.append(on_ground(on_map('parquinho', (1634.6, 222.6), (1634.2, 235.4), 9.5, park, cola=1)))
