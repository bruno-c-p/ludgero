from district import *
B = District(__name__, eixo=[[1085.1, 990.3], [1124.1, 990.6], [1130.0, 991.5], [1139.6, 995.9], [1145.7, 1001.8]], limits=(0, 64), skip_list=['casa d13'], seed=366)
REMOVED, WORKS = B.build()
