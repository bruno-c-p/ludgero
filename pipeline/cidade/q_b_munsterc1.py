from bairro import *
from dest5_pecas import *
ALT4 = 1.3
M = reta((522, -10), (546, -137))
def economico(p, l, c): # d4: galpão largo de painéis brancos e pilares pretos, varanda de metal com a faixa preta ondulada; x = 0 do lado da polícia
    W, D = c['w'], c['d']; H = 4.; pr = 0x17181a; az = 0x3b66a5; b = 0xdfe0dc; V = 3.; n = 9; e = W / n; ip = 6 # a porta fica em s 55 a 60
    F = [dict(k='c', x=e * i + .9, y=1.1, w=round(e - 1.8, 1), h=1.5, c=az) for i in range(n) if i not in (ip, ip + 1)] + [dict(k='W', x=e * ip + .5, y=.02, w=round(e - 1., 1), h=2.8, c=az), dict(k='G', x=e * (ip + 1) + .7, y=.02, w=3.2, h=2.8, c=0xdfe0dc, pt=2)]
    caixa(p, (0, W, -D, 0, H), b, dict(a=F), suj=.5); duas_aguas(p, 0, W, -D, 0, H, 1.9, .25, 0xb4b7b2, 'fibro', b, 0, 0x55585a); solido(p, 0, W, -D, 0, -1, H); p.mat('liso', pr)
    [p.cx(e * i - .14 + (.14 if not i else -.14 if i == n else 0), e * i + .14 + (.14 if not i else -.14 if i == n else 0), p.low, H, 0, .1, 0, 'tbc') for i in range(n + 1)]
    for i in range(n + 1): x = min(max(e * i, .1), W - .1); p.cx(x - .08, x + .08, p.low, 3.4, V - .25, V - .09, 0, 'bc'); solido(p, x - .1, x + .1, V - .28, V - .06, -1, 3.4)
    p.mat('fibro', 0xa9adad); p.quad((0, 3.5, V - .1), (W, 3.5, V - .1), (W, 3.75, 0), (0, 3.75, 0)); p.mat('zinco', 0xb5b9b9); p.quad((W, 3.42, V - .1), (0, 3.42, V - .1), (0, 3.67, 0), (W, 3.67, 0))
    ribs(p, 0, W, 3.3, 5.6, V, pr); p.mat('liso', pr); p.cx(0, W, 3.25, 5.62, V - .1, V - .005, 0, 'f'); solido(p, 0, W, V - .1, V, 3.3, 5.6)
    p.mat('concreto', 0xb5b1a6); p.cx(0, W, p.low - 1, .0, 0, V, 0, 'tb'); p.cx(0, W, p.low - 1, -.2, V, V + .35, 0, 'tb'); m = W - (57.5 - 46.8); nome(p, 'econômico', m, 4.3, .95, V + .02, 0xeeeeea, 5.8, .03); nome(p, 'SUPERMERCADO', m, 3.68, .4, V + .02, 0xeeeeea, 5., .02)
def vagasm(p): # carros parados e riscos no pátio
    x = np.linspace(2, 28, 11); [chao_(p, [(a - .06, -5.4), (a + .06, -5.4), (a + .06, -.6), (a - .06, -.6)][::-1], 'liso', 0xdedcd4, .2, 9) for a in x]; [carro(p, a, -3, 1.57, c, .17) for a, c in ((x[1] + 1.3, 0xb9bcbd), (x[4] + 1.3, 0xe0e0dc), (x[5] + 1.3, 0x3a3f46), (x[8] + 1.3, 0x8c2f2b))]
CZ, PT = 0x6d7173, 0x26282b
def delegacia(p): # d6: casa térrea cinza-escura de telha clara; a ponta para a Antônio Warmeling é a parede cega com três fileiras de cobogó (ficha de lá, d16)
    L, D = p.L, p.D; H = 3.4; a = 8.2; J = [dict(k='b', x=x, y=2.1, w=1.5, h=.7, c=0xb9bcbb) for x in (1.2, 4.4, 12.4, 15.2, 17.8)]
    caixa(p, (0, L, -D, 0, H), CZ, dict(a=J + [dict(k='V', x=a + .9, y=.02, w=1.8, h=2.4, c=PT)], f=[dict(k='b', x=x, y=2, w=1.2, h=.7, r=2) for x in (2, 7, 12, 16)], d=[dict(k='b', x=4, y=2, w=1.5, h=.7, r=1)]), suj=.5); duas_aguas(p, 0, L, -D, 0, H, 2.1, .6, 0xb98a68, 'telha', CZ, 0, 0xcfccc2); solido(p, 0, L, -D, 0, -1, H)
    with p.lado('e'):
        for y in (.9, 1.7, 2.5): p.mat('liso', 0x1d1e1f); qd(p, 1.4, D - 1.4, y, y + .42, .02); p.mat('concreto', 0x55585a); [qd(p, x - .035, x + .035, y, y + .42, .04) for x in np.arange(1.4, D - 1.3, .42)]; qd(p, 1.4, D - 1.4, y + .19, y + .23, .045)
    p.mat('liso', PT); [(p.cx(x, x + .4, p.low, 3.1, 1.5, 1.9, 0, 'cb'), solido(p, x, x + .4, 1.5, 1.9, -1, 3.1)) for x in (a, a + 3.2)]; p.cx(a, a + 3.6, 3.1, 4.3, 0, 1.9, 0, ''); solido(p, a, a + 3.6, 0, 1.9, 3.1, 4.3); nome(p, 'POLÍCIA CIVIL', a + 1.8, 3.75, .36, 1.91, 0xf0eee6, 3.1); nome(p, 'Delegacia de Polícia', a + 1.8, 3.32, .24, 1.91, 0xf0eee6, 2.7)
    p.mat('concreto', 0xaaa69b); p.cx(a, a + 3.6, -1., .0, 0, 2.2, 0, 'tb'); [p.cx(a + .3, a + 3.3, -1.2, -.19 * i, 2.2 + .32 * (i - 1), 2.2 + .32 * i, 0, 'tb') for i in (1, 2, 3, 4)]; x, y = a + 5.6 - .8, 1.55; q = [(-.32, .3), (0, .4), (.32, .3), (.32, -.1), (0, -.46), (-.32, -.1)] # brasão só como escudo dourado liso
    for k, s, z in ((0xb8933a, 1, .03), (0x8d6e28, .72, .036)): P = [(12. - .85 + u * s, y + v * s, z) for u, v in q[::-1]]; p.mat('liso', k); p._p(P, [(0, 0, 1)] * 6, [(t[0], t[1]) for t in P], [(0, i, i + 1) for i in range(1, 5)])
def garagem(p): # d5: garagem coberta com duas viaturas, testeira branca e verde
    L, D = p.L, p.D; piso(p, 0, L, -D, 0, 'concreto', 0xa5a198, .13); h = 2.9
    for x in (.15, L - .15):
        for z in (-.5, -D + .3): p.mat('reboco', 0xa9adac, 5); p.cx(x - .13, x + .13, -.4, h, z - .13, z + .13, 0, 'bc'); solido(p, x - .15, x + .15, z - .15, z + .15, -1, h)
    p.mat('tijolo', 0xa8674c); p.quad((0, -.4, -D + .12), (L, -.4, -D + .12), (L, h, -D + .12), (0, h, -D + .12)); telha(p, (-.2, h + .1, .1), (L + .2, h + .1, .1), (L + .2, h + 1.2, -D), (-.2, h + 1.2, -D), 0xa06e58); p.mat('liso', 0xd6d4cc); p.quad((L + .2, h, .1), (-.2, h, .1), (-.2, h + 1.08, -D), (L + .2, h + 1.08, -D)); p.mat('reboco', 0xa9adac, 5); [p.cx(a, b, h, h + 1.15, -D, -D + .15, 0, 'b') for a, b in ((0, L),)]
    p.mat('liso', 0xe6e6e1); p.cx(-.2, L + .2, h - .1, h + .75, .1, .2, 0, ''); p.mat('liso', 0x2f7a4c); p.cx(-.21, L + .21, h - .16, h + .06, .09, .215, 0, ''); solido(p, 0, L, -D, 0, h - .1, h + .1); nome(p, 'POLÍCIA MILITAR', L / 2, h + .42, .3, .21, 0x1d1f21, 4.4); nome(p, 'SANTA CATARINA', L / 2, h + .13, .2, .21, 0x1d1f21, 2.9); [viatura(p, x, -3.1, -math.pi / 2) for x in (2.1, L - 2.1)]
def fundospm(p): caixa(p, (0, p.L, -p.D, 0, 3.2), 0xa9adac, dict(e=[dict(k='b', x=3, y=2, w=1.4, h=.7, r=1)], d=[dict(k='c', x=3, y=1.1, w=1.8, h=1.1, r=1)])); duas_aguas(p, 0, p.L, -p.D, 0, 3.2, 1.7, .4, 0xa06e58, 'telha', 0xa9adac, 0, 0xcfccc2); solido(p, 0, p.L, -p.D, 0, -1, 3.2) # telhado de barro da aérea
def frentedel(p): # muro liso cinza de 1 m e portão de grade preta em frente ao pórtico
    L, D = p.L, p.D; g = 9.2; c = 0x9b9e9f; muro(p, 0, g, 1., c); muro(p, g + 3.6, L, 1., c); portao2(p, g, g + 3.6, 1.6, PT, 'v'); solido(p, g, g + 3.6, -.12, 0, -1, 1.6); piso(p, 0, L, -D, 0, 'grama', 0x8b9a5e, .1); piso(p, g, g + 3.6, -D, .02, 'concreto', 0xaaa69b, .15); [moita(p, x, -.9, .8, None, i) for i, x in enumerate((2, 5.4, 15, 18.6))]
def ladodel(p): muro(p, 0, p.L, 1., 0x9b9e9f)
B = Bairro(__name__, ficha='munster_2', lim=(0, 128.8), semente=705, especiais={'d4': economico}, sem=['casa d5', 'frente d5', 'casa d6', 'frente d6'])
TIRA, OBRAS = B.faz()
next(o for o in OBRAS if o['nome'] == 'casa d4')['alt'] -= ALT4 # piso no nível do pátio: atrás o terreno sobe e encosta na parede
TIRA += [[round(v, 1) for v in mundo().b[i][3]] for i in (7331, 7674)]
OBRAS += [no_mapa('delegacia', M(121.6, -12.9), M(101.7, -12.9), 11.4, delegacia, alt=-.7), no_mapa('garagem da PM', M(101.2, -8), M(93.5, -8), 7, garagem, 1), no_mapa('fundos da PM', M(101.2, -15.2), M(93.5, -15.2), 9, fundospm)]
OBRAS += [no_chao(no_mapa('frente da delegacia', M(122.6, -6.5), M(101.4, -6.5), 6.3, frentedel, 1)), no_chao(no_mapa('lado da delegacia', M(122.6, -31), M(122.6, -6.5), 1, ladodel, 1)), no_chao(no_mapa('pátio do mercado', M(91.8, -6.6), M(47, -6.6), 6, vagasm, 1))]
