from bairro import *
from bairro_destaque import *
B = Bairro(__name__, ficha='reinaldo_schlikmann', lim=(0, 127), semente=645, sem=['casa d3', 'frente d3'], especiais={'d2': renova})
TIRA, OBRAS = B.faz()
OBRAS.append(no_chao(B.poe('muro verde', 'd', 91.2, 100.6, .1, 14, lambda p: (muro(p, 0, p.L, 2.4, 0x35543f), tapete(p, 0, p.L, -14, -.2, 'grama', 0x8b9a5e, .1, 4))))) # d3 da ficha é só o muro verde-escuro
