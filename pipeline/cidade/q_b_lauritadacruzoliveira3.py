from district import *
from highlight7_pieces import *
B = District(__name__, ficha='laurita_da_cruz_oliveira', limits=(190, 274.6), seed=535, skip_list=['casa d12', 'frente d12', 'frente d13'], specials={'d11': hall_com})
REMOVED, WORKS = B.build()
WORKS.append(on_ground(on_map('terra do telheiro', (1920.2, 203.36), (1911.9, 201.75), 17, terra, cola=1)))
WORKS.append(B.put('telheiro', 'd', 224.6, 230., 1.6, 14, shelter_field, cola=0, low=-2.4))
WORKS.append(on_ground(on_map('campo', (1962.0, 211.46), (1920.6, 203.44), 19.4, field, cola=1)))
