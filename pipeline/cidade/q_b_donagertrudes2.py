from bairro import *
from dest3_pecas import *
B = Bairro(__name__, ficha='dona_gertrudes', lim=(141, 246), semente=677, sem=['frente e5'], especiais={'d4': posto_d4, 'd5': publico_d5, 'd6': publico_d6, 'e5': galeria})
TIRA, OBRAS = B.faz()
OBRAS.append(no_chao(B.poe('patio d4', 'd', 141.5, 187.5, .3, 24, patio_d4)))
OBRAS.append(no_chao(B.poe('parquinho', 'd', 206, 221, 1.6, 10, parquinho)))
OBRAS.append(no_chao(no_lote(B, 'e5', 'palmeiral', None, lambda p: palmeiral(p, [(x, z, s) for i, x in enumerate(np.arange(2.5, p.L - 1, 5.4)) for z, s in ((-2.4 - .5 * (i % 2), 1.35), (-6.6 - .5 * (i % 2), 1.2 + .1 * (i % 3)))], ((25.6, 29.4),)), cola=1)))
