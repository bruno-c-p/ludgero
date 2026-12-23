from bairro import *
from bairro_destaque import *
B = Bairro(__name__, ficha='huberto_niehues', lim=(0, 115.5), semente=283, sem=['casa e4', 'frente e4'], especiais={'e3': arcotidao})
TIRA, OBRAS = B.faz()
OBRAS.append(B.poe('patio de brita', 'e', 85.6, 107, .1, 20.5, estacionamento))
