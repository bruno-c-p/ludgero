# Rua Lino Philippi, da Henrique Hobold até a Luciano Bianco, pela ficha lino_philippi.json (Street View de junho de 2025) e a aérea do Estado.
# Destaque: a casa azul de madeira com escada de pedra na esquina da Irmã Teofana. Lotes sem fachada na ficha saem do gerador de bairro.
from bairro import *
import pecas
W_ = 0xe4e4df; MR_ = 0x634b3b; FER = 0x7d5a48; PD = 0x928d85; BRITA = 0xa8a298
EIXO = [[-27.4, 220.1], [-72.4, 269.8], [-111.4, 312.8], [-120.4, 323.7], [-128.2, 335], [-155.5, 364.3], [-165.7, 373]]
VZ = dict(tipo='vazio')
MAO = {'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8'} # lotes da ficha: todos à mão, aqui embaixo
_L = [dict(id='e110', s=[103.5, 117.6]), dict(id='e150', s=[146.2, 156.6]), dict(id='e186', s=[179.2, 196])]
B = Bairro(__name__, eixo=EIXO, semente=6, lotes=_L, forca={
    'e110': dict(tipo='alvenaria', fl=1, volume='reto', telhado='l2', tel='velha', cor=0xdfd3bd, barra=0, muro='gradil', portao='v', jan='c', garagem='nao'),
    'e150': dict(tipo='galpao', fl=1, alt=4.6, volume='reto', telhado='f2', tel='cinza', cor=0xd3d0c6, muro='nenhum', portao='nenhum'),
    'e186': dict(tipo='alvenaria', fl=1, telhado='4a', tel='cinza', cor=0xdcd6ca, barra=0, muro='sebe', portao='v', jan='c'),
    2841: None})
_t, _o = B.faz(); OBRAS = [o for o in _o if o['nome'].split()[-1] in ('e110', 'e150', 'e186')]
TIRA = [[-72.2, 253.3], [-91.5, 275.3], [-37.3, 247.8], [-45.9, 256.8], [-56.1, 268.2], [-76.5, 288.8], [-68.6, 291.9], [-95.6, 325.6], [-126.3, 352.0], [-122.6, 365.7], [-90.0, 311.3], [-115.4, 342.7], [-141.5, 368.4],
        [-62.9, 249.5], [-55.1, 234.9], [-48.4, 225.6], [-67.0, 223.6], [-78.8, 216.4], [-78.9, 208.5], [-88.7, 204.8], [-97.3, 192.2], [-116.7, 274.9], [-111.2, 295.0], [-119.8, 306.3], [-144.3, 328.8], [-150.5, 337.6]]
# ---------- peças ----------
def cobogo(p, x, y, w, h, z, c=0xe9e9e4): # parede vazada branca: quadros com cruz, fundo na sombra
    p.mat('liso', 0x3b423c); p.quad((x, y, z - .12), (x + w, y, z - .12), (x + w, y + h, z - .12), (x, y + h, z - .12)); n, m = round(w / .3), round(h / .3); a, b = w / n, h / m
    def f(): p.mat('concreto', c); [p.cx(*q, -.12, .02, 0, 't') for q in ((0, a, 0, .05), (0, .05, .05, b))]; p.quad((.05, .05, .0), (.1, .05, .0), (a, b - .05, .0), (a - .05, b, .0)); p.quad((a - .05, .05, .0), (a, .05, .0), (.1, b, .0), (.05, b - .05, .0))
    for i in range(n):
        for j in range(m): p.peca(('cbg',), x + i * a, y + j * b, z, f)
    p.mat('concreto', c); p.cx(x - .06, x + w + .06, y + h, y + h + .08, z - .14, z + .03, 0, 't'); p.cx(x + w, x + w + .07, y, y + h, z - .14, z + .03, 0, 't')
def folhas_(p, y, n, r, alto, queda, sem=1, larg=.17, c=(0x3d5a2e, 0x4a6a36, 0x33502a)): # coroa de folhas em arco (de q_teofana2.py)
    g = np.random.default_rng(sem)
    for i in range(n):
        a = i * 2.4 + float(g.uniform(-.2, .2)); k = float(g.uniform(.75, 1.08)); e = float(g.uniform(.5, 1.25)); C, S = math.cos(a), math.sin(a); p.mat('grama', c[i % 3]); A = []
        for t, w in ((0, .25), (.35, 1), (.7, .85), (1, .08)): d = r * k * t; h = y + alto * k * e * math.sin(t * 1.9) / .95 - queda * t * t; w *= larg / 2; A.append([(C * d - S * w, h, S * d + C * w), (C * d + S * w, h - w * .3, S * d - C * w)])
        p.fita(np.array(A), [0, .3, .6, 1], [0, .2]); p.fita(np.array(A) - [0, .015, 0], [0, .3, .6, 1], [0, .2], inv=1)
def mamoeiro(p, x, z, h, sem): # tronco fino, folhas de palma em leque e os mamões
    g = np.random.default_rng(sem); p.mat('madeira', 0x8c8069); p.tubo([(x, -.3, z), (x + .05, h * .5, z), (x, h, z)], [.09, .075, .055], 6)
    for i in range(14):
        a = i * 2.4 + float(g.uniform(-.2, .2)); r = float(g.uniform(.65, 1.1)); y = h + .15 - (i / 14) * .75; e = np.array([x + math.cos(a) * r, y + .22 - i * .02, z - math.sin(a) * r]); p.mat('grama', 0x6f8a48); p.tubo([(x, y - .1, z), tuple(e)], .014, 3); P = [e]
        for k in range(15): t = a + (k - 7) * .4; q = .46 if k % 2 else .2; P.append(e + [math.cos(t) * q, -.09 - (.13 if k % 2 else 0), -math.sin(t) * q])
        F = [(0, k, k + 1) for k in range(1, 15)]; p.mat('grama', [0x9ab868, 0x86a65c, 0xaebc70][i % 3]); p._p(P, [(0, 1, 0)] * 16, [(q[0], q[2]) for q in P], F); p._p(P, [(0, 1, 0)] * 16, [(q[0], q[2]) for q in P], [(a_, c_, b_) for a_, b_, c_ in F])
    p.mat('liso', 0x7d8f45); [p.tubo([(x + .11 * math.cos(k * 1.9), h - .3 - k * .07, z + .11 * math.sin(k * 1.9)), (x + .12 * math.cos(k * 1.9), h - .48 - k * .07, z + .12 * math.sin(k * 1.9))], [.05, .07], 5, 0, 1) for k in range(5)]
def pedrao(p, x, z, r, k=0, y=.02): # pedra solta (de q_wessler.py)
    def f(): g = np.random.default_rng(k); n, m = 7, 4; q = g.uniform(.72, 1.15, (n + 1, m)); q[-1] = q[0]; p.mat('granito', [0x7d7a72, 0x6d6a64, 0x8c877c][k], 5); p.fita(np.array([[(q[i, j] * math.cos(a) * w, y_, -q[i, j] * math.sin(a) * w) for j, (w, y_) in enumerate(((.95, -.5), (1, .15), (.62, .5), (.02, .6)))] for i, a in enumerate(np.linspace(0, 2 * math.pi, n + 1))]), np.arange(n + 1), np.arange(m), lisoi=0, lisoj=0)
    p.peca(('pedrao', k), x, y, z, f, mv(0, 0, 0, x * 2.1) @ np.diag([r, r, r, 1.]))
def v(k, x, y, w, h, c=W_, **q): return dict(k=k, x=x, y=y, w=w, h=h, c=c, **q)
def frente(nome, lado, s0, s1, D, fn): OBRAS.append(B.poe('f ' + nome, lado, s0, s1, 0, D, fn, cola=1))
def casa(nome, lado, s0, s1, rec, D, fn, sobe=.19): # piso logo acima do chão da frente; o baldrame desce até o ponto mais baixo
    o = B.poe(nome, lado, s0, s1, rec, D, fn, cola=0); a = np.array(o['a']); L = o['L']; u = (np.array(o['b']) - a) / L; n = np.array([-u[1], u[0]]); h = [mundo().H(*(a + u * x + n * z)) for x, z in ((0, 0), (L, 0), (0, -D), (L, -D), (L / 2, 0))]; lo, hi = min(h), max(h)
    y = max(h[4] + .19, lo + (hi - lo) * .7 + .12); q = max(h[4], (h[0] + h[1]) / 2, max(h[0], h[1]) - .25) + sobe; o['alt'] = round(q - y, 3); o['low'] = round(min(-.5, lo - q - .35), 2); OBRAS.append(o)
def caixote(p, c, mt, *q, t='b'): p.mat(mt, c, 5 if mt == 'reboco' else None); p.cx(*q, 0, t)
def folhas(p, x, y, w, h, c): # duas venezianas abertas dos lados da janela
    def f():
        e = w / 2
        for a in (-e - .03, w + .03): p.mat('enrolar', c, 0); p.quad((a, 0, .05), (a + e, 0, .05), (a + e, h, .05), (a, h, .05)); p.mat('liso', c); [p.cx(a + q[0], a + q[1], q[2], q[3], .01, .07, 0, 't') for q in ((0, .06, 0, h), (e - .06, e, 0, h), (.06, e - .06, 0, .06), (.06, e - .06, h - .06, h))]
    p.peca(('fl2', w, h, c), x, y, 0, f)
def guil(x, y, w=1., h=1.25, c=W_): return v('q', x, y, w, h, c, r=1)
def guarn(p, x, y, w, h, c, e=.1): # guarnição de tábua em volta da janela
    p.peca(('gua', w, h, c), x, y, 0, lambda: (p.mat('madeira', c), [p.cx(*q, 0, .06, 0, 't') for q in ((-e, 0, -e, h + e), (w, w + e, -e, h + e), (0, w, h, h + e), (0, w, -e, 0))], p.cx(0, w, h * .5 - .03, h * .5 + .03, 0, .065, 0, 't')))
def pau(p, x, z, y0, y1, c=MR_, e=.07): p.mat('madeira', c); p.cx(x - e, x + e, y0, y1, z - e, z + e, 0, 'b'); solido(p, x - e, x + e, z - e, z + e, y0, y1)
def capa(p, x0, x1, h, c=barro(0xb07850)): # telhinha em cima do muro
    X = np.array(cortes(p, x1 - x0)) + x0; p.mat('telha', c, 7); p.fita(np.array([[(x, h - .03, .07), (x, h + .1, -.07), (x, h - .03, -.21)] for x in X]), X, [0, .2, .4], lisoj=0); p.fita(np.array([[(x, h - .03, -.21), (x, h - .03, .07)] for x in X]), X, [0, .2])
def chao(p, x0, x1, z0, z1, c, mt='concreto', y=.05): tapete(p, x0, x1, z0, z1, mt, c, y, 3)
def grama(p, x0, x1, z0, z1, y=.05): tapete(p, x0, x1, z0, z1, 'grama', 0xffffff, y, 3)
def lado(p, x, z1, D, h, c, mat='casca'): # muro de divisa que corre para o fundo
    with p.em(mv(x, 0, z1, math.pi / 2)): muro(p, 0, D, h, c, mat)
def seixos(p, x0, x1, z0, z1, n, sem=1, y=.05, cs=(0xb8b0a3, 0x9d958a, 0xc9c3b6)): # pedra redonda miúda
    g = np.random.default_rng(sem)
    def f(k): return lambda: (p.mat('granito', cs[k], 5), p.tubo([(0, -.03, 0), (0, .05, 0), (0, .08, 0)], [.1, .09, .02], 6))
    for _ in range(n): k = int(g.integers(3)); q = float(g.uniform(.7, 1.5)); p.peca(('sx', cs[k]), float(g.uniform(x0, x1)), y, float(g.uniform(z0, z1)), f(k), np.diag([q, q * .8, q, 1.]))
def iuca(p, x, z, sem=1):
    for i, (dx, h) in enumerate(((0, 2.4), (.35, 1.6), (-.3, 3.0))): p.mat('madeira', 0x86745c); p.tubo([(x, -.3, z), (x + dx, h, z)], [.12, .07], 6); q = p.M; p.M = p.M @ mv(x + dx, 0, z); folhas_(p, h, 15, .75, .55, .22, sem + i, .11, (0x5f7a48, 0x6f8a54, 0x4d6a3c)); p.M = q
def pedraria(p, x0, x1, y0, y1, z, sem=1, a=.55, b=.3, cs=(0x8f8b84, 0xa09b93, 0x7f7b74, 0xada79e)): # blocos de pedra talhada em fiadas, junta funda
    g = np.random.default_rng(sem); p.mat('concreto', 0x5f594f); p.quad((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)); m = max(1, round((y1 - y0) / b)); e = (y1 - y0) / m
    for j in range(m):
        x = x0
        while x < x1 - .05:
            w = min(x1 - x, float(g.uniform(.7, 1.35)) * a); w = x1 - x if x1 - x - w < .22 else w; d = float(g.uniform(.03, .07)); p.mat('granito', cs[int(g.integers(4))], float(g.integers(0, 90))); p.cx(x + .012, x + w - .012, y0 + j * e + .012, y0 + (j + 1) * e - .01, z, z + d, 0, 'tb' if j else 't'); x += w
def medeira(p, x0, x1, z0, z1, y, tel, c, h, b=.5, k='l2', beira=0x5b4636): cobre(p, k, x0, x1, z0, z1, y, tel, c, b=b, h=h, beira=beira)
# ---------- d3: a casa azul da esquina ----------
def azul(p): # x = 59,7 - s; porão de reboco, tábuas azuis em cima; a escada de pedra sobe da esquina para a varanda
    L, D = p.L, p.D; F = 2.35; H = F + 2.65; az = 0x98bbd4; x0 = 2.4; zs = -3.6; am = 0xd3c08c
    caixa(p, (x0, L, -D, 0, F), 0xe2dfd6, dict(a=[v('G', 4.0, .02, 2.5, 2.05, MR_, pt=3), v('P', 1.8, .02, .9, 2.0, 0x7a5a42)], d=[v('b', 3, 1.2, .9, .5)]), suj=1.3)
    w3 = [guil(q, F + .85, 1.05, 1.3) for q in (.9, 3.75, 6.6)]
    caixa(p, (x0, L, -D, 0, H), az, dict(a=w3, d=[guil(2, F + .85, 1.05, 1.3), guil(5.6, F + .85, 1.05, 1.3)], e=[v('P', 1.6, F + .02, .9, 2.1, 0x8a6a48), guil(3.6, F + .85, .95, 1.3)], f=[guil(1.5, F + .85, 1.05, 1.3), guil(5, F + .85, 1.05, 1.3)]), mat='tabua', y0=F)
    with p.em(mv(x0, 0, 0)): [guarn(p, q['x'], q['y'], q['w'], q['h'], am) for q in w3]
    with p.lado('d', x0, L, -D, 0): [guarn(p, q, F + .85, 1.05, 1.3, am) for q in (2, 5.6)]
    with p.lado('e', x0, L, -D, 0): guarn(p, 3.6, F + .85, .95, 1.3, am)
    p.mat('madeira', 0x6f5a48); p.cx(x0 - .02, L + .03, F - .09, F + .07, -D - .03, .035, 0, ''); [p.cx(a, a + .1, F + .07, H, 0, .035, 0, 'tb') for a in (x0 - .01, L - .09)]
    # varanda e escada
    caixote(p, 0xd5d0c5, 'reboco', 0, x0, p.low, F - .14, -D, zs); p.mat('madeira', 0x7d6249); p.cx(-.06, x0, F - .14, F, -D, zs, 0, '')
    n = 12; g = np.random.default_rng(3); cs = (0xa09b93, 0x8f8b84, 0xada79e, 0x86827b)
    for i in range(n): # degraus de pedra: cada um em dois blocos
        y = F * (i + 1) / n; m = float(g.uniform(1.0, 1.6)); z = zs * i / n
        for a, b in ((.42, m), (m, x0 - .02)): p.mat('granito', cs[int(g.integers(4))], float(g.integers(0, 90))); p.cx(a + .008, b - .008, max(p.low, y - .6), y, zs * (i + 1) / n - .03, z, 0, 'tb')
        solido(p, .42, x0, zs * (i + 1) / n, z, -1, y)
    for i in range(4): # guarda lateral em degraus grandes de pedra
        y = F * (i + 1) / 4 + .28; za, zb = zs * (i + 1) / 4, zs * i / 4; p.mat('granito', cs[i], 11 + i); p.cx(0, .42, p.low, y, za, zb, 0, 'b'); solido(p, 0, .42, za, zb, -1, y)
        with p.lado('e', 0, .42, za, zb): pedraria(p, 0, zb - za, p.low if i == 0 else -.4, y - .02, .0, i + 5, .5, .3)
    pedraria(p, 0, .42, -.5, F / 4 + .26, 0, 9, .4, .28)
    for z in (zs, -D + .1, (zs - D) / 2): pau(p, .06, z, F, H, W_)
    p.mat('madeira', W_); p.cx(0, .1, F + .28, H - .0, -.1, 0, 0, '') ; solido(p, 0, .1, -.1, 0, 0, H); p.cx(0, .1, F / 4 + .28, F + .3, -.1, 0, 0, ''); p.cx(0, x0, H - .18, H, -.1, 0, 0, ''); p.cx(-.02, .1, H - .18, H, -D, 0, 0, '')
    for z0, z1 in ((zs, (zs - D) / 2), ((zs - D) / 2, -D + .1)): [p.cx(.03, .08, F + y, F + y + .07, z1, z0, 0, '') for y in (.12, .9)]; [p.cx(.035, .065, F + .19, F + .9, z - .05, z + .05, 0, 'bc') for z in np.arange(z1 + .2, z0 - .1, .24)]
    p.cx(.1, x0, F + .9, F + .97, -D + .05, -D + .1, 0, ''); [p.cx(x, x + .1, F + .0, F + .9, -D + .06, -D + .09, 0, 'bc') for x in np.arange(.25, x0 - .1, .24)]
    solido(p, 0, .1, -D, zs, 0, F + 1); solido(p, 0, x0, -D, zs, -1, F); solido(p, x0, L, -D, 0, -1, H + .4)
    medeira(p, 0, L, -D, 0, H, 'velha', az, 1.75, .55); p.mat('madeira', 0xc9c2b0); p.quad((0, H - .02, -D), (x0, H - .02, -D), (x0, H - .02, 0), (0, H - .02, 0))
    medidor(p, L - .7, 1.3)
def f_azul(p): # x = 60,7 - s: brita até a calçada, sem muro
    L = p.L; chao(p, .1, L, -10, -.05, BRITA, y=.05); grama(p, .3, 1.6, -9.5, -1.4, y=.09); seixos(p, 4, L - .4, -.9, -.2, 26, 4); planta(p, 'ligustro', L - 1.0, -7.5, 1.1, 1); planta(p, 'azaleia', L - 1.2, -1.2, .8); planta(p, 'vasocapim', .7, -7, .9)
    [planta(p, 'tufo', x, z, .6) for x, z in ((.6, -2), (.9, -5), (L - .5, -4), (L - .8, -5.6))]
# ---------- d4: casa creme com jardim de brita rosada ----------
def creme4(p): # x = 93,4 - s; garagem aberta à esquerda
    L, D = p.L, p.D; c = 0xe2d5a4; H = 2.75; g = 6.2; caixote(p, 0x9a9287, 'pedra', g - .04, L + .04, p.low, .02, -D - .04, .05)
    js = [guil(x, .85, 1.1, 1.25) for x in (1.4, 5.0, 8.8)]; caixa(p, (g, L, -D, 0, H), c, dict(a=js, d=[guil(1.4, .85, 1.1, 1.25), guil(4.6, .85, 1.1, 1.25)], e=[v('P', 4.8, .02, .9, 2.1, MR_)], f=[guil(3, .9, 1.1, 1.1), guil(8, .9, 1.1, 1.1)]), mat='tabua', y0=0)
    with p.em(mv(g, 0, 0)): [folhas(p, q['x'], q['y'], 1.1, 1.25, MR_) for q in js]; arcond(p, 7.5, .3, 0)
    with p.lado('d', g, L, -D, 0): [folhas(p, x, .85, 1.1, 1.25, MR_) for x in (1.4, 4.6)]
    p.mat('madeira', MR_); [p.cx(a, a + .12, .0, H, 0, .04, 0, 'tb') for a in (g, L - .12)]
    medeira(p, g, L, -D, 0, H, 'escura', c, 1.35, .6)
    p.mat('concreto', 0x9d968a); p.cx(0, g, p.low, .0, -D, .1, 0, 'b'); [pau(p, x, z, 0, H - .3) for x in (.15, 3.1) for z in (-.1, -D + .1)]; pau(p, g - .1, -.1, 0, H - .3); caixa(p, (0, g, -D - .1, -D, H - .3), c, mat='tabua', faces='af', y0=0)
    medeira(p, 0, g - .3, -D, 0, H - .35, 'fibrovelho', c, .8, .45); solido(p, g, L, -D, 0, -1, H); solido(p, 0, g, -D - .1, -D, -1, H - .3)
    p.mat('madeira', 0x6a5140); p.cx(.4, 1.6, 0, .8, -D + .1, -D + .6, 0, 'b'); solido(p, .4, 1.6, -D, -D + .6, -1, .8)
def f_creme4(p): # x = 94,6 - s: arrimo de blocos de pedra, brita rosada e caminho de pedra branca
    L = p.L; e = 7.3; h = .55; pedraria(p, e, L, -.5, h, -.0, 21, .62, .3); p.mat('granito', PD); X = np.array(cortes(p, L - e)) + e; p.fita(np.array([[(x, h, .05), (x, h, -.3)] for x in X]), X, [0, .35]); solidos_(p, e, L, -.3, 0, h)
    chao(p, e, L, -3.1, -.3, 0xb99c90, y=h - .06); chao(p, .3, e, -3.1, -.0, 0x9f978b); p.mat('granito', PD); p.quad((e, -.4, 0), (e, h, 0), (e, h, -3), (e, -.4, -3))
    g = np.random.default_rng(8)
    for i in range(9): # lajotas tortas de pedra branca
        x, z = e + .8 + i * .95, -1.5 + .7 * math.sin(i * 1.1); a = [(x + .42 * q * math.cos(t), z + .36 * q * math.sin(t)) for t, q in zip(np.linspace(0, 6.283, 7)[:-1], g.uniform(.75, 1.1, 6))]; p.mat('granito', 0xd0ccc2, float(i)); p._p([(u, h - .03, w) for u, w in a], [(0, 1, 0)] * 6, a, [(0, k + 1, k) for k in range(1, 5)])
    canteiro(p, e + .6, L - .4, -2.8, -2.3, 7, 44, .1, ('azaleia', 'vasocapim', 'buxinho')); planta(p, 'touceira', L - .9, -1.2, .8); planta(p, 'arb', e + 5, -1.0, .45); pedrao(p, L - 5.4, .55, .42, 0, .22); solido(p, L - 5.75, L - 5.05, .2, .9, -.5, .55); solido(p, e, L, -3.1, -.3, -1, h - .06)
    grama(p, .1, L, -15, -10.6)
def solidos_(p, x0, x1, z0, z1, h): n = max(1, math.ceil((x1 - x0) / 6)); [solido(p, x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n, z0, z1, -.8, h) for i in range(n)]
def pasto(p): # x = 104,3 - s: gramado aberto com trilha (aérea; sem referência de fachada)
    L = p.L; muro(p, 0, L, .3, 0x9f998e, 'concreto', capa=0); grade2(p, 0, L, .32, 1.35, 0x858a86, 't'); solidos_(p, 0, L, -.1, 0, 1.3); grama(p, 0, L, -17, -.15); g = np.random.default_rng(3); [planta(p, 'tufo', float(g.uniform(.5, L - .5)), float(g.uniform(-16, -.6)), round(float(g.uniform(.5, .9)), 2)) for _ in range(14)]
    X = np.linspace(0, 1, 7); p.mat('concreto', 0xb09b78); p.fita(np.array([[(2.0 + 4.5 * t, .09, -.4 - 15 * t), (3.3 + 4.5 * t, .09, -.4 - 15 * t)] for t in X]), X * 15, [0, 1.3]); planta(p, 'ligustro', L - 1.5, -13, 1.2, 1)
# ---------- d5: casa verde-água de cobogó ----------
def agua5(p): # x = 130,3 - s
    L, D = p.L, p.D; c = 0xcfe0d3; li = 0xb2cd6a; H = 2.95; q = 7.4; zv = -3.0; lv = 0x9dbb55
    caixa(p, (0, q, -D, 0, H), c, dict(e=[v('v', 2.2, 1, 1.2, 1.1, lv), v('v', 6.4, 1, 1.2, 1.1, lv)], f=[v('b', 2, 1.4, .9, .6), v('v', 5, 1, 1.2, 1.1, lv)]), barra=(0xb9cbbd, .5))
    caixa(p, (q, L, -D, zv, H), c, dict(a=[v('v', 1.0, 1, 1.2, 1.15, lv), v('P', 3.2, .02, .95, 2.15, 0xe2e2dc), v('v', 5.1, 1, 1.0, 1.15, lv)], d=[v('v', 2.6, 1, 1.2, 1.1, lv)], f=[v('v', 2, 1, 1.2, 1.1, lv)]), faces='adf', barra=(0xb9cbbd, .5))
    with p.lado('d', 0, q, zv, 0): par(p, 0 - zv, p.low, H, c)
    p.mat('concreto', 0xd8dad2); [p.cx(*k, 0, .15, 0, 't') for k in ((.8, .9, .45, 2.5), (6.3, 6.4, .45, 2.5), (.8, 6.4, .38, .45), (.8, 6.4, 2.5, 2.58))]; cobogo(p, .9, .45, 5.4, 2.0, .125)
    caixote(p, 0x9c8b7c, 'ladrilho', q, L, p.low, .04, zv, 1.5); [pilar(p, x, 1.35, 0, 2.4, W_, 1) for x in (q + .3, (q + L) / 2, L - .2)]; [solido(p, x - .12, x + .12, 1.2, 1.5, -1, 2.4) for x in (q + .3, (q + L) / 2, L - .2)]
    p.mat('madeira', 0x8a7a66); p.cx(q, L + .2, 2.38, 2.5, 1.28, 1.4, 0, ''); telha(p, (q - .1, 2.5, 1.75), (L + .4, 2.5, 1.75), (L + .4, 2.86, -.4), (q - .1, 2.86, -.4), 0x9a9891, 'fibro'); p.mat('fibro', 0x77756e); p.quad((q - .1, 2.44, 1.75), (q - .1, 2.8, -.4), (L + .4, 2.8, -.4), (L + .4, 2.44, 1.75))
    p.mat('reboco', c); p.cx(q, L, 2.6, H, -.12, 0, 0, ''); pilar(p, L - .1, -.1, 0, 2.6, W_, 1); medeira(p, 0, L, -D, 0, H, 'velha', li, 1.75, .5, beira=0xd9d5c8); solido(p, 0, q, -D, 0, -1, 3.6); solido(p, q, L, -D, zv, -1, 3.6)
    p.mat('madeira', 0xd9d5c6); p.quad((q, 2.62, zv), (L, 2.62, zv), (L, 2.62, 0), (q, 2.62, 0))
def pedrabase(p, x0, x1, h, sem, e=.16): X = np.array(cortes(p, x1 - x0)) + x0; pedraria(p, x0, x1, -.5, h, 0, sem, .5, .26, (0x5f5952, 0x6d665d, 0x524d47, 0x787066)); p.mat('pedra', 0x6d665d); p.fita(np.array([[(x, h, .05), (x, h, -e), (x, -.5, -e)] for x in X]), X, [0, .2, .8], lisoj=0)
def f_agua5(p): # x = 131,6 - s: gradil branco de arcos sobre pedra escura
    L = p.L; h = .5; T = 1.45
    def pp(x, z=0): p.peca(('ppe',), x, 0, z, lambda: (p.mat('pedra', 0x5f5952, 7), p.cx(-.19, .19, -.5, 1.62, -.34, .04, 0, 'b'), p.mat('concreto', 0xb8b3a8), p.cx(-.24, .24, 1.62, 1.69, -.39, .09, 0))); solido(p, x - .19, x + .19, z - .34, z + .04, -1, 1.65)
    V = [.2, 3.6, 7.0, 10.4, 13.2, L - .2]
    for i, (a, b) in enumerate(zip(V, V[1:])):
        if i == 3: portao2(p, a + .2, b - .2, 1.45, W_, 'v'); continue
        pedrabase(p, a + .19, b - .19, h, 30 + i); grade2(p, a + .19, b - .19, h + .04, T, W_, 'a'); solido(p, a, b, -.16, 0, -1, T)
    [pp(x) for x in V]
    with p.em(mv(.2, 0, -.3, math.pi / 2)): muro(p, 0, 11, .55, 0x7b746a, 'pedra', capa=0); grade2(p, 0, 11, .57, T, W_, 'a'); solidos_(p, 0, 11, -.14, 0, T)
    chao(p, .3, L - .1, -2.3, -.2, 0xb3ada2); canteiro(p, 1.2, 6.6, -1.9, -1.4, 5, 9, 0, ('azaleia', 'vasocapim')); planta(p, 'arb', 1.4, -1.3, .45); chao(p, L - 1.0, L, -13, -2.3, 0xb3ada2)
# ---------- e1, e2, e3 ----------
def bege1(p): # x = s - 19,6; quatro águas, garagem aberta à direita
    L, D = p.L, p.D; c = 0xd9cfc2; m = 0x97816c; H = 2.9; g = 8.6; caixa(p, (0, g, -D, 0, H), c, dict(a=[v('v', 1.5, .95, 1.4, 1.2, W_, mo=2, moc=m), v('A', 5.4, .02, .95, 2.15, W_, mo=2, moc=m), v('c', 6.45, .3, .4, 1.85), v('c', 4.9, .3, .4, 1.85)], e=[v('v', 2, .95, 1.2, 1.2, W_, mo=2, moc=m), v('v', 5.8, .95, 1.2, 1.2, W_, mo=2, moc=m)], d=[v('A', 5, .02, .9, 2.1, W_)], f=[v('b', 2, 1.4, .9, .6), v('v', 5, .95, 1.2, 1.2)]), barra=(m, .35))
    caixote(p, 0xa59d91, 'concreto', g, L, p.low, .02, -D, .1); [pilar(p, L - .16, z, 0, H, c, 0) for z in (-.16, -D / 2, -D + .16)]; [solido(p, L - .3, L, z - .15, z + .15, -1, H) for z in (-.16, -D / 2, -D + .16)]; caixa(p, (g, L, -D - .12, -D, H), c, faces='af'); p.mat('reboco', m, 5); p.cx(-.03, L + .03, H - .2, H, -.06, .04, 0, ''); solido(p, 0, g, -D, 0, -1, H); solido(p, g, L, -D - .1, -D, -1, H); medeira(p, 0, L, -D, 0, H - .1, 'bege', c, 1.65, .6, '4a', 0xd2c6b4)
def f_bege1(p): # x = s - 18,4: gradil branco, portãozinho em s 26, portão de garagem, seixos
    L = p.L; muro(p, .05, 7.1, .3, 0xd9cfc2, capa=0xb5ab9b); grade2(p, .1, 7.05, .33, 1.3, W_, 'v'); solido(p, 0, 7.1, -.14, 0, -1, 1.3); portao2(p, 7.2, 8.3, 1.3, W_, folhas=1); muro(p, 8.4, 9.6, .3, 0xd9cfc2, capa=0xb5ab9b); grade2(p, 8.45, 9.55, .33, 1.3, W_, 'v'); solido(p, 8.4, 9.6, -.14, 0, -1, 1.3); portao2(p, 9.7, 13.8, 1.35, W_); muro(p, 13.9, L, 1.3, 0xd9cfc2); 
    lado(p, L, -.15, 11, 1.5, 0xcfc6b8); 
    with p.em(mv(L, 0, -.15, math.pi / 2)): capa(p, 0, 11, 1.5)
    chao(p, .2, 7.0, -3, -.2, 0xc2b9ab); seixos(p, .4, 6.8, -1.6, -.3, 46, 2); planta(p, 'touceira', 2.2, -1.0, .7); planta(p, 'buxinho', 5.4, -1.0, .8); planta(p, 'buxinho', .8, -1.1, .9); chao(p, 7.0, 9.5, -3, 0, 0xb5aa9b, 'ladrilho'); chao(p, 9.5, 13.9, -3, 0, 0xa59d91); grama(p, .2, L - .3, -15.6, -12.6)
def clara2(p): # x = s - 34,6: tábuas claras, pilares marrons (ficha: vista só de lado)
    L, D = p.L, p.D; c = 0xd8d0bc; H = 2.75; z = -1.7; caixa(p, (0, L, -D, z, H), c, dict(a=[guil(1.2, .9, 1.2, 1.1, MR_), v('P', 4.4, .02, .9, 2.1, MR_), guil(7.2, .9, 1.2, 1.1, MR_)], d=[guil(3, .9, 1.2, 1.1, MR_)], e=[guil(1.6, .9, 1.2, 1.1, MR_), guil(4.6, .9, 1.2, 1.1, MR_)], f=[guil(3, .9, 1.2, 1.1, MR_)]), mat='tabua'); caixote(p, 0x9b8272, 'ladrilho', 0, L, p.low, .03, z, .05)
    [pau(p, x, -.1, 0, H, MR_, .08) for x in (.1, L / 3, 2 * L / 3, L - .1)]; p.mat('madeira', MR_); p.cx(0, L, H - .16, H, -.18, -.02, 0, ''); [p.cx(a, a + .1, 0, H, z, z + .04, 0, 'tb') for a in (0, L - .1)]; medeira(p, 0, L, -D, 0, H, 'fibrovelho', c, 1.5, .5); solido(p, 0, L, -D, z, -1, H); p.mat('madeira', 0xc6bda8); p.quad((0, H - .02, z), (L, H - .02, z), (L, H - .02, 0), (0, H - .02, 0))
def f_clara2(p): # muro não visto na ficha: mureta com sebe baixa
    L = p.L; muro(p, .05, 4.4, .5, 0xb3aca0); sebe2(p, .2, 4.3, .95, -.5); portao2(p, 4.5, 7.6, 1.2, MR_, 'm'); muro(p, 7.7, L, .5, 0xb3aca0); sebe2(p, 7.8, L - .1, .95, -.5); grama(p, .1, L, -3.2, -.9); chao(p, 4.5, 7.7, -3.2, 0, 0xa79f92); planta(p, 'ligustro', L - 1, -13, 1.1, 1); planta(p, 'bana', 1.2, -13.4, .8); grama(p, .2, L - .2, -15.8, -11.8)
def branca3(p): # x = s - 48,9
    L, D = p.L, p.D; c = 0xe0ddd2; b = 0xb08a6e; H = 2.75; js = lambda *X: [v('f', x, .85, 1.3, 1.2, b) for x in X]; caixa(p, (0, L, -D, 0, H), c, dict(a=js(1.1, 4.6, 8.1), d=js(1.6, 5.4), e=[*js(1.4), v('P', 5, .02, .9, 2.1, MR_)], f=js(3, 7)), mat='tabua', y0=0); caixote(p, 0xa39a8c, 'reboco', -.03, L + .03, p.low, .04, -D - .03, .035); p.mat('madeira', b); [p.cx(a, a + .1, 0, H, 0, .04, 0, 'tb') for a in (0, L - .1)]
    medeira(p, 0, L, -D, 0, H, 'escura', c, 1.5, .55); solido(p, 0, L, -D, 0, -1, H)
def f_branca3(p): # x = s - 46,2: muro cinza de telhinha e duas árvores muito cheias
    L = p.L; c = 0xa19e97; muro(p, .05, 9.2, 1.3, c, capa=0); capa(p, .05, 9.2, 1.3); portao2(p, 9.3, 10.5, 1.4, MR_, 'm', folhas=1); muro(p, 10.6, L, 1.3, c, capa=0); capa(p, 10.6, L, 1.3)
    with p.em(mv(L, 0, -.15, math.pi / 2)): muro(p, 0, 13, 1.3, c, capa=0); capa(p, 0, 13, 1.3)
    grama(p, .2, L - .2, -2.7, -.2); planta(p, 'mata2', 3.6, -1.7, 1.25, 1); planta(p, 'rua', 8.6, -1.5, 1.0, 1); planta(p, 'mata2', L - 1.4, -1.6, .95, 1); [planta(p, 'arb', x, -1.3, .5) for x in (1.2, 6.1, 11.6)]; grama(p, .2, L - .2, -14.6, -11.4)
# ---------- e4: casa rosada comprida ----------
def rosa4(p): # x = s - 75
    L, D = p.L, p.D; c = 0xdccbc2; H = 2.75; g = 13; m = 0x6b5242; js = lambda *X: [guil(x, .85, 1.15, 1.2, m) for x in X]; caixa(p, (0, g, -D, 0, H), c, dict(a=js(1.2, 4.3, 7.4, 10.5), e=js(1.6, 5.4), d=[v('P', 5.4, .02, .9, 2.1, m)], f=js(2, 6, 10)), mat='tabua', y0=0, suj=1.3); caixote(p, 0x958b7f, 'pedra', -.04, g + .04, p.low, .03, -D - .04, .05)
    with p.em(mv(0, 0, 0)): [guarn(p, x, .85, 1.15, 1.2, m, .08) for x in (1.2, 4.3, 7.4, 10.5)]
    caixote(p, 0x9f978b, 'concreto', g, L, p.low, .0, -D, .1); [pau(p, L - .12, z, 0, H, m) for z in (-.12, -D / 2, -D + .12)]; pau(p, g + .1, -.12, 0, H, m); caixa(p, (g, L, -D - .1, -D, H), c, mat='tabua', faces='af'); p.mat('madeira', m); p.cx(g, L, H - .2, H, -.18, -.04, 0, ''); medeira(p, 0, L, -D, 0, H, 'escura', c, 1.7, .6); solido(p, 0, g, -D, 0, -1, H); solido(p, g, L, -D - .1, -D, -1, H)
def f_rosa4(p): # x = s - 74,3: blocos de pedra e gradil fino enferrujado
    L = p.L; h = .7
    for a, b, k in ((.05, 9.0, 1), (10.2, 13.6, 2)): pedraria(p, a, b, -.5, h, 0, 50 + k, .6, .3); p.mat('granito', PD); X = np.array(cortes(p, b - a)) + a; p.fita(np.array([[(x, h, .05), (x, h, -.2), (x, -.5, -.2)] for x in X]), X, [0, .25, 1], lisoj=0); grade2(p, a + .05, b - .05, h + .02, 1.25, FER, 'v', -.08); solidos_(p, a, b, -.2, 0, 1.25)
    portao2(p, 9.1, 10.1, 1.25, FER, folhas=1); portao2(p, 13.8, 18.3, 1.25, FER); grama(p, .1, 9, -3, -.2); grama(p, 10.2, 13.6, -3, -.2); chao(p, 9, 10.2, -3, 0, 0xa1998d); chao(p, 13.6, 18.4, -3, 0, 0x9f978b); iuca(p, 6.4, -1.5); seixos(p, 1, 8.6, -1.1, -.4, 40, 6, .06); seixos(p, 10.5, 13.3, -1.2, -.4, 16, 7, .06); planta(p, 'azaleia', 3.0, -1.6, .8); planta(p, 'vasocapim', 11.8, -1.8, 1)
    with p.em(mv(.12, 0, -.2, math.pi / 2)): muro(p, 0, 12, .6, 0x9b9287, 'pedra', capa=0); grade2(p, 0, 12, .62, 1.25, FER, 'v'); solidos_(p, 0, 12, -.14, 0, 1.25)
    grama(p, .2, L, -14.4, -11.8)
def patio4(p): # s 93 a 103,4: entrada de saibro e gramado entre as casas (aérea; sem referência de fachada)
    L = p.L; chao(p, 1.2, 5.6, -21, 0, 0xb5a184); grama(p, 5.6, L, -21, 0); grama(p, 0, 1.2, -21, 0); [planta(p, *q) for q in (('ligustro', 8.4, -5, 1.2, 1), ('mata2', 7.8, -11, .8, 1), ('arb', 9.2, -2, .5))]; g = np.random.default_rng(5); [planta(p, 'tufo', float(g.uniform(5.8, L - .3)), float(g.uniform(-20, -.5)), .7) for _ in range(9)]
# ---------- e5: prédio das sacadas onduladas ----------
AZP = 0x2b3c78
cruz = lambda a, b: a[0] * b[1] - a[1] * b[0]
def onda(L, b=.72, a=.36, n=26): return [(.35, 0)] + [(.35 + (L - .7) * t, max(.12, (b + a * math.cos(4 * math.pi * t + math.pi)) * min(1, 7 * t, 7 * (1 - t)) ** .6)) for t in np.linspace(0, 1, n)[1:-1]] + [(L - .35, 0)]
def faixac(p, C, y0, h, c, g=0, mt='pastilha'): # laje curva: testeira, tampo, forro e, se g, vidro com corrimão de alumínio
    def f():
        p.mat(mt, c, 4, 9, 99); p.corre([(-.12, 0), (0, 0), (0, h), (-.12, h)], C, 1, 0, 1, None, 0); A = np.array(C)
        for y, s in ((.01, -1), (h - (.32 if g else .02), 1)): F = [q if (cruz(A[q[1]] - A[q[0]], A[q[2]] - A[q[0]]) < 0) == (s > 0) else (q[0], q[2], q[1]) for q in orelhas(C)]; p.mat('concreto', 0xd6d2c7); p._p([(x, y, z) for x, z in C], [(0, s, 0)] * len(C), C, F)
        if g:
            u = np.cumsum([0] + [math.dist(a, b) for a, b in zip(C, C[1:])]); K = [(x, max(0, z - .05)) for x, z in C]
            for inv, o in ((0, 0), (1, -.015)): p.mat('tijovidro', 0x8fa9ad); p.fita(np.array([[(x, h + .03, z + o), (x, h + g, z + o)] for x, z in K]), u, [0, g], inv=inv)
            p.mat('alu', 0xcfd4d2); p.corre([(-.03, h + g), (.03, h + g), (.03, h + g + .05), (-.03, h + g + .05)], K, 1, 0); [p.cx(x - .02, x + .02, h, h + g, z - .03, z + .01, 0, 'bc') for x, z in K[1:-1:3]]
    p.peca(('fxc', y0 if 0 else h, c, g, mt), 0, y0, 0, f)
def ondas(p): # x = s - 118,4; quatro pisos na frente, três atrás
    L, D = p.L, p.D; c = 0xd9cfba; T = 3.5; P = 2.95; Z = -15.5; H = T + 3 * P; H2 = T + 2 * P - .6
    fr = [v('c', .75, .15, 3.6, 2.6, W_), v('A', 5.5, .15, 1.2, 2.3, W_), v('c', L - 4.35, .15, 3.6, 2.6, W_)]
    for i in range(3): y = T + i * P + .12; fr += [v('V', 1.5, y, 2.2, 2.15, 0xc9cdcd), v('c', 5.35, y + 1.0, 1.5, 1.0), v('V', L - 3.7, y, 2.2, 2.15, 0xc9cdcd)]
    lat = [v('c', x, T + i * P + 1.05, 1.4, 1.1) for i in range(3) for x in (2, 6.2, 10.4)] + [v('b', x, 1.7, 1.4, .7) for x in (3, 8)]; caixa(p, (0, L, Z, 0, H), c, dict(a=fr, d=lat, e=lat, f=[v('c', x, T + 2 * P + 1.1, 1.4, 1.) for x in (2, 8.4)]), suj=.7)
    l2 = [v('c', x, .7 + T * 0 + i * P + (1.0 if i else .5), 1.4, 1.1) for i in range(3) for x in (2, 7, 12)]; caixa(p, (0, L, -D, Z, H2), 0xd3c9b6, dict(d=l2, e=l2, f=[v('c', x, i * P + 1.5, 1.4, 1.1) for i in range(3) for x in (2, 8)]), faces='def', suj=1.1)
    p.mat('pastilha', AZP, 4, 9, 99); [p.cx(x, x + .5, T, H + .55, 0, .06, 0, 'tb') for x in (4.35, L - 4.85)]
    for q in 'de': # faixas azuis também dos lados
        with p.lado(q, 0, L, Z, 0): p.mat('pastilha', AZP, 4, 9, 99); [p.cx(x, x + .5, T, H + .55, 0, .05, 0, 'tb') for x in (4.4, 8.7)]; p.cx(0, -Z, T - .25, T, 0, .05, 0, 't')
    plat(p, 0, L, Z, 0, H, .6, c, capa=0xc6c2b7); plat(p, 0, L, -D, Z, H2, .5, 0xd3c9b6); C = onda(L)
    for i in range(3): faixac(p, C, T + i * P - .22, .58, AZP, .62)
    M = [(x, z * 1.12 + (.12 if 0 < k < len(C) - 1 else 0)) for k, (x, z) in enumerate(onda(L, .95, .22))]; faixac(p, M, T - .62, .3, 0xe0dacb, 0, 'reboco')
    def col(): # pilar de pastilha azul com o xadrez branco
        p.mat('pastilha', AZP, 4, 9, 99); p.cx(-.24, .24, -.6, T - .62, -.24, .24, 0, 'bc'); p.mat('pastilha', 0xdfe0dc, 4); [p.quad((-.12 + .12 * (j % 2), .3 + j * .16, .246), (.12 * (j % 2), .3 + j * .16, .246), (.12 * (j % 2), .46 + j * .16, .246), (-.12 + .12 * (j % 2), .46 + j * .16, .246)) for j in range(15)]
    for x in (.5, 4.7, L - 4.7, L - .5): p.peca(('colx',), x, 0, .3, col); solido(p, x - .24, x + .24, .06, .54, -1, 3)
    p.mat('pastilha', AZP, 4, 9, 99); p.cx(0, L, p.low, .13, 0, .75, 0, 'tb'); solido(p, 0, L, 0, .75, -1, .13)
    for x in (.75, L - 4.35): # grade branca nas vitrines
        p.peca(('grv',), x, .15, .02, lambda: (p.mat('liso', W_), [p.cx(0, 3.6, y - .012, y + .012, .03, .05, 0, 'ted') for y in (.05, .9, 1.75, 2.55)], [p.cx(q - .008, q + .008, 0, 2.6, .032, .048, 0, 'tbc') for q in np.arange(.12, 3.55, .16)]))
    caixadagua2(p, 6, H + .15, -8); caixadagua2(p, 7.6, H + .15, -8.4); solido(p, 0, L, Z, 0, -1, H + .5); solido(p, 0, L, -D, Z, -1, H2 + .4)
def f_ondas(p): # calçada de pedra hexagonal até o degrau
    L = p.L; chao(p, 0, L, -1.7, .02, 0x8f8b84, 'ladrilho'); chao(p, .1, L - .1, .0, 1.5, 0x857f76, 'concreto', .212); g = np.random.default_rng(2)
    def hexa(k): return lambda: (p.mat('granito', (0x9a958c, 0x857f76, 0xa7a197)[k], 3), p._p([(.27 * math.cos(t), 0, .27 * math.sin(t)) for t in np.arange(6) * math.pi / 3], [(0, 1, 0)] * 6, [(.27 * math.cos(t), .27 * math.sin(t)) for t in np.arange(6) * math.pi / 3], [(0, q + 1, q) for q in range(1, 5)]))
    for i in range(int((L - .5) / .43)):
        for j in range(3): k = int(g.integers(3)); p.peca(('hex', k), .4 + i * .43, .235, 1.2 - j * .48 - (.24 if i % 2 else 0), hexa(k))
# ---------- e6: casa moderna de telha cinza ----------
def moderna6(p): # x = s - 158,6
    L, D = p.L, p.D; c = 0xcfc9c0; H = 3.0; caixa(p, (0, L, -D, 0, H), c, dict(a=[v('v', 5.6, .9, 1.2, 1.25, W_), v('v', 8.6, .9, 1.1, 1.25, W_)], d=[v('c', 2, 1, 1.4, 1.1), v('c', 6.5, 1, 1.4, 1.1)], e=[v('A', 7.8, .02, .95, 2.15, W_), v('c', 3, 1, 1.4, 1.1)], f=[v('c', 3, 1, 1.4, 1.1), v('b', 7, 1.5, .8, .6)]))
    medeira(p, 0, L, -D, 0, H, 'cinza', c, 1.7, .6, '4a', 0xd8d4cb); t = 0xc09a7e # painel de tijolo claro e a parede inclinada que passa do telhado
    caixote(p, t, 'tijolo', 1.6, 4.3, p.low, 3.9, -.1, .3); p.mat('reboco', 0xd6d1c8, 5); p.cx(1.5, 4.4, 3.9, 3.98, -.14, .36, 0)
    A = [(.95, p.low), (1.6, p.low), (1.6, 4.9), (1.35, 4.9)]; p.mat('reboco', 0xc3bcb2, 5); p.quad(*[(x, y, .75) for x, y in A]); p.quad(*[(x, y, -.6) for x, y in A[::-1]]); p.quad((.95, p.low, -.6), (.95, p.low, .75), (1.35, 4.9, .75), (1.35, 4.9, -.6)); p.quad((1.6, p.low, .75), (1.6, p.low, -.6), (1.6, 4.9, -.6), (1.6, 4.9, .75)); p.quad((1.35, 4.9, .75), (1.6, 4.9, .75), (1.6, 4.9, -.6), (1.35, 4.9, -.6)); solido(p, .95, 1.6, -.6, .75, -1, 4.8); solido(p, 1.6, 4.3, -.1, .3, -1, 3.9)
    [arandela(p, x, 2.2, .3) for x in (2.2, 3.7)]; solido(p, 0, L, -D, 0, -1, H + .4)
def f_moderna6(p): # x = s - 156,8: pórtico e portão de ripas à esquerda, muro texturizado com vidro em cima
    L = p.L; c = 0xcdb9a8; caixote(p, 0xd8d3ca, 'reboco', .1, .45, -.5, 2.6, -.5, .0); caixote(p, 0xd8d3ca, 'reboco', 4.2, 4.55, -.5, 2.6, -.5, .0); p.cx(.1, 4.55, 2.6, 2.95, -.6, .05, 0, ''); [solido(p, a, a + .35, -.5, 0, -1, 2.6) for a in (.1, 4.2)]; portao2(p, .5, 4.15, 2.4, W_, 'h', -.2)
    muro(p, 4.6, L, 1.3, c, 'casca', capa=0xd9cfc4); grade2(p, 4.65, L - .05, 1.33, 1.95, 0xe2e4e2, 'w', -.07, 1.6); p.mat('liso', 0xe2e4e2); X = np.array(cortes(p, L - 4.7)) + 4.65; p.fita(np.array([[(x, 1.95, -.03), (x, 2.0, -.03), (x, 2.0, -.11), (x, 1.95, -.11)] for x in X]), X, [0, .05, .13, .18], lisoj=0); solidos_(p, 4.6, L, -.14, 0, 1.95)
    chao(p, .45, 4.4, -2.7, 0, 0xb0a99d, 'ladrilho'); grama(p, 4.5, L - .15, -2.6, -.2); [planta(p, 'buxinho', x, -1.1, 1.5) for x in (6.0, 9.8)]; lado(p, L, -.15, 13.5, 1.8, 0xc4b9ab); grama(p, 11.8, L - .2, -13, -2.6)
def piscina6(p): # s 171 a 178,6: piscina e deque atrás do muro (só aérea)
    p.mat("ladrilho", 0xcfc8ba); p.cx(.2, 6.0, -1.6, .2, -6.6, -1.6, 0, 'b'); p.mat('pastilha', 0x5fa3a8, 4); p.cx(.9, 5.3, .2, .215, -5.6, -2.6, 0, 'b'); solido(p, .2, 6.0, -6.6, -1.6, -1.6, .2)
# ---------- d1, d2: casas de fundo de quintal ----------
def palida1(p): # x = 33,5 - s; no lugar do bloco de seis pisos: na aérea é casa térrea de telha cinza
    L, D = p.L, p.D; c = 0xc3d3dc; H = 2.6; caixa(p, (0, L, -D, 0, H), c, dict(a=[v('P', 4.4, .02, .9, 2.1, W_), v('c', 6.0, 1, 1.2, 1.05)], d=[v('c', x, 1, 1.2, 1.05) for x in (2.4, 6, 10)], e=[v('c', x, 1, 1.2, 1.05) for x in (3, 8)], f=[v('b', 2, 1.4, .8, .6)]), barra=(0xa9bcc7, .6), suj=1.4); p.mat('concreto', 0xd6d8d4); [p.cx(*k, 0, .15, 0, 't') for k in ((.7, .8, .7, 2.05), (3.5, 3.6, .7, 2.05), (.7, 3.6, .62, .7))]; cobogo(p, .8, .7, 2.7, 1.25, .125); medeira(p, 0, L, -D, 0, H, 'fibrovelho', c, 1.2, .45, 'f2'); solido(p, 0, L, -D, 0, -1, H)
def palida1b(p): # x = 22,6 - s: a menor, do lado
    L, D = p.L, p.D; c = 0xcfdbe0; H = 2.5; caixa(p, (0, L, -D, 0, H), c, dict(a=[v('c', .6, 1, 1.2, 1.05), v('P', 2.6, .02, .85, 2.1, W_)], d=[v('c', 3, 1, 1.2, 1.05)], e=[v('c', 3, 1, 1.2, 1.05)]), suj=1.4); medeira(p, 0, L, -D, 0, H, 'fibrovelho', c, .7, .4); solido(p, 0, L, -D, 0, -1, H)
def f_palidas(p): # x = 34 - s: chapisco branco com telhinha, mamoeiro, varal redondo, rancho de amianto à esquerda
    L = p.L; c = 0xdedbd2; muro(p, .05, 8.4, 1.5, c, 'casca', capa=0); capa(p, .05, 8.4, 1.5); portao2(p, 8.5, 9.6, 1.6, 0x8f9496, 'c', folhas=1); muro(p, 9.7, L, 1.5, c, 'casca', capa=0); capa(p, 9.7, L, 1.5); chao(p, .1, L, -14.8, -.2, 0xa89b86); grama(p, 5.2, L - .3, -10, -.4, .09); chao(p, 8.6, 9.6, -14.6, -.1, 0xa59d91, y=.12)
    telheiro(p, .5, 5.2, -7.6, -2.8, 2.35, 0x8f8d86); mamoeiro(p, 11.6, -3.2, 2.9, 3); mamoeiro(p, 6.6, -2.2, 2.2, 5); planta(p, 'bana', 12.4, -5.6, .8)
    def var(): p.mat('zinco', 0xa9adad); p.tubo([(0, -.3, 0), (0, 1.9, 0)], .025, 5); [p.tubo([(0, 1.75, 0), (1.15 * math.cos(a), 1.95, 1.15 * math.sin(a))], .012, 3) for a in np.arange(6) * math.pi / 3]; [p.tubo([(r * math.cos(a), 1.75 + r * .17, r * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 7)], .006, 3) for r in (.55, .85, 1.12)]
    p.peca(('varr',), 7.4, 0, -6.4, var); lado(p, 0, -.15, 14, 1.6, 0xa7a49c, 'concreto')
def creme2(p): # x = 45,2 - s, meio escondida pelo mato
    L, D = p.L, p.D; c = 0xdfd3b6; H = 2.8; caixa(p, (0, L, -D, 0, H), c, dict(a=[v('v', 1.6, .95, 1.2, 1.1, MR_), v('P', 4.2, .02, .9, 2.1, MR_), v('v', 6.6, .95, 1.2, 1.1, MR_)], d=[v('c', 2.4, 1, 1.2, 1.05)], e=[v('c', 2.4, 1, 1.2, 1.05)], f=[v('b', 4, 1.4, .8, .6)]), suj=1.5); medeira(p, 0, L, -D, 0, H, 'velha', c, 1.4, .5); solido(p, 0, L, -D, 0, -1, H)
def f_creme2(p): # x = 45,9 - s: muro de tijolo cinza e mangueira por cima
    L = p.L; muro(p, .05, 7.8, 1.6, 0x8e8b85, 'tijolo', capa=0); portao2(p, 7.9, 10.6, 1.7, 0x6b6e70, 'c'); muro(p, 10.7, L, 1.6, 0x8e8b85, 'tijolo', capa=0); grama(p, .1, L, -7.6, -.2); planta(p, 'mata2', 3.4, -2.4, 1.2, 1); planta(p, 'ligustro', 6.6, -4.6, 1.2, 1); planta(p, 'mata2', 9.6, -4.8, .8, 1); planta(p, 'bana', 1.2, -5.2, .9); g = np.random.default_rng(6); [planta(p, 'tufo', float(g.uniform(.5, L - .5)), float(g.uniform(-7, -.6)), round(float(g.uniform(.8, 1.4)), 2)) for _ in range(16)]; [planta(p, 'arb', x, -1.4, .6) for x in (5.4, 1.4)]; lado(p, 0, -.15, 14, 1.5, 0x9d988f, 'concreto')
def fundo(c, tel, k='l2', h=1.4): # casa térrea de segunda fila: planta e telhado da aérea, paredes sem referência
    def f(p): L, D = p.L, p.D; H = 2.8; js = [v('c', x, 1, 1.3, 1.1) for x in np.arange(1.2, L - 1.6, 3.2)]; ls = [v('c', x, 1, 1.3, 1.1) for x in (1.6, D - 3)]; caixa(p, (0, L, -D, 0, H), c, dict(a=js, d=ls, e=ls, f=js[:2])); medeira(p, 0, L, -D, 0, H, tel, c, h, .5, k); solido(p, 0, L, -D, 0, -1, H)
    return f
def cinza109(p): # x = 113,8 - s; ao lado da casa de cobogó: telhado cinza baixo da aérea, paredes sem referência
    L, D = p.L, p.D; c = 0xd2cdbf; H = 2.8; caixa(p, (0, L, -D, 0, H), c, dict(a=[v('v', 1.7, .95, 1.2, 1.15, MR_), v('P', 4.1, .02, .9, 2.1, MR_), v('v', 6.6, .95, 1.2, 1.15, MR_)], d=[v('c', x, 1, 1.3, 1.1) for x in (2, 6.5)], e=[v('c', x, 1, 1.3, 1.1) for x in (2, 6.5)], f=[v('b', 4, 1.5, .9, .6)]), suj=1.3); medeira(p, 0, L, -D, 0, H, 'fibrovelho', c, 1.2, .5); solido(p, 0, L, -D, 0, -1, H)
def f_cinza109(p): L = p.L; muro(p, .05, 6.2, .6, 0xa9a59b, 'casca'); grade2(p, .1, 6.2, .63, 1.4, 0x8d8f8c, 'v'); solidos_(p, 0, 6.2, -.14, 0, 1.4); portao2(p, 6.3, 9.6, 1.4, 0x8d8f8c); muro(p, 9.7, L, 1.3, 0xa9a59b, 'casca'); grama(p, .1, 6.2, -1.3, -.15); chao(p, 6.2, 9.7, -1.4, 0, 0xa59f93); canteiro(p, .6, 5.6, -1.0, -.6, 4, 77, 0, ('azaleia', 'vasocapim', 'buxinho'))
def quintal(p): # no lugar do outro bloco de seis pisos: a aérea só mostra quintal com árvores
    L = p.L; grama(p, .3, L - .3, -12.6, -.2); [planta(p, *q) for q in (('ligustro', 3, -4, 1.1, 1), ('mata2', 8.5, -9, .8, 1), ('bana', 12, -3, .8), ('arb', 6, -10.5, .6))]
# ---------- d6, d7, d8 e o gramado da esquina ----------
def volumes6(p): # x = 166,3 - s
    L, D = p.L, p.D; b = 0xe2e0d9; m = 0x75594a; caixa(p, (0, 5.6, -D, -1.2, 3.2), b, dict(a=[v('c', 1.2, .9, 2.2, 1.3, W_), v('A', 4.2, .02, .95, 2.2, W_)], e=[v('c', 3, 1, 1.4, 1.1, W_)], f=[v('c', 2, 1, 1.4, 1.1, W_)])); plat(p, 0, 5.6, -D, -1.2, 3.2, .5, b)
    caixa(p, (5.6, L, -D, 0, 4.4), m, dict(a=[v('c', 1.0, .9, 1.9, 1.4, W_)], d=[v('c', 2, 1, 1.4, 1.1, W_)]), mat='tabuad'); plat(p, 5.6, L, -D, 0, 4.4, .15, m, vig=0, forro=0); p.mat('reboco', b, 5); p.cx(-.1, 5.6, 3.0, 3.2, -1.2, .1, 0, 't'); solido(p, 0, 5.6, -D, -1.2, -1, 3.7); solido(p, 5.6, L, -D, 0, -1, 4.5)
def blocosc(p, x0, x1, n, z=0, c=0xa3a19b, falta=()): # fiadas de bloco de cimento, com a última incompleta
    def b(k): return lambda: (p.mat('concreto', esc(c, (1, .93, 1.05)[k]), float(k)), p.cx(.004, .386, .004, .186, -.14, 0, 0, ''))
    m = int((x1 - x0) / .39); [p.peca(('bcc', (i * 7 + j * 3) % 3, c), x0 + i * .39 + (.195 if j % 2 else 0), .19 * j, z, b((i * 7 + j * 3) % 3)) for j in range(-1, n) for i in range(m - (j % 2)) if not (j == n - 1 and i in falta)]; solidos_(p, x0, x1, z - .14, z, .19 * n)
def f_volumes6(p): # x = 166,8 - s: três fiadas de bloco, inacabado, e o arbusto roxo
    L = p.L; blocosc(p, .1, 4.4, 3, falta=(2, 3, 7)); blocosc(p, 7.2, L - .1, 3, falta=(4,)); chao(p, .1, L, -2.2, -.15, 0xa99f8e); chao(p, 4.5, 7.1, -2.2, 0, 0xb0aaa0, y=.08); planta(p, 'extremosa', 2.4, -1.2, .8, 1); planta(p, 'azaleia', 8.4, -1.2, 1.1); [planta(p, 'tufo', x, -.8, .7) for x in (1.2, 3.8, 9.2)]
def brinca7(p): # x = 176,8 - s: telheiro de madeira, casinha rosa e cama elástica
    L = p.L; blocosc(p, .1, L - .1, 3); grade2(p, .1, L - .1, .6, 1.7, 0x858a86, 't'); solidos_(p, .1, L - .1, -.12, 0, 1.7); grama(p, .1, L, -13, -.2); telheiro(p, .6, 6.2, -9, -4.4, 2.6, 0x9a9891, 0x7a5f48); chao(p, .6, 6.2, -9, -4.4, 0xb5a78f, y=.09)
    def cas(): p.mat('madeira', 0xd99aa8); p.cx(0, 1.7, 0, 1.45, -1.5, 0, 0, 'b'); p.mat('liso', W_); p.cx(.6, 1.1, .02, 1.1, 0, .03, 0, 't'); [p.cx(a, a + .35, .6, .95, 0, .03, 0, 't') for a in (.12, 1.22)]; duas_aguas(p, 0, 1.7, -1.5, 0, 1.45, .6, .15, 0xc77a8a, 'fibro', 0xd99aa8, 1, W_)
    p.peca(('casrosa',), 1.2, .1, -5.4, cas); solido(p, 1.2, 2.9, -6.9, -5.4, -1, 1.9)
    def cama(): p.mat('borracha', 0x22252a); p.tubo([(0, .72, 0), (0, .75, 0)], 1.15, 16, 0, 1); p.mat('liso', 0x3f6fae); A = np.linspace(0, 2 * math.pi, 17); p.fita(np.array([[(1.2 * math.cos(a), .76, -1.2 * math.sin(a)), (1.5 * math.cos(a), .74, -1.5 * math.sin(a)), (1.5 * math.cos(a), .64, -1.5 * math.sin(a))] for a in A]), A, [0, .3, .4], inv=1, lisoj=0); p.mat('zinco', 0xa9adad); [p.tubo([(1.4 * math.cos(a), -.2, 1.4 * math.sin(a)), (1.4 * math.cos(a), 2.2, 1.4 * math.sin(a))], .022, 4) for a in np.arange(6) * math.pi / 3]; [p.tubo([(1.4 * math.cos(a), y, 1.4 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 13)], .012, 3) for y in (1.5, 2.2)]
    p.peca(('cama',), 7.6, .05, -6.6, cama); solido(p, 6.5, 8.7, -7.7, -5.5, -1, .75); p.mat('liso', 0xd9a92c); p.tubo([(4.2, .1, -6.4), (4.2, 1.0, -7.2)], .03, 4); p.mat('liso', 0xc94a3e); p.quad((3.95, .12, -5.6), (4.45, .12, -5.6), (4.45, 1.05, -7.1), (3.95, 1.05, -7.1)); planta(p, 'ligustro', L - .9, -11, 1.1, 1)
def obra8(p): # x = 195,2 - s: dois pisos de tijolo à vista sobre arrimo de concreto
    L, D = p.L, p.D; t = 0xa07a66; k = 0xa9a59b; H1, H2 = 2.9, 5.8; O = lambda x, y, w, h: v('O', x, y, w, h); caixote(p, k, 'concreto', -.05, L + .05, p.low, .1, -D - .05, .06)
    caixa(p, (0, L, -D, 0, H2), t, dict(a=[O(1.4, .1, 3.2, 2.4), O(6.4, 1.1, 1.6, 1.2), O(9.6, .1, .95, 2.2), O(12.6, 1.1, 1.8, 1.2)] + [O(x, H1 + 1.1, w, 1.2) for x, w in ((1.8, 1.8), (6.4, 1.6), (12.6, 1.8))] + [O(9.4, H1 + .1, 1.6, 2.2)], d=[O(2, 1.1, 1.4, 1.2), O(5, H1 + 1.1, 1.4, 1.2)], e=[O(3, 1.1, 1.4, 1.2), O(3, H1 + 1.1, 1.4, 1.2)], f=[O(3, 1.1, 1.6, 1.2), O(10, H1 + 1.1, 1.6, 1.2)]), mat='tijolo', y0=.1)
    p.mat('concreto', k); [p.cx(-.12, L + .12, y - .2, y, -D - .12, .1, 0, '') for y in (H1, H2)]; [p.cx(x - .1, x + .1, .1, H2 - .2, -.02, .035, 0, 'tbc') for x in (.1, 5.5, 8.9, 11.8, L - .1)]; [p.cx(x - .1, x + .1, H2, H2 + .5, -.25, -.05, 0, 'b') for x in (.1, 5.5, 11.8, L - .1)]; p.mat('zinco', 0x7d5a48); [p.tubo([(x + d, H2 + .4, -.15), (x + d, H2 + 1.1, -.15)], .012, 3) for x in (.1, 5.5, 11.8, L - .1) for d in (-.06, .06)]; solido(p, 0, L, -D, 0, -1, H2)
def f_obra8(p):
    L = p.L; chao(p, 0, L, -1.1, -.05, 0xa8977d); blocosc(p, 14.2, 16.2, 4, -.4); p.mat('concreto', 0xb99f78); [p.tubo([(x, -.1, z), (x, h, z)], [r, .1], 9) for x, z, r, h in ((12.6, -.6, .55, .45),)]; [planta(p, 'tufo', x, -.4, .7) for x in (.8, 4.6, 11)]
def grama6(p): # esquina da Joinville: gramado (aérea; a ficha não mostra)
    L = p.L; blocosc(p, .1, L - .1, 2); grama(p, 0, L, -14, -.15); [planta(p, *q) for q in (('mata2', 2.2, -10, .8, 1), ('ligustro', 7, -11.5, 1.1, 1), ('arb', 5, -4, .5))]; g = np.random.default_rng(12); [planta(p, 'tufo', float(g.uniform(.5, L - .5)), float(g.uniform(-13, -.6)), .7) for _ in range(12)]
# ---------- lugar de cada coisa ----------
frente('e1', 'e', 18.4, 33.6, 16, f_bege1); casa('e1 bege', 'e', 19.6, 32.2, 3, 9.4, bege1)
frente('e2', 'e', 33.7, 46.1, 16, f_clara2); casa('e2 clara', 'e', 34.8, 44.8, 3.2, 8.5, clara2)
frente('e3', 'e', 46.2, 59.95, 15, f_branca3); casa('e3 branca', 'e', 48.9, 59.6, 2.7, 8.6, branca3)
frente('e4', 'e', 74.4, 92.9, 15, f_rosa4); casa('e4 rosa', 'e', 75.2, 92.6, 3, 8.6, rosa4); frente('e4 patio', 'e', 93, 103.2, 21, patio4)
casa('e5 ondas', 'e', 118.4, 130.6, 1.7, 32, ondas); frente('e5', 'e', 117.8, 131.2, 2, f_ondas)
frente('e6', 'e', 157.9, 176.9, 15, f_moderna6); casa('e6 moderna', 'e', 158.6, 169.6, 2.8, 10.4, moderna6); casa('e6 piscina', 'e', 170.2, 176.6, 0, 7, piscina6)
frente('d1', 'd', 18, 34, 15, f_palidas); casa('d1 palida', 'd', 24.9, 33.5, 15, 13.6, palida1); casa('d1 menor', 'd', 18.4, 22.6, 7, 7, palida1b)
frente('d2', 'd', 34.1, 45.9, 15, f_creme2); casa('d2 creme', 'd', 35.8, 45.2, 7.8, 7, creme2)
casa('fundo 2815', 'd', 27.7, 36.2, 30.2, 11, fundo(0xd9cdb8, 'nova', 'f2')); casa('fundo 2816', 'd', 22.4, 27.4, 38.4, 6.4, fundo(0xd2d0c8, 'velha', 'l2', 1.2)); casa('fundo 2783', 'd', 96.4, 104.8, 18.6, 10.6, fundo(0xd6c7ad, 'nova'))
casa('fundo 2820', 'd', 25.2, 33.2, 61.2, 8.6, fundo(0xd8ccb6, 'nova')); OBRAS.append(B.poe('fundo quintal', 'd', 23.5, 38, 45.4, 13, quintal, cola=1))
frente('d3', 'd', 46, 60.4, 10.5, f_azul); casa('d3 azul', 'd', 48.8, 59.7, 1.0, 9, azul, .08)
frente('d4', 'd', 74.8, 94.6, 15, f_creme4); casa('d4 creme', 'd', 75.2, 93.4, 3.1, 7.4, creme4, .5); frente('d4 pasto', 'd', 94.7, 104.2, 17.5, pasto)
frente('d109', 'd', 104.3, 114.5, 2.5, f_cinza109); casa('d109', 'd', 104.8, 113.8, 1.5, 11, cinza109)
frente('d5', 'd', 114.6, 131.3, 13.4, f_agua5); casa('d5 agua', 'd', 115.8, 130.3, 2.5, 9.4, agua5)
frente('d esquina', 'd', 146.6, 156, 14.5, grama6); frente('d6', 'd', 156.1, 166.8, 2.4, f_volumes6); casa('d6 volumes', 'd', 156.8, 166.3, 2.2, 9.2, volumes6)
frente('d7', 'd', 166.9, 176.8, 13.5, brinca7); frente('d8', 'd', 177, 195.4, 1.3, f_obra8); casa('d8 obra', 'd', 177.4, 195, 1.3, 8.4, obra8)
