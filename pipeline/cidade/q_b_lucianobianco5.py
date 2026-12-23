from bairro import *
from bairro_destaque import *
B = Bairro(__name__, ficha='luciano_bianco', lim=(476, 646), sem=['casa e15', 'casa e18', 'frente e15', 'casa e16', 'frente e16', 'casa d24', 'frente d24', 'casa d25', 'frente d25', 'casa d26', 'frente d26'], semente=384)
TIRA, OBRAS = B.faz(); TIRA.append([-540.8, 27.8]) # o pavilhão, que o gerador não pegava
OBRAS.append(no_mapa('ginasio', (-553.5, 75.7), (-508.4, 74.3), 38.2, ginasio, low=-2.5)); OBRAS.append(no_mapa('pavilhao', (-522.2, 35.3), (-522.7, 18.8), 36.6, pavilhao, low=-2.5))
S = lambda s, o: B.em(s, o)
def patio(p): # bloquete do canto da Reinaldo até o pavilhão; árvores de copa larga em canteiro baixo verde
    a, b = np.array(PA['a']), np.array(PA['b']); u = (b - a) / PA['L']; v = np.array([-u[1], u[0]]); q = lambda s, o: (float((S(s, o) - a) @ u), float((S(s, o) - a) @ v)); m = lambda x, z: (float((np.array([x, z]) - a) @ u), float((np.array([x, z]) - a) @ v))
    chao_(p, [q(489.5, 6.7), q(535, 6.7), m(-509.6, 35.9), m(-508.5, 74), m(-501.5, 73.5), q(489.8, 11)], 'ladrilho', 0x938d83, .11); chao_(p, [q(535, 6.7), q(556.5, 6.7), m(-522.4, 18.6), m(-522, 36), m(-509.6, 36)], 'ladrilho', 0x938d83, .11)
    for s0, s1, o0, o1, T in ((491.5, 501.5, 9.4, 15.4, (('ligustro', 494, 12, 1.35), ('ligustro', 499, 12.6, 1.3))), (497, 507, 18.6, 23.6, (('mata2', 502, 21, 1.1),))):
        Q = [q(s0, o0), q(s1, o0), q(s1, o1), q(s0, o1)]; chao_(p, Q, 'grama', 0x7f8f55, .2); p.mat('reboco', 0x5f8a66, 5)
        for A, C in zip(Q, Q[1:] + Q[:1]):
            L = math.dist(A, C)
            with p.em(mv(A[0], 0, A[1], math.atan2(-(C[1] - A[1]), C[0] - A[0]))): p.mat('reboco', 0x5f8a66, 5); p.cx(0, L, -.3, .35, -.09, .09, 0, 'b'); solido(p, 0, L, -.09, .09, -.5, .35)
        for t, s, o, k in T: planta(p, t, *q(s, o), k, 1)
PA = B.poe('patio do ginasio', 'e', 488, 556, .1, 34, patio); OBRAS.append(PA)
OBRAS.append(B.poe('complexo aquatico', 'd', 481.4, 497.6, 1.1, 27, aquatico, cola=0, low=-2)); OBRAS.append(no_chao(B.poe('piscina', 'd', 498.6, 531.4, .1, 26, piscina)))
