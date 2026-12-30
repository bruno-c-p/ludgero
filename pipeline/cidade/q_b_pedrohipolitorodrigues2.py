from district import *
from highlight7_pieces import *
B = District(__name__, ficha='pedro_hipolito_rodrigues', limits=(117, 240.2), seed=280, skip_list=['casa e5', 'frente e5'])
REMOVED, WORKS = B.build(); REMOVED += [[round(v, 1) for v in world_().b[i][3]] for i in (4252, 4253)]
WORKS.append(on_map('bloco da escola', (1637.84, 247.79), (1673.6, 253.84), 9, block5, low=-2.6))
WORKS.append(on_map('fundos da escola', (1672.2, 227.1), (1660.2, 225.0), 15, backs, low=-2.2))
WORKS.append(on_map('entrada da escola', (1631.4, 238.3), (1631.9, 246.9), 5.8, entrada, low=-3.6))
M = [(1625.29, 240.3), (1625.6, 247.0), (1627.2, 253.0), (1631.1, 256.9), (1637.1, 259.2), (1670.7, 267.8)]
WORKS.append(on_ground(on_map('muro da entrada', M[0], M[1], 2.4, wall_entrance, cola=1))); WORKS.append(on_map('mastros', (1627.4, 248.4), (1629.9, 253.6), .4, masts, low=-1.5))
for i in range(1, 5): WORKS.append(on_ground(on_map(f'muro da escola {i}', M[i], M[i + 1], 1, wall_smooth, cola=1)))
WORKS.append(on_ground(on_map('brinquedos', (1653.0, 260.6), (1668.6, 264.4), 3.8, playset, cola=1)))
