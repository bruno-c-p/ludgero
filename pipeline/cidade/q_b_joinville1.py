from district import *
from highlight4_pieces import *
B = District(__name__, ficha='joinville', limits=(0, 127), seed=171, skip_list=['frente e1', 'frente d3'], overrides={'e1': {'tipo': 'vazio', 'muro': 'nenhum', 'portao': 'nenhum'}, 'd3': {'tipo': 'vazio', 'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
WORKS.append(on_map('oliveira', B.at(6.9, 5.76), B.at(37, 5.34), 13.4, olive, low=-1.6))
WORKS.append(B.put('vagas oliveira', 'e', 37.2, 46, 0, 11, parkings))
WORKS.append(B.put('odonto', 'd', 82.3, 97.5, 2.7, 22.3, odonto, cola=0, low=-1.6)); WORKS.append(B.put('vagas odonto', 'd', 81.4, 98.4, 0, 3, odonto_yard))
