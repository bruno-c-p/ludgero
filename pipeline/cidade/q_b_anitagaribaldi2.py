from bairro import *
B = Bairro(__name__, ficha='anita_garibaldi', lim=(163, 298.6), semente=238, sem=['frente e12', 'frente e203'], forca={'e203': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e12': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
