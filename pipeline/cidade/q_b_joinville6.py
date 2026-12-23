from bairro import *
from dest4_pecas import *
B = Bairro(__name__, ficha='joinville', lim=(743, 863), semente=814, sem=['frente e24'], forca={2604: None, 2605: None, 2606: None, 'd27': {'tipo': 'vazio', 'muro': 'cerca', 'portao': 'nenhum'}, 'd28': {'tipo': 'vazio', 'muro': 'cerca', 'portao': 'nenhum'}}, especiais={'e24': rancho})
TIRA, OBRAS = B.faz()
OBRAS.append(B.poe('placa turismo', 'e', 743.5, 772.5, 1.6, 9, placaturismo))
OBRAS.append(B.poe('galpao azul', 'd', 775, 797, 38, 15, galpaoazul, cola=0, low=-2)); OBRAS.append(B.poe('poste', 'd', 805.5, 806.5, .9, .5, postetrafo))
OBRAS.append(no_mapa('galpao tijolo', B.em(856.7, -47.6), B.em(832.7, -58.1), 17.5, galpaotijolo, low=-2)) # contorno do mapa, torto em relação à rua
