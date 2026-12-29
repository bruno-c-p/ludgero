from bairro import *
from dest4_pecas import *
B = District(__name__, ficha='joinville', limits=(127, 283), seed=609, overrides={'e4': {'calc': 'ladrilho'}}, specials={'e4': biovita})
REMOVED, WORKS = B.build()
