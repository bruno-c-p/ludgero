from bairro import *
from dest3_pecas import *
B = Bairro(__name__, ficha='dona_gertrudes', lim=(0, 141), semente=387, sem=['casa d1', 'casa e1', 'frente d1', 'frente d60', 'frente d3'], especiais={'d3': garagem}, forca={'d1': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd60': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz(); TIRA.append([round(v, 1) for v in mundo().b[2994][3]]) # a prefeitura do mapa, refeita aqui
OBRAS.append(no_mapa('prefeitura', (213.4, 184.0), (194.8, 165.3), 12.4, prefeitura, cola=0, low=-1.6))
OBRAS.append(no_chao(no_mapa('patio prefeitura', (213.4, 184.0), (194.8, 165.3), 12.4, patio_pref, cola=1)))
OBRAS.append(no_chao(B.poe('mureta prefeitura', 'd', 16, 40, .2, 1, mureta_pref)))
OBRAS.append(no_chao(no_lote(B, 'd3', 'frente garagem', None, frente_garagem, cola=1)))
