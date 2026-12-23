from bairro import *
B = Bairro(__name__, ficha='catarina_kuhnen', lim=(214, 310), semente=769, sem=['frente e234', 'frente e259', 'fundos d3041'], forca={'e234': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e259': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
