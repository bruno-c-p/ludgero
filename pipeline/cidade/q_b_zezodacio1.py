from district import *
from highlight8_pieces import *
B = District(__name__, ficha='zezo_dacio', limits=(0, 95), seed=59, skip_list=['casa d1', 'frente d1'])
REMOVED, WORKS = B.build()
REMOVED.append([round(v, 1) for v in world_().b[4263][3]]); GA, GB, GD, GY = (1495.5, 324.1), (1531.5, 321.5), 22, 54.6
WORKS += [on_map('galpão', GA, GB, GD, shed8, low=-7.4, alt=height_for(GA, GB, GD, GY)), on_map('barranco', GA, GB, GD, bank8(GA, GB, GD, GY), 1), B.put('poste', 'd', 39, 40, .9, 1, post_transformer)]
