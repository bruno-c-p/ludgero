from district import *
from district_highlights import *
B = District(__name__, ficha='luciano_bianco', limits=(476, 646), skip_list=['casa e15', 'casa e18', 'frente e15', 'casa e16', 'frente e16', 'casa d24', 'frente d24', 'casa d25', 'frente d25', 'casa d26', 'frente d26'], seed=384)
REMOVED, WORKS = B.build(); REMOVED.append([-540.8, 27.8])
WORKS.append(on_map('ginasio', (-553.5, 75.7), (-508.4, 74.3), 38.2, gym, low=-2.5)); WORKS.append(on_map('pavilhao', (-522.2, 35.3), (-522.7, 18.8), 36.6, pavilion, low=-2.5))
S = lambda s, o: B.at(s, o)
def yard(p):
    a, b = np.array(PA['a']), np.array(PA['b']); u = (b - a) / PA['L']; v = np.array([-u[1], u[0]]); q = lambda s, o: (float((S(s, o) - a) @ u), float((S(s, o) - a) @ v)); m = lambda x, z: (float((np.array([x, z]) - a) @ u), float((np.array([x, z]) - a) @ v))
    ground_(p, [q(489.5, 6.7), q(535, 6.7), m(-509.6, 35.9), m(-508.5, 74), m(-501.5, 73.5), q(489.8, 11)], 'ladrilho', 0x938d83, .11); ground_(p, [q(535, 6.7), q(556.5, 6.7), m(-522.4, 18.6), m(-522, 36), m(-509.6, 36)], 'ladrilho', 0x938d83, .11)
    for s0, s1, o0, o1, T in ((491.5, 501.5, 9.4, 15.4, (('ligustro', 494, 12, 1.35), ('ligustro', 499, 12.6, 1.3))), (497, 507, 18.6, 23.6, (('mata2', 502, 21, 1.1),))):
        Q = [q(s0, o0), q(s1, o0), q(s1, o1), q(s0, o1)]; ground_(p, Q, 'grama', 0x7f8f55, .2); p.mat('reboco', 0x5f8a66, 5)
        for A, C in zip(Q, Q[1:] + Q[:1]):
            L = math.dist(A, C)
            with p.at(mv(A[0], 0, A[1], math.atan2(-(C[1] - A[1]), C[0] - A[0]))): p.mat('reboco', 0x5f8a66, 5); p.cx(0, L, -.3, .35, -.09, .09, 0, 'b'); solid(p, 0, L, -.09, .09, -.5, .35)
        for t, s, o, k in T: plan(p, t, *q(s, o), k, 1)
PA = B.put('patio do ginasio', 'e', 488, 556, .1, 34, yard); WORKS.append(PA)
WORKS.append(B.put('complexo aquatico', 'd', 481.4, 497.6, 1.1, 27, aquatic, cola=0, low=-2)); WORKS.append(on_ground(B.put('piscina', 'd', 498.6, 531.4, .1, 26, pool)))
