from bairro import *
B = Bairro(__name__, ficha='nereu_ramos', lim=(228, 374), semente=106, sem=['casa d15', 'frente e15', 'casa e14b', 'frente e14b'], forca={'e15': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
