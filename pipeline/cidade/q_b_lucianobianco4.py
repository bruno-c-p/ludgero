from bairro import *
from bairro_destaque import *
B = Bairro(__name__, ficha='luciano_bianco', lim=(342, 476), sem=['casa e11', 'casa e12', 'casa e13', 'casa e131', 'casa e132', 'frente e12', 'frente e13', 'casa e14', 'frente e14', 'casa d20', 'frente d20'], semente=718)
TIRA, OBRAS = B.faz()
def murocampo(p): # placas verde-água gastas, com dois trechos de reboco cinza; x = s - 422
    L = p.L; v = 0x9db9ae; premold(p, .1, 21, 1.8, v); muro(p, 21.1, 25, 1.8, 0x9b9a94, 'casca'); premold(p, 25.1, 40.4, 1.8, v); muro(p, 40.5, L, 1.8, 0x9b9a94, 'casca')
    tapete(p, 0, L, -11, -.2, 'grama', 0x7f8a4c, .1, 4); [planta(p, t, x, z, s, 1) for t, x, z, s in (('mata2', 23, -4.5, 1.15), ('ligustro', 27.5, -3.6, 1.3), ('mata2', 32, -5, 1.25), ('mata2', 37.5, -4.2, 1.2), ('ligustro', 42, -3.6, 1.3), ('mata2', 41.6, -9, 1.1))]
    grade2(p, .2, 21, 1.9, 5.6, 0x858a86, 't', -1.1, 4., 1); [(p.mat('concreto', 0xb3aea3), p.cx(x - .08, x + .08, -.4, 5.7, -1.2, -1.04, 0, 'b')) for x in (.3, 7.2, 14.1, 21)]; refletor(p, 11, -2.2, 12, -1); refletor(p, 35, -8, 12, -1)
OBRAS.append(no_chao(B.poe('muro do campo', 'e', 422.2, 467, 0, 14, murocampo)))
OBRAS.append(B.poe('galpao cego', 'e', 388.3, 417, 2.7, 13.4, galpaocego, cola=0, low=-2)); OBRAS.append(B.poe('sobrado loja', 'e', 375.6, 388, 5.6, 11.5, silsize, cola=0, low=-2))
OBRAS.append(B.poe('frente galpao', 'e', 374.9, 420.5, 0, 6, lambda p: (tapete(p, 0, 13.2, -5.6, .02, 'ladrilho', 0x96928a, .13, 4), tapete(p, 13.2, p.L, -2.7, .02, 'concreto', 0xa09c93, .13, 4), tapete(p, 13.2, p.L, -1.2, -.8, 'ladrilho', 0x9c4f44, .15, 5))))
OBRAS.append(B.poe('galpao fundo', 'e', 388.5, 403, 16.3, 7, lambda p: (caixa(p, (0, p.L, -7, 0, 4.4), 0xd9cfb4, suj=1.4), duas_aguas(p, 0, p.L, -7, 0, 4.4, 1.3, .4, 0xc9c0a4, 'fibro', 0xd9cfb4, 0), solido(p, 0, p.L, -7, 0, -1, 4.4)), cola=0, low=-2))
OBRAS.append(B.poe('ferragens', 'd', 393, 408.4, 3.2, 14, ferragens, cola=0, low=-1.8)); OBRAS.append(B.poe('patio ferragens', 'd', 392.4, 408.7, 0, 17, lambda p: tapete(p, 0, p.L, -17, .02, 'ladrilho', 0x99958c, .12, 4)))
OBRAS.append(no_mapa('trave', (-470.9, 206.8), (-477.9, 209.2), 2, gol, cola=1))
