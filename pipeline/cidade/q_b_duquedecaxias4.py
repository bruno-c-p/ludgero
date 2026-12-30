from district import *
B = District(__name__, ficha='duque_de_caxias', limits=(324, 456), seed=641, skip_list=['frente d21', 'frente d22'], overrides={'d21': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd22': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
