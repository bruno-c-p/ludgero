from district import *
B = District(__name__, eixo=[[2783.0, -1602.3], [2910.4, -1588.3], [2922.6, -1589.3], [2936.7, -1607.9], [2945.0, -1612.0], [2994.8, -1607.3], [3131.7, -1595.1]], limits=(104, 223), skip_list=['casa e172', 'frente e172', 'fundos d1680'], overrides={'e172': {'muro': 'nenhum', 'portao': 'nenhum'}}, seed=3779)
REMOVED, WORKS = B.build()
