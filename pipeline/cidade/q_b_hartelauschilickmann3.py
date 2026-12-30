from district import *
B = District(__name__, ficha='hartelau_schilickmann', limits=(317, 485), seed=449, skip_list=['frente d401'], overrides={'d401': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
