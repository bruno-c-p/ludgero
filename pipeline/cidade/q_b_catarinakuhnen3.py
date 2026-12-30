from district import *
B = District(__name__, ficha='catarina_kuhnen', limits=(214, 310), seed=769, skip_list=['frente e234', 'frente e259', 'fundos d3041'], overrides={'e234': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e259': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
