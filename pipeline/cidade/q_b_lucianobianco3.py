from bairro import *
from bairro_destaque import *
B = Bairro(__name__, ficha='luciano_bianco', lim=(218, 342), sem=['casa d13', 'casa e8', 'frente e8'], semente=687)
TIRA, OBRAS = B.faz()
OBRAS.append(B.poe('posto', 'e', 246, 271, 4.6, 17.6, posto, cola=0, low=-2.2)) # no lugar da cobertura que a aérea mostra; a de memória, em q_joseeing.py, saiu
OBRAS.append(B.poe('patio do posto', 'e', 253.2, 272.9, 0, 22, lambda p: (tapete(p, 0, p.L, -p.D, .02, 'ladrilho', 0x8c8880, .1, 4), [planta(p, 'buxinho', x, -20.6, .9) for x in (17.6, 18.9)])))
OBRAS.append(no_mapa('anexo do posto', (-306.16, 266.40), (-312.03, 260.95), .3, azulejo, cola=0, low=-1.4))
