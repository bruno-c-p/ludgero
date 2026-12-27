from bairro import *
from dest4_pecas import *
B = Bairro(__name__, ficha='felipe_schlikmann', lim=(1025, 1157), semente=1098, sem=['frente d46', 'frente e34', 'casa e34', 'casa d46'], forca={3672: None, 'd46': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
OBRAS.append(no_chao(B.poe('patio da ubs', 'e', 1028, 1067.5, .1, 28, patioubs))); OBRAS.append(B.poe('ubs encosta do sol', 'e', 1034.7, 1060.7, 8, 18.5, ubs, cola=0, low=-1.6))
OBRAS.append(B.poe('escola', 'd', 1049.8, 1142.5, 10.2, 46, escola, cola=0, low=-2.4)); OBRAS.append(no_chao(B.poe('muro da escola', 'd', 1066, 1142.5, .15, 10, murosescola)))
