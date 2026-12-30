from district import *
B = District(__name__, ficha='gercino_de_oliveira', limits=(0, 116), seed=521, overrides={'e4': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
