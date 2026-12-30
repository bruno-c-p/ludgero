from district import *
B = District(__name__, eixo=[[223.1, 501.9], [169.4, 442.4]], limits=(0, 80.1), skip_list=['casa e15'], seed=685)
REMOVED, WORKS = B.build()
