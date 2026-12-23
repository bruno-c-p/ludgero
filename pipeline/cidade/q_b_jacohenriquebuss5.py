from bairro import *
from dest5_pecas import *
E8 = reta((909, 61), (993.5, 74))
def galpao(p): # e28: galpão de teto curvo azul, cinza-claro e azul, portão enorme aberto; não está na aérea, que é mais velha
    W, D = p.L, p.D; H = 5.7; az = 0x4a74a8
    nave(p, W, D, H, 1.9, 0xc3c5c3, 'reboco', vs=dict(a=[dict(k='O', x=1.6, y=.02, w=W - 3.2, h=4.7)], d=[dict(k='b', x=x, y=4, w=2.4, h=.8, r=1) for x in (2, 6.3, 10.6)], e=[dict(k='b', x=x, y=4, w=2.4, h=.8, r=1) for x in (2, 6.3, 10.6)]), pil=(az, 9.5, .3), vig=(az, (H - .15,)), teto=az, beira=0x3d6293, n=12)
    for x in (.35, W - 1.65): ribs(p, x, x + 1.3, .1, 4.75, .2, 0x8fa3b8) # folhas corridas para os lados
def terra(p): L, D = p.L, p.D; tapete(p, 0, L, -D, .02, 'concreto', 0xa5835f, .12, 4); [capim(p, x, z, .9, i) for i, (x, z) in enumerate(((.7, -1), (.5, -4), (L - .6, -2.4), (L - .8, -5)))]
B = Bairro(__name__, ficha='jaco_henrique_buss', lim=(548, 693), semente=880, sem=['casa e28', 'frente e28'])
TIRA, OBRAS = B.faz()
OBRAS += [no_mapa('galpão azul', E8(19.7, 11), E8(29.5, 11), 15, galpao, alt=-1.5), no_mapa('pátio de terra', E8(19, 5.3), E8(29.6, 5.3), 6, terra, 1)]
