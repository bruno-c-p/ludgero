from district import *
from highlight7_pieces import *
B = District(__name__, ficha='jose_joao_camilo', limits=(0, 106), seed=824, skip_list=['casa e46', 'frente d1', 'casa d2', 'frente d2'], specials={'d5': bar})
REMOVED, WORKS = B.build()
WORKS.append(on_ground(B.put('muro dos fundos da escola', 'd', 1, 42.3, .05, 2.4, lambda p: (wall_green(p), trees(p, [('mata2', 37.5, -5.5, .8), ('rua', 22.5, -4.6, .8)])))))
