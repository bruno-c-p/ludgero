from bairro import *
B = Bairro(__name__, eixo=[[-4233.0, 3373.6], [-4229.0, 3379.2], [-4220.0, 3388.9], [-4212.7, 3396.0], [-4196.4, 3404.4], [-4180.2, 3408.3], [-4165.4, 3405.7], [-4145.8, 3391.5], [-4137.4, 3384.4], [-4125.7, 3380.5], [-4124.1, 3380.8]], lim=(0, 129.1), sem=['frente d103', 'frente e113', 'frente e125'], forca={'d103': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e113': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e125': {'muro': 'nenhum', 'portao': 'nenhum'}}, semente=3369)
TIRA, OBRAS = B.faz()
