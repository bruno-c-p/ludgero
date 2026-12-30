from district import *
B = District(__name__, ficha='joao_wessler', limits=(0, 127), seed=192, skip_list=['casa e5', 'casa e1', 'frente e1'])
REMOVED, WORKS = B.build()
