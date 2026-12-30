from district import *
from highlight3_pieces import *
B = District(__name__, ficha='dona_gertrudes', limits=(1560, 1730), seed=512, skip_list=['casa e35', 'frente e36'])
REMOVED, WORKS = B.build(); REMOVED.append([round(v, 1) for v in world_().b[4279][3]])
WORKS.append(on_ground(on_lot(B, 'e36', 'frente estacionamento', None, front_covered, cola=1)))
WORKS.append(on_lot(B, 'e36', 'estacionamento coberto', 5.6, covered, 4.2, cola=0, low=-2.2))
WORKS.append(on_map('predio de vidro', (1642.8, 471.5), (1670.1, 489.0), 12, glass_blue, cola=0, low=-2.6))
