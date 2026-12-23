from bairro import *
B = Bairro(__name__, eixo=[[803.3, 205.8], [781.7, 202.7], [715.5, 192.9], [710.6, 191.6], [635.6, 177.0], [561.0, 162.9], [505.4, 152.8]], lim=(0, 166), sem=['frente d14'], forca={'d14': {'muro': 'nenhum', 'portao': 'nenhum'}}, semente=259)
TIRA, OBRAS = B.faz()
