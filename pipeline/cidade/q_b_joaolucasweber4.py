from district import *
from highlight8_pieces import *
B = District(__name__, ficha='joao_lucas_weber', limits=(410, 537), seed=322, skip_list=['casa d4', 'frente d4', 'casa e4', 'frente e4'], overrides={'d5': {'muro': 'tela', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
WORKS += [B.put('escola João Lucas', 'd', 437, 491, 9.8, 16.4, school8, cola=0, low=-2.2), on_ground(B.put('pátio da escola', 'd', 410.6, 490, 0, 26, yard_school)), on_ground(B.put('montes de terra', 'd', 492, 512, 7.2, 20, heaps_dirt))]
WORKS += [B.put('prédio em obra', 'e', 440.8, 459.4, 3, 10.6, site8, cola=0, low=-1.8), on_ground(B.put('canteiro', 'e', 440.2, 460.6, 0, 14, flowerbed8))]
