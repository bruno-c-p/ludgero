from district import *
from highlight6_pieces import *
B = District(__name__, ficha='henrique_bruning', limits=(146, 288), seed=383, skip_list=['casa d11', 'frente d11'])
REMOVED, WORKS = B.build(); REMOVED.append([-651.6, 268.5])
WORKS.append(on_map('posto', (-620.3, 259.3), (-655.4, 258.9), 19.6, gas_station108, low=-1.6)); WORKS.append(on_ground(on_map('patio do posto', (-619.4, 247.9), (-656.2, 247.4), 31.8, yard108, cola=1)))
