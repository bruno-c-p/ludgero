from district import *
B = District(__name__, eixo=[[2738.3, -767.6], [2730.9, -773.2], [2727.5, -785.0], [2726.2, -806.4], [2722.7, -830.8]], limits=(0, 67.5), seed=519, skip_list=['casa d61', 'frente d20'], overrides={'d20': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
