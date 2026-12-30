from district import *
B = District(__name__, ficha='cecilia_locks', limits=(578, 741), seed=324, skip_list=['frente d622', 'frente d670'], overrides={'d622': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd670': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
