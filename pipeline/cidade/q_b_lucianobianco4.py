from district import *
from district_highlights import *
B = District(__name__, ficha='luciano_bianco', limits=(342, 476), skip_list=['casa e11', 'casa e12', 'casa e13', 'casa e131', 'casa e132', 'frente e12', 'frente e13', 'casa e14', 'frente e14', 'casa d20', 'frente d20'], seed=718)
REMOVED, WORKS = B.build()
def wall_field(p):
    L = p.L; v = 0x9db9ae; precast(p, .1, 21, 1.8, v); muro(p, 21.1, 25, 1.8, 0x9b9a94, 'casca'); precast(p, 25.1, 40.4, 1.8, v); muro(p, 40.5, L, 1.8, 0x9b9a94, 'casca')
    ground_mat(p, 0, L, -11, -.2, 'grama', 0x7f8a4c, .1, 4); [plan(p, t, x, z, s, 1) for t, x, z, s in (('mata2', 23, -4.5, 1.15), ('ligustro', 27.5, -3.6, 1.3), ('mata2', 32, -5, 1.25), ('mata2', 37.5, -4.2, 1.2), ('ligustro', 42, -3.6, 1.3), ('mata2', 41.6, -9, 1.1))]
    railing2(p, .2, 21, 1.9, 5.6, 0x858a86, 't', -1.1, 4., 1); [(p.mat('concreto', 0xb3aea3), p.cx(x - .08, x + .08, -.4, 5.7, -1.2, -1.04, 0, 'b')) for x in (.3, 7.2, 14.1, 21)]; floodlight(p, 11, -2.2, 12, -1); floodlight(p, 35, -8, 12, -1)
WORKS.append(on_ground(B.put('muro do campo', 'e', 422.2, 467, 0, 14, wall_field)))
WORKS.append(B.put('galpao cego', 'e', 388.3, 417, 2.7, 13.4, shed_blind, cola=0, low=-2)); WORKS.append(B.put('sobrado loja', 'e', 375.6, 388, 5.6, 11.5, silsize, cola=0, low=-2))
WORKS.append(B.put('frente galpao', 'e', 374.9, 420.5, 0, 6, lambda p: (ground_mat(p, 0, 13.2, -5.6, .02, 'ladrilho', 0x96928a, .13, 4), ground_mat(p, 13.2, p.L, -2.7, .02, 'concreto', 0xa09c93, .13, 4), ground_mat(p, 13.2, p.L, -1.2, -.8, 'ladrilho', 0x9c4f44, .15, 5))))
WORKS.append(B.put('galpao fundo', 'e', 388.5, 403, 16.3, 7, lambda p: (box_(p, (0, p.L, -7, 0, 4.4), 0xd9cfb4, suj=1.4), two_slopes(p, 0, p.L, -7, 0, 4.4, 1.3, .4, 0xc9c0a4, 'fibro', 0xd9cfb4, 0), solid(p, 0, p.L, -7, 0, -1, 4.4)), cola=0, low=-2))
WORKS.append(B.put('ferragens', 'd', 393, 408.4, 3.2, 14, hardware_store, cola=0, low=-1.8)); WORKS.append(B.put('patio ferragens', 'd', 392.4, 408.7, 0, 17, lambda p: ground_mat(p, 0, p.L, -17, .02, 'ladrilho', 0x99958c, .12, 4)))
WORKS.append(on_map('trave', (-470.9, 206.8), (-477.9, 209.2), 2, goal, cola=1))
