from bairro import *
B = Bairro(__name__, eixo=[[1085.1, 990.3], [1124.1, 990.6], [1130.0, 991.5], [1139.6, 995.9], [1145.7, 1001.8]], lim=(0, 64), sem=['casa d13'], semente=366)
TIRA, OBRAS = B.faz()
