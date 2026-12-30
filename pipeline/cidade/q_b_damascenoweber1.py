from district import *
from highlight8_pieces import *
B = District(__name__, ficha='damasceno_weber', limits=(0, 110), seed=3457, specials={'e1': gym8})
REMOVED, WORKS = B.build()
