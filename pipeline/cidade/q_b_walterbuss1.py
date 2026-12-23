from bairro import *
from dest3_pecas import *
B = Bairro(__name__, ficha='walter_buss', lim=(0, 127), semente=1290, sem=['casa d1', 'frente d1'])
TIRA, OBRAS = B.faz()
OBRAS.append(no_chao(no_lote(B, 'd1', 'palmeiral', None, lambda p: palmeiral(p, [(x, z, s) for i, x in enumerate(np.arange(2.5, p.L - 1, 5.)) for z, s in ((-2.4 - .6 * (i % 2), 1.3), (-7.4 - .6 * (i % 2), 1.4), (-13. - .6 * (i % 2), 1.2))]), cola=1))) # o galpão aberto de trás está em donagertrudes2 (lote e5)
