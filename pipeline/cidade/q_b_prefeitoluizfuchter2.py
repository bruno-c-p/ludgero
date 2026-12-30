from district import *
B = District(__name__, ficha='prefeito_luiz_fuchter', limits=(145, 255), seed=382, skip_list=['frente e11', 'frente e182'], overrides={'e8': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e9': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e182': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e11': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
