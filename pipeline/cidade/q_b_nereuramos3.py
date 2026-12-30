from district import *
B = District(__name__, ficha='nereu_ramos', limits=(228, 374), seed=106, skip_list=['casa d15', 'frente e15', 'casa e14b', 'frente e14b'], overrides={'e15': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
