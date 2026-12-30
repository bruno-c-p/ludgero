from district import *
B = District(__name__, ficha='antonio_schlikmann_2', limits=(204, 315.6), seed=772, skip_list=['casa e228', 'frente e228'], overrides={'e13': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e228': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e14': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
