from bairro import *
# d16 (parede cega de cobogó) é a ponta da delegacia, feita em q_b_munsterc1.py
B = Bairro(__name__, ficha='antonio_warmeling', lim=(322, 468), semente=590, sem=['casa d16', 'frente d16'])
TIRA, OBRAS = B.faz()
