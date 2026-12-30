from district import *
from district_highlights import *
B = District(__name__, ficha='luciano_bianco', limits=(218, 342), skip_list=['casa d13', 'casa e8', 'frente e8'], seed=687)
REMOVED, WORKS = B.build()
WORKS.append(B.put('posto', 'e', 246, 271, 4.6, 17.6, gas_station, cola=0, low=-2.2))
WORKS.append(B.put('patio do posto', 'e', 253.2, 272.9, 0, 22, lambda p: (ground_mat(p, 0, p.L, -p.D, .02, 'ladrilho', 0x8c8880, .1, 4), [plan(p, 'buxinho', x, -20.6, .9) for x in (17.6, 18.9)])))
WORKS.append(on_map('anexo do posto', (-306.16, 266.40), (-312.03, 260.95), .3, wall_tile, cola=0, low=-1.4))
