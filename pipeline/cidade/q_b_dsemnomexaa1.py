from district import *
B = District(__name__, eixo=[[-4233.0, 3373.6], [-4229.0, 3379.2], [-4220.0, 3388.9], [-4212.7, 3396.0], [-4196.4, 3404.4], [-4180.2, 3408.3], [-4165.4, 3405.7], [-4145.8, 3391.5], [-4137.4, 3384.4], [-4125.7, 3380.5], [-4124.1, 3380.8]], limits=(0, 129.1), skip_list=['frente d103', 'frente e113', 'frente e125'], overrides={'d103': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e113': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e125': {'muro': 'nenhum', 'portao': 'nenhum'}}, seed=3369)
REMOVED, WORKS = B.build()
