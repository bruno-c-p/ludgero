# Prédios que todo mundo conhece e que o gerador de sítios fazia como galpão: escritório da CEGERO e entrada do Colégio Evolução.
# Lugar e tamanho da planta vêm do mapa. Forma, cores e letreiros, das fotos postadas no Google Maps (CEGERO 08/2016 e 11/2018, colégio 07/2025); alturas a olho.
from dest4_pecas import *
from kit import MT
MT['verniz'] = 35 # vidro liso e brilhante, sem cortina atrás
def blocado(p, s, xc, y, h, z, c, w=.66, t=.21, vao=.2): # letra de traço reto com peças grandes: a curva miúda da letra comum some de longe no celular fraco
    T = dict(C='ltb', E='ltmb', G='ltbqg', O='ltbr', R='ltmua'); p.mat('liso', c); x0 = xc - (len(s) * (w + vao) - vao) / 2; m = h / 2
    R = dict(l=(0, t, 0, h), r=(w - t, w, 0, h), t=(0, w, h - t, h), b=(0, w, 0, t), m=(0, w * .9, m - t / 2, m + t / 2), q=(w - t, w, 0, m), g=(w * .45, w, m - t / 2, m + t / 2), u=(w - t, w, m - t / 2, h))
    for i, k in enumerate(s):
        x = x0 + i * (w + vao)
        for q in T[k]:
            if q == 'a': p.quad((x + w - t, y, z), (x + w, y, z), (x + w * .62, y + m, z), (x + w * .62 - t, y + m, z))
            else: a, b, e, f = R[q]; p.quad((x + a, y + e, z), (x + b, y + e, z), (x + b, y + f, z), (x + a, y + f, z))
def cegero(p): # três pisos cinza-claros com faixas brancas e, à direita, a torre quadrada de vidro verde-azulado; x = 0 na esquerda de quem olha do pátio
    L, D, P = 11.6, 27, 3.3; H = 3 * P; b, fx_ = 0xc9ccce, 0xe9eaea
    f = lambda w, n, r=0: [v for k in range(3) for v in jan(w, n, 1 + k * P, 1.7, 1.3, 'm', 0x8f969a, r + k)]
    fr = [v for v in f(L, 4) if v['y'] > 2 or abs(v['x'] + .85 - L / 2) > 2.2] + [dict(k='V', x=L / 2 - 1.1, y=.02, w=2.2, h=2.5, c=0x5d6a6c)]
    caixa(p, (0, L, -D, 0, H), b, dict(a=fr, e=f(D, 8, 1), d=f(D, 8, 2), f=f(L, 4, 1)), barra=(0xa9adaf, .6), suj=.2); plat(p, 0, L, -D, 0, H, .8, b, capa=fx_, forro=0); solido(p, 0, L, -D, 0, -1.6, H + chao_plat(.8))
    p.mat('liso', fx_)
    for k in (1, 2): p.cx(-.04, L + .04, k * P - .1, k * P + .4, -D - .04, .05, 0, 't')
    blocado(p, 'CEGERO', L / 2, H - .16, .9, .07, 0x1f6b4f); degraus(p, L / 2, 3.4)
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

def comercio(letreiro, parede, faixa, letra, pisos=2, porta=0x2a2c2e, sacada=0, larg=.7, vitrine=1, ramo=0): # loja simples de fachada reta: vitrine, faixa com o nome e janelas em cima. Letreiros e cores do Street View de 06/2025
    def f(p):
        L, D = p.L, p.D; H = 3.5 + 3.1 * (pisos - 1); n = max(2, round(L / 3.2)); w = L / n - .5
        fr = [(dict(k='W', ramo=ramo, x=(i + .5) * L / n - w / 2, y=.05, w=round(w, 2), h=2.45, c=porta) if vitrine else dict(k='V', x=(i + .5) * L / n - 1, y=.02, w=2., h=2.45, c=porta) if i == n // 2 else dict(k='m', x=(i + .5) * L / n - w / 2, y=.05, w=round(w, 2), h=2.45, c=porta)) for i in range(n)] + ([] if pisos < 2 else jan(L, n, 4.55, 1.6, 1.3, 'm', porta))
        la = [v for k in range(1, pisos) for v in jan(D, max(1, round(D / 4)), 1.4 + 3.1 * k, 1.2, 1.1, 'm', porta)]
        caixa(p, (0, L, -D, 0, H), parede, dict(a=fr, d=la, e=la), suj=.3); plat(p, 0, L, -D, 0, H, .7, parede, capa=faixa, forro=0); solido(p, 0, L, -D, 0, -1.5, H + chao_plat(.7))
        p.mat('liso', faixa); p.cx(0, L, 2.7, 3.5, .02, .14, 0, 'tb'); nome(p, letreiro, L / 2, 2.92, .42, .15, letra, L * larg)
        if sacada: p.mat('concreto', 0xb9b7b0); p.cx(L * .08, L * .92, 3.6, 3.72, 0, 1, 0, 'tb'); p.mat('verniz', 0xa3b3b6); p.cx(L * .08, L * .92, 3.72, 4.6, .94, .98, 0, 'tb')
    return f
def concreteira(p): # pátio de brita com dois silos amarelos altos, galpão branco no fundo e muro baixo (Street View de 09/2025); medidas a olho
    L, D = p.L, p.D; am = 0xe3b31c; tapete(p, 0, L, -D, 0, 'concreto', 0x9d968a, .05, 5)
    for x in (L * .3, L * .3 + 4.2):
        p.mat('liso', am); p.tubo([(x, 2.2, -12), (x, 4.2, -12), (x, 12, -12), (x, 12.6, -12)], [.35, 1.5, 1.5, .9], 14); p.mat('zinco', 0x8a8d8f); [p.cx(x + a - .09, x + a + .09, -1, 4.4, -12 + b - .09, -12 + b + .09, 0, 'b') for a in (-1.2, 1.2) for b in (-1.2, 1.2)]; solido(p, x - 1.4, x + 1.4, -13.4, -10.6, -1, 12)
    p.mat('liso', am); p.cx(L * .3 - 1.2, L * .3 + 5.4, 7.6, 9.2, -10.5, -10.35, 0, 'b'); nome(p, 'TRAÇO FORTE', L * .3 + 2.1, 8.1, .75, -10.34, 0x1c1c1e, 5.8)
    x0, x1, z0, z1 = L * .3 + 8, L - 1, -D + 1, -D + 11; caixa(p, (x0, x1, z0, z1, 4.6), 0xe6e5df, dict(a=[dict(k='c', x=x0 + 1.5, y=1.6, w=1.8, h=1.1, c=0x8f969a)]), suj=.5); duas_aguas(p, x0, x1, z0, z1, 4.6, 1.3, .4, 0xb9bdbd, 'fibro', 0xe6e5df, 0, 0x8a8d8f); solido(p, x0, x1, z0, z1, -1, 4.6)
def murobaixo(p): p.mat('reboco', 0xd9d7d0, 3); [p.cx(a, b, p.low, 1.0, -.18, 0, 0, 't') for a, b in ((0, p.L * .55), (p.L * .55 + 6, p.L))]; [solido(p, a, b, -.18, 0, -.8, 1.0) for a, b in ((0, p.L * .55), (p.L * .55 + 6, p.L))]
def tapume(p): p.mat('enrolar', 0xe2e2dc, 1); p.cx(0, p.L, p.low, 2.2, -.06, 0, 0, 't'); solido(p, 0, p.L, -.08, 0, -.8, 2.2)
