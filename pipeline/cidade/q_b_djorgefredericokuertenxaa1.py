from district import *
B = District(__name__, eixo=[[3250.8, -2274.1], [3190.0, -2279.9], [3123.1, -2285.9]], limits=(0, 128.2), skip_list=['frente d26'], overrides={'d26': {'muro': 'nenhum', 'portao': 'nenhum'}, 8807: {'tipo': 'galpao'}}, seed=864)
REMOVED, WORKS = B.build()
