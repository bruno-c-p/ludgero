from district import *
from highlight6_pieces import *
B = District(__name__, ficha='vinte_seis_de_marco', limits=(0, 75.8), seed=791, skip_list=['frente d1'])
REMOVED, WORKS = B.build()
WORKS.append(on_ground(B.put('muro do campo', 'd', 3.5, 64, .4, 10, wall_field26)))
