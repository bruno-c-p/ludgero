from bairro import *
from dest2_pecas import *
AM, BC_ = 0xe0b93a, 0xe8e6de
def posto(p): # e7: cobertura plana de borda amarela e branca, duas ilhas de bombas e a fila de ciprestes; marca não lida, sem nome. x = s - 202
    L = p.L; tapete(p, 0, L, -18.8, .02, 'concreto', 0xa3a097, .16, 5); x0, x1, z0, z1, y = 1., 13., -18., -9.2, 4.7
    p.mat('liso', BC_); p.cx(x0, x1, y, y + .8, z0, z1); p.mat('liso', AM); p.cx(x0 - .04, x1 + .04, y + .36, y + .84, z0 - .04, z1 + .04, 0, ''); m = (z0 + z1) / 2
    for x in (x0 + 2.8, x1 - 2.8):
        p.mat('concreto', 0xb9b5aa); p.cx(x - .6, x + .6, -.4, .3, z0 + 1.2, z1 - 1.2, 0, 'b'); p.mat('liso', AM); p.cx(x - .62, x + .62, .1, .2, z0 + 1.18, z1 - 1.18, 0, 'cb'); p.mat('liso', 0xdcdad2); p.cx(x - .18, x + .18, 0, y, m - .18, m + .18, 0, 'bc'); solido(p, x - .2, x + .2, m - .2, m + .2, -1, y)
        for z in (m - 1.9, m + 1.9):
            def bomba(): # bomba com visor, bicos e mangueira
                p.mat('liso', BC_); p.cx(-.32, .32, .25, 1.9, -.5, .5, 0, 'b'); p.mat('liso', AM); p.cx(-.33, .33, 1.55, 1.92, -.51, .51, 0, 'b'); [fx(p, 0x23272b, *((-.335, -.325) if s < 0 else (.325, .335)), 1.05, 1.45, -.35, .35) for s in (-1, 1)]; p.mat('borracha', 0x1f2022); [p.tubo([(s * .36, 1.0, .4), (s * .42, .55, .3), (s * .36, 1.35, .1)], .025, 4) for s in (-1, 1)]
            p.peca(('bomba',), x, 0, z, bomba); solido(p, x - .33, x + .33, z - .5, z + .5, -1, 1.9)
    p.mat('luz', 0xfff3d8); [p.quad((x - .5, y - .012, z - .2), (x + .5, y - .012, z - .2), (x + .5, y - .012, z + .2), (x - .5, y - .012, z + .2)) for x in (3., 7., 11.) for z in (-16, -11.2)]
    tapete(p, .3, 8.6, -1.7, -.2, 'grama', 0x8b9a5e, .2, 4); [cipreste(p, x, -.95, 3.6, .55) for x in (1.2, 2.9, 4.6, 6.3, 8.)]
    p.mat('liso', BC_); p.cx(11.6, 12.6, -.4, 4.6, -1.3, -1., 0, 'b'); p.mat('liso', AM); p.cx(11.55, 12.65, 3.7, 4.65, -1.35, -.95, 0, 'b'); fx(p, 0x3c4044, 11.75, 12.45, 1.5, 3.4, -.99, -.98, t='t'); solido(p, 11.6, 12.6, -1.3, -1, -1, 4.6)
def oficina(p, l, c): # e11: painel azul na largura toda, porta e janela de vidro; à esquerda o portão cinza recuado
    W, D = c['w'], c['d']; CI_ = 0xa9b6bf
    if c is not l.casas[0]: 
        h = 3.2; caixa(p, (0, W, -D, -1.2, h), CI_, dict(a=[dict(k='G', x=.3, y=.02, w=round(W - .6, 1), h=2.7, c=0x8d9296, pt=2, rc=CI_)])); cobre(p, 'plat', 0, W, -D, -1.2, h, 'fibro', CI_, pl=.6, forro=0); solido(p, 0, W, -D, -1.2, -1.5, h + chao_plat(.6)); return
    h = 4.2; caixa(p, (0, W, -D, 0, h), CI_, dict(a=[dict(k='W', x=.9, y=.05, w=3., h=2.6, c=0xc9cccc, rc=CI_), dict(k='c', x=W - 3.9, y=.9, w=3., h=1.6, c=0xd4d6d6, rc=CI_)], d=[dict(k='b', x=D * .4, y=2.2, w=1.6, h=.7, r=1)]), barra=(0x71808a, .7)); cobre(p, 'plat', 0, W, -D, 0, h, 'fibro', CI_, pl=.8, forro=0); solido(p, 0, W, -D, 0, -1.5, h + chao_plat(.8))
    p.mat('liso', 0x1f3566); p.cx(.05, W - .05, 3.05, 4.85, 0, .14, 0, 't'); m = W / 2; w = W - 1.4; nome(p, 'Gilson', .7 + w * .17, 3.95, .55, .14, 0xe8c63c, w * .32); nome(p, 'AUTO ELÉTRICA', .7 + w * .69, 3.98, .44, .14, 0xf0eee6, w * .58); nome(p, 'INJEÇÃO ELETRÔNICA E MECÂNICA EM GERAL', m, 3.36, .26, .14, 0xf0eee6, w * .94)
B = Bairro(__name__, ficha='francisco_buss', lim=(140, 293), semente=238, sem=['frente e7'], forca={'e7': dict(tipo='vazio')}, especiais={'e11': oficina})
TIRA, OBRAS = B.faz()
OBRAS.append(B.poe('posto', 'e', 202, 216, 0, 19, posto))
