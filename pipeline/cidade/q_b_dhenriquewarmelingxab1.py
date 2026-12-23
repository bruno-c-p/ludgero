from bairro import *
B = Bairro(__name__, eixo=[[-606.3, 1532.3], [-612.1, 1540.3], [-676.3, 1630.9]], lim=(0, 120.9), forca={'e31': {'muro': 'nenhum', 'portao': 'nenhum'}}, semente=304)
TIRA, OBRAS = B.faz()
