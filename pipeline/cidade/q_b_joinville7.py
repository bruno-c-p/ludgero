from district import *
B = District(__name__, ficha='joinville', limits=(863, 1030), seed=40, overrides={'e29': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e31': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
