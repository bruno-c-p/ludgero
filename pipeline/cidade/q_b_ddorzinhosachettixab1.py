from district import *
B = District(__name__, eixo=[[-702.4, 2062.4], [-703.3, 2069.2], [-714.8, 2089.4], [-729.7, 2104.6], [-735.4, 2113.2], [-742.6, 2125.0], [-743.2, 2128.8]], limits=(0, 75.4), skip_list=['frente e33'], overrides={'e33': {'muro': 'nenhum', 'portao': 'nenhum'}}, seed=2895)
REMOVED, WORKS = B.build()
