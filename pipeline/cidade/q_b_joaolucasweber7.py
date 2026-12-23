from bairro import *
from dest8_pecas import *
B = Bairro(__name__, ficha='joao_lucas_weber', lim=(790, 934.1), semente=480, sem=['frente e21', 'casa e21'], forca={'e21': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
l = next(l for l in B.lotes if l.id == 'e21'); TIRA.append([round(v, 1) for v in mundo().b[1336][3]])
OBRAS += [B.poe('painel', 'e', 797.2, 805.4, 1.4, 1, painel8), B.poe('capim seco', 'e', 797, 822, .3, 25, capimseco), no_chao(no_mapa('pasto', l.a, l.b, 13.7, lambda p: pasto8(p, ((14.5, -11., 1.15), (28.5, -11.5, 1.25))), 1)), B.poe('casa de sítio', 'e', 891.5, 911.5, 38.4 - B.divisa(900, 'e'), 13.5, sitio8, cola=0, low=-1.4)]
