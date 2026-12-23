from bairro import *
from dest7_pecas import *
B = Bairro(__name__, ficha='laurita_da_cruz_oliveira', lim=(190, 274.6), semente=535, sem=['casa d12', 'frente d12', 'frente d13'], especiais={'d11': salaocom})
TIRA, OBRAS = B.faz()
OBRAS.append(no_chao(no_mapa('terra do telheiro', (1920.2, 203.36), (1911.9, 201.75), 17, terra, cola=1)))
OBRAS.append(B.poe('telheiro', 'd', 224.6, 230., 1.6, 14, telheirocampo, cola=0, low=-2.4))
OBRAS.append(no_chao(no_mapa('campo', (1962.0, 211.46), (1920.6, 203.44), 19.4, campo, cola=1)))
