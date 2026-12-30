from district import *
B = District(__name__, ficha='marileia_weber', limits=(215, 319.6), seed=490, skip_list=['frente e220', 'frente e234'], overrides={'e220': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e234': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
