from district import *
from district_highlights import *
B = District(__name__, ficha='luciano_bianco', limits=(646, 744.7), seed=22, specials={'d33': hall})
REMOVED, WORKS = B.build()
WORKS.append(B.put('patio de brita do salao', 'd', 727, 744, .1, 4, lambda p: ground_mat(p, .2, p.L - .2, -min(4, p.D), 0, 'concreto', 0x7d7a74, .135, 3)))
