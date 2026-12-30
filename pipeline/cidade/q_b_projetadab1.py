from district import *
B = District(__name__, ficha='projetada_b', limits=(0, 138.4), seed=813, skip_list=['frente d112', 'frente e71'], overrides={'e71': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd112': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
