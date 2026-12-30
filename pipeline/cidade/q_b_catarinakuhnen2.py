from district import *
B = District(__name__, ficha='catarina_kuhnen', limits=(112, 214), seed=323, skip_list=['frente e138', 'frente e181', 'frente e208', 'frente e4', 'frente e5'], overrides={'e4': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e138': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e5': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e181': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e208': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
