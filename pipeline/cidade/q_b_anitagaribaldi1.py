from district import *
B = District(__name__, ficha='anita_garibaldi', limits=(0, 163), seed=556, skip_list=['casa e6', 'frente e7', 'frente e8', 'frente e9'], overrides={'e7': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e8': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e9': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
