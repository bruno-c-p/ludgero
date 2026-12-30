from district import *
B = District(__name__, ficha='andreia_weber', limits=(115, 203), seed=182, skip_list=['frente d4', 'frente d5', 'frente d6', 'frente d7'], overrides={'d4': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd5': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd6': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd7': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
