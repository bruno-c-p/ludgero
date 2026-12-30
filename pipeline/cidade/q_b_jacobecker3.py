from district import *
B = District(__name__, ficha='jaco_becker', limits=(319, 453.7), seed=644, skip_list=['casa e20', 'frente e355', 'frente e388'], overrides={'e355': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e388': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
