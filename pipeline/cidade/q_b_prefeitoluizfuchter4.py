from district import *
B = District(__name__, ficha='prefeito_luiz_fuchter', limits=(403, 514.4), seed=805, skip_list=['frente d419'], overrides={'d419': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
