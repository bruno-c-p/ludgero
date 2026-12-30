from district import *
B = District(__name__, ficha='bernardo_gesing', limits=(140, 288), seed=158, skip_list=['frente d187', 'frente e281', 'frente e8'], overrides={'d187': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e7': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e8': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e281': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
