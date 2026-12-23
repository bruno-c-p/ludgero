from bairro import *
from dest2_pecas import *
AM, BC_ = 0xe0b93a, 0xe8e6de
def posto(p): # e7: pátio e fila de ciprestes do posto da esquina; a cobertura e as bombas são as de q_b_henriquebruning2 (é o mesmo posto, e a aérea só mostra uma). x = s - 202
    L = p.L; tapete(p, 0, L, -18.8, .02, 'concreto', 0xa3a097, .16, 5)
    tapete(p, .3, 8.6, -1.7, -.2, 'grama', 0x8b9a5e, .2, 4); [cipreste(p, x, -.95, 3.6, .55) for x in (1.2, 2.9, 4.6, 6.3, 8.)]
def oficina(p, l, c): # e11: painel azul na largura toda, porta e janela de vidro; à esquerda o portão cinza recuado
    W, D = c['w'], c['d']; CI_ = 0xa9b6bf
    if c is not l.casas[0]: 
        h = 3.2; caixa(p, (0, W, -D, -1.2, h), CI_, dict(a=[dict(k='G', x=.3, y=.02, w=round(W - .6, 1), h=2.7, c=0x8d9296, pt=2, rc=CI_)])); cobre(p, 'plat', 0, W, -D, -1.2, h, 'fibro', CI_, pl=.6, forro=0); solido(p, 0, W, -D, -1.2, -1.5, h + chao_plat(.6)); return
    h = 4.2; caixa(p, (0, W, -D, 0, h), CI_, dict(a=[dict(k='W', x=.9, y=.05, w=3., h=2.6, c=0xc9cccc, rc=CI_), dict(k='c', x=W - 3.9, y=.9, w=3., h=1.6, c=0xd4d6d6, rc=CI_)], d=[dict(k='b', x=D * .4, y=2.2, w=1.6, h=.7, r=1)]), barra=(0x71808a, .7)); cobre(p, 'plat', 0, W, -D, 0, h, 'fibro', CI_, pl=.8, forro=0); solido(p, 0, W, -D, 0, -1.5, h + chao_plat(.8))
    p.mat('liso', 0x1f3566); p.cx(.05, W - .05, 3.05, 4.85, 0, .14, 0, 't'); m = W / 2; w = W - 1.4; nome(p, 'Gilson', .7 + w * .17, 3.95, .55, .14, 0xe8c63c, w * .32); nome(p, 'AUTO ELÉTRICA', .7 + w * .69, 3.98, .44, .14, 0xf0eee6, w * .58); nome(p, 'INJEÇÃO ELETRÔNICA E MECÂNICA EM GERAL', m, 3.36, .26, .14, 0xf0eee6, w * .94)
B = Bairro(__name__, ficha='francisco_buss', lim=(140, 293), semente=238, sem=['frente e7'], forca={'e7': dict(tipo='vazio')}, especiais={'e11': oficina})
TIRA, OBRAS = B.faz()
OBRAS.append(B.poe('posto', 'e', 202, 216, 0, 19, posto))
