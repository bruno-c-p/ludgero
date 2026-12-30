from district import *
B = District(__name__, ficha='dom_pedro_i', limits=(0, 154), seed=306, skip_list=['frente e73'], overrides={'e73': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
