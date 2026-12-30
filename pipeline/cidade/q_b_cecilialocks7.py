from district import *
B = District(__name__, ficha='cecilia_locks', limits=(905, 1068), seed=620, skip_list=['frente e1020'], overrides={'e1020': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
