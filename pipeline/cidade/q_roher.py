# Rua Padre Roher (SC-108) entre a 12 de Junho e a Avenida Trombock. O Street View não tem foto de dentro deste trecho: a planta e os telhados vêm da aérea do Google,
# o prédio de vidro da esquina e a lateral da loja de quatro águas vêm das fotos tiradas da 12 de Junho (junho de 2025). Frente sem foto é discreta e está marcada "sem referência".
# s = metros a partir da 12 de Junho; o = distância do eixo; 'e' = sudeste, 'd' = noroeste. Pista 11,2 m; calçadas 2,4 (e) e 2,2 m (d).
from casas import *
R = Rua((10, -214), (-52, -151)); TIRA = [[-20.2, -214.5], [-33.5, -204.2], [-42.9, -194.8], [-3.1, -176.1], [-11.2, -161.3], [8.0, -161.9]]
J = lambda x, y, w, h, **k: dict(t='j', x=x, y=y, w=w, h=h, **{'fino': 1, **k}) # janela leve: quatro perfis e o montante
PR = 0x23262a; CH = 0x4b5058; CZ = 0x9d9a92; CR = 0xe6dbc4; MR = 0x6a4632
PF = lambda x, w=.9, c=0xb9bcbe: J(x, .04, w, 2.1, n=1, cq=c, ps=0) # porta de fundos simples
_t = texto
def texto(p, *a, **k): return # nomes vinham do rótulo do mapa, não da fachada: placas ficam sem nome até alguém ler na rua
def texto_(p, *a, **k): # letra do kit com os vértices repetidos juntados, para o arquivo caber
    _t(p, *a, **k); m = p.m; P, N, U = m.P[-1], m.N[-1], m.U[-1]; q, i, v = np.unique(np.round(np.hstack([P, N]), 3), axis=0, return_index=True, return_inverse=True); n = len(P); b = m.k - n; m.P[-1], m.N[-1], m.U[-1], m.C[-1], m.T[-1], m.L[-1] = (x[i] for x in (P, N, U, m.C[-1], m.T[-1], m.L[-1])); F = v.ravel()[m.F[-1] - b]; m.k = b + len(i)
    if a[3] < .31: F = F[N[i][F].mean(1)[:, 2] > .5]; u, F = np.unique(F, return_inverse=True); F = F.reshape(-1, 3); m.k = b + len(u); [L_.__setitem__(-1, L_[-1][u]) for L_ in (m.P, m.N, m.U, m.C, m.T, m.L)] # letra pequena: só a frente
    m.F[-1] = F + b
# ---------- noroeste ----------
def pele(p, a, b, sd): # pano de vidro espelhado de três pisos, juntas finas e algumas folhas abertas para fora
    y0, y1, z = 5.3, 11.75, -.8; n = max(1, round((b - a) / 1.32)); w = (b - a) / n; m = 3; h = (y1 - y0) / m; ab = {(3, 1), (4, 1), (5, 1), (8, 0), (9, 0)} if sd else {(5, 0), (10, 1)}
    for i in range(0, n, 2):
        for j in range(m): q = min(n, i + 2); vidro(p, a + i * w, a + q * w, y0 + j * h, y0 + (j + 1) * h, z, 99, 99, sd * 37 + i * 5 + j * 3 + 1.5, 49.5 - w) # vão falso de 99 m: quase sem cortina, o vidro fica espelhado como na foto
    p.mat('alu', 0x2a2f36); [p.cx(a + i * w - .014, a + i * w + .014, y0, y1, z, z + .022, 0, 'tcb') for i in range(n + 1)]; [p.cx(a, b, y0 + k * h / 2 - .014, y0 + k * h / 2 + .014, z, z + .02, 0, 'ted') for k in range(2 * m + 1)]
    for i, j in ab: # maxim-ar abertas
        x, y = a + i * w + .03, y0 + j * h + .05; Y = y + h / 2 - .08; p.mat('alu', 0x20252b); A, B, C, D_ = (x, y, z + .42), (x + w - .06, y, z + .42), (x + w - .06, Y, z + .03), (x, Y, z + .03); p.quad(A, B, C, D_); p.quad(D_, C, B, A); 
def vidroso(p): # prédio de vidro da esquina: caixa de vidro com aba escura em cima, térreo recuado com loja de pilares de tijolo e garagem aberta
    L, D = p.L, p.D; H = 13.4; xs = 16.4
    # corpo de cima: empenas cegas cinza e aba grossa
    for q, W in (('f', L), ('e', D)):
        with p.lado(q): parede(p, 0, W, 4.1 if q == 'e' else p.low, H - .5, CZ, [J(k, y, 1.2, .9, n=2, cq=PR, fino=1) for k in (6, 13, 20) for y in (6.4, 9.6)] if q == 'e' else (), base=0, suj=.7)
    p.mat('reboco', CH); p.cx(-.02, L, 11.95, H, -.9, 0, .02, 't'); p.cx(L - .9, L, 11.95, H, -D - .02, -.9, .02, 'fe'); p.cx(-.02, .9, 12.6, H, -D, -.9, 0, 'f'); p.cx(.9, L - .9, 12.6, H, -D - .02, -D + .3, 0, 'ed')
    p.mat('liso', 0xc9cac8); p.cx(.36, L - .8, 11.75, 11.95, -.8, -.42, 0, 't'); p.cx(L - .8, L - .42, 11.75, 11.95, -D + .36, -.42, 0, 'e')
    p.mat('reboco', CH); p.cx(-.02, .36, 4.1, 11.95, -.9, 0, .02, 't'); p.cx(L - .9, L, 4.1, 11.95, -D - .02, -D + .36, .02, 'e')
    pele(p, .36, L - .8, 0)
    with p.lado('d'): pele(p, .8, D - .36, 1)
    p.mat('reboco', 0xb1aea7); p.cx(-.02, L, 4.1, 5.3, -.9, 0, .015, 't'); p.cx(L - .9, L, 4.1, 5.3, -D, -.9, .015, 'fte'); p.mat('concreto', 0x7f8081); p.quad((0, 4.1, -D), (L, 4.1, -D), (L, 4.1, 0), (0, 4.1, 0))
    p.mat('concreto', 0x9a978f); p.quad((.9, H - .5, -.9), (L - .9, H - .5, -.9), (L - .9, H - .5, -D + .3), (.9, H - .5, -D + .3)); p.mat('reboco', CH); p.quad((L - .9, H - .5, -.9), (.9, H - .5, -.9), (.9, H, -.9), (L - .9, H, -.9)); p.quad((L - .9, H - .5, -D), (L - .9, H - .5, -.9), (L - .9, H, -.9), (L - .9, H, -D))
    # placas solares e casa de máquinas clara (aérea)
    y = H - .28; p.mat('liso', 0x1c2532); p.cx(2.2, 18.6, y - .05, y, -25.4, -17.6, 0, 'b'); p.mat('alu', 0xb8bdc2); [p.cx(2.2 + i * 1.025 - .02, 2.2 + i * 1.025 + .02, y, y + .02, -25.4, -17.6, 0, 'bft') for i in range(17)]; [p.cx(2.2, 18.6, y, y + .022, -25.4 + i * 1.95 - .03, -25.4 + i * 1.95 + .03, 0, 'bed') for i in range(5)]
    p.mat('reboco', 0xd9d5c6); p.cx(14.6, 18.2, H - .5, 15.4, -16.6, -10.4, .01, 'b'); p.mat('zinco', 0xaeb2b3); p.cx(14.5, 18.3, 15.4, 15.46, -16.7, -10.3)
    # térreo: loja da esquina
    tj = 0x7b5a4c; vs = lambda W, n, d=1: [V_(.55 + i * (W - .5) / n, .06, (W - .5) / n - .6, 3.0, n=2, pf=1 if i == d else 0, cq=PR, ramo=[1, 3, 0][i % 3]) for i in range(n)]
    with p.em(mv(.5, 0, -2.4)): parede(p, 0, xs - .5, p.low, 4.1, 0xa8a59d, vs(xs - .5, 4), topo=0)
    with p.lado('d', .5, xs, -14, -2.4): parede(p, 0, 11.6, p.low, 4.1, 0xa8a59d, vs(11.6, 3), topo=0)
    with p.lado('e', .5, xs, -D, -2.4): parede(p, 0, D - 2.4, p.low, 4.1, CZ, [], topo=0)
    with p.lado('f', .5, xs, -14, -2.4): parede(p, 0, xs - .5, p.low, 4.1, CZ, [PF(1.2)], topo=0)
    p.mat('tijolo', tj)
    for x in np.linspace(.75, xs - .25, 5): p.cx(x - .25, x + .25, -1, 4.1, -2.45, -2.28, 0, 'tcb')
    for z in np.linspace(-2.65, -13.75, 4): p.cx(xs - .05, xs + .12, -1, 4.1, z - .25, z + .25, 0, 'ecb')
    # letreiro da esquina: azul e escuro; o nome não dá para ler na foto
    for a, b, c in ((L - 7.4, L - 3.2, 0x26304a), (L - 3.2, L + .1, 0x2b4fa0)): p.mat('painel', c, 1); p.cx(a, b, 4.05, 5.35, 0, .1, .008, 't')
    p.mat('painel', 0x2b4fa0, 1); p.cx(L, L + .1, 4.05, 5.35, -4.6, 0, .008, 'e'); p.mat('painel', 0x2b2e35, 1); p.cx(L, L + .1, 4.05, 5.35, -9.6, -4.6, .008, 'e'); p.mat('liso', 0xe2e5ea); p.cx(L + .1, L + .115, 4.6, 4.85, -3.9, -.8, 0, 'e'); p.cx(L - 2.5, L - .6, 4.6, 4.85, .1, .115, 0, 't'); p.cx(L + .1, L + .115, 4.62, 4.78, -8.8, -5.6, 0, 'e')
    # garagem aberta sob o prédio, pilares e muro cinza
    p.mat('reboco', 0xb9b6ae); [p.cx(L - 1.0, L - .55, -1.4, 4.1, z - .22, z + .22, .01, 'bc') for z in (-.75, -7.6, -14.2, -20.2)]; [p.cx(x - .22, x + .22, -1.4, 4.1, -1.0, -.55, .01, 'bc') for x in (.8, 7.6)]
    p.mat('concreto', 0x8e8a82); p.quad((xs - 8, .02, -14), (L, .02, -14), (L, .02, -D), (xs - 8, .02, -D)); p.quad((0, .02, 0), (L, .02, 0), (L, .02, -2.4), (0, .02, -2.4)); p.quad((xs, .02, -2.4), (L, .02, -2.4), (L, .02, -14), (xs, .02, -14)); p.mat('concreto', 0x8a857b); p.cx(0, L, -1.6, .02, -.02, 0, 0, 'tcb'); p.cx(L - .02, L, -1.6, .02, -D, 0, 0, 'ecb')
    with p.em(mv(xs - 8, 0, -14, math.pi / 2)): parede(p, 0, D - 14, 0, 4.1, 0xb9b5ab, [], topo=0)
    with p.em(mv(0, 0, -D + .02)): parede(p, xs - 8, L - .36, 0, 4.1, 0xb9b5ab, [], topo=0)
    p.mat('reboco', 0x6b6f73); p.cx(L - .35, L - .18, -1.4, 2.0, -D, -21.2, .008, 'b'); 
    for i in range(9): planta(p, ['azaleia', 'ligustro', 'vasocapim'][i % 3], L - 2.2 + .25 * math.sin(i * 2.3), -3.2 - i * 1.15, [.9, .38, 1.1][i % 3])
    solido(p, .5, xs, -14, -2.4, -1, 4.1); solido(p, .5, xs - 8, -D, -14, -1, 4.1); solido(p, L - .4, L - .15, -D, -21.2, -1, 2); solido(p, xs - 8, L, -D, -D + .2, -1, 4.1); solido(p, 0, L, -D, 0, 4.1, H); [solido(p, L - 1.0, L - .55, z - .22, z + .22, -1, 4.1) for z in (-.75, -7.6, -14.2, -20.2)]; [solido(p, x - .22, x + .22, -1, -.55, -1, 4.1) for x in (.8, 7.6)]
def salao(p): # dois pisos, telhado baixo de uma água atrás da platibanda (aérea); frente sem referência
    L, D = p.L, p.D; c = 0xcbbfb2; b = 0xe4e0d8
    corpo(p, 0, L, -D, 0, 6.6, c, [V_(.6, .05, 4.4, 2.6, n=3, pf=2, cq=0xd6d8d8, ramo=3), P_(5.7, 1.0, 2.35, pc=0x5b3b2a), V_(7.5, .05, 4.8, 2.6, n=3, pf=1, cq=0xd6d8d8, ramo=0), J(1.4, 4.2, 1.6, 1.25, n=2), J(5.6, 4.5, .8, .7, n=1), J(8.9, 4.2, 2.2, 1.25, n=3)],
        [J(k, y, 1.3, 1.1, n=2) for k in (4, 9.5, 15) for y in (1.1, 4.2)], [J(k, 4.2, 1.3, 1.1, n=2) for k in (4, 10, 15)], [J(3, 4.2, 1.3, 1.1, n=2), J(8.6, 4.2, 1.3, 1.1, n=2), PF(6)])
    p.mat('reboco', b); p.cx(-.06, L + .06, 3.0, 3.22, 0, .75, .012, 't'); p.cx(-.08, .3, -1, 7.5, 0, .1, .01, 't'); p.cx(L - .3, L + .08, -1, 7.5, 0, .1, .01, 't'); p.cx(-.08, L + .08, 6.6, 7.5, -.16, .1, .012, 'b'); p.mat('zinco', 0xaeb2b3); p.cx(-.12, L + .12, 7.5, 7.54, -.2, .14)
    p.mat('reboco', c); [p.cx(x, x + .16, 6.2, 7.3, -D, -.16, 0, 'bf') for x in (0, L - .16)]; telha(p, (L - .16, 6.5, -D - .3), (.16, 6.5, -D - .3), (.16, 7.2, -.16), (L - .16, 7.2, -.16), 0x7c7873, 'fibro')
    placa(p, 7.4, 12.4, 3.28, 4.0, .1, 0x3b2f36); texto(p, 'PIÙ BELLA', 9.9, 3.5, .3, .1, 0xe6c9b2); placa(p, .6, 5.0, 3.28, 3.95, .1, 0x8a8f8d); medidor(p, 5.25, 1.3, 0, 2); suporte(p, .5, 6.1, .1); solido(p, 0, L, -D, 0, -1, 7.5)
def quatroaguas(p): # dois pisos com telhado gasto de quatro águas e marquise escura (aérea); desenho da frente sem referência
    L, D = p.L, p.D; c = 0xd8cdb9; m = 0x2d3034; w = L / 3
    corpo(p, 0, L, -D, 0, 6.5, c, [V_(.35, .05, 5.2, 2.75, n=4, pf=2, cq=PR, ramo=0), V_(6.1, .05, 3.2, 2.75, n=3, pf=1, cq=PR, ramo=3), V_(9.8, .05, 3.1, 2.75, n=2, pf=1, cq=0x3e5a42, ramo=2), J(.9, 4.35, 2.0, 1.2, n=3, cq=0xe4e2dc), J(4.1, 4.35, 1.2, 1.2, n=2, cq=0xe4e2dc), J(6.9, 4.35, 1.2, 1.2, n=2, cq=0xe4e2dc), J(10.0, 4.35, 2.0, 1.2, n=3, cq=0xe4e2dc)],
        [J(k, y, 1.4, 1.15, n=2, cq=0xe4e2dc) for k in (3.5, 9, 15) for y in (1.1, 4.35)], [J(k, y, 1.4, 1.15, n=2, cq=0xe4e2dc) for k in (4.5, 10, 16) for y in (1.1, 4.35)], [J(3, 4.35, 1.4, 1.15, n=2), J(9, 4.35, 1.4, 1.15, n=2), R_(4.6, 3.4, 2.6, passo=.3)])
    quatro_aguas(p, 0, L, -D, 0, 6.6, 2.1, .65, 0x8b7b71, 'fibro'); p.mat('painel', m, 1); p.cx(-.1, L + .1, 3.0, 4.05, 0, 1.05, .01, 't'); p.mat('liso', 0xd8d6cf); p.cx(-.12, L + .12, 4.05, 4.1, 0, 1.08)
    texto(p, 'WIGGERS', 2.95, 3.5, .34, 1.05, 0xf0efec, larg=2.5); texto(p, 'MULTIMARCAS', 2.95, 3.2, .15, 1.05, 0xd8a23a, larg=2.0); texto(p, 'KOMMODO', 7.7, 3.36, .34, 1.05, 0xf0efec, larg=2.3); p.mat('liso', 0x3f6a48); p.cx(9.7, L + .02, 3.08, 3.97, 1.05, 1.06, 0, 't'); texto(p, 'San Flores', 11.4, 3.38, .38, 1.06, 0xf4e7dd, larg=2.3)
    p.mat('reboco', 0xb7ab97); p.cx(-.03, L + .03, -1, .0, 0, .05, 0, 'tb'); [planta(p, t, x, 1.4, s) for t, x, s in (('vasorafis', 9.75, 1.1), ('vasocapim', 12.9, 1.1), ('hortensia', 12.4, .7))]; split(p, 6.0, 4.6, 0); suporte(p, L - .4, 6.0); medidor(p, 9.45, 1.3, 0, 2); solido(p, 0, L, -D, 0, -1, 7)
def patiolojas(p): # estacionamento de bloquete na frente das duas lojas, vagas em pé para a parede e mureta que separa os donos
    L = p.L; tapete(p, 0, 13.4, -5.4, 0, 'ladrilho', 0x8c7e70, .185, 3); tapete(p, 13.4, L, -6.7, 0, 'concreto', 0x99938a, .185, 3); p.mat('liso', 0xdfded8)
    for x in (.4, 3.1, 5.8, 8.5, 11.2, 14.4, 17.1, 19.8, 22.5, 25.2): p.cx(x - .05, x + .05, .188, .197, -4.9, -.3, 0, 'b')
    mureta(p, 28.3, L, .5, 0xd6d2c8, e=.18); planta(p, 'palm', 27.8, -5.4, .5, 1); planta(p, 'azaleia', 27.7, -2.6, .8); planta(p, 'azaleia', 27.5, -4.1, .7)
def corredor(p): # passagem de carro com sombra e arbustos entre a loja e a casa do gramado (aérea)
    L = p.L; tapete(p, 0, L, -26, 0, 'concreto', 0x8f897f, .1, 3); tapete(p, 0, 1.1, -24, -.4, 'grama', 0xffffff, .14, 3); p.mat('reboco', 0xe2ddd0); [p.cx(x, x + .3, -.5, 1.9, -.5, -.2, .01, 'b') for x in (.0, L - .3)]; portao_(p, .32, L - .32, 1.75, 0x3a3e42, 2, -.34, .12); solido(p, 0, L, -.5, -.2, -1, 1.9)
    [planta(p, t, x, z, s, 1) for t, x, z, s in (('ligustro', .55, -2.4, .8), ('extremosa', .6, -5.2, .75), ('ligustro', .5, -9, .6))]; planta(p, 'azaleia', .55, -7, 1.0)
# ---------- sudeste ----------
def sol(p): # loja grande de quatro águas: parede creme, beiral grosso e janelas marrons vistos da 12 de Junho; frente sem referência
    L, D = p.L, p.D; H = 7.0; q = lambda k, y, w=1.7, h=1.25: J(k - w / 2, y, w, h, n=2, cq=MR)
    corpo(p, 0, L, -D, 0, H, CR, [V_(.6, .05, 5.2, 2.8, n=4, pf=2, cq=0xcfd2d2, ramo=3), V_(6.5, .05, 5.2, 2.8, n=4, cq=0xcfd2d2, ramo=3), V_(12.4, .05, 3.6, 2.8, n=3, pf=1, cq=0xcfd2d2, ramo=1), P_(17.0, 1.1, 2.4, pc=MR), q(2.6, 4.4, 2.0), q(6.8, 4.4), q(10.6, 4.4), q(14.4, 4.4), q(17.9, 4.4, 1.4)],
        [q(4, 1.1), q(8, 1.1), q(12, 1.1), q(4, 4.4), q(8, 4.4), q(12, 4.4)], [q(3.7, 1.0), q(8.0, 1.0), q(12.5, 1.0), q(3.7, 4.4), q(8.0, 4.4), q(12.5, 4.4)], [q(14, 4.4), q(17.5, 4.4)])
    p.mat('reboco', 0xddd2b9); p.cx(-.45, L + .45, 6.72, H, -D - .45, .45, .01, 'c'); p.mat('reboco', 0xeae1cd); p.cx(-.95, L + .95, H, 7.62, -D - .95, .95, .015, 'c'); quatro_aguas(p, 0, L, -D, 0, 7.66, 2.5, .95, 0xa1978c, 'fibro', 0xeae1cd, 0)
    X0, X1, Z1, m = -.95, L + .95, .95, (D + 1.9) / 2; p.mat('zinco', 0xe3e1da); [p.tubo([a, b], .11, 5) for a, b in (((X0, 7.7, Z1), (X0 + m, 10.18, Z1 - m)), ((X0, 7.7, Z1 - 2 * m), (X0 + m, 10.18, Z1 - m)))]; p.mat('zinco', 0xb5aca1); [p.tubo([a, b], .09, 5) for a, b in (((X1, 7.7, Z1), (X1 - m, 10.18, Z1 - m)), ((X1, 7.7, Z1 - 2 * m), (X1 - m, 10.18, Z1 - m)), ((X0 + m, 10.18, Z1 - m), (X1 - m, 10.18, Z1 - m)))]
    s = 2.5 / m; f = lambda x, z, e=.09: (x, 7.66 + (Z1 - z) * s + e, z) # aquecedor solar no pano da rua
    for i in range(6): x = 6.9 + i * 1.07; p.mat('liso', 0x20262d); p.quad(f(x, -4.9), f(x + 1.0, -4.9), f(x + 1.0, -6.2), f(x, -6.2)); p.mat('alu', 0xb9bdc0); p.quad(f(x - .035, -4.86, .07), f(x + 1.035, -4.86, .07), f(x + 1.035, -6.24, .07), f(x - .035, -6.24, .07)); p.quad(f(x - .035, -4.86, 0), f(x + 1.035, -4.86, 0), f(x + 1.035, -4.86, .07), f(x - .035, -4.86, .07)); p.mat('alu', 0x59626b); p.quad(f(x, -5.52, .095), f(x + 1, -5.52, .095), f(x + 1, -5.57, .095), f(x, -5.57, .095))
    p.mat('painel', 0x74604f, 1); p.cx(.3, 16.3, 3.05, 4.0, 0, .3, .01, 't'); texto(p, 'SOL AVIAMENTOS', 6.6, 3.34, .42, .3, 0xf4e9cf, larg=6.4); texto(p, 'E DECORAÇÃO', 13.0, 3.36, .3, .3, 0xf0c25a, larg=3.2)
    split(p, 8.7, 4.6, 0); split(p, 16.2, 4.7, 0); medidor(p, 16.55, 1.3, 0, 2); suporte(p, L - .6, 6.3); descida(p, L - .12, -.1, 7.0, .5); solido(p, 0, L, -D, 0, -1, 8)
def anexos(p): # atrás da loja: ala creme de platibanda, galpãozinho de telha branca e edícula bege (aérea)
    corpo(p, 0, 9.3, -4.0, 0, 7.3, CR, (), [J(1.2, 4.4, 1.4, 1.1, n=2, cq=MR)], [J(1.8, 1.0, 1.7, 1.25, n=2, cq=MR), J(1.8, 4.4, 1.7, 1.25, n=2, cq=MR)], [J(2, 4.4, 1.7, 1.25, n=2, cq=MR), PF(5.5, .9, MR), J(7, 4.4, 1.4, 1.2, n=2, cq=MR)]); platibanda(p, 0, 9.3, -4.0, 0, 7.2, .55, CR, 0x8a847b)
    corpo(p, 9.6, 19.1, -5.9, 0, 3.4, 0xcfcabd, (), [R_(1.2, 3.4, 2.6, passo=.3)], (), [J(2, 1.6, 1.6, .8, n=2), J(6, 1.6, 1.6, .8, n=2)]); telha(p, (19.4, 3.45, -6.2), (9.4, 3.45, -6.2), (9.4, 4.1, .1), (19.4, 4.1, .1), 0xe9e9e6, 'zinco')
    corpo(p, 11.4, 18.9, -14.6, -8.0, 3.0, 0xd9cdb4, [PF(1.0, .9, 0x7a5a40), J(3.2, 1, 1.5, 1.1, n=2)], [J(2.5, 1, 1.4, 1.1, n=2)], [J(2.5, 1, 1.4, 1.1, n=2)]); platibanda(p, 11.4, 18.9, -14.6, -8.0, 2.95, .35, 0xd9cdb4, 0xc4b594); caixadagua(p, 13.2, 3.3, -12.6, .6, 1.0)
    solido(p, 0, 9.3, -4, 0, -1, 7.7); solido(p, 9.6, 19.1, -5.9, 0, -1, 4); solido(p, 11.4, 18.9, -14.6, -8, -1, 3.3)
def galpao(p): # bloco comprido com telhado de duas águas de chapa, um pano mais claro (aérea); frente sem referência
    L, D = p.L, p.D; c = 0xc9cbc8; d = 0x5c6266; H = 6.9
    corpo(p, 0, L, -D, 0, H, c, [V_(.5, .05, 4.6, 2.9, n=3, pf=2, cq=PR, ramo=1), dict(t='o', x=5.5, y=.02, w=1.5, h=6.0, d=1.5, fc=0xaeb0ad, vs=[J(5.75, .04, 1.0, 2.2, n=1, cq=0x3a3d40, ps=0), J(5.7, 3.7, 1.1, 1.9, n=1, cq=PR)]), R_(7.35, 2.65, 2.9, pc=0xa9adb0, deitado=1), J(.9, 4.1, 3.8, 1.5, n=4, cq=PR), J(7.6, 4.1, 2.2, 1.5, n=2, cq=PR)],
        [J(k, 4.3, 1.8, .9, n=2, cq=PR, fino=1) for k in (3, 8.5, 14, 19.5, 25)], [J(k, 4.3, 1.8, .9, n=2, cq=PR, fino=1) for k in (3, 8.5, 14, 19.5, 25)], [R_(3, 3.6, 3, passo=.3)])
    x = L * .47; z1 = -.2 # panos desiguais
    telha(p, (-.15, H, -D - .3), (-.15, H, z1), (x, H + .85, z1), (x, H + .85, -D - .3), 0x918e8a, 'fibro'); telha(p, (L + .15, H, z1), (L + .15, H, -D - .3), (x, H + .85, -D - .3), (x, H + .85, z1), 0xb2aeaa, 'fibro'); p.mat('zinco', 0x8d8f90); p.tubo([(x, H + .87, z1), (x, H + .87, -D - .3)], .1, 5)
    p.mat('reboco', c); p._p([(0, H, -D), (L, H, -D), (x, H + .82, -D)], [(0, 0, -1)] * 3, [(0, 0), (L, 0), (x, .8)], [(0, 2, 1)]); p.mat('reboco', d); p.cx(-.05, L + .05, H - .15, 8.1, -.2, .08, .015, ''); p.mat('zinco', 0xaeb2b3); p.cx(-.1, L + .1, 8.1, 8.14, -.24, .12)
    p.mat('reboco', d); p.cx(5.25, 5.5, -1, 6.75, 0, .08, .01, 't'); p.cx(7.0, 7.25, -1, 6.75, 0, .08, .01, 't'); p.mat('painel', 0x34383b, 1); p.cx(.4, 5.2, 3.05, 3.85, 0, .22, .01, 't'); p.mat('liso', 0xb8bcbd); p.cx(1.6, 4.0, 3.4, 3.52, .22, .23, 0, 't')
    medidor(p, 7.12, 1.3, .08, 2); solido(p, 0, 5.5, -D, 0, -1, 8); solido(p, 7.0, L, -D, 0, -1, 8); solido(p, 5.5, 7.0, -D, -1.5, -1, 8)
def frestas(p): # corredor estreito entre os prédios, fechado por portão de ferro
    L = p.L; tapete(p, 0, L, -26, .6, 'concreto', 0x8b867d, .19, 3); portao_(p, .04, L - .04, 2.2, 0x4a4e52, 1, -.3, .11); solido(p, 0, L, -.4, -.2, -1, 2.3)
def revenda(p): # loja de carros da esquina: laje baixa cinza sobre pilares na beira da rua, pátio atrás (aérea; por baixo dela a 252 mostra a parede da loja vizinha)
    L, D = p.L, p.D; p.mat('concreto', 0xa39d93); p.cx(0, L, 3.0, 3.22, -D, 0, .01, ''); p.mat('painel', 0x26364f, 1); p.cx(-.03, L + .03, 2.95, 3.75, -.02, .08, .01, ''); texto(p, 'CIA DO CARRO', L / 2, 3.16, .4, .08, 0xf1f0ec, larg=4.6); p.mat('liso', 0xc4442f); p.cx(.6, L - .6, 3.02, 3.07, .08, .09, 0, 't')
    p.mat('liso', 0x3b3f44); [p.cx(x - .06, x + .06, -1, 3.0, z - .06, z + .06, 0, 'bc') for x in (.25, L / 2, L - .25) for z in (-.3, -D + .3)]; p.mat('concreto', 0x99948a); p.quad((0, .02, 0), (L, .02, 0), (L, .02, -D), (0, .02, -D)); p.cx(0, L, -1.4, .02, -.03, 0, 0, 'tcb'); p.cx(0, .03, -1.4, .02, -D, 0, 0, 'dcb')
    [embutida(p, x, 3.0, -D / 2) for x in (2, 5.6)]; [solido(p, x - .06, x + .06, z - .06, z + .06, -1, 3) for x in (.25, L / 2, L - .25) for z in (-.3, -D + .3)]; solido(p, 0, L, -D, 0, 2.95, 3.7)
def cabine(p): # casinha bege da subestação encostada no prédio de vidro, com porta de veneziana branca (captura 196)
    L, D = p.L, p.D; c = 0xb3a08c; corpo(p, 0, L, -D, 0, 2.7, c, (), [dict(t='l', x=1.5, y=.35, w=1.15, h=1.9, cq=0xe8e8e5)], (), (), mat='reboco'); p.mat('concreto', 0x9a8874); p.cx(-.12, L + .12, 2.7, 2.86, -D - .12, .12, .01, ''); p.mat('liso', 0xe3c63a)
    with p.lado('d'): p.cx(1.0, 1.32, 1.6, 1.9, 0, .012, 0, 't'); p.mat('liso', 0x5b5148); [p.cx(x, x + .14, y, y + .14, 0, .02, 0, 't') for x in (.35, 3.3) for y in (.35, 2.4)]
    solido(p, 0, L, -D, 0, -1, 2.8)
def patiocarros(p): # pátio de bloquete atrás, com a mangueira que passa por cima da cobertura das vagas
    L = p.L; tapete(p, 0, L, -20.5, 0, 'concreto', 0x948e84, .06, 3); tapete(p, .2, 3.4, -20.4, -13.6, 'grama', 0xffffff, .1, 3); planta(p, 'figueira', 2.2, -16.6, .62, 1); planta(p, 'azaleia', 1.2, -19, .9); mureta(p, 0, L, 1.9, 0xc9c3b4, 'casca', z=-20.4); solido(p, 0, L, -20.6, -20.4, -1, 1.9); p.mat('liso', 0xdcdbd4); [p.cx(L - 4.6, L - .4, .064, .075, z - .05, z + .05, 0, 'b') for z in (-1.2, -3.9, -6.6, -9.3, -12)]
def piso(cor, larg, faixas=()):
    def f(p):
        tapete(p, 0, p.L, -larg, -.16, 'ladrilho', cor, .207, 1.1); [tapete(p, a, b, -larg, -.16, 'concreto', c, .212, 1.1) for a, b, c in faixas]
    return f
def pedestre(p): # faixa de pedestres do meio da quadra (aérea): barras gastas
    p.mat('liso', 0xc9c8c2)
    for i, z in enumerate((-.9, -1.95, -3.0, -4.3, -6.5, -7.8, -8.9, -9.95)): n = 3; [p.quad((a, .068, z), (b, .068, z), (b, .068, z - .42), (a, .068, z - .42)) for a, b in zip(np.linspace(0, p.L, n + 1)[:-1], np.linspace(0, p.L, n + 1)[1:] - (.05 if i % 3 else .0))]
P = R.poe
P('vidro da esquina', 'd', 8.6, 29, 8.5, 26.5, vidroso); P('salao', 'd', 31, 43.9, 14.6, 19.4, salao); P('quatro aguas', 'd', 44.3, 57.7, 13.3, 21, quatroaguas); P('patio lojas', 'd', 29.2, 57.7, 7.85, 7, patiolojas, cola=1); P('corredor', 'd', 57.85, 62, 7.85, 26, corredor, cola=1)
P('cabine', 'd', 8.7, 11.7, 35.15, 3.9, cabine); P('revenda', 'e', 17.4, 25.2, 8.1, 4.7, revenda); P('patio carros', 'e', 17.2, 25.4, 12.9, 21, patiocarros, cola=1); P('sol', 'e', 25.7, 45.6, 8.15, 15.0, sol); P('anexos', 'e', 26, 45.6, 23.3, 15, anexos)
P('fresta', 'e', 45.65, 46.75, 8.6, 28, frestas, cola=1); P('vao', 'e', 57.3, 59.9, 8.7, 26, frestas, cola=1); P('galpao', 'e', 46.8, 57.2, 8.1, 28.4, galpao)
P('calcada se', 'e', 17, 59.4, 5.6, 2.45, None, cola=1); P('calcada no', 'd', 12, 58, 5.6, 2.25, None, cola=1); P('pedestres', 'e', 37.4, 43.6, -5.4, 11, pedestre, cola=1)
OBRAS = R.obras; F = {o['nome']: o for o in OBRAS}
# calçada: o quadro começa no meio-fio e cresce para dentro do lote
F['calcada se']['fn'] = piso(0x8d877e, 2.4, ((0, 7.6, 0xa29b8f), (29.8, 40.4, 0xaaa395))); F['calcada no']['fn'] = piso(0x8a847b, 2.2, ((17.2, 29, 0x9d968a),))
