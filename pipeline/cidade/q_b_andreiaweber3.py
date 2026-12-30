from district import *
B = District(__name__, ficha='andreia_weber', limits=(203, 315), seed=484, skip_list=['casa d10', 'frente d10', 'frente d11', 'frente d9'], overrides={'d9': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd10': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd11': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd11b': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
