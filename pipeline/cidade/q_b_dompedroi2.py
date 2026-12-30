from district import *
B = District(__name__, ficha='dom_pedro_i', limits=(154, 307.5), seed=828, skip_list=['casa d270', 'frente d171'], overrides={'d171': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
