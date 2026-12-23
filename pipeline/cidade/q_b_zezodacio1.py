from bairro import *
from dest8_pecas import *
B = Bairro(__name__, ficha='zezo_dacio', lim=(0, 95), semente=59, sem=['casa d1', 'frente d1'])
TIRA, OBRAS = B.faz()
TIRA.append([round(v, 1) for v in mundo().b[4263][3]]); GA, GB, GD, GY = (1495.5, 324.1), (1531.5, 321.5), 22, 54.6 # galpão no canto do prédio 4263 do mapa, de frente para a rodovia
OBRAS += [no_mapa('galpão', GA, GB, GD, galpao8, low=-7.4, alt=alt_para(GA, GB, GD, GY)), no_mapa('barranco', GA, GB, GD, barranco8(GA, GB, GD, GY), 1), B.poe('poste', 'd', 39, 40, .9, 1, postetrafo)]
