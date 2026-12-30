from district import *
B = District(__name__, ficha='belo_horizonte', limits=(146, 245), seed=163, skip_list=['frente e7', 'frente e8'], overrides={'e7': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e8': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
