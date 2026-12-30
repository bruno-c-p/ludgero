from district import *
B = District(__name__, ficha='anita_garibaldi', limits=(163, 298.6), seed=238, skip_list=['frente e12', 'frente e203'], overrides={'e203': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e12': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
