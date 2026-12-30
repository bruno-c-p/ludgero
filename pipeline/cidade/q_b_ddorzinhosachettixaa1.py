from district import *
B = District(__name__, eixo=[[-729.9, 1889.9], [-733.5, 1928.7], [-720.4, 1968.5], [-711.5, 1988.9], [-706.6, 2004.2], [-706.3, 2006.5]], limits=(0, 119.1), skip_list=['frente d41'], overrides={'d41': {'muro': 'nenhum', 'portao': 'nenhum'}}, seed=202)
REMOVED, WORKS = B.build()
