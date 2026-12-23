from bairro import *
B = Bairro(__name__, ficha='antonio_bett_2', eixo=[[43.4, 959.0], [45.4, 1002.9], [47.0, 1015.5], [53.3, 1167.3], [53.2, 1179.7], [54.5, 1192.2], [54.6, 1204.4], [55.7, 1349.8], [54.8, 1362.4], [54.7, 1375.8], [58, 1467]], lim=(400, 508), semente=36, sem=['frente d497', 'frente e498'], forca={'d497': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e498': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
