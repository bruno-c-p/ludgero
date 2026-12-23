# Peças leves do gerador de bairro. Toda peça repetida tem medida e cor de uma lista curta: assim a quadra inteira divide a mesma malha (COMUM em monta.py).
from leve import *
BC, PT, CZ, VD, MR = 0xe4e4e0, 0x26282a, 0x8b8f91, 0x3f5e4a, 0x5b3a28
esc = lambda c, k: sum(min(255, int((c >> s & 255) * k)) << s for s in (16, 8, 0))
def barro(c): l = lambda v: ((v / 255 + .055) / 1.055) ** 2.4; g = lambda v: round(255 * (1.055 * min(1, v) ** (1 / 2.4) - .055)); a, b, d = (l(c >> s & 255) for s in (16, 8, 0)); return g(a * .7) << 16 | g(b * 2.5) << 8 | g(d * 4.6) # a foto da telha tira verde e azul: a cor entra corrigida
_telha, _cume = casas.telha, casas.cumeeira
def telha(p, a, b, c, d, cor=0xffffff, mt='telha'): _telha(p, a, b, c, d, barro(cor) if mt == 'telha' else cor, mt)
def cumeeira(p, a, b, cor=0xffffff): _cume(p, a, b, barro(cor))
casas.telha, casas.cumeeira = telha, cumeeira
def esp(n=1): return mv() @ np.diag([n, 1, 1, 1.])
def fio(p, x, a, b, r=.012, z=0): p.tubo([(x, a, z), (x, b, z)], r, 3) # vara de três faces
def cabe(L, u): n = max(1, math.ceil(L / u - .02)); return n, L / n, L / n / u # quantas peças de largura u cobrem L, encolhendo um pouco
# ---------- parede ----------
# vão: dict(k, x, y, w, h, c cor do caixilho, rc cor do vão, g grade, r rente). Os tipos estão em esquadria()
def par(p, w, y0, y1, cor, vs=(), mat='reboco', suj=1., barra=None, x0=0): # parede de x0 a w com furos; mat 'tabua' = tábua em pé, 'tabuad' = tábua deitada
    F = [v for v in vs if not v.get('r')]; X = sorted({x0, w, *(v['x'] for v in F), *(v['x'] + v['w'] for v in F)}); t = mat in ('tabua', 'tabuad'); p.mat('enrolar' if t else mat, cor, 1 if t else int(p.R.integers(0, 90)) if mat == 'reboco' else None, 9, y1 if suj > 1.2 else 99); P, U, G = [], [], []
    for a, b in zip(X, X[1:]):
        y = y0; m = (a + b) / 2
        for v in sorted((v for v in F if v['x'] < m < v['x'] + v['w']), key=lambda v: v['y']) + [dict(y=y1, h=0)]:
            if v['y'] - y > .004 and b - a > .002: k = len(P); q = ((a, y), (b, y), (b, v['y']), (a, v['y'])); P += [(*c, 0) for c in q]; U += [(c[1], c[0]) if mat == 'tabua' else c for c in q]; G += [(k, k + 1, k + 2), (k, k + 2, k + 3)]
            y = v['y'] + v['h']
    P and p._p(P, [(0, 0, 1)] * len(P), U, G)
    if barra: # barrado no pé da parede: tinta, pedra ou ladrilho
        a = x0; p.mat(barra[2] if len(barra) > 2 else 'reboco', barra[0], 5 if len(barra) < 3 or barra[2] == 'reboco' else None)
        for v in sorted((v for v in vs if v['y'] < barra[1]), key=lambda v: v['x']) + [dict(x=w, w=0)]: v['x'] - a > .1 and p.quad((a, y0, .012), (v['x'], y0, .012), (v['x'], barra[1], .012), (a, barra[1], .012)); a = v['x'] + v['w']
    for v in vs: esquadria(p, v)
VIDRO = (41.5, 138.5, 235.5, 511.5, 702.5)
def esquadria(p, v): # tudo que enche um vão, numa peça só: ombreiras, caixilho, vidro, folhas, peitoril, grade
    k, w, h, c, rc, g, r = v['k'], round(v['w'], 2), round(v['h'], 2), v.get('c', 0xd4d6d6), v.get('rc', BR), v.get('g', 0), v.get('r', 0); mo = v.get('mo', 0); sd = v.get('sd', p.nv % 3 if hasattr(p, 'nv') else 0); p.nv = getattr(p, 'nv', 0) + 1; d = 0 if r else .16 if k not in ('G', 'O') else .22; por = k in 'PAVGOXW'
    VID = k in 'cvmbtXqV' # o vidro muda de desenho sem repetir o caixilho
    def quadro(z, l, c, mt='alu'): p.mat(mt, c); [p.cx(*q, z, z + .05, 0, 't') for q in ((0, l, 0, h), (w - l, w, 0, h), (l, w - l, h - l, h), (l, w - l, 0, l))]
    def vid(z=.012, a=0, b=1, x=0, X=1): p.mat('vidro', 0xffffff, VIDRO[sd], w, h); p.quad((w * x + .02, h * a + .02, z), (w * X - .02, h * a + .02, z), (w * X - .02, h * b - .02, z), (w * x + .02, h * b - .02, z), [(w * x, h * a), (w * X, h * a), (w * X, h * b), (w * x, h * b)])
    def ripa(x0, x1, y0, y1, z, c, sent=0, passo=0, mt='enrolar'): p.mat(mt, c, passo, w, h); q = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]; p.quad(*[(*t, z) for t in q], [(t[1], t[0]) if sent else t for t in q])
    def f():
        p.M = mv(0, 0, -d) @ p.M if 0 else p.M
        if not r: p.mat('reboco', rc, 7); p.quad((0, 0, d), (0, 0, 0), (0, h, 0), (0, h, d)); p.quad((w, 0, 0), (w, 0, d), (w, h, d), (w, h, 0)); p.quad((0, h, 0), (w, h, 0), (w, h, d), (0, h, d))
        if mo and k not in 'GO': # moldura de massa: 1 só em cima, 2 em volta, 3 em cima e embaixo com orelha
            p.mat('reboco', v.get('moc', BR), 7); Q = [(-.12, w + .12, h, h + .12)] + ([(-.12, 0, 0, h), (w, w + .12, 0, h)] if mo == 2 else [(-.12, w + .12, -.17, -.05)] if mo == 3 and not por else []); [p.cx(*q, d, d + .045, 0, 't') for q in Q]
        if not por: p.mat('granito', PEDRA); p.cx(-.05, w + .05, -.05, 0, 0, d + .06, 0, 't')
        if k in 'cvmbtX': # correr; v com venezianas abertas; m projetante; b basculante; t com tela e persiana; X porta de correr
            n = 1 if w < .7 else 2 if w < 1.9 else 4; quadro(0, .045, c); n_ = n if k != 'm' else max(1, round(w / .7)); [p.cx(w * i / n_ - .022, w * i / n_ + .022, .045, h - .045, 0, .045, 0, 'tcb') for i in range(1, n_)]
            if k == 'b': [p.cx(.045, w - .045, y - .014, y + .014, .01, .05, 0, 'ted') for y in np.linspace(0, h, max(3, round(h / .22)) + 1)[1:-1]]
            if k == 'm': p.cx(.045, w - .045, h * .3 - .02, h * .3 + .02, 0, .045, 0, 'ted')
            if k == 't': ripa(.045, w - .045, h * .42, h - .045, .05, BC); p.mat('alu', BC); p.cx(.045, w - .045, h * .42 - .04, h * .42, .02, .06, 0, 't')
        if k in 'vf': # folhas de veneziana: v abertas na parede, f fechadas no vão
            e = w / 2
            for x, z in ((-e - .02, d + .015), (w + .02, d + .015)) if k == 'v' else ((0, .03), (e, .03)): p.mat('liso', c); [p.cx(x + q[0], x + q[1], q[2], q[3], z, z + .035, 0, 't') for q in ((0, .06, 0, h), (e - .06, e, 0, h), (.06, e - .06, h - .06, h), (.06, e - .06, 0, .06))]; ripa(x + .06, x + e - .06, .06, h - .06, z + .012, esc(c, .92))
        if k == 'q': # caixilho de madeira com quadrinhos
            quadro(0, .06, c, 'madeira'); [p.cx(w * i / 4 - .02, w * i / 4 + .02, .06, h - .06, 0, .045, 0, 'tcb') for i in (1, 2, 3)]; [p.cx(.06, w - .06, y - .012, y + .012, 0, .03, 0, 'ted') for y in (h * .35, h * .67)]
        if k in 'PA': # P folha de madeira; A folha de alumínio com visor
            n = 2 if w > 1.25 else 1; e = w / n; p.mat('madeira' if k == 'P' else 'liso', c); p.quad((0, 0, .02), (w, 0, .02), (w, h, .02), (0, h, .02)); [p.cx(*q, .02, .07, 0, 'tb') for q in ((0, .06, 0, h), (w - .06, w, 0, h), (.06, w - .06, h - .06, h))]
            if k == 'P': [p.cx(i * e + .16, (i + 1) * e - .16, h * a, h * b, .02, .036, 0, 't') for i in range(n) for a, b in ((.08, .44), (.52, .92))]
            else: ripa(.12, w - .12, .1, h * .48, .03, esc(c, .95)); p.mat('vidro', 0xffffff, VIDRO[0], w, h); p.quad((.14, h * .54, .03), (w - .14, h * .54, .03), (w - .14, h * .92, .03), (.14, h * .92, .03))
            p.mat('zinco', 0xb9bbbd); q = w - .15 if n == 1 else w / 2 + .06; p.cx(q - .015, q + .015, .92, 1.14, .035, .08, 0, 't')
        if k == 'V': quadro(0, .05, c); p.cx(w * .5 - .025, w * .5 + .025, .05, h - .05, 0, .05, 0, 'tcb'); p.mat('zinco', 0xc4c6c8); p.cx(w * .5 - .1, w * .5 - .075, .8, 1.4, .05, .1, 0, 't')
        if k == 'G': # portão de garagem: pt 0 régua larga, 1 régua fina, 2 chapa em pé, 3 madeira
            t = v.get('pt', 0); ripa(0, w, 0, h, .02, c, t >= 2, 0 if t in (1, 2) else 1) if t < 3 else ripa(0, w, 0, h, .02, c, 1, 0, 'madeira'); p.mat('alu', c); [p.cx(*q, .02, .08, 0, 't') for q in ((0, .07, 0, h), (w - .07, w, 0, h), (.07, w - .07, h - .07, h))]
        if k == 'O': p.mat('borracha', 0x1b1b1a); p.quad((0, 0, .0), (w, 0, .0), (w, h, .0), (0, h, .0))
        if g: # grade na frente: 1 varas em pé, 2 réguas deitadas, 3 losango
            c2 = v.get('gc', BC); p.mat('liso', c2); z = d + (.05 if r else -.03); [p.cx(0, w, y - .012, y + .012, z, z + .02, 0, 'ted') for y in ((.06, h - .06) if g != 2 else np.arange(.08, h, .16))]
            if g == 1: [fio(p, x, 0, h, .01, z + .01) for x in np.arange(.08, w - .03, .13)]
            if g == 3: # losangos
                for s in (1, -1):
                    for x in np.arange(-h, w, .32):
                        a, b = max(0, x), min(w, x + h); 
                        if b - a > .05: ya, yb = a - x, b - x; A, B = ((a, ya), (b, yb)) if s > 0 else ((a, h - ya), (b, h - yb)); p.quad((A[0], A[1] - .013, z + .02), (B[0], B[1] - .013, z + .02), (B[0], B[1] + .013, z + .02), (A[0], A[1] + .013, z + .02))
    if k == 'W': pecas.vitrine(p, dict(cq=c, pf=1), v['x'], v['y'], -d, w, h)
    if VID: p.peca(('vid', w, h, sd), v['x'], v['y'], -d + .012, lambda: vid(0))
    p.peca(('esq', k, w, h, c, 0 if r else rc, g, v.get('gc') if g else 0, r, v.get('pt', 0), mo, v.get('moc') if mo else 0), v['x'], v['y'], -d if not r else 0, f)
def caixa(p, c, cor, F={}, mat='reboco', suj=1., barra=None, faces='adef', y0=None): # corpo c = (x0, x1, z0, z1, h) com vãos por face
    x0, x1, z0, z1, h = c[:5]; y0 = p.low if y0 is None else y0
    for q in faces:
        with p.lado(q, x0, x1, z0, z1): par(p, x1 - x0 if q in 'af' else z1 - z0, y0, h, cor, F.get(q, ()), mat, suj, barra)
def bloco_(p, c, *q, mt='reboco', t='b'): p.mat(mt, c, 3 if mt == 'reboco' else None); p.cx(*q, 0, t)
# ---------- coberturas ----------
TEL = dict(nova=(0xc27b56, 'telha'), velha=(0xa06e58, 'telha'), escura=(0x5e4a42, 'telha'), bege=(0xb39c80, 'telha'), cinza=(0x5f6164, 'fibro'), fibro=(0x9a9891, 'fibro'), fibrovelho=(0x74716a, 'fibro'), metal=(0xc2c7c9, 'fibro'), metalazul=(0x48657f, 'fibro'), metalverde=(0x55705f, 'fibro'), metalbranco=(0xdfe1df, 'fibro'))
def plat(p, x0, x1, z0, z1, y, h, c, e=.15, vig=.0, capa=None, forro=1): # platibanda: caixa com miolo rebaixado; vig = quanto desce abaixo de y (marquise)
    if vig: x0, x1, z0, z1 = x0 - .03, x1 + .03, z0 - .03, z1 + .03 # a testeira passa um dedo da parede
    a, Y = y - vig, y + h; p.mat('reboco', c, 9)
    for A, B in (((x0, z1), (x1, z1)), ((x1, z1), (x1, z0)), ((x1, z0), (x0, z0)), ((x0, z0), (x0, z1))): p.quad((A[0], a, A[1]), (B[0], a, B[1]), (B[0], Y, B[1]), (A[0], Y, A[1]))
    if forro: p.quad((x0, a, z0), (x1, a, z0), (x1, a, z1), (x0, a, z1))
    X0, X1, Z0, Z1, b = x0 + e, x1 - e, z0 + e, z1 - e, max(y + .02, Y - .45)
    p.mat('zinco' if not capa else 'reboco', capa or 0x9aa0a2); [p.quad(*[(*q[:1], Y + .004, q[1]) for q in t]) for t in (((x0, z1), (x1, z1), (X1, Z1), (X0, Z1)), ((x1, z1), (x1, z0), (X1, Z0), (X1, Z1)), ((x1, z0), (x0, z0), (X0, Z0), (X1, Z0)), ((x0, z0), (x0, z1), (X0, Z1), (X0, Z0)))]
    p.mat('reboco', esc(c, .85), 9); [p.quad((B[0], b, B[1]), (A[0], b, A[1]), (A[0], Y, A[1]), (B[0], Y, B[1])) for A, B in (((X0, Z1), (X1, Z1)), ((X1, Z1), (X1, Z0)), ((X1, Z0), (X0, Z0)), ((X0, Z0), (X0, Z1)))]
    p.mat('fibro', 0x85847e); p.quad((X0, b, Z1), (X1, b, Z1), (X1, b, Z0), (X0, b, Z0))
def meia(p, x0, x1, z0, z1, y, h, b, cor, mt, c, sent=1, oit=1): # água só; sent 1 = alta na frente e cai para o fundo, -1 = cai para a rua, 2 cai para a direita, -2 para a esquerda
    A = dict([(1, ((x1 + b, z0 - b), (x0 - b, z0 - b), (x0 - b, z1 + b), (x1 + b, z1 + b))), (-1, ((x0 - b, z1 + b), (x1 + b, z1 + b), (x1 + b, z0 - b), (x0 - b, z0 - b))), (2, ((x1 + b, z1 + b), (x1 + b, z0 - b), (x0 - b, z0 - b), (x0 - b, z1 + b))), (-2, ((x0 - b, z0 - b), (x0 - b, z1 + b), (x1 + b, z1 + b), (x1 + b, z0 - b)))])[sent]; Y = (y, y, y + h, y + h); q = [(a[0], v, a[1]) for a, v in zip(A, Y)]; telha(p, *q, cor, mt); p.mat('liso', 0xd2cfc6); g = np.array([0, -.09, 0]); q = [np.array(v) for v in q]; p.quad(*[v + g for v in q[::-1]]); [p.quad(q[i] + g, q[(i + 1) % 4] + g, q[(i + 1) % 4], q[i]) for i in range(4)]
    if not oit: return
    f = lambda x, z: y + h * (dict([(1, (z - z0 + b) / (z1 - z0 + 2 * b)), (-1, (z1 + b - z) / (z1 - z0 + 2 * b)), (2, (x1 + b - x) / (x1 - x0 + 2 * b)), (-2, (x - x0 + b) / (x1 - x0 + 2 * b))])[sent]) - .08; p.mat('reboco', c, 7); C = [(x0, z1), (x1, z1), (x1, z0), (x0, z0)]; [p.quad((*(a[0], y - .1), a[1]), (d[0], y - .1, d[1]), (d[0], f(*d), d[1]), (a[0], f(*a), a[1])) for a, d in zip(C, C[1:] + C[:1])]
def cobre(p, k, x0, x1, z0, z1, y, tel, c, W=None, b=.55, h=None, beira=0xdedbd2, tabua=None, pl=.6, capa=None, forro=1): # um telhado pelo nome
    cor, mt = TEL[tel]; v = min(x1 - x0, z1 - z0); inc = .32 if mt == 'telha' else .18
    if k == 'plat': return plat(p, x0, x1, z0, z1, y, pl, c, vig=.0 if not forro else .22, capa=capa, forro=forro)
    if k == 'laje': p.mat('concreto', 0xb1aea5); p.cx(x0 - .35, x1 + .35, y, y + .14, z0 - .35, z1 + .35, 0); return
    if k == '4a': return quatro_aguas(p, x0, x1, z0, z1, y + .16, h or (v + 2 * b) / 2 * inc * 1.05, b, cor, mt, beira, calhas=0)
    if k in ('meia', 'meiaf'): return meia(p, x0, x1, z0, z1, y, h or min(1.6, (z1 - z0) * .14 + .15), min(b, .4), cor, mt, c, 1 if k == 'meia' else -1)
    fr = k == 'f2'; h = h or ((x1 - x0) if fr else (z1 - z0)) / 2 * inc * 1.1; duas_aguas(p, x0, x1, z0, z1, y, h, b, cor, mt, c, 1 if fr else 0, beira)
    if tabua: # oitão de tábua
        p.mat('enrolar', tabua, 1); T = ([(x0, z1), (x1, z1), ((x0 + x1) / 2, z1)], (0, 0, 1), .014) if fr else None
        if T: A, B, m = T[0]; P = [(A[0], y, z1 + .014), (B[0], y, z1 + .014), (m[0], y + h - .05, z1 + .014)]; p._p(P, [(0, 0, 1)] * 3, [(q[1], q[0]) for q in P], [(0, 1, 2)])
# ---------- muro, grade e portão (z = 0 na divisa; tudo acompanha o chão) ----------
def cortes(p, L, passo=6.): # onde quebrar uma linha reta para ela seguir o terreno sem gastar vértice à toa
    if not hasattr(p, 'chao'): return [0, L]
    n = max(1, math.ceil(L / 1.5)); T = np.linspace(0, L, n + 1); h = [p.chao(*(p.M @ np.array([t, 0, 0, 1.]))[[0, 2]]) for t in T]; R = [0]
    while R[-1] < n:
        i = R[-1]; j = n
        while j > i + 1 and max(abs(h[k] - (h[i] + (h[j] - h[i]) * (k - i) / (j - i))) for k in range(i + 1, j)) > .035: j -= 1
        R.append(j)
    return [float(T[i]) for i in R]
def muro(p, x0, x1, h, c, mat='reboco', e=.14, capa=0xa9a59b, y0=-.5, z=0, sol=1): # pano corrido com capa; frente e fundo
    L = x1 - x0; 
    if L < .06: return
    with p.em(mv(x0, 0, z)):
        X = cortes(p, L); p.mat(mat, c, 11 if mat == 'reboco' else None, 9, h if mat == 'reboco' else 99); a = lambda y, z: np.array([[(x, y, z)] for x in X])
        for (ya, za), (yb, zb) in (((y0, 0), (h, 0)), ((h, -e), (y0, -e))): A = np.array([[(x, ya, za), (x, yb, zb)] for x in X]); p.fita(A, X, [ya, yb])
        p.mat('concreto', capa) if capa else None; k = .03 if capa else 0; A = np.array([[(x, h - k, k), (x, h + k, k), (x, h + k, -e - k), (x, h - k, -e - k)] for x in X]) if capa else np.array([[(x, h, 0), (x, h, -e)] for x in X]); p.fita(A, X, np.arange(A.shape[1]) * .06, lisoj=0); p.mat(mat, c, 11 if mat == 'reboco' else None)
        for x, s in ((0, 0), (L, 1)): q = [(x, y0, -e), (x, y0, 0), (x, h, 0), (x, h, -e)]; p.quad(*(q if not s else [q[1], q[0], q[3], q[2]]))
        if sol: solidos(p, L, -e, 0, h)
def solidos(p, L, z0, z1, h, passo=7.): n = max(1, math.ceil(L / passo)); [solido(p, L * i / n, L * (i + 1) / n, z0, z1, -.8, h) for i in range(n)]
def grade2(p, x0, x1, y0, y1, c, tipo='v', z=-.07, U=2.): # gradil: v varas, l lanças, h réguas, x quadros em xis, a arcos, d duplo fino, t tela, w vidro, e ripa de madeira, r ripa larga fechada
    n, w, k = cabe(x1 - x0, U); y0, y1 = round(y0, 2), round(y1, 2)
    def vara(x, a, b, r=.009): fio(p, x, a, b, r * 1.35)
    def f():
        p.mat('liso', c); W = U; reg = lambda y, t=.018: p.cx(.03, W, y - t, y + t, -.014, .014, 0, 'ed')
        if tipo != 't': p.cx(-.03, .03, y0 - .1, y1 + .03, -.03, .03, 0, 'b')
        if tipo in 'vlxad': reg(y0 + .07); reg(y1 - (.1 if tipo != 'l' else .2))
        if tipo == 'v': [vara(x, y0 + .02, y1) for x in np.linspace(0, W, 17)[1:-1]]
        if tipo == 'd': [vara(x, y0 + .02, y1 if i % 2 else (y0 + y1) / 2, .007) for i, x in enumerate(np.linspace(0, W, 25)[1:-1])]; reg((y0 + y1) / 2, .012)
        if tipo == 'l':
            for x in np.linspace(0, W, 15)[1:-1]: vara(x, y0 + .02, y1 - .08); q = [(x - .022, y1 - .08), (x + .022, y1 - .08), (x, y1 + .07)]; p._p([(*t, .008) for t in q], [(0, 0, 1)] * 3, q, [(0, 1, 2)]); p._p([(*t, -.008) for t in q], [(0, 0, -1)] * 3, q, [(0, 2, 1)])
        if tipo in 'xa':
            m = 4; e = W / m; H = y1 - .1 - y0 - .07
            for i in range(m):
                vara(e * i, y0 + .07, y1 - .1) if i else None; A = (e * i, y0 + .07); B = (e * (i + 1), y1 - .1); pts = [[(A[0], A[1]), B], [(A[0], B[1]), (B[0], A[1])]] if tipo == 'x' else [[(e * (i + .5) + e * .46 * math.cos(t), y1 - .1 - H * .75 * math.sin(t)) for t in np.linspace(0, math.pi, 7)]]
                for q in pts:
                    for a, b in zip(q, q[1:]): d = nz([b[0] - a[0], b[1] - a[1]]) * .012; o = (-d[1], d[0]); t = [(a[0] - o[0], a[1] - o[1]), (b[0] - o[0], b[1] - o[1]), (b[0] + o[0], b[1] + o[1]), (a[0] + o[0], a[1] + o[1])]; t = t if (b[0] - a[0]) > 0 else t; r = [(*u, .006) for u in t]; N = np.cross(np.subtract(r[1], r[0]), np.subtract(r[3], r[0]))[2]; p.quad(*(r if N > 0 else r[::-1])); r = [(*u, -.006) for u in t]; p.quad(*(r[::-1] if N > 0 else r))
        if tipo == 'h': [p.cx(.03, W, y - .035, y + .035, -.01, .01, 0, 'ed') for y in np.linspace(y0 + .08, y1 - .05, max(3, round((y1 - y0) / .15)))]
        if tipo == 't': p.mat('zinco', 0x858a86); p.cx(-.03, .03, y0 - .3, y1 + .04, -.03, .03, 0, 'b'); [p.cx(0, W, y - .012, y + .012, -.012, .012, 0, 'ed') for y in (y0 + .04, y1)]; [vara(x, y0 + .04, y1, .003) for x in np.linspace(0, W, 14)[1:-1]]; [p.quad(*(q if s else q[::-1])) for y in np.linspace(y0 + .04, y1, 7)[1:-1] for q in ([(0, y - .004, 0), (W, y - .004, 0), (W, y + .004, 0), (0, y + .004, 0)],) for s in (0, 1)]
        if tipo == 'w': p.mat('tijovidro', 0x7f9896); p.cx(.04, W - .01, y0 + .04, y1, -.006, .006, 0, 'b')
        if tipo == 'e': [p.cx(x, x + .085, y0, y1 - (.0 if i % 2 else .05), -.012, .012, 0, 'b') for i, x in enumerate(np.arange(.05, W - .08, .165))]; reg(y0 + .2, .03); reg(y1 - .25, .03)
        if tipo == 'r':
            for s in (1, -1): q = [(.03, y0), (W, y0), (W, y1), (.03, y1)]; q = q if s > 0 else [q[1], q[0], q[3], q[2]]; p.mat('enrolar', c, 1); p.quad(*[(*t, .015 * s) for t in q], q)
    for i in range(n): p.peca(('gd', y0, y1, c, tipo, U), x0 + i * w, 0, z, f, esp(k))
    c_ = c if tipo != 't' else 0x858a86; p.peca(('gf', y0, y1, c_), x1, 0, z, lambda: (p.mat('liso', c_), p.cx(-.03, .03, y0 - .1, y1 + .03, -.03, .03, 0, 'b'))); return n
def portao2(p, x0, x1, h, c, tipo='v', z=-.07, folhas=2, aberto=0): # v varas, h réguas, r ripa fechada, c chapa em pé, m madeira, x tela em quadro; aberto = folhas abertas para dentro
    U = (1.75 if folhas == 2 else 3.4) if x1 - x0 > 1.6 else 1.1; w = (x1 - x0) / folhas; k = w / U; h = round(h, 1)
    def f():
        p.mat('liso', c); [p.cx(*q, -.02, .02, 0, 'b') for q in ((.02, .07, .08, h), (U - .07, U - .02, .08, h), (.07, U - .07, .08, .14), (.07, U - .07, h - .06, h))]
        if tipo in 'vx': [fio(p, q, .14, h - .06) for q in np.arange(.19, U - .1, .12)]; p.cx(.07, U - .07, h * .5 - .02, h * .5 + .02, -.012, .012, 0, 'ed')
        if tipo == 'x': [p.cx(.07, U - .07, y - .008, y + .008, -.008, .008, 0, 'ed') for y in np.arange(.3, h - .1, .15)]
        if tipo == 'h': [p.cx(.07, U - .07, y - .04, y + .04, -.012, .012, 0, 'ed') for y in np.arange(.24, h - .1, .13)]
        if tipo in 'rcm':
            for s in (1, -1): q = [(.07, .14), (U - .07, .14), (U - .07, h - .06), (.07, h - .06)]; q = q if s > 0 else [q[1], q[0], q[3], q[2]]; p.mat('madeira' if tipo == 'm' else 'enrolar', c, 1 if tipo == 'r' else 0); p.quad(*[(*t, .008 * s) for t in q], [(t[1], t[0]) for t in q] if tipo != 'r' else q)
    for i in range(folhas):
        x = x0 + i * w; ch = ('pt', U, h, c, tipo)
        if not aberto: p.peca(ch, x, 0, z, f, esp(k))
        else: p.peca(ch, x + (.03 if i == 0 else w - .03), 0, z - .05, f, mv(0, 0, 0, math.pi / 2) @ esp(k)); s_ = x + (.03 if i == 0 else w - .03); solido(p, s_ - .03, s_ + .03, z - .05 - w, z - .05, -.5, h)
    if not aberto: solido(p, x0, x1, z - .03, z + .03, -.5, h)
def sebe2(p, x0, x1, h=1.3, z=-.45, cor=0x26301a, passo=1.05): # cerca viva: miolo escuro e folhagem do jogo
    with p.em(mv(x0, 0, z + .2)): L = x1 - x0; X = cortes(p, L); p.mat('liso', cor); p.fita(np.array([[(x, -.3, 0), (x, h * .74, 0), (x, h * .74, -.4), (x, -.3, -.4)] for x in X]), X, [0, 1, 1.4, 2.4], lisoj=0); solidos(p, L, -.4, 0, h)
    m = max(1, round((x1 - x0) / passo)); [planta(p, 'sebe', x0 + (i + .5) * (x1 - x0) / m, z, round(h * (.96 + .06 * ((i * 7) % 3) / 2), 2)) for i in range(m)]
def premold(p, x0, x1, h, c=0xaaa69c, z=0): # muro de placas de cimento entre moirões
    n, w, k = cabe(x1 - x0, 2.2); h = round(h, 1)
    def f(): p.mat('concreto', c); p.cx(-.07, .07, -.4, h + .06, -.12, .02, 0, 'b'); m = max(2, round(h / .5)); [p.cx(.07, 2.2, h * i / m + .012 - (.3 if i == 0 else 0), h * (i + 1) / m, -.075, -.025, 0, 'edb') for i in range(m)]
    for i in range(n): p.peca(('pre', h, c), x0 + i * w, 0, z, f, esp(k))
    p.mat('concreto', c); p.cx(x1 - .07, x1 + .07, -.4, h + .06, z - .12, z + .02, 0, 'b')
    with p.em(mv(x0, 0, z)): solidos(p, x1 - x0, -.12, .02, h)
def piso(p, x0, x1, z0, z1, mt, c, y=.1, alvo=None, passo=4.): # piso do lote; alvo(x, z) = altura acima do chão quando ele não acompanha o terreno
    n, m = max(1, math.ceil((x1 - x0) / passo - .05)), max(1, math.ceil((z1 - z0) / passo - .05)); X, Z = np.linspace(x0, x1, n + 1), np.linspace(z1, z0, m + 1); P = [(x, alvo(x, z) if alvo else y, z) for x in X for z in Z]; p.mat(mt, c); p._p(P, [(0, 1, 0)] * len(P), [(q[0], -q[2]) for q in P], [t for i in range(n) for j in range(m) for a in (i * (m + 1) + j,) for t in ((a, a + m + 1, a + m + 2), (a, a + m + 2, a + 1))])
# ---------- miudezas ----------
def caixadagua2(p, x, y, z, tipo=0): # 0 azul de plástico, 1 fibrocimento cinza, 2 torre pequena de alvenaria fica por conta de plat()
    def f(): p.mat('liso' if not tipo else 'concreto', (0x2f6fb0, 0xa3a199)[tipo]); p.tubo([(0, 0, 0), (0, .85, 0)], [.55, .66], 10); p.tubo([(0, .85, 0), (0, .93, 0), (0, 1.05, 0)], [.7, .7, .1], 10)
    p.peca(('cx', tipo), x, y, z, f)
def antena2(p, x, y, z, tipo=0): # 0 parabólica de parede, 1 espinha no mastro
    def f():
        if tipo: p.mat('zinco', 0x8e9395); p.cx(-.02, .02, -.3, 2., -.02, .02, 0, 'b'); p.cx(-.7, .7, 1.85, 1.88, -.012, .012, 0); [p.cx(q - .008, q + .008, 1.86, 1.88, -.3, .3, 0) for q in (-.6, -.35, -.1, .15, .4, .65)]
        else: t = np.linspace(0, 2 * math.pi, 11); A = np.array([[(math.cos(a) * .42 * q * 1.15, math.sin(a) * .42 * q * .9, .28 + d) for q, d in ((0, 0), (.6, .04), (1, .12))] for a in t]); p.mat('liso', 0xb4b7b6); p.fita(A, t, [0, .2, .4], inv=1); p.fita(A - [0, 0, .015], t, [0, .2, .4]); p.mat('zinco', 0x8e9395); p.cx(-.02, .02, -.4, 0, 0, .27, 0); p.cx(-.012, .012, -.38, -.35, .27, .65, 0)
    p.peca(('ant', tipo), x, y, z, f)
def arcond(p, x, y, z):
    def f(): p.mat('liso', 0xdfe0dc); p.cx(-.4, .4, 0, .55, .1, .4, 0, ''); p.mat('borracha', 0x2a2d2e); p.disco(-.1, .28, .402, .22, 10); p.mat('alu', 0xb9bbb9); p.cx(-.33, .13, .27, .29, .402, .41, 0, 't'); [p.cx(s - .018, s + .018, -.05, 0, 0, .4, 0, 't') for s in (-.28, .28)]
    p.peca(('ac',), x, y, z, f)
def medidor2(p, x, y, z=0):
    def f(): p.mat('liso', 0xc9c9c2); p.cx(-.18, .18, -.25, .25, 0, .1, 0, 't'); p.mat('vidro', 0xffffff, 41.5, .2, .2); p.quad((-.1, .02, .104), (.1, .02, .104), (.1, .18, .104), (-.1, .18, .104)); p.mat('zinco', 0xa9adad); p.cx(-.02, .02, .25, 1.4, .02, .06, 0, 't')
    p.peca(('med',), x, y, z, f)
def lixeira(p, x, z): # cesto de ferro no poste, na beira do lote
    def f(): p.mat('liso', 0x4a5a50); p.cx(-.03, .03, -.3, .95, -.03, .03, 0, 'b'); p.cx(-.3, .3, .95, .98, -.2, .2, 0); [p.cx(*q, 0) for q in ((-.3, .3, 1.28, 1.31, .18, .2), (-.3, .3, 1.28, 1.31, -.2, -.18), (-.3, -.28, 1.28, 1.31, -.18, .18), (.28, .3, 1.28, 1.31, -.18, .18))]; [p.cx(a - .008, a + .008, .98, 1.28, b - .008, b + .008, 0, 'cb') for a in (-.29, -.1, .1, .29) for b in (-.19, .19)]
    p.peca(('lix',), x, 0, z, f)
def varal(p, x, z, w=3.2, ry=0): # dois paus, fios e roupa sem estampa
    def f():
        p.mat('madeira', 0x7a6a58); [p.cx(a - .04, a + .04, -.4, 1.75, -.04, .04, 0, 'b') for a in (0, w)]; p.mat('zinco', 0xb9bbbb); [p.cx(0, w, y, y + .01, -.005, .005, 0, 'ed') for y in (1.7,)]
        for a, l, h, c in ((.3, .5, .7, 0xd8d4c8), (1., .45, .55, 0x6f8aa3), (1.65, .7, .8, 0xc6b7a2), (2.5, .4, .6, 0x9c5f56)): p.mat('liso', c); q = [(a, 1.7 - h, .006), (a + l, 1.7 - h, .006), (a + l, 1.7, .006), (a, 1.7, .006)]; p.quad(*q); p.quad(*[(t[0], t[1], -.006) for t in (q[1], q[0], q[3], q[2])])
    p.peca(('var', w), x, 0, z, f, mv(0, 0, 0, ry))
# pilar de varanda: 0 quadrado de alvenaria, 1 redondo, 2 madeira, 3 ferro
def pilar(p, x, z, y0, y1, c, tipo=0): a = round(math.ceil((y1 - y0) * 10 - .01) / 10, 1); p.peca(('pil', a, c, tipo), x, y1 - a, z, lambda: pilar_(p, 0, 0, 0, a, c, tipo))
def pilar_(p, x, z, y0, y1, c, tipo):
    if tipo == 1: p.mat('reboco', c, 3); p.tubo([(x, y0, z), (x, y1, z)], .13, 8)
    else: r = (.13, 0, .065, .035)[tipo]; p.mat(('reboco', '', 'madeira', 'liso')[tipo], c, 3 if not tipo else None); p.cx(x - r, x + r, y0, y1, z - r, z + r, 0, 'bc')
def descida2(p, x, h, z=0, c=BR): a = round(h, 1); p.peca(('desc', a, c), x, h - a, z, lambda: (p.mat('liso', c), p.cx(-.04, .04, 0, a, .03, .11, 0, 'tb'), p.cx(-.04, .04, a - .08, a, .11, .5, 0, 't'))) # tubo da calha
def toldo2(p, x, y, w, c): # lona curta em cima da janela
    w = round(w, 1); f = lambda: (p.mat('liso', c), p.quad((0, -.35, .75), (w, -.35, .75), (w, .12, 0), (0, .12, 0)), p.quad((0, .1, 0), (w, .1, 0), (w, -.37, .75), (0, -.37, .75)), p.quad((0, -.52, .75), (w, -.52, .75), (w, -.35, .75), (0, -.35, .75)), p.quad((w, -.52, .749), (0, -.52, .749), (0, -.35, .749), (w, -.35, .749)))
    p.peca(('told', w, c), x, y, 0, f)
def solar(p, x, y, z, inc): # placa no telhado que desce para a rua
    def f(): p.mat('borracha', 0x1c2430); a = inc; p.quad((-1, .12, .0), (1, .12, .0), (1, .12 + 1.6 * math.sin(a), -1.6 * math.cos(a)), (-1, .12 + 1.6 * math.sin(a), -1.6 * math.cos(a))); p.mat('alu', 0xb9bdbd); [p.cx(s - .02, s + .02, .02, .13, -.04, 0, 0) for s in (-1, 0, 1)]
    p.peca(('sol', round(inc, 2)), x, y, z, f)
def chamine(p, x, y, z, h=1.2, c=0x9c6a52): p.mat('tijolo', c); p.cx(x - .25, x + .25, y - .8, y + h, z - .25, z + .25, 0, 'b'); p.mat('concreto', 0x8f8b82); p.cx(x - .32, x + .32, y + h, y + h + .08, z - .32, z + .32, 0)
def telheiro(p, x0, x1, z0, z1, h=2.4, cor=0x9a9891, post=0x6b5644, y=0): # telheiro de quintal
    meia(p, x0, x1, z0, z1, h + y, .35, .2, cor, 'fibro', 0, 1, 0); [pilar(p, x, z, -.5, h + y + (.3 if z > (z0 + z1) / 2 else .02), post, 2) for x in (x0 + .08, x1 - .08) for z in (z0 + .08, z1 - .08)]
    for x in (x0 + .08, x1 - .08): solido(p, x - .1, x + .1, z1 - .18, z1 + .02, -.5, h)
