from district import *
from highlight4_pieces import *
B = District(__name__, ficha='joinville', limits=(127, 283), seed=609, overrides={'e4': {'calc': 'ladrilho'}}, specials={'e4': biovita})
REMOVED, WORKS = B.build()
