from district import *
from highlight6_pieces import *
B = District(__name__, ficha='antonio_warmeling', limits=(468, 622), seed=403)
REMOVED, WORKS = B.build(); REMOVED.append([829.0, -136.0])
WORKS.append(on_map('fabrica', (806.6, -113.8), (848.4, -106.6), 51, factory, low=-2)); WORKS.append(on_map('patio da fabrica', B.at(579, 12.8), B.at(622, 12.8), 10.9, yard_factory, cola=1)); WORKS.append(on_ground(on_map('patio de terra', B.at(555.5, 13), B.at(578, 13), 32, yard_dirt, cola=1)))
