from district import *
from highlight8_pieces import *
B = District(__name__, ficha='zezo_dacio', limits=(583, 712), seed=630, specials={'d18': workshop8, 'd20': hall8})
REMOVED, WORKS = B.build()
WORKS.append(B.put('bandeira', 'd', 592.6, 593.6, .9, 1, flag_star))
