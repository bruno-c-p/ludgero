from bairro import *
B = Bairro(__name__, ficha='hartelau_schilickmann', lim=(150, 317), semente=171, sem=['frente d170', 'frente d196'], forca={'d170': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd196': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
