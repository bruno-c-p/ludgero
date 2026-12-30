from district import *
B = District(__name__, ficha='joinville', limits=(428, 597), seed=834, overrides={'d20': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
