# Rua João Fuchter, lado esquerdo e margem do rio (o direito está em q_fuchterb.py), da rotatória da Ponte Rosiney (s=0) à Rua Munster (s=230), pela ficha joao_fuchter.json (Street View de junho de 2025) e a aérea do Estado.
# s corre pelo eixo G do jogo (a rua tem duas curvas leves); o = distância do eixo; 'e' = esquerda de quem sobe. No lote, x = metros da esquerda de quem olha a frente, z=0 na linha da frente, negativo para o fundo.
from leve import *
TIRA = [[288.1, 180.5], [289.3, 165.4], [283.7, 166.8], [286.9, 154.4], [358.9, 193.1], [388.3, 197.9], [371.4, 185.8], [452.9, 197.2], [433.8, 189.0], [421.0, 189.3], [418.6, 203.3], [433.5, 206.0], [447.9, 208.3], [460.7, 210.7]]
OBRAS = []; BC, TB, AL = 0xe4e4e0, 'liso', 0xd6d8d6
esc = lambda c, k: sum(min(255, int((c >> s & 255) * k)) << s for s in (16, 8, 0)); tom = esc
# ---------- lugar ----------
G = [(252, 183.9), (265, 187.5), (317, 198.9), (330.7, 200), (344.6, 202.1), (400.9, 213.4), (477.2, 228.7)]; NO = np.cumsum([0] + [math.dist(a, b) for a, b in zip(G, G[1:])])
def eixo(s, o): i = int(np.clip(np.searchsorted(NO, s, 'right') - 1, 0, len(G) - 2)); a, b = np.array(G[i]), np.array(G[i + 1]); d = (b - a) / np.linalg.norm(b - a); return a + d * (s - NO[i]) + np.array([d[1], -d[0]]) * o
def relevo(): # o chão do jogo, para a obra saber onde a rua está em relação ao piso dela
    import gzip; b = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../game/data/height.bin'), 'rb').read(); b = gzip.decompress(b) if b[0] == 31 else b; N = 2049; h = np.frombuffer(b, np.uint8)[:2 * N * N].astype(int); e = h[:N * N] + (h[N * N:] << 8); return np.cumsum(np.cumsum(np.where(e & 1, -(e >> 1) - 1, e >> 1).reshape(N, N), 1), 0) / 50
HH = relevo()
def alt(x, z): u, v = (x + 4296) / 4, (z + 3196) / 4; i, j = int(u), int(v); a, b = u - i, v - j; return (HH[j, i] * (1 - a) + HH[j, i + 1] * a) * (1 - b) + (HH[j + 1, i] * (1 - a) + HH[j + 1, i + 1] * a) * b
def poe(nome, lado, s0, s1, o, D, fn, **k): # como Rua.poe, mas pelo eixo curvo; p.g(x, z) = altura do chão medida do piso da obra
    q = lambda s: [round(float(v), 3) for v in eixo(s, o if lado == 'e' else -o)]; a, b = (q(s0), q(s1)) if lado == 'e' else (q(s1), q(s0)); L = math.dist(a, b); d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; w = lambda x, z: alt(a[0] + d[0] * x - d[1] * z, a[1] + d[1] * x + d[0] * z)
    hs = [w(*v) for v in ((0, 0), (L, 0), (0, -D), (L, -D), (L / 2, 0))]; y0 = max(hs[4] + .19, min(hs) + (max(hs) - min(hs)) * .7 + .12) + k.get('alt', 0)
    def f(p): p.g = (lambda x, z: 0) if k.get('cola') else (lambda x, z: w(x, z) - y0); fn(p)
    OBRAS.append(dict(nome=nome, a=a, b=b, L=L, D=D, fn=f, **k))
# ---------- peças (de q_rohern, q_junhosul, q_wessler e q_teofana2) ----------
def barro(c): l = lambda v: ((v / 255 + .055) / 1.055) ** 2.4; g = lambda v: round(255 * (1.055 * min(1, v) ** (1 / 2.4) - .055)); a, b, d = (l(c >> s & 255) for s in (16, 8, 0)); return g(a * .7) << 16 | g(b * 2.5) << 8 | g(d * 4.6)
_telha, _cume = casas.telha, casas.cumeeira
def telha(p, a, b, c, d, cor=0xffffff, mt='telha'): _telha(p, a, b, c, d, barro(cor) if mt == 'telha' else cor, mt)
def cumeeira(p, a, b, cor=0xffffff): _cume(p, a, b, barro(cor))
casas.telha, casas.cumeeira = telha, cumeeira
AC = AL
def pau(p, a, b, w, z, t=.08): # caibro no plano da fachada, de a até b
    d = math.dist(a, b)
    with p.em(mv(a[0], a[1], z) @ giro(math.atan2(b[1] - a[1], b[0] - a[0]))): p.cx(0, d, -w / 2, w / 2, -t, 0)
def sulcos(p, x0, x1, y0, y1, c, vs=(), z=0, passo=.21): # junta das tábuas em pé: risco fino que respeita os vãos
    p.mat(TB, esc(c, .66))
    for x in np.arange(x0 + passo * .7, x1 - .05, passo):
        y = y0
        for v in sorted((v for v in vs if v['x'] - .03 < x < v['x'] + v['w'] + .03), key=lambda v: v['y']):
            if v['y'] - y > .05: p.quad((x - .011, y, z + .006), (x + .011, y, z + .006), (x + .011, v['y'], z + .006), (x - .011, v['y'], z + .006))
            y = v['y'] + v['h']
        if y1 - y > .05: p.quad((x - .011, y, z + .006), (x + .011, y, z + .006), (x + .011, y1, z + .006), (x - .011, y1, z + .006))
def frontao(p, x0, x1, y, h, c, z=.01, diag=0, passo=.21): # oitão de tábuas: em pé ou em espinha de peixe
    xm, w = (x0 + x1) / 2, (x1 - x0) / 2; h -= .06; p.mat(TB, c); p._p([(x0, y, z), (x1, y, z), (xm, y + h, z)], [(0, 0, 1)] * 3, [(x0, y), (x1, y), (xm, y + h)], [(0, 1, 2)]); p.mat(TB, esc(c, .66)); z += .006
    if not diag:
        for x in np.arange(x0 + .3, x1 - .2, passo): t = h * (1 - abs(x - xm) / w); p.quad((x - .011, y, z), (x + .011, y, z), (x + .011, y + t, z), (x - .011, y + t, z))
        return
    for q in np.arange(.2, w - .1, passo * 1.35):
        a = -max(0, (q - h) / (1 - h / w)); A, B = (a, y + q + a), (-q, y); g = .014
        for s in (1, -1): P = [(xm + s * A[0], A[1] + g, z), (xm + s * B[0] - s * g, B[1], z), (xm + s * B[0] + s * g, B[1], z), (xm + s * A[0], A[1] - g, z)]; p.quad(*(P if s > 0 else P[::-1]))
def folha_v(p, x, y, w, h, c, z=.0): # folha de veneziana de madeira
    def f():
        p.mat(TB, c); l = .055; [p.cx(*q, 0, .04, 0, 't') for q in ((0, l, 0, h), (w - l, w, 0, h), (l, w - l, 0, l), (l, w - l, h - l, h), (l, w - l, h * .5 - .03, h * .5 + .03))]; p.mat(TB, esc(c, .84)); p.quad((l, l, .008), (w - l, l, .008), (w - l, h - l, .008), (l, h - l, .008)); p.mat(TB, c); n = max(6, round(h / .1)); g = (h - 2 * l) / n
        [p.quad((l, l + k * g, .03), (w - l, l + k * g, .03), (w - l, l + (k + .8) * g, .012), (l, l + (k + .8) * g, .012)) for k in range(n)]
    p.peca(('fv', round(w, 2), round(h, 2), c), x, y, z, f)
def aro(p, x, y, w, h, c, m=.07, z=0): p.mat(TB, c); [p.cx(*q, z, z + .035, 0, 't') for q in ((x - m, x, y - m, y + h + m), (x + w, x + w + m, y - m, y + h + m), (x, x + w, y - m, y), (x, x + w, y + h, y + h + m))]
def fechada(p, x, y, w, h, c, z=0): folha_v(p, x, y, w / 2, h, c, z + .005); folha_v(p, x + w / 2, y, w / 2, h, c, z + .005); aro(p, x, y, w, h, esc(c, .85), .06, z) # janela com as duas folhas fechadas
def aberta(p, x, y, w, h, c, z=0, c2=None): f = w * .52; folha_v(p, x - f - .03, y, f, h, c, z + .01); folha_v(p, x + w + .03, y, f, h, c2 or c, z + .01); aro(p, x, y, w, h, c, .05, z)
def beiral(p, x0, x1, y, h, z, b, c, w=.17): # tábua de beira do oitão, pintada
    xm = (x0 + x1) / 2; k = h / ((x1 - x0) / 2); p.mat(TB, c); pau(p, (x0 - b, y - k * b - .09), (xm, y + h - .09), w, z, .05); pau(p, (xm, y + h - .09), (x1 + b, y - k * b - .09), w, z, .05)
def est(x, y=1): return np.diag([x, y, 1., 1.])
def cruz(a, b): return float(a[0] * b[1] - a[1] * b[0])
def poli(p, pts, z, mt, c, s=1, sd=5, w=9, h=99): # chapa de contorno qualquer em pé, virada para a rua
    A = np.array(pts, float); F = [f if (cruz(A[f[1]] - A[f[0]], A[f[2]] - A[f[0]]) > 0) == (s > 0) else (f[0], f[2], f[1]) for f in orelhas(pts)]; p.mat(mt, c, sd, w, h); p._p([(x, y, z) for x, y in pts], [(0, 0, s)] * len(pts), pts, F)
def arcada(w, h, r, n=8): return [(0, 0), (w, 0)] + [(w / 2 + w / 2 * math.cos(a), h - r + r * math.sin(a)) for a in np.linspace(0, math.pi, n + 1)]
def janarco(p, x, y, w, h, r, cq=AC, ven=None, quad=0): # janela em arco: vidro com quadriculado ou venezianas fechadas
    def f():
        c = arcada(w, h, r); topo = lambda u: h - r + r * math.sqrt(max(0, 1 - ((u - w / 2) / (w / 2)) ** 2))
        if ven: poli(p, c, .02, 'madeira', ven); p.mat('madeira', tom(ven, .72)); [p.quad((a, b, .024), (e, b, .024), (e, b + .018, .024), (a, b + .018, .024)) for b in np.arange(.12, h - .08, .1) for q in [w / 2 * (1 if b < h - r else math.sqrt(max(0, 1 - ((b - h + r) / r) ** 2)))] for a, e in ((w / 2 - q + .05, w / 2 - .02), (w / 2 + .02, w / 2 + q - .05)) if e - a > .05]
        else: poli(p, c, .012, 'vidro', 0xffffff, 1, 123.5, w, h)
        p.mat('alu', cq); m = np.array(c + c[:1]); g = np.array([w / 2, h / 2]); i = g + (m - g) * [1 - .12 / w, 1 - .12 / h]; p.fita(np.array([[(*a, .045), (*b, .045)] for a, b in zip(m, i)]), np.arange(len(m)) * .2, [0, .06]); p.fita(np.array([[(*a, 0), (*a, .045)] for a in m]), np.arange(len(m)) * .2, [0, .045], lisoi=0)
        if quad: [p.cx(u - .014, u + .014, .05, topo(u) - .03, .013, .035, 0, 'tcb') for u in np.arange(quad, w - .1, quad)]; [p.cx(w / 2 - q, w / 2 + q, b - .014, b + .014, .013, .034, 0, 'ted') for b in np.arange(quad, h - .1, quad) for q in [w / 2 * (1 if b < h - r else math.sqrt(max(0, 1 - ((b - h + r) / r) ** 2)))]]
        p.mat('concreto', PEDRA); p.cx(-.06, w + .06, -.06, 0, 0, .08, 0, 't')
    p.peca(('arco', w, h, r, cq, ven, quad), x, y, 0, f)
def canto(p, x0, x1, y1, rx, ry, c, dp=.18, z=0): # arredonda os dois cantos de cima de um vão aberto
    t = np.linspace(0, math.pi / 2, 7)
    for x, s in ((x0, 1), (x1, -1)):
        q = [(x + s * rx * (1 - math.cos(a)), y1 - ry + ry * math.sin(a)) for a in t]; poli(p, [(x, y1 + .001)] + q, z + .003, 'reboco', c); poli(p, [(x, y1 + .001)] + q, z - dp, 'reboco', c, -1); p.mat('reboco', c); p.fita(np.array([[(a, b, z + .003), (a, b, z - dp)] for a, b in q]), t * rx, [0, dp], inv=s > 0)
def gradil(p, x0, x1, y0, y1, c, z=-.07, passo=.13, ponta=.0): # barras em pé: um módulo só, esticado; ponta = quanto a barra passa da travessa
    n = max(1, round((x1 - x0) / 2.2)); w = (x1 - x0) / n; h = 1.
    def f(): p.mat('liso', c); p.cx(-.03, .03, -.1, h, -.03, .03, 0, 'b'); [p.cx(.03, 2.17, q - .02, q + .02, -.02, .02, 0, 'ed') for q in (.09, h - .06 - ponta)]; [p.cx(q - .011, q + .011, 0, h, -.011, .011, 0, 'bc') for q in np.linspace(0, 2.2, round(2.2 / passo) + 1)[1:-1]]
    for i in range(n): p.peca(('gdl', c, passo, ponta), x0 + i * w, y0, z, f, est(w / 2.2, y1 - y0))
    p.mat('liso', c); p.cx(x1 - .03, x1 + .03, y0 - .1, y1, z - .03, z + .03, 0, 'b')
def portao(p, x0, x1, h, c, folhas=1, z=-.07, passo=.13): portao_(p, x0, x1, h, c, folhas, z, passo); solido(p, x0, x1, z - .06, z + .06, -1, h)
def bolota(p, x, z, r, c=0x4c6a2c, mt='grama'): # moita podada em bola
    def f():
        g = np.random.default_rng(4); a, b = np.linspace(0, 2 * math.pi, 9), np.linspace(.12, math.pi * .8, 6); k = g.uniform(.92, 1.08, (9, 6)); k[-1] = k[0]; p.mat(mt, c); p.fita(np.array([[(math.sin(v) * math.cos(u) * k[i, j], .75 + math.cos(v) * k[i, j], -math.sin(v) * math.sin(u) * k[i, j]) for j, v in enumerate(b)] for i, u in enumerate(a)]), a, b, inv=1)
    p.peca(('bola', c), x, 0, z, f, np.diag([r, r, r, 1.]))
def espelho(p, c=0x4a5c68, w=9, h=99): p.tp, p.cor = (14, .7, w, h), hx(c) # vidro escuro que reflete o céu
def plano(p, C, y, cima=1): # tampo ou forro de uma planta qualquer (x, z)
    g = lambda f: (C[f[1]][0] - C[f[0]][0]) * (C[f[2]][1] - C[f[0]][1]) - (C[f[1]][1] - C[f[0]][1]) * (C[f[2]][0] - C[f[0]][0]); F = [f if (g(f) < 0) == bool(cima) else (f[0], f[2], f[1]) for f in orelhas(C)]; p._p([(x, y, z) for x, z in C], [(0, 1 if cima else -1, 0)] * len(C), C, F)
def bojo(x0, x1, b, r, n=5, z0=0, esq=1, dir=1): # planta de volume saliente com canto redondo
    a = [i * math.pi / 2 / n for i in range(n + 1)]; E = [(x0 + r - r * math.cos(t), b - r + r * math.sin(t)) for t in a] if esq else [(x0, b)]; D = [(x1 - r + r * math.sin(t), b - r + r * math.cos(t)) for t in a] if dir else [(x1, b)]; return [(x0, z0)] + E + D + [(x1, z0)]
def corrida(p, C, y0, y1, fora=0): p.corre([(fora, y0), (fora, y1)], C, 0, 1, lisocam=1)
def volume(p, C, y0, y1, c, mt='reboco', cima=1, baixo=1): p.mat(mt, c, 3, 9, 99); corrida(p, C, y0, y1); cima and plano(p, C, y1); baixo and plano(p, C, y0, 0)
def carro(p, x, z, r, c, i=0, y=.06): # carro à venda, parado: silhueta com cabine, vidro e rodas, sem marca e sem placa
    alto = i % 2
    def f():
        h = .12 * alto; B_ = [(-2.0, .32), (2.02, .32), (2.05, .62), (1.95, .82 + h), (1.0, .95 + h), (-1.9, 1.0 + h), (-2.03, .7)]; T = [(1.0, .95 + h), (.35, 1.42 + h), (-1.35, 1.46 + h), (-1.88, 1.0 + h)]; F = orelhas(B_)
        for s in (1, -1):
            w = .84 * s; p.mat('alu', c); p._p([(a, b, w) for a, b in B_], [(0, 0, s)] * len(B_), B_, [f_ if s > 0 else f_[::-1] for f_ in F]); q = [(a, b, (.84 if b < 1.2 else .68) * s) for a, b in T]; q = q if s < 0 else q[::-1]; p.quad(*q); espelho(p, 0x2e363c, 2, 1); g = [(.72, 1.0 + h, .835), (.28, 1.36 + h, .72), (-1.22, 1.38 + h, .72), (-1.55, 1.04 + h, .835)]; g = [(a, b, (d + .015) * s) for a, b, d in g]; p.quad(*(g if s < 0 else g[::-1])); p.mat('alu', c); p.cx(-.46, -.38, 1.0 + h, 1.42 + h, *sorted((.72 * s, .86 * s)), 0, 'cb')
            for a in (-1.25, 1.3): 
                with p.em(mv(a, .32, .80 * s, 0 if s > 0 else math.pi)): p.mat('borracha', 0x151617); p.tubo([(0, 0, -.12), (0, 0, .06)], .32, 12, 0, 1); p.mat('alu', 0xaeb2b4); p.disco(0, 0, .07, .2, 8)
        def sobe(P, W, m):
            for (a, b), (d, e), wa, wb in zip(P, P[1:], W, W[1:]): m(); p.quad((a, b, wa), (a, b, -wa), (d, e, -wb), (d, e, wb))
        pin = lambda: p.mat('alu', c); sobe(B_[1:5], [.84] * 4, pin); sobe(T[:2], [.8, .68], lambda: espelho(p, 0x2e363c, 2, 1)); sobe(T[1:3], [.68, .68], pin); sobe(T[2:4], [.68, .8], lambda: espelho(p, 0x2e363c, 2, 1)); sobe([B_[5], B_[6], B_[0]], [.84] * 3, pin)
        p.mat('luz', 0xe9ebea); [p.cx(1.93, 2.06, .64, .78, *sorted((s * .5, s * .8))) for s in (1, -1)]; p.mat('liso', 0x9a1f1f); [p.cx(-2.04, -1.93, .72, .9, *sorted((s * .58, s * .82))) for s in (1, -1)]
    p.peca(('carro', c, alto), x, y, z, f, mv(0, 0, 0, r)); C, S = abs(math.cos(r)), abs(math.sin(r)); solido(p, x - 2 * C - .8 * S, x + 2 * C + .8 * S, z - 2 * S - .8 * C, z + 2 * S + .8 * C, 0, 1.4)
def cano_(p, c, pts, r=.022, h=.95, n=2): # corrimão de tubo: montantes e barras corridas por pontos (x, y do pé, z)
    p.mat('liso', c); [p.cx(x - r, x + r, y - .1, y + h, z - r, z + r, 0, 'b') for x, y, z in pts]; [p.tubo([(x, y + h * k / n, z) for x, y, z in pts], r, 4) for k in range(1, n + 1)]
def folhas_(p, x, z, y, n, r, alto, queda, sem=1, larg=.17, c=(0x3d5a2e, 0x4a6a36, 0x33502a)): # touceira de folhas em arco (de q_junhonw.py)
    g = np.random.default_rng(sem)
    for i in range(n):
        a = i * 2.4 + float(g.uniform(-.2, .2)); k = float(g.uniform(.75, 1.08)); e = float(g.uniform(.5, 1.25)); C, S = math.cos(a), math.sin(a); p.mat('grama', c[i % 3]); A = []
        for t, w in ((0, .25), (.35, 1), (.7, .85), (1, .08)): d = r * k * t; h = y + alto * k * e * math.sin(t * 1.9) / .95 - queda * t * t; w *= larg / 2; A.append([(x + C * d - S * w, h, z + S * d + C * w), (x + C * d + S * w, h - w * .3, z + S * d - C * w)])
        p.fita(np.array(A), [0, .3, .6, 1], [0, .2]); p.fita(np.array(A) - [0, .006, 0], [0, .3, .6, 1], [0, .2], inv=1)
def cica(p, x, z, k=1., sem=1, y=0): p.peca(('cica', sem), x, y, z, lambda: (cano(p, 0x5d4a38, [(0, -.1, 0), (0, .4, 0)], .15, 6, 'madeira'), folhas_(p, 0, 0, .38, 17, 1.2, .8, .55, sem)), mv(0, 0, 0, x * 3) @ np.diag([k, k, k, 1.]))
def cano(p, c, pts, r, n=5, mt='liso', liso=0): p.mat(mt, c); p.tubo(pts, r, n, liso)
def mamoeiro(p, x, z, h, sem): # tronco fino, folhas de palma em leque e os mamões
    g = np.random.default_rng(sem); p.mat('madeira', 0x8c8069); p.tubo([(x, -.3, z), (x + .05, h * .5, z), (x, h, z)], [.09, .075, .055], 6)
    for i in range(14):
        a = i * 2.4 + float(g.uniform(-.2, .2)); r = float(g.uniform(.65, 1.1)); y = h + .15 - (i / 14) * .75; e = np.array([x + math.cos(a) * r, y + .22 - i * .02, z - math.sin(a) * r]); p.mat('grama', 0x6f8a48); p.tubo([(x, y - .1, z), tuple(e)], .014, 3); P = [e]
        for k in range(15): t = a + (k - 7) * .4; q = .46 if k % 2 else .2; P.append(e + [math.cos(t) * q, -.09 - (.13 if k % 2 else 0), -math.sin(t) * q])
        F = [(0, k, k + 1) for k in range(1, 15)]; p.mat('grama', [0x9ab868, 0x86a65c, 0xaebc70][i % 3]); p._p(P, [(0, 1, 0)] * 16, [(q[0], q[2]) for q in P], F); p._p(P, [(0, 1, 0)] * 16, [(q[0], q[2]) for q in P], [(a_, c_, b_) for a_, b_, c_ in F])
    p.mat('liso', 0x7d8f45); [p.tubo([(x + .11 * math.cos(k * 1.9), h - .3 - k * .07, z + .11 * math.sin(k * 1.9)), (x + .12 * math.cos(k * 1.9), h - .48 - k * .07, z + .12 * math.sin(k * 1.9))], [.05, .07], 5, 0, 1) for k in range(5)]
def cipreste(p, x, z, h, r):
    n, m = 12, 10; g = np.random.default_rng(7); f = np.linspace(0, 2 * math.pi, n); t = np.linspace(0, 1, m); a = g.random((n, m)) * .35 + .8; a[-1] = a[0]; k = lambda q: r * (math.sin(min(1, q * 3.2 + .25) * 1.57) * (1 - q ** 2.2) + .03)
    def q(): p.mat('grama', 0x5a6a48); p.fita(np.array([[(math.cos(b) * k(u) * a[i, j], .25 + u * h, -math.sin(b) * k(u) * a[i, j]) for j, u in enumerate(t)] for i, b in enumerate(f)]), f, t * h, lisoi=0, lisoj=0); p.mat('madeira', 0x5a4636); p.tubo([(0, -.4, 0), (0, .8, 0)], .09, 6)
    p.peca(('cip', h, r), x, 0, z, q); solido(p, x - .25, x + .25, z - .25, z + .25, -1, h)
# ---------- peças desta quadra ----------
VD = 0xdad9d2 # veneziana e esquadria branca envelhecida
def Jv(x, y, w, h, **k): return dict(dict(t='j', x=x, y=y, w=w, h=h, n=2, cq=AL, fino=1), **k)
def Je(x, y, w, h, **k): return Jv(x, y, w, h, **{**dict(cq=0x33373a), **k}) # caixilho escuro
def cheio(p, x0, x1, D, h, vazios=(), z=0): # paredes que param o boneco; vazios = (xa, xb, fundura) das varandas em que ele pode entrar
    f = max([v[2] for v in vazios] or [0]); solido(p, x0, x1, -D, z - f, -1.5, h); x = x0
    for a, b, d in sorted(vazios):
        if a - x > .06: solido(p, x, a, z - f, z, -1.5, h)
        if f - d > .06: solido(p, a, b, z - f, z - d, -1.5, h)
        x = b
    if f and x1 - x > .06: solido(p, x, x1, z - f, z, -1.5, h)
def degraus(p, x0, x1, z=0, c=0xaaa59a, piso=.28): # do piso da casa até o chão de verdade
    n = max(1, math.ceil(-p.g((x0 + x1) / 2, z + .6) / .19)); p.mat('concreto', c); [p.cx(x0, x1, -1.8, -.19 * i - .03, z + piso * i, z + piso * (i + 1), 0, 'bt') for i in range(n)]
def rodape(p, x0, x1, D, h, c, z=0, y0=-1.8): p.mat('reboco', c); p.cx(x0 - .025, x1 + .025, y0, h, -D - .025, z + .025, 0, 'b') # faixa de baixo, por fora
def pilar(p, x, z, h, c, r=.12, mt='reboco', y0=-1.6): p.mat(mt, c); p.cx(x - r, x + r, y0, h, z - r, z + r, 0, 'b'); solido(p, x - r, x + r, z - r, z + r, y0, h)
def guarda(p, x0, x1, c, h=.95, z=-.08, passo=.13): gradil(p, x0, x1, .08, h, c, z, passo); solido(p, x0, x1, z - .06, z + .06, -1, h)
def cercado(p, x0, x1, h, base, c=BC, cb=0xb9b5aa, mt='casca', ponta=0, passo=.13, capa=None): # mureta com gradil em cima
    mureta(p, x0, x1, base, cb, mt, e=.15, passo=2.5, capa=capa); gradil(p, x0, x1, base + .04, h, c, -.075, passo, ponta); solido(p, x0, x1, -.17, .02, -1, h)
def virada(p, x, z0, z1, dir=1): # lugar da cerca que dobra a esquina: x corre da rua para o fundo (dir=1, ponta direita) ou do fundo para a rua (dir=0)
    return p.em(mv(x, 0, z0, math.pi / 2) if dir else mv(x, 0, z1, -math.pi / 2))
def lapide(p, x, z, r, h, c): p.mat('pedra', c); p.tubo([(x, -.2, z), (x, h, z)], [r, r * .92], 10); p.mat('grama', 0x7a8a50); p.tubo([(x, h - .05, z), (x, h + .01, z)], [r * .8, r * .78], 10, 0, 1) # canteiro redondo de pedra
def flores(p, x, y, z, rx, ry, n, cs, sem=1, t=.11): # florada: pétalas grandes soltas por fora da copa
    r = np.random.default_rng(sem)
    for i in range(n):
        a, b = float(r.uniform(0, 6.28)), float(r.uniform(-.25, 1.35)); k = float(r.uniform(.82, 1.08)); d = np.array([math.cos(a) * math.cos(b), math.sin(b), math.sin(a) * math.cos(b)]); o = np.array([x, y, z]) + d * [rx * k, ry * k, rx * k]; u = nz(np.cross(d, r.normal(size=3))) * t; v = nz(np.cross(d, u)) * t; p.mat('liso', cs[i % len(cs)]); p.quad(o - u, o - v, o + u, o + v)
def quaresmeira(p, x, z, s, sem): planta(p, 'ligustro', x, z, s, 1); flores(p, x, 3.75 * s, z, 1.95 * s, 1.75 * s, 230, (0x7d4a92, 0x91599f, 0x6b3c86, 0xa36fae), sem, .13)
def tufos(p, x0, x1, z0, z1, n, sem=1, s=(.6, 1.1), t=('tufo', 'tufo', 'touceira')): r = np.random.default_rng(sem); [planta(p, t[i % len(t)], float(r.uniform(x0, x1)), float(r.uniform(z0, z1)), round(float(r.uniform(*s)), 2)) for i in range(n)]
def simples(c, h, inc, tel, fr, fs, ls=(), b=.5): # casa dos fundos: telhado da aérea, parede sem referência
    def f(p): L, D = p.L, p.D; corpo(p, 0, L, -D, 0, h, c, fs, *[[dict(v, t='s', cq=0xd4d2ca) for v in ls]] * 2, suj=.7); duas_aguas(p, 0, L, -D, 0, h, inc, b, tel, 'telha', c, fr, 0x5a4a3e); solido(p, 0, L, -D, 0, -1, h)
    return f
def oitao_(p, x0, x1, y, h, c, z=.012): poli(p, [(x0, y), (x1, y), ((x0 + x1) / 2, y + h - .06)], z, 'reboco', c) # empena pintada de outra cor
def caixa(p, x, y=.95, c=0xd9d8d2): p.mat('liso', c); p.cx(x - .16, x + .16, y, y + .3, -.22, .03); p.mat('borracha', 0x3a3d40); p.cx(x - .11, x + .11, y + .2, y + .225, .03, .036, 0, 't') # caixa de correio
def lixo(p, x, z=.45, c=0x8e9296): # cesto de lixo de grade no poste, na calçada
    def f(): p.mat('zinco', c); p.tubo([(0, 0, 0), (0, 1.0, 0)], .025, 5); [p.tubo([(u * .3, 1.0, v * .22), (u * .34, 1.45, v * .26)], .012, 4) for u in (-1, 1) for v in (-1, 1)]; [p.cx(-.33, .33, y, y + .02, -.25, .25, 0) for y in (1.0,)]; [p.cx(-.35, .35, y, y + .02, k * .25 - .01, k * .25 + .01, 0) for y in (1.2, 1.43) for k in (-1, 1)]; [p.cx(k * .34 - .01, k * .34 + .01, y, y + .02, -.25, .25, 0) for y in (1.2, 1.43) for k in (-1, 1)]
    p.peca(('lixo',), x, 0, z, f); solido(p, x - .3, x + .3, z - .22, z + .22, -1, 1.4)
def medidores(p, x, y, n=2): p.mat('alu', 0xb9bcbb); p.cx(x, x + .42 * n, y, y + .55, -.02, .07, 0, 't'); p.mat('tijovidro', 0x2b3436); [p.cx(x + .42 * i + .1, x + .42 * i + .32, y + .22, y + .44, .07, .078, 0, 't') for i in range(n)]
def chao_lote(p, grama, piso=(), y=.05): # grama = (x0, x1, z0, z1)...; piso = (x0, x1, z0, z1, material, cor)...
    [tapete(p, *q, 'grama', 0xffffff, y, 3.2) for q in grama]; [tapete(p, *q[:4], q[4], q[5], y + .012, 3) for q in piso]
# ---------- e1: terreno vago da rotatória ----------
def vago1(p): # dois outdoors sobre postes escuros e moirões brancos baixos, sem arame
    L = p.L
    def pal(): p.mat('caiado', 0xdedcd4); p.cx(-.07, .07, -.4, .75, -.07, .07, 0, 'b')
    for x in np.arange(.2, L, 1.75): p.peca(('mo',), x, 0, -.15, pal); solido(p, x - .08, x + .08, -.23, -.07, -1, .75)
    for k, x0 in enumerate((1.1, 8.7)):
        p.mat('madeira', 0x4b3a2d); [(p.cx(x0 + x - .1, x0 + x + .1, -.6, 5.0, -3.42, -3.2, 0, 'b'), solido(p, x0 + x - .1, x0 + x + .1, -3.42, -3.2, -1, 5)) for x in (.5, 2.5, 4.5, 6.5)]
        with p.em(mv(x0, 0, -3.1)):
            fx(p, 0x5a544c, 0, 7, 1.9, 4.9, -.1, .02, mt='alu')
            if not k: # provedor de internet: laranja e amarelo (nome não anotado na ficha)
                p.mat('liso', 0xd9742a); p.quad((.08, 1.98, .03), (6.92, 1.98, .03), (6.92, 4.82, .03), (.08, 4.82, .03)); poli(p, [(4.3, 1.98), (6.92, 1.98), (6.92, 4.82), (5.4, 4.82)], .036, 'liso', 0xe2b52e); recado(p, .5, 4.2, 3.3, 4.5, .036, 0x231f1c, 2); recado(p, .5, 3.4, 2.3, 2.9, .036, 0xe8e6e0, 1)
            else: # campanha da prefeitura
                p.mat('liso', 0xe2e1da); p.quad((.08, 1.98, .03), (6.92, 1.98, .03), (6.92, 4.82, .03), (.08, 4.82, .03)); p.mat('liso', 0x2f7a4b); p.quad((.08, 1.98, .036), (6.92, 1.98, .036), (6.92, 2.5, .036), (.08, 2.5, .036)); texto(p, 'IPTU 2025', 2.55, 3.15, .9, .036, 0x2f7a4b, larg=4.1, grosso=.012); recado(p, .6, 4.6, 2.7, 2.95, .036, 0x6b8f78, 1); poli(p, [(5.95 + .7 * math.cos(a), 3.65 + .7 * math.sin(a)) for a in np.linspace(0, 6.283, 17)[:-1]], .036, 'liso', 0x3d9460)
    tapete(p, 0, L, -26, -.2, 'grama', 0xe9dfc4, .05, 3.6); tufos(p, .5, L - .4, -24, -4, 34, 3, (.8, 1.7)); tufos(p, .3, L - .3, -2.6, -.4, 16, 4, (.5, .9), ('tufo',)); [planta(p, t, x, z, s, 1) for t, x, z, s in (('arb', 13.6, -9, .9), ('bana', 15, -17, .85), ('ligustro', 2.4, -21, .8), ('arb', 9.5, -22, 1.))]
# ---------- e2: sobrado branco de linhas curvas ----------
def laje_curva(p, x0, x1, zf, zt, y, e, r, c): C = [(x1, zt)] if 0 else bojo(x0, x1, zf, r, 5, zt); volume(p, C, y, y + e, c, 'reboco')
def curvo(p): # duas portas de vidro embaixo, sacada corrida em cima, pilar de pedra no meio e laje em balanço de pontas redondas
    L, D = p.L, p.D; c = 0xdcdad6; H = 6.7; y = 3.25
    corpo(p, 0, L, -D, 0, H, c, [Je(1.0, .02, 3.6, 2.4, n=3, ps=0), Je(7.3, .02, 3.5, 2.4, n=3, ps=0), Je(1.0, y + .06, 3.6, 2.35, n=3, ps=0), Je(7.3, y + .06, 3.5, 2.35, n=3, ps=0)], lados([Jv(3, 1.2, 1.4, 1, n=2), Jv(3, 4.5, 1.4, 1, n=2), Jv(8, 4.5, 1.6, 1.1, n=2)]), lados([Jv(4, 1.2, 1.2, 1, n=2), Jv(2.5, 4.5, 1.4, 1, n=2), Jv(8, 4.5, .8, .7, n=2)]), lados([Jv(2, 1.2, 1.4, 1), Jv(7, 1.2, 1.4, 1), Jv(2, 4.5, 1.4, 1), Jv(7, 4.5, 1.4, 1)]), suj=.4)
    laje_curva(p, -.15, L + .15, 1.75, -.02, y - .22, .24, 1.3, 0xd2d0ca); C = bojo(-.02, L + .02, 1.62, 1.2, 5, 0)
    for (xa, za), (xb, zb) in zip(C, C[1:]): # guarda-corpo escuro
        w = math.dist((xa, za), (xb, zb)); n = max(1, round(w / 1.9))
        with p.em(mv(xa, 0, za, math.atan2(-(zb - za), xb - xa))):
            for i in range(n): p.mat('tijovidro', 0x3a4246); p.cx(i * w / n + .02, (i + 1) * w / n - .02, y + .1, y + .98, -.012, .012)
            p.mat('alu', 0x2b2f32); p.cx(0, w, y + 1.0, y + 1.05, -.03, .03); [p.cx(i * w / n - .02, i * w / n + .02, y, y + 1.0, -.02, .02, 0, 'bc') for i in range(n + 1)]
    laje_curva(p, -.7, L + 1.1, 2.3, -D - .4, H, .3, 1.9, 0xb6b4ae); p.mat('reboco', c); p.cx(2.5, L - 2, H + .3, H + 1.0, -D + 2, -4, 0, 'b')
    p.mat('pedra', 0x8d8b86); p.cx(5.35, 6.55, -1.6, H, -.05, 1.95, 0, 'b'); solido(p, 5.35, 6.55, 0, 1.95, -1, H); [arandela(p, x, 2.0) for x in (.5, 11.3)]
    p.mat('reboco', c); p.cx(L - .3, L, 0, H, 0, 1.5, 0, 'tb'); solido(p, L - .3, L, 0, 1.5, -1, H); cheio(p, 0, L, D, H); degraus(p, .7, 5.0, 0); degraus(p, 7.0, 11.2, 0)
def frente2(p): # gradil branco de lanças, entrada comprida com pergolado à esquerda, bloco chumbo dos medidores e o cipreste
    L = p.L; portao(p, .25, 3.75, 1.35, BC, 2); p.mat('liso', BC); [p.cx(x - .06, x + .06, -.4, 1.5, -.14, -.02, 0, 'b') for x in (.14, 3.86)]; gradil(p, 3.95, L - 2.7, .08, 1.3, BC, -.075, .13, .12); mureta(p, 3.95, L - 2.7, .1, 0xd6d4ce, e=.16); solido(p, 3.95, L - 2.7, -.16, .02, -1, 1.3)
    p.mat('reboco', 0x4b4e52); p.cx(L - 2.6, L - .1, -.5, 1.75, -.5, .0, 0, 'b'); medidores(p, L - 2.2, .9, 3); solido(p, L - 2.6, L - .1, -.5, 0, -1, 1.7)
    chao_lote(p, [(4.1, L, -5, -.2)], [(.1, 3.9, -21, 0, 'ladrilho', 0xb0aaa0), (3.9, L - .2, -5.6, -4.9, 'ladrilho', 0xb0aaa0)]); cipreste(p, L - 1.1, -2.6, 5.6, .55)
    p.mat('madeira', 0x8a6848); [(p.cx(x - .07, x + .07, -.4, 2.6, z - .07, z + .07, 0, 'b'), solido(p, x - .07, x + .07, z - .07, z + .07, -1, 2.6)) for x in (.35, 3.5) for z in (-6.5, -9.6, -12.7)]; [p.cx(x - .06, x + .06, 2.6, 2.78, -13.1, -6.1) for x in (.35, 3.5)]; [p.cx(.0, 3.85, 2.78, 2.9, z - .035, z + .035) for z in np.arange(-13, -6.1, .62)]
    [planta(p, 'buxinho', x, -.8, .9) for x in (5, 6.6, 8.2, 9.8, 11.4)]; planta(p, 'palm', 8.5, -2.9, .42); tufos(p, 13, 16.5, -4, -.9, 5, 2, (.4, .6), ('azaleia',))
# ---------- e3 e e4: terrenos de capim ----------
def vago3(p): # capim aparado pela metade, aberto para a rua, muro cinza no fundo
    L = p.L; tapete(p, 0, L, -24.6, .05, 'grama', 0xffffff, .05, 3.6); tufos(p, .5, L - .5, -23.5, -.5, 80, 7, (.7, 1.5), ('tufo', 'tufo', 'tufo', 'touceira')); tufos(p, .3, L - .3, -24.3, -23, 26, 8, (1.0, 1.7), ('tufo', 'touceira'))
    with p.em(mv(0, 0, -24.8)): mureta(p, 0, L, 2.0, 0x99978f, 'concreto', e=.16, passo=2.6); solido(p, 0, L, -.18, .02, -1, 2)
def vago4(p): # capim alto e fechado, mais a placa de pedestre da esquina
    L = p.L; tapete(p, 0, L, -25, .05, 'grama', 0xf2ead0, .05, 3.6); r = np.random.default_rng(5); [planta(p, ('tufo', 'touceira', 'touceira')[i % 3], float(r.uniform(.7, L - .4)), float(r.uniform(-24, -.7)), round(float(r.uniform(1.0, 1.7)) * (1.5 if i % 3 == 0 else 1), 2)) for i in range(105)]; [planta(p, t, x, z, s, 1) for t, x, z, s in (('arb', 4, -14, .9), ('arb', 11, -19, 1.1), ('bana', 13, -22, .9))]; placaped(p, .45, -.25)
def placaped(p, x, z): # losango amarelo com a figura de quem atravessa
    p.mat('zinco', 0x9a9da0); p.tubo([(x, -.4, z), (x, 2.75, z)], .03, 6); solido(p, x - .05, x + .05, z - .05, z + .05, -1, 2.6)
    for g_ in (math.pi / 2, -math.pi / 2):
        with p.em(mv(x, 2.5, z, g_)): 
            with p.em(giro(math.pi / 4)): fx(p, 0x26282a, -.31, .31, -.31, .31, .032, .04); fx(p, 0xd3a326, -.28, .28, -.28, .28, .04, .046, t='t')
            p.mat('liso', 0x1c1d1f); p.disco(0, .17, .05, .05, 8); [pau(p, a, b, .055, .056, .006) for a, b in (((0, .1), (0, -.06)), ((0, -.05), (-.12, -.22)), ((0, -.05), (.1, -.22)), ((0, .07), (.13, -.02)), ((0, .07), (-.12, .0)))]
# ---------- e5: casa escondida no jardim ----------
def casa5(p): # telha clara, cumeeira paralela à rua, varanda baixa na frente
    L, D = p.L, p.D; c = 0xe0dccf; corpo(p, 0, L, -D, 0, 2.95, c, [Jv(1.2, .95, 1.6, 1.15), P_(4.4, .95, 2.1, pc=0x7a563c), Jv(7.6, .95, 1.8, 1.15, n=3)], lados([Jv(2, 1, 1.4, 1), Jv(6, 1, 1.4, 1)]), lados([Jv(3, 1, 1.4, 1)]), [], suj=.6); duas_aguas(p, 0, L, -D, 0, 2.95, 1.75, .6, 0xa9917a, parede_=c, frente=0, beira=0xdedbd2)
    telha(p, (1.2, 2.45, 2.5), (8.2, 2.45, 2.5), (8.2, 2.95, .1), (1.2, 2.95, .1), 0xa9917a); p.mat('madeira', 0xd9d4c8); p.quad((1.2, 2.86, .1), (8.2, 2.86, .1), (8.2, 2.36, 2.5), (1.2, 2.36, 2.5)); p.cx(1.2, 8.2, 2.3, 2.46, 2.4, 2.5); [pilar(p, x, 2.35, 2.35, 0xe2dfd6, .1) for x in (1.35, 4.7, 8.05)]; p.mat('ladrilho', 0xa58f7c); p.cx(1.2, 8.2, -1.6, -.04, 0, 2.5, 0, 'b'); cheio(p, 0, L, D, 3); degraus(p, 3.9, 5.8, 2.5)
def jardim5(p): # DESTAQUE da ficha: palmeira-imperial, quaresmeiras roxas, árvore de flor vermelha, tudo cheio; gradil branco e depois muro liso claro
    L = p.L; cercado(p, 0, 7.3, 1.35, .22, cb=0xd3d0c6); portao(p, 7.4, 8.4, 1.35, BC); cercado(p, 8.5, 14.2, 1.35, .22, cb=0xd3d0c6); portao(p, 14.3, 17.4, 1.35, BC, 2); caixa(p, 7.0, .95); mureta(p, 17.6, L, 1.9, 0xdad6cb, 'reboco', e=.17, passo=2.6); solido(p, 17.6, L, -.2, .02, -1, 1.9)
    chao_lote(p, [(0, 14.2, -6.3, -.2), (17.6, L, -20, -.2), (11.5, 17.6, -20, -7)], [(14.2, 17.6, -12, 0, 'concreto', 0xa8a297), (7.35, 8.45, -4.2, 0, 'pedra', 0xa39a8a)])
    planta(p, 'palm', 5.2, -3.2, 1.45, 1); quaresmeira(p, 2.2, -3.6, .95, 3); quaresmeira(p, 11.6, -3.4, .82, 9); planta(p, 'ligustro', 19.6, -4.2, 1.0, 1); flores(p, 19.6, 3.9, -4.2, 2.0, 1.7, 250, (0xb5302a, 0xc9402e, 0x9c2626), 5, .12)
    canteiro(p, .5, 6.8, -1.6, -.5, 9, 11, .25); canteiro(p, 8.9, 13.9, -1.6, -.5, 7, 12, .3); [planta(p, t, x, z, s, 1) for t, x, z, s in (('jeriva', 22.5, -8, .8), ('arb', 21.5, -2, .8), ('bana', 24.5, -10, .9), ('mata2', 20.5, -15, .75), ('arb', 25.3, -4, .9), ('extremosa', 16.2, -14.5, .9))]; [cica(p, x, z, .6, 2) for x, z in ((3.8, -2.2), (9.6, -2.4))]
# ---------- e6: casa de madeira azul da esquina ----------
AZ = 0x8f9bab
def azul6(p): # frontão de tábuas claras para a rua, duas janelas de veneziana branca, varanda do lado da travessa sob o mesmo telhado
    L, D = p.L, p.D; H = 2.85; v = 2.3; w = L - v; fs = [Jv(1.15, .85, 1.35, 1.25, ps=0), Jv(5.0, .85, 1.35, 1.25, ps=0)]
    corpo(p, 0, w, -D, 0, H, AZ, fs, [dict(P_(3.2, .9, 2.1, pc=0xd8d5cb)), Jv(6, .9, 1.3, 1.15), P_(9.5, .85, 2.1, pc=0xd8d5cb)], lados([Jv(3, .95, 1.3, 1.1), Jv(8, .95, 1.3, 1.1)]), [], mat=TB, suj=.4); sulcos(p, 0, w, -.3, H, AZ, fs)
    with p.lado('d', 0, w, -D, 0): sulcos(p, 0, D, 0, H, AZ, [dict(x=3.2, y=0, w=.9, h=2.1), dict(x=6, y=.9, w=1.3, h=1.15), dict(x=9.5, y=0, w=.85, h=2.1)]); aberta(p, 6, .9, 1.3, 1.15, VD, .01)
    with p.lado('e', 0, w, -D, 0): sulcos(p, 0, D, 0, H, AZ, [])
    [aberta(p, 1.15 + k, .85, 1.35, 1.25, VD, .01) for k in (0, 3.85)]; duas_aguas(p, 0, L, -D, 0, H, 1.95, .65, 0x7b726c, parede_=0xd3cbb8, beira=0xdfddd6, bf=.75); frontao(p, 0, L, H, 1.95, 0xd3cbb8, .02); beiral(p, 0, L, H, 1.95, .78, .65, 0xe2e0d9); p.mat(TB, 0xe2e0d9); p.cx(0, L, H - .16, H + .02, -.1, .05)
    p.mat('ladrilho', 0x9c8876); p.cx(w, L, -1.7, -.03, -D, 0, 0, 'b'); [pilar(p, L - .1, z, H, 0xdedcd5, .07) for z in np.linspace(-D + .15, -.12, 5)]; p.mat(TB, 0xc9c6bd); p.quad((w, H - .02, -D), (L, H - .02, -D), (L, H - .02, 0), (w, H - .02, 0)); guarda(p, w, L, BC, .9, -.08)
    with p.lado('d', 0, L, -D, 0): guarda(p, .2, 3.0, BC, .9, -.1); guarda(p, 4.4, D - .1, BC, .9, -.1)
    rodape(p, 0, w, D, -.05, 0x7f786c); cheio(p, 0, w, D, H)
def frente6(p): # mureta com gradil branco de 1 m dobrando a esquina, brita e cicas à direita
    L = p.L; cercado(p, 0, 5.2, 1.05, .35, cb=0xc9c6bc); portao(p, 5.3, 6.3, 1.05, BC); cercado(p, 6.4, L, 1.05, .35, cb=0xc9c6bc)
    with virada(p, L, 0, 0): cercado(p, .02, 7.2, 1.05, .35, cb=0xc9c6bc); portao(p, 7.3, 10.2, 1.05, BC, 2); cercado(p, 10.3, 18, 1.05, .35, cb=0xc9c6bc)
    chao_lote(p, [(0, 6.4, -4.2, -.15)], [(6.4, L - .1, -18, -.15, 'concreto', 0xaaa69c)]); [cica(p, x, z, k, i) for i, (x, z, k) in enumerate(((8.2, -1.6, .75), (10.6, -1.4, .85), (12.3, -2.8, .7)))]; tufos(p, .5, 5, -3, -.6, 6, 6, (.6, .9), ('azaleia', 'hortensia')); planta(p, 'arb', 1.2, -2.8, .7); [bolota(p, x, z, .28) for x, z in ((9.3, -2.9), (11.7, -.7), (7.2, -.8))]; p.mat('concreto', 0xc9c5bb); [p.cx(x, x + .3, 0, .12, z, z + .22, 0, 'b') for x, z in ((7.7, -2.6), (9.0, -1.0), (10.0, -2.7), (11.4, -2.2), (12.6, -1.2))]
# ---------- e7: casa branca de quatro águas ----------
def casa7(p): # varanda na esquerda com duas janelas estreitas, porta de madeira amarelada, janela grande na direita
    L, D = p.L, p.D; c = 0xe4e2dc; H = 2.9; m = 0xb98a4e
    corpo(p, 0, L, -D, 0, H, c, [dict(t='o', x=.25, y=.02, w=6.6, h=2.55, d=1.9, piso=0x9b8068, pm='ladrilho', vs=[Je(1.0, .7, .7, 1.45, n=1), Je(2.5, .7, .7, 1.45, n=1), P_(4.7, 1.05, 2.15, pc=m)]), Jv(8.0, .85, 2.3, 1.35, n=4)], lados([Jv(3, 1, 1.4, 1.1), Jv(8, 1, 1.4, 1.1)]), lados([Jv(4, 1, 1.4, 1.1), Jv(9, 1, .8, .7)]), [], suj=.5); quatro_aguas(p, 0, L, -D, 0, H, 2.1, .75, 0x86695a); p.mat('reboco', 0xd9d6cd); [pilar(p, x, -.13, 2.57, 0xe0ded7, .13) for x in (.3, 3.5, 6.75)]
    p.mat('alu', 0x2b2f32); [p.cx(8.0 + k, 8.02 + k, .85, 2.2, .02, .04) for k in np.arange(.1, 2.3, .16)]; [p.cx(8.0, 10.3, y, y + .02, .02, .04) for y in (.95, 1.5, 2.1)]; rodape(p, 0, L, D, -.02, 0x9d978b); cheio(p, 0, L, D, H, [(.25, 6.85, 1.9)]); degraus(p, 4.0, 6.4, 0)
def frente7(p): # mureta de cimento com gradil preto fino de lanças; canteiros redondos de pedra
    L = p.L; k = 0x23262a; cc = 0x9f9b91; cercado(p, 0, 7.6, 1.3, .4, k, cc, ponta=.12, passo=.11); portao(p, 7.7, 8.7, 1.3, k, passo=.09); cercado(p, 8.8, 13.6, 1.3, .4, k, cc, ponta=.12, passo=.11); portao(p, 13.7, L - .15, 1.3, k, 2, passo=.09)
    with virada(p, 0, 0, -19, 0): cercado(p, 0, 18.95, 1.3, .4, k, cc, ponta=.12, passo=.11)
    chao_lote(p, [(0, 13.6, -4.4, -.15), (0, 3.4, -19, -4.4)], [(13.65, L, -16, 0, 'concreto', 0xa29c90), (7.6, 8.8, -4, 0, 'ladrilho', 0xa08c78)]); [(lapide(p, x, z, r, .4, 0x9a9285), planta(p, t, x, z, s)) for x, z, r, t, s in ((3.6, -2.2, .75, 'azaleia', 1.15), (6.0, -2.4, .6, 'buxinho', 1.1), (10.9, -2.3, .8, 'hortensia', 1.2))]; [planta(p, t, x, z, s, 1) for t, x, z, s in (('palm', 1.6, -7.5, .6), ('extremosa', 1.8, -13, .8), ('arb', 12.5, -2.6, .6))]
# ---------- e8: casa de frontão marrom ----------
def casa8(p): # varanda recuada com três portas-janelas escuras e janela escura à direita
    L, D = p.L, p.D; c = 0xe6e4de; H = 2.85; h = 1.55
    corpo(p, 0, L, -D, 0, H, c, [dict(t='o', x=.4, y=.02, w=6.3, h=2.5, d=1.7, piso=0x8c8378, pm='ladrilho', vs=[Je(.8 + i * 2., .06, 1.4, 2.1, ps=0) for i in range(3)]), Je(7.6, .85, 1.9, 1.3)], lados([Jv(3, 1, 1.4, 1.1), Jv(9, 1, 1.4, 1.1)]), lados([Jv(3, 1, 1.4, 1.1), Jv(9, 1, .8, .7)]), [], suj=.45); duas_aguas(p, 0, L, -D, 0, H, h, .65, 0x71594c, parede_=c, beira=0x5b4636, bf=.7); [pilar(p, x, -.14, 2.52, 0xe2e0d9, .14) for x in (.54, 3.55, 6.56)]
    p.mat('borracha', 0x4a4744); [p.quad((L / 2 - .5, H + .55 + k * .11, .016), (L / 2 + .5, H + .55 + k * .11, .016), (L / 2 + .5, H + .59 + k * .11, .016), (L / 2 - .5, H + .59 + k * .11, .016)) for k in range(4)]; rodape(p, 0, L, D, -.02, 0xa39d92); cheio(p, 0, L, D, H, [(.4, 6.7, 1.7)]); degraus(p, 2.6, 4.6, 0)
def frente8(p): # gradil branco alto, cicas no jardim
    L = p.L; cercado(p, 0, 7.6, 1.35, .18, cb=0xcfccc2, ponta=.1); portao(p, 7.7, 8.7, 1.35, BC); portao(p, 8.8, L - .1, 1.35, BC, 2); chao_lote(p, [(0, 8.7, -3.7, -.15)], [(8.7, L, -3.7, 0, 'ladrilho', 0x9e978b), (3.3, 4.7, -3.7, -.15, 'ladrilho', 0x9e978b)]); [cica(p, x, z, k, i + 3) for i, (x, z, k) in enumerate(((1.4, -1.7, .95), (6.2, -1.8, .85)))]; tufos(p, .4, 7.3, -3.2, -.5, 7, 3, (.5, .8), ('azaleia', 'buxinho')); cano(p, 0xb5b1a6, [(L - .25, -.5, -.35), (L - .25, 5.6, -.35)], .09, 7, 'concreto'); solido(p, L - .35, L - .15, -.45, -.25, -1, 5) # poste da ligação na divisa
# ---------- e9: casa fechada de volumes retos ----------
def casa9(p): # platibanda em degraus com frisos brancos, portão de garagem de 7 m, porta de vidro ao lado do bloco cinza
    L, D = p.L, p.D; c = 0xb9b7b3; e = 0x8b8a87; b = 0xe6e5e1
    corpo(p, 0, L, -D, 0, 3.9, c, [R_(.55, 7.0, 2.6, pc=0xe2e2de), Je(8.6, .02, 1.5, 2.5, n=2, ps=0)], lados([Jv(6, 1.6, 1.6, .7), Jv(12, 1.6, 1.2, .7)]), lados([Jv(5, 1.6, 1.4, .7), Jv(12, 1.6, 1.4, .7)]), [], suj=.35); platibanda(p, 0, L, -D, 0, 3.6, .55, c, fora=0)
    p.mat('reboco', c); p.cx(0, 7.9, 3.0, 4.7, -.2, .45, 0, ''); p.mat('reboco', b); [p.cx(-.02, 7.93, y, y + .1, -.2, .48, 0, '') for y in (2.98, 4.66)]; p.mat('reboco', e); p.cx(7.9, 8.5, -1.6, 5.1, -.5, .3, 0, 'b'); p.mat('reboco', e); p.cx(10.2, 11.2, -1.6, 4.4, -.4, .22, 0, 'b'); p.mat('reboco', b); p.cx(7.88, 8.53, 5.1, 5.2, -.52, .33); p.cx(8.5, L + .02, 4.12, 4.22, -.2, .05); p.cx(8.5, 10.2, 2.62, 2.74, 0, .6)
    p.mat('borracha', 0x8f8e8b); [p.cx(.55, 7.55, y, y + .015, -.168, -.16, 0, 'tb') for y in (.65, 1.3, 1.95)]; arandela(p, 10.7, 2.2, .22); [embutida(p, x, 2.99, .2) for x in (2, 4.1, 6.2)]; solido(p, 10.2, 11.2, 0, .22, -1, 4); cheio(p, 0, L, D, 4.4); degraus(p, 8.5, 10.2, 0)
def lado9(p): # entrada de placas cinza e o painel vazado branco na direita
    L = p.L; tapete(p, 0, 12.4, -2.2, .1, 'concreto', 0xa9a7a1, .09, 3); p.mat('liso', BC); [p.cx(12.3 + i * .17, 12.38 + i * .17, -.4, 2.3, -2.15, -2.05, 0, 'b') for i in range(int((L - 12.3) / .17))]; p.cx(12.25, L, 2.3, 2.38, -2.17, -2.03); solido(p, 12.3, L, -2.17, -2.03, -1, 2.3); tapete(p, 12.4, L, -2.1, .05, 'grama', 0xffffff, .06); [planta(p, 'vasocapim', x, -1.7, .9) for x in (12.7, 13.4)]; planta(p, 'buxinho', 13.1, -.9, 1.1)
# ---------- e10: casa de esquina de pilares de madeira ----------
def casa10(p): # garagem coberta à esquerda, janela e porta em arco de madeira, beiral largo
    L, D = p.L, p.D; c = 0xd9d8d3; H = 2.8; m = 0x7a5236; g = 3.2; v = 1.9
    with p.em(mv(0, 0, -v)): corpo(p, g, L, -D + v, 0, H, c, [], lados([Jv(3, 1, 1.4, 1.1), Jv(8, 1, 1.4, 1.1)]), [], [], suj=.4); janarco(p, g + 4.1, .02, 1.1, 2.35, .5, m, 0x8a5c3a); janarco(p, g + 1.1, .85, 1.8, 1.45, .55, m, None, .45); fx(p, c, 0, .15, -1.6, H, -D + v, 0, mt='reboco', t='b'); fx(p, c, 0, g, -1.6, H, -D + v, -6, mt='reboco', t='b')
    duas_aguas(p, 0, L, -D, 0, H, 1.75, 1.0, 0x755d50, parede_=c, beira=0x6a4a34, bf=.9); p.mat('madeira', 0xb08a62); p.quad((0, H - .01, -v), (L, H - .01, -v), (L, H - .01, 0), (0, H - .01, 0)); p.quad((0, H - .01, -D), (g, H - .01, -D), (g, H - .01, -v), (0, H - .01, -v))
    for x in (.12, g, g + 3.6, L - .12): pilar(p, x, -.14, H - .15, m, .1, 'madeira'); pau(p, (x, H - .75), (x + (.6 if x < L - 1 else -.6), H - .15), .1, -.1)
    p.mat('madeira', m); p.cx(0, L, H - .17, H, -.24, -.04); p.mat('ladrilho', 0x9a7c66); p.cx(g, L, -1.7, -.03, -v, 0, 0, 'b'); p.mat('concreto', 0xa09a8e); p.cx(0, g, -1.7, -.06, -6, 0, 0, 'b'); solido(p, g, L, -D, -v, -1, H); solido(p, 0, .15, -D, -v, -1, H); solido(p, 0, g, -D, -6, -1, H); degraus(p, g + 3.7, g + 5.9, 0); banco(p, g + 1.0, -v + .3)
def banco(p, x, z, c=0x8a6648): p.mat('madeira', c); p.cx(x, x + 1.5, .4, .45, z - .02, z + .4); p.cx(x, x + 1.5, .6, .9, z - .06, z - .02); [p.cx(x + k, x + k + .06, 0, .4, z, z + .38, 0, 'bc') for k in (.1, 1.34)]
def frente10(p): # gradil branco em mureta virando para a Munster, gramado com enfeites
    L = p.L; cercado(p, 3.6, 7.0, 1.25, .35, cb=0xcbc8be); portao(p, .15, 3.5, 1.25, BC, 2); portao(p, 7.1, 8.1, 1.25, BC); cercado(p, 8.2, L, 1.25, .35, cb=0xcbc8be)
    with virada(p, L, 0, 0): cercado(p, .02, 20, 1.25, .35, cb=0xcbc8be)
    chao_lote(p, [(3.6, 7.1, -5.4, -.15), (8.1, L, -5.4, -.15), (14.8, L, -20, -5.4)], [(0, 3.6, -5.4, 0, 'concreto', 0xa39d91), (7.1, 8.1, -5.4, 0, 'ladrilho', 0xa08c78)]); enfeites(p, 12.8, -2.6); enfeites(p, 15.6, -7.5); [planta(p, t, x, z, s, 1) for t, x, z, s in (('palm', 15.8, -3.2, .55), ('extremosa', 15.9, -14, .85), ('azaleia', 9.4, -1.1, 1.), ('azaleia', 11, -1.0, .9), ('hortensia', 4.6, -1.1, 1.), ('arb', 5.9, -4.4, .6))]
def enfeites(p, x, z): # roda de carroça, gnomo de barro e pedras pintadas
    p.mat('madeira', 0x8a6a4a); t = np.linspace(0, 2 * math.pi, 13); p.tubo([(x + .5 * math.cos(a), .5 + .5 * math.sin(a), z) for a in t], .035, 4); [p.tubo([(x - .48 * math.cos(a), .5 - .48 * math.sin(a), z), (x + .48 * math.cos(a), .5 + .48 * math.sin(a), z)], .02, 4) for a in np.arange(4) * math.pi / 4]
    p.mat('liso', 0x9a4636); p.tubo([(x + 1.1, 0, z + .3), (x + 1.1, .3, z + .3)], [.14, .1], 7); p.mat('liso', 0xd9b795); p.tubo([(x + 1.1, .3, z + .3), (x + 1.1, .42, z + .3)], [.08, .07], 7); p.mat('liso', 0x3d6b46); p.tubo([(x + 1.1, .41, z + .3), (x + 1.1, .64, z + .3)], [.09, .01], 7); p.mat('liso', 0xe2dfd6); [p.cx(x + a, x + a + .16, 0, .1, z + b, z + b + .14, 0, 'b') for a, b in ((-.7, .5), (-.3, .75), (.2, .85), (.7, .75))]
# ---------- margem do rio dos dois lados da cabeceira da ponte ----------
def margem(p): # x corre ao longo do rio (ponte em x=62), z cresce para a água; faixa livre de 9 m de cada lado do eixo da ponte
    r = np.random.default_rng(21); U = lambda a, b: float(r.uniform(a, b)); ok = lambda x, z, f: abs(x - 62) > f and not (x > 80 and z < -5.5)
    def linha(n, z0, z1, f, tipos, s0, s1):
        for i in range(n):
            x, z = 124 * (i + U(.1, .9)) / n, U(z0, z1)
            if ok(x, z, f): planta(p, tipos[int(r.integers(0, len(tipos)))], x, z, round(U(s0, s1), 2), 1)
    linha(30, 4.5, 8.5, 10, ('mata2', 'mata', 'arb', 'mata2', 'bana'), .55, .85); linha(26, -2.5, 3.5, 11, ('mata2', 'mata', 'jeriva', 'mata2', 'bana', 'rua'), .7, 1.); linha(18, -11, -4, 12, ('mata', 'mata2', 'rua'), .7, .95)
    for i in range(34): # arvoredo alto colado na cabeceira, dos dois lados, para a água não aparecer da pista
        l = 1 if i % 2 else -1; d = 10.5 + (i // 2) * 1.35 + U(-.4, .4); x, z = 62 + l * d, U(-5, 5.5)
        if ok(x, z, 10): planta(p, ('mata2', 'rua', 'mata', 'mata2', 'mata')[i % 5], x, z, round(U(.9, 1.2), 2), 1)
    for i in range(44): l = 1 if i % 2 else -1; planta(p, ('arb', 'touceira', 'arb', 'tufo')[i // 2 % 4], 62 + l * U(7.2, 12), U(-7, 9), round(U(1., 1.6), 2), 1)
    linha(80, 7, 10.6, 6.5, ('touceira', 'arb', 'touceira'), 1., 1.7); linha(70, -1, 7, 7.5, ('arb', 'touceira', 'tufo', 'touceira'), .9, 1.6); linha(46, -12, -1, 8, ('tufo', 'arb', 'touceira'), .8, 1.4)
    for i in range(16): planta(p, ('touceira', 'tufo')[i % 2], 62 + U(-5.5, 5.5), U(6.5, 10), round(U(.8, 1.2), 2), 1) # capim baixo debaixo do tabuleiro
    p.mat('grama', 0x5a6a48); p.cx(1, 1.1, -.3, -.2, 0, .1)
# ---------- implantação ----------
poe('e1 vago', 'e', 6.5, 24, 7.2, 26, vago1, cola=1)
poe('e2 frente', 'e', 24.6, 42, 7.1, 21, frente2, cola=1); poe('e2 sobrado', 'e', 29.0, 41.2, 14.1, 12, curvo)
poe('e3 vago', 'e', 42.4, 72.6, 7.2, 25, vago3, cola=1); poe('e4 vago', 'e', 86.6, 102.2, 6.6, 25, vago4, cola=1)
poe('e5 jardim', 'e', 103, 129.6, 6.6, 20, jardim5, cola=1); poe('e5 casa', 'e', 103.8, 114.4, 13.1, 9.5, casa5)
poe('e6 frente', 'e', 131, 145, 6.5, 18, frente6, cola=1); poe('e6 casa', 'e', 132.6, 142.6, 11.4, 12, azul6)
poe('e7 frente', 'e', 158.9, 176.4, 6.5, 19, frente7, cola=1); poe('e7 casa', 'e', 162.0, 172.7, 11.4, 12.5, casa7)
poe('e8 frente', 'e', 176.9, 190.6, 6.4, 8, frente8, cola=1); poe('e8 casa', 'e', 177.6, 187.9, 10.8, 13, casa8)
poe('e9 entrada', 'e', 191.2, 205.0, 6.5, 5, lado9, cola=1); poe('e9 casa', 'e', 191.3, 202.8, 8.6, 14.5, casa9)
poe('e10 frente', 'e', 205.4, 222.3, 6.4, 20, frente10, cola=1); poe('e10 casa', 'e', 205.5, 217.0, 12.2, 13, casa10)
poe('fundo e7', 'e', 163, 173.6, 26.5, 10, simples(0xd9d2c4, 2.8, 1.5, 0xa06a50, 1, [Jv(3, 1, 1.4, 1)])); poe('fundo e8', 'e', 176.5, 185, 29, 8, simples(0xcfcac0, 2.7, 1.3, 0x7a665a, 0, [Jv(3, 1, 1.4, 1)]))
_u = np.array([-.685, .729]) / math.hypot(.685, .729); _c = np.array([156.1, 257.1]); _n = np.array([_u[1], -_u[0]]); OBRAS.append(dict(nome='margem', a=[round(float(v), 3) for v in _c - _n * 62], b=[round(float(v), 3) for v in _c + _n * 62], L=124., D=14, fn=margem, cola=1))
