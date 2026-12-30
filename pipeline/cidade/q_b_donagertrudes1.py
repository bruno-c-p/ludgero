from district import *
from highlight3_pieces import *
B = District(__name__, ficha='dona_gertrudes', limits=(0, 141), seed=387, skip_list=['casa d1', 'casa e1', 'frente d1', 'frente d60', 'frente d3'], specials={'d3': garagem}, overrides={'d1': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd60': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build(); REMOVED.append([round(v, 1) for v in world_().b[2994][3]])
WORKS.append(on_map('prefeitura', (213.4, 184.0), (194.8, 165.3), 12.4, city_hall, cola=0, low=-1.6))
WORKS.append(on_ground(on_map('patio prefeitura', (213.4, 184.0), (194.8, 165.3), 12.4, yard_townhall, cola=1)))
WORKS.append(on_ground(B.put('mureta prefeitura', 'd', 16, 40, .2, 1, low_wall_townhall)))
WORKS.append(on_ground(on_lot(B, 'd3', 'frente garagem', None, front_garage, cola=1)))
