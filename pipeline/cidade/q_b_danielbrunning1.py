from district import *
B = District(__name__, ficha='daniel_brunning', limits=(0, 145), seed=155, skip_list=['casa e5', 'frente d6', 'frente d7'], overrides={'d6': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd7': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
