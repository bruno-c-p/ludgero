# Rua 12 de Junho entre a Turíbio Schmidt e a Cônego Bernardo Phillippi, pelo Street View de junho de 2025 (de frente, dos dois lados) e pela aérea do Estado.
# Lado 'e' = nordeste, 'd' = sudoeste; s em metros a partir da Turíbio. O eixo da rua no jogo faz uma barriga de 1,4 m para o lado 'e' na Álvaro Becker: ver eixo().
from leve import *
R = Rua((-171, -375), (-60, -276)); P = R.poe
TIRA = [[-137, -361.6], [-126.3, -373], [-118.1, -350.6], [-105.5, -337.7], [-95.6, -352.1], [-93.3, -336.6], [-81, -331.5], [-72, -311.3], [-179, -334.5], [-149.7, -332.6], [-145, -321.1], [-122.4, -286.5], [-116.3, -299.6], [-103.5, -287.4], [-95.3, -282.6], [-98.7, -266], [-84.1, -273.9]]
lados_ = lados; lados = lambda l: lados_([dict(cq=CI) | v for v in l])
eixo = lambda s: float(np.interp(s, [0, 12, 24, 61, 74, 136, 149], [0, -.68, -.47, .31, 1.44, .14, .4]))
PA, ES, BC = 0x6f6b70, 0x55534f, 0xe8e6e0 # pastilha cinza-roxa do edifício, cinza da loja, branco
# ---------- peças desta quadra ----------
def poli(p, P_, z=0, s=1): F = orelhas(P_); p._p([(x, y, z) for x, y in P_], [(0, 0, s)] * len(P_), P_, F if s > 0 else [(a, c, b) for a, b, c in F])
def laminas(p, x0, x1, y0, y1, z, c=0xe9e9ea, passo=.14, fundo=0x3a3b40, mont=1): # portão ou faixa de réguas deitadas com quadro branco e escuro atrás
    w, h = x1 - x0, y1 - y0
    def f():
        p.mat('liso', fundo); p.quad((0, 0, 0), (w, 0, 0), (w, h, 0), (0, h, 0)); p.mat('liso', c); [p.cx(*q, 0, .07, 0, 't') for q in ((0, .09, 0, h), (w - .09, w, 0, h), (.09, w - .09, h - .08, h), (.09, w - .09, 0, .08))]
        n = max(2, round((h - .16) / passo)); e = (h - .16) / n
        for i in range(n): p.cx(.09, w - .09, .08 + i * e + e * .22, .08 + i * e + e * .82, .02, .045, 0, 'tedb')
        for i in range(1, mont): p.cx(w * i / mont - .03, w * i / mont + .03, .08, h - .08, .02, .06, 0, 'tcb')
    p.peca(('lam', round(w, 2), round(h, 2), c, mont, passo), x0, y0, z, f)
def cobogo(p, x, y, w, h, z): # faixa de tijolo vazado no alto do galpão
    def f():
        p.mat('liso', 0x3d2a22); p.quad((0, 0, 0), (w, 0, 0), (w, h, 0), (0, h, 0)); p.mat('liso', 0x96583c); n = round(w / .21)
        for i in range(n + 1): p.cx(w * i / n - .025, w * i / n + .025, 0, h, 0, .08, 0, 'tcb')
        for i in range(5): p.cx(0, w, h * i / 4 - .022, h * i / 4 + .022, 0, .07, 0, 'ted')
    p.peca(('cob', round(w, 2)), x, y, z, f)
def ripas(p, x0, x1, y0, y1, z, c=0xb9b7b0, passo=.3): # junta de tábua em pé
    n = max(2, round((x1 - x0) / passo)); p.mat('liso', c)
    for i in range(1, n): x = x0 + (x1 - x0) * i / n; p.quad((x - .012, y0, z), (x + .012, y0, z), (x + .012, y1, z), (x - .012, y1, z))
def folhas(p, x, y, w, h, c, z=0, nf=2): # folha de veneziana encostada ou fechada
    def f():
        for i in range(nf):
            a, b = w * i / nf + .015, w * (i + 1) / nf - .015; p.mat('madeira', c); p.cx(a, b, 0, h, 0, .035, 0, 't'); p.mat('liso', tom(c, .72)); n = round(h / .12)
            for k in range(1, n): p.quad((a + .06, h * k / n - .015, .037), (b - .06, h * k / n - .015, .037), (b - .06, h * k / n + .015, .037), (a + .06, h * k / n + .015, .037))
    p.peca(('fol', round(w, 2), h, c, nf), x, y, z, f)
def tom(c, k): return sum(min(255, int((c >> s & 255) * k)) << s for s in (16, 8, 0))
def tela(p, x0, x1, y0, y1, z, passo=2.5, c=0x7d8583, m=.3): # alambrado: arame cruzado de verdade
    n = max(1, round((x1 - x0) / passo)); w = (x1 - x0) / n; h = y1 - y0
    def f():
        p.mat('zinco', c); [p.tubo([(0, y, 0), (w, y, 0)], .008, 3) for y in (0, h)]; k = round((w + h) / m)
        for i in range(1, k):
            a = i * m; q = (min(a, w), max(0, a - w)), (max(0, a - h), min(a, h)); [p.tubo([(q[0][0], u, 0), (q[1][0], v, 0)], .005, 3) for u, v in ((q[0][1], q[1][1]), (h - q[0][1], h - q[1][1]))]
    for i in range(n): p.peca(('tela', round(w, 2), round(h, 2)), x0 + i * w, y0, z, f)
def placas(p, x0, x1, z=0, lado0=1): # muro de placa de concreto pintada com vazados e topo em ondas, mourões cinza
    n = max(1, round((x1 - x0) / 1.95)); w = (x1 - x0) / n
    def g(): p.mat('concreto', 0x8d8b84); p.cx(-.065, .065, -.5, 1.22, -.07, .07, 0, 'b')
    def f():
        p.mat('caiado', 0xdcdad2, 3); p.cx(.06, w - .06, -.5, .74, -.03, .03, 0, 'edb'); p.cx(.06, w - .06, 1.0, 1.1, -.03, .03, 0, 'ed'); m = 9; e = (w - .12) / m
        for i in range(m + 1): a = .06 + e * i; p.cx(max(.06, a - .055), min(w - .06, a + .055), .74, 1.0, -.03, .03, 0, 'cb')
        for i in range(m): # topo arredondado
            a = .06 + e * i; q = [(a, 1.1), (a + e, 1.1), (a + e * .8, 1.17), (a + e * .5, 1.195), (a + e * .2, 1.17)]; poli(p, q, .03); poli(p, q, -.03, -1)
    for i in range(n + 1): p.peca(('plm',), x0 + i * w, 0, z, g)
    for i in range(n): p.peca(('pla', round(w, 2)), x0 + i * w, 0, z, f)
    solido(p, x0, x1, z - .08, z + .08, -1, 1.2)
def tamareira(p, x, z, h=2.3, k=1., rot=0): # palmeira de tronco grosso e escamado com folhas de penas em arco (foto)
    def f():
        r = np.random.default_rng(8); p.mat('madeira', 0x8b7a66); p.tubo([(0, -.4, 0), (0, .15, 0), (0, .9, 0), (0, h - .5, 0), (0, h, 0)], [.36, .32, .24, .3, .2], 9, 0, 0)
        p.mat('madeira', 0x7c6b59)
        for i in range(20): # escamas
            a = i * 2.4; y = .15 + (h - .4) * i / 20; q = .25 + .08 * abs(math.cos(y * 2.2)); c, s = math.cos(a), math.sin(a); p._p([(c * q - s * .13, y, s * q + c * .13), (c * q + s * .13, y, s * q - c * .13), (c * (q + .13), y + .2, s * (q + .13))], [(c, .2, s)] * 3, [(0, 0), (.2, 0), (.1, .2)], [(0, 1, 2), (0, 2, 1)])
        for i in range(24):
            a = i * 2.39996; e0 = 1.5 - .95 * (i / 23); L = 2.9 + .5 * float(r.random()); c, s = math.cos(a), math.sin(a); q = [(0., h)]; e = e0; n = 8
            for j in range(n): q.append((q[-1][0] + math.cos(e) * L / n, q[-1][1] + math.sin(e) * L / n)); e -= (.95 + .25 * (i / 23)) / n
            W = lambda u, y, v: (c * u - s * v, y, s * u + c * v); p.mat('liso', [0x7a8f5c, 0x68804c, 0x8c9f6c][i % 3]); p.tubo([W(u, y, 0) for u, y in q[::2] + [q[-1]]], .018, 3)
            for j in range(1, n + 1):
                for o in (0, .5):
                    if j == n and o: continue
                    t = (j + o) / n; u, y = np.array(q[j]) * (1 - o) + np.array(q[min(n, j + 1)]) * o; l = .62 * math.sin(math.pi * min(1, t * .86 + .1)) ** .7 + .12
                    for sg in (-1, 1): p._p([W(u - .12, y, 0), W(u + .12, y, 0), W(u + l * .7, y - l * .05, sg * l)], [(0, 1, 0)] * 3, [(0, 0), (.1, 0), (0, l)], [(0, 1, 2), (0, 2, 1)])
    p.peca(('tam', h), x, 0, z, f, mv(0, 0, 0, rot)); solido(p, x - .3, x + .3, z - .3, z + .3, -1, h)
def capim(p, x0, x1, z0, z1, n, sem=1, s=(.5, 1.)): g = np.random.default_rng(sem); [planta(p, 'tufo', float(g.uniform(x0, x1)), float(g.uniform(z0, z1)), round(float(g.uniform(*s)), 2)) for _ in range(n)]
def calcada(cor, larg, faixas=(), verm=0, mt='ladrilho'):
    def f(p):
        L = p.L; tapete(p, 0, L, -larg, -.16, mt, cor, .178, 3)
        if verm: tapete(p, 0, L, -verm - .4, -verm, 'ladrilho', 0xa3564b, .2, 3)
        for a, b, c, m in faixas: tapete(p, a, b, -larg, -.16, m, c, .186, 2)
    return f
# ---------- lado nordeste ----------
def subestacao(p): # muro branco da esquina com três transformadores, dois postes e a travessa de alta tensão
    L = p.L; W = 14.5; mureta(p, 0, L, 2.3, BC, capa=0x8d887e); p.mat('reboco', 0xb6b3ab); solido(p, 0, L, -.2, 0, -1, 2.3)
    with p.lado('e', 0, L, -W, 0): mureta(p, W - 3.4, W, 2.3, BC, capa=0x8d887e); portao_(p, W - 6.2, W - 3.5, 2.3, 0x33363a, 2, -.08, .13, 1); mureta(p, 0, W - 6.3, 2.0, BC, capa=0x8d887e); solido(p, 0, W, -.2, 0, -1, 2.2)
    tapete(p, .2, L, -W, -.2, 'concreto', 0xa9a294, .03, 3); p.mat('concreto', 0xa7a398); p.cx(1.6, 9.0, -.5, 1.3, -4.4, -2.1, 0, 'b'); solido(p, 1.6, 9.0, -4.4, -2.1, -1, 4.3)
    p.mat('liso', 0xf0efe9); p.cx(6.6, 7.6, 1.55, 2.2, 0, .015, 0, 't'); p.mat('liso', 0xb8281f); p.cx(6.62, 7.58, 2.02, 2.18, .015, .02, 0, 't'); texto(p, 'ALTA', 6.95, 1.84, .11, .01, 0x1c1c1c); texto(p, 'TENSÃO', 6.98, 1.66, .11, .01, 0x1c1c1c); p.mat('liso', 0xe8c02a); poli(p, [(7.32, 1.66), (7.54, 1.66), (7.43, 1.86)], .018)
    def poste():
        p.mat('concreto', 0x837b70); p.tubo([(0, -.5, 0), (0, 12.2, 0)], [.2, .13], 8, 0, 1); p.mat('madeira', 0x5b4e42)
        for dz in (-.16, .16): p.cx(-.07, .07, 11.7 - dz, 11.84 - dz, -1.2, 1.2) 
        p.mat('tijovidro', 0xcfcfc8); [p.tubo([(0, 11.9, z), (0, 12.1, z)], .05, 6, 0, 1) for z in (-1.05, -.4, .4, 1.05)]
    for x in (1.0, 9.6): p.peca(('ptr',), x, 0, -2.5, poste)
    p.mat('madeira', 0x54483d); [p.cx(.6, 10.0, y, y + .11, z, z + .11) for y, z in ((7.55, -2.35), (7.95, -2.3), (8.25, -2.35))]
    def trafo():
        p.mat('liso', 0xa3adb3); p.tubo([(0, 1.3, 0), (0, 4.0, 0), (0, 4.12, 0)], [.62, .62, .56], 14, 0, 1); p.mat('liso', 0x8b969c)
        for s in (-1, 1):
            for j in range(5): p.cx(min(s * .66, s * 1.0), max(s * .66, s * 1.0), 1.5, 3.85, -.5 + j * .22, -.42 + j * .22, 0, 'b')
        p.mat('tijovidro', 0x5a4038); [p.tubo([(x, 4.1, z), (x, 4.5, z)], .06, 6, 0, 1) for x, z in ((-.3, .2), (.28, .25), (.35, -.2))]
    for x in (3.0, 5.3, 7.6): p.peca(('trf',), x, 0, -3.2, trafo)
    p.mat('borracha', 0x2c2d2e)
    for x in (3.0, 5.3, 7.6):
        for d, t in ((-.3, 0), (.0, 1), (.3, 2)): p.tubo([(x + d, 4.45, -3.0), (x + d - .1, 6.2, -2.5), (x + d - .15, 7.5, -2.3)], .012, 4); p.cx(x + d - .19, x + d - .11, 7.35, 8.0, -2.24, -2.16); p.tubo([(x + d - .15, 8.35, -2.3), (x + d + .15, 10.2, -2.2), (x + d - .05, 12.0, -2.5 + [-1.05, .4, 1.05][t])], .01, 4)
    for z in (-1.05, .4, 1.05): p.tubo([(1.0, 12.1, -2.5 + z), (5.3, 11.92, -2.5 + z), (9.6, 12.1, -2.5 + z)], .012, 4)
    planta(p, 'palm', 2.0, -9.5, .62, 1); planta(p, 'palm', 1.6, -13, .7, 1); planta(p, 'palm', 4.6, -12.6, .55, 1); capim(p, 1, 4, .15, .3, 3, 4, (.5, .8))
def telheiro(p): cobertura(p, 0, p.L, -9, 0, 3.3, 0xb9bdbe, 0x3a3f42, 3, 1.0); p.mat('reboco', 0xf0efeb); p._p([(0, 3.32, .02), (p.L, 3.32, .02), (p.L, 4.3, .02)], [(0, 0, 1)] * 3, [(0, 0), (6, 0), (6, 1)], [(0, 1, 2)])
def galpaobranco(p): # galpão branco de seis panos: pilares e barra cinza, tijolo vazado no alto
    L, D = p.L, p.D; c = 0x515960; w = L / 6; h = 6.1; vz = lambda n, e, a=.42: [dict(t='h', x=i * e + a, y=4.6, w=e - 2 * a, h=.84, d=.12) for i in range(n)]
    corpo(p, 0, L, -D, 0, h, BC, vz(6, w), [dict(t='h', x=D - 4.6, y=4.4, w=2, h=.8, d=.1)], vz(4, D / 4, .7), suj=.5); [cobogo(p, i * w + .42, 4.6, w - .84, .84, -.115) for i in range(6)]
    with p.lado('e'): [cobogo(p, i * D / 4 + .7, 4.6, D / 4 - 1.4, .84, -.115) for i in range(4)]
    with p.lado('d'): cobogo(p, D - 4.6, 4.4, 2, .8, -.09)
    p.mat('liso', c)
    for i in range(7): x = min(L - .3, max(0, i * w - .15)); p.cx(x, x + .3, -1, h + .05, 0, .17, 0, 'tb')
    p.cx(0, L, -1, .25, 0, .07, 0, 'tb'); p.cx(0, L, h - .1, h + .06, 0, .3, 0, 't')
    for q in 'de': # faixas cinza da lateral: pilares e viga inclinada junto do telhado
        with p.lado(q):
            p.mat('liso', c); [p.cx(x, x + .3, -1, h - .1, 0, .13, 0, 'tb') for x in (0, D / 2 - .15, D - .3)]; p.cx(0, D, -1, .25, 0, .06, 0, 'tb'); p.cx(0, D, h - .55, h - .25, 0, .1, 0, 't'); p.cx(D / 2 - .15, D / 2 + .15, h - .3, h + 1.4, 0, .1, 0, 'tb')
            for a, b in ((0, D / 2), (D / 2, D)): f = lambda x: h + 1.7 * (1 - abs(x - D / 2) / (D / 2)); p.quad((a, f(a) - .42, .1), (b, f(b) - .42, .1), (b, f(b) - .02, .1), (a, f(a) - .02, .1))
    duas_aguas(p, 0, L, -D, 0, h, 1.7, .22, 0xa7a9a7, 'fibro', BC, 0, c); medidor(p, 2 * w + .5, 1.45, 0, 1); p.mat('liso', 0x7b7e7e); p.cx(L - 1.0, L - .5, -.3, .9, .2, .75); solido(p, 0, L, -D, 0, -1, h)
def anexogalpao(p): L, D = p.L, p.D; corpo(p, 0, L, -D, 0, 3.4, 0xdad7ce, [], [J(k, 1.4, 1.4, .8, n=2, fino=1) for k in (2, 7)], [J(k, 1.4, 1.4, .8, n=2, fino=1) for k in (2, 7)]); duas_aguas(p, 0, L, -D, 0, 3.4, .7, .3, 0xc3c4c0, 'fibro', 0xdad7ce); solido(p, 0, L, -D, 0, -1, 3.4)
def casa1(p): # casa branca de oitão, telha escura, janela de veneziana marrom fechada e varandinha à direita
    L, D = p.L, p.D; m = 0x5b3426; corpo(p, 0, L, -D, 0, 3.05, 0xebe9e4, [dict(t='o', x=5.0, y=.02, w=L - 5.2, h=2.5, d=1.7, fc=0xe6e4de, piso=0x9b8f84, vs=[P_(5.1, .85, 2.15, pc=0x2a1c18), J(6.5, .95, .5, 1.25, n=1, cq=m, fino=1), J(7.6, .95, .5, 1.25, n=1, cq=m, fino=1)])], lados([J(3, 1, 1.4, 1.2, n=2, cq=m), J(9, 1, 1.4, 1.2, n=2, cq=m)]), lados([J(3, 1, 1.4, 1.2, n=2, cq=m), J(8, 1, 1.4, 1.2, n=2, cq=m)]), suj=.5)
    folhas(p, 1.9, 1.0, 1.35, 1.4, m, .005); p.mat('concreto', PEDRA); p.cx(1.85, 3.3, .93, .99, 0, .07, 0, 't'); duas_aguas(p, 0, L, -D, 0, 3.05, 1.85, .75, 0x86827a, parede_=0xebe9e4, beira=0x4a2a20)
    p.mat('madeira', 0x4a2a20); [p.cx(x - .05, x + .05, 3.05 + 1.85 * (1 - abs(x - L / 2) / (L / 2)) - .3, 3.05 + 1.85 * (1 - abs(x - L / 2) / (L / 2)) - .13, 0, .7) for x in (.5, 2.4, L / 2, L - 2.4, L - .5)]
    p.mat('concreto', 0xa39c90); p.cx(4.8, L, -.6, .02, 0, .5); arandela(p, L / 2, 3.9); solido(p, 0, L, -D, -1.7, -1, 3); solido(p, 0, 5.0, -1.7, 0, -1, 3)
def carport(p): # telheiro baixo de madeira ao lado da casa, fechado de tábuas na ponta
    L, D = p.L, p.D; cobertura(p, -.3, L, -D, 0, 2.55, 0x8a8781, 0x5d4a3a, 3, .25, 1, .07); p.mat('madeira', 0x8d7b66); p.cx(L - .12, L - .02, -.6, 2.5, -D, 0); p.cx(L - 1.7, L - .1, -.6, 2.4, -.12, -.04); ripas(p, L - 1.7, L - .1, 0, 2.4, -.035, 0x5e5042, .16); p.mat('madeira', 0x6f5c49); p.cx(0, L, -.6, 2.6, -D, -D + .1); solido(p, L - 1.7, L, -D, 0, -1, 2.5); solido(p, 0, L, -D - .1, -D + .1, -1, 2.5)
def frente1(p): # base de pedra, gradil marrom-avermelhado e jardim de arbustos podados
    L = p.L; c = 0x7c4a3c; gx0, gx1 = 11.7, 15.6
    for a, b in ((0, 7.4), (8.4, gx0), (gx1, L)): mureta(p, a, b, .32, 0x8b857b, 'pedra', e=.22, capa=0x9a948a); grade_(p, a, b, .42, 1.5, c, -.1, .13, 'v', 2.3); solido(p, a, b, -.22, 0, -1, 1.5)
    portao_(p, 7.45, 8.35, 1.5, c, 1, -.1, .12); portao_(p, gx0 + .05, gx1 - .05, 1.5, c, 2, -.1, .12); solido(p, 7.4, 8.4, -.15, -.05, -1, 1.5); solido(p, gx0, gx1, -.15, -.05, -1, 1.5)
    tapete(p, 0, 7.4, -4.2, -.2, 'grama', 0xcfc4ae, .05); tapete(p, 7.4, 8.5, -4.2, 0, 'ladrilho', 0xb9b2a6, .06); tapete(p, 8.5, gx0, -4.2, -.2, 'grama', 0xe8e4d8, .05); tapete(p, gx0, gx1 + .6, -13, 0, 'concreto', 0x9c9388, .04)
    for i in range(6): planta(p, 'buxinho', .7 + i * .62, -2.6 - .28 * (i % 2), 1.35); planta(p, 'buxinho', .5, -1.2 - i * .5, 1.3)
    for t, x, z, s in (('buxinho', 5.0, -1.3, 1.1), ('buxinho', 4.3, -2.6, 1.2), ('buxinho', 5.9, -1.7, 1.2), ('hortrosa', 3.4, -1.0, .8), ('ligustro', 9.4, -1.6, .28), ('hortensia', 10.6, -2.4, 1.2), ('hortrosa', 6.8, -.8, .7), ('buxinho', 10.9, -1.1, 1.0), ('buxinho', 2.4, -1.2, .9)): planta(p, t, x, z, s)
    for x, z, s in ((-2, -24, .9), (4, -26, 1.0), (10, -28, .85)): planta(p, 'mata2', x, z, s, 1)
def casa2(p): # casa térrea rosada bem clara, telhado cinza-claro de quatro águas, varanda à esquerda e janela com veneziana branca aberta
    L, D = p.L, p.D; c = 0xe3d6cc; b = 0xf0efec; corpo(p, 0, L, -D, 0, 2.95, c, [dict(t='o', x=.4, y=.02, w=4.1, h=2.45, d=1.5, fc=0xe6dcd2, piso=0xbdb6ac, vs=[J(.9, .45, 1.7, 1.75, n=2, cq=b, fino=1, ps=0), P_(3.2, .95, 2.15, pc=0xded6c8)]), J(5.95, .95, .95, 1.25, n=2, cq=b, fino=1)], lados([J(2.5, 1, .8, .7, n=1, cq=PR), J(6, 1, 1.4, 1.1, n=2, cq=b), J(10, 1, 1.4, 1.1, n=2, cq=b)]), lados([J(3, 1, 1.4, 1.1, n=2, cq=b), J(9, 1, 1.4, 1.1, n=2, cq=b)]), suj=.4)
    folhas(p, 5.42, .95, .5, 1.25, b, .01, 1); folhas(p, 6.94, .95, .5, 1.25, b, .01, 1); quatro_aguas(p, 0, L, -D, 0, 2.95, 1.7, .75, 0xb7bab9, 'fibro', 0xf0efec)
    with p.lado('d'): split(p, 4.6, 1.6, 0); split(p, 8.6, 1.6, 0)
    p.mat('reboco', 0xc7beb3); p.cx(-.2, L + .2, -1, .02, -D - .2, .45); solido(p, 0, L, -D, -1.5, -1, 3); solido(p, 4.5, L, -1.5, 0, -1, 3); solido(p, 0, .4, -1.5, 0, -1, 3)
def frente2(p): # base baixa de concreto manchado e gradil branco; portão de correr à esquerda, portãozinho no meio
    L = p.L; b = 0xe9e9e6
    for a, r in ((3.4, 6.7), (7.6, L)): mureta(p, a, r, .3, 0xa39d92, 'casca', e=.16); grade_(p, a, r, .36, 1.45, b, -.08, .13, 'v', 2.1); solido(p, a, r, -.2, 0, -1, 1.45)
    grade_(p, 0, 3.4, .06, 1.45, b, -.16, .12, 'v', 3.4); portao_(p, 6.75, 7.55, 1.45, b, 1, -.08, .12); solido(p, 0, 3.4, -.2, -.1, -1, 1.45); solido(p, 6.7, 7.6, -.14, -.02, -1, 1.45)
    tapete(p, 3.2, L, -4, -.2, 'grama', 0xffffff, .05); tapete(p, 6.6, 7.7, -4, 0, 'concreto', 0xb7b0a4, .07); tapete(p, 0, .9, -19, 0, 'ladrilho', 0xa88f7e, .05, 4); tapete(p, .9, 2.0, -19, 0, 'grama', 0xffffff, .045, 4); tapete(p, 2.0, 3.0, -19, 0, 'ladrilho', 0xa88f7e, .05, 4)
    for t, x, z, s in (('bana', -.1, -5.4, .75), ('azaleia', .1, -3.2, 1.4), ('ligustro', .2, -7.6, .6), ('buxinho', 5.4, -3.6, .7), ('buxinho', 12.0, -3.5, .7)): planta(p, t, x, z, s)
    with p.em(mv(0, 0, -19)): mureta(p, -.3, 4.2, 2.3, 0x9aabb8, 'reboco'); solido(p, -.3, 4.2, -.2, 0, -1, 2.3)
def fundos2(p): # dois pisos bege com telhado claro de quatro águas, visto por cima do muro dos fundos
    L, D = p.L, p.D; c = 0xd9cfb9; w = lambda W: lados([J(k, y, 1.5, 1.2, n=2, cq=BR) for k in np.arange(1.4, W - 2, 4.2) for y in (.95, 3.9)]); corpo(p, 0, L, -D, 0, 5.8, c, w(L), w(D), w(D), w(L)); quatro_aguas(p, 0, L, -D, 0, 5.8, 1.6, .7, 0x9c8069); solido(p, 0, L, -D, 0, -1, 5.8)
def rosa(p): # casa rosa de telha escura com varanda corrida de quatro pilares
    L, D = p.L, p.D; c = 0xd8adb0; b = 0xe9e5e0; e = 1.5; corpo(p, 0, L, -D, -e, 2.9, c, [P_(6.35, .85, 2.15, pc=0x2c211d), J(7.75, .95, .5, 1.15, n=1, cq=b, fino=1), J(8.6, .95, .5, 1.15, n=1, cq=b, fino=1), J(1.55, .95, .75, 1.15, n=1, cq=PR, fino=1), J(4.6, .95, .75, 1.15, n=1, cq=PR, fino=1)], lados([J(3, 1, 1.3, 1.1, n=2, cq=b)]), lados([J(2.5, 1, 1.3, 1.1, n=2, cq=b)]), suj=.6)
    with p.em(mv(0, 0, -e)):
        folhas(p, .75, .95, .78, 1.15, b, .012, 1); folhas(p, 3.8, .95, .78, 1.15, b, .012, 1); p.mat('madeira', 0x9a6b42); p.cx(2.6, 3.2, 1.0, 2.2, 0, .05, 0, 't'); p.mat('madeira', 0x6b4527); [p.cx(2.65 + (i % 2) * .28, 2.87 + (i % 2) * .28, 1.08 + i // 2 * .37, 1.36 + i // 2 * .37, .05, .065, 0, 't') for i in range(6)]
    p.mat('concreto', 0xb3a89f); p.cx(-.1, L + .1, -.8, .04, -e, .15, 0, 'b')
    for x in (.0, 2.35, 4.75, 7.15, L - .22): p.mat('reboco', 0xe0babb); p.cx(x, x + .22, 0, 2.3, -.24, -.02, 0, 'cb')
    p.mat('madeira', 0xd9d4cc); p.cx(-.1, L + .1, 2.28, 2.42, -.2, -.08); duas_aguas(p, 0, L, -D, -e, 2.9, 1.45, .5, 0x86847a, parede_=c, frente=0, beira=0x4b3a32); telha(p, (-.5, 2.38, .4), (L + .5, 2.38, .4), (L + .5, 2.86, -e + .1), (-.5, 2.86, -e + .1), 0x8a7c6e); calha_(p, -.5, L + .5, 2.36, .4); solido(p, 0, L, -D, -e, -1, 2.9)
def cercarosa(p): # base rosa com grade branca, dois pilares rosa no portãozinho e jardim seco com caminho de pedra curva
    L = p.L; b = 0xe4e2de; c = 0xcf93a2; xs = ((0, 1.2), (4.3, 7.9), (9.4, L)); mureta(p, 1.2, 4.3, .1, 0xa8a094, 'concreto')
    for a, r in xs: mureta(p, a, r, .36, c, 'caiado', capa=0xc58b99); grade_(p, a, r, .42, 1.45, b, -.08, .13, 'v', 1.9)
    portao_(p, 1.25, 4.25, 1.42, b, 2, -.08, .13); portao_(p, 8.2, 9.1, 1.4, b, 1, -.08, .12); solido(p, 0, L, -.2, 0, -1, 1.45)
    for x in (7.9, 9.12): p.mat('caiado', c); p.cx(x, x + .27, -.5, 1.55, -.22, .05, 0, 'b')
    tapete(p, 0, L, -3.4, -.2, 'concreto', 0x9d9484, .04); tapete(p, 0, 4.2, -14, -3.4, 'concreto', 0xa39b8d, .04, 3); p.mat('concreto', 0xcfc9be)
    for x0, r in ((7.6, 1.6), (10.6, 1.9), (12.6, 1.3)): t = np.linspace(.2, 2.9, 9); p.corre([(-.07, .02), (0, .14), (.07, .02)], [(x0 + r * math.cos(a), -2.6 + r * .7 * math.sin(a)) for a in t[::-1]], 1, 1)
    for t, x, z, s in (('vasocapim', 11.4, -2.2, 1.1), ('buxinho', 13.2, -1.4, .7), ('touceira', .6, -7, .7), ('touceira', .7, -9.4, .8), ('azaleia', .6, -5, 1.0)): planta(p, t, x, z, s)
def giardino(p): # edifício: embasamento de pastilha cinza com faixa de réguas brancas, dois portões e marquise; torre com sacadas envidraçadas
    L, D = p.L, p.D; H = 7.3; cl, br = 0xb7b3ae, 0xe2e0dc; corpo(p, 0, L, -D, 0, H, PA, [dict(t='h', x=.25, y=1.25, w=2.75, h=3.0, d=.12), dict(t='h', x=4.65, y=.02, w=3.0, h=2.6, d=.12), dict(t='o', x=12.2, y=.02, w=1.75, h=2.5, d=1.9, fc=0x5b575b, vs=[P_(12.6, 1.0, 2.2, pc=0x26262a)])], mat='pastilha', suj=.3)
    laminas(p, .25, 3.0, 1.25, 4.25, -.115); laminas(p, 4.65, 7.65, .02, 2.62, -.115)
    p.mat('reboco', br); p.cx(-.06, L + .06, 4.72, 4.86, 0, .24, 0, 't'); p.cx(-.06, L + .06, 5.85, 5.99, 0, .24, 0, 't'); laminas(p, 0, L, 4.86, 5.85, .05, 0xd9dadb, .16, 0x55565c, 8); p.cx(3.1, L + .5, 3.05, 3.22, 0, .95); p.mat('pastilha', PA); p.cx(3.1, L + .05, 2.72, 3.05, 0, .1, 0, 't')
    for x in (0, L - .22): p.mat('pastilha', PA); p.cx(x, x + .22, H, H + .45, -D, 0, 0, 'b')
    p.mat('zinco', 0xc9c9c6); p.cx(-.03, L + .03, H, H + .05, -.24, .03); laje(p, 0, L, -D, 0, H - .02, 0x9c9892)
    texto(p, 'Residencial Giardino', 10.05, 2.05, .3, .0, 0xd3d8d8, larg=3.1, grosso=.018); solido(p, 0, L, -D, -1.9, -1, H); solido(p, 0, 12.2, -1.9, 0, -1, H)
    N, fh = 8, 2.9; W = 11.4; T = 27.; h = N * fh; ly = [i * fh for i in range(N)]; cz = 0x77737a
    with p.em(mv(2.3, H - .02, -4.4)):
        with p.em(I4): parede(p, 0, 1.2, 0, h, cz, [J(.12, y + .95, 1.0, 1.35, n=1, cq=CI, fino=1, ps=0) for y in ly], mat='pastilha', base=0); parede(p, 1.2, 6.7, 0, h, 0x99959a, [], mat='reboco', base=0); parede(p, 6.7, 7.7, 0, h, br, [], base=0); parede(p, 7.7, W - .6, 0, h, cz, [], mat='pastilha', base=0); parede(p, W - .6, W, 0, h, br, [], base=0)
        for y in ly: # sacadas: peitoril claro, faixa de vidro inteira, forro
            p.mat('reboco', cl); p.cx(1.2, 6.7, y + .0, y + 1.25, 0, 1.45, 0, 't'); p.cx(1.25, 6.65, y + 2.62, y + 2.9, 0, 1.38, 0, 't'); vitrine_v(p, 1.3, 6.6, y + 1.25, 1.37, 1.36, 6)
            for x, s in ((1.3, -1), (6.6, 1)):
                with p.em(mv(x, 0, 0 if s < 0 else 1.37, s * math.pi / 2)): vitrine_v(p, 0, 1.37, y + 1.25, 0, 1.36, 1)
        F = 16.5 # fundo da parte cinza na lateral esquerda; atrás é branco com sacadas
        with p.em(mv(0, 0, -T, -math.pi / 2)): # face esquerda, contada de trás para a frente
            A = T - F; parede(p, 0, A, 0, h, br, [J(A - 2.6, y + 1, 1.0, 1.0, n=2, cq=CI, fino=1) for y in ly] + [J(A - 5.2, y + 1.2, .6, .6, n=1, cq=CI, fino=1) for y in ly], base=0); parede(p, A, T, 0, h, cz, [J(k, y + 1.0, 1.35 if i % 2 == 0 else .75, 1.05, n=2 if i % 2 == 0 else 1, cq=CI, fino=1) for i, k in enumerate((A + 1.2, A + 4.2, A + 7.0, A + 10.0)) for y in ly] + [J(T - 2.9, y + .95, 2.3, 1.35, n=2, cq=CI, fino=1, ps=0) for y in ly], mat='pastilha', base=0)
            for y in ly: p.mat('reboco', cl); p.cx(.1, 4.2, y, y + 1.0, 0, 1.2, 0, 't'); p.mat('vidro', 0xffffff, 31.5, 3.6, 1.5); p.quad((.4, y + 1.0, .02), (4.0, y + 1.0, .02), (4.0, y + 2.4, .02), (.4, y + 2.4, .02), [(0, 0), (3.6, 0), (3.6, 1.4), (0, 1.4)])
        with p.em(mv(W, 0, 0, math.pi / 2)): # face direita: branca na frente, cinza atrás
            parede(p, 0, 9, 0, h, br, [J(k, y + 1.1, w, a, n=n, cq=CI, fino=1) for k, w, a, n in ((1.6, .7, .7, 1), (4.4, 1.3, 1.1, 2), (7.2, .7, .7, 1)) for y in ly], base=0); parede(p, 9, T, 0, h, cz, [J(k, y + 1.0, 1.4 if i % 2 else .7, 1.05, n=2 if i % 2 else 1, cq=CI, fino=1) for i, k in enumerate((11.2, 15.0, 19.0, 23.2)) for y in ly], mat='pastilha', base=0)
            for i, y in enumerate(ly[:6]): split(p, 9.6, y + .5, .0)
        with p.em(mv(W, 0, -T, math.pi)): parede(p, 0, W, 0, h, br, [J(k, y + 1, 1.3, 1.1, n=2, cq=CI, fino=1) for k in (1.6, 8.4) for y in ly], base=0)
        platibanda(p, 0, W, -T, 0, h, .8, cz); p.mat('reboco', cz); p.cx(3.2, 8.4, h, h + 3.4, -14.5, -7.5, 0, 'b')
def vitrine_v(p, x0, x1, y, z, h, n): # vidro de sacada em folhas
    w = x1 - x0; e = w / n
    def f(): p.mat('alu', 0xb9bcbc); [p.cx(max(0, e * i - .022), min(w, e * i + .022), 0, h, 0, .04, 0, 'tcb') for i in range(n + 1)]; p.cx(0, w, 0, .05, 0, .05, 0, 'ted'); p.mat('vidro', 0xffffff, 57.5, w, h); p.quad((0, 0, .01), (w, 0, .01), (w, h, .01), (0, h, .01), [(0, 0), (w, 0), (w, h), (0, h)])
    p.peca(('vsa', round(w, 2), n), x0, y, z, f)
def frentegiardino(p): # rampa da garagem de cima, casa dos medidores com discos brancos, entrada rebaixada e jardim de pedrisco
    L, D = p.L, p.D; m = 8; z1 = -D
    for i in range(m): a, b = z1 * i / m, z1 * (i + 1) / m; ya, yb = 1.25 * i / m, 1.25 * (i + 1) / m; p.mat('concreto', 0xa59f94); p.quad((.12, ya + .05, a), (2.7, ya + .05, a), (2.7, yb + .05, b), (.12, yb + .05, b)); p.mat('liso', 0x77726a); p.quad((.3, ya + .06, a), (1.4, yb + .06, b), (1.4, yb + .07, b - .03), (.3, ya + .07, a - .03)); p.quad((1.4, yb + .06, b), (2.5, ya + .06, a), (2.5, ya + .07, a - .03), (1.4, yb + .07, b - .03)); solido(p, .1, 2.7, b, a, -1, (ya + yb) / 2 + .05)
    p.mat('pastilha', PA); p.quad((2.7, -.4, 0), (2.7, -.4, z1), (2.7, 1.3, z1), (2.7, .05, 0))
    for x, s in ((-.12, -1), (.12, 1)): q = [(x, -.5, z1), (x, -.5, 0), (x, 1.05, 0), (x, 2.4, z1)]; p.quad(*(q if s < 0 else [q[1], q[0], q[3], q[2]]))
    p.quad((-.12, -.5, 0), (.12, -.5, 0), (.12, 1.05, 0), (-.12, 1.05, 0)); p.mat('zinco', 0xcfcdc6); p.quad((-.15, 1.07, .02), (.15, 1.07, .02), (.15, 2.42, z1), (-.15, 2.42, z1)); solido(p, -.12, .12, z1, 0, -1, 1.6)
    p.mat('pastilha', PA); p.cx(2.75, 4.5, -.5, 2.3, -2.4, -.15, 0, 'b'); p.mat('reboco', 0xdedcd6); p.cx(2.65, 4.62, 2.3, 2.42, -2.5, -.05); [disco_(p, x, y, -.145, .13) for x in (3.12, 4.1) for y in (.35, 2.02)]; p.mat('alu', 0xb9bdbe); p.cx(4.5, 4.54, .2, 1.9, -2.0, -.6, 0, 'e'); solido(p, 2.75, 4.5, -2.4, -.15, -1, 2.4)
    tapete(p, 2.7, L, z1, 0, 'ladrilho', 0xa39c91, .06, 3); p.mat('pastilha', 0xe1e0db)
    for q in ((7.7, 12.9, -.75, -.55), (7.7, 12.9, -3.9, -3.75), (7.7, 7.9, -3.75, -.75), (12.7, 12.9, -3.75, -.75)): p.cx(q[0], q[1], -.4, .26, q[2], q[3], 0, 'b')
    tapete(p, 7.9, 12.7, -3.75, -.75, 'concreto', 0xcbb99a, .2); p.mat('alu', 0xaab0b1)
    for x in (7.8, 9.5, 11.2, 12.8): p.cx(x - .02, x + .02, .26, 1.1, -.67, -.63, 0, 'b')
    for z in (-2.2, -3.7): [p.cx(x - .02, x + .02, .26, 1.1, z - .02, z + .02, 0, 'b') for x in (7.8, 12.8)]
    p.mat('liso', 0xb5cbc6); p.cx(7.8, 12.8, 1.08, 1.1, -.66, -.64); [p.cx(x - .01, x + .01, 1.08, 1.1, -3.7, -.65) for x in (7.8, 12.8)]; solido(p, 7.7, 12.9, -3.9, -.55, -1, 1.1)
    for i, (x, z) in enumerate(((8.4, -1.3), (9.1, -1.1), (9.7, -1.5), (10.2, -1.1), (10.9, -1.5), (11.3, -1.1), (12.2, -1.3), (10.4, -2.0))): planta(p, 'buxinho', x, z, .62 + .1 * (i % 3))
    for x in (9.0, 11.2): planta(p, 'touceira', x, -2.9, 1.15)
    capim(p, 8.2, 12.5, -2.6, -1.8, 5, 3); p.mat('liso', 0x5d7a55); [p.tubo([(x + d, .1, -3.4), (x + d, k, -3.4)], .06, 6, 0, 1) for x in (8.3, 10.2) for d, k in ((0, 1.6), (.16, 1.25), (-.15, 1.0))]
    p.mat('pastilha', PA); p.cx(L - .1, L + .12, -.5, 1.6, z1, 0, 0, 'b'); p.mat('zinco', 0xcfcdc6); p.cx(L - .13, L + .15, 1.6, 1.65, z1, .03); solido(p, L - .1, L + .12, z1, 0, -1, 1.6)
def disco_(p, x, y, z, r): p.peca(('dsc',), x, y, z, lambda: (p.mat('liso', 0xdedcd2), p.disco(0, 0, .01, r, 12), p.mat('liso', 0xb7b4a8), p.disco(0, 0, .014, r * .62, 10)))
def passagem(p): # entrada escura entre o edifício e a loja, com viga e portão de chapa no fundo
    L, D = p.L, p.D; c = 0x4b494a; tapete(p, 0, L, -14, 0, 'ladrilho', 0xa19a8e, .06, 3); p.mat('reboco', c); p.cx(0, .3, -.5, 3.1, -5.2, -1.2, 0, 'b'); p.cx(-.1, L, 2.85, 3.15, -5.2, -1.2); p.cx(L - .2, L, -.5, 2.9, -5.2, -4.2, 0, 'b'); portao_(p, .3, L - .2, 2.75, 0x26272a, 1, -5.0, .13, 1); solido(p, 0, L, -5.1, -4.9, -1, 2.8); solido(p, 0, .3, -5.2, -1.2, -1, 3)
    p.mat('alu', 0xcfd2d0); p.cx(.29, .33, 1.2, 1.55, -2.6, -2.2, 0, 'e'); telha(p, (0, 2.9, -7), (L, 2.9, -7), (L, 3.5, -14), (0, 3.5, -14), 0x7c5e52)
def facil(p): # loja de internet: frente cinza-escura, marquise verde, moldura preta e painel branco com o nome
    L, D = p.L, p.D; v = 0x1f9a50; pt = 0x1b1d24; corpo(p, 0, L, -6, 0, 5.65, ES, [J(.95, 1.1, 1.25, 1.75, n=2, cq=0xe6e8e6, fino=1), dict(t='o', x=2.95, y=.02, w=3.95, h=3.0, d=.9, fc=0xe9e8e4, piso=0xaaa59b, vs=[V_(4.25, .05, 2.6, 2.6, n=2, pf=1, cq=v, ramo=3)]), J(7.8, 1.1, 1.25, 1.75, n=2, cq=0xe6e8e6, fino=1)], suj=.4)
    for x in (.95, 7.8): p.mat('liso', v); [p.cx(*q, 0, .06, 0, 't') for q in ((x - .11, x, 1.0, 2.96), (x + 1.25, x + 1.36, 1.0, 2.96), (x, x + 1.25, 2.85, 2.96), (x, x + 1.25, 1.0, 1.1))]
    p.mat('granito', pt); p.cx(2.6, 2.97, -1, 3.1, 0, .22, 0, 'tb'); p.cx(6.88, 7.25, -1, 3.1, 0, .22, 0, 'tb'); [p.cx(*q, 0, .5, 0, 't') for q in ((2.5, 2.95, 3.38, 5.85), (6.9, 7.35, 3.38, 5.85), (2.95, 6.9, 5.45, 5.85))]
    p.mat('liso', 0xefefec); p.cx(2.95, 6.9, 3.38, 5.45, 0, .06, 0, 't'); p.mat('reboco', v); p.cx(-.45, L + .25, 3.12, 3.38, 0, 1.0); p.mat('reboco', ES); p.cx(L - .65, L, -1, 5.75, 0, .14, 0, 'tb')
    texto(p, 'fácil', 4.85, 4.22, .92, .07, 0x2f9e4f, larg=2.5, grosso=.02, deita=.25); texto(p, 'internet', 5.05, 3.78, .27, .07, 0x3b3f94, larg=1.4, deita=.2); p.mat('liso', 0x3b3f94)
    for r in (.17, .33, .49): t = np.linspace(.15, 1.75, 7); A = np.array([[(5.45 + k * math.cos(a), 4.86 + k * math.sin(a), .11) for k in (r, r + .085)] for a in t]); p.fita(A, t, [0, .1], inv=1)
    p.mat('liso', 0x33363a); [p.cx(x, x + .25, 1.75, 2.1, -.88, -.84, 0, 't') for x in (3.45,)]; p.mat('liso', 0x2b2d30); [p.cx(x - .02, x + .02, 0, .85, .45, .49) for x in (8.6, 9.5)]; p.cx(8.55, 9.55, .42, .48, .1, .5); p.cx(8.55, 9.55, .8, .86, .1, .14)
    for x in (4.0, 5.5): p.mat('liso', 0x26282b); p.cx(x - .09, x + .09, 3.4, 3.5, .5, .75)
    laje(p, 0, L, -6, 0, 5.3); platibanda(p, 0, L, -6, 0, 5.2, .46, ES); corpo(p, 0, L, -D, -6, 3.5, 0xc9c2b4, [], lados([J(4, 1, 1.4, 1.1, n=2)]), lados([J(4, 1, 1.4, 1.1, n=2), J(9, 1, 1.4, 1.1, n=2)])); duas_aguas(p, 0, L, -D, -6.1, 3.5, 1.6, .3, 0x857a6e, parede_=0xc9c2b4); planta(p, 'vasocapim', 1.6, .55, 1.4); solido(p, 0, L, -D, -.9, -1, 5.6); solido(p, 0, 2.95, -.9, 0, -1, 5.6); solido(p, 6.9, L, -.9, 0, -1, 5.6)
# ---------- lado sudoeste ----------
def galpaotijolo(p): # galpão antigo de dois lances, parede de bloco cru: metade cinza, metade ocre; basculantes esverdeados
    L, D = p.L, p.D; h = 7.4; g, o = 0x9b9b99, 0xa2967e; k = 13.; q = lambda xs: [J(x, y, 1.85, .7, n=4, cq=0x7f8f8a, fino=1) for x in xs for y in (3.55, 6.45)]
    with p.em(I4): parede(p, 0, k, p.low, h, g, q((3.9, 9.3)), mat='casca', suj=1.3); parede(p, k, L, p.low, h, o, q((14.7, 19.6, 24.6)), mat='casca', suj=1.1)
    with p.lado('d'): parede(p, 0, D, p.low, h, o, q(np.arange(2.2, D - 2, 5.6)), mat='casca', suj=1.1); p.mat('concreto', 0x8a7b61); p.cx(0, D, 5.0, 5.12, 0, .08, 0, 't')
    with p.lado('e'): parede(p, 0, D, p.low, h, 0x868583, q((D - 7.5, D - 14, 8)), mat='casca', suj=1.3); p.mat('zinco', 0x777a7a); p.tubo([(D - 4, 0, .1), (D - 4, h, .1)], .06, 6)
    with p.lado('f'): parede(p, 0, L, p.low, h, g, [], mat='casca')
    for a, b, c_ in ((0, k, 0x7e7e7a), (k, L, 0x7d7361)): p.mat('concreto', c_); [p.quad((a, y, .004), (b, y, .004), (b, y + .02, .004), (a, y + .02, .004)) for y in np.arange(.3, h, .3)]
    with p.lado('d'): p.mat('concreto', 0x7d7361); [p.quad((0, y, .004), (D, y, .004), (D, y + .02, .004), (0, y + .02, .004)) for y in np.arange(.3, h, .3)]
    p.mat('tijolo', 0x9a7a5e); p.cx(k, L, 4.98, 5.1, 0, .1, 0, 't'); p.mat('concreto', 0x7d6f58); p.cx(L - .25, L, -1, h, 0, .05, 0, 'tb'); p.cx(k - .1, k + .15, -1, h, 0, .05, 0, 'tb'); p.mat('concreto', 0x858583); p.cx(6.7, 6.95, -1, h, 0, .04, 0, 'tb')
    duas_aguas(p, 0, L, -D, 0, h, 1.5, .55, 0x77736e, 'fibro', 0x99958b, 1, 0x4c4640); solido(p, 0, L, -D, 0, -1, h)
def cercagalpao(p): # pé de pedra rosada, bloco manchado e mourões de concreto de ponta virada com tela
    L = p.L; W = 26
    def trecho(a, b):
        mureta(p, a, b, .42, 0xa8948a, 'casca', e=.24, z=.03); mureta(p, a, b, .95, 0xaaa393, 'casca', e=.18, capa=0x6d675c, y0=.35); n = round((b - a) / 2.3)
        def f(): p.mat('concreto', 0x7f776b); p.cx(-.06, .06, -.4, 1.95, -.24, -.11, 0, 'b'); p.quad((-.06, 1.95, -.11), (.06, 1.95, -.11), (.06, 2.25, .2), (-.06, 2.25, .2)); p.quad((.06, 1.95, -.24), (-.06, 1.95, -.24), (-.06, 2.3, .12), (.06, 2.3, .12)); [p.quad(*(q if s > 0 else q[::-1])) for s, q in ((1, [(.06, 1.95, -.11), (.06, 1.95, -.24), (.06, 2.3, .12), (.06, 2.25, .2)]), (-1, [(-.06, 1.95, -.11), (-.06, 1.95, -.24), (-.06, 2.3, .12), (-.06, 2.25, .2)]))]
        for i in range(n + 1): p.peca(('mgp',), a + (b - a) * i / n, 0, 0, f)
        tela(p, a, b, .98, 1.9, -.17, 2.3, 0x6f6f69, .28); solido(p, a, b, -.25, .03, -1, 2)
    trecho(0, L)
    with p.lado('d', 0, L, -W, 0): trecho(0, W)
    tapete(p, 0, L, -2.8, -.2, 'grama', 0xc9bd94, .1); capim(p, .5, L - .5, -1.2, -.5, 26, 9, (.6, 1.2)); capim(p, .5, L - 1, .06, .14, 7, 5, (.35, .6))
def moderna(p): # casa grande bege-clara: sacada coberta à esquerda, corpo alto de oitão torto, ala baixa à direita e torre de pedra
    L, D = p.L, p.D; c = 0xe3dfd7; m = 0x3a2c26; tl = 0x968a82; b = 0xf1f0ec; a = 8.2
    corpo(p, 0, a, -11, 0, 3.0, c, [V_(6.9, .1, .9, 2.2, n=1, cq=PR, ramo=0)], [], lados([J(3, 1.2, 1.6, .9, n=2, cq=b), J(7, 1.2, 1.6, .9, n=2, cq=b)]), suj=.3); laje(p, 0, a, -11, 0, 3.0, 0xbdb5aa)
    with p.em(mv(0, 3.0, -2.3)): corpo(p, 2.2, a, -8.7, 0, 2.75, c, [J(1.1, .05, 1.6, 2.15, n=2, cq=b, ps=0, fino=1), J(3.4, .05, 1.2, 2.15, n=2, cq=b, ps=0, fino=1)], [], [J(2.5, .05, 1.8, 2.15, n=2, cq=b, fino=1, ps=0)], y0=0, suj=.2)
    p.mat('reboco', c); [p.cx(x, x + .32, 3.0, 5.8, z - .32, z, 0, 'cb') for x, z in ((0, 0), (4.4, 0), (0, -5), (0, -10.6))]; p.cx(0, a, 3.0, 3.18, -.18, 0, 0, 'b'); p.cx(0, .18, 3.0, 3.18, -11, 0, 0, 'b'); p.cx(-.02, a, 5.5, 5.8, -.34, .02); p.cx(-.02, .3, 5.5, 5.8, -11, 0)
    p.mat('alu', 0xc3c7c7); p.cx(.3, a, 3.98, 4.03, -.12, -.07); p.cx(.07, .12, 3.98, 4.03, -11, -.3); [p.cx(x - .02, x + .02, 3.18, 4.0, -.11, -.08, 0, 'b') for x in (.34, 1.7, 3.0, 4.36, 4.76, 6.2, 7.6)]; [p.cx(.08, .11, 3.18, 4.0, z - .02, z + .02, 0, 'b') for z in (-1.6, -3.2, -4.9, -6.6, -8.4)]
    quatro_aguas(p, 0, a, -11, 0, 5.82, 1.3, .7, tl, 'fibro', m)
    x0, x1, xr, zf, hE, hD, hr = 7.7, 15.6, 9.9, 1.1, 8.1, 6.2, 9.0 # corpo alto, cumeeira perto da ponta esquerda
    with p.em(mv(x0, 0, zf)): parede(p, 0, x1 - x0, p.low, 6.2, c, [dict(t='o', x=.5, y=.02, w=2.2, h=2.6, d=1.6, fc=0xd6d0c5, vs=[V_(.8, .05, 1.5, 2.4, n=1, cq=PR, ramo=0)]), J(3.3, 2.0, 1.6, .85, n=4, cq=b, fino=1), dict(t='o', x=3.0, y=3.55, w=3.3, h=2.35, d=1.3, fc=0xddd8ce, piso=0xc0b8ac, vs=[J(4.0, 3.6, 1.7, 2.05, n=2, cq=b, ps=0, fino=1)]), J(.35, 5.35, .8, .6, n=1, cq=b, fino=1), J(1.55, 5.35, .8, .6, n=1, cq=b, fino=1)], suj=.3); p.mat('alu', 0xc3c7c7); p.cx(3.0, 6.3, 4.5, 4.55, -.1, -.05); [p.cx(x - .02, x + .02, 3.55, 4.5, -.09, -.06, 0, 'b') for x in (3.1, 4.65, 6.2)]
    p.mat('reboco', c, 7, 9, 99); T = [(x0, 6.2), (x1, 6.2), (xr, hr), (x0, hE)]; poli(p, T, zf); poli(p, T, -12.4, -1); p.quad((x1, p.low, zf), (x1, p.low, -12.4), (x1, hD, -12.4), (x1, hD, zf)); p.quad((x0, p.low, -12.4), (x0, p.low, zf), (x0, hE, zf), (x0, hE, -12.4)); p.quad((x1, p.low, -12.4), (x0, p.low, -12.4), (x0, 6.2, -12.4), (x1, 6.2, -12.4))
    k = (hr - hD) / (x1 - xr); k2 = (hr - hE) / (xr - x0); z0, z1 = -13.2, zf + .9; e = .16
    for A in ([(x1 + .8, hD - .8 * k + .1, z1), (x1 + .8, hD - .8 * k + .1, z0), (xr, hr + .1, z0), (xr, hr + .1, z1)], [(x0 - 1.0, hE - 1.0 * k2 + .1, z0), (x0 - 1.0, hE - 1.0 * k2 + .1, z1), (xr, hr + .1, z1), (xr, hr + .1, z0)]):
        telha(p, *A, tl, 'fibro'); p.mat('madeira', m); g_ = np.array([0, -e, 0]); u = [np.array(v) for v in A]; p.quad(u[1] + g_, u[0] + g_, u[3] + g_, u[2] + g_); [p.quad(s + g_, t + g_, t, s) for s, t in ((u[0], u[1]), (u[1], u[2]), (u[3], u[0]))]
    corpo(p, x1 - .2, L, -9, 0, 3.35, c, [J(1.0, 1.65, 1.1, .85, n=2, cq=b, fino=1)], [], [], suj=.3); quatro_aguas(p, x1 - 1.4, L + 1.6, -9, .1, 3.4, 1.35, .6, tl, 'fibro', m); p.mat('reboco', c); p.cx(L + 1.3, L + 1.55, -.6, 3.3, -.3, 0, 0, 'b')
    p.mat('pedra', 0xa98f70); p.tubo([(.1, -1, -12.0), (.1, 7.0, -12.0)], .85, 12, 0, 1); solido(p, 0, x0, -11, 0, -1, 6); solido(p, x0, x1, -12.4, zf - 1.6, -1, 8); solido(p, x0 + 2.7, x1, zf - 1.6, zf, -1, 8); solido(p, x1, L, -9, 0, -1, 4); solido(p, -.7, .9, -12.8, -11.2, -1, 7)
    p.mat('reboco', 0xf3f2ee); p.cx(-.03, x0, -1, .12, 0, .04, 0, 'tb')
def muromoderna(p): # muro branco com quadros de vidro, nichos de cerca-viva com painel de madeira e luminárias, portão de réguas
    L = p.L; b = 0xeeece8; q = 0xf4f4f2; md = 0x6a4630; W = 24
    def quadros(a, r):
        mureta(p, a, r, .92, b, capa=0xd9d6ce, e=.2); n = max(1, round((r - a) / 1.75)); w = (r - a) / n; p.mat('liso', q)
        for i in range(n + 1): x = min(r - .1, max(a, a + i * w - .05)); p.cx(x, x + .1, .96, 2.0, -.15, -.05, 0, 'b')
        for y in (.98, 1.92): p.cx(a, r, y, y + .1, -.14, -.06, 0, 'ed')
        solido(p, a, r, -.2, 0, -1, 2)
    def nicho(a, r):
        for x in (a, r - .3): p.mat('reboco', b); p.cx(x, x + .3, -.5, 2.05, -.95, 0, 0, 'b'); p.mat('granito', 0xcfcac0); p.cx(x - .03, x + .33, 2.05, 2.1, -.98, .03)
        p.mat('reboco', b); p.cx(a + .3, r - .3, -.5, 2.05, -.95, -.78, 0, 'edb'); p.mat('granito', 0xcfcac0); p.cx(a, r, 2.05, 2.1, -.98, -.75); m = (a + r) / 2; p.mat('madeira', md); p.cx(m - .1, m + 1.0, .3, 2.0, -.78, -.75, 0, 't'); p.mat('liso', 0xf2f1ec); [p.cx(x, x + .12, 1.62, 1.8, -.75, -.62) for x in (m + .1, m + .65)]
        p.mat('concreto', 0xb7b1a5); p.cx(a + .3, r - .3, -.4, .12, -.78, -.02, 0, 'b'); w = r - a - .8; p.mat('liso', 0x2a3a1e); p.cx(a + .5, r - .5, .05, 1.2, -.62, -.18, 0, 'b'); [(lambda q: planta(p, 'sebe', float(q[0]), float(q[2]), 1.42))(p.M @ np.array([a + .4 + w * (i + .5) / 3, 0, -.4, 1])) for i in range(3)] # a planta não segue p.lado sozinha; solido(p, a, r, -.95, 0, -1, 2)
    p.mat('reboco', b); p.cx(0, .35, -.5, 2.05, -.35, 0, 0, 'b'); quadros(.35, 4.6); nicho(4.6, 7.9); quadros(7.9, 17.4); nicho(17.4, 20.5); quadros(20.5, 23.6)
    p.mat('reboco', b); p.cx(23.6, 23.95, -.5, 2.75, -.4, .03, 0, 'b'); p.mat('madeira', md); p.cx(23.95, 25.1, -.5, 2.75, -.3, -.06, 0, 'b'); p.mat('madeira', tom(md, .8)); p.cx(24.1, 24.7, .95, 1.55, -.06, -.045, 0, 't'); p.mat('reboco', b); p.cx(23.6, L, 2.75, 2.95, -.45, .08); p.cx(L - .3, L, -.5, 2.75, -.4, .03, 0, 'b'); laminas(p, 25.1, L - .3, .06, 2.72, -.25, 0xf0f0f0, .15, 0x8a8c90, 2); arandela(p, 24.9, 2.2, -.06); solido(p, 23.6, L, -.4, 0, -1, 2.9)
    with p.lado('e', 0, L, -W, 0): nicho(W - 3.6, W - .35); quadros(8, W - 3.6); mureta(p, 0, 8, 1.9, b, capa=0xd9d6ce); solido(p, 0, 8, -.2, 0, -1, 1.9)
    with p.lado('e', 0, L, -W, 0): tapete(p, 0, W, .02, 1.5, 'ladrilho', 0xb7ae9f, .178, 3)
    tapete(p, .3, 23.8, -7.4, -.9, 'grama', 0xffffff, .05, 3); tapete(p, 25, L, -8, 0, 'ladrilho', 0xb9b0a3, .05, 3); tapete(p, .3, 5, -22, -7.4, 'grama', 0xffffff, .05, 4); tapete(p, 12.6, 14.6, -7, -1, 'ladrilho', 0xc9c2b6, .07, 3)
    tamareira(p, 14.9 - 3.0, -3.2, 2.4, 1, .4); tamareira(p, 21.7, -3.2, 2.4, 1, 2.1)
    for t, x, z, s in (('touceira', 2.6, -2.4, 1.5), ('capim', 0, 0, 0), ('buxinho', 15.6, -2.0, 1.5), ('buxinho', 16.4, -2.4, 1.3), ('azaleia', 22.9, -5.2, 1.2), ('buxinho', 22.6, -3.6, .8), ('buxinho', 23.2, -4.0, .8), ('buxinho', 22.9, -2.6, .8), ('azaleia', 6.2, -3.4, 1.0), ('tufo', 5.2, -3, 1.6), ('tufo', 5.9, -2.7, 1.4), ('tufo', 6.6, -3.1, 1.6)):
        if s: planta(p, t, x, z, s)
def dominic(p): # oficina de estética automotiva: frente envidraçada e telhado de uma água caindo para a direita
    L, D = p.L, p.D; c = 0xdfe5e0; hi, lo = 5.0, 3.25
    with p.em(I4): parede(p, 0, L, p.low, lo, c, [V_(.25, .04, L - 1.0, 2.35, n=4, pf=2, cq=0x4a5250, ramo=3), dict(t='h', x=.25, y=2.5, w=L - 1.0, h=.45, d=.12)], suj=.3); p.mat('vidro', 0xffffff, 77.5, L - 1, .5); p.quad((.25, 2.5, -.1), (L - .75, 2.5, -.1), (L - .75, 2.95, -.1), (.25, 2.95, -.1), [(0, 0), (5, 0), (5, .5), (0, .5)])
    p.mat('reboco', c, 7, 9, 99); T = [(0, lo), (L, lo), (0, hi)]; poli(p, T, 0); poli(p, T, -D, -1)
    with p.lado('d'): parede(p, 0, D, p.low, lo, c, [P_(3.2, 1.0, 2.2, pc=0xe4e6e2), dict(t='l', x=3.0, y=2.5, w=2.6, h=.45, cq=0x7d8380), dict(t='l', x=8, y=2.5, w=2.6, h=.45, cq=0x7d8380)], suj=.3)
    with p.lado('e'): parede(p, 0, D, p.low, hi, c, [], suj=.5)
    with p.lado('f'): parede(p, 0, L, p.low, lo, c, [])
    k = (hi - lo) / L; A = [np.array(v, float) for v in ((L + .8, lo - .8 * k + .08, .5), (L + .8, lo - .8 * k + .08, -D - .3), (-.3, hi + .3 * k + .08, -D - .3), (-.3, hi + .3 * k + .08, .5))]; telha(p, *A, 0x93806f); p.mat('madeira', 0xe6e4de); g_ = np.array([0, -.18, 0]); p.quad(A[1] + g_, A[0] + g_, A[3] + g_, A[2] + g_); [p.quad(s + g_, t + g_, t, s) for s, t in ((A[0], A[1]), (A[1], A[2]), (A[2], A[3]), (A[3], A[0]))]
    p.mat('liso', 0xf2f1ee); p.cx(1.7, 4.0, 3.3, 4.22, 0, .04, 0, 't'); texto(p, 'Dominic', 2.85, 3.5, .26, .03, 0x2b2d30, larg=1.15); p.mat('liso', 0xb23a2e); t = np.linspace(.5, 2.7, 9); p.fita(np.array([[(2.85 + r * math.cos(a), 3.62 + r * .48 * math.sin(a), .05) for r in (.72, .8)] for a in t]), t, [0, .1], inv=1); p.mat('liso', 0x7c8288); [p.cx(x, x + .26, y, y + .07, .04, .045, 0, 't') for x in (1.78, 3.66) for y in (3.45, 3.7, 3.95)]
    p.mat('concreto', 0xb9b5aa); p.cx(-.2, L + .9, -.6, .03, 0, 1.5); 
    for i in range(4):
        with p.em(mv(L + .25 + i * .2, .33, 1.1 - i * .5, .5)): p.mat('borracha', 0x1c1d1f); p.tubo([(0, 0, -.1), (0, 0, .1)], .31, 12, 0, 1); p.mat('alu', 0xa9aeb0); p.disco(0, 0, .105, .2, 10)
    solido(p, 0, L, -D, 0, -1, 4.5)
def carlift(p): # coberta de fibrocimento entre a oficina e a lavação
    L, D = p.L, p.D; cobertura(p, -.6, L + .2, -D, 0, 2.6, 0x8c8780, 0xcfcfca, 3, .85, 0, .07); p.mat('reboco', 0xd9dad5); p.cx(0, L, -.6, 3.3, -D - .15, -D); p.mat('liso', 0x8b6a4a); p.cx(1.0, 2.6, .8, .86, -D + .1, -D + .7); p.cx(3.4, 6.4, 1.5, 1.55, -D, -D + .4); p.mat('liso', 0x3d4a58); [p.cx(3.6 + i * .5, 3.85 + i * .5, 1.55, 1.8, -D + .05, -D + .3) for i in range(5)]; tapete(p, 0, L, -D, 0, 'concreto', 0xa8a297, .05, 3); solido(p, 0, L, -D - .15, -D, -1, 3)
def lavacao(p): # lavação de carros: pano de réguas brancas com o letreiro (só 'wash' é legível) e telhado cinza
    L, D = p.L, p.D; corpo(p, 0, L, -D, 0, 2.75, 0xd4d3cc, [P_(.7, .9, 2.1, pc=0xb9bbb6)], lados([J(4, 1.1, 1.4, 1, n=2), J(9, 1.1, 1.4, 1, n=2)]), []); p.mat('liso', 0xeeeeea); p.cx(2.2, L, .0, 2.6, 0, .05, 0, 'tb'); p.mat('liso', 0xc3c5c2); [p.quad((2.2, y, .053), (L, y, .053), (L, y + .018, .053), (2.2, y + .018, .053)) for y in np.arange(.22, 2.5, .22)]
    p.mat('liso', 0xc23b2c); p.cx(2.6, 7.2, .82, 1.12, .05, .06, 0, 't'); p.mat('liso', 0xf3f3f0); p.cx(5.6, L - 1.2, 1.0, 2.3, .05, .058, 0, 't'); texto(p, 'wash', 7.7, 1.6, .3, .06, 0x2d6fb4, larg=.95, deita=.2); p.mat('liso', 0x1f2a36); p.disco(9.1, 1.85, .064, .4, 16); p.mat('liso', 0x9fc4dc); p.disco(9.1, 1.85, .068, .26, 14); p.mat('liso', 0x1f2a36); p.disco(9.1, 1.85, .072, .15, 8)
    quatro_aguas(p, 0, L, -D, 0, 2.8, 1.5, .7, 0x807b76, 'fibro', 0x6b665f); solido(p, 0, L, -D, 0, -1, 2.8)
def casinhas(p): # casinha de bloco e muros velhos do fundo do pátio, na esquina da Álvaro Becker
    L, D = p.L, p.D; corpo(p, 2.6, 5.0, -2.6, 0, 2.35, 0xa9a69c, [P_(3.35 - 2.6, .9, 2.0, pc=0xb4b2aa)], suj=1.3); telha(p, (2.3, 2.4, .4), (5.3, 2.4, .4), (5.3, 2.75, -2.9), (2.3, 2.75, -2.9), 0x807b74, 'fibro'); p.mat('reboco', 0xd3d1c9, 4, 9, 1.8)
    for a, b in ((0, 2.6), (5.0, L)): p.mat('casca', 0xb9b4a8); p.cx(a, b, -.8, 1.7, -1.2, -1.0, 0, 'b'); p.mat('concreto', 0xdad8d2); p.cx(a, b, 1.7, 1.95, -1.22, -.98)
    solido(p, 0, L, -1.3, -.9, -1, 1.9); solido(p, 2.6, 5, -2.6, 0, -1, 2.4)
def patioauto(p): # pátio de brita com mourões e tela, portão de tubo encostado, faixa e placa de comércio
    L, D = p.L, p.D; tapete(p, 0, L, -D, .0, 'concreto', 0xa9a496, .04, 3); g0, g1 = 8.4, 10.5
    def f(): p.mat('concreto', 0xb7b3a8); p.cx(-.06, .06, -.4, 1.5, -.06, .06, 0, 'b')
    n = 8; X = np.linspace(g1, L - .3, n + 1); [p.peca(('mau',), x, 0, 0, f) for x in X]; tela(p, g1, L - .3, .08, 1.35, 0, (L - .3 - g1) / n, 0x8b9290, .32); solido(p, g1, L, -.08, .08, -1, 1.4)
    def port(): p.mat('liso', 0x3d4446); w = 2.0; [p.tubo([a, b], .028, 5) for a, b in (((0, .1, 0), (0, 1.5, 0)), ((w, .1, 0), (w, 1.5, 0)), ((0, .1, 0), (w, .1, 0)), ((0, 1.5, 0), (w, 1.5, 0)), ((w / 2, .1, 0), (w / 2, 1.5, 0)), ((0, .1, 0), (w / 2, 1.5, 0)), ((w, .1, 0), (w / 2, 1.5, 0)))]
    p.peca(('ptu',), g0, 0, .02, port); tela(p, g0, g0 + 2.0, .12, 1.48, .02, 2.0); solido(p, g0, g1, -.06, .08, -1, 1.5)
    p.mat('liso', 0x25272a); p.cx(g1 + .1, g1 + 2.9, .45, 1.45, .06, .09); p.mat('liso', 0x2f7a3e); p.cx(g1 + .1, g1 + 2.9, .45, .6, .09, .095, 0, 't')
    for ch, x, c in zip('PROSUL', (.45, .83, 1.24, 1.66, 2.06, 2.44), (0xe9e7df, 0xe9e7df, 0xe9e7df, 0xe0a22c, 0x4aa45a, 0xd8572f)): texto(p, ch, g1 + x, .98, .32, .09, c, grosso=.02)
    recado(p, g1 + .4, g1 + 2.6, .7, .9, .095, 0xcfcdc4, 1); p.mat('liso', 0xf0f0ec); p.cx(g1 + 4.6, g1 + 5.8, .7, 1.45, .07, .1); p.mat('liso', 0x24408c); p.cx(g1 + 4.6, g1 + 5.8, .7, .92, .1, .105, 0, 't'); texto(p, 'DORIGON', g1 + 5.2, 1.17, .19, .1, 0x24408c, larg=1.0, grosso=.02); recado(p, g1 + 4.8, g1 + 5.6, .98, 1.1, .1, 0x55658c, 1)
    p.mat('madeira', 0x6b5d50); [p.tubo([(x, -.4, .05), (x, 1.5, .05)], .09, 6, 0, 1) for x in (.4, 2.2)]; p.mat('madeira', 0x84776a); [p.cx(.4, 2.2, y, y + .13, .0, .05) for y in (.3, .65, 1.0)]; solido(p, .3, 2.3, -.1, .15, -1, 1.4)
    planta(p, 'ligustro', 1.6, -3.6, .5, 1); planta(p, 'extremosa', 2.4, -1.8, .4, 1); planta(p, 'ligustro', 15.8, .55, .36, 1); capim(p, g0, L - 2, .2, 1.1, 14, 7); planta(p, 'vasorafis', 3.4, -4.4, .8)
def verde(p): # casa de tábua branca com verde: oitão, veneziana, postes da varanda
    L, D = p.L, p.D; b = 0xe6e5e0; v = 0x86a878; y = .25; xv = 4.0; corpo(p, 0, xv, -D, 0, 2.8, b, [], [], [J(D - 4.4, 1.1, .9, 1.2, n=1, cq=v, fino=1), J(4, 1.1, .9, 1.2, n=1, cq=v, fino=1)], suj=.4); corpo(p, xv, L, -D, -2.4, 2.8, b, [P_(.4, .85, 2.1, pc=0xb9c4b0)], lados([J(4, 1.1, 1.2, 1.1, n=2, cq=v)]), suj=.4)
    ripas(p, 0, xv, 0, 2.8, .006); ripas(p, xv, L, 0, 2.8, -2.394)
    with p.lado('e'): ripas(p, 0, D, 0, 2.8, .006); folhas(p, D - 4.5, 1.05, 1.1, 1.3, v, .01, 2); split(p, D - 7, 2.0, 0)
    folhas(p, .85, 1.0, 1.55, 1.45, v, .012, 2); p.mat('liso', v); [p.cx(*q, 0, .05, 0, 't') for q in ((.75, 2.5, 2.45, 2.55), (.75, 2.5, .9, 1.0), (.75, .85, 1.0, 2.45), (2.4, 2.5, 1.0, 2.45))]
    p.mat('tijolo', 0x9c6a52); p.cx(-.04, xv + .04, -1, .1, -D, .04, 0, 'tb'); p.mat('concreto', 0xb3aca0); p.cx(xv, L + .1, -1, .06, -2.4, .3, 0, 'b'); p.mat('liso', v); [p.cx(x, x + .1, 0, 2.75, -.1, 0, 0, 'b') for x in (xv + .02, L - .1)]; p.mat('madeira', 0xdcdad3); p.cx(xv, L, 2.45, 2.8, -.12, -.02)
    duas_aguas(p, 0, L, -D, 0, 2.8, 1.65, .75, 0x8f8072, parede_=v, beira=0x6f9464); ripas(p, .9, L - .9, 2.95, 3.1, .008, 0x6c8d60)
    for x in np.arange(.4, L - .2, .33): h = 1.65 * (1 - abs(x - L / 2) / (L / 2)); p.mat('liso', 0x6c8d60); p.quad((x - .012, 2.8, .008), (x + .012, 2.8, .008), (x + .012, 2.76 + h, .008), (x - .012, 2.76 + h, .008))
    solido(p, 0, xv, -D, 0, -1, 3); solido(p, xv, L, -D, -2.4, -1, 3)
def cobvarais(p): cobertura(p, 0, p.L, -7, 0, 2.3, 0x8f8a83, 0x6d5a48, 3, .3); p.mat('casca', 0xa7a299); p.cx(-.6, p.L + .6, -.6, 3.4, -7.4, -7.1); solido(p, -.6, p.L + .6, -7.4, -7.1, -1, 3.4)
def branca(p): # casa branca comprida rente à rua: metade tábua em pé, metade reboco; telha escura com cumeeira ao longo da rua
    L, D = p.L, p.D; b = 0xeae8e3; m = 0x3f2a22; J3 = lambda x, w, n: J(x, 1.15, w, 1.3, n=n, cq=m, fino=1)
    corpo(p, 0, L, -D, 0, 2.75, b, [J3(1.9, 1.85, 4), J3(6.45, .95, 2), P_(9.75, .95, 2.15, pc=0x4b2d24), J3(12.5, 1.0, 2)], lados([J(2, 1.15, 1.1, 1.2, n=2, cq=m)]), lados([J(3, 1.15, 1.4, 1.2, n=2, cq=m)]), suj=.6); ripas(p, 0, 9.1, 0, 2.75, .006)
    for x in (5.95, 7.42, 13.52): folhas(p, x, 1.15, .48, 1.3, m, .015, 1)
    folhas(p, 12.28, 1.15, .2, 1.3, m, .015, 1); p.mat('zinco', 0x7f8785); p.tubo([(9.15, 0, .07), (9.15, 2.5, .07), (8.8, 2.7, .3)], .045, 6); p.tubo([(.05, 0, .07), (.05, 2.5, .07), (-.3, 2.7, .3)], .045, 6); p.mat('madeira', 0x6a4436); p.tubo([(L - .03, 0, .06), (L - .03, 2.7, .06)], .05, 6); split(p, 11.75, 1.95, 0); eletroduto(p, 11.8, 0, 1.95)
    duas_aguas(p, -1.7, L, -D, 0, 2.8, 1.6, .5, 0x8c8c80, parede_=b, frente=0, beira=0x8b8d88); calha_(p, -2.2, L + .5, 2.62, .48); p.mat('madeira', 0x5a3026); p.cx(-1.65, -1.52, -.6, 2.75, -.13, 0, 0, 'b'); p.cx(-1.65, -1.52, -.6, 2.75, -D + .1, -D + .23, 0, 'b'); p.mat('concreto', 0xb9b3a7); p.cx(-1.8, 0, -.8, .08, -D, .1, 0, 'b'); solido(p, 0, L, -D, 0, -1, 2.8)
def murobranca(p): # muro de placas em ondas, portãozinho e portão de barras finas do vizinho; volta na esquina da Cônego Phillippi
    L = p.L; a, b, c, d = 17.4, 18.5, 20.2, 24.6; W = 13; placas(p, 0, a); placas(p, b, c); placas(p, d, L)
    with p.lado('e', 0, L, -W, 0): placas(p, 0, 7.6); placas(p, 9.0, W); portao_(p, 7.7, 8.9, 1.15, 0x4b4038, 1, 0, .12)
    portao_(p, a + .08, b - .08, 1.15, 0xdcdcd8, 1, 0, .13); portao_(p, c + .08, d - .08, 1.15, 0x3a3936, 2, 0, .1); solido(p, a, b, -.05, .05, -1, 1.1); solido(p, c, d, -.05, .05, -1, 1.1)
    tapete(p, 0, a, -12.5, -.05, 'grama', 0xe6decb, .05, 3); tapete(p, a, b + .1, -13, .1, 'ladrilho', 0xb7b0a4, .06, 3); tapete(p, c - .1, d, -18, -.05, 'concreto', 0x9e998d, .05, 3); tapete(p, d, L, -14, -.05, 'grama', 0xe6decb, .05, 3)
    with p.lado('d', 0, c - .1, -14, 0): p.mat('caiado', 0xdedcd5); p.cx(1.2, 13.5, -.5, .85, -.12, .0, 0, 'b'); solido(p, 1.2, 13.5, -.12, 0, -1, .85)
    for t, x, z, s in (('vasobuxo', 1.6, -2.4, 1.2), ('hortrosa', c + .5, -2.6, 1.1), ('ligustro', c + .4, -4.4, .5), ('pin', L - .7, -1.7, .36), ('buxinho', L - 1.4, -1.2, .8), ('azaleia', d + .8, -1.0, 1.0)): planta(p, t, x, z, s, t == 'pin')
def fundoslaranja(p): L, D = p.L, p.D; c = 0xddd2bf; w = lambda W: lados([J(k, 1, 1.5, 1.2, n=2, cq=BR) for k in np.arange(1.6, W - 2, 4.4)]); corpo(p, 0, L, -D, 0, 3.0, c, w(L), w(D), w(D), w(L)); quatro_aguas(p, 0, L, -D, 0, 3.0, 2.1, .7, 0xa06a54); solido(p, 0, L, -D, 0, -1, 3) # sem referência de fachada
P('subestacao', 'e', 7.4, 24.9, 6.7, 14, subestacao, cola=1); P('telheiro', 'e', 17.8, 24.6, 13.5, 9, telheiro); P('galpao branco', 'e', 25.0, 50.4, 6.75, 21.5, galpaobranco); P('anexo galpao', 'e', 31, 38, 28.6, 13, anexogalpao)
P('casa 1', 'e', 52.6, 61.6, 12.0, 15, casa1); P('carport', 'e', 62.2, 67.0, 13.2, 8, carport); P('frente 1', 'e', 50.8, 67.2, 7.75, 4.3, frente1, cola=1)
P('casa 2', 'e', 71.6, 80.2, 12.4, 13.5, casa2); P('frente 2', 'e', 67.5, 80.2, 8.3, 4, frente2, cola=1); P('fundos 2', 'e', 65, 78.6, 28.4, 11, fundos2)
P('rosa', 'e', 84.6, 94.6, 11.6, 11, rosa); P('cerca rosa', 'e', 80.4, 94.9, 8.1, 3.6, cercarosa, cola=1); P('giardino', 'e', 95.2, 109.4, 12.0, 34, giardino); P('frente giardino', 'e', 95.2, 109.4, 7.75, 4.25, frentegiardino, cola=1)
P('passagem', 'e', 109.7, 112.9, 7.6, 6, passagem, cola=1); P('facil', 'e', 113.0, 123.1, 7.6, 20, facil)
P('galpao tijolo', 'd', 8.6, 37.2, 10.3, 36, galpaotijolo); P('cerca galpao', 'd', 7.2, 37.6, 7.3, 4, cercagalpao, cola=1); P('moderna', 'd', 41.4, 62.2, 14.8, 14, moderna); P('muro moderna', 'd', 37.7, 67.2, 7.3, 8, muromoderna, cola=1)
P('dominic', 'd', 105.6, 112.0, 14.6, 16, dominic); P('carlift', 'd', 97.8, 105.5, 17.0, 8, carlift); P('lavacao', 'd', 86.6, 97.6, 17.4, 14, lavacao); P('casinhas', 'd', 80.6, 86.4, 20.6, 3, casinhas); P('patio auto', 'd', 80.2, 111.8, 7.3, 14, patioauto, cola=1)
P('verde', 'd', 112.3, 118.2, 10.4, 13.5, verde); P('varais', 'd', 118.8, 122.6, 17.5, 7, cobvarais); P('branca', 'd', 123.6, 138.4, 10.3, 8.5, branca); P('muro branca', 'd', 111.9, 141.2, 7.3, 13, murobranca, cola=1)
meio = lambda s: eixo(s) + (4.85 if s < 74 else 5.5) # o meio-fio do jogo; daí até o muro. A trilha vermelha é a do jogo.
for a, b, c, o, mt in ((7, 28, 0x8d877d, 6.7, 'ladrilho'), (28, 50.6, 0x8a857b, 6.7, 'ladrilho'), (50.6, 60, 0x9c968b, 7.7, 'ladrilho'), (60, 67.4, 0x9c968b, 7.7, 'ladrilho'), (67.4, 73.9, 0x9d9384, 8.25, 'concreto'), (74.1, 80.3, 0x9d9384, 8.25, 'concreto'), (80.3, 95.1, 0xa0968a, 8.05, 'concreto'), (95.1, 109.5, 0xa59e93, 7.72, 'ladrilho'), (109.5, 123.6, 0xaaa398, 7.6, 'ladrilho')): m = meio((a + b) / 2); P(f'calcada ne {a}', 'e', a, b, m, 2, calcada(c, o - m, (), 0, mt), cola=1)
meio = lambda s: -eixo(s) + (4.85 if s < 74 else 5.5)
for a, b, c, fx_, mt in ((8, 22, 0x86837b, (), 'concreto'), (22, 37.6, 0x8b887f, (), 'concreto'), (37.6, 52, 0xb9b0a2, (), 'ladrilho'), (52, 64.6, 0xb7ae9f, (), 'ladrilho'), (64.6, 67.2, 0xb7ae9f, (), 'ladrilho'), (83.4, 101.4, 0xa8a192, (), 'concreto'), (101.4, 112, 0xaaa496, (), 'concreto'), (112, 121.4, 0xa39e93, (), 'concreto'), (121.4, 139.6, 0xcdb98e, ((16.4, 17.5, 0xb5afa4, 'concreto'),), 'grama')): m = meio((a + b) / 2) if a != 64.6 else 5.7; P(f'calcada so {a}', 'd', a, b, m, 2, calcada(c, 7.25 - m, fx_, 0, mt), cola=1)
OBRAS = R.obras
