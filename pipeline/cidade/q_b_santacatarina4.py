from district import *
B = District(__name__, ficha='santa_catarina', limits=(368, 462.4), seed=220, skip_list=['frente d17', 'frente e21', 'frente e22'], overrides={'e21': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e22': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd17': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
