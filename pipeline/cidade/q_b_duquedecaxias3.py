from district import *
from highlight4_pieces import *
B = District(__name__, ficha='duque_de_caxias', limits=(216, 324), seed=352, skip_list=['casa d13', 'fundos d130'], overrides={2296: None, 'd13': {'gc': 4157264, 'pc': 4157264, 'jardim': 'arbustos', 'fundo': []}, 'd14': {'gc': 4157264, 'pc': 4157264}}, specials={'d14': lambda p, l, c: green_arch(p, l, c, 1), 'd15': lambda p, l, c: green_arch(p, l, c, 0), 'e11': burrow})
REMOVED, WORKS = B.build()
WORKS.append(B.put('galpao verde', 'd', 220.2, 244.2, .9, 37.5, shed_green, cola=0, low=-1.6)); WORKS.append(B.put('patio dos galpoes', 'd', 260.3, 279.3, .1, 11, yard_shed))
