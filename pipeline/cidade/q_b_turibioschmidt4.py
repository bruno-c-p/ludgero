from bairro import *
from dest3_pecas import *
B = Bairro(__name__, ficha='turibio_schmidt', lim=(412, 505), semente=604, sem=['casa e17', 'frente e17', 'frente d20'], especiais={'d20': clinica})
TIRA, OBRAS = B.faz()
OBRAS.append(no_chao(no_lote(B, 'd20', 'patio clinica', None, patio20, cola=1)))
OBRAS.append(B.poe('galpao Bruning', 'e', 459.4, 464, 6., 13, galpao17, cola=0, low=-1.4)); OBRAS.append(no_chao(no_lote(B, 'e17', 'frente Bruning', None, frente17, cola=1)))
