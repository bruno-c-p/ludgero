from district import *
B = District(__name__, ficha='prefeito_luiz_fuchter', limits=(255, 403), seed=524, skip_list=['frente d19', 'frente d20', 'frente d21', 'frente d377'], overrides={'d19': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd20': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd377': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd21': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
