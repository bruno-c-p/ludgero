from district import *
B = District(__name__, ficha='joao_schulz', limits=(290, 432.3), seed=608, skip_list=['frente d387'], overrides={'d387': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
