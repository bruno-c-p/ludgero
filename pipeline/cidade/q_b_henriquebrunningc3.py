from bairro import *
from dest6_pecas import *
B = Bairro(__name__, ficha='henrique_brunning_2', lim=(213, 324.9), semente=866, sem=['casa e271', 'frente d272', 'frente d19'], especiais={'d18': galpaocampo})
TIRA, OBRAS = B.faz()
OBRAS.append(no_chao(B.poe('patio do onibus', 'd', 266.2, 277, .1, 13.5, patioonibus))); OBRAS.append(B.poe('onibus', 'd', 279, 292, .1, 3.4, lambda p: onibus(p, p.L / 2, -1.7, 0)))
