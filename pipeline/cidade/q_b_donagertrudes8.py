from district import *
B = District(__name__, ficha='dona_gertrudes', limits=(936, 1049), seed=239, skip_list=['frente d12', 'frente d13'], overrides={'d12': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd13': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
