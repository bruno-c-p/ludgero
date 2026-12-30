from district import *
B = District(__name__, ficha='antonio_schlikmann', limits=(0, 69), seed=362, skip_list=['frente d2'], overrides={'d2': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
