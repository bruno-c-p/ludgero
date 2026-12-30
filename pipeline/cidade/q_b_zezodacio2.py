from district import *
B = District(__name__, ficha='zezo_dacio', limits=(95, 221), seed=221, overrides={'e3': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
