from district import *
from highlight8_pieces import *
B = District(__name__, ficha='joao_lucas_weber', limits=(790, 934.1), seed=480, skip_list=['frente e21', 'casa e21'], overrides={'e21': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
l = next(l for l in B.lotes if l.id == 'e21'); REMOVED.append([round(v, 1) for v in world_().b[1336][3]])
WORKS += [B.put('painel', 'e', 797.2, 805.4, 1.4, 1, board8), B.put('capim seco', 'e', 797, 822, .3, 25, grass_dry), on_ground(on_map('pasto', l.a, l.b, 13.7, lambda p: pasture8(p, ((14.5, -11., 1.15), (28.5, -11.5, 1.25))), 1)), B.put('casa de sítio', 'e', 891.5, 911.5, 38.4 - B.boundary(900, 'e'), 13.5, farm8, cola=0, low=-1.4)]
