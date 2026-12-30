from district import *
B = District(__name__, ficha='jose_joao_camilo', limits=(106, 211.2), seed=422, skip_list=['frente e118', 'frente e6', 'frente e7', 'frente e8', 'frente e9'], overrides={'e118': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e6': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e7': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e8': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e9': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
