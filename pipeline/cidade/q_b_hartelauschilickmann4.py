from district import *
B = District(__name__, ficha='hartelau_schilickmann', limits=(485, 616), seed=692, skip_list=['frente d546'], overrides={'d546': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
