from district import *
B = District(__name__, ficha='bernardo_gesing', limits=(0, 140), seed=160, skip_list=['casa e4', 'frente d4', 'frente d92'], overrides={'d92': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd4': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
