# Rua Reinaldo Bruninng, s 256 a 462, pelo gerador de bairro e pela ficha reinaldo_bruninng.json (junho de 2025).
from bairro import *
B = Bairro(__name__, ficha='reinaldo_bruninng', semente=4, lim=(256, 462))
TIRA, OBRAS = B.faz()
