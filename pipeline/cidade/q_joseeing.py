# Rua José Eing, da Princesa Isabel até a Henrique Hobold: 19 lotes pela ficha referencias/ruas/jose_eing.json (vista de rua de junho de 2025), com telhados e divisas pela foto aérea do Estado.
# Lado 'e' = noroeste, x cresce com s. Lado 'd' = sudeste, x = s1 - s. o = distância do eixo A-B. A loja de marquise verde e o prédio velho da esquina da Irmã Teofana são da quadra teofana1.
from leve import *
A_, B_ = np.array([-358., 348.]), np.array([-186., 163.]); R = Rua(A_, B_); P = R.poe
TIRA = [[-318.3, 339.9], [-356.7, 309.6], [-348.5, 300.7], [-330.1, 285.6], [-312.1, 267.5], [-323.7, 271.3], [-318.2, 263.8], [-281.7, 242.5], [-274.0, 234.4], [-266.5, 227.4], [-257.4, 218.2], [-292.4, 231.1], [-273.6, 211.0], [-256.4, 267.0], [-244.6, 259.8], [-219.1, 258.4], [-234.3, 278.3], [-239.7, 177.0], [-207.0, 222.1], [-240.6, 338.3]]
eixo = lambda s: float(np.interp(s, [0, 12, 86, 111, 164, 178, 190, 241, 253], [-.4, .1, 1.3, 1.2, -.4, -.3, .9, .6, -.2])) # a pista do jogo não é bem reta
def livre(nome, a, b, D, fn, **k): # a = ponta esquerda de quem olha, b = direita, em (s, o com sinal: noroeste positivo)
    q = lambda v: [round(float(t), 3) for t in A_ + R.d * v[0] + R.n * v[1]]; R.obras.append(dict(nome=nome, a=q(a), b=q(b), L=math.dist(a, b), D=D, fn=fn, **k))
BC, OC, MD, GR = 0xe6e4de, 0xbd8a4c, 0x6e4a33, 0x33363a
# ---------- peças ----------
def tom(c, k): return sum(min(255, int((c >> s & 255) * k)) << s for s in (16, 8, 0))
def barro(c): l = lambda v: ((v / 255 + .055) / 1.055) ** 2.4; g = lambda v: round(255 * (1.055 * min(1, v) ** (1 / 2.4) - .055)); a, b, d = (l(c >> s & 255) for s in (16, 8, 0)); return g(a * .7) << 16 | g(b * 2.5) << 8 | g(d * 4.6) # de q_hobold: a foto da telha puxa para o vermelho
_telha, _cume = casas.telha, casas.cumeeira
def telha(p, a, b, c, d, cor=0xffffff, mt='telha'): _telha(p, a, b, c, d, barro(cor) if mt == 'telha' else cor, mt)
def cumeeira(p, a, b, cor=0xffffff): _cume(p, a, b, barro(cor))
casas.telha, casas.cumeeira = telha, cumeeira
_parede = parede
def lados(l): return [dict(cq=0xd4d6d6, n=2) | v | dict(t='s') if v['t'] == 'j' else v for v in l]
def parede(p, x0, x1, y0, y1, cor, vs=(), z=0, **k): # aceita também a janela rente ('s') das laterais, sem abrir vão
    _parede(p, x0, x1, y0, y1, cor, [v for v in vs if v['t'] != 's'], z, **k)
    for v in vs:
        if v['t'] == 's': x, y, w, h, c = v['x'], v['y'], v['w'], v['h'], v.get('cq', 0xd4d6d6); p.mat('alu', c); p.cx(x, x + w, y, y + h, z, z + .04, 0, 't'); p.mat('vidro', 0xffffff, 41.5, w, h); [p.quad((a, y + .06, z + .045), (b, y + .06, z + .045), (b, y + h - .06, z + .045), (a, y + h - .06, z + .045)) for a, b in ((x + .06, x + w / 2 - .03), (x + w / 2 + .03, x + w - .06))]
def cruz2(a, b): return float(a[0] * b[1] - a[1] * b[0])
def poli(p, pts, z, mt, c, s=1, sd=5, w=9, h=99): # chapa de contorno qualquer em pé
    A = np.array(pts, float); F = [f if (cruz2(A[f[1]] - A[f[0]], A[f[2]] - A[f[0]]) > 0) == (s > 0) else (f[0], f[2], f[1]) for f in orelhas(pts)]; p.mat(mt, c, sd, w, h); p._p([(x, y, z) for x, y in pts], [(0, 0, s)] * len(pts), pts, F)
def bloco3(p, pts, z0, z1, mt, c): # contorno em pé com espessura
    pts = pts if sum(cruz2(a, b) for a, b in zip(pts, pts[1:] + pts[:1])) > 0 else pts[::-1]; poli(p, pts, z1, mt, c); poli(p, pts, z0, mt, c, -1); [p.quad((a, b, z1), (a, b, z0), (e, d, z0), (e, d, z1)) for (a, b), (e, d) in zip(pts, pts[1:] + pts[:1])]
def deitado(p, pts, y, mt, c, s=1, sd=5): # tampo de planta qualquer (x, z)
    A = np.array(pts, float); F = [f if (cruz2(A[f[1]] - A[f[0]], A[f[2]] - A[f[0]]) < 0) == (s > 0) else (f[0], f[2], f[1]) for f in orelhas(pts)]; p.mat(mt, c, sd); p._p([(x, y, z) for x, z in pts], [(0, s, 0)] * len(pts), [(x, -z) for x, z in pts], F)
def anda(a, b): return mv(a[0], 0, a[1], math.atan2(-(b[1] - a[1]), b[0] - a[0])) # x de a para b, z para fora
def gradil(p, x0, x1, y0, y1, c, z=-.07, passo=.13, ponta=.0): # barras em pé (q_junhosul)
    n = max(1, round((x1 - x0) / 2.2)); w = (x1 - x0) / n; e = lambda x, y: np.diag([x, y, 1., 1.])
    def f(): p.mat('liso', c); p.cx(-.03, .03, -.1, 1, -.03, .03, 0, 'b'); [p.cx(.03, 2.17, q - .02, q + .02, -.02, .02, 0, 'ed') for q in (.09, .94 - ponta)]; [p.cx(q - .011, q + .011, 0, 1, -.011, .011, 0, 'bc') for q in np.linspace(0, 2.2, round(2.2 / passo) + 1)[1:-1]]
    for i in range(n): p.peca(('gdl', c, passo, ponta), x0 + i * w, y0, z, f, e(w / 2.2, y1 - y0))
    p.mat('liso', c); p.cx(x1 - .03, x1 + .03, y0 - .1, y1, z - .03, z + .03, 0, 'b')
def portao(p, x0, x1, h, c, folhas=1, z=-.07, passo=.13, cheio=0): portao_(p, x0, x1, h, c, folhas, z, passo, cheio); solido(p, x0, x1, z - .06, z + .06, -1, h)
def muro(p, x0, x1, h, c, mt='reboco', ate=None, **k): mureta(p, x0, x1, h, c, mt, **k); solido(p, x0, x1, -.2, .02, -1, ate or h)
def murolado(p, x, z0, z1, h, c, mt='reboco', capa=None, vira=0): # divisa, da rua (z0) para o fundo (z1)
    with p.em(mv(x, 0, z0, math.pi / 2)): mureta(p, 0, z0 - z1, h, c, mt, capa=capa); solido(p, 0, z0 - z1, -.17, .02, -1, h)
def bolota(p, x, z, r, c=0x4c6a2c): # moita podada em bola
    def f():
        g = np.random.default_rng(4); a, b = np.linspace(0, 2 * math.pi, 11), np.linspace(.12, math.pi * .8, 7); k = g.uniform(.92, 1.08, (11, 7)); k[-1] = k[0]; p.mat('grama', c); p.fita(np.array([[(math.sin(v) * math.cos(u) * k[i, j], .75 + math.cos(v) * k[i, j], -math.sin(v) * math.sin(u) * k[i, j]) for j, v in enumerate(b)] for i, u in enumerate(a)]), a, b, inv=1)
    p.peca(('bola', c), x, 0, z, f, np.diag([r, r, r, 1.])); solido(p, x - r * .6, x + r * .6, z - r * .6, z + r * .6, -1, r * 1.5)
def cipreste(p, x, z, h, r): # copa em coluna (q_teofana1)
    n, m = 12, 10; g = np.random.default_rng(7); f = np.linspace(0, 2 * math.pi, n); t = np.linspace(0, 1, m); a = g.random((n, m)) * .35 + .8; a[-1] = a[0]; k = lambda q: r * (math.sin(min(1, q * 3.2 + .25) * 1.57) * (1 - q ** 2.2) + .03)
    def q(): p.mat('grama', 0x5a6a48); p.fita(np.array([[(math.cos(b) * k(u) * a[i, j], .25 + u * h, -math.sin(b) * k(u) * a[i, j]) for j, u in enumerate(t)] for i, b in enumerate(f)]), f, t * h, lisoi=0, lisoj=0); p.mat('madeira', 0x5a4636); p.tubo([(0, -.4, 0), (0, .8, 0)], .09, 6)
    p.peca(('cip', h, r), x, 0, z, q); solido(p, x - .25, x + .25, z - .25, z + .25, -1, h)
def globo(p, x, z, h=3.2): # poste preto de um globo
    def f(): p.mat('liso', 0x1f2226); p.tubo([(0, -.2, 0), (0, .5, 0), (0, .55, 0), (0, h, 0)], [.08, .08, .045, .04], 6); p.cx(-.09, .09, h, h + .06, -.09, .09); bola(p, 0, h + .24, 0, .2, 0xf0eee6, n=10)
    p.peca(('globo', h), x, 0, z, f); solido(p, x - .1, x + .1, z - .1, z + .1, -1, h)
def poste(p, x, z, h=8.8): # poste de concreto de base caiada
    p.mat('concreto', 0xa9a69d); p.tubo([(x, 1.5, z), (x, h, z)], [.155, .1], 8, 0, 1); p.mat('caiado', 0xdedbd2); p.tubo([(x, -.5, z), (x, 1.5, z)], [.17, .158], 8); p.mat('madeira', 0x6a5c4c); p.cx(x - .9, x + .9, h - .5, h - .4, z - .05, z + .05); p.mat('zinco', 0x8e9395); p.cx(x - .12, x + .12, h - 1.9, h - 1.3, z + .12, z + .36); solido(p, x - .15, x + .15, z - .15, z + .15, -1, h)
def banco(p, x, z, r=0): # banco de concreto da praça
    def f(): p.mat('concreto', 0xb7b2a6); p.cx(-.9, .9, .4, .49, -.24, .24, 0, ''); [p.cx(q - .09, q + .09, -.2, .4, -.19, .19, 0, 'bc') for q in (-.6, .6)]
    p.peca(('banco',), x, 0, z, f, mv(0, 0, 0, r)); s = .9 if not r else .5; solido(p, x - s, x + s, z - s * .4 - .1, z + s * .4 + .1, -1, .5)
def telhado4(p, x0, x1, z0, z1, y, h, b, cor, **k): quatro_aguas(p, x0, x1, z0, z1, y, h, b, cor, **k)
def folhas(p, x, y, w, h, c, z=0): # veneziana de duas folhas aberta ao lado do vão
    def f(): p.mat('liso', c); [p.cx(*q, 0, .04, 0, 't') for q in ((0, .05, 0, h), (.45, .5, 0, h), (.05, .45, 0, .06), (.05, .45, h - .06, h), (.05, .45, h / 2 - .03, h / 2 + .03))]; p.mat('liso', tom(c, .84)); p.quad((.05, .05, .01), (.45, .05, .01), (.45, h - .05, .01), (.05, h - .05, .01)); p.mat('liso', c); n = round(h / .11); [p.quad((.05, .06 + k * (h - .12) / n, .032), (.45, .06 + k * (h - .12) / n, .032), (.45, .06 + (k + .75) * (h - .12) / n, .014), (.05, .06 + (k + .75) * (h - .12) / n, .014)) for k in range(n)]
    for u in (x - .53, x + w + .03): p.peca(('fv', h, c), u, y, z, f)
def fechada(p, x, y, w, h, c): # veneziana fechada
    def f(): p.mat('liso', c); [p.cx(*q, 0, .06, 0, 't') for q in ((0, .06, 0, h), (w - .06, w, 0, h), (.06, w - .06, 0, .06), (.06, w - .06, h - .06, h), (w / 2 - .05, w / 2 + .05, .06, h - .06))]; p.mat('liso', tom(c, .8)); p.quad((.05, .05, .012), (w - .05, .05, .012), (w - .05, h - .05, .012), (.05, h - .05, .012)); p.mat('liso', c); n = round(h / .1); g = (h - .12) / n; [p.quad((a, .06 + k * g, .045), (e, .06 + k * g, .045), (e, .06 + (k + .75) * g, .016), (a, .06 + (k + .75) * g, .016)) for k in range(n) for a, e in ((.06, w / 2 - .05), (w / 2 + .05, w - .06))]
    p.peca(('vf', w, h, c), x, y, 0, f)
FJ = lambda W, y=1., c=0xd4d6d6: lados([J(k, y, 1.4, 1.1, n=2, cq=c) for k in np.arange(1.6, W - 1.8, 4.2)]) # janelas simples dos lados e fundos
def simples(c, h, cob, cor, inc=1.4, b=.5, vs=(), janc=0xd4d6d6, mt='telha'): # casa que só a aérea mostra
    def f(p):
        L, D = p.L, p.D; corpo(p, 0, L, -D, 0, h, c, list(vs) or [J(1.2, 1, 1.5, 1.15, n=2, cq=janc, fino=1), P_(3.6, .9, pc=MD)] + ([J(L - 2.8, 1, 1.5, 1.15, n=2, cq=janc, fino=1)] if L > 8 else []), FJ(D), FJ(D), FJ(L), suj=.5)
        if cob == '4': telhado4(p, 0, L, -D, 0, h + .05, inc, b, cor, mt=mt)
        elif cob == 'l': platibanda(p, 0, L, -D, 0, h - .5, .5, c, laje=cor)
        else: duas_aguas(p, 0, L, -D, 0, h + .05, inc, b, cor, mt=mt, parede_=c, frente=int(cob == 'f'))
        solido(p, 0, L, -D, 0, -1, h)
    return f
def carro(p, x, z, r, c): # carro parado, sem marca e sem placa (de q_wessler, reduzido)
    def f():
        T = [(-2.0, .35), (-2.05, .75), (-1.85, .95), (-1.2, 1.0), (-.65, 1.42), (.75, 1.45), (1.35, 1.02), (1.95, .9), (2.05, .6), (2.0, .35)]
        with p.em(mv(0, 0, 0)): bloco3(p, T, -.8, .8, 'alu', c); p.mat('vidro', 0xffffff, 41.5, 2, .5)
        for s in (1, -1):
            q = [(-1.05, 1.02), (1.15, 1.02), (.68, 1.38), (-.6, 1.36)]; poli(p, q, s * .81, 'vidro', 0xffffff, s, 41.5, 2, .5)
            for a in (-1.25, 1.25):
                p.mat('borracha', 0x1c1d1f); p.tubo([(a, .31, s * .6), (a, .31, s * .83)], .31, 12, 0, 1); p.mat('zinco', 0xa9acae); p.tubo([(a, .31, s * .8), (a, .31, s * .84)], .17, 8, 0, 1)
        for a, e in ((2.0, 2.1), (-2.12, -2.0)): fx(p, 0x26282a, a, e, .33, .55, -.76, .76, t='') # para-choques, grade, faróis e lanternas
        fx(p, 0x26282a, 2.0, 2.065, .62, .76, -.4, .4, t=''); [(fx(p, 0xdadcdb, 1.97, 2.05, .66, .82, z_ - .15, z_ + .15, t=''), fx(p, 0x8c2f28, -2.07, -1.95, .72, .9, z_ - .12, z_ + .12, t='')) for z_ in (-.6, .6)]
        p.mat('vidro', 0xffffff, 41.5, 1.5, .5); p.quad((.8, 1.41, .7), (1.32, 1.05, .74), (1.32, 1.05, -.74), (.8, 1.41, -.7)); p.quad((-1.17, 1.03, .74), (-.69, 1.4, .7), (-.69, 1.4, -.7), (-1.17, 1.03, -.74))
    p.peca(('carro', c), x, .06, z, f, mv(0, 0, 0, r)); a, b = (2.0, .85) if abs(math.cos(r)) > .7 else (.85, 2.0); solido(p, x - a, x + a, z - b, z + b, -1, 1.4)
def monte(p, x, z, rx, rz, h, c, sem=1): # monte de areia ou terra
    g = np.random.default_rng(sem); n, m = 13, 6; f = np.linspace(0, 2 * math.pi, n); t = np.linspace(0, 1, m); k = g.uniform(.85, 1.1, (n, m)); k[-1] = k[0]; p.mat('concreto', c); p.fita(np.array([[(x + math.cos(a) * rx * k[i, j] * (1 - q), h * math.sin(q * 1.57) ** 1.3 - .06, z - math.sin(a) * rz * k[i, j] * (1 - q)) for j, q in enumerate(t)] for i, a in enumerate(f)]), f, t); solido(p, x - rx * .5, x + rx * .5, z - rz * .5, z + rz * .5, -1, h * .7)
def calcada(nome, lado, s0, s1, cor, mt='concreto', verm=0, larg=1.95, y=.178):
    k = 1 if lado == 'e' else -1; n = max(1, round((s1 - s0) / 14)); S = np.linspace(s0, s1, n + 1)
    for a, b in zip(S, S[1:]):
        A, B = ((a, eixo(a) + 4.95), (b, eixo(b) + 4.95)) if k > 0 else ((b, eixo(b) - 4.95), (a, eixo(a) - 4.95)); livre(nome, A, B, 2, lambda p: (tapete(p, 0, p.L, -larg, -.18, mt, cor, y, 3), tapete(p, 0, p.L, -larg * .62, -larg * .62 + .4, 'ladrilho', 0x9c4f44, y + .015, 3) if verm else None), cola=1)
def vaga(p, xs, z0, z1, c, y, tr=1): [tapete(p, x - .05, x + .05, z0, z1, 'liso', c, y, 3) for x in xs]; tr and tapete(p, xs[0], xs[-1], z0 - .05, z0 + .05, 'liso', c, y, 4)
# ---------- d1: a capela ----------
CS, CO = 60., 10.4 # origem da capela: x = 60 - s, z = o + 10,4
q_ = lambda s, o: (CS - s, o + CO)
def capela(p): # planta em leque pela aérea; parede inclinada na esquina, telhado que cai em curva para o fundo
    P0, P1, P2, P3, P4, P5 = (np.array(q_(*v)) for v in ((22, -12.6), (50, -12.4), (53.5, -15), (43, -41), (40, -41.5), (19.5, -21.5))); W1 = 0xe6e3dc; HF, HB = 9.0, 5.2; F0 = (P0 + P5) / 2; ax = nz((P2 + P3) / 2 - F0); T = 30.
    t = lambda v: float((np.array(v) - F0) @ ax); h = lambda u: HB + (HF - HB) * (1 - min(1, max(0, u / T))) ** 2.1; av = 1.7; P0a = P0 + nz(P0 - P1) * av; P5a = P5 + nz(P5 - P4) * av
    # paredes de topo curvo: do chão até o telhado
    def pano(a, b, prol=0, mt='reboco', c=W1): # a -> b, x da esquerda para a direita; prol = quanto o topo avança na ponta b (ou a, se negativo)
        w = math.dist(a, b); d = nz(b - a); X = np.linspace(min(0, prol), w + max(0, prol), 13); top = [(x, h(t(a + d * x))) for x in X]
        with p.em(anda(a, b)): poli(p, [(0, -1.2), (w, -1.2)] + top[::-1], 0, mt, c)
        return w, top
    w, top = pano(P1, P0, av)
    with p.em(anda(P1, P0)):
        p.mat('reboco', OC); p.quad((0, -.8, .012), (w, -.8, .012), (w, .55, .012), (0, .55, .012)) # faixas ocre: rodapé e a que acompanha a subida do telhado
        for (xa, ya), (xb, yb) in zip(top, top[1:]): p.mat('reboco', OC); p.quad((xa, ya - 1.05, .012), (xb, yb - 1.05, .012), (xb, yb - .62, .012), (xa, ya - .62, .012))
        def par(): # janela em paralelogramo, deitada para o lado da frente
            i, l, y0, y1 = 1.0, 1.75, 0, 2.55; q = lambda a, b: (a + i * b / y1, b); G = [(.0, 0), (l, 0), (l + i, y1), (i, y1)]; poli(p, G, .016, 'vidro', 0xffffff, 1, 138.5, 2.7, 2.55); m = .09; p.mat('alu', 0xd9d9d4)
            for A, B, C, D in ((q(-m, -m), q(l + m, -m), q(l + m, 0), q(-m, 0)), (q(-m, y1), q(l + m, y1), q(l + m, y1 + m), q(-m, y1 + m)), (q(-m, 0), q(0, 0), q(0, y1), q(-m, y1)), (q(l, 0), q(l + m, 0), q(l + m, y1), q(l, y1)), (q(l / 2 - .035, 0), q(l / 2 + .035, 0), q(l / 2 + .035, y1), q(l / 2 - .035, y1)), (q(0, 1.55), q(l, 1.55), q(l, 1.61), q(0, 1.61))): bloco3(p, [A, B, C, D], 0, .085, 'alu', 0xd9d9d4)
        for i in range(7): p.peca(('par',), 1.0 + i * 3.62, 1.05, 0, par)
    w, _ = pano(P5, P4, -av); pano(P4, P3); pano(P3, P2); pano(P2, P1)
    with p.em(anda(P5, P4)): p.mat('reboco', OC); p.quad((0, -.8, .012), (w, -.8, .012), (w, .55, .012), (0, .55, .012)); [fx(p, W1, x, x + .5, -.8, h(x) - .35, 0, .45, mt='reboco', t='t') for x in np.arange(3.5, w, 5.2)] # lado da Bernardo Fuchter: sem referência, só pilares
    # telhado em telha branca: réguas de um lado ao outro, a mesma curva
    e = .3; Lb = [P0a, P1, P2]; Rb = [P5a, P4, P3]; no = lambda a, b, s: np.array([-(b - a)[1], (b - a)[0]]) / math.dist(a, b) * s
    def borda(C, u): # ponto da borda na distância u da frente
        for a, b in zip(C, C[1:]):
            ta, tb = t(a), t(b)
            if u <= tb or b is C[-1]: return a + (b - a) * min(1, max(0, (u - ta) / (tb - ta)))
    U = [-1.9] + list(np.linspace(0, T, 13)); A = []
    for u in U:
        l, r = borda(Lb, u), borda(Rb, u); k = nz(r - l) * e; A.append([(l[0] - k[0], h(u) + .02, l[1] - k[1]), (r[0] + k[0], h(u) + .02, r[1] + k[1])])
    A = np.array(A); ty = HF + .02; p.mat('fibro', 0xd6d5ce, 3); p.fita(A, U, [0, 1], inv=0, lisoi=1); inv = 1 if (nz(np.cross(A[1, 0] - A[0, 0], A[0, 1] - A[0, 0]))[1] < 0) else 0
    if inv: p.m.F.pop(); p.m.P.pop(); p.m.N.pop(); p.m.U.pop(); p.m.C.pop(); p.m.T.pop(); p.m.L.pop(); p.m.k = sum(len(q) for q in p.m.P); p.mat('fibro', 0xd6d5ce, 3); p.fita(A, U, [0, 1], inv=1, lisoi=1)
    p.mat('reboco', 0xd2cfc6); p.fita(A - [0, .32, 0], U, [0, 1], inv=1 - inv, lisoi=1); p.mat('reboco', 0xe2dfd6)
    for j, s in ((0, 1), (1, -1)):
        for a, b in zip(A[:, j], A[1:, j]): g = np.array([0, .32, 0]); Q = (b - g, a - g, a, b); p.quad(*(Q if s > 0 else Q[::-1]))
    for a, b in ((A[0, 0], A[0, 1]), (A[-1, 1], A[-1, 0])): g = np.array([0, .32, 0]); p.quad(a - g, b - g, b, a)
    # fachada inclinada: plano próprio (x ao longo, y pela parede)
    W = math.dist(P0, P5); xf = nz(P5 - P0); nf = np.array([-xf[1], xf[0]]); nf = nf if nf @ (F0 - (P2 + P3) / 2) > 0 else -nf; top = [(P0a - P0) @ xf, (P5a - P0) @ xf, ((P0a - P0) @ nf + (P5a - P0) @ nf) / 2]; k = math.hypot(top[2], HF); M = np.eye(4); M[:3, 0] = [xf[0], 0, xf[1]]; M[:3, 1] = np.array([nf[0] * top[2], HF, nf[1] * top[2]]) / k; M[:3, 2] = np.cross(M[:3, 0], M[:3, 1]); M[:3, 3] = [P0[0], 0, P0[1]]; k -= .3
    with p.em(M):
        poli(p, [(0, -1.2), (W, -1.2), (top[1], k), (top[0], k)], 0, 'reboco', W1); xc = W / 2; y0, y1, yb, a, b = 3.75, 8.1, 6.75, .24, 1.15; X = [(xc - a, y0), (xc + a, y0), (xc + a, yb - a), (xc + b, yb - a), (xc + b, yb + a), (xc + a, yb + a), (xc + a, y1), (xc - a, y1), (xc - a, yb + a), (xc - b, yb + a), (xc - b, yb - a), (xc - a, yb - a)]; poli(p, X, .012, 'borracha', 0x101113)
        c = np.array([xc, yb]); out = [(x + .09 * (1 if x > xc else -1), y + .09 * (1 if y > yb - a - .01 and not (y == yb - a) else -1)) for x, y in X]; p.mat('reboco', 0xf0ede6)
        for i in range(12): i2 = (i + 1) % 12; bloco3(p, [X[i], X[i2], out[i2], out[i]], 0, .1, 'reboco', 0xf0ede6) # borda da cruz vazada
    with p.em(mv(P0[0], 0, P0[1], math.atan2(-xf[1], xf[0]))): # contrafortes, marquise ocre e porta
        q = top[2] / HF
        for x in (1.15, W - 1.5): 
            with p.em(mv(x + .35, 0, 0, -math.pi / 2)): bloco3(p, [(-.1, -1.2), (3.0, -1.2), (q * 8.3 + .75, 8.3), (q * 8.3 - .1, 8.3)], 0, .35, 'reboco', 0xeae7e0)
            solido(p, x, x + .35, 0, 2.9, -1, 8)
        xc = W / 2; p.mat('reboco', W1); p.cx(xc - 1.75, xc + 1.75, -1.2, 2.95, 0, .85, 0, 't'); p.mat('reboco', OC); p.cx(xc - 2.75, xc + 2.75, 2.95, 3.32, 0, 3.1, 0, '')
        with p.em(mv(xc, 0, .86)): p.mat('liso', tom(MD, .6)); p.cx(-1.25, 1.25, 0, 2.62, 0, .05, 0, 't'); vao(p, dict(t='p', x=-1.15, y=.02, w=2.3, h=2.5, d=-.06, pc=0x7b4e30, n=2), W1, 0, 'reboco', .3)
        p.mat('ladrilho', 0x8f8b84); p.cx(xc - 3.2, xc + 3.2, -1.2, .02, 0, 3.6, 0, 'bt'); p.cx(xc - 3.5, xc + 3.5, -1.2, -.12, 3.6, 4.0, 0, 'bt'); solido(p, xc - 1.75, xc + 1.75, 0, .9, -1, 3)
    # sacristia baixa encostada no lado do parquinho (aérea; fachada sem referência)
    for (sa, oa), (sb, ob), D, hh in (((52.9, -31.5), (56.8, -19.0), 4.6, 3.1),):
        a, b = np.array(q_(sa, oa)), np.array(q_(sb, ob))
        with p.em(anda(a, b)):
            w = math.dist(a, b); corpo(p, 0, w, -D, 0, hh - .3, W1, [dict(t='b', x=1.4, y=1.5, w=1.2, h=.7, cq=0xc9ccca), P_(4.4, .9, pc=MD), dict(t='b', x=7, y=1.5, w=1.2, h=.7, cq=0xc9ccca), dict(t='b', x=10, y=1.5, w=1.2, h=.7, cq=0xc9ccca)], [], [], [], suj=.4); platibanda(p, 0, w, -D, 0, hh - .3, .35, W1, laje=0xc3c1b8)
    for sa, sb, o0, o1 in ((23, 51, -13.6, -12.5), (20.5, 53, -21, -13.6), (26, 57, -27, -21), (32, 54, -33, -27), (38, 47, -41, -33)): solido(p, CS - sb, CS - sa, o0 + CO, o1 + CO, -1, 5)
def torre(p): # dois pilares ocre e as três cruzes no alto
    L = p.L; p.mat('concreto', 0xa8a399); p.cx(-.5, L + .5, -.8, .25, -1.1, .4, 0, 'b'); p.mat('reboco', OC)
    for x, h in ((0, 11.6), (L - .62, 11.6)): p.mat('reboco', OC); p.cx(x, x + .62, .2, h, -.8, .1, 0, 'b'); solido(p, x, x + .62, -.8, .1, -1, h)
    for y in (4.2, 7.4, 10.6): p.cx(.62, L - .62, y, y + .3, -.55, -.15, 0, 'ed')
    p.cx(-.5, L + .5, 11.6, 11.95, -.8, .1, 0, ''); c = 0xeceae2
    for x, y, h, b in ((L / 2, 11.95, 2.5, .72), (.05, 11.95, 1.75, .5), (L - .05, 11.95, 1.75, .5)): p.mat('liso', c); p.cx(x - .09, x + .09, y, y + h, -.44, -.26, 0, 'b'); p.cx(x - b, x + b, y + h * .64, y + h * .64 + .18, -.44, -.26, 0, '')
def adro(p): # calçada de placas com trilha vermelha, gramado, grade baixa vazada e postes de globo; x = 60 - s, z = o + 5
    X = lambda s: 60 - s; g = lambda s, o: (X(s), o + 5); y = .1
    tapete(p, X(17), X(5), -9, -1.9, 'grama', 0xffffff, .07, 2.4); tapete(p, X(22), X(9.6), -17.5, -9, 'grama', 0xffffff, .07, 2.4); tapete(p, X(35), X(17), -5.2, -1.9, 'grama', 0xffffff, .07, 2.4); tapete(p, X(56), X(23.6), -7.5, -5.2, 'grama', 0xffffff, .07, 2.4)
    tapete(p, X(20), X(15.6), -17.4, -1.9, 'ladrilho', 0x9a978f, .12, 2.2); tapete(p, X(18), X(17.6), -17.4, -1.9, 'ladrilho', 0x9c4f44, .135, 2.2); tapete(p, X(19.6), X(9), -14.4, -11.6, 'ladrilho', 0x9a978f, .125, 2.2)
    def ele(): # um metro de grade: quadro com losangos vazados
        p.mat('liso', 0xe4e2db); [p.cx(*q, -.06, .06, 0, 'b') for q in ((0, .09, -.3, 1.0), (.09, 1.2, .86, .96), (.09, 1.2, .1, .2))]
        for x in (.09, .46, .83):
            for a, b in (((x, .2), (x + .185, .53)), ((x + .185, .53), (x + .37, .2)), ((x, .86), (x + .185, .53)), ((x + .185, .53), (x + .37, .86))): d = nz(np.subtract(b, a)); m = np.array([-d[1], d[0]]) * .03; bloco3(p, [tuple(a - m), tuple(b - m), tuple(b + m), tuple(a + m)], -.035, .035, 'liso', 0xe4e2db)
    for a, b in ((g(56, -10.7), g(24.5, -10.7)), (g(60, -15), g(56, -10.7))):
        w = math.dist(a, b); n = round(w / 1.2)
        with p.em(anda(a, b)):
            for i in range(n): p.peca(('ele',), i * w / n, 0, 0, ele)
            p.mat('liso', 0xe4e2db); p.cx(w - .05, w + .05, -.3, 1.0, -.06, .06, 0, 'b'); m = round(w / 4) or 1; [solido(p, w * i / m, w * (i + 1) / m, -.08, .08, -1, 1) for i in range(m)]
    [globo(p, X(s), o + 5) for s, o in ((14.6, -8.6), (21, -8.6), (14.4, -15.5), (28, -9.2), (8.5, -10))]
    [planta(p, 'palm', X(s), o + 5, k, 1) for s, o, k in ((24.5, -9.2, .5), (31, -9.3, .42), (12, -12.6, .52), (11.4, -16.6, .45), (38, -11.6, .36), (45, -11.6, .38))]; [planta(p, 'azaleia', X(s), o + 5, .8) for s, o in ((26.5, -11.5), (33.8, -11.6), (42, -11.6), (50, -11.6), (7.2, -9.5))]
def vagas(p): # bloquete com risca amarela, vagas a 90 graus; x = 93 - s
    L = p.L; tapete(p, 0, L, -5.3, -.05, 'ladrilho', 0x8e8a84, .19, 3); vaga(p, [i * L / 21 for i in range(22)], -5.1, -.3, 0xc29a34, .205, 0); p.mat('concreto', 0xb3aea3); p.cx(0, L, -.3, .26, -5.45, -5.3, 0, 'b')
# ---------- d2: a praça e o parquinho ----------
def praca(p): # x = 104 - s, z = o + 10,4
    X = lambda s: 104 - s; Z = lambda o: o + 10.4; tapete(p, 0, X(57), Z(-13.4), 0, 'ladrilho', 0x9a978f, .12, 3); tapete(p, 0, X(57), Z(-12.2), Z(-11.8), 'ladrilho', 0x9c4f44, .135, 3)
    for sa, sb, oa, ob in ((61, 104, -44, -13.4), (55, 61, -40, -16)): tapete(p, X(sb), X(sa), Z(oa), Z(ob), 'grama', 0xffffff, .06, 3)
    for q in ((94, 96.4, -44, -13.4), (62, 94, -30.5, -28.3), (62, 64.2, -40, -13.4)): tapete(p, X(q[1]), X(q[0]), Z(q[2]), Z(q[3]), 'ladrilho', 0x9a978f, .11, 2.6)
    # cerca de ripas laranja, 1 m
    s0, s1, o0, o1 = 66.5, 91, -27, -14.6; tapete(p, X(s1), X(s0), Z(o0), Z(o1), 'concreto', 0xc3ad86, .1, 3); c = 0xc27a3c
    def ripa(): p.mat('madeira', c); p.cx(-.05, .05, -.3, 1.05, -.05, .05, 0, 'b'); [p.cx(0, 2.04, y, y + .08, -.05, -.02, 0, 'ed') for y in (.25, .75)]; [p.cx(x, x + .1, .08, 1.0, -.02, .012, 0, 'b') for x in np.arange(.1, 1.95, .204)]
    a, b, C, D = (X(s1), Z(o1)), (X(s0), Z(o1)), (X(s0), Z(o0)), (X(s1), Z(o0))
    for u, v, vazio in ((a, b, 1), (b, C, 0), (C, D, 0), (D, a, 0)):
        w = math.dist(u, v); n = round(w / 2.04)
        with p.em(anda(u, v)):
            for i in range(n):
                if vazio and i == 5: continue
                p.peca(('rip',), i * w / n, 0, 0, ripa); solido(p, i * w / n, (i + 1) * w / n, -.06, .03, -1, 1)
    p.M = p.M @ mv(X(91), .1, Z(-14.6)); brinquedos(p)
VR, AZ, AM_, VE, RX = 0xb8453a, 0x3a68ae, 0xd9ab35, 0x4f8f4c, 0x7a5a9c
def brinquedos(p): # duas torres de telhadinho, escorregadores, tubo, balanços, gangorra e gira-gira; x para o lado da capela, z 0 na cerca da rua
    def torre_(x, z, h, c, g):
        p.mat('liso', 0x70493a); [p.cx(x + i - .06, x + i + .06, -.4, h + 1.6, z + j - .06, z + j + .06, 0, 'bc') for i in (-.75, .75) for j in (-.75, .75)]; p.mat('liso', 0xb9a98c); p.cx(x - .85, x + .85, h - .1, h, z - .85, z + .85); y = h + 1.6; q = [np.array(v) for v in ((x - 1.05, y, z + 1.05), (x + 1.05, y, z + 1.05), (x + 1.05, y, z - 1.05), (x - 1.05, y, z - 1.05))]; T = np.array((x, y + 1.0, z)); p.mat('liso', c)
        for i in range(4): a, b = q[i], q[(i + 1) % 4]; m = nz(np.cross(b - a, T - a)); p._p([a, b, T], [m] * 3, [(0, 0), (1, 0), (.5, 1)], [(0, 1, 2)]); r = np.array([0, -.03, 0]); p._p([a + r, b + r, T + r], [-m] * 3, [(0, 0), (1, 0), (.5, 1)], [(0, 2, 1)])
        p.mat('liso', g); [p.cx(*w, 0, '') for w in ((x - .75, x + .75, h + .08, h + .8, z - .79, z - .73), (x - .75, x - .25, h + .08, h + .8, z + .73, z + .79), (x + .25, x + .75, h + .08, h + .8, z + .73, z + .79))]; solido(p, x - .8, x + .8, z - .8, z + .8, -1, h + 1)
    def escorrega(x, z, h, c, s):
        t = [(0, h), (.3, h), (h * 1.4, .4), (h * 1.4 + .7, .3)]; pf = [(-.3, .24), (-.3, 0), (.3, 0), (.3, .24)]; A = np.array([[(x + s * a, y + dy, z + s * dz) for dz, dy in pf] for a, y in t]); p.mat('liso', c); p.fita(A, [0, 1, 3, 4], [0, .3, .9, 1.2], lisoi=0, lisoj=0); p.fita(A - [0, .025, 0], [0, 1, 3, 4], [0, .3, .9, 1.2], lisoi=0, lisoj=0, inv=1); l = sorted((x, x + s * (h * 1.4 + .7))); solido(p, *l, z - .3, z + .3, -1, .8)
    torre_(5.4, -4.2, 1.5, VR, AM_); torre_(9.4, -5.4, 1.9, AZ, VE); torre_(12.6, -3.8, 1.3, VE, VR); escorrega(4.6, -4.2, 1.5, AM_, -1); escorrega(13.4, -3.8, 1.3, RX, 1); p.mat('liso', AM_); p.tubo([(6.1, 2.0, -4.2), (7.4, 2.25, -4.8), (8.7, 2.45, -5.4)], .42, 10)
    p.mat('liso', 0xa9834f); [p.cx(10.1 + i * .29, 10.1 + i * .29 + .26, 1.72 - i * .05, 1.78 - i * .05, -5.2 + i * .14, -4.1 + i * .14) for i in range(7)] # ponte de tábuas
    p.mat('liso', VR); [p.tubo([(9.4 + s * .35, -.2, -3.6), (9.4 + s * .35, 1.95, -4.55)], .035, 5) for s in (-1, 1)]; [p.tubo([(9.05, .3 + i * .33, -3.75 - i * .145), (9.75, .3 + i * .33, -3.75 - i * .145)], .025, 4) for i in range(5)]
    p.mat('liso', AZ) # balanço de três lugares
    for x in (16.4, 21.4): p.tubo([(x, -.2, -4.6), (x, 2.4, -3.7), (x, -.2, -2.8)], .05, 6); solido(p, x - .1, x + .1, -4.6, -2.8, -1, 2)
    p.tubo([(16.4, 2.4, -3.7), (21.4, 2.4, -3.7)], .05, 6)
    for x, c in ((17.4, VR), (18.9, AM_), (20.4, VR)): p.mat('zinco', 0x9a9da0); [p.tubo([(q, 2.38, -3.7), (q, .55, -3.7)], .011, 3) for q in (x - .22, x + .22)]; p.mat('liso', c); p.cx(x - .27, x + .27, .5, .56, -3.86, -3.54)
    p.mat('liso', VE); p.tubo([(17, .02, -8.6), (17, .38, -8.6)], [.12, .12], 8); p.mat('liso', AM_); p.tubo([(17, .38, -8.6), (17, .46, -8.6)], 1.15, 18, 0, 1); p.mat('liso', VR); [p.tubo([(17 + 1.0 * math.cos(a), .46, -8.6 + 1.0 * math.sin(a)), (17 + 1.0 * math.cos(a), 1.05, -8.6 + 1.0 * math.sin(a)), (17, 1.05, -8.6)], .025, 5) for a in np.arange(6) * math.pi / 3]; solido(p, 16, 18, -9.6, -7.6, -1, .9) # gira-gira
    for z, c in ((-8.2, VR), (-9.6, AZ)): p.mat('liso', 0x3c4046); p.cx(6.9, 7.1, -.2, .5, z - .12, z + .12); p.mat('liso', c); p.quad((5.2, .28, z + .13), (8.8, .86, z + .13), (8.8, .92, z + .13), (5.2, .34, z + .13)); p.quad((8.8, .86, z - .13), (5.2, .28, z - .13), (5.2, .34, z - .13), (8.8, .92, z - .13)); p.quad((5.2, .34, z + .13), (8.8, .92, z + .13), (8.8, .92, z - .13), (5.2, .34, z - .13)); p.quad((5.2, .28, z - .13), (8.8, .86, z - .13), (8.8, .86, z + .13), (5.2, .28, z + .13)); solido(p, 5.4, 8.6, z - .15, z + .15, -1, .7) # gangorras
def mobilia(p): # bancos, plátanos, postes e o marco de blocos cinza; x = 104 - s, z = o + 10,4
    X = lambda s: 104 - s; Z = lambda o: o + 10.4
    [banco(p, X(s), Z(o), r) for s, o, r in ((71, -13.4, 0), (79, -13.4, 0), (87, -13.4, 0), (70, -31.6, 0), (78, -31.6, 0), (86, -31.6, 0), (99, -14.4, 0), (98.2, -24, math.pi / 2), (59.5, -15.6, 0))]
    [planta(p, 'platano', X(s), Z(o), k, 1) for s, o, k in ((63.6, -11.2, .7), (77.6, -11.1, .55), (100.4, -17.5, .8), (99.4, -30, .85), (68, -34.5, .85), (80, -36, .75), (58.4, -25, .8))]; [globo(p, X(s), Z(o)) for s, o in ((65.3, -14), (93, -16), (93.2, -28), (76, -32.6), (97.2, -38))]
    x, z = X(94.9), Z(-16.7); p.mat('concreto', 0xb3aea3); p.cx(x - .85, x + .85, -.1, .2, z - .85, z + .85, 0, 'b'); tapete(p, x - .74, x + .74, z - .74, z + .74, 'grama', 0xffffff, .215, 2) # canteiro da árvore que o jogo já tinha no caminho
    x, z = X(94.6), Z(-12.6) + .4; g = [(0, .75, 1.0), (.75, 1.5, .85), (1.5, 2.25, .7), (2.25, 3.0, .7)] # marco: blocos cinza empilhados com mostrador
    for y0, y1, r in g: p.mat('concreto', 0x9d9b96); p.cx(x - r / 2, x + r / 2, y0 - (.4 if not y0 else 0), y1, z - r / 2, z + r / 2, 0, 'b')
    p.mat('liso', 0xe9e7df); p.disco(x, 2.62, z + .355, .27, 18); p.mat('liso', 0x26282a); p.disco(x, 2.62, z + .357, .29, 18, .26); fx(p, 0x26282a, x - .012, x + .012, 2.62, 2.82, z + .357, z + .365, t='t'); fx(p, 0x26282a, x, x + .14, 2.61, 2.635, z + .357, z + .365, t='t'); solido(p, x - .5, x + .5, z - .5, z + .5, -1, 3)
def escola(p): # prédio grande do fundo: branco com panos vermelho, verde e amarelo e janelas redondas; a planta é a da aérea, o que não dá para a praça é sem referência
    L = p.L; H = 7.2; w = 0xdedcd6; C = [(0, 0), (L, 0), (L + 1, -4), (L - 23, -39), (4, -36)]
    a, b = np.array([98.3, -45.2]), np.array([57.5, -60.6]); u = nz(b - a); v = np.array([-u[1], u[0]]); v = v if v @ np.array([0, 1]) > 0 else -v; t = lambda s, o: (float((np.array([s, o]) - a) @ u), float((np.array([s, o]) - a) @ v)); C = [(0, 0), (L, 0), t(56.6, -64.5), t(90.2, -99), t(98, -99)]
    for i in range(1, 5):
        q, r = C[i], C[(i + 1) % 5]
        with p.em(anda(q, r)): n = math.dist(q, r); parede(p, 0, n, p.low, H, w, [dict(t='j', x=x, y=y, w=2.2, h=1.2, n=2, cq=0xd4d6d6, fino=1) for y in (1.1, 4.4) for x in np.arange(3, n - 4, 6)] if n > 10 else [], suj=.5); m = max(1, round(n / 6)); [solido(p, n * k / m, n * (k + 1) / m, -1.2, 0, -1, H) for k in range(m)]
    deitado(p, C, H - .15, 'fibro', 0xb9b8b0); solido(p, 0, L, -1, 0, -1, H); solido(p, 6, L - 10, -14, -1, -1, H)
    cores = [w, 0xb03f36, w, 0x4f9150, w, 0xd6ab3a, w]; E = np.linspace(0, L, 8)
    parede(p, 0, L, p.low, H + .4, w, [V_(L / 2 - 2.4, .05, 4.8, 2.7, n=4, pf=2, cq=0xcfd2d0)] + [J(x, 1.0, 1.7, 1.2, n=2, cq=0xd4d6d6, fino=1) for x in (2.1, 8.4, L - 9.8, L - 3.8)], suj=.4); p.mat('reboco', w); p.quad((L, H - .2, -.2), (0, H - .2, -.2), (0, H + .4, -.2), (L, H + .4, -.2)); p.cx(0, L, H + .4, H + .46, -.22, .05)
    for i, c in enumerate(cores):
        if c == w: continue
        x0, x1 = E[i] + .5, E[i + 1] - .5; fx(p, c, x0, x1, 3.35, H + .75, 0, .12, mt='reboco', t='t')
    def oculo(): p.mat('liso', 0xe9e7e0); p.disco(0, 0, .06, .72, 20, .56); p.fita(np.array([[(.72 * math.cos(a), .72 * math.sin(a), 0), (.72 * math.cos(a), .72 * math.sin(a), .06)] for a in np.linspace(0, 2 * math.pi, 21)]), np.arange(21) * .2, [0, .06]); p.mat('vidro', 0xffffff, 41.5, 1.2, 1.2); p.disco(0, 0, .03, .58, 20); p.mat('liso', 0xe9e7e0); p.cx(-.02, .02, -.57, .57, .03, .06, 0, 't'); p.cx(-.57, .57, -.02, .02, .03, .06, 0, 't')
    for i, c in enumerate(cores):
        m = (E[i] + E[i + 1]) / 2
        for x in (m - 1.1, m + 1.1): p.peca(('ocu',), x, 5.3, .12 if c != w else .0, oculo)
    fx(p, 0x3f6ea6, L / 2 - 3, L / 2 + 3, 2.9, 3.15, 0, 1.6, mt='reboco')
# ---------- d3 a d5 ----------
def casaobra(p): # tijolo aparente sob laje, sem reboco; vãos ainda sem janela
    L, D = p.L, p.D; tj = 0x9e7b69; H = 2.9; o = lambda x, w, h=1.2, y=1.: dict(t='h', x=x, y=y, w=w, h=h, d=.14)
    corpo(p, 0, L, -D, 0, H, tj, [o(1.0, 1.6), o(4.2, .95, 2.15, .02), o(6.6, 2.0)], [o(2, 1.4), o(7, 1.4), o(12, 1.0)], [o(3, 1.4), o(9, 1.4)], [o(3, 1.4)], mat='tijolo', suj=.3); p.mat('concreto', 0x9b978e); p.cx(-.5, L + .5, H, H + .16, -D - .4, .7, 0, '')
    for x in (0, 5.6, L - .22): fx(p, 0x9f9b91, x, x + .22, -.8, H, 0, .03, mt='concreto', t='t')
    p.mat('concreto', 0x9f9b91); [p.cx(x, x + .2, H + .16, H + .9, z, z + .2, 0, 'b') for x in (.05, L - .25) for z in (-.3, -D / 2, -D + .1)]; p.mat('zinco', 0x7a4a34); [p.tubo([(x + i, H + .9, z + j), (x + i, H + 1.45, z + j)], .009, 3) for x in (.05, L - .25) for z in (-.3, -D / 2, -D + .1) for i in (.05, .15) for j in (.05, .15)]
    p.mat('borracha', 0x1d1b19); [p.quad((x, y, -.4), (x + w, y, -.4), (x + w, y + h, -.4), (x, y + h, -.4)) for x, y, w, h in ((.9, .9, 1.8, 1.4), (4.1, 0, 1.2, 2.3), (6.5, .9, 2.2, 1.4))]; solido(p, 0, L, -D, 0, -1, H)
def cercaobra(p): # tábuas em pé de alturas desiguais, monte de areia, pilha de tijolos; x = 134,5 - s
    L = p.L; g = np.random.default_rng(5)
    def tab(k):
        def f():
            r = np.random.default_rng(k); p.mat('madeira', 0x7d6a55); [p.cx(0, 2, y, y + .08, -.06, -.03, 0, 'ed') for y in (.3, .9)]; p.cx(-.04, .06, -.3, 1.3, -.13, -.06, 0, 'b')
            for i in range(13): p.mat('madeira', [0xa8906f, 0x968066, 0xb59d7c, 0x8a7762][int(r.integers(4))]); x = i * .154; p.cx(x, x + .14, .03, 1.2 + float(r.uniform(-.12, .1)), -.03, -.005, 0, 'b')
        return f
    n = 5; [p.peca(('tab', i % 3), i * 2.04, 0, 0, tab(i % 3)) for i in range(n)]; solido(p, 0, n * 2.04, -.14, .02, -1, 1.2)
    with p.em(mv(L, 0, -20, -math.pi / 2 + math.pi)): [p.peca(('tab', i % 3), i * 2.04 - 20.4 + 20.4, 0, 0, tab(i % 3)) for i in range(0)]
    with p.em(anda((L, 0), (L, -18))): [p.peca(('tab', i % 3), i * 2.04, 0, 0, tab(i % 3)) for i in range(9)]; solido(p, 0, 18.3, -.14, .02, -1, 1.2)
    tapete(p, 0, L, -20, -.1, 'concreto', 0xa58f70, .04, 3); monte(p, L - 3, -2.6, 1.7, 1.5, 1.1, 0xc9b489, 3); p.mat('tijolo', 0xa07d6a); p.cx(1.6, 3.2, 0, .9, -3.0, -2.0, 0, 'b'); solido(p, 1.6, 3.2, -3, -2, -1, .9); [planta(p, 'tufo', float(g.uniform(.4, L)), float(g.uniform(-1.4, -.4)), .7) for _ in range(6)]
def amarela(p): # casa de tábuas creme, empena larga e baixa, venezianas bege e varandão na direita; x = 148 - s
    L, D = p.L, p.D; c = 0xcdb684; W = 8.4; H = 2.75; v = 0xc9b999; js = [J(1.1, .95, 1.15, 1.15, n=2, cq=0xd9d3c4, fino=1), J(4.1, .95, 1.15, 1.15, n=2, cq=0xd9d3c4, fino=1)]
    p.mat('concreto', 0xa9a297); p.cx(-.05, L, -1.5, .06, -D, .1, 0, 'b'); corpo(p, 0, W, -D, 0, H, c, js + [P_(6.6, .9, 2.1, pc=0xb59f78)], FJ(D), FJ(D), [P_(3)], mat='liso', suj=.4); [folhas(p, q['x'], q['y'], q['w'], q['h'], v) for q in js]
    p.mat('liso', tom(c, .7))
    for x in np.arange(.2, W, .22):
        y = 0
        for q in [q for q in js + [dict(x=6.6, w=.9, y=0, h=2.12)] if q['x'] - .02 < x < q['x'] + q['w'] + .02]: q['y'] > .1 and p.quad((x - .01, 0, .006), (x + .01, 0, .006), (x + .01, q['y'], .006), (x - .01, q['y'], .006)); y = q['y'] + q['h']
        p.quad((x - .01, y, .006), (x + .01, y, .006), (x + .01, H, .006), (x - .01, H, .006))
    duas_aguas(p, 0, L, -D, 0, H, 1.75, .6, 0x7d5344, parede_=c, beira=0x8d7a5c, bf=.9); p.mat('liso', tom(c, .7)); [p.quad((x - .01, H, .008), (x + .01, H, .008), (x + .01, H + (1.75 - .08) * (1 - abs(x - L / 2) / (L / 2)), .008), (x - .01, H + (1.75 - .08) * (1 - abs(x - L / 2) / (L / 2)), .008)) for x in np.arange(.4, L - .3, .22)]
    p.mat('madeira', 0xb79f72); p.cx(W, L, H - .22, H, -.14, 0, 0, ''); [p.cx(x - .07, x + .07, 0, H, z - .07, z + .07, 0, 'bc') for x, z in ((L - .12, -.08), (L - .12, -4.5), (L - .12, -9), (L - .12, -D + .1), (W + .1, -.08))]; p.mat('liso', 0xcfc6b2); p.quad((W, H - .02, -D), (L, H - .02, -D), (L, H - .02, 0), (W, H - .02, 0)); solido(p, 0, W, -D, 0, -1, H); [solido(p, L - .2, L, z - .1, z + .1, -1, H) for z in (-.08, -4.5, -9)]
def frenteamarela(p): # mureta cinza-azulada com gradil bege, dois buxos em bola e brita
    L = p.L; c = 0x8e989f; g = 0xcdbf9f; k = L - 4.4
    muro(p, 0, k - 1.3, .6, c, ate=1.4); gradil(p, 0, k - 1.3, .64, 1.45, g); portao(p, k - 1.2, k - .2, 1.4, g)
    for x in (k - .1, L - .1): p.mat('reboco', c); p.cx(x - .12, x + .12, -.5, 1.6, -.25, .02, 0, 'b'); solido(p, x - .12, x + .12, -.25, .02, -1, 1.6)
    murolado(p, .0, -.2, -9, 1.2, c); tapete(p, 0, L, -7, -.1, 'concreto', 0xa9a195, .05, 2.5); tapete(p, .3, k - 1.6, -1.6, -.3, 'grama', 0xffffff, .07, 2.5); bolota(p, 2.0, -2.6, .75); bolota(p, 6.0, -2.6, .7); [planta(p, 'hortensia', x, -.9, .8) for x in (1, 3.6, 5)]
def baldio(p): # chão batido usado de estacionamento; x = 172 - s
    L = p.L; tapete(p, 0, L, -26, 1.6, 'concreto', 0xa38b69, .05, 3); tapete(p, L - 1.8, L, -25, -.5, 'grama', 0xffffff, .07, 3); [carro(p, *q) for q in ((5.0, -6, 1.45, 0xb9bcbd), (8.4, -6.4, 1.6, 0x5a3a38), (15.2, -9.5, 1.5, 0x3e4349))]; g = np.random.default_rng(2)
    for i in range(20): planta(p, 'tufo', float(g.uniform(.3, L - .3)), float(g.uniform(-25.5, -21)) if i % 3 else float(g.uniform(-12, -1)) * 0 - 24, round(float(g.uniform(.6, 1.1)), 2))
    [p.peca(('mou',), x, 0, -26, lambda: (p.mat('madeira', 0x8d7f6a), p.cx(-.06, .06, -.3, 1.2, -.06, .06, 0, 'b'))) for x in np.arange(.3, L, 2.4)]; p.mat('zinco', 0x8a8c88); [p.cx(.3, L, y, y + .015, -26.01, -25.99, 0, 'ed') for y in (.4, .75, 1.1)]; solido(p, 0, L, -26.1, -25.9, -1, 1.1)
# ---------- d6 e d7 ----------
CX = 0x1b4b9b
def caixa(p): # agência de esquina: pastilha cinza, canto redondo, testeira azul que acompanha a curva e portal azul; x = 204 - s
    L, D = p.L, p.D; H = 5.5; r = 3.6; c = 0xb9bbb9; vit = lambda x, w, n: V_(x, .55, w, 2.75, n=n, cq=0x8d9397, ramo=3)
    parede(p, 0, L - r, p.low, H, c, [vit(.8, 3.4, 2), vit(5.0, 3.4, 2), V_(9.9, .05, 3.2, 3.0, n=2, pf=1, cq=0x8d9397, ramo=3)] + [J(x, 4.15, 1.5, .8, n=2, cq=0x8d9397, fino=1) for x in (1.75, 5.95)], mat='pastilha', suj=.3)
    a = np.linspace(0, math.pi / 2, 9); K = [(L - r + r * math.sin(t), -r + r * math.cos(t)) for t in a]; p.mat('pastilha', c); p.corre([(0, p.low), (0, H)], K, 0, 0, lisocam=1)
    for (xa, za), (xb, zb) in list(zip(K, K[1:]))[1:7]: 
        with p.em(anda((xa, za), (xb, zb))): w = math.dist((xa, za), (xb, zb)); p.mat('vidro', 0xffffff, 41.5, w, 2.75); p.quad((0, .55, .03), (w, .55, .03), (w, 3.3, .03), (0, 3.3, .03)); p.mat('alu', 0x8d9397); p.cx(-.03, .03, .5, 3.35, 0, .08); p.cx(0, w, .48, .56, 0, .08); p.cx(0, w, 3.28, 3.36, 0, .08)
    with p.lado('d'): parede(p, r, D, p.low, H, c, [vit(5.0, 3.4, 2), vit(9.6, 3.4, 2), vit(14.2, 3.4, 2)] + [J(x, 4.15, 1.5, .8, n=2, cq=0x8d9397, fino=1) for x in (6, 10.6, 15.2)], mat='pastilha', suj=.3)
    with p.lado('e'): parede(p, 0, D, p.low, H, 0xd9d7d0, lados([J(x, 1.2, 1.5, 1.1, n=2, cq=0xb9bcbc) for x in (12, 17)]), suj=.6)
    with p.lado('f'): parede(p, 0, L, p.low, H, 0xd9d7d0, [P_(4, 1.0, pc=0x8d9397)], suj=.6)
    C = [(0, -D), (0, 0)] + K + [(L, -D)]; deitado(p, C, H - .05, 'concreto', 0xa3a199); p.mat('liso', CX); T = [(0, 0)] + K + [(L, -D)]; p.corre([(-.2, H - .35), (.3, H - .35), (.42, H + 1.15), (.3, H + 2.4), (-.2, H + 2.4), (-.2, H - .35)], T, 1, lisocam=1); p.mat('liso', 0xe6e6e2); p.corre([(.3, H - .5), (.34, H - .5), (.34, H - .36), (.3, H - .36)], T, 0, lisocam=1) # testeira que abaula para fora
    with p.lado('e'): parede(p, 0, D, H, H + 2.0, 0xd9d7d0, base=0)
    with p.lado('f'): parede(p, 0, L, H, H + 2.0, 0xd9d7d0, base=0)
    def nome(x, y, h, z, k):
        texto(p, 'CAI', x, y, h, z, 0xf0eee8, larg=2.05 * k, grosso=.02); texto(p, 'X', x + 1.68 * k, y, h, z, 0xd9812c, larg=1.05 * k, grosso=.03); texto(p, 'A', x + 2.72 * k, y, h, z, 0xf0eee8, larg=.95 * k, grosso=.02)
    nome(2.6, H + .45, 1.05, .43, 1.15)
    with p.lado('d'): nome(7, H + .45, 1.05, .43, 1.15)
    x0, x1 = 9.3, 13.7; p.mat('liso', CX); [p.cx(x, x + .6, -.6, 3.7, 0, 1.15, 0, 't') for x in (x0, x1 - .6)]; p.cx(x0, x1, 3.1, 4.4, 0, 1.15, 0, 't'); nome(x0 + 1.32, 3.5, .42, 1.15, .48); [solido(p, x, x + .6, 0, 1.15, -1, 4) for x in (x0, x1 - .6)]
    solido(p, 0, L - r, -D, 0, -1, H + 2); solido(p, L - r, L - 1, -D, -1, -1, H + 2); solido(p, L - 1, L, -D, -r, -1, H + 2)
def frentecaixa(p): L = p.L; tapete(p, -.4, L + 1.5, -1.7, 1.9, 'ladrilho', 0x9c9a95, .17, 3); tapete(p, -.4, L + 1.5, .3, .7, 'ladrilho', 0x9c4f44, .185, 3)
def fundos(p): # parede cega branca com a mesma marquise de chapa verde da loja vizinha; x = 221,6 - s
    L, D = p.L, p.D; c = 0xdcdad4; G = 0x34705a; h = 5.0; parede(p, 0, L, p.low, h, c, [], suj=1.1)
    with p.lado('e'): parede(p, 0, D, p.low, h, c)
    with p.lado('d'): parede(p, 0, D, p.low, h, c, lados([J(4, 2.4, 1.6, .8, n=2)]))
    with p.lado('f'): parede(p, 0, L, p.low, h, c, [P_(3), J(7, 1.4, 1.6, 1.1, n=2, fino=1)])
    duas_aguas(p, 0, L, -D, 0, h + .02, 1.4, .1, 0x74574c, parede_=c, frente=0, beira=0x4b4038); solido(p, 0, L, -D, 0, -1, h); y0, y1 = 4.15, 5.85; z = 1.9
    def ch(): p.mat('alu', G); p.fita(np.array([[(s, u, v) for u in (y0, y1)] for s, v in [(i * .25 + a, b) for i in range(4) for a, b in ((0, 0), (.08, .05), (.16, 0))] + [(1, 0)]]), [i / 12 for i in range(13)], [0, y1 - y0], lisoi=0)
    [p.peca(('chp',), i * L / 14, 0, z, ch, np.diag([L / 14, 1, 1, 1.])) for i in range(14)]; p.mat('alu', G); p.quad((L, y0, z - .01), (0, y0, z - .01), (0, y1, z - .01), (L, y1, z - .01))
    with p.em(mv(L, 0, z, math.pi / 2)): [p.peca(('chp',), i * .95, 0, 0, ch, np.diag([.95, 1, 1, 1.])) for i in range(2)]
    fx(p, 0x1f4f36, -.02, L + .06, y1, y1 + .07, z - .08, z + .08); fx(p, 0x1f4f36, -.02, L + .06, y0 - .06, y0, z - .08, z + .08); p.mat('zinco', 0xa9aca8); p.quad((0, 4.7, 0), (L, 4.7, 0), (L, 4.7, z), (0, 4.7, z)); p.mat('fibro', 0xc6c5be); p.quad((0, 5.4, z), (L, 5.4, z), (L, 5.5, 0), (0, 5.5, 0)); [fx(p, 0x1f4f36, x, x + .08, 4.1, 4.2, 0, z) for x in (.1, L / 3, L * .66, L - .2)]
# ---------- e1 e e2 ----------
def modas(p): # loja térrea comprida: vitrine larga, testeira chumbo, bandeirolas
    L, D = p.L, p.D; H = 4.2; w = 0xdcdad4; parede(p, 0, L, p.low, H, w, [V_(.7, .25, L * .52, 2.75, n=3, cq=GR, ramo=1), V_(L * .52 + 1.2, .05, 2.4, 2.95, n=2, pf=1, cq=GR, ramo=1)], suj=.5)
    with p.lado('d'): parede(p, 0, D, p.low, H, w, lados([J(k, 1.6, 1.6, 1, n=2) for k in (9, 15, 21)]))
    with p.lado('e'): parede(p, 0, D, p.low, H, w, lados([J(k, 1.6, 1.6, 1, n=2) for k in (9, 15, 21)]))
    with p.lado('f'): parede(p, 0, L, p.low, H, w, [P_(3)])
    platibanda(p, 0, L, -D, 0, H, .8, w, laje=0xaaa28e); fx(p, 0x35353d, .1, L - .1, 3.35, 4.75, 0, .16, t='t'); texto(p, 'Modas', L * .64, 3.72, .72, .16, 0xd9a9b4, larg=2.9, grosso=.012, deita=.25); fx(p, 0xd9a9b4, L * .16, L * .38, 3.98, 4.06, .16, .175, t='t'); fx(p, 0xd9a9b4, L * .16, L * .32, 3.82, 3.87, .16, .175, t='t') # o nome antes de Modas não dá para ler
    solido(p, 0, L, -D, 0, -1, H)
def patiomodas(p): # esquina aberta: terra e bloquete de vagas, bandeirolas de vento; x = s - 13
    L = p.L; tapete(p, 0, 8, -9, -.1, 'concreto', 0xa58f70, .06, 2.6); tapete(p, 8, L, -8.6, -.1, 'ladrilho', 0x8e8a84, .08, 2.6); tapete(p, 4.5, 11.2, -24, -8.6, 'concreto', 0xa58f70, .06, 2.6); vaga(p, [8.6 + i * 2.6 for i in range(6)], -5.2, -.5, 0xd3d1ca, .1, 0)
    for x, c in ((7.6, 0xd9772c), (8.9, 0x2f5f9e)):
        def f():
            t = np.linspace(0, 1, 8); A = np.array([[(1.5 * max(0, q - .45) ** 1.6 + k * .55 * (1 if q < .75 else 1 - ((q - .75) / .25) ** 2 * .7), .4 + q * 2.5, 0) for k in (0, 1)] for q in t]); p.mat('liso', c); p.fita(A, t, [0, .5], inv=1); p.fita(A - [0, 0, .015], t, [0, .5]); p.mat('zinco', 0x5a5d60); p.tubo([(0, -.1, -.01), (0, 1.6, -.01), (.1, 2.3, -.01), (.6, 2.95, -.01)], .02, 4)
        p.peca(('band', c), x, .05, -4.0, f); solido(p, x - .06, x + .06, -4.1, -3.9, -1, 2.4)
def sobrado(p): # branco de dois andares, quatro águas baixas, sacadas de guarda-corpo de madeira
    L, D = p.L, p.D; w = 0xdfddd7; m = 0x664130; y = 2.9; H = 5.75; W = 7.4 # à direita, a passagem da garagem
    corpo(p, 0, W, -D, 0, H, w, [J(.9, .9, 1.7, 1.25, n=2, cq=m, fino=1), P_(3.4, 1.0, pc=m), J(5.1, .9, 1.5, 1.25, n=2, cq=m, fino=1), dict(t='j', x=1.0, y=y + .1, w=1.8, h=2.15, n=2, cq=m, ps=0, fino=1), dict(t='j', x=4.7, y=y + .1, w=1.8, h=2.15, n=2, cq=m, ps=0, fino=1)], FJ(D, y + .9, m) + FJ(D, .9, m), FJ(D, y + .9, m), FJ(W, y + .9, m), suj=.5)
    for x0, x1 in ((.55, 3.3), (4.2, 7.0)):
        p.mat('reboco', w); p.cx(x0, x1, y - .12, y + .06, 0, 1.2, 0, 't')
        def f(): q = x1 - x0; p.mat('madeira', m); [p.cx(a, a + .08, 0, 1.0, 1.1, 1.18, 0, 'b') for a in (0, q / 2 - .04, q - .08)]; p.cx(0, q, .95, 1.03, 1.08, 1.2); p.cx(.08, q - .08, .1, .16, 1.12, 1.17, 0, 'ed'); [p.cx(a, a + .07, .16, .95, 1.13, 1.155, 0, 'bc') for a in np.arange(.2, q - .1, .17)]; [(p.cx(a, a + .06, .95, 1.03, 0, 1.1, 0, 'f'), [p.cx(a, a + .03, .06, .95, b, b + .07, 0, 'bc') for b in np.arange(.15, 1.05, .2)]) for a in (0, q - .06)]
        p.peca(('sac', round(x1 - x0, 2)), x0, y + .06, 0, f)
    telhado4(p, 0, W, -D, 0, H + .05, 1.5, .75, 0x84503f, forro=0xe2dfd6); p.mat('reboco', w); p.cx(W, L, 2.5, 2.75, -9, -.4, 0, ''); p.cx(L - .25, L, -.6, 2.5, -9, -.4, 0, 'bc'); solido(p, 0, W, -D, 0, -1, H); solido(p, L - .25, L, -9, -.4, -1, 2.6); p.mat('enrolar', 0x7b7f82, 1, 2.6, 2.5); p.quad((W, 0, -8.9), (L - .25, 0, -8.9), (L - .25, 2.5, -8.9), (W, 2.5, -8.9)); solido(p, W, L, -9, -8.8, -1, 2.5)
def frentesobrado(p): # mureta com gradil e portões cinza-escuros, vasos e cicas; x = s - 34
    L = p.L; g = 0x3f4347; w = 0xcfccc4
    for a, b in ((0, 6.8), (9.2, 11.8), (15.2, L)): muro(p, a, b, .5, w, ate=2, capa=0xa9a59b); gradil(p, a, b, .55, 2.0, g, -.07, .12)
    for x in (6.9, 9.1, 11.9, 15.1): p.mat('reboco', w); p.cx(x - .13, x + .13, -.5, 2.15, -.22, .03, 0, 'b'); solido(p, x - .13, x + .13, -.22, .03, -1, 2.1)
    portao(p, 7.05, 8.97, 2.0, g, 2, passo=.12); portao(p, 12.05, 14.97, 2.0, g, 2, passo=.12); tapete(p, 0, L, -9.5, -.2, 'ladrilho', 0xa09a8e, .06, 2.7); tapete(p, .3, 6.4, -4.4, -.5, 'grama', 0xffffff, .08, 2.7); [planta(p, *q) for q in (('vasorafis', 6.3, -7.4, .8), ('vasobuxo', 9.6, -7.2, .8), ('vasocapim', 3.4, -7.4, .9), ('azaleia', 1.4, -1.3, 1.0), ('azaleia', 5.4, -1.2, .9))]; cica(p, 2.6, -2.4, 1.1, 1); cica(p, 4.6, -3.0, .85, 2); murolado(p, .0, -.2, -9, 1.9, w); murolado(p, L, -.2, -26, 1.8, w)
def cica(p, x, z, r, sem): # coroa de folhas arqueadas (q_hobold)
    g = np.random.default_rng(sem); p.mat('madeira', 0x5a4c3c); p.tubo([(x, -.1, z), (x, .5, z)], .14, 7, 0, 1); solido(p, x - .15, x + .15, z - .15, z + .15, -1, .8)
    for i in range(20):
        a = i * 2.4; k = r * (.75 + .3 * float(g.random())); el = .25 + .75 * (i / 20); d = np.array([math.cos(a), 0, math.sin(a)]); s = np.array([-d[2], 0, d[0]]); b = np.array([x, .5, z]); q = [b + d * k * t + [0, el * k * 1.9 * (t - .75 * t * t), 0] for t in (0, .35, .7, 1)]; w = (.03, .13, .12, .02); p.mat('grama', [0x46602f, 0x557038, 0x3c5529][i % 3])
        for j in range(3):
            for u in (1, -1): Q = [q[j], q[j + 1], q[j + 1] + s * u * w[j + 1] + [0, .05, 0], q[j] + s * u * w[j] + [0, .05, 0]]; p.quad(*Q); p.quad(*Q[::-1])
def mangueira(p): tapete(p, -.1, 1.1, -1.0, .2, 'grama', 0xffffff, .2, 2); planta(p, 'figueira', .5, -.4, .62, 1) # canteiro na calçada
# ---------- e3 e e4 ----------
def terrenovago(p): # grama, gradil escuro até s 62, depois palanques de madeira, toco na calçada; x = s - 50
    L = p.L; tapete(p, 0, L, -30, -.05, 'grama', 0xffffff, .06, 3); muro(p, 0, 12, .25, 0x9b978c, ate=1.5); gradil(p, 0, 12, .3, 1.55, 0x2e3134, -.07, .13)
    def pal(): p.mat('madeira', 0x857660); p.tubo([(0, -.4, -.05), (.02, 1.25, -.05)], [.085, .075], 6, 0, 1)
    [p.peca(('pal',), x, 0, 0, pal) for x in np.arange(13.6, L, 1.65)]; p.mat('zinco', 0x8a8c88); [p.cx(12, L, y, y + .015, -.06, -.045, 0, '') for y in (.35, .7, 1.05)]; solido(p, 12, L, -.12, .02, -1, 1.2)
    p.mat('casca', 0x8a7a64); p.tubo([(8.6, -.2, 1.0), (8.6, .3, 1.0), (8.6, .42, 1.02)], [.36, .3, .27], 10); p.mat('madeira', 0xb09a78); p.tubo([(8.6, .41, 1.02), (8.6, .43, 1.02)], .27, 10, 0, 1); solido(p, 8.3, 8.9, .7, 1.3, -1, .45)
    g = np.random.default_rng(6); [planta(p, 'tufo', float(g.uniform(.5, L - .5)), float(g.uniform(-29, -.8)), round(float(g.uniform(.5, 1.0)), 2)) for _ in range(34)]; [planta(p, *q) for q in (('bana', 3, -27, .9, 1), ('ligustro', 19, -20, .8, 1), ('arb', 17.4, -26, .9))]
def quiosque(p): # telhado de barro de quatro águas sobre esteios, no fundo do terreno
    L, D = p.L, p.D; p.mat('concreto', 0xa39c8e); p.cx(-.2, L + .2, -1.2, .05, -D - .2, .2, 0, 'b'); p.mat('madeira', 0x5f4735); [p.cx(x - .09, x + .09, 0, 2.45, z - .09, z + .09, 0, 'bc') for x in (.1, L / 2, L - .1) for z in (-.1, -D + .1)]; p.cx(0, L, 2.3, 2.45, -.18, -.02); p.cx(0, L, 2.3, 2.45, -D + .02, -D + .18); telhado4(p, 0, L, -D, 0, 2.6, 1.5, .7, 0x8a5b45, forro=0x7a624c, calhas=0)
    p.mat('tijolo', 0x9a7866); p.cx(1.2, 2.9, 0, 1.0, -D + .1, -D + .8, 0, 'b'); p.cx(1.6, 2.5, 1.0, 3.9, -D + .15, -D + .7, 0, 'b'); [solido(p, x - .1, x + .1, z - .1, z + .1, -1, 2.4) for x in (.1, L / 2, L - .1) for z in (-.1, -D + .1)]; solido(p, 1.2, 2.9, -D + .1, -D + .8, -1, 3)
AZC = 0x71808e
def boxes(p): # três boxes abertos sob laje, azul-acinzentados
    L, D = p.L, p.D; H = 4.7; n = 3; w = L / n; f = [dict(t='o', x=i * w + .35, y=.02, w=w - .7, h=3.6, d=5.5, fc=0x8a949c, piso=0x7d7b76) for i in range(n)]; parede(p, 0, L, p.low, H, AZC, f, suj=1.)
    for q, a in (('d', D), ('e', D), ('f', L)):
        with p.lado(q): parede(p, 0, a, p.low, H, AZC, suj=1.)
    laje(p, 0, L, -D, 0, H, 0x9a978f); p.mat('concreto', 0x8f959a); p.cx(-.15, L + .15, H, H + .3, -D - .15, .55, 0, '')
    for i in range(n): x = i * w + w / 2; p.mat('zinco', 0x8d9397); p.cx(x - 1.9, x + 1.9, 2.6, 2.7, -5.3, -5.0); fx(p, 0xb5453a, x + 1.1, x + 1.6, .02, .9, -5.4, -4.9); fx(p, 0x33363a, x - 1.9, x - .9, 1.0, 1.9, -5.49, -5.4)
    for i in range(n + 1): x = min(L - .35, max(0, i * w - .35)); solido(p, x, x + (.7 if 0 < i < n else .35), -5.5, 0, -1, H)
    solido(p, 0, L, -D, -5.5, -1, H)
def patioposto(p): # paralelepípedo, valetas de borda amarela, muro que sobe em diagonal na divisa; x = s - 73
    L = p.L; tapete(p, 0, L, -33, -.1, 'pedra', 0x86827a, .07, 3)
    for i in range(3): # rampas baixas: a boca escura entre as bordas amarelas, coberta no jogo para o boneco não cair
        x = 6.2 + i * 6.33; fx(p, 0xc79f35, x - .75, x - .55, 0, .19, -7.6, -2.6, t='b'); fx(p, 0xc79f35, x + .55, x + .75, 0, .19, -7.6, -2.6, t='b'); tapete(p, x - .55, x + .55, -7.6, -2.6, 'borracha', 0x2b2a28, .095, 2.6)
    with p.em(anda((.1, -26), (.1, 0))): # divisa: topo inclinado, alto no fundo
        for z, s in ((0, 1), (-.18, -1)): poli(p, [(0, -.6), (26, -.6), (26, .7), (17, 1.6), (9, 4.0), (0, 4.0)], z, 'reboco', AZC, s)
        T = [(26, .7), (17, 1.6), (9, 4.0), (0, 4.0)]; p.mat('reboco', tom(AZC, 1.12)); [p.quad((b[0], b[1], 0), (a[0], a[1], 0), (a[0], a[1], -.18), (b[0], b[1], -.18)) for a, b in zip(T, T[1:])]; p.quad((26, -.6, 0), (26, -.6, -.18), (26, .7, -.18), (26, .7, 0)); solido(p, 0, 26, -.2, .02, -1, 1.6)
    poste(p, .7, -15); tb = 0xd9b135; p.mat('concreto', 0xb3aea3); p.cx(L - 1.9, L - .5, -.4, .15, -2.2, -1.2, 0, 'b') # totem do posto na esquina
    p.mat('liso', 0xd9d9d4); p.cx(L - 1.75, L - .65, .1, 5.2, -1.85, -1.55, 0, 'b'); fx(p, tb, L - 1.8, L - .6, 3.5, 5.3, -1.9, -1.5); fx(p, 0xb53a30, L - 1.8, L - .6, 3.3, 3.5, -1.9, -1.5); fx(p, 0x45484c, L - 1.65, L - .75, 1.2, 3.1, -1.55, -1.54, t='t'); solido(p, L - 1.8, L - .6, -1.9, -1.5, -1, 5)
    p.mat('liso', 0xd9d9d4); [p.cx(L - 1.6, L - .9, y, y + .2, -1.54, -1.535, 0, 't') for y in (1.4, 1.95, 2.5)]; texto(p, 'Shell', L - 1.2, 4.2, .3, -1.5, 0xb53a30, larg=.95, grosso=.012)
def coberta(p): # cobertura das bombas (nome lido; forma de memória do lugar, sem referência de detalhe)
    L, D = p.L, p.D; y = 5.0; fx(p, 0xd9d9d4, 0, L, y, y + .85, -D, 0); p.mat('liso', 0xd9b135); p.cx(-.03, L + .03, y + .3, y + .87, -D - .03, .03, 0, 'c'); p.mat('liso', 0xb53a30); p.cx(-.03, L + .03, y + .16, y + .3, -D - .03, .03, 0, 'c'); texto(p, 'Shell', 1.6, y + .42, .34, .03, 0xb53a30, larg=1.1, grosso=.012); laje(p, 0, L, -D, 0, y + .88, 0xb9b8b2)
    for x in (2.2, L - 2.2): 
        p.mat('liso', 0xd3d2cc); p.cx(x - .2, x + .2, -.6, y, -D / 2 - .2, -D / 2 + .2, 0, 'bc'); solido(p, x - .2, x + .2, -D / 2 - .2, -D / 2 + .2, -1, y); p.mat('concreto', 0xb5b1a7); p.cx(x - .6, x + .6, -.6, .16, -D / 2 - 2.6, -D / 2 + 2.6, 0, 'b')
        for z in (-D / 2 - 1.6, -D / 2 + 1.6): fx(p, 0xd9d9d4, x - .3, x + .3, .1, 1.75, z - .4, z + .4); fx(p, 0xd9b135, x - .31, x + .31, 1.4, 1.76, z - .41, z + .41); fx(p, 0x22252a, x - .315, x + .315, 1.0, 1.32, z - .3, z + .3); solido(p, x - .3, x + .3, z - .4, z + .4, -1, 1.7)
# ---------- e5 a e8 ----------
def recortada(p): # casa branca térrea de telhado em vários panos, janelas marrons e varanda na direita
    L, D = p.L, p.D; w = 0xdfdcd4; m = 0x6a4433; H = 2.95; t = 0xa3664a; xv = 8.3
    corpo(p, 0, xv, -D, 0, H, w, [J(1.0, .95, 1.7, 1.2, n=2, cq=m, fino=1), J(4.7, .95, 2.2, 1.2, n=4, cq=m, fino=1)], FJ(D, 1, m), FJ(D, 1, m), FJ(xv, 1, m), suj=.5); corpo(p, xv, L, -D, -2.8, H, w, [P_(.5, .95, pc=m), J(2.0, 1, 1.3, 1.15, n=2, cq=m, fino=1)], FJ(D - 2.8, 1, m), [], [], suj=.5)
    p.mat('reboco', w); [p.cx(x, x + .26, -.8, H, -.3, -.04, 0, 'bc') for x in (L - .28,)]; p.cx(xv, L, H - .3, H, -.3, -.04, 0, ''); p.mat('ladrilho', 0xa07a62); p.cx(xv, L, -1.2, .03, -2.8, 0, 0, 'b')
    telhado4(p, 0, L, -D, 0, H + .05, 2.3, .65, t); xm = 5.4 # pano avançado com empena sobre a janela larga
    duas_aguas(p, 3.4, 8.0, -3.2, .5, H + .1, 1.1, .35, t, parede_=w, beira=m, bf=.35); solido(p, 0, xv, -D, 0, -1, H); solido(p, xv, L, -D, -2.8, -1, H); solido(p, L - .3, L, -.3, 0, -1, H)
def frenterecortada(p): # gradil creme de 1,2 m que dobra a esquina, ciprestes; x = s - 121
    L = p.L; c = 0xd9cfae; muro(p, 0, 9.4, .3, 0xc9c1ab, ate=1.2); gradil(p, 0, 9.4, .33, 1.22, c); portao(p, 9.5, 10.5, 1.2, c); portao(p, 10.6, L - .1, 1.2, c, 2)
    with p.em(anda((0, -15), (0, 0))): muro(p, 0, 15, .3, 0xc9c1ab, ate=1.2); gradil(p, 0, 15, .33, 1.22, c)
    tapete(p, .1, 9.5, -2.0, -.15, 'grama', 0xffffff, .07, 2.4); tapete(p, .1, 1.6, -15, -2, 'grama', 0xffffff, .07, 2.6); tapete(p, 9.5, L, -2.2, -.1, 'concreto', 0xaaa498, .07, 2.4); cipreste(p, .8, -3.2, 5.6, .7); cipreste(p, .8, -8, 6.2, .75); cipreste(p, .8, -12.5, 5.2, .65); [planta(p, 'azaleia', x, -1.1, .8) for x in (3, 5.4, 7.6)]
def moderna(p): # caixa branca em balanço sobre a garagem grafite, laje inclinada, terraço de vidro
    L, D = p.L, p.D; g = 0x4a525b; w = 0xe4e2dc; y = 3.05; z = -1.9; xt = 5.6
    parede(p, 0, L, p.low, y, g, [dict(t='h', x=.7, y=.02, w=4.6, h=2.55, d=.12), P_(6.2, 1.1, 2.4, pc=0x2a2c30)], z, suj=.3); q = z - .1
    def rp(): p.mat('alu', 0x202225); [p.cx(0, 4.6, k * .128, k * .128 + .1, 0, .05, 0, 't') for k in range(20)]; p.mat('borracha', 0x101112); p.quad((0, 0, .002), (4.6, 0, .002), (4.6, 2.56, .002), (0, 2.56, .002))
    p.peca(('rpp',), .7, .02, q, rp)
    for s in 'de':
        with p.lado(s): parede(p, *((-z, D) if s == 'd' else (0, D + z)), p.low, y, g, suj=.3)
    with p.lado('f'): parede(p, 0, L, p.low, y, g, [P_(3)], suj=.3)
    with p.em(mv(0, y, 0)): # volume branco, avança sobre a entrada
        corpo(p, 0, xt, -D, 0, 2.9, w, [J(.9, .35, 3.7, 1.95, n=3, cq=0x26282c, ps=0, fino=1)], lados([J(2, 1, 1.6, 1.1, n=2, cq=0x26282c)]), FJ(D, 1, 0x26282c), FJ(xt, 1, 0x26282c), y0=0, suj=.3); p.mat('reboco', w); p.quad((0, .0, z), (L, .0, z), (L, .0, 0), (0, .0, 0)); p.cx(xt, L, 0, .22, -D, 0, 0, 'e'); corpo(p, xt, L, -D, -4.2, 2.6, w, [J(.4, .24, 2.4, 2.1, n=2, cq=0x26282c, ps=0, fino=1)], [], [], [], y0=0, suj=.3); p.cx(xt, L + .3, 2.6, 2.8, -D, -3.2, 0, '')
        for a, b in (((xt + .05, -.06), (L - .06, -.06)), ((L - .06, -.06), (L - .06, -4.2))):
            with p.em(anda(a, b)): k = math.dist(a, b); n = max(1, round(k / 1.3)); [vidro(p, i * k / n + .02, (i + 1) * k / n - .02, .24, 1.2, 0, k / n, 1, 41.5) for i in range(n)]; p.mat('alu', 0xb9bcbc); p.cx(0, k, 1.2, 1.25, -.03, .03); [p.cx(i * k / n - .02, i * k / n + .02, .2, 1.2, -.03, .02, 0, 'bc') for i in range(n + 1)]
        X0, X1, Z0, Z1 = -.35, xt + .35, -D - .3, .8; A = [(X0, 2.95, Z1), (X1, 3.75, Z1), (X1, 3.75, Z0), (X0, 2.95, Z0)]; p.mat('concreto', 0xc9c7c0); p.quad(*A); r = np.array([0, .24, 0]); p.mat('reboco', w); p.quad(*[np.array(v) - r for v in A[::-1]]); [p.quad(np.array(A[i]) - r, np.array(A[(i + 1) % 4]) - r, A[(i + 1) % 4], A[i]) for i in range(4)] # laje inclinada
        for z_, s in ((0, 1), (-D, -1)): poli(p, [(0, 2.88), (xt, 2.88), (xt, 3.52), (0, 2.8)], z_, 'reboco', w, s)
        p.mat('reboco', w); p.quad((xt, 2.88, 0), (xt, 2.88, -D), (xt, 3.52, -D), (xt, 3.52, 0))
    solido(p, 0, L, -D, z, -1, y); solido(p, 0, L, -D, 0, y, y + 2.9)
def frentemoderna(p): # calçada de rampa, cerca-viva baixa; x = s - 136
    L = p.L; tapete(p, 0, L, -3.4, -.05, 'ladrilho', 0xa7a49c, .08, 2.4); r = np.random.default_rng(1)
    for a, b in ((5.7, 6.5), (7.9, L - .1)): p.mat('grama', 0x4c6a2f); p.cx(a, b, 0, .55, -.65, -.12, 0, 'b'); solido(p, a, b, -.65, -.12, -1, .6); [planta(p, 'sebe', x, -.4, .5) for x in np.arange(a + .25, b, .5)]
    murolado(p, .1, -.1, -3.3, 1.3, 0x4a525b)
RS = 0xba8580
def galpao(p): # rosa-antigo: frontão de três degraus de cada lado e o portão grande de chapa galvanizada
    L, D = p.L, p.D; H = 5.0; w = 8.0 if L > 8.6 else L - .7; x0 = (L - w) / 2; f = [dict(t='h', x=x0, y=.02, w=w, h=4.5, d=.16)]; parede(p, 0, L, p.low, H, RS, f, suj=.7, topo=0)
    T = [(0, H), (L, H), (L, H + .35), (L - 1.15, H + .35), (L - 1.15, H + .85), (L - 2.35, H + .85), (L - 2.35, H + 1.4), (2.35, H + 1.4), (2.35, H + .85), (1.15, H + .85), (1.15, H + .35), (0, H + .35)]; bloco3(p, T, -.2, 0, 'reboco', RS); p.mat('reboco', tom(RS, 1.18))
    for a, b, y in ((0, 1.15, H + .35), (1.15, 2.35, H + .85), (2.35, L - 2.35, H + 1.4), (L - 2.35, L - 1.15, H + .85), (L - 1.15, L, H + .35)): p.cx(a - .04, b + .04, y, y + .09, -.25, .06, 0, '') # capa clara de cada degrau
    n = 8; e = w / n # chapa trapezoidal em folhas, travessas e a portinha do lado
    def ch(): p.mat('alu', 0x9da1a3); p.fita(np.array([[(s, u, v) for u in (0, 4.5)] for s, v in [(i * e / 5 + a, b) for i in range(5) for a, b in ((0, 0), (e * .05, .035), (e * .1, .035), (e * .15, 0))] + [(e, 0)]]), np.arange(21) * .05, [0, 4.5], lisoi=0)
    [p.peca(('chg',), x0 + i * e, .02, -.15, ch) for i in range(n)]; fx(p, 0x8b9092, x0, x0 + w, 4.42, 4.52, -.15, -.02, mt='zinco'); p.mat('zinco', 0x8b9092); [p.cx(x - .045, x + .045, .03, 4.42, -.12, -.07, 0, 't') for x in (x0 + .05, x0 + w / 2, x0 + w - .05)]; p.cx(x0, x0 + w, 2.2, 2.28, -.12, -.08, 0, 't'); fx(p, 0x55595c, x0 + w / 2 + .14, x0 + w / 2 + .2, 1.0, 1.35, -.07, -.02); fx(p, 0x55595c, x0 + w / 2 - .2, x0 + w / 2 - .14, 1.0, 1.35, -.07, -.02)
    for s in 'de':
        with p.lado(s): parede(p, 0, D, p.low, H - .3, RS, [dict(t='b', x=x, y=3.4, w=1.6, h=.7, cq=0x9a9da0) for x in (4, 9)], suj=.8)
    with p.lado('f'): parede(p, 0, L, p.low, H - .3, RS, suj=.8)
    duas_aguas(p, 0, L, -D, -.25, H - .35, 1.35, .05, 0x7f7468, mt='fibro', parede_=RS, beira=0x6d675f); solido(p, 0, L, -D, 0, -1, H)
def rosaclara(p): # casa térrea de esquina, cumeeira paralela à rua, venezianas brancas
    L, D = p.L, p.D; c = 0xdcc9c3; H = 2.9; b = 0xe2e0da; vs = [(1.2, 1.5), (4.4, 1.5), (9.9, 1.8)]; corpo(p, 0, L, -D, 0, H, c, [J(7.0, 1.5, .8, .6, n=1, cq=b, fino=1)], [P_(3.6, .9, pc=b)] + lados([J(7.4, 1, 1.4, 1.1, n=2)]), FJ(D), FJ(L), suj=.5); [fechada(p, x, .95, w, 1.2, b) for x, w in vs]
    with p.lado('d'): fechada(p, 1.3, .95, 1.5, 1.2, b)
    duas_aguas(p, 0, L, -D, 0, H, 1.95, .6, 0x74564a, parede_=c, frente=0, beira=0x5c463a); p.mat('concreto', 0xa39c90); p.cx(-.1, L + .1, -1, .05, 0, .9, 0, 'bt'); solido(p, 0, L, -D, 0, -1, H)
def frenterosa(p): # mureta escura com gradil fino que dobra a esquina, caixa preta de medidores, outdoor azul e roxo; x = s - 155,6
    L = p.L; m = 0x55514e; g = 0xb9bbb9; muro(p, 1.0, 11.6, .5, m, ate=1.5, capa=0x46423f); gradil(p, 1.0, 11.6, .55, 1.5, g, -.07, .1); fx(p, 0x1e2022, .05, .95, -.4, 1.75, -.3, .03, t='b'); fx(p, 0x3d4247, .15, .85, .9, 1.6, .03, .045, t='t'); solido(p, 0, 1, -.3, .03, -1, 1.7)
    with p.em(anda((L, -.2), (L, -13))): muro(p, 3.4, 12.8, .5, m, ate=1.5, capa=0x46423f); gradil(p, 3.4, 12.8, .55, 1.5, g, -.07, .1)
    tapete(p, 0, L, -1.6, -.1, 'grama', 0xffffff, .07, 2.6); [planta(p, 'hortensia', x, -.9, .8) for x in (2.4, 6, 8.6)]
    with p.em(anda((11.9, .0), (L + .0, -2.9))): # painel de propaganda, sem nome
        w = math.dist((11.9, 0), (L, -2.9)); p.mat('madeira', 0x5b5148); [p.cx(x, x + .1, -.5, 4.1, -.16, -.06, 0, 'b') for x in (.4, w / 2, w - .5)]; fx(p, 0x2b4a8c, 0, w, 1.5, 4.3, -.06, .02); bloco3(p, [(w * .55, 1.55), (w - .06, 1.55), (w - .06, 4.24), (w * .74, 4.24)], .02, .03, 'liso', 0x6b4a92); recado(p, .35, w * .52, 2.4, 3.8, .025, 0xdcdde2, 3); solido(p, 0, w, -.16, .02, -1, 4.2)
# ---------- e9 e e10 ----------
def tapume(p): # chapa verde-acinzentada de 2 m, três lados; terra e material dentro; x = s - 185,4
    L = p.L; c = 0x74837b
    def ch(): p.mat('alu', c); p.fita(np.array([[(s, u, v) for u in (0, 1.98)] for s, v in [(i * .25 + a, b) for i in range(4) for a, b in ((0, 0), (.06, .03), (.14, .03), (.2, 0))] + [(1, 0)]]), np.arange(17) * .06, [0, 1.98], lisoi=0); p.quad((1, 0, -.02), (0, 0, -.02), (0, 1.98, -.02), (1, 1.98, -.02))
    def linha(w):
        n = round(w); [p.peca(('tap',), i * w / n, .02, 0, ch, np.diag([w / n, 1, 1, 1.])) for i in range(n)]; p.mat('madeira', 0x8c7a62); [p.cx(x, x + .08, -.4, 2.0, -.11, -.02, 0, 'b') for x in np.arange(0, w, 2.7)]; m = max(1, round(w / 5)); [solido(p, w * i / m, w * (i + 1) / m, -.12, .04, -1, 2) for i in range(m)]
    linha(L)
    with p.em(anda((0, -14.5), (0, 0))): linha(14.5)
    with p.em(anda((L, 0), (L, -14.5))): linha(14.5)
    tapete(p, 0, L, -30, -.05, 'concreto', 0xa18c6c, .05, 3); monte(p, 6, -7, 2.4, 2, 1.5, 0xb9a27a, 4); monte(p, 19, -9, 2.8, 2.2, 1.7, 0x8f7452, 5); fx(p, 0x9e7b69, 11, 13.4, 0, 1.1, -8, -6.8, mt='tijolo'); solido(p, 11, 13.4, -8, -6.8, -1, 1.1); g = np.random.default_rng(9); [planta(p, 'tufo', float(g.uniform(.5, L - .5)), float(g.uniform(-28, -10)), .8) for _ in range(16)]
def vistoria(p): # prédio baixo do fundo, só o letreiro é da vista de rua
    L, D = p.L, p.D; w = 0xd9d8d0; corpo(p, 0, L, -D, 0, 4.0, w, [R_(1.2, 3.4, 3.0, pc=0xb9bcbb), P_(6.6, .95, pc=0x4b6a55), J(8.6, 1, 1.8, 1.2, n=2, fino=1)], FJ(D), FJ(D), FJ(L), suj=.6); platibanda(p, 0, L, -D, 0, 4.0, 1.7, w); fx(p, 0xb4d3a4, .6, L - .6, 4.15, 5.5, 0, .1, t='t'); texto(p, 'Vistoria Veicular', L / 2, 4.6, .6, .1, 0x23543a, larg=L - 2.2, grosso=.015); solido(p, 0, L, -D, 0, -1, 5.6)
def pelerosa(p): # frente da casa rosada (o corpo é da quadra teofana1): venezianas brancas e duas janelas estreitas
    L = p.L; c = 0xd6bfb7; b = 0xe2e0da; parede(p, 0, L, p.low, 2.95, c, [J(4.0, 1.0, .5, 1.1, n=1, cq=b, fino=1), J(5.0, 1.0, .5, 1.1, n=1, cq=b, fino=1), P_(6.5, .9, pc=b)], suj=.7); fechada(p, 1.1, .95, 1.6, 1.15, b); p.mat('reboco', c); p.quad((L, -.8, 0), (L, -.8, -.2), (L, 2.95, -.2), (L, 2.95, 0)); p.quad((0, -.8, -.2), (0, -.8, 0), (0, 2.95, 0), (0, 2.95, -.2)); solido(p, 0, L, -.2, 0, -1, 2.9)
def varanda(p): # varanda e garagem num nível mais baixo, telha marrom com limo
    L, D = p.L, p.D; c = 0xd6bfb7; p.mat('concreto', 0xa39b8f); p.cx(0, L, -1.2, .04, -D, 0, 0, 'b'); telha(p, (-.1, 2.35, .5), (L + .3, 2.35, .5), (L + .3, 3.35, -D), (-.1, 3.35, -D), 0x6c5849); p.mat('madeira', 0x5c4a3c); p.quad((-.1, 3.24, -D), (L + .3, 3.24, -D), (L + .3, 2.24, .5), (-.1, 2.24, .5)); p.quad((-.1, 2.22, .5), (L + .3, 2.22, .5), (L + .3, 2.36, .5), (-.1, 2.36, .5)); [p.quad(*q) for q in (((L + .3, 2.24, .5), (L + .3, 3.24, -D), (L + .3, 3.36, -D), (L + .3, 2.36, .5)), ((-.1, 3.24, -D), (-.1, 2.24, .5), (-.1, 2.36, .5), (-.1, 3.36, -D)))]
    p.mat('reboco', c); [p.cx(x, x + .22, -.6, 2.4, -.3, -.08, 0, 'bc') for x in (0, L * .5, L - .22)]; p.cx(0, L, 2.1, 2.35, -.3, -.08, 0, ''); parede(p, 0, L, -.6, 3.2, c, [P_(1, .9, pc=0xe2e0da)], -D + .05); [solido(p, x, x + .22, -.3, -.08, -1, 2.4) for x in (0, L * .5, L - .22)]; solido(p, 0, L, -D, -D + .1, -1, 3)
def frenterosada(p): # mureta cinza-azulada descascada, gradil branco, portão no meio e brita; x = s - 213,2
    L = p.L; c = 0x8b969c; g = 0xdcdbd5
    for a, b in ((0, 9.2), (12.6, L)): muro(p, a, b, .6, c, 'casca', ate=1.4); gradil(p, a, b, .64, 1.45, g, -.07, .14)
    for x in (9.3, 12.5): p.mat('casca', c); p.cx(x - .13, x + .13, -.5, 1.6, -.24, .03, 0, 'b'); solido(p, x - .13, x + .13, -.24, .03, -1, 1.6)
    portao(p, 9.45, 12.35, 1.4, g, 2); tapete(p, 0, L, -6.6, -.1, 'concreto', 0xa59e93, .05, 2.6); [planta(p, *q) for q in (('hortensia', 2, -1.2, .8), ('arb', 5, -1.4, .6), ('azaleia', 15.4, -1.2, .8))]; murolado(p, .05, -.15, -22, 1.5, c, 'casca')
# ---------- lugares ----------
P('capela', 'd', 6, CS, CO, 32, capela, low=-1.6); livre('torre', (19.6, -9.3), (16.8, -9.3), 1, torre, cola=1); P('adro', 'd', 5, 60, 5, 13, adro, cola=1); P('vagas', 'd', 41, 93, 5.0 - 1.0, 5.5, vagas, cola=1) if 0 else livre('vagas', (93, -3.75), (38, -4.45), 5.5, vagas, cola=1)
P('praca', 'd', 56, 104, 10.4, 34, praca, cola=1); P('mobilia', 'd', 56, 104, 10.4, 34, mobilia, cola=1); livre('escola', (98.3, -45.2), (57.5, -60.6), 40, escola, low=-2)
P('casa em obra', 'd', 123.5, 133.5, 11.2, 16, casaobra); P('cerca de tabuas', 'd', 121.8, 134.6, 6.6, 20, cercaobra, cola=1); P('casa amarela', 'd', 135.8, 147.9, 13, 13.6, amarela); P('frente amarela', 'd', 134.8, 149.8, 6.6, 9, frenteamarela, cola=1); P('fundo amarela', 'd', 136, 142.4, 26.8, 6, simples(0xcdb684, 2.6, 'f', 0x7d5344, 1.0))
P('estacionamento', 'd', 150, 171.8, 7.2, 26, baldio, cola=1); P('casa branca do fundo', 'd', 152.6, 167.6, 35.2, 12, simples(0xdedcd6, 3.0, '4', 0x6b3f40, 2.0)); P('telhado claro', 'd', 125.3, 145.2, 37.2, 12, simples(0xd6d2c6, 3.0, '4', 0xb9b3a0, 1.9, mt='fibro'))
P('caixa', 'd', 184.8, 204.4, 6.9, 23, caixa, low=-2); P('frente caixa', 'd', 184.8, 204.4, 5.95, 2, frentecaixa, cola=1); P('brita fundos', 'd', 204.8, 217.2, 6.0, 12, lambda p: tapete(p, 0, p.L, -14, 1.0, 'concreto', 0xa39c90, .06, 3), cola=1)
livre('loja modas', (24.4, 14.4), (33.4, 13.2), 27, modas, low=-1.6); P('patio modas', 'e', 13, 33.8, 6.95, 24, patiomodas, cola=1); livre('sobrado', (36.4, 16.6), (46.8, 15.2), 14, sobrado); P('frente sobrado', 'e', 34, 50, 7.1, 26, frentesobrado, cola=1); P('mangueira', 'e', 35.5, 36.5, 6.3, 1, mangueira, cola=1)
P('terreno vago', 'e', 50, 72.8, 7.6, 30, terrenovago, cola=1); P('quiosque', 'e', 60, 66.4, 27, 5, quiosque); P('boxes', 'e', 76, 95, 17.6, 8, boxes); P('patio posto', 'e', 73, 103.4, 8.3, 33, patioposto, cola=1) # a cobertura e as bombas ficam em q_b_lucianobianco3.py, no lugar da aérea
P('casa recortada', 'e', 122.8, 135.2, 9.6, 13, recortada); P('frente recortada', 'e', 121, 135.6, 7.5, 15, frenterecortada, cola=1); P('casa moderna', 'e', 136.2, 145.4, 8.7, 12.5, moderna); P('frente moderna', 'e', 136, 145.6, 7.3, 4, frentemoderna, cola=1)
P('galpao rosa', 'e', 146.0, 155.1, 9.2, 12.4, galpao); P('patio galpao', 'e', 145.7, 155.5, 7.0, 3, lambda p: tapete(p, 0, p.L, -2.4, 0, 'concreto', 0xa19a8e, .07, 2.4), cola=1); P('casa rosa-clara', 'e', 156.4, 170.0, 9.2, 11.6, rosaclara); P('frente rosa-clara', 'e', 155.6, 171.4, 7.0, 13, frenterosa, cola=1)
P('fundo 1', 'e', 123.4, 137.6, 27, 9.4, simples(0xd3cec2, 3.0, '4', 0x5e524c, 1.7)); P('fundo 2', 'e', 147.2, 153, 24.6, 14, simples(0xd8cfc0, 3.0, 'f', 0x754c40, 1.3)); P('fundo 3', 'e', 154, 168.8, 26.6, 12, simples(0xd5d1c6, 3.1, 'p', 0x80705c, 2.0))
P('tapume', 'e', 185.4, 212.8, 8.0, 30, tapume, cola=1); P('vistoria', 'e', 188.6, 200.4, 39.5, 7, vistoria); P('fundo 4', 'e', 202, 210, 24.4, 11, simples(0xdad6ca, 3.0, '4', 0x5c5450, 1.6)); P('pele rosada', 'e', 215.72, 224.3, 13.75, 1, pelerosa, low=-1.2); P('varanda rosada', 'e', 224.6, 230.2, 14.6, 6, varanda, alt=-.1); P('frente rosada', 'e', 213.2, 230.4, 7.6, 22, frenterosada, cola=1)
for nome, o, ss in (('postes e', 1, (156.2, 229.0)), ('postes d', -1, (75, 109, 151))):
    for s in ss: k = eixo(s) + o * (11.5 if s == 75 else 6.5); livre('poste', (s - .5 * o, k), (s + .5 * o, k), 1, lambda p: poste(p, .5, 0), cola=1)
calcada('calcada e1', 'e', 14, 31, 0x99968f, 'ladrilho', 1); calcada('calcada e2', 'e', 31, 72, 0xa09a8e); calcada('calcada e3', 'e', 121, 171.5, 0xa29c91); calcada('calcada e6', 'e', 136, 145.6, 0xa7a49c, 'ladrilho', 1, y=.182); calcada('calcada e4', 'e', 185, 230, 0x9b958a); calcada('calcada d1', 'd', 8, 37.5, 0x9a978f, 'ladrilho', 1); calcada('calcada d2', 'd', 93.5, 104, 0x9a978f, 'ladrilho', 1); calcada('calcada d3', 'd', 122, 150, 0xa29c91)
for a, b in ((25, 50), (200, 225)): livre('vagas brancas', (a, eixo(a) + 4.7), (b, eixo(b) + 4.7), 2.4, lambda p: vaga(p, [i * 5. for i in range(6)], -.1, 2.1, 0xd9d8d2, .03, 0) or tapete(p, 0, p.L, 2.05, 2.15, 'liso', 0xd9d8d2, .03, 4), cola=1)
OBRAS = R.obras
