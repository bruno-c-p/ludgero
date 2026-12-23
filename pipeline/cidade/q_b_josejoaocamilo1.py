from bairro import *
from dest7_pecas import *
B = Bairro(__name__, ficha='jose_joao_camilo', lim=(0, 106), semente=824, sem=['casa e46', 'frente d1', 'casa d2', 'frente d2'], especiais={'d5': bar})
TIRA, OBRAS = B.faz()
# d1 e d2: a escola Divina Providência vista de trás; o prédio está na quadra pedrohipolitorodrigues2
OBRAS.append(no_chao(B.poe('muro dos fundos da escola', 'd', 1, 42.3, .05, 2.4, lambda p: (muroverde(p), arvores(p, [('mata2', 37.5, -5.5, .8), ('rua', 22.5, -4.6, .8)])))))
