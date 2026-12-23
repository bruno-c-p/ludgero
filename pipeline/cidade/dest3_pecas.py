# Peças dos lugares de destaque da Dona Gertrudes, Walter Buss e Turíbio Schmidt (prefeitura, garagem de ônibus, posto, creche, ginásio, clínica), pelas fichas de junho de 2025.
from bairro_destaque import *
VP, VT, AZM, AMC, VIN, BLC = 0x3f7a55, 0x2f6b4a, 0x2a2f7a, 0xe0c840, 0x7a2433, 0xa9adb2 # verde público, tela verde, azul-marinho e amarelo da creche, vinho, bloco de cimento
def telav(p, x0, x1, y0, y1, c=VT, z=-.07, U=2.5): # tela com postes; acompanha o chão peça a peça
    n, w, k = cabe(x1 - x0, U); y0, y1 = round(y0, 2), round(y1, 2)
    def poste(): p.mat('liso', c); p.cx(-.03, .03, y0 - .3, y1 + .04, -.03, .03, 0, 'bt')
    def f(): poste(); [qd(p, 0, U, y - .014, y + .014) for y in (y0 + .04, y1)]; [fio(p, x, y0 + .04, y1, .005) for x in np.linspace(0, U, 12)[1:-1]]; [qd(p, 0, U, y - .005, y + .005) for y in np.arange(y0 + .3, y1 - .1, .3)]
    with perto(): [p.peca(('tlv', y0, y1, c), x0 + i * w, 0, z, f, esp(k)) for i in range(n)]; p.peca(('tlp', y0, y1, c), x1, 0, z, poste)
def arrimo(p, x0, x1, h, ht=1.2, c=BLC, mat='tijolo'): muro(p, x0, x1, h, c, mat, sol=0, capa=0xa9a59b if mat != 'tijolo' else None); telav(p, x0, x1, h + .02, h + ht); solido(p, x0, x1, -.14, 0, -.5, h + ht) # muro de blocos com tela verde em cima
def tiras(w, m, passo, y, lw, lh, k='b', **q): n = max(1, int((w - 2 * m + passo - lw) / passo)); a = (w - (n - 1) * passo - lw) / 2; return [dict(k=k, x=a + i * passo, y=y, w=lw, h=lh, **q) for i in range(n)]
def bolona(p, x, z, r=.7): # cipreste podado em bola
    p.peca(('bln', r), x, 0, z, lambda: (p.mat('madeira', 0x6b5644), p.cx(-.06, .06, -.3, .7, -.06, .06, 0, 'bc'), bola(p, 0x49663a, r, r * 1.9, .5, sd=3), bola(p, 0x49663a, r * .8, r * .7, .3, sd=4)))
def haste(p, x, z, h, r=.05, c=0xc9cccc): p.mat('zinco', c); p.tubo([(x, -.4, z), (x, h, z)], [r, r * .6], 6, 0, 1); solido(p, x - .1, x + .1, z - .1, z + .1, -1, h)
def bandeiras(p, X, z, h=6.5): # três mastros: Brasil, estado e município, só as cores
    for x, (c, q) in zip(X, ((0x2f8a4c, 0xe0c840), (0xc23b34, 0xe6e6e0), (0x3d63a8, 0xe6e6e0))):
        haste(p, x, z, h)
        with duas(): p.mat('liso', c); regua(p, x + .05, x + 1.35, h - 1., h - .1, z); p.mat('liso', q); regua(p, x + .38, x + 1.02, h - .8, h - .3, z + .012)
def painelvidro(p, x0, x1, y0, y1, c, n, m=1, z=.03, cx=0xb9bdc0): # pano de vidro com montantes
    p.mat('tijovidro', c); qd(p, x0, x1, y0, y1, z); p.mat('alu', cx); aro(p, x0, x1, y0, y1, .07, z + .02); [qd(p, x - .03, x + .03, y0 + .05, y1 - .05, z + .02) for x in np.linspace(x0, x1, n + 1)[1:-1]]; [qd(p, x0 + .05, x1 - .05, y - .03, y + .03, z + .018) for y in np.linspace(y0, y1, m + 1)[1:-1]]
def no_lote(B, id, nome, D, fn, z=0., m=0., **k): # obra no quadro do lote: em rua curva a frente reta fica toda atrás da divisa; z = recuo, m = folga dos lados
    l = next(l for l in B.lotes if l.id == id); return no_mapa(nome, l.w(m, -z), l.w(l.L - m, -z), l.D if D is None else D, fn, **k) # D None = o fundo do lote inteiro, como a frente do gerador
# ---------- prefeitura (d1) ----------
def prefeitura(p): # frente de 26 m com torreão na entrada e ala comprida para trás (planta do mapa)
    L, D = p.L, p.D; H = 6.7; c = 0xe6e5de; t = 0x6b4b3d; e = lambda w, m=1.: [dict(v, r=1) for y in (1.1, 4.2) for v in tiras(w, m, 2.6, y, .7, 1.5, 'c')]; ax0, ax1, az0, az1 = 16.7, 32.2, -51.4, -9.6; x0, x1 = 10.9, 16.7
    f = [v for v in tiras(L, .8, 1.95, 1., .7, 1.6, 'c', c=0xe4e4e0) + [v for v in tiras(L, .8, 1.95, 4.1, .7, 1.6, 'c', c=0xe4e4e0) if v['x'] > x1] if not x0 - .8 < v['x'] < x1 + .1]
    caixa(p, (0, L, -D, 0, H), c, dict(a=f, d=e(D), e=e(D), f=e(16.5)), barra=(VP, .8)); caixa(p, (ax0, ax1, az0, az1, H), c, dict(d=e(az1 - az0), e=[v for v in e(az1 - az0) if v['x'] < 38.5], f=e(ax1 - ax0)), barra=(VP, .8))
    for a, b, z0, z1, F in ((0, L, -D, 0, 'aef'), (ax0, ax1, az0, az1, 'adef')): # faixa verde entre os pisos
        for q in F:
            with p.lado(q, a, b, z0, z1): p.mat('reboco', VP, 5); w = b - a if q in 'af' else z1 - z0; p.cx(0, w, 3.1, 3.55, 0, .06, 0, 't')
    quatro_aguas(p, 0, L, -D, 0, H + .16, 2.3, .7, t, calhas=0); quatro_aguas(p, ax0, ax1, az0, az1, H + .16, 2.7, .7, t, calhas=0); solido(p, 0, L, -D, 0, -1, H); solido(p, ax0, ax1, az0, az1, -1, H)
    with p.em(mv(x0, 0, 1.2)): caixa(p, (0, x1 - x0, -5.4, 0, 9.2), c, dict(a=[dict(k='V', x=1.7, y=.02, w=2.4, h=2.6, c=0x5a5d61)] + [dict(k='c', x=x, y=4.1, w=.7, h=1.6, c=0xe4e4e0) for x in (1., 2.55, 4.1)]), barra=(VP, .8)); quatro_aguas(p, 0, x1 - x0, -5.4, 0, 9.36, 1.7, .6, t, calhas=0); p.mat('reboco', VP, 5); p.cx(-.04, x1 - x0 + .04, 3.1, 3.55, -.5, .06, 0, 't'); p.cx(-.04, x1 - x0 + .04, 8.6, 9.0, -5.44, .06, 0, ''); p.mat('concreto', 0xb9b5aa); p.cx(.9, 4.9, 2.75, 2.95, 0, 2., 0, 't'); [p.cx(.6 - i * .3, 5.2 + i * .3, -1., .0 - i * .16, 0, 1.6 + i * .34, 0, 'tb') for i in range(3)]; solido(p, 0, x1 - x0, -5.4, 0, H, 9.2)
    for s, y in (('PREFEITURA MUNICIPAL', 5.1), ('DE SÃO LUDGERO', 4.1)): texto(p, s, 5.5, y, .62, .02, 0x6a4a38, larg=9.2 if len(s) > 15 else 6.6, grosso=.02) # a ficha só lê o fim; o começo é o nome do prédio no mapa
def patio_pref(p): # brita dos dois lados da calçada de entrada, bolas de cipreste e três carros; x como na fachada
    L = p.L; tapete(p, -2, 12.4, -.4, 15, 'concreto', 0x9c968a, .1, 5); tapete(p, 17.2, L, -.4, 11, 'concreto', 0x9c968a, .1, 5); [bolona(p, x, 2.2, r) for x, r in ((1.5, .7), (4.6, .7), (7.7, .7), (19.2, .7), (22.2, .7), (25.2, .7))]; [carro(p, x, 9, r, c) for x, r, c in ((1.5, math.pi / 2, 0xe0e0dc), (4.6, -math.pi / 2, 0x3a3f46), (10., math.pi / 2, 0xb9bcbd))]
def mureta_pref(p): # mureta baixa verde e amarela na beira da rua
    L = p.L; muro(p, 0, L, .55, VP, capa=0); 
    with p.em(mv(0, 0, .012)): X = cortes(p, L); p.mat('reboco', 0xd9b63a, 5); p.fita(np.array([[(x, .3, 0), (x, .56, 0)] for x in X]), X, [0, .26])
# ---------- garagem de ônibus (d3) ----------
def onibus(p, x, z, r, c, y=0.): # ônibus de 9,6 m, sem marca; amarelo leva a faixa preta
    def f():
        l, w = 4.8, 1.22; p.mat('alu', c); p.cx(-l, l, .42, 2.95, -w, w, .12, ''); p.mat('liso', 0xdfe0dc if c != 0xe2e3df else 0xcfd2d0); p.cx(-l + .5, l - 1.2, 2.93, 3.06, -.9, .9, 0, 'b'); p.mat('liso', 0x23262a if c != 0xe2e3df else 0x3f6f9e)
        for s in (0, 1):
            with p.em(mv(0, 0, 0, s * math.pi)): p.mat('liso', 0x23262a if c != 0xe2e3df else 0x3f6f9e); qd(p, -l + .1, l - .1, 1.12, 1.34, w + .012); p.mat('vidro', 0xffffff, 41.5, 2, 1); qd(p, -l + .35, l - .35, 1.62, 2.5, w + .014); p.mat('alu', c); [qd(p, q - .05, q + .05, 1.6, 2.52, w + .02) for q in np.linspace(-l + .35, l - .35, 8)[1:-1]]
        for s in (1, -1):
            with p.em(mv(s * (l + .012), 0, 0, s * math.pi / 2)): p.mat('vidro', 0xffffff, 41.5, 2, 1); qd(p, -1.05, 1.05, 1.45, 2.6, 0); p.mat('liso', 0x2a2c2e); qd(p, -1.1, 1.1, .45, .75, .004); p.mat('liso', 0xe6e6e0 if s > 0 else 0x9c2f28); [qd(p, q - .16, q + .16, .85, 1.05, .006) for q in (-.85, .85)]
            for a in (-2.7, 2.9): p.mat('borracha', 0x1c1d1f); p.tubo([(a, .48, s * .9), (a, .48, s * 1.235)], .48, 10, 0, 1); p.mat('zinco', 0xa9acae); p.tubo([(a, .48, s * 1.2), (a, .48, s * 1.25)], .24, 8, 0, 1)
    p.peca(('oni', c), x, y, z, f, mv(0, 0, 0, r)); a, b = (4.8, 1.22) if abs(math.cos(r)) > .7 else (1.22, 4.8); solido(p, x - a, x + a, z - b, z + b, -1, y + 2.9)
def garagem(p, l, c): # cobertura reta de chapa sobre pilares brancos de pé verde, trecho fechado na esquerda, ônibus de frente para a rua
    L, D = c['w'], c['d']; H = 4.9; w = 0xe4e3dc; k = 14.; n = 7; e = (L - k) / n
    p.mat('concreto', 0xa39f95); p.cx(0, L, p.low, 0, -D, 0, 0, 'b'); solido(p, 0, L, -D, 0, p.low, .02)
    caixa(p, (0, k, -D, 0, H), w, dict(a=[dict(k='A', x=1.2, y=.02, w=1., h=2.2, c=VP)] + [dict(k='b', x=x, y=2.2, w=1.6, h=.8) for x in (3.4, 6.2)] + [dict(k='G', x=9., y=.02, w=3.8, h=3.4, c=0x8f9698, pt=1)], e=tiras(D, 1.5, 3.6, 2.4, 1.6, .8, r=1)), barra=(VP, 1.), y0=0); solido(p, 0, k, -D, 0, -1, H)
    with p.em(mv(k, 0, -D + .2)): par(p, L - k, 0, H, w, barra=(VP, 1.)); solido(p, 0, L - k, -.2, 0, -1, H)
    with p.lado('f', k, L, -D, 0): par(p, L - k, p.low, H, w)
    for i in range(n + 1):
        for z in (-.25, -D * .55):
            x = min(k + i * e, L - .2)
            if i == 0: continue
            p.mat('reboco', w, 5); p.cx(x - .18, x + .18, 1.0, H, z - .18, z + .18, 0, 'bc'); p.mat('reboco', VP, 5); p.cx(x - .2, x + .2, 0, 1.0, z - .2, z + .2, 0, 'b'); solido(p, x - .2, x + .2, z - .2, z + .2, -1, H)
    p.mat('zinco', 0x8b9092); p.cx(k, L, H - .3, H - .1, -.35, -.15, 0, 'c'); p.cx(k, L, H - .3, H - .1, -D * .55 - .1, -D * .55 + .1, 0, 'c'); p.mat('fibro', 0xb6bbbd); p.cx(-.4, L + .4, H, H + .5, -D - .3, 1.3, 0, 'b')
    with perto(): p.mat('zinco', 0x7f8587); p.quad((-.4, H, -D - .3), (L + .4, H, -D - .3), (L + .4, H, 1.3), (-.4, H, 1.3))
    AO, BO = 0xe0a92c, 0xe2e3df
    for i, q in ((0, AO), (1, AO), (2, BO), (3, AO), (4, BO), (5, AO)): onibus(p, k + (i + .5) * e, -6.2, -math.pi / 2, q)
def frente_garagem(p): # recuo de bloquete, mureta de cimento de pé verde com os vãos dos ônibus, banco e placa verdes (a placa a ficha não lê)
    L = p.L; tapete(p, 0, L, -6.4, .02, 'ladrilho', 0x8f8b84, .12, 5)
    for a, b in ((0, 8.4), (14.2, 17), (29, 33), (44.5, 48.5), (59.5, L)): muro(p, a, b, 1., 0xaeaaa0); muro(p, a, b, .4, VP, capa=None, z=.02, sol=0)
    p.mat('liso', VP); p.cx(1.4, 3.6, .42, .5, -2.1, -1.6, 0); p.cx(1.4, 3.6, .6, 1., -2.15, -2.09, 0); [p.cx(x - .05, x + .05, -.2, .42, -2.05, -1.65, 0, 'bc') for x in (1.7, 3.3)]; solido(p, 1.4, 3.6, -2.15, -1.6, -.5, .6)
    x = 6.2; [haste(p, q, -1.1, 2.3, .04) for q in (x - .7, x + .7)]; p.mat('liso', VP); p.cx(x - .9, x + .9, 1.3, 2.4, -1.05, -.99, 0); recado(p, x - .7, x + .7, 1.5, 2.25, -.985, 0xdfe3dc, 3)
# ---------- unidades públicas (d4, d5, d6) ----------
def posto_d4(p, l, c): # blocos brancos de platibanda, cada um numa altura, faixa de janelinhas no alto
    Q = sorted(c['corpos'] or [(0, c['w'], -c['d'], 0)], key=lambda q: -(q[1] - q[0]) * (q[3] - q[2])); w = 0xe6e4dd
    for i, q in enumerate(Q):
        H = (4.2, 3.5, 3.8)[i % 3]; W, D = q[1] - q[0], q[3] - q[2]; J = lambda v, r=0: tiras(v, .8, 1.5, 2.25, 1.1, .6, c=0x8f9698, r=r); caixa(p, (*q, H), w, dict(a=[v for v in J(W) if i or not W / 2 - 2.4 < v['x'] < W / 2 + 1.2] + ([dict(k='V', x=W / 2 - 1.1, y=.02, w=2.2, h=2.4, c=0x8f9698)] if not i else []), d=J(D, 1), e=J(D, 1), f=J(W, 1)), suj=.6); plat(p, *q, H, .8, w, forro=0, capa=0xa9aeb0); solido(p, *q, -1, H + chao_plat(.8))
        if not i: x = (q[0] + q[1]) / 2; p.mat('reboco', 0xd9d8d2, 5); p.cx(x - 1.9, x + 1.9, 2.65, 2.85, q[3], q[3] + 1.5, 0, 't')
def patio_d4(p): L = p.L; tapete(p, 0, 12.4, -24, -.3, 'concreto', 0x66686a, .15, 5); tapete(p, 12.4, L - 13, -4, -.3, 'concreto', 0x66686a, .15, 5); tapete(p, L - 13, L, -24, -.3, 'concreto', 0x66686a, .15, 5); [carro(p, x, z, r, k, .16) for x, z, r, k in ((3.4, -10, 0, 0xe0e0dc), (3.4, -13, 0, 0xb9bcbd), (L - 4, -12, math.pi, 0x3a3f46))]
def publico_d5(p, l, c): # volume bege alto, entrada de vidro sob marquise, placa azul sem leitura
    L, D = c['w'], c['d']; H = 5.3; k = 0xd6c3a0; caixa(p, (0, L, -D, 0, H), k, dict(a=[dict(k='V', x=L / 2 - 1, y=.02, w=2., h=2.5, c=0xd4d6d6)], d=tiras(D, 1., 2.6, 2., 1.4, .9, r=1), e=tiras(D, 1., 2.6, 2., 1.4, .9, r=1)), suj=.6); plat(p, 0, L, -D, 0, H, .7, k, forro=0, capa=0xb9aa8c); solido(p, 0, L, -D, 0, -1, H + chao_plat(.7)); p.mat('reboco', 0xc4b08c, 5); p.cx(L / 2 - 1.8, L / 2 + 1.8, 2.75, 2.95, 0, 1.6, 0, 't'); p.mat('liso', 0x2f5fa3); p.cx(L / 2 - 1.7, L / 2 + 1.7, 3.5, 4.5, 0, .08, 0, 't'); recado(p, L / 2 - 1.4, L / 2 + 1.4, 3.65, 4.35, .08, 0xe4e6e6, 2)
def publico_d6(p, l, c): # branco com pé, faixa e platibanda vinho, janelas com grade
    L, D = c['w'], c['d']; H = 3.6; w = 0xe8e6e0; J = lambda v, r=0: tiras(v, 1., 3., 1.05, 1.8, 1.25, 'c', r=r, g=0 if r else 1, gc=0xe4e4e0); caixa(p, (0, L, -D, 0, H), w, dict(a=[v for v in J(L) if not L / 2 - 2.9 < v['x'] < L / 2 + 1.1] + [dict(k='V', x=L / 2 - 1, y=.02, w=2., h=2.3, c=0xd4d6d6)], d=J(D, 1), e=J(D, 1), f=J(L, 1)), barra=(VIN, .7), suj=.6); plat(p, 0, L, -D, 0, H, .9, w, forro=0, capa=VIN); solido(p, 0, L, -D, 0, -1, H + chao_plat(.9)); p.mat('reboco', VIN, 5)
    for q in 'ade':
        with p.lado(q, 0, L, -D, 0): p.cx(0, L if q == 'a' else D, H - .1, H + .22, 0, .05, 0, 't')
    p.cx(L / 2 - 1.9, L / 2 + 1.9, 2.5, 2.75, 0, 1.7, 0, 't'); [p.cx(x - .1, x + .1, p.low, 2.5, 1.45, 1.65, 0, 'bc') for x in (L / 2 - 1.75, L / 2 + 1.75)]; [solido(p, x - .1, x + .1, 1.45, 1.65, -1, 2.5) for x in (L / 2 - 1.75, L / 2 + 1.75)]
def torrinha(p, x, z, h, c, g=AMC): # torre de brinquedo com telhadinho
    p.mat('liso', g); [p.cx(x + i - .05, x + i + .05, -.3, h + 1.5, z + j - .05, z + j + .05, 0, 'bc') for i in (-.7, .7) for j in (-.7, .7)]; p.mat('liso', 0xb9a98c); p.cx(x - .8, x + .8, h - .08, h, z - .8, z + .8); y = h + 1.5; q = [np.array(v) for v in ((x - 1, y, z + 1), (x + 1, y, z + 1), (x + 1, y, z - 1), (x - 1, y, z - 1))]; T = np.array((x, y + .9, z)); p.mat('liso', c)
    for i in range(4): a, b = q[i], q[(i + 1) % 4]; m = nz(np.cross(b - a, T - a)); r = np.array([0, -.03, 0]); p._p([a, b, T], [m] * 3, [(0, 0), (1, 0), (.5, 1)], [(0, 1, 2)]); p._p([a + r, b + r, T + r], [-m] * 3, [(0, 0), (1, 0), (.5, 1)], [(0, 2, 1)])
    p.mat('liso', c); [p.cx(*v, 0, '') for v in ((x - .7, x + .7, h + .1, h + .7, z - .74, z - .69), (x - .7, x + .7, h + .1, h + .7, z + .69, z + .74))]; solido(p, x - .75, x + .75, z - .75, z + .75, -1, h)
def escorrega(p, x, z, h, c, s): # calha reta, desce para s
    t = [(0, h), (.3, h), (h * 1.4, .4), (h * 1.4 + .7, .3)]; pf = [(-.3, .24), (-.3, 0), (.3, 0), (.3, .24)]; A = np.array([[(x + s * a, y + dy, z + s * dz) for dz, dy in pf] for a, y in t]); p.mat('liso', c); p.fita(A, [0, 1, 3, 4], [0, .3, .9, 1.2]); p.fita(A - [0, .025, 0], [0, 1, 3, 4], [0, .3, .9, 1.2], inv=1); q = sorted((x, x + s * (h * 1.4 + .7))); solido(p, *q, z - .3, z + .3, -1, .5)
def balanco(p, x, z, c, w=3.2):
    p.mat('liso', c); [p.tubo([(q, -.2, z - .9), (q, 2.3, z), (q, -.2, z + .9)], .045, 6) for q in (x, x + w)]; p.tubo([(x, 2.3, z), (x + w, 2.3, z)], .045, 6); [solido(p, q - .1, q + .1, z - .9, z + .9, -1, 2) for q in (x, x + w)]
    for q in (x + w * .3, x + w * .7): p.mat('zinco', 0x9a9da0); [p.tubo([(v, 2.28, z), (v, .55, z)], .011, 3) for v in (q - .2, q + .2)]; p.mat('liso', 0x3f6fc0); p.cx(q - .25, q + .25, .5, .55, z - .14, z + .14)
def tunel(p, x0, x1, z, c, r=.6): # tubo de engatinhar, aberto nas pontas
    a = np.linspace(-math.pi * .15, math.pi * 1.15, 13); p.mat('liso', c); R = lambda k: np.array([[(x, r * .9 + k * math.sin(t), z + k * math.cos(t)) for t in a] for x in (x0, x1)]); p.fita(R(r), [0, x1 - x0], a * r); p.fita(R(r - .05), [0, x1 - x0], a * r, inv=1); solido(p, x0, x1, z - r, z + r, -1, r * 1.8)
def girassol(p, x, z, h=2.3): # flor de chapa no poste
    p.mat('liso', 0x3f8a4a); p.cx(x - .05, x + .05, -.3, h, z - .05, z + .05, 0, 'bc'); p.mat('liso', 0xe8bf2c)
    with duas(): [regua(p, x + math.cos(a) * .42 - .15, x + math.cos(a) * .42 + .15, h + math.sin(a) * .42 - .15, h + math.sin(a) * .42 + .15, z + .06) for a in np.arange(8) * math.pi / 4]
    p.mat('liso', 0x5b3a24); p.tubo([(x, h, z + .03), (x, h, z + .12)], .3, 10, 0, 1)
def parquinho(p): # escorregador azul, túnel verde, girassol; balanço e gira-gira deduzidos
    L = p.L; tapete(p, .3, L - .3, -9.6, -.6, 'concreto', 0xc4a878, .13, 5); torrinha(p, 5., -3.4, 1.5, 0xc9473a); escorrega(p, 5.8, -3.4, 1.5, 0x2f6fc0, 1); tunel(p, 1., 4., -7.6, 0x3f9a55); girassol(p, 1.5, -2.2); girassol(p, L - 1.6, -8.6, 1.9); balanco(p, 9.8, -6.6, 0xc9553f); p.mat('liso', AMC); p.tubo([(6.6, .02, -7.6), (6.6, .4, -7.6), (6.6, .48, -7.6)], [.15, .9, .9], 12, 0, 1); solido(p, 5.8, 7.4, -8.4, -6.8, -1, .5)
# ---------- palmeiral e galpão aberto (e5 da Gertrudes = d1 da Walter Buss) ----------
def galeria(p, l, c): # galpão comprido aberto: pilares brancos, telha escura
    L, D = c['w'], c['d']; H = 3.5; w = 0xe8e6e0; p.mat('concreto', 0xa39f95); p.cx(-.3, L + .3, p.low, 0, -D, .3, 0, 'b'); solido(p, 0, L, -D, 0, p.low, 0.02)
    duas_aguas(p, 0, L, -D, 0, H, 1.9, .8, 0x54443d, 'telha', w, 0, 0xe0ded6); p.mat('reboco', w, 5); [p.cx(0, L, H - .35, H, z - .1, z + .1, 0, 'c') for z in (-.15, -D + .15)]
    with p.em(mv(0, 0, -D + .3)): par(p, L * .4, 0, H, w); solido(p, 0, L * .4, -.2, 0, -1, H)
    with p.lado('f', 0, L * .4, -D, 0): par(p, L * .4, p.low, H, w)
    n = 6
    for i in range(n + 1):
        for z in (-.15, -D + .15): x = min(max(L * i / n, .17), L - .17); p.mat('reboco', w, 5); p.cx(x - .17, x + .17, 0, H - .35, z - .17, z + .17, 0, 'bc'); solido(p, x - .17, x + .17, z - .17, z + .17, -1, H)
    with perto(): p.mat('liso', 0xe2e0d8); p.quad((0, H, -D), (L, H, -D), (L, H, 0), (0, H, 0))
def palmeiral(p, P, corta=()): # arrimo de blocos de pedra clara com tela verde e as palmeiras-imperiais; P = (x, z, tamanho)
    L = p.L; tapete(p, 0, L, -p.D, -.2, 'grama', 0x86985c, .1, 6); a = 0.
    for u, v in (*corta, (L, L)): u - a > .3 and arrimo(p, a, u, 1.2, 1.3, 0xc6c0b0, 'pedra'); v > u and portao2(p, u + .05, v - .05, 2.2, VT, 'x', -.1, 2); a = v
    [planta(p, 'palm', x, z, s) for x, z, s in P]
# ---------- estacionamento coberto (e36) ----------
def coberto(p): # cobertura verde-escura reta sobre pilares brancos, em dois panos por causa da rua de serviço
    L = p.L; y = 3.9; V = 0x2f5a4a
    for a, b in ((1.5, 34.), (45., L - 1.5)):
        p.mat('fibro', V); p.cx(a, b, y + .3, y + .42, -5.6, .4, 0, 'b'); p.mat('liso', V); p.cx(a - .05, b + .05, y - .1, y + .46, .4, .5, 0, ''); p.cx(a - .05, b + .05, y - .1, y + .46, -5.7, -5.6, 0, ''); [p.cx(x - .05, x + .05, y - .1, y + .46, -5.6, .4, 0, '') for x in (a, b)]
        with perto(): p.mat('zinco', 0x6f8a7e); p.quad((a, y + .3, -5.6), (b, y + .3, -5.6), (b, y + .3, .4), (a, y + .3, .4))
        n = max(2, round((b - a) / 5.4))
        for i in range(n + 1):
            for z in (-.1, -5.2): x = a + .3 + (b - a - .6) * i / n; p.mat('liso', 0xe4e4df); p.cx(x - .09, x + .09, p.low, y + .3, z - .09, z + .09, 0, 'bc'); solido(p, x - .1, x + .1, z - .1, z + .1, -2, y)
def frente_coberto(p):
    with p.em(mv(0, 0, -1.2)): frente_coberto_(p)
def frente_coberto_(p): # mureta de blocos com tela, piso, carros parados, palmeirinhas em trios, poste com transformador
    L = p.L; tapete(p, .2, L - .2, -8.8, -.25, 'concreto', 0x8f8c86, .1, 5); arrimo(p, 0, 35.8, 1., 1.2); arrimo(p, 43.6, L, 1., 1.2); [carro(p, x, -5.9, r, c, .11) for x, r, c in ((4.2, math.pi / 2, 0xe0e0dc), (7., math.pi / 2, 0x8c2f2b), (12.4, -math.pi / 2, 0xb9bcbd), (20.2, math.pi / 2, 0x3a3f46), (25.6, math.pi / 2, 0xe0e0dc), (48., -math.pi / 2, 0x5b6f86), (51., math.pi / 2, 0xb9bcbd))]
    [planta(p, 'palm', x + a, -1.1 - b, s) for x in (9.6, 17.6, 31.5, 46.) for a, b, s in ((0, 0, .5), (.9, .5, .42), (-.8, .6, .4))]
    x = 28.4; p.mat('concreto', 0xa7a398); p.tubo([(x, -.5, -1.), (x, 9.5, -1.)], [.18, .11], 7, 0, 1); p.mat('madeira', 0x5b4e42); p.cx(x - 1.1, x + 1.1, 8.9, 9.02, -1.07, -.93); p.mat('liso', 0x9aa4a8); p.tubo([(x + .5, 6.6, -1.), (x + .5, 7.7, -1.)], .36, 10, 0, 1); solido(p, x - .18, x + .18, -1.18, -.82, -1, 9)
def vidroazul(p): # prédio de vidro azul e cinza no fundo; tamanho do mapa, altura deduzida
    L, D = p.L, p.D; H = 6.6; g = 0x8d9296; caixa(p, (0, L, -D, 0, H), g, suj=.5); plat(p, 0, L, -D, 0, H, .9, g, forro=0, capa=0x6f7477); solido(p, 0, L, -D, 0, -1, H + chao_plat(.9)); painelvidro(p, 1., L - 7, .5, H - .4, 0x4c7fb0, 9, 3); painelvidro(p, L - 5.6, L - 1.2, .1, 2.8, 0x3d6791, 3)
    with p.lado('e', 0, L, -D, 0): painelvidro(p, 1., D - 1, .9, H - .4, 0x4c7fb0, 4, 3)
    with p.lado('d', 0, L, -D, 0): painelvidro(p, 1., D - 1, .9, H - .4, 0x4c7fb0, 4, 3)
# ---------- ginásio da associação (e38) e entrada (e39) ----------
def ginasio38(p, l, c): # corpos creme de telha escura no alto do talude, faixa de janelas azuis, pé de blocos
    L, D = c['w'], c['d']; k = 0xe2d6bc; menor = min(L, D) < 6; H = 3.4 if menor else 5.2; caixa(p, (0, L, -D, 0, 0), BLC, mat='tijolo'); caixa(p, (0, L, -D, 0, H), k, y0=0, suj=.6); t = 0x4f423c
    for q in 'adef':
        w = L if q in 'af' else D
        with p.lado(q, 0, L, -D, 0): w > 7 and painelvidro(p, .8, w - .8, H - 1.75, H - .55, 0x3f78b8, max(2, round(w / 2.2)), 1, cx=0xdadcd8)
    if menor: meia(p, 0, L, -D, 0, H, .9, .4, t, 'telha', k, 2)
    else: duas_aguas(p, 0, L, -D, 0, H, min(L, D) * .16, .6, t, 'telha', k, int(D > L), 0xdedbd2)
    solido(p, 0, L, -D, 0, p.low, H)
def cercacampo(p, luz=(.2, .8)): # alambrado verde e refletores na beira do campo; o gramado, as linhas e as traves o jogo já tem
    L = p.L; telav(p, 0, L, .1, 3.2, z=0); solido(p, 0, L, -.05, .05, -1, 3.2); [refletor(p, L * k, .7, 9, -1) for k in luz]
def renque(p, X, z=-1.4): tapete(p, 0, p.L, -4.2, -.1, 'grama', 0x86985c, .1, 5); [planta(p, 'palm', x, z, 1.25 + .1 * (i % 3)) for i, x in enumerate(X)]
TOTEM = 24.6
def entrada_norte(p): # renque de palmeiras, arrimo subindo junto da rampa e o totem azul e branco
    renque(p, np.arange(5.5, p.L - 1, 6.))
    with p.em(mv(0, 0, -3.6)): arrimo(p, 18., p.L, 1.8, 1.1)
    with p.em(mv(TOTEM, 0, 0)): # depois da casa e da trave que o mapa tem na esquina
        p.mat('liso', 0xe4e6e4); p.cx(1.1, 3.9, -.4, .5, -1.9, -1.3, 0, 'b'); p.mat('liso', 0x1f3566); p.cx(1.3, 3.7, .5, 3.6, -1.8, -1.4, 0, 'b'); p.mat('liso', 0xe4e6e4); p.cx(1.28, 3.72, 2.95, 3.1, -1.82, -1.38, 0, ''); texto(p, 'Associação', 2.5, 2.3, .34, -1.39, 0xf0f0ec, larg=2.05, grosso=.012); texto(p, 'Cegero', 2.5, 1.6, .5, -1.39, 0xf0f0ec, larg=1.95, grosso=.016); solido(p, 1.1, 3.9, -1.9, -1.3, -1, 3.6)
# ---------- Turíbio: subestação (e15), creche (d17), Bruning (d20, e17) ----------
def subestacao15(p): # muro branco com portão de chapa e frontão de tela; os transformadores estão na esquina (junhonw2)
    L = p.L; w = 0xe2e1da; tapete(p, 0, L, -8.8, -.2, 'concreto', 0x99958b, .1, 4); a, b = L - 5.6, L - .8; muro(p, 0, a, 2., w); muro(p, b, L, 2., w); portao2(p, a, b, 2.2, 0x8f9698, 'c', -.1, 2); p.mat('zinco', 0x8b9092)
    for x in (a, b): p.cx(x - .06, x + .06, -.4, 2.5, -.12, 0, 0, 'b')
    m = (a + b) / 2; p.tubo([(a, 2.35, -.06), (b, 2.35, -.06)], .04, 5); p.tubo([(a, 2.35, -.06), (m, 3.5, -.06), (b, 2.35, -.06)], .04, 5); p.mat('zinco', 0xa3a8aa); [fio(p, x, 2.35, 2.35 + 1.15 * (1 - abs(x - m) / (m - a)), .007, -.06) for x in np.linspace(a, b, 15)[1:-1]]; [qd(p, m - (m - a) * (1 - k), m + (m - a) * (1 - k), 2.35 + 1.15 * k - .007, 2.35 + 1.15 * k + .007, -.06) for k in (.25, .5, .75)]
def casinha15(p): L, D = p.L, p.D; w = 0xe6e5df; caixa(p, (0, L, -D, 0, 2.9), w, dict(a=[dict(k='A', x=L / 2 - .5, y=.02, w=1., h=2.1, c=0x8f9698)], e=[dict(k='b', x=1.2, y=1.8, w=1.2, h=.6, r=1)])); duas_aguas(p, 0, L, -D, 0, 2.9, 1.1, .4, 0xdfe1df, 'fibro', w, 1, 0xe0e0da); solido(p, 0, L, -D, 0, -1, 2.9)
def creche(p): # dois blocos baixos de frontão amarelo e telha azul-marinho, pórtico de pilares amarelos com o letreiro, ligação coberta
    L, D = p.L, p.D; w = 0xe8e7e1; T = 0x343f78; VM_ = 0xc23b34
    for z1, z0, x1, h in ((0, -12.5, L, 3.4), (-16.5, -D, L, 3.2)):
        J = [dict(k='c', x=x, y=1.05, w=2., h=1.2, c=0xe4e4e0) for x in (1.2, 4.4, 9.6, 12.8)] if z1 == 0 else []; S = tiras(z1 - z0, 1., 3., 1.05, 1.8, 1.2, 'c', r=1); caixa(p, (0, x1, z0, z1, h), w, dict(a=J + ([dict(k='V', x=7.2, y=.02, w=1.8, h=2.3, c=VM_)] if z1 == 0 else [dict(k='A', x=8, y=.02, w=1., h=2.1, c=VM_)]), d=S, e=S, f=tiras(x1, 1., 3.4, 1.05, 1.8, 1.2, 'c', r=1)), barra=(AZM, 1.), suj=.4)
        duas_aguas(p, 0, x1, z0, z1, h, 2.1, .6, T, 'fibro', AMC, 1, AMC); solido(p, 0, x1, z0, z1, -1, h); p.mat('reboco', VM_, 5); p.cx(0, x1, h - .32, h - .06, z1, z1 + .05, 0, 't'); p.mat('liso', AZM); p.tubo([(x1 / 2, h + .9, z1 - .02), (x1 / 2, h + .9, z1 + .05)], .5, 14, 0, 1)
    p.mat('fibro', T); p.cx(6.6, 10.4, 2.7, 2.8, -16.5, -12.5, 0, 'b'); [(p.mat('liso', AMC), p.cx(x - .08, x + .08, p.low, 2.7, -14.6, -14.4, 0, 'bc')) for x in (6.8, 10.2)]
    a, b = 4.6, 12.; p.mat('reboco', AMC, 5) # pórtico
    for x in (a, b): p.cx(x - .22, x + .22, p.low, 3.5, 4., 4.44, 0, 'bc'); solido(p, x - .22, x + .22, 4., 4.44, -1, 3.5)
    p.cx(a - .3, b + .3, 2.75, 3.75, 4.02, 4.42, 0, ''); texto(p, 'CENTRO DE EDUCAÇÃO INFANTIL', (a + b) / 2, 3.08, .36, 4.43, 0xf4f3ec, larg=6.7, grosso=.02); p.mat('concreto', 0xa39f95); p.cx(a, b, p.low, -.02, 0, 4.4, 0, 'tb'); duas_aguas(p, a - .2, b + .2, 0, 4.4, 3.75, 1.2, .3, T, 'fibro', AMC, 1, AMC)
def frente_creche(p): # mureta branca com gradil azul-marinho, mastros, pátio pintado e brinquedos
    L = p.L; piso(p, 0, L, -40, -.2, 'concreto', 0xa7a39a, .1, passo=6)
    for (a, b), c in zip(((13.2, 15.9), (15.9, 18.6)), (0x5b8fc4, 0xd9b63a)): tapete(p, a, b, -7.2, -.8, 'concreto', c, .13, 4)
    for a, b in ((0, 5.2), (10.2, L)): muro(p, a, b, .6, 0xe4e3dc, sol=0); grade2(p, a, b, .66, 2.0, AZM, 'v'); solido(p, a, b, -.14, 0, -.5, 2.)
    portao2(p, 5.25, 10.15, 2., AZM, 'v', -.1, 2); bandeiras(p, (1.1, 2.6, 4.1), -2.)
    with p.em(mv(0, 0, 0)): torrinha(p, 16.4, -5.6, 1.2, 0xc23b34, 0x3f6fc0); escorrega(p, 15.6, -5.6, 1.2, AMC, -1); tunel(p, 13.8, 16., -2.4, 0x3f9a55, .5)
    with p.em(mv(L - .1, 0, -1., math.pi / 2)): muro(p, 0, 38, 1.8, 0xe4e3dc, fim=0)
    with p.em(mv(.1, 0, -1., math.pi / 2)): muro(p, 0, 38, 1.8, 0xe4e3dc, fim=0)
def clinica(p, l, c): # platibanda azul-cobalto, três arcos brancos com vidro, painel de placas azuis e letreiro
    L, D = c['w'], c['d']; H = 4.2; A = 0x2c56a8; S = tiras(D, 1.5, 4., 2.2, 1.8, .9, r=1); e = (L - 5.) / 3; X = [4.7 + i * e for i in range(3)]; caixa(p, (0, L, -D, 0, H), A, dict(a=[dict(k='W', x=x, y=.02, w=e - .6, h=2.5, c=0xe4e4e0) for x in X], d=S, e=S), suj=.4); plat(p, 0, L, -D, 0, H, 1.3, A, forro=0, capa=0x23468a); solido(p, 0, L, -D, 0, -1, H + chao_plat(1.3))
    for x in X: # arco pleno branco em cima de cada vitrine
        w = e - .6; m = x + w / 2; r = w / 2; t = np.linspace(0, math.pi, 13); h = 2.5; k = min(1., 1.25 / r); p.mat('vidro', 0xffffff, 41.5, w, r); q = [(m + math.cos(a) * r, h + math.sin(a) * r * k, .02) for a in t]; p._p([(m, h, .02)] + q, [(0, 0, 1)] * 14, [(v[0], v[1]) for v in [(m, h)] + q], [(0, i, i + 1) for i in range(1, 13)]); p.mat('reboco', 0xeceae4, 5); p.fita(np.array([[(m - math.cos(a) * s, h + math.sin(a) * s * (k * r + (s - r)) / s, .06) for s in (r + .26, r)] for a in t]), t, [0, .3], inv=1); [p.cx(*sorted((m + s * r, m + s * (r + .26))), p.low, h, 0, .06, 0, 'tb') for s in (1, -1)]
    for i in range(4): # painel de placas azuis
        for j in range(4): p.mat('painel', (0x2c56a8, 0x4a7ac8, 0x1f3f86, 0x3a68b8)[(i * 3 + j * 2) % 4]); p.cx(.35 + i * 1., .35 + i * 1. + .94, .4 + j * 1.2, .4 + j * 1.2 + 1.14, 0, .06 + .06 * ((i + j) % 2), 0, 't')
    texto(p, 'BRUNING', L - 4.3, 4.6, .62, .02, 0xf2f2ee, larg=4.6, grosso=.02); texto(p, 'saúde integrada', L - 4.3, 4.18, .3, .02, 0xf2f2ee, larg=3.4, grosso=.01)
    p.mat('pedra', 0xa8a297); [p.cx(4.4, L - .2, p.low, .0 - i * .16, 0, .9 + i * .36, 0, 'tb') for i in range(3)]; [vaso_alto(p, x, 1.35) for x in (4.0, 4.4 + (L - 4.6) / 2, L)]
def vaso_alto(p, x, z): p.peca(('vzd',), x, 0, z, lambda: (p.mat('concreto', 0xd9d7cf), p.tubo([(0, -.6, 0), (0, .7, 0)], [.2, .3], 8), bola(p, 0x4f6b38, .38, .7, .65, sd=6)))
def patio20(p): L = p.L; piso(p, 0, L, -4.2, .02, 'ladrilho', 0x9a948a, .15)
def galpao17(p): # duas águas de fibrocimento sobre pilares, aberto na frente, fardos empilhados, nome na testeira
    L, D = p.L, p.D; H = 4.3; w = 0xd4d0c4; p.mat('concreto', 0x99958b); p.cx(0, L, p.low, 0, -D, 0, 0, 'b'); solido(p, 0, L, -D, 0, p.low, .02)
    for q, W in (('e', D), ('d', D)):
        with p.lado(q, 0, L, -D, 0): par(p, W, p.low, H, w, suj=1.6)
        with p.em(mv(0 if q == 'd' else L, 0, 0)), p.lado('d' if q == 'd' else 'e', -L + .0, 0, -D, 0) if 0 else p.em(mv(.15, 0, 0, math.pi / 2) if q == 'e' else mv(L - .15, 0, -D, -math.pi / 2)): par(p, D, 0, H, 0xb9b5a9, suj=1.6)
    with p.lado('f', 0, L, -D, 0): par(p, L, p.low, H, w)
    with p.em(mv(0, 0, -D + .15)): par(p, L, 0, H, 0xb9b5a9)
    solido(p, 0, .15, -D, 0, -1, H); solido(p, L - .15, L, -D, 0, -1, H); solido(p, 0, L, -D, -D + .15, -1, H); duas_aguas(p, 0, L, -D, 0, H, 1.1, .35, 0x9a9891, 'fibro', w, 1, 0xb9b5aa); p.mat('reboco', w, 5); [p.cx(x, x + .25, p.low, H, -.2, .06, 0, 'bc') for x in (0, L - .25)]; p.mat('liso', 0xe6e5df); p.cx(0, L, H - .75, H + .05, -.05, .1, 0, ''); texto(p, 'BRUNING', L / 2, H - .56, .46, .11, 0x2f5aa6, larg=L * .72, grosso=.018); p.mat('liso', 0xd9772e); qd(p, L * .16, L * .84, H - .68, H - .62, .112)
    def fardo(): p.mat('concreto', 0xc4b48c); p.cx(-.6, .6, 0, .75, -.45, .45, .04, 'b'); p.mat('liso', 0x3f5f8a); [p.cx(x - .02, x + .02, -.01, .765, -.465, .465, 0, 'b') for x in (-.3, .3)]
    for x, y, z in ((1., 0, -9.), (1., .75, -9.), (2.3, 0, -9.), (1., 0, -10.2), (1., .75, -10.2), (2.3, 0, -10.2), (2.3, .75, -10.2), (3.4, 0, -11.4), (1.2, 0, -5.), (1.2, 0, -6.2)): p.peca(('fdo',), x, y, z, fardo)
    solido(p, .4, 2.9, -10.7, -8.5, -1, .75); solido(p, .6, 1.8, -6.7, -4.5, -1, .75)
def frente17(p): L = p.L; piso(p, 0, L, -6., .02, 'concreto', 0x99958b, .14); [(p.mat('zinco', 0x8b9092), p.cx(x - .05, x + .05, -.3, 2., -.12, -.02, 0, 'b')) for x in (.1, L - .1)]; portao2(p, .15, L - .15, 1.9, 0x8f9698, 'x', -.07, 2)
