from district import *
B = District(__name__, ficha='antonio_schlikmann', limits=(69, 187.5), seed=128, skip_list=['frente d5', 'frente d5b'], overrides={'d5': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd5b': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
