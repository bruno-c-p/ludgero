from district import *
B = District(__name__, ficha='sete_de_setembro', limits=(0, 129), seed=374, skip_list=['casa d1', 'casa d5'])
REMOVED, WORKS = B.build()
