from district import *
from highlight4_pieces import *
B = District(__name__, ficha='felipe_schlikmann', limits=(901, 1025), seed=3264, skip_list=['casa d402'], overrides={'d43': {'muro': 'gradil', 'gc': 2500650, 'pc': 2500650, 'gh': 1.0, 'jardim': 'limpo', 'plantas': [('jeriva', 1)]}}, specials={'d43': chapel, 'd44': rodrigues})
REMOVED, WORKS = B.build()
