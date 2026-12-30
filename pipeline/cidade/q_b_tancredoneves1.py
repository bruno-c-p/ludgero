from district import *
B = District(__name__, ficha='tancredo_neves', limits=(0, 134), seed=1630, skip_list=['frente d4', 'frente d48', 'fundos e10'], overrides={'d3': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd48': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd4': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd5': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
