# Rua Padre Auling da Turíbio Schmidt até o Museu, lado da cidade ('d'). Fontes, eixo e peças comuns em q_auling3.py.
from q_auling3 import *
from q_auling3 import pau_
R = Rua((-314, -214), (-453, -328))
TIRA = [[-372.9, -298.0], [-347.5, -261.9], [-395.4, -328.2], [-402.2, -326.2], [-403.2, -339.7], [-416.5, -350.3], [-337.5, -273.3], [-332.8, -259.4], [-321.4, -248.7], [-318.8, -262.8], [-316.3, -233.3]]
def casad1(p): # x = 18,4 - s. Casa de tábuas creme com empena marrom-escura em diagonal, varandinha à direita com pilar branco
    L, D = p.L, p.D; c = 0xded6c2; y = .3; m = 0x5a3626; em = 0x4a2f2a; k = 6.3; H = 2.75; h = 2.1; patas(p, L, D, y, 0x9c968a, .05); vs = [J(1.0, .9, 1.5, 1.2, n=2, cq=m, fino=1), P_(3.7, .9, 2.12, pc=m)]
    with p.em(mv(0, y, 0)):
        corpo(p, 0, k, -D, 0, H, c, vs, (), [J(k_, .95, 1.3, 1.1, n=2, cq=m) for k_ in (3, 8)], [J(3, 1, 1.3, 1.1, n=2, cq=m)], y0=0, mat=TB, suj=.4); sulcos(p, 0, k, 0, H, c, vs); corpo(p, k, L, -D, -3.2, H, c, [P_(.8, .85, 2.1, pc=m)], [J(3, .95, 1.3, 1.1, n=2, cq=m)], (), (), y0=0, mat=TB, suj=.4)
        with p.lado('e', 0, k, -D, 0): sulcos(p, 0, D, 0, H, c, [dict(x=k_, y=.95, w=1.3, h=1.1) for k_ in (3, 8)], passo=.3)
        with p.lado('d', 0, k, -3.2, 0): parede(p, 0, 3.2, 0, H, c, [J(1, .95, 1.0, 1.1, n=2, cq=m, fino=1)], mat=TB)
        fx(p, 0xe9e7e0, L - .2, L - .02, 0, H, -.2, -.02); solido(p, L - .2, L, -.2, 0, -1, H); fx(p, 0xe9e7e0, k, L, H - .16, H, -.2, -.02); p.mat('madeira', 0xe3dfd3); p.quad((k, H - .02, 0), (k, H - .02, -3.2), (L, H - .02, -3.2), (L, H - .02, 0)); [fx(p, 0xe9e7e0, x, x + .04, .05, .8, -.08, -.04) for x in np.arange(k + .1, L - .2, .14)]; fx(p, 0xe9e7e0, k, L - .1, .8, .86, -.1, -.02)
        duas_aguas(p, 0, L, -D, 0, H, h, .65, 0x6a5446, parede_=em, beira=0x3a2620, bf=.7); p.mat(TB, esc(em, 1.25)); xm = L / 2; z = .03; p._p([(0, H, z - .008), (L, H, z - .008), (xm, H + h - .1, z - .008)], [(0, 0, 1)] * 3, [(0, 0), (L, 0), (xm, h)], [(0, 1, 2)]); p.mat(TB, esc(em, .72))
        for q in np.arange(.35, xm, .3): # riscas em espinha: descem do meio para os lados
            for s in (1, -1): A = (xm, H + min(h - .15, q * .55)); B = (xm + s * min(xm - .05, q * .95), H); p.quad(*[(A[0], A[1] - .012, z), (B[0] - s * .014, B[1], z), (B[0] + s * .014, B[1], z), (A[0], A[1] + .012, z)][::1 if s < 0 else -1])
        fx(p, 0xe6e2d6, 0, L, H - .05, H + .06, 0, .05, t='t')
    p.mat('concreto', 0x9c968a); p.cx(k + .2, L - .3, -.6, .15, .05, .45, 0, 'bt'); solido(p, 0, k, -D, 0, -1, 3); solido(p, k, L, -D, -3.2, -1, 3)
def arcos(p, x0, x1, h, c): # gradil preto baixo com arcos em cima
    n = round((x1 - x0) / 1.9); w = (x1 - x0) / n
    def f(): p.mat(TB, c); p.cx(-.03, .03, -.4, h, -.03, .03, 0, 'b'); [p.cx(.03, w - .03, q - .014, q + .014, -.012, .012, 0, 'ed') for q in (.14, h - .22)]; [p.cx(x - .009, x + .009, .1, h - .22, -.009, .009, 0, 'bc') for x in np.arange(.15, w - .06, .15)]; k = 4; e = w / k; [p.tubo([(i * e + e / 2 - e / 2 * math.cos(a), h - .22 + .2 * math.sin(a), 0) for a in np.linspace(0, math.pi, 6)], .01, 3) for i in range(k)]
    [p.peca(('arc', round(w, 2)), x0 + i * w, 0, -.05, f) for i in range(n)]; fx(p, c, x1 - .03, x1 + .03, -.4, h, -.08, -.02); solido(p, x0, x1, -.1, 0, -1, h)
def frented1(p): # x = 19,2 - s. Gradil preto com arcos, mangueira na divisa, cicas, ciprestes e a caixa de correio branca
    L = p.L; arcos(p, 0, 3.6, .8, 0x26282a); arcos(p, 4.8, L, .8, 0x26282a); portao_(p, 3.65, 4.75, .85, 0x26282a, 1, -.05, .14); solido(p, 3.6, 4.8, -.1, 0, -1, .8); tapete(p, 0, L, -14, -.1, 'grama', 0xffffff, .04, 3); tapete(p, 3.7, 4.7, -2.9, 0, 'concreto', 0xa7a194, .07, 3)
    fx(p, 0xe9e8e3, 5.1, 5.4, 1.0, 1.26, -.2, .12); fx(p, 0xe9e8e3, 5.22, 5.28, -.3, 1.0, -.08, -.02)
    with p.lado('d', 0, L, -14, 0): arcos(p, .1, 13.9, .8, 0x26282a)
    cica(p, 2.2, -1.3, .9, 1); cica(p, 6.8, -1.2, .95, 2); mudas(p, (('figueira', L - .9, -7.6, .5), ('tuia', 10.5, -1.2, .8), ('tuia', 11.5, -1.2, .7), ('tuia', .8, -1.4, .75)), 1); mudas(p, (('azaleia', 3.0, -1.7, .9), ('samambaia', 7.8, -1.8, 1.1), ('hortensia', 10.8, -1.4, 1.0), ('samambaia', 11.2, -8.5, 1.4), ('arb', 11.0, -11, 1.0)))
def casad2(p): # casa branca atrás do portão alto: telheiro de telha cinza-clara na frente, corpo de telha de barro atrás
    L, D = p.L, p.D; c = 0xe9e8e4; z = -2.6; corpo(p, 0, L, -D, z, 2.8, c, [*jv(1.0, .95, 1.9, 1.15, VB), V_(4.6, .04, 2.2, 2.15, n=2, cq=GB, pf=1), J(8.4, .95, 1.9, 1.15, n=2, cq=VB, fino=1)], [J(4, 1, 1.4, 1.1, n=2)], [J(4, 1, 1.4, 1.1, n=2)], [J(3, 1, 1.4, 1.1, n=2), J(8, 1, 1.4, 1.1, n=2)], suj=.4); quatro_aguas(p, 0, L, -D, z, 2.85, 1.9, .55, 0x9c5f46, forro=0xe8e5dc)
    telha(p, (-.4, 2.5, .3), (L + .4, 2.5, .3), (L + .4, 3.05, z - .3), (-.4, 3.05, z - .3), 0xb7b8b4, 'fibro'); p.mat('madeira', 0xe6e4de); p.quad((L + .4, 2.42, .3), (-.4, 2.42, .3), (-.4, 2.97, z), (L + .4, 2.97, z)); p.cx(-.4, L + .4, 2.36, 2.5, .22, .3); [(fx(p, c, x - .11, x + .11, -.6, 2.45, -.12, .1, mt='reboco'), solido(p, x - .11, x + .11, -.12, .1, -1, 2.4)) for x in np.linspace(.12, L - .12, 4)]; p.mat('ladrilho', 0xb3a596); p.cx(-.1, L + .1, -.9, .05, z, .2, 0, 'bt'); solido(p, 0, L, -D, z, -1, 3)
def frented2(p): # x = 33,6 - s. Grade branca com pilares cinza e o pórtico do portão em s 20-23
    L = p.L; cz = 0x9a9c9c; a, b = 33.6 - 23.1, 33.6 - 20.0; X = np.linspace(.13, a - .1, 5)
    for x in X[:-1]: pilar(p, x - .13, x + .13, -.26, .02, 1.95, cz)
    for u, v in zip(X, X[1:]): mureta(p, u + .13, v - .13, .3, cz, capa=0x8b8d8d, passo=2.6); liso_(p, u + .15, v - .15, .36, 1.85, GB, -.1, .13)
    solido(p, 0, a, -.26, .02, -1, 1.9); [pilar(p, x - .17, x + .17, -.55, .02, 2.45, cz) for x in (a, b)]; fx(p, cz, a - .4, b + .3, 2.45, 2.68, -.75, .14, mt='reboco'); corre_(p, a + .2, b - .2, 2.35, GB, -.25); frente(p, b + .17, L, .3, cz, 1.85, grd=liso_) if L - b - .17 > .5 else None
    tapete(p, 0, L, -9.4, 0, 'ladrilho', 0xbcb5a6, .04, 3); tapete(p, .3, a - .6, -2.4, -.25, 'grama', 0xffffff, .07, 3)
    for x, z, s in ((8.6, -1.3, .42), (9.3, -1.7, .36), (7.9, -1.6, .38), (8.9, -2.1, .46), (7.2, -1.2, .3)): planta(p, 'palm', x, z, s, 1)
    mudas(p, (('buxinho', 1.4, -1.2, 1.2), ('azaleia', 3.2, -1.2, 1.0), ('buxinho', 5.0, -1.2, 1.2))); divisa(p, L - .05, -9.5, -.6, 1.7, 0xdedcd6); divisa(p, .05, -9.5, -.3, 1.5, 0xe4e1d8); carro(p, 11.9, -5.6, 1.57, 0x8e9498, 0)
def casad3(p): # casa creme no fundo do pátio, varanda com porta de vidro quadriculada, telha de barro
    L, D = p.L, p.D; c = 0xe2d8bd; corpo(p, 0, L, -D, 0, 2.8, c, [*jv(.8, .95, 1.9, 1.15, 0xe6e2d4), dict(t='o', x=3.6, y=.02, w=7.2, h=2.4, d=2.2, fc=c, piso=0x9b6f5b, vs=[dict(t='i', x=1.6, y=.02, w=2.2, h=2.15, n=2, mh=4, mv=1, cq=0xe9e6dc, ps=0), J(4.8, .95, 1.5, 1.1, n=2, cq=0xe6e2d4, fino=1)])], [J(5, 1, 1.4, 1.1, n=2)], [J(5, 1, 1.4, 1.1, n=2)], [J(3, 1, 1.4, 1.1, n=2), J(8, 1, 1.4, 1.1, n=2)], suj=.4); quatro_aguas(p, 0, L, -D, 0, 2.85, 2.0, .7, 0x9a5b42, forro=0xe6dfcc); [fx(p, 0xe9e4d4, x - .1, x + .1, 0, 2.42, -.24, -.04, mt='reboco') for x in (6.0, 8.4)]; cadeira(p, 10.0, .03, -1.5, 0xe6e4de, -.3); solido(p, 0, L, -D, -2.2, -1, 3.1); solido(p, 0, 3.6, -2.2, 0, -1, 3.1); solido(p, 10.8, L, -2.2, 0, -1, 3.1); [solido(p, x - .1, x + .1, -.24, -.04, -1, 2.4) for x in (6.0, 8.4)]
def frented3(p): # x = 49,4 - s. Gradil branco de pontas sobre mureta branca, pátio de brita com carro
    L = p.L; frente(p, 0, 9.4, .42, 0xe7e5de, 1.45); corre_(p, 9.5, 13.6, 1.45); frente(p, 13.7, L, .42, 0xe7e5de, 1.45); [pilar(p, x - .1, x + .1, -.22, .02, 1.6, 0xe7e5de) for x in (9.45, 13.65)]; tapete(p, .2, L, -9.4, -.05, 'casca', 0xc2b8a4, .045, 3, 2); tapete(p, .2, 6.4, -2.2, -.2, 'grama', 0xffffff, .07, 3); carro(p, 11.2, -6.2, 1.6, 0x3a3f45, 1); mudas(p, (('azaleia', 1.4, -1.1, 1.0), ('hortensia', 3.4, -1.2, 1.0), ('buxinho', 5.2, -1.1, 1.2), ('arb', 1.2, -7.6, 1.0)))
def arco_v(p, x, w, h, c, z=.012): # folha dupla de veneziana com topo em arco
    def f():
        t = np.linspace(0, math.pi, 9); e = .32; T = [(w / 2 + w / 2 * math.cos(a), h - e + e * math.sin(a)) for a in t]; C = [(0, 0), (w, 0)] + T; p.mat(TB, esc(c, .8)); p._p([(u, v, 0) for u, v in C], [(0, 0, 1)] * len(C), C, orelhas(C)); p.mat(TB, c); [p.cx(u, u + .06, .0, h - .3, 0, .04, 0, 'tb') for u in (0, w / 2 - .06, w / 2, w - .06)]; O_ = np.array([[(w / 2 + (w / 2 + q) * math.cos(a), h - e + (e + q) * math.sin(a), .04) for q in (-.05, .03)] for a in t]); p.fita(O_, t, [0, .08], inv=1); p.cx(.06, w - .06, 0, .1, 0, .03, 0, 'tb')
        for k in range(int((h - .45) / .1)): [p.quad((a, .12 + k * .1, .028), (b, .12 + k * .1, .028), (b, .2 + k * .1, .008), (a, .2 + k * .1, .008)) for a, b in ((.06, w / 2 - .06), (w / 2 + .06, w - .06))]
    p.peca(('arv', w, h), x, 0 if h > 1.8 else .85, z, f)
def casad4(p): # x = 58,6 - s. Casa de tábuas creme-rosadas, varandão em telheiro com duas aberturas em arco de veneziana e duas cadeiras
    L, D = p.L, p.D; c = 0xddd3c8; y = .25; z = -2.6; t = 0x7a5644; patas(p, L, D, y, 0xa29a8e, .05)
    with p.em(mv(0, y, 0)):
        l = [J(k, .95, 1.3, 1.1, n=2, cq=0x7a5a44) for k in (2, 7)]; corpo(p, 0, L, -D, z, 2.8, c, (), l, l, [J(3, 1, 1.4, 1.1, n=2)], y0=0, mat=TB, suj=.4)
        with p.em(mv(0, 0, z)): sulcos(p, 0, L, 0, 2.8, c); arco_v(p, 1.0, 1.3, 2.25, 0x786050); arco_v(p, 4.6, 1.3, 2.25, 0x786050)
        for q in 'de':
            with p.lado(q, 0, L, -D, z): sulcos(p, 0, D + z, 0, 2.8, c, l, passo=.3)
        duas_aguas(p, 0, L, -D, z, 2.8, 1.7, .55, t, parede_=c, beira=0x4a3426)
        with p.em(mv(0, 0, z)): empena(p, 0, L, L / 2, 2.8, 1.65, c, .01)
        cadeira(p, 3.0, .02, z + .8, 0x5a4a3c, .1); cadeira(p, 3.8, .02, z + .8, 0x5a4a3c, -.1)
    # telheiro de ferro: cobre o varandão e desce até a garagem da esquerda
    x0, x1 = -2.75, L + .4; Ya, Yb = 2.55, 3.05; telha(p, (x0, Ya - .15, .35), (x1, Ya, .35), (x1, Yb, z - .1), (x0, Yb - .15, z - .1), t); telha(p, (x0, Yb - .15, z - .1), (0, Yb, z - .1), (0, Yb, -7.5), (x0, Yb - .15, -7.5), t) ; p.mat('madeira', 0xd8d0c2); p.quad((x1, Ya - .1, .35), (x0, Ya - .25, .35), (x0, Yb - .25, z), (x1, Yb - .1, z)); p.quad((0, Yb - .1, z), (x0, Yb - .25, z), (x0, Yb - .25, -7.5), (0, Yb - .1, -7.5)); p.mat(TB, 0x3a3d40)
    for x in (x0 + .1, .1, 2.8, 5.4, L - .05): p.cx(x - .035, x + .035, -.6, Ya - .12, .12, .19, 0, 'bc'); solido(p, x - .06, x + .06, .1, .2, -1, 2.4)
    p.cx(x0 + .1, L, Ya - .22, Ya - .12, .12, .19); p.cx(x0 + .07, x0 + .14, -.6, Yb - .24, -7.4, -7.33, 0, 'bc'); solido(p, x0, x0 + .2, -7.45, -7.3, -1, 2.4); solido(p, 0, L, -D, z, -1, 3.2)
    p.mat('concreto', 0xa29a8e); p.cx(-.05, L + .05, -.6, .25, z, .05, 0, 'b'); solido(p, 0, L, z, .05, -1, .25)
def frented4(p): # x = 61,6 - s. Gradil preto baixo com pontas, palmeira alta em s 56, garagem à esquerda
    L = p.L; pt = 0x26282a; portao_(p, .15, 3.0, 1.0, pt, 2, -.07, .14); solido(p, .1, 3.0, -.12, -.02, -1, 1); lanca(p, 3.05, L, .1, .95, pt, -.07, .14); mureta(p, 3.05, L, .1, 0x9a968c, 'concreto', passo=2.6); solido(p, 3.0, L, -.15, .02, -1, 1); tapete(p, .1, 3.0, -9.4, 0, 'concreto', 0xa49c90, .05, 3); tapete(p, 3.0, L, -2.1, -.15, 'grama', 0xffffff, .05, 3)
    mudas(p, (('jeriva', 61.6 - 56, -1.15, 1.0),), 1); mudas(p, (('azaleia', 4.2, -1.0, 1.0), ('samambaia', 7.4, -1.1, 1.1), ('hortrosa', 9.4, -1.0, 1.0), ('buxinho', 10.8, -1.1, 1.1)))
    with p.lado('e', 0, L, -26, 0): mureta(p, 0, 25.8, .9, 0xc9c2b4, passo=3); solido(p, 0, 25.8, -.2, 0, -1, .9)
def chapas(p, x0, x1, y0, y1, c, z): # chapa ondulada em pé: a onda vem de dobras de 25 cm em módulos
    n = max(1, round((x1 - x0) / 3.5)); w = (x1 - x0) / n; k = 14; e = w / k
    def f(): p.mat('alu', c); q = [(i * e + a * e, b) for i in range(k) for a, b in ((0, 0), (.18, .04), (.5, .04), (.68, 0))] + [(w, 0)]; p.fita(np.array([[(x, y, d) for y in (y0, y1)] for x, d in q]), [x for x, _ in q], [0, y1 - y0], lisoi=0)
    [p.peca(('chp', round(w, 2), y0, y1, c), x0 + i * w, 0, z, f) for i in range(n)]
def galpao(p): # x = 113,6 - s. Fábrica: bloco branco até 2,3 m e chapa ondulada azul; duas águas largas seguidas (a aérea mostra duas cumeeiras; a ficha conta três)
    L, D = p.L, p.D; az = 0x2c5488; bl = 0xd8d8da; H = 5.4; T = 7.5; m = L / 2; X = [0, m / 2, m, m * 1.5, L]; Y = [H, T, H, T, H]
    def parede_(w):
        parede(p, 0, w, -1.8, 2.3, bl, mat='reboco', suj=.8); p.mat(TB, 0xb4b4b6); [p.quad((0, y - .007, .006), (w, y - .007, .006), (w, y + .007, .006), (0, y + .007, .006)) for y in np.arange(.2, 2.3, .2)]
        def jun(): p.mat(TB, 0xb9b9bb); [p.quad((x - .006, y, .006), (x + .006, y, .006), (x + .006, y + .2, .006), (x - .006, y + .2, .006)) for j, y in enumerate((0, .2)) for x in np.arange(.2 + .2 * j, 4, .4)]
        n = int(w // 4); [p.peca(('jun',), i * 4 + (w - n * 4) / 2, y, 0, jun) for i in range(n) for y in np.arange(0, 2.2, .4)]; fx(p, 0x8f9498, 0, w, 2.27, 2.36, 0, .08, t='t'); chapas(p, 0, w, 2.36, H, az, .02)
    parede_(L)
    for q in 'de':
        with p.lado(q): parede_(D)
    with p.lado('f'): parede(p, 0, L, -1.8, H, bl)
    for z, s in ((.03, 1), (-D, -1)): # oitões
        for i in (0, 2): p.mat('alu', az); p._p([(X[i], H - .02, z), (X[i + 2], H - .02, z), (X[i + 1], T, z)], [(0, 0, s)] * 3, [(X[i], 0), (X[i + 2], 0), (X[i + 1], 2)], [(0, 1, 2) if s > 0 else (0, 2, 1)])
        if s > 0: p.mat(TB, esc(az, .72)); [p.quad((x - .025, H, z + .008), (x + .025, H, z + .008), (x + .025, np.interp(x, X, Y) - .05, z + .008), (x - .025, np.interp(x, X, Y) - .05, z + .008)) for x in np.arange(.5, L - .3, .5)]
    for i in range(4):
        a, b = (X[i], Y[i]), (X[i + 1], Y[i + 1]); telha(p, (b[0], b[1], .3), (b[0], b[1], -D - .2), (a[0], a[1], -D - .2), (a[0], a[1], .3), 0xa6a49a if i % 2 else 0x9b9a94, 'fibro') if a[1] > b[1] else telha(p, (a[0], a[1], -D - .2), (a[0], a[1], .3), (b[0], b[1], .3), (b[0], b[1], -D - .2), 0x9b9a94 if i else 0xa6a49a, 'fibro')
        A, B = np.array(a), np.array(b); d = B - A; g = math.dist(a, b); p.M, M = p.M @ mv(a[0], a[1], .3) @ giro(math.atan2(d[1], d[0])), p.M; fx(p, 0xc9cccd, 0, g, -.16, .05, -.02, .06); p.M = M
    p.mat('zinco', 0x9a9ea0); p.cx(m - .25, m + .25, H - .06, H + .06, -D, .32); [p.cx(x - .07, x + .07, -.6, H - .1, .06, .2, 0, 'bt') for x in (.1, m, L - .1)]; solido(p, 0, L, -D, .1, -1, T)
def anexo(p): L, D = p.L, p.D; c = 0xb9bec2; corpo(p, 0, L, -D, 0, 2.9, c); telha(p, (-.2, 2.9, .2), (L, 2.9, .2), (L, 3.1, -D), (-.2, 3.1, -D), 0x6f8fa8, 'fibro'); solido(p, 0, L, -D, 0, -1, 3) # sem referência: volume estreito ao lado do galpão, pela aérea
def calcadagalpao(p): # x = 118 - s. Cimento escuro com folhas junto do galpão e as filas de plátanos das ruas laterais
    L = p.L; tapete(p, 4.2, L - 4.5, -.98, -.02, 'concreto', 0x7f7a70, .03, 3); g = np.random.default_rng(7); p.mat(TB, 0xa5813c); P, F = [], []
    for i in range(150): x, z, a, s = float(g.uniform(1, L - 1)), -float(abs(g.normal(0, .5))) - .05, float(g.uniform(0, 6)), float(g.uniform(.05, .09)); k = len(P); P += [(x + s * math.cos(a + q), .06, z + s * math.sin(a + q)) for q in (0, 2.2, 4.1)]; F.append((k, k + 2, k + 1))
    p._p(P, [(0, 1, 0)] * len(P), [(q[0], q[2]) for q in P], F)
    mudas(p, [('platano', L - 1.6, -3.5 - 7 * i, (.92, 1.0, .86, .96, .9, 1.0)[i]) for i in range(6)] + [('platano', 1.7 + .28 * i, -4 - 7 * i, (1.0, .88, .95, .9, 1.0, .92)[i]) for i in range(6)], 1)
def patiod6(p): # x = 146 - s. Estacionamento de brita da fábrica: meio-fio branco, duas balizas, muro branco baixo no fundo, carros em três filas
    L = p.L; tapete(p, 0, L, -26.5, .05, 'casca', 0xb2a893, .045, 3, 4); p.mat('caiado', 0xe2e0d8); [p.cx(x, x + 1.45, -.3, .17, -.22, -.06, 0, 'b') for x in np.arange(0, L - 7, 1.5)]
    def f(): [(p.mat(TB, 0xd9b11f if i % 2 else 0x1d1e20), p.tubo([(0, i * .18, 0), (0, .18 + i * .18, 0)], .06, 8, 0, i == 5)) for i in range(6)]
    [(p.peca(('bal',), x, 0, -.3, f), solido(p, x - .07, x + .07, -.37, -.23, -1, 1)) for x in (14.0, 10.0)]
    mureta(p, 0, L, .9, 0xe2e0da, z=-26.6, passo=2.6); solido(p, 0, L, -26.8, -26.55, -1, .9); C = (0xd9dbdc, 0x3a3f45, 0x8e9498, 0x7c2a2a, 0xd9dbdc, 0x2f4a72)
    for j, (z, xs) in enumerate(((-4.6, (1.6, 4.3, 7.0)), (-13.2, (1.8, 4.5, 7.2, 12.4)), (-23.4, (1.6, 4.2, 6.9, 9.5, 12.2)))): [carro(p, x, z, 1.57 + .05 * ((i * 7 + j) % 3 - 1), C[(i * 2 + j) % 6], (i + j) % 2) for i, x in enumerate(xs)]
    mudas(p, [('platano', .5, -4 - 6 * i, (.95, .86, 1.0, .9)[i]) for i in range(4)], 1)
def casad6(p): edicula(0x9a5a40, 0xdcd4c4)(p) # sem referência: casa de telha vermelha atrás do pátio, com frente para a João Schulz
def escritorio(p): # escritório da fábrica no fundo do bosque: tijolo laranja, vigas azul-marinho, janelas largas, laje
    L, D = p.L, p.D; t = 0xa8623c; az = 0x1f2f5c; J_ = lambda y: [J(x, y, 3.9, 1.5, n=4, cq=0xc9cccd, fino=1) for x in np.arange(.85, L - 4, 5.0)]; f = J_(1.0) + J_(4.75); f = [v for v in f if not (9 < v['x'] < 12 and v['y'] < 2)] + [V_(10.85, .04, 3.9, 2.45, n=4, cq=az, pf=2)]
    l = [J(x, y, 3, 1.4, n=3) for x in (1.2, 6) for y in (1.0, 4.75)]; corpo(p, 0, L, -D, 0, 7.4, t, f, l, l, [J(x, y, 3, 1.4, n=3) for x in np.arange(1.2, L - 3, 5) for y in (1.0, 4.75)], mat='tijolo', suj=.4); laje(p, 0, L, -D, 0, 7.4); [p.cx(-.12, L + .12, a, b, -D - .12, .14) for a, b in ((3.35, 3.85), (7.2, 7.9)) if p.mat('reboco', az)]; p.mat('reboco', az); [p.cx(x - .2, x + .2, -1, 7.2, 0, .12, 0, 'bt') for x in np.arange(.2, L + .1, 5.0) if x < L]; fx(p, az, 10.2, 15.3, 2.75, 2.95, 0, 1.6, mt='reboco'); solido(p, 0, L, -D, 0, -1, 7.8)
def zigue(p): # x = 180 - s. Muretas brancas soltas em zigue-zague com ponta azul-marinho e grade preta entre elas; bosque com chão de brita, banco, lixeiras e bicicletário
    L = p.L; w = 0xe4e4e0; az = 0x1f2f5c; n = 8; q = L / n; a = .32
    def m(): p.mat('reboco', w, 11, 9, 9); p.cx(-1.05, 1.05, -.5, 1.2, -.09, .09, 0, 'b'); p.mat('reboco', az); p.cx(1.05, 1.35, -.5, 1.2, -.092, .092, 0, 'b')
    for i in range(n):
        x = i * q + q / 2
        with p.em(mv(x, 0, -.75, a if i % 2 else -a)): p.peca(('zig',), 0, 0, 0, m)
        solido(p, x - 1.25, x + 1.3, -1.1, -.4, -1, 1.2)
        if i < n - 1: grade_(p, x + 1.28, x + q - 1.0, .1, 1.15, 0x222426, -.75, .13, 'v', 2.4); solido(p, x + 1.25, x + q - 1, -.8, -.7, -1, 1.2)
    tapete(p, 0, L, -30, -.1, 'casca', 0x9a907c, .04, 4, 6); p.mat('concreto', 0xb5b2a8)
    with p.em(mv(21.5, 0, -4.5, .3)): p.cx(-.9, .9, .4, .5, -.22, .22); [p.cx(x - .08, x + .08, -.2, .4, -.18, .18, 0, 'bc') for x in (-.65, .65)]; solido(p, -.9, .9, -.22, .22, -1, .5)
    for i, c in enumerate((0x6b4428, 0xb5302a, 0x2b5da8, 0x8a8e90)): x = 25.0 + i * .62; fx(p, c, x, x + .48, .22, .98, -4.2, -3.8); fx(p, esc(c, .7), x - .02, x + .5, .98, 1.06, -4.22, -3.78)
    fx(p, 0x8a8e90, 24.9, 27.4, .1, .16, -4.04, -3.96); [fx(p, 0x8a8e90, x, x + .05, -.3, .6, -4.02, -3.98) for x in (24.9, 27.38)]; solido(p, 24.9, 27.45, -4.2, -3.8, -1, 1)
    def ar(): p.mat('zinco', 0x7d8286); p.tubo([(0, -.2, 0), (0, .55, 0), (0, .75, -.2), (0, .55, -.5), (0, -.2, -.6)], .025, 5)
    [p.peca(('bic',), 14 + i * .55, 0, -8.5, ar) for i in range(8)]; solido(p, 13.9, 18, -9.1, -8.5, -1, .7)
    g = np.random.default_rng(12); T = ('mata', 'rua', 'mata2', 'ligustro', 'mata', 'platano', 'mata2'); k = 0
    for j, z in enumerate((-4.4, -10.5, -17, -24)):
        for i in range(5):
            x = 3.2 + i * 6.9 + (3.2 if j % 2 else 0) + float(g.uniform(-1, 1)); z_ = z + float(g.uniform(-1.4, 1.4)); t = T[k % 7]; k += 1
            if x > L - 1.2 or (j == 0 and 20 < x < 28.5) or (j == 1 and 13 < x < 19): continue
            planta(p, t, x, z_, {'mata': .95, 'mata2': .95, 'rua': 1.6, 'ligustro': 1.4, 'platano': 1.1}[t] * float(g.uniform(.95, 1.15)), 1)
    mudas(p, (('samambaia', 6, -2.4, 1.2), ('samambaia', 11.5, -2.2, 1.3), ('azaleia', 30.5, -2.2, 1.0), ('samambaia', 18.5, -2.6, 1.1)))
# ---------- lugares ----------
P = R.poe
P('casa d1', 'd', 9.6, 18.4, 11.0, 13, casad1); P('frente d1', 'd', 6.9, 19.2, 7.8, 14, frented1, cola=1)
P('casa d2', 'd', 21.4, 33.0, 15.6, 15, casad2); P('frente d2', 'd', 19.4, 33.6, 7.8, 9, frented2, cola=1); P('fundos d2', 'd', 33.6, 37.2, 33.4, 4, edicula(0xa5613f, 0xd9d2c3))
P('casa d3', 'd', 37.0, 48.4, 17.4, 13.5, casad3); P('frente d3', 'd', 33.7, 49.4, 7.8, 9.4, frented3, cola=1)
P('casa d4', 'd', 50.8, 58.6, 10.2, 14, casad4); P('frente d4', 'd', 49.5, 61.6, 7.7, 26, frented4, cola=1); P('fundos d4', 'd', 50.2, 60.6, 30.8, 4.4, edicula(0x8a8378, 0xd6cfc2))
P('galpao', 'd', 78.6, 113.6, 7.3, 42.5, galpao); P('anexo galpao', 'd', 113.7, 115.0, 8.6, 5.5, anexo); P('calcada galpao', 'd', 74.6, 118.0, 6.25, 40, calcadagalpao, cola=1)
P('patio d6', 'd', 130.6, 146.0, 6.3, 27, patiod6, cola=1); P('fundos d6', 'd', 131.0, 143.4, 34.6, 7, casad6)
P('escritorio', 'd', 156.0, 176.0, 37.0, 11, escritorio); P('bosque d7', 'd', 146.2, 180.0, 6.3, 30, zigue, cola=1)
OBRAS = R.obras
