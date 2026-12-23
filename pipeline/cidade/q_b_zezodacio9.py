from bairro import *
from dest8_pecas import *
B = Bairro(__name__, ficha='zezo_dacio', lim=(925, 1063.1), semente=109, especiais={'d31': refrigera8}, sem=['fundos d322'])
TIRA, OBRAS = B.faz()
