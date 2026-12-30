from district import *
from highlight3_pieces import *
B = District(__name__, ficha='dona_gertrudes', limits=(1730, 1850), seed=849, skip_list=['frente e39'], specials={'e38': gym38}, overrides={'e38': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e39': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build(); P1, P2 = np.array([1735.5, 615.2]), np.array([1776.4, 642.0]); U = (P2 - P1) / np.linalg.norm(P2 - P1); N = np.array([U[1], -U[0]])
WORKS.append(on_ground(on_lot(B, 'e38', 'arrimo associacao', 1, lambda p: retaining_wall(p, 0, p.L, 1.8, 1.2), 1.6, .5, cola=1)))
for i, (a, b) in enumerate((((1780.5, 621.7), (1809.5, 575.4)), ((1809.5, 575.4), (1777.3, 555.3)), ((1777.3, 555.3), (1755.5, 590.1)))): WORKS.append(on_ground(on_map(f'alambrado {i}', a, b, 1, (lambda p, i=i: fence_field(p, () if i == 1 else (.2, .8))), cola=1)))
WORKS.append(on_ground(on_map('entrada associacao', P1 + U * 5 + N * 6.2, P2 - U + N * 6.2, 4.2, entrance_north, cola=1)))
WORKS.append(on_ground(on_map('palmeiras sul', P2 - U - N * 6.2, P1 + U * 29 - N * 6.2, 4.2, lambda p: row(p, np.arange(1.5, p.L - 1, 6.)), cola=1)))
