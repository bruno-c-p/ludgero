from district import *
from highlight4_pieces import *
B = District(__name__, ficha='felipe_schlikmann', limits=(1025, 1157), seed=1098, skip_list=['frente d46', 'frente e34', 'casa e34', 'casa d46'], overrides={3672: None, 'd46': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
WORKS.append(on_ground(B.put('patio da ubs', 'e', 1028, 1067.5, .1, 28, yard_ubs))); WORKS.append(B.put('ubs encosta do sol', 'e', 1034.7, 1060.7, 8, 18.5, ubs, cola=0, low=-1.6))
WORKS.append(B.put('escola', 'd', 1049.8, 1142.5, 10.2, 46, school, cola=0, low=-2.4)); WORKS.append(on_ground(B.put('muro da escola', 'd', 1066, 1142.5, .15, 10, walls_school)))
