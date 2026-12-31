from district import *
B = District(__name__, ficha='irineu_bornhausen', limits=(241, 376.5), seed=2529, skip_list=['casa e12', 'casa d16', 'casa d17', 'casa d171', 'casa d292', 'frente d16', 'frente d292'], overrides={'d292': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd16': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
