from district import *
B = District(__name__, ficha='munster', limits=(159, 235.1), seed=24, skip_list=['frente d6'], overrides={'d6': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
