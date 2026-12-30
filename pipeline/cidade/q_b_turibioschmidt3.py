from district import *
from highlight3_pieces import *
B = District(__name__, ficha='turibio_schmidt', limits=(276, 412), seed=273, skip_list=['casa d17', 'frente d17', 'frente e15'])
REMOVED, WORKS = B.build(); REMOVED.append([round(v, 1) for v in world_().b[6585][3]])
WORKS.append(on_ground(on_lot(B, 'd17', 'frente creche', None, front_daycare, cola=1)))
WORKS.append(B.put('creche', 'd', 388, 404.6, 8.4, 30, daycare, cola=0, low=-1.6))
WORKS.append(on_ground(on_lot(B, 'e15', 'subestacao', None, substation15, cola=1)))
WORKS.append(B.put('casinha subestacao', 'e', 382.2, 385.2, 3.2, 4.6, small_house15, cola=0))
