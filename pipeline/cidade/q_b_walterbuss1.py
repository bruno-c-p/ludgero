from district import *
from highlight3_pieces import *
B = District(__name__, ficha='walter_buss', limits=(0, 127), seed=1290, skip_list=['casa d1', 'frente d1'])
REMOVED, WORKS = B.build()
WORKS.append(on_ground(on_lot(B, 'd1', 'palmeiral', None, lambda p: palm_grove(p, [(x, z, s) for i, x in enumerate(np.arange(2.5, p.L - 1, 5.)) for z, s in ((-2.4 - .6 * (i % 2), 1.3), (-7.4 - .6 * (i % 2), 1.4), (-13. - .6 * (i % 2), 1.2))]), cola=1)))
