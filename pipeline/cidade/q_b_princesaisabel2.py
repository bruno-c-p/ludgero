from bairro import *
from marcos_pecas import comercio
B = Bairro(__name__, ficha='princesa_isabel', lim=(118, 232), sem=['casa e7', 'casa d12'], semente=519)
TIRA, OBRAS = B.faz()
OBRAS.append(B.poe('lavacao', 'd', 195.4, 202.8, 3, 10, comercio('LAVAÇÃO', 0xe4e5e4, 0x1c1c1e, 0xf2f2f0, pisos=1, larg=.55, vitrine=0), cola=0))
