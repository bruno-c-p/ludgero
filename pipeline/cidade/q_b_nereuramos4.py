from bairro import *
from dest6_pecas import *
B = Bairro(__name__, ficha='nereu_ramos', lim=(374, 412.6), semente=223, sem=['frente e15', 'frente e16'])
TIRA, OBRAS = B.faz()
OBRAS.append(no_chao(no_mapa('campo de futebol', (-670.2, 759.0), (-622.4, 758.7), 50, campo, cola=1))); OBRAS.append(no_chao(no_mapa('quadra de areia', (-622.2, 758.7), (-605.3, 758.6), 17.3, areia, cola=1)))
for a, b in (((-644.8, 712.2), (-637.5, 712.2)), ((-637.5, 755.6), (-644.8, 755.6))): OBRAS.append(no_mapa('trave', a, b, 2, gol, cola=1)) # a quadra de areia e o galpãozinho vêm junto; o galpão branco está em q_b_henriquebrunningc3
