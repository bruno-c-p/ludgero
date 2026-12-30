from district import *
B = District(__name__, eixo=[[-606.3, 1532.3], [-612.1, 1540.3], [-676.3, 1630.9]], limits=(0, 120.9), overrides={'e31': {'muro': 'nenhum', 'portao': 'nenhum'}}, seed=304)
REMOVED, WORKS = B.build()
