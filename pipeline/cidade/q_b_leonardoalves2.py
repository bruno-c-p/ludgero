from district import *
B = District(__name__, ficha='leonardo_alves', limits=(156, 311), seed=581, skip_list=['frente d265'], overrides={'d265': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
