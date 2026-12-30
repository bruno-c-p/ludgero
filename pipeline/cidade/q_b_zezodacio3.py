from district import *
B = District(__name__, ficha='zezo_dacio', limits=(221, 346), seed=327, skip_list=['casa d343', 'frente d343'], overrides={'e5': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd343': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
