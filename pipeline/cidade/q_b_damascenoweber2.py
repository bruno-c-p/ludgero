from bairro import *
from dest8_pecas import *
B = Bairro(__name__, ficha='damasceno_weber', lim=(110, 211), semente=455, especiais={'e2': casamadeira}, sem=['frente d143', 'frente d162', 'frente d175', 'frente d196', 'frente d2'], forca={'d2': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd143': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd162': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd175': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd196': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
