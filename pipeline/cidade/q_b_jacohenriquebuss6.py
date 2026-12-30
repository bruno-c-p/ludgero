from district import *
B = District(__name__, ficha='jaco_henrique_buss', limits=(693, 838), seed=878, skip_list=['frente d786', 'frente d806', 'frente e739'], overrides={'e739': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd786': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd806': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
