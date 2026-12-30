from district import *
B = District(__name__, ficha='daniel_brunning', limits=(145, 251), seed=669, skip_list=['casa d10', 'frente d8'], overrides={'d8': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
