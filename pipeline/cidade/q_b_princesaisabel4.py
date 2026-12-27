from bairro import *
from dest2_pecas import *
from marcos_pecas import comercio
# A igreja d23 é a mesma da Cônego Fuchter (quadra joseeing). O galpão e24 é o fundo de dois prédios da quadra wessler: aqui só a pele. O terreno e23 é da obra da esquina em q_b_franciscobuss3.
PT_ = 0x222426
def bistro(p): # d30: caixa preta de vidro e cortinas claras, jardineiras brancas; x = 493 - s
    L, D = p.L, p.D; h = 3.5; n = 4; e = L / n; F = [dict(k='O', x=i * e + .25, y=.12, w=round(e - .5, 2), h=2.6, rc=PT_) for i in range(n)]
    caixa(p, (0, L, -D, 0, h), PT_, dict(a=F)); cobre(p, 'plat', 0, L, -D, 0, h, 'fibro', PT_, pl=.75, forro=0, capa=0x3a3d40); solido(p, 0, L, -D, 0, -1.5, h + chao_plat(.75))
    for i in range(n):
        w = round(e - .5, 2)
        def vidro_(): p.mat('enrolar', 0xd8d2c4, 1); [p.quad((a, .04, .06), (b, .04, .06), (b, 2.56, .06), (a, 2.56, .06), [(0, a), (0, b), (2.5, b), (2.5, a)]) for a, b in ((.05, w * .32), (w * .68, w - .05))]; p.mat('vidro', 0xffffff, 41.5, w * .36, 2.5); qd(p, w * .32, w * .68, .04, 2.56, .06); p.mat('alu', 0x111213); aro(p, 0, w, 0, 2.6, .06, .1); [qd(p, x - .025, x + .025, .05, 2.55, .1) for x in (w * .32, w * .68)]
        p.peca(('vbis', w), i * e + .25, .12, -.2, vidro_)
    p.mat('liso', PT_); p.cx(-.1, L + .1, 2.9, 3.05, 0, .9, 0, 't'); nome(p, 'GRANO BISTRÔ', L / 2, 3.42, .5, .0, 0xf0eee6, 5.2)
    for i in (0, 1, 3): x = (i + .5) * e; p.mat('reboco', 0xe8e6e0, 3); p.cx(x - 1.1, x + 1.1, -.3, .55, .55, .95, 0, 'b'); [moita(p, x + k, .75, .6, None, i) for k in (-.7, 0, .7)]; solido(p, x - 1.1, x + 1.1, .55, .95, -.5, .8)
def calcadinha(p): tapete(p, 0, p.L, -8, .02, 'ladrilho', 0x9b9690, .155, 5)
def pele(alt, n): # parede cinza em quadros com a faixa branca
    def f(p):
        L = p.L; p.mat('reboco', 0xa9acac, 3); p.cx(0, L, p.low, alt, -.05, 0, 0, 'tb'); p.mat('reboco', 0xe6e5df, 3); p.cx(0, L, alt * .62, alt * .62 + .9, 0, .03, 0, 'tb'); p.mat('reboco', 0x8b8f8f, 3); [p.cx(x - .09, x + .09, p.low, alt, 0, .06, 0, 'tb') for x in np.linspace(.09, L - .09, n + 1)]; [p.cx(0, L, y - .07, y + .07, 0, .05, 0, 'tb') for y in (alt * .31, alt - .07)]
    return f
B = Bairro(__name__, ficha='princesa_isabel', lim=(397, 562.2), semente=164, sem=['frente d30', 'frente e23', 'frente e24', 'casa e24', 'casa d30b', 'casa d31', 'casa e21'], forca={'d30': dict(tipo='alvenaria', volume='reto', telhado='4a', tel='escura', cor=0xd0c2a6, garagem='nao', letreiro=None)})
TIRA, OBRAS = B.faz()
OBRAS += [B.poe('bistro', 'd', 481.4, 493, 1.8, 5.4, bistro, cola=0), B.poe('calcada do bistro', 'd', 480.2, 496.8, 0, 8, calcadinha)]
for n_, a_, b_, h_, k_ in (('pele 1', (-447.3, 263.27), (-435.98, 259.25), 7.6, 4), ('pele 2', (-436.17, 257.29), (-428.34, 254.49), 10.2, 3)): OBRAS.append(dict(nome=n_, a=list(a_), b=list(b_), L=math.dist(a_, b_), D=1, fn=pele(h_, k_), fonte='ficha'))
OBRAS += [B.poe('conexa', 'd', 497, 504.4, 4, 12, comercio('CONEXA', 0xe6e4de, 0x55595c, 0xf2f2f0, sacada=1, larg=.55, vitrine=0), cola=0), B.poe('sicoob', 'd', 505.6, 517, 8, 14, comercio('SICOOB', 0xe9e8e2, 0x17513f, 0xffffff, larg=.38, vitrine=0), cola=0),
          B.poe('emporio', 'e', 426, 435.5, 6, 13, comercio('EMPÓRIO CRIATIV', 0xd8c9ab, 0x1c1c1e, 0xcaa14a, sacada=1, larg=.8), cola=0)]
