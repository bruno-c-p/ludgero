from district import *
from highlight3_pieces import *
B = District(__name__, ficha='dona_gertrudes', limits=(141, 246), seed=677, skip_list=['frente e5'], specials={'d4': gas_station_d4, 'd5': public_d5, 'd6': public_d6, 'e5': gallery})
REMOVED, WORKS = B.build()
WORKS.append(on_ground(B.put('patio d4', 'd', 141.5, 187.5, .3, 24, yard_d4)))
WORKS.append(on_ground(B.put('parquinho', 'd', 206, 221, 1.6, 10, playground)))
WORKS.append(on_ground(on_lot(B, 'e5', 'palmeiral', None, lambda p: palm_grove(p, [(x, z, s) for i, x in enumerate(np.arange(2.5, p.L - 1, 5.4)) for z, s in ((-2.4 - .5 * (i % 2), 1.35), (-6.6 - .5 * (i % 2), 1.2 + .1 * (i % 3)))], ((25.6, 29.4),)), cola=1)))
