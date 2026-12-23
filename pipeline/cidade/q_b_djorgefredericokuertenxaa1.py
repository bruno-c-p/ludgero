from bairro import *
B = Bairro(__name__, eixo=[[3250.8, -2274.1], [3190.0, -2279.9], [3123.1, -2285.9]], lim=(0, 128.2), sem=['frente d26'], forca={'d26': {'muro': 'nenhum', 'portao': 'nenhum'}}, semente=864)
TIRA, OBRAS = B.faz()
