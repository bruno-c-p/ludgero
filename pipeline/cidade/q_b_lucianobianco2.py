from district import *
B = District(__name__, ficha='luciano_bianco', limits=(102, 218), skip_list=['casa e3', 'casa e2', 'frente e2'], seed=337)
REMOVED, WORKS = B.build()
