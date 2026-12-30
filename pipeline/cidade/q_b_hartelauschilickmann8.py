from district import *
B = District(__name__, ficha='hartelau_schilickmann', limits=(973, 1056), seed=549, skip_list=['frente e977', 'frente e988'], overrides={'e977': {'muro': 'nenhum', 'portao': 'nenhum'}, 'e988': {'muro': 'nenhum', 'portao': 'nenhum'}})
REMOVED, WORKS = B.build()
