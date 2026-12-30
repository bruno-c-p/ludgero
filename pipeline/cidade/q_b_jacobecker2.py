from district import *
B = District(__name__, ficha='jaco_becker', limits=(156, 319), seed=574, skip_list=['casa d13', 'frente e17'], overrides={'e17': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
