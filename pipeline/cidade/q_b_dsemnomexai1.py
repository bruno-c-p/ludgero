from bairro import *
B = Bairro(__name__, eixo=[[1549.9, 91.9], [1598.6, 101.7]], lim=(0, 49.7), sem=['casa d6'], semente=141)
TIRA, OBRAS = B.faz()
