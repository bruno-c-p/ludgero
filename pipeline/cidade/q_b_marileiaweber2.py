from district import *
B = District(__name__, ficha='marileia_weber', limits=(111, 215), seed=204, skip_list=['frente e176', 'frente e189', 'frente e206', 'frente e5', 'frente e5b'], overrides={'e5': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e5b': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e176': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e189': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e206': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
