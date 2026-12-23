from bairro import *
from dest2_pecas import *
AZ, AM, TJ = 0x2f5f9e, 0xe0b93a, 0xd2b791
def galpao(p, l, c): # e14: tijolo bege, testeira de chapa azul com friso amarelo e marquise azul; a aérea mostra a frente mais perto da rua que a planta do mapa
    W, D = c['w'], c['d']; f = max(0, -max(q[1] for q in c['lp'][:2]) - 4.2); h = 6.7
    with p.em(mv(0, 0, f)):
        D += f; Fl = [dict(k='b', x=(i + .5) * D / 5 - .9, y=4.6, w=1.8, h=.8, c=0xb9bcbc, r=1) for i in range(5)]
        caixa(p, (0, W, -D, 0, h), TJ, dict(a=[dict(k='G', x=W / 2 - 2.6, y=.02, w=5.2, h=3.5, c=0xdcdad2, pt=2, rc=0xc9bda6), dict(k='A', x=1., y=.02, w=1., h=2.2, c=0xdcdad2, rc=0xc9bda6)], d=Fl, e=[dict(v) for v in Fl]), 'tijolo'); solido(p, 0, W, -D, 0, -1.5, h)
        cobre(p, 'f2', 0, W, -D, -.3, h, 'metalazul', TJ, b=.15, h=1.1)
        p.mat('enrolar', AZ, 1, W, 1.7); p.cx(-.12, W + .12, h - .35, h + 1.35, -.35, .16); p.mat('liso', AM); [p.cx(-.14, W + .14, *y, -.37, .18) for y in ((h - .35, h - .2), (h + 1.2, h + 1.37))]
        p.mat('liso', AZ); p.cx(.3, W - .3, 3.75, 4.15, .16, 2.9); p.mat('liso', AM); p.cx(.27, W - .27, 3.88, 3.98, .16, 2.93, 0, 'tcb'); p.mat('zinco', 0x8d9296); [p.tubo([(x, 4.15, 2.6), (x, 6.2, .1)], .03, 5) for x in (1., W / 2, W - 1.)]
        p.mat('reboco', esc(TJ, .9), 3); [p.cx(x - .18, x + .18, p.low, h - .35, 0, .1, 0, 'tb') for x in (.18, W - .18)]
B = Bairro(__name__, ficha='princesa_isabel', lim=(232, 397), semente=365, especiais={'e14': galpao})
TIRA, OBRAS = B.faz()
