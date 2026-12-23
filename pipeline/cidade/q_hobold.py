# Rua Henrique Hobold entre a Irmã Teofana e a Lino Philippi, pelo Street View de junho de 2025 (ficha hobold.json e oito vistas de frente) e a aérea do Estado: casinhas de madeira de um lado, beira do rio do outro.
# A rua é curva: s corre pela linha das câmeras do Google (C) e cada lote é posto no eixo do jogo (G). No lote, x = metros a partir da divisa esquerda de quem olha (s maior), z = 0 na cerca, negativo para o fundo.
from leve import *
TIRA = [[-142.8, 156.9], [-149.4, 152.3], [-128.6, 156.9], [-115.7, 163.6], [-100.4, 168.6], [-89.2, 179.2], [-77.6, 192.3], [-66.2, 203.7], [-54.4, 213.4], [-44.5, 217.4], [-121.7, 135.1], [-110.8, 140.9], [-136.3, 129.8]]
BC = 0xe4e4e0; TB = 'liso'; OBRAS = []
J = lambda x, y, w, h, **k: dict(dict(t='j', x=x, y=y, w=w, h=h, n=2, cq=0xd9d8d2, fino=1), **k)
esc = lambda c, k: sum(min(255, int((c >> s & 255) * k)) << s for s in (16, 8, 0))
# ---------- peças ----------
# a foto da telha do jogo tira quase todo o verde e o azul (medido na foto do jogo): a cor pedida entra corrigida, para sair marrom envelhecido
def barro(c): l = lambda v: ((v / 255 + .055) / 1.055) ** 2.4; g = lambda v: round(255 * (1.055 * min(1, v) ** (1 / 2.4) - .055)); a, b, d = (l(c >> s & 255) for s in (16, 8, 0)); return g(a * .7) << 16 | g(b * 2.5) << 8 | g(d * 4.6)
_telha, _cume = casas.telha, casas.cumeeira
def telha(p, a, b, c, d, cor=0xffffff, mt='telha'): _telha(p, a, b, c, d, barro(cor) if mt == 'telha' else cor, mt)
def cumeeira(p, a, b, cor=0xffffff): _cume(p, a, b, barro(cor))
casas.telha, casas.cumeeira = telha, cumeeira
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
def antena(p, x, y, z, r=.45): # parabólica de parede
    n = 13; t = np.linspace(0, 2 * math.pi, n); f = [(0, 0), (.6, .04), (1, .12)]; A = np.array([[(x + math.cos(a) * r * q * 1.15, y + math.sin(a) * r * q * .85, z + .26 + d) for q, d in f] for a in t]); p.mat('liso', 0xb9bcbb); p.fita(A, t * r, [0, r * .5, r], inv=1); p.fita(A - [0, 0, .012], t * r, [0, r * .5, r])
    p.mat('zinco', 0x8e9395); p.tubo([(x, y - .35, z), (x, y - .1, z + .26)], .022, 5); p.tubo([(x, y - .35, z + .32), (x, y - .05, z + .62)], .012, 4)
def pes(p, L, D, y, c=0xb0aa9e, n=4): # casa de madeira levantada do chão em sapatas, com o vão escuro embaixo
    p.mat('borracha', 0x211e1b); p.cx(.25, L - .25, -1.6, y, -D + .25, -.3, 0, 'cb'); p.mat('concreto', c); [p.cx(x - .16, x + .16, -1.6, y, z - .16, z + .16, 0, 'cb') for x in np.linspace(.18, L - .18, n) for z in (-.17, -D / 2, -D + .17)]
def tabuas(p, x0, x1, z0, z1, h, c, f=(), d=(), e=(), t=()): # quatro paredes de tábua em pé; roda dentro do nível do piso (y=0)
    corpo(p, x0, x1, z0, z1, h, c, f, d, e, t, y0=0, mat=TB, suj=.5); w, D = x1 - x0, z1 - z0
    with p.em(mv(x0, 0, z1)): sulcos(p, 0, w, 0, h, c, f)
    for q, l in (('d', d), ('e', e)):
        with p.lado(q, x0, x1, z0, z1): sulcos(p, 0, D, 0, h, c, l)
def beiral(p, x0, x1, y, h, z, b, c, w=.17): # tábua de beira do oitão, pintada
    xm = (x0 + x1) / 2; k = h / ((x1 - x0) / 2); p.mat(TB, c); pau(p, (x0 - b, y - k * b - .09), (xm, y + h - .09), w, z, .05); pau(p, (xm, y + h - .09), (x1 + b, y - k * b - .09), w, z, .05)
def grade(p, x0, x1, h=1.35, c=BC, z=0, y0=.2, passo=.125, post=2.4): # gradil branco de varas em pé que passam da travessa
    n = max(1, round((x1 - x0) / post)); w = (x1 - x0) / n
    def f():
        p.mat('liso', c); p.cx(-.035, .035, -.3, h + .06, -.035, .035, 0, 'b'); [p.cx(.035, w - .035, q - .022, q + .022, -.016, .016, 0, 'ed') for q in (y0 + .1, h - .14)]; m = max(2, round(w / passo))
        [p.tubo([(q, y0, 0), (q, h, 0)], .017, 3) for q in np.linspace(0, w, m + 1)[1:-1]]
    for i in range(n): p.peca(('gb', round(w, 3), h, c, y0), x0 + i * w, 0, z, f)
    p.mat('liso', c); p.cx(x1 - .035, x1 + .035, -.3, h + .06, z - .035, z + .035, 0, 'b')
def cerca(p, x0, x1, h=1.45, c=BC, base=.3, cb=0xb3afa5): # mureta baixa com o gradil em cima
    mureta(p, x0, x1, base, cb, 'casca', e=.14, passo=2.5); grade(p, x0, x1, h, c, -.07, base + .02); solido(p, x0, x1, -.16, .02, -1, h)
def portao(p, x0, x1, h=1.45, c=BC, folhas=1): # portão no mesmo desenho
    w = (x1 - x0) / folhas
    def f(): p.mat('liso', c); [p.cx(*q, -.02, .02, 0, '') for q in ((.02, .07, .08, h), (w - .07, w - .02, .08, h), (.07, w - .07, .08, .13), (.07, w - .07, h - .2, h - .15))]; [p.tubo([(q, .1, 0), (q, h + .03, 0)], .016, 3) for q in np.linspace(.07, w - .07, max(3, round(w / .13)) + 1)[1:-1]]
    for i in range(folhas): p.peca(('gp', round(w, 3), h, c), x0 + i * w, 0, -.07, f)
    solido(p, x0, x1, -.12, -.02, -1, h)
def ripado(p, x0, x1, h, c, base, cb, n=3, post=2.6): # mureta com réguas brancas deitadas
    mureta(p, x0, x1, base, cb, e=.15, passo=2.5); k = max(1, round((x1 - x0) / post)); w = (x1 - x0) / k
    def f(): p.mat('liso', c); p.cx(-.05, .05, base, h, -.05, .05, 0, 'b'); [p.cx(.05, w - .05, y - .04, y + .04, -.015, .015, 0, 'ed') for y in np.linspace(base + .22, h - .06, n)]
    for i in range(k): p.peca(('rp', round(w, 3), h, base, c, n), x0 + i * w, 0, -.07, f)
    p.mat('liso', c); p.cx(x1 - .05, x1 + .05, base, h, -.12, -.02, 0, 'b'); solido(p, x0, x1, -.16, .02, -1, h)
def lona(p, x, z, rx, rz, h, c, sem=1): # monte coberto com lona amarrada
    g = np.random.default_rng(sem); n, m = 13, 6; f = np.linspace(0, 2 * math.pi, n); t = np.linspace(0, 1, m); k = g.uniform(.82, 1.12, (n, m)); k[-1] = k[0]; A = np.array([[(x + math.cos(a) * rx * k[i, j] * (1 - q ** 2.4), h * q * (.9 + .1 * k[i, j]) - .05, z - math.sin(a) * rz * k[i, j] * (1 - q ** 2.4)) for j, q in enumerate(t)] for i, a in enumerate(f)]); p.mat('liso', c); p.fita(A, f, t, lisoi=0, lisoj=0); solido(p, x - rx * .8, x + rx * .8, z - rz * .8, z + rz * .8, -1, h * .8)
def antenao(p, x, y, z, r=.85, gira=.6, alto=1.2): # parabólica grande de tela no mastro (de q_phillippio.py)
    n = 13; t = np.linspace(0, 2 * math.pi, n); F = [(.05, 0), (.55, .09), (1, .3)]; p.mat('zinco', 0x8e9395); p.tubo([(x, y - .4, z), (x, y + alto, z)], .045, 5)
    with p.em(mv(x, y + alto, z, gira) @ np.block([[np.array([[1, 0, 0], [0, math.cos(.7), -math.sin(.7)], [0, math.sin(.7), math.cos(.7)]]).T, np.zeros((3, 1))], [np.zeros((1, 3)), np.ones((1, 1))]])): A = np.array([[(r * q * math.cos(a), r * q * math.sin(a), d) for q, d in F] for a in t]); p.mat('alu', 0x9a9d9b); p.fita(A, t, [0, .5, 1], inv=1); p.fita(A - [0, 0, .015], t, [0, .5, 1]); p.tubo([(0, 0, 0), (0, 0, .75)], .015, 4)
# ---------- a curva da rua ----------
C = [(-185, 165), (-164, 140), (-136, 142), (-118, 147), (-100, 155), (-83, 166), (-69, 180), (-53, 193), (-37, 207), (-24, 220)]
G = [(-185.5, 162.7), (-178.2, 152.9), (-165.9, 140.8), (-133.9, 140.7), (-109.9, 149.0), (-89.9, 160.9), (-35.4, 210.9), (-27.4, 220.1)]
def anda(L, d): # ponto e direção a d metros do começo da linha
    for a, b in zip(L, L[1:]):
        w = math.dist(a, b)
        if d <= w or b is L[-1]: a, b = np.array(a, float), np.array(b, float); return a + (b - a) * d / w, (b - a) / w
        d -= w
def noeixo(s): # s da ficha -> metros no eixo do jogo
    q, _ = anda(C, s); m = (1e9, 0); L = 0
    for a, b in zip(G, G[1:]):
        a, b = np.array(a), np.array(b); w = np.linalg.norm(b - a); t = min(w, max(0, (q - a) @ (b - a) / w)); d = np.linalg.norm(a + (b - a) * t / w - q); m = min(m, (d, L + t)); L += w
    return m[1]
def paralela(o): # eixo do jogo deslocado para as casas (o > 0) ou para o rio (o < 0), com a quina certa
    P = [np.array(g, float) for g in G]; N = [np.array([-(b - a)[1], (b - a)[0]]) / np.linalg.norm(b - a) for a, b in zip(P, P[1:])]; R = [P[0] + N[0] * o]
    for i in range(1, len(P) - 1): m = N[i - 1] + N[i]; R.append(P[i] + m * o / (m @ N[i]))
    return R + [P[-1] + N[-1] * o]
def trecho(e0, e1, o): # pedaço da paralela entre duas distâncias do eixo
    Q = paralela(o); L = np.cumsum([0] + [math.dist(a, b) for a, b in zip(G, G[1:])]); f = lambda e: next(Q[i] + (Q[i + 1] - Q[i]) * (e - L[i]) / (L[i + 1] - L[i]) for i in range(len(G) - 1) if e <= L[i + 1] + 1e-6)
    return [f(e0)] + [Q[i] for i in range(1, len(G) - 1) if e0 + .3 < L[i] < e1 - .3] + [f(e1)]
class Lote:
    def __init__(l, s0, s1, o=5.15, rio=0):
        q = trecho(noeixo(s0), noeixo(s1), -o if rio else o); q = q if rio else q[::-1]; l.a, l.b = q[0], q[-1]; l.L = math.dist(l.a, l.b); d = (l.b - l.a) / l.L; l.d = d; l.n = np.array([-d[1], d[0]]); l.p = [((v - l.a) @ d, (v - l.a) @ l.n) for v in q]
    def w(l, x, z): return [round(float(v), 3) for v in l.a + l.d * x + l.n * z]
    def casa(l, nome, x0, x1, z, D, fn, **k): OBRAS.append(dict(nome=nome, a=l.w(x0, z), b=l.w(x1, z), L=x1 - x0, D=D, fn=fn, **k))
    def frente(l, nome, D, fn): OBRAS.append(dict(nome=nome, a=l.w(0, 0), b=l.w(l.L, 0), L=l.L, D=D, fn=lambda p: fn(p, l), cola=1))
    def beira(l, p, x0, x1): # trechos retos da cerca entre x0 e x1: abre o lugar e devolve o comprimento
        for (a, za), (b, zb) in zip(l.p, l.p[1:]):
            u, v = max(a, x0), min(b, x1)
            if v - u < .1: continue
            k = (zb - za) / (b - a)
            with p.em(mv(u, 0, za + k * (u - a), -math.atan(k))): yield (v - u) * math.hypot(1, k)
    def chao(l, p, x0, x1, z1, prof, mt, c, y, k=2.6, kz=3): # piso da cerca (recuo z1) até -prof, seguindo a curva
        X = sorted({x0, x1, *np.linspace(x0, x1, max(2, round((x1 - x0) / k) + 1)), *(a for a, _ in l.p if x0 < a < x1)}); n = max(1, round(prof / kz)); f = np.interp(X, [a for a, _ in l.p], [b for _, b in l.p]); p.mat(mt, c); A = np.array([[(x, y, (b + z1) * (1 - j / n) - prof * j / n) for j in range(n + 1)] for x, b in zip(X, f)]); P = A.reshape(-1, 3); m = n + 1
        p._p(P, [(0, 1, 0)] * len(P), [(q[0], -q[2]) for q in P], [t for i in range(len(X) - 1) for j in range(n) for a in (i * m + j,) for t in ((a, a + m, a + m + 1), (a, a + m + 1, a + 1))])
# ---------- peças da rua ----------
def poste(p, x, z, h=8.5): # poste de concreto na divisa, atrás da cerca
    p.mat('concreto', 0xa9a69d); p.tubo([(x, -.6, z), (x, h, z)], [.17, .1], 8, 0, 1); p.mat('zinco', 0x8e9395); p.cx(x - .06, x + .06, h - 1.0, h - .3, z + .1, z + .2); solido(p, x - .15, x + .15, z - .15, z + .15, -1, h)
def escora(p, L, h=1.15, base=.45, c=0xb7b2a6, n=None): # palanque de concreto com tela sobre mureta
    n = n or max(1, round(L / 2.4)); w = L / n
    def pal(): p.mat('concreto', c); p.cx(-.055, .055, -.4, h + .12, -.13, -.02, 0, 'b')
    def tela(): p.mat('zinco', 0x858a86); [p.cx(0, w, y - .004, y + .004, -.08, -.072, 0, 'edbc') for y in np.linspace(base + .1, h, 6)]; [p.quad(*(q if s else q[::-1])) for x in np.linspace(0, w, 11)[1:-1] for q in ([(x - .004, base, -.076), (x + .004, base, -.076), (x + .004, h, -.076), (x - .004, h, -.076)],) for s in (0, 1)]
    for i in range(n + 1): p.peca(('pal', h, c), i * w, 0, 0, pal)
    for i in range(n): p.peca(('tl', round(w, 2), h), i * w, 0, 0, tela)
def poste_v(p, x, z, h, c, r=.06): p.mat(TB, c); p.cx(x - r, x + r, -.5, h, z - r, z + r, 0, 'bc')
def meiaagua(p, x0, x1, z0, z1, y0, y1, c, mt='telha', b=0x8a8378): # pano que cai para a direita, com forro escuro por baixo
    telha(p, (x1, y1, z1), (x1, y1, z0), (x0, y0, z0), (x0, y0, z1), c, mt); p.mat('madeira', b); p.quad((x0, y0 - .08, z1), (x0, y0 - .08, z0), (x1, y1 - .08, z0), (x1, y1 - .08, z1)); p.quad((x0, y0 - .09, z1), (x1, y1 - .09, z1), (x1, y1, z1), (x0, y0, z1))
def casinha(p, H, h, c, f, d=(), e=(), y=.35, x0=0, x1=None, b=.6, tel=0x7d675a, emp=None, bei=0xdedbd2, diag=0, D=None, bf=.6): # casa de madeira de oitão para a rua
    x1 = p.L if x1 is None else x1; D = D or p.D; w = x1 - x0
    with p.em(mv(x0, 0, 0)): pes(p, w, D, y)
    p.M = p.M @ mv(0, y, 0); tabuas(p, x0, x1, -D, 0, H, c, f, d, e, [J(2, 1, 1.1, 1.05, n=2, fino=1)]); duas_aguas(p, x0, x1, -D, 0, H, h, b, tel, parede_=emp or c, beira=bei, bf=bf); frontao(p, x0, x1, H, h, emp or c, diag=diag); beiral(p, x0, x1, H, h, bf + .02, b, bei); p.mat(TB, esc(emp or c, .8)); p.cx(x0, x1, H - .04, H + .04, 0, .035, 0, 't')
def janelas(p, vs, c, c2=None): [aberta(p, v['x'], v['y'], v['w'], v['h'], c, c2=c2) for v in vs]
def degraus(p, x0, x1, y, n, c=0xb5afa3, z=0): p.mat('concreto', c); [p.cx(x0, x1, -1.2, y * (n - i) / (n + 1), z + i * .28, z + (i + 1) * .28, 0, 'bt') for i in range(n)]
# ---------- d1: embasamento da torre da esquina virado para esta rua (a torre é da quadra teofana1) ----------
AZ, MAR = 0xe3e0d8, 0x876a58
def basemento(p): # ladrilho branco, portão marrom de garagem com rampa, basculantes e canto arredondado marrom com janelinha
    L, D = p.L, p.D; H = 4.3; r = 2.1; f = [R_(r + .5, 4.6, 2.6, pc=0x5e4a3c), dict(t='b', x=r + 5.7, y=2.3, w=1.5, h=.6, cq=0x3a3d40), dict(t='b', x=r + 1.4, y=3.2, w=2.2, h=.6, cq=0x3a3d40), dict(t='b', x=r + 5.6, y=3.2, w=1.8, h=.6, cq=0x3a3d40)]
    parede(p, r, L, p.low, H, AZ, f, mat='ladrilho', suj=.4); t = np.linspace(0, math.pi / 2, 7); K = [(r - r * math.sin(a), -r + r * math.cos(a)) for a in t][::-1]; p.mat('ladrilho', MAR); p.corre([(0, p.low), (0, H)], K, 0, 0, lisocam=1)
    with p.lado('e'): parede(p, 0, D - r, p.low, H, AZ, [dict(t='b', x=1, y=2.6, w=1.6, h=.6, cq=0x3a3d40)], mat='ladrilho', suj=.4)
    with p.lado('d'): parede(p, 0, D, p.low, H, AZ, [], mat='ladrilho', suj=.4)
    with p.lado('f'): parede(p, 0, L, p.low, H, AZ, [], mat='ladrilho', suj=.4)
    q = K[3]; a = math.pi / 4
    with p.em(mv(q[0] - .02, 0, q[1] + .02, -a)): fx(p, 0x3a3d40, -.22, .22, 1.5, 2.9, -.02, .05, mt='alu', t='t'); vidro(p, -.18, .18, 1.54, 2.86, .055, .36, 1.3, 41.5)
    laje(p, r, L, -D, 0, H, 0xa9a59b); laje(p, 0, r, -D, -r, H, 0xa9a59b); A = [(r, H, -r)] + [(x, H, z) for x, z in K]; p.mat('concreto', 0xa9a59b); p._p(A, [(0, 1, 0)] * len(A), [(x, -z) for x, _, z in A], [(0, i, i + 1) if np.cross(np.subtract(A[i], A[0]), np.subtract(A[i + 1], A[0]))[1] > 0 else (0, i + 1, i) for i in range(1, len(A) - 1)])
    p.mat('reboco', 0xeceae4); p.corre([(-.12, H), (.04, H), (.04, H + .16), (-.12, H + .16)], [(0, -D)] + K + [(L, 0), (L, -D)], 0); fx(p, 0xeceae4, r, L, 2.86, 2.98, 0, .1, mt='reboco', t='t')
    for (xa, za), (xb, zb) in zip(K + [(L, 0)], (K + [(L, 0)])[1:]): # guarda-corpo de vidro no terraço
        w = math.dist((xa, za), (xb, zb)); n = max(1, round(w / 1.6))
        with p.em(mv(xa, 0, za, math.atan2(-(zb - za), xb - xa))):
            for i in range(n): vidro(p, i * w / n + .03, (i + 1) * w / n - .03, H + .2, H + 1.15, -.06, w / n, .95, 41.5); p.mat('alu', 0xb9bcbc); p.cx(i * w / n - .02, i * w / n + .02, H + .16, H + 1.2, -.08, -.04, 0, 'bc')
            p.mat('alu', 0xb9bcbc); p.cx(0, w, H + 1.17, H + 1.21, -.085, -.035)
    solido(p, 0, L, -D, 0, -2, H)
def riocenter(p): # pele do pé da torre: ladrilho branco com o nome em relevo, portão de garagem marrom, porta branca recuada e a faixa de vidro
    L = p.L; H = 4.3; f = [R_(.5, 3.9, 2.6, pc=0x5e4a3c), dict(t='b', x=5.4, y=2.45, w=1.9, h=.5, cq=0x3a3d40), dict(t='p', x=8.6, y=.02, w=1.3, h=2.75, pc=0xdcdad4, n=1), dict(t='b', x=1.6, y=3.3, w=1.9, h=.5, cq=0x3a3d40), dict(t='b', x=5.6, y=3.3, w=1.9, h=.5, cq=0x3a3d40)]
    parede(p, 0, L, -1, H, AZ, f, mat='ladrilho', suj=.4); p.mat('reboco', AZ); [p.quad(*q) for q in (((L, -1, 0), (L, -1, -.4), (L, H, -.4), (L, H, 0)), ((0, -1, -.4), (0, -1, 0), (0, H, 0), (0, H, -.4)), ((0, H, 0), (L, H, 0), (L, H, -.4), (0, H, -.4)))]; fx(p, 0xeceae4, 0, 10.2, 2.98, 3.1, 0, .09, mt='reboco', t='t')
    texto(p, 'RIOCENTER', 6.4, 1.55, .26, 0, 0x8a6a48, larg=1.9, grosso=.006); texto(p, 'RESIDENCE', 6.4, 1.3, .13, 0, 0x8a6a48, larg=1.2)
    p.mat('liso', 0x8a6a48); [p.tubo([(6.4 + s * .02, y, .02), (6.4 + s * .25, y + .12, .02), (6.4 + s * .5, y + .02, .02)], .018, 4) for s, y in ((-1, 2.0), (1, 1.95))]
# ---------- d2: sobrado verde-água de varanda corrida ----------
def verdeagua(p): # garagem aberta embaixo, varanda em dois vãos com guarda-corpo de vidro e moldura de madeira, escada de madeira por fora
    L, D = p.L, p.D; c = 0xbfd8c8; b = 0xe4e2da; md = 0xa87c4c; v = 0x8ab8a2; z = -2.4; y = 2.95; H = y + 2.75
    corpo(p, 0, L, -D, z - 1.6, y, 0xcfd6cd, [P_(1.0, .85, pc=0xd8d6ce), J(3.0, .9, 1.8, 1.2, n=2, cq=PR, fino=1)], lados([J(3, 1.2, 1.4, 1, n=2)]), lados([J(4, 1.2, 1.4, 1, n=2)]), [], suj=.5)
    p.mat('reboco', b); [p.cx(x - .14, x + .14, -.6, y - .1, -.32, -.04, 0, 'bc') for x in (.16, L * .5, L - .16)]; p.mat('reboco', b); p.cx(-.05, L + .05, y - .16, y + .1, z - 1.7, .1, 0, ''); fx(p, md, -.08, L + .08, y - .2, y + .02, .1, .16, mt='madeira', t='t')
    with p.em(mv(0, y + .1, 0)):
        corpo(p, 0, L, -D, z, 2.65, c, [J(1.2, .02, 2.4, 2.1, n=2, cq=PR, ps=0, fino=1), J(5.6, .02, 2.6, 2.1, n=2, cq=PR, ps=0, fino=1)], lados([J(4, 1, 1.4, 1, n=2), J(7.5, 1, 1.4, 1, n=2)]), lados([J(3, 1, 1.4, 1, n=2), J(7, 1, 1.4, 1, n=2)]), lados([J(3, 1, 1.4, 1, n=2)]), y0=0, suj=.4); p.mat('reboco', v); p.quad((0, .01, z + .012), (1.2, .01, z + .012), (1.2, 2.6, z + .012), (0, 2.6, z + .012)); p.quad((3.6, .01, z + .012), (5.6, .01, z + .012), (5.6, 2.6, z + .012), (3.6, 2.6, z + .012)); p.quad((8.2, .01, z + .012), (L, .01, z + .012), (L, 2.6, z + .012), (8.2, 2.6, z + .012)); p.quad((1.2, 2.13, z + .012), (3.6, 2.13, z + .012), (3.6, 2.6, z + .012), (1.2, 2.6, z + .012)); p.quad((5.6, 2.13, z + .012), (8.2, 2.13, z + .012), (8.2, 2.6, z + .012), (5.6, 2.6, z + .012))
        p.mat('reboco', b); [p.cx(x - .13, x + .13, 0, 2.65, -.3, -.04, 0, 'bc') for x in (.15, L * .5, L - .15)]; p.cx(0, L, 2.3, 2.65, -.3, -.04, 0, ''); p.mat('reboco', c); p.cx(L - .14, L, 0, 2.65, z, -.3, 0, 'b')
        n = 6; w = (L - .3) / n
        for i in range(n): vidro(p, .15 + i * w + .03, .15 + (i + 1) * w - .03, .1, .92, -.05, w, .82, 41.5)
        p.mat('alu', 0xd6d8d6); [p.cx(.15 + i * w - .02, .15 + i * w + .02, 0, 1.0, -.07, -.03, 0, 'bc') for i in range(1, n)]; p.cx(.1, L - .1, .97, 1.02, -.09, -.01)
        p.mat('liso', 0xe2e0da); [p.cx(a, b_, h, 1.05, .02, .05, 0, 't') for a, b_, h in ((2.7, 3.5, .5), (3.7, 4.5, .35), (5.2, 6.2, .1), (6.2, 7.1, .28))]; p.mat('liso', 0x7a4048); p.cx(5.4, 5.9, 1.5, 2.1, -.75, -.72); p.mat('liso', 0x4a4e5a); p.cx(6.1, 6.6, 1.45, 2.1, -.75, -.72); p.cx(7.0, 7.5, 1.45, 2.1, -.75, -.72); p.mat('zinco', 0xb9bbbd); p.tubo([(.3, 2.12, -.74), (L - .3, 2.12, -.74)], .006, 3) # roupa no varal
        quatro_aguas(p, 0, L, -D, 0, 2.75, 1.5, .75, 0x93796c, forro=0xe8e6de)
    n = 13; dy, dx = (y + .1) / n, .27; p.mat('madeira', md) # escada de madeira que sobe da esquerda até a varanda
    for i in range(n - 1): p.cx(-n * dx + i * dx, -n * dx + i * dx + .3, (i + 1) * dy - .05, (i + 1) * dy, -1.9, -.9, 0, '')
    for z_ in (-1.93, -.9): 
        with p.em(mv(-n * dx, 0, z_) @ giro(math.atan2(dy, dx))): p.cx(0, n * math.hypot(dx, dy), -.12, .1, -.04, 0); p.cx(0, n * math.hypot(dx, dy), .85, .92, -.04, 0)
        for i in (0, 4, 8, 12): p.cx(-n * dx + i * dx + .05, -n * dx + i * dx + .12, i * dy - .1, i * dy + 1.05, z_ - .04, z_ + .02, 0, 'b')
    p.cx(-.32, .02, y - .05, y + .1, -1.95, -.85); solido(p, -n * dx, 0, -1.95, -.85, -1, 2.2); solido(p, 0, L, -D, z - 1.6, -1, H); [solido(p, x - .14, x + .14, -.32, -.04, -1, y) for x in (.16, L * .5, L - .16)]
def puxado(p): # corpo térreo do pátio, telha de barro velha
    L, D = p.L, p.D; corpo(p, 0, L, -D, 0, 2.6, 0xd3ddd3, [J(1.0, .95, 1.5, 1.1, n=2, cq=PR, fino=1), P_(3.6, .85, pc=0x5a4436)], [], [], [], suj=.7); duas_aguas(p, 0, L, -D, 0, 2.6, 1.2, .5, 0x93796c, parede_=0xd3ddd3, frente=0, beira=0x5a4a40); solido(p, 0, L, -D, 0, -1, 2.8)
def muroverde(p, l): # muro branco chapiscado com grade, portãozinho e o portão de correr de barras tortas
    w = 0xdedcd5; L = l.L; g = 8.0
    for a, b in ((1.5, 4.8), (5.1, g - .35)):
        for t in l.beira(p, a, b): mureta(p, 0, t, 1.0, w, 'caiado', e=.16, capa=0xcfcdc5); grade_(p, 0, t, 1.08, 2.0, BC, -.08, .13, 'v', 2.2, .013); solido(p, 0, t, -.18, .02, -1, 2)
    p.mat('caiado', w)
    for x in (.12, 1.35, 4.95, g - .18, 14.6): z = float(np.interp(x, *zip(*l.p))); p.mat('caiado', w); p.cx(x - .16, x + .16, -.5, 2.12, z - .24, z + .03, 0, 'b'); solido(p, x - .16, x + .16, z - .24, z + .03, -1, 2.1)
    for t in l.beira(p, .3, 1.18): portao(p, 0, t, 1.95, BC)
    for t in l.beira(p, g, 14.4): # portão de correr: chapa embaixo, barras em cima
        def f(): p.mat('enrolar', 0xe6e6e2, 1, t, 1.1); p.quad((.05, .1, -.06), (t - .05, .1, -.06), (t - .05, 1.1, -.06), (.05, 1.1, -.06)); p.quad((t - .05, .1, -.1), (.05, .1, -.1), (.05, 1.1, -.1), (t - .05, 1.1, -.1)); p.mat('liso', BC); [p.cx(*q, -.11, -.05, 0, '') for q in ((0, .06, .08, 2.0), (t - .06, t, .08, 2.0), (.06, t - .06, .06, .12), (.06, t - .06, 1.08, 1.15), (.06, t - .06, 1.93, 2.0))]; [p.tubo([(x, 1.1, -.08), (x, 1.35, -.04), (x, 1.6, .02), (x, 1.95, -.08)], .013, 3) for x in np.arange(.2, t - .1, .14)]
        f(); solido(p, 0, t, -.14, .02, -1, 2)
    for t in l.beira(p, 14.8, L): mureta(p, 0, t, 2.0, w, 'caiado', e=.16); solido(p, 0, t, -.18, .02, -1, 2)
    l.chao(p, 0, L, -.1, 14, 'concreto', 0xa8a195, .03); p.mat('grama', 0x5c7a42); mamoeiro(p, 4.6, -2.3, 3.6, 1); mamoeiro(p, 5.7, -2.7, 2.3, 2); [planta(p, 'tufo', x, -.6, .7) for x in (1.9, 5.6, 7.0)]
def mamoeiro(p, x, z, h, sem): # tronco fino, folhas de palma em leque e os mamões
    g = np.random.default_rng(sem); p.mat('madeira', 0x8c8069); p.tubo([(x, -.3, z), (x + .05, h * .5, z), (x, h, z)], [.09, .075, .055], 6)
    for i in range(14):
        a = i * 2.4 + float(g.uniform(-.2, .2)); r = float(g.uniform(.65, 1.1)); y = h + .15 - (i / 14) * .75; e = np.array([x + math.cos(a) * r, y + .22 - i * .02, z - math.sin(a) * r]); p.mat('grama', 0x6f8a48); p.tubo([(x, y - .1, z), tuple(e)], .014, 3); P = [e]
        for k in range(15): t = a + (k - 7) * .4; q = .46 if k % 2 else .2; P.append(e + [math.cos(t) * q, -.09 - (.13 if k % 2 else 0), -math.sin(t) * q])
        F = [(0, k, k + 1) for k in range(1, 15)]; p.mat('grama', [0x9ab868, 0x86a65c, 0xaebc70][i % 3]); p._p(P, [(0, 1, 0)] * 16, [(q[0], q[2]) for q in P], F); p._p(P, [(0, 1, 0)] * 16, [(q[0], q[2]) for q in P], [(a_, c_, b_) for a_, b_, c_ in F])
    p.mat('liso', 0x7d8f45); [p.tubo([(x + .11 * math.cos(k * 1.9), h - .3 - k * .07, z + .11 * math.sin(k * 1.9)), (x + .12 * math.cos(k * 1.9), h - .48 - k * .07, z + .12 * math.sin(k * 1.9))], [.05, .07], 5, 0, 1) for k in range(5)]
# ---------- d3: casa rosa de friso vermelho ----------
RO, VM = 0xcf9296, 0x993a42
def rosa(p): # varandinha recuada na esquerda com porta vermelha, janela de venezianas vermelhas, garagem encostada na direita
    L, D = p.L, p.D; W = 7.0; y = .3; H = 2.6; r = 2.9; pes(p, W, D, y); p.M = p.M @ mv(0, y, 0)
    tabuas(p, 0, W, -D, -1.6, H, RO, [J(1.0, 1.0, .95, 1.1, n=2, cq=VM, fino=1), P_(2.05, .82, 2.1, pc=VM)], [J(3, 1, 1.1, 1.05, n=2, cq=VM, fino=1), J(7, 1, 1.1, 1.05, n=2, cq=VM, fino=1)], [J(3, 1, 1.1, 1.05, n=2, cq=VM, fino=1), J(7, 1, 1.1, 1.05, n=2, cq=VM, fino=1)], [P_(3)]); tabuas(p, r, W, -1.6, 0, H, RO)
    p.mat('liso', BC); [p.tubo([(k, 1.02, -1.56), (k, 2.08, -1.56)], .009, 3) for k in np.arange(1.08, 1.95, .13)]; fechada(p, 4.15, .85, 1.35, 1.25, VM)
    p.mat('concreto', 0xb9a9a0); p.cx(-.02, r, -.7, 0, -1.6, .02, 0, 'b'); poste_v(p, .1, -.1, H - .02, VM); p.mat(TB, RO); p.cx(0, r, H - .22, H, -.12, 0, 0, '')
    duas_aguas(p, 0, W, -D, 0, H, 1.55, .7, 0xa07a68, parede_=VM, beira=VM, bf=.7); frontao(p, 0, W, H, 1.55, VM); beiral(p, 0, W, H, 1.55, .72, .7, VM); fx(p, esc(RO, 1.1), 0, W, H - .1, H + .06, 0, .04, t='t'); degraus(p, 1.7, 2.8, .02, 1, z=.02)
    meiaagua(p, W, L + .3, -8, -1.2, 2.55, 2.2, 0xa07a68, b=VM); [poste_v(p, L, z, 2.2, VM) for z in (-1.4, -4.6, -7.8)]; fx(p, VM, W, L + .32, 2.18, 2.34, -1.22, -1.16); p.mat('reboco', RO); p.cx(L - .1, L + .05, -.5, .75, -7.8, -4.6)
    solido(p, 0, W, -D, -1.6, -1, 3.2); solido(p, r, W, -1.6, 0, -1, 3.2); solido(p, 0, r, -1.6, 0, -1, .3)
def jardimrosa(p, l): # grade branca de ripas, brita com pedras brancas e arbustos, entrada de cimento, parabólica junto do muro lilás
    L = l.L; k = L - 6.0
    for t in l.beira(p, .1, k): cerca(p, 0, t, 1.2, BC, .28, 0xdad8d0)
    for t in l.beira(p, k + .1, L - .2): portao(p, 0, t, 1.2, BC, 2)
    l.chao(p, 0, k, -.1, 9, 'concreto', 0xa69a88, .03); l.chao(p, k, L - .2, -.1, 16, 'concreto', 0xb5b0a7, .05); l.chao(p, 0, 5.6, -1.2, 15, 'grama', 0xffffff, .05)
    g = np.random.default_rng(3); p.mat('caiado', 0xe6e4dd)
    for i in range(15): a = i / 15 * 6.28; x, z = 9.4 + 2.6 * math.cos(a), -3.4 + 1.3 * math.sin(a); s = float(g.uniform(.09, .17)); p.cx(x - s, x + s, 0, s * 1.3, z - s * .8, z + s * .8, 0, 'b')
    [planta(p, *q) for q in (('buxinho', 9.6, -3.5, 1.5), ('ligustro', 6.0, -4.4, .6, 1), ('arb', 5.0, -3.6, .6), ('samambaia', 11.2, -3.4, 1.0), ('buxinho', 12.4, -4.2, 1.0), ('buxinho', 7.8, -2.9, .9), ('tufo', 3.0, -1.6, .9), ('extremosa', 2.4, -5.6, .7, 1))]
    with p.em(mv(L - .02, 0, -.3, math.pi / 2)): mureta(p, 0, 15, 1.7, 0xb7a5bd, 'tijolo', e=.14)
    solido(p, L - .16, L + .02, -15.3, -.3, -1, 1.7); antenao(p, L - 1.0, 0, -4.6, .95, .5, 1.5)
# ---------- d4: casinha lilás sobre pilaretes ----------
def lilas(p): # quatro águas escuras, porta branca no meio com três degraus, venezianas brancas
    L, D = p.L, p.D; c = 0x9f9fb8; y = .62; H = 2.5; pes(p, L, D, y, 0xa39d90, 5); js = [J(x, .95, .8, 1.1, n=2, cq=0xe0dfda, fino=1) for x in (1.35, L - 2.15)]
    with p.em(mv(0, y, 0)):
        tabuas(p, 0, L, -D, 0, H, c, [js[0], P_(L / 2 - .42, .84, 2.1, pc=0xdad8d2)], [J(2, 1, .9, 1.05, n=2, fino=1), J(5, 1, .9, 1.05, n=2, fino=1)], [J(2, 1, .9, 1.05, n=2, fino=1), J(5, 1, .9, 1.05, n=2, fino=1)]); aberta(p, 1.35, .95, .8, 1.1, 0xd9dbdd, c2=0xc3d0cf); fechada(p, L - 2.35, .95, 1.1, 1.1, 0xc4c8d6); aro(p, L / 2 - .42, .02, .84, 2.1, 0xe0ded8, .06); quatro_aguas(p, 0, L, -D, 0, H + .1, 1.35, .6, 0x7c6b60, forro=0x8d877e, calhas=0)
    degraus(p, L / 2 - .7, L / 2 + .7, y, 3, 0x9f998c); solido(p, 0, L, -D, 0, -1, 3.2)
def matolilas(p, l): # mureta caiada velha com palanques, uma tábua caída, jardim solto e alto
    L = l.L
    for t in l.beira(p, 0, L): mureta(p, 0, t, .5, 0xcac8bf, 'caiado', e=.18, capa=0xa9a599); escora(p, t, 1.35, .55); solido(p, 0, t, -.2, .02, -1, 1.3)
    l.chao(p, 0, L, -.2, 17, 'grama', 0xffffff, .05); g = np.random.default_rng(8)
    for i in range(26): planta(p, ('tufo', 'touceira', 'tufo', 'samambaia')[i % 4], float(g.uniform(.4, L - .4)), float(g.uniform(-7.6, -.6)), round(float(g.uniform(.7, 1.3)), 2))
    [planta(p, *q) for q in (('arb', .9, -3.4, .6), ('touceira', 1.6, -5.2, 1.2), ('ligustro', 1.0, -8.5, .7, 1), ('extremosa', L - .6, -12, .8, 1))]; p.mat('madeira', 0xa9a397); p.quad((.2, 1.1, .02), (.2, .95, .02), (2.3, .45, .02), (2.3, .6, .02)); p.quad((2.3, .6, .0), (2.3, .45, .0), (.2, .95, .0), (.2, 1.1, .0)); poste(p, .1, -.9)
# ---------- d5: casa comprida ocre ----------
def ocre(p): # oitão ocre, alpendre de fibrocimento com porta de correr, painel de tábua, lado com janela
    L, D = p.L, p.D; c = 0xa58c72; b = 0xd9d3c6; H = 2.7; corpo(p, 0, L, -D, 0, H, c, [J(1.6, .05, 2.5, 2.1, n=2, cq=0xc9cbc9, ps=0), J(5.2, 1.0, .9, .9, n=1, cq=0xd6d4cc, fino=1)], [J(3, 1, 1.3, 1.1, n=2, fino=1), J(8, 1, 1.3, 1.1, n=2, fino=1)], [J(3.2, 1, 1.3, 1.1, n=2, fino=1), J(8.5, 1, 1.5, 1.1, n=2, fino=1)], [P_(3)], suj=.7)
    p.mat('reboco', b); p.quad((4.15, .02, .012), (5.1, .02, .012), (5.1, 2.35, .012), (4.15, 2.35, .012)); p.quad((.0, .02, .012), (1.55, .02, .012), (1.55, 2.35, .012), (.0, 2.35, .012))
    with p.lado('e'): p.mat('reboco', b); p.quad((D - 2.6, 0, .012), (D, 0, .012), (D, H - .1, .012), (D - 2.6, H - .1, .012))
    duas_aguas(p, 0, L, -D, 0, H, 1.5, .55, 0xa58474, parede_=c, beira=0x8d8478); fx(p, 0xcfcabd, .8, 7.6, 2.34, 2.42, -.02, .04, mt='madeira')
    telha(p, (.6, 2.3, 2.6), (L + .3, 2.3, 2.6), (L + .3, 2.62, 0), (.6, 2.62, 0), 0xaaa79f, 'fibro'); p.mat('madeira', 0x8d8478); p.quad((L + .3, 2.22, 2.6), (.6, 2.22, 2.6), (.6, 2.54, 0), (L + .3, 2.54, 0)); fx(p, 0xb9b4a8, .6, L + .3, 2.14, 2.24, 2.4, 2.5, mt='madeira'); p.mat('concreto', 0xb0a898); p.cx(.6, L + .2, -.5, .06, 0, 2.6, 0, 'b')
    [poste_v(p, x, 2.45, 2.2, b, .09) for x in (.75, L * .55, L + .15)]; p.mat('madeira', 0x8a6442); [p.cx(x, x + .13, .1, 2.1, .9, .94, 0, 'b') for x in np.arange(L - 1.9, L + .1, .15)]; fx(p, 0x6b4c30, L - 1.95, L + .15, 1.0, 1.08, .86, .9, mt='madeira')
    solido(p, 0, L, -D, 0, -1, 3); solido(p, L - 1.95, L + .15, .85, .95, -1, 2.1); [solido(p, x - .09, x + .09, 2.36, 2.54, -1, 2.2) for x in (.75, L * .55, L + .15)]
def patioocre(p, l): # grade branca com portões, ripas de madeira nas pontas, pátio de brita e roseira
    L = l.L; tb = 0x9a8a74
    for a, b in ((.05, 1.5), (L - 1.7, L - .1)):
        for t in l.beira(p, a, b): p.mat('madeira', tb); [p.cx(x, x + .1, .05, 1.2 + .05 * math.sin(x * 9), -.08, -.055, 0, 'b') for x in np.arange(.05, t - .08, .15)]; [p.cx(0, t, y, y + .07, -.13, -.08) for y in (.35, .95)]; solido(p, 0, t, -.15, 0, -1, 1.2)
    for t in l.beira(p, 1.6, 5.8): portao(p, 0, t, 1.15, BC)
    for t in l.beira(p, 5.9, 11.0): cerca(p, 0, t, 1.15, BC, .2, 0xb9b4a8)
    for t in l.beira(p, 11.1, 12.1): portao(p, 0, t, 1.15, BC)
    for t in l.beira(p, 12.1, L - 1.7): grade(p, 0, t, 1.15, BC, -.07, .1); solido(p, 0, t, -.14, 0, -1, 1.1)
    l.chao(p, 0, L, -.05, 9, 'concreto', 0xa59b8b, .03); l.chao(p, 0, 4.9, -9, 20, 'grama', 0xffffff, .04)
    [planta(p, *q) for q in (('azaleia', L - .7, -1.4, 1.2), ('arb', L - .5, -2.9, .55), ('touceira', L - .6, -4.4, 1.1), ('tufo', .4, -2.2, .9), ('tufo', .5, -4, .8))]; poste(p, 1.15, -.8)
# ---------- d6: casa verde-mar atrás do pomar ----------
VD = 0x86b49d
def verdemar(p): # varanda de postes verdes na esquerda, janelas de quatro folhas com veneziana branca
    L, D = p.L, p.D; x0 = 2.6; js = [J(4.2, .95, 1.4, 1.15, n=4, cq=0xe0dfda, fino=1), J(7.5, .95, .9, 1.1, n=2, cq=0xe0dfda, fino=1)]; H = 2.6; y = .35; W = L - x0
    f = [v | dict(x=v['x'] - x0) for v in js]; casinha(p, H, 1.4, VD, f, [J(3, 1, 1.1, 1.05, n=2, fino=1)], [P_(4.2, .85, 2.1, pc=0xe0dfda), J(1.6, 1, 1.1, 1.05, n=2, fino=1)], y, x0, L, .6, 0xa07d6c, emp=0x92bca6); janelas(p, js, BC)
    telha(p, (-.35, 2.12, -D), (-.35, 2.12, .3), (x0 + .02, 2.56, .3), (x0 + .02, 2.56, -D), 0xa07d6c); p.mat('madeira', BC); p.quad((-.35, 2.04, .3), (-.35, 2.04, -D), (x0, 2.48, -D), (x0, 2.48, .3)); p.quad((-.35, 2.0, .31), (x0, 2.44, .31), (x0, 2.57, .31), (-.35, 2.13, .31)); p.mat('concreto', 0xb5aa9a); p.cx(-.1, x0, -.8, 0, -D, .1, 0, 'b')
    for z in np.linspace(-.05, -D + .1, 4): p.mat(TB, 0x4f8f70); p.cx(-.05, .07, 0, 2.16, z - .06, z + .06, 0, 'b')
    p.cx(-.01, .03, .75, .82, -D + .1, -.05); solido(p, x0, L, -D, 0, -1, 3); solido(p, -.1, x0, -D, .1, -1, .35)
def pomar(p, l): # tela com palanques, laranjeira carregada, palmeiras, dracena vermelha e arvoredo da divisa
    L = l.L
    for t in l.beira(p, 0, L - 4.2): mureta(p, 0, t, .28, 0x9b968a, 'casca', e=.16, capa=0x8b867a); escora(p, t, 1.1, .32); solido(p, 0, t, -.2, .02, -1, 1.1)
    for t in l.beira(p, L - 4.2, L): mureta(p, 0, t, .28, 0x9b968a, 'casca', e=.16, capa=0x8b867a); escora(p, t, 1.1, .32); solido(p, 0, t, -.2, .02, -1, 1.1)
    with p.em(mv(.25, 0, -.2, math.pi / 2)): mureta(p, 0, 11, .75, 0x9a6b52, 'tijolo', e=.14)
    solido(p, .1, .28, -11.2, -.2, -1, .75); l.chao(p, 0, L, -.15, 16, 'grama', 0xffffff, .05); laranjeira(p, 10.6, -2.9, 1.35, 1); laranjeira(p, L - 1.4, -4.6, 1.05, 2)
    [planta(p, *q) for q in (('jeriva', 4.6, -2.0, .52, 1), ('ligustro', 1.5, -3.0, 1.15, 1), ('mata2', 1.7, -8.0, .62, 1), ('ligustro', 1.4, -5.6, 1.0, 1), ('bana', L - 2.6, -2.0, .55), ('buxinho', 6.6, -3.4, 1.0), ('touceira', 12.6, -1.6, .9), ('samambaia', 5.6, -1.4, 1.2), ('buxinho', 8.6, -1.6, 1.0), ('tufo', 3.2, -1.2, .9), ('tufo', 9.2, -4.2, .8))]
    dracena(p, 6.9, -1.7, 1.1, 1); dracena(p, 7.4, -2.2, .8, 2); dracena(p, 13.8, -2.6, 1.5, 3, 0x6f8a3e); poste(p, 7.6, -.7, 7.4)
def laranjeira(p, x, z, r, sem): # copa redonda de gomos com laranjas
    g = np.random.default_rng(sem); y = 1.1 + r; n, m = 15, 9; a = g.random((n, m)) * .3 + .82; a[-1] = a[0]; t = np.linspace(.02, math.pi - .02, m); f = np.linspace(0, 2 * math.pi, n); a[:, 0] = a[:, -1] = .9; A = np.array([[(x + r * a[i, j] * math.sin(q) * math.cos(b), y - r * a[i, j] * math.cos(q), z - r * a[i, j] * math.sin(q) * math.sin(b)) for j, q in enumerate(t)] for i, b in enumerate(f)]); p.mat('grama', 0x4c6636); p.fita(A, f * r, t * r); p.mat('madeira', 0x6a5847); p.tubo([(x, -.4, z), (x + .04, y - r * .7, z)], .09, 6)
    planta(p, 'ligustro', x + .25, z + .1, round(r * .72, 2), 1); p.mat('liso', 0xd98a2c)
    for k in range(26): i, j = int(g.integers(0, n)), int(g.integers(2, m - 2)); q = A[i, j] + (A[i, j] - [x, y, z]) * .03; p.cx(q[0] - .045, q[0] + .045, q[1] - .045, q[1] + .045, q[2] - .045, q[2] + .045)
    solido(p, x - .12, x + .12, z - .12, z + .12, -1, 2)
def dracena(p, x, z, h, sem=1, c=0x8a3a3c): # caule com tufo de folhas compridas
    g = np.random.default_rng(sem); p.mat('madeira', 0x7d705e); p.tubo([(x, -.2, z), (x, h * .6, z)], .035, 5)
    for i in range(16): a = i * 2.4; r = float(g.uniform(.35, .6)); u = h * (.55 + .3 * i / 16); d = np.array([math.cos(a), 0, math.sin(a)]); s = np.array([-d[2], 0, d[0]]) * .04; b = np.array([x, u, z]); m = b + d * r * .6 + [0, .25, 0]; e = b + d * r + [0, .12, 0]; p.mat('liso', esc(c, .8 + .3 * (i % 3) / 2)); [p.quad(*(q if k else q[::-1])) for q in ([b - s, b + s, m + s, m - s], [m - s, m + s, e + s * .2, e - s * .2]) for k in (0, 1)]
# ---------- d7: casa verde-limão ----------
def limao(p): # duas janelas de quatro folhas com venezianas brancas, empena de tábua cruzada branca, varanda ladrilhada branca na direita
    L, D = p.L, p.D; W = 6.5; c = 0xa3bd80; js = [J(1.25, .95, 1.1, 1.15, n=4, cq=0xdedcd6, fino=1), J(4.15, .95, 1.1, 1.15, n=4, cq=0xdedcd6, fino=1)]; y = .3
    casinha(p, 2.55, 1.5, c, js, [P_(4, .85, 2.1, pc=0xdedcd6), J(7, 1, 1.1, 1.05, n=2, fino=1)], [J(3, 1, 1.1, 1.05, n=2, fino=1), J(8, 1, 1.1, 1.05, n=2, fino=1)], y, 0, W, .75, 0xa08272, emp=0xd6d4cc, diag=1); janelas(p, js, BC)
    p.mat('ladrilho', 0xd9d7d0); p.cx(W, L, -.8, 0, -D, .3, 0, 'b'); meiaagua(p, W, L + .35, -D, .5, 2.5, 2.2, 0xa08272, b=0xcfcdc4)
    for z in np.linspace(.15, -D + .2, 5): p.mat(TB, 0x86a84c); p.cx(L - .16, L - .04, 0, 2.2, z - .06, z + .06, 0, 'b')
    p.cx(L - .12, L - .08, .75, .82, -D + .2, -2.6); p.cx(L - .12, L - .08, .4, .46, -D + .2, -2.6); p.mat('liso', 0xe6e4de); p.cx(3.0, 3.25, 1.15, 1.45, .0, .1, 0, 't'); solido(p, 0, W, -D, 0, -1, 3); solido(p, W, L, -D, .3, -1, y)
def patiolimao(p, l): # grade cinza-clara com portão de correr, brita e um pé de fruta novo
    L = l.L; c = 0xbfc1bf; k = 7.0
    for t in l.beira(p, .1, k): cerca(p, 0, t, 1.25, c, .15, 0xa5a198)
    for t in l.beira(p, k + .1, k + 5.3): portao(p, 0, t, 1.25, c)
    for t in l.beira(p, k + 5.4, L - .1): cerca(p, 0, t, 1.25, c, .15, 0xa5a198)
    l.chao(p, 0, L, -.1, 19, 'concreto', 0xa3988a, .03); [planta(p, *q) for q in (('extremosa', 2.4, -2.6, .42, 1), ('touceira', L - 1.2, -6, 1.1), ('ligustro', L - 1.0, -9, .9, 1), ('arb', L - 1.0, -3.5, .6), ('ligustro', L - .9, -13, .9, 1))]
# ---------- d8: casa branca de empena roxa ----------
RX = 0x5a5788
def roxa(p): # tábua branca, empena e esquadrias roxo-azuladas, telheiro de telha translúcida na direita
    L, D = p.L, p.D; W = 7.4; c = 0xdedcd8; y = .35; H = 2.65; casinha(p, H, 1.55, c, [dict(t='o', x=4.75, y=.02, w=.95, h=2.15, d=.5, fc=0x2a2830, vs=[])], [J(4, 1, 1.1, 1.05, n=2, cq=RX, fino=1)], [J(3, 1, 1.1, 1.05, n=2, cq=RX, fino=1), J(8, 1, 1.1, 1.05, n=2, cq=RX, fino=1)], y, 0, W, .65, 0x86756a, emp=RX, bei=0x4a4a66)
    fechada(p, 1.25, .95, 1.25, 1.15, RX); folha_v(p, 4.25, .02, .46, 2.15, 0x7473a0, .02); folha_v(p, 5.74, .02, .46, 2.15, 0x7473a0, .02); aro(p, 4.75, .02, .95, 2.15, RX, .05); degraus(p, 4.5, 5.95, y, 1); p.mat('concreto', 0xb0aa9e); p.cx(4.5, 5.95, -.9, -.17, 0, .3, 0, 'bt')
    telha(p, (L + .2, 2.15, -1.0), (L + .2, 2.15, -8.5), (W, 2.55, -8.5), (W, 2.55, -1.0), 0xc9cdbf, 'fibro'); p.mat('liso', 0x9ea594); p.quad((W, 2.47, -1.0), (W, 2.47, -8.5), (L + .2, 2.07, -8.5), (L + .2, 2.07, -1.0))
    for z in (-1.15, -4.7, -8.3): p.mat(TB, 0x3f5f94); p.cx(L, L + .1, -.9, 2.1, z - .05, z + .05, 0, 'bc')
    p.cx(L, L + .1, 2.0, 2.09, -8.4, -1.05); solido(p, 0, W, -D, 0, -1, 3.1); [solido(p, L, L + .1, z - .06, z + .06, -1, 2.2) for z in (-1.15, -4.7, -8.3)]
def patioroxa(p, l): # grade branca sobre mureta, placa de caixa no poste com dois refletores, parabólica
    L = l.L; k = L - 4.6
    for t in l.beira(p, .2, k): cerca(p, 0, t, 1.25, BC, .22, 0xb5b1a6)
    for t in l.beira(p, k + .1, L - .1): portao(p, 0, t, 1.25, BC)
    with p.em(mv(.1, 0, -.2, math.pi / 2)): mureta(p, 0, 9, 1.35, 0xa88f72, 'casca', e=.14)
    solido(p, -.05, .12, -9.2, -.2, -1, 1.35); l.chao(p, .2, L, -.1, 18, 'concreto', 0xa09788, .03); antenao(p, 3.9, 0, -3.1, .95, -.7, 1.0); p.mat('liso', 0x4a4644); p.tubo([(2.3, -.5, -1.5), (2.3, 3.3, -1.5)], .055, 6); solido(p, 2.2, 2.4, -1.6, -1.4, -1, 3)
    with p.em(mv(2.3, 0, -1.5, .35)): fx(p, 0x5a5654, -.68, .68, 2.7, 3.6, -.11, .11, mt='alu'); fx(p, 0xd2cfc6, -.62, .62, 2.76, 3.54, .11, .118, t='t'); recado(p, -.45, .45, 2.95, 3.35, .118, 0xb3b3bb); p.mat('liso', 0x3a3a3c); [(p.tubo([(s * .5, 3.6, 0), (s * .7, 3.85, .35), (s * .8, 3.8, .75)], .015, 4), p.cx(s * .8 - .09, s * .8 + .09, 3.68, 3.82, .7, .86)) for s in (-1, 1)]
    [planta(p, *q) for q in (('tufo', 5.4, -.7, .6), ('tufo', 8.8, -.6, .6), ('azaleia', 1.0, -4.6, .9))]
# ---------- d9: casa verde-água de alpendre ----------
def menta(p): # janela branca, porta recuada em alpendre de poste branco, empena de tábua branca
    L, D = p.L, p.D; c = 0x9ac3bf; H = 2.6; y = .3; h = 1.5; r = 4.4; b = 0xdcdad4; pes(p, L, D, y); p.M = p.M @ mv(0, y, 0)
    tabuas(p, 0, L, -D, -1.7, H, c, [P_(r + .5, .85, 2.1, pc=b), J(r + 1.9, 1, .95, 1.05, n=2, cq=b, fino=1)], [J(3, 1, 1.1, 1.05, n=2, fino=1), J(8, 1, 1.1, 1.05, n=2, fino=1)], [J(3, 1, 1.1, 1.05, n=2, fino=1), J(8, 1, 1.1, 1.05, n=2, fino=1)], [P_(3)]); tabuas(p, 0, r, -1.7, 0, H, c); fechada(p, 1.35, .9, 1.4, 1.2, b)
    p.mat('concreto', 0xb7b2a7); p.cx(r, L + .02, -.8, 0, -1.7, .02, 0, 'b'); poste_v(p, L - .1, -.1, H - .02, b, .07); p.mat(TB, b); p.cx(r, L, H - .2, H, -.12, 0, 0, ''); duas_aguas(p, 0, L, -D, 0, H, h, .65, 0x9a877a, parede_=b, beira=b, bf=.6); frontao(p, 0, L, H, h, 0xd6d6d0); beiral(p, 0, L, H, h, .62, .65, b); fx(p, b, 0, L, H - .05, H + .05, 0, .04, t='t')
    solido(p, 0, L, -D, -1.7, -1, 3); solido(p, 0, r, -1.7, 0, -1, 3); solido(p, r, L, -1.7, .02, -1, .3)
def filete(p, l): # muro baixo de pedra em filetes com nicho de veneziana branca, grade e entrada de asfalto
    L = l.L; pe = 0x83715f; k = L - 3.8
    for t in l.beira(p, .25, k): 
        mureta(p, 0, t, .5, pe, 'pedra', e=.2, capa=0x8d7460); g = np.random.default_rng(4); [fx(p, esc(pe, float(g.uniform(.75, 1.25))), x, min(t, x + float(g.uniform(.4, .9))), y, y + .055, 0, .015 + .012 * (i % 3), mt='pedra', t='tb') for i, y in enumerate(np.arange(.03, .46, .07)) for x in np.arange(.0, t - .3, 1.0)]; solido(p, 0, t, -.22, .03, -1, 1.2)
        grade(p, 2.9, t, 1.3, BC, -.09, .56); p.mat('pedra', pe); [p.cx(x, x + .28, .5, 1.42, -.22, .03, 0, 'b') for x in (.0, 2.55)]; p.cx(.0, 2.83, 1.4, 1.54, -.24, .05, 0, ''); fechada(p, .32, .56, 2.2, .82, 0xdedcd8, -.1); p.mat('casca', 0xc9c6be); p.quad((2.55, .5, -.18), (.28, .5, -.18), (.28, 1.4, -.18), (2.55, 1.4, -.18))
    for t in l.beira(p, k + .05, L - .1): grade(p, 0, .35, 1.3, BC, -.09, .1)
    l.chao(p, 0, k, -.2, 7, 'concreto', 0xa89f90, .03); l.chao(p, k, L, 0, 18, 'concreto', 0x66645f, .05); [planta(p, *q) for q in (('buxinho', 4.6, -1.3, 1.1), ('azaleia', 6.2, -1.5, .7), ('tufo', 3.4, -1.2, .7))]; poste(p, .45, -.75, 7.6); poste(p, 2.5, -1.4, 8.8)
# ---------- d10: casa da esquina ----------
def gelo(p): # quatro águas baixas de telha cinza, varanda de postes finos na esquerda, janela marrom de quatro folhas
    L, D = p.L, p.D; c = 0xd2cbc1; m = 0x967362; y = .3; H = 2.55; x0 = 2.3; W = L - x0; pes(p, L, D, y); fy = [J(6.0, .95, 1.2, 1.2, n=2, cq=0xd9d5cc, fino=1)]
    with p.em(mv(0, y, 0)):
        tabuas(p, x0, L, -D, 0, H, c, [v | dict(x=v['x'] - x0) for v in fy], [J(2.4, 1, 1.2, 1.1, n=2, cq=m, fino=1)], [P_(2.6, .85, 2.1, pc=m), J(5.2, 1, 1.1, 1.05, n=2, cq=m, fino=1)]); janelas(p, fy, m); fechada(p, x0 + 1.2, 1.45, .6, .55, m); p.mat('concreto', 0xb3a596); p.cx(-.02, x0, -.8, 0, -D, .02, 0, 'b'); p.mat(TB, 0xc9c5bc); [p.cx(.02, .1, 0, H, z - .04, z + .04, 0, 'bc') for z in (-.06, -D * .35, -D * .68, -D + .06)]; p.cx(.04, .08, .8, .86, -D + .06, -1.4)
        quatro_aguas(p, 0, L, -D, 0, H + .12, 1.15, .65, 0x6f6e6b, mt='fibro', forro=0xcfcbc2); p.mat('concreto', 0x6a6966)
    solido(p, x0, L, -D, 0, -1, 3); solido(p, -.02, x0, -D, .02, -1, y)
def muretalaranja(p, l): # mureta chapiscada com pilares de topo laranja e grade, cicas na frente; dobra a esquina
    L = l.L; w = 0xd9d6ce
    def pil(): p.mat('caiado', w); p.cx(-.14, .14, -.5, 1.35, -.24, .04, 0, 'b'); p.mat('ladrilho', 0xb8764a); p.cx(-.18, .18, 1.35, 1.44, -.28, .08)
    def linha(t, n):
        mureta(p, 0, t, .6, w, 'caiado', e=.18); grade(p, 0, t, 1.2, BC, -.09, .64); solido(p, 0, t, -.2, .02, -1, 1.2); [p.peca(('pil',), i * t / n, 0, 0, pil) for i in range(n + 1)]
    for t in l.beira(p, .1, L - 1.3): linha(t, max(1, round(t / 3.4)))
    for t in l.beira(p, L - 1.3, L): mureta(p, 0, t, 1.45, w, 'caiado', e=.18); solido(p, 0, t, -.2, .02, -1, 1.45)
    with p.em(mv(.1, 0, -12.2, -math.pi / 2)): linha(12.1, 4)
    l.chao(p, 0, L, -.15, 13, 'concreto', 0xaaa294, .03); l.chao(p, 2.6, L - 1.4, -.2, 2.4, 'grama', 0xffffff, .06); cica(p, 4.0, -1.2, .85, 1); cica(p, 6.1, -1.2, 1.1, 2)
def cica(p, x, z, r, sem): # coroa de folhas de pena arqueadas
    g = np.random.default_rng(sem); p.mat('madeira', 0x5a4c3c); p.tubo([(x, -.1, z), (x, .5, z)], .14, 7, 0, 1)
    for i in range(22):
        a = i * 2.4; k = r * (.75 + .3 * float(g.random())); el = .25 + .75 * (i / 22); d = np.array([math.cos(a), 0, math.sin(a)]); s = np.array([-d[2], 0, d[0]]); b = np.array([x, .5, z]); q = [b + d * k * t + [0, el * k * 1.9 * (t - .75 * t * t), 0] for t in (0, .35, .7, 1)]; w = (.03, .13, .12, .02); p.mat('grama', [0x46602f, 0x557038, 0x3c5529][i % 3])
        for j in range(3):
            for u in (1, -1): Q = [q[j], q[j + 1], q[j + 1] + s * u * w[j + 1] + [0, .05, 0], q[j] + s * u * w[j] + [0, .05, 0]]; p.quad(*Q); p.quad(*Q[::-1])
# ---------- lado do rio e a pista ----------
def talude(p, l): # capa de grama por cima do passeio do jogo: sobe logo atrás da guia e desce para o rio, em malha miúda para seguir o morro
    X = sorted({0, l.L, *np.linspace(0, l.L, round(l.L / .7) + 1), *(a for a, _ in l.p if 0 < a < l.L)}); f = np.interp(X, [a for a, _ in l.p], [b for _, b in l.p]); W = ((-.02, .2), (-.2, .34), (-.8, .4), (-1.4, .4), (-2.0, .36), (-2.6, .02)); p.mat('grama', 0xe6dcc2); m = len(W)
    P = [(x, y, b + z) for x, b in zip(X, f) for z, y in W]; p._p(P, [(0, 1, 0)] * len(P), [(q[0], -q[2]) for q in P], [t for i in range(len(X) - 1) for j in range(m - 1) for a in (i * m + j,) for t in ((a, a + m, a + m + 1), (a, a + m + 1, a + 1))])
def margem(sem, plantas, mato=0): # grama e terra no lugar da calçada, capim e arvoredo da beira
    def f(p, l):
        L = l.L; g = np.random.default_rng(sem); talude(p, l); mato and l.chao(p, 0, L, -1.95, 13, 'grama', 0xffffff, .13, 1.6, 1.4)
        for i in range(round(L / 1.5)): planta(p, 'tufo', float(g.uniform(.3, L - .3)), float(np.interp(L / 2, *zip(*l.p))) - float(g.uniform(1.6, 5.5)), round(float(g.uniform(.6, 1.2)), 2))
        for t, x, z, s in plantas: planta(p, t, x * L, z, s, 1)
    return f
def lombada(p): # lombada baixa com faixas amarelas e a placa
    L = p.L; pf = [(0, .05), (-.4, .11), (-.85, .135), (-1.3, .11), (-1.7, .05)]; n = 8; w = L / n
    for i in range(n): p.mat('liso' if i % 2 else 'concreto', 0xc79a2e if i % 2 else 0x4f4e4c); p.fita(np.array([[(x, y, z) for z, y in pf] for x in (i * w, (i + 1) * w)]), [0, w], [0, .4, .85, 1.3, 1.7], lisoj=1)
def placalomb(p):
    p.mat('zinco', 0x9a9da0); p.tubo([(0, -.4, 0), (0, 2.6, 0)], .03, 6)
    with p.em(mv(0, 2.35, .04) @ giro(math.pi / 4)): fx(p, 0x26282a, -.3, .3, -.3, .3, -.01, .004); fx(p, 0xd3a326, -.27, .27, -.27, .27, .004, .01, t='t')
    p.mat('liso', 0x1c1d1f); t = np.linspace(0, math.pi, 7); A = [(-.2, 2.28, .056)] + [(.13 * math.cos(math.pi - a), 2.28 + .1 * math.sin(a), .056) for a in t] + [(.2, 2.28, .056)]; p._p([(0, 2.24, .056)] + A, [(0, 0, 1)] * (len(A) + 1), [(0, 0)] * (len(A) + 1), [(0, i + 1, i) for i in range(1, len(A))]); solido(p, -.05, .05, -.05, .05, -1, 2.5)
# ---------- lugares ----------
P = lambda nome, a, b, D, fn, **k: OBRAS.append(dict(nome=nome, a=list(a), b=list(b), L=math.dist(a, b), D=D, fn=fn, **k))
P('embasamento', (-151.6, 146.15), (-162.2, 146.15), 6.6, basemento, low=-2); P('riocenter', (-163.05, 144.45), (-173.0, 155.2), .4, riocenter, low=-1)
D2 = Lote(47, 66); D2.casa('sobrado verde', 7.8, 16.8, -4.0, 11, verdeagua, alt=-0.2); D2.casa('puxado', .8, 6.6, -12.5, 5, puxado, alt=-0.1); D2.frente('muro verde', 16, muroverde)
D3 = Lote(66.3, 89.5); D3.casa('casa rosa', 7.4, 17.8, -7, 11, rosa, alt=-0.35); D3.frente('jardim rosa', 16, jardimrosa)
D4 = Lote(89.7, 101.8); D4.casa('casa lilas', 3.4, 11.2, -8.6, 7.5, lilas, alt=-0.2); D4.frente('mato lilas', 17, matolilas)
D5 = Lote(102, 116.8); D5.casa('casa ocre', 5.2, 13.2, -7, 13, ocre, alt=-0.35); D5.frente('patio ocre', 20, patioocre)
D6 = Lote(117, 133.8); D6.casa('casa verde-mar', 3.2, 12.6, -6, 9, verdemar, alt=-0.35); D6.frente('pomar', 16, pomar)
D7 = Lote(134, 149.6); D7.casa('casa limao', .7, 10.0, -5, 13.5, limao, alt=-0.4); D7.frente('patio limao', 19, patiolimao)
D8 = Lote(149.8, 164.8); D8.casa('casa roxa', 4.7, 14.3, -4, 14, roxa, alt=-0.4); D8.frente('patio roxa', 18, patioroxa)
D9 = Lote(165, 177.8); D9.casa('casa menta', 1.0, 8.8, -6.5, 13, menta, alt=-0.4); D9.frente('muro filete', 18, filete)
D10 = Lote(178, 190.2); D10.casa('casa gelo', 1.3, 10.6, -3, 8.6, gelo, alt=-0.1); D10.frente('mureta laranja', 13, muretalaranja)
for i, (a, b, q) in enumerate(((36, 62, [('mata2', .1, -9, .8), ('touceira', .3, -5, 1.1), ('mata2', .45, -8, .75), ('bana', .62, -6, .9), ('ligustro', .75, -5, 1.0), ('mata2', .92, -9, .85)]), (62, 92, [('arb', .06, -4.6, .7), ('mata2', .2, -8, .8), ('ligustro', .36, -5, 1.1), ('touceira', .5, -4.6, 1.2), ('mata2', .62, -8.5, .9), ('bana', .78, -6, 1.0), ('mata2', .93, -7.6, .75)]), (92, 122, [('mata2', .08, -7.4, .8), ('touceira', .22, -4.6, 1.1), ('ligustro', .36, -5.4, 1.0), ('mata2', .52, -8, .85), ('arb', .66, -4.4, .8), ('mata2', .82, -7, .7), ('ligustro', .95, -5, .9)]), (122, 158, [('touceira', .05, -4.8, 1.2), ('mata2', .17, -7.6, .85), ('ligustro', .3, -5, 1.1), ('mata2', .43, -7.2, .75), ('bana', .56, -5.6, .9), ('mata2', .7, -8, .9), ('arb', .82, -4.6, .8), ('ligustro', .94, -5.4, 1.0)]), (158, 192, [('mata2', .08, -7.4, .8), ('ligustro', .22, -5, 1.0), ('touceira', .36, -4.6, 1.1), ('mata2', .5, -7.6, .85), ('arb', .63, -4.6, .8), ('mata2', .77, -7.8, .8), ('ligustro', .92, -5.2, .9)]))): Lote(a, b, 3.5, 1).frente(f'margem {i}', 13, margem(i + 1, q, i < 2))
_c, _d = anda(G, noeixo(170)); _n = np.array([-_d[1], _d[0]]); P('lombada', _c + _n * 3.3 + _d * .85, _c - _n * 3.3 + _d * .85, 1.7, lombada, cola=1); P('placa lombada', _c + _n * 3.75 - _d * 2.2, _c + _n * 4.75 - _d * 2.2, 1, placalomb, cola=1)
