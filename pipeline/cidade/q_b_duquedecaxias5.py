from district import *
from highlight4_pieces import *
B = District(__name__, ficha='duque_de_caxias', limits=(456, 585), seed=139, skip_list=['frente d24', 'frente d25'], overrides={'d23': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd24': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd25': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd26': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd27': {'entrada': 'cimento', 'muro': 'nenhum', 'portao': 'nenhum'}}, specials={'d27': grocery})
REMOVED, WORKS = B.build()
