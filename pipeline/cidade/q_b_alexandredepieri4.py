from district import *
B = District(__name__, ficha='alexandre_de_pieri', limits=(448, 597), seed=66, skip_list=['frente d23'], overrides={'d23': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
