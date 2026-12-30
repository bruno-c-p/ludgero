from district import *
B = District(__name__, ficha='belo_horizonte', limits=(245, 363), seed=329, skip_list=['frente e275', 'frente e9'], overrides={'e9': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e275': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
