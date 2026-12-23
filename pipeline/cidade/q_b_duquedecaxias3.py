from bairro import *
from dest4_pecas import *
B = Bairro(__name__, ficha='duque_de_caxias', lim=(216, 324), semente=352, sem=['casa d13', 'fundos d130'], forca={2296: None, 'd13': {'gc': 4157264, 'pc': 4157264, 'jardim': 'arbustos', 'fundo': []}, 'd14': {'gc': 4157264, 'pc': 4157264}}, especiais={'d14': lambda p, l, c: arcoverde(p, l, c, 1), 'd15': lambda p, l, c: arcoverde(p, l, c, 0), 'e11': toca})
TIRA, OBRAS = B.faz()
OBRAS.append(B.poe('galpao verde', 'd', 220.2, 244.2, .9, 37.5, galpaoverde, cola=0, low=-1.6)); OBRAS.append(B.poe('patio dos galpoes', 'd', 260.3, 279.3, .1, 11, patiogalpao))
