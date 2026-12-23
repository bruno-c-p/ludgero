from bairro import *
B = Bairro(__name__, eixo=[[2738.3, -767.6], [2730.9, -773.2], [2727.5, -785.0], [2726.2, -806.4], [2722.7, -830.8]], lim=(0, 67.5), semente=519, sem=['casa d61', 'frente d20'], forca={'d20': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
