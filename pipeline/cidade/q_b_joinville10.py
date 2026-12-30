from district import *
B = District(__name__, ficha='joinville', limits=(1327, 1476.9), seed=343, skip_list=['frente e38', 'frente e39'], overrides={'e38': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e39': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
