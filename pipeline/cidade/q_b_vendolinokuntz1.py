from district import *
from highlight7_pieces import *
B = District(__name__, ficha='vendolino_kuntz', limits=(0, 102.8), seed=2276, skip_list=['casa d1', 'casa d5', 'casa e2', 'frente e1', 'frente e2', 'casa e55', 'frente e55'])
REMOVED, WORKS = B.build()
V1, V2, M2, M1 = (1630.4, 200.6), (1645.8, 168.7), (1641.1, 168.5), (1629.2, 200.3)
WORKS.append(polygon_('patio das cicas', V1, V2, 14, (V1, V2, M2, M1), lambda p, Q: (yard_cica(p, Q, [(x, -.9) for x in np.arange(3.5, 34, 2.9)] + [(x, -3.) for x in np.arange(24.6, 34, 2.9)]), trees(p, [('jeriva', 24, -5.2, .9), ('jeriva', 31.5, -6.2, 1.)]))))
WORKS.append(on_ground(B.put('adro da capela', 'e', 45.4, 63.6, .1, 15, churchyard)))
WORKS.append(B.put('capela', 'e', 49.6, 58.8, 2.2, 7.6, chapel, cola=0, low=-9.5))
