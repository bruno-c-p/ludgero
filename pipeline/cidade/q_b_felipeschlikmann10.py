from district import *
B = District(__name__, ficha='felipe_schlikmann', limits=(1157, 1268), seed=289, skip_list=['frente d1201', 'frente d47'], overrides={'d47': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd1201': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
