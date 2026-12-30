from district import *
B = District(__name__, ficha='jose_jorge', limits=(0, 146.2), seed=755, skip_list=['frente e104', 'frente e2'], overrides={'e2': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e104': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
