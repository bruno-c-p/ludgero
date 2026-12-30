from district import *
B = District(__name__, ficha='joinville', limits=(283, 428), seed=619, skip_list=['frente d13', 'frente d416'], overrides={'d13': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd416': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
