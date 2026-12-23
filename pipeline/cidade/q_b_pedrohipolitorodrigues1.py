from bairro import *
from dest7_pecas import *
B = Bairro(__name__, ficha='pedro_hipolito_rodrigues', lim=(0, 117), semente=406, sem=['frente e3'])
TIRA, OBRAS = B.faz()
# e2: entre esta rua e a Vendolino Kuntz a faixa é uma cunha: a metade de baixo é o gramado do Cristo, a de cima o pátio de paver (na quadra da Vendolino)
P1, P2, M2, M1 = (1629.8, 174.0), (1626.9, 201.0), (1628.9, 201.0), (1638.8, 174.7)
OBRAS.append(pol('gramado do Cristo', P1, P2, 6, (P1, P2, M2, M1), lambda p, Q: gramado(p, Q, [(x, -1.1 - .055 * (22 - x)) for x in np.arange(1.6, 21, 2.7)])))
OBRAS.append(B.poe('Cristo', 'e', 77.1, 78.7, .6, 1.6, cristo, cola=0, low=-2.6))
# e3: parquinho em cima do muro de pedra
OBRAS.append(no_chao(no_mapa('muro do parquinho', (1625.797, 218.256), (1625.296, 240.251), 1.2, muroparque, cola=1)))
OBRAS.append(no_chao(no_mapa('parquinho', (1634.6, 222.6), (1634.2, 235.4), 9.5, parque, cola=1)))
