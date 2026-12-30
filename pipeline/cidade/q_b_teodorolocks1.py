from district import *
B = District(__name__, ficha='teodoro_locks', limits=(0, 93), seed=183, skip_list=['frente d3', 'frente d4', 'frente d5'], overrides={'d3': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd4': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd5': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
