from bairro import *
from dest6_pecas import *
B = Bairro(__name__, ficha='doze_junho_fim', lim=(0, 129.3), semente=270, sem=['casa d2', 'frente d2'])
TIRA, OBRAS = B.faz()
OBRAS.append(B.poe('ginasio', 'd', 23.4, 46.8, .9, 18.6, ginasio12, cola=0, low=-1.6)); OBRAS.append(B.poe('chao do ginasio', 'd', 23.2, 47.4, .05, 20.6, lambda p: tapete(p, 0, p.L, -p.D, 0, 'concreto', 0xa3a199, .09, 4)))
