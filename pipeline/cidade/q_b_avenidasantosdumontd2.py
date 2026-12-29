from bairro import *
B = District(__name__, ficha='avenida_santos_dumont_3', limits=(82, 220.1), seed=813)
REMOVED, WORKS = B.build()
from marcos_pecas import concrete_plant, wall_low, hoarding
from bairro_destaque import on_ground
WORKS += [on_ground(B.put('concreteira', 'd', 166, 203, 13.5, 30, concrete_plant)), B.put('muro da concreteira', 'd', 166, 203, 12.3, 1, wall_low, cola=1), B.put('tapume', 'e', 180, 207, 3, 1, hoarding, cola=1)]
