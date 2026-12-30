from district import *
B = District(__name__, ficha='marileia_weber', limits=(0, 111), seed=362, skip_list=['frente e2', 'frente e72'], overrides={'e2': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e72': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
