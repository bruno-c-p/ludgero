from district import *
B = District(__name__, ficha='catarina_kuhnen', limits=(0, 112), seed=881, skip_list=['casa e2', 'frente e2', 'frente e3'], overrides={'e2': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e3': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
