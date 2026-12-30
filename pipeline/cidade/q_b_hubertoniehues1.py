from district import *
from district_highlights import *
B = District(__name__, ficha='huberto_niehues', limits=(0, 115.5), seed=283, skip_list=['casa e4', 'frente e4'], specials={'e3': arched_giant})
REMOVED, WORKS = B.build()
WORKS.append(B.put('patio de brita', 'e', 85.6, 107, .1, 20.5, car_park))
