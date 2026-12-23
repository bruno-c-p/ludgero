from bairro import *
from dest4_pecas import *
B = Bairro(__name__, ficha='duque_de_caxias', lim=(456, 585), semente=139, sem=['frente d24', 'frente d25'], forca={'d23': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd24': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd25': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd26': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd27': {'entrada': 'cimento', 'muro': 'nenhum', 'portao': 'nenhum'}}, especiais={'d27': mercearia})
TIRA, OBRAS = B.faz()
