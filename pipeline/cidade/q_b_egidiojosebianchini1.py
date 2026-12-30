from district import *
B = District(__name__, ficha='egidio_jose_bianchini', limits=(0, 103), seed=772, overrides={'d2': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e2': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
