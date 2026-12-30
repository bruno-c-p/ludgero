from district import *
B = District(__name__, ficha='leonardo_niehues_2', limits=(0, 166.6), seed=2372, skip_list=['casa e31'], overrides={'d4': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
