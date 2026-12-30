from district import *
B = District(__name__, ficha='damasceno_weber', limits=(211, 316.5), seed=505, skip_list=['frente d219', 'frente d238'], overrides={'d219': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd238': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
