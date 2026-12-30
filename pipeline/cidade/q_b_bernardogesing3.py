from district import *
B = District(__name__, ficha='bernardo_gesing', limits=(288, 428), seed=600, skip_list=['frente e9'], overrides={'e9': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
