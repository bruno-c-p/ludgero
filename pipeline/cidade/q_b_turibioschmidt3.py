from bairro import *
from dest3_pecas import *
B = Bairro(__name__, ficha='turibio_schmidt', lim=(276, 412), semente=273, sem=['casa d17', 'frente d17', 'frente e15'])
TIRA, OBRAS = B.faz(); TIRA.append([round(v, 1) for v in mundo().b[6585][3]])
OBRAS.append(no_chao(no_lote(B, 'd17', 'frente creche', None, frente_creche, cola=1)))
OBRAS.append(B.poe('creche', 'd', 388, 404.6, 8.4, 30, creche, cola=0, low=-1.6))
OBRAS.append(no_chao(no_lote(B, 'e15', 'subestacao', None, subestacao15, cola=1)))
OBRAS.append(B.poe('casinha subestacao', 'e', 382.2, 385.2, 3.2, 4.6, casinha15, cola=0))
