from district import *
B = District(__name__, ficha='santa_catarina', limits=(241, 368), seed=845, skip_list=['casa d10', 'frente e16', 'frente e18', 'frente e313', 'frente e321'], overrides={'e16': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e313': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e321': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e18': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
