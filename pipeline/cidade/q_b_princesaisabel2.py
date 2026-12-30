from district import *
from landmark_pieces import shop_
B = District(__name__, ficha='princesa_isabel', limits=(118, 232), skip_list=['casa e7', 'casa d12'], seed=519)
REMOVED, WORKS = B.build()
WORKS.append(B.put('lavacao', 'd', 195.4, 202.8, 3, 10, shop_('LAVAÇÃO', 0xe4e5e4, 0x1c1c1e, 0xf2f2f0, floors=1, larg=.55, vitrine=0), cola=0))
