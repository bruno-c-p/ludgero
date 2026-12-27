from bairro import *
B = Bairro(__name__, ficha='avenida_santos_dumont_3', lim=(82, 220.1), semente=813)
TIRA, OBRAS = B.faz()
from marcos_pecas import concreteira, murobaixo, tapume
from bairro_destaque import no_chao
OBRAS += [no_chao(B.poe('concreteira', 'd', 166, 203, 13.5, 30, concreteira)), B.poe('muro da concreteira', 'd', 166, 203, 12.3, 1, murobaixo, cola=1), B.poe('tapume', 'e', 180, 207, 3, 1, tapume, cola=1)]
