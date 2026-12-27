from rural import *
S = Sitio(__name__, [[1673.7, 172.3], [1612.4, 469.7], [1630.9, 446.8], [1623.1, 429.0], [1606.9, 422.4], [1612.3, 407.7], [1624.8, 399.5], [1633.8, 432.6], [1679.6, 442.8], [1715.2, 453.9], [1718.9, 436.5], [1765.6, 415.4], [1764.4, 272.5], [1762.4, 279.0], [1764.2, 284.8], [1763.4, 260.4], [1795.5, 279.5], [1816.4, 295.3]], semente=90)
TIRA, OBRAS = S.faz()

# escritório da CEGERO no lugar dos dois galpões deduzidos que cobriam a planta dele
from marcos_pecas import cegero
OBRAS = [o for o in OBRAS if min(abs(o['a'][0] - 1703.5) + abs(o['a'][1] - 465.3), abs(o['a'][0] - 1717.3) + abs(o['a'][1] - 455.9)) > 1]
OBRAS.append(dict(nome='cegero', a=[1703.485, 465.269], b=[1721.191, 469.04], L=18.103, D=27.0, low=-1.8, fn=cegero))
