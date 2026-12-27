# Prédios que todo mundo conhece e que o gerador de sítios fazia como galpão: escritório da CEGERO e entrada do Colégio Evolução.
# Lugar e tamanho da planta vêm do mapa. Forma, cores e letreiros, das fotos postadas no Google Maps (CEGERO 08/2016 e 11/2018, colégio 07/2025); alturas a olho.
from dest4_pecas import *
from kit import MT
MT['verniz'] = 35 # vidro liso e brilhante, sem cortina atrás
def cegero(p): # três pisos cinza-claros com faixas brancas e, à direita, a torre quadrada de vidro verde-azulado; x = 0 na esquerda de quem olha do pátio
    L, D, P = 11.6, 27, 3.3; H = 3 * P; b, fx_ = 0xc9ccce, 0xe9eaea
    f = lambda w, n, r=0: [v for k in range(3) for v in jan(w, n, 1 + k * P, 1.7, 1.3, 'm', 0x8f969a, r + k)]
    fr = [v for v in f(L, 4) if v['y'] > 2 or abs(v['x'] + .85 - L / 2) > 2.2] + [dict(k='W', x=L / 2 - 1.6, y=.05, w=3.2, h=2.5, c=0x5d6a6c)]
    caixa(p, (0, L, -D, 0, H), b, dict(a=fr, e=f(D, 8, 1), d=f(D, 8, 2), f=f(L, 4, 1)), barra=(0xa9adaf, .6), suj=.2); plat(p, 0, L, -D, 0, H, .8, b, capa=fx_, forro=0); solido(p, 0, L, -D, 0, -1.6, H + chao_plat(.8))
    p.mat('liso', fx_)
    for k in (1, 2): p.cx(-.04, L + .04, k * P - .1, k * P + .4, -D - .04, .05, 0, 't')
    nome(p, 'CEGERO', L / 2, H + .12, .55, .06, 0x1f6b4f, 5)
    x0, x1, z0, z1, h = L, 18.1, -18.5, -11.7, 16.5
    p.mat('reboco', b, 4); p.cx(x0, x1, p.low, h, z0, z1, 0, 'b')
    for q in 'afd':
        with p.lado(q, x0, x1, z0, z1):
            w = x1 - x0 if q in 'af' else z1 - z0; p.mat('verniz', 0x3f7f7c); p.quad((.35, .3, .05), (w - .35, .3, .05), (w - .35, h - .7, .05), (.35, h - .7, .05)); p.mat('alu', 0x9fb3b1)
            [p.cx(.35, w - .35, y - .04, y + .04, .05, .1, 0, 'b') for y in np.arange(3.3, h - 1, 3.3)]; [p.cx(x - .04, x + .04, .3, h - .7, .05, .1, 0, 'tb') for x in (w / 3, 2 * w / 3)]
    solido(p, x0, x1, z0, z1, -1.6, h)
def evolucao(p): # testeira cinza-clara sobre pilares laranja, com o nome em preto; o lugar na frente do galpão é deduzido
    L = p.L; la, ci = 0xe07a24, 0xd3d5d4
    p.mat('reboco', la, 5)
    for x in (.3, L / 2 - 2.6, L / 2 + 2.2, L - .7): p.cx(x, x + .4, p.low, 3.1, -.55, -.15, 0, 'b'); solido(p, x, x + .4, -.55, -.15, -1, 3.1)
    p.mat('reboco', ci, 5); p.cx(0, L, 3.1, 4.9, -3.1, 0, 0, ''); nome(p, 'COLÉGIO EVOLUÇÃO', L / 2, 3.65, .72, .02, 0x1c1c1e, L - 1.4)
    p.mat('liso', 0x2a2c2e); [p.cx(x - .12, x + .12, 4.9, 5.12, -.3, -.05, 0, 'b') for x in np.linspace(1.5, L - 1.5, 4)]; solido(p, 0, L, -3.1, 0, 3.1, 4.9)
