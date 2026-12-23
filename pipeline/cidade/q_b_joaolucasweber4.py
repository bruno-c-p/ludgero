from bairro import *
from dest8_pecas import *
B = Bairro(__name__, ficha='joao_lucas_weber', lim=(410, 537), semente=322, sem=['casa d4', 'frente d4', 'casa e4', 'frente e4'], forca={'d5': {'muro': 'tela', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
# A escola tem as alas e o ginásio azul na quadra felipeschlikmann9 e o ginásio alto na damascenoweber1: aqui a frente para a João Lucas Weber.
OBRAS += [B.poe('escola João Lucas', 'd', 437, 491, 9.8, 16.4, escola8, cola=0, low=-2.2), no_chao(B.poe('pátio da escola', 'd', 410.6, 490, 0, 26, patio_escola)), no_chao(B.poe('montes de terra', 'd', 492, 512, 7.2, 20, montes_terra))]
OBRAS += [B.poe('prédio em obra', 'e', 440.8, 459.4, 3, 10.6, obra8, cola=0, low=-1.8), no_chao(B.poe('canteiro', 'e', 440.2, 460.6, 0, 14, canteiro8))]
