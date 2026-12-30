from district import *
B = District(__name__, ficha='cecilia_locks', limits=(150, 320), seed=1569, overrides={'d8': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd9': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
