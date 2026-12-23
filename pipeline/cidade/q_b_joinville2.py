from bairro import *
from dest4_pecas import *
B = Bairro(__name__, ficha='joinville', lim=(127, 283), semente=609, forca={'e4': {'calc': 'ladrilho'}}, especiais={'e4': biovita})
TIRA, OBRAS = B.faz()
