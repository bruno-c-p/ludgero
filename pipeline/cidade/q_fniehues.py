# Rua Francisco Niehues inteira, da Irmã Teofana até a Irmã Teofana, em volta da beira do rio: ficha francisco_niehues.json (Street View de junho de 2025) e aérea do Estado.
# s corre pelo eixo curvo da ficha; onde o s da ficha e a aérea discordam vale a aérea. Quintais, pisos e muros de divisa saem do gerador de bairro; as casas e as cercas da frente são à mão.
# A margem do rio (lote e3 da ficha) e o prédio branco de esquina com a loja (e5 e e6, em q_sc108.py) já existem e ficam como estão.
from bairro import *
from shapely.geometry import LineString
COMUM = 1; EIXO = [[-452, -86], [-420, -128], [-415, -132], [-410, -132], [-346, -76], [-267, 6], [-311, 48]]; BR_ = 0xe4e2da
v_ = lambda k, x, y, w, h, c=0xd4d6d6, **o: dict(dict(k=k, x=x, y=y, w=w, h=h, c=c, rc=BR_), **o)
VZ = dict(muro='nenhum', portao='nenhum', garagem='nao', calc='jogo', jardim='limpo', x=[], fundo=[])
def lote(i, a, b, tipo, rec=4., prof=12, folga=1.5, **k): return dict(id=i, s=[a, b]), {i: dict(VZ, tipo=tipo, recuo=rec, prof=prof, folga=folga, **k)}
LT = [lote('d4', 84, 98.5, 'madeira', 4., 12.5, 2.4, volume='reto', telhado='f2', tel='velha', cor=0xa9cdb8, garagem='lado', entrada='brita', lateral='pre', fundo=['varal', 'arvore']),
      lote('d5', 98.5, 110.5, 'alvenaria', 4., 7., 2.2, volume='reto', telhado='l2', tel='escura', cor=0xd0c4a8, jan='c', lateral='tela', fundo=['horta', 'arvore'], jardim='arbustos'),
      lote('d6', 110.5, 125, 'madeira', 4.2, 13.5, 2.2, volume='reto', telhado='f2', tel='bege', cor=0xcdbf9f, garagem='lado', entrada='brita', lateral='tela', fundo=['arvore']),
      lote('d7', 125, 143.4, 'alvenaria', 4., 13., 2.8, volume='reto', telhado='4a', cor=0xdcc3b2, garagem='lado', entrada='cimento', lateral='nada'),
      lote('d8', 154.4, 170, 'alvenaria', 5.2, 17., 1.6, volume='reto', telhado='4a', cor=0xe6e3db, garagem='nao', lateral='nada'),
      lote('d9', 170, 184, 'alvenaria', 4.2, 18., .8, volume='reto', telhado='l2', cor=0xe9dfc6, garagem='nao', lateral='reboco', mc=0xe0d6bd),
      lote('d10', 184, 198.5, 'alvenaria', 3.2, 14.5, .9, volume='reto', telhado='laje', cor=0xdedbd2, garagem='nao', lateral='reboco', mc=0xc9c5ba),
      lote('d11', 198.5, 213.4, 'vazio'),
      lote('d12', 213.4, 228, 'alvenaria', 2.5, 8.7, .8, volume='reto', telhado='laje', cor=0xd3cec2, garagem='nao', lateral='nada'),
      lote('d13', 228, 240, 'alvenaria', 2.6, 7.2, 1.4, volume='reto', telhado='f2', tel='velha', cor=0xe0d2cb, garagem='nao', lateral='tela'),
      lote('d14', 240, 256.4, 'vazio')]
FORCA = {n: None for n in (6389, 6388, 6387, 6386, 6712, 6711, 6709, 6710, 6715, 6396, 6395)}
[FORCA.update(f) for _, f in LT]
W_ = mundo()
# ---------- peças ----------
def fogo(p, c, *q, mt='reboco', t='b'): p.mat(mt, c, 3 if mt == 'reboco' else None); p.cx(*q, 0, t)
def corpo_(p, x0, x1, z0, z1, h, c, F={}, mat='reboco', suj=.6, barra=None, faces='adef', y0=None): caixa(p, (x0, x1, z0, z1, h), c, F, mat, suj, barra, faces, y0); solido(p, x0, x1, z0, z1, (p.low if y0 is None else y0), h)
def pes(p, x0, x1, z0, z1, up): # casa de tábua sobre sapatas
    p.mat('borracha', 0x211e1b); p.cx(x0 + .2, x1 - .2, p.low, up, z0 + .2, z1 - .2, 0, 'cb'); p.mat('concreto', 0xa9a499); [p.cx(x - .16, x + .16, p.low, up, z - .16, z + .16, 0, 'cb') for x in np.linspace(x0 + .17, x1 - .17, 4) for z in (z0 + .17, z1 - .17)]
def degraus(p, x0, x1, z, y, n=3, c=0xb0aba0): [fogo(p, c, x0, x1, p.low, y * (n - i) / (n + 1), z + i * .3, z + (i + 1) * .3, mt='concreto') for i in range(n)]
def frente_(p, abre=(), base=None, gr=None, topo=1.3, z=0, poste=None): # abre = [(x0, x1, tipo, cor, folhas)]; base = (altura, cor, material); gr = (tipo, cor)
    L = p.L; a = 0; S = []
    for q in sorted(abre): S.append((a, q[0])); a = q[1]
    S.append((a, L)); b = base[0] if base else .06
    for x0, x1 in S:
        if x1 - x0 < .15: continue
        if base: muro(p, x0, x1, b, base[1], base[2] if len(base) > 2 else 'reboco', capa=0xa9a59b, z=z)
        if gr: grade2(p, x0, x1, b + .06, topo, gr[1], gr[0], z - .07); solido(p, x0, x1, z - .14, z, -.5, topo)
    for x0, x1, t, c, n in abre:
        for x in (x0, x1): p.peca(('pf', topo, poste), x, 0, z - .07, lambda: fogo(p, poste or 0xb9b4a8, -.09, .09, -.4, topo + .1, -.09, .09))
        t and portao2(p, x0 + .1, x1 - .1, topo, c, t, z - .07, n)
def telaverde(p, x0, x1, h=1.4, c=0x6fa06c, passo=2.4): # mourões verdes de concreto e tela
    n = max(1, round((x1 - x0) / passo)); w = (x1 - x0) / n
    f = lambda: fogo(p, c, -.06, .06, -.4, h + .12, -.06, .06, mt='concreto')
    [p.peca(('mv', c, h), x0 + i * w, 0, -.07, f) for i in range(n + 1)]; grade2(p, x0, x1, .1, h, 0x858a86, 't', -.07); solido(p, x0, x1, -.14, 0, -.5, h)
def brita(p, x, z, r, h, c=0x83888e, sem=1): # monte de brita ou terra
    g = np.random.default_rng(sem); n, m = 13, 6; f = np.linspace(0, 2 * math.pi, n); t = np.linspace(0, 1, m); k = g.uniform(.86, 1.1, (n, m)); k[-1] = k[0]; p.mat('concreto', c); p.fita(np.array([[(x + math.cos(a) * r * k[i, j] * (1 - q), h * math.sin(q * 1.57) ** 1.3 - .06, z - math.sin(a) * r * .8 * k[i, j] * (1 - q)) for j, q in enumerate(t)] for i, a in enumerate(f)]), f, t); solido(p, x - r * .5, x + r * .5, z - r * .4, z + r * .4, -1, h * .7)
def leque(p, x, z, h): # palmeira de folha em leque (de q_trombc1.py, em verde)
    p.mat('casca', 0x6f675c); p.tubo([(x, -.3, z), (x + .05, h * .5, z), (x, h, z)], (.27, .2, .22), 8); r = np.random.default_rng(6)
    def folha(c, e):
        def f():
            n = 14; t = np.linspace(-1.95, 1.95, n + 1); R_ = [1.04 if i % 2 else .5 for i in range(n + 1)]; Q = [(R_[i] * math.sin(a), .75 + R_[i] * math.cos(a) * .95, -.10 * abs(math.sin(a)) - .07 * (i % 2)) for i, a in enumerate(t)]; N = nz([(q[0] * .5, .85, -.45) for q in [(0, 0)] + Q]); P = [(0, .75, .05)] + Q; F = [(0, i + 1, i + 2) for i in range(n)]
            for s in (1, -1): p.mat('liso', c if s > 0 else esc(c, .8)); p._p([(a, b, d + s * .012) for a, b, d in P], N if s < 0 else nz([(q[0] * .5, .6 * math.cos(e) + .8 * math.sin(e), .8 * math.cos(e) - .6 * math.sin(e)) for q in P]), [(0, 0)] * len(P), F if s < 0 else [(a, d, b) for a, b, d in F])
            p.mat('liso', 0x7c8a5c); p.cx(-.018, .018, 0, .78, -.01, .02, 0, 'cb')
        return f
    for i in range(34):
        a = i * 2.39996; e = [.25, .7, 1.15, 1.6, 1.95][min(4, i // 7)]; k = float(r.uniform(1.0, 1.2)); c, s_ = math.cos(e), math.sin(e); m2 = np.eye(4); m2[1:3, 1:3] = [[c, -s_], [s_, c]]; p.peca(('leq', min(4, i // 7)), x, h - .05, z, folha([0x5f7f4a, 0x6b8b52, 0x557544][i // 7 % 3], e), mv(0, 0, 0, a) @ m2 @ np.diag([k, k, k, 1.]))
    solido(p, x - .3, x + .3, z - .3, z + .3, -1, h)
def carro(p, x, z, r, c): # carro parado, sem marca e sem placa (de q_joseeing.py)
    from q_joseeing import carro as f; f(p, x, z, r, c)
def cchao(p, Q, mt, c, y=.1, passo=3.):
    from q_semaforo import chao; chao(p, Q, mt, c, y, passo)
def ripasv(p, x0, x1, y0, y1, z, c, passo=.2): # riscas de textura em pé
    p.mat('reboco', esc(c, .86), 3); [p.quad((x - .02, y0, z), (x + .02, y0, z), (x + .02, y1, z), (x - .02, y1, z)) for x in np.arange(x0 + passo / 2, x1, passo)]
# ---------- casas dos lotes (x = 0 à esquerda de quem olha, z = 0 na parede da frente, y = 0 no piso) ----------
def d4(p, l, c): # tábuas verde-água, empena para a rua, varanda verde-lima na direita
    w, d, u, h = c['w'], c['d'], .4, 2.8; C = 0xa9cdb8; LM = 0xcfdcae; CR = 0xe3dcc0; a = w - 3.1; pes(p, 0, a, -d, 0, u); pes(p, a, w, -d, -3.4, u)
    with p.em(mv(0, u, 0)):
        corpo_(p, 0, a, -d, 0, h, C, dict(a=[v_('v', 1.75, .95, 1.3, 1.15, CR)], e=[v_('f', 3, .95, 1.1, 1.1, CR), v_('f', 8, .95, 1.1, 1.1, CR)], f=[v_('P', 2, .02, .85, 2.1, CR)], d=[v_('P', 1.1, .02, .9, 2.1, CR)]), 'tabua', y0=0)
        corpo_(p, a, w, -d, -3.4, h, C, dict(a=[v_('f', 1., .95, 1.1, 1.1, CR)], d=[v_('f', 2, .95, 1.1, 1.1, CR), v_('b', 6, 1.4, .7, .6)]), 'tabua', y0=0, faces='adf')
        fogo(p, 0x94756a, a, w, -1.5, 0, -3.4, 0, mt='concreto', t='tb'); cobre(p, 'f2', 0, w, -d, 0, h, 'velha', C, b=.55, tabua=LM, beira=CR); p.mat('liso', CR); p.cx(a, w, h - .2, h, -.12, 0, 0, '')
        for x, z in ((w - .1, -.1), (w - .1, -1.8), (a + .06, -.1)): fogo(p, CR, x - .07, x + .07, 0, h, z - .07, z + .07, mt='madeira'); solido(p, x - .1, x + .1, z - .1, z + .1, -1, h)
        fogo(p, LM, w - .08, w - .02, .1, .85, -3.4, -.1, mt='enrolar'); fogo(p, LM, a + 1.3, w - .1, .1, .85, -.1, -.04, mt='enrolar'); solido(p, a + 1.3, w, -.12, 0, -1, .9)
    degraus(p, a + .15, a + 1.25, 0, u, 2)
def d6(p, l, c): # tábuas bege, empena de tábuas em diagonal, varanda na esquerda, duas janelas de veneziana
    w, d, u, h = c['w'], c['d'], .45, 2.8; C = 0xcdbf9f; V = 0xd9cfb4; a = 2.9; pes(p, a, w, -d, 0, u); pes(p, 0, a, -d, -4., u)
    with p.em(mv(0, u, 0)):
        corpo_(p, a, w, -d, 0, h, C, dict(a=[v_('v', 1.05, .95, 1.1, 1.15, V), v_('v', 4.35, .95, 1.1, 1.15, V)], d=[v_('f', 2.4, .95, 1.1, 1.1, V), v_('f', 7.4, .95, 1.1, 1.1, V)], e=[v_('P', 2.4, .02, .9, 2.1, 0x8a6a48)]), 'tabua', y0=0)
        corpo_(p, 0, a, -d, -4., h, C, dict(a=[v_('v', .85, .95, 1., 1.1, V)], e=[v_('f', 3, .95, 1.1, 1.1, V)]), 'tabua', y0=0, faces='aef')
        fogo(p, 0xa09a8e, 0, a, -1.5, 0, -4., 0, mt='concreto', t='tb'); xm = w / 2; H = (w / 2) * .32 * 1.1; cobre(p, 'f2', 0, w, -d, 0, h, 'bege', C, b=.6, beira=0x6b5138); p.mat('liso', esc(C, .62)); z = .012 # empena em espinha
        for q in np.arange(.3, w / 2 - .1, .3):
            t = min(q * 1., H * 1.); s = .012; y1 = H * (1 - (q - 0) / (w / 2)) - .08
            if y1 < .1: continue
            b = min(y1, q)
            for k in (1, -1): A, B = (xm + k * q, h + y1), (xm + k * (q - b), h + y1 - b); P = [(A[0], A[1] - s, z), (A[0], A[1] + s, z), (B[0], B[1] + s, z), (B[0], B[1] - s, z)]; p.quad(*(P if k > 0 else P[::-1]))
        p.mat('liso', V); p.cx(0, w, h - .1, h + .06, 0, .03, 0, 't')
        for x, z in ((.1, -.1), (.1, -2.)): fogo(p, 0x7a5c40, x - .07, x + .07, 0, h, z - .07, z + .07, mt='madeira'); solido(p, x - .1, x + .1, z - .1, z + .1, -1, h)
        with p.em(mv(.1, 0, -.1)): grade2(p, 0, 1.4, .1, .95, V, 'e', 0, 1.4)
    degraus(p, 1.6, 2.8, 0, u, 2)
def dish(p, x, y, z, r=.55): # parabólica preta
    t = np.linspace(0, 2 * math.pi, 13); A = np.array([[(x + math.cos(a) * r * q, y + math.sin(a) * r * q * .9, z + .3 + e) for q, e in ((0, 0), (.6, .05), (1, .14))] for a in t]); p.mat('liso', 0x2b2d2f); p.fita(A, t, [0, .2, .4], inv=1); p.fita(A - [0, 0, .018], t, [0, .2, .4]); p.mat('zinco', 0x5d6163); p.tubo([(x, y - .9, z), (x, y, z), (x, y, z + .3)], .028, 5); p.tubo([(x, y - .4, z + .36), (x, y, z + .8)], .014, 4)
def d7(p, l, c): # DESTAQUE: casa antiga de esquina, pórtico de pilares brancos, friso azul, grade azul, varanda de piso vermelho, tenda branca
    w, d, h = c['w'], c['d'], 3.1; C = 0xdcc3b2; AZ = 0x46719c; BB = 0xe6e4dc; a, b = 4.1, 8.3; zr = -2.6
    corpo_(p, 0, w, -d, zr, h, C, dict(a=[v_('c', 1.1, 1., 1.6, 1.3, BB, g=1, gc=AZ, mo=2, moc=BB), v_('P', a + 1.5, .02, 1., 2.2, 0x6b4a36), v_('c', b + .9, 1., 1.7, 1.3, BB, g=1, gc=AZ, mo=2, moc=BB)], d=[v_('c', 2.2, 1., 1.4, 1.2, BB, g=1, gc=AZ), v_('c', 6.6, 1., 1.4, 1.2, BB, g=1, gc=AZ)], e=[v_('c', 2.2, 1., 1.4, 1.2, BB, g=1, gc=AZ), v_('b', 6.6, 1.5, .8, .6)], f=[v_('A', 3, .02, .9, 2.1, 0xe4e4e0), v_('c', 7, 1., 1.4, 1.2, BB)]))
    [fogo(p, AZ, *q, t='') for q in ((0, a + 1.4, h - .34, h - .22, zr, zr + .03), (a + 2.6, w, h - .34, h - .22, zr, zr + .03), (w, w + .03, h - .34, h - .22, -d, zr), (-.03, 0, h - .34, h - .22, -d, zr))]
    fogo(p, 0x8a4a40, 0, w, p.low, .0, zr, 0, mt='ladrilho', t='tb'); fogo(p, BB, 0, w, h - .3, h, -.26, 0, t='')
    for x in (.16, a, b, w - .16): fogo(p, BB, x - .15, x + .15, 0, h, -.3, 0, t='tb'); fogo(p, BB, x - .2, x + .2, 0, .32, -.35, .05, t='b'); fogo(p, BB, x - .2, x + .2, h - .48, h - .3, -.35, .05, t=''); solido(p, x - .2, x + .2, -.35, .05, -1, h)
    for x0, x1 in ((.36, a - .2), (b + .2, w - .36)): grade2(p, x0, x1, .08, .85, AZ, 'v', -.15); solido(p, x0, x1, -.2, -.1, -1, .9)
    quatro_aguas(p, 0, w, -d, 0, h + .16, 2.35, .6, TEL['velha'][0], 'telha', BB, calhas=0); p.mat('madeira', BB); p.quad((0, h - .02, zr), (w, h - .02, zr), (w, h - .02, 0), (0, h - .02, 0)); degraus(p, a + .5, b - .5, 0, min(.45, .3), 2, 0x8a4a40); chamine(p, w * .75, h + 1.2, -d * .7, 1.1)
    with p.lado('e', 0, w, -d, 0): dish(p, d - 3.2, h + 1.4, .35)
def d8(p, l, c): # casa de esquina: pano de tijolinho, janelas marrons, telha laranja e placa solar
    w, d, h = c['w'], c['d'], 2.95; C = 0xe6e3db; M = 0x5b3a28; TJ = 0x86706a; m = 6.6
    J = lambda x, y=1., q=1.6, k='c', hh=1.25: v_(k, x, y, q, hh, M)
    corpo_(p, 0, m, -d, 0, h, C, dict(a=[J(.9), J(3.6, .02, 1., 'P', 2.15)], e=[J(2), J(6), J(10.5, 1.5, .8, 'b', .6), J(13.5)], f=[J(1.5), J(4.2, .02, .9, 'P', 2.1)])); corpo_(p, m, w, -d, -1.7, h, C, dict(a=[J(1.6, .8, 2.2, 'c', 1.5)], d=[J(2.2), J(6.4), J(10.4), J(13)], f=[J(1.5)]))
    for x0, x1, z in ((2.75, 3.4, 0), (4.8, 6.6, 0), (m, m + 1.4, -1.7), (m + 4., w, -1.7)): p.mat('tijolo', TJ); p.cx(x0, x1, p.low, h, z, z + .03, 0, 'tb')
    p.mat('tijolo', TJ); p.cx(m, m + .03, p.low, h, -1.7, 0, 0, 'etb'); p.cx(w, w + .03, p.low, h, -5., -1.7, 0, 'etb')
    fogo(p, 0xa98673, m + .03, w, p.low, 0, -1.7, 0, mt='ladrilho', t='tb'); fogo(p, C, w - .32, w, 0, h, -.32, 0, t='tb'); solido(p, w - .32, w, -.32, 0, -1, h)
    quatro_aguas(p, 0, w, -d, 0, h + .16, 2.2, .65, TEL['nova'][0], 'telha', 0xe2ddd0, calhas=0); degraus(p, 3.3, 4.9, 0, .28, 2)
    k = math.atan2(2.2, w / 2 + .65) # placas na água da direita (viradas para a Tiradentes)
    with p.lado('d', 0, w, -d, 0): [solar(p, 6.2 + i * 2.1, h + .16 + .65 * math.tan(k) + .5 + j * 1.68 * math.sin(k), -1.4 - j * 1.68 * math.cos(k), k) for i in range(3) for j in range(2)]
def d9(p, l, c): # duas águas desencontradas, creme, porta de madeira; passagem de piso cerâmico para o fundo na esquerda
    w, d, h = c['w'], c['d'], 2.95; C = 0xe9dfc6; M = 0x6b4530; T = 0x9a5c4a; g, a = 3.1, 7.3; BB = 0xe0d6bd # g = passagem do carro; de g a a a parte alta com o pórtico
    corpo_(p, a, w, -d, 0, h, C, dict(a=[v_('c', 1.4, .95, 2.2, 1.35, M, mo=2, moc=0xe8e2d0)], d=[v_('c', 3, 1., 1.4, 1.2, M), v_('c', 8, 1., 1.4, 1.2, M), v_('b', 13, 1.5, .8, .6, M)], f=[v_('c', 2, 1., 1.4, 1.2, M)]), barra=(0xb59b7e, .5, 'pedra'))
    corpo_(p, g, a, -d + 2, -2.4, h + .9, C, dict(a=[v_('c', .5, 1.1, 1.1, 1.1, M), v_('P', 2.5, .02, 1.1, 2.2, M)], e=[v_('c', 2.6, 1., 1.4, 1.2, M), v_('c', 7.4, 1., 1.4, 1.2, M), v_('A', 11, .02, .9, 2.1, 0xe4e4e0)], f=[v_('b', 1, 1.5, .8, .6)]))
    duas_aguas(p, a, w, -d, 0, h, 1.15, .5, T, 'telha', C, 1, BB); duas_aguas(p, g, a + .02, -d + 2, -2.4, h + .9, .95, .45, esc(T, .92), 'telha', C, 1, BB)
    fogo(p, 0xa98673, g, a, p.low, 0, -2.4, 0, mt='ladrilho', t='tb'); fogo(p, C, g, g + .3, 0, 2.5, -.3, 0, t='tb'); solido(p, g, g + .3, -.3, 0, -1, 2.5); meia(p, g, a, -2.4, 0, 2.5, .6, .2, T, 'telha', C, -1, 0); degraus(p, a - 1.8, a - .3, 0, .28, 2)
    meia(p, 0, g, -d, -8.5, 2.6, .5, .1, 0x9a9891, 'fibro', C, -1, 0); [pilar(p, .15, z, p.low, 2.62, BB, 0) for z in (-8.7, -d + .2)]; chamine(p, w - 1.2, h + .5, -d + 3, 1.2)
    with p.lado('d', 0, w, -d, 0): arcond(p, 6., 2.1, 0)
def d10(p, l, c): # casa antiga de laje plana, reboco descascado, à venda
    w, d, h = c['w'], c['d'], 3.0; C = 0xdedbd2; G = 0xe0dfd8; z = -2.2
    corpo_(p, 0, w, -d, z, h, C, dict(a=[v_('c', 1.2, .95, 2., 1.35, 0xc9cac6, g=3, gc=G), v_('P', 5., .02, .95, 2.15, 0x7a6350), v_('c', 7.6, .95, 2.4, 1.35, 0xc9cac6, g=3, gc=G)], d=[v_('c', 3, 1., 1.4, 1.2, 0xc9cac6, g=1, gc=G), v_('b', 8, 1.5, .8, .6)], e=[v_('c', 3, 1., 1.4, 1.2, 0xc9cac6, g=1, gc=G), v_('c', 7.5, 1., 1.4, 1.2, 0xc9cac6, g=1, gc=G)], f=[v_('A', 4, .02, .9, 2.1, 0xb9bbb8)]), suj=2.)
    p.mat('concreto', 0x9d9a91); p.cx(-.6, w + .6, h, h + .22, -d - .5, .55, 0, ''); p.mat('concreto', 0x85827a); p.cx(-.61, w + .61, h, h + .07, -d - .51, .56, 0, 'c') # beiral reto manchado
    r = np.random.default_rng(4); g = lambda x, y, a, b: (p.mat('concreto', 0xa59c8d), p._p([(x + a * k * math.cos(t), y + b * k * math.sin(t), z + .008) for t, k in zip(np.linspace(0, 2 * math.pi, 9)[:-1], r.uniform(.6, 1.1, 8))], [(0, 0, 1)] * 8, [(0, 0)] * 8, [(0, i, i + 1) for i in range(1, 7)])) # reboco caído
    [g(*q) for q in ((.6, .5, .4, .3), (4.2, .35, .5, .22), (6.7, 2.2, .35, .3), (10.6, .4, .5, .3), (3.9, 2.6, .3, .18))]
    fogo(p, 0x94756a, 0, w, p.low, 0, z, 0, mt='ladrilho', t='tb')
    for x in (.2, w * .36, w * .64, w - .2): p.mat('liso', G); p.cx(x - .04, x + .04, 0, h, -.14, -.06, 0, 'cb'); solido(p, x - .06, x + .06, -.16, -.04, -1, h)
    p.mat('liso', 0xb03028); p.cx(6.25, 7.45, 1.35, 2.05, z, z + .04, 0, 't'); texto(p, 'VENDE-SE', 6.85, 1.6, .2, z + .04, 0xe6e4de, larg=1.05); degraus(p, 4.9, 6.2, 0, .28, 2); caixadagua2(p, w * .7, h + .22, -d * .6, 1)
def d12(p, l, c): # prédio residencial de três andares: textura riscada bege, faixas marrons, sacadas de grade, venezianas brancas
    w, d = c['w'], c['d']; C, M, B = 0xd3cec2, 0x9a7259, 0xe6e6e2; pe = 3.; h = 9.3; x = [1.5, w / 2, w - 1.5]; GR = 0x9a9d9e
    F = dict(a=[v_('G', .6, .02, 3., 2.3, 0xe0e0dc, pt=1), v_('V', w / 2 - .7, .02, 1.4, 2.2, 0x7d8082), v_('t', w - 3.4, 1., 1.5, 1.15, B)], d=[], e=[], f=[])
    for n in (1, 2):
        F['a'] += [v_('X', 1.2, n * pe + .1, 1.7, 2.1, B), v_('t', w / 2 - .6, n * pe + .95, 1.2, 1.15, B), v_('X', w - 2.9, n * pe + .1, 1.7, 2.1, B)]
    for n in range(3):
        for q in 'de': F[q] += [v_('t', 1.6, n * pe + .95, 1.3, 1.15, B), v_('b', 4.4, n * pe + 1.5, .6, .6, B), v_('t', 6.3, n * pe + .95, 1.3, 1.15, B)]
        F['f'] += [v_('t', 1.8, n * pe + .95, 1.3, 1.15, B), v_('b', w / 2 - .4, n * pe + 1.5, .8, .6, B), v_('t', w - 3.1, n * pe + .95, 1.3, 1.15, B)]
    corpo_(p, 0, w, -d, 0, h, C, F); [ripasv(p, a, b, pe + .2, h - .2, .006, C, .16) for a, b in ((.05, .95), (3.35, w / 2 - .95), (w / 2 + .95, w - 3.35), (w - .95, w - .05))]
    for q in (pe, 2 * pe): fogo(p, M, -.03, w + .03, q - .12, q + .1, -d - .03, .03, t='')
    for a, b in ((w / 2 - .95, w / 2 - .75), (w / 2 + .75, w / 2 + .95)): fogo(p, M, a, b, pe, h, 0, .05, t='tb')
    for n in (1, 2):
        for a, b in ((.55, 3.55), (w - 3.55, w - .55)):
            fogo(p, M, a, b, n * pe - .12, n * pe + .06, 0, 1.1, t='t'); grade2(p, a + .03, b - .03, n * pe + .1, n * pe + 1.05, GR, 'v', 1.06, 1.45)
            for q in (a + .03, b - .03):
                with p.em(mv(q, 0, 1.06, math.pi / 2)): grade2(p, 0, 1.04, n * pe + .1, n * pe + 1.05, GR, 'v', 0, 1.04)
        arcond(p, w / 2 + 1.55, n * pe + .35, 0); arcond(p, w / 2 - 1.55, n * pe + 1.9, 0) if n == 2 else None
        with p.lado('d', 0, w, -d, 0): arcond(p, 3.6, n * pe + .3, 0)
    fogo(p, M, w / 2 - 1.1, w / 2 + 1.1, 2.4, 2.54, 0, 1.0, t='t'); p.mat('concreto', 0xb1aea5); p.cx(-.45, w + .45, h, h + .18, -d - .3, .5, 0, ''); plat(p, w / 2 - 1.6, w / 2 + 1.6, -d + 1.2, -d + 4.2, h + .18, 1.9, C, forro=0); caixadagua2(p, w / 2 + 2.8, h + .18, -d + 2.6, 1); degraus(p, w / 2 - 1, w / 2 + 1, 0, .2, 1); medidor2(p, w / 2 + 1.35, 1.4, 0)
def d13(p, l, c): # telha de barro, alpendre de chapa branca, pilar de cerâmica marrom
    w, d, h = c['w'], c['d'], 2.8; C = 0xe0d2cb; B = 0xe0e0da; corpo_(p, 0, w, -d, 0, h, C, dict(a=[v_('c', 1., .95, 1.8, 1.25, B, g=1), v_('A', 4., .02, .9, 2.1, 0xe4e4e0), v_('c', 6., .95, 1.8, 1.25, B, g=1)], d=[v_('c', 2.6, 1., 1.3, 1.1, B)], e=[v_('b', 3, 1.5, .8, .6, B)], f=[v_('A', 3, .02, .9, 2.1, 0xe4e4e0)])); duas_aguas(p, 0, w, -d, 0, h, 1.5, .5, 0xb8714f, 'telha', C, 1, 0xdedbd2)
    meia(p, .2, w - .2, 0, 2.05, 2.45, .3, .1, *TEL['metalbranco'], C, -1, 0); fogo(p, 0xb3a89a, .2, w - .2, p.low, -.02, 0, 2.05, mt='concreto', t='tb')
    for x in (.45, w / 2, w - .45): p.mat('ladrilho', 0x6a5248); p.cx(x - .16, x + .16, p.low, 2.46, 1.7, 2.02, 0, 'cb'); solido(p, x - .16, x + .16, 1.7, 2.02, -1, 2.4)
ESP = dict(d4=d4, d6=d6, d7=d7, d8=d8, d9=d9, d10=d10, d12=d12, d13=d13)
B = Bairro(__name__, eixo=EIXO, lotes=[a for a, _ in LT], forca=FORCA, especiais=ESP, lim=(84, 256.4), lados='d', semente=5); TIRA, OBRAS = B.faz()
Pn = lambda x, z=0, gar=None: dict(C=[], T=[], P=[], sac=[], piso=[], rec=None, porta=dict(x=x, z=z, c=0, w=.9, ok=1), gar=gar) # onde ficam porta e garagem: dali saem o caminho e a entrada do carro
PL = dict(d4=lambda w: Pn(w - 2.4, 0, dict(x=w - .4, z=.6, w=3, aberta=1)), d6=lambda w: Pn(2.2, 0, dict(x=w - .2, z=.5, w=3, aberta=1)), d7=lambda w: Pn(6.2, 0, dict(x=.2, z=.4, w=3, aberta=1)), d8=lambda w: Pn(4.1), d9=lambda w: Pn(6.3, 0, dict(x=1.6, z=-9, w=2.8, aberta=1)), d10=lambda w: Pn(5.5), d12=lambda w: Pn(w / 2, 0, dict(x=2.1, z=0, w=3, aberta=1)), d13=lambda w: Pn(w / 2, 2))
for l in B.lotes:
    if l.id in PL: G = PL[l.id](l.casas[0]['w']); G['e'] = l.e; G['r'] = 1; l.planos = {(0, 0): G}
TIRA += [[-406.8, -94.4], [-412.2, -111.0], [-410.2, -100.0], [-416.7, -88.8], [-406.0, -77.9], [-303.7, 3.0], [-316.3, 15.0], [-466.2, -127.3], [-435.5, -128.8], [-435.9, -152.4]]; TIRA = [list(t) for t in dict.fromkeys(map(tuple, TIRA))]
# ---------- obras avulsas ----------
def cola(o): # obra que segue o chão: os muros sabem onde o terreno dobra
    a = np.array(o['a']); u = nz(np.array(o['b']) - a); v = np.array([-u[1], u[0]]); f = o['fn']
    def g(p): p.chao = lambda x, z: W_.H(*(a + u * x + v * z)); p.pt = lambda q: (float((np.asarray(q) - a) @ u), float((np.asarray(q) - a) @ v)); f(p)
    OBRAS.append(dict(o, fn=g, cola=1))
R1, R3, R5, R4 = Rua(EIXO[0], EIXO[1]), Rua(EIXO[3], EIXO[4]), Rua(EIXO[4], EIXO[5]), Rua(EIXO[5], EIXO[6]) # começam em s 0, 64,2, 149,2 e 263,1
def poe(R, nome, lado, s0, s1, o, D, fn, cl=0, **k): # s contado do começo do trecho reto
    R.obras.clear(); R.poe(nome, lado, s0, s1, o, D, fn, **k); q = R.obras[0]; cola(q) if cl else OBRAS.append(q)
QF = {l.id: l for l in B.lotes}
def aberto(l): # os mesmos lugares de portão que o gerador usa para o caminho e a entrada do carro (frente() em bairro_frente.py)
    from bairro_casas import plano
    c = l.casas[0]; G = plano(l, c); L = l.L; lx = lambda x: l.lo(c['a'] + c['u'] * x)[0]; car = soc = None
    if G['gar']: x = lx(G['gar']['x']); car = [x - 1.7, x + 1.7]; k = max(0, .3 - car[0]) - max(0, car[1] - (L - .3)); car = [car[0] + k, car[1] + k]
    x = lx(G['porta']['x'])
    for x in (x, x - 2.5, x + 2.5, L - 1., 1.):
        x = float(np.clip(x, .85, L - .85))
        if not car or x + .55 < car[0] - .3 or x - .55 > car[1] + .3: soc = [x - .55, x + .55]; break
    return car, soc
def cerca(i, fn): l = QF[i]; cola(dict(nome='cerca ' + i, a=[round(float(v), 3) for v in l.a], b=[round(float(v), 3) for v in l.b], L=l.L, D=l.D, fn=lambda p: fn(p, l, *(aberto(l) if l.casas else (None, None)))))
def de_lado(p, x, D, fn): # cerca que entra pelo lado do lote: fn desenha num p de comprimento D
    with p.em(mv(x, 0, 0, math.pi / 2)): L, p.L = p.L, D; fn(); p.L = L
E4, E7, E8, E9, E10 = 0xb4b6b6, 0x7a4f3e, 0xe2e2de, 0x5b3a28, 0xe2e2dc
def c4(p, l, car, soc): frente_(p, [(*car, 'v', E4, 2), (*soc, 'v', E4, 1)], (.3, 0xc4c1b8), ('v', E4), 1.45); planta(p, 'hortensia', 2.2, -3.1, .9); planta(p, 'azaleia', 4.6, -3.2, .9); planta(p, 'buxinho', .9, -1., .9)
def c5(p, l, car, soc): telaverde(p, 0, soc[0]); telaverde(p, soc[1], l.L); portao2(p, soc[0] + .06, soc[1] - .06, 1.3, 0x6fa06c, 'x', -.07, 1); [planta(p, t, x, -1. - .4 * (i % 2), k) for i, (t, x, k) in enumerate((('ligustro', 1., .5), ('touceira', 2.4, 1.2), ('hortensia', 3.6, 1.3), ('ligustro', 8., .45), ('touceira', 9.6, 1.3), ('extremosa', 11., .45))) if not soc[0] - .6 < x < soc[1] + .6]
def c6(p, l, car, soc): telaverde(p, 0, soc[0]); telaverde(p, soc[1], car[0]); telaverde(p, car[1], l.L, passo=.6); portao2(p, car[0] + .06, car[1] - .06, 1.3, 0x6fa06c, 'x', -.07, 2); portao2(p, soc[0] + .06, soc[1] - .06, 1.3, 0x6fa06c, 'x', -.07, 1); piso(p, soc[1] + .2, l.L - .2, -4., -.2, 'concreto', 0x98948c, .13); planta(p, 'azaleia', 1.6, -3.3, .9); [planta(p, t, x, z, k, 1) for t, x, z, k in (('ligustro', 3., -20.5, .8), ('mata2', 9.5, -21., .6))]
def c7(p, l, car, soc):
    frente_(p, [(*car, 'v', E7, 2), (*soc, 'v', E7, 1)], (.35, 0xcbbcae), ('l', E7), 1.4); de_lado(p, .1, 19.5, lambda: frente_(p, [], (.35, 0xcbbcae), ('l', E7), 1.4))
    planta(p, 'jeriva', 12.6, -1.9, 1., 0); [planta(p, 'azaleia', x, -3.1, .8) for x in (7.2, 14.4)]; planta(p, 'buxinho', 10.8, -1., .9); planta(p, 'hortensia', 16.6, -1.6, 1.)
    x0, x1, z0, z1, h = car[0] + .05, car[1] - .05, -3.6, -.5, 2.35; m = ((x0 + x1) / 2, h + .95, (z0 + z1) / 2); q = [(x0, h, z1), (x1, h, z1), (x1, h, z0), (x0, h, z0)] # tenda branca
    p.mat('liso', 0xe4e4e0); [(p._p([a, b, m], [nz(np.cross(np.subtract(b, a), np.subtract(m, a)))] * 3, [(0, 0)] * 3, [(0, 1, 2)]), p._p([(a[0], a[1] - .02, a[2]), (b[0], b[1] - .02, b[2]), (m[0], m[1] - .02, m[2])], [(0, -1, 0)] * 3, [(0, 0)] * 3, [(0, 2, 1)]), p.quad((a[0], h - .28, a[2]), (b[0], h - .28, b[2]), b, a), p.quad(*[(m[0] + (v[0] - m[0]) * .985, y, m[2] + (v[2] - m[2]) * .985) for v, y in ((b, h - .28), (a, h - .28), (a, h), (b, h))])) for a, b in zip(q, q[1:] + q[:1])]
    for a in q: fogo(p, 0xc9cccb, a[0] - .03, a[0] + .03, -.2, h, a[2] - .03, a[2] + .03, mt='zinco'); solido(p, a[0] - .06, a[0] + .06, a[2] - .06, a[2] + .06, -1, h)
def c8(p, l, car, soc):
    B_ = (.5, 0x86706a, 'tijolo'); frente_(p, [(*soc, 'v', E8, 1)], B_, ('v', E8), 1.4); de_lado(p, l.L - .02, 21.5, lambda: frente_(p, [(17.3, 20.7, 'v', E8, 2)], B_, ('v', E8), 1.4)); de_lado(p, .16, 21.5, lambda: muro(p, 0, 21.5, 1.6, 0xd6d1c4))
    planta(p, 'palm', 13.4, -2.4, .55); [planta(p, 'buxinho', x, -.9, .8) for x in (1.2, 2.9, 8., 9.8)]; planta(p, 'azaleia', 7.6, -4.2, .9)
def c9(p, l, car, soc): frente_(p, [(*car, 'v', E9, 2), (*soc, 'v', E9, 1)], (.5, 0xd9cdb2), ('v', E9), 1.5); piso(p, car[0] + .2, car[1] - .2, -22, -.1, 'ladrilho', 0xa98673, .15); [planta(p, 'vasobuxo', x, -3.2, .8) for x in (8.6, 13.)]; planta(p, 'azaleia', 10.6, -1.2, 1.)
def c10(p, l, car, soc): frente_(p, [(*soc, 'x', E10, 1)], (.45, 0xc9c5ba), ('a', E10), 1.35); [planta(p, 'tufo', x, -1.4, .8) for x in (1.4, 9.8, 12.6)]; planta(p, 'hortensia', 3., -2., .9)
def c11(p, l, car, soc): frente_(p, [(11.2, 12.4, 'v', E7, 1)], None, ('v', E7), .95); [planta(p, t, x, z, k, o) for t, x, z, k, o in (('mata2', 2.6, -8, .8, 1), ('ligustro', 5.4, -13, .9, 1), ('touceira', 3.4, -4, 1.3, 0), ('tufo', 7, -3, 1.3, 0), ('tufo', 9, -6, 1.2, 0), ('touceira', 6.4, -8.4, 1.2, 0), ('tufo', 12.8, -4, 1.2, 0), ('bana', 4.6, -17, 1., 0), ('tufo', 10, -10, 1.3, 0))]
def c12(p, l, car, soc): [planta(p, t, x, -1.2, k) for t, x, k in (('azaleia', 5.4, 1.2), ('hortrosa', 9.4, 1.1), ('azaleia', 10.8, 1.3), ('hortrosa', 12.2, 1.1), ('azaleia', 13.4, 1.1))]; piso(p, 4.3, soc[0] - .1, -.5, -.05, 'grama', 0x8b9a5e, .15)
for i, f in dict(d4=c4, d5=c5, d6=c6, d7=c7, d8=c8, d9=c9, d10=c10, d11=c11, d12=c12).items(): cerca(i, f)
def velha(p): # d11: casa velha de laje no fundo do terreno de mato
    w, d = p.L, p.D; corpo_(p, 0, w, -d, 0, 2.8, 0xc9c5b8, dict(a=[v_('f', 1.2, .95, 1.4, 1.2, 0x7d6b58), v_('P', 4.6, .02, .9, 2.1, 0x6b5a48)], d=[v_('b', 3, 1.4, .8, .6)], e=[v_('f', 3, .95, 1.2, 1.1, 0x7d6b58)]), suj=2.2); p.mat('concreto', 0x8a877e); p.cx(-.5, w + .5, 2.8, 2.98, -d - .4, .6, 0, '')
poe(R5, 'casa velha', 'd', 50.4, 57.6, 19.2, 7.5, velha)
def barraco(p): # d14: barraco de tábua crua
    w, d = p.L, p.D; corpo_(p, 0, w, -d, 0, 2.2, 0x8c7a64, dict(a=[v_('P', .9, .02, .9, 1.9, 0x6b5a48)], e=[v_('f', 1.4, 1., .8, .7, 0x6b5a48)]), 'tabua'); meia(p, 0, w, -d, 0, 2.2, .45, .3, *TEL['fibrovelho'], 0x8c7a64, 1)
poe(R5, 'barraco', 'd', 90.4, 93.4, 12.4, 4.2, barraco)
def quintal(p): # d14: varal, horta e telheiro encostado na casa do fundo; x = 256 - s
    varal(p, 1.6, -2.4); p.mat('concreto', 0x6d5540); [p.cx(9.4, 13.4, -.2, .2, z - .4, z + .4, 0, 'b') for z in (-1.6, -3.)]; [planta(p, 'samambaia', x, z, .5) for x in (9.9, 11., 12.1, 13.) for z in (-1.6, -3.)]; telheiro(p, 7.2, 11.4, -5.8, -3.9, 2.3); planta(p, 'bana', 14.6, -4.6, .9); planta(p, 'ligustro', .8, -4.4, .5, 1)
poe(R5, 'quintal d14', 'd', 90.6, 106.6, 5.5, 6, quintal, 1)
def posteverde(p): # d13: poste coberto de trepadeira: folhas soltas em volta do tronco, mais cheias no meio
    p.mat('concreto', 0xa7a399); p.tubo([(.3, -.5, 0), (.3, 8.6, 0)], (.17, .11), 8, 0, 1); r = np.random.default_rng(3); T = ([], [])
    for i in range(300):
        y = 5.9 * float(r.random()) ** .85; a = float(r.uniform(0, 6.28)); e = .19 + .2 * math.sin(min(1, y / 5.9) * math.pi) * float(r.uniform(.4, 1)); s = float(r.uniform(.09, .17)); n = nz([math.cos(a), .45, math.sin(a)]); u = nz(np.cross([0, 1, 0], n)); w = np.cross(n, u); t = float(r.uniform(-.9, .9)); u, w = u * math.cos(t) + w * math.sin(t), w * math.cos(t) - u * math.sin(t); c = np.array([.3 + e * n[0], y, e * n[2]]); T[i % 2].append(([c - w * s * 1.2, c + u * s, c + w * s, c - u * s], n))
    for l, cor in zip(T, (0x3f5a2e, 0x577540)): p.mat('liso', cor); p._p(np.concatenate([q for q, _ in l]), np.repeat([n for _, n in l], 4, 0), [(0, 0)] * 4 * len(l), [f for k in range(len(l)) for f in ((4 * k, 4 * k + 1, 4 * k + 2), (4 * k, 4 * k + 2, 4 * k + 3))])
    solido(p, .05, .55, -.25, .25, -1, 8.6)
poe(R5, 'poste verde', 'd', 87.6, 88.2, 5.95, .3, posteverde, 1)
# ---------- d1 e d2/d3: canto da primeira curva ----------
def d1(p): # terreno de chão batido com monte de brita; horta e bananeiras no fundo. x = 34 - s
    L = p.L; cchao(p, [(0, 0), (L, 0), (L, -26), (0, -26)], 'casca', 0x9a8468, .09, 4); cchao(p, [(3, 0), (L - 3, 0), (L - 5, -14), (6, -12)], 'concreto', 0xa39378, .11, 4)
    brita(p, 13.5, -9.5, 3.1, 1.7); brita(p, 8.4, -12, 2.1, 1.05, 0x8b8f92, 2); p.mat('concreto', 0x6d5540); [p.cx(3, 12, -.2, .2, z - .45, z + .45, 0, 'b') for z in (-18, -19.8)]; [planta(p, 'samambaia', x, z, .55) for x in (3.8, 5.6, 7.4, 9.2, 11.) for z in (-18, -19.8)]
    [planta(p, 'bana', x, z, k) for x, z, k in ((1.6, -23.4, 1.1), (4.4, -24.6, 1.), (7.4, -23.6, 1.15), (10.6, -24.8, .95), (14, -23.8, 1.05), (2, -20.6, .9))]; [planta(p, 'tufo', x, z, k) for x, z, k in ((1., -3, 1.), (17.5, -20, 1.2), (21, -23, 1.1), (24.6, -16, 1.), (.9, -9, 1.2), (24.8, -8, .9), (20, -17, .9))]
poe(R1, 'terreno', 'd', 8, 34, 5.6, 26, d1, 1)
Lc = LineString(EIXO).offset_curve(-5.65, join_style='mitre'); Lc = Lc if Lc.distance(LineString([R1.A + R1.d * 20 - R1.n * 5.65, R1.A + R1.d * 21 - R1.n * 5.65])) < .1 else LineString(EIXO).offset_curve(5.65, join_style='mitre')
K0 = R1.A + R1.d * 34.4 - R1.n * 5.65; K1 = R3.A + R3.d * 19.7 - R3.n * 5.65
def trecho(): # a linha do muro entre K0 e K1, com os cantos da curva
    from shapely.geometry import Point; a, b = (Lc.project(Point(*q)) for q in (K0, K1)); a, b = sorted((a, b)); V = [np.array(q) for q in Lc.coords if a + .3 < Lc.project(Point(*q)) < b - .3]; V = [K0, *V, K1] if np.linalg.norm((V or [K0])[0] - K0) <= np.linalg.norm((V or [K0])[-1] - K0) else [K0, *V[::-1], K1]; return V
def canto(p): # muro cinza-claro que acompanha a curva; vira cinza-rosado no lado da garagem
    V = [p.pt(q) for q in trecho()[::-1]]; ga = (2.7, 6.) # portão da garagem, a partir da divisa com o d4
    cchao(p, V + [p.pt(R1.A + R1.d * 34.4 - R1.n * 26.5)], 'grama', 0x8b9a5e, .1, 4); F = 0
    for i, (a, b) in enumerate(zip(V, V[1:])):
        d = math.dist(a, b)
        with p.em(mv(a[0], 0, a[1], math.atan2(-(b[1] - a[1]), b[0] - a[0]))):
            if i == 0: muro(p, 0, ga[0], 1.4, 0xb9aba4); muro(p, ga[1], min(d, 13), 1.4, 0xb9aba4); d > 13 and muro(p, 13, d, 1.5, 0xbfbfba); portao2(p, ga[0] + .05, ga[1] - .05, 1.4, 0x8b8f91, 'v', -.07, 2); piso(p, ga[0] + .2, ga[1] - .2, -6, -.05, 'concreto', 0xa8a49a, .15)
            else: muro(p, 0, d, 1.5, 0xbfbfba)
    a, b = p.pt(K0), p.pt(R1.A + R1.d * 34.4 - R1.n * 26.3); d = math.dist(a, b)
    with p.em(mv(b[0], 0, b[1], math.atan2(-(a[1] - b[1]), a[0] - b[0]))): muro(p, 0, d, 1.5, 0xb4b1a8)
    leque(p, p.L - 2.4, -3.4, 4.6); [planta(p, 'touceira', x, -1.3, k) for x, k in ((7., 1.2), (8.6, 1.), (10.4, 1.25))]; planta(p, 'azaleia', 12.4, -4.6, 1.); planta(p, 'buxinho', 14.6, -4., 1.)
poe(R3, 'muro da curva', 'd', 0, 19.7, 5.65, 26, canto, 1)
def casac(p): # casa do canto: quatro águas de telha cinza-escura, garagem aberta na esquerda; a aérea mostra uma casa só para d2 e d3
    w, d, h = p.L, p.D, 2.9; C = 0xe2ded2; BG = 0xcbbb9c; g = 3.4; J_ = lambda x, y=1., q=1.6, k='c', hh=1.25: v_(k, x, y, q, hh, g=1 if k == 'c' else 0)
    corpo_(p, g, w, -d, -1.6, h, C, dict(a=[J_(1.1, .95, 2.), v_('P', 4.1, .02, .95, 2.1, 0x6b4a36), J_(6., .95, 1.8)], d=[J_(1.6), J_(5.2, 1.5, .8, 'b', .6), J_(8.)], f=[J_(2.), v_('A', 5.6, .02, .9, 2.1, 0xe4e4e0)]), barra=(BG, .9)); corpo_(p, 0, g, -d, -6.4, h, BG, dict(a=[v_('A', 1.2, .02, .9, 2.1, 0xe4e4e0)], e=[J_(3, 1.5, .8, 'b', .6)]), faces='aef')
    fogo(p, 0x94756a, g, w, p.low, 0, -1.6, 0, mt='ladrilho', t='tb'); fogo(p, 0xa8a49a, 0, g, p.low, 0, -6.4, 0, mt='concreto', t='tb')
    for x in (.16, g, w * .62, w - .16): fogo(p, C, x - .14, x + .14, 0, h, -.28, 0, t='tb'); solido(p, x - .15, x + .15, -.3, 0, -1, h)
    fogo(p, C, 0, w, h - .3, h, -.24, -.02, t=''); p.mat('madeira', 0xd9d3c4); p.quad((0, h - .02, -6.4), (g, h - .02, -6.4), (g, h - .02, 0), (0, h - .02, 0)); p.quad((g, h - .02, -1.6), (w, h - .02, -1.6), (w, h - .02, 0), (g, h - .02, 0)); fogo(p, BG, 0, .14, 0, h, -6.4, -.28, t='tb'); solido(p, 0, .15, -6.4, 0, -1, h)
    quatro_aguas(p, 0, w, -d, 0, h + .16, 2.3, .6, 0x57534f, 'telha', 0xdedbd2, calhas=0); degraus(p, g + 3.9, g + 5.3, 0, .28, 2)
poe(R3, 'casa do canto', 'd', 5.2, 17.2, 11.4, 12.6, casac)
def rancho(p): telheiro(p, .2, p.L - .2, -p.D, 0, 2.3, 0x9a9891, y=0)
poe(R3, 'rancho d4', 'd', 24.6, 29.4, 24.2, 4.4, rancho, 1)
# ---------- lado do rio, antes da curva: restaurante e casa alta ----------
def rest(p): # e1: quatro águas de barro, vidro escuro e madeira, no fundo do pátio de brita; sem nome, que só se lê no mapa
    w, d, h = p.L, p.D, 3.2; M, V = 0x6b4a34, 0x2c2a28; zf = -2.4; F = [v_('m', x, .35, 2.1, 2.4, V, rc=M) for x in (.5, 2.8, 6.9, 9.1)] + [v_('V', 5.15, .02, 1.5, 2.3, V, rc=M)]
    corpo_(p, 0, w, -d, zf, h, 0x7d5a40, dict(a=F, d=[v_('m', .6, .35, 2.1, 2.4, V, rc=M), v_('c', 4, 1., 1.4, 1.2, V)], e=[v_('m', 3.6, .35, 2.1, 2.4, V, rc=M)], f=[v_('A', 3, .02, .9, 2.1, 0xe4e4e0), v_('b', 7, 1.5, 1., .6)]), 'tabuad', y0=None); fogo(p, 0x7a5a40, 0, w, p.low, 0, zf, 0, mt='madeira', t='tb')
    for x in np.linspace(.15, w - .15, 5): fogo(p, M, x - .11, x + .11, 0, h, -.26, -.04, mt='madeira', t='tb'); solido(p, x - .12, x + .12, -.28, -.02, -1, h)
    fogo(p, M, 0, w, h - .28, h, -.24, -.06, mt='madeira', t=''); p.mat('madeira', 0x8a6a4c); p.quad((0, h - .02, zf), (w, h - .02, zf), (w, h - .02, 0), (0, h - .02, 0)); quatro_aguas(p, 0, w, -d, 0, h + .16, 1.75, .8, 0xb06a4c, 'telha', 0x7a5a40, calhas=0); degraus(p, w / 2 - 1.2, w / 2 + 1.2, 0, .3, 2, 0x8f8a80)
poe(R1, 'restaurante', 'e', 18.6, 30.4, 32., 8.6, rest)
def patio(p): # pátio de brita com fila de arbustos e palmeiras na divisa; x = s - 8,6
    L = p.L; cchao(p, [(0, 0), (L, 0), (L, -15), (L + 4, -26), (6, -26), (0, -22)], 'concreto', 0x8f8b83, .1, 4); [planta(p, t, .7, z, k) for t, z, k in (('buxinho', -2., 1.2), ('jeriva', -4., .7), ('touceira', -6.2, 1.2), ('buxinho', -8.4, 1.2), ('jeriva', -10.8, .62), ('azaleia', -13., 1.2), ('buxinho', -15.2, 1.3), ('jeriva', -17.8, .72), ('touceira', -20.2, 1.2))]
    [planta(p, t, x, -.8, k) for t, x, k in (('buxinho', 11.6, 1.1), ('palm', 13.4, .6), ('touceira', 15.2, 1.1))]; [fogo(p, 0x7a5c40, a, b, -.2, .32, z - .12, z + .12, mt='madeira') for a, b, z in ((8, 10.6, -24), (12, 14.6, -24))]
poe(R1, 'pátio e1', 'e', 8.6, 25.4, 5.65, 26, patio, 1)
def jardim(p): # e2: gramado com portão de ripas brancas e portal de tijolo; x = s - 25,6
    L = p.L; cchao(p, [(0, 0), (L, 0), (L, -17), (0, -17)], 'grama', 0x86a052, .11, 4); W1 = 0xdfddd5; TJ = 0x86706a; a, b = 1.9, 5.5
    muro(p, 0, a - .4, 1.7, W1); muro(p, b + .4, L, 1.7, W1); portao2(p, a + .05, b - .05, 1.7, 0xe2e2de, 'h', -.15, 1); de_lado(p, .16, 17, lambda: muro(p, 0, 17, 1.6, W1)); piso(p, a + .1, b - .1, -14, -.05, 'ladrilho', 0xa39c90, .15)
    for x in (a - .2, b + .2): fogo(p, TJ, x - .24, x + .24, -.5, 2.75, -.42, .06, mt='tijolo'); solido(p, x - .24, x + .24, -.42, .06, -1, 2.8)
    fogo(p, TJ, a - .44, b + .44, 2.75, 3.1, -.42, .06, mt='tijolo', t=''); telha(p, (a - .7, 3.1, .35), (b + .7, 3.1, .35), (b + .7, 3.5, -.18), (a - .7, 3.5, -.18), 0xa06e58); telha(p, (b + .7, 3.1, -.71), (a - .7, 3.1, -.71), (a - .7, 3.5, -.18), (b + .7, 3.5, -.18), 0xa06e58)
    [planta(p, 'tuia', x, -2.2, k) for x, k in ((7.2, .82), (8.8, .9), (10.2, .78))]; [planta(p, 'buxinho', x, z, k) for x, z, k in ((1., -3., 1.2), (6.6, -4., 1.3), (6.6, -7, 1.2), (1., -7., 1.3), (6.6, -10, 1.2))]; planta(p, 'jeriva', 8.6, -9, .85)
poe(R1, 'jardim e2', 'e', 25.6, 36.4, 5.7, 17, jardim, 1)
def alta(p): # e2: casa ampla em nível mais alto, sobre arrimo branco: telha cinza-clara e platibanda; x = s - 36,4
    w, d, t = p.L, p.D, .55; W1 = 0xdfddd5; C = 0xe6dcc4; CZ_ = 0x8f8f8c; fogo(p, W1, 0, w, p.low, t, -d, 0, t='bc'); p.mat('grama', 0x86a052); p.quad((0, t, 0), (w, t, 0), (w, t, -d), (0, t, -d)); solido(p, 0, w, -d, 0, -3, t)
    for q in ((0, w, -.16, 0), (w - .16, w, -d, -.16)): fogo(p, W1, q[0], q[1], t, 1.15, q[2], q[3], t='b'); solido(p, *q, -1, 1.15)
    p.mat('concreto', 0xb0aba0); p.cx(-.03, w + .03, 1.15, 1.2, -.19, .03, 0, 'b'); [fogo(p, 0xb0aba0, -.3 * (3 - i), -.3 * (2 - i), p.low, t * (i + 1) / 4, -11, -9.4, mt='concreto') for i in range(3)]; solido(p, -.9, 0, -11, -9.4, -3, .28)
    with p.em(mv(1.6, t + .18, -3.6)):
        W, D, h = 12.6, 12.6, 3.; low, p.low = p.low, -.2; m = 7.4; corpo_(p, 0, m, -D, 0, h, C, dict(a=[v_('m', 1.2, .5, 4.2, 1.9, 0x3a3d40, mo=2, moc=0xd9d6cc)], e=[v_('c', 3, 1., 1.6, 1.2), v_('c', 8, 1., 1.6, 1.2)], f=[v_('c', 2, 1., 1.6, 1.2)])); corpo_(p, m, W, -D + 1.4, -2., h + .5, C, dict(a=[v_('V', 1.4, .02, 1.8, 2.3, 0x3a3d40)], d=[v_('c', 2.6, 1., 1.6, 1.2), v_('c', 7, 1., 1.6, 1.2)], f=[v_('c', 1.6, 1., 1.6, 1.2)]))
        cobre(p, 'l2', 0, m, -D, 0, h, 'fibro', C, b=.5); plat(p, m, W, -D + 1.4, -2, h + .5, .55, C, capa=CZ_, forro=0); plat(p, m - .1, W + .1, -2, .2, 2.75, .45, 0xdedbd2, capa=CZ_); fogo(p, CZ_, W - .5, W - .05, 0, 2.75, -.4, .05, mt='pedra'); solido(p, W - .5, W, -.4, .05, -1, 2.7); fogo(p, 0xa39c90, m, W, -.2, .0, -2, .3, mt='ladrilho', t='b'); p.low = low
    [planta(p, 'tuia', x, -1.9, k) for x, k in ((1.6, .88), (16., .85), (17.6, .95))]; [planta(p, 'buxinho', x, -1.5, 1.7) for x in (4.6, 6.4, 8.2)]; planta(p, 'jeriva', 17.6, -6, .9); planta(p, 'jeriva', 16.6, -11, 1.)
poe(R1, 'casa alta', 'e', 36.4, 55.4, 5.7, 17.4, alta)
def fundoe2(p): w, d = p.L, p.D; corpo_(p, 0, w, -d, 0, 2.8, 0xd9d5c9, dict(a=[v_('c', 1.2, 1., 1.4, 1.2), v_('A', 4.6, .02, .9, 2.1, 0xe4e4e0)], d=[v_('c', 4, 1., 1.4, 1.2)], e=[v_('c', 4, 1., 1.4, 1.2)])); cobre(p, 'l2', 0, w, -d, 0, 2.8, 'metalbranco', 0xd9d5c9, b=.4) # atrás da casa alta, só na aérea: sem referência
poe(R1, 'fundos e2', 'e', 57.2, 64.8, 25.4, 10.6, fundoe2)
# ---------- último trecho: portão verde, casa e galpão de arco duplo ----------
def portaoverde(p): # e4: portão de chapa verde-escura com alambrado em cima e trepadeira; tambor azul
    G = 0x2f4a38; x0, x1 = 5.2, 8.; h = 2.8; grade2(p, 0, x0, .1, 2.2, 0x858a86, 't', -.07); solido(p, 0, x0, -.3, 0, -1, 2.2); sebe2(p, .1, x0 - .2, 2.2, -.4)
    for x in (x0, x1, p.L): fogo(p, 0x6b6e6c, x - .07, x + .07, -.5, h + .75, -.14, 0, mt='concreto'); solido(p, x - .08, x + .08, -.15, .01, -1, h + .7)
    portao2(p, x0 + .09, x1 - .09, h - .1, G, 'c', -.07, 2); grade2(p, x1, p.L, .1, 2.8, 0x858a86, 't', -.07); solido(p, x1, p.L, -.12, 0, -1, 2.8); p.mat('zinco', 0x8b8e8c); [p.cx(x0, x1, y - .008, y + .008, -.075, -.06, 0, 'ed') for y in (h + .15, h + .4, h + .65)]
    p.mat('liso', 0x2f5f9e); p.tubo([(4.3, .02, .42), (4.3, .9, .42)], .29, 12, 0, 1); p.tubo([(4.3, .3, .42), (4.3, .34, .42)], .305, 12); p.tubo([(4.3, .6, .42), (4.3, .64, .42)], .305, 12); solido(p, 4.02, 4.58, .14, .7, -1, .9)
poe(R4, 'portão verde', 'e', -3., 6.8, 6.25, .4, portaoverde, 1)
def d15(p): # casa térrea branca de duas águas, porta com alpendre de telha
    w, d, h = p.L, p.D, 2.8; C = 0xe4e1d8; M = 0x7a5a40; corpo_(p, 0, w, -d, 0, h, C, dict(a=[v_('c', .8, 1., 1.6, 1.2), v_('P', 3.9, .02, .9, 2.1, M)], d=[v_('c', 2., 1., 1.4, 1.2), v_('c', 6.4, 1., 1.4, 1.2)], e=[v_('b', 5, 1.5, .8, .6)], f=[v_('A', 2, .02, .9, 2.1, 0xe4e4e0)]), suj=1.2); duas_aguas(p, 0, w, -d, 0, h, 1.15, .55, 0xa06a52, 'telha', C, 1, 0x6b5138)
    meia(p, 3.2, w - .1, 0, 1.7, 2.3, .4, .1, 0xa06a52, 'telha', C, -1, 0); [(fogo(p, M, x - .06, x + .06, p.low, 2.35, 1.5, 1.62, mt='madeira'), solido(p, x - .08, x + .08, 1.48, 1.64, -1, 2.3)) for x in (3.35, w - .25)]; fogo(p, 0xa39c90, 3.2, w - .1, p.low, -.02, 0, 1.7, mt='concreto', t='tb'); antena2(p, .6, h + .3, -3, 1)
poe(R4, 'casa d15', 'd', 11.4, 17.6, 9.5, 10.6, d15)
def arcado(p): # d16: galpão de arco duplo, branco; a metade da avenida tem cobertura marrom e a de trás, cinza-amarelada (aérea)
    L, D = p.L, p.D; m = 17.8; h, H = 5., 2.2; C = 0xe0ded6; AZ = 0x426a9c; BQ = lambda x, q=2.4: v_('b', x, 3.7, q, .8, 0x9a9d9e)
    F = dict(a=[v_('G', 3., .02, 3.6, 3.4, 0xa9adad, pt=1), v_('A', 8.2, .02, .95, 2.1, 0xd9d9d4), BQ(11.4), v_('G', m + 5.8, .02, 5., 4., AZ, pt=2), v_('c', m + 1.6, 1.1, 1.6, 1.2), BQ(m + 12.4)], e=[BQ(2.4), BQ(7.4), v_('G', 12., .02, 3.8, 3.2, 0xa9adad, pt=1), BQ(18.), BQ(23.), BQ(28.)], d=[BQ(4.), BQ(11.), BQ(18.), BQ(25.)], f=[BQ(6), BQ(24)]); corpo_(p, 0, L, -D, 0, h, C, F, suj=1.3)
    for x0, x1, c in ((0, m, 0x6e4a42), (m, L, 0xa8a38d)):
        n = 14; X0, X1 = x0 - (.45 if x0 == 0 else -.02), x1 + (.45 if x1 == L else -.02); t = np.linspace(0, 1, n + 1); xs = X0 + (X1 - X0) * t; ys = h + .06 + H * np.sin(np.pi * t) ** .8; s = np.r_[0, np.cumsum(np.hypot(np.diff(xs), np.diff(ys)))]; A = lambda k: np.array([[(x, y - k, -D - .3), (x, y - k, .35)] for x, y in zip(xs, ys)])
        p.mat('fibro', c); N = nz(np.stack([-np.gradient(ys), np.gradient(xs), 0 * xs], 1)); q = lambda B, sg: p._p(B.reshape(-1, 3), np.repeat(N * sg, 2, 0), [(v, u) for u in s for v in (0, D)], [f for i in range(n) for a in (2 * i,) for f in (((a, a + 1, a + 3), (a, a + 3, a + 2)) if sg > 0 else ((a, a + 3, a + 1), (a, a + 2, a + 3)))]); q(A(0), 1); p.mat('fibro', esc(c, .7)); q(A(.09), -1)
        for z, sg in ((.35, 1), (-D - .3, -1)): # testeira do arco
            p.mat('liso', 0xc9c8c0); [p.quad(*([(xs[i], ys[i] - .16, z), (xs[i + 1], ys[i + 1] - .16, z), (xs[i + 1], ys[i + 1] + .02, z), (xs[i], ys[i] + .02, z)][::sg])) for i in range(n)]
        for z, sg in ((0, 1), (-D, -1)): # empena curva
            p.mat('reboco', C, 5, 9, 9); I = [(max(x0, min(x1, x)), max(h, y - .1)) for x, y in zip(xs, ys)]; P = [((x0 + x1) / 2, h)] + I; p._p([(x, y, z) for x, y in P], [(0, 0, sg)] * len(P), P, [(0, i + 1, i) if sg > 0 else (0, i, i + 1) for i in range(1, n + 1)])
    p.mat('zinco', 0x7f8486); p.cx(m - .3, m + .3, h - .05, h + .08, -D, .1, 0, 'b'); [fogo(p, 0xcac7bc, x - .2, x + .2, p.low, h, 0, .14, t='tb') for x in (.2, m, L - .2)]
    p.mat('concreto', 0xb9b6ad); p.cx(m + 4.6, m + 12., 4.25, 4.36, 0, 1.3, 0, 't'); p.cx(2.2, 9.6, 3.6, 3.71, 0, 1.2, 0, 't'); [refl(p, x) for x in (m + 8.3,)]
    p.mat('zinco', 0x9a9c9c); [p.tubo([(m * .5, h + H - .1, z), (m * .5, h + H + .45, z)], .28, 8) for z in (-6, -12, -18, -24)]; [p.tubo([(m * .5, h + H + .45, z), (m * .5, h + H + .7, z)], (.42, .1), 8) for z in (-6, -12, -18, -24)]
def refl(p, x): p.mat('zinco', 0x7f8486); p.cx(x - .16, x + .16, 4.6, 4.85, .05, .2, 0, 't')
poe(R4, 'galpão de arco duplo', 'd', 18.1, 52.9, 14.8, 32.6, arcado)
def patio16(p): # pátio de terra e brita com carros; x = 52,9 - s do trecho
    L = p.L; cchao(p, [(0, 0), (L, 0), (L, -9.1), (0, -9.1)], 'concreto', 0x9b8f7c, .1, 4); cchao(p, [(L, 0), (L + 11, 0), (L + 11, -3.6), (L, -3.6)], 'casca', 0x9a8468, .1, 4); [carro(p, *q) for q in ((3.2, -5.6, 1.45, 0xc9cbca), (14.6, -4.8, 1.7, 0x6f7a86), (17.8, -5.2, 1.5, 0x9c3b34), (31.4, -5., 1.62, 0xd8d8d4))]; [planta(p, 'tufo', x, z, .8) for x, z in ((12.2, -8.4), (34.2, -7.8), (44.6, -1.5))]
poe(R4, 'pátio d16', 'd', 18.1, 52.9, 5.65, 9.1, patio16, 1)
# ---------- calçada do lado das casas: bloquete quadriculado cinza com a faixa vermelha ----------
def calcada(p): piso(p, 0, p.L, -1.46, 0, 'ladrilho', 0x96928b, .186, passo=4); piso(p, 0, p.L, -.98, -.6, 'ladrilho', 0x9c4a40, .2, passo=4)
for R, a, b in ((R1, 9., 48.), (R3, 7.5, 40.), (R3, 40., 78.4), (R5, 7.2, 56.), (R5, 56., 106.), (R4, 8., 51.5)): poe(R, 'calçada', 'd', a, b, 3.92, 1.5, calcada, 1)
