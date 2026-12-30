from district import *
from highlight6_pieces import *
B = District(__name__, ficha='nereu_ramos', limits=(374, 412.6), seed=223, skip_list=['frente e15', 'frente e16'])
REMOVED, WORKS = B.build()
WORKS.append(on_ground(on_map('campo de futebol', (-670.2, 759.0), (-622.4, 758.7), 50, field, cola=1))); WORKS.append(on_ground(on_map('quadra de areia', (-622.2, 758.7), (-605.3, 758.6), 17.3, areia, cola=1)))
for a, b in (((-644.8, 712.2), (-637.5, 712.2)), ((-637.5, 755.6), (-644.8, 755.6))): WORKS.append(on_map('trave', a, b, 2, goal, cola=1))
