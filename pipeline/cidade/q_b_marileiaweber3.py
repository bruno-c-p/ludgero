from bairro import *
B = Bairro(__name__, ficha='marileia_weber', lim=(215, 319.6), semente=490, sem=['frente e220', 'frente e234'], forca={'e220': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e234': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
