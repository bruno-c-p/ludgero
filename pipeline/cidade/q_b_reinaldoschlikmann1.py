from district import *
from district_highlights import *
B = District(__name__, ficha='reinaldo_schlikmann', limits=(0, 127), seed=645, skip_list=['casa d3', 'frente d3'], specials={'d2': renew})
REMOVED, WORKS = B.build()
WORKS.append(on_ground(B.put('muro verde', 'd', 91.2, 100.6, .1, 14, lambda p: (muro(p, 0, p.L, 2.4, 0x35543f), ground_mat(p, 0, p.L, -14, -.2, 'grama', 0x8b9a5e, .1, 4)))))
