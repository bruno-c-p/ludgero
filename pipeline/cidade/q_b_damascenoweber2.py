from district import *
from highlight8_pieces import *
B = District(__name__, ficha='damasceno_weber', limits=(110, 211), seed=455, specials={'e2': house_wood}, skip_list=['frente d143', 'frente d162', 'frente d175', 'frente d196', 'frente d2'], overrides={'d2': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd143': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd162': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd175': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd196': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
