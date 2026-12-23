from bairro import *
from dest7_pecas import *
B = Bairro(__name__, ficha='vendolino_kuntz', lim=(0, 102.8), semente=2276, sem=['casa d1', 'casa d5', 'casa e2', 'frente e1', 'frente e2', 'casa e55', 'frente e55'])
TIRA, OBRAS = B.faz()
V1, V2, M2, M1 = (1630.4, 200.6), (1645.8, 168.7), (1641.1, 168.5), (1629.2, 200.3)
OBRAS.append(pol('patio das cicas', V1, V2, 14, (V1, V2, M2, M1), lambda p, Q: (patiocica(p, Q, [(x, -.9) for x in np.arange(3.5, 34, 2.9)] + [(x, -3.) for x in np.arange(24.6, 34, 2.9)]), arvores(p, [('jeriva', 24, -5.2, .9), ('jeriva', 31.5, -6.2, 1.)]))))
OBRAS.append(no_chao(B.poe('adro da capela', 'e', 45.4, 63.6, .1, 15, adro)))
OBRAS.append(B.poe('capela', 'e', 49.6, 58.8, 2.2, 7.6, capela, cola=0, low=-9.5))
