from district import *
B = District(__name__, ficha='belo_horizonte', limits=(0, 146), seed=113, skip_list=['casa e3', 'frente e2', 'frente e3', 'frente e4'], overrides={'e2': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e3': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e4': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
