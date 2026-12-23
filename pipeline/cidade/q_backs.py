# Rua Bárbara Backs, da 12 de Junho até a Munster (s 0 a 285), pela ficha barbara_backs.json (junho de 2025) e pela aérea. Casas pelo gerador de bairro;
# terreno alto, touceira de cana, muros de fundos e o cemitério inteiro à mão. A esquina com a 12 de Junho (e1 e d1) está em q_germano.py.
from bairro import *
F_ = json.load(open(FICHAS + 'barbara_backs.json')); EX = F_['eixo']; S_ = dict(e3=(50, 61), e4=(61, 73.5), e5=(73.5, 87), e6=(87, 103), e7=(103, 117), e8=(117, 123.6), e9=(123.6, 138), e10=(190.6, 205)); LT = [l | dict(s=S_.get(l['id'], l['s'])) for l in F_['lotes'] if l['id'] not in ('e1', 'e11', 'e12', 'e13', 'd1', 'd7')]; BC, PT_ = 0xe4e4e0, 0x26282a; MARR = 0x6b4a36
B1 = Bairro(__name__, eixo=EX, lotes=LT, semente=4, lim=(34.6, 138), lados='e', forca={
    'e2': dict(barra=0, tipo='alvenaria', volume='gar', telhado='f2', tel='velha', cor=0xe6e3dc, jan='f', jc=BC, muro='gradil', mc=0xdedbd2, mbase=1., gh=.7, gc=BC, garagem='porta', gcor=BC, portao='r', pc=BC, x=['antena'], jardim='limpo'),
    'e3': dict(barra=0, volume='alp', telhado='f2', tel='escura', cor=0xe6e2dc, jan='q', jc=0x3a3230, pcor=MARR, muro='gradil', mc=0xa3a6a8, mbase=1., gh=.8, gc=BC, portao='v', pc=BC, garagem='nao'),
    'e4': dict(barra=0, tipo='alvenaria', volume='L', telhado='f2', tel='escura', cor=0xe4e2dd, jc=MARR, pcor=MARR, muro='gradil', mc=0x74777a, mbase=1.2, gh=.7, gc=BC, portao='h', pc=BC, garagem='nao', jardim='arbustos', plantas=[('touceira', 1)], recuo=9, prof=11),
    'e5': dict(barra=0, tipo='moderna', volume='gar', telhado='l2', tel='velha', cor=0xe6e4de, cor2=0x7b6450, jc=0x2c2e30, pcor=0x2c2e30, muro='gradil', mc=0xa89d8c, mbase=1.4, gh=.5, grade='l', gc=PT_, portao='x', pc=0x55585a, garagem='porta', gcor=0x6d6f70),
    'e6': dict(barra=0, fl=2, volume='sobgar', telhado='l2', tel='nova', cor=0xe6e4de, sacada='grade', muro='pedra', mbase=1.1, gh=.5, gc=0x6b4a36, entrada='bloquete', garagem='porta', plantas=[('jeriva', 2)], portao='h', pc=MARR),
    'e7': dict(tipo='madeira', volume='T', telhado='f2', tel='velha', cor=0x7a4a37, jan='v', jc=0x5f3a2a, muro='bloco', mh=1., portao='m', pc=0xb59a78, entrada='cimento', garagem='nao', recuo=8, prof=9),
    'e8': dict(tipo='vazio', muro='nenhum', plantas=[]), 7237: None, 7234: None, 7265: None, 7266: None,
    'e9': dict(tipo='alvenaria', volume='L', telhado='l2', tel='escura', cor=0xd3a451, jan='v', jc=MARR, pcor=MARR, muro='gradil', mc=0x9a958c, mbase=.9, gh=.7, gc=BC, garagem='nao', portao='v', pc=BC, plantas=[('touceira', 4)], recuo=4, prof=8.6, lateral='nada')})
B2 = Bairro(__name__, eixo=EX, lotes=LT, semente=4, lim=(23, 137.5), lados='d', forca={
    'd2': dict(tipo='alvenaria', fl=1, volume='reto', telhado='4a', tel='cinza', cor=0xe6e4de, jan='q', jc=BC, muro='gradil', mc=0xe0ded6, mbase=.4, gh=1., gc=BC, portao='v', pc=BC), 7147: None,
    'd3': dict(tipo='vazio', muro='nenhum'),
    'd4': dict(tipo='madeira', volume='alp', telhado='l2', tel='velha', cor=0xdcc7a3, jan='q', jc=BC, pcor=BC, muro='nenhum', portao='nenhum', garagem='lado', x=['antena'], fundo=['horta']),
    'd5': dict(tipo='vazio', muro='nenhum'),
    'd6': dict(tipo='alvenaria', volume='gar', telhado='4a', tel='bege', cor=0xcfd8cb, cor2=0xa4a6a6, jan='c', jc=BC, muro='tela', gc=BC, mc=0xe2e0d8, garagem='porta', gcor=0xd9d7d0, prof=14.5, jardim='canteiro', plantas=[('ligustro', 1)], portao='x', pc=BC)})
B3 = Bairro(__name__, eixo=EX, semente=6, lim=(168, 177.5), lados='e', lotes=[dict(id='e90', s=[168, 177.5], andares=1, volume='casa', telhado='duas aguas', parede='claro', recuo=2.5, muro='muro de blocos')], forca={7265: None, 7266: None, 'e90': dict(tipo='alvenaria', volume='reto', telhado='l2', tel='escura', cor=0xd9d4c8, muro='bloco', mh=1.6, recuo=2.5, prof=8, garagem='nao', portao='c')})
B4 = Bairro(__name__, eixo=EX, semente=5, lim=(181.6, 205), lados='e', vagos=1, lotes=[
    dict(id='e0', s=[181.6, 190.6], andares=1, volume='casa', telhado='duas aguas', parede='bege', recuo=3, muro=None),
    *[l for l in LT if l['id'] == 'e10']], forca={
    'e0': dict(tipo='madeira', volume='reto', telhado='l2', tel='fibrovelho', cor=0xb8ad9a, muro='tela', recuo=2, prof=7, garagem='nao'),
    'e10': dict(volume='alp', telhado='l2', tel='escura', cor=0xe2ded4, muro='bloco', mh=1.2, mc=0xdedad0, recuo=2.2, prof=6.6, garagem='nao', portao='v', pc=BC, jardim='sebinho', fundo=['varal'])})
B5 = Bairro(__name__, eixo=EX, semente=8, lim=(254, 277), lados='e', vagos=0, forca={
    7340: dict(tipo='alvenaria', fl=1, volume='reto', telhado='l2', tel='velha', cor=0xe6e4de, muro='liso', mc=0x6d6c62, mh=1.7, portao='c', pc=0x6e7274, garagem='nao', plantas=[('ligustro', 2)])})
TIRA, OBRAS = [], []
for b_ in (B1, B2, B3, B4, B5): t_, o_ = b_.faz(); TIRA += [t for t in t_ if t not in TIRA]; OBRAS += o_
# ---------- lotes à mão ----------
def murobloco(p): # e1: fim do muro de blocos sobre fiada de pedra, do ponto em que a quadra germano parou
    p.mat('pedra', 0x8d8478); muro(p, 0, p.L, .45, 0x8d8478, 'pedra', capa=None, sol=0, z=.02); muro(p, 0, p.L, 1.7, 0xa9adb0, 'tijolo', capa=None)
def barranco(p): # e8: terreno alto com barranco de terra de 1,3 m
    L, D = p.L, p.D; n = max(3, round(L / 1.6)); r = np.random.default_rng(3); X = np.linspace(0, L, n + 1); dz = r.uniform(-.18, .18, n + 1); dy = r.uniform(-.12, .1, n + 1)
    p.mat('concreto', 0x7d654f); A = np.array([[(x, -.2, -.12), (x, .55 + b, -.45 + a), (x, 1.2 + b, -.85 + a)] for x, a, b in zip(X, dz, dy)]); p.fita(A, X, [0, .8, 1.6], lisoi=1, lisoj=1)
    p.mat('grama', 0x8b9a5e); A = np.array([[(x, 1.2 + b, -.85 + a), (x, 1.34, -2.2), (x, 1.3, -D)] for x, a, b in zip(X, dz, dy)]); p.fita(A, X, [0, 1.4, D], lisoi=1, lisoj=1)
    p.mat('concreto', 0x755f4b); [p.quad(*(q if s else q[::-1])) for s, x in ((0, .0), (1, L)) for q in ([(x, -.3, -.3), (x, -.3, -D), (x, 1.3, -D), (x, 1.2, -.9)],)]; p.quad((L, -.3, -D), (0, -.3, -D), (0, 1.3, -D), (L, 1.3, -D)); solido(p, 0, L, -D, -.5, -1, 1.28); arvoresalto(p)
def arvoresalto(p): [planta(p, *q) for q in (('jeriva', 1.6, -3.2, 1.05), ('ligustro', 4.6, -4.5, 1.1), ('rua', 2.6, -8, 1.))]
def cana(p, v): # touça de cana (de q_auling.py)
    def f():
        q = np.random.default_rng(70 + v)
        for t in range(5):
            bx, bz, H = float(q.uniform(-.5, .5)), float(q.uniform(-.5, .5)), float(q.uniform(1.5, 2.2)); p.mat('liso', 0x8f8d55); dx = float(q.uniform(-.25, .25)); p.tubo([(bx, -.1, bz), (bx + dx, H, bz)], .022, 3)
            for k in range(4):
                a = k * 2.4 + t * 1.3; y = H * (.12 + .22 * k); l = float(q.uniform(.7, 1.1)); c, s = math.cos(a), math.sin(a); x = bx + dx * y / H; C = [(x, y, bz), (x + c * l * .5, y + .5, bz + s * l * .5), (x + c * l, y + .22, bz + s * l)]; W_ = [.018, .034, .004]; Q = np.array([[(X - s * w, Y, Z + c * w), (X + s * w, Y, Z - c * w)] for (X, Y, Z), w in zip(C, W_)]).reshape(-1, 3); T_ = [(0, 1, 3), (0, 3, 2), (2, 3, 5), (2, 5, 4)]
                p.mat('grama', (0xc9dc96, 0xb0c67e, 0xdcd896)[(k + t) % 3]); N_ = [nz([c * .25, 1, s * .25])] * 6; U_ = [(0, 0), (.06, 0), (0, .5), (.06, .5), (0, 1), (.06, 1)]; p._p(Q, N_, U_, T_); p._p(Q + np.array(N_[0]) * .018, N_, U_, [(a_, c_, b_) for a_, b_, c_ in T_])
    return f
def canavial(p): # d3: touceira de 2,5 m colada na calçada; do meio para trás, mato mais ralo
    r = np.random.default_rng(12); i = 0
    for z, passo in ((-1., 1.3), (-2.3, 2.4)):
        for x in np.arange(.9, p.L - .8, passo): p.peca(('cana', i % 4), float(x + r.uniform(-.2, .2)), 0, z + float(r.uniform(-.25, .25)), cana(p, i % 4), mv(0, 0, 0, (i % 4) * math.pi / 2)); i += 1
    [planta(p, 'tufo', float(x), -.45, 1.1) for x in np.arange(1.2, p.L - 1, 2.6)]; [planta(p, 'touceira', float(r.uniform(2, p.L - 2)), float(r.uniform(-16, -8)), 1.3) for _ in range(7)]
def fundos11(p): muro(p, 0, p.L, 2.6, 0xa79d8c, 'tijolo', capa=None) # e11
def fundos12(p): # e12: parede cega de 3,3 m, as fiadas de cima em tijolo laranja; telhado de uma água caindo para o quintal
    L = p.L; muro(p, 0, L, 2.6, 0x9d9a92, 'tijolo', capa=None, sol=0); 
    with p.em(mv(0, 2.6, 0)): muro(p, 0, L, .7, 0xb5714f, 'tijolo', capa=None, y0=0, sol=0)
    p.mat('tijolo', 0x9d9a92); [p.quad(*q) for q in ([(0, -.4, -3.4), (0, -.4, 0), (0, 3.3, 0), (0, 2.5, -3.4)], [(L, -.4, 0), (L, -.4, -3.4), (L, 2.5, -3.4), (L, 3.3, 0)], [(L, -.4, -3.4), (0, -.4, -3.4), (0, 2.5, -3.4), (L, 2.5, -3.4)])]
    telha(p, (L + .2, 2.42, -3.8), (-.2, 2.42, -3.8), (-.2, 3.32, -.1), (L + .2, 3.32, -.1), 0x8d8a84, 'fibro'); solidos(p, L, -3.4, 0, 3.2)
OBRAS += [B1.poe('muro de blocos', 'e', 28.4, 34.5, .05, 1, murobloco), B1.poe('barranco', 'e', 117.2, 123.4, .1, 11, barranco), B2.poe('canavial', 'd', 41, 69.5, .15, 18, canavial), B4.poe('muro de fundos', 'e', 216.8, 234, .15, 1, fundos11), B4.poe('parede de fundos', 'e', 234, 250, .15, 5, fundos12)]
def ladoe9(p): muro(p, 0, p.L, .9, 0x9a958c, 'pedra', capa=0xa9a59b); grade2(p, 0, p.L, .96, 1.6, BC, 'v'); solidos(p, p.L, -.14, 0, 1.6)
OBRAS.append(dict(nome='lado da e9', a=[395.95, 33.7], b=[400.75, 19.45], L=math.dist((395.95, 33.7), (400.75, 19.45)), D=1, cola=1, fn=ladoe9))
# ---------- cemitério: x = 0 na esquina da Munster (leste), z = 0 no muro da rua, negativo para o fundo ----------
O_ = np.array([409.7, 10.3]); d_ = nz(np.array([505.7, 28.3]) - O_); s_ = np.array([-d_[1], d_[0]]); NE = O_ + d_ * 100 + s_ * 6.85
pt = lambda x, z: [round(float(v), 3) for v in NE - d_ * x - s_ * z]
def cem(nome, x0, x1, z, D, fn): OBRAS.append(dict(nome=nome, a=pt(x0, z), b=pt(x1, z), L=float(x1 - x0), D=D, fn=fn, cola=1))
def reto(nome, a, b, D, fn): OBRAS.append(dict(nome=nome, a=pt(*a), b=pt(*b), L=math.dist(a, b), D=D, fn=fn, cola=1)) # muro por dois pontos; frente = lado direito de quem vai de a para b visto de cima
TIRA += [mundo().b[i][3] for i in (7234, 7262, 7265, 7266, 7268, 7272, 7273, 7274, 7278, 7279, 7296, 7297, 7299, 7301, 7302, 7303, 7304, 7305, 7306, 7307, 7308)]
CAI = 0xd6d2c6; AZU = 0xe2e2dc; CONC = 0xa39e93
def pedra(p, w, v, h=1.3): # pano de pedra bruta: três fiadas tortas de pedra grande
    def f():
        r = np.random.default_rng(40 + v); p.mat('concreto', 0x6b665e); p.quad((0, -.4, .0), (w, -.4, .0), (w, h, .0), (0, h, .0)); Y = [-.4, .22, .74, h]; g = np.array([[(w * i / 4 + (r.uniform(-.2, .2) if 0 < i < 4 else 0), Y[j] + (r.uniform(-.15, .15) if 0 < j < 3 else 0)) for j in range(4)] for i in range(5)])
        for a in range(4):
            for b in range(3): q = np.array([g[a, b], g[a + 1, b], g[a + 1, b + 1], g[a, b + 1]]); m = q.mean(0); q = m + (q - m) * .95; i = m + (q - m) * float(r.uniform(.68, .84)); d = float(r.uniform(.04, .1)); p.mat('pedra' if r.random() < .5 else 'granito', (0x85827b, 0x98948a, 0x706d67, 0x8c8478, 0xa19c92)[int(r.integers(5))], float(r.integers(0, 60))); p.quad(*[(*t, d) for t in i]); [p.quad((*q[k], .0), (*q[(k + 1) % 4], .0), (*i[(k + 1) % 4], d), (*i[k], d)) for k in range(4)]
    return f
def arrimo(p, a, b, ped=1): # arrimo de pedra bruta com parede caiada em cima: 2,5 m
    muro(p, a, b, 2.5, CAI, capa=0x9b968b)
    if not ped: return
    n, w, k = cabe(b - a, 2.6); [p.peca(('pdr', i * 5 % 3), a + i * w, 0, .005, pedra(p, 2.6, i * 5 % 3), esp(k)) for i in range(n)]
    p.mat('concreto', 0x8b867b); X = cortes(p, b - a); p.fita(np.array([[(a + x, 1.27, .1), (a + x, 1.34, .1), (a + x, 1.38, 0)] for x in X]), X, [0, .06, .12], lisoj=0)
def pilar(p, x): p.peca(('pilc',), x, 0, 0, lambda: (p.mat('reboco', AZU, 5), p.cx(-.22, .22, -.5, 2.75, -.36, .1, 0, 'b'), p.mat('concreto', 0x9b968b), p.cx(-.28, .28, 2.75, 2.85, -.42, .16, 0, 'b')))
def muronorte(x0, x1, gates):
    def f(p):
        a = 0
        for g, h in [*gates, (x1 - x0, None)]:
            g = g - (x0 if h else 0); g - a > .3 and arrimo(p, a, g)
            if h: h -= x0; pilar(p, g + .1); pilar(p, h - .1); portao2(p, g + .32, h - .32, 2.2, BC, 'v', -.12, 2, 1); piso(p, g, h, -2, .1, 'concreto', CONC, .16); a = h
    return f
cem('muro do cemitério leste', 0, 45, 0, 3, muronorte(0, 45, [(37.1, 41.1)])); cem('muro do cemitério oeste', 45, 93.6, 0, 3, muronorte(45, 93.6, [(67.1, 70.1)]))
so = lambda **k: (lambda p: arrimo(p, 0, p.L, **k))
reto('muro da subida', (93.6, 0), (94.4, -33.6), 1, so()); reto('muro do fim da rua', (94.4, -33.6), (105.2, -33.6), 1, so()); reto('muro oeste', (105.2, -33.6), (105.6, -79.8), 1, so(ped=0))
reto('muro sul a', (105.6, -79.8), (52, -79.8), 1, so(ped=0)); reto('muro sul b', (52, -79.8), (0, -79.8), 1, so(ped=0)); reto('muro da Munster a', (0, -79.8), (0, -40), 1, so()); reto('muro da Munster b', (0, -40), (0, 0), 1, so())
# túmulos: peças de medida fixa, cabeceira no fundo (z negativo), pé em z = 0
GR = (0x35373a, 0x7f7a75, 0x6b4a42, 0xa8a49c)
def cruz(p, x, y, z, h, c, e=.05, mt='liso'): p.mat(mt, c); p.cx(x - e, x + e, y, y + h, z - e * .8, z + e * .8, 0, 'b'); p.cx(x - h * .3, x + h * .3, y + h * .62, y + h * .62 + 2 * e, z - e * .8, z + e * .8, 0, '')
def baixo(p, c): # granito: base, tampa e lápide
    def f(): p.mat('concreto', CONC); p.cx(-.55, .55, -.2, .14, -2.2, 0, 0, 'b'); p.mat('granito', c); p.cx(-.46, .46, .14, .42, -2.1, -.1, 0, 'b'); p.cx(-.5, .5, .42, .48, -2.14, -.06, 0, ''); p.cx(-.42, .42, .48, 1.12, -2.1, -1.98, 0, 'b'); p.mat('liso', 0xd8d4c8); p.quad((-.16, .72, -1.97), (.1, .72, -1.97), (.1, .96, -1.97), (-.16, .96, -1.97)); cruz(p, .28, .62, -1.955, .36, 0xb79a58, .018)
    return f
def azulejo(p, c): # caixão alto de azulejo com cabeceira em degrau e cruz
    def f(): p.mat('ladrilho', c); p.cx(-.58, .58, -.2, .8, -2.3, 0, 0, 'b'); p.cx(-.58, .58, .8, 1.3, -2.3, -1.85, 0, 'b'); p.mat('concreto', 0xb5b0a4); p.cx(-.63, .63, .8, .86, -1.85, .05, 0, ''); p.cx(-.63, .63, 1.3, 1.35, -2.33, -1.8, 0, ''); cruz(p, 0, 1.35, -2.07, .75, 0x8b8880 if c != AZU else 0x5a5d60)
    return f
def jazigo(p, c, h, t): # capelinha de azulejo com telhadinho de duas águas ou laje, porta de vidro escuro
    def f():
        p.mat('ladrilho', c); w = .78; p.cx(-w, w, -.2, h, -2.4, 0, 0, 'bc'); p.mat('borracha', 0x2b2f33); p.quad((-.36, .15, .012), (.36, .15, .012), (.36, h - .35, .012), (-.36, h - .35, .012)); p.mat('alu', 0xb9bbb9); [p.cx(*q, .012, .04, 0, 't') for q in ((-.4, -.35, .12, h - .32), (.35, .4, .12, h - .32), (-.02, .02, .12, h - .32), (-.4, .4, h - .34, h - .29))]
        if t:
            k = .5; p.mat('ladrilho', c); [p._p([(-w, h, z), (w, h, z), (0, h + k, z)], [(0, 0, s)] * 3, [(0, 0), (1.5, 0), (.75, .5)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for z, s in ((0, 1), (-2.4, -1))]
            for s in (-1, 1):
                a, b, e, g = (s * (w + .14), h - .09, .16), (s * (w + .14), h - .09, -2.52), (0, h + k + .02, -2.52), (0, h + k + .02, .16); q = [a, b, e, g] if s > 0 else [b, a, g, e]; p.mat('fibro', 0x9c8a7c if t == 1 else 0xc9c6bd); p.quad(*[(x, y + .05, z) for x, y, z in q]); p.quad(*[(x, y, z) for x, y, z in q[::-1]]); u, v = (a, g) if s > 0 else (g, a); p.quad(u, v, (v[0], v[1] + .05, v[2]), (u[0], u[1] + .05, u[2])); p.quad(*([b, a, (a[0], a[1] + .05, a[2]), (b[0], b[1] + .05, b[2])][::-1] if s > 0 else [b, a, (a[0], a[1] + .05, a[2]), (b[0], b[1] + .05, b[2])]))
            cruz(p, 0, h + k + .04, -.1, .62, 0x8f8c84)
        else: p.mat('concreto', 0xbab6aa); p.cx(-w - .1, w + .1, h, h + .12, -2.5, .12, 0, ''); cruz(p, 0, h + .12, -.3, .8, 0x8f8c84)
    return f
def preto(p): # jazigo grande de granito preto (s 205 a 209)
    p.mat('granito', 0x222427); p.cx(-1.7, 1.7, -.2, .5, -3, 0, 0, 'b'); p.cx(-1.45, 1.45, .5, 2.9, -2.9, -.5, 0, 'b'); p.cx(-1.7, 1.7, 2.9, 3.08, -3, -.2, 0, ''); [p.cx(x - .12, x + .12, .5, 2.9, -.45, -.22, 0, 'bc') for x in (-1.4, 1.4)]; p.mat('zinco', 0xb9bbbd); [p.cx(x - .4, x + .4, 1.0, 1.55, -.5, -.485, 0, 't') for x in (-.62, .62)]; cruz(p, 0, 3.08, -.9, .9, 0xb9bbbd, .045, 'zinco')
TIPOS_T = [(5, 1.25, lambda p, r: ('g', GR[int(r.integers(4))])), (5, 1.4, lambda p, r: ('a', (AZU, 0xd9d3c2, 0xb8c6cc, 0xd8d8d6)[int(r.integers(4))])), (2, 1.9, lambda p, r: ('j', (AZU, 0xd6d2c4)[int(r.integers(2))], (1.9, 2.2)[int(r.integers(2))], int(r.integers(3))))]
def feito(p, k): return dict(g=baixo, a=azulejo, j=jazigo)[k[0]](p, *k[1:])
PROC = [] # os túmulos soltos que o jogo já sorteia (landmarks.js): em volta deles não ponho nada
def _proc():
    M = 0xffffffff; i32 = lambda v: (v & M) - (1 << 32) if v & 0x80000000 else v & M; im = lambda a, b: i32((a & M) * (b & M)); s = [i32(4 + 0x6D2B79F5)]
    def r(): s[0] = i32(s[0] + 0x6D2B79F5); S = s[0]; t = im(S ^ ((S & M) >> 15), 1 | S); t = i32(t + im(t ^ ((t & M) >> 7), 61 | t)) ^ t; return ((t ^ ((t & M) >> 14)) & M) / 4294967296
    q = next(k[2] for k in mundo().w['parks'] if k[1] == 'cemetery'); R_ = lambda v: math.floor(v + .5)
    for _ in range(160): i, j = int(r() * len(q) / 2) * 2, int(r() * len(q) / 2) * 2; t = .1 + r() * .8; x, z = R_((q[i] + (q[j] - q[i]) * t) / 2.4) * 2.4, R_((q[i + 1] + (q[j + 1] - q[i + 1]) * t) / 3.2) * 3.2; v = np.array([x, z]) - NE; mundo().surf(x, z) or PROC.append((float(-v @ d_), float(-v @ s_)))
_proc()
def quadra(x0, x1, z0, fiadas, sd, alto=0, vira=1, pas=3.45): # fiadas de túmulos lado a lado; fileira da frente mais alta; deixa vago o lugar dos que o jogo já tem
    def f(p):
        r = np.random.default_rng(sd); piso(p, 0, p.L, -fiadas * pas - .6, .6, 'concreto', 0x9d968a, .07, passo=6)
        for i in range(fiadas):
            z = -i * pas; x = .1; ini = None; fim = 0; W = np.array([t[0] for t in TIPOS_T], float); W = W * [.3, 1.2, 6] if alto and i == 0 else W
            while x < p.L - .7:
                c, w, k = TIPOS_T[int(r.choice(3, p=W / W.sum()))]; k = k(p, r); k = ('j', (AZU, 0xd6d2c4, 0xb9c4c6)[int(r.integers(3))], (2.2, 2.5, 2.9)[int(r.integers(3))], int(r.integers(0, 3))) if alto and i == 0 and k[0] == 'j' else k
                if x + w > p.L: break
                cx, cz = x0 + x + w / 2, z0 + z - 1.15; ocup = any(abs(a - cx) < w / 2 + .72 and abs(b - cz) < 2.3 for a, b in PROC) or r.random() < .05
                if ocup: ini is not None and solido(p, ini, fim, z - 2.3, z, -1, 1.); ini = None; x += .5; continue
                p.peca(k, x + w / 2, 0, z, feito(p, k)); ini = x if ini is None else ini; x += w; fim = x
                if r.random() < .05 and k[0] == 'g': planta(p, 'vasoflor', x - w / 2, z - .3, .5)
                if fim - ini > 7: solido(p, ini, fim, z - 2.3, z, -1, 1.); ini = None; x += .7 if r.random() < .5 else 0
            ini is not None and solido(p, ini, fim, z - 2.3, z, -1, 1.)
    return cem(f'túmulos {round(x0)} {round(-z0)}', x0, x1, z0, fiadas * pas, f)
# metade velha (oeste): três quarteirões de fiadas; a alameda sai do portão de s 210
for i, (a, b) in enumerate(((44.2, 55), (56, 66.3), (74.8, 92.6))): quadra(a, b, -1.4, 5, 20 + i, 1); quadra(a, b, -19.8, 4 if a > 70 else 5, 30 + i); quadra(a, b, -38., 5 if a < 70 else 4, 40 + i)
quadra(70.8, 74.2, -5.2, 4, 51); quadra(71, 74.2, -19.8, 5, 52); quadra(71, 74.2, -38, 5, 53)
# metade nova: fiadas duplas entre a alameda e as gavetas
for i, z in enumerate((-2.2, -20., -38.)): quadra(21.4, 35.6, z, 5, 60 + i, i == 0)
def alamedas(p): [piso(p, a, b, z, y, 'concreto', 0xb0aa9d, .11, passo=6) for a, b, z, y in ((37, 42.6, -58, 0), (67.2, 70.1, -58, -.2))]; [planta(p, 'tuia', x, z, .8) for x in (36.7, 43.2) for z in (-14, -24, -34, -44)]
cem('alamedas', 0, 95, 0, 58, alamedas)
def capela(p): # capela pequena branca e cinza com cruz alta (s 236)
    W, D, H = p.L, 5.2, 3.3; p.mat('reboco', 0xe6e4de, 3); p.quad((0, -.3, 0), (W, -.3, 0), (W, H, 0), (0, H, 0)); p._p([(0, H, 0), (W, H, 0), (W / 2, H + 1.3, 0)], [(0, 0, 1)] * 3, [(0, 0), (W, 0), (W / 2, 1.3)], [(0, 1, 2)]); p.quad((W, -.3, 0), (W, -.3, -D), (W, H, -D), (W, H, 0)); p.quad((0, -.3, -D), (0, -.3, 0), (0, H, 0), (0, H, -D)); p.quad((W, -.3, -D), (0, -.3, -D), (0, H, -D), (W, H, -D)); p._p([(0, H, -D), (W, H, -D), (W / 2, H + 1.3, -D)], [(0, 0, -1)] * 3, [(0, 0), (W, 0), (W / 2, 1.3)], [(0, 2, 1)])
    for a, b in (((W + .3, H - .22, -D - .25), (W / 2, H + 1.34, -D - .25)), ((-.3, H - .22, .25), (W / 2, H + 1.34, .25))): telha(p, a, (a[0], a[1], -D - a[2]), (b[0], b[1], -D - b[2]), b, 0x8f9294, 'fibro')
    p.mat('reboco', 0x9a9d9f, 3); [p.cx(x, x + .3, -.3, H - .1, -.0, .1, 0, 'tb') for x in (0, W - .3)]; p.cx(0, W, -.3, .5, .0, .06, 0, 'tb'); p.cx(W / 2 - .75, W / 2 + .75, .0, 2.55, .0, .08, 0, 'tb'); p.mat('madeira', 0x5f4636); p.cx(W / 2 - .6, W / 2 + .6, .05, 2.4, .08, .12, 0, 'tb'); p.mat('borracha', 0x2a2d2e); p.cx(W / 2 - .008, W / 2 + .008, .05, 2.4, .12, .124, 0, 't')
    for y0, s in ((1.2, 'd'), (1.2, 'e')):
        with p.lado(s, 0, W, -D, 0): [p.peca(('vit',), x, y0, 0, lambda: (p.mat('alu', 0xc9cbc9), p.cx(-.35, .35, 0, 1.2, 0, .03, 0, 't'), p.mat('borracha', 0x4a5a66), p.quad((-.3, .05, .035), (.3, .05, .035), (.3, 1.15, .035), (-.3, 1.15, .035)))) for x in (1.5, 3.7)]
    p.mat('concreto', 0xb5b0a4); p.cx(-.3, W + .3, -.3, .1, 0, 1.1, 0, 'b'); cruz(p, W / 2, H + 1.2, .02, 2.1, 0xc9c7c0, .08, 'reboco'); solido(p, 0, W, -D, 0, -1, H)
cem('capela', 42.8, 46.6, -.9, 5.4, capela)
def negro(p): p.peca(('negro',), 1.75, 0, 0, lambda: preto(p)); solido(p, 0, 3.5, -3, 0, -1, 3)
cem('jazigo de granito', 70.7, 74.3, -.8, 3.2, negro)
# gavetas: carneiros de concreto em quatro andares, frente em azulejo branco
def gav(p, v): # módulo de 3,2 m: moldura e 4 x 4 tampas
    def f():
        p.mat('ladrilho', (AZU, 0xd2cfc6, 0xdcdcd8)[v]); p.quad((0, -.4, 0), (3.2, -.4, 0), (3.2, 2.9, 0), (0, 2.9, 0)); r = np.random.default_rng(v)
        for i in range(4):
            for j in range(4):
                x, y = .1 + i * .8, .2 + j * .67; q = int(r.integers(6)); p.mat(*(('granito', 0x3a3b3e) if q == 0 else ('granito', 0x8a8580) if q == 1 else ('concreto', 0xb0aca2) if q == 2 else ('liso', 0xe4e3de))); p.cx(x, x + .6, y, y + .5, 0, .03, 0, 't')
                if q < 2: p.mat('liso', 0xc9c4b4); p.quad((x + .2, y + .2, .034), (x + .4, y + .2, .034), (x + .4, y + .36, .034), (x + .2, y + .36, .034))
    return f
def gavetas(p, W, D, faces='ft', sd=0): # bloco com x de 0 a W e z de 0 a -D; tampas só nas faces pedidas
    n, w, k = cabe(W, 3.2)
    for q, on in (('a', 'f'), ('f', 't')):
        with p.lado(q, 0, W, -D, 0):
            if on in faces: [p.peca(('gav', (i * 5 + sd) % 3), i * w, 0, 0, gav(p, (i * 5 + sd) % 3), esp(k)) for i in range(n)]
            else: p.mat('concreto', CONC, 3); p.quad((0, -.4, 0), (W, -.4, 0), (W, 2.9, 0), (0, 2.9, 0))
    for q in 'ed':
        with p.lado(q, 0, W, -D, 0): p.mat('concreto', 0xb3aea2, 3); p.quad((0, -.4, 0), (D, -.4, 0), (D, 2.9, 0), (0, 2.9, 0))
    m = max(1, round(W / 8)); p.mat('concreto', 0x8f8b81)
    for i in range(m): p.cx(W * i / m - (.35 if i == 0 else 0), W * (i + 1) / m + (.35 if i == m - 1 else 0), 2.9, 3.05, -D - .4, .4, 0, ('' if i == 0 else 'e') + ('' if i == m - 1 else 'd')); solido(p, W * i / m, W * (i + 1) / m, -D, 0, -1, 3)
def bloco(nome, x0, x1, z, D, faces='ft', sd=0): cem(nome, x0, x1, z, D, lambda p: gavetas(p, x1 - x0, D, faces, sd))
def blocov(nome, x, z0, z1, D, faces, sd=0): # corre para o fundo; frente 'f' olhando para oeste, trás para leste
    OBRAS.append(dict(nome=nome, a=pt(x, z0), b=pt(x, z1), L=abs(z1 - z0), D=D, cola=1, fn=lambda p: gavetas(p, p.L, D, faces, sd)))
bloco('gavetas de azulejo', 1.2, 17.5, -4.4, 2.6, 'f', 1)
bloco('gavetas norte', 1.6, 17.5, -12.6, 5, 'ft', 2); bloco('gavetas meio a', 7.6, 19, -24, 5, 'ft', 0); bloco('gavetas meio b', 7.6, 19, -34, 5, 'ft', 1); bloco('gavetas meio c', 7.6, 19, -44, 5, 'ft', 2); bloco('gavetas meio d', 7.6, 19, -54, 5, 'ft', 0)
blocov('gavetas da Munster', 3.4, -22, -62, 2.6, 'f', 1)
for i, z in enumerate((-61.5, -68.6)): bloco(f'gavetas sul {i}', 38, 92, z, 3.4, 'ft', i); bloco(f'gavetas sul leste {i}', 7.6, 33, z, 3.4, 'ft', i + 1)
bloco('gavetas do fundo', 6, 92, -75.6, 2.8, 'f', 2); blocov('gavetas oeste', 97.6, -36, -76, 3, 'ft', 1)
