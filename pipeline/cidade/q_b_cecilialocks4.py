from district import *
B = District(__name__, ficha='cecilia_locks', limits=(415, 578), seed=258, skip_list=['frente e496'], overrides={'e496': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
