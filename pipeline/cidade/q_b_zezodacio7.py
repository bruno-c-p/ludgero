from district import *
B = District(__name__, ficha='zezo_dacio', limits=(712, 825), seed=296, skip_list=['frente d24'], overrides={'d24': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
