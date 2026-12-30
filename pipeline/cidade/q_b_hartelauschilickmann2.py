from district import *
B = District(__name__, ficha='hartelau_schilickmann', limits=(150, 317), seed=171, skip_list=['frente d170', 'frente d196'], overrides={'d170': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd196': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
