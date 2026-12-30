from district import *
B = District(__name__, eixo=[[803.3, 205.8], [781.7, 202.7], [715.5, 192.9], [710.6, 191.6], [635.6, 177.0], [561.0, 162.9], [505.4, 152.8]], limits=(0, 166), skip_list=['frente d14'], overrides={'d14': {'muro': 'nenhum', 'portao': 'nenhum'}}, seed=259)
REMOVED, WORKS = B.build()
