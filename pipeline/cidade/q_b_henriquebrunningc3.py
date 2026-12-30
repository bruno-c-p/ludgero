from district import *
from highlight6_pieces import *
B = District(__name__, ficha='henrique_brunning_2', limits=(213, 324.9), seed=866, skip_list=['casa e271', 'frente d272', 'frente d19'], specials={'d18': shed_field})
REMOVED, WORKS = B.build()
WORKS.append(on_ground(B.put('patio do onibus', 'd', 266.2, 277, .1, 13.5, yard_bus))); WORKS.append(B.put('onibus', 'd', 279, 292, .1, 3.4, lambda p: bus(p, p.L / 2, -1.7, 0)))
