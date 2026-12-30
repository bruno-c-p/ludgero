from district import *
from highlight6_pieces import *
B = District(__name__, ficha='doze_junho_fim', limits=(0, 129.3), seed=270, skip_list=['casa d2', 'frente d2'])
REMOVED, WORKS = B.build()
WORKS.append(B.put('ginasio', 'd', 23.4, 46.8, .9, 18.6, gym12, cola=0, low=-1.6)); WORKS.append(B.put('chao do ginasio', 'd', 23.2, 47.4, .05, 20.6, lambda p: ground_mat(p, 0, p.L, -p.D, 0, 'concreto', 0xa3a199, .09, 4)))
