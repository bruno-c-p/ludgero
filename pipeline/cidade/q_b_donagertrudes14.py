from bairro import *
from dest3_pecas import *
B = Bairro(__name__, ficha='dona_gertrudes', lim=(1730, 1850), semente=849, sem=['frente e39'], especiais={'e38': ginasio38}, forca={'e38': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e39': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz(); P1, P2 = np.array([1735.5, 615.2]), np.array([1776.4, 642.0]); U = (P2 - P1) / np.linalg.norm(P2 - P1); N = np.array([U[1], -U[0]]) # rampa da associação
OBRAS.append(no_chao(no_lote(B, 'e38', 'arrimo associacao', 1, lambda p: arrimo(p, 0, p.L, 1.8, 1.2), 1.6, .5, cola=1)))
for i, (a, b) in enumerate((((1780.5, 621.7), (1809.5, 575.4)), ((1809.5, 575.4), (1777.3, 555.3)), ((1777.3, 555.3), (1755.5, 590.1)))): OBRAS.append(no_chao(no_mapa(f'alambrado {i}', a, b, 1, (lambda p, i=i: cercacampo(p, () if i == 1 else (.2, .8))), cola=1)))
OBRAS.append(no_chao(no_mapa('entrada associacao', P1 + U * 5 + N * 6.2, P2 - U + N * 6.2, 4.2, entrada_norte, cola=1)))
OBRAS.append(no_chao(no_mapa('palmeiras sul', P2 - U - N * 6.2, P1 + U * 29 - N * 6.2, 4.2, lambda p: renque(p, np.arange(1.5, p.L - 1, 6.)), cola=1)))
