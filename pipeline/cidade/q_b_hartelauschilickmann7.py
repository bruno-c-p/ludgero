from district import *
B = District(__name__, ficha='hartelau_schilickmann', limits=(860, 973), seed=314, skip_list=['frente e894', 'frente e938'], overrides={'e894': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e938': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
