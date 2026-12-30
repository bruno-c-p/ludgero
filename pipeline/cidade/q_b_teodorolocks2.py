from district import *
B = District(__name__, ficha='teodoro_locks', limits=(93, 186.9), seed=57, skip_list=['frente d10', 'frente d133', 'frente d9'], overrides={'d9': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd133': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd10': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
