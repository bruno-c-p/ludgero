from district import *
from highlight4_pieces import *
B = District(__name__, ficha='joinville', limits=(743, 863), seed=814, skip_list=['frente e24'], overrides={2604: None, 2605: None, 2606: None, 'd27': {'tipo': 'vazio', 'muro': 'cerca', 'portao': 'nenhum'}, 'd28': {'tipo': 'vazio', 'muro': 'cerca', 'portao': 'nenhum'}}, specials={'e24': rancho})
REMOVED, WORKS = B.build()
WORKS.append(B.put('placa turismo', 'e', 743.5, 772.5, 1.6, 9, sign_tourism))
WORKS.append(B.put('galpao azul', 'd', 775, 797, 38, 15, shed_blue, cola=0, low=-2)); WORKS.append(B.put('poste', 'd', 805.5, 806.5, .9, .5, post_transformer))
WORKS.append(on_map('galpao tijolo', B.at(856.7, -47.6), B.at(832.7, -58.1), 17.5, shed_brick, low=-2))
