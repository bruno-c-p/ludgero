from bairro import *
from dest4_pecas import *
B = Bairro(__name__, ficha='felipe_schlikmann', lim=(901, 1025), semente=3264, sem=['casa d402'], forca={'d43': {'muro': 'gradil', 'gc': 2500650, 'pc': 2500650, 'gh': 1.0, 'jardim': 'limpo', 'plantas': [('jeriva', 1)]}}, especiais={'d43': capela, 'd44': rodrigues})
TIRA, OBRAS = B.faz()
