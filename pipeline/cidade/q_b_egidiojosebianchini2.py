from district import *
B = District(__name__, ficha='egidio_jose_bianchini', limits=(103, 255), seed=738, skip_list=['frente e3'], overrides={'e2': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e3': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
