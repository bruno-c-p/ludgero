from district import *
from highlight8_pieces import *
B = District(__name__, ficha='simao_weber', limits=(0, 110), seed=840, skip_list=['casa d6', 'frente d6'])
REMOVED, WORKS = B.build()
WORKS += [on_map('geminadas', (-441., 1562.75), (-422.4, 1562.4), 9.8, semidetached8, low=-.9), on_ground(on_map('geminadas pátio', (-441.7, 1566.75), (-420.1, 1566.35), 22, lambda p: yard_semidetached8(p, .7, 18.6), 1))]
