from bairro import *
B = Bairro(__name__, ficha='hartelau_schilickmann', lim=(973, 1056), semente=549, sem=['frente e977', 'frente e988'], forca={'e977': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e988': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
